// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro, volumen } from '../fachada.mjs'
import { P, franja, solido, vanos } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#4f8a92'], 'vidrio-claro': [1, '#8fb9bb'], metal: [2, '#e3eae9'], blanco: [3, '#eceae5'], azotea: [4, '#b7bab8'], sombra: [5, '#2b4147'], piedra: [6, '#cfcac0'] }
export const ficha = {
  name: 'Torres Obispado (T.Op)', center: [-100.34663, 25.67151], height_m: 305.3,
  height_source: 'https://www.skyscrapercenter.com/city/monterrey/buildings',
  visor: { quita: [[0, 0, 44], [12.5, -26.5, 18], [-18, 34, 16]], vista: { zoom: 15.6, rumbo: 215, inclinacion: 76 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(31)
  // Base de comercios y estacionamiento.
  const base = P([[27.2, -50.7], [47.6, 32.2], [0.1, 43], [-2.1, 44.9], [-27.7, 51.2], [-34.5, 23.9], [-49.9, -31.8]])
  solido(f, base, -4, 32, 'piedra', 'azotea')
  base.forEach((a, i) => { const b = base[(i + 1) % base.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 10) for (let y = 2; y < 30; y += 7) vanos(f, a, b, Math.max(2, Math.round(l / 8)), y, 6.6, 4.4, 'sombra') })
  // Torre 1: prisma de vidrio con remate inclinado, más alto al norponiente.
  const t = P([[24.7, -48.1], [33.3, -12.8], [0.4, -4.9], [-8.2, -40.2]]), y = [283.3, 294.3, 305.3, 294.3]
  t.forEach((a, i) => muro(f, a, t[(i + 1) % 4], 0, y[i], { r, detalle, piso: 4.4, pano: 3.6, y1b: y[(i + 1) % 4], losa: 'vidrio-claro', saliente: 0.08, canto: 0.45, variacion: 0.4, sencilla: true }))
  f.cara(t.map(([x, z], i) => [x, y[i] - 5, z]), 'azotea')
  t.forEach((a, i) => { const b = t[(i + 1) % 4]; f.cara([[b[0], y[(i + 1) % 4] - 5, b[1]], [a[0], y[i] - 5, a[1]], [a[0], y[i], a[1]], [b[0], y[(i + 1) % 4], b[1]]], 'metal') })
  // Diagonales claras que suben en zigzag por las cuatro caras.
  t.forEach((a, i) => { const b = t[(i + 1) % 4]; [38, 92, 146, 200, 246].forEach((h, k) => { const s = (k + i) % 2 ? [h + 20, h] : [h, h + 20]; franja(f, a, b, ...s, 2.2, 'metal', 0.3) }) })
  // Remate claro.
  t.forEach((a, i) => franja(f, a, t[(i + 1) % 4], y[i] - 11, y[(i + 1) % 4] - 11, 11, 'vidrio-claro', 0.22))
  // Torre 2: departamentos blancos con balcones.
  volumen(f, P([[-27.7, 51.2], [-34.5, 23.9], [-8.9, 17.6], [-2.1, 44.9]]), 32, 156, { r, detalle, piso: 3.3, pano: 3.4, losa: 'blanco', saliente: 0.8, canto: 1.15, variacion: 0.4, techo: 'azotea' })
  if (detalle) for (const [a, b] of [[t[0], t[1]]]) vanos(f, a, b, 1, 268, 14, 7, 'metal', { s: 0.35 })
  return f
}
