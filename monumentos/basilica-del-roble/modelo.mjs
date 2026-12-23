// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#d1c1ad'], 'cantera-clara': [1, '#e4dac9'], sombra: [2, '#3b3532'], teja: [3, '#7c5a4b'], mosaico: [4, '#e8cf74'], blanco: [5, '#f5f2ea'], vitral: [6, '#4d4a4c'], bronce: [7, '#4a6253'] }
export const ficha = {
  name: 'Basílica de Nuestra Señora del Roble', center: [-100.31466, 25.67241], height_m: 75, height_source: 'https://fermintellez.blogspot.com/2013/11/la-torre-de-la-basilica-del-roble.html',
  visor: { categoria: 'Iglesias', alias: ['Basílica del Roble'], quita: [[0, -2, 28], [21, 6, 8], [0, 44, 12]], vista: { zoom: 17.6, rumbo: 38, inclinacion: 68 } },
}

/** Muro con `n` arcos abiertos de verdad: K mira hacia -v, el paño va en v = -m y el fondo oscuro queda a `g` metros. */
function arcada(f, K, m, y0, y1, n, ancho, pilar, base, clave, g) {
  const q = (p, panel, hacia) => { // voltea la cara si no mira hacia el punto pedido
    const [a, b, c] = p, u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]), k = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    f.cara(k.reduce((s, x, i) => s + x * (hacia[i] - a[i]), 0) < 0 ? [...p].reverse() : p, panel)
  }
  const rec = (u0, u1, a, b, panel = 'cantera', v = -m) => f.cara([K.at(u0, a, v), K.at(u1, a, v), K.at(u1, b, v), K.at(u0, b, v)], panel)
  const centros = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (ancho + pilar)), r = ancho / 2, lado = centros[n - 1] + r
  rec(-m, m, y0, base); rec(-m, m, clave, y1); rec(-lado, lado, base, clave, 'sombra', -m + g)
  let u = -m
  for (const c of centros) {
    rec(u, c - r, base, clave); u = c + r
    const eje = K.at(c, (base + clave) / 2, -m + g / 2), curva = arco(c, clave - r, r, 6), borde = arco(c, clave - r, r + 0.32, 6)
    q([K.at(c - r, base, -m), K.at(c - r, clave - r, -m), K.at(c - r, clave - r, -m + g), K.at(c - r, base, -m + g)], 'cantera', eje)
    q([K.at(c + r, base, -m), K.at(c + r, clave - r, -m), K.at(c + r, clave - r, -m + g), K.at(c + r, base, -m + g)], 'cantera', eje)
    for (let i = 0; i < 6; i++) {
      const [a, b] = [curva[i], curva[i + 1]], [d, e] = [borde[i], borde[i + 1]]
      f.cara([K.at(b[0], b[1], -m), K.at(a[0], a[1], -m), K.at(a[0], clave, -m), K.at(b[0], clave, -m)], 'cantera')
      q([K.at(a[0], a[1], -m), K.at(b[0], b[1], -m), K.at(b[0], b[1], -m + g), K.at(a[0], a[1], -m + g)], 'cantera', eje)
      f.cara([K.at(b[0], b[1], -m - 0.16), K.at(a[0], a[1], -m - 0.16), K.at(d[0], d[1], -m - 0.16), K.at(e[0], e[1], -m - 0.16)], 'cantera-clara')
    }
  }
  rec(u, m, base, clave)
}

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-5.5, -35.5, 8), caja = (u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const A = 15.5, B = 8.7, S = 6.8, YA = 12, YN = 19.4, YC = 23 // naves laterales, nave central, fondo del pórtico, alturas
  const disco = (K, u, y, v, r, p, n = 18) => f.cara(Array.from({ length: n }, (_, i) => K.at(u + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI), v)), p)
  // Naves laterales de muro liso con zócalo y cornisa; nave central larga con techo de teja a dos aguas.
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-A, -B] : [B, A]; caja(a, b, S, 62.5, -1, YA, 'cantera', 'cantera-clara'); const u = s * A; caja(Math.min(u, u + s * 0.3), Math.max(u, u + s * 0.3), S, 62.5, -1, 1.3, 'cantera-clara'); caja(Math.min(u, u + s * 0.3), Math.max(u, u + s * 0.3), S, 62.5, YA - 0.5, YA + 0.3, 'cantera-clara') }
  caja(-B, B, S, 80, -1, YN, 'cantera', null)
  for (const s of [-1, 1]) caja(Math.min(s * B, s * (B + 0.75)), Math.max(s * B, s * (B + 0.75)), S - 0.1, 80.4, YN - 0.75, YN, 'cantera-clara')
  perfil(f, L, [[-B - 1, YN], [B + 1, YN], [0, YC]], S - 0.1, 80.5, 'cantera-clara', 'teja')
  // Ventanas de medio punto rebajadas entre pilastras, una crujía sí y otra no.
  const crujia = 5.2
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [L.pt(-B, 80), L.pt(-B, S)] : [L.pt(B, S), L.pt(B, 80)], t = (v) => (s < 0 ? 80 - v : v - S)
    for (let k = 0; k < 8; k++) {
      const v = S + crujia * (k + 0.5)
      if (k % 2 === 0) { vano(f, a, b, t(v), YA + 0.5, 4.2, 2.6, 'cantera-clara', { redondo: true, s: 0.1 }); vano(f, a, b, t(v), YA + 0.5, 3.5, 2.25, 'vitral', { redondo: true, s: 0.18 }) }
      if (detalle || k % 2 === 0) { const w = v + crujia / 2; caja(Math.min(s * B, s * (B + 0.28)), Math.max(s * B, s * (B + 0.28)), w - 0.45, w + 0.45, YA, YN - 0.7) }
    }
  }
  // Crucero con ventanas de arco y anexos al norte.
  caja(-A, A, 50, 61, YA - 0.1, 15.6, 'cantera', null)
  f.prisma(L.pl(-A - 0.8, A + 0.8, 49.4, 61.6), 15.6, 16, 'cantera-clara', null)
  { const p = L.pl(-A - 0.8, A + 0.8, 49.4, 61.6).map(([x, z]) => [x, 16, z]), [c, d] = [L.at(-A + 5, 18.4, 55.5), L.at(A - 5, 18.4, 55.5)]; f.cara([p[0], p[1], d, c], 'teja'); f.cara([p[1], p[2], d], 'teja'); f.cara([p[2], p[3], c, d], 'teja'); f.cara([p[3], p[0], c], 'teja') }
  for (const [a, b] of [[L.pt(-A, 61), L.pt(-A, 50)], [L.pt(A, 50), L.pt(A, 61)]]) { vano(f, a, b, 5.5, 9.2, 4.4, 5, 'cantera-clara', { redondo: true, s: 0.35 }); vano(f, a, b, 5.5, 9.2, 3.6, 4.6, 'vitral', { redondo: true, s: 0.42 }) }
  caja(-A, 9.9, 80, 90, -1, 13.5, 'cantera', 'cantera-clara'); caja(-A, -B, 62.5, 80, -1, 13.5, 'cantera', 'cantera-clara')
  // Portada lateral hacia Juárez, con frontón y puerta de bronce.
  { const K = lugar(...(() => { const c = Math.cos(8 * Math.PI / 180), s = Math.sin(8 * Math.PI / 180); return [-5.5 - A * c + 37 * s, -35.5 + 37 * c + A * s] })(), 98), kj = (u0, u1, v0, v1, y0, y1, p = 'cantera-clara') => f.prisma(K.pl(u0, u1, v0, v1), y0, y1, p)
    vano(f, K.pt(-1.7, 0), K.pt(1.7, 0), 1.7, 0.2, 2.9, 5.6, 'bronce', { redondo: true, s: 0.3 })
    kj(-3.5, 3.5, -0.9, 0, 6.6, 7.6); perfil(f, K, [[-3.8, 7.6], [3.8, 7.6], [0, 9.6]], -1.1, 0, 'cantera-clara')
    for (const u of [-3.1, -2.1, 2.1, 3.1]) if (detalle) torno(f, K.pt(u, -0.5), [[0.42, -0.5], [0.42, 0.6], [0.34, 0.9], [0.3, 6], [0.44, 6.6]], 8, 'cantera-clara'); else kj(u - 0.3, u + 0.3, -0.8, -0.2, -0.5, 6.6) }
  // Pórtico corintio de ocho columnas con entablamento y pretil planos.
  caja(-A, A, 0, S, -1, 0.7, 'cantera-clara'); caja(-A - 0.5, A + 0.5, -0.7, 0, -1, 0.35, 'cantera-clara')
  for (let i = 0; i < 8; i++) torno(f, L.pt(-14.35 + i * 4.1, 1.2), detalle ? [[0.78, 0.7], [0.78, 1.05], [0.6, 1.2], [0.6, 4], [0.51, 7.6], [0.56, 7.7], [0.62, 8.2], [0.92, 8.7], [0.92, 8.9]] : [[0.65, 0.7], [0.55, 7.7], [0.9, 8.9]], detalle ? 12 : 6, 'cantera-clara')
  for (const s of [-1, 1]) caja(s * 14.35 - 0.55, s * 14.35 + 0.55, S - 0.35, S, 0.7, 8.9, 'cantera-clara')
  caja(-A + 0.15, A - 0.15, 0.35, S, 8.9, 10.4, 'cantera-clara'); caja(-A - 0.35, A + 0.35, -0.35, S, 10.4, 11.1, 'cantera-clara'); caja(-A + 0.1, A - 0.1, 0.2, S, 11.1, 12.5, 'cantera-clara')
  if (detalle) for (let i = 0; i < 38; i++) { const u = -15.2 + i * 30.4 / 37; caja(u - 0.17, u + 0.17, -0.2, 0.35, 10.05, 10.4, 'cantera-clara') }
  const [a, b] = [L.pt(-A, S), L.pt(A, S)]
  for (const u of [-10.4, 0, 10.4]) { const g = u ? 0 : 0.7; vano(f, a, b, A + u, 0.7, 3.8 + g, 5.1 + g, 'cantera-clara', { s: 0.12 }); vano(f, a, b, A + u, 0.7, 2.8 + g, 4.4 + g, 'sombra', { s: 0.2 }); if (u) perfil(f, L, [[u - 2.3, 5.9], [u + 2.3, 5.9], [u, 7.1]], S - 0.4, S, 'cantera-clara') }
  vano(f, a, b, A, 6.7, 12.4, 2.1, 'cantera-clara', { s: 0.12 }); vano(f, a, b, A, 6.85, 12, 1.8, 'bronce', { s: 0.2 })
  // Fachada alta cubierta de mosaico dorado, con tres ventanas, frontón, medallón y remate.
  const [c, d] = [L.pt(-B, S), L.pt(B, S)]
  vano(f, c, d, B, 12.4, 2 * B - 1.2, YN - 13.1, 'mosaico', { s: 0.12 })
  for (const u of [-4.6, 0, 4.6]) { vano(f, c, d, B + u, 12.7, 2.5, 3.9, 'cantera-clara', { redondo: true, s: 0.2 }); vano(f, c, d, B + u, 12.7, 1.9, 3.55, 'vitral', { redondo: true, s: 0.3 }) }
  caja(-B - 1, B + 1, S - 0.8, S, YN - 0.7, YN, 'cantera-clara')
  f.cara([L.at(-B + 0.9, YN + 0.15, S - 0.2), L.at(B - 0.9, YN + 0.15, S - 0.2), L.at(0, YC - 0.75, S - 0.2)], 'mosaico')
  for (const s of [-1, 1]) perfil(f, L, [[s * (B + 1), YN], [s * (B + 1), YN + 0.5], [0, YC + 0.45], [0, YC - 0.15]], S - 0.9, S - 0.05, 'cantera-clara', 'teja')
  disco(L, 0, YN + 1.45, S - 0.28, 1.2, 'cantera-clara'); disco(L, 0, YN + 1.45, S - 0.34, 0.95, 'bronce')
  // Remate: tiara papal sobre dos llaves cruzadas, emblema de las basílicas.
  caja(-0.95, 0.95, S - 0.8, S + 0.8, YC - 0.4, YC + 1.1, 'cantera-clara'); caja(-0.6, 0.6, S - 0.6, S + 0.6, YC + 1.1, YC + 1.5, 'cantera-clara')
  torno(f, L.pt(0, S), [[0.3, YC + 1.5], [0.28, YC + 2.2], [0.5, YC + 2.4], [0.66, YC + 3], [0.62, YC + 3.6], [0.3, YC + 4], [0, YC + 4.2]], detalle ? 10 : 6, 'bronce')
  for (const s of [-1, 1]) { f.tubo(L.at(-s * 1.1, YC + 1.6, S - 0.4), L.at(s * 1.35, YC + 3.1, S - 0.4), 0.12, 'bronce', 4); caja(s * 1.35 - 0.3, s * 1.35 + 0.3, S - 0.5, S - 0.3, YC + 2.5, YC + 3.1, 'bronce') }
  // Campanario: base con friso y siete cuerpos; en el cuarto va el reloj.
  const T = (g) => lugar(21.2, 5.8, 8 + g), T0 = T(0), m = 5.2, giros = [0, 90, 180, 270], corte = [11.7, 22, 30.2, 38.3, 46.4, 54.4, 62.1, 69.4]
  const losa = (o, y0, y1, p = 'cantera-clara') => f.prisma(T0.pl(-m - o, m + o, -m - o, m + o), y0, y1, p)
  f.prisma(T0.pl(-m - 0.25, m + 0.25, -m - 0.25, m + 0.25), -1, 11.2, 'cantera')
  for (const g of giros) { const K = T(g), p = K.pt(-m - 0.25, -m - 0.25), q = K.pt(m + 0.25, -m - 0.25); vano(f, p, q, m + 0.25, 0, 3.4, 5.4, 'cantera-clara', { s: 0.1 }); vano(f, p, q, m + 0.25, 0, 2.4, 4.6, 'sombra', { s: 0.18 }); if (detalle) vanos(f, p, q, 9, 9.7, 0.8, 1.2, 'cantera-clara', { redondo: true, s: 0.16 }) }
  corte.forEach((y, i) => { if (i < 7) losa(0.45, y - 0.55, y + 0.05) })
  for (let k = 0; k < 7; k++) {
    const y0 = corte[k], y1 = corte[k + 1] - (k < 6 ? 0.55 : 0)
    if (k === 3) {
      losa(0, y0, y1, 'cantera')
      for (const g of giros) {
        const K = T(g), y = (y0 + y1) / 2
        disco(K, 0, y, -m - 0.14, 2.75, 'cantera-clara'); disco(K, 0, y, -m - 0.22, 2.25, 'blanco')
        for (const [x, l, w] of [[2.1, 1.7, 0.11], [0.35, 1.25, 0.16]]) { const [i, j] = [Math.sin(x), Math.cos(x)]; f.cara([K.at(-j * w, y + i * w, -m - 0.3), K.at(j * w, y - i * w, -m - 0.3), K.at(i * l, y + j * l, -m - 0.3)], 'sombra') }
        if (detalle) for (let h = 0; h < 12; h++) { const x = h * Math.PI / 6, [i, j] = [Math.sin(x), Math.cos(x)], t = (s, l) => K.at(i * l - j * s, y + j * l + i * s, -m - 0.28); f.cara([t(-0.09, 1.7), t(0.09, 1.7), t(0.09, 2.1), t(-0.09, 2.1)].reverse(), 'sombra') }
      }
      continue
    }
    const [n, w, pilar] = k < 2 ? [2, 2.1, 0.75] : [3, 1.4, 0.65], base = y0 + (k ? 1 : 1.4), clave = y1 - (k < 2 ? 1.3 : 1.5)
    if (detalle) for (const g of giros) arcada(f, T(g), m, y0, y1, n, w, pilar, base, clave, 0.7)
    else { losa(0, y0, y1, 'cantera'); for (const g of giros) { const K = T(g), p = K.pt(-m, -m), q = K.pt(m, -m); for (let i = 0; i < n; i++) vano(f, p, q, m + (i - (n - 1) / 2) * (w + pilar), base, w, clave - base, 'sombra') } }
  }
  losa(0.4, 69, 69.4); losa(1.1, 69.4, 69.85)
  const alero = T0.pl(-m - 1.25, m + 1.25, -m - 1.25, m + 1.25), p = T0.at(0, 73.2, 0)
  alero.forEach(([x, z], i) => { const [w, k] = alero[(i + 1) % 4]; f.cara([[x, 69.85, z], [w, 69.85, k], p], 'teja') })
  f.tubo(p, [p[0], 75, p[2]], 0.09, 'sombra', 4); f.tubo(T0.at(-0.55, 74.3, 0), T0.at(0.55, 74.3, 0), 0.08, 'sombra', 4)
  return f
}
