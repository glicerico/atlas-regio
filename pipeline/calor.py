# SPDX-License-Identifier: GPL-3.0-or-later
"""Temperatura de la superficie en verano: Landsat 8 y 9 (USGS), vía Planetary Computer.

Es la temperatura de techos, pavimento y copas hacia las 11 de la mañana, no la del aire.
"""
import hashlib
import json
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
import shapely
from rasterio.windows import Window

from comun import A_UTM, AGENTE, CACHE, descargar_json, transform

PC = "https://planetarycomputer.microsoft.com/api/"
DESDE, HASTA = "2023-05-01", "2026-09-30"
ESCENAS = 12
NUBES = 0b11110  # nube dilatada, cirro, nube y sombra de nube en QA_PIXEL


def _ventana(href, limites):
    firmado = json.load(urllib.request.urlopen(urllib.request.Request(
        PC + "sas/v1/sign?href=" + urllib.parse.quote(href), headers=AGENTE), timeout=40))["href"]
    with rasterio.open(firmado) as f:
        if f.crs.to_epsg() != 32614:
            return None
        o, s, e, n = limites
        c0, f0 = (int(v) for v in ~f.transform * (o, n))
        c1, f1 = (int(v) + 1 for v in ~f.transform * (e, s))
        v = Window(c0, f0, c1 - c0, f1 - f0)
        return f.read(1, window=v, boundless=True, fill_value=0), tuple(f.window_transform(v))[:6]


def _escena(e, limites):
    try:
        st, qa = (_ventana(e["assets"][k]["href"], limites) for k in ("lwir11", "qa_pixel"))
        if st is None:
            return None
        k = st[0] * 0.00341802 + 149.0 - 273.15
        k[(st[0] == 0) | (qa[0] & NUBES > 0)] = np.nan
        return k.astype("float32"), st[1]
    except OSError:
        return None


def superficie(area):
    """(°C mediana de las escenas más despejadas, transformación UTM, número de escenas)."""
    limites = tuple(round(v) for v in transform(A_UTM, shapely.segmentize(shapely.box(*area.sierra), 0.02)).bounds)
    guardado = CACHE / f"calor-{hashlib.sha256(repr((limites, DESDE, HASTA)).encode()).hexdigest()[:16]}.npz"
    if not guardado.exists():
        consulta = urllib.parse.urlencode({
            "collections": "landsat-c2-l2", "bbox": ",".join(f"{v:.3f}" for v in area.sierra),
            "datetime": f"{DESDE}T00:00:00Z/{HASTA}T23:59:59Z", "limit": 400})
        escenas = [e for e in descargar_json(PC + "stac/v1/search?" + consulta)["features"]
                   if e["properties"]["platform"] in ("landsat-8", "landsat-9")
                   and 5 <= int(e["properties"]["datetime"][5:7]) <= 9]
        escenas.sort(key=lambda e: e["properties"]["eo:cloud_cover"])
        with ThreadPoolExecutor(6) as p:
            capas = [c for c in p.map(lambda e: _escena(e, limites), escenas[:ESCENAS]) if c]
        t = capas[0][1]
        capas = [c for c, u in capas if u == t]
        if len(capas) < 4:
            raise RuntimeError("Muy pocas escenas despejadas de Landsat")
        np.savez(guardado, c=np.nanmedian(np.stack(capas), axis=0).astype("float32"), t=np.array(t), n=len(capas))
    d = np.load(guardado)
    return d["c"], rasterio.Affine(*d["t"]), int(d["n"])
