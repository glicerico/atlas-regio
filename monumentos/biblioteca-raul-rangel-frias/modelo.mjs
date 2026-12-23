// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, arco, lugar, perfil, solido, tapa, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#b98049'], concreto: [1, '#a5a297'], 'concreto-claro': [2, '#d6d4cc'], oxido: [3, '#7d3c28'], 'metal-amarillo': [4, '#e8bb2a'], vidrio: [5, '#58707c'], sombra: [6, '#2b2724'], azotea: [7, '#b3aba2'] }
export const ficha = {
  name: 'Biblioteca Universitaria Raúl Rangel Frías', center: [-100.31276, 25.71618], height_m: 38, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['Biblioteca Magna', 'Biblioteca Raúl Rangel Frías', 'BURRF'], estimada: true, quita: [[0, 0, 28], [-14, -60, 17], [7, -41, 14], [36, 8, 11], [58, -12, 12], [77, -27, 14], [98, -36, 13]], vista: { zoom: 17.4, rumbo: 72, inclinacion: 68 } },
}
const R = 28.4, H = 38, FILAS = [28, 23.5, 19, 14.5], G = Math.PI / 180

export function construir(detalle) {
  const f = new Forma(PANELES)
  // Eje del ala que baja al lago: u hacia el oriente, v hacia el norte, desde el centro del cilindro.
  const L = lugar(-0.3, -0.3, -26.9), pol = (a, r) => L.pt(r * Math.cos(a * G), r * Math.sin(a * G)), paso = detalle ? 5 : 10
  const arcoP = (a0, a1, r) => Array.from({ length: Math.round((a1 - a0) / paso) + 1 }, (_, i) => pol(a0 + paso * i, r))

  // Cilindro de ladrillo, abierto al poniente: muro exterior, pretil y azotea con tragaluz alrededor del cubo.
  const fuera = arcoP(-90, 180, R), dentro = arcoP(-90, 180, R - 1.1)
  for (let i = 0; i + 1 < fuera.length; i++) f.prisma([fuera[i], fuera[i + 1], dentro[i + 1], dentro[i]], -1, H, 'ladrillo')
  const ta = H - 1.6, claro = [[-14, 0], [-14, -13.5], [-11, -13.5], [-11, -22], [0, -22]].map(([u, v]) => L.pt(u, v))
  tapa(f, [...dentro, ...claro], ta, 'azotea')
  for (const q of [[-17, 15.5, 13, 16], [12.5, 16, -14, 16], [-11, 16, -17.5, -14]]) { const [u0, u1, v0, v1] = q; f.prisma(L.pl(u0, u1, v0, v1), ta, ta + 0.5, 'metal-amarillo', 'vidrio') }

  // Cubo de concreto con celosías de ventanas pequeñas.
  f.prisma(L.pl(-14, 12, -13.5, 12.5), -1, H - 1, 'concreto', 'azotea')
  if (detalle) for (const [u, v] of [[-6, 4], [4, -4]]) f.prisma(L.pl(u - 2.5, u + 2.5, v - 1.6, v + 1.6), H - 1, H - 0.1, 'concreto')
  const celosia = (a, b, t, y, cols, filas, d = 0.93, lado = 0.56, panel = 'sombra') => {
    if (!detalle) return vano(f, a, b, t, y - filas * d / 2, cols * d, filas * d, 'concreto', { tinte: 0.5, s: 0.1 })
    for (let i = 0; i < cols; i++) for (let k = 0; k < filas; k++) vano(f, a, b, t + (i - (cols - 1) / 2) * d, y + (k - (filas - 1) / 2) * d - lado / 2, lado, lado, panel, { s: 0.15 })
  }
  const poniente = [L.pt(-14, 0), L.pt(-14, -13.5)], sur = [L.pt(-14, -13.5), L.pt(12, -13.5)]
  for (const y of [32.4, 27.6, 22.8, 18]) celosia(...poniente, 7.2, y, 10, 3)
  celosia(...poniente, 7.2, 9.6, 10, 5); celosia(...poniente, 9, 2.6, 4, 2)
  for (const y of [32.4, 27.6, 22.8]) celosia(...sur, 9, y, 10, 3)

  // Cancelería amarilla entre el cubo, el muro y el ala.
  const reja = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    f.cara([[a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], ta, b[1]], [a[0], ta, a[1]]], 'vidrio')
    for (let k = 0; k <= 8; k++) vano(f, a, b, l / 2, k * 4.5, l, 0.32, 'metal-amarillo', { s: 0.12 })
    if (detalle) for (let i = 0; i <= 6; i++) vano(f, a, b, 0.1 + (l - 0.2) * i / 6, 0, 0.12, ta, 'metal-amarillo', { s: 0.1 })
  }
  reja(L.pt(-11, -13.5), L.pt(-11, -22)); reja(L.pt(-25, 0), L.pt(-14, 0))

  // Muro recto que remata el cilindro y baja en diagonal hacia el sur.
  const M = { at: (v, y, u) => L.at(u, y, v) }, muroB = [[0.05, -1], [0.05, H], [-15.5, 0], [-15.5, -1]]
  perfil(f, M, muroB, -R, -R + 3.4, 'ladrillo')
  const b0 = L.pt(-R, 0), b1 = L.pt(-R, -15.5)
  vano(f, b0, b1, 1.7, 24.6, 2.4, 2.4, 'sombra')
  for (const t of [1.6, 5, 8.2, 11.4]) vano(f, b0, b1, t, 0.7, 1.8, 1.7, 'sombra')

  // Ala escalonada que baja hasta el agua, con una terraza a media altura y un gran arco en cada cara.
  const alto = (u) => H * (1 + u / 50), y0 = -1.5, pie = -52
  perfil(f, L, [[1, y0], [1, H], [0, H], [pie, alto(pie)], [pie, y0]], -25.2, -22, 'ladrillo')
  perfil(f, L, [[1, y0], [1, H], [0, H], [-19, alto(-19)], [-19, y0]], -R, -25.2, 'ladrillo')
  perfil(f, L, [[-19, y0], [-19, alto(-24.5)], [-24.5, alto(-24.5)], [pie, alto(pie)], [pie, y0]], -R, -25.2, 'ladrillo')
  vano(f, L.pt(-19, -25.2), L.pt(-19, -R), 1.6, alto(-24.5) + 0.2, 2.6, 2.5, 'sombra')
  const boca = arco(-23, 4.5, 5.6, detalle ? 14 : 8, 9.8)
  for (const [v, s] of [[-R, -1], [-22, 1]]) {
    const c = boca.map(([u, y]) => L.at(u, y, v + s * 0.1)); f.cara(s < 0 ? c : [...c].reverse(), 'sombra')
    if (detalle) for (let i = 1; i < 10; i++) { const u = -23 - 5.6 + i * 1.12, h = 9.8 * Math.sqrt(1 - ((u + 23) / 5.6) ** 2), [p, q] = [L.pt(u - 0.12, v), L.pt(u + 0.12, v)]; vano(f, ...(s < 0 ? [p, q] : [q, p]), 0.12, 4.5, 0.22, h, 'azotea', { s: 0.2 }) }
  }

  // Ventanas de caja, saledizas, y ranuras verticales bajo el pretil.
  const caja = (a, r, y, w = 0.78, h = 1.75) => {
    const o = [Math.cos(a * G), Math.sin(a * G)], q = (d, t) => L.pt(o[0] * (r + d) - o[1] * t, o[1] * (r + d) + o[0] * t)
    if (detalle) f.prisma([q(-0.3, -w), q(1.05, -w), q(1.05, w), q(-0.3, w)], y - h / 2, y + h / 2, 'oxido')
    vano(f, q(detalle ? 1.05 : 0.05, -w), q(detalle ? 1.05 : 0.05, w), w, y - h / 2 + 0.15, 2 * w - 0.3, h - 0.3, detalle ? 'sombra' : 'oxido', { s: 0.04 })
  }
  for (const [a0, a1, filas] of [[-87, 22, 4], [80, 172, 3]]) {
    const n = Math.round((a1 - a0) * G * R / 3.2)
    for (let i = 0; i < n; i++) for (let k = 0; k < filas; k++) caja(a0 + (a1 - a0) * (i + 0.5) / n, R, FILAS[k])
    const m = Math.round((a1 - a0) * G * R / (detalle ? 1.35 : 2.7))
    for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / m, e = 0.27 / R / G; vano(f, pol(a - e, R), pol(a + e, R), 0.27, 31.2, detalle ? 0.55 : 0.9, 2.5, 'sombra', { s: 0.12 }) }
  }
  for (let k = 1; k < 4; k++) for (let i = 0; i < 5; i++) saliente(-14.2 + i * 2.6, FILAS[k])
  for (const u of [-6.4, -3.8]) saliente(u, FILAS[0])
  function saliente(u, y) {
    if (detalle) f.prisma(L.pl(u - 0.78, u + 0.78, -R - 1.05, -R + 0.1), y - 0.88, y + 0.88, 'oxido')
    vano(f, L.pt(u - 0.78, -R - (detalle ? 1.05 : 0.05)), L.pt(u + 0.78, -R - (detalle ? 1.05 : 0.05)), 0.78, y - 0.72, 1.26, 1.45, detalle ? 'sombra' : 'oxido', { s: 0.04 })
  }

  // Base de concreto claro: brazo hacia la avenida y cuerpo junto al lago.
  const bajo = (u0, u1, v0, v1, h) => { f.prisma(L.pl(u0, u1, v0, v1), -1.5, h, 'concreto-claro', null); tapa(f, L.pl(u0 + 0.4, u1 - 0.4, v0 + 0.4, v1 - 0.4), h - 0.5, 'azotea'); f.prisma(L.pl(u0, u1, v0, v0 + 0.4), h - 1, h, 'concreto-claro'); f.prisma(L.pl(u0, u1, v1 - 0.4, v1), h - 1, h, 'concreto-claro'); f.prisma(L.pl(u0, u0 + 0.4, v0, v1), h - 1, h, 'concreto-claro'); f.prisma(L.pl(u1 - 0.4, u1, v0, v1), h - 1, h, 'concreto-claro') }
  bajo(-25, 26.7, -39.2, -R - 0.05, 10); bajo(-48, -25, -59.3, -30.2, 7); bajo(-44.5, -25, -58, -31, 12.5)
  const s0 = L.pt(-25, -39.2), s1 = L.pt(26.7, -39.2)
  celosia(s0, s1, 25, 6.7, detalle ? 34 : 36, 3, 1.15, 0.62)
  vanos(f, s0, s1, 10, 0, 2.6, 3, 'sombra')
  const w0 = L.pt(-48, -30.2), w1 = L.pt(-48, -59.3), x0 = L.pt(-44.5, -31), x1 = L.pt(-44.5, -58)
  vano(f, x0, x1, 7, 8, 4.2, 2.4, 'sombra'); vano(f, x0, x1, 18, 8, 12, 2.4, 'sombra'); vano(f, w0, w1, 7, 0.4, 6.4, 3.8, 'sombra')

  // Sala redonda con cúpula y la base que la une al cilindro.
  solido(f, P([[25, 12.6], [28.1, 2.5], [27.7, -6], [24.7, -13.9], [38.6, -14.3], [34, 0], [33, 16.5]]), -1.5, 6, 'concreto-claro', 'azotea')
  const D = P([[35.8, 8.4]])[0], lados = detalle ? 28 : 14
  torno(f, D, [[9.7, -1.5], [9.7, 10.5], [9.2, 10.5], [9.2, 10], [5.9, 10]], lados, 'concreto-claro')
  torno(f, D, [[5.9, 10], [5.5, 11.4], [4.2, 12.6], [2.2, 13.3], [0, 13.5]], lados, 'azotea')
  for (let i = 0; i < 28; i += detalle ? 1 : 2) {
    const a = (i + 0.5) / 28 * 2 * Math.PI, r = 9.7 * Math.cos(Math.PI / lados), q = (t) => [D[0] + r * Math.cos(a) + t * Math.sin(a), D[1] - r * Math.sin(a) + t * Math.cos(a)]
    vano(f, q(0.6), q(-0.6), 0.6, 0.6, 0.85, 3.4, 'sombra'); vano(f, q(0.6), q(-0.6), 0.6, 7.7, 0.75, 0.75, 'sombra')
  }

  // Galerías de ladrillo en zigzag hasta la avenida, con la torre de la entrada.
  const bloque = (pts, h, y = -1.5) => solido(f, P(pts), y, h, 'ladrillo', 'azotea')
  bloque([[38.5, -24.6], [97.8, -43.5], [103.6, -40.6], [98.4, -30.6], [90.4, -34.4], [88.8, -31.1], [84.1, -33.7], [81.4, -29], [78.4, -30.3], [76.9, -27.1], [71.8, -29.8], [69.2, -25.1], [66.1, -26.8], [64.2, -23.3], [59.3, -26], [58.4, -19.7], [51.1, -23.2], [41.3, -19.8], [38.6, -14.3], [37.1, -15], [41.2, -23.2]], 8.4)
  bloque([[53.9, -22.2], [61.4, -18], [57.6, -10.4], [49.7, -14.8]], 9.2); bloque([[57.6, -10.4], [64.3, -6.7], [60.8, -0.1], [53.9, -3.6]], 10.8)
  bloque([[51.7, -13.6], [57.6, -10.4], [54.5, -4.8]], 8.7)
  bloque([[66.1, -26.8], [74.3, -22.5], [69.8, -14.1], [61.6, -18.4]], 9); bloque([[78.4, -30.3], [86.8, -26.5], [83.1, -18.3], [74.6, -22.1]], 9.8)
  bloque([[90.4, -34.4], [98.4, -30.6], [94.7, -22.9], [86.7, -26.6]], 11.6)
  f.prisma(P([[87, -31.6], [90, -30.2], [88.6, -27.4], [85.6, -28.8]]), -1, 5.6, 'metal-amarillo')
  const torre = [[97.8, -43.5], [100.9, -49.7], [108.7, -45.8], [105.6, -39.6]], [t0, t1, t2, t3] = P(torre)
  bloque(torre, 22.4)
  vano(f, t1, t2, 4.9, 0, 5.2, 3.9, 'sombra'); vano(f, t2, t3, 3.1, 0, 4.4, 3.9, 'sombra')
  return f
}
