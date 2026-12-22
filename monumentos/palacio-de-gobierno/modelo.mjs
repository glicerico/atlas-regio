// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, figura, lugar, perfil, tapa, torno, vano, vanos, solido } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#b3a090'], clara: [1, '#c6b7a5'], sombra: [2, '#4c3f38'], azotea: [3, '#b3a798'], bronce: [4, '#4d5a4c'], patio: [5, '#c9bfb0'] }
export const ficha = {
  name: 'Palacio de Gobierno de Nuevo León', center: [-100.30927, 25.67231], height_m: 26, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[4, 30, 36]], vista: { zoom: 18.1, rumbo: 4, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, 8.6), H = 14
  const caja = (u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Cuatro crujías alrededor del patio.
  const alas = [[-42.5, 42.5, 5.5, 20], [-42.5, 42.5, 43, 57.5], [-42.5, -27, 20, 43], [27, 42.5, 20, 43]]
  for (const [a, b, c, d] of alas) { caja(a, b, c, d, -2, H, 'cantera', 'azotea') }
  tapa(f, L.pl(-27, 27, 20, 43), 0.3, 'patio')
  // Cornisas y balaustrada.
  const borde = (u0, u1, v0, v1, y, h, s, p) => { caja(u0 - s, u1 + s, v0 - s, v0 + 0.5, y, y + h, p); caja(u0 - s, u1 + s, v1 - 0.5, v1 + s, y, y + h, p); caja(u0 - s, u0 + 0.5, v0, v1, y, y + h, p); caja(u1 - 0.5, u1 + s, v0, v1, y, y + h, p) }
  borde(-42.5, 42.5, 5.5, 57.5, 6.7, 0.5, 0.35, 'clara'); borde(-42.5, 42.5, 5.5, 57.5, H - 0.5, 0.8, 0.6, 'clara'); borde(-42.5, 42.5, 5.5, 57.5, H + 0.3, 1.1, 0.1, 'cantera')
  // Ventanas de dos pisos en las cuatro fachadas.
  const q = L.pl(-42.5, 42.5, 5.5, 57.5), n = [17, 11, 17, 11]
  q.forEach((a, i) => { const b = q[(i + 1) % 4]; vanos(f, a, b, n[i], 1.4, 1.9, 4.2, 'sombra', { redondo: true }); vanos(f, a, b, n[i], 8.2, 1.7, 3.8, 'sombra', { redondo: true }) })
  // Pabellones de las esquinas.
  for (const u of [-39, 39]) caja(u - 4.5, u + 4.5, 4.9, 14, -2, H + 1, 'cantera', 'azotea'), vano(f, L.pt(u - 4.5, 4.9), L.pt(u + 4.5, 4.9), 4.5, 8, 2.2, 4.3, 'sombra', { redondo: true }), vano(f, L.pt(u - 4.5, 4.9), L.pt(u + 4.5, 4.9), 4.5, 1.2, 2.2, 4.6, 'sombra', { redondo: true })
  // Pórtico: escalinata, ocho columnas y ático.
  for (let i = 0; i < 6; i++) caja(-16 - 0.4 * (6 - i), 16 + 0.4 * (6 - i), -4.2 + i * 0.6, 6, i ? i * 0.3 - 0.3 : -2, i * 0.3, 'clara')
  caja(-14.6, 14.6, 5.2, 5.6, 1.5, 12, 'sombra')
  for (let i = 0; i < 8; i++) torno(f, L.pt(-13.2 + i * 26.4 / 7, 0.4), [[0.95, 1.5], [0.95, 1.9], [0.72, 2.1], [0.6, 11], [0.95, 11.6], [0.95, 12]], detalle ? 12 : 6, 'clara')
  caja(-14.8, 14.8, -0.8, 6, 12, 14.6, 'cantera'); caja(-15.3, 15.3, -1.3, 6, 14.4, 15, 'clara'); caja(-14.6, 14.6, -0.6, 6, 15, 16.3, 'cantera')
  perfil(f, L, [[-3.6, 16.3], [3.6, 16.3], [2.8, 18.2], [1.6, 19.2], [1.4, 21], [-1.4, 21], [-1.6, 19.2], [-2.8, 18.2]], 0, 2.2, 'cantera')
  // Victoria alada.
  const c = L.pt(0, 1.1); figura(f, c, 21, 4.6, 'bronce', 1.2, 1.02)
  for (const s of [-1, 1]) perfil(f, L, [[0, 24], [s * 2.2, 25.8], [s * 1.7, 24.2], [s * 0.6, 23]], 1.3, 1.5, 'bronce')
  f.tubo(L.at(0.7, 23.8, 0.6), L.at(0.8, 26, 0.4), 0.1, 'bronce', 4)
  if (detalle) for (const u of [-42, -30, -20, 20, 30, 42]) torno(f, L.pt(u, 5.7), [[0.35, H + 1.3], [0.5, H + 1.9], [0.2, H + 2.5], [0, H + 3]], 6, 'clara')
  return f
}
