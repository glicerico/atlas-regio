// SPDX-License-Identifier: GPL-3.0-or-later
// Buscador: sin texto muestra los monumentos; al escribir, también colonias, calles, parques y servicios.
import { Popup, type Map as Mapa } from 'maplibre-gl'
import type { Area, Ciudad, Monumento } from './ciudad'
import { nodo } from './dom'

interface Indice { tipos: string[]; municipios: string[]; lugares: [nombre: string, tipo: number, municipio: number, lon: number, lat: number][] }
interface Lugar { nombre: string; detalle: string; clave: string; orden: number; centro: [number, number]; monumento?: Monumento; tipo: string }

const llano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const ZOOM: Record<string, number> = { Municipio: 14, Colonia: 15.7, Aeropuerto: 14.6, Parque: 16, Universidad: 16, Calle: 16.6 }
const MAXIMO = 40

export function iniciarBuscador(mapa: Mapa, ciudad: Ciudad, area: Area, datos: string, lista: HTMLElement) {
  const boton = nodo('button', { type: 'button', id: 'abrir-buscar' }), menu = nodo('div', { id: 'buscar', hidden: true })
  boton.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg> Buscar'
  boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-controls', 'buscar')
  menu.setAttribute('role', 'search')
  const campo = nodo('input', { type: 'search', placeholder: 'Colonia, calle, parque, monumento…', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' })
  campo.setAttribute('aria-label', 'Buscar un lugar')
  const aviso = nodo('p'), filas = nodo('div', { className: 'filas' })
  aviso.setAttribute('role', 'status')
  menu.append(campo, aviso, filas)
  const globo = new Popup({ closeButton: true, focusAfterOpen: false, maxWidth: '270px', offset: 8 })

  const monumentos: Lugar[] = [...area.monumentos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((m) => ({
    nombre: m.nombre, detalle: `${m.estimada ? 'aprox. ' : ''}${m.altura.toLocaleString('es-MX')} m`, clave: ' ' + llano(m.nombre), orden: -1, centro: m.centro, monumento: m, tipo: 'Monumento' }))
  let todos = monumentos, pedido: Promise<void> | undefined
  const cargar = () => pedido ??= fetch(`${datos}/buscar.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() }).then((i: Indice) => {
    todos = [...monumentos, ...i.lugares.map(([nombre, t, m, x, y]): Lugar => ({ nombre, tipo: i.tipos[t], detalle: t ? `${i.tipos[t]}, ${i.municipios[m]}` : i.tipos[t], clave: ' ' + llano(nombre), orden: t, centro: [x, y] }))]
    pintar()
  }).catch((e) => { pedido = undefined; console.warn('buscador', e) })

  const abrir = (si: boolean) => {
    menu.hidden = !si; boton.setAttribute('aria-expanded', String(si))
    if (si) { void cargar(); pintar(); campo.focus(); campo.select() }
  }
  const ir = (l: Lugar) => {
    abrir(false); boton.focus(); mapa.stop(); globo.remove()
    for (const k of lista.children) k.setAttribute('aria-pressed', 'false')
    ciudad.adelantar(l.centro)
    const v = l.monumento?.vista
    mapa.flyTo({ center: l.centro, zoom: v?.zoom ?? ZOOM[l.tipo] ?? 16.4, bearing: v?.rumbo ?? mapa.getBearing(), pitch: v?.inclinacion ?? 60, duration: 2600 }, { lugar: true })
    if (v) return
    const caja = nodo('div')
    caja.append(nodo('strong', {}, l.nombre), nodo('p', {}, l.detalle))
    globo.setLngLat(l.centro).setDOMContent(caja).addTo(mapa)
  }
  const buscar = (texto: string) => {
    const partes = llano(texto).split(/\s+/).filter(Boolean), entera = ' ' + partes.join(' ')
    const puntos = (l: Lugar) => (l.clave === entera ? 0 : l.clave.startsWith(entera) ? 1 : l.clave.includes(entera) ? 2 : 3) * 20 + l.orden + l.clave.length / 100
    return todos.filter((l) => partes.every((p) => l.clave.includes(' ' + p) || (p.length > 3 && l.clave.includes(p)))).map((l) => ({ l, p: puntos(l) })).sort((a, b) => a.p - b.p).map(({ l }) => l)
  }
  function pintar() {
    const texto = campo.value.trim(), hallados = texto ? buscar(texto) : monumentos
    aviso.textContent = !texto ? `${monumentos.length} monumentos` : hallados.length > MAXIMO ? `Primeros ${MAXIMO} de ${hallados.length.toLocaleString('es-MX')} resultados`
      : hallados.length ? `${hallados.length} ${hallados.length === 1 ? 'resultado' : 'resultados'}` : todos === monumentos ? 'Cargando lugares…' : 'No encontramos ese lugar. Revisa la escritura o prueba con menos palabras.'
    filas.replaceChildren(...hallados.slice(0, MAXIMO).map((l) => {
      const b = nodo('button', { type: 'button' }, l.nombre)
      b.append(nodo('small', {}, l.detalle)); b.onclick = () => ir(l)
      return b
    }))
    filas.scrollTop = 0
  }
  boton.onclick = () => abrir(Boolean(menu.hidden))
  campo.oninput = pintar
  menu.onkeydown = (e) => {
    const b = [...filas.querySelectorAll('button')], i = b.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Enter' && e.target === campo) { e.preventDefault(); if (campo.value.trim()) b[0]?.click() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); b[Math.min(i + 1, b.length - 1)]?.focus() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); i > 0 ? b[i - 1].focus() : campo.focus() }
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abrir(false); boton.focus() } })
  addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target as Node) && !boton.contains(e.target as Node)) abrir(false) })
  lista.prepend(boton); document.body.append(menu)
}
