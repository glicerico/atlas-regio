// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#ab4a36'], sombra: [1, '#5c2318'], base: [2, '#a9a59c'] }
export const ficha = {
  name: 'Faro del Comercio', center: [-100.31019, 25.66631], height_m: 69.8,
  height_source: 'https://es.wikipedia.org/wiki/Faro_del_Comercio',
  visor: { quita: [[0, 0, 9]], vista: { zoom: 17.4, rumbo: 20, inclinacion: 70 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0.45, -0.2, 12.5)
  f.prisma(L.pl(-3.4, 3.4, -7.6, 7.6), -2, 0.5, 'base')
  // Dos muros paralelos de 12.33 m de ancho, separados por una ranura.
  for (const s of [-1, 1]) f.prisma(L.pl(s > 0 ? 0.4 : -2, s > 0 ? 2 : -0.4, -6.165, 6.165), 0, 69.8, 'concreto')
  f.prisma(L.pl(-0.42, 0.42, -5.3, 5.3), 0, 68.6, 'sombra')
  // Juntas del colado.
  if (detalle) for (let y = 4; y < 69; y += 4) f.prisma(L.pl(-2.03, 2.03, -6.2, 6.2), y, y + 0.09, 'sombra', null)
  return f
}
