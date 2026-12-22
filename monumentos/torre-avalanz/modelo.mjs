// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro, rect, volumen } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#24405f'], concreto: [1, '#ebe6dc'], metal: [2, '#c8ced0'], azotea: [3, '#a9aba8'], sombra: [4, '#1c2c3d'] }
export const ficha = {
  name: 'Torre Avalanz', center: [-100.33391, 25.64865], height_m: 167,
  height_source: 'https://www.skyscrapercenter.com/city/san-pedro-garza-garcia/buildings',
  visor: { quita: [[0, 0, 16]], vista: { zoom: 16.2, rumbo: 35, inclinacion: 72 } },
}
const G = 1.5, H = 167

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(21)
  const comun = { r, detalle, piso: 3.9, pano: 2.5, techo: 'azotea', variacion: 0.5 }
  const lugar = (u, y, v) => { const [[x, z]] = rect(u, u, v, v, G); return [x, y, z] }
  // Dos pantallas de concreto, anchas abajo y angostas arriba.
  const perfil = [[12.5, 0], [12.5, 116], [7.4, 136], [7.4, H], [-7.4, H], [-7.4, 136], [-12.5, 116], [-12.5, 0]]
  for (const s of [-1, 1]) {
    // Antihorario visto desde +u: v crece hacia el norte.
    f.placa(perfil.map(([v, y]) => [v, y]), 4.4, (v, y, w) => lugar(s * 20.05 + w, y, v), 'concreto')
    if (!detalle) {
      f.placa([[1.7, 6], [1.7, 160], [-1.7, 160], [-1.7, 6]], 0.5, (v, y, w) => lugar(s * 22.35 + w, y, v), 'vidrio')
      continue
    }
    // Juntas del colado y franja vertical de ventanas en cada cabecera.
    for (let y = 12; y < 163; y += 6) {
      const m = y < 116 ? 12.5 : y > 136 ? 7.4 : 12.5 - 5.1 * (y - 116) / 20
      f.placa([[m, y], [m, y + 0.22], [-m, y + 0.22], [-m, y]], 0.12, (v, yy, w) => lugar(s * 22.28 + w, yy, v), 'metal')
    }
    const [a, b] = s > 0 ? [lugar(22.6, 0, -1.7), lugar(22.6, 0, 1.7)] : [lugar(-22.6, 0, 1.7), lugar(-22.6, 0, -1.7)]
    muro(f, [a[0], a[2]], [b[0], b[2]], 6, 160, { ...comun, pano: 3.4, losa: 'sombra', saliente: 0.1, canto: 0.5, variacion: 0.9 })
  }
  // Tres cuerpos de vidrio separados por niveles abiertos.
  const cuerpo = (m, y0, y1, u = 17.9) => volumen(f, rect(-u, u, -m, m, G), y0, y1, { ...comun, losa: 'sombra', saliente: 0.06, canto: 0.35 })
  cuerpo(13.6, 6, 57); cuerpo(14.6, 64, 111); cuerpo(9.6, 118, 159)
  for (const [y0, y1, m] of [[0, 6, 11], [57, 64, 8], [111, 118, 7], [159, 162, 6]])
    volumen(f, rect(-17.9, 17.9, -m, m, G), y0, y1, { ...comun, piso: 7, pano: 9, vidrio: 'sombra', variacion: 0.1 })
  // Armaduras en equis de los niveles abiertos.
  for (const [y0, y1, m] of [[57, 64, 11.5], [111, 118, 9]]) for (const s of [-1, 1]) {
    const n = 5
    for (let i = 0; i < n; i++) {
      const u0 = -17.5 + 35 * i / n, u1 = -17.5 + 35 * (i + 1) / n
      f.tubo(lugar(u0, y0, s * m), lugar(u1, y1, s * m), 0.42, 'concreto', 4)
      f.tubo(lugar(u1, y0, s * m), lugar(u0, y1, s * m), 0.42, 'concreto', 4)
    }
  }
  // Marco ligero del remate.
  for (const s of [-1, 1]) {
    f.tubo(lugar(-18, 163.5, s * 9), lugar(18, 163.5, s * 9), 0.45, 'metal', 4)
    if (detalle) for (let i = 0; i <= 8; i++) f.tubo(lugar(-17 + 34 * i / 8, 159, s * 9), lugar(-17 + 34 * i / 8, 163.5, s * 9), 0.18, 'metal', 3)
  }
  return f
}
