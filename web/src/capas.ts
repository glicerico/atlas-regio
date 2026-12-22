// SPDX-License-Identifier: GPL-3.0-or-later
// Capas de datos: qué muestran, con qué colores y de dónde salen. Una sola capa activa a la vez.
import { Popup, type LayerSpecification, type Map as Mapa, type MapGeoJSONFeature, type SourceSpecification } from 'maplibre-gl'
import type { Ciudad } from './ciudad'
import { buscarId, nodo } from './dom'

type Fila = [color: string, texto: string, forma?: 'linea' | 'punto']
interface Capa {
  id: string; nombre: string; nota: string; fuente: string
  rampa?: string[]; cortes?: number[]; unidad?: string // por manzana o por altura
  filas?: Fila[]; capas?: LayerSpecification[]; ficha?: (p: Record<string, any>) => [string, string]
  lejos?: boolean // conviene verla con toda la zona metropolitana
}

const AZUL = ['#dbe6f0', '#aecbe5', '#74a5d2', '#3d78b4', '#1b4a86']
const OCRE = ['#f0e4d0', '#e6c594', '#d39a52', '#ab6b28', '#74420f']
const VERDE = ['#efe9cd', '#c6d99f', '#88ba6e', '#479253', '#1b6240']
const CALOR = ['#2c6cad', '#93bbdc', '#ebe5dc', '#eda06a', '#c1441b']
const MORADO = ['#eadfe6', '#d2abc6', '#af729f', '#813f79', '#4e1b51']
const CENSO = 'Censo 2020, INEGI', DENUE = 'DENUE, INEGI', AIRE = 'SINAICA, INECC'
const letra = { 'text-font': ['Archivo Variable', 'system-ui', 'sans-serif'] }
const halo = { 'text-color': '#1c2b45', 'text-halo-color': 'rgba(255,253,248,.94)', 'text-halo-width': 1.8 }
const num = (v: number, d = 0) => v.toLocaleString('es-MX', { maximumFractionDigits: d })

const porcentaje = (id: string, nombre: string, cortes: number[], rampa: string[], nota: string): Capa => ({ id, nombre, cortes, rampa, unidad: '%', nota, fuente: CENSO })
const linea = (id: string, tabla: string, fuente: string, paint: object, extra: object = {}) =>
  ({ id: `c-${id}`, type: 'line', source: fuente, 'source-layer': tabla, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint, ...extra }) as unknown as LayerSpecification
const ancho = (a: number, b: number) => ['interpolate', ['exponential', 1.5], ['zoom'], 10, a, 17, b]

const estaciones = (campo: 'pm10' | 'pm25', cortes: number[]): LayerSpecification[] => [
  { id: `c-${campo}`, type: 'circle', source: 'aire', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 17, 15, 26], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5, 'circle-opacity': 0.95,
    'circle-color': ['case', ['has', campo], ['step', ['get', campo], CALOR[2], cortes[0], '#f3c08f', cortes[1], '#e58a4a', cortes[2], '#b93a17'], '#b9bdc2'] as any } },
  { id: `c-${campo}-n`, type: 'symbol', source: 'aire', layout: { ...letra, 'text-field': ['case', ['has', campo], ['to-string', ['round', ['get', campo]]], 's/d'], 'text-size': 15, 'text-allow-overlap': true, 'text-ignore-placement': true },
    paint: { 'text-color': ['case', ['all', ['has', campo], ['>=', ['coalesce', ['get', campo], 0], cortes[2]]], '#fff', '#1c2b45'] as any } },
]
const fichaAire = (campo: 'pm10' | 'pm25', nombre: string, oms: number) => (p: Record<string, any>): [string, string] =>
  [p.nombre, p[campo] ? `${num(p[campo], 1)} µg/m³ de ${nombre} en promedio (la OMS recomienda ${oms} o menos). ${p[campo + '_dias']} días con datos.` : `Sin promedio anual: sólo ${p[campo + '_dias']} días con datos suficientes en 2025.`]

const SERVICIOS: Record<string, [string, string]> = { hospital: ['#c1351f', 'Hospital'], clinica: ['#e58a4a', 'Clínica'], universidad: ['#5b3a8c', 'Universidad'], escuela: ['#2f6fb0', 'Escuela'], cultura: ['#1f7a5c', 'Cultura'] }
const LADERAS: [string, string][] = [['#f0cf72', 'Media'], ['#e5853a', 'Alta'], ['#b0231c', 'Muy alta']]
const PELIGRO: [string, string][] = [['#c9dbe8', 'Muy bajo'], ['#8fbadb', 'Bajo'], ['#3d78b4', 'Medio'], ['#8a1f4d', 'Alto']]

export const LENTES: { nombre: string; capas: Capa[] }[] = [
  { nombre: 'Población', capas: [
    { id: 'densidad', nombre: 'Habitantes por hectárea', cortes: [50, 150, 250, 350], rampa: AZUL, unidad: 'hab/ha', nota: 'Personas que viven en cada manzana, entre su superficie.', fuente: CENSO },
    porcentaje('mayores', 'Personas de 60 años o más', [5, 10, 20, 30], AZUL, 'Parte de los habitantes de la manzana.'),
    porcentaje('ninez', 'Niñas y niños de 0 a 14', [15, 20, 25, 30], AZUL, 'Parte de los habitantes de la manzana.'),
    { id: 'empleos', nombre: 'Empleos por hectárea', cortes: [5, 20, 60, 150], rampa: OCRE, unidad: 'empleos/ha', nota: 'Estimación con el punto medio del rango de personal de cada negocio.', fuente: DENUE },
    { id: 'servicios', nombre: 'Salud, escuelas y cultura', nota: 'Establecimientos registrados. Acércate para ver los más pequeños.', fuente: DENUE,
      filas: Object.values(SERVICIOS).map(([c, t]) => [c, t, 'punto']), ficha: (p) => [p.nombre, SERVICIOS[p.tipo][1]],
      capas: [
        { id: 'c-servicios', type: 'circle', source: 'servicios', 'source-layer': 'servicios', paint: { 'circle-color': ['match', ['get', 'tipo'], ...Object.entries(SERVICIOS).flatMap(([k, [c]]) => [k, c]), '#888'] as any,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, ['case', ['>', ['get', 'p'], 100], 5, 3], 16, ['case', ['>', ['get', 'p'], 100], 11, 7]], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } },
        { id: 'c-servicios-n', type: 'symbol', source: 'servicios', 'source-layer': 'servicios', minzoom: 15.2, layout: { ...letra, 'text-field': ['get', 'nombre'], 'text-size': 12, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-max-width': 11, 'symbol-sort-key': ['-', ['get', 'p']] }, paint: halo }] },
  ] },
  { nombre: 'Edificios y vivienda', capas: [
    { id: 'altura', nombre: 'Altura de edificios', cortes: [6, 12, 25, 60], rampa: MORADO, unidad: 'm', nota: 'Estimada con imágenes de satélite. Sólo en la zona con edificios en 3D.', fuente: 'Google Open Buildings y Overture' },
    porcentaje('deshabitadas', 'Viviendas deshabitadas', [5, 10, 20, 35], OCRE, 'Parte de las viviendas particulares que no tenía habitantes.'),
    { id: 'ocupantes', nombre: 'Personas por vivienda', cortes: [2.5, 3, 3.5, 4], rampa: OCRE, unidad: 'personas', nota: 'Promedio en las viviendas habitadas.', fuente: CENSO },
    porcentaje('internet', 'Viviendas con internet', [50, 65, 80, 90], OCRE, 'Parte de las viviendas habitadas.'),
  ] },
  { nombre: 'Movilidad', capas: [
    { id: 'metro', nombre: 'Metro y monorriel', lejos: true, nota: 'Trazo esquemático: algunos tramos son subterráneos. Las líneas 4 y 6 siguen en obra y están incompletas en la fuente.', fuente: 'OpenStreetMap',
      filas: [['#FEC04F', 'Línea 1', 'linea'], ['#6BC069', 'Línea 2', 'linea'], ['#FF8000', 'Línea 3', 'linea'], ['#7a4fa3', 'Líneas 4 y 6, en obra', 'linea']],
      ficha: (p) => [p.nombre, p.obra ? 'Estación en obra' : 'Estación del metro'],
      capas: [
        linea('metro', 'metro', 'movilidad', { 'line-color': ['get', 'color'], 'line-width': ancho(3.5, 14) }),
        { id: 'c-est', type: 'circle', source: 'movilidad', 'source-layer': 'estaciones', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 16, 9], 'circle-color': ['case', ['has', 'obra'], '#7a4fa3', '#1c2b45'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } },
        { id: 'c-est-n', type: 'symbol', source: 'movilidad', 'source-layer': 'estaciones', minzoom: 11.4, layout: { ...letra, 'text-field': ['get', 'nombre'], 'text-size': 13, 'text-offset': [0, -1], 'text-anchor': 'bottom', 'text-optional': true }, paint: halo }] },
    { id: 'choques', nombre: 'Choques en cruces', nota: '191,876 choques de 2023 a 2025 con cruce identificado. No se dibujan otros 4,373 sin cruce.', fuente: 'ATUS, INEGI',
      filas: [['#e9b872', 'Menos de 10', 'punto'], ['#dd7a35', '10 a 49', 'punto'], ['#a8261d', '50 o más', 'punto']],
      ficha: (p) => [p.cruce, `${num(p.n)} choques en tres años. En ${num(p.heridos)} hubo heridos o muertos y en ${num(p.pie)} participaron peatones o ciclistas.`],
      capas: [{ id: 'c-choques', type: 'circle', source: 'movilidad', 'source-layer': 'choques', layout: { 'circle-sort-key': ['get', 'n'] }, paint: { 'circle-color': ['step', ['get', 'n'], '#e9b872', 10, '#dd7a35', 50, '#a8261d'], 'circle-opacity': 0.88, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1,
        'circle-radius': ['interpolate', ['exponential', 1.6], ['zoom'], 10, ['+', 1, ['*', 0.3, ['sqrt', ['get', 'n']]]], 16, ['+', 3, ['*', 1.5, ['sqrt', ['get', 'n']]]]] } }] },
    { id: 'ciclovias', nombre: 'Ciclovías', nota: 'Carriles y vías para bicicleta registrados por la comunidad.', fuente: 'OpenStreetMap',
      filas: [['#1f8a5b', 'Ciclovía', 'linea']], ficha: (p) => [p.nombre ?? 'Ciclovía', 'Vía para bicicletas'], capas: [linea('ciclovias', 'ciclovias', 'movilidad', { 'line-color': '#1f8a5b', 'line-width': ancho(2.5, 9) })] },
  ] },
  { nombre: 'Agua y laderas', capas: [
    { id: 'inundacion', nombre: 'Puntos críticos de inundación', lejos: true, nota: 'Trece puntos oficiales de 2024 sobre ríos y arroyos. No marcan todas las zonas que se inundan.', fuente: 'CONAGUA y CENAPRED; cauces de OpenStreetMap',
      filas: [...PELIGRO.map(([c, t]): Fila => [c, `Peligro ${t.toLowerCase()}`, 'punto']), ['#3f8fb0', 'Río o arroyo', 'linea']],
      ficha: (p) => p.peligro ? [p.nombre, `Peligro ${String(p.peligro).toLowerCase()}. Umbral de lluvia: ${p.umbral} mm en 24 horas.`] : [p.nombre ?? 'Arroyo sin nombre', 'Cauce'],
      capas: [
        linea('cauces', 'cauces', 'entorno', { 'line-color': '#3f8fb0', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, ['*', 0.8, ['get', 'orden']], 16, ['*', 3, ['get', 'orden']]] }),
        { id: 'c-inund', type: 'circle', source: 'inundacion', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 9, 16, 18], 'circle-color': ['match', ['get', 'peligro'], ...PELIGRO.flatMap(([c, t]) => [t, c]), '#888'] as any, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 } }] },
    { id: 'laderas', nombre: 'Laderas inestables', nota: 'Susceptibilidad a deslizamientos. Es un mapa nacional: no sustituye un estudio del terreno.', fuente: 'CENAPRED, 2020',
      filas: LADERAS.map(([c, t]) => [c, t]), ficha: (p) => ['Ladera', `Susceptibilidad ${String(p.grado).toLowerCase()}`],
      capas: [{ id: 'c-laderas', type: 'fill', source: 'entorno', 'source-layer': 'laderas', paint: { 'fill-color': ['match', ['get', 'k'], 1, LADERAS[0][0], 2, LADERAS[1][0], LADERAS[2][0]], 'fill-opacity': ['match', ['get', 'k'], 1, 0.4, 2, 0.45, 0.75], 'fill-antialias': false } }] },
    { id: 'curvas', nombre: 'Curvas de nivel', nota: 'Una línea cada 25 m de altura; más gruesa cada 100 m.', fuente: 'Relieve INEGI vía Tilezen',
      filas: [['#8a5a33', 'Altura sobre el nivel del mar', 'linea']], ficha: (p) => ['Curva de nivel', `${num(p.alto)} m sobre el nivel del mar`],
      capas: [linea('curvas', 'curvas', 'entorno', { 'line-color': '#8a5a33', 'line-opacity': 0.75, 'line-width': ['case', ['==', ['%', ['get', 'alto'], 100], 0], 2.2, 1] }),
        { id: 'c-curvas-n', type: 'symbol', source: 'entorno', 'source-layer': 'curvas', filter: ['==', ['%', ['get', 'alto'], 100], 0], layout: { ...letra, 'symbol-placement': 'line', 'symbol-spacing': 600, 'text-field': ['concat', ['get', 'alto'], ' m'], 'text-size': 11.5 }, paint: { ...halo, 'text-color': '#6b4020' } }] },
  ] },
  { nombre: 'Aire y verde', capas: [
    { id: 'pm10', nombre: 'Polvo en el aire, PM10', lejos: true, nota: 'Promedio de 2025 en µg/m³. La OMS recomienda 15 o menos. Los datos son de cada estación, no de la zona que la rodea.', fuente: AIRE,
      filas: [['#ebe5dc', 'Menos de 15', 'punto'], ['#f3c08f', '15 a 40', 'punto'], ['#e58a4a', '40 a 50', 'punto'], ['#b93a17', '50 o más', 'punto'], ['#b9bdc2', 'Sin promedio anual', 'punto']], ficha: fichaAire('pm10', 'PM10', 15), capas: estaciones('pm10', [15, 40, 50]) },
    { id: 'pm25', nombre: 'Partículas finas, PM2.5', lejos: true, nota: 'Promedio de 2025 en µg/m³. La OMS recomienda 5 o menos. Sólo se muestra si la estación tuvo datos al menos 274 días.', fuente: AIRE,
      filas: [['#ebe5dc', 'Menos de 5', 'punto'], ['#f3c08f', '5 a 17', 'punto'], ['#e58a4a', '17 a 20', 'punto'], ['#b93a17', '20 o más', 'punto'], ['#b9bdc2', 'Sin promedio anual', 'punto']], ficha: fichaAire('pm25', 'PM2.5', 5), capas: estaciones('pm25', [5, 17, 20]) },
    { id: 'verde', nombre: 'Verde público por habitante', cortes: [1, 3, 6, 12], rampa: VERDE, unidad: 'm²/hab', nota: 'Parques y jardines a 500 m de la manzana, entre las personas que viven a esa distancia. No cuenta la sierra.', fuente: 'OpenStreetMap y Censo 2020' },
    { id: 'calor', nombre: 'Calor de la superficie', cortes: [-2, -0.7, 0.7, 2], rampa: CALOR, unidad: '°C', nota: 'Diferencia con la manzana típica en verano, hacia las 11 de la mañana. Mide techos y pavimento, no el aire.', fuente: 'Landsat 8 y 9, USGS' },
    { id: 'protegidas', nombre: 'Áreas naturales protegidas', lejos: true, nota: 'Parque Nacional Cumbres, Cerro de la Silla y reservas estatales.', fuente: 'OpenStreetMap',
      filas: [['#3c8a55', 'Área protegida']], ficha: (p) => [p.nombre, 'Área natural protegida'],
      capas: [{ id: 'c-prot', type: 'fill', source: 'entorno', 'source-layer': 'protegidas', paint: { 'fill-color': '#3c8a55', 'fill-opacity': 0.38 } }, linea('prot-borde', 'protegidas', 'entorno', { 'line-color': '#1f6238', 'line-width': 2 }),
        { id: 'c-prot-n', type: 'symbol', source: 'entorno', 'source-layer': 'protegidas', layout: { ...letra, 'text-field': ['get', 'nombre'], 'text-size': 13, 'text-max-width': 12 }, paint: { ...halo, 'text-color': '#174a2b' } }] },
  ] },
]
const TODAS = LENTES.flatMap((l) => l.capas)
const escalon = (c: Capa, v: number) => c.rampa![c.cortes!.filter((x) => v >= x).length]
const rangos = (c: Capa): Fila[] => c.rampa!.map((r, i) => {
  const [a, b] = [c.cortes![i - 1], c.cortes![i]]
  return [r, a === undefined ? `Menos de ${b}` : b === undefined ? `${a} o más` : `${a} a ${b}`]
})

export function iniciarCapas(mapa: Mapa, ciudad: Ciudad, datos: string) {
  const barra = buscarId('lentes'), tarjeta = buscarId('tarjeta'), url = (a: string) => `pmtiles://${datos}/${a}.pmtiles`
  const globo = new Popup({ closeButton: true, maxWidth: '270px', offset: 8 })
  let activa: Capa | undefined, puestas: string[] = [], tabla: Promise<Record<string, (number | null)[]>> | undefined, lineas = false

  const fuentes: Record<string, SourceSpecification> = {
    ageb: { type: 'vector', url: url('ageb') }, manzanas: { type: 'vector', url: url('manzanas') }, movilidad: { type: 'vector', url: url('movilidad') },
    entorno: { type: 'vector', url: url('entorno') }, servicios: { type: 'vector', url: url('servicios') },
    aire: { type: 'geojson', data: `${datos}/aire.json` }, inundacion: { type: 'geojson', data: `${datos}/inundacion.json` },
  }
  const porManzana = (c: Capa): LayerSpecification[] => {
    const color = ['case', ['has', c.id], ['step', ['get', c.id], c.rampa![0], ...c.cortes!.flatMap((x, i) => [x, c.rampa![i + 1]])], 'rgba(0,0,0,0)'] as any
    return [
      { id: `c-ageb-${c.id}`, type: 'fill', source: 'ageb', 'source-layer': 'ageb', maxzoom: 13, paint: { 'fill-color': color, 'fill-opacity': 0.82 } },
      { id: `c-manzanas-${c.id}`, type: 'fill', source: 'manzanas', 'source-layer': 'manzanas', minzoom: 13, paint: { 'fill-color': color, 'fill-opacity': 0.86 } }]
  }

  async function poner(c?: Capa, mover = true) {
    globo.remove()
    for (const id of puestas) mapa.removeLayer(id)
    puestas = []
    activa = c
    const u = new URLSearchParams(location.hash.slice(1))
    c ? u.set('capa', c.id) : u.delete('capa')
    history.replaceState(null, '', '#' + u.toString().replaceAll('%2F', '/'))
    pintarTarjeta()
    ciudad.verLineas(c?.id === 'metro')
    if (!c) { ciudad.sombra.refrescar(); return ciudad.pintar(null) }
    if (mover) {
      if (c.lejos && mapa.getZoom() > 13) mapa.easeTo({ center: [-100.32, 25.69], zoom: matchMedia('(max-width: 760px)').matches ? 10.4 : 11.4, pitch: 45, bearing: 0, duration: 1800 })
      else if (c.id === 'altura' && mapa.getZoom() < 13) mapa.easeTo({ center: [-100.325, 25.6432], zoom: 15.2, pitch: 58, bearing: 99, duration: 2200 })
      else if (!c.lejos && mapa.getPitch() > 62) mapa.easeTo({ pitch: 58, duration: 1200 })
    }
    const capas = c.capas ?? (c.id === 'altura' ? [] : porManzana(c))
    for (const l of capas) {
      const f = (l as { source: string }).source
      if (!mapa.getSource(f)) mapa.addSource(f, fuentes[f])
      mapa.addLayer(l, l.type === 'fill' ? 'andadores' : l.type === 'line' ? 'sombra-suelo' : undefined)
      puestas.push(l.id)
    }
    ciudad.sombra.refrescar()
    if (c.id === 'altura') ciudad.pintar({ rampa: c.rampa!, cortes: c.cortes! })
    else if (c.rampa) {
      const v = (await (tabla ??= fetch(`${datos}/manzanas.json`).then((r) => r.json())))[c.id]
      if (activa === c) ciudad.pintar({ manzanas: v.map((x: number | null) => (x === null ? null : escalon(c, x))) })
    } else ciudad.pintar('neutro')
    if (c.id === 'metro' && !lineas) {
      lineas = true
      ciudad.ponerLineas(await fetch(`${datos}/metro.json`).then((r) => r.json()))
      ciudad.verLineas(activa === c)
    }
  }

  function pintarTarjeta() {
    const l = LENTES.find((x) => activa && x.capas.includes(activa))
    ;[...barra.children].forEach((b, i) => b.setAttribute('aria-pressed', String(LENTES[i] === l)))
    tarjeta.hidden = !l
    if (!l || !activa) return
    const cerrar = nodo('button', { type: 'button', className: 'cerrar', title: 'Quitar la capa' }, '×')
    cerrar.setAttribute('aria-label', 'Quitar la capa')
    cerrar.onclick = () => void poner()
    const lista = nodo('fieldset')
    lista.append(nodo('legend', {}, l.nombre), ...l.capas.map((c) => {
      const e = nodo('label'), r = nodo('input', { type: 'radio', name: 'capa', checked: c === activa })
      r.onchange = () => void poner(c)
      e.append(r, c.nombre)
      return e
    }))
    const leyenda = nodo('ul', { className: 'leyenda' })
    if (activa.unidad) leyenda.append(nodo('li', { className: 'unidad' }, activa.unidad === 'm' ? 'Metros' : activa.unidad === '%' ? 'Porcentaje' : activa.unidad))
    for (const [color, texto, forma] of activa.filas ?? rangos(activa)) {
      const li = nodo('li'), m = nodo('i', { className: forma ?? 'area' })
      m.style.background = color
      li.append(m, texto)
      leyenda.append(li)
    }
    const detalle = nodo('div', { className: 'detalle' })
    detalle.append(leyenda, nodo('p', {}, activa.nota), nodo('p', { className: 'fuente' }, `Fuente: ${activa.fuente}`))
    const foco = tarjeta.contains(document.activeElement)
    tarjeta.replaceChildren(cerrar, lista, detalle)
    if (foco) tarjeta.querySelector<HTMLInputElement>('input:checked')?.focus()
  }

  for (const l of LENTES) {
    const b = nodo('button', { type: 'button' }, l.nombre)
    b.onclick = () => void poner(activa && l.capas.includes(activa) ? undefined : l.capas[0])
    barra.append(b)
  }
  const tocada = (p: { x: number; y: number }): MapGeoJSONFeature | undefined => puestas.length
    ? mapa.queryRenderedFeatures([[p.x - 5, p.y - 5], [p.x + 5, p.y + 5]], { layers: puestas.filter((i) => mapa.getLayer(i)) })[0] : undefined
  mapa.on('click', (e) => {
    const c = activa, f = c && tocada(e.point)
    if (!c || !f) return
    const p = f.properties, zona = f.sourceLayer === 'ageb' ? 'Zona censal' : 'Manzana'
    const [t, d] = c.ficha ? c.ficha(p) : [`${zona}: ${p[c.id] === undefined ? 'sin dato' : `${num(p[c.id], 1)}${c.unidad === '%' ? '' : ' '}${c.unidad}`}`, c.nombre]
    const caja = nodo('div')
    caja.append(nodo('strong', {}, t), nodo('p', {}, d))
    globo.setLngLat(f.geometry.type === 'Point' ? (f.geometry.coordinates as [number, number]) : e.lngLat).setDOMContent(caja).addTo(mapa)
  })
  mapa.on('mousemove', (e) => { mapa.getCanvas().style.cursor = activa && tocada(e.point) ? 'pointer' : '' })
  const pedida = TODAS.find((c) => c.id === new URLSearchParams(location.hash.slice(1)).get('capa'))
  if (pedida) void poner(pedida, false)
}
