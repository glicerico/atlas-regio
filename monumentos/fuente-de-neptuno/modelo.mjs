// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, caballo, figura, lugar } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#c9bda6'], agua: [1, '#4fa9ad'], bronce: [2, '#5d5138'], espuma: [3, '#eaf6f7'], oscura: [4, '#a89c86'] }
export const ficha = {
  name: 'Fuente de Neptuno (Fuente de la Vida)', center: [-100.31007, 25.66841], height_m: 11, height_source: ESTIMADA,
  visor: { estimada: true, quita: [], vista: { zoom: 19, rumbo: 150, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, 6), n = detalle ? 48 : 16
  const ovalo = (a, b, k = 1) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, r = 1 + 0.055 * k * Math.cos(4 * t); return L.pt(a * r * Math.cos(t), b * r * Math.sin(t)) })
  const pileta = (a, b, y0, y1) => { f.prisma(ovalo(a, b), y0, y1, 'cantera'); f.prisma(ovalo(a - 0.7, b - 0.7), y1, y1 + 0.02, 'agua') }
  f.prisma(ovalo(14.6, 22), -2, 0.35, 'oscura'); pileta(13.4, 20.7, 0.3, 1.2); pileta(10.4, 17, 1.1, 2.9)
  f.prisma(ovalo(5.4, 9), 2.9, 3.9, 'oscura')
  // Neptuno en su carro, con el tridente en alto.
  const c = L.pt(0, 1), y = 4.6
  f.caja(c[0], c[1], 2.4, 3, 3.8, y, 'bronce', 0.1)
  for (const s of [-1, 1]) f.tubo(L.at(s * 1.5, 4.7, 1.6), L.at(s * 1.75, 4.7, 1.6), 0.95, 'bronce', 10)
  figura(f, c, y, 4.4, 'bronce', Math.PI / 2, 0.78)
  f.tubo(L.at(-0.6, 6, 1.4), L.at(-1.1, 10.4, 1.6), 0.08, 'bronce', 4)
  for (const d of [-0.35, 0, 0.35]) f.tubo(L.at(-1.1 + d, 10.2, 1.6), L.at(-1.1 + d * 1.2, 11, 1.6), 0.06, 'bronce', 3)
  f.tubo(L.at(-1.5, 10.2, 1.6), L.at(-0.7, 10.2, 1.6), 0.06, 'bronce', 3)
  for (const [u, v, r] of [[-1.6, -4.6, 1.75], [1.6, -5.2, 1.4], [0.2, -8, 1.57]]) caballo(f, L.pt(u, v), 3, 3.4, 'bronce', r)
  // Grupos de los extremos.
  for (const [u, v, h, r] of [[0, 13, 3, 4.4], [2.4, 12, 2.7, 5], [-2.4, 12.4, 2.8, 4], [-1.6, -13.4, 2.8, 1.3], [1.8, -13, 3, 1.8]]) figura(f, L.pt(u, v), 2.9, h, 'bronce', r, 1.02)
  if (detalle) for (const [u, v, h] of [[0, 6.6, 9.4], [-5, 1, 6.4], [5, 1, 6.4], [0, -10.6, 6.8]]) { f.tubo(L.at(u, 2.9, v), L.at(u, h - 1.6, v), 0.16, 'espuma', 5); f.tubo(L.at(u, h - 1.6, v), L.at(u, h, v), 0.08, 'espuma', 4) }
  return f
}
