// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, cinta, figura, lugar } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#9a8676'], clara: [1, '#b09d8a'], bronce: [2, '#c79a4a'], sombra: [3, '#5b4636'] }
export const ficha = {
  name: 'Arco de la Independencia', center: [-100.31802, 25.68447], height_m: 25,
  height_source: 'https://ru.historicas.unam.mx/handle/20.500.12525/1115',
  visor: { quita: [], vista: { zoom: 18.7, rumbo: 8, inclinacion: 68 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-2.75, 1.2, 7), n = detalle ? 24 : 10
  const caja = (u0, u1, v0, v1, y0, y1, p = 'cantera') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p)
  for (const s of [-1, 1]) {
    const c = s * 7.6
    caja(c - 2.6, c + 2.6, -2.5, 2.5, -1, 2.2, 'clara'); caja(c - 2.1, c + 2.1, -2, 2, 2.2, 10.4); caja(c - 2.7, c + 2.7, -2.6, 2.6, 10.2, 11.2, 'clara')
    for (const u of [-1.75, 1.75]) for (const v of [-2.2, 2.2]) if (detalle) for (const [r, y0, y1] of [[0.42, 2.2, 10.2]]) f.tubo(L.at(c + u, y0, v), L.at(c + u, y1, v), r, 'clara', 8)
  }
  // Arco de medio punto: la clave llega a 19 m.
  cinta(f, L, arco(0, 11.2, 5.2, n, 5.4), arco(0, 11.2, 8, n, 7.2), -1.7, 1.7, 'cantera')
  if (detalle) for (const v of [-1.95, 1.75]) cinta(f, L, arco(0, 11.2, 5.1, n, 5.3), arco(0, 11.2, 5.8, n, 6), v, v + 0.2, 'clara'), cinta(f, L, arco(0, 11.2, 7.6, n, 6.8), arco(0, 11.2, 8.2, n, 7.4), v, v + 0.2, 'clara')
  caja(-1.5, 1.5, -1.6, 1.6, 17.6, 19, 'clara')
  // Alegoría de la Independencia.
  figura(f, L.pt(0, 0), 19, 5.2, 'bronce', Math.PI / 2, 1); f.tubo(L.at(-0.5, 23, 1), L.at(-0.5, 25, 1.4), 0.12, 'bronce', 4)
  return f
}
