# SPDX-License-Identifier: GPL-3.0-or-later
"""Huellas de Overture Maps (ODbL) con alturas de Google Open Buildings 2.5D (CC BY 4.0)."""
import functools
import hashlib
import json
import os
import pickle
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import duckdb
import numpy as np
import rasterio
import shapely
from rasterio.features import rasterize
from rasterio.windows import from_bounds

from comun import A_UTM, CACHE, descargar_json, transform

VERSION = "2026-12-16.0"
STAC = f"https://stac.overturemaps.org/{VERSION}/buildings/building/collection.json"
ALTURAS = ("https://storage.googleapis.com/open-buildings-temporal-data/v1/manifests/"
           "87_EPSG_32614_2023_06_30.json")
RES = 2  # metros; la medición de Google tiene unos 4 m de detalle real
METROS_POR_PISO = 3.2


def _archivos(bbox):
    indice = CACHE / f"overture-{VERSION}.json"
    if not indice.exists():
        enlaces = [urllib.parse.urljoin(STAC, e["href"])
                   for e in descargar_json(STAC)["links"] if e["rel"] == "item"]
        with ThreadPoolExecutor(16) as t:
            fichas = list(t.map(descargar_json, enlaces))
        indice.write_text(json.dumps([
            [f["bbox"], next(a["href"] for a in f["assets"].values()
                             if a["href"].startswith("http"))] for f in fichas]))
    o, s, e, n = bbox
    return [u for b, u in json.loads(indice.read_text())
            if b[0] < e and b[2] > o and b[1] < n and b[3] > s]


def _consultar(columnas, bbox):
    o, s, e, n = bbox
    con = duckdb.connect()
    con.sql("install httpfs; load httpfs; install spatial; load spatial")
    return con.execute(f"select {columnas} from read_parquet(?) where bbox.xmin < ? and bbox.xmax > ? "
                       "and bbox.ymin < ? and bbox.ymax > ?", [_archivos(bbox), e, o, n, s])


@functools.cache
def centros(area):
    """Centro aproximado de cada edificio de la zona metropolitana: (lon, lat)."""
    ruta = CACHE / f"centros-{VERSION}-{area.config['id']}.npy"
    if not ruta.exists():
        t = _consultar("(bbox.xmin + bbox.xmax) / 2 x, (bbox.ymin + bbox.ymax) / 2 y", area.sierra).fetchnumpy()
        np.save(ruta, np.array([t["x"], t["y"]], dtype=np.float64))
    return np.load(ruta)


def _fuentes_alturas():
    """[(url, oeste, sur, este, norte)] de las imágenes de altura."""
    m, salen = descargar_json(ALTURAS), []
    for f in (f for t in m["tilesets"] for f in t["sources"]):
        a, d = f["affineTransform"], f["dimensions"]
        x0, y1 = a["translateX"], a["translateY"]
        salen.append(((m["uriPrefix"] + f["uris"][0]).replace("gs://", "/vsicurl/https://storage.googleapis.com/"),
                      x0, y1 + a["scaleY"] * d["height"], x0 + a["scaleX"] * d["width"], y1))
    return salen


def _raster_alturas(fuentes, x0, y0, x1, y1):
    """Altura construida de un bloque en cuadros de 2 m, en UTM."""
    forma = (round((y1 - y0) / RES), round((x1 - x0) / RES))
    salida = np.zeros(forma, np.float32)
    for url, fx0, fy0, fx1, fy1 in fuentes:
        if fx0 >= x1 or fx1 <= x0 or fy0 >= y1 or fy1 <= y0:
            continue
        with rasterio.open(url) as r:
            bandas = {b: k + 1 for k, b in enumerate(r.descriptions)}
            a, p = r.read([bandas["building_height"], bandas["building_presence"]],
                          window=from_bounds(x0, y0, x1, y1, r.transform), out_shape=(2, *forma), boundless=True, fill_value=0)
        np.maximum(salida, np.where(np.nan_to_num(p) > 0.3, np.nan_to_num(a), 0), out=salida)
    return salida, rasterio.transform.from_origin(x0, y1, RES, RES)


def _percentiles(geoms, raster, t, p=75):
    """Percentil de altura de cada polígono, todos a la vez."""
    ids = rasterize(((g, i + 1) for i, g in enumerate(geoms)), out_shape=raster.shape, transform=t, dtype=np.int32)
    ok = (ids > 0) & (raster > 0)
    i, v = ids[ok] - 1, raster[ok]
    orden = np.lexsort((v, i))
    i, v = i[orden], v[orden]
    n = np.bincount(i, minlength=len(geoms))
    inicio = np.concatenate([[0], np.cumsum(n)[:-1]])
    salen = np.full(len(geoms), np.nan)
    con = n >= 4
    salen[con] = v[inicio[con] + ((n[con] - 1) * p / 100).round().astype(int)]
    return salen


@functools.cache
def edificios_utm(area):
    """(polígonos UTM, alturas, origen de cada altura)"""
    clave = hashlib.sha256(Path(__file__).read_bytes() + repr(area.ciudad).encode()).hexdigest()[:16]
    guardado = CACHE / f"edificios-{clave}.pickle"
    if guardado.exists():
        return pickle.loads(guardado.read_bytes())
    t = _consultar("st_aswkb(geometry) g, height, num_floors, id", area.ciudad).fetchnumpy()
    geoms = shapely.make_valid(transform(A_UTM, shapely.from_wkb(np.array([bytes(g) for g in t["g"]], dtype=object))))
    geoms, dueno = shapely.get_parts(geoms, return_index=True)
    ok = (shapely.get_type_id(geoms) == 3) & (shapely.area(geoms) > 14)
    geoms, dueno = shapely.simplify(geoms[ok], 0.25), dueno[ok]
    alto, pisos = (np.ma.filled(t[k].astype(float), np.nan)[dueno] for k in ("height", "num_floors"))

    # La altura se mide por bloques; cada edificio pertenece al bloque de su centro.
    os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
    fuentes, medidas = _fuentes_alturas(), np.full(len(geoms), np.nan)
    c = shapely.centroid(geoms)
    cx, cy, margen = shapely.get_x(c), shapely.get_y(c), 100

    def medir(b):
        i = np.flatnonzero((cx >= b[0]) & (cx < b[2]) & (cy >= b[1]) & (cy < b[3]))
        if len(i):
            medidas[i] = _percentiles(geoms[i], *_raster_alturas(fuentes, b[0] - margen, b[1] - margen, b[2] + margen, b[3] + margen))

    with ThreadPoolExecutor(12) as p:
        list(p.map(medir, area.bloques(2000)))
    alto[alto > 20 * medidas] = np.nan  # errores de captura: una casa registrada con 400 m
    supuesta = np.where(shapely.area(geoms) < 300, 4.5, 7.0)
    h = np.select([alto > 0, pisos > 0, ~np.isnan(medidas)], [alto, pisos * METROS_POR_PISO, np.maximum(medidas, 3)], supuesta)
    origen = np.select([alto > 0, pisos > 0, ~np.isnan(medidas)], [0, 1, 2], 3)  # registrada, por pisos, satélite, supuesta
    salen = geoms, np.round(h, 1), origen
    guardado.write_bytes(pickle.dumps(salen))
    return salen
