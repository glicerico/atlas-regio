# SPDX-License-Identifier: GPL-3.0-or-later
"""Paseo Santa Lucía: el recorrido de la cámara sobre el canal, de la Macroplaza a Fundidora.

Usa la ciudad.pmtiles ya hecha para pasar siempre por encima de árboles, edificios y monumentos."""
import gzip
import json

import mapbox_vector_tile
import numpy as np
import shapely
from pmtiles.reader import MmapSource, Reader
from pyproj import Transformer
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, median_filter

from comun import A_UTM, DE_UTM, RAIZ, R, rango_teselas, transform
from osm import leer
from terreno import elevacion

DE_MERC = Transformer.from_crs(3857, 4326, always_xy=True).transform
CAJA = (-100.312, 25.664, -100.278, 25.684)
INICIO, FINAL = (-100.30905, 25.67085), (-100.28272, 25.67633)  # Macroplaza y Horno 3
PASO, SALTO = 2, 12  # metros entre muestras al calcular y al guardar
ADELANTE = 135  # metros entre la cámara y el punto que mira
ALZA = 7, 18  # altura sobre el suelo del punto que mira: casi todo el paseo, y al final para ver el Horno 3
ALTO, LIBRE, CERCA = 34, 14, 16  # altura sobre el suelo, y cuánto librar lo que quede a menos de CERCA metros
ORILLA = 3.5  # del centro del andador al agua, aproximado


def _canal(area):
    """Eje del canal en UTM, de poniente a oriente."""
    vias, *_ = leer(area, CAJA)
    linea = shapely.line_merge(shapely.union_all([transform(A_UTM, g) for g, t, _ in vias
                                                  if t.get("waterway") == "canal" and "Santa Lucía" in t.get("name", "")]))
    assert linea.geom_type == "LineString", linea.geom_type
    if linea.coords[0][0] > linea.coords[-1][0]:
        linea = linea.reverse()
    return linea


def _orillas(area, canal, arboles):
    """Contorno aproximado del agua: OSM sólo trae el eje; el ancho sale de los andadores de cada lado, sin mojar árboles."""
    vias, *_ = leer(area, CAJA)
    andadores = shapely.union_all([transform(A_UTM, g) for g, t, _ in vias
                                   if t.get("highway") == "footway" and "Santa Lucía" in t.get("name", "") and not t.get("bridge")])
    eje = gaussian_filter1d(shapely.get_coordinates(shapely.line_interpolate_point(canal, np.arange(0, canal.length, 4.0))), 2, axis=0, mode="nearest")
    t = np.gradient(eje, axis=0)
    t /= np.hypot(*t.T)[:, None]
    n, lados = np.c_[-t[:, 1], t[:, 0]], []
    for s in (1, -1):
        corte = shapely.intersection(shapely.linestrings(np.stack([eje, eje + s * 25 * n], 1)), andadores)
        ancho = shapely.distance(shapely.points(eje), corte) - ORILLA  # nan donde no hay andador
        ancho = np.where(np.isnan(ancho), np.nanmedian(ancho), ancho)
        ancho = median_filter(ancho, 9)
        dx = arboles - eje[:, None]
        largo, lejos = np.abs((dx * t[:, None]).sum(2)), s * (dx * n[:, None]).sum(2)
        ancho = np.minimum(ancho, np.where((largo < 7) & (lejos > 0), lejos - 1.5, np.inf).min(1))
        lados.append(eje + s * n * gaussian_filter1d(np.clip(ancho, 3, 10), 3)[:, None])
    agua = shapely.make_valid(shapely.Polygon(np.r_[lados[0], lados[1][::-1]]))
    return max(shapely.get_parts(agua), key=shapely.area).buffer(-1).buffer(1).simplify(0.25)


def _obstaculos(area):
    """Huellas en UTM, altura absoluta de su punta (con los tamaños que dibuja el mapa) y centros de los árboles."""
    geoms, puntas, arboles = [], [], []
    with open(area.salida / "ciudad.pmtiles", "rb") as f:
        lector = Reader(MmapSource(f))
        for x, y in rango_teselas(CAJA, 15):
            dato = lector.get(15, x, y)
            if not dato:
                continue
            lado = 2 * R / 2**15
            x0, y1 = -R + x * lado, R - y * lado
            a_utm = lambda u, v: A_UTM(*DE_MERC(x0 + u / 8192 * lado, y1 - lado + v / 8192 * lado))
            for nombre, capa in mapbox_vector_tile.decode(gzip.decompress(dato)).items():
                for e in capa["features"]:
                    p, g = e["properties"], transform(a_utm, shapely.make_valid(shapely.geometry.shape(e["geometry"])))
                    if nombre == "arboles":
                        arboles.append((g.x, g.y))
                        alto = min(p["h"] / 10, 16) * 1.12
                        geoms.append(g.buffer(min(alto, 4.5 + alto * 0.45) * 0.6)); puntas.append(p["z"] / 10 + alto)
                    else:
                        geoms.append(g); puntas.append((p["z"] + p["h"]) / 10 + 4)  # más los cuartos de azotea
    bases = {m["id"]: m["base"] for m in json.loads((area.salida / "area.json").read_text())["monumentos"]}
    for m in json.loads((RAIZ / "web/public/monumentos/indice.json").read_text()):
        x, y = A_UTM(*m["centro"])
        for u, v, r in m["quita"]:
            geoms.append(shapely.Point(x + u, y + v).buffer(r)); puntas.append(bases[m["id"]] + m["altura"])
    return np.array(geoms), np.array(puntas), np.array(arboles)


def procesar(area):
    canal = _canal(area)
    macroplaza, horno = A_UTM(*INICIO), A_UTM(*FINAL)
    ruta = shapely.LineString([macroplaza, *canal.coords, horno])
    fin = ruta.length - shapely.Point(canal.coords[-1]).distance(shapely.Point(horno)) - 130  # termina con el final del canal a la vista
    xy = shapely.get_coordinates(shapely.line_interpolate_point(ruta, np.arange(0, fin + ADELANTE, PASO)))
    n = int(fin / PASO)
    suave = lambda v, metros: gaussian_filter1d(v, metros / PASO, axis=0, mode="nearest")
    camara, mira = suave(xy, 45)[:n], suave(xy, 50)[ADELANTE // PASO:][:n]
    metros = PASO * np.arange(n)
    # Al final voltea hacia el Horno 3.
    cerca = np.clip((metros - metros[-1] + 330) / 300, 0, 1)
    al_horno = np.array(horno) - camara
    al_horno *= ADELANTE / np.hypot(*al_horno.T)[:, None]
    mira += (cerca**2 * (3 - 2 * cerca))[:, None] * (camara + al_horno - mira)
    suelo = lambda p: elevacion(area.ciudad, *DE_UTM(p[:, 0], p[:, 1]))

    geoms, puntas, arboles = _obstaculos(area)
    i, j = shapely.STRtree(geoms).query(shapely.buffer(shapely.points(camara), CERCA), predicate="intersects")
    libre = np.full(n, -np.inf)
    np.maximum.at(libre, i, puntas[j] + LIBRE)
    # Sube antes de llegar y baja después, sin escalones.
    alto = np.maximum(suave(suelo(camara), 60) + ALTO, suave(maximum_filter1d(libre.clip(0), 81), 45))
    alto = suave(alto, 30)
    holgura = alto - libre + LIBRE
    assert holgura.min() > 5, holgura.min()

    # El punto que mira se lleva hasta el suelo sin cambiar la dirección: así lo espera el mapa.
    z = suave(suelo(mira), 60) + suave(np.interp(metros, [metros[-1] - 420, metros[-1] - 60], ALZA), 40)
    piso = mira
    for _ in range(3):
        k = (alto - suave(suelo(piso), 60)) / (alto - z)
        piso = camara + (mira - camara) * k[:, None]
    z = alto + (z - alto) * k

    lonlat = lambda p: np.c_[DE_UTM(p[:, 0], p[:, 1])]
    # Más despacio en las curvas: los puntos quedan a tiempos iguales, no a distancias iguales.
    v = mira - camara
    paso = np.hypot(*np.diff(camara, axis=0).T)
    giro = np.abs(np.diff(np.unwrap(np.arctan2(v[:, 0], v[:, 1])))) / np.maximum(paso, 0.5)  # radianes por metro
    tiempo = np.r_[0, np.cumsum(paso * (1 + suave(giro, 40) / 0.006))]
    corte = np.interp(np.linspace(0, tiempo[-1], round(paso.sum() / SALTO)), tiempo, np.arange(n))
    en = lambda a: np.array([np.interp(corte, np.arange(n), c) for c in np.atleast_2d(a.T)]).T
    filas = lambda p, z: [[round(float(x), 6), round(float(y), 6), round(float(a), 1)] for (x, y), (a,) in zip(lonlat(en(p)), en(z))]
    agua = _orillas(area, canal, arboles)
    area.guardar("paseo.json", {"camara": filas(camara, alto), "mira": filas(piso, z), "agua": shapely.geometry.mapping(shapely.set_precision(transform(DE_UTM, agua), 1e-6))})
    sobre = alto - suelo(camara)
    return {"canal_m": round(canal.length), "paseo_m": round(float(paso.sum())), "alto_m": (round(float(sobre.min()), 1), round(float(sobre.max()), 1)),
            "libra_m": round(float(holgura.min()), 1),
            "inclinacion": tuple(round(float(f(np.degrees(np.arctan2(np.hypot(*(piso - camara).T), alto - z)))), 1) for f in (np.min, np.max)),
            "agua_m2": round(agua.area)}
