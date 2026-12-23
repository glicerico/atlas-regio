// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar, solido } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#86a9c4'], 'vidrio-bronce': [1, '#5a4d42'], 'metal-bronce': [2, '#977850'], blanco: [3, '#e4e3de'], sombra: [4, '#33383c'], oscuro: [5, '#35312e'], azotea: [6, '#d3cec2'], metal: [7, '#8c8781'] }
export const ficha = {
  name: 'Torre Malva', center: [-100.32244, 25.64538], height_m: 135,
  height_source: 'https://www.skyscrapercenter.com/building/torre-malva/42199',
  visor: { categoria: 'Torres', lista: false, iluminado: false, alias: ['Distrito Armida'], quita: [[-0.4, -0.4, 14], [47.8, 14.5, 14]], vista: { zoom: 16.7, rumbo: 232, inclinacion: 66 } },
}
const H = 135, ZOCALO = 8.7, PODIO = 36.8, BASE = 40.6, TOPE = 130.2, PISOS = 21

export function construir(detalle) {
  // u corre hacia el sureste y v hacia el noreste, desde el centro de la torre; la avenida Lázaro Cárdenas queda en -v.
  const f = new Forma(PANELES), r = azar(135), L = lugar(-6.2, 12.2, 34.7)
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  const lados = (p, y0, y1, o) => p.forEach((a, i) => muro(f, a, p[(i + 1) % p.length], y0, y1, { r, detalle, sencilla: true, variacion: 0.12, ...o }))
  // Base blanca de estacionamientos: charolas de altura desigual sobre un fondo oscuro.
  const P = [-21.5, 18, -22.5, 21.5], charolas = detalle ? [[8.7, 12.6], [13.3, 15.6], [16.6, 17.6], [18.7, 21.6], [22.3, 24], [25.1, 26.1], [27.1, 29.6], [30.4, 32.2], [33.2, 36.8]] : [[8.7, 15], [17, 21.6], [23.6, 29], [31, 36.8]]
  caja(P[0] + 4, P[1] - 1, P[2] + 5, P[3] - 1, -6, ZOCALO, 'sombra', null)
  caja(P[0] + 0.9, P[1] - 0.9, P[2] + 0.9, P[3] - 0.9, ZOCALO, PODIO - 1, 'sombra', null)
  for (const [i, [a, b]] of charolas.entries()) caja(P[0] - (i % 3) * 0.15, P[1] + (i % 2) * 0.2, P[2] - (i % 2) * 0.2, P[3], a, b, 'blanco', i === charolas.length - 1 ? 'azotea' : 'blanco')
  // Torre de oficinas: prisma de vidrio que sube más allá de la azotea.
  const A = 14.15, B = 19.6, planta = L.pl(-A, A, -B, B)
  caja(-A + 0.8, A - 0.8, -B + 0.8, B - 0.8, PODIO, BASE, 'sombra', null)
  lados(planta, BASE, TOPE, { vidrio: 'vidrio', losa: detalle ? 'metal' : null, piso: (TOPE - BASE) / PISOS, pano: 4.8, canto: 0.2, saliente: 0.05 })
  lados(planta, TOPE, H, { vidrio: 'vidrio', piso: 6, pano: 4.8 })
  f.cara([...planta].reverse().map(([x, z]) => [x, BASE, z]), 'sombra')
  const hueco = L.pl(-A + 3.6, A - 3.6, -B + 3.6, B - 3.6) // marco ancho y patio hundido con equipos
  planta.forEach((a, i) => { const j = (i + 1) % 4, b = planta[j], c = hueco[i], d = hueco[j]; f.cara([[a[0], H, a[1]], [b[0], H, b[1]], [d[0], H, d[1]], [c[0], H, c[1]]], 'blanco'); f.cara([[d[0], TOPE - 3, d[1]], [c[0], TOPE - 3, c[1]], [c[0], H, c[1]], [d[0], H, d[1]]], 'blanco', 0.8) })
  f.cara(hueco.map(([x, z]) => [x, TOPE - 3, z]), 'azotea', 0.8)
  caja(-6, 5, -9, 8, TOPE - 3, 133.6, 'blanco', 'azotea')
  if (detalle) { caja(-12, -6, B - 0.2, B + 0.25, 131.2, 133.3, 'blanco'); caja(A - 0.2, A + 0.25, 7, 17, 131.2, 133.3, 'blanco') } // letreros
  // Edificio oscuro del norte: aletas verticales a la calle, pérgola en la azotea y zócalo blanco volado.
  const N = [-22.5, 13, 36, 64.5]
  caja(N[0], 21, 23, 67, -6, 5.4, 'sombra', null); caja(N[0] - 0.4, 23, 23, 68.6, 5.4, 6.4, 'blanco'); caja(N[0] + 0.5, 20, 24, 66, 6.4, 9, 'sombra', null); caja(N[0] - 0.4, 23, 23, 68.6, 9, 11.8, 'blanco', 'azotea')
  caja(N[0], N[1], N[2], N[3], 11.8, 26, 'oscuro'); caja(N[1] + 0.6, N[1] + 1, N[2], N[3] + 1.6, 12.4, 28.4, 'sombra')
  if (detalle) for (let i = 0; i < 17; i++) { const u = N[0] + 0.4 + i * 2.15; caja(u, u + 0.3, N[3] - 0.1, N[3] + 1.5, 11.8, 27.3, 'oscuro'); caja(u, u + 0.3, N[2] - 0.6, N[3], 26, 27.3, 'metal') }
  else caja(N[0], N[1], N[2], N[3] + 1.4, 26, 27.3, 'oscuro', 'metal')
  if (detalle) { caja(3, 11.5, N[3] + 1.5, N[3] + 1.75, 22.6, 24.2, 'blanco'); caja(N[1] + 1, N[1] + 1.2, 52, 62, 22.6, 24.2, 'blanco') }
  // Comercios de dos niveles y techo blanco con tragaluces.
  caja(18, 39, -17.5, 18, -6, 9.6, 'vidrio-bronce', null); caja(17.8, 39.5, -18, 18.5, 9.6, 13, 'blanco', 'azotea')
  caja(41, 74, 21.5, 48, -6, 12.5, 'metal', null); caja(40.6, 74.4, 21.1, 48.4, 12.5, 17, 'blanco', 'blanco')
  if (detalle) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) f.cara(L.pl(46 + i * 4.4, 48 + i * 4.4, 25 + j * 5, 27 + j * 5).map(([x, z]) => [x, 17.12, z]), 'sombra')
  // Hotel curvo: franjas de bronce en cada piso y paneles alternados sobre vidrio oscuro.
  const fuera = [[51, 69], [69, 69], [86, 68.6], [97, 65.6], [106, 60.4], [114, 52]], dentro = [[102, 42], [95, 47], [81, 52], [51, 52]]
  const contorno = (s) => [...dentro.map(([u, v], i) => [u + (i ? 0 : s), v - s]), [51 - s, 52 - s], [51 - s, 69 + s], ...fuera.slice(1).map(([u, v], i) => [u + s * [0, 0.2, 0.5, 0.7, 1][i], v + s * [1, 1, 0.9, 0.7, 0.2][i]])].filter((p, i) => i !== 3)
  const enSuelo = (s) => contorno(s).map(([u, v]) => L.pt(u, v)).reverse(), q = enSuelo(0), orden = q.reduce((t, [x, z], i) => { const [a, b] = q[(i + 1) % q.length]; return t + x * b - a * z }, 0) < 0
  const plano = (s) => (orden ? enSuelo(s) : enSuelo(s).reverse())
  solido(f, plano(-1.2), -6, 5.4, 'vidrio-bronce', null); solido(f, plano(1.6), 5.4, 6.4, 'blanco'); solido(f, plano(-0.6), 6.4, 10.8, 'vidrio-bronce', null)
  caja(52, 84, 68.4, 71.4, 5.4, 11.2, 'blanco')
  const cuerpo = plano(0), PI = detalle ? 6 : 1, alto = 24 / PI
  solido(f, cuerpo, 10.8, 34.8, 'vidrio-bronce', 'azotea')
  for (let k = 0; k <= PI; k++) solido(f, plano(detalle ? 0.8 : 0.5), 10.8 + k * alto - 0.2, 10.8 + k * alto + 0.35, 'metal-bronce', k === PI ? 'azotea' : 'metal-bronce')
  if (detalle) cuerpo.forEach((a, i) => { // paneles de malla, corridos medio módulo de un piso a otro
    const b = cuerpo[(i + 1) % cuerpo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 5.6)), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = 0.35
    for (let k = 0; k < PI; k++) for (let j = 0; j < n; j++) {
      const t = (j + (k % 2 ? 0.1 : 0.5)) * l / n, p = (x, y) => [a[0] + d[0] * x - d[1] * s, y, a[1] + d[1] * x + d[0] * s], y = 10.8 + k * alto + 0.35
      f.cara([p(t, y), p(t + l / n * 0.38, y), p(t + l / n * 0.38, y + alto - 0.55), p(t, y + alto - 0.55)], 'metal-bronce', 0.62)
    }
  })
  caja(57, 88, 55, 63, 34.8, 39, 'blanco', 'azotea')
  // Pérgola de acero sobre la entrada.
  if (detalle) { caja(35.4, 36.4, 57.5, 58.5, 0, 13.4, 'oscuro', null); for (const v of [50, 58, 66]) caja(21, 50, v - 0.3, v + 0.3, 13.4, 14.2, 'oscuro'); for (let i = 0; i < 7; i++) caja(22 + i * 4.4, 22.5 + i * 4.4, 50, 66, 13.5, 14.1, 'oscuro') }
  else caja(21, 50, 50, 66, 13.5, 14.1, 'oscuro')
  return f
}
