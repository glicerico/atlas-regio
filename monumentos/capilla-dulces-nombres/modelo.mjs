// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, solido, torno } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#efeae0'], muro: [1, '#7d2f2c'], cantera: [2, '#b48a6c'], madera: [3, '#3f2b25'], azotea: [4, '#cdc4b4'], metal: [5, '#2c2b2d'], sombra: [6, '#4a3a34'], luz: [7, '#f3efe2'] }
export const ficha = {
  name: 'Capilla de los Dulces Nombres', center: [-100.308969, 25.668465], height_m: 10.8, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Dulces Nombres'], estimada: true, quita: [[0, 0, 9]], vista: { zoom: 18.6, rumbo: 315, inclinacion: 52 } },
}
export function construir(detalle) {
  // La fachada mira al norte, a la calle Matamoros: u crece hacia el poniente y v hacia el sur. El atrio con reja queda al oriente, sobre Doctor Coss.
  const f = new Forma(PANELES), L = lugar(0, 0, 192.3), n = detalle ? 12 : 4
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const perf = (pts, v0, v1, p, c = p) => perfil(f, L, pts, v0, v1, p, c)
  const U = -2.5, W = 5.6, C = (U + W) / 2, V = -3.6, Z = 9.4, X = 10.6
  // Nave de sillar encalado con bóveda de cañón.
  caja(U, W, V + 0.6, Z, -1, 6.6, 'aplanado', 'azotea')
  const b = arco(C, 6.6, 2.75, n, 1.3), b2 = arco(C, 6.6, 2.9, n, 1.45)
  perf(b, V + 0.6, Z - 0.7, 'azotea'); perf(b2, Z - 0.7, Z, 'aplanado')
  // Cuerpo poniente, más bajo, con techo plano y pretil; llega hasta la banqueta.
  caja(W, X, -9.4, Z, -1, 4.5, 'aplanado', 'azotea')
  for (const q of [[W, X, -9.4, -9, 5.2], [X - 0.4, X, -9.4, Z, 4.9], [W, X, Z - 0.4, Z, 4.8], [W, W + 0.4, -9.4, V, 5]]) caja(q[0], q[1], q[2], q[3], 4.5, q[4], 'aplanado')
  // Portada: remate mixtilíneo entre dos espadañas.
  const t = 0.7, m = detalle ? 6 : 2
  caja(U, W, V, V + t, -1, 7.1, 'aplanado')
  const cuarto = (s, d = 0) => Array.from({ length: m + 1 }, (_, i) => { const a = Math.PI / 2 * i / m; return [C + s * (2.35 + d - (1.05) * Math.sin(a)), 7.45 + d * 0.9 + 1.35 * (1 - Math.cos(a))] })
  const der = cuarto(1), izq = cuarto(-1).reverse()
  const borde = [...der, ...arco(C, 8.8, 1.3, m, 0.28), ...izq]
  for (let i = 0; i + 1 < borde.length; i++) { const [p, q] = [borde[i], borde[i + 1]]; if (Math.abs(p[0] - q[0]) > 0.01) perf([[p[0], 7.1], [p[0], p[1]], [q[0], q[1]], [q[0], 7.1]], V, V + t, 'aplanado') }
  for (let i = 0; i + 1 < borde.length; i++) { // Cornisa guinda que sigue la curva.
    const [p, q] = [borde[i], borde[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.02) continue
    const o = [(q[1] - p[1]) / l * 0.24, -(q[0] - p[0]) / l * 0.24]
    perf([p, q, [q[0] - o[0], q[1] - o[1]], [p[0] - o[0], p[1] - o[1]]].map(([u, y]) => [u, y]), V - 0.22, V + 0.1, 'muro')
  }
  for (const s of [-1, 1]) {
    const c = C + s * 3.07, a = 0.95, w = 0.42
    caja(c - a, c + a, V, V + 1.5, 6.6, 7.4, 'aplanado')
    for (const q of [-1, 1]) { const x = c + q * (a - 0.27); caja(x - 0.27, x + 0.27, V, V + 0.9, 7.4, 9, 'aplanado'); caja(x - 0.33, x + 0.33, V - 0.07, V + 0.97, 8.55, 8.72, 'muro') }
    const d = arco(c, 8.72, w, detalle ? 8 : 4, 0.42), g = [[c + a, 8.72], ...arco(c, 8.72, w, detalle ? 8 : 4).slice(1, -1).map(([u]) => [u + (u - c) * 0.9, 9.65]), [c - a, 8.72]]
    g[1][0] = Math.min(g[1][0], c + a); cinta(f, L, d, g.map(([u, y], i) => (i === 0 || i === g.length - 1 ? [u, y] : [Math.max(c - a, Math.min(c + a, u)), y])), V, V + 0.9, 'aplanado')
    for (const q of [-1, 1]) perf([[c + q * a, 8.72], [c + q * a, 9.65], [c + q * (a - 0.35), 9.65], [c + q * (a - 0.35), 8.72]], V + 0.01, V + 0.89, 'aplanado')
    // Contrafuerte escalonado por detrás.
    const B = { at: (u, y, v) => L.at(c + v, y, V - u) }
    perfil(f, B, [[-1.4, 6.6], [-2.6, 6.6], [-2.3, 7.2], [-1.4, 7.4]], -a + 0.1, a - 0.1, 'aplanado')
    for (const q of [-1, 1]) perfil(f, B, [[-0.88, 7.4], [-1.5, 7.4], [-1.15, 8], [-0.88, 8.5]], q * 0.68 - 0.22, q * 0.68 + 0.22, 'aplanado')
    const k = L.pt(c, V + 0.45)
    if (detalle) { f.tubo(L.at(c - 0.45, 8.66, V + 0.45), L.at(c + 0.45, 8.66, V + 0.45), 0.05, 'madera', 4); torno(f, k, [[0.3, 7.95], [0.2, 8.15], [0.16, 8.45], [0, 8.6]], 8, 'metal') }
    // Pilastras con pedestal, dos órdenes y granada de remate.
    const x = C + s * 2.15, y = (h, y0, y1, v) => caja(x - h, x + h, V - v, V + 0.05, y0, y1, 'muro')
    y(0.42, -0.5, 1.5, 0.5); y(0.52, 1.5, 1.75, 0.6); y(0.3, 1.75, 4.3, 0.36); y(0.45, 4.3, 4.7, 0.52); y(0.3, 4.7, 5.75, 0.36); y(0.5, 5.75, 6.25, 0.58)
    torno(f, L.pt(x, V - 0.2), !detalle ? [[0.24, 6.25], [0.27, 6.9], [0.15, 7.38]] : [[0.24, 6.25], [0.3, 6.45], [0.12, 6.6], [0.27, 6.85], [0.24, 7.1], [0.1, 7.2], [0.2, 7.38]], detalle ? 10 : 4, 'muro')
    if (detalle) for (const q of [-0.16, 0, 0.16]) caja(x + q - 0.035, x + q + 0.035, V - 0.39, V - 0.3, 1.9, 4.15, 'aplanado')
  }
  caja(C - 2.4, C + 2.4, V - 0.34, V + 0.05, 5.95, 6.25, 'muro')
  // Puerta de arco, con el sillar a la vista encima.
  const r = 0.98, y0 = 2.9, p = arco(C, y0, r, n), q = arco(C, y0, r + 0.32, n)
  perf([[C - 1.75, 2.9], [C + 1.75, 2.9], [C + 1.75, 5.85], [C - 1.75, 5.85]], V - 0.06, V, 'cantera')
  cinta(f, L, p, q, V - 0.3, V, 'muro')
  perf([[C - r, 0], [C + r, 0], ...p], V - 0.1, V, 'madera')
  for (const s of [-1, 1]) { const x = C + s * (r + 0.26); caja(x - 0.27, x + 0.27, V - 0.32, V, -0.5, 2.7, 'muro'); caja(x - 0.34, x + 0.34, V - 0.4, V, 2.68, 2.92, 'muro'); if (detalle) for (const k of [-0.12, 0.06]) caja(x + k, x + k + 0.06, V - 0.35, V - 0.3, 0.3, 2.5, 'aplanado') }
  // Cruz de hierro sobre su peana.
  caja(C - 0.45, C + 0.45, V, V + t, 9, 9.25, 'aplanado'); caja(C - 0.28, C + 0.28, V + 0.1, V + 0.6, 9.25, 9.45, 'aplanado')
  const cruz = (u, v, y, h, eje) => { const e = eje ? [0, 0.28 * h] : [0.28 * h, 0]; f.tubo(L.at(u, y, v), L.at(u, y + h, v), 0.05, 'metal', 4); f.tubo(L.at(u - e[0], y + h * 0.68, v - e[1]), L.at(u + e[0], y + h * 0.68, v + e[1]), 0.05, 'metal', 4) }
  cruz(C, V + 0.35, 9.45, 1.35)
  // Vanos del cuerpo poniente: ventana al atrio y puerta a la calle.
  const A = { at: (u, y, v) => L.at(W + v, y, -u) } // muro que mira al oriente
  perfil(f, A, [[5, 0.2], [6.5, 0.2], [6.5, 2.75], [5.75, 2.95], [5, 2.75]], -0.14, 0, 'muro'); perfil(f, A, [[5.3, 0.4], [6.2, 0.4], [6.2, 2.4], [5.75, 2.55], [5.3, 2.4]], -0.18, -0.14, 'sombra')
  perf([[W + 1.7, 0.3], [W + 2.8, 0.3], [W + 2.8, 2.9], [W + 1.7, 2.9]], -9.43, -9.4, 'sombra')
  if (detalle) { for (const u of [W + 1.35, W + 2.85]) caja(u, u + 0.35, -9.75, -9.4, -1, 0.8, 'aplanado'); caja(W + 1.2, W + 2, 6.6, 7.4, 4.5, 5.4, 'azotea') }

  // Atrio: barda baja, pilastras estriadas, reja y portón de arco hacia Doctor Coss.
  const y1 = 0.35, G0 = -2.8, G1 = 2.2, E = -X
  caja(E, W, -9.4, -9.1, -1, y1, 'aplanado'); for (const [a, c] of [[-9.1, G0], [G1, Z]]) caja(E, E + 0.3, a, c, -1, y1, 'aplanado'); caja(E, U, Z - 0.3, Z, -1, y1, 'aplanado')
  const postes = [[E + 0.3, -9.1], [-2.6, -9.1], [E + 0.3, Z - 0.3], [U - 0.4, Z - 0.3]]
  for (const [u, v] of postes) {
    caja(u - 0.27, u + 0.27, v - 0.27, v + 0.27, y1 - 0.4, 2.7, 'muro'); caja(u - 0.4, u + 0.4, v - 0.4, v + 0.4, 2.7, 2.95, 'muro')
    if (!detalle) continue
    for (const k of [-0.15, 0, 0.15]) { caja(u + k - 0.035, u + k + 0.035, v - 0.3, v + 0.3, 0.6, 2.55, 'aplanado', null); caja(u - 0.3, u + 0.3, v + k - 0.035, v + k + 0.035, 0.6, 2.55, 'aplanado', null) }
    torno(f, L.pt(u, v), [[0.05, 2.95], [0.06, 3.15], [0.17, 3.3], [0.17, 3.45], [0, 3.55]], 8, 'luz')
  }
  if (detalle) {
    const reja = (a, c) => {
      const l = Math.hypot(c[0] - a[0], c[1] - a[1]), k = Math.round(l / 0.42), d = (i) => [a[0] + (c[0] - a[0]) * i / k, a[1] + (c[1] - a[1]) * i / k]
      for (let i = 1; i < k; i++) f.tubo(L.at(d(i)[0], y1, d(i)[1]), L.at(d(i)[0], 2.55, d(i)[1]), 0.022, 'metal', 3)
      for (const y of [0.6, 2.2]) f.tubo(L.at(a[0], y, a[1]), L.at(c[0], y, c[1]), 0.025, 'metal', 3)
    }
    reja([E + 0.6, -9.25], [-2.9, -9.25]); reja([-2.3, -9.25], [W, -9.25]); reja([E + 0.15, -8.8], [E + 0.15, G0]); reja([E + 0.15, G1], [E + 0.15, Z - 0.6]); reja([E + 0.6, Z - 0.15], [U - 0.7, Z - 0.15])
  }
  // Portón: muro escalonado con arco.
  const D = { at: (u, y, v) => L.at(E + v, y, -u) }, c = -(G0 + G1) / 2, R = 1.15, g = 0.6, w = 3.5
  const pd = (pts, a, z, k) => perfil(f, D, pts, a, z, k)
  for (const s of [-1, 1]) {
    pd([[c + s * R, -1], [c + s * 2.5, -1], [c + s * 2.5, 4.9], [c + s * R, 4.9]], 0, g, 'aplanado')
    pd([[c + s * R, -0.6], [c + s * (R + 0.42), -0.6], [c + s * (R + 0.42), 3.3], [c + s * R, 3.3]], -0.12, g + 0.12, 'muro'); pd([[c + s * R, 3.3], [c + s * (R + 0.55), 3.3], [c + s * (R + 0.55), w], [c + s * R, w]], -0.2, g + 0.2, 'muro')
  }
  const h = arco(c, w, R, n), k = arco(c, w, R + 0.36, n)
  cinta(f, D, h, h.map(([u]) => [u, 4.95]), 0, g, 'aplanado'); cinta(f, D, h, k, -0.1, g + 0.1, 'muro')
  pd([[c - 1.75, 4.9], [c + 1.75, 4.9], [c + 1.75, 5.7], [c + 1.55, 5.85], [c - 1.55, 5.85], [c - 1.75, 5.7]], 0, g, 'aplanado')
  pd([[c - 0.35, 5.85], [c + 0.35, 5.85], [c + 0.2, 6.1], [c - 0.2, 6.1]], 0.1, g - 0.1, 'aplanado'); cruz(E + g / 2, -c, 6.1, 1.1, true)
  if (detalle) for (let i = 1; i < 8; i++) { const u = c - R + 2 * R * i / 8; f.tubo(L.at(E + g / 2, 0, -u), L.at(E + g / 2, w + Math.sqrt(R * R - (u - c) ** 2), -u), 0.025, 'luz', 3) }
  return f
}
