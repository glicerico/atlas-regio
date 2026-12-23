// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#d3d1cb'], vidrio: [1, '#2a3850'], metal: [2, '#8f9496'], lamina: [3, '#5d5c55'], sombra: [4, '#33363a'], ventana: [5, '#4a5560'], azotea: [6, '#bdbbb4'], pasto: [7, '#6f8a55'] }
const H = 105, G = 13.3 // el eje largo corre de norte a sur; el extremo sur da a la avenida Constitución
export const ficha = {
  name: 'Alterna', center: [-100.34137, 25.67], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/alterna/42193',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[0, 0.2, 14], [7.9, 34.2, 10], [-8.4, -35.3, 10]], vista: { zoom: 17, rumbo: 45, inclinacion: 68 } },
}
const W = 11.35, S = -46.4, N = 46.7, B = 38 // medio ancho, extremos y altura del basamento
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(26), L = lugar(0, 0, G)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte)
  /** Placa de concreto plegada: perfil [[v, y]...] a todo lo ancho del edificio. */
  const pliegue = (p) => {
    const q = p.map(([v, y]) => [L.at(-W, y, v), L.at(W, y, v)])
    p.forEach((_, i) => { const j = (i + 1) % p.length; f.cara([q[i][1], q[i][0], q[j][0], q[j][1]], 'concreto') })
    for (let i = 0; i + 1 < p.length / 2; i++) { // cantos, por tramos
      const k = p.length - 1 - i, t = [i, i + 1, k - 1, k]
      f.cara(t.map((n) => q[n][1]).reverse(), 'concreto'); f.cara(t.map((n) => q[n][0]), 'concreto')
    }
  }
  // Basamento: estacionamiento forrado de malla oscura, con cabeceras de concreto claro.
  const pb = detalle ? 10 : 1
  caja(-W + 0.4, W - 0.4, S + 0.6, N - 0.6, -1, B, 'lamina', 'azotea')
  for (let k = 1; k <= pb; k++) for (const s of [-1, 1]) { const y = B * k / pb, u = s * (W - 0.3), [a, b] = s < 0 ? [N - 0.8, S + 0.8] : [S + 0.8, N - 0.8]; pano([u, a], [u, b], y - (detalle ? 0.35 : 0.9), y, detalle && k < pb ? 'sombra' : 'concreto') }
  if (detalle) for (let i = 1; i < 14; i++) { const v = S + (N - S) * i / 14; for (const s of [-1, 1]) { const u = s * (W - 0.28); pano([u, v - s * 0.09], [u, v + s * 0.09], 4, B, 'sombra') } }
  caja(-W, W - 1.8, S, S + 0.9, -1, B + 0.4); caja(-W, W, N - 0.9, N, -1, B + 4.6)
  // Acceso sur, con marquesina.
  pano([-W + 3, S - 0.06], [W - 1, S - 0.06], 0, 5.2, 'sombra'); caja(-W + 2, W - 0.5, S - 2.2, S + 0.2, 5.2, 5.8, 'metal')
  // Terraza sobre el basamento.
  if (detalle) {
    for (const s of [-1, 1]) { const u = s * (W - 0.5); f.cara([L.at(u, B, -25), L.at(u, B, 24), L.at(u, B + 1.2, 24), L.at(u, B + 1.2, -25)], 'metal'); f.cara([L.at(u, B, 24), L.at(u, B, -25), L.at(u, B + 1.2, -25), L.at(u, B + 1.2, 24)], 'metal') }
    for (const [v, a] of [[-14, 7], [-3, 9], [9, 7]]) caja(-6, 5, v - a / 2, v + a / 2, B, B + 0.8, 'concreto', 'pasto')
  }

  /** Caja de cristal oscuro por fuera, con una línea clara en cada piso. */
  const cristal = (v0, v1, y0, y1, pisos) => {
    const [u0, u1] = [-W - 0.9, W + 0.9], c = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4], n = detalle ? 5 : 1
      for (let j = 0; j < n; j++) { const t = (k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; pano(t(j), t(j + 1), y0, y1, 'vidrio', 0.9 + 0.22 * r()) }
      if (detalle) { const o = [[0, -1], [1, 0], [0, 1], [-1, 0]][i].map((x) => x * 0.07), m = (p) => [p[0] + o[0], p[1] + o[1]]; for (let k = 1; k < pisos; k++) { const y = y0 + (y1 - y0) * k / pisos; pano(m(a), m(b), y - 0.13, y + 0.13, 'sombra') } }
    })
    const q = L.pl(u0, u1, v0, v1)
    f.cara(q.map(([x, z]) => [x, y1, z]), 'azotea'); f.cara([...q].reverse().map(([x, z]) => [x, y0, z]), 'metal', 0.6)
  }
  /** Ranuras verticales salteadas en la pantalla de concreto; `lado` = -1 mira al sur, 1 al norte. */
  const ranuras = (lado, v, y0, y1, filas) => {
    for (let k = 0; k < filas; k++) for (let i = 0; i < 8; i++) {
      if (r() < 0.3) continue // salteadas, como en la fachada
      const u = lado * (-8.8 + i * 2.4 + (k % 2 ? 0.8 : 0)), y = y0 + (y1 - y0) * (k + 0.2) / filas, h = (y1 - y0) / filas * 0.62
      const e = 0.09 * lado, a = u + lado * 0.32, b = u - lado * 0.32
      f.cara([L.at(a, y, v(y) + e), L.at(b, y, v(y) + e), L.at(b, y + h, v(y + h) + e), L.at(a, y + h, v(y + h) + e)], 'ventana')
    }
  }
  const pilotes = (us, vs, y0, y1) => { for (const u of us) for (const v of vs) f.tubo(L.at(u, y0, v), L.at(u, y1, v), 0.6, 'concreto', detalle ? 8 : 4) }

  // Torre sur: la pantalla de concreto sube desde la cabecera, se quiebra, se inclina hacia el norte y vuelve como techo.
  const vN = (y) => -26 + 4.6 * (y - 46.5) / (H - 46.5)
  pliegue([[S + 0.2, B - 0.3], [-26, 46.5], [-21.4, H], [-26, H - 3], [-39, H - 1], [-39, H - 1.9], [-26.4, H - 3.9], [-22.4, H - 1.6], [-27, 47.2], [S + 0.2, B + 0.9]])
  f.prisma([[-W + 1.2, -38], [W - 1.2, -38], [W - 1.2, -26.6], [-W + 1.2, -26.6]].map(([u, v]) => L.pt(u, v)), 44, [H - 1.9, H - 1.9, H - 3.8, H - 3.8], 'metal', null)
  for (const s of [-1, 1]) { const u = s * (W - 1.2), q = [L.at(u, 48, -26.8), L.at(u, H - 3.9, -26.8), L.at(u, H - 1.8, -22.6)]; f.cara(s > 0 ? [q[0], q[2], q[1]] : q, 'metal') }
  cristal(-47.4, -27.6, 48.2, 101, 14)
  pilotes([-9, 9], detalle ? [-45, -36] : [-45], B, 48.4)
  // Torre norte, más baja: la misma pieza al revés, con la pantalla hacia el sur.
  caja(-W, W, 23.6, N, 42, 42.7); caja(-W, W, 23.6, 24.5, 42, 82); caja(-W, W, 23.6, 42, 81.2, 82)
  caja(-W + 1.2, W - 1.2, 24.4, 41, 42.6, 81.3, 'metal', null)
  cristal(27.6, 48.4, 46, 78.4, 8)
  pilotes([-9, 9], detalle ? [26, 36] : [26], B, 42.2); pilotes([-9, 9], [45], 42.5, 46.2)
  if (detalle) { ranuras(1, vN, 49, H - 2, 14); ranuras(-1, () => 23.6, 45, 80.5, 8) }
  // Equipos de azotea.
  if (detalle) caja(-6, 4, 43, 46.5, 78.4, 80.4, 'metal', 'azotea')
  return f
}
