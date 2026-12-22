// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, piel } from '../piezas.mjs'
import { graderio } from '../estadio.mjs'

export const PANELES = { concreto: [0, '#c4bdaf'], sombra: [1, '#5a564f'], amarillo: [2, '#e2ae2c'], azul: [3, '#1d4a86'], pasto: [4, '#5d9a45'], raya: [5, '#f2f5ee'], metal: [6, '#8b9194'] }
export const ficha = {
  name: 'Estadio Universitario (El Volcán)', center: [-100.31199, 25.72255], height_m: 24, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 88], [-95, -40, 14]], vista: { zoom: 16.8, rumbo: 200, inclinacion: 56 } },
}
const CONTORNO = [[-80.3, 43.8], [-87.9, 15.7], [-90, -1.4], [-90.2, -26.5], [-88.1, -46.6], [-84.6, -58.3], [-75.8, -74], [-65.6, -84], [-52.3, -92.3], [-35.3, -99.8], [0.8, -104.6], [31.7, -102], [41.5, -97.9], [54.8, -88.3], [65.5, -76], [74, -62.7], [77.3, -55.5], [87.5, -23], [89.5, -5.9], [90.2, 31.1], [88.3, 45.8], [84.7, 59.5], [76.8, 72.6], [65, 82.9], [54.2, 90], [33.9, 98.7], [17.4, 102.5], [-0.4, 103.8], [-18.9, 103.5], [-30.9, 101.4], [-42.1, 97.4], [-55, 88.4], [-65.7, 76.4], [-71.7, 65.2]]

export function construir(detalle) {
  const f = new Forma(PANELES), N = detalle ? 112 : 36, L = lugar(2, -1, 9.5), e = graderio(f, L, P(CONTORNO), N, { boca: [36, 54.5], cancha: [35.5, 53.5] })
  // Más alto al poniente, como lo midió el satélite.
  const y = (i) => 20.5 + 3.5 * -e.este(i), an = (k, h) => e.anillo(k, (i) => h * y(i))
  piel(f, [an(0, -0.1), an(0, 0.42)], 'sombra', (k, i) => (i % 2 ? 1.1 : 0.7)); piel(f, [an(0, 0.42), an(-0.03, 0.55), an(-0.03, 1)], 'concreto', (k, i) => (i % 4 ? 1 : 0.9))
  piel(f, [an(-0.03, 1), an(0.03, 1), an(0.03, 0.94)], 'concreto')
  if (detalle) for (let i = 0; i < N; i += 2) { const a = e.anillo(-0.02, () => -1)[i], b = e.anillo(-0.05, () => y(i))[i]; f.tubo(a, b, 0.6, 'concreto', 4) }
  const franja = (k, i) => (Math.floor(i / N * 28) % 2 ? 'amarillo' : 'azul')
  piel(f, [an(0.03, 0.94), an(0.4, 0.55)], franja); piel(f, [an(0.4, 0.55), an(0.4, 0.44)], 'sombra'); piel(f, [an(0.4, 0.44), an(1, 0.07)], franja); piel(f, [an(1, 0.07), an(1, 0.02)], 'concreto')
  e.campo('pasto', 'raya')
  return f
}
