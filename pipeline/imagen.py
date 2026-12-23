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
ZCERCA = 16  # los cerros junto a la ciudad llevan dos niveles más
LEJOS = np.array([206, 199, 188], np.float32)  # tono medio de techos y calles, para la ciudad sin 3D


def _merc(lon, lat):
    return (lon / 180 * R, math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) * R / math.pi)


def _codificar(trabajos, calidad=82):
    """[(clave, cuadro RGBA)] a WebP. Los cuadros vacíos se omiten."""
    def webp(x):
        q = io.BytesIO()
        Image.fromarray(x[1]).save(q, "WEBP", quality=calidad, method=4)
        return x[0], q.getvalue()
    with ThreadPoolExecutor(8) as p:
        return list(p.map(webp, [t for t in trabajos if t[1][..., 3].any()]))


def _piramide(img, x0, y0):
    """Teselas de ZMAX a ZMIN de una imagen cuya esquina es la tesela (x0, y0) de ZMAX."""
    ny, nx = img.shape[0] // 256, img.shape[1] // 256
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
                yield (z, X0 + i, Y0 + j), lienzo[j * 256:j * 256 + 256, i * 256:i * 256 + 256]


def _ruido(semilla, *escalas):
    """Ruido parejo que se repite sin costura cada 1024 pixeles (una tesela z14 vista a z16)."""
    azar, s = np.random.default_rng(semilla), 0
    for radio, peso in escalas:
        n = gaussian_filter(azar.standard_normal((1024, 1024)), radio, mode="wrap")
        s = s + n * (peso / n.std())
    return (s / s.std()).astype(np.float32)[..., None]


def _ampliar(m, j, i):
    """La tesela z14 (i, j) de una capa, cuatro veces más grande y sin costura con sus vecinas."""
    f = np.pad(m[max(j * 256 - 4, 0):j * 256 + 260, max(i * 256 - 4, 0):i * 256 + 260],
               ((4 * (j == 0), 0), (4 * (i == 0), 0), (0, 0)), "edge")
    f = np.pad(f, ((0, 264 - f.shape[0]), (0, 264 - f.shape[1]), (0, 0)), "edge")
    return np.stack([np.asarray(Image.fromarray(f[..., k].astype(np.float32)).resize((1024, 1024), Image.BICUBIC, box=(4, 4, 260, 260)))
                     for k in range(f.shape[2])], axis=2)


def _matorral(a, monte, j, i):
    """Una tesela z14 de cerro junto a la ciudad, dibujada a z16. `monte` trae dos capas: dónde hay cerro y qué tan adentro queda.

    El color y qué tan tupido va salen de Sentinel (10 m); las matas son una textura generada, no plantas reales."""
    c, (m, dentro) = np.clip(_ampliar(a, j, i), 1, 255), np.split(_ampliar(monte, j, i), 2, axis=2)
    luz = c.mean(axis=2, keepdims=True)
    tupido = np.clip((c[..., 1:2] - c[..., 0:1] + 22) / 34, 0, 1) * np.clip((190 - luz) / 90, 0, 1)
    # Aclara el monte y apaga los caminos y cortes de tierra, que salían casi blancos.
    tono = 255 * (luz / 255) ** 0.68
    tono = np.where(tono > 125, 125 + (tono - 125) * 0.5, tono)
    matiz = TIERRA + (HOJA - TIERRA) * tupido
    color = tono * (matiz + np.clip(c / luz - matiz, -0.25, 0.25) * (0.35 + 0.35 * tupido))  # sin techos rojos ni azules
    mata = np.clip((MATAS - 1.1 + 2.0 * tupido) / 1.3 + 0.5, 0, 1)
    color += (tupido - mata) * np.array([80, 58, 54], np.float32) + BULTO * 12
    # La orilla termina entre matas, no en un degradado.
    alfa = np.clip((m - 0.5 + 0.2 * MATAS) / 0.14, 0, 1) * np.clip(dentro, 0, 1)
    return np.concatenate([np.clip(color, 0, 255), 255 * alfa], axis=2).round().astype(np.uint8)


TIERRA, HOJA = np.array([1.1, 1.0, 0.82], np.float32), np.array([0.94, 1.16, 0.76], np.float32)
MATAS = np.clip(_ruido(7, (1.8, 1), (4.5, 1.2), (11, 0.7)), -2, 2)
BULTO = np.roll(MATAS, 1, 0) - np.roll(MATAS, -1, 0)  # luz desde el sur, donde siempre anda el sol


def _cerros(a, monte, x0, y0):
    """Teselas de los cerros junto a la ciudad, de ZMIN a ZCERCA."""
    ny, nx = a.shape[0] // 256, a.shape[1] // 256
    img, finas = np.zeros((*a.shape[:2], 4), np.uint8), []
    for j in range(ny):
        for i in range(nx):
            v = np.s_[j * 256:j * 256 + 256, i * 256:i * 256 + 256]
            if not ((monte[v][..., 0] > 0.2) & (monte[v][..., 1] > 0)).any():
                continue
            c = _matorral(a, monte, j, i)
            for z in range(ZCERCA, ZMAX, -1):
                f, n = 2 ** (ZCERCA - z), 2 ** (z - ZMAX)
                c = c if f == 1 else np.asarray(Image.fromarray(c).resize((1024 // f,) * 2, Image.BOX))
                finas += _codificar([((z, (x0 + i) * n + u, (y0 + j) * n + w), c[w * 256:w * 256 + 256, u * 256:u * 256 + 256])
                                     for w in range(n) for u in range(n)], 70)
            img[v] = np.asarray(Image.fromarray(c).resize((256, 256), Image.BOX))
    return finas + _codificar(_piramide(img, x0, y0), 78)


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
    # Los cerros de la ciudad se dibujan aparte, con más detalle; la imagen se apaga debajo de ellos.
    alfa = 255 * (1 - dentro * (1 - cerro * np.clip((0.85 - dentro) / 0.3, 0, 1)))
    img = np.concatenate([color, alfa], axis=2).round().astype(np.uint8)
    teselas = _codificar(_piramide(img, x0, y0))
    escribir_pmtiles(area.salida / "imagen.pmtiles", teselas, TileType.WEBP, Compression.NONE, area.sierra, ZMIN, ZMAX, {})

    monte = np.concatenate([libre * ladera, np.clip((dentro - 0.05) / 0.5, 0, 1)], axis=2).astype(np.float32)
    finas = _cerros(a, monte, x0, y0)
    escribir_pmtiles(area.salida / "monte.pmtiles", finas, TileType.WEBP, Compression.NONE, area.sierra, ZMIN, ZCERCA, {})
    return {n: {"teselas": len(t), "MB": round(sum(len(d) for _, d in t) / 1e6, 1)} for n, t in (("imagen", teselas), ("monte", finas))}
