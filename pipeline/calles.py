# SPDX-License-Identifier: GPL-3.0-or-later
"""Calles, áreas verdes, agua y nombres desde OpenStreetMap (ODbL)."""
import collections

import shapely
from shapely.ops import substring

import lugares
from comun import A_UTM, DE_UTM, teselar, transform
from osm import incompletas, leer, picos

RANGO = {"motorway": 5, "trunk": 5, "primary": 4, "secondary": 3, "tertiary": 2,
         "residential": 1, "unclassified": 1, "living_street": 1}
ANCHO = {"motorway": 13, "trunk": 13, "primary": 11, "secondary": 10, "tertiary": 9, "residential": 7.5,
         "unclassified": 7.5, "living_street": 6, "service": 4, "cycleway": 2.5}
VERDES = {"leisure": {"park", "garden", "playground", "golf_course", "dog_park"},
          "landuse": {"grass", "recreation_ground", "village_green", "cemetery"}}  # el monte lo muestra la imagen

DESDE = {5: 14, 4: 14, 3: 15, 2: 16, 1: 17}  # acercamiento en que empieza a verse el nombre, según el rango


def rotular(calles):
    """Un trazo corto por rótulo, con el nombre al centro. calles: [(nombre, rango, línea)].

    Junta los tramos de cada calle y reparte pocos rótulos: en cada acercamiento quedan a unos 1000 píxeles
    entre sí, sin importar si la avenida viene en dos sentidos o en muchos pedazos. Al acercarse solo se suman.
    """
    tramos = collections.defaultdict(list)
    for (nombre, rango, _), g in zip(calles, transform(A_UTM, [c[2] for c in calles])):
        tramos[" ".join(nombre.split()), rango].append(g)
    lineas = collections.defaultdict(list)
    for (nombre, rango), gs in sorted(tramos.items(), key=lambda t: -t[0][1]):
        unidas = shapely.get_parts(shapely.line_merge(shapely.MultiLineString(gs)))
        lineas[nombre] += [(rango, g) for g in sorted(unidas, key=lambda g: -g.length)]
    trazos, datos = [], []
    for nombre, partes in lineas.items():
        puestos = []
        for z in range(14, 20):
            pixel = 70500 / 2**z  # metros por píxel en Monterrey
            aparte, largo = {18: 1000, 19: 700}.get(z, 1300) * pixel, (6.8 * len(nombre) + 8) * pixel
            for rango, g in partes:
                if DESDE[rango] > z or g.length < largo:
                    continue
                n = int((g.length - largo) / 2 / (aparte / 4))
                for k in sorted(range(-n, n + 1), key=abs):
                    d = g.length / 2 + k * aparte / 4
                    p = g.interpolate(d)
                    if any(abs(p.x - x) < aparte and abs(p.y - y) < aparte and (p.x - x) ** 2 + (p.y - y) ** 2 < (0.9 * aparte) ** 2 for x, y in puestos):
                        continue
                    if g.interpolate(d - largo / 2).distance(g.interpolate(d + largo / 2)) < 0.94 * largo:
                        continue  # muy curva para leerse
                    puestos.append((p.x, p.y))
                    medio = min(d, g.length - d, 3 * largo, 1000)  # más de 1 km se saldría de la tesela
                    trazos.append(substring(g, d - medio, d + medio).simplify(1))
                    datos.append({"nombre": nombre, "rango": rango, "z": z, "_z": min(z, 15)})
    return list(zip(transform(DE_UTM, trazos), datos))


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
            "rango": rango, "ancho": ancho, "clase": None if rango else clase,
            "nivel": 1 if t.get("bridge") else -1 if t.get("tunnel") == "yes" else None,
            "doble": 1 if rango and t.get("oneway") != "yes" else None,
            "_z": 11 if rango > 3 else 12 if rango > 1 else 13 if rango else 14}))
        if rango and t.get("name"):
            nombres.append((t["name"], rango, g))
    cumbres = picos(area)
    capas["lugares"], buscables = lugares.reunir(area, puntos + [(shapely.make_valid(g), t) for g, t in [(g, t) for g, t, _ in vias] + areas + incompletas(area)], nombres, cumbres)
    capas["nombres"] = rotular(nombres)
    area.guardar("cerros.json", {"type": "FeatureCollection", "features": [
        {"type": "Feature", "geometry": {"type": "Point", "coordinates": [x, y]}, "properties": {"nombre": n, "alto": e}}
        for x, y, n, e in cumbres]})
    n = teselar(area.salida / "base.pmtiles", capas, area.ciudad, 10, 15)
    return {"teselas": n, **{k: len(v) for k, v in capas.items()}, "buscables": buscables}
