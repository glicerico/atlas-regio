// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P as plano, lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#d3cabb'], blanco: [1, '#e6e4de'], aplanado: [2, '#8d8379'], vidrio: [3, '#3a5258'], 'vidrio-claro': [4, '#8ea3a6'], lamina: [5, '#3b3a40'], cantera: [6, '#94897b'], azotea: [7, '#cbc6bb'] }
export const ficha = {
  name: 'Torres Foresta, Pietra y Fiori (Sonoma)', center: [-100.3064, 25.6164], height_m: 118.5, height_source: ESTIMADA,
  visor: {
nota: 'La altura es la de Fiori, la más alta de las tres.',     categoria: 'Torres', alias: ['Torre Foresta', 'Torre Pietra', 'Torre Fiori'], lista: false, estimada: true, iluminado: false,
    // Los dos últimos círculos quitan cajas que no existen: la sombra de Foresta sobre la cancha y Fiori en obra.
    quita: [[-39, -8, 17], [-47, 10, 11], [-32, -25, 11], [13, -46, 15], [-6, -36, 10], [34, -56, 10], [77, -82, 15], [56, -70, 9], [96, -96, 10], [-2.6, 18.1, 8], [111, -80, 9]],
    vista: { zoom: 16.4, rumbo: 222, inclinacion: 66 },
  },
}

const lados = (L, u0, u1, v0, v1) => { const p = L.pl(u0, u1, v0, v1); return p.map((a, i) => [a, p[(i + 1) % 4]]) }
/** Rectángulo sobre el muro [a, b], de t0 a t1 metros y de y0 a y1, salido `s` metros. */
function paño(f, [a, b], t0, t1, y0, y1, panel, s = 0.08, tinte = 1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, y) => [a[0] + x * t - z * s, y, a[1] + z * t + x * s]
  f.cara([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], panel, tinte)
}
let fino = true // la versión ligera dibuja losas y pilastras como franjas planas
/** Losa volada de un piso, con su barandal de vidrio si se pide. */
function losa(f, m, t0, t1, y, s, canto, panel, baranda) {
  const [a, b] = m, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, w, h) => [a[0] + x * t - z * w, h, a[1] + z * t + x * w]
  paño(f, m, t0, t1, y - canto, y, panel, s); if (!fino) return
  f.cara([q(t0, 0, y - canto), q(t1, 0, y - canto), q(t1, s, y - canto), q(t0, s, y - canto)], panel, 0.7)
  if (baranda) paño(f, m, t0, t1, y, y + 1, 'vidrio-claro', s - 0.08, 0.95); else f.cara([q(t0, s, y), q(t1, s, y), q(t1, 0, y), q(t0, 0, y)], panel)
}
/** Pilastra o trabe salida del muro. */
function pieza(f, m, t0, t1, y0, y1, s, panel) {
  if (!fino) return paño(f, m, t0, t1, y0, y1, panel, s)
  const [a, b] = m, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, w) => [a[0] + x * t - z * w, a[1] + z * t + x * w]
  f.prisma([q(t0, s), q(t1, s), q(t1, -0.05), q(t0, -0.05)], y0, y1, panel, panel)
}

/** Foresta: dos cuerpos de distinta altura, losas delgadas corridas y azoteas voladas. */
function foresta(f, detalle) {
  const L = lugar(-39.2, -7.9, 255.1), caja = (u0, u1, v0, v1, y0, y1, p, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo), B = 14, H = 3.3
  caja(-26.7, 26.7, -20.2, 20.2, -1, B, 'cantera')
  const pd = lados(L, -26.7, 26.7, -20.2, 20.2)
  for (const i of [0, 1, 3]) { const m = pd[i], l = i ? 40.4 : 53.4; paño(f, m, 0, l, 0, 2.2, 'blanco', 0.06); if (detalle) for (let t = 1.5; t < l - 1; t += 2.7) for (const [y, d] of [[3, 0], [8.4, 1.3]]) paño(f, m, t + d, t + d + 0.45, y, y + 4.6, 'aplanado', 0.07, 0.7) }
  paño(f, pd[0], 3, 15, 0.2, 5, 'lamina', 0.1); caja(-24, -10, -24.5, -20, 5, 5.7, 'blanco', 'blanco')
  for (const [u0, u1, pisos, orillas, izq] of [[-23.4, 2, 18, [[0.9, 11], [12, 21]], true], [4.4, 23.6, 16, [[1.6, 9], [10, 18.9]], false]]) {
    const T = B + 1.4 + pisos * H, l = lados(L, u0, u1, -9.2, 9.2), an = u1 - u0
    caja(u0, u1, -9.2, 9.2, B, T, 'vidrio'); for (const i of [1, 3]) paño(f, l[i], 0, 18.4, B, T, 'concreto', 0.03)
    paño(f, l[izq ? 3 : 1], izq ? 13 : 4.8, izq ? 13.6 : 5.4, B + 3, T - 3, 'vidrio', 0.08); paño(f, l[2], 0, an, B, T, 'concreto', 0.02)
    // Frente: columnas claras, tira blanca junto al hueco y una losa por piso.
    const m = l[0]
    if (izq) { pieza(f, m, 0, 0.9, B, T, 0.7, 'concreto'); pieza(f, m, 11, 12, B, T, 0.9, 'concreto'); paño(f, m, 21, 23.6, B, T, 'blanco', 0.25); pieza(f, m, 23.6, an, B, T + 3.6, 0.9, 'concreto') } else { pieza(f, m, 0, 1.6, B, T + 3.6, 0.9, 'concreto'); pieza(f, m, 9, 10, B, T, 0.9, 'concreto') }
    for (let k = 1; k <= pisos; k += detalle ? 1 : 3) for (const [t0, t1] of orillas) {
      losa(f, m, t0, izq || t0 < 9 ? t1 : an + 0.2, B + 1.4 + k * H - H + 0.2, 0.75, 0.42, 'blanco')
      if (detalle && k % 2) paño(f, m, izq ? t0 + 5 : t0, izq ? t1 : t0 + 5, B + 1.8 + k * H - H, B + 2.7 + k * H - H, 'vidrio-claro', 0.5, 0.75)
    }
    // La esquina de vidrio del cuerpo bajo da vuelta hacia el norte.
    if (!izq) { paño(f, l[1], 0, 4, B, T, 'vidrio', 0.06); if (detalle) for (let k = 0; k < pisos; k++) paño(f, l[1], 0, 4.1, B + 1.2 + k * H, B + 1.6 + k * H, 'blanco', 0.2) } else { paño(f, l[3], 17.4, 18.4, B, T, 'concreto', 0.2) }
    // Fondo: columnas de ventanas entre tableros claros.
    for (const t of [3, an / 2 - 1.5, an - 6]) if (detalle) for (let k = 0; k < pisos; k++) paño(f, l[2], t, t + 3, B + 2 + k * H, B + 3.7 + k * H, 'vidrio', 0.07); else paño(f, l[2], t, t + 2, B + 2, T - 1, 'vidrio', 0.07)
    // Remate: banda blanca, losa volada, piso retirado de concreto y otra losa.
    paño(f, m, izq ? 0 : 0, an, T - 1.3, T, 'blanco', 0.5)
    caja(izq ? u0 - 2.6 : u0 - 0.2, izq ? u1 : u1 + 2.6, -11, 9.4, T, T + 0.45, 'concreto'); caja(izq ? u0 + 5 : u0, izq ? u1 : u1 - 5, -7.4, 8, T + 0.45, T + 3.6, 'cantera')
    caja(izq ? u0 - 1 : u0 - 0.2, izq ? u1 : u1 + 1.6, -10.4, 9.2, T + 3.6, T + 4.1, 'concreto')
    caja((u0 + u1) / 2 - 5, (u0 + u1) / 2 + 5, -4.6, 5, T + 4.1, T + 4.2, 'lamina'); caja((u0 + u1) / 2 - 3, (u0 + u1) / 2 + 2, -2, 4, T + 4.1, T + 5.4, 'blanco')
  }
  caja(2, 4.4, -6, 8, B, B + 1.4 + 16 * H, 'concreto')
}

/** Torre de dos mitades con marcos salidos: cada tramo es [primer piso, último piso, columnas]. */
function marcos(f, L, { U, V, B, n, H, tramos, marco, canto, hueco, detalle }) {
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const T = B + n * H, l = lados(L, -U, U, -V, V), W = 2 * U, w = U - hueco / 2, m = l[0]
  caja(-U, U, -V, V, B, T, 'vidrio')
  for (const i of [1, 3]) { paño(f, l[i], 0, 2 * V, B, T, marco, 0.03); if (detalle) for (let k = 2; k < n; k += 2) paño(f, l[i], 0, 2 * V, B + k * H - 0.06, B + k * H + 0.06, 'lamina', 0.05, 1.5); paño(f, l[i], 2 * V - 4.6, 2 * V - 3.8, B + 2, T - 2, 'lamina', 0.07) }
  paño(f, m, w, w + hueco, B, T, 'lamina', 0.1)
  // Losas con barandal en cada piso, una por mitad.
  for (let k = 0; k < n; k += detalle ? 1 : 4) for (const t of [0, w + hueco]) losa(f, m, t + 0.2, t + w - 0.2, B + k * H + 0.2, 1.1, detalle ? 0.45 : 0.7, canto, detalle)
  for (const [lado, k0, k1, cols] of tramos) {
    const t = lado ? w + hueco : 0, y0 = B + k0 * H, y1 = B + k1 * H, s = 1.5
    pieza(f, m, t, t + 0.7, y0, y1, s, marco); pieza(f, m, t + w - 0.7, t + w, y0, y1, s, marco); pieza(f, m, t + 0.7, t + w - 0.7, y1 - 0.7, y1, s, marco); pieza(f, m, t + 0.7, t + w - 0.7, y0, y0 + 0.6, s, marco)
    for (const [c, a] of cols) pieza(f, m, t + c * w - a / 2, t + c * w + a / 2, y0 + 0.6, y1 - 0.7, s - 0.1, marco)
  }
  // Fondo: dos núcleos salidos y tiras verticales, como se ven desde el aire.
  for (const c of [0.28, 0.76]) { const u = U - c * W; caja(u - 4, u + 4, V, V + 4.6, B, T + 1, marco); paño(f, lados(L, u - 4, u + 4, V, V + 4.6)[2], 3, 4.4, B + 2, T - 1, 'lamina', 0.06) }
  for (const [t0, t1] of [[0, 1.6], [7, 9.4], [W / 2 - 2.4, W / 2 + 2.4], [W - 9, W - 6.6], [W - 1.6, W]]) paño(f, l[2], t0, t1, B, T, marco, 0.12)
  if (detalle) for (let k = 0; k < n; k++) for (const [t0, t1] of [[1.6, 7], [W / 2 + 2.4, W / 2 + 7], [W - 6.6, W - 1.6]]) paño(f, l[2], t0, t1, B + k * H - 0.1, B + k * H + 0.7, canto, 0.3)
  return T
}

export function construir(detalle) {
  const f = new Forma(PANELES); fino = detalle
  foresta(f, detalle)
  // Pietra: marcos color piedra oscura y los mismos quiebres a media altura.
  const P = lugar(17, -41.2, 211.8), F = lugar(77, -80, 215.4), en = (L) => (u0, u1, v0, v1, y0, y1, p, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo), p = en(P), q = en(F)
  f.prisma(plano([[-9, -34], [-38, -64.5], [6.7, -92], [37.4, -61.6]]), -1, 17, 'lamina', 'azotea'); p(26, 38, -6, 24, -1, 15.5, 'aplanado'); p(-26, 26, -6.4, 8.2, -1, 7, 'lamina')
  if (detalle) { const m = lados(P, 26, 38, -6, 24); for (let t = 0.7; t < 11.5; t += 1.4) paño(f, m[0], t, t + 0.5, 1, 14.8, 'lamina', 0.08); for (let t = 1; t < 29; t += 2.8) paño(f, m[1], t, t + 0.9, 1, 14.8, 'lamina', 0.08) }
  p(-13, 14, -13, -6, 5, 5.9, 'blanco', 'blanco'); for (const u of [-12, 11.6]) p(u, u + 1.4, -12, -10.6, 0, 5, 'blanco')
  f.prisma(plano([[-20, -51], [-34, -65.5], [4, -88.5], [18, -74]]), 17, 18.2, 'blanco', 'blanco')
  const T = marcos(f, P, { U: 26.4, V: 8.2, B: 7, n: 28, H: 3.42, marco: 'aplanado', canto: 'concreto', hueco: 1.6, detalle, tramos: [[0, 0, 12, [[0.3, 0.5]]], [0, 12.6, 28, [[0.62, 0.5]]], [1, 0, 11, [[0.7, 0.5]]], [1, 11.6, 25, [[0.27, 0.5]]], [1, 25.4, 28, []]] })
  for (const t of [0.8, 27.8]) paño(f, lados(P, -26.4, 26.4, -8.2, 8.2)[0], t, t + 24.2, T - 3, T - 0.8, 'lamina', 0.5)
  p(-26.4, 26.4, -8.2, 8.2, T, T + 1.1, 'aplanado'); for (let k = 0; k < 6; k++) p(-25 + k * 8.4, -18 + k * 8.4, -7.2, -1.5, T + 1.1, T + 1.7, 'blanco', 'blanco')
  for (const u of [-13, 11]) p(u - 4, u + 4, 1, 7, T + 1.1, T + 3.4, 'aplanado', 'blanco')

  // Fiori: retícula blanca sobre un basamento negro con planta baja de cristal.
  q(-27, 41, -10.5, 8.5, -1, 5.4, 'vidrio'); q(-27, 27, -10.5, 8.5, 5.4, 19, 'lamina'); q(27, 41, -10.5, 8, 5.4, 22.5, 'lamina')
  f.prisma(plano([[52, -64], [26, -86.3], [82.6, -117], [94.5, -101]]), -1, 18.8, 'lamina', 'azotea')
  const b = lados(F, -27, 41, -10.5, 34)[0]
  paño(f, b, 0, 68, 5, 5.8, 'blanco', 0.12); paño(f, b, 53, 68, 0, 5.4, 'blanco', 0.1); for (const t of [0, 9, 18, 27, 36, 45]) paño(f, b, t, t + 0.6, 0, 5.4, 'blanco', 0.12)
  if (detalle) for (const y of [8.8, 12.2, 15.6]) paño(f, b, 0, 54, y, y + 0.25, 'aplanado', 0.06, 0.8)
  pieza(f, b, 67.2, 68, 5.4, 23, 0.3, 'blanco'); pieza(f, b, 54, 68, 22.4, 23.1, 0.3, 'blanco')
  const R = marcos(f, F, { U: 25.4, V: 8, B: 20.4, n: 27, H: 3.45, marco: 'blanco', canto: 'blanco', hueco: 1.8, detalle, tramos: [[0, 0, 13, [[0.35, 0.6], [0.67, 0.25]]], [0, 13, 20.6, [[0.35, 0.25], [0.67, 0.6]]], [0, 21.4, 27, [[0.35, 0.6], [0.67, 0.25]]], [1, 0, 4.4, [[0.32, 0.25], [0.66, 0.6]]], [1, 4.6, 27, [[0.32, 0.6], [0.66, 0.25]]]] })
  q(-25, 25, -7, 7, 19, 20.4, 'lamina'); q(-25.4, 25.4, -8, 8, R, R + 0.8, 'blanco'); q(-21, 21, -4, 4, R + 0.8, R + 1.4, 'blanco'); for (const u of [-13, 11]) q(u - 5.4, u + 5.4, -3.5, 3.5, R + 1.4, 118.5, 'blanco')
  return f
}
