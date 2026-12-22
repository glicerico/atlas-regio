// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, tapa, vano } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#e6e3db'], sombra: [1, '#3c4348'], azotea: [2, '#b9c3c6'], madera: [3, '#cdb48a'], junta: [4, '#d0ccc2'] }
export const ficha = {
  name: 'Museo de Historia Mexicana', center: [-100.30640, 25.67161], height_m: 24, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, -2, 34]], vista: { zoom: 18, rumbo: 15, inclinacion: 62 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), q = P([[-34.9, -37.1], [28.6, -41.7], [34.5, 36.8], [-29.1, 41.4]])
  f.prisma(q, -2, 15, 'blanco', 'azotea')
  if (detalle) for (let y = 3; y < 15; y += 3) q.forEach((a, i) => { const b = q[(i + 1) % 4]; f.prisma([a, b, [b[0] * 0.999, b[1] * 0.999], [a[0] * 0.999, a[1] * 0.999]].map(([x, z]) => [x * 1.004, z * 1.004]), y, y + 0.12, 'junta', null) })
  // Marco de madera alrededor de la cubierta central.
  const L = lugar(-0.5, 2, 4.2)
  for (const [a, b, c, d] of [[-17, 17, -17, -13.5], [-17, 17, 13.5, 17], [-17, -13.5, -13.5, 13.5], [13.5, 17, -13.5, 13.5]]) f.prisma(L.pl(a, b, c, d), 15, 17.2, 'madera')
  tapa(f, L.pl(-13.5, 13.5, -13.5, 13.5), 15.6, 'azotea'); f.prisma(L.pl(21, 29, 2, 28), 15, 16.8, 'sombra', 'azotea')
  // Muros en punta que sobresalen del volumen.
  const punta = (p, y) => f.prisma(P(p), -2, y, 'blanco')
  punta([[-34.9, -37.1], [-30.5, -55], [-26, -37.7]].map(([e, n]) => [e, n]), [16, 24, 13])
  punta([[34.5, 24], [48.7, 21.9], [33.4, 14]], [14, 23, 13]); punta([[15.3, -40.8], [-0.6, -39.6], [14.1, -58.6]], [14, 13, 22])
  // Acceso: gran vano horizontal hacia la explanada.
  vano(f, q[0], q[1], 36, 0, 34, 5.5, 'sombra'); vano(f, q[1], q[2], 40, 4, 44, 3.2, 'sombra'); vano(f, q[2], q[3], 30, 6, 30, 3, 'sombra')
  return f
}
