// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, volumen } from '../fachada.mjs'
import { P, solido } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#a18a78'], vidrio: [1, '#2f7a63'], losa: [2, '#8a9a86'], azotea: [3, '#a89b8b'], junta: [4, '#8f6f57'] }
export const ficha = {
  name: 'Torre Ciudadana (Centro de Gobierno Plaza Cívica)', center: [-100.29226, 25.67569], height_m: 180,
  height_source: 'https://www.skyscrapercenter.com/city/monterrey/buildings',
  visor: { quita: [[0, 0, 24]], vista: { zoom: 16.5, rumbo: 205, inclinacion: 74 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(11)
  // Marco de cantera: dos pilas y un dintel.
  const oeste = [[-30.8, -1.8], [-18.4, -3.9], [-16.2, 10.6], [-28.5, 12.7]], este = [[17, -9.8], [26.5, -11.3], [28.9, 5.2], [19.4, 6.8]]
  for (const q of [oeste, este]) solido(f, P(q), -2, 180, 'cantera', 'cantera')
  f.prisma(P([[-18.4, -3.9], [17, -9.8], [19.4, 6.8], [-16.2, 10.6]]), 164, 180, 'cantera')
  if (detalle) for (let y = 8; y < 180; y += 8) for (const q of [oeste, este]) solido(f, P(q.map(([e, n]) => { const c = q === oeste ? [-23.5, 4.4] : [22.9, -2.3]; return [c[0] + (e - c[0]) * 1.008, c[1] + (n - c[1]) * 1.008] })), y, y + 0.14, 'junta', null)
  // Cuerpo de vidrio verde, abombado al norte y al sur.
  volumen(f, P([[-18.2, -5.2], [-14.2, -10.4], [-7, -14.4], [5.1, -14.9], [9.9, -14.2], [16, -10.2], [17.6, -9.2], [18.8, 6.4], [17.4, 6.5], [13.9, 10.7], [8.6, 13.8], [-4, 15.7], [-11, 13.4], [-15.9, 10.6]]), 0, 146,
    { r, detalle, piso: 4, pano: 2.8, losa: 'losa', saliente: 0.35, canto: 0.8, variacion: 0.5, techo: 'azotea' })
  return f
}
