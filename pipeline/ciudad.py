# SPDX-License-Identifier: GPL-3.0-or-later
"""Edificios y árboles en 3D: un PMTiles vectorial donde cada objeto va completo en una sola tesela."""
import gzip
import json
import math
import multiprocessing

import mapbox_vector_tile
import numpy as np
import shapely
from pmtiles.tile import Compression, TileType

from alturas import corregir
from arboles import arboles_utm
from comun import A_MERC, A_UTM, CACHE, DE_UTM, R, RAIZ, escribir_pmtiles, transform
from edificios import edificios_utm
from techos import colores
from terreno import elevacion
from usos import usos

Z = 15
LADO = 2 * R / 2**Z


def _codificar(x):
    (tx, ty), capas = x
    lim = (-R + tx * LADO, R - (ty + 1) * LADO, -R + (tx + 1) * LADO, R - ty * LADO)
    return (Z, tx, ty), gzip.compress(mapbox_vector_tile.encode(
        [{"name": n, "features": f} for n, f in capas.items() if f],
        default_options={"quantize_bounds": lim, "extents": 8192}))


def procesar(area):
    monumentos = json.loads((RAIZ / "web/public/monumentos/indice.json").read_text())
    geoms, alturas, origen = edificios_utm(area)
    alturas, corregidas = corregir(area, geoms, alturas, origen)
    indice = shapely.STRtree(geoms)
    quitar, sin_arboles = np.zeros(len(geoms), bool), []
    for m in monumentos:
        # "quita": círculos [este, norte, radio] en metros desde el centro; borran los edificios genéricos de ese lugar.
        x, y = A_UTM(*m["centro"])
        for u, v, r in m.pop("quita"):
            c = shapely.Point(x + u, y + v).buffer(r)
            sin_arboles.append(c)
            i = indice.query(c, predicate="intersects")
            quitar[i] |= shapely.within(shapely.centroid(geoms[i]), c) | (shapely.area(shapely.intersection(geoms[i], c)) > 0.4 * shapely.area(geoms[i]))
        m["base"] = round(float(elevacion(area.ciudad, *m["centro"])), 1)
    geoms, alturas = geoms[~quitar], alturas[~quitar]

    # Suelo de cada edificio: el punto más bajo de su contorno, para que ninguno quede flotando.
    xy, dueno = shapely.get_coordinates(geoms, return_index=True)
    z = elevacion(area.ciudad, *DE_UTM(xy[:, 0], xy[:, 1]))
    bajo = np.full(len(geoms), np.inf)
    np.minimum.at(bajo, dueno, z)
    medio = np.bincount(dueno, z) / np.bincount(dueno)

    # Manzana de cada edificio, para pintarlo con el dato de su manzana (posición en manzana-*.json).
    arbol = shapely.STRtree(shapely.get_parts(shapely.from_wkb((CACHE / f"manzanas-{area.config['id']}.wkb").read_bytes())))
    (i, j), d = arbol.query_nearest(shapely.centroid(geoms), max_distance=25, return_distance=True, all_matches=False)
    manzana = np.full(len(geoms), -1)
    manzana[i] = j
    paleta, color = colores(area, geoms, manzana)
    densidad = np.array([v or 0 for v in json.loads((area.salida / "manzana-densidad.json").read_text())] + [0], float)
    uso, marca = usos(area, geoms, alturas, densidad[manzana])  # -1, sin manzana, toma el cero del final

    arboles = arboles_utm(area, geoms)
    arboles = arboles[~shapely.contains_xy(shapely.union_all(sin_arboles), arboles[:, 0], arboles[:, 1])]
    teselas = {}
    cual = lambda mx, my: (math.floor((mx + R) / LADO), math.floor((R - my) / LADO))
    enm = transform(A_MERC, transform(DE_UTM, geoms))
    centros, areas = shapely.get_coordinates(shapely.centroid(enm)), shapely.area(geoms)
    for i, g in enumerate(enm):
        area_m2, h = areas[i], alturas[i] + medio[i] - bajo[i]
        # Tipo sólo para el aspecto: 0 casa, 1 edificio medio, 2 torre, 3 nave o plaza comercial.
        tipo = 2 if h > 38 else 3 if area_m2 > 1800 and h < 16 else 1 if h > 10.5 or area_m2 > 700 else 0
        p = {"h": round(h * 10), "z": round(bajo[i] * 10), "t": tipo, "m": int(manzana[i]), "c": int(color[i])}
        p |= {k: int(v[i]) for k, v in (("u", uso), ("k", marca)) if v[i]}
        teselas.setdefault(cual(*centros[i]), {"edificios": [], "arboles": []})["edificios"].append({"geometry": g, "properties": p})
    lon, lat = DE_UTM(arboles[:, 0], arboles[:, 1])
    mx, my = A_MERC(lon, lat)
    suelo = elevacion(area.ciudad, lon, lat)
    for x, y, zz, h in zip(mx, my, suelo, arboles[:, 2]):
        teselas.setdefault(cual(x, y), {"edificios": [], "arboles": []})["arboles"].append(
            {"geometry": shapely.Point(x, y), "properties": {"h": round(float(h) * 10), "z": round(float(zz) * 10)}})
    with multiprocessing.get_context("fork").Pool(3) as p:
        salen = p.map(_codificar, teselas.items(), chunksize=2)
    escribir_pmtiles(area.salida / "ciudad.pmtiles", salen, TileType.MVT, Compression.GZIP, area.ciudad, Z, Z,
                     {"vector_layers": [{"id": "edificios", "fields": {}}, {"id": "arboles", "fields": {}}], "techos": paleta})
    area.guardar("area.json", {**area.config, "monumentos": monumentos, "teselas": sorted(k for k, *_ in ((t[0][1:],) for t in salen))})
    return {"teselas": len(salen), "edificios": len(geoms), "quitados": int(quitar.sum()), "con uso": int((uso > 0).sum()), "alturas corregidas": corregidas, "arboles": len(arboles),
            "MB": round(sum(len(d) for _, d in salen) / 1e6, 1), "bases": {m["id"]: m["base"] for m in monumentos}}
