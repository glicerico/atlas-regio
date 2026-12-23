# SPDX-License-Identifier: GPL-3.0-or-later
"""Cerros y senderos: cumbres con su altura y veredas con su largo y su subida, de OpenStreetMap y el relieve."""
import re

import numpy as np
import shapely
from scipy.ndimage import gaussian_filter1d
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from shapely.geometry import LineString

from comun import A_UTM, DE_UTM, transform
from osm import leer
from terreno import elevacion

A_PIE = {"path", "footway", "track", "steps", "bridleway"}
CALLES = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential", "living_street",
          "motorway_link", "trunk_link", "primary_link", "secondary_link", "tertiary_link"}
URBANO = {"residential", "industrial", "commercial", "retail", "construction", "quarry", "landfill"}
TIERRA = {"earth", "dirt", "ground", "unpaved", "gravel", "rock"}
CALLE = re.compile(r"^(calle|avenida|av\.|privada|callej[oó]n|circuito|andador|s/n$)", re.I)
VEREDA = re.compile(r"\b(camino|brecha|vereda|sendero|ruta|pista)\b", re.I)
# Metros entre muestras, suavizado en muestras y metros que debe subir o bajar para contar. Con estos valores la subida queda
# 10% abajo de la que publica el parque Chipinque en los senderos con el mismo largo.
PASO, SUAVE, UMBRAL = 15, 1, 3
HUECO = 120  # metros entre dos pedazos del mismo sendero
# Nombre popular del cerro de cada cumbre que el mapa ya rotula.
CERRO = {"Pico Antena": "Cerro de la Silla", "Pico Perico": "Cerro de las Mitras"}
# Cumbres muy conocidas cuya cifra publicada no coincide con el relieve, que redondea los picos angostos.
PUBLICADAS = {"Pico Norte": 1820}
CONOCIDOS = {*CERRO, "Copete del Águila", 'La "M"', "Cerro del Topo Chico"}


def _alturas(area, puntos):
    return elevacion(area.sierra, *DE_UTM(puntos[:, 0], puntos[:, 1]))


def perfil(area, linea):
    """(largo en m, subida, bajada, punto más alto) de una línea en UTM. Sin suavizar, el ruido del relieve infla la subida."""
    p = shapely.get_coordinates(shapely.line_interpolate_point(linea, np.linspace(0, 1, max(int(linea.length / PASO), 2) + 1), normalized=True))
    z = _alturas(area, p)
    s = gaussian_filter1d(z, SUAVE, mode="nearest")
    # Sólo cuentan los tramos entre extremos que difieren más que el umbral.
    subida = bajada = 0
    ancla = minimo = maximo = s[0]
    rumbo = 0
    for v in s[1:]:
        minimo, maximo = min(minimo, v), max(maximo, v)
        if rumbo >= 0 and maximo - v > UMBRAL:
            subida += maximo - ancla if rumbo else 0
            ancla, minimo, rumbo = maximo, v, -1
        elif rumbo <= 0 and v - minimo > UMBRAL:
            bajada += ancla - minimo if rumbo else 0
            ancla, maximo, rumbo = minimo, v, 1
    subida += maximo - ancla if rumbo > 0 else 0
    bajada += ancla - minimo if rumbo < 0 else 0
    return linea.length, subida, bajada, z.max()


def _principales(lineas):
    """Junta los pedazos de un sendero con nombre: [(recorrido de punta a punta, todos sus trazos)]."""
    trazos = list(shapely.get_parts(shapely.line_merge(shapely.union_all(lineas))))
    nudos, tramos = {}, []
    nudo = lambda c: nudos.setdefault((round(c[0], 1), round(c[1], 1)), len(nudos))
    for t in trazos:
        tramos.append((nudo(t.coords[0]), nudo(t.coords[-1]), t))
    pos = np.array(list(nudos))
    red = lambda ts: coo_matrix(([1] * len(ts), ([a for a, _, _ in ts], [b for _, b, _ in ts])), (len(nudos),) * 2)
    while True:  # une los pedazos cercanos, del hueco más corto al más largo
        grupo = connected_components(red(tramos), directed=False)[1]
        d = np.hypot(*(pos[:, None] - pos[None]).transpose(2, 0, 1))
        d[grupo[:, None] == grupo[None]] = np.inf
        i, j = np.unravel_index(d.argmin(), d.shape)
        if d[i, j] > HUECO:
            break
        tramos.append((i, j, LineString([pos[i], pos[j]])))
    salen = []
    for k in range(grupo.max() + 1):
        ts = [t for t in tramos if grupo[t[0]] == k]
        dibujo = [t for t, (a, _, _) in zip(trazos, tramos) if grupo[a] == k]
        if len(ts) == 1:
            salen.append((ts[0][2], dibujo))
            continue
        peso = np.full((len(nudos),) * 2, np.inf)
        cual = {}
        for a, b, t in ts:
            if a != b and t.length < peso[a, b]:
                peso[a, b] = peso[b, a] = max(t.length, 0.01)
                cual[a, b] = cual[b, a] = t
        d, antes = dijkstra(np.where(np.isinf(peso), 0, peso), directed=False, return_predecessors=True)
        d[np.isinf(d)] = -1
        a, b = np.unravel_index(d.argmax(), d.shape)
        puntos = []
        while b != a:
            c = antes[a, b]
            q = list(cual[c, b].coords)
            if np.hypot(*(np.array(q[0]) - pos[b])) > np.hypot(*(np.array(q[-1]) - pos[b])):
                q.reverse()
            puntos += q
            b = c
        salen.append((LineString(puntos), dibujo))
    return salen


def _en_el_cerro(area, vias):
    """Vías a pie en ladera y lejos de las calles: [(línea UTM, etiquetas)]."""
    trozos = [shapely.get_coordinates(g) for g, t, _ in vias if t.get("highway") in CALLES]
    trozos = np.concatenate([np.stack([c[:-1], c[1:]], axis=1) for c in trozos])
    calles = shapely.STRtree(transform(A_UTM, shapely.linestrings(trozos)))
    urbano = shapely.STRtree([transform(A_UTM, shapely.make_valid(g)) for g, t, _ in vias
                              if t.get("landuse") in URBANO and g.geom_type == "Polygon"])
    marco, todas = shapely.box(*area.sierra).buffer(0.01), []  # los que cruzan la orilla, completos
    for g, t, _ in vias:
        banqueta = t.get("footway") in ("sidewalk", "crossing") and t.get("surface") not in TIERRA
        if t.get("highway") in A_PIE and g.geom_type == "LineString" and not banqueta and t.get("foot", t.get("access")) not in ("private", "no"):
            todas += [(transform(A_UTM, q), t) for q in shapely.get_parts(shapely.intersection(g, marco)) if q.geom_type == "LineString"]
    muestras = [np.linspace(0, 1, max(int(u.length / 30), 2) + 1) for u, _ in todas]
    de = np.repeat(np.arange(len(todas)), [len(m) for m in muestras])
    q = shapely.line_interpolate_point(np.array([u for u, _ in todas])[de], np.concatenate(muestras), normalized=True)
    p = shapely.get_coordinates(q)
    lejos = np.ones(len(q), bool)
    lejos[calles.query(q, predicate="dwithin", distance=60)[0]] = False
    lejos[urbano.query(q, predicate="intersects")[0]] = False
    # Pendiente del terreno alrededor, no del camino: una vereda pareja en la ladera también cuenta.
    z = [_alturas(area, p + d) for d in ((50, 0), (-50, 0), (0, 50), (0, -50))]
    pendiente = np.hypot(z[0] - z[1], z[2] - z[3]) / 100
    corte = np.flatnonzero(np.diff(de)) + 1
    sirve = [bool(t.get("sac_scale") or t.get("trail_visibility") or (a.mean() > 0.5 and np.median(b) > 0.14))
             for (_, t), a, b in zip(todas, np.split(lejos, corte), np.split(pendiente, corte))]
    return [(u, t, k) for (u, t), k in zip(todas, sirve)]


def _nombre(t):
    """El nombre del sendero, si no es el de una calle sin pavimentar."""
    n = " ".join(t.get("name", "").split())
    return n if n and not CALLE.match(n) and (t["highway"] != "track" or VEREDA.search(n)) else None


def senderos(area, vias, picos):
    """[(nombre, cumbre a la que llega si no tiene nombre, recorrido UTM, trazos UTM)]"""
    nombrados, sueltos = {}, []
    for u, t, sirve in _en_el_cerro(area, vias):
        if _nombre(t):
            nombrados.setdefault(_nombre(t).lower(), (_nombre(t), []))[1].append((u, sirve))
        elif sirve:
            sueltos.append(u)
    salen = []
    for nombre, lineas in nombrados.values():  # un sendero entra completo si la mayor parte va por el cerro
        if sum(u.length for u, k in lineas if k) > sum(u.length for u, _ in lineas) / 2:
            salen += [(nombre, None, *r) for r in _principales([u for u, _ in lineas])]
    for linea in shapely.get_parts(shapely.line_merge(shapely.multilinestrings(sueltos))):
        punta = shapely.MultiPoint([linea.coords[0], linea.coords[-1]])
        cerca = min(picos, key=lambda p: punta.distance(p[0]))
        salen.append((None, cerca[1] if linea.length > 500 and punta.distance(cerca[0]) < 200 else None, linea, [linea]))
    return [s for s in salen if s[2].length >= 100]


def cumbres(area, puntos):
    """Altura de OpenStreetMap si coincide con el relieve (40 m); si no, la del relieve, marcada como aproximada."""
    salen = []
    for g, t in puntos:
        if t.get("natural") != "peak" or not t.get("name"):
            continue
        x, y = A_UTM(g.x, g.y)
        # El punto más alto a 60 m: la cumbre dibujada rara vez cae justo en la del relieve.
        i, j = np.mgrid[-60:61:15, -60:61:15]
        dentro = np.hypot(i, j) <= 60
        z = _alturas(area, np.column_stack([x + i[dentro], y + j[dentro]]))
        try:
            ele = float(t.get("ele", ""))
        except ValueError:
            ele = None
        coincide = ele is not None and _alturas(area, np.array([[x, y]]))[0] - 40 <= ele <= z.max() + 40
        salen.append((g, t["name"], ele, float(z.max()), coincide))
    return salen


def procesar(area):
    vias, puntos, _, _ = leer(area, area.sierra)
    redondo = lambda c: [[round(x, 5), round(y, 5)] for x, y in c]
    f, rotulos, altos = [], [], cumbres(area, puntos)
    picos = [(transform(A_UTM, g), n) for g, n, *_ in altos]
    for nombre, cima, linea, trazos in sorted(senderos(area, vias, picos), key=lambda s: -s[2].length):
        largo, subida, bajada, alto = perfil(area, linea)
        p = {"km": round(largo / 1000, 1), "sube": round(max(subida, bajada) / 10) * 10, "alto": round(alto / 10) * 10}
        if nombre:
            p["nombre"] = nombre
            # El nombre va en un punto a medio camino: sobre una línea con tantas vueltas no cabría.
            rotulos.append((p, redondo(transform(DE_UTM, trazos[0].interpolate(0.5, normalized=True)).coords)[0]))
        elif cima:
            p["cima"] = cima
        c = [redondo(transform(DE_UTM, shapely.simplify(t, 3)).coords) for t in trazos]
        f.append({"type": "Feature", "geometry": {"type": "MultiLineString", "coordinates": c}, "properties": p})
    n = len(f)
    f += [{"type": "Feature", "geometry": {"type": "Point", "coordinates": m}, "properties": p} for p, m in rotulos]
    for g, nombre, ele, relieve, coincide in sorted(altos, key=lambda c: -c[3]):
        p = {"nombre": nombre, "alto": round(ele) if coincide else round(relieve / 10) * 10}
        if not coincide:
            p["aprox"] = 1
            if ele:
                p["osm"] = round(ele)  # la cifra que no coincide se cuenta en la ficha
        if nombre in PUBLICADAS:
            p = {"nombre": nombre, "alto": PUBLICADAS[nombre], "relieve": p["alto"], "cerro": "Cerro de la Silla"}
        if nombre in CERRO:
            p["cerro"] = CERRO[nombre]
        if nombre in CONOCIDOS:
            p["conocido"] = 1
        f.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": [round(g.x, 5), round(g.y, 5)]}, "properties": p})
    area.guardar("senderos.json", {"type": "FeatureCollection", "features": f})
    return {"senderos": n, "con nombre": sum("nombre" in x["properties"] for x in f[:n]), "cumbres": len(altos)}
