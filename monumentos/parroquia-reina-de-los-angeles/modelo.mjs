// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, ESTIMADA, lugar, torno, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#c08a68'], blanco: [1, '#e9e5dd'], muro: [2, '#935c4b'], teja: [3, '#ae8a5c'], azotea: [4, '#cdc5b6'], sombra: [5, '#3b2d28'], piedra: [6, '#b8b1a5'] }
export const ficha = {
  name: 'Parroquia de Nuestra Señora Reina de los Ángeles', center: [-100.3688, 25.6364], height_m: 30, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Reina de los Ángeles'], estimada: true, lista: false, quita: [[1, 3, 34], [16.3, -24.5, 4]], vista: { zoom: 17.7, rumbo: 50, inclinacion: 66 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-36.2, -23.1, 5), D = -4 // el terreno baja hacia el noreste
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const hacia = (p, panel, q, tinte = 1) => { // cara orientada hacia el punto q
    const [a, b, c] = p, u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]), k = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    f.cara(k.reduce((s, x, i) => s + x * (q[i] - a[i]), 0) < 0 ? [...p].reverse() : p, panel, tinte)
  }
  const cielo = L.at(20, 500, 20)

  // Vestíbulo en esquina: dos fachadas iguales de tres arcos, una al poniente y otra al sur. `a` corre desde la esquina y `d` entra al edificio.
  const N = 20
  for (const lado of [0, 1]) {
    const Q = (a, y, d) => (lado ? L.at(d, y, a) : L.at(a, y, d)), q = (a0, a1, d0, d1, y0, y1, p, t = p) => (lado ? caja(d0, d1, a0, a1, y0, y1, p, t) : caja(a0, a1, d0, d1, y0, y1, p, t))
    const fuera = Q(10, 4, -400), G = 3.4
    q(0, 3.4, 0, G, -1, 4.9, 'aplanado', 'azotea'); q(16.4, N, 0, G, -1, 4.9, 'aplanado', 'azotea'); q(3.4, 16.4, G, G + 0.3, -1, 5.2, 'aplanado')
    for (const [a0, a1, d, alto, r, y] of [[3.4, 7.8, -0.35, 5.5, 1.5, 2.85], [7.8, 12, 0, 5.2, 1.75, 2.6], [12, 16.4, -0.35, 5.5, 1.5, 2.85]]) {
      const c = (a0 + a1) / 2, curva = arco(c, y, r, 10), eje = Q(c, 2, 1.5), rec = (x0, x1, y0, y1, p = 'aplanado', e = d) => hacia([Q(x0, y0, e), Q(x1, y0, e), Q(x1, y1, e), Q(x0, y1, e)], p, fuera)
      if (!detalle) { rec(a0, a1, -1, alto); hacia([[c - r, 0], [c + r, 0], ...arco(c, y, r, 4)].map(([u, w]) => Q(u, w, d - 0.05)), 'sombra', fuera); q(a0, a1, d - 0.14, 0.35, alto, alto + 0.2, 'blanco', 'blanco'); continue }
      rec(a0, c - r, -1, alto); rec(c + r, a1, -1, alto); hacia([Q(a0, alto, d), Q(a1, alto, d), Q(a1, alto, G), Q(a0, alto, G)], 'azotea', cielo)
      for (const s of [-1, 1]) { hacia([Q(c + s * r, -1, d), Q(c + s * r, y, d), Q(c + s * r, y, 1.1), Q(c + s * r, -1, 1.1)], 'aplanado', eje); hacia([Q(s < 0 ? a0 : a1, -1, d), Q(s < 0 ? a0 : a1, alto, d), Q(s < 0 ? a0 : a1, alto, 0.02), Q(s < 0 ? a0 : a1, -1, 0.02)], 'aplanado', Q(c + s * 90, 3, 0)) }
      for (let i = 0; i + 1 < curva.length; i++) {
        const [g, h] = [curva[i], curva[i + 1]]; hacia([Q(g[0], g[1], d), Q(h[0], h[1], d), Q(h[0], alto, d), Q(g[0], alto, d)], 'aplanado', fuera)
        hacia([Q(g[0], g[1], d), Q(h[0], h[1], d), Q(h[0], h[1], 1.1), Q(g[0], g[1], 1.1)], 'aplanado', eje, 0.9)
      }
      q(a0 - (d ? 0.15 : 0), a1 + (d ? 0.15 : 0), d - 0.14, 0.35, alto - 0.02, alto + 0.2, 'blanco') // albardilla
      for (const [x0, x1] of [[a0, c - r], [c + r, a1]]) { q(x0 - 0.05, x1 + 0.05, d - 0.08, 0.6, -1, 0.65, 'muro'); q(x0 - 0.06, x1 + 0.06, d - 0.12, 0.6, 0.65, 0.85, 'blanco'); if (d) q(x0 - 0.05, x1 + 0.05, d - 0.07, 0.3, 2.35, 2.5, 'blanco') }
      hacia([Q(c - (d ? 1.1 : 1.6), 0, G - 0.05), Q(c + (d ? 1.1 : 1.6), 0, G - 0.05), Q(c + (d ? 1.1 : 1.6), 3, G - 0.05), Q(c - (d ? 1.1 : 1.6), 3, G - 0.05)], 'sombra', fuera)
    }
    for (const [x0, x1] of [[-0.1, 3.4], [16.4, N + 0.1]]) { q(x0, x1, -0.12, 0.3, 4.9, 5.1, 'blanco'); if (detalle) { q(x0, x1, -0.06, 0.1, -1, 0.65, 'muro'); q(x0, x1, -0.12, 0.1, 0.65, 0.85, 'blanco') } }
    // Segundo plano: remate curvo entre pedestales con esferas.
    const mitad = [[2.35, 6.4], [2.35, 6.7], [1.95, 7.2], [1.4, 7.62], [0.8, 7.85], [0.8, 8.05], [0, 8.15]], top = [[3.9, 6.1], ...mitad.map(([x, y]) => [10.1 - x, y]), ...mitad.slice(0, -1).reverse().map(([x, y]) => [10.1 + x, y]), [16.3, 6.1]]
    top[1][1] = 6.25; top[top.length - 2][1] = 6.25
    for (let i = 0; i + 1 < top.length; i++) {
      const [g, h] = [top[i], top[i + 1]]; if (h[0] - g[0] < 0.01) { hacia([Q(g[0], g[1], 0.9), Q(h[0], h[1], 0.9), Q(h[0], h[1], 1.6), Q(g[0], g[1], 1.6)], 'aplanado', Q(g[1] < h[1] ? -90 : 90, 7, 1)); continue }
      hacia([Q(g[0], 4.8, 0.9), Q(h[0], 4.8, 0.9), Q(h[0], h[1], 0.9), Q(g[0], g[1], 0.9)], 'aplanado', fuera); hacia([Q(g[0], 4.8, 1.6), Q(h[0], 4.8, 1.6), Q(h[0], h[1], 1.6), Q(g[0], g[1], 1.6)], 'aplanado', Q(10, 5, 400)); hacia([Q(g[0], g[1], 0.9), Q(h[0], h[1], 0.9), Q(h[0], h[1], 1.6), Q(g[0], g[1], 1.6)], 'aplanado', cielo)
    }
    for (const [a, b] of [[3.9, 7.75], [12.45, 16.3]]) q(a, b, 0.8, 1.65, 6.08, 6.24, 'blanco')
    for (const a of [3.9, 16.3]) { q(a - 0.45, a + 0.45, 0.8, 1.7, 4.8, 6.6, 'aplanado', 'blanco'); if (detalle) torno(f, Q(a, 0, 1.25).filter((_, i) => i !== 1), [[0.1, 6.6], [0.34, 6.8], [0.36, 7.05], [0, 7.4]], 8, 'piedra') }
  }
  torno(f, L.pt(0.75, 0.75), [[0.3, 4.7], [0.64, 4.95], [0.72, 5.3], [0.52, 5.75], [0, 5.95]], detalle ? 12 : 6, 'piedra') // esfera de la esquina

  // Azotea baja detrás del vestíbulo y nave cuadrada en diagonal: el lomo sube de la esquina suroeste al campanario.
  const z = (u, v) => 2.28 + 0.34 * Math.min(u, v) + 0.12 * Math.max(u, v), E = 37.2, W0 = 3.8, B0 = 9.5
  caja(1.6, N, 1.6, B0, -1, 5.05, 'aplanado', 'azotea'); caja(1.6, B0, B0, N, -1, 5.05, 'aplanado', 'azotea')
  const borde = [[B0, B0], [N, B0], [N, W0 + 0.8], [E, W0 + 0.8], [E, E], [W0, E], [W0, N], [B0, N]], suelo = (u, v) => (u + v > 40 ? D : -1)
  borde.forEach((a, i) => {
    const b = borde[(i + 1) % borde.length], [ha, hb] = [z(...a), z(...b)], mira = L.at(a[0] + (b[1] - a[1]) * 9, 4, a[1] - (b[0] - a[0]) * 9)
    hacia([L.at(a[0], suelo(...a), a[1]), L.at(b[0], suelo(...b), b[1]), L.at(b[0], hb + 0.5, b[1]), L.at(a[0], ha + 0.5, a[1])], 'aplanado', mira)
    const m = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...m), n = [-m[1] / l * 0.5, m[0] / l * 0.5]; hacia([L.at(a[0], ha + 0.5, a[1]), L.at(b[0], hb + 0.5, b[1]), L.at(b[0] + n[0], hb + 0.5, b[1] + n[1]), L.at(a[0] + n[0], ha + 0.5, a[1] + n[1])], 'blanco', cielo)
  })
  for (const s of [0, 1]) { const T = (u, v) => (s ? L.at(u, z(u, v), v) : L.at(v, z(u, v), u)); hacia([T(B0, B0), T(B0, N), T(E, E)], 'teja', cielo); hacia([T(B0, N), T(W0, N), T(W0, E), T(E, E)], 'teja', cielo) }
  { const k = 0.55, t0 = 8.6, t1 = 32, h = (t) => z(t, t) + 0.35, q = (t, s, y) => L.at(t + s * k, y, t - s * k); f.cara([q(t0, 1, h(t0)), q(t1, 1, h(t1)), q(t1, -1, h(t1)), q(t0, -1, h(t0))], 'azotea')
    for (const s of [-1, 1]) hacia([q(t0, s, h(t0) - 0.6), q(t1, s, h(t1) - 0.6), q(t1, s, h(t1)), q(t0, s, h(t0))], 'aplanado', q(20, s * 90, 12)) }
  // Campanario cuadrado con dos arcos por lado y techo de cuatro aguas.
  const c = 33.4, m = 3.25, y0 = 18.3, yb = 19.6, ye = 23.7, ya = 22.4
  { const a = L.pl(c - m - 0.9, c + m + 0.7, c - m - 0.9, c + m + 0.7), b = L.pl(c - m, c + m, c - m, c + m); a.forEach((p, i) => { const j = (i + 1) % 4; f.cara([[p[0], 15.6, p[1]], [a[j][0], 15.6, a[j][1]], [b[j][0], y0 + 0.3, b[j][1]], [b[i][0], y0 + 0.3, b[i][1]]], 'aplanado') }) }
  caja(c - m, c + m, c - m, c + m, y0, yb, 'aplanado', 'azotea'); caja(c - m - 0.1, c + m + 0.1, c - m - 0.1, c + m + 0.1, y0 + 0.5, y0 + 0.65, 'blanco'); caja(c - m - 0.06, c + m + 0.06, c - m - 0.06, c + m + 0.06, yb, yb + 0.14, 'blanco')
  const o = L.pt(c, c), caras = [0, 90, 180, 270].map((g) => lugar(o[0], -o[1], 5.57 + g)) // o ya está en el plano verdadero; se compensa el giro de la cuadrícula
  for (const K0 of caras) {
    const K = { at: (u, y, v) => { const [x, , k] = K0.at(u, y, v), [ox, , ok] = K0.at(0, 0, 0); return [x - ox + o[0], y, k - ok + o[1]] } }, g = 0.7, cara = (p, panel, q) => hacia(p, panel, q), fu = K.at(0, 20, -200)
    const rec = (u0, u1, a, b) => { cara([K.at(u0, a, -m), K.at(u1, a, -m), K.at(u1, b, -m), K.at(u0, b, -m)], 'aplanado', fu); cara([K.at(u0, a, -m + g), K.at(u1, a, -m + g), K.at(u1, b, -m + g), K.at(u0, b, -m + g)], 'aplanado', K.at(0, 20, 200)) }
    if (!detalle) { rec(-m, m, yb, ye); for (const w of [-1.25, 1.25]) cara([[w - 0.55, yb], [w + 0.55, yb], ...arco(w, ya, 0.55, 3)].map(([u, y]) => K.at(u, y, -m - 0.05)), 'sombra', fu); continue }
    rec(-m, -1.8, yb, ye); rec(-0.7, 0.7, yb, ye); rec(1.8, m, yb, ye)
    for (const w of [-1.25, 1.25]) {
      const d = arco(w, ya, 0.55, 6), eje = K.at(w, 21.2, -m + g / 2)
      for (const s of [-1, 1]) cara([K.at(w + s * 0.55, yb, -m), K.at(w + s * 0.55, ya, -m), K.at(w + s * 0.55, ya, -m + g), K.at(w + s * 0.55, yb, -m + g)], 'aplanado', eje)
      for (let i = 0; i + 1 < d.length; i++) { const [a, b] = [d[i], d[i + 1]]; for (const e of [-m, -m + g]) cara([K.at(a[0], a[1], e), K.at(b[0], b[1], e), K.at(b[0], ye, e), K.at(a[0], ye, e)], 'aplanado', e === -m ? fu : K.at(0, 20, 200)); cara([K.at(a[0], a[1], -m), K.at(b[0], b[1], -m), K.at(b[0], b[1], -m + g), K.at(a[0], a[1], -m + g)], 'aplanado', eje) }
    }
  }
  { const e = m + 0.4, p = L.pl(c - e, c + e, c - e, c + e), t = L.at(c, 26.6, c); f.cara([...p].reverse().map(([x, k]) => [x, ye, k]), 'aplanado', 0.7)
    p.forEach(([x, k], i) => { const [w, l] = p[(i + 1) % 4]; f.cara([[x, ye, k], [w, ye, l], [w, ye + 0.2, l], [x, ye + 0.2, k]], 'teja', 0.8); f.cara([[x, ye + 0.2, k], [w, ye + 0.2, l], t], 'teja') })
    const K = lugar(0, 0, 50.6), h = (u, y) => { const [x, , l] = K.at(u, 0, 0); return [t[0] + x, y, t[2] + l] }; f.tubo(h(0, 26.4), h(0, 30), 0.1, 'sombra', 4); f.tubo(h(-0.85, 29), h(0.85, 29), 0.09, 'sombra', 4)
    if (detalle) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4; f.tubo(h(0.42 * Math.cos(a), 29 + 0.42 * Math.sin(a)), h(0.42 * Math.cos(b), 29 + 0.42 * Math.sin(b)), 0.05, 'sombra', 3) } }

  // Oficinas y salones al oriente y al norte, con techos de teja de una y cuatro aguas alrededor de patios.
  const bloque = (u0, u1, v0, v1, y, alto, k) => { // k: sangría de la cumbrera en cada lado [oeste, este, sur, norte]
    caja(u0, u1, v0, v1, D, y, 'aplanado', null); const e = 0.4, a = [[u0 - e, v0 - e], [u1 + e, v0 - e], [u1 + e, v1 + e], [u0 - e, v1 + e]], b = [[u0 + k[0], v0 + k[2]], [u1 - k[1], v0 + k[2]], [u1 - k[1], v1 - k[3]], [u0 + k[0], v1 - k[3]]]
    a.forEach((p, i) => { const j = (i + 1) % 4; f.cara([L.at(p[0], y, p[1]), L.at(a[j][0], y, a[j][1]), L.at(b[j][0], y + alto, b[j][1]), L.at(b[i][0], y + alto, b[i][1])], 'teja') }); f.cara(b.map(([u, v]) => L.at(u, y + alto, v)), 'azotea')
  }
  bloque(14.2, 31.4, 45, 58.8, 6.6, 2.6, [6.8, 6.8, 6.8, 6.8]); bloque(31.6, 62.4, 48, 60.2, 7, 2.6, [0.4, 8.4, 0.4, 8.4]); bloque(51, 62.4, 29.2, 50, 7, 2.6, [0.4, 8.4, 0.4, 0.4])
  bloque(E, 50, 27, 47.9, 6.4, 1.8, [0.3, 4.5, 4.5, 4.5]); bloque(45.3, 65, 5.4, 18, 5.6, 2.6, [6, 6, 6, 6]); bloque(57, 66, 14.6, 29, 5.6, 2.2, [4.3, 4.3, 4, 0.4]); caja(E, 50.5, 10.4, 27, D, 5, 'aplanado', 'azotea'); caja(66, 70.6, 14.5, 22.5, D, 5, 'aplanado', 'teja')
  if (detalle) for (const [a, b, n] of [[[62.4, 30], [62.4, 58], 7], [[61, 60.2], [33, 60.2], 7], [[14.2, 58], [14.2, 46], 3], [[46, 5.4], [64, 5.4], 5], [[31, 58.8], [15, 58.8], 4]]) vanos(f, L.pt(...a), L.pt(...b), n, 2.2, 1.3, 1.9, 'sombra')
  return f
}
