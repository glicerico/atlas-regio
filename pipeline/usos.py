# SPDX-License-Identifier: GPL-3.0-or-later
"""Para qué se usa cada edificio, según OpenStreetMap (vía Overture, ODbL) y el DENUE del INEGI. Sólo decide su aspecto."""
import pickle

import numpy as np
import shapely

import inegi
from comun import A_UTM, CACHE
from edificios import VERSION, _consultar

# El orden es el que leen web/src/edificio.ts y web/src/materiales.ts.
NADA, DEPTO, LOCAL, OFICINA, HOTEL, ESCUELA, HOSPITAL, IGLESIA, INDUSTRIA, TIENDA, TECHUMBRE, ESTACIONAMIENTO, HILERA = range(13)
CLASES = {
    "apartments": DEPTO, "residential": DEPTO, "dormitory": DEPTO, "office": OFICINA, "hotel": HOTEL,
    "school": ESCUELA, "university": ESCUELA, "college": ESCUELA, "kindergarten": ESCUELA, "hospital": HOSPITAL, "clinic": HOSPITAL,
    "church": IGLESIA, "chapel": IGLESIA, "cathedral": IGLESIA, "religious": IGLESIA, "temple": IGLESIA,
    "industrial": INDUSTRIA, "warehouse": INDUSTRIA, "factory": INDUSTRIA, "hangar": INDUSTRIA, "manufacture": INDUSTRIA,
    "supermarket": TIENDA, "roof": TECHUMBRE, "carport": TECHUMBRE, "parking": ESTACIONAMIENTO}
COMERCIO = ("461", "462", "463", "464", "465", "466", "467", "722", "812", "5221", "5322", "621", "7139")
OFICINAS = ("51", "52", "53", "54", "55", "56", "93")
# Cadenas que se reconocen por el color de su franja; el número es el de MARCAS en edificio.ts.
MARCAS = [("OXXO GAS", 0), ("OXXO", 1), ("7 ELEVEN", 2), ("7-ELEVEN", 2), ("SEVEN ELEVEN", 2), ("H-E-B", 3), ("H E B", 3), ("HEB ", 3), ("SORIANA", 4),
          ("BODEGA AURRERA", 5), ("WALMART", 6), ("SAMS CLUB", 6), ("SAM'S", 6), ("FARMACIA GUADALAJARA", 7), ("FARMACIAS GUADALAJARA", 7),
          ("BENAVIDES", 8), ("SIMILARES", 9), ("HOME DEPOT", 10), ("COPPEL", 11), ("ELEKTRA", 12)]
GRANDES = {3, 4, 5, 6, 10}


def _clases(area):
    guardado = CACHE / f"clases-{VERSION}-{area.config['id']}.pickle"
    if not guardado.exists():
        t = _consultar("st_x(st_pointonsurface(geometry)) x, st_y(st_pointonsurface(geometry)) y, coalesce(class, subtype) clase", area.ciudad).fetchnumpy()
        con = ~np.ma.getmaskarray(t["clase"]) & np.array([c is not None for c in np.ma.filled(t["clase"], None)])
        guardado.write_bytes(pickle.dumps((np.asarray(t["x"], float)[con], np.asarray(t["y"], float)[con], np.asarray(t["clase"])[con].astype(str))))
    return pickle.loads(guardado.read_bytes())


def usos(area, geoms, alturas, habitantes):
    """(uso, marca) de cada edificio. `habitantes` por hectárea de su manzana."""
    n, areas = len(geoms), shapely.area(geoms)
    uso, marca, arbol = np.zeros(n, np.uint8), np.zeros(n, np.uint8), shapely.STRtree(geoms)

    d = inegi.denue(area)
    codigo, nombre, personas = (np.array([r[k] for r in d]) for k in (2, 3, 4))
    p = shapely.points(*A_UTM(np.array([r[0] for r in d]), np.array([r[1] for r in d])))
    empieza = lambda *c: np.logical_or.reduce([np.char.startswith(codigo, x) for x in c])
    dice = lambda *c: np.logical_or.reduce([np.char.find(np.char.upper(nombre), x) >= 0 for x in c])
    # El DENUE pone el punto en la banqueta o dentro del predio: se toma el edificio más próximo.
    (i, j), lejos = arbol.query_nearest(p, max_distance=12, return_distance=True, all_matches=False)
    cuantos = lambda s: np.bincount(j[s[i]], minlength=n)

    def poner(cuales, valor):
        uso[cuales] = valor

    def mayor(puntos, distancia, sirve):
        """(edificio, punto): el edificio más grande cerca de cada punto, entre los que sirven."""
        a, b = arbol.query(p[puntos], predicate="dwithin", distance=distancia)
        a, b = a[sirve[b]], b[sirve[b]]
        orden = np.lexsort((-areas[b], a))
        _, primero = np.unique(a[orden], return_index=True)
        return b[orden][primero], puntos[a[orden][primero]]

    poner(cuantos(empieza(*COMERCIO)) > 0, LOCAL)
    oficinas = cuantos(empieza(*OFICINAS))
    poner(((alturas > 9) & (oficinas >= 3)) | ((alturas > 24) & (oficinas >= 1)), OFICINA)
    poner((areas > 700) & (alturas < 24) & (cuantos(empieza("31", "32", "33", "43", "484", "493") & (personas > 10)) > 0), INDUSTRIA)
    super_, _ = mayor(np.flatnonzero(empieza("462") & (personas > 30)), 45, (areas > 900) & (alturas < 24))
    poner(super_, TIENDA)
    poner((areas > 250) & (cuantos(empieza("6111", "6112", "6113", "6116") & (personas > 10)) > 0), ESCUELA)
    poner((areas > 200) & (cuantos(empieza("721") & (personas > 10)) > 0), HOTEL)
    poner((areas > 400) & (cuantos(empieza("622") & (personas > 30)) > 0), HOSPITAL)
    poner((areas > 160) & (areas < 3000) & (cuantos(empieza("8132") & dice("PARROQUIA", "TEMPLO", "CAPILLA", "IGLESIA", "SANTUARIO")) > 0), IGLESIA)
    # De una torre sin oficinas, el censo dice si ahí vive gente.
    poner((alturas > 24) & (uso <= LOCAL) & (habitantes > 25), DEPTO)

    x, y, clase = _clases(area)
    k, m = arbol.query(shapely.points(*A_UTM(x, y)), predicate="within")
    valor = np.array([CLASES.get(c, NADA) for c in clase], np.uint8)[k]
    casa = (valor == DEPTO) & (alturas[m] < 8)  # «residential» también se usa para casas
    si = (valor > 0) & ~casa
    uso[m[si]] = valor[si]

    for texto, valor in reversed(MARCAS):
        c = dice(texto) & empieza("46")
        if valor in GRANDES:
            marca[mayor(np.flatnonzero(c & (personas > 30)), 45, (areas > 900) & (alturas < 24))[0]] = valor
        else:
            marca[j[c[i]]] = valor
    marca[(areas < 45) | ~np.isin(uso, (NADA, LOCAL, TIENDA))] = 0
    marca[(areas > 450) & ~np.isin(marca, list(GRANDES))] = 0  # en un edificio grande, la cadena es sólo uno de los locales

    # Gasolineras: el techo de las bombas es lo más grande junto al punto.
    bombas, punto = mayor(np.flatnonzero(empieza("468411")), 25, (areas > 90) & (areas < 1100) & (alturas < 10) & (marca == 0))
    uso[bombas] = TECHUMBRE
    marca[bombas] = np.select([dice("PEMEX")[punto], dice("OXXO")[punto]], [13, 14], 15)

    # Hileras de casas que la fuente trae unidas en una sola huella: en el mapa se dibujan divididas.
    j = np.flatnonzero((uso == NADA) & (habitantes > 60) & (areas > 150) & (areas < 4000) & (alturas < 9.5))
    c = shapely.get_coordinates(shapely.oriented_envelope(geoms[j])).reshape(-1, 5, 2)
    a, b = (np.hypot(*(c[:, k + 1] - c[:, k]).T) for k in (0, 1))
    uso[j[(np.maximum(a, b) > 20) & (np.minimum(a, b) > 6) & (np.minimum(a, b) < 40) & (areas[j] > 0.75 * a * b)]] = HILERA
    return uso, marca
