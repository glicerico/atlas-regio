// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, cinta, figura, lugar, parabola, perfil, vano } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#d9d2c3'], piedra: [1, '#8f8475'], sombra: [2, '#453f3a'], vitral: [3, '#5a7f99'], bronce: [4, '#4c5148'], clara: [5, '#ece6d9'] }
export const ficha = {
  name: 'Basílica de la Purísima', center: [-100.32633, 25.66973], height_m: 30, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 24]], vista: { zoom: 18.6, rumbo: 285, inclinacion: 64 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), n = detalle ? 28 : 12, L = lugar(30, -4.3, -83) // la fachada mira al oriente, a la plaza
  // Bóvedas parabólicas de concreto: nave y crucero.
  const boveda = (M, ancho, alto, v0, v1, g = 0.5) => { cinta(f, M, parabola(0, ancho - g * 2, alto - g, n), parabola(0, ancho, alto, n), v0, v1, 'concreto') }
  boveda(L, 17, 16, 0, 55); perfil(f, L, parabola(0, 16.4, 15.6, n), 2.6, 3, 'piedra'); perfil(f, L, parabola(0, 16.4, 15.6, n), 54, 54.4, 'clara')
  const C = lugar(-4.5, -22.8, -7)
  boveda(C, 16.5, 16, 0, 46); perfil(f, C, parabola(0, 16, 15.6, n), 0.8, 1.2, 'vitral'); perfil(f, C, parabola(0, 16, 15.6, n), 44.8, 45.2, 'vitral')
  // Aro saliente y repisa de los apóstoles en la fachada.
  cinta(f, L, parabola(0, 17, 16, n), parabola(0, 18.4, 16.9, n), -1.2, 0.6, 'clara')
  f.prisma(L.pl(-6.6, 6.6, 0.8, 2.6), 5.4, 6.1, 'clara')
  if (detalle) for (let i = 0; i < 12; i++) figura(f, L.pt(-5.8 + i * 1.055, 1.6), 6.1, 1.9, 'bronce', 0)
  const [a, b] = [L.pt(-8, 2.6), L.pt(8, 2.6)]; for (const u of [4.4, 8, 11.6]) vano(f, a, b, u, 0, 2.2, 4.4, 'sombra')
  if (detalle) for (let k = 0; k < 3; k++) cinta(f, L, parabola(0, 5.4 - k * 1.6, 8 - k * 2, 14).map(([u, y]) => [u, y + 6.3]), parabola(0, 5.8 - k * 1.6, 8.3 - k * 2, 14).map(([u, y]) => [u, y + 6.3]), 2.3, 2.6, 'vitral')
  // Capillas pequeñas, también parabólicas, en los costados.
  for (const [s, g] of [[1, 90], [-1, -90]]) for (const v of [8, 14, 20]) { const [x, z] = L.pt(s * 5, v); const E = lugar(...utm(x, z), -83 - g); boveda(E, 5, 6, -5.6, 2, 0.3); perfil(f, E, parabola(0, 4.6, 5.8, 12), -4.8, -4.5, 'vitral') }
  // Campanario exento de piedra.
  const T = lugar(25.8, -17, 7)
  f.prisma(T.pl(-3.6, 3.6, -4.2, 4.2), -1, 24, 'piedra', 'clara')
  const q = T.pl(-3.6, 3.6, -4.2, 4.2); q.forEach((p, i) => { const s = q[(i + 1) % 4], l = Math.hypot(s[0] - p[0], s[1] - p[1]); vano(f, p, s, l / 2, 16.5, l * 0.5, 5.6, 'sombra') })
  f.prisma(T.pl(-4, 4, -4.6, 4.6), 24, 24.6, 'clara')
  f.tubo(T.at(0, 24.6, 0), T.at(0, 30, 0), 0.22, 'bronce', 4); f.tubo(T.at(-1.4, 28.3, 0), T.at(1.4, 28.3, 0), 0.2, 'bronce', 4)
  return f
}
/** Del plano del modelo de vuelta a metros [este, norte]. */
const utm = (x, z) => { const k = 0.0099, d = 1 + k * k; return [(x + k * -z) / d, (-z - k * x) / d] }
