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
from scipy.ndimage import map_coordinates

from comun import RAIZ, descargar, escribir_pmtiles, rango_teselas

URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
ZMIN, ZMAX = 8, 13


def _bajar(claves):
    with ThreadPoolExecutor(12) as t:
        return list(t.map(lambda c: descargar(URL.format(*c)).read_bytes(), claves))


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
    return _nivelar(m, x0, y0), x0, y0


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
    for z, x, y in [c for c in claves if c[0] == ZMAX]:
        v = m[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256].astype(np.float64) + 32768
        rgb = np.stack([v // 256, v % 256, v % 1 * 256], axis=2).astype(np.uint8)
        q = io.BytesIO()
        Image.fromarray(rgb).save(q, "PNG", optimize=True)
        teselas[z, x, y] = q.getvalue()
    escribir_pmtiles(area.salida / "terreno.pmtiles", teselas.items(), TileType.PNG,
                     Compression.NONE, area.sierra, ZMIN, ZMAX, {})
    return {"teselas": len(claves)}
