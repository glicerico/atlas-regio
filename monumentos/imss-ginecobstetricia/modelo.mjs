// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#e0cfac'], ladrillo: [1, '#96472f'], concreto: [2, '#6d5546'], ventana: [3, '#48525a'], blanco: [4, '#e9e4d6'], azotea: [5, '#a8a298'], oscuro: [6, '#3c3a38'], 'aplanado-claro': [7, '#e8dfc9'] }
export const ficha = {
  name: 'Hospital de Ginecobstetricia No. 23 del IMSS', center: [-100.2973, 25.6699], height_m: 45, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, alias: ['UMAE 23', 'Hospital de Gineco 23', 'Hospital Dr. Ignacio Morones Prieto'], estimada: true, iluminado: false, quita: [[-3.1, -0.6, 14], [14, -28.3, 9]], vista: { zoom: 17.2, rumbo: -52, inclinacion: 66 } },
}
// u corre hacia el oriente-norte y v hacia el norte-poniente desde la esquina sur del cuerpo corto.
const L = lugar(-15, -34.7, -23.5), PISO = 3.55, BASE = 9, PISOS = 9, TECHO = BASE + PISOS * PISO + 0.9

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const pano = (k, a, b, d, y0, y1, p, t = 1) => { // k: lado hacia el que mira; d: plano; a < b sobre el otro eje
    const [q, r] = { S: [[a, d], [b, d]], O: [[d, b], [d, a]], N: [[b, d], [a, d]], E: [[d, a], [d, b]] }[k]
    f.cara([L.at(q[0], y0, q[1]), L.at(r[0], y0, r[1]), L.at(r[0], y1, r[1]), L.at(q[0], y1, q[1])], p, t)
  }
  // Cuerpos en L: ventanería corrida al fondo y muros ciegos en las cabeceras.
  caja(0.6, 17.4, 0.9, 13, -1, TECHO - 1.2, 'ventana', 'azotea'); caja(0.6, 57.9, 21.9, 40.8, -1, TECHO - 1.2, 'ventana', 'azotea')
  // Cabeceras: dos muros con una ranura de ventanas a medio fondo.
  const cabecera = (u0, u1, tramos) => { for (const [a, b] of tramos) caja(u0, u1, a, b, -1, TECHO, 'aplanado') }
  cabecera(0, 1.6, [[0, 3], [4.75, 12.5], [23.2, 29.4], [31.8, 41.7]]); cabecera(16.2, 17.8, [[0, 3], [4.75, 12.5]]); cabecera(57, 58.6, [[21, 29.4], [31.8, 41.7]])
  for (const [k, d, a, b] of [['O', 0.55, 3, 4.75], ['O', 0.55, 29.4, 31.8], ['E', 17.45, 3, 4.75], ['E', 57.95, 29.4, 31.8]]) for (let i = 0; i <= PISOS; i += detalle ? 1 : 10) pano(k, a, b, d, BASE + i * PISO - (i ? 1.1 : 9.5), BASE + i * PISO + 0.35, 'aplanado-claro')
  if (detalle) for (const [a, b] of [[6.2, 7.6], [8, 9.4]]) pano('E', a, b, 17.86, TECHO - 3.6, TECHO - 2.3, 'ventana')

  // Fachadas de celdas: antepechos claros, losas cafés y parteluces verticales.
  const celdas = (k, a, b, d, bahias, y0 = BASE) => {
    const s = k === 'S' ? -1 : 1, w = (b - a) / bahias, n = Math.round((TECHO - 0.9 - y0) / PISO)
    const tira = (d0, d1, y, y1, p) => { caja(a, b, Math.min(d0, d1), Math.max(d0, d1), y, y1, p) }
    for (let i = 0; i < n; i++) {
      const y = y0 + i * PISO
      if (detalle) { tira(d + s * 0.1, d + s * 1.05, y - 0.28, y, 'concreto'); tira(d + s * 0.2, d + s * 0.75, y + 0.12, y + 2, 'aplanado-claro') } else pano(k, a, b, d + s * 0.8, y - 0.1, y + 1.9, 'aplanado-claro')
    }
    tira(d - s * 0.5, d + s * 0.9, TECHO - 1.5, TECHO, 'aplanado-claro')
    for (let i = 0; i <= bahias; i += detalle ? 1 : 2) { const c = a + i * w; if (detalle) caja(c - 0.14, c + 0.14, Math.min(d, d + s * 1.15), Math.max(d, d + s * 1.15), y0 - 0.3, TECHO - 0.7, 'concreto'); else pano(k, c - 0.18, c + 0.18, d + s * 1, y0 - 0.3, TECHO - 0.7, 'concreto') }
  }
  celdas('S', 2.6, 14.6, 0.9, 3); celdas('S', 18.6, 56.6, 21.9, 10); celdas('N', 2, 56.6, 40.8, 14, BASE - PISO)
  for (const [a, b] of [[0, 2.5], [14.7, 17.8]]) caja(a, b, 0, 1.4, -1, TECHO, 'aplanado')
  caja(56.7, 58.6, 21, 22.4, -1, TECHO, 'aplanado'); caja(56.7, 58.6, 40.4, 41.7, -1, TECHO, 'aplanado'); caja(0, 1.9, 40.4, 41.7, -1, TECHO, 'aplanado')

  // Zócalo de los dos primeros niveles.
  pano('S', 17.8, 56.7, 21.6, -1, 4.6, 'ladrillo'); pano('N', 1.9, 56.7, 41, -1, 4.6, 'ladrillo'); pano('S', 17.8, 56.7, 21.6, 7.6, BASE - 0.2, 'aplanado')
  if (detalle) for (let u = 4; u < 55; u += 7.6) pano('N', u, u + 4.4, 41.06, 1, 3, 'ventana')
  // Núcleo de ladrillo, un nivel más alto, con ranura de ventanas de la escalera.
  caja(1.4, 16.8, 13.4, 30.5, -1, 45, 'ladrillo', 'azotea')
  caja(2, 16.9, 12.4, 13.5, -1, TECHO - 0.6, 'oscuro'); caja(1.2, 2.4, 22.5, 23.3, -1, TECHO, 'oscuro')
  caja(1.1, 1.5, 17, 17.5, -1, 45, 'concreto'); caja(1.1, 1.5, 18.5, 19, -1, 45, 'concreto')
  if (detalle) for (let y = 1; y < 43; y += PISO / 2) { pano('O', 16.4, 17, 1.36, y, y + 0.85, 'aplanado-claro'); pano('O', 17.5, 18.5, 1.36, y + 0.9, y + 1.75, 'aplanado-claro') } else pano('O', 17.5, 18.5, 1.36, 0, 43, 'aplanado-claro', 0.8)

  // Letras de la cabecera poniente.
  const letra = (v, trazos) => { for (const [a, b, y0, y1] of trazos) pano('O', v + a, v + b, -0.12, TECHO - 5 + y0, TECHO - 5 + y1, 'oscuro') }
  const S = [[0, 1.1, 0, 0.4], [0, 1.1, 1.5, 1.9], [0, 1.1, 3, 3.4], [0, 0.35, 0.4, 1.5], [0.75, 1.1, 1.9, 3]]
  if (detalle) { letra(10.4, [[0, 0.35, 0, 3.4]]); letra(8.4, [[0, 0.32, 0, 3.4], [1.28, 1.6, 0, 3.4], [0.32, 1.28, 2.6, 3.4], [0.64, 0.96, 1.2, 2.6]]); letra(6.9, S); letra(5.4, S) }

  // Azotea: cuartos de máquinas y tanques.
  caja(6, 12, 24, 29, 45 - 0.4, 45, 'azotea'); caja(24, 34, 27, 35, TECHO - 1.3, TECHO + 1.4, 'aplanado', 'azotea'); if (detalle) { caja(42, 47, 29, 34, TECHO - 1.3, TECHO + 0.9, 'aplanado', 'azotea'); caja(4, 9, 4, 9, TECHO - 1.3, TECHO + 0.7, 'aplanado', 'azotea') }

  // Cuerpo bajo de ladrillo hacia Constitución.
  const B = P([[-20.4, -22.3], [-24.2, -24], [-8.4, -57.1], [43.4, -34.8], [32.4, -11.4], [46.5, -5.4], [42.8, 3.5], [-3.7, -15.9], [1.2, -27], [-15, -34.7]])
  solido(f, B, -1, 8.6, 'ladrillo', null); solido(f, B, 8.6, 9.8, 'blanco', null); solido(f, B, 8.8, 9.2, 'azotea')
  const Q = lugar(-8.4, -57.1, -23.29), tramo = (a, b, y0, y1, p) => f.cara([Q.at(a, y0, -0.12), Q.at(b, y0, -0.12), Q.at(b, y1, -0.12), Q.at(a, y1, -0.12)], p)
  tramo(33, 42, 0, 7.6, 'aplanado-claro'); tramo(24, 31, 0, 3.4, 'oscuro')
  for (let u = 3; u < 22; u += detalle ? 4 : 19) for (const y of detalle ? [1.2, 5.2] : [3.2]) tramo(u, u + (detalle ? 2.6 : 18), y, y + 1.6, 'ventana')
  if (detalle) f.prisma(Q.pl(23, 32, -4, 0), 3.4, 4, 'blanco')
  return f
}
