# SPDX-License-Identifier: GPL-3.0-or-later
"""Servicios públicos y de la comunidad, del DENUE (INEGI), por código SCIAN."""
import collections

import shapely

import inegi
from comun import teselar

TIPOS = {"hospital": ("622",), "clinica": ("6214", "6219"), "universidad": ("6113",), "escuela": ("6111", "6112"),
         "cultura": ("7121", "519121", "71111", "7113")}


def procesar(area):
    puntos, cuenta = [], collections.Counter()
    for lon, lat, codigo, nombre, personas in inegi.denue(area):
        t = next((k for k, c in TIPOS.items() if codigo.startswith(c)), None)
        if t:
            cuenta[t] += 1
            puntos.append((shapely.Point(lon, lat), {"tipo": t, "nombre": " ".join(nombre.split()).title(), "p": personas,
                                                     "_z": 10 if personas > 100 else 12 if t in ("hospital", "universidad") else 13}))
    return {"teselas": teselar(area.salida / "servicios.pmtiles", {"servicios": puntos}, area.sierra, 10, 14), **cuenta}
