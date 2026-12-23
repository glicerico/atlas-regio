// SPDX-License-Identifier: GPL-3.0-or-later
// Buscador: sin texto muestra los monumentos por categoría; al escribir, también otros edificios modelados, cerros, colonias, calles, parques y servicios.
import { LngLat, Popup, type Map as Mapa } from 'maplibre-gl'
import type { Area, Ciudad, Monumento } from './ciudad'
import { nodo } from './dom'

interface Indice { tipos: string[]; municipios: string[]; lugares: [nombre: string, tipo: number, municipio: number, lon: number, lat: number, alto?: number, alias?: string[], conocido?: 1][] }
interface Lugar { nombre: string; alias: string[]; detalle: string; clave: string; orden: number; centro: [number, number]; monumento?: Monumento; tipo: string; conocido: boolean }

const llano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f.'’"“”]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
/** Varios nombres en una sola cadena; cada palabra queda precedida por un espacio. */
const claves = (nombres: string[]) => nombres.map((n) => ' ' + llano(n)).join('|')
const VACIAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y'])
/** Quita artículos y preposiciones, salvo que no haya más palabras. */
const raiz = (s: string) => { const p = s.split(' ').filter(Boolean), q = p.filter((x) => !VACIAS.has(x)); return ' ' + (q.length ? q : p).join(' ') }
const GENERICO = /^ (cerro|sierra|pico|canon|parque ecologico|parque|reserva natural estatal|reserva natural|monumento natural|meseta)(?= )/
const metros = (a: [number, number], b: [number, number]) => Math.hypot((a[0] - b[0]) * 100300, (a[1] - b[1]) * 110800)
const ZOOM: Record<string, number> = { Cerro: 13.2, 'Cañón': 13.6, 'Área natural': 12.8, Paraje: 14.5, Municipio: 14, Colonia: 15.7, Aeropuerto: 14.6, Parque: 16, Universidad: 16, Calle: 16.6 }
const MAXIMO = 40

export function iniciarBuscador(mapa: Mapa, ciudad: Ciudad, area: Area, datos: string, lista: HTMLElement, mostrar: (m: Monumento) => void) {
  const boton = nodo('button', { type: 'button', id: 'abrir-buscar' }), menu = nodo('div', { id: 'buscar', hidden: true })
  boton.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg> Buscar'
  boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-controls', 'buscar')
  menu.setAttribute('role', 'search')
  const campo = nodo('input', { type: 'search', placeholder: 'Colonia, calle, cerro, monumento…', autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' })
  campo.setAttribute('aria-label', 'Buscar un lugar')
  const aviso = nodo('p'), filas = nodo('div', { className: 'filas' })
  aviso.setAttribute('role', 'status')
  menu.append(campo, aviso, filas)
  const globo = new Popup({ closeButton: true, focusAfterOpen: false, maxWidth: '270px', offset: 8 })

  const monumentos: Lugar[] = [...area.monumentos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((m) => ({
    nombre: m.nombre, alias: m.alias ?? [], conocido: true, detalle: `${m.estimada ? 'aprox. ' : ''}${m.altura.toLocaleString('es-MX')} m`, clave: claves([m.nombre, ...m.alias ?? []]), orden: -1, centro: m.centro, monumento: m, tipo: m.lista === false ? 'Edificio' : 'Monumento' }))
  const grupos = new Map<string, Lugar[]>()
  const enLista = monumentos.filter((l) => l.monumento!.lista !== false)
  for (const l of enLista) { const c = l.monumento!.categoria ?? 'Otros'; grupos.set(c, [...grupos.get(c) ?? [], l]) }
  const porCategoria = [...grupos].sort(([a], [b]) => Number(a === 'Otros') - Number(b === 'Otros') || a.localeCompare(b, 'es'))
  /** El mismo sitio en OpenStreetMap: mismo nombre a menos de 400 m, o un nombre dentro del otro en el mismo edificio. */
  const repetido = (l: Lugar) => !['Municipio', 'Cerro', 'Colonia', 'Metro', 'Calle'].includes(l.tipo) && monumentos.some((m) => {
    const d = metros(l.centro, m.centro)
    return d < 400 && l.clave.split('|').some((a) => m.clave.split('|').some((b) => { const x = raiz(a), y = raiz(b); return x === y || (d < 120 && ((x + ' ').includes(y + ' ') || (y + ' ').includes(x + ' '))) }))
  })
  let todos = monumentos, pedido: Promise<void> | undefined
  const cargar = () => pedido ??= fetch(`${datos}/buscar.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() }).then((i: Indice) => {
    todos = [...monumentos, ...i.lugares.map(([nombre, t, m, x, y, alto, alias = [], conocido]): Lugar => ({ nombre, alias, tipo: i.tipos[t], clave: claves([nombre, ...alias]), orden: t, centro: [x, y], conocido: !t || Boolean(conocido),
      detalle: [i.tipos[t], t && i.municipios[m], alto && `${alto.toLocaleString('es-MX')} m`].filter(Boolean).join(', ') })).filter((l) => !repetido(l))]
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
    const m = l.monumento, v = m?.vista
    // La ficha se abre al llegar; si algo interrumpe el vuelo, no.
    if (m) mapa.once('moveend', () => { if (mapa.getCenter().distanceTo(new LngLat(...m.centro)) < 30) mostrar(m) })
    mapa.flyTo({ center: l.centro, zoom: v?.zoom ?? ZOOM[l.tipo] ?? 16.4, bearing: v?.rumbo ?? mapa.getBearing(), pitch: v?.inclinacion ?? (l.tipo === 'Cerro' || l.tipo === 'Cañón' ? 68 : 60), duration: 2600 }, { lugar: true })
    if (m) return
    const caja = nodo('div')
    caja.append(nodo('strong', {}, l.nombre), nodo('p', {}, l.detalle))
    globo.setLngLat(l.centro).setDOMContent(caja).addTo(mapa)
  }
  const buscar = (texto: string): { l: Lugar; alias?: string }[] => {
    const entera = ' ' + llano(texto), base = raiz(entera), partes = base.trim().split(' '), junta = entera.replaceAll(' ', '')
    if (!junta) return []
    /** 0 igual, 1 empieza con las mismas palabras, 2 las contiene o empieza parecido, 3 contiene parte, 4 palabras sueltas. */
    const parecido = (nombre: string, calle: boolean) => {
      if (nombre === entera) return 0
      const r = raiz(nombre), corta = calle ? r : r.replace(GENERICO, '')
      return r === base || corta === base ? 0.5 : (r + ' ').startsWith(base + ' ') || (corta + ' ').startsWith(base + ' ') ? 1
        : (r + ' ').includes(base + ' ') || corta.startsWith(base) || r.startsWith(base) ? 2 : r.includes(base) || r.replaceAll(' ', '').includes(junta) ? 3 : 4
    }
    const medir = (l: Lugar) => {
      const calle = l.tipo === 'Calle' || l.tipo === 'Colonia', [propio, ...otros] = l.clave.split('|').map((n) => parecido(n, calle))
      const k = otros.findIndex((o) => o < propio && o === Math.min(...otros)), m = k < 0 ? propio : otros[k] + 0.2
      // Lo muy conocido va antes que las colonias y calles que llevan su nombre.
      return { l, alias: k < 0 || llano(l.nombre).includes(llano(l.alias[k])) ? undefined : l.alias[k], p: (l.conocido ? m < 4 ? m : 29 : 10 + Math.floor(m) * 20 + (m % 1) + l.orden) + l.clave.length / 1000 }
    }
    const palabras = (l: Lugar) => partes.every((p) => l.clave.includes(' ' + p) || (p.length > 3 && l.clave.includes(p)))
    let hallados = todos.filter(palabras)
    // «showcenter» o «santalucia»: se compara sin espacios.
    if (junta.length > 5 && (!hallados.length || entera === ' ' + junta)) hallados = todos.filter((l) => palabras(l) || l.clave.replaceAll(' ', '').includes(junta))
    return hallados.map(medir).sort((a, b) => a.p - b.p)
  }
  const fila = ({ l, alias }: { l: Lugar; alias?: string }) => {
    const b = nodo('button', { type: 'button' }, l.nombre)
    b.append(nodo('small', {}, alias ?? l.detalle)); b.onclick = () => ir(l)
    return b
  }
  function pintar() {
    const texto = campo.value.trim(), hallados = texto ? buscar(texto) : []
    aviso.textContent = !texto ? `${enLista.length} monumentos` : hallados.length > MAXIMO ? `Primeros ${MAXIMO} de ${hallados.length.toLocaleString('es-MX')} resultados`
      : hallados.length ? `${hallados.length} ${hallados.length === 1 ? 'resultado' : 'resultados'}` : todos === monumentos ? 'Cargando lugares…' : 'No encontramos ese lugar. Revisa la escritura o prueba con menos palabras.'
    filas.replaceChildren(...texto ? hallados.slice(0, MAXIMO).map(fila) : porCategoria.flatMap(([c, ls]) => [nodo('h3', {}, c), ...ls.map((l) => fila({ l }))]))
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
