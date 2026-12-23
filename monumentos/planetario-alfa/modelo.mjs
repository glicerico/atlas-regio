// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, piel, tapa, torno } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#aca79d'], azotea: [1, '#8d9092'], 'concreto-claro': [2, '#cbc4b6'], piedra: [3, '#83868a'], sombra: [4, '#34383b'], 'vidrio-claro': [5, '#9fd0cb'], concreto: [6, '#8b867d'] }
export const ficha = {
  name: 'Planetario Alfa', center: [-100.3579, 25.637], height_m: 34,
  height_source: 'https://www.milenio.com/politica/comunidad/planetario-alfa-museo-ubicado-san-pedro-nl',
  // Cerrado al público desde 2020: sin iluminación nocturna propia.
  visor: { nota: 'Cerrado al público desde 2020.', categoria: 'Museos y cultura', alias: ['Centro Cultural Alfa'], iluminado: false, quita: [[8.6, 8.3, 19]], vista: { zoom: 17.6, rumbo: 62, inclinacion: 68 } },
}

// Cilindro recto de 40 m de diámetro con el eje a 63 grados del suelo, recostado hacia el nornoreste; el techo es perpendicular al eje.
const EJE = 63 * Math.PI / 180, C = Math.cos(EJE), S = Math.sin(EJE), R = 20, HC = 34 - R * C
const L = lugar(8.6, 8.3, 24)
/** Punto del cilindro: `a` ángulo, `r` radio, `t` metros a lo largo del eje desde el centro del suelo. */
const enEje = (a, r, t) => { const w = -r * Math.cos(a); return L.at(r * Math.sin(a), t * S + w * -C, t * C + w * S) }
const alSuelo = (a, r, y) => (y - r * Math.cos(a) * C) / S // t para que el punto quede a la altura y
const T = HC / S

export function construir(detalle) {
  const f = new Forma(PANELES), N = detalle ? 108 : 40
  const anillo = (r, t) => { // una canaleta por costilla en la versión detallada
    const p = []
    for (let i = 0; i < N; i++) {
      const a = 2 * Math.PI * i / N, d = 2 * Math.PI / N
      if (detalle && r === R) p.push([a, R], [a + d * 0.22, R], [a + d * 0.34, R - 0.22], [a + d * 0.88, R - 0.22])
      else p.push([a, r])
    }
    return p.map(([b, q]) => enEje(b, q, t === null ? alSuelo(b, q, -1) : t))
  }
  piel(f, [anillo(R, null), anillo(R, T - 0.5)], 'lamina', (k, i) => (detalle ? [1.06, 0.72, 0.97, 0.8][i % 4] : 1))
  // Remate liso, corona ancha y azotea hundida.
  const M = detalle ? 72 : 40, aro = (r, t) => Array.from({ length: M }, (_, i) => enEje(2 * Math.PI * i / M, r, t))
  piel(f, [aro(R - 0.25, T - 0.5), aro(R + 0.02, T - 0.5), aro(R + 0.02, T), aro(R - 1.9, T), aro(R - 1.9, T - 1.3)], (k) => (k < 2 ? 'concreto' : 'concreto-claro'))
  f.cara(aro(R - 1.9, T - 1.3), 'azotea')
  if (detalle) { // registro de la azotea
    const c = (x, z, t) => { const [p, q] = [Math.atan2(x, z), Math.hypot(x, z)]; return enEje(p, q, t) }
    const q = [[-1.2, 15.4], [1.2, 15.4], [1.2, 13.6], [-1.2, 13.6]]
    f.cara(q.map(([x, z]) => c(x, z, T - 0.2)), 'concreto-claro'); q.forEach((a, i) => { const b = q[(i + 1) % 4]; f.cara([c(...a, T - 1.3), c(...b, T - 1.3), c(...b, T - 0.2), c(...a, T - 0.2)], 'concreto') })
  }

  // Acceso bajo entre el patio de la fuente y el cilindro.
  const W = 4.4
  f.prisma(L.pl(-6.4, 6.4, -32.2, -20), -1, W - 0.3, 'concreto', 'concreto-claro')
  // Muro curvo de piedra que abraza la fuente; abierto hacia el sur.
  const [fx, fn] = [-7.4, -41.7], RM = 19.7, K = detalle ? 40 : 16
  const pt = (g, r) => P([[fx + r * Math.sin(g * Math.PI / 180), fn + r * Math.cos(g * Math.PI / 180)]])[0]
  const g0 = -168, g1 = 138, puerta = [-1, 27] // rumbos desde la fuente
  const tramo = (a, b, n, y0, y1) => {
    for (let i = 0; i < n; i++) {
      const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n
      f.prisma([pt(u, RM), pt(u, RM + 0.9), pt(v, RM + 0.9), pt(v, RM)].reverse(), y0, y1, 'piedra', 'piedra')
    }
  }
  tramo(g0, puerta[0], Math.round(K * 0.6), -1, W); tramo(puerta[1], g1, Math.round(K * 0.4), -1, W); tramo(puerta[0], puerta[1], detalle ? 6 : 2, 3.1, W)
  // Puerta de barras oscuras.
  const p0 = pt(puerta[0], RM + 0.8), p1 = pt(puerta[1], RM + 0.8)
  f.cara([[p0[0], -1, p0[1]], [p1[0], -1, p1[1]], [p1[0], 3.1, p1[1]], [p0[0], 3.1, p0[1]]], 'sombra')
  if (detalle) for (let i = 0; i <= 26; i++) { const g = puerta[0] + (puerta[1] - puerta[0]) * i / 26, q = pt(g, RM + 0.45); f.caja(q[0], q[1], 0.12, 0.12, 0, 3.1, 'concreto') }
  // Fuente circular.
  const o = P([[fx, fn]])[0], n = detalle ? 48 : 20
  torno(f, o, [[12.4, -1], [12.4, 0.75], [11.8, 0.75], [11.8, 0.5]], n, 'concreto')
  f.cara(Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n; return [o[0] + 11.8 * Math.cos(a), 0.52, o[1] - 11.8 * Math.sin(a)] }), 'vidrio-claro')
  return f
}
