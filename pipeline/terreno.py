# SPDX-License-Identifier: GPL-3.0-or-later
"""Relieve: teselas Terrarium de Tilezen (en México usan el relieve continental del INEGI)."""
import functools
import io
import math
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image
from pmtiles.tile import Compression, TileType
from scipy.ndimage import map_coordinates

from comun import descargar, escribir_pmtiles, rango_teselas

URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
ZMIN, ZMAX = 8, 13


def _bajar(claves):
    with ThreadPoolExecutor(12) as t:
        return list(t.map(lambda c: descargar(URL.format(*c)).read_bytes(), claves))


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
    return m, x0, y0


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
    escribir_pmtiles(area.salida / "terreno.pmtiles", zip(claves, _bajar(claves)), TileType.PNG,
                     Compression.NONE, area.sierra, ZMIN, ZMAX, {})
    return {"teselas": len(claves)}
