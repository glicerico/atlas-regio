# SPDX-License-Identifier: GPL-3.0-or-later
"""Edificios grandes o altos de toda la zona como cajas simples, para verlos más allá de las teselas detalladas."""
import gzip
import multiprocessing
import struct

import numpy as np
import shapely
from mapbox_vector_tile.Mapbox import vector_tile_pb2
from pmtiles.reader import MmapSource, all_tiles

from comun import R

LADO = 2 * R / 2**15


def _contorno(g):
    """Primer anillo de una geometría MVT, en unidades de la tesela."""
    x = y = i = 0
    p = []
    while i < len(g):
        orden, n = g[i] & 7, g[i] >> 3
        i += 1
        if orden == 7 or (orden == 1 and p):
            break
        for _ in range(n):
            x, y = x + ((g[i] >> 1) ^ -(g[i] & 1)), y + ((g[i + 1] >> 1) ^ -(g[i + 1] & 1))
            i += 2
            p.append((x, y))
    return p


def _tesela(entrada):
    (_, tx, ty), dato = entrada
    t = vector_tile_pb2.tile()
    t.ParseFromString(gzip.decompress(dato))
    sale = []
    for capa in t.layers:
        if capa.name != "edificios":
            continue
        # Metros reales por unidad: Mercator exagera las distancias según la latitud.
        n = np.pi * (1 - 2 * (ty + 0.5) / 2**15)
        u = LADO / capa.extent / np.cosh(n)
        claves, valores = list(capa.keys), [x.int_value or x.uint_value or x.sint_value for x in capa.values]
        for f in capa.features:
            v = {claves[a]: valores[b] for a, b in zip(f.tags[::2], f.tags[1::2])}
            if not v["t"] or v.get("u") == 10:  # el tipo 0 son casas: de lejos no se distinguen; el uso 10, techumbres abiertas
                continue
            p = _contorno(f.geometry)
            if len(p) < 3:
                continue
            g = shapely.Polygon(p)
            q = shapely.get_coordinates(shapely.oriented_envelope(g))[:4]
            a, b = q[1] - q[0], q[2] - q[1]
            la, lb = np.hypot(*a), np.hypot(*b)
            if min(la, lb) < 1:
                continue
            giro = np.arctan2(a[1], a[0]) % np.pi
            if giro >= np.pi / 2:
                giro, la, lb = giro - np.pi / 2, lb, la
            k = np.sqrt(g.area / (la * lb))  # misma superficie que la huella real
            cx, cy = q.mean(axis=0) - p[0]
            raiz = lambda m: round(min(255, np.sqrt(m * 128)))  # hasta 508 m, con más detalle en lo chico
            con_signo = lambda m: int(np.clip(round(np.sign(m) * np.sqrt(abs(m) * 64)), -127, 127))
            sale.append((p[0][0] + 8192, p[0][1] + 8192, con_signo(cx * u), con_signo(cy * u), raiz(la * k * u), raiz(lb * k * u),
                         round(giro / (np.pi / 2) * 255), v["t"], v["h"], v["z"], v["m"] + 1, v["c"], v.get("u", 0)))
    return tx, ty, sorted(sale)


def procesar(area):
    with open(area.salida / "ciudad.pmtiles", "rb") as f, multiprocessing.get_context("fork").Pool(4) as p:
        teselas = sorted(t for t in p.imap_unordered(_tesela, all_tiles(MmapSource(f)), 8) if t[2])
    filas = np.array([x for *_, l in teselas for x in l])
    # Formato: número de teselas y de edificios; x, y y cantidad de cada tesela; luego una columna tras otra.
    # El primer vértice va con 8192 de más: puede quedar fuera de su tesela.
    # Los números de dos bytes van con los bytes altos juntos y los bajos juntos, porque así se comprimen mejor.
    partes = [struct.pack("<II", len(teselas), len(filas)), np.array([(x, y, len(l)) for x, y, l in teselas], "<u2").tobytes()]
    for i in (0, 1, 8, 9, 10):
        c = filas[:, i]
        assert 0 <= c.min() and c.max() < 65536, f"columna {i} fuera de rango"
        partes += [(c & 255).astype("u1").tobytes(), (c >> 8).astype("u1").tobytes()]
    partes += [filas[:, i].astype("i1" if i < 4 else "u1").tobytes() for i in (*range(2, 8), 11, 12)]
    salida = gzip.compress(b"".join(partes), 9, mtime=0)
    (area.salida / "lejos.bin").write_bytes(salida)
    return {"edificios": len(filas), "teselas": len(teselas), "KB": round(len(salida) / 1000)}
