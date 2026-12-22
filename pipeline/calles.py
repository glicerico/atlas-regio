# SPDX-License-Identifier: GPL-3.0-or-later
"""Calles, áreas verdes, agua y nombres desde OpenStreetMap (ODbL)."""
import shapely

import lugares
from comun import teselar
from osm import leer, picos

RANGO = {"motorway": 5, "trunk": 5, "primary": 4, "secondary": 3, "tertiary": 2,
         "residential": 1, "unclassified": 1, "living_street": 1}
ANCHO = {"motorway": 13, "trunk": 13, "primary": 11, "secondary": 10, "tertiary": 9, "residential": 7.5,
         "unclassified": 7.5, "living_street": 6, "service": 4, "cycleway": 2.5}
VERDES = {"leisure": {"park", "garden", "playground", "golf_course", "dog_park"},
          "landuse": {"grass", "recreation_ground", "village_green", "cemetery"}}  # el monte lo muestra la imagen


def procesar(area):
    vias, puntos, areas, _ = leer(area, area.ciudad)
    capas = {k: [] for k in ("verdes", "agua", "canchas", "calles")}
    nombres = []
    for g, t in [(g, t) for g, t, _ in vias] + areas:
        poligono = g.geom_type in ("Polygon", "MultiPolygon")
        if poligono:
            g = shapely.make_valid(g)
            if any(t.get(k) in v for k, v in VERDES.items()):
                if g.area < 5e-4:  # unos 5 km²; Chipinque es monte y se ve mejor con la imagen
                    capas["verdes"].append((g, {}))
            elif t.get("natural") == "water" or t.get("waterway") == "riverbank":
                capas["agua"].append((g, {}))
            elif t.get("leisure") in ("pitch", "swimming_pool", "track"):
                capas["canchas"].append((g, {"tipo": t["leisure"]}))
            continue
        if "highway" not in t:
            continue
        clase = t["highway"].removesuffix("_link")
        if clase in ("construction", "proposed", "corridor", "elevator"):
            continue
        rango = RANGO.get(clase, 0)
        carriles = int(t["lanes"]) if t.get("lanes", "").isdigit() else 0
        ancho = 5.5 if t["highway"].endswith("_link") else max(ANCHO.get(clase, 1.8), carriles * 3.2)
        capas["calles"].append((g, {
            "rango": rango, "ancho": ancho, "nombre": t.get("name"), "clase": None if rango else clase,
            "nivel": 1 if t.get("bridge") else -1 if t.get("tunnel") == "yes" else None,
            "doble": 1 if rango and t.get("oneway") != "yes" else None,
            "_z": 11 if rango > 3 else 12 if rango > 1 else 13 if rango else 14}))
        if rango and t.get("name"):
            nombres.append((t["name"], rango, g))
    capas["lugares"], buscables = lugares.reunir(area, puntos + [(shapely.make_valid(g), t) for g, t in [(g, t) for g, t, _ in vias] + areas], nombres)
    area.guardar("cerros.json", {"type": "FeatureCollection", "features": [
        {"type": "Feature", "geometry": {"type": "Point", "coordinates": [x, y]}, "properties": {"nombre": n, "alto": e}}
        for x, y, n, e in picos(area)]})
    n = teselar(area.salida / "base.pmtiles", capas, area.ciudad, 10, 15)
    return {"teselas": n, **{k: len(v) for k, v in capas.items()}, "buscables": buscables}
