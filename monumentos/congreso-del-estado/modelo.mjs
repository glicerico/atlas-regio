// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, volumen, muro } from '../fachada.mjs'
import { ESTIMADA, P, solido, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#837a70'], vidrio: [1, '#4b7480'], azotea: [2, '#9f9a92'], sombra: [3, '#37353a'] }
export const ficha = {
  name: 'Congreso del Estado de Nuevo León', center: [-100.31091, 25.66929], height_m: 32, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[-2, 0, 27]], vista: { zoom: 17.9, rumbo: 288, inclinacion: 64 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(9), g = { r, detalle, piso: 3.4, pano: 2.2, losa: 'sombra', saliente: 0.08, canto: 0.3, variacion: 0.45, sencilla: true, techo: 'azotea' }
  // Dos alas en V hacia la plaza, unidas por una trabe de concreto.
  const q = P([[36.2, 23.3], [-19, 32.8], [-27.5, -21.8], [35.9, -32.8], [9.8, 5.2]])
  solido(f, q, -2, 22, 'concreto', 'azotea')
  const [n, , , s, c] = q
  const fuera = (p, t) => { const l = Math.hypot(t[0] - p[0], t[1] - p[1]); return [-(t[1] - p[1]) / l * 0.25, (t[0] - p[0]) / l * 0.25] }
  for (const [p, t] of [[s, c], [c, n]]) { const [x, z] = fuera(p, t); muro(f, [p[0] + x, p[1] + z], [t[0] + x, t[1] + z], 0, 21, g) }
  const dentro = P([[29.5, -30.5], [30, 21.5]])
  solido(f, [s, n, dentro[1], dentro[0]], 15.5, 22, 'concreto', 'azotea'); tapa(f, [s, n, dentro[1], dentro[0]].reverse(), 15.45, 'sombra')
  // Torre triangular de vidrio.
  volumen(f, P([[-20.5, 19.5], [-27, -19], [2, -4]]), 22, 32, g)
  if (detalle) for (let i = 0; i < 4; i++) { const a = q[i % 3], b = q[(i % 3) + 1]; if (i < 3) muro(f, ...[[a, b]].map(([a, b]) => { const [x, z] = fuera(a, b); return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]] })[0], 5, 17, { ...g, piso: 4 }) }
  return f
}
