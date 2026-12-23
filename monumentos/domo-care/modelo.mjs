// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, cinta, lugar } from '../piezas.mjs'

export const PANELES = {
  lamina: [0, '#d9dee0'], 'lamina-techo': [1, '#dcdcd5'], piedra: [2, '#57585b'], vidrio: [3, '#3a4247'],
  'muro-azul': [4, '#263a72'], metal: [5, '#80858a'], blanco: [6, '#f1f1ec'], oscuro: [7, '#2a2c2f'],
}
export const ficha = {
  name: 'Domo Care', center: [-100.24609, 25.67496], height_m: 19.4, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', lista: false, estimada: true, iluminado: false, quita: [[-0.5, 0.2, 30]], vista: { zoom: 17.6, rumbo: 256, inclinacion: 66 } },
}
// Letras de trazos rectos en un cuadro de 1 x 1.
const LETRAS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.32, 0.8, 0.32]], C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]], D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.85, 0.5], [0, 0, 1, 0]], I: [[0.5, 0, 0.5, 1]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], M: [[0, 0, 0, 1], [0, 1, 0.5, 0.25], [0.5, 0.25, 1, 1], [1, 1, 1, 0]],
  O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], Q: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0], [0.6, 0.35, 1.1, -0.1]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.48], [1, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]],
}
export function construir(detalle) {
  // La fachada mira al oriente, al estacionamiento; u al norte, v hacia adentro (poniente).
  const f = new Forma(PANELES), L = lugar(34.7, -4.7, -81.94), F = 4.5, D = 71, B = 34.4, ALERO = 9, TOPE = 19.4
  const R = (B * B + (TOPE - ALERO) ** 2) / 2 / (TOPE - ALERO), y = (u) => TOPE - R + Math.sqrt(R * R - u * u)
  const n = detalle ? 28 : 12, us = Array.from({ length: n + 1 }, (_, i) => -B + 2 * B * i / n)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cara = (pts, v, p, t) => f.cara(pts.map(([u, h]) => L.at(u, h, v)), p, t), cuadro = (u0, u1, y0, y1, v, p, t) => cara([[u0, y0], [u1, y0], [u1, y1], [u0, y1]], v, p, t)

  // Bóveda blanca de lámina y los dos muros de arco.
  for (let i = 0; i < n; i++) {
    const [a, b] = [us[i], us[i + 1]]
    f.cara([L.at(a, y(a), F), L.at(b, y(b), F), L.at(b, y(b), D), L.at(a, y(a), D)], 'lamina-techo', detalle ? 1 - 0.035 * (i % 2) : 1)
    cara([[a, 6], [b, 6], [b, y(b) - 0.1], [a, y(a) - 0.1]], F, 'lamina'); f.cara([L.at(b, 6, D - 0.3), L.at(a, 6, D - 0.3), L.at(a, y(a) - 0.1, D - 0.3), L.at(b, y(b) - 0.1, D - 0.3)], 'lamina')
  }
  { const a = [...us].reverse(); cinta(f, L, a.map((u) => [u * 0.995, y(u) - 0.55]), a.map((u) => [u, y(u) + 0.08]), F - 0.75, F + 0.12, 'blanco') }
  // Costados: muro metido, faldón inclinado bajo el alero y marcos de acero por fuera.
  caja(-31.2, 31.2, F, D - 0.3, -1, 6.1, 'lamina')
  for (const s of [-1, 1]) {
    const q = (u, h, v) => L.at(s * u, h, v), lado = (a, b, c, d, p, t) => f.cara(s > 0 ? [a, b, c, d] : [d, c, b, a], p, t)
    lado(q(31.2, 6.1, F), q(31.2, 6.1, D - 0.3), q(B, ALERO - 0.7, D - 0.3), q(B, ALERO - 0.7, F), 'metal', 1.25)
    lado(q(B, ALERO - 0.7, F - 0.7), q(B, ALERO - 0.7, D), q(B, ALERO, D), q(B, ALERO, F - 0.7), 'blanco')
    if (detalle) for (let i = 0; i < 8; i++) { const v = F + 1.2 + i * 9; f.tubo(q(32.4, -0.5, v), q(33.9, 8.3, v), 0.22, 'blanco', 4); f.tubo(q(31.2, 3.2, v), q(33.9, 8.3, v), 0.15, 'blanco', 4); if (i < 7) f.tubo(q(33.2, 4.2, v), q(33.9, 8.3, v + 9), 0.1, 'blanco', 3) }
  }

  // Lona de la cartelera a todo lo ancho, letrero y lámparas.
  const N = detalle ? 18 : 3, r = [1, 1.7, 0.75, 1.35, 0.9, 1.9, 1.1]
  for (let i = 0; i < N; i++) { const a = -33 + 65 * i / N, b = -33 + 65 * (i + 1) / N; cuadro(a, b, 6.1, 8.5, F - 0.1, 'muro-azul', detalle ? r[i % 7] : 1.2) }
  cuadro(-33, 32, 5.4, 6.1, F - 0.1, 'oscuro')
  const texto = (t, u0, h, alto, paso, ancho, w, v, p) => [...t].forEach((k, i) => LETRAS[k].forEach(([a, b, c, d]) => {
    const m = u0 + i * paso, [ua, ha, ub, hb] = [m + a * ancho, h + b * alto, m + c * ancho, h + d * alto], l = Math.hypot(ub - ua, hb - ha), x = -(hb - ha) / l * w / 2, z = (ub - ua) / l * w / 2
    cara([[ua - x, ha - z], [ub - x, hb - z], [ub + x, hb + z], [ua + x, ha + z]], v, p)
  }))
  if (detalle) { texto('DOMO', -15.6, 14.1, 1.7, 1.35, 1, 0.42, F - 0.15, 'oscuro'); texto('CARE', -15.6, 11.8, 1.7, 1.35, 1, 0.34, F - 0.15, 'oscuro') } else { cuadro(-15.6, -10.5, 14, 15.9, F - 0.15, 'oscuro', 1.8); cuadro(-15.6, -10.5, 11.7, 13.5, F - 0.15, 'oscuro', 1.8) }
  if (detalle) {
    for (const u of [-26, -13, 3]) caja(u - 0.7, u + 0.7, F - 1, F, 8.8, 10.3, 'blanco')
    for (const u of [-30, -25, -19, -12.5, -5, 5, 12.5, 19, 25]) cuadro(u - 0.45, u + 0.45, y(u) - 1.9, y(u) - 1.1, F - 0.06, 'metal')
    for (const u of [-9, 2]) caja(u - 0.5, u + 0.5, F + 0.2, F + 0.8, y(u), TOPE + 0.4, 'oscuro')
  }

  // Pórtico bajo de los accesos, de orilla redonda.
  caja(-34.8, 15, 0, F, 3.2, 3.6, 'blanco', 'lamina-techo'); f.tubo(L.at(-34.8, 3.35, 0), L.at(15, 3.35, 0), 0.32, 'metal', detalle ? 6 : 4)
  cuadro(-31, 15, 0, 3.2, F - 0.05, 'oscuro')
  for (let i = 0; i <= (detalle ? 10 : 3); i++) { const u = -34.4 + i * (detalle ? 4.9 : 16.3); caja(u - 0.13, u + 0.13, 0.2, 0.46, -1, 3.2, 'metal') }
  if (detalle) for (const h of [0.6, 1.3, 2]) f.tubo(L.at(-34.4, h, 0.33), L.at(15, h, 0.33), 0.04, 'metal', 3)

  // Taquilla: piedra oscura, ventanas corridas arriba y marquesina gris.
  caja(15, 45.8, -0.9, F - 0.05, -1, 4.1, 'piedra'); caja(15.1, 45.7, -0.8, F - 0.05, 4.1, 5.3, 'vidrio'); caja(14.8, 46, -1.2, F - 0.02, 5.3, 5.6, 'blanco', 'lamina-techo')
  if (detalle) for (let i = 0; i <= 20; i++) { const u = 15.1 + 30.5 * i / 20; caja(u - 0.05, u + 0.05, -0.88, -0.78, 4.1, 5.3, 'blanco') }
  caja(45.6, 46.1, -1.3, -0.8, -1, 5.3, 'blanco')
  const m0 = 14, m1 = 44.6, b0 = -3.1
  f.cara([L.at(m0, 3.5, b0), L.at(m1, 3.5, b0), L.at(m1, 3.9, -0.9), L.at(m0, 3.9, -0.9)], 'metal', 1.35)
  caja(m0, m1, b0, b0 + 0.15, 2.75, 3.65, 'metal'); caja(m0, m0 + 0.15, b0, -0.9, 2.75, 3.65, 'metal'); caja(m1 - 0.15, m1, b0, -0.9, 2.75, 3.65, 'metal')
  f.cara([L.at(m0, 2.8, -0.9), L.at(m1, 2.8, -0.9), L.at(m1, 2.8, b0), L.at(m0, 2.8, b0)], 'oscuro')
  if (detalle) {
    texto('TAQUILLA', 29.2, 2.95, 0.5, 0.62, 0.42, 0.13, b0 - 0.04, 'blanco')
    for (let i = 0; i < 6; i++) cuadro(16.5 + i * 1.9, 18.4 + i * 1.9, 0.5, 2.5, -0.95, 'muro-azul', r[i])
    cuadro(30, 39.5, 1, 2.2, -0.95, 'oscuro'); caja(29.8, 39.7, -1.4, -0.9, 0.85, 1, 'blanco')
    caja(27, 45, -3, -0.9, -1, 0.25, 'lamina-techo') // banqueta
    for (const h of [0.75, 1.2]) f.tubo(L.at(27, h, -2.9), L.at(45, h, -2.9), 0.04, 'oscuro', 3)
    // Equipo de aire junto al costado sur.
    for (const [u, v, a, b, h] of [[-37, 29, 1.6, 4, 2.6], [-37, 36, 1.6, 3, 2.2], [-37.2, 42, 1.4, 5, 2.4], [-37, 14, 2, 9, 3]]) caja(u - a, u + a, v - b / 2, v + b / 2, -1, h, 'metal', 'lamina-techo')
  }
  return f
}
