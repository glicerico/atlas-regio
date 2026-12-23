// SPDX-License-Identifier: GPL-3.0-or-later
// Ajustes a partes internas de MapLibre 6.23: revisarlos al actualizarlo. Si algo cambió de nombre, no hacen nada.
import type { Map as Mapa } from 'maplibre-gl'

/** MapLibre dibuja cada tesela del relieve con una malla de 128 cuadros y datos de un nivel menos: de lejos redondea los picos y borra la M de Chipinque.
 * Las teselas de los cerros usan aquí una malla de 240 (el índice es de 16 bits: no cabe una de 256) y los datos de su propio nivel. */
export function afinarCerros(mapa: Mapa) {
  const t = mapa.terrain as any, q = t?.tileManager
  if (!q || typeof t.getTerrainMesh !== 'function' || typeof q._getSourceZoom !== 'function') return
  // Más cerca no hay datos más finos; más lejos es el horizonte.
  const fina = (id: { canonical: { z: number } }) => id.canonical.z >= 10 && id.canonical.z <= 13
  const malla = t.getTerrainMesh.bind(t), normal = { lado: t.meshSize, cache: t._meshCache }, detalle = { lado: 240, cache: {} }
  t.getTerrainMesh = (id: any, globo: boolean) => { const m = fina(id) ? detalle : normal; t.meshSize = m.lado; t._meshCache = m.cache; return malla(id, globo) }
  const nivel = q._getSourceZoom.bind(q)
  q._getSourceZoom = (id: any, fuente: any) => fina(id) ? Math.min(id.overscaledZ, fuente.maxzoom) : nivel(id, fuente)
}

/** Las calles miden metros, pero MapLibre topa la cuenta del ancho cuando la tesela es de otro nivel que el acercamiento del mapa:
 * de cerca y con la vista inclinada, banquetas y andadores salían varias veces más anchos y cambiaban de golpe al avanzar. Sin ese tope la cuenta es exacta. */
export function anchosFirmes(mapa: Mapa) {
  const doble = (e: any) => e?.interpolationType?.name === 'exponential' && e.interpolationType.base === 2
  const revisar = ({ tile }: any) => {
    for (const grupo of Object.values(tile?.buckets ?? {}) as any[]) for (const p of Object.values(grupo.programConfigurations?.programConfigurations ?? {}) as any[]) {
      const ancho = p.binders?.['line-width']
      if (!doble(ancho?.expression) || typeof ancho.setUniform !== 'function') continue
      const clase = Object.getPrototypeOf(ancho), original = clase.setUniform
      clase.setUniform = function (u: any, g: any) {
        if (doble(this.expression) && !this.useIntegerZoom) u.set(this.expression.interpolationFactor(g.zoom, this.zoom, this.zoom + 1))
        else original.call(this, u, g)
      }
      mapa.off('sourcedata', revisar)
      return
    }
  }
  mapa.on('sourcedata', revisar)
}
