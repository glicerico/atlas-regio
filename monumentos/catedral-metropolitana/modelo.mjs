// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, lugar, perfil, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { muro: [0, '#e9dcbf'], cantera: [1, '#a48a6c'], cupula: [2, '#eee6d6'], sombra: [3, '#4a3d33'], caratula: [4, '#f7f5ee'], azotea: [5, '#c9bda5'], oro: [6, '#c9a24a'] }
export const ficha = {
  name: 'Catedral Metropolitana de Monterrey', center: [-100.30962, 25.66555], height_m: 46, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[-14, 14, 9], [12, 8, 26], [-30, 12, 10]], vista: { zoom: 18.5, rumbo: 80, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-18.5, 13.2, 99) // la fachada mira al poniente, hacia la plaza
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cornisa = (u0, u1, v0, v1, y, h = 0.6, s = 0.45) => caja(u0 - s, u1 + s, v0 - s, v1 + s, y, y + h, 'cantera')
  // Nave, crucero y cúpula.
  caja(-7.5, 7.5, 6, 54, -1, 15.5, 'muro', 'azotea'); cornisa(-7.5, 7.5, 6, 54, 15.2)
  caja(-14, 14, 30, 43, -1, 13.5, 'muro', 'azotea'); cornisa(-14, 14, 30, 43, 13.2)
  caja(-13, 13, 8, 30, -1, 8.5, 'muro', 'azotea')
  const c = L.pt(0, 36.5), n = detalle ? 24 : 10
  torno(f, c, [[7, 15.5], [7, 18.6], [7.4, 18.7], [7.4, 19.2], [6.8, 19.3], [6.5, 21.3], [5.5, 23.4], [3.8, 25], [1.5, 25.9], [1.4, 25.9], [1.4, 28], [1.7, 28.1], [0.9, 29.2], [0, 29.8]], n, 'cupula')
  // Cuerpo bajo de la fachada.
  caja(-10.5, 10.5, 0, 8, -1, 16.5, 'muro', 'azotea'); cornisa(-10.5, 10.5, 0, 8, 16.2)
  // Bloque del reloj, a la izquierda, con su espadaña.
  caja(-10.3, -3.9, 0.1, 6.5, 16.5, 23.4, 'muro'); cornisa(-10.3, -3.9, 0.1, 6.5, 23.2)
  perfil(f, L, [[-9.6, 23.8], [-4.6, 23.8], [-4.8, 26.6], [-6.2, 27.8], [-8, 27.8], [-9.4, 26.6]], 0.3, 1.8, 'muro', 'cantera')
  const [a, b] = [L.pt(-10.3, 0.1), L.pt(-3.9, 0.1)], [a2, b2] = [L.pt(-9.6, 0.3), L.pt(-4.6, 0.3)]
  vanos(f, a2, b2, 2, 24.3, 1.1, 2.3, 'sombra', { redondo: true })
  const disco = (r, s, p) => { const d = [], k = 20; for (let i = 0; i < k; i++) { const t = i / k * 2 * Math.PI; d.push(L.at(-7.1 + r * Math.cos(t), 20.2 + r * Math.sin(t), 0.1 - s)) } f.cara(d, p) }
  disco(1.75, 0.12, 'cantera'); disco(1.45, 0.2, 'caratula')
  // Torre del campanario, a la derecha.
  const U = [3.7, 10.3], tramo = (m, y0, y1, cuerpo = 'muro') => {
    const [u0, u1, v0, v1] = [U[0] + m, U[1] - m, 0.1 + m, 6.7 - m], q = L.pl(u0, u1, v0, v1)
    f.prisma(q, y0, y1, cuerpo); cornisa(u0, u1, v0, v1, y1 - 0.5, 0.7)
    q.forEach((p, i) => { const s = q[(i + 1) % 4]; vano(f, p, s, (u1 - u0) / 2, y0 + 1, (u1 - u0) * 0.34, (y1 - y0) * 0.62, 'sombra', { redondo: true }) })
    if (detalle) for (const u of [u0, u0 + (u1 - u0) * 0.24, u0 + (u1 - u0) * 0.76, u1]) for (const v of [v0, v1]) torno(f, L.pt(u, v), [[0.34, y0], [0.28, y1 - 0.5]], 6, 'cantera')
    if (detalle) for (const v of [v0 + (v1 - v0) * 0.24, v0 + (v1 - v0) * 0.76]) for (const u of [u0, u1]) torno(f, L.pt(u, v), [[0.34, y0], [0.28, y1 - 0.5]], 6, 'cantera')
  }
  tramo(0, 16.5, 25.4); tramo(0.6, 25.6, 32.2); tramo(1.3, 32.4, 37.4)
  const t = L.pt(7, 3.4)
  torno(f, t, [[2.3, 37.4], [2.3, 38.6], [2.1, 40], [1.3, 41.2], [0.9, 41.3], [0.9, 42.8], [1.1, 42.9], [0.5, 43.8], [0.12, 44.2]], detalle ? 12 : 6, 'cupula')
  f.tubo(L.at(7, 44, 3.4), L.at(7, 46, 3.4), 0.12, 'oro', 4); f.tubo(L.at(6.4, 45.2, 3.4), L.at(7.6, 45.2, 3.4), 0.1, 'oro', 4)
  // Portada barroca de tres cuerpos.
  caja(-3.8, 3.7, -0.9, 0.5, -1, 9, 'cantera'); caja(-3.4, 3.3, -0.7, 0.5, 9, 16.4, 'cantera')
  perfil(f, L, [[-3.4, 16.4], [3.3, 16.4], [3.1, 18.2], [1.7, 19.4], ...arco(0, 20, 1.6, 8, 1.8), [-1.7, 19.4], [-3.2, 18.2]], -0.6, 1.2, 'cantera')
  const [p, q] = [L.pt(-3.8, -0.9), L.pt(3.7, -0.9)]
  vano(f, p, q, 3.75, 0, 2.6, 5.4, 'sombra', { redondo: true }); vano(f, L.pt(-3.4, -0.7), L.pt(3.3, -0.7), 3.35, 10.4, 1.9, 3.6, 'sombra')
  vano(f, L.pt(-3.4, -0.6), L.pt(3.3, -0.6), 3.35, 17.2, 1.2, 2.4, 'muro', { redondo: true })
  if (detalle) for (const u of [-3.3, -2.2, 2.1, 3.2]) { torno(f, L.pt(u, -1.15), [[0.38, 0], [0.32, 8.6], [0.5, 9.1]], 7, 'cantera'); torno(f, L.pt(u * 0.93, -0.95), [[0.32, 9.2], [0.27, 15.8], [0.45, 16.5]], 7, 'cantera') }
  // Ventanas de los costados.
  if (detalle) {
    vanos(f, L.pt(7.5, 8), L.pt(7.5, 30), 4, 10.2, 1.4, 2.6, 'sombra'); vanos(f, L.pt(-7.5, 30), L.pt(-7.5, 8), 4, 10.2, 1.4, 2.6, 'sombra')
    vano(f, a, b, 3.2, 2.5, 1.2, 3, 'sombra'); vano(f, L.pt(3.9, 0), L.pt(10.5, 0), 3.3, 2.5, 1.2, 3, 'sombra')
  }
  return f
}
