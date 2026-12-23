// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#e6e6e6'], muro: [1, '#cbcac8'], sombra: [2, '#2d2f35'], ventana: [3, '#5f747f'], 'aplanado-naranja': [4, '#dc8230'], 'aplanado-verde': [5, '#2c9f90'], azotea: [6, '#cdc7bc'], 'vidrio-claro': [7, '#4fb1d6'] }
export const ficha = {
  name: 'Las Residencias', center: [-100.3466, 25.69208], height_m: 84, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-5.7, 27.4, 7], [37.7, 22.2, 7], [0.1, 0.2, 7]], vista: { zoom: 17, rumbo: 140, inclinacion: 66 } },
}
// La torre ocupa la esquina de Aguirre Pequeño (poniente) y Yuriria (norte); al sur está el edificio bajo que da a Silao.
const U = 25, V = 11.8, BASE = 15.1, PISO = 3.1, PISOS = 20, TECHO = BASE + PISO * PISOS

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(8.4, 25.3, 7)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  // Cada costado se mide de izquierda a derecha para quien lo mira desde la calle.
  const norte = (t, s) => [-t, V + s], sur = (t, s) => [t, -V - s], oeste = (t, s) => [-U - s, -t], este = (t, s) => [U + s, t]
  const hoja = (lado, t0, t1, y0, y1, p, s = 0.1, tinte = 1) => { const a = lado(t0, s), b = lado(t1, s); f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte) }
  caja(-U, U, -V, V, 5, TECHO, 'muro', 'azotea'); caja(-U + 1.5, U - 0.5, -V + 0.5, V - 1.5, -1, 5, 'sombra')
  if (detalle) for (const [lado, m] of [[norte, U], [oeste, V]]) for (let t = -m + 0.6; t <= m; t += (2 * m - 1.2) / (m > 20 ? 6 : 4)) hoja(lado, t - 0.6, t + 0.6, -1, 5, 'blanco', 0)
  hoja(sur, -U, U, -1, 5, 'muro', 0); hoja(este, -V, V, -1, 5, 'muro', 0)

  // Fachadas largas: tres módulos con muro ciego, ranura negra, muro con ventana y franja parda.
  const M = 2 * U / 3
  for (const [lado, q] of [[norte, 1], [sur, -1]]) for (let i = 0; i < 3; i++) {
    const x = (a, b) => (q > 0 ? [U - i * M - b, U - i * M - a] : [-U + i * M + a, -U + i * M + b]) // desde la esquina de Aguirre Pequeño
    hoja(lado, ...x(6.4, 7.7), BASE, TECHO - 0.8, 'sombra'); hoja(lado, ...x(14.2, 15.9), BASE, TECHO - 0.8, i === 1 ? 'sombra' : 'muro', 0.1, 0.62)
    if (detalle) for (let k = 0; k < PISOS; k++) hoja(lado, ...x(10.6, 11.7), BASE + k * PISO + 1, BASE + k * PISO + 2.3, 'ventana', 0.12)
  }
  // Fachadas cortas: columnas de ventanas pequeñas; la oriente es más ciega.
  if (detalle) for (const [lado, ts] of [[oeste, [-8.6, -6.6, -3.6, -1.5, 1.5, 3.8, 7, 9.6]], [este, [-7, -2, 3, 8]]]) for (const t of ts) for (let k = 0; k < PISOS; k++) hoja(lado, t - 0.45, t + 0.45, BASE + k * PISO + 1, BASE + k * PISO + 2.3, 'ventana', 0.12)
  // Acentos de color y piso oscuro.
  const y = (k) => BASE + k * PISO
  hoja(norte, U - 6.4, U, y(14), y(15), 'aplanado-naranja', 0.13); hoja(oeste, -V, V - 6, y(14), y(15), 'aplanado-naranja', 0.13)
  hoja(norte, -U, -U + 5, y(9), y(10), 'aplanado-naranja', 0.13); hoja(norte, U - 2 * M + 2, U - 2 * M + 7, y(3), y(4), 'aplanado-naranja', 0.09)
  hoja(sur, -U + 8, -U + 14, y(14), y(15), 'aplanado-naranja', 0.09); hoja(sur, -U + M + 8, -U + M + 14, y(1), y(2), 'aplanado-naranja', 0.09)
  hoja(oeste, -V + 1, V - 1, y(5) + 0.8, y(6) - 0.7, 'sombra', 0.11)

  // Retícula blanca: losas de cada piso y columnas.
  for (const [lado, m] of [[norte, U], [sur, U], [oeste, V], [este, V]]) {
    for (let k = 0; k <= PISOS; k += detalle ? 1 : 5) hoja(lado, -m - 0.2, m + 0.2, y(k) - (detalle ? 0.35 : 0.6), y(k) + (detalle ? 0.35 : 0.6), 'blanco', 0.2)
    // Estacionamiento: tres niveles con una rendija oscura bajo cada losa.
    for (let k = 0; k < 3; k++) { const b = 5 + k * 3.37; hoja(lado, -m, m, b + 2.3, b + 3.05, 'sombra', 0.12); hoja(lado, -m - 0.2, m + 0.2, b - 0.35, b + 0.4, 'blanco', 0.2) }
    const ts = m === U ? [-U + 0.6, ...[1, 2].flatMap((i) => [-U + i * M, -U + i * M - M / 2]), U - M / 2, U - 0.6] : [-V + 0.6, -5, 0, 5.4, V - 0.6]
    for (const t of detalle ? ts : [-m + 0.6, m - 0.6]) hoja(lado, t - 0.55, t + 0.55, 5, TECHO, 'blanco', 0.22)
  }
  // Celosías negras escalonadas en el estacionamiento.
  for (const [lado, largos, m, q] of [[norte, [30, 20, 9], U, -1], [oeste, [15, 9, 4.5], V, 1]]) largos.forEach((l, k) => { const b = 5.3 + k * 3.37; hoja(lado, ...(q < 0 ? [-m - 0.2, -m + l] : [m - l, m + 0.2]), b, b + 2.9, 'sombra', 0.75, 1.25) })
  if (detalle) for (const k of [1, 2]) { const t = -V + 2.6, b = 5.6 + k * 3.37; f.prisma(L.pl(-U - 1.3, -U, -t - 1.1, -t + 1.1), b, b + 2.6, 'aplanado-verde'); hoja(oeste, t - 0.75, t + 0.75, b + 0.4, b + 2.2, 'sombra', 1.32) }

  // Azotea: pretil, terrazas verde agua, losa blanca volada al poniente y caseta naranja.
  for (const [a, b, c, d] of [[-U, U, V - 0.3, V], [-U, U, -V, -V + 0.3], [U - 0.3, U, -V, V], [-U, -U + 0.3, -V, V]]) caja(a, b, c, d, TECHO, TECHO + 1.3, 'blanco')
  caja(-13, 12, -8, 7.5, TECHO, TECHO + 4.1, 'aplanado-verde', 'azotea'); caja(-3, 5, -4, 2, TECHO + 4.1, 84, 'aplanado-naranja', 'azotea')
  caja(-U - 0.9, -U + 8.5, -V + 1.5, V - 0.5, TECHO + 3.2, TECHO + 3.8, 'blanco', 'azotea')
  if (detalle) for (const u of [-U + 1.2, -U + 7.5]) for (const v of [-8.5, -2.5, 3.5, 9.5]) caja(u - 0.2, u + 0.2, v - 0.2, v + 0.2, TECHO, TECHO + 3.2, 'sombra')

  // Edificio bajo de Silao: dos cuerpos, alberca en la azotea del oriente.
  const S = lugar(-0.2, 0.4, 4.2), bajo = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(S.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const pared = (a, b, y0, y1, p) => f.cara([S.at(a[0], y0, a[1]), S.at(b[0], y0, b[1]), S.at(b[0], y1, b[1]), S.at(a[0], y1, a[1])], p)
  bajo(-19.3, 1, -13, 13.4, -1, 13, 'blanco', 'azotea'); bajo(3, 19.3, -13, 10.6, -1, 10.5, 'blanco', 'azotea'); bajo(1, 3, -9, 10.6, -1, 10, 'sombra', 'azotea')
  for (const [a, b, h] of [[-18.3, 0.4, 13], [3.6, 18.7, 10.5]]) pared([a, -13.1], [b, -13.1], 1, h - 0.6, 'muro')
  for (let k = 0; k < (detalle ? 4 : 0); k++) for (let j = 0; j < 6; j++) { const v = 11.6 - j * 4.4; pared([-19.4, v + 0.5], [-19.4, v - 0.5], 1.4 + k * 3, 3 + k * 3, 'ventana') }
  for (const [a, b, c, d, h] of [[-19.3, 1, -13, -12.7, 13], [-19.3, -19, -12.7, 13.4, 13], [3, 19.3, -13, -12.7, 10.5], [19, 19.3, -12.7, 10.6, 10.5]]) bajo(a, b, c, d, h, h + 1, 'blanco')
  f.cara(S.pl(6.5, 17, -11, -5.5).map(([x, z]) => [x, 10.6, z]), 'vidrio-claro')
  // Anexo de un piso alto al oriente de la torre.
  const T = lugar(47.2, 18.7, 7.8); f.prisma(T.pl(-13.6, 13.6, -12, 11.6), -1, 6.5, 'muro', 'azotea')
  return f
}
