// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido, vanos, vano } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#a69d8f'], sombra: [1, '#2f2c2e'], estructura: [2, '#cf3a2a'], azotea: [3, '#b5afa5'], oscuro: [4, '#81786d'] }
export const ficha = {
  name: 'Teatro de la Ciudad', center: [-100.30904, 25.66897], height_m: 22, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 32], [-12, 32, 13]], vista: { zoom: 18, rumbo: 165, inclinacion: 62 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES)
  const q = P([[1.2, 15.7], [-29.7, 21.9], [-39, -22.3], [20.5, -33.4], [33.1, 34.8], [6.3, 40.9]])
  solido(f, q, -2, 13, 'concreto', 'azotea')
  const L = lugar(-3, -5, 11)
  f.prisma(L.pl(-9, 21, -6, 24), 13, 22, 'concreto', 'azotea'); f.prisma(L.pl(-26, 24, -24, -9), 13, 16, 'oscuro', 'azotea')
  vano(f, q[2], q[3], 30, 0, 42, 6.5, 'sombra'); vanos(f, q[3], q[4], 6, 7, 4, 3.4, 'sombra'); vano(f, q[1], q[2], 22, 0, 26, 5, 'sombra'); vano(f, q[0], q[1], 16, 0, 20, 7, 'sombra')
  // Estructura espacial roja sobre el vestíbulo.
  const T = lugar(-27.2, 34.4, 11), A = 34, B = 24.5, n = detalle ? 9 : 4, m = detalle ? 6 : 3, y = [11.2, 13]
  const s = (i, j) => T.at(1 + A * i / n - 0, y[1], -B / 2 + B * j / m), b = (i, j) => T.at(1 + A * (i + 0.5) / n, y[0], -B / 2 + B * (j + 0.5) / m), r = detalle ? 0.13 : 0.2
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (i < n) f.tubo(s(i, j), s(i + 1, j), r, 'estructura', 3)
    if (j < m) f.tubo(s(i, j), s(i, j + 1), r, 'estructura', 3)
    if (i < n && j < m) {
      if (detalle) for (const [p, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) f.tubo(s(i + p, j + w), b(i, j), r * 0.8, 'estructura', 3)
      if (i + 1 < n) f.tubo(b(i, j), b(i + 1, j), r, 'estructura', 3)
      if (j + 1 < m) f.tubo(b(i, j), b(i, j + 1), r, 'estructura', 3)
    }
  }
  for (const [i, j] of [[0.5, 0.5], [n - 0.5, 0.5], [0.5, m - 0.5], [n - 0.5, m - 0.5]]) { const p = T.at(1 + A * i / n, 0, -B / 2 + B * j / m); f.tubo([p[0], -2, p[2]], [p[0], y[0], p[2]], 0.45, 'concreto', 6) }
  return f
}
