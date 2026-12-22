// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, volumen } from '../fachada.mjs'
import { P } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#5d7484'], 'vidrio-claro': [1, '#93a7b1'], concreto: [2, '#b9b2a6'], sombra: [3, '#4d4a47'], metal: [4, '#c9a873'], azotea: [5, '#a9a59d'] }
export const ficha = {
  // En obra: la estructura llegó a 412 m en noviembre de 2026; faltan la fachada alta y la antena, con la que medirá 484 m.
  name: 'Torre Rise (en construcción)', center: [-100.34756, 25.67160], height_m: 412,
  height_source: 'https://sintesis.mx/2026/11/03/cemex-ancore-concluyen-colado-torre-rise-monterrey/',
  visor: { quita: [[0, 0, 24]], vista: { zoom: 15.4, rumbo: 155, inclinacion: 78 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(17)
  const q = P([[-23.2, -14.7], [-22.8, -17.5], [-20.8, -19.5], [11.4, -25.4], [14.1, -24], [15.6, -21.6], [23.7, 13.2], [23, 16.4], [20.6, 18.6], [-8.7, 24.7], [-12.6, 24.3], [-15.3, 21.6]])
  const c = q.reduce(([x, z], [a, b]) => [x + a / 12, z + b / 12], [0, 0]), escala = (k) => q.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k])
  // Fachada de vidrio ya colocada.
  volumen(f, q, -4, 232, { r, detalle, piso: 4.05, pano: 3.2, losa: 'vidrio-claro', saliente: 0.1, canto: 0.4, variacion: 0.35, sencilla: true, techo: 'azotea' })
  // Pisos altos todavía en obra: losas y columnas a la vista.
  f.prisma(escala(0.86), 232, 392, 'sombra', null)
  const n = detalle ? 40 : 14
  for (let i = 0; i <= n; i++) { const y = 232 + 160 * i / n, k = 0.985; f.prisma(escala(k), y, y + (detalle ? 0.75 : 1.6), 'concreto') }
  q.forEach(([x, z], i) => { const [a, b] = q[(i + 1) % 12], l = Math.hypot(a - x, b - z), m = l > 20 ? 5 : 1; for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, X = c[0] + (x + (a - x) * t - c[0]) * 0.93, Z = c[1] + (z + (b - z) * t - c[1]) * 0.93; f.caja(X, Z, 1.3, 1.3, 232, 392, 'concreto', 0.2) } })
  f.prisma(escala(1.03), 372, 384, 'azotea', 'concreto') // malla de protección
  f.prisma(escala(0.62), 392, 404, 'concreto'); f.prisma(escala(0.42), 404, 412, 'concreto')
  // Franja dorada de la esquina.
  f.tubo([q[5][0], 0, q[5][1]], [q[5][0], 232, q[5][1]], 0.9, 'metal', 5)
  return f
}
