# Atlas Regio

**[Abrir el mapa](https://glicerico.github.io/atlas-regio/)**

Monterrey en 3D: edificios, árboles, cerros y sombras a cada hora. Es un prototipo: los edificios en 3D cubren el centro del valle (Valle Oriente, San Pedro y Obispado) y las capas de datos, toda la zona metropolitana.

## Verlo en tu computadora

Necesitas [uv](https://docs.astral.sh/uv/) y Node 22 o más reciente.

```sh
cd pipeline && uv run construir.py monterrey   # descarga y prepara los datos
cd ../web && npm install && npm run monumentos # genera los modelos
npm run dev                                    # http://localhost:5180
```

Antes del primer paso, guarda el [extracto de México de Geofabrik](https://download.geofabrik.de/north-america/mexico-latest.osm.pbf) en `cache/mexico.osm.pbf`.

`construir.py monterrey calles` rehace un solo paso. Los pasos son `terreno`, `imagen`, `calles`, `poblacion`, `ciudad`, `movilidad`, `entorno`, `servicios` y `aire`.

## Capas

| Tema | Capas |
|---|---|
| Población | Habitantes y empleos por hectárea, personas mayores, niñez, salud, escuelas y cultura |
| Edificios y vivienda | Altura, viviendas deshabitadas, personas por vivienda, internet |
| Movilidad | Metro y monorriel en obra, choques por cruce, ciclovías |
| Agua y laderas | Puntos críticos de inundación y cauces, laderas inestables, curvas de nivel |
| Aire y verde | PM10, PM2.5, verde público por habitante, calor de la superficie, áreas protegidas |

Cada capa tiene su enlace: agrega `capa=choques` a la dirección. Las capas se definen en `web/src/capas.ts`.

No hay capa de rutas de camión: la fuente abierta sólo tiene fragmentos. Tampoco de uso de suelo: los planes municipales se publican en PDF.

## Publicarlo

`npm run build` deja el sitio completo en `web/dist`. GitHub Pages lo sirve desde la rama `gh-pages`, que sólo contiene esa carpeta.

## Qué es dato y qué es dibujo

- Datos: huella y altura de cada edificio, árboles, calles, relieve y posición del sol.
- Dibujo: colores, ventanas, equipos de azotea y luces de noche. No describen el edificio real.
- Los empleos son estimaciones a partir del rango de personal que publica el DENUE.
- De los choques sólo se usan lugar, tipo y gravedad; no se copian datos de las personas.
- Las capas de inundación y laderas son informativas y no sustituyen un estudio del terreno.
- Las alturas de edificios son estimaciones satelitales; las de los tres monumentos vienen de una fuente publicada, citada en su `manifest.json`.

## Fuentes

| Dato | Fuente | Licencia |
|---|---|---|
| Edificios | Overture Maps | ODbL |
| Alturas | Google Open Buildings 2.5D Temporal | CC BY 4.0 |
| Calles, parques, cerros | OpenStreetMap, extracto de Geofabrik | ODbL |
| Árboles | Meta y World Resources Institute, altura de copa | CC BY 4.0 |
| Relieve | INEGI, vía Tilezen | [Atribución](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Población y vivienda | [Censo 2020](https://www.inegi.org.mx/programas/ccpv/2020/) y Marco Geoestadístico, INEGI | [Términos de libre uso](https://www.inegi.org.mx/inegi/terminos.html) |
| Empleos y servicios | [DENUE](https://www.inegi.org.mx/app/descarga/?ti=6), INEGI | Términos de libre uso |
| Choques 2023-2025 | [ATUS](https://www.inegi.org.mx/programas/accidentes/), INEGI | Términos de libre uso |
| Aire, promedio de 2025 | [SINAICA](https://sinaica.inecc.gob.mx/), INECC | Sin licencia indicada |
| Inundación y laderas | [Atlas Nacional de Riesgos](http://www.atlasnacionalderiesgos.gob.mx/), CENAPRED y CONAGUA | Sin licencia indicada |
| Calor de la superficie | Landsat 8 y 9, USGS, vía Planetary Computer | Dominio público |
| Imagen de los cerros | Contiene datos modificados de Copernicus Sentinel 2026 | Libre con atribución |

## Licencia

Código: GPL-3.0-or-later. Modelos en `monumentos/`: CC BY 4.0. Siguen el [estándar de monumentos de mexico-3d](https://github.com/CoyStan/mexico-3d/blob/main/spec/LANDMARK_SPEC.md).
