// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, ESTIMADA, figura, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#d8b468'], muro: [1, '#a35343'], piedra: [2, '#cbbb9f'], cantera: [3, '#cdb5a8'], mosaico: [4, '#9dc0c2'], sombra: [5, '#3c3431'], vitral: [6, '#574e48'], blanco: [7, '#ddd6c9'] }
export const ficha = {
  name: 'Templos de Nuestra Señora de los Dolores y del Perpetuo Socorro', center: [-100.3165, 25.6774], height_m: 43.4, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Templo de Dolores', 'Templo del Perpetuo Socorro'], estimada: true, lista: false, quita: [[8, 24, 17], [-9, 26, 13], [10, 0, 15], [-7, 2, 9]], vista: { zoom: 17.8, rumbo: 292, inclinacion: 68 } },
}

/** Herramientas de un templo con frente en v = 0: u a la derecha de quien mira la fachada. */
function taller(f, L, detalle) {
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(Math.min(u0, u1), Math.max(u0, u1), v0, v1), y0, y1, p, t)
  const plano = (pts, v, p) => f.cara(pts.map(([u, y]) => L.at(u, y, v)), p)
  const hueco = (c, y, w, h, v, p, n = 8) => plano([[c - w / 2, y], [c + w / 2, y], ...arco(c, y + h - w / 2, w / 2, detalle ? n : 4)], v, p)
  const aro = (c, y, r, R, v, p, n = 8) => { const a = arco(c, y, r, n), b = arco(c, y, R, n); for (let i = 0; i < n; i++) plano([a[i + 1], a[i], b[i], b[i + 1]], v, p) }
  const disco = (c, y, r, v, p, n = 16) => plano(Array.from({ length: n }, (_, i) => [c + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]), v, p)
  const fina = (...a) => detalle && caja(...a)
  return { caja, fina, plano, hueco, aro, disco }
}

/** Cuerpo cuadrado de campanario con arcos por sus cuatro caras; en detalle, con hueco de verdad. */
function cuerpo(f, L, cu, cv, m, y0, y1, n, w, base, clave, p, detalle, r) {
  if (!detalle) f.prisma(L.pl(cu - m, cu + m, cv - m, cv + m), y0, y1, p, null)
  for (const g of [0, 1, 2, 3]) {
    const [cg, sg] = [[1, 0], [0, 1], [-1, 0], [0, -1]][g], at = (u, y, v) => L.at(cu + u * cg - v * sg, y, cv + u * sg + v * cg), K = { at }, T = taller(f, K), c = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (w + 0.5)), k = w / 2
    if (!detalle) { for (const x of c) T.hueco(x, base, w, clave - base, -m - 0.05, 'sombra', 4); continue }
    const rec = (a, b, y, z) => T.plano([[a, y], [b, y], [b, z], [a, z]], -m, p); rec(-m, m, y0, base); rec(-m, m, clave, y1); let u = -m
    for (const x of c) {
      rec(u, x - k, base, clave); u = x + k; const a = arco(x, clave - k, k, 6), d = -m + 0.55
      f.cara([at(x - k, base, -m), at(x - k, clave - k, -m), at(x - k, clave - k, d), at(x - k, base, d)].reverse(), p); f.cara([at(x + k, base, -m), at(x + k, clave - k, -m), at(x + k, clave - k, d), at(x + k, base, d)], p)
      for (let i = 0; i < 6; i++) { T.plano([a[i + 1], a[i], [a[i][0], clave], [a[i + 1][0], clave]], -m, p); f.cara([at(...a[i], -m), at(...a[i + 1], -m), at(...a[i + 1], d), at(...a[i], d)], p, 0.8) }
      T.hueco(x, base, w, clave - base, d, 'sombra', 6); if (r) T.aro(x, clave - k, k, k + 0.16, -m - 0.05, r, 6)
      T.plano([[x - k, base], [x + k, base], [x + k, base + 0.55], [x - k, base + 0.55]], -m + 0.12, r ?? 'blanco')
    }
    rec(u, m, base, clave)
  }
}

export function construir(detalle) {
  const f = new Forma(PANELES)
  dolores(f, lugar(22.2, -4.3, -83), detalle); socorro(f, lugar(23.4, 19.4, -84), detalle)
  return f
}

/** Templo de Dolores, de 1909: torres de sillar, calle central amarilla con columnas rojas y dos campanarios chicos. */
function dolores(f, L, detalle) {
  const { caja, fina, plano, hueco } = taller(f, L, detalle), A = 'aplanado', R = 'muro', S = 'piedra', B = 6.4, C = 3.1
  // Nave, naves laterales, crucero y ábside.
  caja(-4.4, 4.4, 2.6, 25, -1, 11.4, S, 'blanco'); for (const s of [-1, 1]) { caja(s * 4.4, s * 6, 3.4, 25, -1, 7.6, S, 'blanco'); caja(s * 4.4, s * 4.6, 2.6, 25, 11, 11.8, R); const [a, b] = s < 0 ? [L.pt(-6, 24), L.pt(-6, 4)] : [L.pt(6, 4), L.pt(6, 24)]; vanos(f, a, b, 4, 2.6, 1.1, 2.8, 'vitral', { redondo: detalle }) }
  caja(-9.4, 9.4, 25, 35, -1, 10.6, S, 'blanco'); caja(-9.6, 9.6, 24.8, 35.2, 10.3, 10.8, A, 'blanco'); caja(-4.6, 4.6, 35, 40.5, -1, 9.6, S, 'blanco')
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [L.pt(-9.4, 35), L.pt(-9.4, 25)] : [L.pt(9.4, 25), L.pt(9.4, 35)]; vano(f, a, b, 5, 5, 1.6, 3.6, 'vitral', { redondo: true }) }
  // Cúpula de ocho gajos con linternilla.
  { const o = L.pt(0, 30), t = -Math.PI / 8 - 0.12; torno(f, o, [[4.9, 10.6], [4.9, 12.9], [5.1, 12.9], [5.1, 13.2]], 8, A, t); torno(f, o, detalle ? [[4.9, 13.2], [4.6, 14.9], [3.9, 16.5], [2.8, 17.8], [1, 18.6]] : [[4.9, 13.2], [3.9, 16.5], [1, 18.6]], 8, A, t); torno(f, o, [[0.7, 18.5], [0.7, 19.6], [0.9, 19.7], [0, 20.5]], 8, R, t); f.tubo([o[0], 20.4, o[1]], [o[0], 21.4, o[1]], 0.06, 'sombra', 3)
    if (detalle) for (let i = 0; i < 8; i++) { const a = t + (i + 0.5) * Math.PI / 4, r = 4.9 * Math.cos(Math.PI / 8), q = (d, y) => [o[0] + r * 1.01 * Math.cos(a) + d * Math.sin(a), y, o[1] - r * 1.01 * Math.sin(a) + d * Math.cos(a)]; f.cara([q(-0.5, 11.1), q(0.5, 11.1), q(0.5, 12.5), q(-0.5, 12.5)], 'vitral') } }
  // Calle central.
  caja(-C, C, 0.35, 2.8, -1, 12.2, A); fina(-C, C, 0.2, 0.36, -1, 0.9, R)
  hueco(0, 0, 3.1, 5, 0.3, R); hueco(0, 0, 2.7, 4.75, 0.25, A); hueco(0, 0, 2.4, 4.6, 0.2, 'vitral'); plano([[-1.2, 0], [1.2, 0], [1.2, 3.4], [-1.2, 3.4]], 0.15, R)
  if (detalle) for (const u of [-0.6, 0.6]) for (const y of [0.3, 1.9]) plano([[u - 0.45, y], [u + 0.45, y], [u + 0.45, y + 1.3], [u - 0.45, y + 1.3]], 0.1, 'sombra')
  const columna = (u, y0, y1, r) => { if (detalle) torno(f, L.pt(u, 0), [[r * 1.4, y0], [r, y0 + 0.25], [r * 0.85, y1 - 0.45], [r * 1.5, y1]], 8, R); else caja(u - r, u + r, -r, 0.36, y0, y1, R) }
  for (const s of [-1, 1]) {
    for (const u of detalle ? [2.05, 2.7] : [2.35]) { columna(s * u, 0.9, 5.4, 0.22); columna(s * u, 7.6, 11.3, 0.2) }
    fina(s * 1.65, s * 3.1, -0.4, 0.35, -1, 0.9, A, R); fina(s * 1.6, s * 3.1, -0.4, 0.35, 5.4, 6, A); caja(s * 1.7, s * 3, -0.35, 0.35, 6.4, 7.5, A); fina(s * 1.6, s * 3.1, -0.42, 0.35, 7.5, 7.65, R)
    fina(s * 1.6, s * 3.1, -0.4, 0.35, 11.3, 12.1, A); caja(s * 1.35, s * 3.3, -0.75, 0.6, 12.1, 12.5, R)
  }
  fina(-C, C, 0, 0.36, 5.3, 5.5, R); caja(-C, C, -0.05, 0.36, 6, 6.45, R); caja(-1.4, 1.4, -0.3, 0.6, 12.1, 12.45, R); caja(-C, C, 0.6, 2.8, 12.2, 12.6, A, 'blanco')
  // Ventana del coro bajo un arco conopial, y letrero.
  hueco(0, 6.5, 1.55, 2.5, 0.3, S); hueco(0, 6.6, 1, 2.1, 0.24, 'vitral')
  for (const s of [-1, 1]) { fina(s * 0.8, s * 1.15, 0, 0.36, 6.45, 7.05, A, R); fina(s * 0.86, s * 1.08, 0.05, 0.36, 7.05, 9, R); if (detalle) perfil(f, L, [[s * 1.35, 9], [s * 1.35, 9.2], [s * 0.5, 9.7], [s * 0.5, 9.35], [s * 0.85, 9]], -0.1, 0.36, R); perfil(f, L, [[s * 0.5, 9.35], [s * 0.5, 9.7], [0, 10.15], [0, 9.65]], -0.1, 0.36, R) }
  if (detalle) torno(f, L.pt(0, 0.1), [[0.1, 10], [0.18, 10.3], [0.08, 10.5], [0.17, 10.7], [0, 11]], 6, R)
  if (detalle) { for (const [a, b, y] of [[-1.35, -0.45, 11.6], [-0.3, 0.05, 11.6], [0.2, 0.75, 11.6], [0.9, 1.4, 11.6], [-1.2, -0.75, 10.95], [-0.6, -0.25, 11.1], [0.3, 1.15, 11.05]]) plano([[a, y], [b, y], [b, y + 0.24], [a, y + 0.24]], 0.3, R) }
  // Remate mixtilíneo con la fecha.
  { const c = [[-1.45, 12.5], [-1.35, 12.9], [-0.95, 13], [-0.8, 13.45], [-0.42, 13.8], [-0.4, 13.95], [0.4, 13.95], [0.42, 13.8], [0.8, 13.45], [0.95, 13], [1.35, 12.9], [1.45, 12.5]]
    for (const [k, v0, v1, p] of [[1.1, 0.15, 0.6, R], [0.9, 0.08, 0.2, A]].slice(0, detalle ? 2 : 1)) for (let i = 0; i < 5; i++) { const q = [c[i], c[i + 1], c[10 - i], c[11 - i]].map(([u, y]) => [u * k, 12.45 + (y - 12.45) * k]); perfil(f, L, q, v0, v1, p) }
    if (detalle) for (const u of [-0.5, -0.18, 0.14, 0.46]) plano([[u - 0.1, 12.75], [u + 0.1, 12.75], [u + 0.1, 13.1], [u - 0.1, 13.1]], 0.04, R); f.tubo(L.at(0, 13.9, 0.4), L.at(0, 16.2, 0.4), 0.04, 'sombra', 3) }
  // Torres de sillar y campanarios con cupulín, urnas y cruz.
  for (const s of [-1, 1]) {
    const T = (o, y0, y1, p, t = p) => caja(s * (C - o * 0.6), s * (B + o), 0.1 - o, 3.6 + o, y0, y1, p, t), cu = s * 4.7, cv = 1.85, k = (m, y0, y1, p, t = p) => caja(cu - m, cu + m, cv - m, cv + m, y0, y1, p, t)
    T(0, -1, 10.5, S); if (detalle) { T(0.14, -1, 0.5, A); T(0.12, 0.5, 0.8, R); T(0.16, 10.3, 10.65, R) } T(0.38, 10.65, 10.9, R)
    if (detalle) for (const u of [3.5, 6.05]) caja(s * (u - 0.35), s * (u + 0.35), -0.02, 0.12, 0.8, 10.3, S)
    k(1.6, 10.9, detalle ? 11.5 : 12.5, A); if (detalle) { k(1.66, 11.5, 11.65, R); k(1.45, 11.65, 12.5, A) } k(1.6, 12.5, 12.8, R)
    cuerpo(f, L, cu, cv, 1.12, 12.8, 14.9, 1, 0.95, 12.95, 14.5, A, detalle, R)
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = [cu + a * 0.98, cv + b * 0.98], e = (m, y0, y1, p) => caja(q[0] - m, q[0] + m, q[1] - m, q[1] + m, y0, y1, p); if (detalle) { e(0.26, 12.8, 14.6, A); e(0.42, 14.75, 15.2, R); torno(f, L.pt(...q), [[0.08, 15.2], [0.2, 15.45], [0.17, 15.6], [0, 15.62]], 6, 'blanco') } }
    k(1.3, 14.85, 15.1, R); torno(f, L.pt(cu, cv), detalle ? [[1, 15.1], [0.95, 15.5], [0.55, 15.85], [0.34, 16.2], [0.42, 16.4], [0.2, 16.8], [0, 17.1]] : [[1, 15.1], [0.6, 15.8], [0, 17.1]], detalle ? 8 : 5, R)
    f.tubo(L.at(cu, 17, cv), L.at(cu, 18.4, cv), 0.06, 'sombra', 3); if (detalle) f.tubo(L.at(cu - 0.4, 17.9, cv), L.at(cu + 0.4, 17.9, cv), 0.06, 'sombra', 3)
  }
  if (detalle) figura(f, L.pt(5.9, 0.6), 10.9, 1.7, 'blanco', -1.7, 0.6)
  // Reja del atrio con pilares amarillos.
  fina(-B, B, -2.6, -2.35, -1, 0.5, R); for (const u of detalle ? [-6.2, -1.5, 1.5, 6.2] : []) { caja(u - 0.25, u + 0.25, -2.75, -2.25, -1, 2.7, A, R); if (detalle) torno(f, L.pt(u, -2.5), [[0.2, 2.7], [0, 3.4]], 4, S) }
  if (detalle) for (const [a, b] of [[-5.95, -1.75], [1.75, 5.95]]) { for (const y of [0.9, 1.9]) caja(a, b, -2.5, -2.46, y, y + 0.05, 'sombra', null); for (let i = 0; i < 11; i++) { const u = a + 0.2 + i * 0.38; plano([[u - 0.025, 0.5], [u + 0.025, 0.5], [u + 0.025, 2.2], [u - 0.025, 2.2]], -2.52, 'sombra') } }
}

/** Templo del Perpetuo Socorro, de 1954: fachada de cantera rosa, dos torres de tres cuerpos y cúpula de mosaico. */
function socorro(f, L, detalle) {
  const { caja, fina, plano, hueco, aro, disco } = taller(f, L, detalle), Q = 'cantera', D = 'sombra', X = 8.1, B = 11.3
  // Nave alta con naves laterales, crucero y ábside.
  caja(-6.6, 6.6, 3, 26, -1, 18, Q, 'blanco'); for (const s of [-1, 1]) { caja(s * 6.6, s * B, 6.2, 42, -1, 10.5, Q, 'blanco'); fina(s * 6.6, s * 6.9, 3, 26, 17.5, 18.4, Q); const [a, b] = s < 0 ? [L.pt(-B, 41), L.pt(-B, 7)] : [L.pt(B, 7), L.pt(B, 41)], [c, d] = s < 0 ? [L.pt(-6.6, 25), L.pt(-6.6, 7)] : [L.pt(6.6, 7), L.pt(6.6, 25)]; vanos(f, a, b, 6, 3.4, 1.8, 4.6, 'vitral', { redondo: detalle }); vanos(f, c, d, 4, 12.2, 1.8, 3.8, 'vitral', { redondo: detalle }) }
  caja(-7.6, 7.6, 25.4, 40, -1, 19.4, Q, 'blanco'); caja(-7.9, 7.9, 25.1, 40.3, 19.2, 19.8, Q, 'blanco'); caja(-5, 5, 40, 42.6, -1, 14, Q, 'blanco')
  // Cúpula revestida de mosaico azul con nervaduras claras.
  { const o = L.pt(0, 32.7), n = detalle ? 20 : 10, r = 6.7, c = detalle ? 7 : 4; torno(f, o, [[7, 19.8], [7, 20.9], [r, 21]], n, Q)
    const h = (i) => [r * Math.cos(i / c * Math.PI / 2 * 0.95), 21 + 6.9 * Math.sin(i / c * Math.PI / 2 * 0.95)]; torno(f, o, Array.from({ length: c + 1 }, (_, i) => h(i)), n, 'mosaico')
    if (detalle) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.1; for (let i = 0; i < c; i++) { const [p, q] = [h(i), h(i + 1)], e = (d, [x, y]) => [o[0] + (x + 0.08) * Math.cos(a) - d * Math.sin(a), y + 0.08, o[1] - (x + 0.08) * Math.sin(a) - d * Math.cos(a)]; f.cara([e(-0.14, p), e(0.14, p), e(0.1, q), e(-0.1, q)], 'blanco') } }
    torno(f, o, [[0.8, 27.7], [0.8, 28.9], [1, 29], [0, 29.9]], 8, Q); f.tubo([o[0], 29.8, o[1]], [o[0], 31.2, o[1]], 0.07, D, 3) }
  // Cuerpo bajo y alto de la fachada.
  caja(-B, B, 0.6, 6.2, -1, 19, Q, 'blanco'); caja(-4, 4, 0.9, 3, 18, 20.2, Q)
  aro(0, 6.3, 2.45, 3.4, 0.4, 'blanco', detalle ? 12 : 6); for (const s of [-1, 1]) caja(s * 2.45, s * 3.4, 0.35, 0.6, -1, 6.3, Q)
  hueco(0, 0, 4.9, 8.75, 0.5, 'vitral', detalle ? 12 : 6); plano([[-2.45, 0], [2.45, 0], [2.45, 3], [-2.45, 3]], 0.45, D)
  if (detalle) { for (const u of [-1.6, -0.8, 0, 0.8, 1.6]) plano([[u - 0.04, 3], [u + 0.04, 3], [u + 0.04, 6.3 + Math.sqrt(6 - u * u)], [u - 0.04, 6.3 + Math.sqrt(6 - u * u)]], 0.44, 'blanco'); for (const y of [3, 4.3, 5.6, 6.9]) plano([[-2.3, y], [2.3, y], [2.3, y + 0.08], [-2.3, y + 0.08]], 0.44, 'blanco') }
  const columna = (u, y0, y1, r) => { if (detalle) torno(f, L.pt(u, 0), [[r * 1.35, y0], [r * 1.35, y0 + 0.3], [r, y0 + 0.45], [r * 0.88, y1 - 0.9], [r * 1.45, y1]], 8, Q); else caja(u - r, u + r, -r, 0.6, y0, y1, Q) }
  for (const s of [-1, 1]) {
    fina(s * 4, s * 6.7, -0.7, 0.6, -1, 1.5, Q); for (const u of [4.7, 5.95]) { if (detalle || u < 5) { columna(s * u, 1.5, 8.5, 0.42); columna(s * u, 11.6, 18, 0.38) } }
    fina(s * 4.05, s * 6.6, -0.5, 0.6, 8.5, 9.9, Q); caja(s * 3.75, s * 6.9, -0.95, 0.6, detalle ? 9.9 : 8.5, detalle ? 10.5 : 10.85, Q); fina(s * 3.55, s * 7.1, -1.15, 0.6, 10.5, 10.85, Q); fina(s * 3.55, s * 7.1, -1.15, 0.6, 10.85, 11, D); fina(s * 4, s * 6.6, -0.6, 0.6, 11, 11.6, Q)
    fina(s * 4.1, s * 6.5, -0.45, 0.6, 18, 18.8, Q); caja(s * 3.8, s * 6.8, -0.9, 0.6, detalle ? 18.8 : 18, 19.5, Q); caja(s * 6.9, s * (B + 0.3), 0.3, 6.5, 10.3, 11, Q); caja(s * 6.6, s * (B + 0.35), 0.2, 6.6, 18.6, 19.5, Q)
    // Nicho con santo en la base de cada torre.
    hueco(s * 9, 12.2, 2.7, 5, 0.54, 'blanco'); if (detalle) hueco(s * 9, 12.5, 1.9, 4.2, 0.5, Q); if (detalle) { caja(s * 9 - 1, s * 9 + 1, 0, 0.6, 11.7, 12.4, Q); figura(f, L.pt(s * 9, 0.25), 12.4, 2.6, 'blanco', 1.7, 0.6) }
    // Torre: tres cuerpos que se angostan, con cornisas muy voladas y cupulín de mosaico.
    const cu = s * X, cv = 3.8, k = (m, y0, y1, p, t = p) => caja(cu - m, cu + m, cv - m, cv + m, y0, y1, p, t)
    if (detalle) k(3.2, 19.4, 20.2, Q); cuerpo(f, L, cu, cv, 3.05, detalle ? 20.2 : 19.4, 26.3, 2, 1.7, 21.3, 24.9, Q, detalle); if (detalle) k(3.3, 26.3, 26.7, Q); k(3.65, detalle ? 26.7 : 26.3, detalle ? 27.05 : 27.2, Q, 'blanco'); if (detalle) k(3.65, 27.05, 27.2, D, 'blanco')
    cuerpo(f, L, cu, cv, 2.4, 27.2, 33.1, 1, 2, 28.4, 31.9, Q, detalle); if (detalle) k(2.6, 33.1, 33.4, Q); k(2.9, detalle ? 33.4 : 33.1, detalle ? 33.75 : 33.9, Q, 'blanco'); if (detalle) k(2.9, 33.75, 33.9, D, 'blanco')
    cuerpo(f, L, cu, cv, 1.95, 33.9, 38.7, 1, 1.5, 35, 37.6, Q, detalle); if (detalle) k(2.1, 38.7, 39, Q); k(2.35, detalle ? 39 : 38.7, detalle ? 39.35 : 39.5, Q, 'blanco'); if (detalle) k(2.35, 39.35, 39.5, D, 'blanco')
    torno(f, L.pt(cu, cv), detalle ? [[1.75, 39.5], [1.7, 40.2], [1.3, 41], [0.6, 41.6], [0.3, 42], [0, 42.2]] : [[1.75, 39.5], [1.3, 41], [0, 42.2]], detalle ? 12 : 6, 'mosaico'); f.tubo(L.at(cu, 42, cv), L.at(cu, 43.4, cv), 0.08, D, 3); if (detalle) f.tubo(L.at(cu - 0.45, 42.95, cv), L.at(cu + 0.45, 42.95, cv), 0.08, D, 3)
    if (detalle) for (const [m, y0, y1] of [[3.05, 20.2, 26.3], [2.4, 27.2, 33.1], [1.95, 33.9, 38.7]]) for (const a of [-1, 1]) for (const b of [-1, 1]) caja(cu + a * m - 0.25, cu + a * m + 0.25, cv + b * m - 0.25, cv + b * m + 0.25, y0, y1, Q, null)
    // Copete curvo del centro.
    perfil(f, L, [[s * 4, 19.4], [s * 4, 20.5], [s * 2.6, 20.9], [s * 1.2, 21.8], [0, 22], [0, 19.4]], 0.5, 1.6, Q); if (detalle) { perfil(f, L, [[s * 4.1, 20.5], [s * 4.1, 20.9], [s * 2.6, 21.3], [s * 2.6, 20.9]], 0.2, 1.8, 'blanco'); perfil(f, L, [[s * 2.6, 20.9], [s * 2.6, 21.3], [s * 1.2, 22.3], [s * 1.2, 21.8]], 0.2, 1.8, 'blanco'); disco(s * 1.55, 21.75, 0.5, 0.15, 'blanco', 10) }
  }
  // Ventana del coro, papa en ménsula, medallón y Sagrado Corazón en lo alto.
  fina(-2.1, 2.1, 0.35, 0.6, 12.4, 17.8, Q); plano([[-1.55, 13.4], [1.55, 13.4], [1.55, 16.6], [0.7, 17], [-0.7, 17], [-1.55, 16.6]], 0.28, 'vitral'); fina(-2.1, 2.1, 0, 0.6, 12.9, 13.2, Q)
  caja(-0.8, 0.8, -0.6, 0.6, 11.4, 12, D); fina(-0.45, 0.45, -0.3, 0.6, 10, 11.4, Q); disco(0, 20.2, 1.3, 0.12, 'blanco', detalle ? 18 : 8); disco(0, 20.2, 1.05, 0.06, Q, detalle ? 18 : 8)
  caja(-0.95, 0.95, 0.4, 2, 21.9, 24, Q, 'blanco')
  if (detalle) { figura(f, L.pt(0, -0.15), 12, 2.6, 'blanco', 1.7, 0.6); figura(f, L.pt(0, 1.2), 24, 3, 'blanco', 1.7, 0.9) } else caja(-0.45, 0.45, 0.9, 1.6, 24, 27, 'blanco')
  f.tubo(L.at(-0.5, 24, 1), L.at(-0.5, 28.2, 1), 0.08, D, 3)
  for (let i = 0; i < 3; i++) fina(-B, B, -1.6 + i * 0.4, 0.6, -1, 0.15 + i * 0.15, Q)
}
