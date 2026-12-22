# SPDX-License-Identifier: GPL-3.0-or-later
"""Nombres de lugares de OpenStreetMap: los rótulos del mapa y el índice del buscador."""
import re

import numpy as np
import shapely

import inegi
from comun import A_UTM, transform

MUNICIPIOS = {"006": "Apodaca", "009": "Cadereyta Jiménez", "010": "El Carmen", "012": "Ciénega de Flores", "018": "García", "019": "San Pedro Garza García",
              "021": "General Escobedo", "025": "General Zuazua", "026": "Guadalupe", "031": "Juárez", "039": "Monterrey", "041": "Pesquería",
              "045": "Salinas Victoria", "046": "San Nicolás de los Garza", "048": "Santa Catarina", "049": "Santiago"}
TIPOS = ["Municipio", "Colonia", "Metro", "Hospital", "Universidad", "Plaza comercial", "Museo", "Teatro", "Estadio", "Aeropuerto", "Parque", "Calle"]
GENERICO = re.compile(r"(?i)([aá]reas? (verde|com[uú]n|recreativa|municipal)|parque|plaza|jard[ií]n|terreno|sin nombre)s?$")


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
    return {"hospital": "Hospital", "university": "Universidad", "theatre": "Teatro"}.get(t.get("amenity")) or (
        "Museo" if t.get("tourism") == "museum" else "Estadio" if t.get("leisure") == "stadium" else None)


def reunir(area, elementos, calles):
    """elementos: [(geometría, etiquetas)]; calles: [(nombre, rango, línea)]. Devuelve los rótulos y guarda buscar.json."""
    filas = []
    for g, t in elementos:
        poligono, nombre = g.geom_type.endswith("Polygon"), " ".join(t.get("name", "").split())
        tipo = _tipo(t, poligono) if (nombre[:1].isupper() or nombre[:1].isdigit()) and not GENERICO.match(nombre) else None
        if tipo:
            p = g if g.geom_type == "Point" else g.centroid if g.contains(g.centroid) else g.representative_point()
            filas.append((nombre, tipo, p, g.area * 1.11e4))  # grados² a km², aproximado
    filas += [(n, "Calle", g.interpolate(0.5, normalized=True), rango * 100 + g.length) for n, rango, g in calles]

    claves, ageb = inegi.formas(area, "19a")
    _, cual = shapely.STRtree(ageb).query_nearest(transform(A_UTM, np.array([f[2] for f in filas])), all_matches=False)
    # Un renglón por nombre, tipo y municipio: el más grande. Las estaciones y calles se parten en muchos tramos.
    mejores = {}
    for (nombre, tipo, p, peso), k in zip(filas, cual):
        mun = MUNICIPIOS[claves[k][2:5]]
        nombre = mun if tipo == "Municipio" else nombre
        c = (nombre.casefold(), tipo, "" if tipo in ("Municipio", "Metro") else mun)
        if c not in mejores or peso > mejores[c][3]:
            mejores[c] = (nombre, tipo, p, peso, mun)
    nombres = sorted({m[4] for m in mejores.values()})
    lista = sorted(mejores.values(), key=lambda m: (TIPOS.index(m[1]), m[0]))
    area.guardar("buscar.json", {"tipos": TIPOS, "municipios": nombres, "lugares": [
        [n, TIPOS.index(t), nombres.index(m), round(p.x, 5), round(p.y, 5)] for n, t, p, _, m in lista]})
    rotulos = [(p, {"nombre": n, "tipo": t.lower(), "km2": round(peso, 3), "_z": 0 if t == "Municipio" else 12 if peso > 0.3 else 13})
               for n, t, p, peso, _ in lista if t == "Municipio" or (t == "Colonia" and (peso > 0.03 or peso == 0)) or (t == "Parque" and peso > 0.02)]
    return rotulos, len(lista)
