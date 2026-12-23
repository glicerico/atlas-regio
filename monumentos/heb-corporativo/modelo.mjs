// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, vano } from '../piezas.mjs'

export const PANELES = { piedra: [0, '#e4e1d9'], vidrio: [1, '#66c2ba'], vidrio2: [2, '#2b4c54'], azotea: [3, '#d8d8d4'], metal: [4, '#eef0ee'], sombra: [5, '#3c4146'], 'vidrio-claro': [6, '#b9d3d2'], concreto: [7, '#b3b0a8'] }
export const ficha = {
  name: 'Corporativo H-E-B', center: [-100.3465, 25.6724], height_m: 59, height_source: ESTIMADA, // 10 pisos de oficinas sobre la base; satélite: azotea entre 56 y 59 m
  visor: { categoria: 'Torres', lista: false, alias: ['H-E-B México', 'Corporativo HEB'], estimada: true, iluminado: false, quita: [[-2.1, -2.8, 13]], vista: { zoom: 18, rumbo: 305, inclinacion: 66 } },
}
const PISO = 4.3, B = 11.5, H = 56 // piso, terraza de la base y azotea

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-29.5, -16.3, 15), n = detalle ? 10 : 5, piso = PISO * 10 / n
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  const cara = (a, b, y0, y1, panel, tinte = 1) => { const p = L.pt(...a), q = L.pt(...b); f.cara([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], panel, tinte) }

  // Torre: núcleo de piedra al norte y al poniente, y cristal en franjas al sur y al oriente.
  const O = 3, E = 44.2, S = 12, N = 38, R = 18.3, G = 33 // costados, quiebre de la fachada sur y fin del cristal al oriente
  caja(O + 1, E - 0.3, S + 1.6, N, B - 1, H - 1.4, 'piedra', null)
  caja(O, O + 1.4, S - 1.6, N, B - 1, H, 'piedra')
  // Cada piso: franja clara de vista y franja oscura de antepecho.
  const franjas = (a, b, tono) => { for (let k = 0; k < n; k++) {
    const y = B + k * piso, m = y + piso * 0.6, t = [1, 0.94, 1.05, 0.98, 1.08, 0.9, 1.02, 1.1, 0.96, 1.04][k]
    cara(a, b, y, m, detalle && k === 5 ? 'vidrio2' : 'vidrio', t * tono * (detalle && k === 5 ? 1.7 : 1)); cara(a, b, m, y + piso, 'vidrio2', tono)
  } }
  franjas([O + 1.4, S + 1.5], [R, S + 1.5], 0.95); franjas([R, S], [E, S], 1); franjas([E, S], [E, G], 1); cara([R, S + 1.5], [R, S], B, H - 1.4, 'vidrio2')
  caja(E - 1, E + 0.25, G, N, B - 1, H - 1.4, 'piedra')
  if (detalle) {
    for (let k = 0; k <= n; k++) for (const [a, b] of [[[R, S - 0.05], [E + 0.05, S - 0.05]], [[E + 0.05, S - 0.05], [E + 0.05, G]]]) for (const d of [0, 0.6, 0.8]) { const y = B + (k + d) * piso - 0.09; if (y < H - 1.5) cara(a, b, y, y + 0.18, 'vidrio-claro') }
    for (let i = 0; i <= 13; i++) { const u = R + (E - R) * i / 13; cara([u - 0.08, S - 0.07], [u + 0.08, S - 0.07], B, H - 1.4, 'vidrio-claro') }
    for (let i = 1; i <= 10; i++) { const v = S + (G - S) * i / 10; cara([E + 0.07, v - 0.08], [E + 0.07, v + 0.08], B, H - 1.4, 'vidrio-claro') }
  }
  // Parasoles: vigas claras que salen de la fachada al poniente, la alcanzan en el quiebre y se sostienen con puntales.
  const v = (u) => S - 1.5 + 1.45 * (u - O - 1.4) / (R - O - 1.4)
  for (let k = 0; k < n; k++) {
    const y = B + (k + 0.95) * piso, a = O + 1.4
    f.prisma([[a, v(a)], [R, v(R)], [R, v(R) + 0.5], [a, v(a) + (detalle ? 0.5 : 1.4)]].map(([u, w]) => L.pt(u, w)), y, y + (detalle ? 0.42 : 0.9), 'metal')
    if (!detalle) continue
    for (let i = 0; i < 6; i++) { const u = a + 0.6 + i * 2.2, q = [L.pt(u, v(u) + 0.4), L.pt(u + 0.3, v(u) + 0.4), L.pt(u + 1.5, S + 1.5), L.pt(u + 1.2, S + 1.5)].map(([x, z]) => [x, y + 0.2, z]); f.cara(q, 'metal', 0.9); f.cara([...q].reverse(), 'metal', 0.6) }
    cara([a, S + 1.4], [R, S + 1.4], y - 0.1, y + 0.1, 'vidrio-claro')
  }
  // Losa de azotea volada, equipos y torres de enfriamiento.
  caja(O - 0.2, E + 1.9, S - 1.7, N + 0.4, H - 1.4, H, 'piedra', 'azotea')
  caja(20, 35, 22, 33, H, H + 1.8, 'piedra', 'azotea')
  for (const u of [6.5, 11.5]) { caja(u, u + 3.4, 17, 21, H, H + 2.4, 'metal', 'sombra'); if (detalle) caja(u + 0.6, u + 2.8, 17.8, 20.2, H + 2.4, H + 3, 'metal', 'sombra') }
  if (!detalle) caja(7, 11, 18, 20, H, H + 3, 'metal')

  // Base de piedra: muro bajo con terraza, cubo de entrada al oriente y fondo que sube con la calle.
  caja(0, 26.3, 1.2, S + 2, -1, B - 0.7, 'piedra', 'azotea'); caja(0, 46, S, 40.3, -1, B - 0.7, 'piedra', 'azotea', 0.96)
  caja(29.6, 46, 0, S + 2, -1, B + 1, 'piedra', 'azotea', 1.03); caja(26.3, 29.6, 5.5, S + 2, -1, B + 1, 'concreto', 'azotea')
  caja(0, 26.3, 1.2, 1.6, B - 0.7, B + 0.3, 'piedra')
  // Vestíbulo de cristal: una ranura de toda la altura junto al cubo.
  cara([26.3, 0.5], [29.6, 0.5], 0, B, 'vidrio-claro'); caja(26, 29.8, 0, 6, B, B + 1, 'piedra'); caja(25.9, 26.4, 0.1, 5.5, -1, B, 'vidrio-claro')
  // Rejilla en la esquina suroriente, que da vuelta a la calle.
  for (let i = 0; i < (detalle ? 9 : 1); i++) { const y = 3.6 + i * 0.75, h = detalle ? 0.4 : 6.4; cara([39.6, -0.12], [46.12, -0.12], y, y + h, 'sombra'); cara([46.12, -0.12], [46.12, 6], y, y + h, 'sombra') }
  // Acceso al estacionamiento con pérgola metálica, y rampa al oriente.
  cara([4.5, 1.1], [11, 1.1], 0, 3.6, 'sombra'); cara([11.6, 1.1], [18.2, 1.1], 0, 3, 'concreto', 0.75); cara([18.8, 1.1], [25.6, 1.1], 0, 3, 'concreto', 0.75)
  caja(3.6, 22, -1.2, 1.2, 4.1, 4.4, 'metal')
  if (detalle) for (let i = 0; i < 9; i++) caja(4.2 + i * 2.1, 4.5 + i * 2.1, -1.6, 1.2, 4.4, 4.75, 'metal')
  cara([46.08, 16], [46.08, 30], 0, 4.2, 'sombra')
  if (detalle) { cara([46.08, 32], [46.08, 38], 6, 9, 'sombra', 1.6); caja(29.5, 38, -2.6, 0, -1, 0.5, 'concreto'); for (const u of [5, 9.6, 14.2]) { caja(u, u + 3.6, 5, 8.4, B + 1.7, B + 1.95, 'metal'); caja(u + 1.7, u + 1.9, 6.6, 6.8, B - 0.7, B + 1.7, 'metal') } }
  return f
}
