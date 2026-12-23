// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#ae8876'], blanco: [1, '#e9e5da'], ventana: [2, '#3a3a3e'], sombra: [3, '#4a3b34'], 'metal-dorado': [4, '#c8992f'], teja: [5, '#8d6555'], aplanado: [6, '#b3a99b'], azotea: [7, '#bdb5a8'] }
export const ficha = {
  name: 'Parroquia de la Inmaculada Medalla Milagrosa', center: [-100.333984, 25.683048], height_m: 34, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Iglesia de la Medalla Milagrosa', 'Medalla Milagrosa'], estimada: true, quita: [[0, 0, 13]], vista: { zoom: 18.6, rumbo: 292, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(14.2, -1.8, -82.6) // la fachada mira al oriente, a la calle Edison
  const caja = (u0, u1, v0, v1, y0, y1, p = 'ladrillo', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const octavo = (cu, cv, ap, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI, r = ap / Math.cos(Math.PI / n); return L.pt(cu + r * Math.cos(a), cv + r * Math.sin(a)) })
  const caras = (p, fn) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; fn(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]), i) })
  const arcada = (cu, cv, r, n, y0, y1, g) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, [x, z] = L.pt(cu + r * Math.cos(a), cv + r * Math.sin(a)); f.tubo([x, y0, z], [x, y1, z], g, 'blanco', detalle ? 6 : 3) } }
  // Nave con techo a dos aguas; el muro del frente es una pieza aparte con el gran arco de la entrada.
  const W = 9.8, alto = (u) => 12 - Math.abs(u) * 0.28
  perfil(f, L, [[-W, -1], [W, -1], [W, alto(W)], [0, 12], [-W, alto(W)]], 5, 28.6, 'aplanado')
  for (const s of [1, -1]) { const p = [[0, 12.2, 3.2], [s * 10.3, alto(10.3) + 0.2, 3.2], [s * 10.3, alto(10.3) + 0.2, 28.9], [0, 12.2, 28.9]].map(([u, y, v]) => L.at(u, y, v)); f.cara(s > 0 ? p : p.reverse(), 'teja') }
  for (const s of [1, -1]) { const t = [[s * 10.3, alto(10.3)], [0, 12], [0, 12.2], [s * 10.3, alto(10.3) + 0.2]]; perfil(f, L, t, 3.1, 3.7, 'teja') }
  const R = 3.1, C = 3.6, Y = 7
  for (const s of [1, -1]) caja(...(s > 0 ? [R, W] : [-W, -R]), 3.5, 5, -1, Y)
  const n = detalle ? 14 : 6, A = arco(0, C, R, n); cinta(f, L, A, A.map(([u]) => [u, Y]), 3.5, 5, 'ladrillo')
  perfil(f, L, [[-W, Y], [W, Y], [W, alto(W)], [0, 12], [-W, alto(W)]], 3.5, 5, 'ladrillo')
  if (detalle) for (const [r, v] of [[2.75, 4], [2.4, 4.45]]) { const a = arco(0, C, r, n), b = arco(0, C, r + 0.35, n); cinta(f, L, [[r, 1], ...a, [-r, 1]], [[r + 0.35, 1], ...b, [-r - 0.35, 1]], v, 5, 'ladrillo') }
  const [da, db] = [L.pt(-2.7, 4.95), L.pt(2.7, 4.95)]
  vano(f, da, db, 2.7, 1, 4.8, 5, 'ventana', { redondo: true, s: 0.05 }); vano(f, da, db, 2.7, 1, 4.8, 2.9, 'metal-dorado', { s: 0.1 })
  for (let i = 0; i < 6; i++) vano(f, da, db, 0.7 + i * 0.8, 1.35, 0.4, 1.7, 'ventana', { s: 0.14 })
  if (detalle) { for (const u of [-1.2, 1.2]) caja(u - 0.09, u + 0.09, 4.8, 4.9, 3.9, 5.55, 'metal-dorado'); f.cara(Array.from({ length: 12 }, (_, i) => L.at(0.5 * Math.cos(i / 6 * Math.PI), 4.8 + 0.5 * Math.sin(i / 6 * Math.PI), 4.78)), 'teja') }
  // Repisa, arcada de nueve ventanas y rosetón.
  const [a, b] = [L.pt(-4.05, 3.5), L.pt(4.05, 3.5)]
  caja(-4.6, 5.4, 3.2, 3.5, 6.75, 7, 'ladrillo'); vanos(f, a, b, 9, 7.1, 0.56, 1.35, 'ventana', { redondo: true })
  if (detalle) for (let i = 0; i <= 9; i++) f.tubo(L.at(-4.05 + i * 0.9, 7, 3.36), L.at(-4.05 + i * 0.9, 8.2, 3.36), 0.1, 'blanco', 5)
  const m = detalle ? 20 : 8, disco = (r, v, p) => f.cara(Array.from({ length: m }, (_, i) => L.at(r * Math.cos(i / m * 2 * Math.PI), 9.75 + r * Math.sin(i / m * 2 * Math.PI), v)), p)
  disco(1.1, 3.4, 'blanco'); disco(0.84, 3.34, 'ventana')
  if (detalle) for (let i = 0; i < 4; i++) { const c = 0.84 * Math.cos(i * Math.PI / 4), s = 0.84 * Math.sin(i * Math.PI / 4); f.tubo(L.at(-c, 9.75 - s, 3.3), L.at(c, 9.75 + s, 3.3), 0.06, 'blanco', 4) }
  f.tubo(L.at(0, 12, 3.6), L.at(0, 13.2, 3.6), 0.07, 'blanco', 4); f.tubo(L.at(-0.35, 12.85, 3.6), L.at(0.35, 12.85, 3.6), 0.07, 'blanco', 4)
  caja(-3.4, 5.4, 1.4, 5, -1, 1, 'azotea'); if (detalle) for (let i = 0; i < 4; i++) caja(-3.4, 5.4, 0.2 + i * 0.3, 1.4, -1, 0.2 + i * 0.2, 'azotea')
  // Bautisterio de ocho lados con arcada alta y linterna.
  const o = [-6.65, 3.3], B = octavo(...o, 3.25), B2 = octavo(...o, 3.1)
  f.prisma(B, -1, 6.1, 'ladrillo'); f.prisma(B2, 6.1, 9.2, 'ladrillo', null); f.prisma(octavo(...o, 3.4), 6, 6.2, 'ladrillo')
  caras(B, (p, q, l) => vano(f, p, q, l / 2, 1.6, 1.1, 3.5, 'ventana', { redondo: true }))
  caras(B2, (p, q, l) => { if (detalle) { vanos(f, p, q, 3, 6.4, 0.5, 2.1, 'ventana', { redondo: true }); for (let i = 0; i < 3; i++) { const t = i / 3, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, w = -(q[1] - p[1]) / l * 0.12, k = (q[0] - p[0]) / l * 0.12; f.tubo([x + w, 6.2, z + k], [x + w, 8.25, z + k], 0.1, 'blanco', 5) } } else vano(f, p, q, l / 2, 6.4, l * 0.8, 2, 'ventana') })
  f.prisma(octavo(...o, 3.45), 9.2, 9.45, 'sombra'); f.prisma(octavo(...o, 3.75), 9.45, 9.85, 'blanco')
  torno(f, L.pt(...o), [[3.3, 9.85], [0.9, 10.5], [0.9, 10.8]], 8, 'azotea'); arcada(...o, 0.66, 6, 10.7, 12.6, 0.1)
  torno(f, L.pt(...o), [[0.82, 12.5], [0.82, 12.8], [0.62, 13.3], [0.3, 13.6], [0, 13.7]], detalle ? 10 : 6, 'blanco')
  // Torre campanario de ocho lados.
  const t = [7.75, 2.35], T0 = octavo(...t, 2.3), T = octavo(...t, 2.1), H = 20.6
  f.prisma(T0, -1, 5.9, 'ladrillo'); f.prisma(T, 5.9, H, 'ladrillo')
  caras(T0, (p, q) => { vanos(f, p, q, 2, 1.7, 0.45, 3.4, 'ventana', { redondo: true }); if (detalle) vanos(f, p, q, 2, 3.9, 0.45, 0.3, 'blanco', { s: 0.18 }) })
  caras(T, (p, q, l) => { vano(f, p, q, l / 2, 6.3, 0.5, 13.2, 'ventana', { redondo: true }); if (detalle) for (let i = 1; i < 5; i++) vano(f, p, q, l / 2, 6.3 + i * 2.7, 0.5, 0.35, 'blanco', { s: 0.2 }) })
  f.prisma(octavo(...t, 2.35), H, H + 0.25, 'sombra'); f.prisma(octavo(...t, 2.75), H + 0.25, H + 1, 'blanco')
  if (detalle) { const g = octavo(...t, 2.6); caras(g, (p, q) => { f.tubo([p[0], H + 1.8, p[1]], [q[0], H + 1.8, q[1]], 0.03, 'sombra', 3); f.tubo([p[0], H + 1, p[1]], [p[0], H + 1.8, p[1]], 0.03, 'sombra', 3) }) }
  torno(f, L.pt(...t), [[1.75, H + 1], [1.75, H + 1.3]], 12, 'blanco'); torno(f, L.pt(...t), [[0.8, H + 1], [0.8, H + 4.4]], 6, 'sombra')
  arcada(...t, 1.55, detalle ? 12 : 8, H + 1.2, H + 4.2, 0.13); torno(f, L.pt(...t), [[1.45, H + 3.95], [1.72, H + 3.95], [1.72, H + 4.5], [1.95, H + 4.55], [1.95, H + 4.8], [0, H + 4.85]], detalle ? 16 : 8, 'blanco')
  const pie = octavo(...t, 1.3, 4), punta = L.at(t[0], 31, t[1]); caras(pie, (p, q) => f.cara([[p[0], H + 4.8, p[1]], [q[0], H + 4.8, q[1]], punta], 'blanco'))
  f.tubo(L.at(t[0], 30.6, t[1]), L.at(t[0], 34, t[1]), 0.13, 'metal-dorado', 4); f.tubo(L.at(t[0] - 0.95, 32.9, t[1]), L.at(t[0] + 0.95, 32.9, t[1]), 0.13, 'metal-dorado', 4)
  // Casa parroquial de dos pisos al norte, también de ladrillo.
  caja(10.6, 23.5, 3.2, 30, -1, 7, 'ladrillo', 'azotea'); caja(10.5, 23.6, 3.05, 3.3, 6.75, 7.4)
  const [ca, cb] = [L.pt(11, 3.2), L.pt(23.5, 3.2)]; for (const y of [1.2, 4.4]) vanos(f, ca, cb, 8, y, 0.6, 1.5, 'ventana', { redondo: true })
  return f
}
