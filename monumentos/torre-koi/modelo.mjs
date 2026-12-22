// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro, rect, volumen } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#3f7fae'], 'vidrio-claro': [1, '#6fa9c9'], metal: [2, '#dfe7ea'], azotea: [3, '#b9bfc0'], piedra: [4, '#d9d6cf'], sombra: [5, '#27455c'] }
export const ficha = {
  name: 'Torre KOI', center: [-100.32195, 25.64202], height_m: 279.1,
  height_source: 'https://www.skyscrapercenter.com/building/torre-koi/13057',
  // Overture: huellas que reemplaza el modelo, por cercanía en metros.
  visor: { quita: [[0, 0, 24]], vista: { zoom: 15.7, rumbo: 118, inclinacion: 74 } },
}
const G = 5.5, H = 279.1

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(7), piso = 4.05
  const comun = { r, detalle, piso, pano: 5, techo: 'azotea' }
  // Tres volúmenes que se escalonan hacia arriba; el de abajo termina en diagonal.
  volumen(f, rect(-26.7, 26.7, -23.1, 23.1, G), 9, [96, 121, 121, 96], { ...comun, pano: 3.6, vidrio: 'vidrio-claro', losa: 'metal', saliente: 0.12, canto: 0.3, variacion: 0.45, sencilla: true })
  volumen(f, rect(-8, 25.2, -17, 21.5, G), 90, 198, { ...comun, losa: 'metal', saliente: 0.55, canto: 0.75 })
  volumen(f, rect(-13, 17, -6, 22.4, G), 90, 264, { ...comun, losa: 'metal', saliente: 0.55, canto: 0.75 })
  // Vestíbulo de piedra.
  volumen(f, rect(-28, 28, -24.4, 24.4, G), 0, 9, { ...comun, pano: 6, piso: 9, vidrio: 'piedra', variacion: 0.08 })
  // Remate: pantalla de costillas verticales alrededor del último nivel.
  const corona = rect(-13, 17, -6, 22.4, G)
  volumen(f, rect(-10.5, 14.5, -3.5, 19.9, G), 264, 270, { ...comun, pano: 6, piso: 6, vidrio: 'sombra', variacion: 0.1 })
  corona.forEach((a, i) => {
    const b = corona[(i + 1) % 4], n = detalle ? 15 : 4, ang = Math.atan2(b[1] - a[1], b[0] - a[0])
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n
      f.caja(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, detalle ? 0.9 : 3.5, 0.5, 264, H, 'metal', ang)
    }
    if (detalle) for (const y of [268.5, 273.5, H - 0.7]) f.caja((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.4, y, y + 0.7, 'metal', ang)
  })
  // Franjas verticales de balcones: hendiduras oscuras con barandal claro en la esquina sureste y al oriente.
  for (const [u, v, y0, y1, eje] of [[25.5, -11, 121, 196, 'e'], [25.5, 6, 121, 196, 'e'], [17.3, 0, 200, 262, 'e'], [17.3, 12, 200, 262, 'e'], [-4, -17.3, 124, 196, 's'], [8, -6.3, 200, 262, 's']]) {
    const w = 2.1, p = eje === 'e' ? rect(u - 0.2, u + 0.65, v - w, v + w, G) : rect(u - w, u + w, v - 0.65, v + 0.2, G)
    volumen(f, p, y0, y1, { ...comun, pano: 4.2, vidrio: 'sombra', losa: 'metal', saliente: 0.3, canto: 0.95, variacion: 0.15, techo: 'metal' })
  }
  return f
}
