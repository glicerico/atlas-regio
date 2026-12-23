// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#bdb8ac'], butaca: [1, '#2f5cb8'], pasto: [2, '#5d8f43'], raya: [3, '#f0f2ee'], metal: [4, '#6d6f70'], muro: [5, '#c9a878'], vidrio: [6, '#5b6a66'], luz: [7, '#f3e3a8'] }
export const ficha = {
  name: 'Estadio Borregos', center: [-100.28563, 25.65441], height_m: 32, height_source: ESTIMADA,
  visor: { categoria: 'Deporte', alias: ['Estadio Borregos del Tec'], estimada: true, quita: [[0, 0, 66], [-57, 4, 38], [66, 30, 34], [66, -35, 34], [5, 78, 32]], vista: { zoom: 17.2, rumbo: 312, inclinacion: 60 } },
}
const N = 5.5 // altura del andador sobre la cancha, que está hundida

// Letras de bloque de 3 x 5 para las zonas de anotación.
const LETRAS = { B: '110101110101110', O: '111101101101111', R: '110101110101101', E: '111100110100111', G: '111100101101111', S: '111100111001111', T: '111010010010010', C: '111100100100111' }

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-0.6, -1.2, 0.6) // u al oriente, v al norte, desde el centro de la cancha
  const plano = (u0, u1, v0, v1, y, panel, tinte) => f.cara([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => L.at(u, y, v)), panel, tinte)
  const bloque = (u0, u1, v0, v1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  // Terreno: talud exterior, andador y hoya de la cancha, con las esquinas ochavadas.
  const anillo = (o, p, s, n, c, y) => [[o + c, s], [p - c, s], [p, s + c], [p, n - c], [p - c, n], [o + c, n], [o, n - c], [o, s + c]].map(([u, v]) => L.at(u, y, v))
  const capas = [[anillo(-91, 97, -89, 105, 14, -1)], [anillo(-78.5, 82, -75, 92, 8, N), () => 'pasto'], [anillo(-52, 59, -72, 74.5, 13, N), () => 'concreto'], [anillo(-39.5, 40, -62, 61.5, 9, 1.4), (i) => (i === 0 ? 'pasto' : 'concreto')], [anillo(-39.5, 40, -62, 61.5, 9, 0.3), () => 'concreto']]
  for (let k = 1; k < capas.length; k++) { const [a, b] = [capas[k - 1][0], capas[k][0]]; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; f.cara([a[i], a[j], b[j], b[i]], capas[k][1](i), k === 1 ? 0.86 : k === 2 ? 0.94 : 1) } }
  // Cancha de futbol americano.
  f.cara(anillo(-39.5, 40, -62, 61.5, 9, 0.35), 'pasto')
  plano(-26.4, 26.4, -56.8, 56.8, 0.42, 'raya')
  for (let i = 0; i < 20; i++) plano(-24.4, 24.4, -45.72 + i * 4.572, -45.72 + (i + 1) * 4.572, 0.5, 'pasto', i % 4 < 2 ? 1.12 : 1)
  for (const s of [-1, 1]) plano(-24.4, 24.4, Math.min(s * 45.72, s * 54.86), Math.max(s * 45.72, s * 54.86), 0.5, 'butaca', 0.75)
  for (let i = 0; i <= 20; i += detalle ? 1 : 2) plano(-24.4, 24.4, -45.72 + i * 4.572 - 0.14, -45.72 + i * 4.572 + 0.14, 0.58, 'raya')
  if (detalle) {
    for (const [texto, v, s] of [['BORREGOS', 50.3, 1], ['TEC', -50.3, -1]]) [...texto].forEach((c, i) => [...LETRAS[c]].forEach((b, k) => {
      if (b === '0') return
      const u = (i - (texto.length - 1) / 2) * 4.6 + (k % 3 - 1) * 1.15, w = (2 - Math.floor(k / 3)) * 1.15 // cada palabra se lee desde el centro de la cancha hacia su lado
      plano(s * u - 0.6, s * u + 0.6, v + s * w - 0.6, v + s * w + 0.6, 0.58, 'raya')
    }))
    for (let i = 1; i < 20; i++) for (const u of [-6, 6]) plano(u - 0.5, u + 0.5, -45.72 + i * 4.572 - 0.3, -45.72 + i * 4.572 + 0.3, 0.6, 'raya')
  }
  for (const s of [-1, 1]) { const p = (u, y, d) => L.at(u, y, s * (56.6 + d)); f.tubo(p(0, 0, 1.8), p(0, 3, 0), 0.22, 'luz', 4); f.tubo(p(-2.9, 3, 0), p(2.9, 3, 0), 0.16, 'luz', 4); for (const u of [-2.9, 2.9]) f.tubo(p(u, 3, 0), p(u, 10.6, 0), 0.14, 'luz', 4) }
  // Gradas en secciones, con escaleras de concreto entre ellas. `p(a, d, y)`: a lo largo, d metros desde la cancha.
  const gradas = (p, a0, a1, secciones, fondo, filas) => {
    const w = (a1 - a0) / secciones, q = (a, b, d0, y0, d1, y1, panel, t) => f.cara([p(a, d0, y0), p(b, d0, y0), p(b, d1, y1), p(a, d1, y1)], panel, t), y = (k) => 1.5 + k * (N - 1.5) / filas
    if (!detalle) { q(a0, a1, 0, 0.3, 0, 1.6, 'concreto'); return void Array.from({ length: secciones }, (_, i) => { q(a0 + i * w + 0.7, a0 + (i + 1) * w - 0.7, 0.4, 1.75, fondo, N + 0.2, 'butaca', 1); q(a0 + i * w - 0.7, a0 + i * w + 0.7, 0.4, 1.74, fondo, N + 0.19, 'concreto', 1.05) }) }
    q(a0, a1, 0, 0.3, 0, 2.2, 'concreto'); q(a0, a1, 0, 2.2, 0.3, 2.2, 'concreto', 1.1)
    for (let i = 0; i < secciones; i++) {
      const a = a0 + i * w, b = a + w
      q(a, a + 0.7, 0.3, 1.7, fondo, N + 0.25, 'concreto', 1.1); q(b - 0.7, b, 0.3, 1.7, fondo, N + 0.25, 'concreto', 1.1)
      for (let k = 0; k < filas; k++) { const d = 0.4 + k * (fondo - 0.4) / filas, e = d + (fondo - 0.4) / filas; q(a + 0.7, b - 0.7, d, y(k), d, y(k) + 0.75, 'butaca', 0.85 + 0.12 * ((i + k) % 2)); q(a + 0.7, b - 0.7, d, y(k) + 0.75, e, y(k) + 0.62, 'butaca', 1.2) }
    }
    for (const [s, m] of [[1, a0], [-1, a1]]) { const t = [p(m, 0, 0.3), p(m, fondo, 0.3), p(m, fondo, N + 0.3), p(m, 0, 2.2)]; f.cara(s > 0 ? t.reverse() : t, 'concreto'); f.cara(s > 0 ? [...t].reverse() : [...t].reverse(), 'concreto') }
  }
  gradas((a, d, y) => L.at(-39.3 - d, y, a), -53, 55, 11, 12.7, 13) // poniente
  gradas((a, d, y) => L.at(39.8 + d, y, -a), -55, 53, 11, 19.2, 13) // oriente
  gradas((a, d, y) => L.at(a, y, 61.3 + d), -31, 33, 10, 13.2, 10) // norte
  // Edificio poniente: muro claro y columnas abajo, palcos de vidrio arriba y una gran cubierta que vuela sobre las gradas.
  const v0 = -53, v1 = 57
  for (let i = 0; i < 6; i++) bloque(-69, -57, v0 + 4 + i * 17.4, v0 + 4 + i * 17.4 + 14.4, N, N + 4.2, 'muro')
  bloque(-66, -60, v0 + 6, v1 - 6, N, N + 4.2, 'metal', null, 0.55)
  bloque(-72.4, -50.5, v0, v1, N + 4.2, N + 4.8, 'metal', 'concreto', 0.75)
  bloque(-69, -55, v0 + 5, v1 - 5, N + 4.8, N + 8.8, 'vidrio')
  if (detalle) for (let i = 0; i <= 24; i++) for (const u of [-55, -69]) f.caja(...L.pt(u, v0 + 5 + i * 100 / 24), 0.35, 0.35, N + 4.8, N + 8.8, 'metal', 0, null)
  for (const v of [v0 + 5, v0 + 36, v0 + 67, v1 - 12]) bloque(-69.3, -54.7, v, v + 7, N + 4.8, N + 8.8, 'muro', null, 0.9)
  bloque(-73.2, -44, v0 - 3, v1 + 3, N + 9.6, N + 10.1, 'raya', 'raya', 0.7); bloque(-72.6, -46, v0 - 2, v1 + 2, N + 10.1, N + 10.7, 'metal', 'concreto')
  bloque(-68, -57, v0 + 8, v1 - 8, N + 8.8, N + 9.6, 'metal', null, 0.7)
  if (detalle) {
    for (let i = 0; i <= 14; i++) { const v = v0 + 2 + i * 106 / 14; for (const u of [-51.6, -71.4]) f.tubo(L.at(u, N, v), L.at(u, N + 4.2, v), 0.42, 'concreto', 8) }
    // Barandales del balcón.
    for (const u of [-50.7, -72.2]) for (const y of [5.4, 5.9]) f.tubo(L.at(u, N + y, v0), L.at(u, N + y, v1), 0.07, 'metal', 3)
    for (let i = 0; i < 4; i++) bloque(-67, -60, v0 + 12 + i * 25, v0 + 19 + i * 25, N + 10.7, N + 11.8, 'metal', 'concreto', 1.3)
  }
  // Pérgola oriente sobre los locales de comida.
  const o0 = -58, o1 = 75
  bloque(60.6, 75.8, o0, o1, N + 4.1, N + 4.5, 'metal', 'concreto')
  if (detalle) for (let i = 0; i < 44; i++) plano(61.2, 75.2, o0 + 1 + i * 3, o0 + 2.1 + i * 3, N + 4.56, 'metal')
  for (let i = 0; i < 7; i++) { bloque(66, 74, o0 + 6 + i * 18, o0 + 17 + i * 18, N, N + 4.1, 'muro', null, 0.9); if (detalle) f.cara([[7.5, 0], [15.5, 0], [15.5, 2.7], [7.5, 2.7]].map(([a, y]) => L.at(65.85, N + y, o0 + 23 + i * 18 - a)), 'metal', 0.5) }
  for (let i = 0; i <= (detalle ? 14 : 4); i++) f.tubo(L.at(61.6, N, o0 + 1.5 + i * 130 / (detalle ? 14 : 4)), L.at(61.6, N + 4.1, o0 + 1.5 + i * 130 / (detalle ? 14 : 4)), 0.2, 'metal', 4)
  // Edificio norte y pantalla.
  bloque(-23, 35, 82.5, 90, -1, N + 3, 'muro', 'concreto', 0.95); bloque(-4, 14, 80.5, 82.5, N, N + 2.6, 'concreto')
  bloque(-1, 12, 81.4, 82.6, N + 3.6, N + 11, 'metal', 'metal', 0.45); for (const u of [1, 10]) f.tubo(L.at(u, N, 82), L.at(u, N + 3.8, 82), 0.3, 'metal', 4)
  // Ocho marcos de luz en forma de escalera, cuatro por lado.
  for (const u of [-75.6, 78.6]) for (const v of [-46, -10, 11, 45]) {
    const [a, b] = [v - 5.2, v + 5.2], n = detalle ? 8 : 3
    for (const w of [a, b]) f.tubo(L.at(u, N - 1, w), L.at(u, 31.4, w), 0.38, 'metal', 4)
    for (let k = 1; k <= n; k++) f.tubo(L.at(u, N + 1 + k * 24 / n, a), L.at(u, N + 1 + k * 24 / n, b), 0.2, 'metal', detalle ? 4 : 3)
    bloque(u - 0.45, u + 0.45, a - 0.4, b + 0.4, 31.1, 32, 'luz', 'metal')
  }
  return f
}
