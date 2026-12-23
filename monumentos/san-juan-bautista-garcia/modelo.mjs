// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, torno, vano } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#efe7d2'], 'cantera-clara': [1, '#d3c09a'], sombra: [2, '#4a4038'], azotea: [3, '#c9c5b8'], metal: [4, '#3b3936'], madera: [5, '#5e4130'], blanco: [6, '#f6f4ec'], oxido: [7, '#5d5848'] }
export const ficha = {
  name: 'Parroquia de San Juan Bautista', center: [-100.59455, 25.81221], height_m: 24.7, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Parroquia de García'], estimada: true, quita: [[0, 0.3, 14], [4, -27.6, 4]], vista: { zoom: 18.1, rumbo: 345, inclinacion: 66 } },
}
const CAN = 'cantera-clara'
/** Columna o remate torneado: en la versión ligera solo quedan la base y el tope. */
const fuste = (f, p, pf, detalle, l = 7) => torno(f, p, detalle ? pf : [pf[0], pf[pf.length - 1]], detalle ? l : 4, CAN)
/** Portada del atrio: arco de medio punto entre columnas pareadas, con frontón partido y cruz. */
function portada(f, L, detalle, a = 2.9, h = 7) {
  const n = detalle ? 10 : 3, k = h / 7, caja = (u0, u1, v0, v1, y0, y1, p = 'aplanado', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0 < 0 ? y0 : y0 * k, y1 * k, p, t), r = a / 2, y = 3.1 * k
  for (const s of [-1, 1]) {
    const c = (p, q, ...o) => caja(Math.min(p * s, q * s), Math.max(p * s, q * s), ...o)
    c(r, r + 1.45, -0.45, 0.45, -1, 5.2); c(r + 0.05, r + 1.5, -0.95, 0.95, -1, 1.35); c(r, r + 1.6, -1.02, 1.02, 1.35, 1.5, CAN)
    for (const v of [-0.68, 0.68]) for (const u of detalle ? [r + 0.45, r + 1.1] : [r + 0.78]) fuste(f, L.pt(s * u, v), [[0.27, 1.5 * k], [0.2, 1.75 * k], [0.18, 4.8 * k], [0.28, 5.1 * k]], detalle)
    c(r - 0.05, r + 1.65, -1, 1, 5.05, 5.6, detalle ? 'aplanado' : CAN)
    if (detalle) { c(r - 0.1, r + 1.72, -1.08, 1.08, 5.05, 5.2, CAN); c(r - 0.1, r + 1.85, -1.2, 1.2, 5.6, 5.8, CAN) }
    // Tramo inclinado del frontón partido.
    perfil(f, L, [[s * (r + 1.8), 5.8 * k], [s * 0.75, 5.8 * k], [s * 0.75, 6.65 * k]], -0.4, 0.4, 'aplanado')
    perfil(f, L, [[s * (r + 1.9), 5.78 * k], [s * 0.7, 6.65 * k], [s * 0.7, 6.95 * k], [s * (r + 1.9), 6.02 * k]], -0.75, 0.75, CAN)
  }
  cinta(f, L, arco(0, y, r, n), arco(0, y, r, n).map(([u]) => [u, 5.2 * k]), -0.45, 0.45, 'aplanado')
  if (detalle) cinta(f, L, arco(0, y, r, n), arco(0, y, r + 0.28, n), -0.55, 0.55, CAN)
  caja(-r - 0.1, r + 0.1, -0.55, 0.55, 5.2, 5.8, CAN); caja(-0.35, 0.35, -0.35, 0.35, 5.8, 6.5)
  f.tubo(L.at(0, 6.4 * k, 0), L.at(0, 7.7 * k, 0), 0.09, CAN, 4); f.tubo(L.at(-0.4, 7.2 * k, 0), L.at(0.4, 7.2 * k, 0), 0.09, CAN, 4)
  if (!detalle) return
  f.tubo(L.at(-r, y, 0), L.at(r, y, 0), 0.07, 'metal', 4)
  for (let i = 1; i < 12; i++) { const t = Math.PI * i / 12; f.tubo(L.at(0, y, 0), L.at(r * Math.cos(t), y + r * Math.sin(t), 0), 0.02, 'metal', 3) }
  for (let u = -r + 0.15; u < r; u += 0.3) f.tubo(L.at(u, 0.1, 0), L.at(u, y, 0), 0.02, 'metal', 3)
}
export function construir(detalle) {
  const f = new Forma(PANELES), W = 23.4, L = lugar(-17.4, -11.6, 24.2), n = detalle ? 10 : 3
  const caja = (u0, u1, v0, v1, y0, y1, p = 'aplanado', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const remate = (u, v, y, h, r, K = L) => fuste(f, K.pt(u, v), [[r * 0.8, y], [r * 0.5, y + h * 0.18], [r, y + h * 0.42], [r * 0.8, y + h * 0.7], [0, y + h]], detalle)
  // Nave: caja de muros lisos con techo plano y pretil.
  const planta = [[W, 0.9], [21.05, 37.2], [-0.8, 35.6], [0, 0.9]]
  f.prisma([3, 0, 1, 2].map((i) => L.pt(...planta[i])), -1, 7.5, 'aplanado', 'azotea')
  for (let i = 0; i < 3; i++) {
    const [p, q] = [L.pt(...planta[i]), L.pt(...planta[i + 1])], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[1] - p[1]) / l, z = -(q[0] - p[0]) / l, m = (w, h) => [[p[0] - x * w, p[1] - z * w], [q[0] - x * w, q[1] - z * w], [q[0] + x * h, q[1] + z * h], [p[0] + x * h, p[1] + z * h]]
    f.prisma(m(0, 0.45), 7.5, 8, 'aplanado'); if (detalle) f.prisma(m(0.15, 0.55), 8, 8.15, 'aplanado')
  }
  caja(0, 8.4, 0, 0.9, -1, 8.9); caja(16.4, W, 0, 0.9, -1, 8.9)
  // Costado oriente: ventana en arco, puerta con cornisa y contrafuertes en talud.
  const O = lugar(-17.4 + W * Math.cos(0.4224), -11.6 - W * Math.sin(0.4224), 20.6), a = O.pt(0, 0), b = O.pt(0, 37), lado0 = (u0, u1, v0, v1, y0, y1, p) => f.prisma(O.pl(u0, u1, v0, v1), y0, y1, p)
  vano(f, a, b, 3.1, 2.7, 1.1, 2.6, 'sombra', { redondo: true }); vano(f, a, b, 8.8, 0, 1.6, 3.5, 'madera', { redondo: true, s: 0.2 })
  for (const u of [7.75, 9.55]) lado0(0, 0.16, u, u + 0.3, 0, 4.2, CAN)
  lado0(0, 0.2, 7.7, 9.9, 4.2, 4.6, 'aplanado'); lado0(0, 0.5, 7.4, 10.2, 4.6, 4.95, CAN)
  for (const [v0, v1] of [[16, 18], [26, 29]]) {
    const p = (y, k, v) => O.at(k, y, v)
    f.cara([p(-1, 1.6, v0), p(-1, 1.6, v1), p(7.2, 0, v1), p(7.2, 0, v0)], 'aplanado'); f.cara([p(-1, 0, v0), p(-1, 1.6, v0), p(7.2, 0, v0)], 'aplanado'); f.cara([p(-1, 1.6, v1), p(-1, 0, v1), p(7.2, 0, v1)], 'aplanado')
  }
  // Vano ovalado a la derecha de la portada.
  f.cara(Array.from({ length: 14 }, (_, i) => L.at(19.2 + 0.55 * Math.cos(i / 7 * Math.PI), 5.6 + 0.85 * Math.sin(i / 7 * Math.PI), -0.05)), 'sombra')
  // Portada de dos cuerpos con columnas pareadas y remate mixtilíneo.
  const C = 12.4, S = lugar(...((p) => [p[0], p[1]])([-17.4 + C * Math.cos(24.2 * Math.PI / 180), -11.6 - C * Math.sin(24.2 * Math.PI / 180)]), 24.2)
  const q = (u0, u1, v0, v1, y0, y1, p = 'aplanado', t = p) => f.prisma(S.pl(u0, u1, v0, v1), y0, y1, p, t), r = 0.98
  q(-4, -r, -0.25, 0.9, -1, 9.9); q(r, 4, -0.25, 0.9, -1, 9.9); q(-r, r, -0.25, 0.9, 4.2, 9.9)
  cinta(f, S, arco(0, 3.2, r, n), arco(0, 3.2, r, n).map(([u]) => [u, 4.21]), -0.25, 0.9, 'aplanado')
  q(-r, r, 0.4, 0.8, -1, 4.2, 'madera')
  if (detalle) { cinta(f, S, arco(0, 3.2, r, n), arco(0, 3.2, r + 0.32, n), -0.4, -0.25, CAN); q(-0.18, 0.18, -0.5, -0.25, 4.1, 4.75, CAN) }
  for (const s of [-1, 1]) {
    if (detalle) q(...[s * r, s * (r + 0.3)].sort((x, y) => x - y), -0.38, -0.25, 0, 3.2, CAN)
    q(...[s * 2.45, s * 4.1].sort((x, y) => x - y), -0.75, -0.25, 0, 0.8, CAN)
    for (const u of detalle ? [2.85, 3.65] : [3.25]) {
      fuste(f, S.pt(s * u, -0.42), [[0.27, 0.8], [0.21, 1], [0.19, 4.7], [0.28, 5]], detalle)
      fuste(f, S.pt(s * u, -0.42), [[0.25, 6.4], [0.19, 6.6], [0.17, 9], [0.26, 9.25]], detalle)
    }
    // Nichos a los lados de la ventana del coro.
    f.cara([[-0.33, 6.95], [0.33, 6.95], ...arco(0, 8, 0.33, 6)].map(([u, y]) => S.at(s * 1.9 + u, y, -0.29)), 'cantera-clara', 0.72)
    if (detalle) q(s * 1.9 - 0.42, s * 1.9 + 0.42, -0.5, -0.25, 6.75, 6.95, CAN)
  }
  for (const [y, g, w] of [[5, 0.35, 4.15], [5.85, 0.4, 4.35], [9.25, 0.3, 4.15], [9.9, 0.45, 4.4]]) q(-w, w, -0.75 - (w > 4.2 ? 0.2 : 0), 0.95, y, y + g, CAN)
  q(-0.62, 0.62, -0.3, -0.25, 6.6, 8.1, 'sombra'); q(-0.95, 0.95, -0.45, -0.25, 8.15, 8.4, CAN); perfil(f, S, [[-0.9, 8.4], [0.9, 8.4], [0, 8.95]], -0.42, -0.25, CAN)
  if (detalle) { q(-0.85, -0.62, -0.38, -0.25, 6.45, 8.15, CAN); q(0.62, 0.85, -0.38, -0.25, 6.45, 8.15, CAN); for (const u of [-0.3, 0, 0.3]) f.tubo(S.at(u, 6.6, -0.36), S.at(u, 8.1, -0.36), 0.025, 'metal', 3) }
  const media = [[4, 10.35], [4, 10.75], [3.55, 10.85], [3.05, 11.15], [2.65, 11.6], [2.35, 12.05], [1.7, 12.05], [1.5, 12.4], [1.1, 12.85], [0.55, 13.1]], R = [...media, ...[...media].reverse().map(([x, y]) => [-x, y])]
  const base = R.map(([x]) => [x, 10.34]); cinta(f, S, base, R, -0.1, 0.7, 'aplanado')
  if (detalle) cinta(f, S, R.slice(1, -1).map(([x, y]) => [x, y - 0.02]), R.slice(1, -1).map(([x, y]) => [x * 1.02, y + 0.2]), -0.25, 0.8, CAN)
  f.cara([[-0.42, 10.7], [0.42, 10.7], ...arco(0, 12, 0.42, 6)].map(([u, y]) => S.at(u, y, -0.14)), CAN, 0.72)
  if (detalle) { cinta(f, S, arco(0, 12, 0.42, 8), arco(0, 12, 0.62, 8), -0.3, -0.1, CAN); torno(f, S.pt(0, -0.2), [[0.2, 10.75], [0.13, 11.7], [0.11, 12.1], [0, 12.25]], 6, 'blanco') }
  for (const [u, y] of [[2.1, 12.2], [1.15, 12.95]]) for (const s of [-1, 1]) remate(s * u, 0.3, y, 0.95, 0.26, S)
  q(-0.35, 0.35, 0, 0.6, 13.1, 13.5, CAN)
  f.tubo(S.at(0, 13.4, 0.3), S.at(0, 16, 0.3), 0.06, 'metal', 4); f.tubo(S.at(-0.75, 15.2, 0.3), S.at(0.75, 15.2, 0.3), 0.06, 'metal', 4)
  // Torre de dos cuerpos: campanas abajo, reloj de cuatro carátulas arriba.
  const g = 24.2 * Math.PI / 180, cu = 6, cv = 2.42, T = (giro) => lugar(-17.4 + cu * Math.cos(g) + cv * Math.sin(g), -11.6 + cv * Math.cos(g) - cu * Math.sin(g), 24.2 + giro), t = T(0)
  const cubo = (m, y0, y1, p = 'aplanado', k = p) => f.prisma(t.pl(-m, m, -m, m), y0, y1, p, k)
  cubo(2.4, 7.5, 9); cubo(2.6, 8.9, 9.15, CAN); cubo(2.48, 9.15, 9.4, CAN); cubo(1.6, 9.4, 9.45, 'sombra')
  for (const h of [0, 90, 180, 270]) {
    const K = T(h), k = (u0, u1, v0, v1, y0, y1, p = 'aplanado') => f.prisma(K.pl(u0, u1, v0, v1), y0, y1, p)
    k(-2.25, -0.9, -2.25, -1.6, 9.4, 14.6); k(0.9, 1.6, -2.25, -1.6, 9.4, 14.6)
    const A = arco(0, 12.5, 0.9, n); cinta(f, K, A, A.map(([u]) => [u, 14.6]), -2.25, -1.6, 'aplanado')
    if (detalle) {
      cinta(f, K, A, arco(0, 12.5, 1.1, n), -2.33, -2.25, CAN); k(-1.15, -0.88, -2.35, -1.6, 12.35, 12.52, CAN); k(0.88, 1.15, -2.35, -1.6, 12.35, 12.52, CAN)
      // Barandal y campana de cada vano.
      for (const y of [9.6, 10.7]) f.tubo(K.at(-1.15, y, -2.6), K.at(1.15, y, -2.6), 0.03, 'metal', 3)
      for (let u = -1.15; u < 1.2; u += 0.3) f.tubo(K.at(u, 9.4, -2.6), K.at(u, 10.7, -2.6), 0.02, 'metal', 3)
      for (const u of [-1.15, 1.15]) f.tubo(K.at(u, 10.7, -2.6), K.at(u, 10.7, -2.2), 0.03, 'metal', 3)
      // Pilastras de esquina.
      for (const s of [-1, 1]) { k(s * 1.95 - 0.33, s * 1.95 + 0.33, -2.36, -2.25, 9.4, 14.6); k(s * 1.85 - 0.33, s * 1.85 + 0.33, -2.24, -2.12, 15.9, 19.5) }
    }
    if (detalle || h % 180 === 0) torno(f, K.pt(0, -1.45), [[0.62, 11], [0.5, 11.3], [0.38, 11.95], [0.2, 12.2], [0.08, 12.45]], detalle ? 10 : 5, 'oxido')
    if (detalle) f.tubo(K.at(-1, 12.6, -1.45), K.at(1, 12.6, -1.45), 0.1, 'madera', 4)
    // Carátula.
    const o = (R, s) => Array.from({ length: detalle ? 20 : 10 }, (_, i) => { const w = i / (detalle ? 10 : 5) * Math.PI; return K.at(R * Math.cos(w), 18.1 + R * Math.sin(w), s) })
    f.cara(o(0.56, -2.17), 'metal'); f.cara(o(0.47, -2.2), 'blanco')
    if (detalle) { f.tubo(K.at(0, 18.1, -2.23), K.at(-0.05, 18.48, -2.23), 0.03, 'metal', 3); f.tubo(K.at(0, 18.1, -2.23), K.at(-0.22, 18.28, -2.23), 0.035, 'metal', 3) }
    remate(-2.05, -2.05, 19.9, 1.15, 0.24, K)
  }
  cubo(2.45, 14.6, 14.85, CAN); cubo(2.32, 14.85, 15.3); cubo(2.55, 15.3, 15.55, CAN); cubo(2.4, 15.55, 15.75, CAN)
  cubo(2.12, 15.75, 19.5); cubo(2.32, 19.5, 19.7, CAN); cubo(2.42, 19.7, 19.9, CAN)
  // Cupulín ochavado, linterna y cruz.
  const o = t.pt(0, 0), z = -g + Math.PI / 8
  torno(f, o, [[1.75, 19.9], [1.75, 20.6], [1.88, 20.62], [1.88, 20.75], [1.3, 21.1], [0.85, 21.5], [0.55, 21.95]], 8, 'aplanado', z)
  torno(f, o, [[0.5, 21.75], [0.46, 22.75], [0.6, 22.78], [0.6, 22.9], [0.12, 23.15], [0, 23.2]], 8, 'aplanado', z)
  if (detalle) for (const h of [0, 90, 180, 270]) { const K = T(h); f.prisma(K.pl(-0.22, 0.22, -1.7, -1.55), 20, 20.5, 'sombra'); f.prisma(K.pl(-0.12, 0.12, -0.52, -0.4), 21.95, 22.6, 'sombra') }
  f.tubo([o[0], 23.1, o[1]], [o[0], 24.7, o[1]], 0.05, 'metal', 4); f.tubo(t.at(-0.5, 24.15, 0), t.at(0.5, 24.15, 0), 0.05, 'metal', 4)
  // Atrio: barda con reja, pilares con copones y tres portadas.
  const E = [[-17.4, -11.6], [-20.2, -32.2], [2.2, -32.7], [4, -21.2]], lado = (p, s) => { const e = s[0] - p[0], m = s[1] - p[1]; return [lugar(p[0], p[1], -Math.atan2(m, e) * 180 / Math.PI), Math.hypot(e, m)] }
  const tramo = (p, s, vanos, pilares) => {
    const [B, l] = lado(p, s); let x = 0
    for (const [u, w] of [...vanos, [l, 0]]) {
      const fin = u - w / 2
      if (fin - x > 0.3) {
        f.prisma(B.pl(x, fin, -0.2, 0.2), -1, 1.35, 'aplanado'); f.tubo(B.at(x, 2.75, 0), B.at(fin, 2.75, 0), 0.03, 'metal', 3)
        if (detalle) for (let y = x + 0.25; y < fin; y += 0.55) f.tubo(B.at(y, 1.35, 0), B.at(y, 3, 0), 0.02, 'metal', 3)
      }
      x = u + w / 2
    }
    for (const u of pilares) { f.prisma(B.pl(u - 0.35, u + 0.35, -0.35, 0.35), -1, 2.75, detalle ? CAN : 'aplanado'); if (detalle) f.prisma(B.pl(u - 0.45, u + 0.45, -0.45, 0.45), 2.75, 2.95, CAN); torno(f, B.pt(u, 0), detalle ? [[0.18, 2.9], [0.15, 3.05], [0.4, 3.35], [0.36, 3.5], [0, 3.6]] : [[0.3, 2.75], [0, 3.6]], detalle ? 8 : 4, CAN) }
    for (const [u, w] of vanos) { const e = p[0] + (s[0] - p[0]) * u / l, m = p[1] + (s[1] - p[1]) * u / l; portada(f, lugar(e, m, -Math.atan2(s[1] - p[1], s[0] - p[0]) * 180 / Math.PI), detalle, w > 5.9 ? 2.9 : 2.4, w > 5.9 ? 7 : 6.3) }
  }
  tramo(E[0], E[1], [[8.6, 5.3]], [1.2, 12.4, 16.4]); tramo(E[1], E[2], [[12, 6]], [0, 4.3, 8.2, 15.8, 19]); tramo(E[2], E[3], [[7.2, 5.3]], [0, 3.4])
  return f
}
