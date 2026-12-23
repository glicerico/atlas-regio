# SPDX-License-Identifier: GPL-3.0-or-later
"""Utilidades compartidas: áreas, descargas con caché y escritura de teselas."""
import gzip
import hashlib
import json
import math
import multiprocessing
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path

import mapbox_vector_tile
import numpy as np
import shapely
from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer
from pyproj import Transformer
from shapely.geometry import box

RAIZ = Path(__file__).resolve().parent.parent
CACHE = RAIZ / "cache"
AGENTE = {"User-Agent": "atlas-3d/1.0"}
R = 6378137 * math.pi

A_UTM = Transformer.from_crs(4326, 32614, always_xy=True).transform
DE_UTM = Transformer.from_crs(32614, 4326, always_xy=True).transform
A_MERC = Transformer.from_crs(4326, 3857, always_xy=True).transform


def transform(funcion, geometria):
    """Reproyecta una geometría."""
    return shapely.transform(geometria, funcion, interleaved=False)


def descargar(url, datos=None, espera=60, refrescar=False):
    """Descarga una URL y la guarda en cache/. Devuelve la ruta local."""
    CACHE.mkdir(exist_ok=True)
    cuerpo = urllib.parse.urlencode(datos).encode() if datos else None
    ruta = CACHE / hashlib.sha256(url.encode() + (cuerpo or b"")).hexdigest()[:24]
    if refrescar or not ruta.exists():
        pedido = urllib.request.Request(url, data=cuerpo, headers=AGENTE)
        with urllib.request.urlopen(pedido, timeout=espera) as r:
            contenido = r.read()
        temporal = ruta.with_suffix(".tmp")
        temporal.write_bytes(contenido)
        temporal.replace(ruta)
    return ruta


def descargar_json(url, **k):
    return json.loads(descargar(url, **k).read_bytes())


@dataclass(eq=False)  # se compara por identidad, para poder usarla con functools.cache
class Area:
    config: dict
    ciudad: tuple  # oeste, sur, este, norte: edificios, calles y árboles
    sierra: tuple  # oeste, sur, este, norte: relieve e imagen de los cerros
    salida: Path

    @property
    def ciudad_utm(self):
        return transform(A_UTM, shapely.segmentize(box(*self.ciudad), 0.005)).bounds

    def bloques(self, lado=4000):
        """Cuadros UTM que cubren la ciudad: (x0, y0, x1, y1). Así ningún paso carga toda la zona a la memoria."""
        x0, y0, x1, y1 = (f(v / lado) * lado for f, v in zip((math.floor, math.floor, math.ceil, math.ceil), self.ciudad_utm))
        return [(x, y, x + lado, y + lado) for y in range(y0, y1, lado) for x in range(x0, x1, lado)]

    def guardar(self, nombre, datos):
        (self.salida / nombre).write_text(
            json.dumps(datos, ensure_ascii=False, separators=(",", ":")))


def cargar_area(id_):
    config = json.loads((RAIZ / "areas" / f"{id_}.json").read_text())
    salida = RAIZ / "web" / "public" / "datos" / id_
    salida.mkdir(parents=True, exist_ok=True)
    return Area(config, tuple(config["ciudad"]), tuple(config["sierra"]), salida)


def rango_teselas(bbox, z):
    n = 2**z
    x = lambda lon: min(n - 1, max(0, int((lon + 180) / 360 * n)))
    y = lambda lat: min(n - 1, max(0, int(
        (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)))
    o, s, e, no = bbox
    return [(i, j) for i in range(x(o), x(e) + 1) for j in range(y(no), y(s) + 1)]


def escribir_pmtiles(ruta, teselas, tipo, compresion, bbox, zmin, zmax, metadatos):
    """teselas: iterable de ((z, x, y), bytes)."""
    with open(ruta, "wb") as f:
        w = Writer(f)
        for (z, x, y), dato in sorted(teselas, key=lambda t: zxy_to_tileid(*t[0])):
            w.write_tile(zxy_to_tileid(z, x, y), dato)
        e7 = [int(v * 1e7) for v in bbox]
        w.finalize({
            "tile_type": tipo, "tile_compression": compresion,
            "min_zoom": zmin, "max_zoom": zmax,
            "min_lon_e7": e7[0], "min_lat_e7": e7[1],
            "max_lon_e7": e7[2], "max_lat_e7": e7[3],
            "center_zoom": zmin,
            "center_lon_e7": (e7[0] + e7[2]) // 2, "center_lat_e7": (e7[1] + e7[3]) // 2,
        }, metadatos)


def _tesela(clave):
    """Codifica una tesela. Usa _CAPAS, heredado por los procesos hijos."""
    z, x, y = clave
    capas, zmax = _CAPAS
    lado = 2 * R / 2**z
    x0, y1 = -R + x * lado, R - y * lado
    limites = (x0, y1 - lado, x0 + lado, y1)
    m = lado / 64
    recorte = box(limites[0] - m, limites[1] - m, limites[2] + m, limites[3] + m)
    contenido = []
    for nombre, (geoms, props, zmin, arbol) in capas.items():
        idx = np.sort(arbol.query(recorte, predicate="intersects"))
        idx = idx[zmin[idx] <= z]
        if nombre == "nombres":  # un rótulo va entero y solo en la tesela de su centro: cortado saldría dos veces
            idx = idx[shapely.contains(recorte, shapely.line_interpolate_point(geoms[idx], 0.5, normalized=True))]
        if not len(idx):
            continue
        g = geoms[idx]
        dim = shapely.get_dimensions(g)
        if z < zmax:
            g = shapely.make_valid(shapely.simplify(g, lado / 4096))
        corta = ~shapely.contains_properly(recorte, g) & (nombre != "nombres")
        g[corta] = shapely.intersection(shapely.make_valid(g[corta]), recorte)
        salen = []
        for i, q, d in zip(idx, g, dim):
            if q.geom_type == "GeometryCollection":  # quita restos de menor dimensión
                q = shapely.union_all([p for p in q.geoms if shapely.get_dimensions(p) == d])
            if not q.is_empty:
                salen.append({"geometry": q, "id": int(i) + 1, "properties": props[i]})
        if salen:
            contenido.append({"name": nombre, "features": salen})
    if not contenido:
        return clave, None
    return clave, gzip.compress(mapbox_vector_tile.encode(
        contenido, default_options={"quantize_bounds": limites, "extents": 8192}))


def teselar(ruta, capas, bbox, zmin=12, zmax=16):
    """Convierte capas {nombre: [(geometría lon/lat, propiedades)]} en un PMTiles vectorial.

    La propiedad opcional `_z` fija el zoom mínimo de cada elemento.
    """
    global _CAPAS
    listas = {}
    for nombre, elementos in capas.items():
        if not elementos:
            continue
        geoms = np.array([transform(A_MERC, g) for g, _ in elementos], dtype=object)
        props = [{k: v for k, v in p.items() if k != "_z" and v is not None} for _, p in elementos]
        minimos = np.array([p.get("_z", 0) for _, p in elementos])
        listas[nombre] = (geoms, props, minimos, shapely.STRtree(geoms))
    _CAPAS = (listas, zmax)
    claves = [(z, x, y) for z in range(zmin, zmax + 1) for x, y in rango_teselas(bbox, z)]
    with multiprocessing.get_context("fork").Pool() as grupo:
        teselas = [t for t in grupo.imap_unordered(_tesela, claves) if t[1]]
    escribir_pmtiles(ruta, teselas, TileType.MVT, Compression.GZIP, bbox, zmin, zmax,
                     {"vector_layers": [{"id": n, "fields": {}} for n in listas]})
    return len(teselas)
