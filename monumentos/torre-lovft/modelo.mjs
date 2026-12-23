// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, solido } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#4c494a'], blanco: [1, '#dfe2e4'], concreto: [2, '#aaa598'], 'aplanado-rojo': [3, '#b01f2b'], vidrio: [4, '#2c3540'], 'vidrio-claro': [5, '#5fa9c0'], sombra: [6, '#25272b'], azotea: [7, '#bbb5aa'] }
export const ficha = {
  name: 'Torre Lovft', center: [-100.441422, 25.659217], height_m: 131.6, height_source: 'https://www.skyscrapercenter.com/building/lovft/15302',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[1.5, 11.6, 8]], vista: { zoom: 16.8, rumbo: 318, inclinacion: 66 } },
}
// Planta en trapecio: el poniente sigue la calle y el oriente va girado 16 grados. Al sur, dos bahías de balcones separadas por un muro de concreto que se dobla en la losa de la azotea.
const Y0 = 17.5, PISO = 4, PISOS = 26, TECHO = Y0 + PISO * PISOS, LOSA = 130.7, ROJO = 16
const CUERPO = [[-9.7, 16.8], [-9.7, 9], [-8.9, 9], [-8.9, -16.5], [-9.7, -16.5], [-9.7, -17.3], [-0.9, -16.4], [-1.1, -14.5], [3.6, -13.1], [7.8, -11.8], [-0.5, 16.8]]
/** Punto a `t` metros de la esquina sureste sobre el muro oriente y `s` metros hacia afuera. */
const oriente = (t, s = 0) => [8.1 - 0.278 * t + 0.9605 * s, -12.9 + 0.9605 * t + 0.278 * s]

export function construir(detalle) {
  const f = new Forma(PANELES), y = (k) => Y0 + k * PISO, pisos = [...Array(PISOS).keys()]
  const bloque = (pts, y0, y1, panel, techo = panel) => solido(f, P(pts), y0, y1, panel, techo)
  /** Muro de a hacia b, con el exterior a la derecha, separado `s` metros. */
  const pared = (a, b, y0, y1, panel, s = 0.1, tinte = 1, y2 = y0, y3 = y1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * s, -(b[0] - a[0]) / l * s], [p, q] = P([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]])
    f.cara([[p[0], y0, p[1]], [q[0], y2, q[1]], [q[0], y3, q[1]], [p[0], y1, p[1]]], panel, tinte)
  }
  const plano = (pts, h, panel) => f.cara(P(pts).map(([x, z]) => [x, h, z]), panel)
  const tramo = (a, b, i, j) => [i, j].map((k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k])
  bloque(CUERPO, -3, TECHO, 'lamina', 'azotea')

  // Volumen blanco de elevadores en el oriente, con costados de rejilla oscura.
  const B = [oriente(9.7, 2.6), oriente(25.2, 2.6), oriente(25.2, -4), oriente(9.7, -4)]
  bloque(B, 14, 131, 'blanco', 'azotea')
  pared(B[3], B[0], 15.5, 131, 'sombra', 0.05); pared(B[1], B[2], 15.5, 131, 'sombra', 0.05)
  if (detalle) for (const k of pisos) { pared(B[0], B[1], y(k) + 1.9, y(k) + 2.05, 'concreto', 0.05); pared(oriente(27), oriente(29.4), y(k) + 2.3, y(k) + 2.8, 'sombra') }

  // Balcones del sur y del norte.
  pared(CUERPO[7], CUERPO[8], 10, TECHO, 'vidrio'); pared(CUERPO[8], CUERPO[9], 10, TECHO, 'vidrio'); pared([-0.5, 16.8], [-5.1, 16.8], Y0, TECHO, 'vidrio')
  for (const k of detalle ? pisos : pisos.filter((i) => i % 4 === 2)) {
    const g = detalle ? 0.35 : 1.4
    if (k !== ROJO && k !== ROJO + 1) for (const p of [[[-1.1, -17.2], [3.95, -15.4], [3.6, -13.1], [-1.1, -14.5]], [[4.55, -15.2], [8.7, -13.7], [7.8, -11.8], [3.6, -13.1]]]) {
      if (!detalle) { pared(p[0], p[1], y(k), y(k) + g, 'concreto', 0); continue }
      pared(p[0], p[1], y(k) - g, y(k), 'concreto', 0); plano(p, y(k), 'concreto'); plano([...p].reverse(), y(k) - g, 'concreto')
      pared(p[0], p[1], y(k), y(k) + 0.95, 'vidrio', -0.1, 1.5)
      if (p[1][0] > 8) pared(p[1], p[2], y(k) - g, y(k), 'concreto', 0)
    }
    pared([-0.5, 16.8], [-5, 16.8], y(k) - g, y(k) + 0.3, 'concreto', 0.4)
  }
  pared([-5, 16.8], [-5.6, 16.8], Y0, TECHO, 'concreto', 0.45)
  bloque([[-1.3, -18.2], [-0.9, -18.2], [-0.9, -14.5], [-1.3, -14.5]], 10, LOSA, 'lamina')
  bloque([[7.5, -13.1], [8.1, -12.9], [7.8, -11.8], [7.2, -12]], 10, TECHO + 3, 'lamina')

  // Celosía del poniente: cuatro crujías con diagonales de concreto delante del vidrio.
  const N = 9, S = -16.5, A = (N - S) / 4, W = [-9.6, N], Z = [-9.6, S]
  pared([-8.9, N], [-8.9, S], 10, TECHO, 'vidrio', 0.05)
  for (let i = 1; i < 4; i++) pared([-9.6, N - i * A + 0.3], [-9.6, N - i * A - 0.3], 10, TECHO, 'concreto', 0.02)
  for (const k of detalle ? pisos : pisos.filter((i) => i % 4 === 0)) {
    if (k >= ROJO && k < ROJO + 3) continue
    pared(W, Z, y(k) - 0.3, y(k) + 0.3, 'concreto', 0)
    const alto = detalle ? PISO : PISO * 4
    if (k + alto / PISO <= PISOS) for (let i = 0; i < 4; i++) if (detalle || k !== 12) pared(...tramo(W, Z, i / 4, (i + 1) / 4), y(k), y(k) + 0.4, 'concreto', 0.04, 0.9, y(k) + alto - 0.4, y(k) + alto)
  }

  // «El Corazón», pisos 19 a 21: marco rojo al poniente y mirador rojo que rodea la esquina sur.
  const r0 = y(ROJO), r1 = r0 + 12, x0 = -13.3, x1 = -8.9
  const marco = (v0, v1, a, b) => bloque([[x0, v0], [x1, v0], [x1, v1], [x0, v1]], a, b, 'aplanado-rojo')
  marco(S - 0.4, N, r0 - 0.3, r0 + 0.4); marco(S - 0.4, N, r1 - 0.7, r1); marco(S - 0.4, S + 0.2, r0 + 0.4, r1 - 0.7); marco(N - 0.6, N, r0 + 0.4, r1 - 0.7)
  if (detalle) { pared([-9.4, N - 0.6], [-9.4, S + 0.2], r0 + 4, r0 + 4.5, 'vidrio-claro', 0); pared([-9.4, N - 0.6], [-9.4, S + 0.2], r0 + 8, r0 + 8.5, 'vidrio-claro', 0); pared([x0, N], [x0, S], r0 + 0.4, r0 + 1.3, 'vidrio-claro', -0.2) }
  const M1 = [[-6.8, -20.7], [4.3, -16.6], [3.6, -13.1], [-6.9, -16.9]], M2 = [[4.9, -16.4], [12.7, -13.5], [11.1, -8], [6.7, -9.2], [3.8, -12.9]]
  for (const m of [M1, M2]) bloque(m, r0 - 0.3, r0 + 5.5, 'aplanado-rojo')
  for (const [a, b] of [tramo(M1[0], M1[1], 0.05, 1), tramo(M2[0], M2[1], 0, 0.97), tramo(M2[1], M2[2], 0.15, 0.85), tramo(M1[3], M1[0], 0.2, 0.85)]) pared(a, b, r0 + 0.9, r0 + 4.6, 'vidrio', 0.06, 1.6)

  // Muro de concreto que sale entre los balcones y se dobla en la losa volada de la azotea.
  bloque([[3.2, -12.8], [4.6, -17.8], [5.2, -17.6], [3.8, -12.6]], -3, LOSA, 'concreto')
  bloque([[-11.5, 17.4], [-11.9, -23.9], [5.2, -17.56], [3.3, -11], [-6, -14.4], [-6, 17.4]], LOSA, 131.6, 'concreto')
  bloque([[4.4, -15.9], [10.6, -14.1], [7.5, -3.5], [1.3, -5.3]], 128.3, 129.2, 'concreto')
  // Remate: muros que suben, costillas de la terraza y cuartos de máquinas.
  bloque([[-9.7, -17.3], [-0.9, -16.4], [-1, -15.4], [-9.7, -16.3]], TECHO, LOSA, 'lamina')
  bloque([[-9.7, 9], [-9.1, 9], [-9.1, 16.8], [-9.7, 16.8]], TECHO, TECHO + 3, 'lamina'); bloque([[-9.1, 16.3], [-5.1, 16.3], [-5.1, 16.8], [-9.1, 16.8]], TECHO, TECHO + 3, 'lamina')
  for (const [t0, t1] of [[0.3, 9.7], [25.2, 30.8]]) bloque([oriente(t0), oriente(t1), oriente(t1, -0.5), oriente(t0, -0.5)], TECHO, TECHO + 3, 'lamina')
  bloque([[-4.5, -10], [4.3, -7.5], [0, 8], [-4.5, 8]], TECHO, 127, 'concreto', 'azotea')
  for (let i = 1; i <= 4; i += detalle ? 1 : 3) { const v = S + i * A; bloque([[-9.4, v - 0.4], [-6.2, v - 0.4], [-6.2, v], [-9.4, v]], TECHO, LOSA, 'concreto') }
  if (detalle) {
    bloque([oriente(25.2), oriente(30.9), oriente(30.9, -0.6), oriente(25.2, -0.6)], 126.8, 127.7, 'concreto'); bloque([oriente(30.2), oriente(30.9), oriente(30.9, -0.6), oriente(30.2, -0.6)], TECHO + 3, 126.8, 'concreto')
    bloque([oriente(0.3), oriente(1.5), oriente(1.5, -0.6), oriente(0.3, -0.6)], TECHO + 3, 128.3, 'concreto')
  }

  // Basamento de estacionamiento, terraza de la alberca al norte y vestíbulo de vidrio al sur.
  const B0 = [[-10.3, -10], [10.4, -10.5], [12.3, 25], [-7.9, 27]], T = [B0[3], B0[2], [15.1, 54.4], [-6.6, 57]], V = [[-10.5, -10], [-10.9, -17.6], [1.7, -21], [10.9, -15.5], B0[1]]
  bloque(B0, -3, 15.5, 'concreto', 'azotea'); bloque(T, -3, 21, 'concreto', 'azotea')
  const L = lugar(5, 44.7, 3), alberca = L.pl(-5, 5, -7.5, 7.5); f.cara(alberca.map(([x, z]) => [x, 21.1, z]), 'vidrio-claro')
  for (let i = 0; i < 4; i++) pared(T[i], T[(i + 1) % 4], 21, 22, 'concreto', 0), pared(T[(i + 1) % 4], T[i], 21, 22, 'concreto', 0.2)
  for (const h of [6.2, 10.6]) for (let i = 0; i < (detalle ? 5 : 1); i++) pared(...(detalle ? tramo(B0[1], B0[2], 0.07 + i * 0.185, 0.235 + i * 0.185) : tramo(B0[1], B0[2], 0.07, 0.97)), h, h + 2, 'vidrio')
  if (detalle) pared(...tramo(B0[1], B0[2], 0.22, 0.8), 2.4, 3.2, 'sombra', 0.8, 1, 13.4, 14.2)
  bloque(V, 5, 9.9, 'vidrio', 'azotea')
  for (let i = 0; i < 4; i++) { pared(V[i], V[i + 1], 4.8, 5.3, 'concreto', 0.12); pared(V[i], V[i + 1], 9.6, 10, 'concreto', 0.12); if (detalle) pared(V[i], V[i + 1], 10, 11, 'sombra', 0) }
  bloque([[-9.5, -10], [-9.6, -15.8], [1.7, -18.9], [9.3, -14.4], [9.2, -10.5]], -3, 5, 'vidrio')
  if (detalle) for (const [e, n] of [[-10.3, -17], [-4, -18.9], [10.2, -15.2]]) f.caja(...P([[e, n]])[0], 0.6, 0.6, -3, 5, 'concreto')
  return f
}
