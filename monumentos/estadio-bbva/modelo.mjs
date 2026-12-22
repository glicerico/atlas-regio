// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, P, piel } from '../piezas.mjs'
import { graderio } from '../estadio.mjs'

export const PANELES = { metal: [0, '#c9ced0'], sombra: [1, '#4a5157'], azul: [2, '#1f4f94'], blanco: [3, '#dfe3e6'], pasto: [4, '#5d9a45'], raya: [5, '#f2f5ee'], concreto: [6, '#aaa9a4'] }
export const ficha = {
  name: 'Estadio BBVA', center: [-100.24446, 25.66913], height_m: 49,
  height_source: 'https://www.tvazteca.com/aztecanoticias/la-capacidad-maxima-del-cuarto-estadio-mas-grande-mexico-para-la-copa-mundial-la/',
  visor: { quita: [[0, 0, 105]], vista: { zoom: 16.6, rumbo: 165, inclinacion: 60 } },
}
const CONTORNO = [[18.6, 121.6], [-27.6, 123.4], [-42.5, 121.4], [-55.3, 116.5], [-66, 110.3], [-75.2, 103.5], [-84.9, 93.7], [-91.5, 83.3], [-96, 72.9], [-101.4, 50.6], [-107.2, 6.9], [-111.6, -48.6], [-105.5, -75.5], [-96.3, -89.1], [-87.4, -97.8], [-74.5, -106.9], [-62.9, -112.2], [-44.5, -118.1], [-14.5, -122.6], [17.9, -123.3], [48.8, -117.5], [63.1, -109.9], [73.5, -102.8], [81.6, -95.2], [90.1, -84.2], [101.1, -61.5], [105.4, -41.4], [109.2, -11.2], [112.3, 29.6], [110, 48.6], [106.1, 62.8], [100.8, 75.1], [93.6, 86.8], [84.4, 97.4], [68.9, 108.8], [56.4, 114], [40.4, 118.1]]

export function construir(detalle) {
  const f = new Forma(PANELES), N = detalle ? 120 : 40, L = lugar(1, 0.5, 7.3), e = graderio(f, L, P(CONTORNO), N, { boca: [41, 63], cancha: [36, 54.5] })
  // Cascarón metálico: panza hacia afuera, techo que vuela sobre las gradas y se abre hacia el Cerro de la Silla.
  const baja = (i) => 1 - 0.075 * (1 - e.norte(i)), an = (k, y) => e.anillo(k, (i) => y * baja(i))
  piel(f, [an(0.1, -2), an(0.03, 6), an(0, 15), an(0.01, 25), an(0.06, 34), an(0.17, 41.5), an(0.35, 46.5), an(0.6, 49), an(0.85, 48.6), an(1, 47)], 'metal', (k, i) => (detalle ? [1, 0.93, 0.8][i % 3] : 0.95))
  piel(f, [an(1, 47), an(1, 45.4), an(0.3, 37)], (k) => (k ? 'sombra' : 'blanco'))
  // Tres niveles de gradas.
  const g = (k, y) => e.gradas(k, y)
  piel(f, [g(0, 36), g(0.3, 26)], 'azul', (k, i) => 0.9 + 0.2 * (i % 2)); piel(f, [g(0.3, 26), g(0.3, 21)], 'sombra')
  piel(f, [g(0.3, 21), g(0.42, 17.5)], 'blanco'); piel(f, [g(0.42, 17.5), g(0.42, 14)], 'sombra'); piel(f, [g(0.42, 14), g(1, 1.4)], 'azul', (k, i) => 0.92 + 0.16 * (i % 2)); piel(f, [g(1, 1.4), g(1, 0.5)], 'concreto')
  e.campo('pasto', 'raya')
  return f
}
