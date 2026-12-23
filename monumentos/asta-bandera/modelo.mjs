// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, torno } from '../piezas.mjs'

export const PANELES = { acero: [0, '#9aa4ab'], 'tela-verde': [1, '#0b7a4b'], 'tela-blanca': [2, '#f6f5f0'], 'tela-roja': [3, '#cf2438'], concreto: [4, '#b9b4aa'], cafe: [5, '#7a4a2a'], 'cafe-claro': [6, '#b98a52'], 'concreto-rojo': [7, '#a8543f'] }
export const ficha = {
  name: 'Asta bandera del Cerro del Obispado', center: [-100.34654, 25.67648], height_m: 100.6,
  height_source: 'https://es.wikipedia.org/wiki/Bandera_de_M%C3%A9xico',
  visor: { categoria: 'Puentes y espacio público', alias: ['Bandera monumental', 'Mirador del Obispado', 'Asta monumental'], quita: [[0, 0, 20]], vista: { zoom: 17.1, rumbo: 215, inclinacion: 74 } },
}
// Escudo simplificado en unidades de su radio: x hacia la orilla libre, y hacia arriba; el águila mira al asta.
const ESCUDO = [
  ['cafe', [[0, 0.3], [0.62, 0.3], [0.66, 0.62], [0.42, 0.88], [0.12, 0.8]]], ['cafe', [[-0.12, 0.1], [0.18, -0.2], [0.55, -0.02], [0.62, 0.32], [0, 0.32]]],
  ['cafe-claro', [[0.06, 0.12], [0.36, 0.06], [0.46, 0.42], [0.3, 0.66], [0.1, 0.5]]], ['cafe', [[-0.26, 0.2], [-0.2, -0.16], [0.04, -0.34], [0.24, -0.2], [0.12, 0.26], [-0.06, 0.4]]],
  ['cafe', [[-0.24, 0.16], [-0.02, 0.36], [-0.16, 0.6], [-0.34, 0.62], [-0.42, 0.48]]], ['cafe-claro', [[-0.36, 0.6], [-0.58, 0.44], [-0.4, 0.44]]],
  ['cafe', [[0.12, -0.3], [0.3, -0.16], [0.68, -0.3], [0.62, -0.52], [0.32, -0.46]]], ['cafe-claro', [[-0.2, -0.02], [-0.5, 0.04], [-0.52, -0.05], [-0.16, -0.2]]],
  ['tela-verde', [[-0.62, 0.4], [-0.68, -0.02], [-0.58, -0.04], [-0.53, 0.4]]], ['tela-verde', [[-0.44, -0.3], [-0.2, -0.3], [-0.12, -0.5], [-0.3, -0.62], [-0.5, -0.48]]],
  ['tela-verde', [[-0.06, -0.42], [0.16, -0.42], [0.22, -0.6], [0.04, -0.7], [-0.12, -0.6]]], ['tela-verde', [[0.28, -0.52], [0.46, -0.52], [0.5, -0.66], [0.34, -0.74], [0.24, -0.66]]],
]
for (let i = 0; i < 11; i++) { const p = (k, r) => { const a = (196 + k * 14.2) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)] }; ESCUDO.push([i % 3 === 1 ? 'cafe-claro' : 'tela-verde', [p(i + 0.08, 0.84), p(i + 0.92, 0.84), p(i + 0.92, 1), p(i + 0.08, 1)]]) }

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, -54), c = L.pt(0, 0) // el frente es la entrada, por el oriente
  // Explanada circular de 40 m con la entrada en cuña, más baja, y sus gradas.
  const Y = 1, R = 20, K = 36 * Math.PI / 180, n = detalle ? 40 : 14
  const giro = (r, a) => L.pt(r * Math.sin(a), -r * Math.cos(a)), sector = (r, a0, a1, k) => Array.from({ length: k + 1 }, (_, i) => giro(r, a0 + (a1 - a0) * i / k))
  const m = detalle ? 8 : 3, disco = [...sector(R, K, 2 * Math.PI - K, n), ...sector(10, -K, K, m)]
  f.prisma(disco, -8, Y, 'concreto', null)
  const fuera = sector(R, K, 2 * Math.PI - K, n), dentro = sector(10, K, 2 * Math.PI - K, n), en = ([x, z]) => [x, Y, z]
  for (let i = 0; i < n; i++) f.cara([dentro[i], fuera[i], fuera[i + 1], dentro[i + 1]].map(en), 'concreto')
  f.cara([...dentro, ...sector(10, -K, K, m).slice(1, -1)].map(en), 'concreto')
  const cuna = (r0, r1, y, panel) => { const b = sector(r1, -K, K, m), a = sector(r0, -K, K, m); f.prisma([...b, ...[...a].reverse()], -8, y, panel, null); for (let i = 0; i < m; i++) f.cara([a[i], b[i], b[i + 1], a[i + 1]].map(([x, z]) => [x, y, z]), panel) }
  cuna(12, 30.5, 0.15, 'concreto')
  if (detalle) for (let i = 0; i < 4; i++) cuna(10 + i * 0.5, 10.5 + i * 0.5, Y - (i + 1) * 0.17, 'concreto-rojo'); else cuna(10, 12, 0.5, 'concreto-rojo')
  // Barandal de acero alrededor del mirador.
  if (detalle) {
    const b = sector(R - 0.3, K + 0.02, 2 * Math.PI - K - 0.02, 44)
    b.forEach(([x, z], i) => { if (i % 2 === 0) f.tubo([x, Y, z], [x, Y + 1.15, z], 0.05, 'acero', 3); const s = b[i + 1]; if (s) for (const h of [0.45, 0.8, 1.15]) f.tubo([x, Y + h, z], [s[0], Y + h, s[1]], h > 1 ? 0.06 : 0.035, 'acero', 3) })
  }

  // Asta de tramos que se angostan: 3 m de diámetro en la base.
  const lados = detalle ? 16 : 6, tramos = detalle ? 8 : 3, p = [[2, Y], [2, Y + 0.35], [1.5, Y + 0.4]]
  for (let i = 0; i < tramos; i++) { const r = (k) => 1.5 - 1.02 * k / tramos, y = (k) => Y + 0.4 + (98.2 - Y) * k / tramos; p.push([r(i), y(i)], [r(i + 0.75), y(i + 1)]) }
  torno(f, c, [...p, [0.45, 99.2], [0.75, 99.4], [0.75, 100.1], [0, 100.6]], lados, 'acero')

  // Bandera de 50 por 28.6 m hacia el norponiente: la orilla libre cae y se recoge.
  const a = 0.45, d = [-Math.cos(a), -Math.sin(a)], A = 50, H = 28.6
  const q = (t, h, s = 0) => { // t: 0 asta a 1 orilla; h: 0 abajo a 1 arriba; s: separación de la tela
    const u = 1.9 + A * (t - 0.12 * t * t), w = 3.2 * t * Math.sin(t * 9 + (1 - h) * 0.9) + 0.7 * t * Math.sin(t * 21 + h * 4) + s, y = 97 - H * (1 - h) * (1 - 0.2 * t * t) - 9.5 * t ** 1.4
    return [c[0] + d[0] * u - d[1] * w, y, c[1] + d[1] * u + d[0] * w]
  }
  const nt = detalle ? 48 : 12, nh = detalle ? 8 : 2
  for (let i = 0; i < nt; i++) for (let j = 0; j < nh; j++) {
    const [t0, t1, h0, h1] = [i / nt, (i + 1) / nt, j / nh, (j + 1) / nh], k = ['tela-verde', 'tela-blanca', 'tela-roja'][Math.floor(3 * (t0 + t1) / 2)]
    for (const e of [[q(t0, h0), q(t1, h0), q(t1, h1)], [q(t0, h0), q(t1, h1), q(t0, h1)]]) { f.cara(e, k); f.cara([...e].reverse(), k) }
  }
  // Escudo: su diámetro es tres cuartos del ancho de la franja blanca.
  const E = 6.25, partes = detalle ? ESCUDO : [['cafe', [[-0.45, -0.4], [0.5, -0.45], [0.6, 0.5], [0, 0.75], [-0.5, 0.45]]]]
  for (const [panel, pts] of partes) for (const s of [-1, 1]) {
    const e = pts.map(([x, y]) => q(0.5 + x * E / A, 0.5 + y * E / H, s * (detalle ? 0.2 : 0.7))), o = pts.reduce((z, [x, y]) => [z[0] + x / pts.length, z[1] + y / pts.length], [0, 0]), m0 = q(0.5 + o[0] * E / A, 0.5 + o[1] * E / H, s * (detalle ? 0.2 : 0.7))
    for (let i = 0; i < e.length; i++) {
      const j = (i + 1) % e.length, t = [m0, e[i], e[j]], v = (k, l) => t[k][l] - t[0][l], hacia = [-d[1] * s, d[0] * s]
      const nx = v(1, 1) * v(2, 2) - v(1, 2) * v(2, 1), nz = v(1, 0) * v(2, 1) - v(1, 1) * v(2, 0)
      f.cara(nx * hacia[0] + nz * hacia[1] > 0 ? t : t.reverse(), panel)
    }
  }
  if (detalle) for (const h of [0, 1]) f.tubo([c[0], q(0, h)[1], c[1]], q(0, h), 0.08, 'acero', 4)
  return f
}
