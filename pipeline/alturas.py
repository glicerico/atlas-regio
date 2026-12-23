# SPDX-License-Identifier: GPL-3.0-or-later
"""Corrige las alturas que se contradicen entre fuentes o con el tamaño de la huella."""
import os
import pickle
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import shapely

from comun import A_UTM, CACHE
from edificios import _fuentes_alturas, _percentiles, _raster_alturas


def _satelite(area, geoms):
    """Altura satelital de unos cuantos edificios: el percentil 75, o la mediana si la huella es grande y puede ser la base de una torre."""
    guardado = CACHE / f"satelite-registrados-{area.config['id']}-{len(geoms)}.pickle"
    if not guardado.exists():
        os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
        c, fuentes, salen = shapely.get_coordinates(shapely.centroid(geoms)), _fuentes_alturas(), np.full(len(geoms), np.nan)

        def medir(b):
            i = np.flatnonzero((c >= b[:2]).all(1) & (c < b[2:]).all(1))
            if len(i):
                r = _raster_alturas(fuentes, b[0] - 60, b[1] - 60, b[2] + 60, b[3] + 60)
                salen[i] = np.where(shapely.area(geoms[i]) > 2000, _percentiles(geoms[i], *r, 50), _percentiles(geoms[i], *r))

        with ThreadPoolExecutor(10) as p:
            list(p.map(medir, area.bloques(2000)))
        guardado.write_bytes(pickle.dumps(salen))
    return pickle.loads(guardado.read_bytes())


def corregir(area, geoms, alturas, origen):
    """(alturas, cuántas cambiaron). `origen`: 0 registrada, 1 por pisos, 2 satélite, 3 supuesta."""
    alturas, areas, indice = alturas.copy(), shapely.area(geoms), shapely.STRtree(geoms)
    antes = alturas.copy()

    # Registros atrasados: dos pisos anotados donde el satélite ya mide una torre. No cuenta la base que tiene su torre dibujada encima.
    i = np.flatnonzero((origen < 2) & (areas > 250))
    medida = _satelite(area, geoms[i])
    a, b = indice.query(geoms[i], predicate="intersects")
    tapa = (alturas[b] > 1.5 * alturas[i[a]]) & (b != i[a])
    encima = np.bincount(a[tapa], shapely.area(shapely.intersection(geoms[i[a[tapa]]], geoms[b[tapa]])), len(i))
    ok = (medida > 24) & (medida > 1.8 * alturas[i]) & (encima < 0.15 * areas[i])
    alturas[i[ok]] = medida[ok]

    # El satélite confunde un anexo chico con la torre vecina: sin otra torre pegada, una huella chica no puede ser tan alta.
    alto = np.flatnonzero(alturas > 24)
    a, b = shapely.STRtree(geoms[alto]).query(geoms[alto], predicate="dwithin", distance=2.5)
    parecidos = alturas[alto][b] > 0.7 * alturas[alto][a]
    junta = np.bincount(a[parecidos], areas[alto][b[parecidos]], len(alto))
    alturas[alto] = np.minimum(alturas[alto], np.where((origen[alto] == 2) & (junta < 300), 3 * np.sqrt(junta) + 3, np.inf))

    for c in area.config.get("alturas", []):  # a mano: obras que no llegaron a la altura registrada
        dentro = indice.query(shapely.Point(*A_UTM(*c["punto"])), predicate="intersects")
        alturas[dentro] = np.minimum(alturas[dentro], c["altura"])
    return np.round(alturas, 1), int((np.abs(alturas - antes) > 0.1).sum())
