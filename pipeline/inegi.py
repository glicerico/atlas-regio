# SPDX-License-Identifier: GPL-3.0-or-later
"""Archivos del INEGI: Marco Geoestadístico, Censo 2020 y DENUE."""
import csv
import functools
import io
import zipfile

import duckdb
import numpy as np
import shapely
from pyproj import Transformer

from comun import descargar, transform

INEGI = "https://www.inegi.org.mx/contenidos/"
MARCO = INEGI + "productos/prod_serv/contenidos/espanol/bvinegi/productos/geografia/marcogeo/794551132173/19_nuevoleon.zip"
CENSO = INEGI + "programas/ccpv/2020/datosabiertos/ageb_manzana/ageb_mza_urbana_19_cpv2020_csv.zip"
DENUE = INEGI + "masiva/denue/denue_19_csv.zip"
A_LOCAL = Transformer.from_crs(6372, 32614, always_xy=True).transform
DE_LOCAL = Transformer.from_crs(4326, 6372, always_xy=True).transform


def abrir_csv(url, codificacion, contiene=""):
    """Filas del CSV más grande de un ZIP."""
    z = zipfile.ZipFile(descargar(url, espera=110))
    nombre = max((i for i in z.infolist() if i.filename.endswith(".csv") and contiene in i.filename), key=lambda i: i.file_size)
    yield from csv.DictReader(io.TextIOWrapper(z.open(nombre), encoding=codificacion))


@functools.cache
def formas(area, capa):
    """(claves, polígonos UTM) de `19m` (manzanas) o `19a` (AGEB urbanas) dentro del área metropolitana."""
    con = duckdb.connect()
    con.sql("install spatial; load spatial")
    ruta = f"/vsizip/{{{descargar(MARCO, espera=110)}}}/conjunto_de_datos/{capa}.shp"
    marco = transform(DE_LOCAL, shapely.segmentize(shapely.box(*area.sierra), 0.01))
    filas = con.execute("select CVEGEO, st_aswkb(geom) from st_read(?)", [ruta]).fetchall()
    g = shapely.from_wkb([bytes(b) for _, b in filas])
    si = shapely.intersects(marco, shapely.centroid(g))
    g = shapely.make_valid(transform(A_LOCAL, g[si]))
    return [c for (c, _), k in zip(filas, si) if k], g


@functools.cache
def censo():
    """{clave geoestadística: fila}. Las AGEB llevan 13 caracteres y las manzanas 16."""
    salen = {}
    for r in abrir_csv(CENSO, "utf-8-sig", "conjunto_de_datos_ageb"):
        if r["AGEB"] != "0000":
            salen[r["ENTIDAD"] + r["MUN"] + r["LOC"] + r["AGEB"] + ("" if r["MZA"] == "000" else r["MZA"])] = r
    return salen


def numero(v):
    """El INEGI oculta con * los valores muy pequeños; se dejan sin dato."""
    try:
        return float(v)
    except (TypeError, ValueError):
        return np.nan


# Punto medio de cada rango de personal del DENUE; para 251 o más se usa el mínimo.
PERSONAL = {"0 a 5": 3, "6 a 10": 8, "11 a 30": 20.5, "31 a 50": 40.5, "51 a 100": 75.5, "101 a 250": 175.5, "251 y m": 251}


@functools.cache
def denue(area):
    """[(lon, lat, código SCIAN, nombre, personas)]"""
    o, s, e, n = area.sierra
    salen = []
    for r in abrir_csv(DENUE, "latin-1"):
        lon, lat = numero(r["LONGITUD"]), numero(r["LATITUD"])
        if o < lon < e and s < lat < n:
            p = next((v for k, v in PERSONAL.items() if r["PER_OCU"].lower().startswith(k)), 3)
            salen.append((lon, lat, r["CODIGO_ACT"], r["NOM_ESTAB"].strip(), p))
    return salen
