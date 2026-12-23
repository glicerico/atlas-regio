// SPDX-License-Identifier: GPL-3.0-or-later
// Ficha de un monumento: se abre al tocar su modelo en 3D o al llegar a él desde el buscador.
import { Popup, type LngLat, type Map as Mapa } from 'maplibre-gl'
import type { Ciudad, Monumento } from './ciudad'
import { buscarId, nodo } from './dom'

const TACTIL = matchMedia('(pointer: coarse)').matches
const MARGEN = TACTIL ? 12 : 4 // pixeles de tolerancia, para atinarle a un asta o a una torre lejana
const ESPERA = 100 // ms entre revisiones del cursor
/** Lo que tapan los controles; la tarjeta de la capa activa va a la izquierda o, en pantallas chicas, abajo. */
const orillas = () => {
  const t = buscarId('tarjeta'), { top, right } = t.getBoundingClientRect()
  return innerWidth <= 760 ? { arriba: 116, abajo: t.hidden ? 134 : innerHeight - top, izquierda: 0 } : { arriba: 76, abajo: 82, izquierda: t.hidden ? 0 : right }
}

export class Ficha {
  // Se cierra desde el propio clic (ver `escuchar`), que también puede cambiarla por la de otro monumento.
  private globo = new Popup({ closeButton: true, closeOnClick: false, maxWidth: '290px', className: 'ficha' })

  constructor(private mapa: Mapa, private ciudad: Ciudad) {
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.globo.isOpen() || !buscarId('buscar').hidden) return
      const dentro = this.globo.getElement().contains(document.activeElement)
      this.globo.remove()
      if (dentro) mapa.getCanvas().focus()
    })
    // Al volar a otro lugar o cambiar de tema, la ficha ya no corresponde.
    mapa.on('movestart', (e) => { if ('lugar' in e) this.globo.remove() })
    buscarId('lentes').addEventListener('click', () => this.globo.remove())
  }

  /** Se llama después de iniciar las capas, para que su globo tenga prioridad en un mismo clic. */
  escuchar() {
    const { mapa } = this, caja = mapa.getContainer()
    mapa.on('click', (e) => {
      const m = e.defaultPrevented ? undefined : this.bajo(e.point, e.lngLat)
      if (m) this.mostrar(m, e.point)
      else this.globo.remove()
    })
    if (TACTIL) return
    let reloj = 0, ultimo: { point: { x: number; y: number }; lngLat: LngLat } | undefined
    const marcar = (si: boolean) => caja.classList.toggle('sobre-monumento', si)
    mapa.on('mousemove', (e) => {
      ultimo = e
      reloj ||= window.setTimeout(() => { reloj = 0; marcar(Boolean(ultimo && !mapa.isMoving() && this.bajo(ultimo.point, ultimo.lngLat))) }, ESPERA)
    })
    mapa.on('mouseout', () => { ultimo = undefined; marcar(false) })
    mapa.on('movestart', () => marcar(false))
  }

  hay(e: { point: { x: number; y: number }; lngLat: LngLat }) { return Boolean(this.bajo(e.point, e.lngLat)) }
  private bajo(p: { x: number; y: number }, suelo: LngLat) { return this.ciudad.monumentoEn(p.x, p.y, MARGEN, [suelo.lng, suelo.lat]) }

  /** Muestra la ficha al pie del monumento o, si el pie no se ve, junto al punto tocado. */
  mostrar(m: Monumento, toque?: { x: number; y: number }) {
    const { mapa, globo } = this, caja = nodo('div'), enlace = nodo('a', { href: m.fuente, target: '_blank', rel: 'noopener' }, m.estimada ? 'Cómo se estimó' : 'Fuente de la altura')
    caja.append(nodo('strong', {}, m.nombre))
    if (m.categoria) caja.append(nodo('p', { className: 'categoria' }, m.categoria))
    caja.append(nodo('p', {}, `Altura: ${m.estimada ? 'aprox. ' : ''}${m.altura.toLocaleString('es-MX')} m`), ...(m.nota ? [nodo('p', {}, m.nota)] : []), enlace)
    globo.options.focusAfterOpen = Boolean(toque)
    globo.setLngLat(m.centro).setDOMContent(caja).addTo(mapa)
    const { offsetHeight: alto, offsetWidth: ancho } = globo.getElement(), { clientWidth: w, clientHeight: h } = mapa.getContainer(), { arriba, abajo, izquierda } = orillas()
    const pie = mapa.project(m.centro), cabe = (y: number) => y > arriba && y + alto + 8 < h - abajo
    const q = !toque || (pie.x > 0 && pie.x < w && cabe(pie.y)) ? pie : toque, y = cabe(q.y) ? 'top' : 'bottom'
    const lado = q.x < izquierda + ancho / 2 + 6 ? '-left' : q.x > w - ancho / 2 - 6 ? '-right' : ''
    globo.options.anchor = `${y}${lado}`
    globo.setOffset([q.x - pie.x, q.y - pie.y + (y === 'top' ? 8 : -8)])
  }
}
