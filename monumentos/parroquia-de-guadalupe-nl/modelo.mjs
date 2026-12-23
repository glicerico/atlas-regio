// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#b9785c'], blanco: [1, '#ece8de'], 'ladrillo-rojo': [2, '#8c3b2e'], 'aplanado-amarillo': [3, '#ebcb78'], 'muro-azul': [4, '#3c93c4'], vitral: [5, '#35505f'], sombra: [6, '#46423d'], azotea: [7, '#c3bdb1'] }
export const ficha = {
  name: 'Parroquia y Santuario de Nuestra Señora de Guadalupe', center: [-100.26021, 25.6769], height_m: 36.7, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Santuario de Guadalupe', 'Parroquia de Guadalupe, Nuevo León'], estimada: true, quita: [[3.3, 0.4, 9], [2.5, -25.7, 5]], vista: { zoom: 18.2, rumbo: 288, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), rojo = 'ladrillo-rojo', oro = 'aplanado-amarillo'
  const L = lugar(38.4, 1.7, -90) // las dos fachadas miran al oriente, a la plaza
  const cajas = (K) => (u0, u1, v0, v1, y0, y1, p = 'ladrillo', t = p) => f.prisma(K.pl(u0, u1, v0, v1), y0, y1, p, t)
  const caja = cajas(L), caras = (p, fn) => p.forEach((a, i) => { const b = p[(i + 1) % 4]; fn(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]), i) })
  // Nave alta, naves laterales y cuerpo trasero.
  caja(-6.5, 6.5, 4.6, 44.4, -1, 16, rojo, 'azotea'); caja(-12.7, 10.2, 5, 44.4, -1, 7.6, rojo, 'azotea'); caja(-12.7, 10.1, 44.4, 67.7, -1, 10, rojo, 'azotea')
  caja(-6.9, 6.9, 6, 44.8, 16, 16.5, 'blanco', 'azotea'); caja(-13.4, 10.8, 5.2, 44.4, 7.6, 7.95, 'blanco', 'azotea')
  if (detalle) { caja(-13.6, -12.7, 5.2, 44.4, 3.7, 3.95, 'blanco'); caja(-3, 0, 50, 54, 10, 12, 'blanco', 'azotea'); for (let i = 0; i < 8; i++) for (const s of [1, -1]) { const v = 7.5 + i * 5; caja(...(s > 0 ? [6.4, 6.8] : [-6.8, -6.4]), v - 0.2, v + 0.2, 7.9, 16, 'blanco'); caja(s * 6.4 - 0.5, s * 6.4 + 0.5, v - 0.35, v + 0.35, 16.5, 17.1, 'blanco') } }
  for (const [a, b] of [[L.pt(6.5, 7.5), L.pt(6.5, 42.5)], [L.pt(-6.5, 42.5), L.pt(-6.5, 7.5)]]) { vanos(f, a, b, 7, 9.2, 1.3, 5.4, 'blanco', { s: 0.08 }); vanos(f, a, b, 7, 9.4, 0.95, 5, 'vitral') }
  for (const [a, b] of [[L.pt(10.2, 6), L.pt(10.2, 44)], [L.pt(-12.7, 44), L.pt(-12.7, 6)]]) { vanos(f, a, b, 8, 0, 3, 3.1, 'sombra', { redondo: true }); vanos(f, a, b, 8, 4.4, 1.2, 2.6, 'vitral') }
  { const [a, b] = [L.pt(-12.7, 67.7), L.pt(-12.7, 45)], [c, d] = [L.pt(10.1, 45), L.pt(10.1, 67.7)]; for (const y of [1.4, 4.6, 7.4]) { vanos(f, a, b, 6, y, 1.3, 1.6, 'vitral'); vanos(f, c, d, 6, y, 1.3, 1.6, 'vitral') } }
  // Arcos sueltos de ladrillo frente al costado sur.
  if (detalle) for (const v of [10.5, 15.5, 20.5]) { const A = arco(-14.9, 3.6, 1.7, 8); cinta(f, L, A, A.map(([u]) => [u, 6.4]), v, v + 0.7, 'ladrillo'); caja(-17.4, -16.6, v, v + 0.7, -1, 6.4) }
  // Fachada: muro de ladrillo, portada de cristal y mural de mosaico con remate curvo.
  caja(-6.8, 6.8, 3.9, 5, -1, 14.6); caja(-6.8, 6.8, 3.8, 5.1, 14.6, 14.95, 'blanco')
  const z = (v) => [L.pt(-6.8, v), L.pt(6.8, v)], [w0, w1] = z(3.9)
  caja(-4.8, 4.8, 3, 4, 0.8, 6.9, 'vitral', 'sombra'); caja(-5, 5, 2.4, 4, 6.8, 7.15, 'sombra')
  for (const u of [-4.85, -1.75, 1.45, 4.55]) caja(u, u + 0.3, 2.1, 3.1, 0.8, 7, 'sombra')
  if (detalle) for (const u of [-3.15, 0, 3.15]) { for (const y of [2.6, 3.8, 5.2]) caja(u - 1.4, u + 1.4, 2.9, 3, y, y + 0.1, 'blanco'); for (const k of [-0.7, 0, 0.7]) caja(u + k - 0.04, u + k + 0.04, 2.9, 3, 0.8, 6.8, 'blanco') }
  vano(f, w0, w1, 1.25, 8.6, 1.9, 5, 'vitral', { redondo: true, s: 0.08 })
  const curva = Array.from({ length: detalle ? 13 : 7 }, (_, i, a = detalle ? 12 : 6) => { const u = 3.2 - 6.4 * i / a; return [u, 15.7 + 1.5 * (1 - (u / 3.2) ** 2)] })
  perfil(f, L, [[-4.7, 7.2], [4.7, 7.2], [4.7, 15.5], ...curva, [-4.7, 15.5]], 3.2, 3.6, 'muro-azul')
  const dibujo = (pts, panel, v, tinte = 1) => { const a = pts.reduce((s, [u, y], i) => { const [p, q] = pts[(i + 1) % pts.length]; return s + u * q - p * y }, 0); f.cara((a > 0 ? pts : [...pts].reverse()).map(([u, y]) => L.at(u, y, v)), panel, tinte) }
  const ovalo = (u, y, a, b, n = detalle ? 14 : 7) => Array.from({ length: n }, (_, i) => [u + a * Math.cos(i / n * 2 * Math.PI), y + b * Math.sin(i / n * 2 * Math.PI)])
  for (const [u, y, a, b] of [[-1.9, 12.4, 1.1, 0.9], [2.2, 12.6, 1.6, 1.1], [1.5, 14.6, 1.3, 0.8], [-1.5, 14.7, 1, 0.7]]) dibujo(ovalo(u, y, a, b), 'blanco', 3.17, 0.85)
  dibujo([[-0.55, 14.6], [0.55, 14.6], [0.25, 17], [-0.25, 17]], oro, 3.15); dibujo(ovalo(0, 12.6, 1.05, 2.5), oro, 3.14, 1.1) // resplandor
  dibujo([[-0.72, 10.6], [0.72, 10.6], [0.62, 13.4], [0.3, 14.5], [-0.3, 14.5], [-0.62, 13.4]], 'muro-azul', 3.11, 0.45); dibujo([[-0.4, 10.6], [0.45, 10.6], [0.34, 13.6], [-0.34, 13.6]], rojo, 3.09, 2); dibujo(ovalo(0, 14, 0.24, 0.32, 8), 'ladrillo', 3.07, 1.4)
  dibujo([[-3.8, 8.6], [-2.9, 7.7], [-0.5, 7.5], [-0.4, 9.4], [-1.6, 10.2], [-3.4, 10]], 'ladrillo', 3.14, 0.6); dibujo([[0.5, 7.5], [3.4, 7.6], [3.9, 8.8], [3, 9.6], [0.9, 9.8]], 'ladrillo', 3.14, 0.6)
  dibujo([[-2.9, 9.7], [-1.4, 9.7], [-1.5, 11.5], [-2.3, 12.3], [-2.8, 11.2]], 'blanco', 3.11, 0.75); dibujo(ovalo(-2.1, 12.4, 0.26, 0.32, 8), 'ladrillo', 3.09, 0.9) // Juan Diego
  dibujo([[1.2, 9.3], [3.7, 9], [3, 11.3], [2.5, 12.2], [1.7, 12]], 'muro-azul', 3.11, 0.3); dibujo(ovalo(1.95, 12.4, 0.28, 0.32, 8), 'ladrillo', 3.09, 0.9); dibujo(ovalo(-2.6, 15, 0.38, 0.38), rojo, 3.12, 2.2)
  if (detalle) for (const s of [1, -1]) { dibujo([[s * 0.5, 14.2], [s * 1.6, 13.7], [s * 1.7, 14.4], [s * 1, 14.8]], 'muro-azul', 3.1, 0.7); dibujo([[s * 1.4, 14.3], [s * 2.8, 14.2], [s * 2.2, 15.1], [s * 1.6, 15]], 'ladrillo-rojo', 3.1, 1.8) }
  for (let i = 0, n = detalle ? 5 : 1; i < n; i++) caja(-6.6, 6.6, -1.6 + i * 0.4, 5, -1, 0.8 * (i + 1) / n, 'azotea')
  // Torres gemelas.
  for (const s of [1, -1]) {
    const T = lugar(36, 1.7 + s * 9, -90), t = cajas(T), m = 2.4
    f.prisma(T.pl(-m + 0.12, m - 0.12, -m + 0.12, m - 0.12), -1, 15.4, 'ladrillo')
    for (const y of [4.7, 7.6, 11]) t(-m, m, -m, m, y, y + 0.5, 'blanco')
    t(-m, m, -m, m, 15.2, 16.6, 'blanco', 'azotea')
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const a = i > 0 ? [m - 0.5, m + 0.1] : [-m - 0.1, -m + 0.5], b = j > 0 ? [m - 0.5, m + 0.1] : [-m - 0.1, -m + 0.5], q = T.pl(...a, ...b)
      f.prisma(q, -1, 19.4, 'blanco', null); const c = T.at((a[0] + a[1]) / 2, 20.7, (b[0] + b[1]) / 2)
      caras(q, (x, y) => f.cara([[x[0], 19.4, x[1]], [y[0], 19.4, y[1]], c], 'blanco')); f.tubo(T.at(i * 2.1, 19.1, j * 2.1), T.at(i * 1.45, 20, j * 1.45), 0.16, 'blanco', 4)
    }
    const Q = T.pl(-m + 0.12, m - 0.12, -m + 0.12, m - 0.12)
    caras(Q, (a, b, l, i) => {
      if (i === 0 && s < 0) { // Puerta Santa: vitral con marco barroco
        vano(f, a, b, l / 2, 3.2, 2.1, 4.9, 'blanco', { redondo: true, s: 0.35 }); vano(f, a, b, l / 2, 3.4, 1.25, 4.1, 'vitral', { redondo: true, s: 0.4 }); vano(f, a, b, l / 2, 0.8, 2.6, 2.4, 'blanco', { s: 0.3 }); vano(f, a, b, l / 2, 2.2, 1.1, 0.6, 'muro-azul', { s: 0.34 })
        if (detalle) for (const u of [-1, 1]) torno(f, T.pt(u * 0.95, -m - 0.25), [[0.16, 3.2], [0.22, 4.4], [0.14, 5.6], [0.32, 6.1], [0.3, 6.9]], 6, 'blanco')
      }
      const reja = (y, w, h) => { vano(f, a, b, l / 2, y, w, h, 'blanco', { s: 0.2 }); const c = 3, r = Math.round(h / 0.5); if (detalle && i < 2) for (let k = 0; k < c; k++) for (let j = 0; j < r; j++) vano(f, a, b, l / 2 + (k - 1) * w * 0.28, y + 0.14 + j * (h - 0.2) / r, w * 0.17, h / r * 0.6, 'sombra', { s: 0.24 }); if (!detalle || i > 1) vano(f, a, b, l / 2, y + 0.3, w * 0.6, h - 0.6, 'sombra', { s: 0.24 }) }
      reja(8.5, 1.2, 1.9); if (i || s > 0) reja(12, 1.3, 2.6)
      if (detalle) { f.tubo([a[0], 17.6, a[1]], [b[0], 17.6, b[1]], 0.04, 'sombra', 3); f.tubo([a[0], 17.2, a[1]], [b[0], 17.2, b[1]], 0.03, 'sombra', 3) }
    })
    // Cuerpo alto de celosía blanca, con el campanario abierto y la concha en su base.
    const R0 = 1.6, R1 = 1.32, en = (y) => R0 + (R1 - R0) * (y - 16.6) / 13.6, pl = (r) => T.pl(-r, r, -r, r), Y1 = 29.2
    const [p0, p1, p2] = [pl(R0), pl(R1), pl(0.95)]
    caras(p0, (a, b, l, i) => {
      const j = (i + 1) % 4, k = (h, u) => { const r = en(h) / R0, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, [cx, cz] = T.pt(0, 0), g = r * (1 + 0.03 / R0); return [cx + (x - cx) * g, h, cz + (y - cz) * g] }
      f.cara([[a[0], 16.6, a[1]], [b[0], 16.6, b[1]], [p1[j][0], Y1, p1[j][1]], [p1[i][0], Y1, p1[i][1]]], 'blanco')
      f.cara([[p1[i][0], Y1, p1[i][1]], [p1[j][0], Y1, p1[j][1]], [p2[j][0], 30.3, p2[j][1]], [p2[i][0], 30.3, p2[i][1]]], 'blanco')
      const nc = detalle ? 6 : 1, nf = detalle ? 17 : 1
      for (let c = 0; c < nc; c++) for (let q = 0; q < nf; q++) { const d = 0.76 / nc, e = 9 / nf, u = 0.12 + c * d, y = 20.1 + q * e, g = detalle ? 0.66 : 0.8; f.cara([k(y, u + d * (1 - g) / 2), k(y, u + d * (1 + g) / 2), k(y + e * g, u + d * (1 + g) / 2), k(y + e * g, u + d * (1 - g) / 2)], 'sombra', detalle ? 1.5 : 4) }
      vano(f, a, b, l / 2, 16.7, 1.4, 2, 'sombra', { s: 0.1 }); if (detalle) for (const u of [-0.95, 0.95]) vano(f, a, b, l / 2 + u, 16.6, 0.34, 2.1, 'blanco', { s: 0.22 })
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], c = [(a[0] + b[0]) / 2 - d[1] * 0.3, (a[1] + b[1]) / 2 + d[0] * 0.3] // concha
      const ng = detalle ? 20 : 6; f.cara([[c[0] + d[0] * 1.1, 18.5, c[1] + d[1] * 1.1], ...Array.from({ length: ng + 1 }, (_, x) => { const o = Math.PI * x / ng, r = 1.05 + (detalle ? 0.13 * Math.abs(Math.sin(o * 2.5)) : 0.06); return [c[0] + d[0] * r * Math.cos(o), 18.7 + 1.25 * r * Math.sin(o), c[1] + d[1] * r * Math.cos(o)] }), [c[0] - d[0] * 1.1, 18.5, c[1] - d[1] * 1.1]], 'blanco')
    })
    f.prisma(p2, 30.3, 30.5, 'blanco')
    // Linterna y cúpula azul.
    const n = detalle ? 8 : 4, o = T.pt(0, 0); torno(f, o, [[0.4, 30.4], [0.4, 33.3]], 5, 'sombra')
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * Math.PI, g = (r, y) => T.at(r * Math.cos(a), y, r * Math.sin(a)); f.tubo(g(0.82, 30.4), g(0.68, 33.2), 0.14, 'blanco', 4); if (detalle) for (const [r, y, r2, y2] of [[0.8, 33.7, 0.68, 34.4], [0.68, 34.4, 0.18, 35.3]]) f.tubo(g(r, y), g(r2, y2), 0.05, 'blanco', 3) }
    torno(f, o, [[0.7, 33], [0.85, 33.1], [0.85, 33.65], [0.76, 33.65]], detalle ? 12 : 6, 'blanco'); torno(f, o, [[0.79, 33.65], [0.72, 34.15], [0.5, 34.8], [0.16, 35.3], [0.12, 35.5], [0, 35.55]], detalle ? 12 : 6, 'muro-azul')
    f.tubo(T.at(0, 35.4, 0), T.at(0, 36.7, 0), 0.08, 'sombra', 4); f.tubo(T.at(-0.6, 36.15, 0), T.at(0.6, 36.15, 0), 0.08, 'sombra', 4)
  }
  caja(-6.8, -5.9, 0.2, 4, -1, 13.6)
  // Templo antiguo del Señor de la Expiración, al sur: nave amarilla, espadaña lisa y torre de tres cuerpos.
  const M = lugar(20.2, -22.1, -90), v = cajas(M)
  v(-6.9, 1.2, 3, 23.6, -1, 10.4, oro, 'azotea'); v(-6.9, -1.1, 23.6, 38, -1, 10, oro, 'azotea'); v(-7.1, 1.3, 0, 3, -1, 11, oro, 'azotea'); v(1.2, 6.9, 0, 5.7, -1, 11, oro)
  v(-7.15, 6.95, -0.05, 3, -1, 0.5, rojo, null)
  const [a, b] = [M.pt(-7.1, 0), M.pt(6.9, 0)] // t = u + 7.1
  vano(f, a, b, 4.1, 0, 3.2, 5.3, rojo, { redondo: true, s: 0.08 }); vano(f, a, b, 4.1, 0, 2.5, 4.8, 'sombra', { redondo: true }); vano(f, a, b, 4.1, 6.7, 2.1, 3.1, rojo, { s: 0.08 }); vano(f, a, b, 4.1, 7, 1.4, 2.5, 'vitral')
  vano(f, a, b, 11.2, 1, 1.6, 2.6, rojo, { redondo: true, s: 0.08 }); vano(f, a, b, 11.2, 1.25, 1, 2, 'sombra', { redondo: true }); vano(f, a, b, 8.4, 3.2, 1.3, 1.8, rojo, { s: 0.08 }); vano(f, a, b, 8.4, 3.4, 0.9, 1.4, 'blanco')
  const V = (r, y0, y1, p, t) => v(4.05 - r, 4.05 + r, 2.85 - r, 2.85 + r, y0, y1, p, t)
  V(3.05, 7.2, 7.5, rojo); V(3.05, 10.7, 11, rojo); V(3.25, 11, 11.35, rojo); V(2.3, 11.35, 15.2, oro); V(2.45, 14.4, 14.65, rojo); V(2.55, 14.95, 15.25, rojo)
  const c1 = M.pl(1.2, 6.9, 0, 5.7), c2 = M.pl(1.75, 6.35, 0.55, 5.15)
  caras(c1, (p, q, l) => { for (const o of [-0.95, 0.95]) vano(f, p, q, l / 2 + o, 7.7, 1, 2.7, 'sombra', { redondo: true }) }); caras(c2, (p, q, l) => vano(f, p, q, l / 2, 11.8, 0.9, 2.3, 'sombra', { redondo: true }))
  const pt = M.pl(2, 6.1, 0.8, 4.9), k = M.at(4.05, 17.1, 2.85); caras(pt, (p, q) => f.cara([[p[0], 15.25, p[1]], [q[0], 15.25, q[1]], k], oro))
  if (detalle) for (const i of [-1, 1]) for (const j of [-1, 1]) for (const [r, y] of [[2.25, 15.25], [2.85, 11.35]]) torno(f, M.pt(4.05 + i * r, 2.85 + j * r), [[0.22, y], [0, y + 0.8]], 4, oro)
  f.tubo(M.at(4.05, 17, 2.85), M.at(4.05, 18.3, 2.85), 0.06, 'sombra', 4); f.tubo(M.at(3.6, 17.9, 2.85), M.at(4.5, 17.9, 2.85), 0.06, 'sombra', 4)
  f.tubo(M.at(-3, 11, 1), M.at(-3, 12.2, 1), 0.08, oro, 4); f.tubo(M.at(-3.4, 11.8, 1), M.at(-2.6, 11.8, 1), 0.08, oro, 4)
  { const [p, q] = [M.pt(-6.9, 38), M.pt(-6.9, 4)]; vanos(f, p, q, 6, 6.6, 1, 1.8, 'sombra') }
  return f
}
