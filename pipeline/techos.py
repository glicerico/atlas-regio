# SPDX-License-Identifier: GPL-3.0-or-later
"""Color de cada techo a partir de Sentinel-2 (Copernicus, 10 m por pixel), resumido en una paleta corta."""
import os
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
import shapely
from rasterio.features import rasterize
from rasterio.windows import from_bounds
from scipy.cluster.vq import kmeans, vq

from comun import CACHE
from imagen import ESCENA

COLORES = 32
PX = 10
NEUTRO = np.array([0.52, 0.52, 0.495])  # albedo lineal al que va el techo mediano de la ciudad
GRANDE = 400  # m²: desde aquí el techo llena al menos un pixel; una casa se mezcla con su patio y su calle
A_XYZ = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]) / np.array([[.9505], [1], [1.089]])


def _escena(area):
    """Reflectancia (rojo, verde, azul, infrarrojo) de la ciudad. La imagen TCI no sirve: satura los techos blancos."""
    os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
    x0, y0, x1, y1 = (int(v // PX * PX) for v in area.ciudad_utm)
    guardado = CACHE / f"sentinel-bandas-{x0}-{y0}-{x1}-{y1}.npy"

    def banda(b):
        with rasterio.open("/vsicurl/" + ESCENA.replace("TCI", b)) as r:
            return r.read(1, window=from_bounds(x0, y0, x1 + PX, y1 + PX, r.transform))

    if not guardado.exists():
        with ThreadPoolExecutor(3) as p:
            np.save(guardado, np.stack(list(p.map(banda, ["B04", "B03", "B02", "B08"])), axis=-1))
    return np.load(guardado).astype(np.float32) / 1e4, rasterio.transform.from_origin(x0, y1 + PX, PX, PX)


def _medianas(v, grupo, n):
    """Mediana por grupo de cada columna de v; NaN donde no hay datos."""
    salen, cuantos = np.full((n, v.shape[1]), np.nan), np.bincount(grupo, minlength=n)
    con, inicio = cuantos > 0, np.cumsum(cuantos) - cuantos
    for k in range(v.shape[1]):
        salen[con, k] = v[np.lexsort((v[:, k], grupo)), k][(inicio + cuantos // 2)[con]]
    return salen


def _lab(c):
    t = np.cbrt(np.clip(c, 1e-4, None) @ A_XYZ.T)
    return np.stack([116 * t[..., 1] - 16, 500 * (t[..., 0] - t[..., 1]), 200 * (t[..., 1] - t[..., 2])], axis=-1)


def _rgb(lab):
    y = (lab[..., 0] + 16) / 116
    t = np.stack([y + lab[..., 1] / 500, y, y - lab[..., 2] / 200], axis=-1)
    return np.clip(t**3 @ np.linalg.inv(A_XYZ).T, 0, 1)


def _ajustar(v, contraste, croma):
    """Lleva el tono mediano a nuestro neutro y abre el contraste.

    Aviva sólo los techos con color claro (rojos, ocres y azules). Los tintes leves quedan casi grises, y el verde y el
    magenta se apagan: casi siempre son árboles vecinos o el desfase entre bandas."""
    d, m = _lab(v / np.median(v, axis=0) * NEUTRO), _lab(NEUTRO)
    d[:, 0] = np.clip(m[0] + (d[:, 0] - m[0]) * contraste, 36, 95)
    x, y = (d[:, 1:] - m[1:]).T
    x, y = x * np.where((x > 0) & (y > 0), 1, 0.4), y * np.where((y < 0) | (x > 0), 1, 0.6)
    fuerza = np.hypot(x, y)
    fuerza = np.minimum(np.interp(fuerza, [3, 10], [0.9, croma]), 48 / np.maximum(fuerza, 1e-6))
    d[:, 1:] = m[1:] + np.c_[x, y] * fuerza[:, None]
    return d


def _muestras(area, geoms, manzana):
    """Reflectancia de cada techo y si se trata como casa."""
    a, t = _escena(area)
    n = len(geoms)
    c = shapely.get_coordinates(shapely.centroid(geoms))
    fila = np.clip(((t.f - c[:, 1]) / PX).astype(int), 0, a.shape[0] - 1)
    col = np.clip(((c[:, 0] - t.c) / PX).astype(int), 0, a.shape[1] - 1)
    propio = a[fila, col]

    # Techos grandes: mediana de los pixeles cuyo centro cae a más de medio pixel de la orilla.
    g = np.flatnonzero(shapely.area(geoms) > GRANDE)
    dentro = shapely.buffer(geoms[g], -PX / 2)
    g, dentro = g[~shapely.is_empty(dentro)], dentro[~shapely.is_empty(dentro)]
    ids = rasterize(zip(dentro, g + 1), out_shape=a.shape[:2], transform=t, dtype=np.int32)
    medido = _medianas(a[ids > 0][:, :3], ids[ids > 0] - 1, n)
    casa = np.isnan(medido[:, 0])

    # Casas: tono de la manzana, más parte de la variación que alcanza a ver el satélite. Sin pixeles de árboles.
    verde = (propio[:, 3] - propio[:, 0]) / (propio[:, 3] + propio[:, 0] + 1e-6) > 0.3
    propio, sirve = propio[:, :3], casa & ~verde
    cuadro = manzana.max() + 1 + fila // 12 * a.shape[1] + col // 12  # donde no hay manzana, cuadros de 120 m
    _, bloque = np.unique(np.where(manzana >= 0, manzana, cuadro), return_inverse=True)
    tono = _medianas(propio[sirve], bloque[sirve], bloque.max() + 1)
    tono = np.where(np.isnan(tono), np.median(propio[sirve], axis=0), tono)[bloque]
    tono[~verde] += 0.75 * (propio - tono)[~verde]
    return np.where(casa[:, None], tono, medido), casa


def _resumir(v, casa):
    """(paleta en hexadecimal, posición de cada techo en ella)"""
    azar, lab = np.random.default_rng(7), np.empty(v.shape)
    lab[casa] = _ajustar(v[casa], 1.25, 3.6) + azar.normal(0, [2.5, 0.8, 1.2], (casa.sum(), 3))
    lab[~casa] = _ajustar(v[~casa], 1.25, 2.4)
    # Los techos de color son pocos: cada tono pesa menos que su cantidad, para que no se pierdan entre los claros.
    tonos, cuantos = np.unique((lab / 3).round(), axis=0, return_counts=True)
    tonos, cuantos = tonos[cuantos > 2] * 3, cuantos[cuantos > 2] ** 0.6
    paleta, _ = kmeans(tonos[azar.choice(len(tonos), 40000, p=cuantos / cuantos.sum())], COLORES, iter=4, seed=7)
    paleta = paleta[np.argsort(paleta[:, 0])]
    hexa = ["#" + "".join(f"{round(c * 255):02x}" for c in f ** (1 / 2.2)) for f in _rgb(paleta)]
    return hexa, vq(lab, paleta)[0]


def colores(area, geoms, manzana):
    """(paleta en hexadecimal, posición en ella de cada edificio)"""
    return _resumir(*_muestras(area, geoms, manzana))
