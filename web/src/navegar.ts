// SPDX-License-Identifier: GPL-3.0-or-later
// Botones para girar, orientar y acercar el mapa, y un aviso que enseña a girarlo.
import type { IControl, Map as Mapa } from 'maplibre-gl'
import { nodo } from './dom'

const trazo = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const GIRO = trazo('<path d="M4 12a8 8 0 1 0 8-8 8.6 8.6 0 0 0-6 2.5L4 8.5"/><path d="M4 4v4.5h4.5"/>')
const NORTE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2 17 12H7z" fill="#d2571e"/><path d="M12 22 7 12h10z" fill="#9fb0bd"/></svg>'
const PASO = 30, POR_SEGUNDO = 80, ESPERA = 260
/** Marca los movimientos que pidió la persona, para distinguirlos de los recorridos. */
const MANUAL = { manual: true }

export class Navegacion implements IControl {
  private caja = nodo('div', { className: 'maplibregl-ctrl navegar' })
  private alQuitar: (() => void)[] = []
  constructor(private conZoom: boolean) {}

  onAdd(mapa: Mapa) {
    const boton = (nombre: string, dibujo: string, clase = '') => {
      const b = nodo('button', { type: 'button', title: nombre, className: clase })
      b.setAttribute('aria-label', nombre)
      b.innerHTML = dibujo
      return b
    }
    const grupo = (nombre: string, ...botones: HTMLElement[]) => {
      const g = nodo('div', { className: 'grupo' })
      g.setAttribute('role', 'group'); g.setAttribute('aria-label', nombre)
      g.append(...botones)
      return g
    }
    const norte = boton('Orientar al norte', NORTE, 'norte')
    norte.onclick = () => mapa.easeTo({ bearing: 0, duration: 700 }, MANUAL)
    const apuntar = () => { (norte.firstElementChild as SVGElement).style.transform = `rotate(${-mapa.getBearing()}deg)` }
    mapa.on('rotate', apuntar); apuntar()
    this.alQuitar.push(() => mapa.off('rotate', apuntar))

    this.caja.append(grupo('Girar el mapa', norte,
      this.giro(mapa, boton('Girar a la izquierda', GIRO), 1), this.giro(mapa, boton('Girar a la derecha', GIRO, 'espejo'), -1)))
    if (this.conZoom) {
      const mas = boton('Acercar', trazo('<path d="M12 5v14M5 12h14"/>')), menos = boton('Alejar', trazo('<path d="M5 12h14"/>'))
      mas.onclick = () => mapa.zoomIn({}, MANUAL)
      menos.onclick = () => mapa.zoomOut({}, MANUAL)
      this.caja.append(grupo('Acercar y alejar', mas, menos))
    }
    return this.caja
  }

  /** Un toque gira un paso; mantenerlo presionado gira de corrido hasta soltar. */
  private giro(mapa: Mapa, b: HTMLButtonElement, sentido: 1 | -1) {
    let reloj = 0, cuadro = 0, previo = 0, corrido = false
    const avanzar = (t: number) => {
      mapa.setBearing(mapa.getBearing() + sentido * POR_SEGUNDO * Math.min(t - previo, 100) / 1000, MANUAL)
      previo = t; cuadro = requestAnimationFrame(avanzar)
    }
    const soltar = () => { clearTimeout(reloj); cancelAnimationFrame(cuadro); reloj = cuadro = 0 }
    b.onpointerdown = (e) => {
      if (e.button !== 0) return
      soltar(); corrido = false
      reloj = window.setTimeout(() => { corrido = true; mapa.stop(); previo = performance.now(); cuadro = requestAnimationFrame(avanzar) }, ESPERA)
    }
    b.onpointerup = b.onpointerleave = b.onpointercancel = soltar
    b.onclick = () => {
      if (!corrido) mapa.easeTo({ bearing: mapa.getBearing() + sentido * PASO, duration: 350 }, MANUAL)
      corrido = false
    }
    b.oncontextmenu = (e) => e.preventDefault() // en celular, el toque largo abriría un menú
    this.alQuitar.push(soltar)
    return b
  }

  onRemove() { this.alQuitar.forEach((f) => f()); this.caja.remove() }
}

/** Explica cómo girar el mapa hasta que la persona lo gira una vez o cierra el aviso. */
export function ponerAyuda(mapa: Mapa) {
  const CLAVE = 'ayuda-giro'
  if (localStorage.getItem(CLAVE)) return
  const tactil = matchMedia('(pointer: coarse)').matches
  const ayuda = nodo('div', { id: 'ayuda' })
  ayuda.setAttribute('role', 'note')
  const cerrar = nodo('button', { type: 'button' }, 'Entendido')
  ayuda.append(nodo('span', {}, tactil
    ? 'Gira el mapa con dos dedos o con los botones de la derecha.'
    : 'Para girar o inclinar el mapa, arrastra con el botón derecho (o con Ctrl presionado). También puedes usar los botones de la derecha.'), cerrar)
  const quitar = () => { ayuda.remove(); localStorage.setItem(CLAVE, '1'); mapa.off('rotate', alGirar) }
  const alGirar = (e: { originalEvent?: unknown; manual?: boolean }) => { if (e.originalEvent || e.manual) quitar() }
  cerrar.onclick = quitar
  mapa.on('rotate', alGirar)
  document.body.append(ayuda)
}
