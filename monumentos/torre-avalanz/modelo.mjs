// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro, rect, volumen } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#22395a'], 'concreto-claro': [1, '#dedad1'], metal: [2, '#c3c8ca'], azotea: [3, '#a5a6a2'], sombra: [4, '#1a2532'], 'vidrio-claro': [5, '#6f9a94'], luz: [6, '#5b78c8'] }
export const ficha = {
  name: 'Torre Avalanz', center: [-100.33391, 25.64865], height_m: 167,
  height_source: 'https://www.skyscrapercenter.com/city/san-pedro-garza-garcia/buildings',
  visor: { categoria: 'Torres', quita: [[0, 0, 16], [6.4, 20.4, 3]], vista: { zoom: 16.4, rumbo: 35, inclinacion: 70 } },
}
const G = 1.5, H = 167

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(21)
  const comun = { r, detalle, piso: 4, pano: 4.4, techo: 'azotea', variacion: 0.3 }
  const lugar = (u, y, v) => { const [[x, z]] = rect(u, u, v, v, G); return [x, y, z] }
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(rect(u0, u1, v0, v1, G), y0, y1, p, techo)
  // Dos cabeceras de concreto de 9 m de grueso: anchas hasta el piso 24 y angostas arriba. Se arman por tramos convexos.
  const BAJO = 12.5, ALTO = 6.3, Y1 = 102, Y2 = 120, U = 13.15
  const tramo = (s, m0, m1, y0, y1) => f.placa([[m0, y0], [m1, y1], [-m1, y1], [-m0, y0]], 9, (v, y, w) => lugar(s * (U + 4.5) + w, y, v), 'concreto-claro')
  for (const s of [-1, 1]) {
    tramo(s, BAJO, BAJO, -1, Y1); tramo(s, BAJO, ALTO, Y1, Y2); tramo(s, ALTO, ALTO, Y2, H)
    // Mirador vertical de vidrio: sobresale medio metro y termina 6 m antes del remate.
    const a = s * (U + 8.9), b = s * (U + 9.55), v = 2.4, pl = rect(Math.min(a, b), Math.max(a, b), -v, v, G)
    if (!detalle) { f.prisma(pl, 5, 161, 'vidrio', 'azotea'); continue }
    f.prisma(pl, 5, 161, 'sombra', 'azotea')
    const [p, q] = s > 0 ? [lugar(b + 0.06, 0, -v), lugar(b + 0.06, 0, v)] : [lugar(b - 0.06, 0, v), lugar(b - 0.06, 0, -v)]
    muro(f, [p[0], p[2]], [q[0], q[2]], 5, 161, { ...comun, pano: 4.8, losa: 'metal', saliente: 0.05, canto: 0.14, sencilla: true, variacion: 0.7 })
  }
  // Tres cuerpos de vidrio. Los dos de abajo vuelan 5 m frente al concreto; el de arriba, 4 m.
  const cuerpo = (m, y0, y1) => {
    volumen(f, rect(-U - 0.1, U + 0.1, -m, m, G), y0, y1, { ...comun, techo: 'azotea' })
    caja(-U - 0.12, U + 0.12, -m - 0.02, m + 0.02, y0 - 0.5, y0, 'concreto-claro') // plafón claro
    if (detalle) for (const s of [-1, 1]) caja(-U - 0.1, U + 0.1, s * m - 0.25, s * m + 0.25, y1, y1 + 0.9, 'sombra')
  }
  cuerpo(17.4, 6, 42); cuerpo(17.4, 50, 94); cuerpo(10.4, 102, 158)
  // Núcleo oscuro en la planta baja y en los niveles abiertos.
  for (const [y0, y1, m] of [[-1, 5.5, 12], [42, 49.5, 9], [94, 101.5, 8], [158, 163, 4.5]]) caja(-U, U, -m, m, y0, y1, 'sombra', 'azotea')
  if (detalle) for (const u of [-11, -4, 4, 11]) for (const s of [-1, 1]) caja(u - 0.5, u + 0.5, s * 15 - 0.5, s * 15 + 0.5, -1, 5.5, 'concreto-claro')
  // Armaduras: tres equis por lado, con largueros. De noche se iluminan de azul.
  for (const [y0, y1, m] of [[42.4, 49.4, 11.6], [94.4, 101.4, 10.2], [158.6, 165.8, 9.9]]) for (const s of [-1, 1]) {
    const n = 3, w = 2 * U / n, g = detalle ? 0.34 : 0.45
    for (let i = 0; i < n; i++) {
      const u0 = -U + w * i, u1 = u0 + w
      f.tubo(lugar(u0, y0, s * m), lugar(u1, y1, s * m), g, 'metal', 4)
      f.tubo(lugar(u1, y0, s * m), lugar(u0, y1, s * m), g, 'metal', 4)
    }
    if (!detalle) continue
    caja(-U, U, s * m - 0.3, s * m + 0.3, y0 - 0.3, y0 + 0.3, 'metal'); caja(-U, U, s * m - 0.3, s * m + 0.3, y1 - 0.3, y1 + 0.3, 'metal')
    caja(-U, U, s * (m - 1.2) - 0.2, s * (m - 1.2) + 0.2, y0 + 0.4, y0 + 0.75, 'luz')
  }
  // Remate: visera ligera entre las cabeceras, con tramos claros.
  for (const s of [-1, 1]) {
    caja(-U, U, s * 10 - 0.8, s * 10 + 0.8, 165.8, 166.5, 'sombra')
    if (detalle) for (let i = 0; i < 9; i++) caja(-U + 0.5 + i * 2.92, -U + 2.9 + i * 2.92, s * 10 - 0.55, s * 10 + 0.55, 165.6, 166.6, 'metal')
  }
  if (detalle) { caja(-8, -2, -3, 3, 163, 165, 'metal', 'azotea'); caja(3, 9, -2.5, 2.5, 163, 164.6, 'metal', 'azotea') }
  // Cuerpo bajo de vidrio al norte.
  volumen(f, rect(-14, 26.5, 17, 23.6, G), 0, 14, { ...comun, vidrio: 'vidrio-claro', losa: 'metal', saliente: 0.1, canto: 0.3, sencilla: true })
  return f
}
