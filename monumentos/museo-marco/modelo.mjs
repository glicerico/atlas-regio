// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido, tapa, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { muro: [0, '#b3694f'], zoclo: [1, '#ddd6c6'], columna: [2, '#7a5fc0'], sombra: [3, '#4b2a26'], bronce: [4, '#3b3632'], azotea: [5, '#c5b8a8'], patio: [6, '#b9805f'] }
export const ficha = {
  name: 'Museo de Arte Contemporáneo de Monterrey (MARCO)', center: [-100.30980, 25.66469], height_m: 17, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[-2, 0, 32]], vista: { zoom: 18.2, rumbo: 132, inclinacion: 60 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES)
  const cuerpo = P([[-13.7, 48.2], [-17.8, 28.7], [-30, -33.6], [36.4, -44.5], [43.6, 12.6], [34.2, 14.2], [35, 18.6], [45.1, 25.2], [36.3, 38.3], [25.8, 31.4], [27.6, 39.7]])
  const ala = P([[-36, 40.9], [-50.4, -29.6], [-30, -33.6], [-17.8, 28.7]])
  solido(f, cuerpo, 2.2, 14, 'muro', 'azotea'); solido(f, ala, 2.2, 17, 'muro', 'azotea')
  for (const q of [cuerpo, ala]) solido(f, q, -2, 2.25, 'zoclo', null)
  // Patio central hundido y tragaluces.
  const L = lugar(2, -2, 9)
  tapa(f, L.pl(-11, 11, -11, 11), 14.08, 'patio'); f.prisma(L.pl(-11.6, 11.6, -11.6, -11), 14, 14.9, 'muro'); f.prisma(L.pl(-11.6, 11.6, 11, 11.6), 14, 14.9, 'muro')
  f.prisma(L.pl(-11.6, -11, -11.6, 11.6), 14, 14.9, 'muro'); f.prisma(L.pl(11, 11.6, -11.6, 11.6), 14, 14.9, 'muro')
  if (detalle) for (const [u, v] of [[22, -24], [-22, 20], [24, 8], [0, -26], [-8, 28]]) f.prisma(L.pl(u - 4, u + 4, v - 3, v + 3), 14, 15.6, 'zoclo')
  // Entrada en la esquina norponiente: pórtico de columnas moradas y galería alta.
  const [a, b] = [cuerpo[0], cuerpo[1]], [c, d] = [ala[3], ala[0]]
  vano(f, a, b, 10, 0, 15, 4.6, 'sombra')
  for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.2, l = 0.7; torno(f, [a[0] + (b[0] - a[0]) * t - l, a[1] + (b[1] - a[1]) * t], [[0.62, 0], [0.62, 4.6]], detalle ? 12 : 6, 'columna') }
  vanos(f, a, b, 7, 7.2, 1.7, 2.4, 'sombra')
  vano(f, c, d, 13, 11, 3.6, 3.6, 'sombra'); vano(f, c, d, 18.6, 11, 2.6, 3.6, 'sombra')
  vanos(f, ala[0], ala[1], 5, 11, 3, 3, 'sombra')
  // La Paloma, de Juan Soriano: bronce de 6 m.
  const [x, z] = P([[-26, 42]])[0]
  f.prisma(P([[-30, 38.5], [-21, 37], [-19.5, 46], [-28.5, 47.5]]), -1, 0.8, 'zoclo')
  torno(f, [x, z], [[0.9, 0.8], [1.5, 1.8], [1.6, 3], [0.9, 4.2], [0.5, 5.4], [0.62, 6.1], [0.3, 6.7], [0, 6.8]], detalle ? 12 : 6, 'bronce')
  f.tubo([x, 2.6, z], [x + 3.3, 1.8, z + 1], 0.85, 'bronce', 6); f.tubo([x - 0.3, 6.2, z], [x - 1.3, 6, z - 0.3], 0.2, 'bronce', 4)
  return f
}
