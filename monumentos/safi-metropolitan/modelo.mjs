// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar, piel, tapa, torno } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#2a76ae'], vidrio2: [1, '#1d3a52'], metal: [2, '#b3c2cf'], blanco: [3, '#e8e5dd'], azotea: [4, '#a9aba8'], luz: [5, '#f3f6f8'] }
export const ficha = {
  name: 'Safi Metropolitan', center: [-100.33292, 25.65037], height_m: 233,
  height_source: 'https://www.skyscrapercenter.com/building/hotel-safi-metropolitan/17623',
  visor: { categoria: 'Torres', alias: ['Hotel Safi Metropolitan'], quita: [[-0.4, -0.4, 12]], vista: { zoom: 16.2, rumbo: 128, inclinacion: 68 } },
}
const L = lugar(-0.4, -0.4, 16.1) // u al oriente, v al norte: el óvalo es largo de norte a sur
const seno = (t) => Math.sin(Math.max(0, Math.min(1, t)) * Math.PI / 2)
// Tres cuerpos ovalados, cada vez más angostos: a lo ancho, b a lo largo, centro en v, base y remate inclinado según v.
const CUERPOS = [
  { a: 14.6, b: 20.7, c: 0, y0: 25, y1: (t) => 72 + 10 * seno(t) },
  { a: 12.9, b: 17.2, c: 0.6, y0: 70, y1: (t) => 132 + 9 * seno(1 - t) },
  { a: 10.6, b: 14.4, c: 1.2, y0: 130, y1: (t) => 178 + 13 * seno(t) },
]
const orilla = ({ a, b, c }, k, s = 0) => { // superelipse, antihoraria vista desde arriba
  const q = (x) => Math.sign(x) * Math.abs(x) ** 0.84
  return [(a + s) * q(Math.cos(k)), c + (b + s) * q(Math.sin(k))]
}
// Trazos de las letras del letrero, en una caja de 1 x 1.
const LETRAS = {
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.35, 0.78, 0.35]],
  F: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5]], I: [[0.5, 0, 0.5, 1]],
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(33), n = detalle ? 40 : 16
  // Basamento sobre la plaza comercial.
  const planta = L.pl(-14.7, 14.7, -20.8, 20.8)
  planta.forEach((a, i) => muro(f, a, planta[(i + 1) % 4], -1, 20, { r, detalle, vidrio: 'vidrio2', piso: 5, pano: 5, variacion: 0.4, losa: detalle ? 'blanco' : null, saliente: 0.3, canto: 0.6 }))
  f.prisma(L.pl(-15, 15, -21.1, 21.1), 20, 25, 'blanco', 'azotea')
  for (const [u, v] of [[-14, 20.1], [14, 20.1], [14, -20.1], [-14, -20.1]]) f.prisma(L.pl(u - 1, u + 1, v - 1, v + 1), -1, 20.5, 'blanco', null)

  CUERPOS.forEach((c, k) => {
    const anillo = (s, y) => Array.from({ length: n }, (_, i) => { const [u, v] = orilla(c, i / n * 2 * Math.PI, s); return L.at(u, y((v - c.c + c.b) / (2 * c.b)), v) })
    const base = anillo(0, () => c.y0), alto = anillo(0, c.y1), h = detalle ? 7.4 : 30
    // Muro cortina recortado por el remate inclinado.
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [a, b] = [base[i], base[j]]
      for (let y = c.y0; y < Math.max(alto[i][1], alto[j][1]); y += h) {
        const ya = Math.max(y, Math.min(y + h, alto[i][1])), yb = Math.max(y, Math.min(y + h, alto[j][1]))
        f.cara(ya === y ? [[a[0], y, a[2]], [b[0], y, b[2]], [b[0], yb, b[2]]] : yb === y ? [[a[0], y, a[2]], [b[0], y, b[2]], [a[0], ya, a[2]]] : [[a[0], y, a[2]], [b[0], y, b[2]], [b[0], yb, b[2]], [a[0], ya, a[2]]], 'vidrio', 0.89 + 0.22 * r())
      }
    }
    // Cinta clara que remata cada cuerpo.
    piel(f, [anillo(0.05, (t) => c.y1(t) - 0.5), anillo(0.45, (t) => c.y1(t) - 0.5), anillo(0.45, (t) => c.y1(t) + 0.8), anillo(-0.5, (t) => c.y1(t) + 0.8)], 'metal')
    if (k < 2) return piel(f, [anillo(-0.5, (t) => c.y1(t) + 0.8), anillo(-0.5, (t) => c.y1(t) + 0.1), anillo(-6, (t) => c.y1(t) + 0.1)], 'azotea')
    // El último es una pantalla de cristal alrededor de la azotea; abajo lleva una franja oscura.
    piel(f, [anillo(-0.5, (t) => c.y1(t) + 0.8), anillo(-0.5, () => 173)], 'vidrio', () => 0.8)
    tapa(f, anillo(-0.5, () => 173).map(([x, , z]) => [x, z]), 173, 'azotea')
    piel(f, [anillo(0.08, () => 170), anillo(0.08, () => 174.5)], 'vidrio2')
    if (detalle) { f.prisma(L.pl(-5, 5, -6, 4), 173, 176.5, 'blanco', 'azotea'); f.prisma(L.pl(-3, 2, -3, 2), 176.5, 178, 'metal') }
  })

  // Columna plateada de la punta norte, con el mástil.
  const eje = L.pt(0, 16.4), m = detalle ? 20 : 10
  const aro = (rad, y) => Array.from({ length: m }, (_, i) => { const k = i / m * 2 * Math.PI; return [eje[0] + rad * Math.cos(k), y, eje[1] - rad * Math.sin(k)] })
  piel(f, [aro(3.8, 76), aro(3.8, 145), aro(3.8, 214)], 'metal', (_, i) => (i % 2 ? 0.72 : 0.95))
  piel(f, [aro(4, 214), aro(4, 215.2), aro(3.2, 215.2), aro(0.01, 214.6)], 'blanco')
  const punta = L.pt(0, 17.6)
  torno(f, punta, [[0.55, 214.5], [0.42, 223], [0.1, 233]], detalle ? 8 : 4, 'metal')
  if (detalle) for (const [u, v] of [[-1.8, 16.2], [1.8, 16.2], [0, 19.6]]) f.tubo(L.at(u, 215, v), L.at(0, 218.5, 17.6), 0.12, 'metal', 4)

  // Letrero del costado poniente: se lee de norte a sur.
  const c = CUERPOS[0], lado = (s, y) => { // s metros hacia el sur desde el arranque del letrero
    const v = 14 - s, u = -c.a * (1 - Math.abs(v / c.b) ** (1 / 0.42)) ** 0.42
    return L.at(u - (detalle ? 0.45 : 0.9), y, v)
  }
  const trazo = (s0, y0, s1, y1, g) => {
    const d = Math.hypot(s1 - s0, y1 - y0), p = -(y1 - y0) / d * g / 2, q = (s1 - s0) / d * g / 2
    f.cara([lado(s0 - p, y0 - q), lado(s1 - p, y1 - q), lado(s1 + p, y1 + q), lado(s0 + p, y0 + q)], 'luz')
  }
  if (detalle) {
    let s = 0
    for (const l of 'SAFI') { for (const [a, b, c2, d] of LETRAS[l]) trazo(s + a * 2.2, 69.5 + b * 4.4, s + c2 * 2.2, 69.5 + d * 4.4, 0.6); s += l === 'I' ? 2.6 : 3.1 }
    for (let i = 0; i < 12; i++) trazo(-0.6 + i, 66, 0.1 + i, 66, 1.3)
    for (let i = 0; i < 5; i++) trazo(3 + i, 63.8, 3.7 + i, 63.8, 1.1)
  } else for (let i = 0; i < 5; i++) trazo(i * 2.1, 71.7, i * 2.1 + 1.7, 71.7, 2.6)
  return f
}
