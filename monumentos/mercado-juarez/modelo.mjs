// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil, solido, tapa } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#ece9de'], 'aplanado-crema': [1, '#dcc6a6'], 'aplanado-rojo': [2, '#a5362b'], concreto: [3, '#c3c1ba'], sombra: [4, '#4c4640'], azotea: [5, '#a5a298'], lamina: [6, '#4d7a63'], 'lamina-cafe': [7, '#a58a6c'] }
export const ficha = {
  name: 'Mercado Juárez', center: [-100.31375, 25.676545], height_m: 23.4, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', alias: ['Mercado Juárez de Monterrey'], estimada: true, quita: [[0, 0, 30]], vista: { zoom: 17.4, rumbo: 112, inclinacion: 64 } },
}
const ROJO = 'aplanado-rojo', CREMA = 'aplanado-crema', G = 6.93, BASE = 9.8, ALTO = 20.4
// Letras de palo seco sobre una cuadrícula de cinco renglones.
const LETRAS = { M: ['10001', '11011', '10101', '10001', '10001'], E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], C: ['111', '100', '100', '100', '111'], A: ['010', '101', '111', '101', '101'], D: ['110', '101', '101', '101', '110'], O: ['111', '101', '101', '101', '111'], J: ['001', '001', '001', '101', '111'], U: ['101', '101', '101', '101', '111'], Z: ['111', '001', '010', '100', '111'] }
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, G), planta = (p) => p.map(([u, v]) => L.pt(u, v))
  // Dos plantas de locales sobre toda la manzana y tres niveles de estacionamiento encima, con esquinas y accesos remetidos.
  solido(f, planta([[-40.1, -37.4], [40.1, -37.4], [40.1, 37], [-40.1, 37]]), -1, BASE, CREMA, 'azotea')
  const alta = planta([[-40.1, -32.6], [-35.2, -32.6], [-35.2, -37.4], [-3.6, -37.4], [-3.6, -32.7], [4.5, -32.7], [4.5, -37.4], [34.4, -37.4], [34.4, -33], [40.1, -33], [40.1, 31.6], [35.9, 31.6], [35.9, 37], [26.1, 37], [26.1, 32.5], [20.8, 32.5], [20.8, 37], [4.5, 37], [4.5, 32.2], [-2.6, 32.2], [-2.6, 37], [-34.9, 37], [-34.9, 32.6], [-40.1, 32.6]])
  f.prisma(alta, BASE, ALTO, 'blanco', null)
  // Azotea hundida respecto al pretil, con el patio techado en medio.
  const dentro = alta.map((p, i) => { const a = alta[(i + 23) % 24], b = alta[(i + 1) % 24], n = (q, s) => { const l = Math.hypot(s[0] - q[0], s[1] - q[1]); return [-(s[1] - q[1]) / l, (s[0] - q[0]) / l] }, x = n(a, p), y = n(p, b); return [p[0] - 0.3 * (x[0] + y[0]), p[1] - 0.3 * (x[1] + y[1])] })
  alta.forEach((p, i) => { const j = (i + 1) % 24; f.cara([[p[0], ALTO, p[1]], [alta[j][0], ALTO, alta[j][1]], [dentro[j][0], ALTO, dentro[j][1]], [dentro[i][0], ALTO, dentro[i][1]]], 'blanco'); f.cara([[dentro[j][0], ALTO - 0.9, dentro[j][1]], [dentro[i][0], ALTO - 0.9, dentro[i][1]], [dentro[i][0], ALTO, dentro[i][1]], [dentro[j][0], ALTO, dentro[j][1]]], 'blanco') })
  const T = ALTO - 0.9, patio = [[-4.1, -15.1], [21.1, -15.1], [21.1, 14.4], [-4.1, 14.4]]
  tapa(f, dentro, T, 'azotea')
  const caja = (u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  caja(-4.6, 21.6, -15.6, 14.9, T, T + 0.5, 'concreto', 'lamina-cafe')
  // Cubiertas a dos aguas sobre las rampas, caseta de elevadores y cuartos de azotea.
  for (const v of [-19.5, 17]) {
    caja(-6, 31, v - 5, v + 5, T, T + 1.5)
    const c = (u, y, w) => L.at(u, y, v + w), y = T + 1.5, z = y + 2.4
    f.cara([c(-6.4, y, -5.3), c(31.4, y, -5.3), c(31.4, z, 0), c(-6.4, z, 0)], 'blanco'); f.cara([c(31.4, y, 5.3), c(-6.4, y, 5.3), c(-6.4, z, 0), c(31.4, z, 0)], 'concreto')
    f.cara([c(-6.4, y, 5.3), c(-6.4, y, -5.3), c(-6.4, z, 0)], 'concreto'); f.cara([c(31.4, y, -5.3), c(31.4, y, 5.3), c(31.4, z, 0)], 'concreto')
  }
  caja(-24.5, -14.5, -4.5, 7.5, T, T + 3.2, 'concreto', 'azotea'); caja(-27.5, -23, -24, -20.5, T, T + 2.6, 'concreto', 'azotea'); caja(-11.5, -6, -5, 1.5, T, T + 0.8, 'concreto', 'sombra')
  // Cada fachada tiene su sistema: u a la derecha de quien la mira, v hacia adentro.
  const g = G * Math.PI / 180, eje = (u, v) => [u * Math.cos(g) + v * Math.sin(g), v * Math.cos(g) - u * Math.sin(g)]
  const cara = (u, v, giro) => { const K = lugar(...eje(u, v), G + giro); return [K, (a, b, c, d, y0, y1, p, t = p) => f.prisma(K.pl(a, b, c, d), y0, y1, p, t)] }
  const hueco = (K, a, b, y0, y1, p = 'sombra') => f.cara([[a, y0], [b, y0], [b, y1], [a, y1]].map(([u, y]) => K.at(u, y, -0.06)), p)
  const ventana = (K, k, c, y = 6.3, m = 1.4) => { if (detalle) { k(c - m / 2 - 0.25, c + m / 2 + 0.25, -0.22, 0, y - 0.25, y, 'blanco'); k(c - m / 2 - 0.25, c + m / 2 + 0.25, -0.22, 0, y + m, y + m + 0.25, 'blanco'); k(c - m / 2 - 0.25, c - m / 2, -0.22, 0, y, y + m, 'blanco'); k(c + m / 2, c + m / 2 + 0.25, -0.22, 0, y, y + m, 'blanco') } hueco(K, c - m / 2, c + m / 2, y, y + m) }
  const locales = (K, k, w, libre = () => false, lonas = [2, 5]) => {
    for (let u = -w + 0.6, i = 0; u < w - 3; u += 4.32, i++) { if (libre(u + 1.9)) continue; hueco(K, u, u + 3.8, 0, 3.2); if (detalle || i % 2 === 0) { const b = u + (detalle ? 3.9 : 8.2), p = i % 7 === 3 ? 'blanco' : i % 7 === 1 ? 'lamina-cafe' : 'lamina'; if (b < w && !lonas.includes(i % 7)) { f.cara([K.at(u - 0.1, 3, -2.3), K.at(b, 3, -2.3), K.at(b, 4.1, -0.05), K.at(u - 0.1, 4.1, -0.05)], p); f.cara([K.at(u - 0.1, 2.6, -2.3), K.at(b, 2.6, -2.3), K.at(b, 3, -2.3), K.at(u - 0.1, 3, -2.3)], p, 0.85); f.cara([K.at(b, 3, -2.3), K.at(u - 0.1, 3, -2.3), K.at(u - 0.1, 4.1, -0.05), K.at(b, 4.1, -0.05)], p, 0.6) } } }
  }
  const banda = (k, a, b, y) => { k(a, b, -0.12, 0, y - 1.1, y, ROJO); if (detalle) for (const z of [y - 1.25, y]) k(a, b, -0.2, 0, z, z + 0.15, 'blanco') }
  // Fachada principal al poniente, sobre avenida Juárez.
  {
    const [K, k] = cara(-40.1, -0.2, 90), pasos = [[37.2, BASE], [15.4, 13], [10.8, 15.9], [6.9, 18.5]]
    for (const s of [-1, 1]) {
      const o = (a, b, ...r) => k(Math.min(a * s, b * s), Math.max(a * s, b * s), ...r)
      // Franja roja escalonada que sube hacia el centro; debajo, el muro crema.
      pasos.forEach(([u, y], i) => {
        const v = pasos[i + 1]?.[0] ?? 0, a = Math.max(v - (v ? 0.55 : 0), 0); banda((p, q, ...r) => o(p, q, ...r), a, u + (i ? 0.55 : 0), y)
        if (i) { o(a, u, -0.06, 0, BASE + 0.1, y - 1.1, CREMA); o(u - 0.55, u + 0.55, -0.12, 0, pasos[i - 1][1], y - 1.1, ROJO); if (detalle) for (const x of [u - 0.7, u + 0.55]) o(x, x + 0.15, -0.2, 0, x > u ? pasos[i - 1][1] : pasos[i - 1][1] - 1.1, x > u ? y : y - 1.1, 'blanco') }
      })
      for (const u of [9.7, 14, 18.4, 22.7, 31.3, 35.6]) ventana(K, k, s * u)
      // Vanos del estacionamiento, en tres niveles.
      for (const [y, d] of [[10.9, [18.4, 22.3, 26.1, 29.6]], [13.9, [13.6, 18.4, 22.3, 26.1, 29.6]], [16.9, [13.6, 18.4, 22.3, 26.1, 29.6]]]) for (const u of d) { const m = u > 29 ? 0.9 : 1.45; hueco(K, s * u - m, s * u + m, y, y + 1.4); if (detalle) k(s * u - m - 0.05, s * u + m + 0.05, -0.16, 0, y - 0.14, y, 'blanco') }
      // Accesos laterales con frontón, a la altura del puente peatonal.
      o(25, 25.8, -0.7, 0, -1, 7.7, 'concreto'); o(28.2, 29, -0.7, 0, -1, 7.7, 'concreto'); perfil(f, K, [[s * 27 - 2, 7.6], [s * 27 + 2, 7.6], [s * 27 + 0.9, 8.6], [s * 27 - 0.9, 8.6]], -0.7, 0, 'concreto'); hueco(K, s * 27 - 1.2, s * 27 + 1.2, 4.7, 7.6)
    }
    // Portal central escalonado con el nombre.
    const m = 6.7, d = -1.4
    for (const s of [-1, 1]) { const o = (a, b, ...r) => k(Math.min(a * s, b * s), Math.max(a * s, b * s), ...r); o(5.1, m, d, 0, -1, 12.2, 'concreto'); o(4.1, 5.1, d, 0, 7.7, 12.2, 'concreto') }
    k(-4.1, 4.1, d, 0, 8.8, 12.2, 'concreto'); perfil(f, K, [[-4.4, 12.2], [4.4, 12.2], [4.4, 14.8], [0, 16.2], [-4.4, 14.8]], d, 0, 'concreto')
    k(-5.1, 5.1, -0.3, 0, 3.9, 8.8, ROJO); hueco(K, -5, 5, 0, 3.8)
    const letrero = (t, y, h) => { const e = h / 5, w = [...t].reduce((n, c) => n + LETRAS[c][0].length + 1, -1); let x = -w / 2; for (const c of t) { LETRAS[c].forEach((fila, j) => { for (let q = 0; q < fila.length; q++) { if (fila[q] !== '1') continue; let z = q; while (fila[z + 1] === '1') z++; const u = (x + q) * e; k(u, u + (z - q + 1) * e, d - 0.22, d, y + (4 - j) * e, y + (5 - j) * e, ROJO); q = z } }); x += LETRAS[c][0].length + 1 } }
    if (detalle) { letrero('MERCADO', 11.15, 1.05); letrero('JUAREZ', 9.75, 1.05) } else { k(-2.8, 2.8, d - 0.15, d, 11.2, 12.1, ROJO); k(-2.4, 2.4, d - 0.15, d, 9.8, 10.7, ROJO) }
    locales(K, k, 37.2, (u) => Math.abs(u) < 8.4, [])
  }
  // Las otras tres fachadas repiten franja, ventanas y vanos.
  for (const [u, v, giro, w, tramos] of [[0, -37.4, 0, 40.1, [[-33.5, -5], [6, 33]]], [40.1, -0.2, -90, 37.2, [[-31, 30]]], [0, 37, 180, 40.1, [[-19.8, -5.5], [3.6, 33.5]]]]) {
    const [K, k] = cara(u, v, giro); banda(k, -w, w, BASE)
    for (let x = -w + 4; x < w - 2; x += 8.64) ventana(K, k, x)
    for (const [a, b] of tramos) { const c = Math.max(2, Math.round((b - a) / 4.6)); for (const y of [10.9, 13.9, 16.9]) for (let i = 0; i < c; i++) { const x = a + (i + 0.5) * (b - a) / c; hueco(K, x - 1.45, x + 1.45, y, y + 1.4) } }
    locales(K, k, w)
  }
  return f
}
