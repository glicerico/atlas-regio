// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#f2f2ee'], concreto: [1, '#b9b4a8'] }
// En enero de 2026 ya estaba rearmado unos 54 m al sur de su lugar original, del lado de la avenida Vasconcelos.
// Forma y tamaño medidos sobre dos fotos aéreas, con las avenidas y los pasos a desnivel como escala.
export const ficha = {
  name: 'Monumento a la Alianza', center: [-100.357681, 25.653085], height_m: 31.8, height_source: ESTIMADA,
  visor: {
    categoria: 'Puentes y espacio público', alias: ['Los Tubos', 'La Alianza'], estimada: true,
    quita: [[-7.7, 54, 12]], vista: { zoom: 18.2, rumbo: 12, inclinacion: 66 },
  },
}
const R = 0.61, SUELO = 0.95, G = 29 * Math.PI / 180, O = [7, 0]

export function construir(detalle) {
  const f = new Forma(PANELES), lados = detalle ? 18 : 7
  // a: hacia el este-noreste; b: hacia el sur-sureste. Un solo tubo continuo que se dobla en ángulo recto.
  const p = (a, b, y) => { const u = a - O[0], v = b - O[1]; return [u * Math.cos(G) + v * Math.sin(G), y, -(u * Math.sin(G) - v * Math.cos(G))] }
  const T = 31.8 - R, A = 15.2, M = 10, B = 6.95, S = SUELO
  const ruta = [
    [6.4, -2.6, -0.8], [6.4, -2.6, M], [0, -2.6, M], [0, -2.6, S], [1.6, -2.6, S], [1.6, -2.6, B], [1.6, -8.7, B], [1.6, -8.7, S], // marco poniente
    [3.9, -8.7, S], [3.9, -8.7, B], [3.9, -2.4, B], [3.9, -2.4, S], [3.9, 0, S], [3.9, 0, T], [0, 0, T], [0, 0, S], // marcos bajos y torre
    [0, 9.2, S], [6.4, 9.2, S], [6.4, 7.2, S], [6.4, 7.2, A], [14.2, 7.2, A], [14.2, 7.2, S], [11.4, 7.2, S], // primer marco alto
    [11.4, 7.2, M], [11.4, -2.4, M], [11.4, -2.4, S], [14, -2.4, S], [14, 5, S], [14, 5, A], [6, 5, A], [6, 5, -0.8], // marco oriente y segundo marco alto
  ].map((q) => p(...q))
  const resta = (u, v) => u.map((x, i) => x - v[i]), uni = (u) => { const l = Math.hypot(...u); return u.map((x) => x / l) }
  const cruz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], por = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
  const dir = ruta.slice(1).map((q, i) => uni(resta(q, ruta[i])))
  dir.forEach((d, i) => { // cada tramo termina en inglete contra el siguiente
    const e = Math.abs(d[1]) > 0.9 ? [Math.cos(G), 0, -Math.sin(G)] : [0, 1, 0], g = cruz(d, e)
    const aro = (c, n) => Array.from({ length: lados }, (_, k) => {
      const t = (k + 0.5) / lados * 2 * Math.PI, o = e.map((x, j) => R * (Math.cos(t) * x + Math.sin(t) * g[j])), s = -por(o, n) / por(d, n)
      return c.map((x, j) => x + o[j] + d[j] * s)
    })
    const corte = (j) => (j < 0 || j >= dir.length - 1 ? d : uni(dir[j].map((x, k) => x + dir[j + 1][k])))
    const a = aro(ruta[i], corte(i - 1)), b = aro(ruta[i + 1], corte(i))
    a.forEach((_, k) => { const m = (k + 1) % lados; f.cara([a[k], a[m], b[m], b[k]], 'blanco') })
    // Apoyos de concreto bajo los tramos que corren a ras del suelo.
    if (d[1] === 0 && ruta[i][1] < 2) for (const t of [0.12, 0.88]) { const c = ruta[i].map((x, j) => x + (ruta[i + 1][j] - x) * t); f.caja(c[0], c[2], 0.7, 0.7, -1.2, S - R + 0.12, 'concreto', -G, null) }
  })
  return f
}
