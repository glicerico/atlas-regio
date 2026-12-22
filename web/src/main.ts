// SPDX-License-Identifier: GPL-3.0-or-later
import '@fontsource-variable/archivo/wdth.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import './estilo.css'
import { addProtocol, AttributionControl, Map as Mapa, setWorkerUrl } from 'maplibre-gl'
import trabajador from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Protocol } from 'pmtiles'
import { iniciarCapas } from './capas'
import { Ciudad, type Area } from './ciudad'
import { buscarId, nodo } from './dom'
import { estilo } from './estilo-mapa'
import { Navegacion } from './navegar'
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

/** Menú con todos los monumentos: al elegir uno, el mapa vuela a su mejor ángulo. */
function ponerMonumentos(mapa: Mapa, area: Area, lista: HTMLElement) {
  const boton = nodo('button', { type: 'button', id: 'abrir-monumentos' }, `Monumentos (${area.monumentos.length})`), menu = nodo('div', { id: 'monumentos', hidden: true })
  boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-controls', 'monumentos')
  const abrir = (si: boolean) => { menu.hidden = !si; boton.setAttribute('aria-expanded', String(si)) }
  boton.onclick = () => { abrir(Boolean(menu.hidden)); if (!menu.hidden) menu.querySelector('button')?.focus() }
  for (const m of [...area.monumentos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))) {
    const b = nodo('button', { type: 'button' }, m.nombre)
    b.append(nodo('small', {}, `${m.estimada ? 'aprox. ' : ''}${m.altura.toLocaleString('es-MX')} m`))
    b.onclick = () => {
      abrir(false); boton.focus(); mapa.stop()
      for (const k of lista.children) k.setAttribute('aria-pressed', 'false')
      mapa.flyTo({ center: m.centro, zoom: m.vista.zoom, bearing: m.vista.rumbo, pitch: m.vista.inclinacion, duration: 2600 }, { lugar: true })
    }
    menu.append(b)
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abrir(false); boton.focus() } })
  addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target as Node) && e.target !== boton) abrir(false) })
  lista.prepend(boton); document.body.append(menu)
}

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
  if (innerWidth <= 760) mapa.once('load', () => document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'))
  mapa.addControl(new Navegacion(!matchMedia('(pointer: coarse)').matches), 'top-right')
  const ciudad = new Ciudad(area, datos, () => { document.documentElement.dataset.listo = '1' })

  const reloj = buscarId<HTMLInputElement>('reloj'), hoy = new Date()
  const alumbrar = () => {
    const h = Number(reloj.value), p = posicion(hoy, h), l = luz(p.altura)
    buscarId('hora').textContent = `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
    ciudad.ponerSol(p)
    mapa.setSky({ 'sky-color': css(l.cielo), 'horizon-color': css(l.horizonte), 'fog-color': css(l.bruma), 'sky-horizon-blend': 0.85, 'horizon-fog-blend': 0.55, 'fog-ground-blend': 0.32 })
    mapa.setPaintProperty('laderas', 'hillshade-illumination-direction', p.azimut)
    mapa.setPaintProperty('laderas', 'hillshade-exaggeration', p.altura < -2 ? 0.25 : 0.62)
    document.documentElement.dataset.noche = l.noche > 0.6 ? '1' : ''
  }
  mapa.on('style.load', () => {
    mapa.setTerrain({ source: 'terreno', exaggeration: 1 })
    mapa.addLayer(ciudad, 'nombres-calles')
    mapa.addLayer(ciudad.sombra, 'ciudad')
    // Media tarde: el sol a 17° da sombras largas sin apagar los colores.
    reloj.value = String(Math.round(horaDeAltura(hoy, 17) * 4) / 4)
    reloj.oninput = alumbrar
    alumbrar()
    iniciarCapas(mapa, ciudad, datos)
  })

  const lista = buscarId('vistas')
  VISTAS.forEach((w, i) => {
    const b = nodo('button', { type: 'button' }, w.nombre)
    b.setAttribute('aria-pressed', String(!conVista && i === 0))
    b.onclick = () => {
      mapa.stop()
      mapa.flyTo({ center: w.centro, zoom: w.zoom, bearing: w.rumbo, pitch: w.inclinacion, duration: 2600 }, { lugar: true })
      for (const k of lista.children) k.setAttribute('aria-pressed', String(k === b))
    }
    lista.append(b)
  })
  ponerMonumentos(mapa, area, lista)
  // Al moverse a otra parte, ningún lugar queda marcado.
  mapa.on('movestart', (e) => { if (!('lugar' in e)) for (const k of lista.children) k.setAttribute('aria-pressed', 'false') })
  if (import.meta.env.DEV) Object.assign(window, { mapa, ciudad })
}
iniciar().catch((e) => { console.error(e); buscarId('mapa').append(nodo('p', { className: 'error' }, 'No se pudo abrir el mapa. Revisa tu conexión y vuelve a cargar la página.')) })
