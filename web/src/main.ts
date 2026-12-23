// SPDX-License-Identifier: GPL-3.0-or-later
import '@fontsource-variable/archivo/wdth.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import './estilo.css'
import { addProtocol, AttributionControl, Map as Mapa, setWorkerUrl } from 'maplibre-gl'
import trabajador from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Protocol } from 'pmtiles'
import { iniciarBuscador } from './buscar'
import { iniciarCapas } from './capas'
import { Ciudad, type Area } from './ciudad'
import { buscarId, nodo } from './dom'
import { estilo } from './estilo-mapa'
import { Ficha } from './ficha'
import { Navegacion } from './navegar'
import { iniciarPaseo } from './paseo'
import { iniciarRecorrido } from './recorrido'
import { css, horaDeAltura, luz, posicion } from './sol'

const datos = 'datos/monterrey'
interface Vista { nombre: string; centro: [number, number]; zoom: number; rumbo: number; inclinacion: number }
const VISTAS: Vista[] = [
  { nombre: 'Valle Oriente', centro: [-100.3250, 25.6432], zoom: 15.95, rumbo: 99, inclinacion: 80 },
  { nombre: 'Sierra Madre', centro: [-100.3285, 25.6405], zoom: 15.6, rumbo: 206, inclinacion: 83.5 },
  { nombre: 'Macroplaza', centro: [-100.3098, 25.6687], zoom: 16.75, rumbo: 196, inclinacion: 68 },
  { nombre: 'Fundidora', centro: [-100.2832, 25.6760], zoom: 16.7, rumbo: 158, inclinacion: 76 },
  { nombre: 'Obispado', centro: [-100.3462, 25.6700], zoom: 15.3, rumbo: 158, inclinacion: 76 },
  { nombre: 'Todo el valle', centro: [-100.3440, 25.6530], zoom: 13.7, rumbo: 170, inclinacion: 74 },
]
// Equinoccios y solsticios: mes (desde 0) y día.
/** MapLibre dibuja cada tesela del relieve con una malla de 128 cuadros y datos de un nivel menos: de lejos redondea los picos y borra la M de Chipinque.
 * Las teselas de los cerros usan aquí una malla de 240 (el índice es de 16 bits: no cabe una de 256) y los datos de su propio nivel. Son partes internas de MapLibre: revisar al actualizarlo. */
function afinarCerros(mapa: Mapa) {
  const t = mapa.terrain as any, q = t?.tileManager
  if (!q || typeof t.getTerrainMesh !== 'function' || typeof q._getSourceZoom !== 'function') return
  // Más cerca no hay datos más finos; más lejos es el horizonte.
  const fina = (id: { canonical: { z: number } }) => id.canonical.z >= 10 && id.canonical.z <= 13
  const malla = t.getTerrainMesh.bind(t), normal = { lado: t.meshSize, cache: t._meshCache }, detalle = { lado: 240, cache: {} }
  t.getTerrainMesh = (id: any, globo: boolean) => { const m = fina(id) ? detalle : normal; t.meshSize = m.lado; t._meshCache = m.cache; return malla(id, globo) }
  const nivel = q._getSourceZoom.bind(q)
  q._getSourceZoom = (id: any, fuente: any) => fina(id) ? Math.min(id.overscaledZ, fuente.maxzoom) : nivel(id, fuente)
}

const FECHAS: Record<string, [number, number]> = { marzo: [2, 20], junio: [5, 21], septiembre: [8, 21], diciembre: [11, 21] }

async function iniciar() {
  const area: Area = await fetch(`${datos}/area.json`).then((r) => r.json())
  // La letra debe estar lista antes: el mapa la usa para dibujar los nombres.
  await Promise.all([document.fonts.load('500 16px "Archivo Variable"'), document.fonts.load('700 16px "Archivo Variable"')])
  setWorkerUrl(trabajador)
  addProtocol('pmtiles', new Protocol().tile)
  const v = VISTAS[0], conVista = location.hash.includes('v=')
  const mapa = new Mapa({
    container: 'mapa', style: estilo(datos), center: v.centro, zoom: v.zoom, bearing: v.rumbo, pitch: v.inclinacion,
    maxPitch: 84, minZoom: 9.8, maxZoom: 19, maxBounds: [[area.sierra[0], area.sierra[1]], [area.sierra[2], area.sierra[3]]], hash: 'v',
    canvasContextAttributes: { antialias: true }, attributionControl: false,
  })
  mapa.addControl(new AttributionControl({ compact: true, customAttribution: '<a href="https://github.com/glicerico/atlas-regio#fuentes">Código y fuentes</a>' }), 'bottom-right')
  // En pantallas chicas los créditos empiezan plegados; el botón ⓘ los abre.
  // El navegador puede quitarle la tarjeta gráfica a una página en segundo plano. Se carga de nuevo; el enlace guarda la vista.
  mapa.on('webglcontextrestored', () => {
    if (Date.now() - Number(sessionStorage.getItem('recarga')) < 20000) return
    sessionStorage.setItem('recarga', String(Date.now())); location.reload()
  })
  if (innerWidth <= 760 || innerHeight <= 500) mapa.once('load', () => document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'))
  mapa.addControl(new Navegacion(!matchMedia('(pointer: coarse)').matches), 'top-right')
  const ciudad = new Ciudad(area, datos, () => { document.documentElement.dataset.listo = '1' }), ficha = new Ficha(mapa, ciudad)

  const reloj = buscarId<HTMLInputElement>('reloj'), fecha = buscarId<HTMLSelectElement>('fecha'), hoy = new Date()
  const dia = () => fecha.value in FECHAS ? new Date(hoy.getFullYear(), ...FECHAS[fecha.value]) : hoy
  const alumbrar = () => {
    const h = Number(reloj.value), p = posicion(dia(), h), l = luz(p.altura)
    buscarId('hora').textContent = `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
    ciudad.ponerSol(p)
    mapa.setSky({ 'sky-color': css(l.cielo), 'horizon-color': css(l.horizonte), 'fog-color': css(l.bruma), 'sky-horizon-blend': 0.85, 'horizon-fog-blend': 0.55, 'fog-ground-blend': 0.32 })
    mapa.setPaintProperty('laderas', 'hillshade-illumination-direction', p.azimut)
    mapa.setPaintProperty('laderas', 'hillshade-exaggeration', p.altura < -2 ? 0.25 : 0.62)
    document.documentElement.dataset.noche = l.noche > 0.6 ? '1' : ''
  }
  // El enlace guarda fecha y hora sólo si la persona las cambia (`change`), no si las mueve el programa (`input`).
  let espera = 0
  const guardar = () => {
    clearTimeout(espera)
    espera = window.setTimeout(() => {
      const u = new URLSearchParams(location.hash.slice(1))
      u.set('hora', reloj.value)
      fecha.value in FECHAS ? u.set('fecha', fecha.value) : u.delete('fecha')
      history.replaceState(null, '', '#' + u.toString().replaceAll('%2F', '/'))
    }, 300)
  }
  mapa.on('style.load', () => {
    mapa.setTerrain({ source: 'terreno', exaggeration: 1 })
    afinarCerros(mapa)
    mapa.addLayer(ciudad, 'nombres-calles')
    mapa.addLayer(ciudad.sombra, 'ciudad')
    // Media tarde: el sol a 17° da sombras largas sin apagar los colores.
    const u = new URLSearchParams(location.hash.slice(1)), f = u.get('fecha') ?? '', t = u.get('hora') ?? '', h = Number(t)
    fecha.value = Object.hasOwn(FECHAS, f) ? f : 'hoy'
    reloj.value = String(t && h >= Number(reloj.min) && h <= Number(reloj.max) ? h : Math.round(horaDeAltura(dia(), 17) * 4) / 4)
    reloj.oninput = fecha.oninput = alumbrar
    reloj.onchange = fecha.onchange = guardar
    alumbrar()
    iniciarCapas(mapa, ciudad, datos, (e) => ficha.hay(e))
    ficha.escuchar()
  })

  const lista = buscarId('vistas')
  VISTAS.forEach((w, i) => {
    const b = nodo('button', { type: 'button' }, w.nombre)
    b.setAttribute('aria-pressed', String(!conVista && i === 0))
    b.onclick = () => {
      mapa.stop()
      ciudad.adelantar(w.centro)
      mapa.flyTo({ center: w.centro, zoom: w.zoom, bearing: w.rumbo, pitch: w.inclinacion, duration: 2600 }, { lugar: true })
      for (const k of lista.children) k.setAttribute('aria-pressed', String(k === b))
    }
    lista.append(b)
  })
  iniciarBuscador(mapa, ciudad, area, datos, lista, (m) => ficha.mostrar(m))
  iniciarPaseo(mapa, ciudad, datos, lista)
  iniciarRecorrido(mapa, ciudad, lista, dia)
  // Al moverse a otra parte, ningún lugar queda marcado.
  mapa.on('movestart', (e) => { if (!('lugar' in e)) for (const k of lista.children) k.setAttribute('aria-pressed', 'false') })
  if (import.meta.env.DEV) Object.assign(window, { mapa, ciudad })
}
iniciar().catch((e) => { console.error(e); buscarId('mapa').append(nodo('p', { className: 'error' }, 'No se pudo abrir el mapa. Revisa tu conexión y vuelve a cargar la página.')) })
