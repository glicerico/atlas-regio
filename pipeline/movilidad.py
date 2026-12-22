# SPDX-License-Identifier: GPL-3.0-or-later
"""Metro y ciclovías (OpenStreetMap) y choques georreferenciados (ATUS, INEGI).

De los choques sólo se conservan lugar, tipo y gravedad. Los datos de las personas no se copian.
"""
import collections
import re

import shapely

import inegi
from comun import teselar
from osm import leer
from terreno import elevacion

ATUS = inegi.INEGI + "programas/accidentes/datosabiertos/atus_{}_shp.zip"
ANIOS = (2023, 2024, 2025)
CICLO = {"lane", "track", "separate", "opposite_lane", "opposite_track"}


def _choques(area):
    o, s, e, n = area.sierra
    sitios, total, sin_cruce = {}, 0, 0
    for anio in ANIOS:
        for r in inegi.abrir_csv(ATUS.format(anio), "latin-1"):
            if r["CVE_ENT"] != "19":
                continue
            lon, lat = inegi.numero(r["LONGITUD"]), inegi.numero(r["LATITUD"])
            if not (o < lon < e and s < lat < n):
                continue
            total += 1
            # Sin calle de cruce, el INEGI ubica el choque en un punto cualquiera de la calle: no se dibuja.
            if not (r["CALLE1"].strip() and r["CALLE2"].strip()):
                sin_cruce += 1
                continue
            c = sitios.setdefault((round(lon, 4), round(lat, 4)), [0, 0, 0, collections.Counter()])
            c[0] += 1
            c[1] += r["CLASE"] != "3"  # 1 fatal, 2 no fatal, 3 sólo daños
            c[2] += r["TIPACCID"] in ("2", "11")  # peatón o ciclista
            c[3][" y ".join(sorted((r["CALLE1"].strip().title(), r["CALLE2"].strip().title())))] += 1
    return sitios, total, sin_cruce


def procesar(area):
    vias, puntos, _, rutas = leer(area, area.sierra)
    capas = {k: [] for k in ("metro", "estaciones", "ciclovias", "choques")}
    vistos = set()
    for lineas, t in rutas:
        if t.get("route") == "subway":
            for g in lineas:
                if (t.get("ref"), g.wkb) not in vistos:
                    vistos.add((t.get("ref"), g.wkb))
                    capas["metro"].append((g, {"linea": f"Línea {t.get('ref')}", "color": t.get("colour")}))
    for g, t, _ in vias:
        if g.geom_type != "LineString":
            continue
        obra = t.get("railway") == "construction" and t.get("construction") == "monorail"
        if obra or t.get("railway") == "monorail":
            m = re.search(r"\d", t.get("name", ""))
            capas["metro"].append((g, {"linea": f"Línea {m.group()}, en obra" if m else "Líneas 4 y 6, en obra", "color": "#7a4fa3", "obra": 1}))
        if t.get("highway") == "cycleway" or t.get("bicycle") == "designated" or any(k.startswith("cycleway") and v in CICLO for k, v in t.items()):
            capas["ciclovias"].append((g, {"nombre": t.get("name")}))
    nombres = {}
    for g, t in puntos:
        if t.get("railway") in ("station", "construction") and t.get("name"):
            obra = t.get("railway") == "construction" or t.get("construction") is not None
            if obra or t.get("station") == "subway":
                # Las de transbordo o dos andenes aparecen repetidas: queda una por nombre cada 300 m.
                if all(g.distance(q) > 0.003 for q in nombres.get(t["name"], [])):
                    nombres.setdefault(t["name"], []).append(g)
                    capas["estaciones"].append((g, {"nombre": t["name"], "obra": 1 if obra else None}))
    # Trazo con altura del terreno, para dibujar las líneas sobre la ciudad en 3D.
    area.guardar("metro.json", [{**p, "p": [[round(x, 6), round(y, 6), round(float(z), 1)] for (x, y), z in
                                 zip(g.coords, elevacion(area.sierra, *zip(*g.coords)))]} for g, p in capas["metro"]])
    sitios, total, sin_cruce = _choques(area)
    for (lon, lat), (n, heridos, pie, calles) in sitios.items():
        capas["choques"].append((shapely.Point(lon, lat), {"n": n, "heridos": heridos, "pie": pie,
                                 "cruce": calles.most_common(1)[0][0], "_z": 9 if n >= 25 else 11 if n >= 8 else 12 if n >= 3 else 13}))
    t = teselar(area.salida / "movilidad.pmtiles", capas, area.sierra, 9, 14)
    peor = sorted(capas["choques"], key=lambda c: -c[1]["n"])[:4]
    return {"teselas": t, **{k: len(v) for k, v in capas.items()}, "choques totales": total, "sin cruce": sin_cruce,
            "peores": [(p["cruce"], p["n"]) for _, p in peor]}
