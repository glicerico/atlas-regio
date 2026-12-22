# SPDX-License-Identifier: GPL-3.0-or-later
"""Textura de los cerros: Sentinel-2 (Copernicus), con color ajustado a la paleta del mapa."""
import io
import math
import os
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
from PIL import Image
from pmtiles.tile import Compression, TileType
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.warp import Resampling
from scipy.ndimage import gaussian_filter, zoom

from comun import CACHE, R, escribir_pmtiles, rango_teselas
from edificios import centros
from terreno import elevacion

ESCENA = ("https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/14/R/LP/2026/8/"
          "S2A_14RLP_20260813_0_L2A/TCI.tif")
ZMIN, ZMAX = 9, 14
LEJOS = np.array([206, 199, 188], np.float32)  # tono medio de techos y calles, para la ciudad sin 3D


def _merc(lon, lat):
    return (lon / 180 * R, math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * R / math.pi)


def _webp(x):
    q = io.BytesIO()
    Image.fromarray(x[1]).save(q, "WEBP", quality=82, method=4)
    return x[0], q.getvalue()


def procesar(area):
    os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
    claves = rango_teselas(area.sierra, ZMAX)
    x0, y0 = min(c[0] for c in claves), min(c[1] for c in claves)
    nx, ny = max(c[0] for c in claves) - x0 + 1, max(c[1] for c in claves) - y0 + 1
    lado = 2 * R / 2**ZMAX
    px = lado / 256
    t = from_origin(-R + x0 * lado, R - y0 * lado, px, px)
    guardado = CACHE / f"sentinel-{x0}-{y0}-{nx}-{ny}.npy"
    if guardado.exists():
        a = np.load(guardado)
    else:
        with rasterio.open("/vsicurl/" + ESCENA) as r, WarpedVRT(
                r, crs="EPSG:3857", transform=t, width=nx * 256, height=ny * 256,
                resampling=Resampling.cubic) as v:
            a = v.read().transpose(1, 2, 0)
        np.save(guardado, a)
    a = a.astype(np.float32)

    # Mancha urbana: densidad de edificios, suavizada. Va en cuartos de resolución.
    lon, lat = centros(area)
    mx = lon / 180 * R
    my = np.log(np.tan(math.pi / 4 + np.radians(lat) / 2)) * R / math.pi
    d, *_ = np.histogram2d((t.f - my) / px / 4, (mx - t.c) / px / 4,
                           bins=(ny * 64, nx * 64), range=((0, ny * 64), (0, nx * 64)))
    urbano = np.clip(gaussian_filter(d.astype(np.float32), 1.3) / 0.9, 0, 1)
    urbano = np.clip(zoom(urbano, 4, order=1), 0, 1)[..., None]

    verdor = np.clip((a[..., 1:2] - a[..., 0:1] + 14) / 16, 0, 1)
    verdor = np.clip(gaussian_filter(verdor[..., 0], 14)[..., None] * 3 - 1.4, 0, 1)
    gx = t.c + (np.arange(nx * 64) + 0.5) * px * 4
    gy = t.f - (np.arange(ny * 64) + 0.5) * px * 4
    lonr, latr = gx / R * 180, np.degrees(2 * np.arctan(np.exp(gy / R * math.pi)) - math.pi / 2)
    z = gaussian_filter(elevacion(area.sierra, *(v.ravel() for v in np.meshgrid(lonr, latr))).reshape(ny * 64, nx * 64), 1.5)
    ladera = np.hypot(*np.gradient(z, px * 4 * math.cos(math.radians(latr.mean()))))
    ladera = np.clip((zoom(gaussian_filter(ladera, 2), 4, order=1) - 0.07) / 0.09, 0, 1)[..., None]
    libre = np.clip((gaussian_filter(1 - urbano[..., 0], 1.5)[..., None] - 0.3) / 0.35, 0, 1)
    cerro = libre * np.maximum(ladera, verdor)

    # Realce suave del relieve fino, más luz y menos saturación.
    luz = a.mean(axis=2, keepdims=True)
    fino = luz - gaussian_filter(luz[..., 0], 2.2)[..., None]
    b = 255 * np.clip((a + 0.9 * fino) / 255, 0, 1) ** 0.82
    gris = b.mean(axis=2, keepdims=True)
    monte = np.clip(gris + (b - gris) * 1.22, 0, 255) * np.array([1.0, 1.03, 0.9])
    ciudad = LEJOS + (b - 178) * 0.3
    urbano = urbano * (1 - cerro)
    monte = monte + (np.array([196, 204, 168]) - monte) * 0.6 * (1 - libre * ladera)  # el campo y los baldíos, más tenues que los cerros
    color = np.clip(monte * (1 - urbano) + ciudad * urbano, 0, 255)

    # Donde hay edificios en 3D el suelo lo dibujan las capas vectoriales.
    (cx0, cy0), (cx1, cy1) = _merc(*area.ciudad[:2]), _merc(*area.ciudad[2:])
    xs = t.c + (np.arange(nx * 256) + 0.5) * px
    ys = t.f - (np.arange(ny * 256) + 0.5) * px
    rampa = lambda v, a0, a1: np.clip(np.minimum(v - a0, a1 - v) / 260, 0, 1)
    # En la ciudad sólo queda la imagen donde hay monte (los baldíos se verían borrosos de cerca); en el campo queda completa.
    poblado = np.clip(gaussian_filter(np.minimum(d, 6).astype(np.float32), 9) / 0.5 - 0.2, 0, 1)
    dentro = (np.outer(rampa(ys, cy0, cy1), rampa(xs, cx0, cx1)) * np.clip(zoom(poblado, 4, order=1), 0, 1))[..., None]
    alfa = 255 * (1 - dentro * (1 - cerro))
    img = np.concatenate([color, alfa], axis=2).round().astype(np.uint8)

    trabajos = []
    for z in range(ZMAX, ZMIN - 1, -1):
        f = 2 ** (ZMAX - z)
        ox, oy = x0 % f * 256 // f, y0 % f * 256 // f
        nivel = np.asarray(Image.fromarray(img).resize((nx * 256 // f, ny * 256 // f), Image.LANCZOS)) if f > 1 else img
        X0, Y0 = x0 // f, y0 // f
        alto, ancho = (oy + nivel.shape[0] + 255) // 256, (ox + nivel.shape[1] + 255) // 256
        lienzo = np.zeros((alto * 256, ancho * 256, 4), np.uint8)
        lienzo[oy:oy + nivel.shape[0], ox:ox + nivel.shape[1]] = nivel
        for j in range(alto):
            for i in range(ancho):
                trabajos.append(((z, X0 + i, Y0 + j), lienzo[j * 256:j * 256 + 256, i * 256:i * 256 + 256]))
    with ThreadPoolExecutor(8) as p:
        teselas = list(p.map(_webp, trabajos))
    escribir_pmtiles(area.salida / "imagen.pmtiles", teselas, TileType.WEBP, Compression.NONE,
                     area.sierra, ZMIN, ZMAX, {})
    return {"teselas": len(teselas), "MB": round(sum(len(d) for _, d in teselas) / 1e6, 1)}
