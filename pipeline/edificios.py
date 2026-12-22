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


def _raster_alturas(bounds):
    """Altura construida en cuadros de 2 m, en UTM."""
    os.environ["GDAL_DISABLE_READDIR_ON_OPEN"] = "EMPTY_DIR"
    x0, y0, x1, y1 = bounds
    ancho, alto = round((x1 - x0) / RES), round((y1 - y0) / RES)
    salida = np.zeros((alto, ancho), np.float32)
    m = descargar_json(ALTURAS)
    trabajos = []
    for f in (f for t in m["tilesets"] for f in t["sources"]):
        a, d = f["affineTransform"], f["dimensions"]
        fx0, fy1 = a["translateX"], a["translateY"]
        fx1, fy0 = fx0 + a["scaleX"] * d["width"], fy1 + a["scaleY"] * d["height"]
        if fx0 >= x1 or fx1 <= x0 or fy0 >= y1 or fy1 <= y0:
            continue
        url = (m["uriPrefix"] + f["uris"][0]).replace("gs://", "/vsicurl/https://storage.googleapis.com/")
        paso = 256
        for j in range(0, alto, paso):
            for i in range(0, ancho, paso):
                w = (x0 + i * RES, y1 - min(j + paso, alto) * RES, x0 + min(i + paso, ancho) * RES, y1 - j * RES)
                if w[0] < fx1 and w[2] > fx0 and w[1] < fy1 and w[3] > fy0:
                    trabajos.append((url, j, i, w))

    def leer(trabajo):
        url, j, i, w = trabajo
        with rasterio.open(url) as r:
            bandas = {b: k + 1 for k, b in enumerate(r.descriptions)}
            h, w_ = round((w[3] - w[1]) / RES), round((w[2] - w[0]) / RES)
            a, p = r.read([bandas["building_height"], bandas["building_presence"]],
                          window=from_bounds(*w, r.transform), out_shape=(2, h, w_), boundless=True, fill_value=0)
        return j, i, np.where(np.nan_to_num(p) > 0.3, np.nan_to_num(a), 0)

    with ThreadPoolExecutor(12) as t:
        for j, i, a in t.map(leer, trabajos):
            v = salida[j:j + a.shape[0], i:i + a.shape[1]]
            np.maximum(v, a, out=v)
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
    """[(polígono UTM, altura, origen, nombre, id)]"""
    clave = hashlib.sha256(Path(__file__).read_bytes() + repr(area.ciudad).encode()).hexdigest()[:16]
    guardado = CACHE / f"edificios-{clave}.pickle"
    if guardado.exists():
        return pickle.loads(guardado.read_bytes())
    filas = _consultar("st_aswkb(geometry), height, num_floors, names.primary, id", area.ciudad).fetchall()
    partes = []
    for g, *resto in filas:
        g = shapely.make_valid(transform(A_UTM, shapely.from_wkb(bytes(g))))
        partes += [(shapely.simplify(q, 0.25), *resto) for q in getattr(g, "geoms", [g])
                   if q.geom_type == "Polygon" and q.area > 14]
    raster, t = _raster_alturas(area.ciudad_utm)
    medidas = _percentiles([p[0] for p in partes], raster, t)
    salen = []
    for (g, alto, pisos, nombre, id_), medida in zip(partes, medidas):
        if alto:
            h, origen = alto, "registrada"
        elif pisos:
            h, origen = pisos * METROS_POR_PISO, "por pisos"
        elif not np.isnan(medida):
            h, origen = max(float(medida), 3.0), "satélite"
        else:
            h, origen = 4.5 if g.area < 300 else 7.0, "supuesta"
        salen.append((g, round(float(h), 1), origen, nombre, id_))
    guardado.write_bytes(pickle.dumps(salen))
    return salen
