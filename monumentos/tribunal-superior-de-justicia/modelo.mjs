// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, P, solido, tapa, lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#a89c8c'], vidrio: [1, '#3d5a68'], sombra: [2, '#3a2826'], azotea: [3, '#aaa59a'], junta: [4, '#8d8274'] }
export const ficha = {
  name: 'Tribunal Superior de Justicia', center: [-100.31046, 25.67050], height_m: 64, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 20]], vista: { zoom: 17.5, rumbo: 262, inclinacion: 70 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(5), Y = 53
  const resto = [[23, 15], [16, 16], [11, 27], [-1, 21], [-3, 25], [-17, 18], [-15, 15], [-24, 10], [-23, 8], [-30, 5], [-26, -2], [-24, -1], [-20, -9], [-18, -8], [-12, -20], [-8, -18], [-2, -29], [7, -25], [16, -26]]
  const hueco = P([...resto, [17.5, -17.1], [3.7, -14.8], [7.6, 7.9], [21.4, 5.5]])
  // Cuerpo escalonado con un gran pórtico abierto hacia la plaza.
  solido(f, hueco, -2, Y, 'concreto', null); solido(f, P(resto), Y, 64, 'concreto', 'azotea')
  tapa(f, P([[17.5, -17.1], [21.4, 5.5], [7.6, 7.9], [3.7, -14.8]]).reverse().map((p) => p), Y - 0.05, 'sombra')
  const g = { r, detalle, piso: 3.6, pano: 2.4, vidrio: 'vidrio', losa: 'junta', saliente: 0.1, canto: 0.25, variacion: 0.5, sencilla: true }
  const [a, b, c, d] = [hueco[19], hueco[20], hueco[21], hueco[22]]
  const mete = (p, q, y1) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / l * 0.3, z = (q[0] - p[0]) / l * 0.3; muro(f, [p[0] + x, p[1] + z], [q[0] + x, q[1] + z], 0, y1, g) }
  mete(b, c, Y - 0.3); mete(a, b, Y - 9); mete(c, d, Y - 9)
  // Seis triángulos calados en el dintel.
  const L = lugar(16, -26, -80.3)
  for (let i = 0; i < 6; i++) { const u = 10 + i * 4.3, s = i % 2 ? 1 : -1; const q = [L.at(u - 1.4, 58.6 - s, -0.15), L.at(u + 1.4, 58.6 - s, -0.15), L.at(u, 58.6 + s, -0.15)]; f.cara(s > 0 ? q : [q[1], q[0], q[2]], 'vidrio', 1.4) }
  // Ranuras verticales de vidrio en las caras escalonadas.
  if (detalle) for (const [i, j] of [[3, 4], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [16, 17]]) {
    const [p, q] = [hueco[i], hueco[j]], m = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], l = Math.hypot(q[0] - p[0], q[1] - p[1])
    const x = -(q[1] - p[1]) / l * 0.15, z = (q[0] - p[0]) / l * 0.15, [s, e] = [m(0.42), m(0.58)]
    muro(f, [s[0] + x, s[1] + z], [e[0] + x, e[1] + z], 3, 61, { ...g, losa: undefined })
  }
  return f
}
