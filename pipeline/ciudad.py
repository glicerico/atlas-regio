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

from arboles import arboles_utm
from comun import A_MERC, A_UTM, CACHE, DE_UTM, R, RAIZ, escribir_pmtiles, transform
from edificios import edificios_utm
from terreno import elevacion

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
    todos = edificios_utm(area)
    quitar, sin_arboles = set(), []
    for m in monumentos:
        # "quita": círculos [este, norte, radio] en metros desde el centro; borran los edificios genéricos de ese lugar.
        x, y = A_UTM(*m["centro"])
        for u, v, r in m.pop("quita"):
            c = shapely.Point(x + u, y + v).buffer(r)
            sin_arboles.append(c)
            quitar |= {i for i, e in enumerate(todos) if e[0].centroid.within(c) or (e[0].intersects(c) and e[0].intersection(c).area > 0.4 * e[0].area)}
        m["base"] = round(float(elevacion(area.ciudad, *m["centro"])), 1)
    todos = [e for i, e in enumerate(todos) if i not in quitar]
    geoms = np.array([e[0] for e in todos], dtype=object)

    # Suelo de cada edificio: el punto más bajo de su contorno, para que ninguno quede flotando.
    xy, dueno = shapely.get_coordinates(geoms, return_index=True)
    z = elevacion(area.ciudad, *DE_UTM(xy[:, 0], xy[:, 1]))
    bajo = np.full(len(geoms), np.inf)
    np.minimum.at(bajo, dueno, z)
    medio = np.bincount(dueno, z) / np.bincount(dueno)

    # Manzana de cada edificio, para pintarlo con el dato de su manzana (posición en manzanas.json).
    arbol = shapely.STRtree(shapely.get_parts(shapely.from_wkb((CACHE / f"manzanas-{area.config['id']}.wkb").read_bytes())))
    (i, j), d = arbol.query_nearest(shapely.centroid(geoms), max_distance=25, return_distance=True, all_matches=False)
    manzana = np.full(len(geoms), -1)
    manzana[i] = j

    arboles = arboles_utm(area, geoms)
    arboles = arboles[~shapely.contains_xy(shapely.union_all(sin_arboles), arboles[:, 0], arboles[:, 1])]
    teselas = {}
    cual = lambda mx, my: (math.floor((mx + R) / LADO), math.floor((R - my) / LADO))
    enm = np.array([transform(A_MERC, transform(DE_UTM, g)) for g in geoms], dtype=object)
    for i, (g, e) in enumerate(zip(enm, todos)):
        c = shapely.centroid(g)
        area_m2, h = e[0].area, e[1] + medio[i] - bajo[i]
        # Tipo sólo para el aspecto: 0 casa, 1 edificio medio, 2 torre, 3 nave o plaza comercial.
        tipo = 2 if h > 38 else 3 if area_m2 > 1800 and h < 16 else 1 if h > 10.5 or area_m2 > 700 else 0
        teselas.setdefault(cual(c.x, c.y), {"edificios": [], "arboles": []})["edificios"].append(
            {"geometry": g, "properties": {"h": round(h * 10), "z": round(bajo[i] * 10), "t": tipo, "m": int(manzana[i]), **({"n": e[3]} if e[3] else {})}})
    lon, lat = DE_UTM(arboles[:, 0], arboles[:, 1])
    mx, my = A_MERC(lon, lat)
    suelo = elevacion(area.ciudad, lon, lat)
    for x, y, zz, h in zip(mx, my, suelo, arboles[:, 2]):
        teselas.setdefault(cual(x, y), {"edificios": [], "arboles": []})["arboles"].append(
            {"geometry": shapely.Point(x, y), "properties": {"h": round(float(h) * 10), "z": round(float(zz) * 10)}})
    with multiprocessing.get_context("fork").Pool() as p:
        salen = p.map(_codificar, teselas.items(), chunksize=2)
    escribir_pmtiles(area.salida / "ciudad.pmtiles", salen, TileType.MVT, Compression.GZIP, area.ciudad, Z, Z,
                     {"vector_layers": [{"id": "edificios", "fields": {}}, {"id": "arboles", "fields": {}}]})
    area.guardar("area.json", {**area.config, "monumentos": monumentos, "teselas": sorted(k for k, *_ in ((t[0][1:],) for t in salen))})
    return {"teselas": len(salen), "edificios": len(todos), "quitados": len(quitar), "arboles": len(arboles),
            "MB": round(sum(len(d) for _, d in salen) / 1e6, 1), "bases": {m["id"]: m["base"] for m in monumentos}}
