# SPDX-License-Identifier: GPL-3.0-or-later
"""Agua, laderas, curvas de nivel y áreas protegidas."""
import io
import json
import math
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import shapely
from contourpy import contour_generator
from PIL import Image
from rasterio.features import shapes, sieve
from rasterio.transform import from_origin
from scipy.ndimage import gaussian_filter

from comun import descargar, teselar
from osm import leer
from terreno import elevacion

ANR = "http://servicios1.cenapred.unam.mx:6080/arcgis/rest/services/ANR/"
CLASES = {435: "Media", 436: "Alta", 437: "Muy alta"}
PASO = 0.0002  # grados por píxel, unos 20 m


def _laderas(area):
    """Mapa Nacional de Susceptibilidad por Inestabilidad de Laderas (CENAPRED, 2020), clase por clase."""
    o, s, e, n = area.sierra
    ancho, alto = round((e - o) / PASO), round((n - s) / PASO)
    partes = [(c, i, j) for c in CLASES for i in range(0, ancho, 1024) for j in range(0, alto, 1024)]

    def bajar(p):
        c, i, j = p
        w, h = min(1024, ancho - i), min(1024, alto - j)
        q = urllib.parse.urlencode({"bbox": f"{o + i * PASO},{n - (j + h) * PASO},{o + (i + w) * PASO},{n - j * PASO}",
                                    "bboxSR": 4326, "imageSR": 4326, "size": f"{w},{h}", "layers": f"show:{c}",
                                    "transparent": "true", "format": "png32", "f": "image"})
        return np.asarray(Image.open(io.BytesIO(descargar(ANR + "Fenomenos_Geologicos/MapServer/export?" + q).read_bytes())).convert("RGBA"))[..., 3] > 0

    m = np.zeros((alto, ancho), np.uint8)
    with ThreadPoolExecutor(4) as t:
        for (c, i, j), a in zip(partes, t.map(bajar, partes)):
            m[j:j + a.shape[0], i:i + a.shape[1]][a] = c - 434
    m = sieve(m, 12)
    return [(shapely.make_valid(shapely.simplify(shapely.geometry.shape(g), PASO * 0.8)), {"grado": list(CLASES.values())[int(v) - 1], "k": int(v)})
            for g, v in shapes(m, mask=m > 0, transform=from_origin(o, n, PASO, PASO))]


def _curvas(area):
    o, s, e, n = area.sierra
    lon, lat = np.arange(o, e, 0.0003), np.arange(s, n, 0.0003)
    x, y = np.meshgrid(lon, lat)
    z = gaussian_filter(elevacion(area.sierra, x.ravel(), y.ravel()).reshape(x.shape), 1.2)
    g = contour_generator(lon, lat, z)
    salen = []
    for h in range(math.ceil(z.min() / 25) * 25, int(z.max()), 25):
        for l in g.lines(h):
            if len(l) > 12:
                salen.append((shapely.simplify(shapely.LineString(l), 0.00008), {"alto": h, "_z": 9 if h % 200 == 0 else 11 if h % 100 == 0 else 13}))
    return salen


def procesar(area):
    vias, _, areas, _ = leer(area, area.sierra)
    capas = {"laderas": _laderas(area), "curvas": _curvas(area), "cauces": [], "protegidas": []}
    orden = {"river": 3, "canal": 2, "stream": 1, "drain": 1}
    for g, t, _ in vias:
        k = orden.get(t.get("waterway"))
        if k and g.geom_type == "LineString":
            capas["cauces"].append((g, {"orden": k, "nombre": t.get("name"), "_z": {3: 9, 2: 11, 1: 11 if t.get("name") else 12}[k]}))
    for g, t in areas + [(g, t) for g, t, _ in vias]:
        if (t.get("boundary") in ("protected_area", "national_park") or t.get("leisure") == "nature_reserve") and t.get("name") and g.geom_type.endswith("Polygon"):
            capas["protegidas"].append((shapely.make_valid(g), {"nombre": t["name"]}))
    n = teselar(area.salida / "entorno.pmtiles", capas, area.sierra, 9, 14)
    q = urllib.parse.urlencode({"geometry": ",".join(map(str, area.sierra)), "geometryType": "esriGeometryEnvelope", "inSR": 4326,
                                "outSR": 4326, "where": "1=1", "outFields": "Cuerpo_agu,Municipio,IPI,Umbral_24h", "f": "json"})
    d = json.loads(descargar(ANR + "Fenomenos_Hidrometeorologicos/MapServer/54/query?" + q).read_bytes())["features"]
    area.guardar("inundacion.json", {"type": "FeatureCollection", "features": [
        {"type": "Feature", "geometry": {"type": "Point", "coordinates": [f["geometry"]["x"], f["geometry"]["y"]]},
         "properties": {"nombre": f["attributes"]["Cuerpo_agu"], "municipio": f["attributes"]["Municipio"],
                        "peligro": f["attributes"]["IPI"], "umbral": f["attributes"]["Umbral_24h"]}} for f in d]})
    return {"teselas": n, "puntos críticos": len(d), **{k: len(v) for k, v in capas.items()}, "protegidas_": [p["nombre"] for _, p in capas["protegidas"]]}
