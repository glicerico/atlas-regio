// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { P, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#cab7a4'], vidrio: [1, '#2f5753'], 'vidrio-claro': [2, '#527c76'], azotea: [3, '#bcb9b1'], sombra: [4, '#2b3233'], blanco: [5, '#e9e6df'], pasto: [6, '#5c7f45'], metal: [7, '#9aa19f'] }
const H = 150
export const ficha = {
  name: 'Hélice', center: [-100.36496, 25.67407], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/helice/39651',
  visor: { categoria: 'Torres', alias: ['Torre Hélice', 'Hélice San Jerónimo'], lista: false, iluminado: false, quita: [[0, -15, 30], [0, 35, 8], [-8, 60, 8]], vista: { zoom: 16.5, rumbo: 28, inclinacion: 66 } },
}
// Medidas de fotos y vista aérea: abajo un cuerpo ancho de oficinas, arriba uno angosto de hotel, y dos muros ciegos a los lados de arriba a abajo.
const U = 16.7, M = 19.2, VB = 15.3, VA = 8.9, VM = 9.5, PISO0 = 22, TERRAZA = 91, CORONA = 145.4, PODIO = 17.4

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(36), L = lugar(-0.6, 0, 3)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte)
  /** Cristal verdoso con una franja más clara en cada losa. */
  const cristal = (a, b, y0, y1, pisos, n) => {
    const k1 = detalle ? pisos : Math.round(pisos / 4), h = (y1 - y0) / k1, c = detalle ? 0.36 : 0.3
    for (let k = 0; k < k1; k++) {
      const y = y0 + k * h, m = detalle ? n : 1
      pano(a, b, y, y + h * c, 'vidrio-claro')
      for (let i = 0; i < m; i++) { const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; pano(q(i / m), q((i + 1) / m), y + h * c, y + h, 'vidrio', 0.8 + 0.5 * r()) }
    }
  }

  // Basamento con estacionamiento: muro blanco liso al sur y niveles abiertos a los lados.
  const pod = P([[-24.5, -53.5], [24.5, -86], [28.5, -16], [30.5, 29], [22, 29], [-18.4, 29]])
  solido(f, pod, -4, PODIO, 'blanco', 'azotea')
  const borde = (i, y0, y1, p, s = 0.25) => { // paño sobre un costado del basamento
    const a = pod[i], b = pod[(i + 1) % pod.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], p)
  }
  for (const i of [1, 2, 5]) for (const y of [2.4, 6.2, 10, 13.8]) borde(i, y, y + 1.7, 'sombra')
  // Pretil: la cara de adentro también se ve desde arriba.
  const alto = 18.8, dentro = P([[-24, -53.1], [24, -85], [28, -16]])
  for (const [a, b, c, d] of [[pod[5], pod[0], P([[-17.9, 29]])[0], dentro[0]], [pod[0], pod[1], dentro[0], dentro[1]], [pod[1], pod[2], dentro[1], dentro[2]]]) {
    f.cara([[a[0], PODIO, a[1]], [b[0], PODIO, b[1]], [b[0], alto, b[1]], [a[0], alto, a[1]]], 'blanco')
    f.cara([[d[0], PODIO, d[1]], [c[0], PODIO, c[1]], [c[0], alto, c[1]], [d[0], alto, d[1]]], 'blanco', 0.9)
    f.cara([[a[0], alto, a[1]], [b[0], alto, b[1]], [d[0], alto, d[1]], [c[0], alto, c[1]]], 'blanco')
  }
  // Terraza jardín: césped redondo, velaria y dos canchas.
  const plano = (pts, y, p) => tapa(f, P(pts), y, p)
  plano(Array.from({ length: detalle ? 20 : 10 }, (_, i, n = detalle ? 20 : 10) => [-7 + 9.8 * Math.cos(i / n * 2 * Math.PI), -42 + 11 * Math.sin(i / n * 2 * Math.PI)]), PODIO + 0.15, 'pasto')
  for (const [n0, n1] of [[-45.5, -28], [-67.5, -48.5]]) {
    plano([[11, n0], [21.5, n0], [22, n1], [11.5, n1]], PODIO + 0.15, 'pasto')
    if (detalle) for (const n of [n0 + 0.2, (n0 + n1) / 2, n1 - 0.4]) plano([[11.4, n], [21.4, n], [21.4, n + 0.25], [11.4, n + 0.25]], PODIO + 0.22, 'blanco')
  }
  const vela = [[-9, -52], [0.5, -50], [7, -57.5], [3, -67], [-8.5, -65]], cima = P([[-1.5, -58.5]])[0], [q0, ...qs] = P(vela), orilla = [q0, ...qs]
  orilla.forEach((a, i) => { const b = orilla[(i + 1) % 5]; f.cara([[a[0], PODIO + 3.2, a[1]], [b[0], PODIO + 3.2, b[1]], [cima[0], PODIO + 7, cima[1]]], 'blanco'); f.cara([[b[0], PODIO + 3.2, b[1]], [a[0], PODIO + 3.2, a[1]], [cima[0], PODIO + 7, cima[1]]], 'blanco', 0.7); if (detalle) f.tubo([a[0], PODIO, a[1]], [a[0], PODIO + 3.3, a[1]], 0.15, 'metal', 4) })
  if (detalle) for (const [e0, e1, n0, n1] of [[-20.5, -19, -50, -24], [7.5, 9, -66, -30], [23, 24.2, -78, -28]]) f.prisma(P([[e0, n0], [e1, n0], [e1, n1], [e0, n1]]), PODIO, PODIO + 1, 'pasto')

  // Cuerpos bajos del lado de la avenida, con el frente cóncavo hacia la glorieta.
  solido(f, P([[-14, 28.5], [30.5, 28.5], [31.5, 43.5], [-14, 43.5]]), -4, 20, 'blanco', 'azotea')
  const arco = [[15, 43.5], [18.4, 52], [19.5, 59], [16.2, 66.5], [12, 71]]
  solido(f, P([[33, 43], [34, 70], [27, 70.7], [27, 75], [24.5, 78], [12, 77], ...[...arco].reverse()]), -4, 15, 'blanco', 'azotea')
  for (const [s, y, p] of [[3.4, 9.6, 'vidrio'], [6.4, 4.8, 'vidrio']]) {
    const afuera = arco.map(([e, n], i) => [e - s * (i === 0 || i === 4 ? 0.7 : 1), n])
    solido(f, P([...arco, ...[...afuera].reverse()]), -3, y - 0.7, p, null); solido(f, P([...arco, ...[...afuera].reverse()]), y - 0.7, y, 'blanco', 'azotea')
  }
  f.prisma(P([[29, 29], [30.4, 29], [31.4, 43.4], [16, 43.4], [17.5, 29]]), 20, 25, 'blanco', 'azotea')
  if (detalle) for (let i = 0; i < 6; i++) f.prisma(P([[19 + i * 1.8, 30.5], [20 + i * 1.8, 30.5], [20 + i * 1.8, 42], [19 + i * 1.8, 42]]), 25, 26.2, 'metal')

  // Planta libre entre la terraza y las oficinas, con toldo plegado al sur.
  caja(-U + 2, U - 2, -VB + 3, VB - 3, PODIO, PISO0 - 0.8, 'sombra', null)
  caja(-U - 0.5, U + 6, -VB - 0.7, VB, PISO0 - 0.9, PISO0, 'sombra')
  const pliegues = detalle ? 12 : 6, u0 = -U + 0.5, pu = (U + 7 - u0) / pliegues
  for (let i = 0; i < pliegues; i++) {
    const [a, b] = [u0 + i * pu, u0 + (i + 1) * pu], [ya, yb] = i % 2 ? [2.6, 0] : [0, 2.6], y = PODIO + 1.4, q = [L.at(a, y + ya * 0.35, -VB - 7.5), L.at(b, y + yb * 0.35, -VB - 7.5), L.at(b, y + 0.6 + yb, -VB), L.at(a, y + 0.6 + ya, -VB)]
    f.cara(q, 'blanco'); f.cara([...q].reverse(), 'blanco', 0.7)
  }

  // Oficinas, del piso 5 al 20: cristal en las cuatro caras, más saliente que los muros.
  for (const [a, b, n] of [[[-U, -VB], [U, -VB], 6], [[U, VB], [-U, VB], 6]]) cristal(a, b, PISO0, TERRAZA, 16, n)
  for (const s of [-1, 1]) for (const [v0, v1] of [[-VB, -VM], [VM, VB]]) cristal(...(s < 0 ? [[-U, v1], [-U, v0]] : [[U, v0], [U, v1]]), PISO0, TERRAZA, 16, 1)
  for (const s of [-1, 1]) {
    const [v0, v1] = s < 0 ? [-VB, -VA] : [VA, VB]
    f.cara(L.pl(-U, U, v0, v1).map(([x, z]) => [x, TERRAZA, z]), 'azotea')
    const v = s * VB, [a, b] = [[-U * -s, v], [U * -s, v]] // barandal de la terraza
    pano(a, b, TERRAZA, TERRAZA + 1.3, 'vidrio-claro'); pano(b, a, TERRAZA, TERRAZA + 1.3, 'vidrio-claro')
    for (const u of [-U, U]) { pano([u, v0], [u, v1], TERRAZA, TERRAZA + 1.3, 'vidrio-claro'); pano([u, v1], [u, v0], TERRAZA, TERRAZA + 1.3, 'vidrio-claro') }
  }
  // Hotel: cuerpo angosto metido entre los muros, con un remate de cristal claro.
  for (const s of [-1, 1]) {
    const a = [U * s, VA * s], b = [-U * s, VA * s]
    cristal(a, b, TERRAZA, CORONA, 13, 6); pano(a, b, CORONA, H - 1.4, 'vidrio-claro', 1.15)
  }
  // Muros ciegos, cada uno partido por una junta vertical, y viga que los une arriba.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-M, -U] : [U, M]
    for (const [v0, v1] of [[-VM, -0.35], [0.35, VM]]) caja(a, b, v0, v1, -4, H, 'concreto')
    pano(...(s < 0 ? [[a + 0.5, 0.4], [a + 0.5, -0.4]] : [[b - 0.5, -0.4], [b - 0.5, 0.4]]), PODIO, H - 0.4, 'sombra')
    if (detalle) for (const v of [-VM + 1.2, VM - 1.2]) caja(s < 0 ? a + 0.3 : a + 0.6, s < 0 ? b - 0.6 : b - 0.3, v - 0.5, v + 0.5, H - 0.3, H, 'metal')
  }
  for (const [v0, v1] of [[-VM, -VA + 0.3], [VA - 0.3, VM]]) caja(-U, U, v0, v1, H - 1.4, H - 0.2, 'concreto')
  caja(-U, U, -VA + 0.3, VA - 0.3, H - 6, H - 3, 'azotea')
  caja(-7, 9, -4.5, 5, H - 3, H - 0.8, 'concreto', 'azotea')
  if (detalle) for (const [u, v, a, b, h] of [[-12, 3, 4, 5, 1.6], [13, -3, 3, 7, 1.4], [-12, -4, 5, 3, 1.2]]) caja(u - a / 2, u + a / 2, v - b / 2, v + b / 2, H - 3, H - 3 + h, 'metal')
  return f
}
