// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, torno } from '../piezas.mjs'

export const PANELES = { asta: [0, '#e8e8e4'], verde: [1, '#0b6b45'], blanco: [2, '#f6f5f0'], rojo: [3, '#c62436'], base: [4, '#b9b2a5'], cafe: [5, '#8a6a3f'] }
export const ficha = {
  name: 'Asta bandera del Cerro del Obispado', center: [-100.34649, 25.67626], height_m: 100.6,
  height_source: 'https://es.wikipedia.org/wiki/Bandera_de_M%C3%A9xico',
  visor: { quita: [], vista: { zoom: 17.1, rumbo: 200, inclinacion: 76 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), c = P([[0, 0]])[0], n = detalle ? 48 : 12
  torno(f, c, [[16, -5], [16, 0.3], [0, 0.35]], detalle ? 32 : 12, 'base'); torno(f, c, [[4.5, 0.3], [4.2, 1.6], [0, 1.65]], detalle ? 20 : 8, 'base')
  torno(f, c, [[1.15, 1.4], [0.45, 99], [0.8, 99.2], [0.8, 100], [0, 100.6]], detalle ? 14 : 6, 'asta')
  // Bandera de 50 por 28.6 m, ondeando hacia el norponiente.
  const a = 0.45, d = [-Math.cos(a), -Math.sin(a)], A = 50, H = 28.6
  const q = (t, y) => { const u = A * t, w = 3.4 * t * Math.sin(t * 9) + 1.1 * Math.sin(t * 5 + y * 0.12) * t, cae = 7 * t * t; return [c[0] + d[0] * (u * 0.96 + 0.6) - d[1] * w, 98 - H + y - cae, c[1] + d[1] * (u * 0.96 + 0.6) + d[0] * w] }
  const m = detalle ? 8 : 2
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [t0, t1, y0, y1] = [i / n, (i + 1) / n, H * j / m, H * (j + 1) / m], s = (t0 + t1) / 2, y = (y0 + y1) / 2
    const escudo = detalle && Math.hypot((s - 0.5) * A, y - H / 2) < 4.8, k = s < 1 / 3 ? 'verde' : s < 2 / 3 ? (escudo ? 'cafe' : 'blanco') : 'rojo'
    const e = [q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)]; f.cara(e, k); f.cara([...e].reverse(), k)
  }
  return f
}
