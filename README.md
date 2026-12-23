# Atlas Regio

**[Abrir el mapa](https://atlas-monterrey.com/)**

Monterrey en 3D: edificios, árboles, cerros y sombras a cada hora. Es un prototipo: cubre la zona metropolitana, de García a Juárez y de Escobedo a la Carretera Nacional, con más de un millón de edificios en 3D, 84 monumentos y otros 58 edificios conocidos modelados a mano.

## Verlo en tu computadora

Necesitas [uv](https://docs.astral.sh/uv/) y Node 22 o más reciente.

```sh
cd web && npm install && npm run monumentos     # genera los modelos
cd ../pipeline && uv run construir.py monterrey # descarga y prepara los datos
cd ../web && npm run dev                        # http://localhost:5180
```

Antes de preparar los datos, guarda el [extracto de México de Geofabrik](https://download.geofabrik.de/north-america/mexico-latest.osm.pbf) en `cache/mexico.osm.pbf`.

`construir.py monterrey calles` rehace un solo paso. Los pasos son `terreno`, `imagen`, `calles`, `poblacion`, `ciudad`, `lejos`, `paseo`, `movilidad`, `entorno`, `servicios`, `aire` y `senderos`. Si cambias un monumento, rehaz `terreno`, `ciudad`, `lejos` y `paseo`, en ese orden.

## Buscador

El botón **Buscar** encuentra monumentos, otros edificios modelados, municipios, cerros, cañones, colonias, calles, parques, plazas, centros de eventos, hospitales, universidades y estaciones del metro. Los apodos de los lugares más conocidos están en `CONOCIDOS`, en `pipeline/lugares.py`; para rehacer únicamente este índice: `uv run construir.py monterrey lugares`. Los nombres salen de OpenStreetMap: si falta tu colonia o está mal escrita, corrígela ahí y aparecerá cuando se rehagan los datos.

## Recorrido y paseo

**Recorrido** vuela por diez lugares, cada uno con una frase y su fuente; están en `web/src/paradas.ts`. **Santa Lucía** es un vuelo bajo sobre el canal, de la Macroplaza a Fundidora; el paso `paseo` calcula una ruta que no choca con edificios ni árboles.

El enlace guarda la vista, la capa y, si los cambias, la hora y la fecha: `hora=18.5&fecha=junio`.

## Capas

| Tema | Capas |
|---|---|
| Población | Habitantes y empleos por hectárea, personas mayores, niñez, escolaridad, personas sin servicios de salud, establecimientos de salud, escuelas y cultura |
| Edificios y vivienda | Altura, viviendas deshabitadas, personas por vivienda, internet |
| Movilidad | Metro y monorriel en obra, viviendas sin automóvil, choques por cruce, ciclovías |
| Agua y cerros | Puntos críticos de inundación y cauces, laderas inestables, curvas de nivel, cumbres y senderos |
| Aire y verde | PM10, PM2.5, verde público por habitante, calor de la superficie, áreas protegidas |

Cada capa tiene su enlace: agrega `capa=choques` a la dirección. Las capas se definen en `web/src/capas.ts`.

No hay capa de rutas de camión: la fuente abierta sólo tiene fragmentos. Tampoco de uso de suelo: los planes municipales se publican en PDF.

## Publicarlo

`npm run build` deja el sitio completo en `web/dist`. GitHub Pages lo sirve desde la rama `gh-pages`, que sólo contiene esa carpeta.

## Qué es dato y qué es dibujo

- Datos: huella y altura de cada edificio, árboles, calles, relieve y posición del sol.
- El uso de cada edificio (casa, departamentos, local, oficina, escuela, hospital, iglesia, nave industrial, supermercado o gasolinera) sale de OpenStreetMap y del DENUE y sólo decide su aspecto. El DENUE ubica cada negocio con un punto, a veces en la banqueta: se asigna al edificio más próximo y puede fallar.
- Dibujo: colores de los muros, ventanas, puertas, balcones, remates, techos de dos aguas, cruces, tinacos, equipos de azotea, letreros y luces de noche. No describen el edificio real. Las franjas de colores de algunas cadenas indican que ahí está registrada una sucursal; no llevan logotipos y no implican relación con las marcas.
- Las fuentes traen muchas hileras de casas unidas en una sola huella. Donde el censo registra habitantes, se dibujan divididas en casas de unos 7 m de frente: el número de casas y sus colores son aproximados.
- El color de los techos sale de una imagen Sentinel-2 de agosto de 2026 (10 m por pixel), ajustada a la paleta del mapa: en naves y edificios grandes se toma del propio techo; en las casas es aproximado, porque cada pixel mezcla techo, patio y calle.
- A lo lejos, los edificios grandes se dibujan como cajas simples y las casas se desvanecen.
- Los empleos son estimaciones a partir del rango de personal que publica el DENUE.
- De los choques sólo se usan lugar, tipo y gravedad; no se copian datos de las personas.
- El ancho del canal Santa Lucía es aproximado: OpenStreetMap sólo tiene su eje.
- Los senderos son los que registra la comunidad de OpenStreetMap; pueden faltar o estar cerrados. La subida se calcula con el relieve y es aproximada.
- Las capas de inundación y laderas son informativas y no sustituyen un estudio del terreno.
- Las alturas de edificios son registros abiertos o estimaciones satelitales de 2023. El satélite a veces le da a un anexo chico la altura de la torre vecina: esos casos se limitan según el tamaño de su huella. Si el registro tiene pocos pisos y el satélite ya mide una torre, se usa el satélite. Las correcciones a mano están en `alturas`, en `areas/monterrey.json`. Donde no hay ninguna de las dos (alrededor de 12% de los edificios) se supone una altura de 4.5 o 7 m según su tamaño.
- Sólo se dibujan árboles a menos de 220 m de un edificio; el monte de la sierra se ve en la imagen de satélite.
- En los cerros junto a la ciudad, el color y lo tupido del monte salen de la imagen de satélite (10 m); las matas son una textura generada.
- El relieve original trae montículos falsos donde hay edificios. En la parte plana de la ciudad está alisado, y bajo cada monumento, emparejado; cerros, laderas y cauces de los ríos se conservan. Es una aproximación, no un levantamiento.

## Alturas de los monumentos

Los modelos son geometría propia, hecha con código en `monumentos/<id>/modelo.mjs` a partir de huellas de OpenStreetMap y Overture y de fotografías de referencia; no usan texturas ni fotos. Son versiones simplificadas. Los que llevan `lista: false` no salen en el menú de monumentos, pero se pueden buscar por nombre y tocar en el mapa. Cuando la altura no está publicada se estima con pisos, fotos y satélite, y la ficha dice «aprox.».

Cuando no encontramos una altura publicada, la estimamos con la medición satelital de Google Open Buildings y las proporciones de las fotos. **Esas cifras no son mediciones**; en el mapa aparecen con "aprox.". Si conoces una fuente, abre un reporte.

| Monumento | Altura del modelo | Origen |
|---|---|---|
| Torre Rise (en construcción) | 412 m | [Publicada](https://sintesis.mx/2026/11/03/cemex-ancore-concluyen-colado-torre-rise-monterrey/) |
| Torres Obispado (T.Op) | 305.3 m | [Publicada](https://www.skyscrapercenter.com/building/top-torre-1/24089) |
| Torre KOI | 279.1 m | [Publicada](https://www.skyscrapercenter.com/building/torre-koi/13057) |
| Safi Metropolitan | 233 m | [Publicada](https://www.skyscrapercenter.com/building/hotel-safi-metropolitan/17623) |
| Pabellón M | 207.6 m | [Publicada](https://www.skyscrapercenter.com/monterrey/pabellon-m/1520/) |
| Metropolitan Center | 181 m | [Publicada](https://www.skyscrapercenter.com/building/metropolitan-center-torre-ii/17624) |
| Torre Ciudadana (Centro de Gobierno Plaza Cívica) | 180 m | [Publicada](https://www.skyscrapercenter.com/city/monterrey/buildings) |
| LIU East | 172 m | [Publicada](https://www.skyscrapercenter.com/building/liu-east/13058) |
| Torre Avalanz | 167 m | [Publicada](https://www.skyscrapercenter.com/city/san-pedro-garza-garcia/buildings) |
| Torre Helicón | 156.2 m | [Publicada](https://www.skyscrapercenter.com/building/helicon/11384) |
| Saqqara Residences | 150 m | [Publicada](https://www.skyscrapercenter.com/building/saqqara-residences-1/20595) |
| Edificio Latino | 140 m | [Publicada](https://es.wikipedia.org/wiki/Edificio_Latino) |
| Puente de la Unidad | 134 m | [Publicada](https://structurae.net/en/structures/puente-de-la-unidad) |
| Torre Comercial América | 128 m | [Publicada](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Monterrey) |
| Torre 411 | 107.3 m | [Publicada](https://www.skyscrapercenter.com/building/torre-411/42191) |
| Magma Towers | 104.9 m | [Publicada](https://www.skyscrapercenter.com/building/magma-west-tower/17048) |
| Asta bandera del Cerro del Obispado | 100.6 m | [Publicada](https://es.wikipedia.org/wiki/Bandera_de_M%C3%A9xico) |
| Basílica de Nuestra Señora del Roble | 75 m | [Publicada](https://fermintellez.blogspot.com/2013/11/la-torre-de-la-basilica-del-roble.html) |
| Horno 3 (Museo del Acero) | 70 m | [Publicada](https://www.dezeen.com/2008/09/05/horno-3-by-grimshaw/) |
| Faro del Comercio | 69.8 m | [Publicada](https://es.wikipedia.org/wiki/Faro_del_Comercio) |
| Estadio BBVA (El Gigante de Acero) | 49 m | [Publicada](https://www.tvazteca.com/aztecanoticias/la-capacidad-maxima-del-cuarto-estadio-mas-grande-mexico-para-la-copa-mundial-la/) |
| Basílica de la Purísima | 46 m | [Publicada](https://www.archdaily.com/992548/architecture-classics-la-purisima-church-in-monterrey-enrique-de-la-mora-y-palomar) |
| Planetario Alfa | 34 m | [Publicada](https://www.milenio.com/politica/comunidad/planetario-alfa-museo-ubicado-san-pedro-nl) |
| Centro Roberto Garza Sada | 32.4 m | [Publicada](https://arquitecturaviva.com/obras/centro-roberto-garza-sada-monterrey) |
| Arco de la Independencia | 25 m | [Publicada](https://ru.historicas.unam.mx/handle/20.500.12525/1115) |
| Palacio del Obispado | 25 m | [Publicada](https://inah.gob.mx/images/boletines/2025/297/Boletin%20297.pdf) |
| La Puerta de Monterrey | 20 m | [Publicada](https://es.wikipedia.org/wiki/Anexo:Esculturas_de_Enrique_Carbajal) |
| Hospital Zambrano Hellion | 88 m | Estimación propia |
| Torre de Rectoría UANL | 84 m | Estimación propia |
| Condominio Acero | 78 m | Estimación propia |
| Tribunal Superior de Justicia | 64 m | Estimación propia |
| Cervecería Cuauhtémoc | 59.6 m | Estimación propia |
| Punto Valle | 51 m | Estimación propia |
| Antiguo Palacio Federal (LABNL) | 49.5 m | Estimación propia |
| Congreso del Estado de Nuevo León | 47.5 m | Estimación propia |
| Catedral Metropolitana de Monterrey | 46 m | Estimación propia |
| Biblioteca Central Fray Servando Teresa de Mier | 45 m | Estimación propia |
| Rectoría y CETEC, Tecnológico de Monterrey | 42 m | Estimación propia |
| EGADE Business School | 41 m | Estimación propia |
| Biblioteca Universitaria Raúl Rangel Frías | 38 m | Estimación propia |
| Basílica de Nuestra Señora de Guadalupe | 37 m | Estimación propia |
| Parroquia y Santuario de Nuestra Señora de Guadalupe | 36.7 m | Estimación propia |
| Arena Monterrey | 36 m | Estimación propia |
| Estadio de Béisbol Monterrey (Walmart Park) | 36 m | Estimación propia |
| Cintermex | 34 m | Estimación propia |
| Parroquia de la Inmaculada Medalla Milagrosa | 34 m | Estimación propia |
| Estadio Universitario (El Volcán) | 33 m | Estimación propia |
| Templo Expiatorio San Luis Gonzaga | 32.9 m | Estimación propia |
| Galerías Monterrey | 32.8 m | Estimación propia |
| Estadio Borregos | 32 m | Estimación propia |
| Monumento a la Alianza | 31.8 m | Estimación propia |
| Hospital Universitario Dr. José Eleuterio González | 30.4 m | Estimación propia |
| Parroquia del Sagrado Corazón de Jesús | 29.7 m | Estimación propia |
| Gran Hotel Ancira | 29.5 m | Estimación propia |
| Auditorio Banamex | 29 m | Estimación propia |
| Teatro de la Ciudad | 28 m | Estimación propia |
| Museo de Historia Mexicana | 27 m | Estimación propia |
| Palacio de Gobierno de Nuevo León | 26 m | Estimación propia |
| Antigua Estación del Golfo (Casa de la Cultura de Nuevo León) | 25.8 m | Estimación propia |
| Museo de Arte Contemporáneo de Monterrey (MARCO) | 25.6 m | Estimación propia |
| Parroquia Santuario de Nuestra Señora de Fátima | 25 m | Estimación propia |
| Parroquia de San Juan Bautista | 24.7 m | Estimación propia |
| Casino Monterrey | 24.3 m | Estimación propia |
| Teatro Universitario de la UANL | 24 m | Estimación propia |
| Mercado Juárez | 23.4 m | Estimación propia |
| Museo del Noreste | 20.5 m | Estimación propia |
| Gimnasio Nuevo León Unido (Arena Mobil) | 20 m | Estimación propia |
| Nave Lewis | 20 m | Estimación propia |
| Obelisco (Columna de los Fundadores) | 20 m | Estimación propia |
| Centro de las Artes | 18.3 m | Estimación propia |
| Museo del Vidrio | 18.2 m | Estimación propia |
| Parroquia de San Nicolás Tolentino | 17.3 m | Estimación propia |
| Monumento a Benito Juárez | 16.2 m | Estimación propia |
| Museo La Milarca | 16 m | Estimación propia |
| Colegio Civil Centro Cultural Universitario | 15.3 m | Estimación propia |
| Museo Metropolitano de Monterrey | 14.5 m | Estimación propia |
| Aeropuerto Internacional de Monterrey (Terminal A) | 14.2 m | Estimación propia |
| Capilla Alfonsina Biblioteca Universitaria | 13 m | Estimación propia |
| Palacio Municipal de San Pedro Garza García | 12 m | Estimación propia |
| Puente Multimodal Zaragoza | 12 m | Estimación propia |
| Fuente de Neptuno (Fuente de la Vida) | 11 m | Estimación propia |
| Capilla de los Dulces Nombres | 10.8 m | Estimación propia |
| Pabellón La Carreta | 5.4 m | Estimación propia |
| Puente La Purísima | 4.4 m | Estimación propia |

### Otros edificios modelados

| Edificio | Altura del modelo | Origen |
|---|---|---|
| Santamaria Torre 6 | 189 m | [Publicada](https://corporativosantamaria.mx/torre6/) |
| Torre LoLa | 184 m | [Publicada](https://www.skyscrapercenter.com/building/lola/33468) |
| Torre Sofía | 158 m | [Publicada](https://www.skyscrapercenter.com/building/torre-sofia/25617) |
| Hélice | 150 m | [Publicada](https://www.skyscrapercenter.com/building/helice/39651) |
| Torre Malva | 135 m | [Publicada](https://www.skyscrapercenter.com/building/torre-malva/42199) |
| Arboleda (La Nube y torres vecinas) | 132 m | [Publicada](https://www.skyscrapercenter.com/building/la-nube/42188) |
| Torre Lovft | 131.6 m | [Publicada](https://www.skyscrapercenter.com/building/lovft/15302) |
| Hospital Ángeles Valle Oriente | 131 m | [Publicada](https://skyscraperpage.com/b118350) |
| Puntacero | 128.5 m | [Publicada](https://www.skyscrapercenter.com/building/puntacero/42195) |
| Los Arcángeles | 127.7 m | [Publicada](https://www.skyscrapercenter.com/building/los-arcangeles-torre-iii/39673) |
| Micrópolis | 120 m | [Publicada](https://www.skyscrapercenter.com/building/micropolis/41746) |
| Oficinas en el Parque | 115 m | [Publicada](https://www.skyscrapercenter.com/building/oficinas-en-el-parque-torre-ii/4868) |
| Barrio W | 114.1 m | [Publicada](https://www.skyscrapercenter.com/building/barrio-w-torre-w/39678) |
| Las Fridas | 113.4 m | [Publicada](https://skyscraperpage.com/b107399) |
| Semillero Purísima | 110 m | [Publicada](https://www.skyscrapercenter.com/building/semillero-purisima/39672) |
| Alterna | 105 m | [Publicada](https://www.skyscrapercenter.com/building/alterna/42193) |
| LIU West | 104 m | [Publicada](https://www.skyscrapercenter.com/building/liu-west/39629) |
| Citica | 95 m | [Publicada](https://arquitecturaviva.com/obras/complejo-citica-monterrey) |
| Residencias Condotec | 90 m | [Publicada](https://skyscraperpage.com/b118622/monterrey-nuevo-leon/residencias-condotec) |
| Torre BH Lifework | 133 m | Estimación propia: pisos y foto aérea |
| El Árbol | 132 m | Estimación propia: 36 pisos |
| Torres Foresta, Pietra y Fiori (Sonoma) | 118.5 m | Estimación propia: pisos y foto aérea |
| Torres Vento y Alberi (Sonoma) | 104 m | Estimación propia: foto aérea |
| Torre IN | 100 m | Estimación propia: pisos y foto aérea |
| Trébol Park | 99.1 m | Estimación propia: planos a escala publicados |
| Boreal | 98 m | Estimación propia: satélite |
| Torre BH | 97 m | Estimación propia: satélite y pisos |
| Torres West | 97 m | Estimación propia: satélite y pisos |
| Vitant Santa Lucía (antes La Capital) | 96 m | Estimación propia: satélite y pisos |
| Torre Connexity | 95 m | Estimación propia: 25 pisos y foto aérea |
| Héroes 47 | 93 m | Estimación propia: 27 niveles y fotos |
| Torre Miravalle | 91.5 m | Estimación propia: satélite y pisos |
| Torre Sienna | 88 m | Estimación propia: satélite y pisos |
| Las Huastecas | 85 m | Estimación propia: satélite y pisos |
| Las Residencias | 84 m | Estimación propia: satélite y pisos |
| Plaza Fiesta San Agustín y Fashion Drive | 84 m | Estimación propia: satélite y pisos |
| Historicah | 82.2 m | Estimación propia: satélite y pisos |
| Jardín Secreto | 82 m | Estimación propia: satélite y pisos |
| Galerías Valle Oriente | 76 m | Estimación propia: satélite |
| Fiesta Inn Monterrey Tecnológico | 75 m | Estimación propia: foto y pisos |
| CEDES, Tecnológico de Monterrey | 74 m | Estimación propia: fotos, en proporción con el hotel vecino; error cercano a 6 m |
| Kyo Midtown | 71 m | Estimación propia: satélite y pisos |
| El Semillero | 69.5 m | Estimación propia: satélite y pisos |
| Corporativo H-E-B | 59 m | Estimación propia: satélite y pisos |
| Wyndham Monterrey Ambassador Centro (Hotel Ambassador) | 52 m | Estimación propia: satélite y pisos |
| Hospital Christus Muguerza Alta Especialidad | 47 m | Estimación propia: satélite y pisos |
| Hospital de Ginecobstetricia No. 23 del IMSS | 45 m | Estimación propia: satélite y pisos |
| Hospital de Traumatología y Ortopedia No. 21 del IMSS | 43.5 m | Estimación propia: satélite y pisos |
| Templos de Nuestra Señora de los Dolores y del Perpetuo Socorro | 43.4 m | Estimación propia: fotos y satélite |
| Hospital San José | 39.5 m | Estimación propia: satélite y pisos |
| BiblioTEC, Tecnológico de Monterrey | 30 m | Estimación propia: planos publicados y foto |
| Parroquia de Nuestra Señora Reina de los Ángeles | 30 m | Estimación propia: fotos y satélite |
| Estación Cuauhtémoc del Metro | 24.6 m | Estimación propia: satélite y fotos |
| Parroquia de Nuestra Señora del Carmen | 22 m | Estimación propia: fotos y satélite |
| Domo Care | 19.4 m | Estimación propia: satélite, sombras y fotos |
| Expo Guadalupe | 18.6 m | Estimación propia: satélite y sombras |
| Parroquia de San Jerónimo | 18 m | Estimación propia: fotos y satélite |
| Palacio Municipal de Guadalupe | 14.6 m | Estimación propia: satélite y fotos |

La Torre Rise está en obra: el modelo muestra la estructura de 412 m reportada en noviembre de 2026. Con la antena medirá 484 m. La altura del Arco de la Independencia suma 19 m del arco y unos 6 m de la escultura. Las de la Rectoría de la UANL y el Edificio Latino incluyen su antena.

## Fuentes

| Dato | Fuente | Licencia |
|---|---|---|
| Edificios | Overture Maps | ODbL |
| Alturas | Google Open Buildings 2.5D Temporal | CC BY 4.0 |
| Calles, parques, cerros, senderos | OpenStreetMap, extracto de Geofabrik | ODbL |
| Árboles | Meta y World Resources Institute, altura de copa | CC BY 4.0 |
| Relieve | INEGI, vía Tilezen | [Atribución](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Población y vivienda | [Censo 2020](https://www.inegi.org.mx/programas/ccpv/2020/) y Marco Geoestadístico, INEGI | [Términos de libre uso](https://www.inegi.org.mx/inegi/terminos.html) |
| Empleos y servicios | [DENUE](https://www.inegi.org.mx/app/descarga/?ti=6), INEGI | Términos de libre uso |
| Choques 2023-2025 | [ATUS](https://www.inegi.org.mx/programas/accidentes/), INEGI | Términos de libre uso |
| Aire, promedio de 2025 | [SINAICA](https://sinaica.inecc.gob.mx/), INECC | Sin licencia indicada |
| Inundación y laderas | [Atlas Nacional de Riesgos](http://www.atlasnacionalderiesgos.gob.mx/), CENAPRED y CONAGUA | Sin licencia indicada |
| Calor de la superficie | Landsat 8 y 9, USGS, vía Planetary Computer | Dominio público |
| Imagen de los cerros y color de los techos | Contiene datos modificados de Copernicus Sentinel 2026 | Libre con atribución |

## Licencia

Código: GPL-3.0-or-later. Modelos en `monumentos/`: CC BY 4.0. Siguen el [estándar de monumentos de mexico-3d](https://github.com/CoyStan/mexico-3d/blob/main/spec/LANDMARK_SPEC.md).
