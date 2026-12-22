# SPDX-License-Identifier: GPL-3.0-or-later
"""Calles, áreas verdes, agua y nombres desde OpenStreetMap (ODbL)."""
import shapely
from shapely.geometry import box

from comun import teselar
from osm import leer, picos

RANGO = {"motorway": 5, "trunk": 5, "primary": 4, "secondary": 3, "tertiary": 2,
         "residential": 1, "unclassified": 1, "living_street": 1}
ANCHO = {"motorway": 13, "trunk": 13, "primary": 11, "secondary": 10, "tertiary": 9, "residential": 7.5,
         "unclassified": 7.5, "living_street": 6, "service": 4, "cycleway": 2.5}
VERDES = {"leisure": {"park", "garden", "playground", "golf_course", "dog_park"},
          "landuse": {"grass", "recreation_ground", "village_green", "cemetery"}}  # el monte lo muestra la imagen


def procesar(area):
    vias, puntos, areas, rutas = leer(area, area.ciudad)
    marco = box(*area.ciudad)
    capas = {k: [] for k in ("verdes", "agua", "canchas", "calles", "metro", "lugares")}
    nombres = {}
    for g, t in [(g, t) for g, t, _ in vias] + areas:
        poligono = g.geom_type in ("Polygon", "MultiPolygon")
        if poligono:
            g = shapely.make_valid(g)
            if any(t.get(k) in v for k, v in VERDES.items()):
                capas["verdes"].append((g, {}))
                if t.get("leisure") == "park" and t.get("name") and g.area > 2e-6:
                    capas["lugares"].append((g.representative_point(), {"nombre": t["name"], "tipo": "parque", "_z": 14}))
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
            nombres.setdefault(t["name"], []).append(g)
    for lineas, t in rutas:
        if t.get("route") in ("subway", "light_rail", "monorail"):
            capas["metro"] += [(g, {"linea": t.get("ref"), "color": t.get("colour")}) for g in lineas if g.intersects(marco)]
    for g, t in puntos:
        if t.get("place") in ("suburb", "neighbourhood", "quarter") and t.get("name", "")[:1].isupper():
            capas["lugares"].append((g, {"nombre": t["name"], "tipo": "colonia", "_z": 12}))
    area.guardar("cerros.json", {"type": "FeatureCollection", "features": [
        {"type": "Feature", "geometry": {"type": "Point", "coordinates": [x, y]}, "properties": {"nombre": n, "alto": e}}
        for x, y, n, e in picos(area)]})
    n = teselar(area.salida / "base.pmtiles", capas, area.ciudad, 10, 15)
    indice = [[nombre, "Calle", *(round(v, 5) for v in max(gs, key=lambda q: q.length).interpolate(0.5, normalized=True).coords[0])]
              for nombre, gs in nombres.items()]
    indice += [[p["nombre"], p["tipo"].capitalize(), round(g.x, 5), round(g.y, 5)] for g, p in capas["lugares"]]
    area.guardar("buscar.json", sorted(indice))
    return {"teselas": n, **{k: len(v) for k, v in capas.items()}}
