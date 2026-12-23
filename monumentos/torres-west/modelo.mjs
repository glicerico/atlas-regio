// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#3e4049'], blanco: [1, '#e2e0da'], ventana: [2, '#4a666c'], metal: [3, '#8f8a83'], concreto: [4, '#b9b2a7'], azotea: [5, '#c8c4bb'], 'vidrio-claro': [6, '#5fb4cc'], 'aplanado-verde': [7, '#7f9a5c'] }
export const ficha = {
  name: 'Torres West', center: [-100.44228, 25.65975], height_m: 97, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-5.7, 26.4, 13], [5.5, -25.4, 13], [-37.1, -10.7, 6]], vista: { zoom: 16.9, rumbo: 118, inclinacion: 66 } },
}
// Dos torres iguales de 24 pisos sobre un basamento de estacionamiento. En cada una: u hacia el sur, v hacia el oriente; el frente ve a Alfonso Reyes.
const G = 76.8, TORRES = [[-5.7, 26.4], [5.5, -25.4]], U = 18, V = 14.35, CUBIERTA = 5.5, Y0 = 10, PISO = 3.5, PISOS = 23, TECHO = 92.3

export function construir(detalle) {
  const f = new Forma(PANELES), pisos = detalle ? PISOS : 6, alto = PISO * PISOS / pisos
  for (const [e, n] of TORRES) {
    const L = lugar(e, n, G)
    const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
    /** Rectángulo sobre un costado: `lado` da el punto local a `t` metros del centro y `s` metros hacia afuera. */
    const lamina = (lado, t0, t1, y0, y1, panel, s = 0.12, tinte = 1) => {
      const a = lado(t0, s), b = lado(t1, s); f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], panel, tinte)
    }
    const oeste = (t, s) => [t, -V - s], este = (t, s) => [-t, V + s], norte = (t, s) => [-U - s, -t], sur = (t, s) => [U + s, t]
    caja(-U, U, -V, V, 0, TECHO, 'blanco', 'azotea')
    // Cabeceras norte y sur: dos muros oscuros y, entre ellos, cuatro columnas de ventanas.
    for (const [lado, m] of [[norte, 1], [sur, -1]]) {
      const x = (a, b) => (m > 0 ? [a, b] : [-b, -a])
      lamina(lado, ...x(-V, -8.7), 0, TECHO + 0.6, 'lamina', 0.35); lamina(lado, ...x(-2.9, -1.5), Y0, Y0 + PISOS * PISO, 'metal', 0.1)
      for (const [t0, t1] of detalle ? [[-8.6, -7.2], [-5.8, -3], [-1.4, 1.4], [2.8, 5.2]] : [[-8.4, 5]]) for (let k = 0; k < pisos; k++) lamina(lado, ...x(t0, t1), Y0 + k * alto + (detalle ? 1 : 2.6), Y0 + (k + 1) * alto - 0.25, 'ventana', detalle ? 0.14 : 0.05)
      if (detalle) for (let k = 0; k < PISOS; k += 1) lamina(lado, ...x(8, 8.9), Y0 + k * PISO + 1.2, Y0 + k * PISO + 2.7, 'ventana', 0.5)
    }
    // Esquinas del frente: el muro oscuro da vuelta y enmarca la terraza alta.
    for (const [u0, u1] of [[-U - 0.35, -U + 1], [U - 1, U + 0.35]]) caja(u0, u1, -V - 0.6, -5.4, 0, 95.5, 'lamina')
    caja(-U + 1, U - 1, -V - 0.6, -5.4, 94.6, 95.5, 'lamina'); caja(-U + 1, U - 1, -7, -5.4, TECHO, 94.6, 'metal')
    for (const [u0, u1] of [[-U - 0.35, -U + 0.6], [U - 0.6, U + 0.35]]) caja(u0, u1, 8.7, V + 0.4, 0, TECHO + 0.6, 'lamina')
    // Frente y espalda: balcones blancos corridos, partidos por franjas oscuras.
    const libre = Y0 + (PISOS - 1) * PISO
    for (const [lado, sale] of [[oeste, 1], [este, 0]]) {
      const tramos = [[-16.6, -5.6], [-3.4, 3.4], [5.6, 16.6]]
      for (const t of [-4.5, 4.5]) lamina(lado, t - 1, t + 1, CUBIERTA, sale ? libre : TECHO, 'lamina', 0.3)
      for (let k = 0; k < pisos; k++) {
        const y = Y0 + k * alto
        for (const [t0, t1] of tramos) {
          const c = (t0 + t1) / 2
          for (const [a, b] of detalle && t1 - t0 > 8 ? [[t0 + 0.4, c - 0.5], [c + 0.5, t1 - 0.4]] : [[t0 + 0.4, t1 - 0.4]]) lamina(lado, a, b, y + (detalle ? 0.4 : 2.6), y + alto - 0.4, 'ventana', 0.1)
          if (!detalle) continue
          const s = sale ? 1.3 : 0.7, a = lado(t0, s), b = lado(t1, s), a0 = lado(t0, 0), b0 = lado(t1, 0)
          lamina(lado, t0, t1, y - 0.3, y + 0.85, 'blanco', s)
          f.cara([L.at(...[a[0], y + 0.85, a[1]]), L.at(b[0], y + 0.85, b[1]), L.at(b0[0], y + 0.85, b0[1]), L.at(a0[0], y + 0.85, a0[1])], 'blanco', 0.85)
          f.cara([L.at(a0[0], y - 0.3, a0[1]), L.at(b0[0], y - 0.3, b0[1]), L.at(b[0], y - 0.3, b[1]), L.at(a[0], y - 0.3, a[1])], 'blanco', 0.6)
        }
      }
      lamina(lado, -16.6, 16.6, CUBIERTA, Y0 - 0.8, 'ventana', 0.08, 0.8)
    }
    if (detalle) for (const t of [-11, -5.5, 0, 5.5, 11]) caja(t - 0.3, t + 0.3, -V - 0.5, -V + 0.1, TECHO, 94.6, 'lamina')
    // Caseta blanca de elevadores y equipos sobre la azotea.
    caja(-U + 0.2, -6, -6, 7, TECHO, 97, 'blanco', 'azotea'); caja(-4, 9, -3, 8, TECHO, 94.4, 'metal', 'azotea')
  }
  // Basamento con estacionamiento, alberca y jardín al poniente.
  const M = lugar(-0.1, 0.5, G), bas = (u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  const suelo = (u0, u1, v0, v1, panel) => f.cara(M.pl(u0, u1, v0, v1).map(([x, z]) => [x, CUBIERTA + 0.1, z]), panel)
  bas(-57, 48, -47, 16, -4, CUBIERTA, 'concreto', 'azotea')
  suelo(-41, -14, -26, -18.5, 'vidrio-claro'); suelo(6, 36, -33, -18, 'aplanado-verde'); suelo(-42, -8, -42.5, -34, 'aplanado-verde')
  if (detalle) {
    for (let i = 0; i < 5; i++) { const v = -38 + i * 11, a = M.at(-57.1, 2.6, v + 8), b = M.at(-57.1, 2.6, v); f.cara([a, b, [b[0], 3.7, b[2]], [a[0], 3.7, a[2]]], 'lamina') }
    for (const [u0, u1, v0, v1] of [[-57, 48, -47, -46.7], [-57, -56.7, -46.7, 16], [47.7, 48, -46.7, 16]]) bas(u0, u1, v0, v1, CUBIERTA, CUBIERTA + 1, 'concreto')
  }
  return f
}
