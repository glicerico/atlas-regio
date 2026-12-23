// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = {
  'lamina-techo': [0, '#e0ded6'], lamina: [1, '#b4b7b5'], concreto: [2, '#cbbfa9'], blanco: [3, '#ecebe4'],
  sombra: [4, '#4a4742'], 'lamina-arco': [5, '#c6c8c2'], acero: [6, '#6d7072'], madera: [7, '#b58a45'],
}
export const ficha = {
  name: 'Expo Guadalupe', center: [-100.24505, 25.67633], height_m: 18.6, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', lista: false, estimada: true, iluminado: false, quita: [[-0.2, 0.2, 32], [14.7, -59.4, 9]], vista: { zoom: 17.3, rumbo: 25, inclinacion: 60 } },
}
export function construir(detalle) {
  // Nave mayor: u al oriente, v al norte. Techo de cuatro aguas con linterna de ocho lados, volado sobre columnas.
  const f = new Forma(PANELES), L = lugar(-0.1, 0.3, 7), U = 34.6, V = 41.6, ALERO = 10.8, VUELO = 3.6
  const caja = (K) => (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(K.pl(u0, u1, v0, v1), y0, y1, p, t), c = caja(L)
  const aro = (a, b, y) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => L.at(u, y, v))
  const une = (p, q, panel, t = () => 1) => p.forEach((a, i) => { const j = (i + 1) % p.length; f.cara([a, p[j], q[j], q[i]], panel, t(i)) })
  const pend = 0.19, techo = (d) => ALERO + pend * d // altura del faldón a `d` metros de la orilla
  const ag = [1, 0.985, 1.01, 0.97]
  if (detalle) for (const [a, b] of [[0, 7], [7, 14], [14, 23]]) une(aro(U - a, V - a, techo(a)), aro(U - b, V - b, techo(b)), 'lamina-techo', (i) => ag[i])
  else une(aro(U, V, ALERO), aro(U - 23, V - 23, techo(23)), 'lamina-techo', (i) => ag[i])
  // Canto claro del techo y plafón en sombra.
  une(aro(U, V, ALERO - 0.75), aro(U, V, ALERO), 'blanco'); une(aro(U - VUELO - 0.3, V - VUELO - 0.3, ALERO - 0.2), aro(U, V, ALERO - 0.75), 'sombra', () => 1.5)
  // Muro metido, abierto en la franja de arriba.
  const mu = U - VUELO, mv = V - VUELO
  c(-mu, mu, -mv, mv, -1, 7.6, 'concreto', null); c(-mu + 0.4, mu - 0.4, -mv + 0.4, mv - 0.4, 7.6, ALERO + 0.3, 'sombra', null)
  const col = (u, v) => c(u - 0.28, u + 0.28, v - 0.28, v + 0.28, -1, ALERO - 0.4, 'acero', null)
  const nu = detalle ? 7 : 2, nv = detalle ? 9 : 2, e = 1.9
  for (let i = 0; i <= nu; i++) for (const s of [-1, 1]) col(-U + e + (2 * U - 2 * e) * i / nu, s * (V - e))
  for (let i = 1; i < nv; i++) for (const s of [-1, 1]) col(s * (U - e), -V + e + (2 * V - 2 * e) * i / nv)
  // Portones oscuros hacia el patio y la calle interior; los otros dos lados van lisos.
  const porton = (a, b, y1) => { const [p, q] = [a, b]; f.cara([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], 'sombra') }
  const h = 0.06
  for (const u of detalle ? [-17, 0, 17] : [0]) { porton(L.pt(u - 2.6, -mv - h), L.pt(u + 2.6, -mv - h), 4.6) }
  for (const v of detalle ? [-21, 0, 21] : [0]) { porton(L.pt(-mu - h, v + 2.6), L.pt(-mu - h, v - 2.6), 4.6) }
  // Linterna: paredes de lámina y techo que remata en un caballete de norte a sur.
  const oct = (a, b, k, y) => [[-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]].map(([u, v]) => L.at(u, y, v))
  const A = 16.2, B = 20.8, K = 7.6, Y = 16.9, TOPE = 18.6, G = 10.8
  une(oct(A - 0.6, B - 0.6, K, 13), oct(A - 0.6, B - 0.6, K, Y), 'lamina'); une(oct(A, B, K, Y - 0.3), oct(A, B, K, Y), 'blanco')
  { const o = oct(A, B, K, Y), s = L.at(0, TOPE, -G), n = L.at(0, TOPE, G); for (const [t, k] of [[[o[0], o[1], s], 1], [[o[1], o[2], s], 1.01], [[o[2], o[3], n, s], 1.02], [[o[3], o[4], n], 0.99], [[o[4], o[5], n], 0.97], [[o[5], o[6], n], 0.96], [[o[6], o[7], s, n], 0.97], [[o[7], o[0], s], 0.99]]) f.cara(t, 'lamina-techo', k) }

  // Bodega de arco de lámina acanalada, al sur, con ventilas en la cumbrera.
  const H = lugar(14.7, -59.4, 7.2), h2 = caja(H), W = 15.6, S = 12.1, ALTO = 11, m = detalle ? 14 : 7, k = detalle ? 26 : 1
  const arco = Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI * i / m; return [-S * Math.cos(a), Math.max(-0.4, ALTO * Math.sin(a) ** 0.92)] })
  for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) {
    const [[v0, y0], [v1, y1]] = [arco[i], arco[i + 1]], u0 = -W + 2 * W * j / k, u1 = -W + 2 * W * (j + 1) / k
    f.cara([H.at(u0, y0, v0), H.at(u1, y0, v0), H.at(u1, y1, v1), H.at(u0, y1, v1)], 'lamina-arco', detalle ? (j % 2 ? 0.86 : 1.06) : 0.96)
  }
  for (const s of [-1, 1]) { const q = arco.map(([v, y]) => H.at(s * (W - 0.3), y, v)); f.cara(s > 0 ? q : q.reverse(), 'lamina', 0.95) }
  { const p = [H.pt(-W + 0.2, 2.6), H.pt(-W + 0.2, -2.6)]; porton(...p, 4.8); const q = [H.pt(W - 0.2, -2.6), H.pt(W - 0.2, 2.6)]; porton(...q, 4.8) }
  if (detalle) {
    for (let i = 0; i < 7; i++) { const u = -12.6 + i * 4.2; h2(u - 0.45, u + 0.45, -0.45, 0.45, ALTO - 0.2, ALTO + 0.45, 'blanco'); for (const s of [-1, 1]) { const y = (v) => ALTO * Math.sin(Math.acos(Math.min(1, v / S))) ** 0.92 + 0.12, q = [[u - 0.2, 4.6], [u + 0.2, 4.6], [u + 0.2, 7], [u - 0.2, 7]].map(([a, v]) => H.at(a, y(v), s * v)); f.cara(s > 0 ? q : q.reverse(), 'sombra', 1.6) } }
    h2(-8.6, -5.6, -12.6, -11, -1, 2.8, 'madera')
  }
  return f
}
