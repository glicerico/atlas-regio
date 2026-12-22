// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil, tapa, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { ocre: [0, '#dba332'], blanco: [1, '#efe8d8'], piedra: [2, '#a59a88'], sombra: [3, '#4a3b30'], teja: [4, '#a9785a'], patio: [5, '#cbbfa8'], cupula: [6, '#e9e2d2'] }
export const ficha = {
  name: 'Palacio del Obispado', center: [-100.34225, 25.67332], height_m: 20, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[-6, 2, 34], [30, -32, 26], [-37, 26, 9]], vista: { zoom: 18.4, rumbo: 318, inclinacion: 64 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(16, -20, -48.6) // la capilla mira al suroriente, cerro abajo
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Terraza y escalinata.
  caja(-20, 20, -16, 57, -9, 0, 'piedra', 'patio')
  for (let i = 1; i < 12; i++) caja(-9, 9, -16 - i * 0.9, -15, -9, -i * 0.42, 'piedra')
  for (let i = 0; i < 8; i++) caja(-3.6, 3.6, -9 + i * 0.7, 0, i * 0.4, i * 0.4 + 0.4, 'piedra')
  // Crujías alrededor del patio, con techo plano y corredor al frente.
  for (const [a, b, c, d] of [[-19.5, 19.5, 5, 13], [-19.5, 19.5, 46, 55], [-19.5, -11.5, 13, 46], [11.5, 19.5, 13, 46]]) caja(a, b, c, d, 0, 8.6, 'blanco', 'patio')
  tapa(f, L.pl(-11.5, 11.5, 13, 46), 0.1, 'patio')
  for (const s of [-1, 1]) {
    const [u0, u1] = s > 0 ? [5.2, 19.5] : [-19.5, -5.2]
    caja(u0, u1, 0.4, 5, 0, 3.4, 'blanco', 'patio'); vanos(f, L.pt(u0, 0.4), L.pt(u1, 0.4), 4, 0, 2.3, 2.9, 'sombra', { redondo: true })
    const t = [L.at(u0, 6.6, 0), L.at(u1, 6.6, 0), L.at(u1, 7.6, 5.1), L.at(u0, 7.6, 5.1)]; f.cara(t, 'teja'); f.cara([...t].reverse(), 'sombra')
    if (detalle) for (let i = 0; i <= 4; i++) torno(f, L.pt(u0 + 0.3 + i * (u1 - u0 - 0.6) / 4, 0.6), [[0.2, 3.4], [0.16, 6.6]], 6, 'teja')
    vanos(f, L.pt(u0, 5), L.pt(u1, 5), 3, 3.6, 1.2, 2.6, 'sombra')
    if (detalle) for (const u of [u0 + 3, u1 - 3]) caja(u - 0.5, u + 0.5, 8, 9, 8.6, 10.4, 'blanco')
  }
  for (const [a, b] of [[L.pt(19.5, 5), L.pt(19.5, 55)], [L.pt(19.5, 55), L.pt(-19.5, 55)], [L.pt(-19.5, 55), L.pt(-19.5, 5)]]) vanos(f, a, b, 8, 2.6, 1.3, 2.8, 'sombra')
  // Capilla: portada churrigueresca, tambor octagonal y cúpula.
  caja(-5.2, 5.2, 0, 26, 0, 11.4, 'ocre', 'patio'); caja(-5.5, 5.5, -0.3, 1.2, 10.8, 11.6, 'blanco')
  caja(-3.2, 3.2, -0.7, 0.4, 0, 10.8, 'ocre'); perfil(f, L, [[-3.2, 10.8], [3.2, 10.8], [2.2, 12.6], [0, 13.4], [-2.2, 12.6]], -0.7, 0.8, 'ocre')
  const [p, q] = [L.pt(-3.2, -0.7), L.pt(3.2, -0.7)]
  vano(f, p, q, 3.2, 3.2, 1.9, 3.1, 'sombra', { redondo: true }); vano(f, p, q, 3.2, 7.4, 1.4, 2.2, 'sombra')
  if (detalle) for (const u of [-4.5, -2.7, -1.7, 1.7, 2.7, 4.5]) for (const [y0, y1] of [[2.8, 6.6], [7, 10.6]]) torno(f, L.pt(u, Math.abs(u) > 3 ? -0.2 : -0.9), [[0.32, y0], [0.22, (y0 + y1) / 2], [0.34, y1]], 6, 'blanco')
  const c = L.pt(0, 6), g = Math.PI / 8 + 48.6 * Math.PI / 180
  torno(f, c, [[5.4, 11.4], [5.4, 15], [5.9, 15.1], [5.9, 15.6]], 8, 'ocre', g)
  for (let i = 0; i < 8; i++) { const K = lugar(...[[0, 6]].map(([u, v]) => { const a = -48.6 * Math.PI / 180; return [16 + u * Math.cos(a) + v * Math.sin(a), -20 + v * Math.cos(a) - u * Math.sin(a)] })[0], -48.6 + i * 45), r = 5.4 * Math.cos(Math.PI / 8); vano(f, K.pt(-2, -r), K.pt(2, -r), 2, 12, 1.2, 2.3, 'sombra') }
  torno(f, c, [[5.2, 15.6], [4.9, 16.6], [4, 17.7], [2.6, 18.4], [0.9, 18.7]], detalle ? 24 : 8, 'cupula', g)
  torno(f, c, [[0.7, 18.6], [0.7, 19.2], [0.9, 19.3], [0.1, 19.7], [0, 20]], 8, 'ocre')
  return f
}
