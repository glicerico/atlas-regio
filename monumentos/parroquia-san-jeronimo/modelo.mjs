// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, franja, lugar, P, solido, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#b98660'], blanco: [1, '#ece6d9'], piedra: [2, '#a4967e'], sombra: [3, '#3a332d'], vitral: [4, '#8a5a3e'], metal: [5, '#2c5cae'], ventana: [6, '#46525a'], azotea: [7, '#d5cfc2'] }
export const ficha = {
  name: 'Parroquia de San Jerónimo', center: [-100.3693, 25.6868], height_m: 18, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', estimada: true, lista: false, quita: [[7, -1, 20], [-9, 19, 8], [20, 24, 6]], vista: { zoom: 18.1, rumbo: 250, inclinacion: 66 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-10.7, -17.7, 8.7), W = 34.6, H = 33.7, C = [W / 2, H / 2], YF = 4.3, YA = 11, YC = 7.4
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const hacia = (p, panel, q) => { // cara orientada hacia el punto q
    const [a, b, c] = p, u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]), k = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    f.cara(k.reduce((s, x, i) => s + x * (q[i] - a[i]), 0) < 0 ? [...p].reverse() : p, panel)
  }
  // Muros bajos metidos bajo el alero, con las esquinas cortadas donde están las entradas.
  const m = 1.1, e = 4.2, muros = [[m + e, m], [W - m - e, m], [W - m, m + e], [W - m, H - m - e], [W - m - e, H - m], [m + e, H - m], [m, H - m - e], [m, m + e]].map(([u, v]) => L.pt(u, v))
  muros.forEach((a, i) => { const b = muros[(i + 1) % 8]; f.cara([[a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], 3.2, b[1]], [a[0], 3.2, a[1]]], i % 2 || i === 2 ? 'blanco' : 'piedra') })
  for (const i of [1, 3, 7]) vano(f, muros[i], muros[(i + 1) % 8], 2.97, 0, 3.3, 2.5, 'ventana') // tres esquinas con entrada
  vanos(f, muros[2], muros[3], 4, 0.9, 1.7, 1.6, 'ventana'); vanos(f, muros[4], muros[5], 4, 0.4, 3.4, 2.4, 'ventana'); vanos(f, muros[6], muros[7], 6, 1.2, 1.6, 1.5, 'ventana')
  if (detalle) for (let i = 0; i < 7; i++) { const v = H - 7.4 - i * 0.42; caja(W - m, W - m + 0.35, v - 0.07, v + 0.07, 0, 3.2, 'sombra') } // celosía de barras
  // Faldón corrido y cuatro planchas de techo separadas por las diagonales.
  caja(0, W, 0, H, 3.1, YF, 'aplanado', null)
  const esq = [[0, 0], [W, 0], [W, H], [0, H]], fondo = L.at(C[0], -50, C[1]), g = 1.25
  for (let k = 0; k < 4; k++) {
    const [a, b] = [esq[k], esq[(k + 1) % 4]], d = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], n = [-d[1], d[0]]
    const A = [a[0] + d[0] * g, a[1] + d[1] * g], B = [b[0] - d[0] * g, b[1] - d[1] * g], T = [C[0] - n[0] * 1.2, C[1] - n[1] * 1.2], q = (p, y) => L.at(p[0], y, p[1])
    f.cara([q(A, YF), q(B, YF), q(T, YA)], 'aplanado', 1.06)
    for (const [E, o] of [[A, a], [B, b]]) { // canto de la plancha y, debajo, el vitral que da al canal
      const eje = q([(o[0] + C[0]) / 2, (o[1] + C[1]) / 2], 7)
      hacia([q(E, YF - 0.3), q(T, YA - 0.75), q(T, YA), q(E, YF)], 'aplanado', eje); hacia([q(E, YF - 0.3), q(T, YC), q(T, YA - 0.75)], 'vitral', eje)
      hacia([q(o, YF), q(E, YF), q(T, YC), q(C, YC)], 'sombra', q(C, 60))
    }
    if (detalle) { // cristal atravesado en la boca de cada canal
      const o = [a[0] + (C[0] - a[0]) * 0.42, a[1] + (C[1] - a[1]) * 0.42], s = [-(C[1] - a[1]), C[0] - a[0]].map((x) => x / Math.hypot(...C) * 0.95)
      hacia([q([o[0] - s[0], o[1] - s[1]], 5.6), q([o[0] + s[0], o[1] + s[1]], 5.6), q([o[0] + s[0], o[1] + s[1]], 7), q([o[0] - s[0], o[1] - s[1]], 7)], 'ventana', q(a, 6))
    }
  }
  // Buhardilla con cruz hacia el estacionamiento y caja alargada del techo sur.
  { const K = lugar(...[W - 0.5, H - 8].reduce(([x, y], t, i) => { const c = Math.cos(8.7 * Math.PI / 180), s = Math.sin(8.7 * Math.PI / 180); return i ? [x + t * s, y + t * c] : [x + t * c, y - t * s] }, [-10.7, -17.7]), -81.3), l = 2.7, z = (y) => (y - YF) / (YA - YF) * (W / 2 - 1.2) - 0.5
    const [y1, y2] = [YF + 1.1, YF + 2.5]
    f.cara([K.at(-l, YF - 0.4, 0), K.at(l, YF - 0.4, 0), K.at(l, y1, 0), K.at(0, y2, 0), K.at(-l, y1, 0)], 'aplanado', 1.12)
    for (const s of [-1, 1]) { hacia([K.at(s * l, y1, 0), K.at(s * l, y1, z(y1)), K.at(s * l, YF - 0.4, 0)], 'aplanado', K.at(s * 40, 5, 2)); hacia([K.at(s * l, y1, 0), K.at(0, y2, 0), K.at(0, y2, z(y2)), K.at(s * l, y1, z(y1))], 'aplanado', K.at(0, 90, 2)) }
    const a = K.pt(-l, 0), b = K.pt(l, 0); vano(f, a, b, l, YF - 0.2, 0.22, 2.2, 'sombra'); vano(f, a, b, l, YF + 1.2, 1.1, 0.22, 'sombra') }
  { const p = L.pl(20.6, 23, 1.2, 8.6), y = [YF + 1.3, YF + 1.3, 8.1, 8.1]; f.prisma(p, 4.2, y, 'azotea') }
  // Capilla anexa de techo plano al noroeste y cuarto bajo al sur.
  solido(f, P([[-1.1, 15.2], [-1.1, 19], [-6.9, 27.3], [-17.6, 19.8], [-11.4, 10.7], [-6.2, 10.2]]), -1, 3.9, 'piedra', 'azotea')
  caja(3, 11.5, -4.6, m, -1, 2.9, 'blanco', 'azotea')
  // Campanario: cuatro cruces dobladas en ángulo que forman una estrella, con campanas al centro.
  const K = (g) => lugar(25, 18, -23 + g), K0 = K(0), y0 = 9.5, y1 = 10.9, top = 14.3
  for (const g of [0, 90, 180, 270]) {
    const q = K(g)
    for (const s of [-1, 1]) {
      const p = [[s * 1.36, -1.42], [s * 0.42, -0.95], [s * 0.42, -0.55], [s * 1.12, -0.95]].map(([u, v]) => q.pt(u, v)), y = [top, top - 0.55, top - 0.55, top]
      if (s < 0) f.prisma(p, -1, y, 'blanco'); else f.prisma([...p].reverse(), -1, [...y].reverse(), 'blanco')
    }
    { const [a, b] = [q.pt(-1.2, -1.42), q.pt(-1.42, -1.2)]; f.prisma([a, q.pt(-0.9, -0.9), b], -1, top - 0.2, 'sombra') } // ranura del eje de la cruz
    const p = [q.pt(-1.36, -1.42), q.pt(0, -2.55), q.pt(1.36, -1.42), q.pt(0, -0.75)]
    f.prisma(p, y0, y1, 'blanco'); for (const i of [0, 1]) franja(f, p[i], p[i + 1], 10.12, 10.12, 0.2, 'sombra', 0.04)
  }
  const cj = (u0, u1, v0, v1, a, b, p = 'blanco') => f.prisma(K0.pl(u0, u1, v0, v1), a, b, p)
  cj(-0.6, 0.6, -0.6, 0.6, 8.9, 9.1); cj(-0.7, 0.7, -0.7, 0.7, 12.1, 12.3); cj(-0.7, 0.7, -0.7, 0.7, 13.6, 13.85)
  if (detalle) for (const [y, r] of [[7.8, 0.5], [11.3, 0.32], [12.9, 0.3]]) torno(f, K0.pt(0, 0), [[r, y], [r * 0.7, y + r * 0.8], [r * 0.5, y + r * 1.6], [0, y + r * 1.8]], 8, 'sombra')
  // Cruz azul con filo blanco.
  cj(-0.14, 0.14, -0.14, 0.14, 13.8, 18, 'metal'); cj(-1.15, 1.15, -0.14, 0.14, 16.5, 16.78, 'metal')
  if (detalle) for (const v of [[-0.17, -0.14], [0.14, 0.17]]) { cj(-0.06, 0.06, ...v, 13.9, 18); cj(-1.15, 1.15, ...v, 16.58, 16.7) }
  return f
}
