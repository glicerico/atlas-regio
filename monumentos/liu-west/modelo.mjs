// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#4d7ea8'], 'vidrio-claro': [1, '#a9c8d6'], cantera: [2, '#dcc7a2'], 'cantera-naranja': [3, '#b97545'], blanco: [4, '#c9c8c2'], sombra: [5, '#2f3f4e'], azotea: [6, '#b9b5ab'], metal: [7, '#8d9498'] }
export const ficha = {
  name: 'LIU West', center: [-100.32258, 25.64261], height_m: 104,
  height_source: 'https://www.skyscrapercenter.com/building/liu-west/39629',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[-0.5, -0.3, 13]], vista: { zoom: 17, rumbo: 90, inclinacion: 64 } },
}
const H = 104, BAJO = 5.6, PISO = 3.85, PISOS = 24, TECHO = BAJO + PISO * PISOS

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(29), L = lugar(-0.5, -0.3, 5.6), A = 15.3, B = 15.3
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(L.pl(Math.min(u0, u1), Math.max(u0, u1), Math.min(v0, v1), Math.max(v0, v1)), y0, y1, panel, techo)
  const lados = (p, y0, y1, o) => p.forEach((a, i) => muro(f, a, p[(i + 1) % 4], y0, y1, { r, detalle, sencilla: true, variacion: 0.16, vidrio: 'vidrio', ...o }))
  // Vestíbulo de vidrio y local de la esquina norponiente.
  lados(L.pl(-A, A, -B, B), -2, BAJO, { piso: 7, pano: 8 })
  caja(-17.4, -8, 9, 19, -1, 4.6, 'vidrio', null); caja(-18, -7.5, 8.5, 19.6, 4.6, 5.3, 'metal')
  // Torre de vidrio con una línea clara en cada losa.
  lados(L.pl(-A, A, -B, B), BAJO, TECHO, { piso: PISO, pano: 6, losa: detalle ? 'blanco' : null, canto: 0.32, saliente: 0.1 })
  for (const n of [1, -1]) { // norte y sur: franjas de cantera, columna naranja y un machón de piso a techo
    const v = (s) => n * (B + s)
    caja(-6.3, -2.9, v(-1.5), v(0.7), 0, H, 'cantera')
    if (!detalle) { caja(-2.9, 0, v(-1), v(0.35), BAJO, TECHO, 'cantera', null); caja(0, 3.2, v(-1), v(0.35), BAJO, TECHO, 'cantera-naranja', null); for (let k = 0; k < 24; k += 4) caja(3.2, 11, v(-1), v(0.35), BAJO + k * PISO, BAJO + k * PISO + 6, 'cantera', null); continue }
    caja(0.1, 3.2, v(-1), v(0.22), BAJO, TECHO, 'cantera-naranja', null)
    for (let k = 0; k < PISOS; k++) caja(-2.9, 11.2, v(-1), v(0.42), BAJO + k * PISO - 0.5, BAJO + k * PISO + 1.05, 'cantera')
  }
  for (const s of [-1, 1]) for (const c of [-5.6, 5.6]) caja(s * (A - 1), s * (A + 0.6), c - 0.6, c + 0.6, BAJO - 0.6, TECHO + 0.8, 'cantera') // costillas oriente y poniente
  // Balcones en las cuatro esquinas, asomados al oriente y al poniente.
  for (let k = 1; k < PISOS; k++) {
    if (!detalle && k % 8) continue
    const y = BAJO + k * PISO
    for (const s of [-1, 1]) for (const n of [-1, 1]) {
      const largo = k % 3 ? 4.4 : 3.4, u0 = s * (A - 0.2), u1 = s * (A + 2), v0 = n * (B - largo), v1 = n * (B + 0.15)
      caja(u0, u1, v0, v1, y - 0.12, y + (detalle ? 0.3 : 1.6), 'blanco')
      if (!detalle) continue
      const cara = (p, q, y0, y1, panel) => { const [a, b] = s * n > 0 ? [p, q] : [q, p]; f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], panel) }
      cara([u1, v0], [u1, v1], y + 0.3, y + 1.35, 'vidrio-claro'); cara([u1, v1], [u0, v1], y + 0.3, y + 1.35, 'vidrio-claro')
      cara([s * (A + 0.12), v0], [s * (A + 0.12), n * B], y + 0.3, y + PISO - 0.12, 'sombra') // hueco detrás del balcón
      if (k % 3) cara([s * A, n * (B + 0.12)], [s * (A - 1.5), n * (B + 0.12)], y + 0.3, y + PISO - 0.12, 'sombra')
    }
  }
  // Azotea en dos niveles: losa volada al poniente y marco abierto con equipos al oriente.
  caja(-A - 2, -5.8, -B - 0.5, B + 0.5, TECHO, TECHO + 1.3, 'cantera', 'azotea')
  caja(-5.8, A + 0.5, -B - 0.4, B + 0.4, TECHO, TECHO + 0.9, 'cantera', 'azotea')
  const y0 = TECHO + 0.9, y1 = 101.7, y2 = 103
  for (const n of [-1, 1]) caja(-4, A + 0.5, n * (B - 0.5), n * (B + 0.4), y1, y2, 'cantera')
  caja(A - 0.4, A + 0.5, -B - 0.4, B + 0.4, y1, y2, 'cantera'); caja(-6.3, -5.4, -B, B, y0, y2, 'cantera')
  for (const n of [-1, 1]) for (const u of detalle ? [3, 9, 15] : []) caja(u - 0.3, u + 0.4, n * (B - 0.4), n * (B + 0.2), y0, y1, 'metal', null)
  if (detalle) caja(-2, 6, -9, 4, y0, 102.6, 'cantera', 'azotea')
  if (detalle) { for (const v of [-5, 0]) caja(A - 0.3, A + 0.3, v - 0.3, v + 0.3, y0, y1, 'metal', null); for (let i = 0; i < 4; i++) caja(8, 12.5, -9 + i * 4.4, -5.2 + i * 4.4, y0, 101, 'metal'); caja(-14, -9, -4, 3, TECHO, TECHO + 2.4, 'blanco', 'azotea') }
  return f
}
