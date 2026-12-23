# SPDX-License-Identifier: GPL-3.0-or-later
"""Árboles a partir del mapa de altura de copas de Meta y WRI (alrededor de 1 m)."""
import hashlib
import math
import multiprocessing
import os
import time
from pathlib import Path

import numpy as np
import rasterio
import rasterio.errors
import shapely
from rasterio._err import CPLE_BaseError
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy.ndimage import gaussian_filter, maximum_filter
from scipy.spatial import cKDTree

from comun import CACHE, DE_UTM

COPAS = ("https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/"
         "alsgedi_global_v6_float/chm/{}.tif")
ALTURA_MIN = 3
CERCA = 220  # metros al edificio más próximo


def _cuadrante(lon, lat, z=9):
    n = 2**z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return "".join(str(((x >> i) & 1) + 2 * ((y >> i) & 1)) for i in range(z - 1, -1, -1))


def _copas(x0, y0, x1, y1):
    """Altura de copa de un bloque, en cuadros de 1 m."""
    t = from_origin(x0, y1, 1, 1)
    a = np.zeros((y1 - y0, x1 - x0), np.float32)
    lon, lat = DE_UTM([x0, x0, x1, x1], [y0, y1, y0, y1])
    for c in {_cuadrante(x, y) for x, y in zip(lon, lat)}:
        for intento in range(5):  # son miles de lecturas por red y alguna llega a fallar
            try:
                with rasterio.open("/vsicurl/" + COPAS.format(c)) as r:
                    parte = np.zeros_like(a)
                    reproject(rasterio.band(r, 1), parte, dst_transform=t, dst_crs="EPSG:32614", resampling=Resampling.bilinear)
                break
            except (rasterio.errors.RasterioError, CPLE_BaseError):
                if intento == 4:
                    raise
                time.sleep(3 * 2**intento)
        np.maximum(a, parte, out=a)
    return a, t


def _bloque(b):
    """Árboles de un bloque. Usa _CIUDAD, heredado por los procesos hijos."""
    edificios, indice, vecinos = _CIUDAD
    disco, orilla = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.3, 10
    x0, y0, x1, y1 = b
    if not len(indice.query(shapely.box(x0 - CERCA, y0 - CERCA, x1 + CERCA, y1 + CERCA))):
        return np.empty((0, 3))
    a, t = _copas(x0 - orilla, y0 - orilla, x1 + orilla, y1 + orilla)
    i = indice.query(shapely.box(x0 - orilla, y0 - orilla, x1 + orilla, y1 + orilla))
    if len(i):
        a[rasterize(edificios[i], out_shape=a.shape, transform=t, all_touched=True, dtype=np.uint8) == 1] = 0
    i, j = np.ogrid[:a.shape[0], :a.shape[1]]
    s = gaussian_filter(a, 0.8) + ((i * 4021 + j) * 7919 % 1009) / 1e5  # desempate estable
    i, j = np.nonzero((a >= ALTURA_MIN) & (s == maximum_filter(s, footprint=disco)))
    x, y, h = t.c + j + 0.5, t.f - i - 0.5, a[i, j]
    p = np.c_[x, y, h][(x >= x0) & (x < x1) & (y >= y0) & (y < y1)]
    return p[np.isfinite(vecinos.query(p[:, :2], distance_upper_bound=CERCA)[0])] if len(p) else p


def arboles_utm(area, edificios):
    """Matriz (x, y, altura): la punta de cada copa, sin las que caen sobre un techo.

    Sólo cerca de la ciudad: el monte de la sierra ya lo muestra la imagen de satélite."""
    os.environ |= {"GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR", "GDAL_HTTP_MAX_RETRY": "5", "GDAL_HTTP_RETRY_DELAY": "2"}
    guardado = CACHE / f"arboles-{hashlib.sha256(Path(__file__).read_bytes() + repr((area.ciudad, len(edificios))).encode()).hexdigest()[:16]}.npy"
    if guardado.exists():
        return np.load(guardado)
    global _CIUDAD
    _CIUDAD = edificios, shapely.STRtree(edificios), cKDTree(shapely.get_coordinates(shapely.centroid(edificios)))
    with multiprocessing.get_context("fork").Pool(5) as p:
        salen = np.concatenate(p.map(_bloque, area.bloques(2000), chunksize=1))
    np.save(guardado, salen)
    return salen
