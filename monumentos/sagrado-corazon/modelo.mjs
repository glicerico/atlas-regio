// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#cdb997'], 'cantera-gris': [1, '#77716a'], sombra: [2, '#332d29'], madera: [3, '#6b4a38'], azotea: [4, '#bdb2a1'], aplanado: [5, '#d3c5a9'], metal: [6, '#5a4038'], luz: [7, '#eadcb4'] }
export const ficha = {
  name: 'Parroquia del Sagrado Corazón de Jesús', center: [-100.30998, 25.67332], height_m: 29.7, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Iglesia del Sagrado Corazón', 'Templo del Sagrado Corazón'], estimada: true, quita: [[-0.4, 0.3, 15]], vista: { zoom: 18.3, rumbo: 20, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), G = 5.5, E0 = 14.7, N0 = -28, L = lugar(E0, N0, G), R = Math.PI / 180 // fachada al sur, sobre 5 de Mayo
  const en = (u, v) => [E0 + u * Math.cos(G * R) + v * Math.sin(G * R), N0 + v * Math.cos(G * R) - u * Math.sin(G * R)]
  const caja = (u0, u1, v0, v1, y0, y1, p = 'cantera', t = p, M = L) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cor = (u0, u1, v0, v1, y, h, s, p = 'cantera-gris') => { caja(u0 - s, u1 + s, v0 - s, v1 + s, y, y + h, p, 'azotea'); if (detalle) caja(u0 - s * 0.5, u1 + s * 0.5, v0 - s * 0.5, v1 + s * 0.5, y - h * 0.6, y, p) }
  const paño = (K, u, w, y0, y1, v, p, r = 0) => f.cara((r ? [[u - w / 2, y0], [u + w / 2, y0], ...arco(u, y1 - w / 2, w / 2, r)] : [[u - w / 2, y0], [u + w / 2, y0], [u + w / 2, y1], [u - w / 2, y1]]).map(([a, b]) => K.at(a, b, v)), p)

  // ---- Torre campanario al centro de la portada, con cuatro cuerpos abiertos por arcos.
  const VC = 2.6
  const cuerpo = (m, y0, y1, arcos, a, b, g = 0.55) => {
    const n = detalle ? 8 : 4
    for (let i = 0; i < 4; i++) {
      const K = lugar(...en(0, VC), G + i * 90), q = (u, y, d = -m) => K.at(u, y, d), w = arcos.w, r = w / 2, us = arcos.us
      // Pared calada: machones, enjutas sobre cada arco y espesor del vano.
      const bordes = [-m, ...us.flatMap((u) => [u - r, u + r]), m]
      for (let j = 0; j < bordes.length; j += 2) if (bordes[j + 1] - bordes[j] > 0.02) { f.cara([q(bordes[j], y0), q(bordes[j + 1], y0), q(bordes[j + 1], y1), q(bordes[j], y1)], 'cantera'); f.cara([q(bordes[j + 1], y0, g - m), q(bordes[j], y0, g - m), q(bordes[j], y1, g - m), q(bordes[j + 1], y1, g - m)], 'cantera', 0.6) }
      for (const u of us) {
        const c = arco(u, b - r, r, n), k = [[u + r, a], ...c, [u - r, a]]
        if (a > y0) f.cara([q(u - r, y0), q(u + r, y0), q(u + r, a), q(u - r, a)], 'cantera')
        for (let j = 0; j < n; j++) { f.cara([q(...c[j]), q(c[j][0], y1), q(c[j + 1][0], y1), q(...c[j + 1])], 'cantera'); f.cara([q(...c[j + 1], g - m), q(c[j + 1][0], y1, g - m), q(c[j][0], y1, g - m), q(...c[j], g - m)], 'cantera', 0.6) }
        for (let j = 0; j + 1 < k.length; j++) f.cara([q(...k[j]), q(...k[j + 1]), q(...k[j + 1], g - m), q(...k[j], g - m)], 'cantera', 0.75)
        // Arquivolta gris con su imposta.
        const e = arco(u, b - r, r + 0.28, n)
        for (let j = 0; j < n; j++) { f.cara([q(...c[j], -m - 0.12), q(...e[j], -m - 0.12), q(...e[j + 1], -m - 0.12), q(...c[j + 1], -m - 0.12)], 'cantera-gris'); if (detalle) f.cara([q(...e[j], -m - 0.12), q(...e[j], -m), q(...e[j + 1], -m), q(...e[j + 1], -m - 0.12)], 'cantera-gris', 0.9) }
        if (detalle) for (const s of [-1, 1]) f.prisma(K.pl(u + s * (r + 0.15) - 0.24, u + s * (r + 0.15) + 0.24, -m - 0.2, -m + 0.1), b - r - 0.35, b - r, 'cantera-gris')
      }
    }
    caja(-m, m, VC - m, VC + m, y1 - 0.05, y1 + 0.05, 'azotea')
  }
  // Pares de columnas a los lados de cada arco, con basa y capitel.
  const columnas = (m, us, y0, y1, r, lados = [0, 1, 2, 3]) => { for (const i of lados) for (const s of [-1, 1]) for (const u of us) {
    const g = (G + i * 90) * R, [e, n] = en(0, VC), v = -m - r * 0.55, c = lugar(e, n, G + i * 90).pt(s * u, v)
    torno(f, c, detalle ? [[r * 1.4, y0], [r * 1.4, y0 + 0.25], [r, y0 + 0.4], [r * 0.86, y1 - 0.5]] : [[r, y0], [r * 0.86, y1 - 0.5]], detalle ? 7 : 3, 'cantera')
    if (detalle) torno(f, c, [[r * 0.95, y1 - 0.52], [r * 1.5, y1 - 0.08], [r * 1.5, y1]], 6, 'cantera-gris')
  } }
  const T = (m, y, h, s) => cor(-m, m, VC - m, VC + m, y, h, s)
  caja(-2.95, 2.95, -0.45, 5, -1, 2, 'cantera-gris'); caja(-1, 1, -0.5, 0, -1, 1.25, 'cantera-gris')
  cuerpo(2.3, 1.2, 5.7, { w: 2.2, us: [0] }, 1.2, 5.2); columnas(2.3, [1.48, 2.08], 2, 5.7, 0.25, [0, 1, 3]); T(2.55, 5.75, 0.55, 0.05); T(2.6, 6.45, 0.4, 0.45)
  caja(-2.5, 2.5, VC - 2.5, VC + 2.5, 6.85, 7.3, 'cantera-gris'); caja(-2.65, 2.65, VC - 2.65, VC + 2.65, 7.3, 7.8, 'cantera-gris')
  cuerpo(2.2, 7.3, 12, { w: 2.1, us: [0] }, 7.9, 11.3); columnas(2.2, [1.42, 1.98], 7.8, 12, 0.24, [0, 1, 3]); T(2.42, 12, 0.6, 0.05); T(2.45, 12.75, 0.4, 0.45)
  caja(-2.3, 2.3, VC - 2.3, VC + 2.3, 13.15, 13.65, 'cantera-gris'); caja(-2.15, 2.15, VC - 2.15, VC + 2.15, 13.65, 14.1, 'cantera-gris')
  cuerpo(1.75, 14, 19.3, { w: 0.92, us: [-0.53, 0.53] }, 14.1, 18.1); columnas(1.75, [1.24, 1.68], 14.1, 18.9, 0.2); T(1.95, 19, 0.5, 0.05); T(2, 19.75, 0.45, 0.45)
  cuerpo(1.35, 20.2, 23.1, { w: 1.1, us: [0] }, 20.6, 22.7); columnas(1.35, [0.85, 1.25], 20.35, 23, 0.15); T(1.5, 23.05, 0.25, 0.04); T(1.5, 23.45, 0.35, 0.4)
  cuerpo(0.62, 23.8, 25.9, { w: 0.6, us: [0] }, 24.1, 25.5, 0.2); T(0.68, 25.8, 0.3, 0.2); torno(f, L.pt(0, VC), [[0.6, 26.1], [0.45, 26.5], [0.18, 26.75], [0.1, 27]], 8, 'cantera-gris')
  f.tubo(L.at(0, 26.8, VC), L.at(0, 29.7, VC), 0.1, 'metal', 4); f.tubo(L.at(-0.75, 28.8, VC), L.at(0.75, 28.8, VC), 0.1, 'metal', 4)
  if (detalle) {
    for (const [m, y, h] of [[2.15, 20.2, 0.9], [1.6, 23.8, 0.75]]) for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [c, d] of [[a, b], [a, b * 0.6], [a * 0.6, b]]) torno(f, L.pt(c * m, VC + d * m), [[0.11, y], [0.17, y + h * 0.55], [0.06, y + h * 0.7], [0, y + h]], 5, 'cantera-gris')
    torno(f, L.pt(0, VC), [[0.55, 14.8], [0.42, 15.3], [0.2, 15.8], [0, 15.9]], 10, 'metal')
    for (let i = 0; i < 4; i++) { const K = lugar(...en(0, VC), G + i * 90); if (i !== 2) f.prisma(K.pl(-1, 1, -2.25, -2.1), 7.8, 8.6, 'cantera-gris'); paño(K, 0, 1.5, 19.05, 19.55, -2.1, 'cantera') }
  }

  // ---- Nave: cuerpo principal detrás de la torre y crujía lateral al poniente.
  const V1 = 52.5, F = 3.5
  caja(-4.7, 4.7, F, V1, -1, 12.3, 'cantera', 'azotea'); cor(-4.7, 4.7, F, V1, 12.3, 0.6, 0.35)
  caja(-10, -4.7, F + 0.4, V1, -1, 11.3, 'cantera', 'azotea'); cor(-10, -4.7, F + 0.4, V1, 11.3, 0.55, 0.3)
  caja(-10.1, -8.8, F - 0.1, F + 1.2, -1, 11.3); cor(-10.1, -8.8, F - 0.1, F + 1.2, 11.3, 0.55, 0.3); caja(-6.2, -4.7, F - 0.2, F + 1.2, -1, 12.3); cor(-6.2, -4.7, F - 0.2, F + 1.2, 12.3, 0.6, 0.35)
  caja(-7.6, -5.6, F + 1.6, F + 4, 11.8, 12.9, 'cantera', 'azotea')
  caja(-4, 4, 11, 50, 12.5, 15.2, 'cantera', 'azotea'); perfil(f, L, [[-4.3, 15.2], [4.3, 15.2], [0, 16.8]], 10.8, 50.2, 'cantera', 'azotea')
  // Entablamentos de la torre que siguen en los muros laterales, con pilastras en dos niveles.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-4.7, -2.4] : [2.4, 4.7]
    for (const [y, h, d] of [[5.8, 0.55, 0.15], [6.45, 0.4, 0.5], [6.85, 0.95, 0.3], [11.95, 0.5, 0.12]]) caja(a, b, F - d, F + 0.2, y, y + h, 'cantera-gris')
    caja(a, b, F - 0.35, F + 0.2, -1, 2, 'cantera-gris')
    if (detalle) for (const u of [3.15, 4.15]) for (const [y0, y1] of [[2, 5.8], [7.8, 11.95]]) { caja(s * u - 0.3, s * u + 0.3, F - 0.16, F + 0.1, y0, y1 - 0.4); caja(s * u - 0.38, s * u + 0.38, F - 0.24, F + 0.1, y1 - 0.4, y1, 'cantera-gris') }
  }
  // Puerta y ventana de la crujía, con marco de cantera gris y hojas de madera.
  for (const [y0, y1] of [[1.2, 4.4], [6.9, 9.3]]) {
    const v = F + 0.4; for (const [a, b, c, d] of [[-8.45, -8.1, y0 - 0.3, y1 + 0.35], [-6.9, -6.55, y0 - 0.3, y1 + 0.35], [-8.45, -6.55, y1, y1 + 0.4], [-8.55, -6.45, y0 - 0.35, y0]]) caja(a, b, v - 0.14, v + 0.05, c, d, 'cantera-gris')
    paño(L, -7.5, 1.2, y0, y1, v - 0.03, 'madera'); if (detalle) f.tubo(L.at(-7.5, y0, v - 0.05), L.at(-7.5, y1, v - 0.05), 0.04, 'sombra', 3)
  }
  paño(L, 0, 1.8, 1.2, 4.6, F - 0.05, 'madera')
  // Atrio con barda baja, reja y faroles.
  caja(-10.6, 5.2, -4.4, F + 0.5, -1, 1, 'cantera-gris', 'azotea')
  for (let i = 0; i < 2; i++) caja(-1.5, 1.5, -4.8 - i * 0.4, -4.3 - i * 0.4, -1, 0.65 - 0.33 * i, 'cantera-gris')
  if (detalle) {
    const reja = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(l / 0.5); for (const y of [1.25, 2.6]) f.tubo(L.at(a[0], y, a[1]), L.at(b[0], y, b[1]), 0.035, 'metal', 3); for (let i = 0; i <= k; i++) { const u = a[0] + (b[0] - a[0]) * i / k, v = a[1] + (b[1] - a[1]) * i / k; f.tubo(L.at(u, 1, v), L.at(u, 2.8, v), 0.028, 'metal', 3) } }
    reja([-10.5, 3], [-10.5, -4.3]); reja([-10.5, -4.3], [-1.6, -4.3]); reja([1.6, -4.3], [5.1, -4.3]); reja([5.1, -4.3], [5.1, 3])
    for (const u of [-6, -2, 2]) torno(f, L.pt(u, -4.3), [[0.06, 1], [0.06, 2.9], [0.13, 3], [0.16, 3.35], [0, 3.6]], 5, 'metal')
  }

  // ---- Casa y salones de la parroquia alrededor de un patio: volúmenes sencillos según las alturas del satélite.
  const M = lugar(-25, -23, 6.3), ala = (u0, u1, v0, v1, h) => { caja(u0, u1, v0, v1, -1, h, 'aplanado', 'azotea', M); if (detalle) for (const [a, b, c, d] of [[u0, u1, v0, v0 + 0.3], [u0, u1, v1 - 0.3, v1], [u0, u0 + 0.3, v0, v1], [u1 - 0.3, u1, v0, v1]]) caja(a, b, c, d, h, h + 0.6, 'aplanado', 'aplanado', M) }
  ala(0, 10, 0, 38, 7); ala(0, 13, 38, 52, 12.6); ala(13, 28.6, 34, 50, 11); ala(10, 28.6, 0.6, 10, 6)
  return f
}
