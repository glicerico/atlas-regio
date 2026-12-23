// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, solido } from '../piezas.mjs'

export const PANELES = { metal: [0, '#5b5956'], aplanado: [1, '#d6cfc3'], blanco: [2, '#e9e8e4'], piedra: [3, '#494541'], vidrio: [4, '#54707d'], ventana: [5, '#4d5a62'], luz: [6, '#f0e6cf'], azotea: [7, '#a7a39b'] }
export const ficha = {
  name: 'Puntacero', center: [-100.29039, 25.67649], height_m: 128.5,
  height_source: 'https://www.skyscrapercenter.com/building/puntacero/42195',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[0, 0.5, 20]], vista: { zoom: 16.4, rumbo: -38, inclinacion: 66 } },
}
// u corre al norte por Avenida Fundidora desde la esquina sureste, v entra hacia el poniente.
const L = lugar(13.8, -65.6, -83.08)
const PLANTA = [[0, 0], [114.5, 0], [114.8, 53], [81.1, 49.8], [-2, 24.4]]
const BASE = 29.2, HOTEL = 65.5, CAJA = 39, OFI = 73.3, DEPTOS = 114.5, TECHO = 123 // cambios de cuerpo

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  // Paño sobre un lado: E (oriente), N, O o S; `d` es la posición del plano y a < b sobre el otro eje.
  const pano = (k, a, b, d, y0, y1, p, t = 1) => {
    const [q, r] = { E: [[a, d], [b, d]], N: [[d, a], [d, b]], O: [[b, d], [a, d]], S: [[d, b], [d, a]] }[k]
    f.cara([L.at(q[0], y0, q[1]), L.at(r[0], y0, r[1]), L.at(r[0], y1, r[1]), L.at(q[0], y1, q[1])], p, t)
  }
  const planta = (q) => q.map(([u, v]) => L.pt(u, v))

  // Basamento comercial: tres niveles de cristal remetidos entre losas, cuarto nivel sólo bajo el hotel.
  solido(f, planta([[0.6, 2.2], [114, 2.2], [114.3, 52.4], [81.1, 49.2], [-1.4, 23.8]]), -1, 21, 'ventana', null)
  for (const y of detalle ? [6.3, 13.3, 20.2] : [6.3, 13.3]) solido(f, planta(PLANTA), y, y + (detalle ? 0.9 : 1.1), 'metal', y > 20 ? 'azotea' : 'metal')
  if (!detalle) solido(f, planta(PLANTA), 20, 21.1, 'metal', null)
  pano('N', 0.2, 52.6, 114.75, -1, 21, 'aplanado'); for (const y of detalle ? [2, 9, 16] : [9]) for (let v = 6; v < 50; v += detalle ? 9 : 18) pano('N', v, v + (detalle ? 5 : 12), 114.85, y, y + 3.6, 'ventana')
  solido(f, planta([[-1.7, 24.3], [81.1, 49.7], [114.8, 52.9], [114.8, 50], [81, 46], [-1.7, 21]].reverse()), -1, 21, 'aplanado', null)
  if (detalle) {
    for (let u = 26; u < 113; u += 8.2) caja(u - 0.45, u + 0.45, 0.6, 1.5, -1, 20.2, 'metal', null)
    for (const y of [7.2, 14.2]) pano('E', 19, 114, 0.1, y, y + 1.1, 'vidrio', 1.3)
  }
  // Bajo el hotel: fajas blancas y de cristal que dan vuelta a la esquina sur.
  caja(0.2, 18, 0.1, 13.5, -1, BASE, 'vidrio'); caja(18, 54.4, 2.2, 18, 21, BASE, 'ventana'); caja(-1.4, 54.4, 18, 28, 21, BASE, 'aplanado')
  for (const y of [11, 18.5, 26]) caja(-0.2, 18.2, -0.25, 14, y, y + 3.2, 'blanco', 'blanco')
  caja(-0.1, 18.2, -0.2, 14, 4.2, 5.6, 'metal'); caja(18, 54.4, 0, 3, 26.6, BASE, 'metal')
  caja(18.4, 19, -1.6, 1.6, 2, 26, 'metal', 'metal'); if (detalle) for (let i = 0; i < 9; i++) pano('S', -1.1, 0.7, 18.35, 5 + i * 2.05, 6.3 + i * 2.05, 'luz')

  // Hotel: dos paños claros con ventanas y un marco oscuro al centro.
  caja(1.2, 42.4, 0, 16, BASE, HOTEL, 'aplanado'); caja(9.4, 26, -0.9, 6, 28.1, HOTEL + 1.4, 'metal')
  const PH = 3.02
  for (let k = 0; k < 12; k++) {
    const y = BASE + 0.9 + k * PH
    if (detalle) {
      for (const u of [3.1, 7.1, 28, 32.1, 36.2, 40.2]) { pano('E', u - 0.62, u + 0.62, -0.06, y, y + 1.9, 'ventana'); pano('O', u - 0.62, u + 0.62, 16.06, y, y + 1.9, 'ventana') }
      pano('E', 10.9, 24.5, -0.96, y - 0.1, y + 1.95, 'aplanado', 0.95); for (const u of [11.7, 15.7, 19.7, 23.7]) pano('E', u - 0.65, u + 0.65, -1.02, y, y + 1.9, 'ventana')
      for (let u = 11.7; u < 25; u += 4) pano('O', u - 0.62, u + 0.62, 16.06, y, y + 1.9, 'ventana')
    } else pano('E', 10.9, 24.5, -0.96, y - 0.1, y + 1.7, 'ventana', 1.5)
  }
  if (!detalle) for (const u of [3.1, 7.1, 28, 32.1, 36.2, 40.2]) { pano('E', u - 0.5, u + 0.5, -0.06, BASE + 1, HOTEL - 1, 'ventana', 1.5); if (u > 30 && u < 40) pano('O', u - 0.5, u + 0.5, 16.06, BASE + 1, HOTEL - 1, 'ventana', 1.5) }
  // Torre de servicios al sur, con pantalla y mirador volado.
  caja(-0.4, 9, 13.2, 24.3, -1, HOTEL + 1.8, 'metal'); detalle ? caja(-1.1, -0.4, 14.6, 22.4, 34, 60, 'ventana', 'metal') : pano('S', 14.6, 22.4, -0.5, 34, 60, 'ventana')
  caja(-6.4, -0.4, 14.4, 23.4, 29.6, 30.5, 'metal', 'azotea')
  pano('S', 15.8, 22.4, -0.46, 1, 29.4, 'ventana'); for (const y of [4, 11, 18.5, 26]) pano('S', 15.8, 22.4, -0.55, y, y + 3.2, 'blanco')
  for (let k = 0; k < 12; k += detalle ? 1 : 12) pano('S', 11.4, 13.2, 1.1, BASE + 1 + k * PH, BASE + 1 + k * PH + (detalle ? 2 : 34), 'ventana')
  if (detalle) { pano('S', 14.4, 23.4, -6.42, 30.5, 31.6, 'vidrio', 1.3); pano('O', -6.4, -0.4, 23.42, 30.5, 31.6, 'vidrio', 1.3); pano('E', -6.4, -0.4, 14.38, 30.5, 31.6, 'vidrio', 1.3); for (let v = 15; v < 23; v += 2.4) pano('S', v, v + 1.3, -0.45, 62, 64, 'luz') }

  // Torre: costados oscuros al oriente y poniente, caras blancas al norte y sur.
  const A = 42.4, B = 65.4, F = 27
  caja(A, B, 0, F, BASE, DEPTOS, 'metal', null); caja(50.6, 57, -0.15, F + 0.15, CAJA - 1, OFI, 'vidrio', null); caja(50.6, 57, -0.15, F + 0.15, OFI, DEPTOS, 'blanco', null)
  const PA = (DEPTOS - OFI) / 13, PO = (OFI - CAJA + 2) / 9
  for (const [k, d] of [['E', 0], ['O', F]]) {
    const s = k === 'E' ? -1 : 1
    if (!detalle) pano(k, 51.8, 54.2, d + s * 0.22, OFI + 0.4, DEPTOS - 1, 'ventana', 1.4)
    if (!detalle && k === 'O') for (const u of [43.7, 58.3]) pano(k, u + 0.5, u + 5.4, d + 0.07, CAJA, DEPTOS - 1, 'ventana', 1.2)
    for (let i = 0; i < 22 && (detalle || k === 'E'); i += detalle || i > 8 ? 1 : 2) {
      const y = i < 9 ? CAJA - 2 + i * PO + 1.3 : OFI + (i - 9) * PA + 0.95, h = i < 9 ? 1.45 : 1.3
      for (const u of [43.7, 58.3]) {
        pano(k, u, u + 5.9, d + s * 0.07, y, y + h, i < 9 ? 'ventana' : 'blanco', i < 9 ? 1.5 : 1)
        if (detalle && i >= 9) for (const w of [0.15, 4.5]) pano(k, u + w, u + w + 1.25, d + s * 0.12, y + 0.1, y + h - 0.1, 'ventana')
      }
      if (i >= 9 && detalle) { pano(k, 51.6, 53.2, d + s * 0.22, y - 0.5, y + 1.7, 'ventana'); pano(k, 53.5, 54.5, d + s * 0.22, y - 0.5, y + 1.7, 'metal', 0.7); pano(k, 55, 56.3, d + s * 0.22, y + 0.3, y + 1.6, 'ventana') }
      else if (detalle) pano(k, 50.6, 57, d + s * 0.3, y + 2.1, y + 2.4, 'blanco')
    }
  }
  for (const [k, d, s, y0] of [['S', A, -1, HOTEL], ['N', B, 1, 67]]) {
    pano(k, -0.2, F + 0.2, d + s * 0.35, y0, DEPTOS, 'blanco'); pano('E', Math.min(d, d + s * 0.35), Math.max(d, d + s * 0.35), -0.2, y0, DEPTOS, 'blanco'); pano('O', Math.min(d, d + s * 0.35), Math.max(d, d + s * 0.35), F + 0.2, y0, DEPTOS, 'blanco')
    if (!detalle) for (const [v, w] of [[3.4, 2.8], [11.6, 1.8], [20.4, 3]]) pano(k, v, v + w, d + s * 0.42, y0 + 1, DEPTOS - 0.6, 'ventana', 1.7)
    for (let i = k === 'S' ? -2 : -1; detalle && i < 13; i++) {
      const y = OFI + i * PA; if (y < y0) continue
      for (const [v, w] of [[3.2, 3.6], [11.5, 2.2], [20.2, 3.8]]) { pano(k, v, v + w, d + s * 0.42, y + 0.35, y + 2.7, 'ventana'); pano(k, v - 0.2, v + w + 0.2, d + s * 0.7, y + 0.2, y + 1.25, 'vidrio', 1.4); pano(k, v + w + 1.1, v + w + 2, d + s * 0.42, y + 1.2, y + 2.4, 'ventana') }
    }
  }
  // Coronamiento de dos niveles bajo una losa gruesa volada.
  caja(A, B, 0, F, DEPTOS, 121, 'metal', null)
  for (const [y, h] of detalle ? [[DEPTOS + 0.5, 2.3], [DEPTOS + 3.7, 2.5]] : [[DEPTOS + 0.8, 5.2]]) {
    for (const [k, d] of [['E', -0.08], ['O', F + 0.08]]) { pano(k, 43, 49.4, d, y, y + h, 'vidrio'); pano(k, 50.4, 54, d, y, y + h, 'ventana'); pano(k, 58.6, 64, d, y, y + h, 'ventana') }
    for (const [k, d] of [['S', A - 0.08], ['N', B + 0.08]]) { pano(k, 0.8, 6, d, y, y + h, 'vidrio'); pano(k, 9, 13, d, y, y + h, 'ventana'); pano(k, 18, 25.6, d, y, y + h, 'vidrio') }
  }
  caja(A - 0.9, B + 0.9, -0.9, F + 0.9, 121, TECHO, 'metal'); caja(49, 59, 8, 20, TECHO, 128.5, 'metal'); if (detalle) for (const v of [3, 22.5]) caja(46, 50, v, v + 3, TECHO, TECHO + 1.8, 'aplanado')

  // Oficinas de cristal al norte de la torre, con terraza arriba.
  caja(B, 79.6, 0.8, 28, CAJA - 1, 66.7, 'vidrio')
  for (let k = 0; k <= 7; k += detalle ? 1 : 2) { const y = CAJA + 0.4 + k * 4.05; if (detalle) caja(B, 79.9, 0.5, 28.3, y - 1.2, y - 0.9, 'blanco', 'blanco'); else { pano('E', B, 79.7, 0.7, y - 1.2, y - 0.8, 'blanco'); pano('N', 0.7, 28, 79.7, y - 1.2, y - 0.8, 'blanco') } }
  if (detalle) { for (let v = 3.8; v < 28; v += 3) pano('N', v, v + 0.12, 79.72, CAJA, 66.5, 'blanco'); for (let u = 68; u < 79; u += 2.8) pano('E', u, u + 0.12, 0.68, CAJA, 66.5, 'blanco') }

  // Gran caja oscura del cine, con líneas de luz y pantalla.
  solido(f, planta([[54.4, -0.4], [114.9, -0.4], [115.2, 53.2], [81.1, 50], [54.4, 41.7]]), 21, CAJA, 'piedra', null)
  solido(f, planta([[55, 0.2], [114.3, 0.2], [114.6, 52.6], [81.1, 49.4], [55, 41.2]]), CAJA - 1.2, CAJA - 1, 'azotea')
  detalle ? caja(91, 105, -1, -0.4, 27.2, 37.8, 'ventana', 'metal') : pano('E', 91, 105, -0.5, 27.2, 37.8, 'ventana')
  const lineas = [[56, 29.5, 5], [58, 37.6, 4], [61, 24.6, 9], [63.5, 35.9, 6], [66, 31.6, 5.5], [70, 27.4, 8], [73, 36.2, 5], [77, 32.6, 9], [80, 23.4, 7], [82, 29, 9], [84, 35.3, 6.5], [107, 36.2, 5.5], [108, 33.2, 4.5], [106, 28.6, 6], [92, 24.4, 9], [103, 22.8, 9]]
  for (const [u, y, w] of detalle ? lineas : lineas.filter((_, i) => i % 3 === 0)) pano('E', u, u + w, -0.48, y, y + (detalle ? 0.4 : 0.6), 'luz')
  if (detalle) for (const [v, y, w] of [[3, 25, 6], [6, 35, 7], [14, 30, 5], [20, 36.5, 6], [24, 26, 8], [33, 32, 7], [39, 24, 6], [44, 35.5, 5]]) pano('N', v, v + w, 115.15, y, y + 0.4, 'luz')
  // Pabellón y jardineras en la azotea de la caja.
  if (detalle) caja(84, 95, 13, 27, CAJA - 1, CAJA + 3.4, 'metal', null); caja(82.8, 96.2, 11.8, 28.2, CAJA + 3.4, CAJA + 4, 'aplanado')
  if (detalle) caja(20, 40, 18, 26, BASE, BASE + 2.2, 'aplanado')
  return f
}
