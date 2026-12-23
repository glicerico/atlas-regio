// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, piel } from '../piezas.mjs'

export const PANELES = { 'concreto-claro': [0, '#d6d6d2'], vidrio: [1, '#2c6b75'], blanco: [2, '#dfe0dd'], azotea: [3, '#a9aaa6'], sombra: [4, '#2b3338'], 'vidrio-claro': [5, '#3d8288'], metal: [6, '#b9bdbd'] }
export const ficha = {
  name: 'Torre Ciudadana (Centro de Gobierno Plaza Cívica)', center: [-100.29226, 25.67569], height_m: 180,
  height_source: 'https://www.skyscrapercenter.com/city/monterrey/buildings',
  visor: { categoria: 'Torres', alias: ['Torre Administrativa', 'Centro de Gobierno', 'Plaza Cívica'], quita: [[0, 0, 24]], vista: { zoom: 16, rumbo: 0, inclinacion: 70 } },
}
// Marco de 58 x 16.4 m formado por dos placas paralelas; el cuerpo de oficinas se abomba entre ellas hacia los dos lados.
const L = lugar(-1, 1.2, 9.4), A = 29, B = 8.2, R = 3.1, VANO = 170.7, PISO = 142.5 / 36
const hondo = (u) => 8 + 7.7 * (1 - (u / 21) ** 2) // medio fondo del cuerpo abombado
const dentro = (y) => 21 - 5.2 * (1 - Math.max(y, 0) / VANO) // canto interior de la pata: se ensancha hacia el suelo

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  // Patas. El canto interior sigue la curva del vidrio; por fuera, una ranura con las ventanas de los elevadores.
  const cortes = detalle ? [-1, 20, 45, 70, 95, 120, 142, 156, VANO] : [-1, 70, 142, VANO]
  for (const s of [-1, 1]) {
    const anillo = (y) => {
      const u = dentro(y), v = Math.max(hondo(u) + 0.2, B), q = [[u, -v], [A, -B], [A, -R], [A - 1.9, -R], [A - 1.9, R], [A, R], [A, B], [u, v]].map(([a, b]) => L.at(s * a, y, b))
      return s > 0 ? q : q.reverse()
    }
    piel(f, cortes.map(anillo), (k, i) => (i === 3 ? (cortes[k] < 142 ? 'vidrio' : 'metal') : 'concreto-claro'))
    if (detalle) for (let y = 4; y < 142; y += 4) { const a = s * (A - 1.95), b = s * (A - 1.6); caja(Math.min(a, b), Math.max(a, b), -R, R, y - 0.35, y, 'metal') }
  }
  // Dintel: dos placas, azotea hundida entre ellas y plafón oscuro con costillas.
  for (const s of [-1, 1]) caja(-A, A, s > 0 ? R : -B, s > 0 ? B : -R, VANO, 180, 'concreto-claro')
  caja(-A + 1.9, A - 1.9, -R, R, VANO, 176.4, 'metal', 'azotea')
  caja(-21, 21, -B + 0.1, B - 0.1, VANO - 0.25, VANO, 'sombra')
  if (detalle) {
    for (let i = 1; i < 8; i++) caja(-21 + i * 5.25 - 0.15, -21 + i * 5.25 + 0.15, -B + 0.4, B - 0.4, VANO - 0.45, VANO - 0.2, 'metal')
    for (const u of [-22, -8, 6, 20]) caja(u - 3, u + 3, -1.9, 1.9, 176.4, 178.6, 'metal', 'azotea')
    for (const s of [-1, 1]) for (const y of [178, 179.3]) f.tubo(L.at(s * (A - 0.4), y, -R), L.at(s * (A - 0.4), y, R), 0.09, 'metal', 4)
  }
  // Cuerpo de oficinas: 36 niveles, cada uno con su franja de vidrio y su franja blanca.
  const n = detalle ? 14 : 6, m = detalle ? 1 : 2, arco = (s, d) => Array.from({ length: n + 1 }, (_, i) => { const u = s * (-20.8 + 41.6 * i / n); return [u, s * -(hondo(u) + d)] })
  for (const s of [1, -1]) {
    const v = arco(s, 0), b = arco(s, 0.12)
    for (let k = 0; k < 36; k += m) for (let i = 0; i < n; i++) {
      const y = k * PISO, y1 = y + PISO * m * 0.56, y2 = y + PISO * m
      const tira = (q, ya, yb, p, t = 1) => f.cara([L.at(q[i][0], ya, q[i][1]), L.at(q[i + 1][0], ya, q[i + 1][1]), L.at(q[i + 1][0], yb, q[i + 1][1]), L.at(q[i][0], yb, q[i][1])], p, t)
      tira(v, y, y1, 'vidrio', 0.9 + 0.2 * ((k * 7 + i * 5) % 6) / 5); tira(b, y1, y2, 'blanco')
    }
  }
  f.cara([...arco(1, 0.12), ...arco(-1, 0.12)].map(([u, v]) => L.at(u, 142.5, v)), 'azotea')
  // Pretil de vidrio recto sobre el último nivel.
  caja(-20.4, 20.4, -10.3, 10.3, 142.5, 148.6, 'vidrio-claro', 'azotea')
  if (detalle) {
    for (const s of [-1, 1]) { caja(-20.4, 20.4, s * 10.1 - 0.2, s * 10.1 + 0.2, 148.6, 149.7, 'vidrio-claro'); caja(-20.2, 20.2, s * 10.33 - 0.04, s * 10.33 + 0.04, 145.9, 146.05, 'sombra') }
    caja(-9, 9, -4, 4, 148.6, 149.5, 'metal', 'azotea')
  }
  return f
}
