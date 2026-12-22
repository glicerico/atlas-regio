# Atlas Regio

**[Abrir el mapa](https://atlas-monterrey.com/)**

Monterrey en 3D: edificios, árboles, cerros y sombras a cada hora. Es un prototipo: cubre la zona metropolitana, de García a Juárez y de Escobedo a la Carretera Nacional, con más de un millón de edificios en 3D y 27 monumentos modelados a mano.

## Verlo en tu computadora

Necesitas [uv](https://docs.astral.sh/uv/) y Node 22 o más reciente.

```sh
cd web && npm install && npm run monumentos     # genera los modelos
cd ../pipeline && uv run construir.py monterrey # descarga y prepara los datos
cd ../web && npm run dev                        # http://localhost:5180
```

Antes de preparar los datos, guarda el [extracto de México de Geofabrik](https://download.geofabrik.de/north-america/mexico-latest.osm.pbf) en `cache/mexico.osm.pbf`.

`construir.py monterrey calles` rehace un solo paso. Los pasos son `terreno`, `imagen`, `calles`, `poblacion`, `ciudad`, `movilidad`, `entorno`, `servicios` y `aire`.

## Buscador

El botón **Buscar** encuentra monumentos, municipios, colonias, calles, parques, hospitales, universidades y estaciones del metro. Los nombres salen de OpenStreetMap: si falta tu colonia o está mal escrita, corrígela ahí y aparecerá cuando se rehagan los datos.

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
- Las alturas de edificios son registros abiertos o estimaciones satelitales de 2023. Donde no hay ninguna de las dos (alrededor de 12% de los edificios) se supone una altura de 4.5 o 7 m según su tamaño.
- Sólo se dibujan árboles a menos de 220 m de un edificio; el monte de la sierra se ve en la imagen de satélite.
- El suelo bajo cada monumento está emparejado: el relieve original trae montículos donde hay edificios grandes.

## Alturas de los monumentos

Los modelos son geometría propia, hecha con código en `monumentos/<id>/modelo.mjs` a partir de huellas de OpenStreetMap y Overture y de fotografías de referencia; no usan texturas ni fotos. Son versiones simplificadas.

Cuando no encontramos una altura publicada, la estimamos con la medición satelital de Google Open Buildings y las proporciones de las fotos. **Esas cifras no son mediciones**; en el mapa aparecen con "aprox.". Si conoces una fuente, abre un reporte.

| Monumento | Altura del modelo | Origen |
|---|---|---|
| Torre Rise (en construcción) | 412 m | [Publicada](https://sintesis.mx/2026/11/03/cemex-ancore-concluyen-colado-torre-rise-monterrey/) |
| Torres Obispado (T.Op) | 305.3 m | [Publicada](https://www.skyscrapercenter.com/city/monterrey/buildings) |
| Torre KOI | 279.1 m | [Publicada](https://www.skyscrapercenter.com/building/torre-koi/13057) |
| Pabellón M | 207.6 m | [Publicada](https://www.skyscrapercenter.com/monterrey/pabellon-m/1520/) |
| Torre Ciudadana (Centro de Gobierno Plaza Cívica) | 180 m | [Publicada](https://www.skyscrapercenter.com/city/monterrey/buildings) |
| Torre Avalanz | 167 m | [Publicada](https://www.skyscrapercenter.com/city/san-pedro-garza-garcia/buildings) |
| Puente de la Unidad | 134 m | [Publicada](https://structurae.net/en/structures/puente-de-la-unidad) |
| Asta bandera del Cerro del Obispado | 100.6 m | [Publicada](https://es.wikipedia.org/wiki/Bandera_de_M%C3%A9xico) |
| Horno 3 (Museo del Acero) | 70 m | [Publicada](https://www.dezeen.com/2008/09/05/horno-3-by-grimshaw/) |
| Faro del Comercio | 69.8 m | [Publicada](https://es.wikipedia.org/wiki/Faro_del_Comercio) |
| Estadio BBVA | 49 m | [Publicada](https://www.tvazteca.com/aztecanoticias/la-capacidad-maxima-del-cuarto-estadio-mas-grande-mexico-para-la-copa-mundial-la/) |
| Arco de la Independencia | 25 m | [Publicada](https://ru.historicas.unam.mx/handle/20.500.12525/1115) |
| Edificio Latino | 122 m | Estimación propia |
| Tribunal Superior de Justicia | 64 m | Estimación propia |
| Basílica de Nuestra Señora del Roble | 58 m | Estimación propia |
| Catedral Metropolitana de Monterrey | 46 m | Estimación propia |
| Arena Monterrey | 36 m | Estimación propia |
| Congreso del Estado de Nuevo León | 32 m | Estimación propia |
| Basílica de la Purísima | 30 m | Estimación propia |
| Rectoría y CETEC, Tecnológico de Monterrey | 27 m | Estimación propia |
| Palacio de Gobierno de Nuevo León | 26 m | Estimación propia |
| Estadio Universitario (El Volcán) | 24 m | Estimación propia |
| Museo de Historia Mexicana | 24 m | Estimación propia |
| Teatro de la Ciudad | 22 m | Estimación propia |
| Palacio del Obispado | 20 m | Estimación propia |
| Museo de Arte Contemporáneo de Monterrey (MARCO) | 17 m | Estimación propia |
| Fuente de Neptuno (Fuente de la Vida) | 11 m | Estimación propia |

La Torre Rise está en obra: el modelo muestra la estructura de 412 m reportada en noviembre de 2026. Con la antena medirá 484 m. La altura del Arco de la Independencia suma 19 m del arco y unos 6 m de la escultura.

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
