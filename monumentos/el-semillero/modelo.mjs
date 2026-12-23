// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, ESTIMADA } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#dfe2e3'], 'muro-turquesa': [1, '#2a9cb0'], 'muro-lima': [2, '#97ad3c'], 'muro-naranja': [3, '#b0622f'], 'muro-pizarra': [4, '#48677b'], 'muro-salvia': [5, '#5f927d'], vidrio: [6, '#2b3239'], 'aplanado-gris': [7, '#b1b2b8'] }
const H = 69.5, G = 14.75
export const ficha = {
  name: 'El Semillero', center: [-100.3253, 25.6713], height_m: H, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[12.3, -18.9, 13], [0.2, 0.4, 5]], vista: { zoom: 17.3, rumbo: 128, inclinacion: 64 } },
}
// Dos torres pegadas: la primera de 22.8 x 35 m sobre su basamento, y El Semillero 2, angosta, en su costado poniente.
const Y0 = 16.4, Y1 = 66, N = 16, P = (64.6 - Y0) / N, L2 = 17.5, O = 11.4
export function construir(detalle) {
  const f = new Forma(PANELES), lados = (e, n) => [0, 1, 2, 3].map((k) => lugar(e, n, G + 90 * k)), [S, W, B, E] = lados(13.2, -15.4)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  /** Columna de ventanas con una losa clara por piso. */
  const ventanas = (M, u0, u1, v, y0 = Y0 + 0.3, y1 = 64.5, piso = P, panel = 'blanco') => { pano(M, u0, u1, v, y0, y1, 'vidrio'); for (let y = y0 + piso; detalle && y < y1 - 0.5; y += piso) pano(M, u0, u1, v - 0.05, y - 0.5, y + 0.35, panel, 0.96) }
  /** Tableros de color de dos pisos, de arriba abajo. */
  const tableros = (M, u0, u1, v, y1, lista, alto = 2 * P) => lista.forEach(([p, tinte = 1, raya], i) => {
    const b = y1 - i * alto; pano(M, u0, u1, v, b - alto + 0.55, b, p, tinte)
    if (raya && detalle) pano(M, u0 + (u1 - u0) * raya, u0 + (u1 - u0) * raya + 0.6, v - 0.05, b - alto + 0.8, b - 0.3, 'vidrio')
  })

  // ---- Torre principal: marco blanco con tableros de colores; la esquina norponiente vuela arriba, en turquesa.
  caja(S, -O, O, -L2, 15.4, Y0 - 1, Y1, 'blanco', 'aplanado-gris'); caja(S, -O, O, 15.4, L2, 56.4, Y1, 'blanco', 'aplanado-gris')
  pano(W, -L2, -10.4, -O - 0.08, 56.4, 64.6, 'muro-turquesa'); pano(B, 2.5, O, -L2 - 0.08, 56.4, 64.6, 'muro-turquesa')
  const v = -O - 0.08, corte = 64.6 - 5.6 * P
  pano(W, -14.2, -10.4, v, Y0 + 0.3, 56.2, 'muro-lima', 0.85)
  pano(W, -10, -3.6, v, Y0 + 0.3, 64.6, 'muro-naranja'); if (detalle) for (let k = 0; k < N; k++) pano(W, -9.8, -9.3, v - 0.05, 62 - k * P, 64 - k * P, 'vidrio')
  ventanas(W, -2.9, -0.5, v); pano(W, -0.3, 5, v, Y0 + 0.3, 64.6, 'muro-pizarra'); ventanas(W, 5.2, 7.4, v)
  pano(W, 8.2, 12.5, v, corte + 0.55, 64.6, 'vidrio'); pano(W, 13.4, 17.2, v, corte + 0.55, 64.6, 'muro-lima')
  const baja = (corte - Y0) / 5
  tableros(W, 8.2, 12.5, v, corte, [['muro-salvia'], ['muro-lima'], ['muro-naranja'], ['vidrio'], ['muro-salvia']], baja)
  tableros(W, 13.4, 17.2, v, corte, [['muro-naranja', 1, 0.2], ['vidrio'], ['muro-salvia', 1, 0.3], ['muro-lima', 0.75, 0.3], ['muro-lima', 1, 0.3]], baja)
  // Frente sur: tableros a los lados y balcones al centro.
  const s = -L2 - 0.08
  pano(S, -O + 0.3, O - 0.3, s, 60.6, 64.6, 'muro-turquesa')
  tableros(S, 5, O - 0.4, s, 60.2, [['muro-salvia', 0.8, 0.55], ['muro-lima', 1, 0.4], ['muro-naranja', 1.1, 0.4], ['muro-salvia', 0.75, 0.5], ['muro-salvia', 1.1, 0.4], ['muro-lima', 1, 0.4], ['muro-lima', 0.8, 0.4]])
  tableros(S, -O + 0.4, -5, s, 60.2, [['muro-lima', 1, 0.5], ['muro-salvia', 1, 0.4], ['muro-pizarra', 1, 0.5], ['muro-lima', 0.8, 0.4], ['muro-naranja', 1, 0.5], ['muro-salvia', 0.8, 0.4], ['muro-lima', 1, 0.5]])
  ventanas(S, -4.4, 4.4, s, Y0 + 0.3, 60.2)
  // Oriente y norte: no hay foto de cerca; muro claro con columnas de ventanas.
  for (const u of detalle ? [-15.6, -9.6, -3, 2.4, 8.4, 13.4] : [-12, 2, 11]) ventanas(E, u, u + 2.2, v)
  for (const u of detalle ? [-8.6, -2.6, 4.4] : [-4, 4]) { ventanas(B, u, u + 2.2, -15.48, Y0 + 0.3, 56.2); if (u < 2) ventanas(B, u, u + 2.2, -L2 - 0.08, 56.6, 64.4) }
  // Azotea: pretil, cubo de elevadores, cubiertas y equipos.
  for (const [a, b, c, d] of [[-O, O, -L2, -L2 + 0.35], [-O, O, L2 - 0.35, L2], [-O, -O + 0.35, -L2, L2], [O - 0.35, O, -L2, L2]].slice(0, detalle ? 4 : 0)) caja(S, a, b, c, d, Y1, Y1 + 1.1)
  caja(S, -4.4, 1.4, 2.4, 8, Y1, H, 'blanco'); caja(S, -6.5, 1, -9, -1.4, 68, 68.4, 'blanco')
  if (detalle) { caja(S, -5.6, 0, -8, -2.4, Y1, 68, 'vidrio', null); caja(S, 2.6, 8, 10, 15, Y1, 67.6, 'aplanado-gris'); for (const q of [-13.6, -0.6]) caja(S, -8.6, -7.4, q, q + 1.2, Y1, 68.2, 'muro-turquesa') }

  // ---- Basamento de estacionamiento: celosía color barro entre marcos.
  caja(S, -O, O, -35.5, 21.2, -1, Y0 - 1, 'blanco', 'aplanado-gris'); caja(S, -O - 0.12, O + 0.12, -L2 - 0.12, 15.5, Y0 - 1, Y0 + 0.1, 'blanco')
  for (const [M, a, b, d] of [[W, -2.4, 35.2, O], [E, -35.2, 20.9, O], [S, -11.1, 11.1, 35.5], [B, -11.1, 11.1, 21.2]]) {
    const n = Math.round((b - a) / 5.6), w = (b - a) / n
    if (!detalle) { pano(M, a, b, -d - 0.05, 3.6, Y0 - 1.8, 'muro-naranja', 0.42); continue }
    for (let i = 0; i < n; i++) { pano(M, a + i * w + 0.2, a + (i + 1) * w - 0.2, -d - 0.05, 3.6, Y0 - 1.8, 'muro-naranja', 0.42); pano(M, a + i * w + 0.2, a + (i + 1) * w - 0.2, -d - 0.05, 0.2, 3, 'vidrio') }
    for (const y of [6.6, 9.4, 12.2]) pano(M, a, b, -d - 0.1, y - 0.18, y + 0.18, 'vidrio')
  }

  // ---- El Semillero 2: 10.3 x 18.5 m, retícula blanca con vidrio verde, paños grises y tres franjas oscuras.
  const [s2, w2, n2] = lados(0.2, 0.35), a = 5.15, l = 9.25, T = 45, F = 48, g = -a - 0.06, p2 = 3.1, piso = (k) => T - k * p2
  caja(s2, -a, a, -l, l, -1, T, 'blanco', 'aplanado-gris')
  pano(w2, -l + 0.2, l - 0.2, g, piso(13), T, 'muro-salvia'); pano(w2, 0.9, 5, g - 0.03, 0.4, T, 'vidrio')
  pano(w2, -l + 0.2, -5.8, g - 0.05, piso(2), piso(0), 'aplanado-gris'); pano(w2, -l + 0.2, -2.9, g - 0.05, piso(7), piso(3), 'aplanado-gris'); pano(w2, 6.4, l - 0.2, g - 0.05, piso(8), piso(4), 'aplanado-gris')
  pano(w2, -l + 0.2, l - 0.2, g, 0.2, piso(13) - 0.3, 'vidrio')
  if (detalle) {
    for (let k = 0; k <= 13; k++) pano(w2, -l, l, g - 0.09, piso(k) - 0.14, piso(k) + 0.14, 'blanco')
    for (let i = 0; i <= 12; i++) { const u = -l + 2 * l * i / 12; pano(w2, u - 0.1, u + 0.1, g - 0.1, 0, T, 'blanco') }
  }
  // Costados: aplanado gris con ventanas chicas.
  for (const M of [n2, s2]) { pano(M, -a + 0.2, a - 0.2, -l - 0.05, 3, T, 'aplanado-gris'); for (const u of [-3.6, 1.4]) ventanas(M, u, u + 1.6, -l - 0.1, 4.6, T - 0.4, p2, 'aplanado-gris') }
  // Terraza con marco abierto, cubierta y cubo verde de elevador.
  for (const [u0, u1, v0, v1] of [[-a, a, -l, -l + 0.3], [-a, a, l - 0.3, l], [-a, -a + 0.3, -l, l]]) { caja(s2, u0, u1, v0, v1, F - 0.35, F); if (detalle) caja(s2, u0, u1, v0, v1, T, T + 1, 'blanco') }
  for (let i = 0; i <= (detalle ? 6 : 2); i++) { const q = -l + (2 * l - 0.3) * i / (detalle ? 6 : 2); caja(s2, -a, -a + 0.3, q, q + 0.3, T, F - 0.35) }
  caja(s2, 0.4, a - 0.2, -5.6, -1.8, T, 51.6, 'muro-salvia', 'aplanado-gris'); caja(s2, -2.6, 3.6, 0.4, 7.4, 47.2, 47.5, 'blanco')
  if (detalle) caja(s2, -0.4, 3.2, 1, 6.8, T, 47.2, 'aplanado-gris')
  return f
}
