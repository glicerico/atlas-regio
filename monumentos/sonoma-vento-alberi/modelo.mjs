// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, P, lugar, torno, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#c9c4ba'], aplanado: [1, '#c2a37f'], blanco: [2, '#e4e0d8'], vidrio: [3, '#5c858c'], vidrio2: [4, '#46565f'], sombra: [5, '#2d3136'], piedra: [6, '#95785f'], azotea: [7, '#bcb7ad'] }
export const ficha = {
  // Dos de las torres del conjunto Sonoma, a los lados de la entrada; comparten modelo porque están casi al mismo nivel.
  name: 'Torres Vento y Alberi (Sonoma)', center: [-100.304714, 25.618149], height_m: 104, height_source: ESTIMADA,
  visor: {
    categoria: 'Torres', alias: ['Torre Vento', 'Torre Alberi'], lista: false, estimada: true, iluminado: false,
    quita: [[9, 9, 7], [84.8, 48.6, 19], [66, 39, 12], [104, 58, 12], [46, 28.8, 13], [23.5, 21.5, 8], [-84.4, -54, 18], [-101, -60, 12], [-66, -39, 12], [-52.2, -24.9, 14], [-134.2, -72.5, 12], [-111, -75.6, 5]],
    vista: { zoom: 16.4, rumbo: 298, inclinacion: 66 },
  },
}
const PISO = 3.5

// Lados de una planta u0..u1 x v0..v1: frente, derecha, fondo, izquierda; siempre de izquierda a derecha para quien mira el muro.
const lados = (L, u0, u1, v0, v1) => { const p = L.pl(u0, u1, v0, v1); return p.map((a, i) => [a, p[(i + 1) % 4]]) }
/** Rectángulo sobre el muro [a, b], de t0 a t1 metros y de y0 a y1, salido `s` metros. */
function paño(f, [a, b], t0, t1, y0, y1, panel, s = 0.08, tinte = 1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, y) => [a[0] + x * t - z * s, y, a[1] + z * t + x * s]
  f.cara([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], panel, tinte)
}
/** Balcón: losa salida del muro y barandal de vidrio. */
function balcon(f, m, t0, t1, y, s, fino, losa = 'concreto') {
  if (!fino) return paño(f, m, t0, t1, y - 0.15, y + 0.9, 'vidrio', s, 1.2)
  const [a, b] = m, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, h, w) => [a[0] + x * t - z * w, h, a[1] + z * t + x * w]
  paño(f, m, t0, t1, y - 0.15, y + 0.25, losa, s); paño(f, m, t0, t1, y + 0.25, y + 1.2, 'vidrio', s, 1.25)
  f.cara([q(t0, y - 0.15, 0), q(t1, y - 0.15, 0), q(t1, y - 0.15, s), q(t0, y - 0.15, s)], losa, 0.6)
  f.cara([q(t0, y + 0.25, s), q(t1, y + 0.25, s), q(t1, y + 0.25, 0), q(t0, y + 0.25, 0)], losa)
  for (const [t, d] of [[t0, 1], [t1, 0]]) { const p = [q(t, y - 0.15, 0), q(t, y - 0.15, s), q(t, y + 1.2, s), q(t, y + 1.2, 0)]; f.cara(d ? p : p.reverse(), 'vidrio', 1.1) }
}

function vento(f, detalle, r) {
  const L = lugar(84, 50.3, -26.6), caja = (u0, u1, v0, v1, y0, y1, p, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const cristal = (m, y0, y1, o = {}) => muro(f, ...m, y0, y1, { r, detalle, piso: PISO, pano: 4.2, vidrio: 'vidrio', losa: 'vidrio2', canto: 0.7, saliente: 0.1, sencilla: true, variacion: 0.3, ...o })
  const B = 7, A = 91, E = 87.5, H = 104
  // Basamento de piedra, plataforma poniente y rampa redonda.
  caja(-30, 30, -11.5, 11.5, -1, B, 'piedra', 'azotea'); f.prisma(P([[29.2, 40.7 + 4.6], [22.4 - 6.6, 34.7 + 3], [25, 16.9], [47.4, 27.9]].map(([e, n]) => [e, n])), -1, 6, 'piedra', 'azotea')
  const [c] = P([[23.5, 21.5]]); torno(f, c, [[10.5, -1], [10.5, 5], [9.8, 5], [9.8, 3.4], [4, 3.4], [4, 9.5], [0, 9.5]], detalle ? 14 : 8, 'piedra')
  paño(f, lados(L, -30, 30, -11.5, 11.5)[1], 2, 21, 1.2, 5.6, 'vidrio2')
  // Cuerpo poniente: vidrio al club, concreto a los lados.
  const [fr, , fo, iz] = lados(L, -21, 4, -7.5, 10)
  cristal(fr, B, A - 1.2)
  for (const [t0, t1] of [[0, 2.5], [3, 5.4], [8.2, 8.8], [18, 18.6]]) paño(f, fr, t0, t1, B, A, 'concreto', 0.3)
  paño(f, fr, 0, 18.6, A - 1.4, A, 'concreto', 0.32); paño(f, fr, 18.6, 20, B, A, 'sombra', 0.12); caja(-1, 4, -8, -7, 0, A, 'concreto')
  paño(f, fo, 0, 25, B, A, 'concreto', 0); paño(f, iz, 0, 17.5, B, A, 'concreto', 0)
  paño(f, iz, 8.2, 9.6, B, A, 'sombra', 0.12)
  tapa(f, L.pl(-21, 4, -7.5, 10), A, 'azotea')
  for (const t of [3, 13]) paño(f, fo, t, t + 5, B + 3, A - 4, 'vidrio2', 0.1)
  if (detalle) for (let y = B + 6; y < A - 5; y += PISO) for (const t of [3, 13]) paño(f, fo, t, t + 5, y, y + 0.8, 'concreto', 0.2)
  // Hoja de concreto que sube hasta el remate, con una ranura por piso.
  caja(-21.7, -20.2, 2.2, 10.7, 0, H, 'concreto')
  if (detalle) for (let k = 0; k < 24; k++) paño(f, lados(L, -21.7, -20.2, 2.2, 10.7)[3], 5.6, 7.6, 10 + k * PISO, 10.6 + k * PISO, 'sombra')
  // Balcones de los pisos bajos.
  for (let k = 0; k < 11; k++) if (detalle || k % 2) balcon(f, fr, 8.6, 19.2, B + 5.6 + k * PISO, 1.5, detalle)
  // Cuerpo oriente, más salido hacia el club.
  const o = lados(L, 4, 19.5, -9.4, 10)
  for (const i of [0, 1, 2]) cristal(o[i], B, E, { pano: i ? 5 : 3.9 })
  paño(f, lados(L, 4, 19.5, -9.4, 10)[3], 17.4, 19.4, B, E, 'sombra', 0); tapa(f, L.pl(4, 19.5, -9.4, 10), E, 'azotea')
  for (const i of [0, 1, 2]) paño(f, o[i], 0, i === 1 ? 19.4 : 15.5, E, E + 1.1, 'vidrio', 0.05, 1.2)
  // Tres cajas blancas apiladas en la cabecera oriente, cada una más salida que la de arriba.
  for (const [y0, y1, s, v0, v1] of [[51, 72.5, 1.4, -7.6, 10], [25.5, 47.5, 2.4, -8.2, 9.8], [B, 22, 3.4, -9, 9.2]]) {
    caja(19, 19.5 + s, v0, v1, y0, y1, 'blanco'); const m = lados(L, 19, 19.5 + s, v0, v1)[1], n = Math.round((y1 - y0 - 1.6) / PISO), h = (y1 - y0 - 1.6) / n
    paño(f, m, 0.8, 6.6, y0 + 0.8, y1 - 0.8, 'vidrio', 0.1)
    if (y0 === B) { paño(f, m, 14.6, 15.8, y0 + 1.5, y1 - 1.5, 'vidrio2', 0.1); continue }
    for (let k = 0; k < n; k++) {
      if (detalle) paño(f, m, 0.8, 6.6, y0 + 0.7 + k * h, y0 + 1.3 + k * h, 'blanco', 0.2)
      if (detalle || k % 2) for (const t of [9.2, 13.6]) paño(f, m, t, t + 1.5, y0 + 1.9 + k * h, y0 + 2.9 + k * h, 'vidrio2', 0.1)
    }
  }
  // Terraza con cubierta, penthouse de vidrio y caja blanca abierta hacia el club.
  caja(8, 19, -7.5, 4, 91.2, 91.7, 'blanco'); caja(8.5, 17.5, -4, 4, E, 91.2, 'vidrio2')
  for (const m of lados(L, -16, 8.5, -6, 2.4)) cristal(m, A, 96, { pano: 3.5 })
  caja(-16.8, 9.2, -6.8, 2.4, 96, 96.6, 'blanco')
  caja(-4, 8.2, 2.2, 10.7, E, H, 'blanco'); caja(-20.2, -4, 9.7, 10.7, A, H, 'blanco'); caja(-20.2, -4, 2.2, 3.2, 102.4, H, 'blanco'); caja(-20.2, -4, 2.2, 9.7, A, 96.8, 'blanco', 'sombra')
  if (detalle) { for (let u = -18.6; u < -4.5; u += 2.4) caja(u, u + 0.6, 3.2, 9.7, 102.6, 103.6, 'concreto'); caja(-18, -13, 5, 8, 96.8, 99.6, 'vidrio') }
}

function alberi(f, detalle, r) {
  const L = lugar(-84.7, -49.4, -31), caja = (u0, u1, v0, v1, y0, y1, p, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const bandas = (m, t0, t1, y0, y1) => {
    paño(f, m, t0, t1, y0, y1, 'vidrio2', 0.08)
    for (let y = y0; y < y1 - 1; y += detalle ? PISO : PISO * 4) paño(f, m, t0, t1, y, y + (detalle ? 0.6 : 0.9), 'blanco', 0.2, 0.85)
  }
  const puntos = (m, ts, y0, y1) => { for (const t of ts) if (detalle) for (let y = y0; y < y1 - 2; y += PISO) paño(f, m, t, t + 1, y + 1, y + 2.3, 'vidrio2', 0.08); else paño(f, m, t, t + 0.8, y0 + 1, y1 - 1, 'vidrio2', 0.08) }
  const Y = 4
  caja(-26.5, 25, -10, 8.5, -1, Y, 'blanco'); caja(-38, -25, -9.5, 8, -1, 11, 'blanco'); paño(f, lados(L, -38, -25, -9.5, 8)[0], 1, 12, 6.5, 9, 'sombra')
  const [c] = P([[-134.2, -72.5]]); torno(f, c, [[11, -1], [11, 9], [10.3, 9], [10.3, 7.6], [4.6, 7.6], [4.6, 0]], detalle ? 16 : 8, 'blanco')
  // Cinco cuerpos de distinta altura, de poniente a oriente.
  caja(-25.5, -20.5, -7.5, 7, Y, 50, 'aplanado'); caja(-20.5, -13.5, -8, 7, Y, 89.7, 'blanco'); caja(-13.5, 2, -9, 7.5, Y, 95, 'aplanado'); caja(2, 16.5, -6.5, 7, Y, 87.6, 'blanco'); caja(16.5, 24, -6, 6.5, Y, 68, 'aplanado')
  caja(-22, -20.4, -4, 5, 69, 89, 'blanco'); caja(16.6, 25, -6.4, 6.2, Y, 21, 'blanco')
  bandas(lados(L, -25.5, -20.5, -7.5, 7)[0], 1.1, 5, Y + 1, 49.5); bandas(lados(L, -20.5, -13.5, -8, 7)[0], 1.4, 7, Y + 1, 89)
  puntos(lados(L, -25.5, -20.5, -7.5, 7)[3], [3, 10], Y + 2, 48); puntos(lados(L, -20.5, -13.5, -8, 7)[3], [3, 10], 51, 68)
  // Losa central ocre con el hueco de los balcones.
  const s = lados(L, -13.5, 2, -9, 7.5); paño(f, s[0], 1.2, 9, Y + 1, 91.5, 'sombra', 0.06)
  for (let y = Y + 2.5; y < 90; y += detalle ? PISO : PISO * 2) balcon(f, s[0], 1, 9.6, y, 1.4, detalle)
  const e = lados(L, 2, 16.5, -6.5, 7); bandas(e[0], 0, 5, Y + 1, 86.6); bandas(e[0], 6.2, 11.6, Y + 1, 86.6)
  for (let k = 0; k < 16; k++) if (![3, 6, 9, 11].includes(k) && (detalle || k % 3 === 0)) balcon(f, e[0], 6.1, 14, Y + 2.5 + k * PISO, 1.3, detalle)
  puntos(e[1], [6, 7], 69, 86)
  const x = lados(L, 16.5, 24, -6, 6.5); bandas(x[0], 0.1, 3.6, 22, 67.4); puntos(x[1], [8], 22, 66); bandas(x[1], 3.4, 5.6, 22, 67)
  puntos(lados(L, 16.6, 25, -6.4, 6.2)[1], [4, 8], Y + 2, 20)
  // Fondo hacia el camino: sin fotos, sólo filas de ventanas.
  puntos(s[2], [3, 11], Y + 2, 92); puntos(e[2], [3, 9], Y + 2, 85); puntos(x[2], [3], Y + 2, 66)
  // Remate: barandales, muro ocre y caja oscura de equipos.
  caja(-13.5, -12.5, -9, 7.5, 95, 96, 'aplanado'); caja(-6, 2, -9, 1, 95, 96, 'aplanado'); caja(-5, 1.4, 2, 7.2, 95, 99, 'sombra'); caja(1.2, 2.2, -1, 7.4, 87, 99.4, 'aplanado')
  for (const [m, l, y] of [[e[0], 14.5, 87.6], [e[1], 13.5, 87.6], [x[0], 7.5, 68], [x[1], 12.5, 68], [lados(L, -25.5, -20.5, -7.5, 7)[0], 5, 50]]) paño(f, m, 0, l, y, y + 1.1, 'vidrio', 0.02, 1.25)
  // Edificio bajo y blanco junto a la caseta.
  const w = P([[-71.7, -28], [-59.9, -43], [-32.1, -22.5], [-45.8, -6.5]]); f.prisma(w, -1, 6, 'blanco', 'azotea')
  const W = lugar(-55.4, -26.6, -36.4), g = lados(W, -14, 10, -7.5, 8)
  f.prisma(W.pl(-14, 10, -7.5, 8), 6, 16.5, 'blanco', 'azotea')
  for (const y of [7, 12]) { paño(f, g[0], 2, 14, y, y + 3.4, 'sombra'); for (const t of [2, 8.5]) paño(f, g[1], t, t + 3.2, y, y + 3.4, 'vidrio2') }
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(28)
  vento(f, detalle, r); alberi(f, detalle, r)
  return f
}
