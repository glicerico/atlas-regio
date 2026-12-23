// SPDX-License-Identifier: GPL-3.0-or-later
// Recorrido guiado: vuela de parada en parada, pone la luz de cada una y avanza solo si nadie lo pausa.
import type { Map as Mapa } from 'maplibre-gl'
import type { Ciudad } from './ciudad'
import { buscarId, nodo } from './dom'
import { PARADAS } from './paradas'
import { posicion } from './sol'

const LECTURA = 9000, VUELO = 3000, GIRO = 9 // ms, ms y grados
/** `lugar` conserva el botón marcado, como en los demás vuelos; `recorrido` distingue estos movimientos de los de la persona. */
const PROPIO = { lugar: true, recorrido: true }

/** Hora en que el sol está a esa altura, para que la luz sea la misma todo el año. */
function horaDeSol(hoy: Date, altura: number, tarde: boolean) {
  let mejor = 12, error = 1e9
  for (let h = tarde ? 12.5 : 6; h <= (tarde ? 20 : 12.5); h += 0.25) {
    const e = Math.abs(posicion(hoy, h).altura - altura)
    if (e < error) { error = e; mejor = h }
  }
  return mejor
}

export function iniciarRecorrido(mapa: Mapa, ciudad: Ciudad, lista: HTMLElement, dia: () => Date) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), chico = matchMedia('(max-width: 760px)')
  const reloj = buscarId<HTMLInputElement>('reloj')
  const abrir = nodo('button', { type: 'button', id: 'abrir-recorrido' }, 'Recorrido')
  abrir.setAttribute('aria-expanded', 'false'); abrir.setAttribute('aria-controls', 'recorrido')
  lista.firstElementChild!.after(abrir)

  const caja = nodo('section', { id: 'recorrido', hidden: true, tabIndex: -1 })
  caja.setAttribute('aria-label', 'Recorrido guiado')
  const barra = nodo('i'), pista = nodo('div', { className: 'avance' })
  pista.setAttribute('aria-hidden', 'true'); pista.append(barra)
  const cerrar = nodo('button', { type: 'button', className: 'cerrar', title: 'Cerrar' }, '×')
  cerrar.setAttribute('aria-label', 'Cerrar el recorrido')
  const texto = nodo('div'), cuenta = nodo('small'), titulo = nodo('h2'), frase = nodo('p'), dicho = nodo('span')
  texto.setAttribute('aria-live', 'polite')
  const fuente = nodo('a', { target: '_blank', rel: 'noopener' }, 'Fuente')
  frase.append(dicho, ' ', fuente); texto.append(cuenta, titulo, frase)
  const anterior = nodo('button', { type: 'button' }, 'Anterior'), pausar = nodo('button', { type: 'button' }), siguiente = nodo('button', { type: 'button' }, 'Siguiente')
  const mandos = nodo('div', { className: 'mandos' })
  mandos.append(anterior, pausar, siguiente); caja.append(pista, cerrar, texto, mandos); document.body.append(caja)

  let abierto = false, i = 0, pausa = false, movido = false, turno = 0, horaPrevia = '', pasos = 0
  let destino: { center: [number, number]; zoom: number; bearing: number; pitch: number }
  let cronometro: Animation | undefined // la barra es también el cronómetro: al llenarse, sigue la próxima parada

  const rotular = () => {
    pausar.textContent = !pausa ? 'Pausar' : i === PARADAS.length - 1 && cronometro?.playState === 'finished' ? 'Repetir' : 'Seguir'
    anterior.setAttribute('aria-disabled', String(i === 0)); siguiente.setAttribute('aria-disabled', String(i === PARADAS.length - 1))
  }
  const poner = (h: number | string) => { reloj.value = String(h); reloj.dispatchEvent(new Event('input', { bubbles: true })) }
  /** Lleva el reloj a otra hora en pocos pasos: cada uno vuelve a dibujar las sombras. */
  const alumbrar = (meta: number) => {
    clearInterval(pasos)
    const de = Number(reloj.value), n = quieto.matches ? 1 : Math.min(6, Math.ceil(Math.abs(meta - de) * 2))
    let k = 0
    if (n <= 1) { if (n) poner(meta); return }
    pasos = window.setInterval(() => { poner(de + (meta - de) * ++k / n); if (k === n) clearInterval(pasos) }, VUELO * 0.8 / n)
  }
  const girar = () => {
    if (quieto.matches || !cronometro) return
    const falta = 1 - Number(cronometro.currentTime ?? 0) / LECTURA
    // Repetir centro y acercamiento corrige lo que se haya corrido si el relieve cargó tarde.
    if (falta > 0) mapa.easeTo({ ...destino, bearing: destino.bearing + GIRO, duration: LECTURA * falta, easing: (t) => t }, PROPIO)
  }
  const leer = () => {
    cronometro = barra.animate([{ transform: `scaleX(${i / PARADAS.length})` }, { transform: `scaleX(${(i + 1) / PARADAS.length})` }], { duration: LECTURA, fill: 'forwards' })
    cronometro.onfinish = () => { if (i < PARADAS.length - 1) ir(i + 1); else { pausa = true; rotular() } }
    girar()
  }
  const ir = (n: number) => {
    const p = PARADAS[i = n], v = { ...p.vista, ...(chico.matches ? { zoom: p.vista.zoom - 0.5, ...p.telefono } : {}) }, mio = ++turno
    const h = horaDeSol(dia(), p.sol, p.tarde), m = Math.round((h % 1) * 60)
    cronometro?.cancel(); cronometro = undefined; movido = false
    barra.style.transform = `scaleX(${i / PARADAS.length})`
    cuenta.textContent = `${i + 1} / ${PARADAS.length} · ${Math.floor(h)}:${String(m).padStart(2, '0')} h`
    titulo.textContent = p.titulo; dicho.textContent = p.frase; fuente.href = p.fuente; fuente.title = p.fuente
    rotular()
    mapa.stop(); ciudad.adelantar(v.centro); alumbrar(h)
    // La vista compuesta queda a la mitad del giro.
    destino = { center: v.centro, zoom: v.zoom, bearing: v.rumbo - (quieto.matches ? 0 : GIRO / 2), pitch: v.inclinacion }
    mapa.once('moveend', () => { if (abierto && mio === turno && !pausa) leer() })
    if (quieto.matches) {
      mapa.jumpTo(destino, PROPIO)
      // Al saltar, el relieve del lugar aún no carga y la vista se corre: se acomoda cuando todo está listo.
      mapa.once('idle', () => { if (abierto && mio === turno && !movido) mapa.jumpTo(destino, PROPIO) })
    }
    else mapa.flyTo({ ...destino, duration: VUELO }, PROPIO)
  }
  const detener = () => {
    if (pausa) return
    pausa = true; cronometro?.pause(); rotular()
  }
  const alternar = () => {
    if (!pausa) { detener(); if (cronometro) mapa.stop(); return }
    const fin = cronometro?.playState === 'finished'
    pausa = false; rotular()
    if (fin) ir(0)
    else if (movido) ir(i) // tras pasear por su cuenta, vuelve a la parada
    else if (cronometro) { cronometro.play(); girar() }
    else if (!mapa.isMoving()) leer()
  }
  const mover = (d: number) => { if (PARADAS[i + d]) ir(i + d) }
  const mostrar = (si: boolean) => {
    abierto = si; caja.hidden = !si; abrir.setAttribute('aria-expanded', String(si))
    document.documentElement.dataset.recorrido = si ? '1' : ''
    if (si) {
      horaPrevia = reloj.value; pausa = false
      for (const k of lista.children) k.setAttribute('aria-pressed', 'false')
      ir(0); caja.focus({ preventScroll: true })
    } else {
      turno++; cronometro?.cancel(); cronometro = undefined
      mapa.stop(); clearInterval(pasos); poner(horaPrevia)
      if (caja.contains(document.activeElement) || document.activeElement === document.body) abrir.focus({ preventScroll: true })
    }
  }

  abrir.onclick = () => mostrar(!abierto)
  cerrar.onclick = () => mostrar(false)
  pausar.onclick = alternar
  anterior.onclick = () => mover(-1)
  siguiente.onclick = () => mover(1)
  caja.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mover(e.key === 'ArrowRight' ? 1 : -1) }
    else if (e.key === ' ' && e.target === caja) { e.preventDefault(); alternar() }
  }
  // Se revisa antes que el buscador: si está abierto, Escape sólo cierra el buscador.
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto && buscarId('buscar').hidden) mostrar(false) }, true)
  // Cualquier movimiento ajeno al recorrido lo pausa, salvo el ajuste por cambio de tamaño.
  for (const t of ['movestart', 'dragstart', 'rotatestart', 'pitchstart', 'zoomstart'] as const) mapa.on(t, (e) => {
    if (abierto && !('recorrido' in e) && (e.originalEvent || 'manual' in e || 'lugar' in e)) { movido = true; detener() }
  })
  // Si la persona mueve el reloj, su hora manda y el recorrido se pausa.
  reloj.addEventListener('input', (e) => { if (abierto && e.isTrusted) { clearInterval(pasos); horaPrevia = reloj.value; detener(); if (cronometro) mapa.stop() } })
}
