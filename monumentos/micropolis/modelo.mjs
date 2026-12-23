// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#bdb8ae'], lamina: [1, '#5f6266'], sombra: [2, '#303236'], vidrio: [3, '#5f7682'], 'vidrio-claro': [4, '#a6bcc0'], blanco: [5, '#e5e4df'], madera: [6, '#8c6a4c'], azotea: [7, '#c4c0b7'] }
export const ficha = {
  name: 'Micrópolis', center: [-100.28257, 25.634], height_m: 120, height_source: 'https://www.skyscrapercenter.com/building/micropolis/41746',
  visor: {
    categoria: 'Torres', alias: ['Micrópolis Garza Sada', 'Torre Micrópolis'], lista: false, iluminado: false,
    quita: [[-6.5, -4.5, 14], [12.5, 25.5, 11], [41, -3, 13], [20, -8, 7]],
    vista: { zoom: 16.7, rumbo: 255, inclinacion: 66 },
  },
}

const lados = (L, u0, u1, v0, v1) => { const p = L.pl(u0, u1, v0, v1); return p.map((a, i) => [a, p[(i + 1) % 4]]) }
/** Rectángulo sobre el muro [a, b], de t0 a t1 metros y de y0 a y1, salido `s` metros. */
function paño(f, [a, b], t0, t1, y0, y1, panel, s = 0.08, tinte = 1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, y) => [a[0] + x * t - z * s, y, a[1] + z * t + x * s]
  f.cara([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], panel, tinte)
}
/** Charola de concreto volada: canto, techo, piso y barandal de vidrio. */
function charola(f, m, t0, t1, y, s, detalle) {
  const [a, b] = m, l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, h, w) => [a[0] + x * t - z * w, h, a[1] + z * t + x * w], c = y - 0.45
  paño(f, m, t0, t1, c, y, 'concreto', s); if (!detalle) return // en la versión ligera basta el canto
  paño(f, m, t0, t1, y, y + 0.9, 'vidrio', s - 0.06, 1.35)
  f.cara([q(t0, c, 0), q(t1, c, 0), q(t1, c, s), q(t0, c, s)], 'concreto', 0.75)
  f.cara([q(t0, y, s), q(t1, y, s), q(t1, y, 0), q(t0, y, 0)], 'concreto')
  f.cara([q(t0, c, 0), q(t0, c, s), q(t0, y, s), q(t0, y, 0)], 'concreto', 0.9); f.cara([q(t1, c, s), q(t1, c, 0), q(t1, y, 0), q(t1, y, s)], 'concreto', 0.9)
}
const ventana = (f, m, t0, t1, y0, y1, detalle) => {
  paño(f, m, t0, t1, y0, y1, 'blanco', 0.1); const h = y1 - y0
  if (h > 4 && detalle) { paño(f, m, t0 + 0.2, t1 - 0.2, y0 + 0.2, y0 + h * 0.42, 'vidrio', 0.16); paño(f, m, t0 + 0.2, t1 - 0.2, y0 + h * 0.42 + 0.35, y1 - 0.2, 'vidrio', 0.16, 0.9) } else paño(f, m, t0 + 0.25, t1 - 0.25, y0 + 0.25, y1 - 0.25, 'vidrio', 0.16)
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(3820), L = lugar(-6.5, -4.5, 243.4)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const Y = 20, T = 117.4, MOD = (T - Y) / 9, P1 = MOD / 3

  // Torre: dos mitades grises separadas por una franja negra de toda la altura.
  caja(-24.5, 24.5, -9, 9.8, -1, Y, 'lamina'); caja(-3.5, 3.5, -7, 3, Y, T - 0.6, 'sombra', 'azotea')
  for (const lado of [0, 1]) {
    const u0 = lado ? 3.5 : -24.5, u1 = u0 + 21, l = lados(L, u0, u1, -9.8, 9.8), fuera = lado ? 1 : 0
    caja(u0, u1, -9.8, 9.8, Y, T, 'lamina', 'azotea')
    for (const i of [0, 2]) for (let k = 0; k < 9; k++) {
      const m = l[i], y = Y + k * MOD, ex = i ? 1 - fuera : fuera, a = ex ? 0.3 : -1.6, b = ex ? 22.6 : 20.7, liso = i === 2 && k < 3 && lado
      // Charola larga abajo del módulo y otra, de largo distinto, un piso arriba.
      charola(f, m, a, b, y, 1.9, detalle)
      const w = 9 + r() * 9; if (detalle) charola(f, m, ex ? 21.9 - w : a, ex ? 21.9 : a + w, y + P1, 1.7, detalle)
      if (liso) { for (let j = 0; j < 3; j++) { paño(f, m, 0.5, 20.5, y + j * P1 + 0.9, y + j * P1 + 3, 'vidrio', 0.1); paño(f, m, 0, 21, y + j * P1 - 0.3, y + j * P1 + 0.2, 'blanco', 0.6) } continue }
      if (!detalle) { if (!i) paño(f, m, 1, 20, y + 0.6, y + 2.8, 'vidrio', 0.1); for (const t of i ? [7] : [2, 12]) paño(f, m, t, t + 6.5, y + P1 + 0.6, y + MOD - 0.8, 'vidrio', 0.12); continue }
      for (const t of [1.2, 6.2, 11.2, 16]) { const d = r() * 1.6; ventana(f, m, t + d, t + d + 2.6, y + 0.1, y + 2.9, detalle) }
      // Doble altura: ventanales escalonados, tableros salidos y, a veces, una terraza abierta.
      const hueco = (k * 5 + i + lado * 3) % 7 === 2, libre = hueco ? (lado ? 0 : 1) : -1
      if (hueco) { const t = libre ? 11.8 : 0.8; paño(f, m, t, t + 8.6, y + P1 + 0.2, y + MOD - 0.6, 'concreto', 0.12); paño(f, m, t + 0.6, t + 8, y + P1 + 0.7, y + MOD - 1.3, 'sombra', 0.18, 1.3); paño(f, m, t + 3.6, t + 8, y + P1 + 3.4, y + P1 + 4.4, 'blanco', 0.5) }
      for (const t of [1, 6.2, 11.4, 16.2]) {
        if (hueco && (libre ? t > 10 : t < 9)) continue
        const d = r() * 1.2, an = 2.2 + r() * 1.4, sube = r() < 0.5 ? 0 : 1.2
        ventana(f, m, t + d, t + d + an, y + P1 + 0.3 + sube, y + MOD - 0.8, detalle)
        if (r() < 0.45) paño(f, m, t + d + an + 0.2, Math.min(t + d + an + 1.5, 20.9), y + P1 + 0.3, y + MOD - 0.5, 'concreto', 0.4, 0.62)
      }
    }
    // Cabeceras: ventanas angostas junto a las esquinas.
    const c = l[lado ? 1 : 3]
    if (!detalle) for (const t of [1, 16]) paño(f, c, t, t + 1.8, Y + 1, T - 2, 'vidrio', 0.08)
    if (detalle) for (let k = 0; k < 9; k++) for (const t of [1, 16]) paño(f, c, t, t + 2.6, Y + k * MOD + 0.4, Y + k * MOD + P1 - 0.8, 'vidrio', 0.08)
    if (detalle) for (let k = 0; k < 9; k++) for (const t of [1, 8.6, 16.8]) paño(f, c, t, t + 1.8, Y + k * MOD + P1 + 0.6, Y + (k + 1) * MOD - 1, 'vidrio', 0.08)
    charola(f, l[0], -1, 22, T, 1.8, detalle); charola(f, l[2], -1, 22, T, 1.8, detalle)
  }
  if (detalle) for (const m of [lados(L, -3.5, 3.5, -7, 3)[0], lados(L, -3.5, 3.5, -7, 3)[2]]) for (let y = Y + 3; y < T - 4; y += P1 * 1.5) paño(f, m, 0, 7, y, y + 0.25, 'lamina', 0.05, 0.75)
  caja(-4.5, 4, -6, 1, T - 0.6, 120, 'lamina', 'azotea'); caja(-14, -7, -5, 1, T, 118.8, 'blanco', 'azotea')

  // Oficinas de vidrio claro: pisos corridos uno sobre otro, con cantos blancos.
  caja(11, 27.5, -47, -9.8, -1, 9, 'sombra', 'azotea')
  const pisos = [[9, 14, 10.4, 28.6, -50], [14, 19.4, 11.2, 27.8, -48.4], [19.4, 24.8, 10.4, 28.2, -42.5], [24.8, 30.2, 11, 26.8, -39], [30.2, 35.6, 10.2, 28, -41], [35.6, 41, 12, 26.2, -39.4], [41, 46, 10.4, 27.8, -40.6]]
  for (const [y0, y1, u0, u1, v0] of pisos) {
    caja(u0, u1, v0, -9.8, y0, y1, 'vidrio-claro', 'azotea'); if (detalle) caja(u0 - 0.6, u1 + 0.8, v0 - 1, -9.8, y0 - 0.45, y0, 'blanco', 'blanco'); else for (const m of lados(L, u0, u1, v0, -9.8).filter((_, i) => i !== 2)) paño(f, m, 0, Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]), y0 - 0.2, y0 + 0.5, 'blanco', 0.3)
    if (detalle) for (const m of lados(L, u0, u1, v0, -9.8).filter((_, i) => i !== 2)) { const l = Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]); for (let t = 2.6; t < l - 1; t += 5.2) paño(f, m, t, t + 2.6, y0 + 0.1, y1 - 0.5, 'vidrio-claro', 0.05, 0.88) }
  }
  paño(f, lados(L, 10.4, 27.8, -40.6, -9.8)[0], 12.5, 15.8, 36, 40.6, 'sombra', -1.1, 1.6)
  // Terraza de madera con alberca sobre las oficinas, y su piso abierto en la torre.
  caja(10.2, 28.2, -41, -9.8, 46, 46.4, 'blanco', 'madera'); caja(12, 18, -39, -28, 46.4, 46.6, 'vidrio', 'vidrio')
  for (const [i, s] of [[0, 18], [1, 30.6], [3, 30.6]]) paño(f, lados(L, 10.4, 28, -40.8, -10)[i], 0, i ? s : 17.6, 46.4, 47.7, 'vidrio-claro', 0, 0.9)
  paño(f, lados(L, 3.5, 24.5, -9.8, 9.8)[0], 6.5, 20.8, 46.6, 50, 'sombra', 0.2)

  // Comercio: caja negra con ventanas verticales, terraza y volumen de vidrio que cruza frente a la plaza.
  caja(-29, -10.5, -59, -9.5, -1, 9, 'sombra'); caja(-30, -10.5, -60.5, -9.5, 9, 19.4, 'vidrio-claro', 'azotea'); caja(-29.4, -10.5, -56, -9.5, 19.4, 30, 'sombra', 'azotea')
  caja(-10.6, 11, -51, -41, 9, 19.4, 'vidrio-claro', 'azotea')
  for (const y of [9, 19.4]) { caja(-31, -9.5, -62.5, -9.5, y - 0.6, y, 'blanco', 'azotea'); caja(-9.5, 10, -52, -40.4, y - 0.6, y, 'blanco', 'azotea') }
  caja(-30, -9.5, -60.5, -9.5, 4.2, 4.8, 'blanco'); caja(10, 28, -49, -9.5, 4.2, 4.8, 'blanco'); caja(-9.5, 10, -15, -9, 4.1, 4.9, 'blanco'); caja(-9.5, 10, -15, -9, 8.6, 9.1, 'blanco')
  const n = lados(L, -29.4, -10.5, -56, -9.5)
  for (const [i, ts] of [[0, [2, 7.4, 13]], [1, [4, 12, 21, 31, 40]], [3, [5, 16, 27, 38]]]) for (const t of ts) paño(f, n[i], t, t + 2.4, 20.6, 28.6, 'vidrio', 0.08, 1.15)
  for (const m of [lados(L, -10.6, 11, -51, -41)[0], lados(L, -30, -10.5, -60.5, -9.5)[0]]) if (detalle) for (let t = 1.3; t < 18; t += 2.6) paño(f, m, t, t + 1.3, 9.2, 18.6, 'vidrio-claro', 0.05, 0.88)
  paño(f, lados(L, -31, -9.5, -62.5, -9.5)[0], 0, 21.5, 19.4, 20.5, 'vidrio-claro', -0.1, 0.9); paño(f, lados(L, -9.5, 10, -52, -40.4)[0], 0, 19.5, 19.4, 20.5, 'vidrio-claro', -0.1, 0.9)
  // Tótem de la entrada, sin letrero.
  caja(-20, -18.6, -68, -64.6, 0, 17, 'sombra'); paño(f, lados(L, -20, -18.6, -68, -64.6)[1], 0.3, 3.1, 1, 16.4, 'blanco', 0.05)
  return f
}
