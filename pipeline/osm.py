# SPDX-License-Identifier: GPL-3.0-or-later
"""Recorte de la zona metropolitana desde el extracto de OpenStreetMap de Geofabrik (ODbL)."""
import functools

import duckdb
import shapely
from shapely.geometry import LineString, Point, Polygon

from comun import CACHE

PBF = CACHE / "mexico.osm.pbf"  # https://download.geofabrik.de/north-america/mexico-latest.osm.pbf


def _recortar(area):
    con = duckdb.connect()
    con.sql("install spatial; load spatial; set preserve_insertion_order=false; set memory_limit='5GB'")
    ruta = {k: CACHE / f"osm-{area.config['id']}-{k}.parquet" for k in ("nodos", "vias", "relaciones")}
    if not all(r.exists() for r in ruta.values()):
        o, s, e, n = area.sierra
        q = f"st_readosm('{PBF}')"
        con.sql(f"create table dentro as select id from {q} where kind='node' and lon between {o} and {e} and lat between {s} and {n}")
        con.sql(f"create table v as select id, tags, refs from {q} where kind='way' and tags is not null")
        con.sql("create table u as select id, unnest(refs) r from v")
        con.sql("create table si as select distinct u.id from u join dentro on u.r = dentro.id")
        con.sql(f"copy (select v.* from v join si using (id)) to '{ruta['vias']}'")
        con.sql("create table faltan as select distinct u.r id from u join si using (id)")
        con.sql(f"""copy (select x.id, x.lon, x.lat, x.tags from {q} x where kind='node' and
                    (x.id in (select id from faltan) or (x.tags is not null and x.lon between {o} and {e} and x.lat between {s} and {n})))
                    to '{ruta['nodos']}'""")
        con.sql(f"""copy (select id, tags, refs, ref_types, ref_roles from {q} where kind='relation' and tags is not null
                    and list_has_any(refs, (select list(id) from si))) to '{ruta['relaciones']}'""")
    return con, ruta


@functools.cache
def leer(area, bbox):
    """(vías [(geometría, etiquetas, id)], nodos con etiquetas, relaciones de áreas y rutas)."""
    con, ruta = _recortar(area)
    o, s, e, n = bbox
    nodos = {i: (x, y) for i, x, y in con.execute(f"select id, lon, lat from '{ruta['nodos']}'").fetchall()}
    vias, crudas = [], {}
    for i, tags, refs in con.execute(f"select id, tags, refs from '{ruta['vias']}'").fetchall():
        p = [nodos[r] for r in refs if r in nodos]
        if len(p) < 2:
            continue
        crudas[i] = p
        xs, ys = [q[0] for q in p], [q[1] for q in p]
        if min(xs) > e or max(xs) < o or min(ys) > n or max(ys) < s:
            continue
        cerrada = p[0] == p[-1] and len(p) > 3 and "highway" not in tags and "railway" not in tags
        vias.append((Polygon(p) if cerrada else LineString(p), dict(tags), i))
    puntos = [(Point(x, y), dict(t)) for x, y, t in con.execute(
        f"select lon, lat, tags from '{ruta['nodos']}' where tags is not null and lon between {o} and {e} and lat between {s} and {n}").fetchall()]
    areas, rutas = [], []
    for i, tags, refs, tipos, roles in con.execute(f"select * from '{ruta['relaciones']}'").fetchall():
        tags = dict(tags)
        partes = [(crudas[r], rol) for r, tipo, rol in zip(refs, tipos, roles) if tipo == "way" and r in crudas]
        if tags.get("type") == "multipolygon":
            anillos = lambda rs: shapely.get_parts(shapely.polygonize([LineString(p) for p in rs])) if rs else []
            fuera = anillos([p for p, r in partes if r != "inner"])
            if len(fuera):
                g = shapely.union_all(fuera)
                hoyos = anillos([p for p, r in partes if r == "inner"])
                areas.append((g.difference(shapely.union_all(hoyos)) if len(hoyos) else g, tags))
        elif tags.get("type") == "route":
            rutas.append(([LineString(p) for p, _ in partes], tags))
    return vias, puntos, areas, rutas


@functools.cache
def incompletas(area):
    """Áreas con nombre que `leer` no puede armar porque parte de su orilla no lleva etiquetas: [(geometría, etiquetas)]."""
    con, ruta = _recortar(area)
    falta = CACHE / f"osm-{area.config['id']}-orillas.parquet"
    con.sql(f"create or replace table v as select id, refs from '{ruta['vias']}'")
    con.sql(f"""create table r as select id, tags, unnest(refs) via, unnest(ref_types)::varchar tipo, unnest(ref_roles) rol from '{ruta['relaciones']}'
                where tags['type'] = 'multipolygon' and map_contains(tags, 'name')""")
    con.sql("delete from r where tipo <> 'way' or id not in (select r.id from r anti join v on r.via = v.id where r.tipo = 'way')")
    if not falta.exists():
        con.sql(f"create table w as select id, refs from st_readosm('{PBF}') where kind = 'way' and id in (select via from r)")
        con.sql("create or replace table u as select id, unnest(refs) nodo, generate_subscripts(refs, 1) i from w")
        con.sql(f"create table n as select id, lon, lat from st_readosm('{PBF}') where kind = 'node' and id in (select nodo from u)")
        temporal = falta.with_suffix(".tmp")
        con.sql(f"copy (select u.id, i, lon, lat from u join n on u.nodo = n.id) to '{temporal}' (format parquet)")
        temporal.replace(falta)
    lineas = {}
    for i, x, y in con.execute(f"select id, lon, lat from '{falta}' order by id, i").fetchall():
        lineas.setdefault(i, []).append((x, y))
    salen = {}
    for i, tags, via, rol in con.execute("select id, tags, via, rol from r").fetchall():
        if rol != "inner" and via in lineas:
            salen.setdefault(i, (dict(tags), []))[1].append(LineString(lineas[via]))
    armadas = [(shapely.union_all(shapely.get_parts(shapely.polygonize(ls))), t) for t, ls in salen.values()]
    return [(g, t) for g, t in armadas if not g.is_empty]


def picos(area):
    """Cumbres con nombre: (lon, lat, nombre, altura según el relieve)."""
    from terreno import elevacion

    con, ruta = _recortar(area)
    filas = con.execute(f"select lon, lat, tags from '{ruta['nodos']}' where tags is not null").fetchall()
    salen = [(x, y, dict(t)) for x, y, t in filas if dict(t).get("natural") == "peak" and dict(t).get("name")]
    return [(round(x, 5), round(y, 5), t["name"], round(elevacion(area.sierra, x, y))) for x, y, t in salen]
