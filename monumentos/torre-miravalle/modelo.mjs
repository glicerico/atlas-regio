// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#e4ddcf'], blanco: [1, '#eeeae1'], ventana: [2, '#33444b'], azotea: [3, '#c6c0b4'], lamina: [4, '#85898c'], sombra: [5, '#34383a'], vidrio: [6, '#3b5560'] }
const H = 91.5
export const ficha = {
  name: 'Torre Miravalle', center: [-100.36394, 25.67408], height_m: H, height_source: ESTIMADA,
  visor: { categoria: 'Torres', estimada: true, lista: false, iluminado: false, quita: [[0, 0, 15]], vista: { zoom: 17, rumbo: 32, inclinacion: 66 } },
}
// Dos placas de departamentos corridas entre sí, una al sur y otra al norte, con un núcleo gris más alto en medio.
const PISO = 3.5, PIE = 6

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(23), L = lugar(0, 0, 2.6)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte)
  /** Fachada de tres tramos apenas curva: s = -1 mira al sur, s = 1 al norte; `v` es el plano del frente y `fondo` el del vidrio. */
  const fachada = (s, u0, u1, v, pisos) => {
    const cur = [0.9, 0, 0, 0.9], esq = [0, 1, 2, 3].map((i) => [u0 + (u1 - u0) * i / 3, v - s * cur[i]]), q = s < 0 ? esq : [...esq].reverse(), alto = PIE + pisos * PISO
    for (let i = 0; i < 3; i++) {
      const [a, b] = [q[i], q[i + 1]], d = (p, w) => [p[0], p[1] - s * w]
      if (detalle) for (let k = 0; k < pisos; k++) pano(d(a, 0.55), d(b, 0.55), PIE + k * PISO, PIE + (k + 1) * PISO, 'ventana', 0.75 + 0.5 * r())
      else pano(d(a, 0.55), d(b, 0.55), PIE, alto, 'ventana')
      const n = detalle ? pisos : Math.ceil(pisos / 3), h = pisos * PISO / n
      for (let k = 0; k <= n; k++) { // antepechos blancos corridos
        const y = PIE + k * h, y1 = Math.min(alto + 0.9, y + (detalle ? 1.35 : 3.6))
        pano(a, b, y, y1, 'blanco')
        if (detalle) { f.cara([L.at(...at(a, y1)), L.at(...at(b, y1)), L.at(...at(d(b, 0.55), y1)), L.at(...at(d(a, 0.55), y1))], 'blanco', 0.95); f.cara([L.at(...at(d(a, 0.55), y)), L.at(...at(d(b, 0.55), y)), L.at(...at(b, y)), L.at(...at(a, y))], 'blanco', 0.6) }
      }
    }
    for (let i = 0; i < 4; i++) { // machones de arriba a abajo
      const [u, w] = esq[i], m = i === 0 || i === 3 ? 0.9 : 0.65, c = i === 0 ? u + m : i === 3 ? u - m : u
      caja(c - m, c + m, s < 0 ? w - 0.25 : w - 0.9, s < 0 ? w + 0.9 : w + 0.25, -5, alto + 0.9, 'blanco')
    }
  }
  const at = ([u, v], y) => [u, y, v]

  // Placa sur: 21 niveles de ventana corrida, último piso remetido y losa volada.
  const S = [-22.4, 13.4, -15.7, 0], N = [-13.7, 21.9, 4, 14.8]
  const placa = ([u0, u1, v0, v1], s, pisos, losa) => {
    const alto = PIE + pisos * PISO, [w0, w1] = s < 0 ? [v0 + 1.5, v1] : [v0, v1 - 1.5]
    caja(u0, u0 + 0.8, w0 - 0.6 * (s < 0), w1 + 0.6 * (s > 0), -5, losa - 0.7, 'aplanado'); caja(u1 - 0.8, u1, w0 - 0.6 * (s < 0), w1 + 0.6 * (s > 0), -5, alto + 0.9, 'aplanado')
    caja(u0 + 0.8, u1 - 0.8, s < 0 ? v0 + 4 : v0, s < 0 ? v1 : v1 - 4, -5, PIE, 'sombra', null) // planta baja abierta
    f.cara(L.pl(u0 + 0.8, u1 - 0.8, w0, w1).map(([x, z]) => [x, PIE, z]).reverse(), 'blanco', 0.7)
    fachada(s, u0, u1, s < 0 ? v0 : v1, pisos)
    f.cara(L.pl(u0, u1, w0, w1).map(([x, z]) => [x, alto + 0.4, z]), 'azotea')
    caja(u0 + 0.8, u1 - 1.6, s < 0 ? v0 + 3.6 : v0, s < 0 ? v1 : v1 - 3.6, alto + 0.4, losa - 0.7, 'vidrio', null)
    const g = L.pl(u0 - 0.3, u1 + 0.5, s < 0 ? v0 - 0.4 : v0, s < 0 ? v1 : v1 + 0.4); f.prisma(g, losa - 0.7, losa, 'blanco', 'azotea')
  }
  placa(S, -1, 21, 83.5)
  placa(N, 1, 22, 88.4)
  // Costados que cierran hacia el núcleo, y el muro norte de la placa sur donde queda libre.
  caja(S[0], N[0], -0.8, 0, -5, 82.8, 'aplanado'); caja(S[1], N[1], N[2], N[2] + 0.8, -5, 88.4, 'aplanado')
  // Núcleo de elevadores: caja gris de lámina, con aletas claras a los lados.
  caja(-13.2, 20.4, -0.6, 4.2, -5, H - 0.4, 'lamina', 'azotea')
  caja(-13.5, 20.7, -0.9, 4.5, H - 0.4, H, 'lamina', 'azotea')
  caja(20.4, 21.9, 0.4, 4.2, -5, 89.6, 'aplanado')
  // Ventanitas de servicio en el muro poniente.
  if (detalle) for (let k = 0; k < 21; k++) { const y = PIE + k * PISO + 1.2; pano([S[0] - 0.05, -2.4], [S[0] - 0.05, -3.7], y, y + 0.9, 'sombra') }
  else pano([S[0] - 0.05, -2.8], [S[0] - 0.05, -3.4], PIE, 79, 'sombra')
  pano([N[0] - 0.05, 9.6], [N[0] - 0.05, 9.1], PIE, 87, 'sombra')
  // Vestíbulo de cristal y equipos en la azotea.
  if (detalle) {
    pano([-8, S[2] + 2.5], [11, S[2] + 2.5], 0, PIE - 0.8, 'vidrio')
    for (const [u, v, a, b, h] of [[-14, -4, 3, 2, 1.2], [4, -3.5, 5, 2.4, 1.5], [9.5, -4.2, 2.4, 2.4, 1.1]]) caja(u - a / 2, u + a / 2, v - b / 2, v + b / 2, 83.5, 83.5 + h, 'lamina')
  }
  return f
}
