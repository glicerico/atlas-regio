# SPDX-License-Identifier: GPL-3.0-or-later
"""Árboles a partir del mapa de altura de copas de Meta y WRI (alrededor de 1 m)."""
import math
import os

import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy.ndimage import gaussian_filter, maximum_filter

from comun import CACHE

COPAS = ("https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/"
         "alsgedi_global_v6_float/chm/{}.tif")
ALTURA_MIN = 3


def _cuadrante(lon, lat, z=9):
    n = 2**z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return "".join(str(((x >> i) & 1) + 2 * ((y >> i) & 1)) for i in range(z - 1, -1, -1))


def copas(area):
    x0, y0, x1, y1 = (round(v) for v in area.ciudad_utm)
    t = from_origin(x0, y1, 1, 1)
    guardado = CACHE / f"copas-{x0}-{y0}-{x1}-{y1}.npy"
    if guardado.exists():
        return np.load(guardado), t
    os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
    a = np.zeros((y1 - y0, x1 - x0), np.float32)
    o, s, e, n = area.ciudad
    for c in {_cuadrante(x, y) for x in (o, e) for y in (s, n)}:
        with rasterio.open("/vsicurl/" + COPAS.format(c)) as r:
            parte = np.zeros_like(a)
            reproject(rasterio.band(r, 1), parte, dst_transform=t, dst_crs="EPSG:32614", resampling=Resampling.bilinear, num_threads=6)
            a = np.maximum(a, parte)
    np.save(guardado, a)
    return a, t


def arboles_utm(area, edificios):
    """Matriz (x, y, altura): la punta de cada copa, sin las que caen sobre un techo."""
    a, t = copas(area)
    techos = rasterize(edificios, out_shape=a.shape, transform=t, all_touched=True, dtype=np.uint8)
    alto, ancho = a.shape
    disco, orilla, paso, salen = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.3, 10, 2000, []
    for y in range(0, alto, paso):  # por bloques con orilla, para no llenar la memoria
        for x in range(0, ancho, paso):
            y0, x0 = max(y - orilla, 0), max(x - orilla, 0)
            corte = np.s_[y0:min(y + paso + orilla, alto), x0:min(x + paso + orilla, ancho)]
            v = np.where(techos[corte] == 1, 0, a[corte])
            i, j = np.ogrid[y0:y0 + v.shape[0], x0:x0 + v.shape[1]]
            b = gaussian_filter(v, 0.8) + ((i * ancho + j) * 7919 % 1009) / 1e5  # desempate estable
            i, j = np.nonzero((v >= ALTURA_MIN) & (b == maximum_filter(b, footprint=disco)))
            h, i, j = v[i, j], i + y0, j + x0
            ok = (i >= y) & (i < y + paso) & (j >= x) & (j < x + paso)
            salen.append(np.c_[t.c + j[ok] + 0.5, t.f - i[ok] - 0.5, h[ok]])
    return np.concatenate(salen)
