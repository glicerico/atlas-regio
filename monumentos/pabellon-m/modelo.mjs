// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, volumen } from '../fachada.mjs'
import { P, lugar, piel, solido, vanos } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#23507a'], concreto: [1, '#e4ded2'], sombra: [2, '#17242f'], azotea: [3, '#b5b6b3'], blanco: [4, '#f3f3f0'], 'vidrio-claro': [5, '#5d8096'] }
export const ficha = {
  name: 'Pabellón M', center: [-100.31700, 25.66560], height_m: 207.6,
  height_source: 'https://www.skyscrapercenter.com/monterrey/pabellon-m/1520/',
  visor: { quita: [[10, 5, 62], [-38, -28, 20], [42, 1, 40]], vista: { zoom: 16.1, rumbo: 335, inclinacion: 72 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(13)
  const base = P([[-16.1, -11.3], [-24.6, -51.5], [51.9, -68], [53.1, -62.2], [60.4, -63.9], [62.3, -54.1], [69.9, -55.8], [87, 6.5], [96.7, 59.3], [-35.6, 86], [-52.6, -3.7]])
  solido(f, base, -3, 19, 'concreto', 'azotea')
  base.forEach((a, i) => { const b = base[(i + 1) % base.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 15) for (const y of [1, 7.5, 13.5]) vanos(f, a, b, Math.round(l / 9), y, 7.6, 4.6, 'sombra') })
  // Auditorio: cascarón blanco ovalado.
  const L = lugar(42, 1, 8), n = detalle ? 40 : 16, m = detalle ? 12 : 5
  const anillos = Array.from({ length: m + 1 }, (_, k) => { const t = -0.35 + (Math.PI / 2 + 0.34) * k / m; return Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return L.at(41 * Math.cos(t) * Math.cos(a), 22 + 19 * Math.sin(t), 31 * Math.cos(t) * Math.sin(a)) }) })
  piel(f, anillos, 'blanco')
  // Torre: vidrio azul entre pilares de concreto y dos pisos técnicos remetidos.
  const T = lugar(-38.6, -27.6, 11.9), [a, b] = [18.6, 20.5], g = { r, detalle, piso: 4.2, pano: 2.7, vidrio: 'vidrio', losa: 'vidrio-claro', saliente: 0.05, canto: 0.3, variacion: 0.45, sencilla: true, techo: 'azotea' }
  const ochavo = (a, b, k) => [[-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]].map(([u, v]) => T.pt(u, v))
  for (const [y0, y1] of [[0, 84], [88, 142], [146, 201]]) volumen(f, ochavo(a - 0.9, b - 0.9, 3), y0, y1, g)
  for (const y of [84, 142]) f.prisma(ochavo(a - 3, b - 3, 3), y, y + 4, 'sombra')
  f.prisma(ochavo(a - 3.4, b - 3.4, 3), 201, 205, 'sombra', 'azotea')
  for (const s of [-1, 1]) {
    for (const u of [-a + 3.4, -5.2, 5.2, a - 3.4]) f.prisma(T.pl(u - 0.95, u + 0.95, s * b - 0.9, s * b + 0.9), 0, 207.6, 'concreto')
    for (const v of [-b + 3.4, -5.8, 5.8, b - 3.4]) f.prisma(T.pl(s * a - 0.9, s * a + 0.9, v - 0.95, v + 0.95), 0, 207.6, 'concreto')
  }
  return f
}
