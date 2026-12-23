// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, piel, solido, torno, vano } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#e6e2d9'], piedra: [1, '#a9a7a2'], 'piedra-oscura': [2, '#6c6560'], teja: [3, '#874b3f'], madera: [4, '#54382c'], ventana: [5, '#3a3c3d'], sombra: [6, '#3b2d27'], metal: [7, '#2f2d2c'] }
export const ficha = {
  name: 'Antigua Estación del Golfo (Casa de la Cultura de Nuevo León)', center: [-100.30969, 25.68505], height_m: 25.8, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Estación del Golfo', 'Casa de la Cultura de Nuevo León', 'Casa de la Cultura'], estimada: true, quita: [[-0.3, 0.8, 16]], vista: { zoom: 18.3, rumbo: 155, inclinacion: 63 } },
}
// Alturas calculadas con dos fotos antiguas puestas a escala sobre la huella real; s va de poniente a oriente y t de norte a sur, en metros.
const G = 6.04, sen = Math.sin(G * Math.PI / 180), cos = Math.cos(G * Math.PI / 180), ORIGEN = [-26.75, 12.29]
const punto = (s, t) => [ORIGEN[0] + s * cos - t * sen, ORIGEN[1] - s * sen - t * cos]
const ALERO = 9, MARQ = 5, ORILLA = 4.05, ALTO = 16.2, CUMBRE = 24.4
export function construir(detalle) {
  const f = new Forma(PANELES), q = lugar(...punto(0, 0), 180 + G)
  const pt = (s, t) => q.pt(-s, t), at = (s, y, t) => q.at(-s, y, t)
  // Cada lado con su sistema: u a la derecha de quien lo mira, v hacia adentro.
  const N = lugar(...punto(55, 0), 180 + G), S = lugar(...punto(0, 17), G), O = lugar(...punto(0, 0), 90 + G), E = lugar(...punto(55, 17), 270 + G)
  const uN = (s) => 55 - s, uE = (t) => 17 - t
  const planta = (s0, s1, t0, t1) => [pt(s0, t1), pt(s1, t1), pt(s1, t0), pt(s0, t0)]
  const caja = (s0, s1, t0, t1, y0, y1, p, techo = p) => f.prisma(planta(s0, s1, t0, t1), y0, y1, p, techo)
  const cara = (L, u0, u1, v, y0, y1, p) => f.cara([L.at(u0, y0, v), L.at(u1, y0, v), L.at(u1, y1, v), L.at(u0, y1, v)], p)
  const relieve = (L, u0, u1, v0, v1, y0, y1, p) => {
    cara(L, u0, u1, v0, y0, y1, p); f.cara([L.at(u0, y1, v0), L.at(u1, y1, v0), L.at(u1, y1, v1), L.at(u0, y1, v1)], p)
    f.cara([L.at(u1, y0, v0), L.at(u1, y0, v1), L.at(u1, y1, v1), L.at(u1, y1, v0)], p); f.cara([L.at(u0, y0, v1), L.at(u0, y0, v0), L.at(u0, y1, v0), L.at(u0, y1, v1)], p)
  }
  // Ventana de guillotina con dintel de piedra oscura.
  const ventana = (L, u, v, y, w, h, dintel = true) => {
    if (!detalle) return cara(L, u - w / 2, u + w / 2, v - 0.06, y, y + h, 'ventana')
    cara(L, u - w / 2 - 0.1, u + w / 2 + 0.1, v - 0.05, y, y + h + 0.05, 'madera'); cara(L, u - w / 2, u + w / 2, v - 0.09, y + 0.08, y + h, 'ventana'); cara(L, u - w / 2, u + w / 2, v - 0.12, y + h * 0.5, y + h * 0.5 + 0.08, 'madera')
    if (dintel) f.cara([L.at(u - w / 2 - 0.3, y + h, v - 0.12), L.at(u + w / 2 + 0.3, y + h, v - 0.12), L.at(u + w / 2 + 0.3, y + h + 0.25, v - 0.12), L.at(u, y + h + 0.42, v - 0.12), L.at(u - w / 2 - 0.3, y + h + 0.25, v - 0.12)], 'piedra-oscura')
  }
  // Techo de cuatro aguas con alero volado; cumbrera de s0 a s1.
  const faldon = (a, b, y0, y1, g = 0.28) => {
    const r = (p, y) => p.map(([s, t]) => at(s, y, t))
    piel(f, [r(a, y0 - g), r(a, y0)], 'madera'); piel(f, [r(a, y0), r(b, y1)], 'teja'); f.cara(r([...a].reverse(), y0 - g), 'madera')
  }
  const rec = (s0, s1, t0, t1) => [[s0, t1], [s1, t1], [s1, t0], [s0, t0]]

  // Alas de dos plantas, de ladrillo pintado de blanco.
  const W0 = 2.9, W1 = 52.1, T0 = 2.9, T1 = 14.1, T = [25.3, 37], TM = 31.15
  caja(W0, W1, T0, T1, -1, ALERO, 'ladrillo', null)
  faldon(rec(W0 - 0.9, W1 + 0.9, T0 - 0.9, T1 + 0.9), rec(W0 + 6.2, W1 - 6.2, 8.5, 8.5), ALERO, 13.3)
  // Mirador ochavado del ala oriente y cuerpo saliente al sur.
  const mira = (g) => [[40.6 - g, T0 + 0.3], [41.9 - g * 0.5, T0 - 1.3 - g], [45.4 + g * 0.5, T0 - 1.3 - g], [46.9 + g, T0 + 0.3]]
  const mi = mira(0).map(([s, t]) => pt(s, t)); solido(f, [...mi].reverse(), -1, ALERO, 'ladrillo', null)
  { const a = mira(0.9), c = a.map(([s, t], i) => at(s, ALERO, t)), k = [[42, 6.2], [43.7, 6.2], [43.7, 6.2], [45.5, 6.2]].map(([s, t]) => at(s, 11.6, t))
    for (let i = 0; i < 3; i++) { const b = (p) => [p[0], p[1] - 0.28, p[2]]; f.cara([c[i + 1], c[i], k[i], k[i + 1]].filter((p, j, l) => j < 2 || p !== l[j - 1]), 'teja'); f.cara([b(c[i + 1]), b(c[i]), c[i], c[i + 1]], 'madera') }
    f.cara(a.map(([s, t]) => at(s, ALERO - 0.28, t)), 'madera')
    for (let i = 0; i < 3; i++) { const [p, r] = [mi[i + 1], mi[i]], l = Math.hypot(r[0] - p[0], r[1] - p[1]); for (const [y, h] of [[5.9, 2.3], [1.2, 2.2]]) { vano(f, p, r, l / 2, y, 1.15, h, 'madera', { s: 0.05 }); vano(f, p, r, l / 2, y + 0.08, 0.95, h - 0.16, 'ventana', { s: 0.09 }) } vano(f, p, r, l / 2, 5.6, l, 0.28, 'piedra', { s: 0.08 }) } }
  caja(47.2, W1, T1, T1 + 1.3, -1, ALERO, 'ladrillo', null); faldon(rec(46.3, W1 + 0.9, 9, T1 + 2.2), rec(48.8, 49.8, 9, 11.5), ALERO, 11.9)

  // Ventanas de la planta alta, en el ritmo de las fotos.
  const altas = [[N, T0, [22.8, 24.1, 19.3, 15.9, 14.3, 11.2, 9.3, 7.4, 5.3, 3.9, 38.3, 39.7, 48.4, 50.2].map(uN)], [S, 17 - T1, [4.2, 5.6, 7.9, 9.5, 11.3, 13.9, 15.5, 18.9, 22.2, 23.6, 41, 42.5, 44.9]], [O, W0, [4.7, 7.1, 9.6, 12.2]], [E, W0, [4.7, 7.1, 9.6, 12.2].map(uE)]]
  for (const [L, v, us] of altas) for (const u of us) ventana(L, u, v, 5.9, 0.95, 2.3)
  const bandas = [[N, uN(W1), uN(W0), T0], [S, W0, 47.2, 17 - T1], [S, 47.2, W1, 17 - T1 - 1.3], [O, T0, T1, W0], [E, uE(T1 + 1.3), uE(T0), W0]]
  for (const [L, a, b, v] of bandas) { cara(L, a, b, v - 0.08, 5.6, 5.88, 'piedra'); relieve(L, a - 0.1, b + 0.1, v - 0.12, v, -1, 0.6, 'piedra') }
  // Planta baja: puertas y ventanas bajo la marquesina.
  const bajas = [[N, T0, [4.6, 8.4, 12.2, 16, 19.8, 23.4, 39, 49.8].map(uN)], [S, 17 - T1, [4.6, 8.4, 12.2, 16, 19.8, 23.4, 39.4, 43, 46]], [O, W0, [4.7, 7.1, 9.6, 12.2]], [E, W0, [4.7, 7.1, 9.6, 12.2].map(uE)]]
  for (const [L, v, us] of bajas) us.forEach((u, i) => {
    if (us.length > 4 && i % 2) { const w = 1.05; cara(L, u - w, u + w, v - 0.06, 0, 3, 'madera'); if (detalle) { cara(L, u - w - 0.3, u + w + 0.3, v - 0.09, 3, 3.4, 'piedra-oscura'); for (const s of [-0.5, 0.5]) cara(L, u + s - 0.32, u + s + 0.32, v - 0.1, 1.9, 2.75, 'ventana') } } else ventana(L, u, v, 1.1, 0.95, 2)
  })
  // Esquinas con sillares alternados.
  const esquinas = [[N, uN(W1), 1, T0], [N, uN(W0), -1, T0], [S, W0, 1, 17 - T1], [S, 47.2, 1, 17 - T1 - 1.3], [S, W1, -1, 17 - T1 - 1.3], [O, T0, 1, W0], [O, T1, -1, W0], [E, uE(T1 + 1.3), 1, W0], [E, uE(T0), -1, W0]]
  for (const [L, u, d, v] of esquinas) for (let i = 0, n = detalle ? 18 : 1; i < n; i++) { const w = (detalle ? (i % 2 ? 0.45 : 0.85) : 0.65) * d, h = 8.7 / n; cara(L, Math.min(u, u + w), Math.max(u, u + w), v - 0.1, i * h, i * h + h, 'piedra') }

  // Marquesina corrida sobre ménsulas de madera; al sur la interrumpe la torre.
  const m = (a, b, c, d) => { // a, b en la orilla; c, d contra el muro; de poniente a oriente visto desde el norte
    const [A, B, C, D] = [at(...a), at(...b), at(...c), at(...d)], g = 0.3, baja = (p) => [p[0], p[1] - g, p[2]]
    f.cara([B, A, C, D], 'teja'); f.cara([baja(B), baja(A), A, B], 'madera'); f.cara([baja(A), baja(B), baja(D), baja(C)], 'sombra')
  }
  const o = ORILLA, h = MARQ
  m([0, o, 0], [55, o, 0], [W0, h, T0], [W1, h, T0]); m([0, o, 17], [0, o, 0], [W0, h, T1], [W0, h, T0]); m([55, o, 0], [55, o, 17], [W1, h, T0], [W1, h, T1])
  m([T[0], o, 17], [0, o, 17], [T[0], h, T1], [W0, h, T1]); m([55, o, 17], [T[1], o, 17], [W1, h, T1], [T[1], h, T1])
  const mensula = (L, u, v) => {
    if (!detalle) return
    const p = [0, 1, 2, 3, 4].map((i) => { const a = i / 4 * Math.PI / 2; return L.at(u, 1.3 + 2.4 * Math.sin(a), 0.25 + (v - 0.35) * Math.cos(a)) })
    for (let i = 0; i < 4; i++) f.tubo(p[i], p[i + 1], 0.15, 'madera', 4)
    f.tubo(L.at(u, 0.6, v - 0.1), L.at(u, 4.7, v - 0.1), 0.13, 'madera', 4); f.tubo(L.at(u, 3.75, 0.2), L.at(u, 4.3, v), 0.1, 'madera', 4)
  }
  for (const s of [6.5, 10.3, 14.1, 17.9, 21.7, 25.6, 28, 34.3, 36.7, 40.5, 47.6, 51]) mensula(N, uN(s), T0)
  for (const s of [6.5, 10.3, 14.1, 17.9, 21.7, 38.4, 41.2, 44.4]) mensula(S, s, 17 - T1)
  for (const t of [3.4, 6, 8.5, 11, 13.6]) { mensula(O, t, W0); mensula(E, uE(t), W0) }
  for (const [s, t] of [[0.4, 0.4], [54.6, 0.4], [0.4, 16.6], [54.6, 16.6]]) f.tubo(at(s, 0, t), at(s, ORILLA, t), 0.13, 'metal', 4)

  // Torre de cuatro niveles con torreones de sillar en las esquinas.
  const [a, b] = [T[0] + 0.5, T[1] - 0.5], [n, z] = [2.9, 17.9]
  caja(a, b, n, z, -1, ALTO, 'ladrillo', null); caja(a - 0.12, b + 0.12, n - 0.12, z + 0.12, -1, 5.3, 'piedra', 'piedra')
  for (const s of [a + 0.12, b - 0.12]) for (const t of [n + 0.12, z - 0.12]) torno(f, pt(s, t), [[1.02, -1], [0.86, 5.3], [0.8, 17.8], [1, 18.05], [1, 18.4], [0, 19.8]], detalle ? 12 : 6, 'piedra')
  const caras = [[N, uN(TM), n, 5.2, true], [S, TM, 17 - z, 5.2, true], [O, (n + z) / 2, a, 7, false], [E, uE((n + z) / 2), 55 - b, 7, false]]
  for (const [L, c, v, w, frente] of caras) {
    for (const [y, g] of [[8.35, 0.28], [9.7, 0.28], [12.5, 0.25], [13.85, 0.28]]) if (frente || y > 9) relieve(L, c - w + 0.2, c + w - 0.2, v - 0.1, v, y, y + g, 'piedra')
    if (!frente) { const u = c + (L === O ? 5 : -5); ventana(L, u, v, 5.6, 0.8, 2.6, false); ventana(L, u, v, 10, 0.8, 2.4, false); continue }
    for (const u of [-2.85, -0.95, 0.95, 2.85]) { ventana(L, c + u, v, 5.5, 1.05, 2.75, false); ventana(L, c + u, v, 10, 1.05, 2.4, false); if (L === S) ventana(L, c + u, v, 14.2, 1.05, 1.1, false) }
    if (L === N) for (const u of [-1.9, 1.9]) { ventana(L, c + u, v, 14.2, 2.7, 1.15, false); if (detalle) for (let i = -2; i < 3; i++) cara(L, c + u + i * 0.45 - 0.03, c + u + i * 0.45 + 0.03, v - 0.13, 14.25, 15.3, 'madera') }
  }
  // Portón de arco al norte; dos saeteras al sur.
  cinta(f, N, [[uN(TM) + 2.1, 0], ...arco(uN(TM), 1.9, 2.1, detalle ? 12 : 5), [uN(TM) - 2.1, 0]], [[uN(TM) + 2.65, 0], ...arco(uN(TM), 1.9, 2.65, detalle ? 12 : 5), [uN(TM) - 2.65, 0]], n - 0.4, n, 'piedra')
  f.cara([N.at(uN(TM) - 2.1, 0, n - 0.18), N.at(uN(TM) + 2.1, 0, n - 0.18), ...arco(uN(TM), 1.9, 2.1, 12).map(([u, y]) => N.at(u, y, n - 0.18))], 'madera')
  if (detalle) for (const u of [-1.4, -0.47, 0.47, 1.4]) cara(N, uN(TM) + u - 0.34, uN(TM) + u + 0.34, n - 0.24, 1.6, 2.9, 'ventana')
  for (const u of [-0.95, 0.95]) for (const [y, g] of [[1, 2.1], [3.4, 0.8]]) cara(S, TM + u - 0.2, TM + u + 0.2, 17 - z - 0.2, y, y + g, 'ventana')
  // Techo empinado, abierto hacia el alero, con cumbrera de norte a sur.
  const r = (g, y) => rec(a - 0.9 + g, b + 0.9 - g, n - 0.9 + g, z + 0.9 - g).map(([s, t]) => at(s, y, t)), cu = rec(TM, TM, 7.3, 13.5).map(([s, t]) => at(s, CUMBRE, t))
  piel(f, [r(0, ALTO - 0.35), r(0, ALTO)], 'madera'); piel(f, [r(0, ALTO), r(1.5, 17.35), r(3, 19.6), cu], 'teja'); f.cara([...r(0, ALTO - 0.35)].reverse(), 'madera')
  for (const t of [7.3, 13.5]) torno(f, pt(TM, t), [[0.2, CUMBRE - 0.1], [0.12, CUMBRE + 0.6], [0.24, CUMBRE + 0.8], [0.05, CUMBRE + 1], [0, 25.8]], detalle ? 6 : 4, 'metal')
  // Buhardillas: frente en v, techo que muere en el faldón a `fondo` metros.
  const buhardilla = (L, u, v, y, w, alto, sube, fondo) => {
    const k = 0.4, e = y + alto, x = L.pl(u - w / 2, u + w / 2, v, v + fondo)
    f.prisma(x, y, e, 'madera', null); ventana(L, u, v, y + alto * 0.3, w * 0.55, alto * 0.6, false)
    const p = [[u - w / 2 - k, v - k], [u + w / 2 + k, v - k], [u + w / 2 + k, v + fondo], [u - w / 2 - k, v + fondo]].map(([i, j]) => L.at(i, e, j)), [c1, c2] = [L.at(u, e + sube, v + w * 0.45), L.at(u, e + sube, v + fondo)]
    f.cara([p[0], p[1], c1], 'teja'); f.cara([p[1], p[2], c2, c1], 'teja'); f.cara([p[3], p[0], c1, c2], 'teja'); f.cara([...p].reverse(), 'madera')
  }
  for (const [L, u, v] of [[N, uN(TM), n + 1.9], [S, TM, 17 - z + 1.9], [O, 7.6, a + 1.7], [E, uE(7.6), 55 - b + 1.7]]) buhardilla(L, u, v, 18.9, 2.1, 2.3, 2, L === N || L === S ? 2.4 : 3)
  for (const s of [22, 16.1, 10.2, 39.2]) buhardilla(N, uN(s), T0 + 1.2, 10.2, 1.9, 1.6, 0.6, 3.4)
  for (const s of [9.7, 15.6, 21.7, 41]) buhardilla(S, s, 17 - T1 + 1.2, 10.2, 1.9, 1.6, 0.6, 3.4)
  buhardilla(O, 8.5, W0 + 1.4, 10.2, 2.2, 1.7, 0.6, 3.6); buhardilla(E, uE(8.5), W0 + 1.4, 10.2, 2.2, 1.7, 0.6, 3.6)
  // Chimeneas.
  for (const [s, t, y0, y1, w] of [[27.6, 11.2, 16.8, 22.4, 1.3], [34.7, 11.2, 16.8, 22.4, 1.3], [7.8, 7.2, 11, 15.6, 1.1], [18.5, 10.8, 10.5, 14.8, 1], [47.2, 6.6, 10.5, 15, 1.1]]) {
    caja(s - w / 2, s + w / 2, t - w / 2, t + w / 2, y0, y1, 'ladrillo'); if (detalle) { caja(s - w / 2 - 0.1, s + w / 2 + 0.1, t - w / 2 - 0.1, t + w / 2 + 0.1, y1 - 0.85, y1 - 0.7, 'piedra'); caja(s - w / 2 - 0.02, s + w / 2 + 0.02, t - w / 2 - 0.02, t + w / 2 + 0.02, y1 - 0.45, y1 - 0.12, 'metal', null) }
  }
  return f
}
