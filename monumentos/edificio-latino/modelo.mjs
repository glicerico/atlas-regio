// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, volumen } from '../fachada.mjs'
import { ESTIMADA, P, lugar, vanos } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#eceae4'], vidrio: [1, '#6f8a96'], azotea: [2, '#c4c1b9'], metal: [3, '#c23b30'], base: [4, '#cfc8bb'] }
export const ficha = {
  name: 'Edificio Latino', center: [-100.31106, 25.67093], height_m: 122, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 18]], vista: { zoom: 17, rumbo: 205, inclinacion: 70 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(3), L = lugar(1, 0, 6.5), H = 84
  const base = P([[21.7, -14.8], [24.7, 9.6], [-22, 15.3], [-24.8, -9.6]]); f.prisma(base, -2, 11, 'base', 'azotea')
  base.forEach((a, i) => vanos(f, a, base[(i + 1) % 4], i % 2 ? 5 : 9, 1, 3.4, 8, 'vidrio'))
  // Torre: pilares blancos y bandas de ventana.
  const [u0, u1, v0, v1] = [-16.5, 16.5, -9.8, 9.8]
  volumen(f, L.pl(u0, u1, v0, v1), 11, H, { r, detalle, piso: 3.05, pano: 3, vidrio: 'vidrio', losa: 'blanco', saliente: 0.45, canto: 1.15, variacion: 0.4, techo: 'azotea' })
  for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) { const [x, z] = L.pt(u, v); f.caja(x, z, 2.2, 2.2, 11, H + 1.2, 'blanco', 0.11) }
  if (detalle) for (let i = 1; i < 8; i++) for (const v of [v0 - 0.4, v1 + 0.4]) f.prisma(L.pl(u0 + i * 33 / 8 - 0.35, u0 + i * 33 / 8 + 0.35, v - 0.3, v + 0.3), 11, H + 0.6, 'blanco')
  f.prisma(L.pl(-6, 6, -5, 5), H, H + 4.5, 'blanco', 'azotea')
  // Antena de celosía.
  const y0 = H + 4.5, y1 = 122, m = (y) => 1.7 * (1 - (y - y0) / (y1 - y0)) + 0.12, n = detalle ? 9 : 2
  for (let k = 0; k < n; k++) {
    const a = y0 + (y1 - y0) * k / n, b = y0 + (y1 - y0) * (k + 1) / n, e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    e.forEach(([i, j], q) => { const [p, s] = e[(q + 1) % 4]; f.tubo(L.at(i * m(a), a, j * m(a)), L.at(i * m(b), b, j * m(b)), 0.17, 'metal', 3); if (detalle) f.tubo(L.at(i * m(a), a, j * m(a)), L.at(p * m(b), b, s * m(b)), 0.1, 'metal', 3) })
  }
  return f
}
