# SPDX-License-Identifier: GPL-3.0-or-later
"""Calidad del aire de todo 2025 en cada estación de la zona metropolitana (SINAICA, INECC)."""
import json
import re
from concurrent.futures import ThreadPoolExecutor

import numpy as np

from comun import descargar

SITIO = "https://sinaica.inecc.gob.mx"
ANIO = 2025
ESTACIONES = (139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 424, 425, 426, 446, 479)
PARAMETROS = ("PM2.5", "PM10", "O3")


def _serie(x):
    est, p = x
    html = descargar(f"{SITIO}/pags/datGrafs.php", espera=100, datos={
        "estacionId": est, "param": p, "fechaIni": f"{ANIO}-01-01", "rango": 5, "tipoDatos": ""}).read_text(errors="replace")
    d = re.search(r"var dat = (\[.*?\]);", html, re.S)
    # `val` = 1 marca las lecturas que la red da por válidas. Aun así trae negativas, que son fallas del equipo.
    return [(r["fecha"], r["hora"], float(r["valor"])) for r in json.loads(d.group(1) if d else "[]")
            if r["val"] == 1 and r["valor"] is not None and float(r["valor"]) >= 0 and r["fecha"].startswith(str(ANIO))]


def _ficha(est):
    s = descargar(f"{SITIO}/estacion.php?estId={est}").read_text(errors="replace")
    m = re.search(r'var cump = \{"nom":"([^"]+)","cod":"[^"]*","lat":([\d.-]+),"long":([\d.-]+)', s)
    return json.loads(f'"{m.group(1)}"'), float(m.group(2)), float(m.group(3))


def procesar(area):
    pedidos = [(e, p) for e in ESTACIONES for p in PARAMETROS]
    with ThreadPoolExecutor(4) as t:
        fichas, series = list(t.map(_ficha, ESTACIONES)), dict(zip(pedidos, t.map(_serie, pedidos)))
    salen = []
    for e, (nombre, lat, lon) in zip(ESTACIONES, fichas):
        p = {"nombre": nombre}
        for c in PARAMETROS:
            dias = {}
            for f, _, v in series[e, c]:
                dias.setdefault(f, []).append(v)
            # Un día cuenta con 18 horas válidas y el año con 274 días (75 %).
            medias = [np.mean(v) for v in dias.values() if len(v) >= 18]
            k = c.replace(".", "").lower()
            p[k + "_dias"] = len(medias)
            if len(medias) >= 274:
                p[k] = round(float(np.mean(medias)) * (1000 if c == "O3" else 1), 1)
                if c == "PM2.5":
                    p["pm25_altos"] = int(sum(v > 33 for v in medias))
        salen.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": [lon, lat]}, "properties": p})
    area.guardar("aire.json", {"type": "FeatureCollection", "features": salen})
    return {f["properties"]["nombre"]: {k: v for k, v in f["properties"].items() if k != "nombre"} for f in salen}
