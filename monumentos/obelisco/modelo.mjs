// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, piel, tapa, torno } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#c2bcb0'], 'concreto-claro': [1, '#d8d4ca'], metal: [2, '#4b4742'], agua: [3, '#7fc4d6'], 'metal-letra': [4, '#8b8375'] }
export const ficha = {
  name: 'Obelisco (Columna de los Fundadores)', center: [-100.31811, 25.67145], height_m: 20, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', alias: ['Obelisco', 'Columna de los Fundadores'], estimada: true, quita: [[0, 0, 6]], vista: { zoom: 18.8, rumbo: 12, inclinacion: 68 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0.1, 0), n = detalle ? 40 : 14
  // Fuente circular con brocal claro.
  torno(f, L.pt(0, 0), [[5.35, -1], [5.35, 0.5], [4.95, 0.5], [4.95, 0.3]], n, 'concreto-claro')
  tapa(f, Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, [x, z] = L.pt(0, 0); return [x + 4.95 * Math.cos(a), z - 4.95 * Math.sin(a)] }), 0.3, 'agua')

  // Fuste de dos alas unidas en ángulo: el pliegue queda hondo al frente y saliente atrás.
  const corte = (y) => {
    const k = 1 - 0.665 * y / 20, a = 2.15 * k, h = 1.05 * k, g = 0.5 * k // media anchura, fondo del pliegue y canto
    return [[-a, -h / 2], [0, h / 2], [a, -h / 2], [a, -h / 2 + g], [0, h / 2 + g * 1.5], [-a, -h / 2 + g]].map(([u, v]) => L.at(u, y, v))
  }
  // Las hiladas del colado se leen como cambios leves de tono.
  const m = detalle ? 14 : 1, ys = Array.from({ length: m + 1 }, (_, i) => 20 * i / m)
  piel(f, [corte(-1), ...ys.map(corte)], 'concreto', (k) => detalle ? 0.95 + 0.07 * ((k * 5) % 3) / 2 : 1)
  tapa(f, corte(20).map(([x, , z]) => [x, z]), 20, 'concreto-claro')

  // Libro abierto de bronce con los nombres de los fundadores, sobre una repisa.
  const y0 = 2.2, y1 = 3.95, fondo = (u, y) => { const k = 1 - 0.665 * y / 20; return 1.05 * k / 2 - Math.abs(u) / (2.15 * k) * 1.05 * k }
  for (const s of [-1, 1]) {
    const p = (u, y, d) => L.at(s * u, y, fondo(u, y) - d), c = (q, panel, t = 1) => f.cara(s > 0 ? q : [...q].reverse(), panel, t)
    c([p(0.02, y0, 0.3), p(0.95, y0, 0.16), p(0.95, y1, 0.16), p(0.02, y1, 0.3)], 'metal')
    c([p(0.02, y1, 0.3), p(0.95, y1, 0.16), p(0.95, y1, -0.05), p(0.02, y1, -0.05)], 'metal', 1.2)
    c([p(0.95, y0, 0.16), p(0.95, y0, -0.05), p(0.95, y1, -0.05), p(0.95, y1, 0.16)], 'metal', 0.8)
    c([p(0.02, y0, -0.05), p(0.95, y0, -0.05), p(0.95, y0, 0.16), p(0.02, y0, 0.3)], 'metal', 0.6)
    if (!detalle) continue
    const lineas = s > 0 ? 13 : 5
    for (let i = 0; i < lineas; i++) { const y = y1 - 0.2 - i * (s > 0 ? 0.108 : 0.26), w = s > 0 ? 0.3 : 0.26; c([p(0.48 - w, y - 0.05, 0.26), p(0.48 + w, y - 0.05, 0.25), p(0.48 + w, y, 0.25), p(0.48 - w, y, 0.26)], 'metal-letra') }
    c([p(0.02, y0 - 0.22, 0.3), p(0.5, y0 - 0.22, 0.2), p(0.5, y0, 0.2), p(0.02, y0, 0.3)], 'metal', 0.8)
  }
  return f
}
