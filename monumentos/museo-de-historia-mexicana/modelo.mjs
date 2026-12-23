// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, tapa, vano } from '../piezas.mjs'

export const PANELES = {
  'cantera-blanca': [0, '#dcd7cb'], azotea: [1, '#b3bcc0'], 'lamina-ocre': [2, '#d0b283'], lamina: [3, '#a9b0ab'],
  vidrio: [4, '#46565c'], ventana: [5, '#4a5254'], sombra: [6, '#5a5d5c'], 'cantera-gris': [7, '#b9b4a9'],
}
export const ficha = {
  name: 'Museo de Historia Mexicana', center: [-100.30640, 25.67161], height_m: 27, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Historia Mexicana', '3 Museos'], estimada: true, quita: [[0, -2, 34]], vista: { zoom: 17.9, rumbo: 68, inclinacion: 66 } },
}
const BL = 'cantera-blanca', H = 19.5, CUB = 18.5, PB = 6.2

export function construir(detalle) {
  // u hacia el oriente y v hacia el norte, alineados con el edificio; la entrada ve al poniente, a la explanada.
  const f = new Forma(PANELES), L = lugar(-0.25, -0.15, 4.15), U = 31.9, V = 39.35, F = -24.9, V0 = -38, V1 = 11.8
  const caja = (u0, u1, v0, v1, y0, y1, p = BL, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Volumen alto y planta baja, con el gran vano horizontal de la entrada.
  f.prisma(L.pl(-U, U, -V, V), PB, H, BL, null)
  caja(F, U, -V, V, -2, PB, BL, null); caja(-U, F, V1, V, -2, PB, BL, null); caja(-U, F, -V, V0, -2, PB, BL, null)
  f.cara([L.at(-U, PB, V0), L.at(-U, PB, V1), L.at(F, PB, V1), L.at(F, PB, V0)], 'cantera-gris', 0.75)
  caja(-U, F, V0, V1, -2, 1.2, 'cantera-gris')
  if (detalle) for (let i = 0; i < 5; i++) caja(-U - 0.42 * (5 - i), -U, -33, -3, -2, 1.2 - (5 - i) * 0.2, 'cantera-gris')
  const a = L.pt(F, V1), b = L.pt(F, V0) // fondo del vano, de norte a sur
  vano(f, a, b, 25.5, 1.2, 17, 4.9, 'vidrio')
  for (const t of [8.8, 12.6, 15, 37.5, 41, 44.5]) vano(f, a, b, t, 2.2, 1.6, 2.2, 'ventana', { s: 0.1 })
  if (detalle) {
    for (let i = 0; i <= 6; i++) caja(F - 0.3, F, V1 - 17 - i * 17 / 6 - 0.08, V1 - 17 - i * 17 / 6 + 0.08, 1.2, PB, 'lamina', null)
    caja(F - 2.6, F, V1 - 29.5, V1 - 22, 1.2, 4, 'vidrio', 'lamina'); caja(F - 2.8, F, V1 - 29.7, V1 - 21.8, 4, 4.4, 'lamina')
    caja(-U + 0.2, -U + 0.45, V1 - 14, V1 - 3, 1.2, 2.2, 'lamina') // barandal de la rampa
  }
  // Ventanas chicas del costado sur, junto al puente.
  const so = L.pt(-U, -V), se = L.pt(U, -V)
  for (const t of [3.5, 14.5, 19, 23.5]) vano(f, so, se, t, 3, 1.6, 1.8, 'ventana')

  // Pretil ancho y cubierta metálica hundida.
  const G = 2.2, anillo = (u0, u1, v0, v1, g, y, yd, p) => {
    const q = L.pl(u0, u1, v0, v1), d = L.pl(u0 + g, u1 - g, v0 + g, v1 - g)
    q.forEach((m, i) => { const j = (i + 1) % 4; f.cara([[m[0], y, m[1]], [q[j][0], y, q[j][1]], [d[j][0], y, d[j][1]], [d[i][0], y, d[i][1]]], p); f.cara([[d[j][0], yd, d[j][1]], [d[i][0], yd, d[i][1]], [d[i][0], y, d[i][1]], [d[j][0], y, d[j][1]]], p, 0.85) })
    tapa(f, d, yd, 'azotea')
  }
  anillo(-U, U, -V, V, G, H, CUB, BL)
  // Cuerpo central elevado, con marco de lámina ocre.
  f.prisma(L.pl(-18.3, 18.3, -9.5, 26.5), CUB, 24.3, 'lamina', null); anillo(-18.3, 18.3, -9.5, 26.5, 4, 24.3, 23.8, 'lamina-ocre')
  // Patio de máquinas de la azotea, al sur.
  const m0 = 14.2, m1 = -14, s0 = -37.1, s1 = -24.8
  caja(m1, m0, s0, s1, CUB, CUB + 0.15, 'sombra')
  for (const [u0, u1, v0, v1] of [[m1, m0, s1 - 0.3, s1], [m0 - 0.3, m0, s0, s1], [m1, m1 + 0.3, s0, s1]]) caja(u0, u1, v0, v1, CUB, H + 0.4, 'lamina')
  if (detalle) {
    for (let i = 0; i < 7; i++) caja(m0 - 1.6 - i * 1.5, m0 - 0.7 - i * 1.5, s0, s1, H - 0.2, H + 0.25, 'lamina-ocre')
    caja(-2.6, 3.4, s0, -31.2, CUB, H + 0.3, 'lamina-ocre'); caja(-1.6, 2.4, -30.4, -25.4, CUB, H, 'azotea')
    for (const u of [-5.4, -10.2]) { caja(u - 1.4, u + 1.4, -35.8, -30, CUB, H + 0.5, 'lamina'); for (let i = 0; i < 4; i++) caja(u - 1.1, u + 1.1, -35.5 + i * 1.4, -34.5 + i * 1.4, H + 0.5, H + 0.56, 'sombra') }
    for (const [u, v] of [[19.6, 19.5], [19.6, -7.7], [14.8, 28], [0, 28], [0, -11.2], [-15.6, -11.2], [-19.5, 24], [-19.5, 8]]) caja(u - 0.8, u + 0.8, v - 0.9, v + 0.9, CUB, CUB + 1.5, BL)
    for (const [u, v] of [[26.4, -14.8], [20.6, -14.8], [10.2, -14.8]]) caja(u - 0.8, u + 0.8, v - 0.9, v + 0.9, CUB, CUB + 0.25, 'lamina')
    f.tubo(L.at(-8.5, CUB + 0.3, -9.5), L.at(-8.5, CUB + 0.3, s1), 0.15, 'lamina', 4); f.tubo(L.at(-15.6, CUB + 0.3, 26.5), L.at(-15.6, CUB + 0.3, V - G), 0.15, 'lamina', 4)
  }

  // Tres cuñas de muros inclinados: [punta, arranque de la cara con ventana, otro arranque].
  for (const [t, j, k] of [[[-45.5, 29.9], [-31.1, 13.9], [-30.1, 28.5]], [[14.1, -58.6], [-0.6, -39.6], [15.3, -40.8]], [[48.7, 21.9], [32.3, 7.7], [33.5, 23.2]]].map((c) => P(c))) {
    const giro = (j[0] - t[0]) * (k[1] - t[1]) - (j[1] - t[1]) * (k[0] - t[0]) < 0 // verdadero si punta, j, k van en sentido antihorario
    const pon = (c, p, w) => f.cara(giro ? c : [...c].reverse(), p, w), alto = (x) => 27 - x * (27 - H)
    const l = Math.hypot(j[0] - t[0], j[1] - t[1]), n = giro ? 1 : -1, d = [(j[0] - t[0]) / l, (j[1] - t[1]) / l]
    const q = (x, y, h = 0) => [t[0] + (j[0] - t[0]) * x + d[1] * h * n, y, t[1] + (j[1] - t[1]) * x - d[0] * h * n] // h: metros hacia adentro
    const X0 = 0.38, X1 = 0.68, Y0 = 15.8, Y1 = 20.6
    pon([q(0, -2), q(X0, -2), q(X0, alto(X0)), q(0, alto(0))], BL); pon([q(X1, -2), q(1, -2), q(1, H), q(X1, alto(X1))], BL)
    pon([q(X0, -2), q(X1, -2), q(X1, Y0), q(X0, Y0)], BL); pon([q(X0, Y1), q(X1, Y1), q(X1, alto(X1)), q(X0, alto(X0))], BL)
    const h = 2
    pon([q(X0, Y0, h), q(X1, Y0, h), q(X1, Y1, h), q(X0, Y1, h)], BL, 0.9); pon([q(X0 + 0.11, Y0, h - 0.1), q(X1, Y0, h - 0.1), q(X1, Y0 + 2.3, h - 0.1), q(X0 + 0.11, Y0 + 2.3, h - 0.1)], 'ventana')
    pon([q(X0, Y0), q(X1, Y0), q(X1, Y0, h), q(X0, Y0, h)], BL); pon([q(X0, Y1, h), q(X1, Y1, h), q(X1, Y1), q(X0, Y1)], BL, 0.7)
    pon([q(X0, Y0), q(X0, Y0, h), q(X0, Y1, h), q(X0, Y1)], BL, 0.85); pon([q(X1, Y0, h), q(X1, Y0), q(X1, Y1), q(X1, Y1, h)], BL)
    // Cara lisa, reverso de los pretiles y cubierta inclinada.
    const e = (c, y) => [c[0], y, c[1]]
    pon([e(k, -2), e(t, -2), e(t, 27), e(k, H)], BL)
    for (const [m, z] of [[j, k], [k, j]]) { const s = m === j; const c = [e(t, 25.8), e(m, H - 1.2), e(m, H), e(t, 27)]; pon(s ? [...c].reverse() : c, BL, 0.85) }
    pon([e(t, 25.8), e(j, H - 1.2), e(k, H - 1.2)], 'azotea')
  }
  return f
}
