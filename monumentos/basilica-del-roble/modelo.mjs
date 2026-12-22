// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#d6cebf'], clara: [1, '#e5dfd2'], sombra: [2, '#3f3a36'], teja: [3, '#a58d76'], caratula: [4, '#f7f5ee'], azotea: [5, '#bfb7a9'] }
export const ficha = {
  name: 'Basílica de Nuestra Señora del Roble', center: [-100.31466, 25.67241], height_m: 58, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, -2, 28], [21, 6, 8], [3, 38, 10]], vista: { zoom: 17.9, rumbo: 315, inclinacion: 68 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-5.5, -35.5, 8), caja = (u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Tres naves: la central más alta, con techo a dos aguas; ábside al norte.
  caja(-15.5, 15.5, 0, 63, -1, 10, 'cantera', 'azotea'); caja(-8.5, 8.5, 0, 70, -1, 16, 'cantera', 'azotea'); caja(-15.5, 15.5, 48, 60, -1, 16, 'cantera', 'azotea')
  perfil(f, L, [[-9, 16], [9, 16], [0, 19.6]], -0.4, 70.4, 'cantera', 'teja')
  torno(f, L.pt(0, 72), [[7.5, -1], [7.5, 17], [7.9, 17], [6.5, 20], [3.6, 22], [0, 22.8]], detalle ? 20 : 10, 'cantera')
  for (const [a, b] of [[L.pt(15.5, 0), L.pt(15.5, 63)], [L.pt(-15.5, 63), L.pt(-15.5, 0)]]) vanos(f, a, b, 9, 4.5, 2, 3.6, 'sombra', { redondo: true })
  if (detalle) for (const [a, b] of [[L.pt(8.5, 0), L.pt(8.5, 48)], [L.pt(-8.5, 48), L.pt(-8.5, 0)]]) vanos(f, a, b, 8, 11.4, 1.8, 3, 'sombra', { redondo: true })
  // Fachada sur con pórtico.
  const [a, b] = [L.pt(-8.5, 0), L.pt(8.5, 0)]
  caja(-9.5, 9.5, -4.5, 0.2, 8.4, 10, 'clara'); perfil(f, L, [[-9.5, 10], [9.5, 10], [0, 13.2]], -4.5, 0.2, 'clara')
  for (let i = 0; i < 6; i++) torno(f, L.pt(-8.2 + i * 3.28, -3.6), [[0.75, -0.5], [0.6, 0.4], [0.5, 7.7], [0.8, 8.4]], detalle ? 10 : 6, 'clara')
  vanos(f, a, b, 3, 0, 3, 6.4, 'sombra', { redondo: true })
  // Campanario de planta cuadrada con ventanas crecientes y reloj.
  const T = lugar(21.2, 5.8, 8), m = 5.1, H = 54, q = T.pl(-m, m, -m, m)
  f.prisma(q, -1, H, 'cantera')
  const pisos = [[12, 7, 2, 1.9], [20.5, 6, 2, 1.8], [28, 5, 3, 1.3], [41.6, 4.2, 3, 1.3], [47.6, 4, 4, 1]]
  q.forEach((p, i) => { const s = q[(i + 1) % 4]; for (const [y, h, n, w] of pisos) vanos(f, p, s, n, y, w, h, 'sombra', { redondo: true }); vano(f, p, s, m, 0, 3, 5.5, 'sombra', { redondo: true }) })
  for (const [y] of [[10.6], ...pisos.slice(1), [35], [54.3]]) f.prisma(T.pl(-m - 0.4, m + 0.4, -m - 0.4, m + 0.4), y - 1, y - 0.4, 'clara')
  for (const g of [0, 90, 180, 270]) { const K = lugar(21.2, 5.8, 8 + g); for (const [r, s, c] of [[2.3, 0.15, 'clara'], [1.95, 0.24, 'caratula']]) f.cara(Array.from({ length: 20 }, (_, i) => K.at(r * Math.cos(i / 10 * Math.PI), 37.6 + r * Math.sin(i / 10 * Math.PI), -m - s)), c) }
  const alero = T.pl(-m - 0.9, m + 0.9, -m - 0.9, m + 0.9), c = T.at(0, 57, 0)
  alero.forEach(([x, z], i) => { const [w, k] = alero[(i + 1) % 4]; f.cara([[x, H, z], [w, H, k], c], 'teja') })
  f.tubo(c, [c[0], 58, c[2]], 0.12, 'sombra', 4)
  return f
}
