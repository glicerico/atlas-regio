// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, vano } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { ladrillo: [0, '#58585d'], ventana: [1, '#8f9a9c'], vidrio: [2, '#5d6c72'], sombra: [3, '#2a2a2d'], azotea: [4, '#a9a59e'], metal: [5, '#7b7d80'], 'vidrio-claro': [6, '#7fa7ae'] }
export const ficha = {
  name: 'Residencias Condotec', center: [-100.29085, 25.64814], height_m: 90,
  height_source: 'https://skyscraperpage.com/b118622/monterrey-nuevo-leon/residencias-condotec',
  visor: { categoria: 'Torres', alias: ['Condotec', 'Torre Condotec'], lista: false, iluminado: false, quita: [[-0.4, -0.4, 13]], vista: { zoom: 16.9, rumbo: -44, inclinacion: 68 } },
}
// Prisma forrado de azulejo blanco y negro. 90 m publicados al punto más alto; el pretil y los pisos se midieron en una foto aérea.
const H = 87, [A, B, C, D] = P([[-6.4, -21.8], [21.8, -6.7], [5.8, 21.3], [-22.7, 5.6]])
// Lugar de las ventanas a lo largo de cada cara, leído en la foto; se repite cada cuatro pisos.
const SUR = [[0.06, 0.135, 0.21, 0.405, 0.525, 0.78, 0.955], [0.095, 0.21, 0.405, 0.585, 0.78, 0.91], [0.06, 0.135, 0.25, 0.44, 0.52, 0.58, 0.74, 0.91], [0.06, 0.135, 0.25, 0.41, 0.52, 0.585, 0.74, 0.95]]
const ORIENTE = [[0.14, 0.31, 0.5, 0.74, 0.87], [0.14, 0.26, 0.36, 0.55, 0.74, 0.88], [0.18, 0.28, 0.37, 0.52, 0.7, 0.92], [0.1, 0.18, 0.36, 0.51, 0.7, 0.8, 0.92]]

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(17), L = Math.hypot(B[0] - A[0], B[1] - A[1])
  f.prisma([A, B, C, D], -1, H, 'ladrillo', null); f.cara([A, B, C, D].map(([x, z]) => [x, H - 1.1, z]), 'azotea')
  for (const [a, b] of [[B, A], [C, B], [D, C], [A, D]]) f.cara([[a[0], H - 1.1, a[1]], [b[0], H - 1.1, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], 'ladrillo', 0.8)
  const giro = Math.atan2(B[1] - A[1], B[0] - A[0])
  f.caja(-0.9, 0.3, 11, 8, H - 1.1, 90, 'metal', giro, 'azotea'); if (detalle) f.caja(8.4, 4.6, 4, 3, H - 1.1, 88, 'metal', giro, 'azotea')
  const caras = [[A, B, SUR, 0], [B, C, ORIENTE, 0], [C, D, SUR, 1], [D, A, ORIENTE, 2]]
  for (const [a, b, patron, salto] of caras) {
    // 14 pisos de departamentos: ventanas altas y angostas que se recorren de un piso a otro.
    for (let k = 0; k < 14; k++) patron[(k + 3 + salto) % 4].forEach((t, i) => {
      if (!detalle && (i + k) % 3) return
      const y = 82.2 - k * 3.42, w = detalle ? 1.15 : 1.9
      if (detalle) vano(f, a, b, L * t, y - 0.15, w + 0.3, 2.9, 'sombra', { s: 0.06 })
      vano(f, a, b, L * t + 0.08, y, w, 2.6, r() < 0.42 ? 'ventana' : 'vidrio', { tinte: 0.85 + 0.3 * r() })
    })
    // Piso de amenidades: ventanas de doble altura al sur y un ventanal corrido hacia Garza Sada.
    if (a === B) {
      vano(f, a, b, L * 0.24, 30.6, L * 0.3 + 0.8, 4.4, 'sombra', { s: 0.06 }); vano(f, a, b, L * 0.24, 31, L * 0.3, 3.7, 'vidrio-claro')
      vano(f, a, b, L * 0.71, 30.6, L * 0.52 + 0.8, 4.4, 'sombra', { s: 0.06 }); vano(f, a, b, L * 0.71, 31, L * 0.52, 3.7, 'vidrio-claro')
      if (detalle) for (const t of [0.56, 0.86]) vano(f, a, b, L * t, 30.6, 0.7, 4.4, 'ladrillo', { s: 0.2, tinte: 1.4 })
    } else for (const t of detalle ? [0.06, 0.26, 0.35, 0.47, 0.55, 0.65, 0.81, 0.93] : [0.26, 0.47, 0.65, 0.93]) vano(f, a, b, L * t, 30.6, detalle ? 1.2 : 1.8, 4.4, 'vidrio')
    // Estacionamiento: celosías escalonadas en ocho niveles.
    for (let k = 0; k < (detalle ? 8 : 3); k++) for (const t of patron[(k * 3 + salto) % 4]) {
      const y = detalle ? 27 - k * 3.2 : 24 - k * 8
      if (!detalle) { vano(f, a, b, L * t, y, 1.1, 4, 'sombra', { tinte: 1.5 }); continue }
      vano(f, a, b, L * t - 0.3, y + 1.35, 0.8, 1.35, 'sombra', { tinte: 1.7 }); vano(f, a, b, L * t + 0.3, y, 0.8, 1.35, 'sombra', { tinte: 1.7 })
    }
  }
  // Acceso y locales al pie, del lado de la avenida.
  vano(f, B, C, L * 0.68, 0, L * 0.56, 3.4, 'sombra', { s: 0.1 }); vano(f, B, C, L * 0.68, 0.1, L * 0.5, 2.9, 'vidrio', { s: 0.2 })
  return f
}
