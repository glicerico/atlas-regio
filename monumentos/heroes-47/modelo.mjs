// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#dcd6c8'], 'muro-ocre': [1, '#c18a42'], ventana: [2, '#56646b'], piedra: [3, '#454346'], 'muro-terracota': [4, '#ab5f38'], blanco: [5, '#e9e6de'], azotea: [6, '#a5a199'], sombra: [7, '#303235'] }
// Posición ajustada con tres fotos aéreas y la altura de satélite (error cercano a 3 m). Altura: 27 niveles medidos contra la torre vecina.
export const ficha = {
  name: 'Héroes 47', center: [-100.299851, 25.67361], height_m: 93, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, alias: ['Torre Héroes 47'], estimada: true, iluminado: false, quita: [[26, -1.8, 5]], vista: { zoom: 16.8, rumbo: 125, inclinacion: 66 } },
}
// El frente (-v) mira al poniente, a la calle Héroes del 47; u corre hacia el sur.
const L = lugar(-8.76, 18.1, 97), OCRE = 'muro-ocre', TERRA = 'muro-terracota'
const U = 33.8, V = 21.8, B = 21.5, NF = 19, PISO = 3.305, T = B + NF * PISO, R = 90, D = 20.4

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const pano = (k, a, b, d, y0, y1, p, t = 1) => { // k: lado local hacia el que mira (O frente, E fondo, N izquierda, S derecha); d: plano
    const [q, r] = { O: [[a, d], [b, d]], N: [[d, b], [d, a]], E: [[b, d], [a, d]], S: [[d, a], [d, b]] }[k]
    f.cara([L.at(q[0], y0, q[1]), L.at(r[0], y0, r[1]), L.at(r[0], y1, r[1]), L.at(q[0], y1, q[1])], p, t)
  }
  // Columna de ventanas: una por piso en el detallado, una franja continua en el ligero.
  const ventanas = (k, a, b, d, j0, j1, y = 0.8, h = 1.9, p = 'ventana') => {
    if (!detalle) { pano(k, a, b, d, B + j0 * PISO + 0.6, B + j1 * PISO - 0.6, p, 1.15); return }
    for (let j = j0; j < j1; j++) pano(k, a, b, d, B + j * PISO + y, B + j * PISO + y + h, p)
  }
  // Columna de balcones: fondo de vidrio con losa y antepecho claros por piso.
  const balcones = (k, a, b, d, s, j0, j1) => {
    pano(k, a, b, d, B + j0 * PISO, B + j1 * PISO, 'ventana', 0.9)
    if (detalle) for (let j = j0; j < j1; j++) { pano(k, a, b, d + s * 0.25, B + j * PISO - 0.1, B + j * PISO + 0.35, 'blanco'); pano(k, a, b, d + s * 0.12, B + (j + 1) * PISO - 0.75, B + (j + 1) * PISO - 0.1, 'aplanado') }
  }

  // Torre de departamentos sobre columnas.
  caja(0, U, 0, V, B, T, 'aplanado', 'azotea'); f.cara([L.at(0, B, V), L.at(U, B, V), L.at(U, B, 0), L.at(0, B, 0)], 'sombra')
  // Frente poniente.
  pano('O', 7.35, 12.9, -0.12, B, T, OCRE); pano('O', 20.8, 26.5, -0.12, B, T, OCRE); pano('O', 15.1, 18.5, -0.16, B, T, 'piedra')
  balcones('O', 12.9, 15.1, -0.1, -1, 0, NF); balcones('O', 18.5, 20.8, -0.1, -1, 0, NF)
  ventanas('O', 9.6, 10.6, -0.2, 0, NF); ventanas('O', 23, 24.1, -0.2, 0, NF)
  pano('O', 6, 7.35, -0.14, B, T - 4 * PISO, 'piedra'); pano('O', 26.5, 27.8, -0.14, B, T - 4 * PISO, 'piedra')
  for (const [a, b] of [[4.5, 6], [27.8, 29.3]]) { ventanas('O', a, b, -0.1, NF - 4, NF); balcones('O', a, b, -0.1, -1, 0, NF - 4) }
  // Costados norte y sur, iguales: ranura oscura, ventanas angostas y banda oscura cuatro pisos abajo del remate.
  for (const [k, d, s] of [['N', 0, -1], ['S', U, 1]]) {
    pano(k, 11, 12.6, d + s * 0.1, B, T - 4 * PISO, 'piedra'); pano(k, 5.6, 8.6, d + s * 0.1, T - 4 * PISO, T, 'sombra')
    pano(k, 1.2, 18.4, d + s * 0.2, T - 4 * PISO - 0.7, T - 4 * PISO + 0.7, 'piedra')
    ventanas(k, 2.1, 3, d + s * 0.12, 0, NF); ventanas(k, 8.8, 9.6, d + s * 0.12, 0, NF)
    if (detalle) { ventanas(k, 12.6, 13.3, d + s * 0.12, 0, NF - 4); ventanas(k, 16.4, 17, d + s * 0.12, 0, NF - 4, 1.5, 0.6); ventanas(k, 5.6, 6.2, d + s * 0.12, 0, NF - 4, 1.5, 0.6) }
  }
  // Fondo oriente.
  caja(17.7, 20.7, V - 0.5, V + 0.9, D - 0.5, R, 'piedra'); pano('E', 14.6, 17.7, V + 0.15, B, T, 'ventana'); pano('E', 12.6, 14.6, V + 0.2, B, R, 'piedra'); pano('E', 20.7, 23.2, V + 0.2, B, T, 'piedra')
  if (detalle) for (let j = 1; j <= NF; j++) pano('E', 14.6, 17.7, V + 0.25, B + j * PISO - 0.3, B + j * PISO + 0.2, 'piedra')
  balcones('E', 9.6, 12.6, V + 0.1, 1, 0, NF); balcones('E', 23.2, 26.2, V + 0.1, 1, 0, NF)
  for (const a of [2.6, 5.6, 28.4, 31]) ventanas('E', a, a + 1.1, V + 0.12, 0, NF)

  // Terraza en la azotea: vidrio atrás, esquinas del oriente abiertas y losa superior.
  caja(0.35, U - 0.35, 1.2, 13.4, T, 88.6, 'ventana', null); caja(0, 4.5, 0, 1.4, T, 88.6, 'aplanado', null); caja(29.5, U, 0, 1.4, T, 88.6, 'aplanado', null)
  caja(0, U, 0, V, 88.6, R, 'aplanado', 'azotea'); f.cara([L.at(0, 88.6, V), L.at(U, 88.6, V), L.at(U, 88.6, 0), L.at(0, 88.6, 0)], 'aplanado', 0.8)
  caja(0, 0.3, 13.4, V, T, 86.2, 'aplanado'); caja(U - 0.3, U, 13.4, V, T, 86.2, 'aplanado'); caja(0.3, 12.6, V - 0.3, V, T, 86.2, 'aplanado'); caja(20.7, U - 0.3, V - 0.3, V, T, 86.2, 'aplanado')
  caja(12.2, 21.4, 14, V - 0.5, T, 93, 'azotea'); caja(26.5, 30, 5, 8, R, 91.8, 'azotea')
  // Marco claro del remate, salido hacia la calle.
  caja(4.4, 29.6, -0.95, 0.02, 88.9, 90.9, 'blanco'); caja(4.4, 29.6, -0.95, 0.02, T, 86.3, 'blanco'); f.cara([L.at(4.4, T, 0), L.at(29.6, T, 0), L.at(29.6, T, -0.95), L.at(4.4, T, -0.95)], 'aplanado', 0.7)
  pano('O', 7.6, 26, 1.1, 86.3, 88.9, 'sombra'); for (const u of [12.3, 20.8]) caja(u, u + 0.7, -0.7, 0, 86.3, 88.9, 'aplanado', null)

  // Estacionamiento de seis niveles: fondo en sombra y pretiles claros.
  const P0 = -0.6, P1 = 34.4, W = 28
  caja(P0 + 0.6, P1 - 0.6, 0, W - 0.6, -1, D - 0.6, 'sombra', 'azotea'); caja(P0, 4.4, -0.5, 8, -1, D + 0.4, 'piedra', 'azotea')
  for (let j = 1; j <= 6; j++) {
    const y = j * 3.3 - 0.6
    pano('N', 8, W, P0, y, y + 1.3, 'aplanado'); pano('S', -0.5, W, P1, y, y + 1.3, 'aplanado'); pano('E', P0, P1, W, y, y + 1.3, 'aplanado')
    if (j === 6) { pano('S', 8, W, P0 + 0.25, D - 0.6, y + 1.3, 'aplanado'); pano('N', 0, W, P1 - 0.25, D - 0.6, y + 1.3, 'aplanado'); pano('O', P0, P1, W - 0.25, D - 0.6, y + 1.3, 'aplanado') }
  }
  pano('N', 8, W, P0, -1, 1.7, 'aplanado'); pano('S', -0.5, W, P1, -1, 1.7, 'aplanado'); pano('E', P0, P1, W, -1, 1.7, 'aplanado')
  if (detalle) for (const u of [P0, 8, 16.6, 25.4, P1 - 0.7]) caja(u, u + 0.7, W - 0.7, W - 0.02, -1, D - 0.6, 'aplanado', null)
  if (detalle) for (const v of [14.5, 21]) for (const u of [P0 + 0.02, P1 - 0.62]) caja(u, u + 0.6, v, v + 0.7, -1, D - 0.6, 'aplanado', null)
  caja(11, 23, 6, V - 1, D - 0.6, B, 'sombra', null) // núcleo bajo la torre
  for (const u of detalle ? [0.4, 7.6, 16.4, 25.6, 32.4] : [0.4, 32.4]) { caja(u, u + 1, 0.3, 1.3, D - 2.4, B, 'aplanado', null); if (detalle) caja(u, u + 1, V - 1.4, V - 0.4, D - 0.6, B, 'aplanado', null) }

  // Basamento hacia la calle: caja metálica con el nombre, sobre tres pisos de ventanas en marcos terracota.
  const F0 = -9.9, X0 = 4.4, X1 = 33.9
  caja(X0, X1, F0 + 0.7, 0, 2.6, 12, 'piedra', null); caja(X0, X1, F0 + 5, 0, -1, 2.6, 'sombra', null)
  pano('O', X0, X1, F0, 12, D, 'piedra', 1.08); pano('N', F0, 0, X0, 12, D, 'piedra'); pano('S', F0, 0, X1, 11, D, 'azotea', 1.12); pano('S', F0 + 0.7, 0, X1 + 0.1, -1, 11, 'blanco')
  f.cara([L.at(X0, 12, F0 + 0.7), L.at(X1, 12, F0 + 0.7), L.at(X1, 12, F0), L.at(X0, 12, F0)], 'sombra')
  f.cara([L.at(X0, D - 2.4, F0), L.at(X1, D - 2.4, F0), L.at(X1, D - 2.4, 0), L.at(X0, D - 2.4, 0)], 'azotea', 0.8)
  caja(X0, X0 + 1.9, F0 + 0.02, 0, D - 2.4, D - 0.02, 'piedra', 'azotea'); caja(26, X1 - 0.02, F0 + 0.02, 0, D - 2.4, D - 0.02, 'piedra', 'azotea'); caja(X0 + 1.9, 26, F0 + 0.02, F0 + 0.4, D - 2.4, D - 0.02, 'piedra')
  for (const [a, b, vs] of [[4.5, 7.5, [5.2]], [9.4, 15.4, [10, 13]], [18.1, 24.2, [18.65, 21.7]], [26.7, 32.7, [27.3, 30.4]]]) {
    caja(a, b, F0 + 0.25, F0 + 0.8, 2.6, 12, TERRA, null)
    for (const u of vs) { pano('O', u, u + 1.7, F0 + 0.17, 3.2, 11.7, 'ventana', 0.8); if (detalle) for (let j = 0; j < 3; j++) pano('O', u, u + 1.7, F0 + 0.1, 3 + j * 3, 3.4 + j * 3, 'blanco') }
  }
  caja(X0, X1, F0 + 0.2, F0 + 0.9, 2.2, 2.9, TERRA)
  if (detalle) for (const u of [4.5, 20.6, 29.2]) caja(u, u + 0.7, F0 + 0.3, F0 + 1, -1, 2.2, TERRA, null)
  // Escalera exterior en la esquina norte, con losas claras.
  caja(1, 3.4, F0 + 1.6, -2.4, -1, 12.3, TERRA, null); caja(3.4, X0, F0 + 2, -0.5, -1, 12.3, 'sombra', null); caja(1, 3.4, -7.4, -4.6, 12.6, 15, TERRA, 'azotea')
  for (const y of detalle ? [2.5, 6, 9.3, 12.3] : [6, 12.3]) caja(-0.3, X0, F0 + 0.3, -0.5, y, y + 0.35, 'blanco', 'azotea')

  // Nombre en letras de bloque.
  if (detalle) {
    const g = 0.24, h = 1.6, letras = { H: [[0, 0, g, 1], [1 - g, 0, 1, 1], [g, 0.43, 1 - g, 0.58]], E: [[0, 0, g, 1], [g, 0, 0.9, 0.15], [g, 0.43, 0.8, 0.58], [g, 0.85, 0.9, 1]], R: [[0, 0, g, 1], [g, 0.85, 1, 1], [1 - g, 0.4, 1, 0.85], [g, 0.4, 1 - g, 0.55], [0.55, 0, 0.55 + g, 0.4]], O: [[0, 0, g, 1], [1 - g, 0, 1, 1], [g, 0, 1 - g, 0.15], [g, 0.85, 1 - g, 1]], S: [[0, 0, 1, 0.15], [1 - g, 0.15, 1, 0.43], [0, 0.43, 1, 0.58], [0, 0.58, g, 0.85], [0, 0.85, 1, 1]], 4: [[0, 0.4, g, 1], [1 - g, 0, 1, 1], [g, 0.4, 1 - g, 0.55]], 7: [[0, 0.85, 1, 1], [1 - g, 0, 1, 0.85]] }
    const escribe = (texto, u, y, e) => [...texto].forEach((c, i) => { for (const [a, b, m, n] of letras[c]) pano('O', u + (i * 1.45 + a) * e, u + (i * 1.45 + m) * e, F0 - 0.08, y + b * h * e, y + n * h * e, 'blanco', 1.1) })
    escribe('HEROES', 23.4, 15.3, 1); pano('O', 25.2, 25.6, F0 - 0.08, 17.1, 17.35, 'blanco', 1.1); escribe('47', 32.05, 17, 0.5)
  }
  return f
}
