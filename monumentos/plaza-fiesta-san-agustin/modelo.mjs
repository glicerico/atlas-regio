// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { metal: [0, '#8b9197'], aplanado: [1, '#9c4130'], piedra: [2, '#d6cab4'], concreto: [3, '#b0aba0'], azotea: [4, '#d9d6cd'], vidrio: [5, '#2c3d45'], sombra: [6, '#2c2d31'], lamina: [7, '#4b478f'] }
export const ficha = {
  // La altura es la de la torre de hotel de Fashion Drive, la más alta del conjunto, estimada con el satélite y sus 18 pisos.
  name: 'Plaza Fiesta San Agustín y Fashion Drive', center: [-100.3371, 25.6508], height_m: 84, height_source: ESTIMADA,
  visor: { nota: 'La altura es la de la torre de hotel de Fashion Drive.', categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-12.8, -66.6, 14], [202.6, 46.4, 4], [208.4, -45.4, 4]], vista: { zoom: 15.7, rumbo: 215, inclinacion: 60 } },
}
// u y v siguen las calles de la plaza (15.5° a la derecha del oriente y del norte). El terreno baja unos 10 m del suroeste a Fashion Drive.
const L = lugar(0, 0, 15.5)
const pl = (pts) => pts.map(([u, v]) => L.pt(u, v))
const LETRAS = { F: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.5, 0.65, 0.5]], A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.18, 0.35, 0.72, 0.35]], S: [[0, 0, 0.8, 0], [0.8, 0, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0, 0.5, 0, 1], [0, 1, 0.8, 1]], H: [[0, 0, 0, 1], [0.8, 0, 0.8, 1], [0, 0.5, 0.8, 0.5]], I: [[0.3, 0, 0.3, 1]], O: [[0, 0, 0.85, 0], [0.85, 0, 0.85, 1], [0.85, 1, 0, 1], [0, 1, 0, 0]], N: [[0, 0, 0, 1], [0, 1, 0.8, 0], [0.8, 0, 0.8, 1]], D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 0.85, 0.5], [0.85, 0.5, 0.6, 0], [0.6, 0, 0, 0]], R: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0.3, 0.5, 0.85, 0]], V: [[0, 1, 0.45, 0], [0.45, 0, 0.9, 1]], E: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.5, 0.65, 0.5], [0, 0, 0.8, 0]] }

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(1988)
  /** Muro de a a b, de izquierda a derecha visto desde afuera: punto a `t` metros de a y `s` metros hacia afuera. */
  const muro = (p, q) => {
    const a = L.pt(...p), b = L.pt(...q), l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    const en = (t, s) => [a[0] + d[0] * t - d[1] * s, a[1] + d[1] * t + d[0] * s]
    return {
      l, en,
      pano: (t0, t1, y0, y1, panel, tinte = 1, s = 0.15) => { const m = en(t0, s), n = en(t1, s), [ya, yb] = [y1].flat().length > 1 ? y1 : [y1, y1]; f.cara([[m[0], y0, m[1]], [n[0], y0, n[1]], [n[0], yb, n[1]], [m[0], ya, m[1]]], panel, tinte) },
      losa: (t0, t1, s0, s1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma([en(t0, s1), en(t1, s1), en(t1, s0), en(t0, s0)], y0, y1, panel, techo, tinte),
    }
  }
  const piso = (pts, y, panel, tinte = 1) => f.cara(pl(pts).map(([x, z]) => [x, y, z]), panel, tinte)
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = 'azotea', tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  /** Equipos de aire y cuartos de máquinas regados sobre una azotea. */
  const equipos = (n, u0, u1, v0, v1, y, alto = 2) => { if (detalle) for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * r(), v = v0 + (v1 - v0) * r(), w = 1.5 + 3 * r(), d = 1.5 + 2.5 * r(); caja(u - w, u + w, v - d, v + d, y, y + alto * (0.6 + 0.8 * r()), 'concreto', 'azotea', 1.1) } }

  // ---- Ala poniente, con el supermercado al norte. Los muros se abren un poco respecto a la retícula.
  const O = (v) => -158.8 + (v + 33.2) * 0.035, E = (v) => -84.2 + (v + 142) * 0.0273
  const ala = (v0, v1, k0, k1, y, panel = 'piedra', techo = 'azotea') => { const x = (v, k) => O(v) + (E(v) - O(v)) * k; f.prisma(pl([[x(v0, k0), v0], [x(v0, k1), v0], [x(v1, k1), v1], [x(v1, k0), v1]]), -1, y, panel, techo) }
  f.prisma(pl([[O(160), 160], [E(160), 160], [-73.8, 239.1], [-97.4, 250.5], [-148.8, 252.1]]), 0, 17.6, 'piedra', 'azotea')
  if (detalle) ala(156, 194, 0.17, 0.62, 20.6)
  ala(45, 160, 0, 1, 16); ala(-24, 45, 0, 0.62, 20.6); ala(-24, 45, 0.62, 1, 6.2, 'concreto', 'concreto')
  f.prisma(pl([[-145.5, -88], [-83, -88], [E(-24), -24], [-146, -24]]), 0, 7.8, 'concreto')
  f.prisma(pl([[-88, 246], [-80, 242], [-74, 253], [-82, 257]]), 0, 20.5, 'aplanado', 'aplanado', 1.6)
  if (detalle) {
    for (let v = 60; v < 150; v += 11) piso([[O(v) + 8, v], [E(v) - 6, v], [E(v) - 6, v + 1], [O(v) + 8, v + 1]], 16.1, 'piedra', 0.6)
    const e = muro([E(45), 45], [E(238), 238]); for (let t = 6; t < e.l; t += 13) e.pano(t, t + 1.4, 0, t > 112 ? 17.4 : 15.8, 'concreto', 0.85, 0.1)
    e.pano(0, 114, 13.6, 14.6, 'concreto', 0.8); e.pano(116, e.l, 15.2, 16.2, 'concreto', 0.8)
  }
  equipos(6, -144, -92, 52, 150, 16); equipos(5, -140, -86, 200, 240, 17.6); equipos(3, -150, -120, -14, 38, 20.6)

  // ---- Bloque del suroeste, cines y tira que une las alas.
  caja(-184, -113, -181.7, -96, 0, 19, 'piedra'); f.prisma(pl([[-204.3, -181.7], [-184, -181.7], [-184, -86.2], [-196.2, -85.3], [-200.7, -89.7]]), 0, 16.4, 'concreto')
  caja(-184, -84, -96, -88, 0, 14, 'concreto'); caja(-113, -84.2, -181.7, -96, 0, 14, 'concreto')
  equipos(5, -178, -120, -172, -104, 19); caja(-84.2, 10, -165, -142.2, 0, 19, 'concreto')
  f.prisma(pl([[-73, -201], [-64.2, -220.6], [6, -220.6], [6, -165], [-73, -165]]), 0, 27.2, 'concreto', 'azotea', 1.15); caja(6, 10, -220.6, -165, 0, 18.6, 'concreto')
  caja(75, 134, -205, -142.2, 0, 22.6, 'piedra'); caja(134, 160, -207, -112, 0, 18.4, 'concreto'); equipos(5, 80, 130, -200, -150, 22.6)

  // ---- Frente sur remodelado: dos niveles de piedra clara y cristal, con estacionamiento en la azotea.
  const Y = 18.4, G = 5
  f.prisma(pl([[10.2, -257.1], [107.8, -254.3], [107.7, -205], [75, -205], [75, -142.2], [10, -142.2]]), 0, Y, 'piedra', null)
  piso([[10.2, -257.1], [107.8, -254.3], [107.7, -205], [10, -205]], Y, 'concreto', 0.62); piso([[10, -205], [75, -205], [75, -142.2], [10, -142.2]], Y, 'concreto', 0.62)
  const s = muro([10.2, -257.1], [107.8, -254.3]), o = muro([107.8, -254.3], [107.7, -210.5])
  for (const [m, tramos] of [[s, [[0, 38.5], [59.5, s.l]]], [o, [[0, o.l]]]]) for (const [t0, t1] of tramos) {
    m.pano(t0 + 0.6, t1 - 0.6, G, 10.6, 'vidrio'); m.pano(t0 + 0.6, t1 - 0.6, 12.6, 16.2, 'vidrio')
    m.losa(t0, t1, 0, 0.7, Y - 2.1, Y + 0.8, 'piedra')
    if (detalle) { m.losa(t0, t1, 0, 2.2, 10.6, 10.9, 'concreto'); m.losa(t0 + 0.5, t1 - 0.5, 0.7, 3.4, Y - 2, Y - 1.7, 'concreto'); m.losa(t0, t1, 0.1, 0.5, 12.1, 12.8, 'piedra', 'piedra', 0.4); const n = Math.round((t1 - t0) / 7.6); for (let i = 0; i <= n; i++) { const t = t0 + 0.3 + (t1 - t0 - 0.6) * i / n; m.losa(t - 0.3, t + 0.3, 0, 0.8, 0, Y - 2, 'concreto', null) } }
  }
  s.pano(38.5, 59.5, G, 16, 'sombra'); if (detalle) s.losa(38, 60, -3, 1.4, 15.8, Y + 2.8, 'piedra'); else s.pano(38, 60, 15.8, Y + 2.8, 'piedra', 1, 0.8) 
  if (detalle) { s.losa(39, 59, 1.4, 4.6, 15.8, 16.1, 'concreto'); for (const t of [39, 45.5, 52, 58.4]) s.losa(t, t + 0.6, 0.4, 1, 0, 15.8, 'concreto', null); s.losa(46.5, 51.5, 0.3, 1.2, 10.4, 11.4, 'concreto'); s.pano(43, 55, 17.7, 18.4, 'sombra', 1, 1.55) }
  if (detalle) {
    caja(108, 162, -212, -205, 0, Y + 4, 'piedra', 'piedra')
    caja(52, 62, -238, -230, Y, Y + 4.4, 'piedra', 'piedra'); caja(112, 152, -218, -212, 10, 10.6, 'concreto')
    // Rayas de los cajones y techo de dos aguas de los locales de la azotea.
    for (let k = 0; k < 6; k++) { const v = -243 + k * 15; piso([[16, v], [k < 1 ? 48 : 72, v], [k < 1 ? 48 : 72, v + 0.5], [16, v + 0.5]], Y + 0.06, 'azotea') }
    for (let k = 0; k < 16; k++) { const v = -245.6 + Math.floor(r() * 6) * 15 + (r() < 0.5 ? 0 : 5.2), u = 17 + Math.floor(r() * 20) * 2.7; if (u < 48 || v > -226) caja(u, u + 1.9, v, v + 4.3, Y, Y + 1.4, ['azotea', 'sombra', 'metal', 'azotea', 'vidrio'][k % 5], ['azotea', 'sombra', 'metal', 'azotea', 'vidrio'][k % 5]) }
    caja(12, 74, -152, -144, Y, Y + 2.6, 'piedra', null)
    const [a, b, c, d] = L.pl(11, 75, -153, -143), [m, n] = [L.pt(11, -148), L.pt(75, -148)], h = ([x, z], y) => [x, y, z]
    f.cara([h(a, Y + 2.6), h(b, Y + 2.6), h(n, Y + 5), h(m, Y + 5)], 'piedra', 0.42); f.cara([h(c, Y + 2.6), h(d, Y + 2.6), h(m, Y + 5), h(n, Y + 5)], 'piedra', 0.42); f.cara([h(b, Y + 2.6), h(c, Y + 2.6), h(n, Y + 5)], 'piedra'); f.cara([h(d, Y + 2.6), h(a, Y + 2.6), h(m, Y + 5)], 'piedra')
    // Rampa blanca que baja de la azotea en la esquina suroeste.
    const eje = [[12, -238, Y], [2, -240, Y - 0.4], [-7, -246, Y - 1.4], [-13, -255, Y - 2.6], [-21, -263, Y - 4], [-32, -266, Y - 5.6], [-45, -265, Y - 7.4], [-58, -262, Y - 9.4], [-70, -259, Y - 11.6]]
    const orilla = eje.map(([u, v, y], i) => { const p = eje[Math.max(0, i - 1)], q = eje[Math.min(eje.length - 1, i + 1)], w = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / w * 4, (q[0] - p[0]) / w * 4]; return [[...L.pt(u + n[0], v + n[1]), y], [...L.pt(u - n[0], v - n[1]), y]] })
    for (let i = 0; i + 1 < orilla.length; i++) {
      const [a, b] = orilla[i], [c, d] = orilla[i + 1], h = ([x, z, y], k = 0) => [x, y + k, z]
      f.cara([h(a), h(c), h(d), h(b)], 'concreto', 0.55); f.cara([h(b, -0.8), h(d, -0.8), h(c, -0.8), h(a, -0.8)], 'concreto', 0.6)
      for (const [p, q] of [[a, c], [b, d]]) { f.cara([h(p, -0.8), h(q, -0.8), h(q, 1.1), h(p, 1.1)], 'azotea'); f.cara([h(q, -0.8), h(p, -0.8), h(p, 1.1), h(q, 1.1)], 'azotea') }
      if (i % 2) { const x = (c[0] + d[0]) / 2, z = (c[1] + d[1]) / 2; f.caja(x, z, 1.4, 1.4, 0, c[2] - 0.8, 'azotea') }
    }
  }

  // ---- Oriente: estacionamiento techado, salas altas y Main Entrance con el Showcenter encima.
  f.prisma(pl([[133.6, -108], [258.1, -107.8], [253.4, -26], [135, -26]]), -4, 21.4, 'concreto', 'azotea')
  caja(134.8, 178, -33, 54.6, -5, 32.6, 'metal', 'azotea', 1.35); equipos(6, 140, 172, -28, 50, 32.6, 1.6)
  const n1 = muro([253.4, -26], [186, -26]), e1 = muro([258.1, -107.8], [253.4, -26]), s1 = muro([224, -108], [258.1, -107.8])
  for (let k = 0; k < (detalle ? 4 : 0); k++) for (const [m, y0] of [[e1, 3.4], [s1, 6]]) m.pano(1.5, m.l - 1.5, y0 + k * 4.2, y0 + 2 + k * 4.2, 'sombra')
  if (detalle) for (let t = 2; t < n1.l - 2; t += 4) n1.pano(t, t + 2.2, 0, 19.6, 'sombra')
  piso([[190, -66], [238, -66], [238, -34], [190, -34]], 21.5, 'piedra', 0.95)
  caja(160, 206, -150, -112, 0, 25.8, 'concreto'); caja(160, 222.5, -221.4, -150, 0, 45, 'concreto', 'azotea', 1.08); if (detalle) caja(196, 220, -216, -176, 45, 47.6, 'concreto')
  caja(206, 224, -172, -112, 0, 19.4, 'azotea')
  const ma = muro([224, -172], [224, -112]), so = muro([160, -221.4], [222.5, -221.4]), eo = muro([222.5, -221.4], [222.5, -150]), po = muro([160, -150], [160, -221.4])
  ma.pano(4, 56, 4, 8.6, 'vidrio'); if (detalle) ma.losa(8, 50, 0, 5, 12.4, 12.9, 'sombra'); ma.pano(8, 50, 9.4, 12.4, 'sombra')
  if (detalle) {
    for (let k = 0; k < 46; k++) { const t = 1 + k * 1.27, y = 9.4 + 7 * r(), h = 2.4 + 2.6 * r(); ma.pano(t, t + 0.55, Math.max(y, 13), Math.min(y + h, 19.1), k % 3 ? 'sombra' : 'metal') }
    ma.losa(8, 50, 0, 4.4, 8.6, 9, 'concreto'); for (let t = 9; t < 50; t += 10) ma.losa(t, t + 0.6, 4, 4.5, 2, 12.4, 'sombra', null)
    // Losas de concreto acanaladas del Showcenter, con ventanas y balcones hacia la plaza.
    for (const m of [so, eo, po]) for (let t = 3 + 3 * r(); t < m.l - 2; t += 2.5 + 5 * r()) m.pano(t, t + 0.5 + 0.7 * r(), 16 + 6 * r(), 44.6, 'concreto', 0.72 + 0.2 * r())
    so.pano(4, 12, 30, 41, 'vidrio'); so.pano(20, 33, 25, 28, 'sombra'); so.losa(19, 34, 0, 1.6, 24.4, 25, 'piedra', 'piedra', 0.55); so.pano(22, 34, 33, 36, 'sombra'); so.losa(21, 35, 0, 1.6, 32.4, 33, 'piedra', 'piedra', 0.55)
    so.pano(48, 54, 8, 22, 'vidrio')
  }
  equipos(3, 164, 200, -145, -118, 25.8); equipos(4, 164, 192, -214, -156, 45)

  // ---- Fashion Drive: fachada plegada de acero inoxidable alrededor de la esquina.
  const S = -4.5, T = 19.4
  const pts = [[249.6, 55.2, 21], [249.4, 64.8, 21.6], [242, 85.4, 21.2], [227.3, 109.8, 20.8], [221.4, 115.6, 23.6], [218.5, 116.7, 23.4], [208.6, 109.5, 20.6], [195.7, 126.7, 21.4], [201.5, 135.7, 25], [198.8, 142.7, 24], [177.9, 155.4, 21.6], [141.9, 166.8, 23.4], [139.6, 157.7, 22], [138.3, 54.7, 20.4]]
  const muros = pts.map((p, i) => { const q = pts[(i + 1) % pts.length], m = muro(p, q); if (i !== 6) m.pano(0, m.l, S, [p[2], q[2]], 'metal', [0.95, 0.8, 1, 0.9, 1.15, 0.85, 1, 0.85, 1.2, 0.95, 0.85, 0.8, 0.8, 0.9][i], 0); return m })
  piso(pts.slice(0, 4).concat([[208.6, 109.5], [185, 80], [178, 55]]).map(([u, v]) => [u, v]), T, 'azotea'); piso([pts[3], pts[4], pts[5], pts[6]], T + 0.4, 'metal')
  piso([[138.3, 54.7], [165, 55], [172, 88], [195.7, 126.7], [201.5, 135.7], [198.8, 142.7], [177.9, 155.4], [141.9, 166.8]], T, 'azotea')
  // Pretil inclinado: el metal da la vuelta hacia la azotea.
  for (const i of detalle ? [0, 1, 2, 3, 8, 9, 10] : []) { const p = pts[i], q = pts[i + 1], a = muros[i].en(0, 0), b = muros[i].en(muros[i].l, 0), c = muros[i].en(muros[i].l + (i === 3 ? -1 : 0), -3), d = muros[i].en(0, -3); f.cara([[a[0], p[2], a[1]], [b[0], q[2], b[1]], [c[0], T, c[1]], [d[0], T, d[1]]], 'metal', 1.15) }
  // Lucernario largo sobre la calle interior, de la entrada a las salas altas.
  const luz = [[[208.6, 109.5], [195.7, 126.7], 20.8], [[196, 92], [180, 104], 21.8], [[186, 74], [168, 82], 23], [[178, 54.6], [158, 54.6], 25.4]]
  for (let i = 0; i < 3; i++) {
    const [a, b, y] = luz[i], [c, d, z] = luz[i + 1], q = ([u, v], h) => { const [x, w] = L.pt(u, v); return [x, h, w] }
    f.cara([q(a, y), q(b, y), q(d, z), q(c, z)], 'azotea', 0.94); f.cara([q(c, T), q(a, T), q(a, y), q(c, z)], 'metal'); f.cara([q(b, T), q(d, T), q(d, z), q(b, y)], 'metal')
    if (detalle) for (let k = 0; k < 4; k++) { const e = (p, o, t) => [p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t], t = (k + 0.4) / 4, h = y + (z - y) * t + 0.1; f.cara([q(e(a, c, t), h), q(e(b, d, t), h), q(e(b, d, t + 0.09), h + 0.02), q(e(a, c, t + 0.09), h + 0.02)], 'vidrio', 2.2) }
  }
  // Entrada: gran cristal remetido, marquesina con el nombre y terraza sobre columnas.
  const en = muros[6]; en.pano(0, en.l, S, 17.4, 'vidrio', 1.3, 0); en.losa(-0.5, en.l + 0.5, 0, 2.4, 17.4, 20.8, 'metal')
  f.prisma(pl([[208.6, 109.5], [219.6, 118.6], [203.5, 137.5], [195.7, 126.7]]), 3.2, 4.6, 'sombra', 'concreto')
  if (detalle) {
    for (let i = 1; i < 9; i++) en.pano(en.l * i / 9 - 0.12, en.l * i / 9 + 0.12, 4.6, 17.4, 'metal', 0.7, 0.1); for (const y of [8.6, 12.8]) en.pano(0, en.l, y, y + 0.3, 'metal', 0.7, 0.12)
    for (const [u, v] of [[216.6, 119.4], [210.6, 126.4], [204.8, 133.2]]) f.tubo(L.at(u, S, v), L.at(u, 3.2, v), 0.5, 'azotea', 6)
    const k = L.pt(207, 122); f.caja(...k, 4.6, 4, 4.6, 7.8, 'metal', 0.4); f.prisma(Array.from({ length: 12 }, (_, i) => [k[0] + 4 * Math.cos(-i * Math.PI / 6), k[1] + 4 * Math.sin(-i * Math.PI / 6)]), 7.8, 9.2, 'aplanado', 'sombra', 1.6)
    let t = 1.4; for (const c of 'FASHION DRIVE') { for (const [x0, y0, x1, y1] of LETRAS[c] ?? []) { const w = Math.hypot(x1 - x0, y1 - y0) * 1, nx = -(y1 - y0) / w * 0.12, ny = (x1 - x0) / w * 0.12, h = (x, y) => { const p = en.en(t + x * 1.35, 2.6); return [p[0], 20.2 + y * 2, p[1]] }; const q = [h(x0 - nx, y0 - ny), h(x1 - nx, y1 - ny), h(x1 + nx, y1 + ny), h(x0 + nx, y0 + ny)]; f.cara(q, 'azotea', 1.2) } t += c === ' ' ? 0.8 : c === 'I' ? 1.1 : 1.6 }
  } else en.pano(1.5, en.l - 1.5, 18.6, 20, 'azotea', 1, 2.5)
  // Terrazas de restaurantes: hueco oscuro, losa volada y toldo de lámina.
  const terraza = (m, t0, t1, y, alto = 4.4, vuelo = 1.8) => { m.pano(t0, t1, y, y + alto, 'sombra'); if (!detalle) return; { m.losa(t0 - 0.4, t1 + 0.4, 0, vuelo, y - 1.3, y, 'sombra', 'concreto', 1.2); m.losa(t0, t1, 0, vuelo + 0.6, y + alto, y + alto + 0.35, 'metal'); m.pano(t0, t1, y + 0.1, y + 1, 'vidrio', 2, vuelo) } }
  terraza(muros[0], 2, muros[0].l, 6); terraza(muros[1], 0, 9, 6); terraza(muros[2], 2.5, 25.5, 4.8); terraza(muros[2], 2.5, 25.5, 11.4, 4)
  terraza(muros[9], 2, muros[9].l, 5, 4, 2.6); terraza(muros[10], 0, 33.5, 5, 4, 2.6); terraza(muros[4], 0.4, 2.6, 8)
  if (detalle) {
    for (const [m, a, b] of [[muros[1], 1, 20], [muros[2], 2.5, 25.5], [muros[9], 3, 24], [muros[10], 1, 33]]) for (let t = a; t < b - 3; t += 6.4) { m.pano(t, Math.min(t + 4.8, b), S, 3.3, 'vidrio', 1.4); m.pano(Math.min(t + 4.8, b), Math.min(t + 6.4, b), S, 3.3, 'piedra') }
    muros[8].pano(1, 6.6, 9, 15, 'vidrio', 2.4); muros[7].pano(3, 9.5, 10, 15, 'vidrio', 1.2)
    const g = muros[9], q = (t, y) => { const p = g.en(t, 0.2); return [p[0], y, p[1]] }; f.cara([q(3, 9.8), q(20, 9.8), q(3.4, 21)], 'sombra', 1.6)
    muros[10].pano(1, 12.5, 9.8, 20, 'vidrio', 4); muros[10].pano(16, 29, 10.4, 17.4, 'vidrio', 1.1); for (let t = 3.8; t < 12; t += 2.8) muros[10].pano(t, t + 0.15, 9.8, 20, 'azotea', 1, 0.2)
    // Juntas diagonales de las escamas de acero.
    for (const [i, a, b] of [[1, 10, 21], [3, 0, 8], [2, 0, 28], [10, 13, 37]]) { const m = muros[i], t0 = pts[i][2]; for (let t = a; t < b - 2; t += 3.2) { const y = i === 3 ? 3 + 2 * (t - a) : 17.5; const h = (x, y) => { const p = m.en(x, 0.12); return [p[0], y, p[1]] }; f.cara([h(t, y), h(t + 0.14, y), h(t + 2.1, Math.min(t0, 20.4)), h(t + 1.96, Math.min(t0, 20.4))], 'metal', 0.6) } }
  }
  equipos(15, 190, 236, 62, 98, T, 2.6); equipos(4, 144, 190, 146, 154, T, 3); caja(140.5, 156, 60, 112, T, T + 1.4, 'piedra')
  if (detalle) { piso([[158, 98], [166, 96], [167, 101], [159, 103]], T + 0.1, 'lamina', 2.6); caja(142, 184, 143.5, 150, T, T + 4, 'azotea') }

  // Torre del hotel de Fashion Drive: vidrio oscuro por pisos y corona quebrada.
  const torre = [[148, 118, 83], [183, 117, 82], [186, 128, 84], [184, 140, 81.4], [166, 143.6, 80.2], [148, 141, 83.4]], N = detalle ? 18 : 3, Y0 = T, Y1 = 78.4
  torre.forEach((p, i) => {
    const q = torre[(i + 1) % 6], m = muro(p, q), n = Math.max(1, Math.round(m.l / 8.5)), h = (Y1 - Y0) / N
    for (let k = 0; k < N; k++) {
      if (detalle) { for (let j = 0; j < n; j++) m.pano(m.l * j / n, m.l * (j + 1) / n, Y0 + k * h + 0.5, Y0 + (k + 1) * h, 'vidrio', 0.55 + 0.65 * r() + (r() < 0.12 ? 0.8 : 0), 0); m.pano(0, m.l, Y0 + k * h, Y0 + k * h + 0.5, 'concreto', 0.4, 0.12) } else m.pano(0, m.l, Y0 + k * h, Y0 + (k + 1) * h, 'vidrio', 0.8 + 0.2 * k, 0)
    }
    m.pano(0, m.l, Y1, [p[2], q[2]], 'vidrio', 0.9, 0); if (detalle) { const a = m.en(0, 0), b = m.en(m.l, 0); f.cara([[b[0], Y1, b[1]], [a[0], Y1, a[1]], [a[0], p[2], a[1]], [b[0], q[2], b[1]]], 'sombra') }
    if (i === 2 && detalle) m.losa(8.6, 9.6, 0, 0.25, Y0, 81, 'sombra')
  })
  piso(torre, Y1, 'azotea'); if (detalle) caja(158, 166, 124, 132, Y1, 83.6, 'azotea')

  // ---- Hotel de muros rojos: frente ciego, celosía azul remetida y torre de escaleras más alta.
  const B = -4.5, R1 = 69.4, R2 = 81.4
  caja(213, 235.6, -3, 30.8, B, R1, 'aplanado', 'aplanado'); if (detalle) { caja(185.6, 199, -3, 28.6, B, R2, 'aplanado', 'aplanado'); caja(199, 213, -3, 26, B, R2, 'aplanado', 'aplanado'); caja(199, 213, 26, 28.6, B, 25, 'aplanado', 'aplanado'); caja(199, 213, 26, 28.6, R1, R2, 'aplanado', 'aplanado') } else caja(185.6, 213, -3, 28.6, B, R2, 'aplanado', 'aplanado')
  if (detalle) caja(179, 186, -20, 30, B, 13, 'aplanado', 'aplanado')
  caja(186, 236, 30.8, 54, B, 11.4, 'aplanado', 'aplanado', 0.9); caja(186, 236, -25, -3, B, 5.4, 'aplanado', 'aplanado', 0.9)
  f.prisma(pl([[243, -2], [250.5, 1], [243.5, 6]]), B, 23.6, 'aplanado'); if (detalle) f.prisma(pl([[235.6, 20], [243.6, 3], [244.8, 4], [237, 24]]), B, 7, 'aplanado')
  if (detalle) caja(236, 252, 30, 54, B, 8, 'piedra', 'concreto', 0.65)
  const az = muro([213, detalle ? 26 : 28.6], [199, detalle ? 26 : 28.6]); az.pano(0, az.l, 26, R1, 'lamina'); az.pano(0, az.l, 25, 32, 'vidrio', 0.8, 0.2)
  const oriente = muro([235.6, -3], [235.6, 30.8]), sur = muro([185.6, -3], [235.6, -3]), pte = muro([185.6, 28.6], [185.6, -3])
  if (detalle) {
    for (let k = 0; k < 10; k++) for (const t of [1.2, 5.3, 9.6]) az.pano(t, t + 3, 33.6 + k * 3.55, 35.2 + k * 3.55, 'azotea', 0.6, 0.2)
    for (let k = 0; k < 14; k++) for (let j = 0; j < 8; j++) oriente.pano(2 + j * 4, 3.7 + j * 4, 14 + k * 3.85, 15.6 + k * 3.85, 'azotea', 0.5)
    for (let k = 0; k < 14; k++) { for (const [a, b] of [[4, 24], [29, 47]]) sur.pano(a, b, 14 + k * 3.85, 15.5 + k * 3.85, 'sombra'); }
    oriente.losa(15, 21, 0, 1.6, 40, 41, 'aplanado'); oriente.pano(15, 21, 41, 45, 'lamina', 2); for (const u of [189, 194]) caja(u, u + 2.4, 28.6, 30, R1 + 3, R1 + 5.4, 'metal')
  } else { for (let k = 0; k < 3; k++) oriente.pano(3, 31, 16 + k * 18, 20 + k * 18, 'sombra') }
  return f
}
