// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, lugar, perfil, torno, vano } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#cbc5ba'], vidrio: [1, '#3e7893'], mural: [2, '#c9b28d'], rojo: [3, '#c5472f'], sombra: [4, '#3a3f42'], azotea: [5, '#b6b2a9'], gris: [6, '#9b978f'], oro: [7, '#d3a13d'] }
export const ficha = {
  name: 'Rectoría y CETEC, Tecnológico de Monterrey', center: [-100.29088, 25.65100], height_m: 27, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[4, 50, 20], [-5, -47, 18]], vista: { zoom: 17.7, rumbo: 140, inclinacion: 64 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(41), C = lugar(-5, -47, 0)
  // CETEC: dos prismas inclinados que se cruzan, uno de concreto y otro de vidrio.
  const gris = [[-8.5, 0], [23, 0], [28, 12], [10, 27]], azul = [[-22.7, 0], [-2.8, 0], [-0.5, 14.5], [-7.5, 21.5], [-27.5, 11.5]]
  perfil(f, C, gris.map(([u, y]) => [u, y || -1]), 0.2, 8.2, 'concreto', 'gris'); perfil(f, C, azul.map(([u, y]) => [u, y || -1]), -8, 0, 'vidrio', 'concreto')
  if (detalle) { // retícula del vidrio y ventanas del canto de concreto
    for (let y = 2.5; y < 21; y += 2.6) { const x = [], q = azul; q.forEach(([a, b], i) => { const [c, d] = q[(i + 1) % q.length]; if ((b - y) * (d - y) < 0) x.push(a + (c - a) * (y - b) / (d - b)) }); if (x.length === 2) { x.sort((a, b) => a - b); for (const v of [[-8.2, -8], [0, 0.14]]) perfil(f, C, [[x[0], y], [x[1], y], [x[1], y + 0.25], [x[0], y + 0.25]], ...v, 'gris') } }
    for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) { const t = 0.1 + k * 0.09, u = -8.5 + 18.5 * t + 1.2 + j * 1.25, y = 27 * t; perfil(f, C, [[u, y], [u + 0.8, y], [u + 0.8, y + 1.5], [u, y + 1.5]], 8.15, 8.35, 'sombra') }
  }
  // Rectoría: caja sobre columnas con el mural de Jorge González Camarena al poniente.
  const q = lugar(-20, 50.3, 89.4), G = 33 // frente al poniente
  f.prisma(q.pl(-G / 2, G / 2, 5, 47), -1, 13, 'concreto', 'azotea'); f.prisma(q.pl(-G / 2, G / 2, 0, 5.2), 4.4, 13.4, 'concreto', 'azotea')
  for (let i = 0; i < 6; i++) torno(f, q.pt(-G / 2 + 1.6 + i * (G - 3.2) / 5, 1), [[0.42, -1], [0.42, 4.4]], detalle ? 10 : 6, 'gris')
  vano(f, q.pt(-G / 2, 5), q.pt(G / 2, 5), G / 2, 0, 24, 3.8, 'sombra')
  for (const [a, b] of [[q.pt(G / 2, 5), q.pt(G / 2, 47)], [q.pt(-G / 2, 47), q.pt(-G / 2, 5)]]) muro(f, ...fuera(a, b), 1, 12, { r, detalle, piso: 3.6, pano: 3, vidrio: 'vidrio', losa: 'concreto', saliente: 0.3, canto: 1.2, variacion: 0.4 })
  const [a, b] = [q.pt(-G / 2, 0), q.pt(G / 2, 0)]
  vano(f, a, b, G / 2, 5, G - 1, 7.8, 'mural', { s: 0.12 })
  if (detalle) {
    // Manchas de color del mural, sin pretender copiarlo.
    for (let i = 0; i < 46; i++) { const t = 1.6 + r() * (G - 4), y = 5.4 + r() * 5.6, w = 0.8 + r() * 2.2, h = 0.4 + r() * 1.4; vano(f, a, b, t, y, w, h, ['gris', 'concreto', 'rojo', 'oro', 'azotea'][Math.floor(r() * 5)], { s: 0.16 + i * 0.004 }) }
    for (let i = 0; i < 9; i++) vano(f, a, b, 4 + i * 3.1, 5.2 + (i % 3) * 0.5, 3, 0.7, 'rojo', { s: 0.4 })
  }
  return f
}
const fuera = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * 0.2, z = (b[0] - a[0]) / l * 0.2; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]] }
