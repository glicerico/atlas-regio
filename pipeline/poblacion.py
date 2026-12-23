# SPDX-License-Identifier: GPL-3.0-or-later
"""Indicadores por AGEB y por manzana: Censo 2020, empleo, verde público cercano y calor."""
import math

import numpy as np
import shapely
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy.signal import fftconvolve

import calor
import inegi
from comun import A_UTM, CACHE, DE_UTM, teselar, transform
from osm import leer

PARQUES = {"park", "garden", "playground", "dog_park", "nature_reserve", "recreation_ground"}
CELDA = 20  # metros, para el verde cercano


def _censo(claves, ha):
    c, n = inegi.censo(), inegi.numero
    filas = [c.get(k, {}) for k in claves]
    v = {k: np.array([n(f.get(k)) for f in filas]) for k in
         ("POBTOT", "P_60YMAS", "POB0_14", "VIVPARH_CV", "VIVPAR_DES", "TVIVPAR", "VPH_INTER", "PROM_OCUP",
          "VPH_AUTOM", "VPH_C_ELEC", "VPH_S_ELEC", "PSINDER", "PDER_SS", "GRAPROES", "P_15YMAS")}
    with np.errstate(divide="ignore", invalid="ignore"):
        pocos, sola = v["POBTOT"] < 20, v["TVIVPAR"] < 10  # con tan pocos casos el porcentaje no dice nada
        por = lambda a, b, falta: np.where(falta | ~(b > 0), np.nan, 100 * a / b)
        # VIVPARH_CV y POBTOT incluyen a quienes no respondieron: si pasan de 10 %, el resultado no describe la manzana.
        faltan = lambda a, b, total: np.nan_to_num(v[a], nan=1) + np.nan_to_num(v[b], nan=1) < 0.9 * v[total]
        callan = sola | faltan("VPH_C_ELEC", "VPH_S_ELEC", "VIVPARH_CV")
        return v["POBTOT"], {
            "densidad": v["POBTOT"] / ha,
            "mayores": por(v["P_60YMAS"], v["POBTOT"], pocos),
            "ninez": por(v["POB0_14"], v["POBTOT"], pocos),
            "deshabitadas": por(v["VIVPAR_DES"], v["TVIVPAR"], sola),
            "internet": por(v["VPH_INTER"], v["VIVPARH_CV"], callan),
            "ocupantes": np.where(sola, np.nan, v["PROM_OCUP"]),
            "sinauto": por(v["VIVPARH_CV"] - v["VPH_AUTOM"], v["VIVPARH_CV"], callan),
            # Promedio de las personas de 15 años o más. Un 0 contradice al resto del renglón, así que se deja sin dato.
            "escolaridad": np.where(pocos | (v["P_15YMAS"] < 20) | ~(v["GRAPROES"] > 0), np.nan, v["GRAPROES"]),
            "sinsalud": por(v["PSINDER"], v["POBTOT"], pocos | faltan("PSINDER", "PDER_SS", "POBTOT"))}


def _verde_cercano(area, manzanas, poblacion):
    """m² de verde público por habitante a 500 m, en una cuadrícula de 20 m."""
    x0, y0, x1, y1 = transform(A_UTM, shapely.segmentize(shapely.box(*area.sierra), 0.02)).bounds
    forma = (math.ceil((y1 - y0) / CELDA), math.ceil((x1 - x0) / CELDA))
    t = from_origin(x0, y1, CELDA, CELDA)
    vias, _, areas, _ = leer(area, area.sierra)
    parques = [g for g, tg in [(g, tg) for g, tg, _ in vias] + areas
               if tg.get("leisure") in PARQUES and tg.get("access") not in ("private", "no") and g.geom_type.endswith("Polygon")]
    parques = [transform(A_UTM, shapely.make_valid(g)) for g in parques]
    # Las reservas de la sierra no son un parque de barrio: sólo cuentan espacios de hasta 150 ha.
    parques = [g for g in parques if g.area < 1.5e6]
    fino = rasterize(parques, out_shape=(forma[0] * 2, forma[1] * 2), transform=from_origin(x0, y1, CELDA / 2, CELDA / 2))
    verde = fino.reshape(forma[0], 2, forma[1], 2).sum(axis=(1, 3)) * (CELDA / 2) ** 2
    c = shapely.centroid(manzanas)
    col, fil = ((shapely.get_x(c) - x0) / CELDA).astype(int), ((y1 - shapely.get_y(c)) / CELDA).astype(int)
    gente = np.zeros(forma)
    np.add.at(gente, (fil, col), np.nan_to_num(poblacion))
    r = 500 // CELDA
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    disco = (xx**2 + yy**2 <= r * r).astype(float)
    suma = lambda a: np.maximum(fftconvolve(a, disco, mode="same"), 0)[fil, col]
    v, g = suma(verde.astype(float)), suma(gente)
    return np.where(g > 100, v / np.maximum(g, 1), np.nan), len(parques)


def _calor(area, geoms):
    grados, t, escenas = calor.superficie(area)
    c = shapely.centroid(geoms)
    col, fil = ~t * (shapely.get_x(c), shapely.get_y(c))
    col, fil = np.clip(col.astype(int), 1, grados.shape[1] - 2), np.clip(fil.astype(int), 1, grados.shape[0] - 2)
    v = np.nanmean([grados[fil + j, col + i] for i in (-1, 0, 1) for j in (-1, 0, 1)], axis=0)
    return v, escenas


def procesar(area):
    d = inegi.denue(area)
    ex, ey = A_UTM([p[0] for p in d], [p[1] for p in d])
    puntos, personas = shapely.points(ex, ey), np.array([p[4] for p in d])
    listas, rangos, tablas = {}, {}, {}
    mz, gm = inegi.formas(area, "19m")
    pob, vm = _censo(mz, shapely.area(gm) / 1e4)
    verde, parques = _verde_cercano(area, gm, pob)
    vm["verde"] = np.where(pob > 0, verde, np.nan)
    vm["calor"], escenas = _calor(area, gm)
    medio = float(np.nanmedian(vm["calor"]))
    vm["calor"] -= medio
    ag, ga = inegi.formas(area, "19a")
    _, va = _censo(ag, shapely.area(ga) / 1e4)
    # Verde y calor de una AGEB: promedio de sus manzanas, ponderado por población o por área.
    donde = {k: i for i, k in enumerate(ag)}
    dueno = np.array([donde.get(k[:13], -1) for k in mz])
    for k, peso in (("verde", np.nan_to_num(pob)), ("calor", shapely.area(gm))):
        ok = (dueno >= 0) & ~np.isnan(vm[k])
        a, b = (np.bincount(dueno[ok], w, len(ag)) for w in ((peso * np.nan_to_num(vm[k]))[ok], peso[ok]))
        va[k] = np.where(b > 0, a / np.maximum(b, 1e-9), np.nan)
    for nombre, claves, g, v, zmin in (("ageb", ag, ga, va, 0), ("manzanas", mz, gm, vm, 13)):
        arbol = shapely.STRtree(puntos)
        i, j = arbol.query(shapely.buffer(g, 12 if nombre == "manzanas" else 0), predicate="intersects")
        _, primero = np.unique(j, return_index=True)  # cada negocio cuenta una sola vez
        v["empleos"] = np.bincount(i[primero], personas[j[primero]], len(g)) / (shapely.area(g) / 1e4)
        dec = {"densidad": 0, "empleos": 0, "ocupantes": 1, "verde": 1, "calor": 1, "escolaridad": 1}
        v = {k: np.round(x, dec.get(k, 0)) for k, x in v.items()}
        tablas[nombre] = v
        gg = transform(DE_UTM, g)
        listas[nombre] = [(gg[k], {"_z": zmin, **{n: (int(x[k]) if dec.get(n, 0) == 0 else float(x[k]))
                                                  for n, x in v.items() if not np.isnan(x[k])}}) for k in range(len(g))]
    # Por debajo del zoom 13 van las AGEB; las teselas 13 y 14 llevan sólo manzanas.
    n = teselar(area.salida / "ageb.pmtiles", {"ageb": listas["ageb"]}, area.sierra, 9, 12)
    n += teselar(area.salida / "manzanas.pmtiles", {"manzanas": listas["manzanas"]}, area.sierra, 13, 14)
    # Tabla compacta para colorear cada edificio con el dato de su manzana.
    dentro = shapely.intersects(shapely.box(*area.ciudad_utm), gm)
    idx = np.flatnonzero(dentro)
    for k, v in tablas["manzanas"].items():  # un archivo por indicador: cada capa baja sólo el suyo
        area.guardar(f"manzana-{k}.json", [None if np.isnan(x) else int(x) if x == int(x) else round(float(x), 1) for x in v[idx]])
    (CACHE / f"manzanas-{area.config['id']}.wkb").write_bytes(shapely.to_wkb(shapely.GeometryCollection(list(gm[idx]))))
    rangos = {k: [round(float(q), 1) for q in np.nanpercentile(v, [5, 25, 50, 75, 95])] for k, v in tablas["manzanas"].items()}
    return {"teselas": n, "ageb": len(ag), "manzanas": len(mz), "en 3D": len(idx), "habitantes": int(np.nansum(pob)),
            "empleos": int(personas.sum()), "parques": parques, "escenas": escenas, "°C mediana": round(medio, 1), "p5-25-50-75-95": rangos}
