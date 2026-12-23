// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, ESTIMADA } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#e6e6e4'], 'muro-oliva': [1, '#676b5c'], vidrio: [2, '#343d46'], 'muro-salmon': [3, '#c27d69'], concreto: [4, '#aeaeaa'], sombra: [5, '#2c3034'], azotea: [6, '#c4c1b9'] }
const H = 71, G = 10.8
export const ficha = {
  name: 'Kyo Midtown', center: [-100.3236, 25.66814], height_m: H, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-0.3, -0.3, 14]], vista: { zoom: 17.4, rumbo: 292, inclinacion: 66 } },
}
// Torre de 26 x 41.8 m sobre un estacionamiento de 26 x 53.6 m que sobresale al sur. Alturas: satélite y 21 niveles.
const B = 21.5, Y0 = 23.4, N = 14, P = 3.1, Y1 = Y0 + N * P
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-0.3, -0.3, G)
  const [ce, cn] = [0.8, 5.5], [S, W, , E] = [0, 1, 2, 3].map((k) => lugar(ce, cn, G + 90 * k)), norte = lugar(ce, cn, G + 180)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  const y = (k) => Y1 - k * P
  /** Columna de ventanas de los pisos a a b (contados desde arriba), con antepecho gris en cada piso. */
  const ventanas = (M, u0, u1, v, a, b) => {
    pano(M, u0, u1, v - 0.05, y(b) + 0.15, y(a) - 0.35, 'vidrio')
    if (detalle) for (let k = a; k < b; k++) pano(M, u0, u1, v - 0.1, y(k + 1) - (k + 1 < b ? 0.3 : -0.15), y(k + 1) + 0.75, 'concreto', 0.72)
  }
  /** Marco salmón de dos pisos que sobresale con un balcón. */
  const marco = (M, u0, u1, v, a) => {
    const y1 = y(a) + 0.2, y0 = y(a + 2) + 0.1, g = 0.45, s = 1.25
    if (!detalle) { pano(M, u0, u1, v - 0.15, y0, y1, 'muro-salmon'); pano(M, u0 + g, u1 - g, v - 0.2, y0 + g, y1 - g, 'sombra'); return }
    for (const [p, q] of [[u0, u0 + g], [u1 - g, u1]]) caja(M, p, q, v - s, v, y0, y1, 'muro-salmon')
    for (const [p, q] of [[y0, y0 + g], [y1 - g, y1]]) caja(M, u0 + g, u1 - g, v - s, v, p, q, 'muro-salmon')
    pano(M, u0 + g, u1 - g, v - 0.15, y0 + g, y1 - g, 'sombra')
    pano(M, u0 + g, u0 + g + 1.4, v - 0.2, y0 + g, y1 - g, 'vidrio')
  }
  // Tablero blanco con dos columnas de ventanas que se abren y se cierran; `e` es la orilla y `d` el sentido hacia el centro.
  const tablero = (M, e, d, v) => {
    for (const [a, b, p, q] of [[0, 4, [3.9, 5.3], [8.5, 10.5]], [4, 7, [5.3, 6.6], [7.3, 9.3]], [7, 10, [3.5, 4.9], [8.4, 10.5]], [10, 14, [5, 6.4], [7.1, 9.2]]])
      for (const [r, s] of [p, q]) ventanas(M, Math.min(e + d * r, e + d * s), Math.max(e + d * r, e + d * s), v, a, b)
  }

  // Cuerpo: dos alas unidas por un núcleo; el oriente tiene una hendidura al centro y el poniente un remetimiento ancho.
  const O = 13, hl = 20.9, nz = 1.8, fr = 11.3
  caja(S, -O, 11.8, -hl, -nz - 7.8 - 1.2, Y0, Y1, 'blanco', 'azotea'); caja(S, -O, 11.8, nz + 7.8 + 1.2, hl, Y0, Y1, 'blanco', 'azotea')
  caja(S, -7, 11.8, -nz - 9, -nz, Y0, Y1, 'blanco', 'azotea'); caja(S, -7, 11.8, nz, nz + 9, Y0, Y1, 'blanco', 'azotea')
  caja(S, -7, 5.5, -nz, nz, Y0, Y1 + 2.4, 'blanco', 'azotea')
  for (const d of [-1, 1]) {
    // Tableros blancos del oriente, un metro por delante del fondo oliva.
    caja(S, 11.8, O, ...(d < 0 ? [-hl, -hl + fr] : [hl - fr, hl]), Y0, Y1); tablero(E, d * hl, -d, -O)
    const [a, b] = d < 0 ? [-nz - 7.8, -nz] : [nz, nz + 7.8], m = (a + b) / 2, v = -11.8
    pano(E, a, b, v - 0.04, Y0, Y1, 'muro-oliva')
    const cajas = d < 0 ? [[1, 1], [4, 0], [7, 1], [10, 0]] : [[2, 1], [5, 0], [8, 1], [11, 0]]
    cajas.forEach(([piso, der]) => marco(E, der ? m : a, der ? b : m, v, piso))
    // Ventanas de los pisos que dejan libres los marcos.
    for (const lado of [0, 1]) {
      const [u0, u1] = lado ? [m + 0.9, m + 2.8] : [a + 1, a + 2.9], libres = cajas.filter((c) => c[1] === lado).map((c) => c[0])
      let k = 0; for (const c of [...libres.sort((x, z) => x - z), N]) { if (c > k) ventanas(E, u0, u1, v - 0.05, k, c); k = c + 2 }
    }
    // Remate: salón alto con losa blanca hacia el centro y marco abierto en las esquinas.
    const [i0, i1] = d < 0 ? [-hl + 7.4, -nz] : [nz, hl - 7.4], [x0, x1] = d < 0 ? [-hl, -hl + 7.4] : [hl - 7.4, hl]
    caja(E, i0, i1, -O + 0.1, -4, H - 0.7, H); caja(E, i0 + 0.3, i1 - 0.3, -O + 0.9, -4.4, Y1, H - 0.7, 'vidrio', null)
    for (const u of detalle ? [i0, m, i1 - 0.4] : []) caja(E, u, u + 0.4, -O + 0.2, -O + 0.95, Y1, H - 0.7)
    caja(E, x0, x1, -O, -O + 0.6, H - 1.3, H - 0.6); const eq = d < 0 ? x0 : x1 - 0.6; caja(E, eq, eq + 0.6, -O, -O + 0.6, Y1, H - 1.3)
    caja(E, eq, eq + 0.6, -O, -4, H - 1.3, H - 0.6)
    // Poniente: alas blancas y fondo oliva remetido.
    const [w0, w1] = d < 0 ? [-hl, -10.8] : [10.8, hl]
    for (const u of [w0 + 2.4, w1 - 4.2]) ventanas(W, u, u + 1.8, -O, 0, N)
  }
  pano(W, -10.8, 10.8, -7.05, Y0, Y1, 'muro-oliva'); for (const u of detalle ? [-9.4, -5.6, 3.6, 7.4] : [-8.6, 6.2]) ventanas(W, u, u + 2.1, -7.1, 0, N)
  // Hendidura: ventanas chicas del núcleo.
  pano(E, -nz, nz, -5.55, Y0, Y1, 'concreto', 0.7); if (detalle) for (let k = 0; k < N; k++) pano(E, -0.4, nz, -5.6, y(k + 1) + 0.8, y(k) - 0.5, 'sombra')
  // Costado sur: blanco con franja oliva y marcos salmón; el norte, más sencillo.
  pano(S, -4.4, 3, -hl - 0.04, Y0, Y1, 'muro-oliva'); for (const [k, a] of [[2, -4.4], [6, -0.9], [10, -4.4]]) marco(S, a, a + 3.9, -hl, k)
  for (const u of detalle ? [-11.4, -8, 4.6, 7.4, 10] : [-10, 7]) ventanas(S, u, u + 1.4, -hl, 0, N)
  if (detalle) ventanas(S, 0.2, 1.8, -hl - 0.05, 0, 6)
  for (const u of detalle ? [-10, -4, 2.4, 8.4] : [-7, 5.4]) ventanas(norte, u, u + 1.6, -hl, 0, N)
  if (detalle) for (const M of [S, norte]) for (const u of [-9, 1.5]) caja(M, u, u + 5, -hl + 4, -hl + 7, Y1, Y1 + 1.6, 'concreto', 'azotea')

  // Losa blanca de arranque y nivel abierto con columnas.
  caja(S, -O - 0.3, O + 0.9, -hl - 0.3, hl + 0.5, B, Y0, 'blanco')
  const X = 26.8, D = 17.2
  caja(S, -8, 6, -15, 15, D, B, 'sombra', null)
  for (const v of detalle ? [-19, -11.2, -3.2, 4.8, 12.8, 18.8] : [-14.2, 18.8]) for (const u of [-12.2, 11.4]) caja(S, u, u + 0.8, v, v + 0.8, D, B, 'concreto')
  // Estacionamiento: losas claras, huecos oscuros y tiras salmón y negras de distinto largo.
  caja(L, -12.4, 12.4, -X + 0.6, X - 0.6, -1, D - 0.4, 'sombra', null); caja(L, -O, O, -X, X, D - 0.7, D, 'concreto', 'azotea')
  for (const y0 of detalle ? [4.2, 7.4, 10.6, 13.8] : [4.2, 10.6]) caja(L, -O, O, -X, X, y0 - 0.3, y0 + 0.3, 'concreto')
  const giros = [0, 1, 2, 3].map((k) => [lugar(-0.3, -0.3, G + 90 * k), k % 2 ? X : O, k % 2 ? O : X])
  giros.forEach(([M, w, d], k) => {
    const n = detalle ? (k % 2 ? 15 : 7) : (k % 2 ? 4 : 2)
    for (let i = 0; i < n; i++) {
      const u = -w + 1 + (2 * w - 3.2) * i / (n - 1), j = (i * 5 + k * 3) % 7, salmon = i % 3 !== 1 || !detalle
      pano(M, u, u + 1.1, -d - 0.2, [4, 10.4, 4, 7.2, 13.6, 4, 7.2][j], [18.6, 18.6, 12, 18.6, 18.6, 15.4, 14.6][j], salmon ? 'muro-salmon' : 'sombra')
    }
    if (detalle) for (const v of [D + 1]) pano(M, -w, w, -d + 0.02, D, v, 'sombra', 1.6)
  })
  // Planta baja: comercio y portal de acceso hacia Juan Aldama.
  for (let i = 0; i < (detalle ? 6 : 0); i++) pano(giros[3][0], -24 + i * 8, -18 + i * 8, -12.55, 0.3, 3.4, 'vidrio', 1.5)
  if (detalle) caja(giros[3][0], -3.2, 3.2, -13.4, -12.4, 0, 3.8, 'muro-salmon')
  return f
}
