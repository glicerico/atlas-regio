# SPDX-License-Identifier: GPL-3.0-or-later
"""Relieve: teselas Terrarium de Tilezen (en México usan el relieve continental del INEGI)."""
import functools
import io
import json
import math
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from pmtiles.tile import Compression, TileType
from scipy.ndimage import convolve, gaussian_filter, map_coordinates, maximum_filter, percentile_filter

from comun import RAIZ, cargar_area, descargar, escribir_pmtiles, rango_teselas
from edificios import centros

URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
ZMIN, ZMAX = 8, 13


def _bajar(claves):
    with ThreadPoolExecutor(12) as t:
        return list(t.map(lambda c: descargar(URL.format(*c)).read_bytes(), claves))


def _paso(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def _alisar(m, x0, y0, bbox):
    """Quita los montículos falsos (edificios y ruido) donde la ciudad es plana; cerros, laderas y cauces quedan como vienen."""
    px, n = 17.3, 2**ZMAX * 256
    disco = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r + 0.3
    ejes = np.meshgrid(*((np.arange(k) - 0.5) / 2 for k in m.shape), indexing="ij")
    grande = lambda v: map_coordinates(v, ejes, order=1, mode="nearest")
    # Suelo: percentil bajo en unos 300 m y luego en 200 m sobre lo que sobra. A la mitad de resolución, que basta y es más rápido.
    h = m.reshape(m.shape[0] // 2, 2, -1, 2).mean((1, 3))
    base = gaussian_filter(percentile_filter(h, 30, footprint=disco(4)), 3)
    bajo = base + gaussian_filter(percentile_filter(h - base, 35, footprint=disco(3)), 1.5)
    # Los cauces conservan su profundidad: son lo que queda bajo el suelo a lo largo de unos 400 m en alguna dirección.
    i, j = np.mgrid[-6:7, -6:7]
    rayas = [(np.abs(i * math.cos(t) - j * math.sin(t)) < 0.6) & disco(6) for t in np.arange(8) * math.pi / 8]
    cauce = _paso(-np.min([convolve(h - bajo, r / r.sum()) for r in rayas], axis=0), 1, 1.7)
    suelo = grande(bajo)
    suelo += np.minimum(gaussian_filter(m - suelo, 0.7), 0) * grande(gaussian_filter(cauce, 1))
    pendiente = np.hypot(*np.gradient(gaussian_filter(suelo, 4), px))
    # Lo que sobresale más de unos 12 m ya no es un edificio borroso: es un cerro chico, como el Obispado.
    cerro = gaussian_filter(grande(maximum_filter(_paso(gaussian_filter(m - suelo, 3)[::2, ::2], 11.5, 14), 19)), 3)
    area = next(a for a in (cargar_area(r.stem) for r in (RAIZ / "areas").glob("*.json"))
                if a.sierra[0] <= bbox[0] and a.sierra[1] <= bbox[1] and a.sierra[2] >= bbox[2] and a.sierra[3] >= bbox[3])
    lon, lat = centros(area)
    x, y = (lon + 180) / 360 * n - x0 * 256, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - y0 * 256
    casas = gaussian_filter(np.histogram2d(y, x, bins=m.shape, range=[[0, m.shape[0]], [0, m.shape[1]]])[0], 15) / (px * px / 1e4)
    w = gaussian_filter(_paso(casas, 0.6, 2.5) * (1 - _paso(pendiente, 0.07, 0.15)), 3) * (1 - cerro)
    return (m * (1 - w) + suelo * w).astype(np.float32)


def _nivelar(m, x0, y0):
    """Empareja el suelo bajo cada monumento: el relieve original trae montículos donde hay edificios grandes."""
    n, px = 2**ZMAX * 256, 17.3
    suma, peso, maximo = np.zeros_like(m), np.zeros_like(m), np.zeros_like(m)
    for monumento in json.loads((RAIZ / "web/public/monumentos/indice.json").read_text()):
        if not monumento["quita"]:
            continue
        lon, lat = monumento["centro"]
        cx, cy = (lon + 180) / 360 * n - x0 * 256 - 0.5, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - y0 * 256 - 0.5
        a, b = max(int(cy) - 14, 0), max(int(cx) - 14, 0)
        i, j = np.mgrid[a:min(a + 30, m.shape[0]), b:min(b + 30, m.shape[1])]
        if not i.size:
            continue
        d = np.min([np.hypot((j - cx) * px - u, (cy - i) * px - v) - r for u, v, r in monumento["quita"]], axis=0)
        w = np.clip((62 - d) / 45, 0, 1)  # parejo hasta un pixel afuera; de ahí se funde con el terreno
        v, nivel = np.s_[i[0, 0]:i[-1, 0] + 1, j[0, 0]:j[0, -1] + 1], np.median(m[i, j][d < 12])
        suma[v] += w * nivel; peso[v] += w; maximo[v] = np.maximum(maximo[v], w)
    return np.where(peso > 0, m * (1 - maximo) + maximo * suma / np.maximum(peso, 1e-9), m).astype(np.float32)


@functools.cache
def _mosaico(bbox):
    claves = rango_teselas(bbox, ZMAX)
    xs, ys = [c[0] for c in claves], [c[1] for c in claves]
    x0, y0 = min(xs), min(ys)
    m = np.zeros(((max(ys) - y0 + 1) * 256, (max(xs) - x0 + 1) * 256), np.float32)
    for (x, y), dato in zip(claves, _bajar([(ZMAX, *c) for c in claves])):
        a = np.asarray(Image.open(io.BytesIO(dato)).convert("RGB"), np.float32)
        m[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = (
            a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768)
    return _nivelar(_alisar(m, x0, y0, bbox), x0, y0), x0, y0


def elevacion(bbox, lon, lat):
    """Altura del terreno en metros, con el mismo relieve que dibuja el mapa."""
    m, x0, y0 = _mosaico(tuple(bbox))
    n = 2**ZMAX * 256
    lon, lat = np.asarray(lon, float), np.asarray(lat, float)
    x = (lon + 180) / 360 * n - x0 * 256 - 0.5
    y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - y0 * 256 - 0.5
    v = map_coordinates(m, [np.atleast_1d(y), np.atleast_1d(x)], order=1, mode="nearest")
    return v if np.ndim(lon) else float(v[0])


def procesar(area):
    claves = [(z, x, y) for z in range(ZMIN, ZMAX + 1) for x, y in rango_teselas(area.sierra, z)]
    teselas = dict(zip(claves, _bajar(claves)))
    m, x0, y0 = _mosaico(tuple(area.sierra))
    for z, x, y in [c for c in claves if c[0] >= ZMAX - 3]:
        # Los acercamientos menores salen del mismo relieve, para que de lejos el suelo no cambie de altura.
        k = 2**(ZMAX - z)
        i, j = (np.arange(256 * k) + (v * k - v0) * 256 for v, v0 in ((y, y0), (x, x0)))
        a = np.asarray(Image.open(io.BytesIO(teselas[z, x, y])).convert("RGB"), np.float64)
        v = np.full((256 * k, 256 * k), np.nan)
        di, dj = (i >= 0) & (i < m.shape[0]), (j >= 0) & (j < m.shape[1])
        v[np.ix_(di, dj)] = m[np.ix_(i[di], j[dj])]
        v = v.reshape(256, k, 256, k).mean((1, 3)) + 32768
        v = np.where(np.isnan(v), a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256, v)
        v = np.round(v * 16) / 16  # escalones de 6 cm: no se notan y el archivo pesa una cuarta parte menos
        rgb = np.stack([v // 256, v % 256, v % 1 * 256], axis=2).astype(np.uint8)
        q = io.BytesIO()
        Image.fromarray(rgb).save(q, "PNG", optimize=True)
        teselas[z, x, y] = q.getvalue()
    escribir_pmtiles(area.salida / "terreno.pmtiles", teselas.items(), TileType.PNG,
                     Compression.NONE, area.sierra, ZMIN, ZMAX, {})
    return {"teselas": len(claves)}
