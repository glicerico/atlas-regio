# SPDX-License-Identifier: GPL-3.0-or-later
"""Nombres de lugares de OpenStreetMap: los rótulos del mapa y el índice del buscador."""
import functools
import re

import duckdb
import numpy as np
import shapely

import inegi
from comun import descargar, transform
from osm import incompletas, leer, picos

MUNICIPIOS = {"006": "Apodaca", "009": "Cadereyta Jiménez", "010": "El Carmen", "012": "Ciénega de Flores", "018": "García", "019": "San Pedro Garza García",
              "021": "General Escobedo", "025": "General Zuazua", "026": "Guadalupe", "031": "Juárez", "039": "Monterrey", "041": "Pesquería",
              "045": "Salinas Victoria", "046": "San Nicolás de los Garza", "048": "Santa Catarina", "049": "Santiago"}
# El orden es la prioridad en el buscador.
TIPOS = ["Municipio", "Cerro", "Cañón", "Área natural", "Paraje", "Atractivo", "Centro de eventos", "Plaza pública", "Colonia", "Metro", "Hospital",
         "Universidad", "Plaza comercial", "Museo", "Teatro", "Estadio", "Aeropuerto", "Parque", "Calle"]
GENERICO = re.compile(r"(?i)([aá]reas? (verde|com[uú]n|recreativa|municipal)|parque|plaza|jard[ií]n|terreno|sin nombre)s?$")
PARAJE = re.compile(r"(Boca|Boquilla|Cascadas?|Cañada|Las Cascadas|Charco|Lomas|Mesa|Meseta|Ojo|Paraje|Puerto|Valle) ?")
EVENTOS = {"events_venue", "conference_centre", "exhibition_centre", "concert_hall", "music_venue"}
ATRACTIVOS = {"attraction", "theme_park", "zoo", "viewpoint", "aquarium"}
# Lugares muy conocidos y cómo les dice la gente. Suben al principio de los resultados; los nombres son los de OpenStreetMap.
CONOCIDOS = {
    ("Macroplaza", "Parque"): ["Gran Plaza"],
    ("Paseo Santa Lucía", "Parque"): ["Canal de Santa Lucía", "Río Santa Lucía"],
    ("Parque Fundidora", "Parque"): ["Fundidora"],
    ("Parque Ecológico Chipinque", "Parque"): ["Chipinque"],
    ("Cañón La Huasteca", "Cañón"): ["La Huasteca"],
    ("Cerro de La Silla", "Cerro"): [],
    ("Sierra de las Mitras", "Cerro"): ["Cerro de las Mitras"],
    ("Cerro del Topo Chico", "Cerro"): [],
    ("Cintermex", "Centro de eventos"): [],
    ("Auditorio Banamex", "Teatro"): ["Auditorio Citibanamex"],
    ("Grutas de García", "Atractivo"): [],
    ("Showcenter Complex", "Centro de eventos"): [],
    ("Estadio Mobil Super", "Estadio"): ["Estadio de los Sultanes"],
    ("Aeropuerto Internacional General Mariano Escobedo", "Aeropuerto"): ["Aeropuerto de Monterrey"],
    ("Avenida Doctor José Eleuterio González", "Calle"): ["Avenida Gonzalitos"],
    ("Ciudad Universitaria - Universidad Autónoma de Nuevo León", "Universidad"): ["UANL"],
}

# Lugares muy buscados que faltan en OpenStreetMap; las coordenadas son las del DENUE del INEGI.
FALTANTES = [("Showcenter Complex", "Centro de eventos", -100.33442, 25.65111)]  # Diego Rivera 1000


def _tipo(t, poligono):
    if t.get("place") in ("city", "town"):
        return "Municipio"
    if t.get("place") in ("suburb", "neighbourhood", "quarter") or (poligono and t.get("landuse") == "residential"):
        return "Colonia"
    if t.get("railway") == "station" and t.get("station") == "subway":
        return "Metro"
    if t.get("shop") == "mall":
        return "Plaza comercial"
    if t.get("aeroway") == "aerodrome":
        return "Aeropuerto"
    if poligono and t.get("leisure") == "park":
        return "Parque"
    nombre = t.get("name", "")
    if re.match("(Cerros?|Cresta|Loma|Sierra) ", nombre) and (t.get("natural") == "ridge" or t.get("landuse") == "forest" or t.get("place") == "locality"):
        return "Cerro"
    if t.get("place") == "locality" or t.get("natural") == "valley":
        return "Cañón" if nombre.startswith("Cañón") else "Paraje" if PARAJE.match(nombre) else None
    if t.get("leisure") == "nature_reserve":
        return "Área natural"
    if t.get("place") == "square" or (t.get("highway") == "pedestrian" and t.get("area") == "yes"):
        return "Plaza pública"
    if t.get("amenity") in EVENTOS or nombre in ("Cintermex", "Arena Monterrey") and t.get("amenity") == "community_centre":  # OSM los marca como centros comunitarios
        return "Centro de eventos"
    if t.get("tourism") == "attraction" and nombre.startswith("Parque "):
        return "Parque"
    if t.get("tourism") in ATRACTIVOS or t.get("leisure") == "water_park":
        return "Atractivo"
    return {"hospital": "Hospital", "university": "Universidad", "theatre": "Teatro"}.get(t.get("amenity")) or (
        "Museo" if t.get("tourism") == "museum" else "Estadio" if t.get("leisure") == "stadium" else None)


@functools.cache
def _municipios():
    """(claves, polígonos) de los municipios de Nuevo León, en la proyección del INEGI."""
    con = duckdb.connect()
    con.sql("load spatial")
    filas = con.execute("select CVEGEO, st_aswkb(geom) from st_read(?)", [f"/vsizip/{{{descargar(inegi.MARCO, espera=110)}}}/conjunto_de_datos/19mun.shp"]).fetchall()
    return [c[2:] for c, _ in filas], shapely.from_wkb([bytes(b) for _, b in filas])


def reunir(area, elementos, calles, cumbres):
    """elementos: [(geometría, etiquetas)]; calles: [(nombre, rango, línea)]; cumbres: las de osm.picos. Devuelve los rótulos y guarda buscar.json."""
    filas = []
    for g, t in elementos:
        poligono, nombre = g.geom_type.endswith("Polygon"), " ".join(t.get("name", "").split())
        tipo = _tipo(t, poligono) if (nombre[:1].isupper() or nombre[:1].isdigit()) and not GENERICO.match(nombre) else None
        if tipo:
            g = g if tipo != "Área natural" else g.intersection(shapely.box(*area.sierra))  # las reservas se salen del mapa
            p = g if g.geom_type == "Point" else g.centroid if g.contains(g.centroid) else g.representative_point()
            otros = [] if tipo in ("Municipio", "Colonia") else [t[k] for k in ("alt_name", "short_name") if t.get(k)]
            filas.append((nombre, tipo, p, g.area * 1.11e4, 0, otros))  # grados² a km², aproximado
    o, s, e, n = area.sierra
    nombres = {c[2] for c in cumbres}
    filas = [f for f in filas if f[1] != "Cerro" or f[0] not in nombres]  # la cumbre lleva la altura; su cresta sobra
    filas += [(c, "Paraje" if PARAJE.match(c) else "Cerro", shapely.Point(x, y), alto, alto, []) for x, y, c, alto in cumbres if o < x < e and s < y < n]
    filas += [(c, "Calle", g.interpolate(0.5, normalized=True), rango * 100 + g.length, 0, []) for c, rango, g in calles]
    filas += [(c, t, shapely.Point(x, y), 0, 0, []) for c, t, x, y in FALTANTES]

    claves, formas = _municipios()
    cual = dict(zip(*shapely.STRtree(formas).query(transform(inegi.DE_LOCAL, np.array([f[2] for f in filas])), predicate="intersects")))
    # Un renglón por nombre, tipo y municipio: el más grande. Las estaciones y calles se parten en muchos tramos.
    mejores = {}
    for i, (nombre, tipo, p, peso, alto, otros) in enumerate(filas):
        # Un cerro o una reserva abarca varios municipios: no se le asigna uno. Tampoco a lo que queda fuera de Nuevo León.
        mun = MUNICIPIOS.get(claves[cual[i]], "") if i in cual and tipo not in ("Cerro", "Área natural") else ""
        nombre = mun if tipo == "Municipio" else nombre
        c = (nombre.casefold(), tipo, "" if tipo in ("Municipio", "Metro") else round(p.x, 2) if tipo == "Cerro" else mun)  # hay cumbres tocayas
        if c not in mejores or peso > mejores[c][3]:
            mejores[c] = (nombre, tipo, p, peso, mun, alto, otros)
    nombres = sorted({m[4] for m in mejores.values()})
    lista = sorted(mejores.values(), key=lambda m: (TIPOS.index(m[1]), m[0]))
    renglones = []
    for n, t, p, _, m, alto, otros in lista:
        conocido = CONOCIDOS.get((n, t))
        otros = [*(conocido or []), *(a for a in otros if a != n)]
        extra = [alto, otros, 1] if conocido is not None else [alto, otros] if otros else [alto] if alto else []
        renglones.append([n, TIPOS.index(t), nombres.index(m), round(p.x, 5), round(p.y, 5), *extra])
    area.guardar("buscar.json", {"tipos": TIPOS, "municipios": nombres, "lugares": renglones})
    faltan = CONOCIDOS.keys() - {m[:2] for m in lista}
    if faltan:
        print("lugares conocidos que ya no están en OpenStreetMap:", faltan)
    rotulos = [(p, {"nombre": n, "tipo": t.lower(), "km2": round(peso, 3), "_z": 0 if t == "Municipio" else 12 if peso > 0.3 else 13})
               for n, t, p, peso, *_ in lista if t == "Municipio" or (t == "Colonia" and (peso > 0.03 or peso == 0)) or (t == "Parque" and peso > 0.02)]
    return rotulos, len(lista)


def procesar(area):
    """Sólo el índice del buscador, sin rehacer las teselas: construir.py monterrey lugares"""
    from calles import RANGO

    vias, puntos, areas, _ = leer(area, area.ciudad)
    calles = [(t["name"], RANGO[c], g) for g, t, _ in vias if t.get("name") and (c := t.get("highway", "").removesuffix("_link")) in RANGO]
    elementos = puntos + [(shapely.make_valid(g), t) for g, t in [(g, t) for g, t, _ in vias] + areas + incompletas(area)]
    return {"buscables": reunir(area, elementos, calles, picos(area))[1]}
