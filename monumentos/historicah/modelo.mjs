// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, ESTIMADA } from '../piezas.mjs'

export const PANELES = { 'ladrillo-ocre': [0, '#be9761'], vidrio: [1, '#2f3740'], concreto: [2, '#aaa8a2'], 'metal-negro': [3, '#2a2c2f'], madera: [4, '#7d5a39'], azotea: [5, '#c2beb5'], 'aplanado-verde': [6, '#5fa28c'], 'vidrio-alberca': [7, '#3c9fcf'] }
const H = 82.2, G = 7
export const ficha = {
  name: 'Historicah', center: [-100.3247, 25.67614], height_m: H, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[0, -0.5, 20]], vista: { zoom: 17.2, rumbo: 72, inclinacion: 68 } },
}
// Torre de 22.4 x 38.6 m sobre un basamento de 42 x 47 m. Proporciones de foto; altura de 24 niveles y satélite.
const Y0 = 23, P = 3.17, D = 18, O = 11.2, L2 = 19.3
export function construir(detalle) {
  const f = new Forma(PANELES), B = lugar(0, -0.5, G), [S, W, N, E] = [0, 1, 2, 3].map((k) => lugar(-0.7, 2.3, G + 90 * k))
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'ladrillo-ocre', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  const pisos = (M, u0, u1, v, y1, p = 'concreto', g = 0.32) => { for (let y = Y0 + P; detalle && y < y1 - 1; y += P) pano(M, u0, u1, v, y - g / 2, y + g / 2, p, 0.8) }
  const hueco = (M, u0, u1, v, y1) => { pano(M, u0, u1, v, Y0, y1, 'vidrio'); pisos(M, u0, u1, v - 0.05, y1) }

  // Cuerpo escalonado: alto al norte y más bajo hacia el sur. `u` corre de norte a sur, como se ve desde el poniente.
  const tramos = [[-L2, -6, 76.8], [-6, 4.2, 74.4], [4.2, 12.4, 71.4], [12.4, 16.5, 65.6], [16.5, L2, 63]]
  for (const [a, b, y] of tramos) caja(S, -10.5, 10.5, -b, -a, Y0, y, 'ladrillo-ocre', 'azotea')
  // Costillas de block que rebasan la azotea con el remate en diagonal; una trabe une cada par de oriente a poniente.
  const costillas = [[-14.5, -10.95, 82.2, 80.8], [-9.85, -6.35, 82.2, 80.8], [-5.3, -1.95, 79.5, 77.8], [4.2, 7.5, 76.4, 74], [8.45, 12, 76, 74], [13.05, 16.5, 69.8, 67.8]]
  const huecos = [[-10.95, -9.85, 76.4], [-6.35, -5.3, 76.2], [7.5, 8.45, 71], [12, 13.05, 65.4]]
  for (const [M, s] of [[W, 1], [E, -1]]) {
    const x = (a, b) => s > 0 ? [a, b] : [-b, -a], t = (a, b) => s > 0 ? [a, b] : [b, a]
    for (const [a, b, ya, yb] of costillas) { const [p, q] = t(ya, yb); f.prisma(M.pl(...x(a, b), -O, -O + 1), Y0, [p, q, q, p], 'ladrillo-ocre') }
    for (const [a, b, y] of huecos) hueco(M, ...x(a, b), -10.56, y)
    // Franja central: ventanas a los lados y celosías de madera entre marcos de block.
    hueco(M, ...x(-1.95, 4.2), -10.56, 74)
    const [c0, c1] = x(-0.6, 2.9), cm = (c0 + c1) / 2
    caja(M, c0, c1, -O + 0.15, -10.4, Y0, 73.2, 'ladrillo-ocre')
    for (const [a, b] of detalle ? [[c0 + 0.15, cm - 0.2], [cm + 0.2, c1 - 0.15]] : [[c0 + 0.3, c1 - 0.3]]) pano(M, a, b, -O + 0.1, Y0, 73.2, 'madera')
    pisos(M, c0, c1, -O + 0.05, 73.2, 'ladrillo-ocre', 0.4)
    const [p, q] = t(79.5, 77.5); f.prisma(M.pl(c0, c1, -O + 0.1, -O + 1), 73.2, [p, q, q, p], 'ladrillo-ocre')
  }
  for (const [a, , y] of detalle ? costillas : costillas.filter((_, i) => i % 2)) caja(S, -O + 1, O - 1, -a - 0.7, -a - 0.1, y - 1, y - 0.1)
  // Frentes cortos: placas de block con balcones hacia el sur; el norte es más cerrado.
  for (const [a, b, y] of [[-7.4, -3.6, 63.8], [-0.6, 1, 63.8], [3.8, 7.4, 63.8]]) caja(S, a, b, -L2 - 0.7, -L2 + 0.2, Y0, y)
  for (const [a, b] of [[-8.6, -7.4], [-3.6, -0.6], [1, 3.8], [7.4, 8.6]]) hueco(S, a, b, -L2 - 0.06, 62)
  for (const [a, b] of [[-7, -5.8], [-0.6, 0.6], [5.8, 7]]) hueco(N, a, b, -L2 - 0.06, 76)
  // Terrazas del sur y cubos de elevadores.
  caja(S, -6, 5, -15.6, -12.4, 65.6, 69, 'vidrio', 'azotea'); caja(S, -4.6, 1, -1.2, 2.6, 74.4, 79, 'concreto', 'azotea'); caja(S, 1.4, 5, -5.8, -1.9, 71.4, 78.6, 'concreto', 'azotea')

  // Nivel abierto con columnas entre la torre y el basamento.
  caja(S, -7, 7, -13, 14, D, Y0, 'ladrillo-ocre', null)
  for (const v of detalle ? [-18.6, -9.4, 0, 9.4, 17.8] : []) for (const u of [-10.4, 9.6]) caja(S, u, u + 0.8, v, v + 0.8, D, Y0, 'concreto')
  // Basamento negro de estacionamiento; se trasluce el canto de las losas.
  caja(B, -21, 21, -23.4, 23.4, -1, D - 0.6, 'metal-negro', 'azotea')
  for (const [k, w, d] of [[0, 21, 23.4], [1, 23.4, 21], [2, 21, 23.4], [3, 23.4, 21]]) {
    const M = lugar(0, -0.5, G + 90 * k)
    caja(M, -w, w, -d - 0.15, -d + 0.5, D - 0.9, D + 0.5, 'metal-negro')
    for (const y of detalle ? [5, 8.2, 11.4, 14.6] : []) pano(M, -w + 0.4, w - 0.4, -d - 0.05, y - 0.25, y + 0.25, 'concreto', 0.45)
    if (detalle && k < 2) for (let i = 0; i < 7; i++) pano(M, -w + 1 + i * (2 * w - 2) / 7, -w - 0.6 + (i + 1) * (2 * w - 2) / 7, -d - 0.05, 0.3, 4, 'vidrio', 1.7)
    if (detalle) for (let i = 1; i < 12; i++) { const u = -w + 2 * w * i / 12; pano(M, u - 0.09, u + 0.09, -d - 0.1, 5, D - 1, 'concreto', 0.3) }
  }
  // Fachada antigua, verde, conservada al pie sobre Serafín Peña.
  const calle = lugar(0, -0.5, G + 90)
  caja(calle, -23.4, -8, -22.3, -20.9, -1, 5.6, 'aplanado-verde', 'concreto'); caja(calle, -23.5, -7.9, -22.5, -20.9, 5, 5.7, 'azotea')
  if (detalle) for (let i = 0; i < 5; i++) pano(calle, -22 + i * 2.9, -20.8 + i * 2.9, -22.35, 0, 3.6, 'madera')
  // Alberca de la esquina suroriente.
  f.cara([[8, -22.4], [19.5, -22.4], [19.5, -13.6], [14.5, -16]].map(([u, v]) => B.at(u, D - 0.5, v)), 'vidrio-alberca')
  return f
}
