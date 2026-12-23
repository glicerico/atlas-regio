// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, franja, lugar, vano, vanos } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#e6e7e6'], concreto: [1, '#a3a6a8'], azotea: [2, '#9c8d7d'], 'lamina-verde': [3, '#2ea35f'], acero: [4, '#c4453f'], ventana: [5, '#4a5358'], sombra: [6, '#5a5e60'], aplanado: [7, '#dccdb4'] }
export const ficha = {
  name: 'Gimnasio Nuevo León Unido (Arena Mobil)', center: [-100.31611, 25.72012], height_m: 20, height_source: ESTIMADA,
  visor: { categoria: 'Deporte', alias: ['Arena Mobil', 'Gimnasio Nuevo León'], estimada: true, quita: [[4, -4, 44], [22, 34, 24], [-44, 2, 22], [-14.6, -46.1, 3]], vista: { zoom: 17.8, rumbo: 35, inclinacion: 62 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-39.2, -29.4, 20.9) // esquina suroeste; u sobre la fachada sur, v hacia el norte
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  // Dos naves blancas con pretil gris y techo de lámina a dos aguas, hundido tras el pretil.
  const nave = (u0, u1, v0, v1, H, banda) => {
    const [a, b, c, d] = L.pl(u0, u1, v0, v1), g = 0.7, [A, B, C, D] = L.pl(u0 + g, u1 - g, v0 + g, v1 - g), m = (u0 + u1) / 2
    f.prisma([a, b, c, d], -1, H - banda, 'blanco', null)
    const [e, h, i, j] = L.pl(u0 - 0.35, u1 + 0.35, v0 - 0.35, v1 + 0.35), fuera = [e, h, i, j], dentro = [A, B, C, D]
    f.prisma(fuera, H - banda, H, 'concreto', null); f.cara([...fuera].reverse().map(([x, z]) => [x, H - banda, z]), 'concreto', 0.6)
    fuera.forEach((p, k) => {
      const n = (k + 1) % 4, [q, r, s] = [fuera[n], dentro[n], dentro[k]]
      f.cara([[p[0], H, p[1]], [q[0], H, q[1]], [r[0], H, r[1]], [s[0], H, s[1]]], 'aplanado')
      f.cara([[s[0], H, s[1]], [r[0], H, r[1]], [r[0], H - 2, r[1]], [s[0], H - 2, s[1]]], 'aplanado', 0.95)
    })
    f.cara([L.at(u0 + g, H - 1.9, v0 + g), L.at(m, H - 0.7, v0 + g), L.at(m, H - 0.7, v1 - g), L.at(u0 + g, H - 1.9, v1 - g)], 'azotea', 1.06)
    f.cara([L.at(m, H - 0.7, v0 + g), L.at(u1 - g, H - 1.9, v0 + g), L.at(u1 - g, H - 1.9, v1 - g), L.at(m, H - 0.7, v1 - g)], 'azotea', 0.94)
    if (detalle) for (const v of [v0 + g + 0.02, v1 - g - 0.02]) { const p = [L.at(u0 + g, H - 1.9, v), L.at(m, H - 0.7, v), L.at(u1 - g, H - 1.9, v)]; f.cara(v < (v0 + v1) / 2 ? p : p.reverse(), 'azotea', 0.8) }
    return [a, b, c, d]
  }
  const [so, se, ne, no] = nave(0, 64, 0, 63.4, 17.5, 4.2), [, be, bne, bno] = nave(7.3, 64, 63.75, 89, 14.4, 3.6)
  // Machones de concreto en las esquinas del frente sur.
  for (const [u0, u1, v0, v1] of [[-0.6, 2.4, -0.6, 1.6], [61.4, 64.6, -0.6, 2.2]]) caja(u0, u1, v0, v1, -1, 14, 'concreto')
  // Frente sur: seis grupos de ventanas corridas bajo el pretil y el cubo de entrada sobre columnas.
  for (let i = 0; i < 6; i++) {
    const t = 7.2 + i * 9.9
    if (!detalle) { vano(f, so, se, t, 10.5, 8, 2.1, 'ventana'); continue }
    vano(f, so, se, t, 10.2, 8.7, 2.6, 'blanco', { s: 0.08, tinte: 1.1 })
    for (let k = 0; k < 5; k++) vano(f, so, se, t - 3.4 + k * 1.7, 10.5, 1.45, 2.1, 'ventana', { s: 0.16 })
    caja(t + 4.5, t + 5.4, -0.35, 0, -1, 13.3, 'blanco')
  }
  franja(f, so, se, 7, 7, 0.35, 'concreto'); if (detalle) vanos(f, so, se, 6, 0.8, 5, 1.6, 'ventana')
  caja(26, 38, -7, 0, 4.4, 9, 'blanco', 'blanco', 0.95); caja(25.6, 38.4, -7.4, 0, 9, 9.4, 'concreto', 'blanco')
  const [ca, cb, cc] = L.pl(26, 38, -7, 0), cd = L.pt(26, 0)
  vano(f, ca, cb, 6, 5.2, 10.8, 3, 'sombra', { tinte: 1.4 }); vano(f, cb, cc, 3.5, 5.2, 6, 3, 'sombra', { tinte: 1.4 }); vano(f, cd, ca, 3.5, 5.2, 6, 3, 'sombra', { tinte: 1.4 })
  for (const u of [26.6, 37.4]) for (const v of [-6.5, -3]) f.tubo(L.at(u, -1, v), L.at(u, 4.5, v), 0.35, 'blanco', detalle ? 8 : 4)
  caja(27.5, 36.5, -1.5, 0, -1, 4.4, 'sombra')
  // Costado oriente: juntas, ventanas bajas y dos columnas rojas de celosía sobre dados blancos.
  for (const [a, b, H] of [[se, ne, 13.3], [be, bne, 10.8]]) {
    franja(f, a, b, H * 0.6, H * 0.6, 0.35, 'concreto'); franja(f, a, b, 4.3, 4.3, 0.5, 'sombra')
    if (detalle) vanos(f, a, b, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4), 2.5, 3.1, 1.3, 'ventana'); else franja(f, a, b, 2.5, 2.5, 1.3, 'ventana')
  }
  if (detalle) for (const v of [10.5, 31.5, 52.5]) caja(64, 64.2, v - 0.15, v + 0.15, 4.8, 13.3, 'concreto', 'concreto', 1.2)
  for (const v of [21, 42]) {
    caja(64, 67.2, v - 1, v + 1, -1, 4.6, 'blanco')
    if (!detalle) { caja(64.9, 66.3, v - 0.7, v + 0.7, 4.6, 14.6, 'acero'); continue }
    const p = [[64.8, v - 0.75], [66.4, v - 0.75], [66.4, v + 0.75], [64.8, v + 0.75]]
    p.forEach(([u, w], i) => {
      const [u2, w2] = p[(i + 1) % 4]
      f.tubo(L.at(u, 4.6, w), L.at(u, 14.8, w), 0.17, 'acero', 4)
      for (let k = 0; k < 6; k++) { const [y, z] = [4.6 + k * 1.7, 6.3 + k * 1.7]; f.tubo(k % 2 ? L.at(u, z, w) : L.at(u, y, w), k % 2 ? L.at(u2, y, w2) : L.at(u2, z, w2), 0.11, 'acero', 3) }
    })
    caja(64, 66.6, v - 0.9, v + 0.9, 14.5, 14.9, 'acero')
  }
  // Escaleras exteriores de concreto en los extremos, y equipo al pie del muro.
  for (const [v0, s] of [[4, 1], [61, -1]]) {
    caja(64, 66.6, Math.min(v0, v0 + s * 3), Math.max(v0, v0 + s * 3), 4.4, 6.6, 'concreto', 'concreto', 1.15)
    const q = (v, y) => [L.at(64, y, v), L.at(66.6, y, v)], [A, B] = q(v0 + s * 3, 6.6), [C, D] = q(v0 + s * 11, 1.4), [E, F] = q(v0 + s * 3, 4.6), [G, I] = q(v0 + s * 11, -1)
    for (const [c, t] of [[[A, B, D, C], 1.15], [[B, F, I, D], 1], [[E, G, I, F], 0.6], [[C, D, I, G], 1]]) f.cara(s > 0 ? c : [...c].reverse(), 'concreto', t)
  }
  if (detalle) for (const [a, b, h] of [[24, 30, 2.4], [32, 39, 2], [45, 50, 2.6], [70, 76, 2], [79, 86, 1.6]]) caja(65.5, 68.5, a, b, -1, h, 'concreto', 'concreto', 0.9)
  if (detalle) franja(f, bne, bno, 6.8, 6.8, 0.35, 'concreto')
  franja(f, no, so, 7, 7, 0.35, 'concreto')
  // Pórtico verde hacia Barragán: cubierta que baja de sur a norte, con una sola pata en la esquina suroeste.
  const top = (v) => 20 - (v - 3.2) * 0.34, bajo = (v) => Math.max(13.2 - (v - 3.2) * 0.24, -1), v1 = 53.7, n = detalle ? 9 : 1, [ua, ub] = [-20.2, -0.7]
  for (let i = 0; i < n; i++) {
    const [a, b] = [3.2 + (v1 - 3.2) * i / n, 3.2 + (v1 - 3.2) * (i + 1) / n], t = 1 + 0.07 * (i % 2 ? 1 : -1)
    f.cara([L.at(ua, top(a), a), L.at(ub, top(a), a), L.at(ub, top(b), b), L.at(ua, top(b), b)], 'lamina-verde', t)
    f.cara([L.at(ua, bajo(b), b), L.at(ub, bajo(b), b), L.at(ub, bajo(a), a), L.at(ua, bajo(a), a)], 'lamina-verde', 0.6)
    f.cara([L.at(ua, bajo(b), b), L.at(ua, bajo(a), a), L.at(ua, top(a), a), L.at(ua, top(b), b)], 'lamina-verde', t); f.cara([L.at(ub, bajo(a), a), L.at(ub, bajo(b), b), L.at(ub, top(b), b), L.at(ub, top(a), a)], 'lamina-verde', t)
  }
  f.cara([L.at(ua, 13.2, 3.2), L.at(ub, 13.2, 3.2), L.at(ub, 20, 3.2), L.at(ua, 20, 3.2)], 'lamina-verde')
  f.cara([L.at(ub, bajo(v1), v1), L.at(ua, bajo(v1), v1), L.at(ua, top(v1), v1), L.at(ub, top(v1), v1)], 'lamina-verde')
  caja(ua, -13.6, 3.2, 9, -1, 13, 'lamina-verde', null)
  if (detalle) {
    for (const y of [4, 8.5, 13, 16.5]) franja(f, L.pt(ua, 3.2), L.pt(y < 13 ? -13.6 : ub, 3.2), y, y, 0.12, 'sombra', 0.05)
    for (const u of [-17, -13.6, -9, -4.5]) f.cara([[u - 0.06, 13.2], [u + 0.06, 13.2], [u + 0.06, 20], [u - 0.06, 20]].map(([a, y]) => L.at(a, y, 3.14)), 'sombra')
  }
  return f
}
