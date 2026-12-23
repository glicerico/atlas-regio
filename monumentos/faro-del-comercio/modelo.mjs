// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#c0533b'], sombra: [1, '#3a211c'], metal: [2, '#24262b'], piedra: [3, '#b3ada2'], oscuro: [4, '#40201a'] }
export const ficha = {
  name: 'Faro del Comercio', center: [-100.31019, 25.66631], height_m: 69.8,
  height_source: 'https://es.wikipedia.org/wiki/Faro_del_Comercio',
  visor: { categoria: 'Puentes y espacio público', alias: ['Faro de Barragán'], quita: [[0, 0, 9]], vista: { zoom: 17.4, rumbo: 158, inclinacion: 70 } },
}
export function construir(detalle) {
  // Un prisma de 12.33 por 1.83 m: liso en tres caras y abierto al norte, donde una ranura separa los dos muros.
  const f = new Forma(PANELES), L = lugar(0.45, -0.2, 12.5), U = 0.915, V = 6.165, m = 0.4, H = 69.8
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  for (const s of [-1, 1]) caja(s > 0 ? U - m : -U, s > 0 ? U : m - U, -V, V, -1, H, 'concreto')
  caja(m - U, U - m, -V, -V + 0.45, -1, H, 'concreto') // muro de cierre, al sur
  caja(m - U, U - m, -V + 0.45, V - 0.75, -1, H - 2.4, 'sombra', 'oscuro')
  if (detalle) {
    // Persiana oscura dentro de la ranura, travesaño de arriba, pararrayos y reflectores.
    for (let y = 1; y < H - 3; y += 0.8) f.cara([L.at(U - m, y, V - 0.6), L.at(m - U, y, V - 0.6), L.at(m - U, y + 0.3, V - 0.72), L.at(U - m, y + 0.3, V - 0.72)], 'metal')
    caja(m - U, U - m, V - 0.9, V - 0.75, H - 1.5, H - 1.3, 'concreto')
    for (const s of [-1, 1]) caja(s * (U - 0.18) - 0.03, s * (U - 0.18) + 0.03, V - 0.25, V - 0.19, H, H + 0.45, 'metal')
    for (const v of [-V + 1.6, -0.8]) caja(-U + 0.05, -U + 0.35, v - 0.2, v + 0.2, H, H + 0.35, 'metal')
  }
  // Explanada y reja negra de barras cruzadas.
  const a = 5.2, b = 9.6
  caja(-a - 0.5, a + 0.5, -b - 0.5, b + 0.5, -2, 0.12, 'piedra')
  const q = [[-a, -b], [a, -b], [a, b], [-a, b]], alto = 2.9
  q.forEach((p, i) => {
    const r = q[(i + 1) % 4], l = Math.hypot(r[0] - p[0], r[1] - p[1]), d = [(r[0] - p[0]) / l, (r[1] - p[1]) / l]
    const M = (s, y, w = 0) => L.at(p[0] + d[0] * s + d[1] * w, y, p[1] + d[1] * s - d[0] * w)
    const barra = (s0, s1, y0, y1, w = 0) => { const c = [M(s0, y0, w), M(s1, y0, w), M(s1, y1, w), M(s0, y1, w)]; f.cara(c, 'metal'); f.cara([...c].reverse(), 'metal') }
    if (!detalle) { for (const y of [0.5, 1.3, 2.1]) barra(0, l, y, y + 0.14); return }
    for (const y of [0.35, 0.75, 1.15, 1.55, 1.95, 2.35]) barra(-0.35, l + 0.35, y, y + 0.09, 0.05)
    for (let s = 0; s < l; s += 0.48) barra(s, s + 0.07, 0.1, alto)
  })
  return f
}
