// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, solido, tapa } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { aplanado: [0, '#b7b3aa'], 'aplanado-gris': [1, '#96938c'], ventana: [2, '#5f7683'], 'vidrio-oscuro': [3, '#3b4852'], 'vidrio-claro': [4, '#a7bcbd'], azotea: [5, '#bdb7ab'], 'azotea-deck': [6, '#a98f74'], 'vidrio-alberca': [7, '#3f8fb5'] }
export const ficha = {
  name: 'Las Fridas', center: [-100.37685, 25.67107], height_m: 113.4,
  height_source: 'https://skyscraperpage.com/b107399',
  visor: { categoria: 'Torres', alias: ['Torre Las Fridas'], lista: false, iluminado: false, quita: [[-6, 2, 13], [11, 2, 13]], vista: { zoom: 17.1, rumbo: 335, inclinacion: 66 } },
}
// Dos torres unidas abajo y por un puente en lo alto. Plantas y remates medidos en foto aérea; pisos contados en fotos.
const O = lugar(-20.5, 4.5, -21), E = lugar(1.2, 13.2, -7.3) // poniente y oriente: u a lo largo del frente sur, v hacia el fondo
const TERRAZA = 9, UNION = 49, PISO = 3.4, H = 113.4

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(5), paso = detalle ? 1 : 4
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
  }
  const caja = (L, u0, u1, v0, v1, y0, y1, panel = 'aplanado', techo = 'azotea', t = 1) => solido(f, L.pl(u0, u1, v0, v1), y0, y1, panel, techo, t)
  /** Columna de ventanas en el frente (v) entre u0 y u1; `atras` la pone en la cara norte. */
  const ventanas = (L, u0, u1, v, y0, y1, atras = false) => {
    const [a, b] = atras ? [L.pt(u1, v), L.pt(u0, v)] : [L.pt(u0, v), L.pt(u1, v)]
    if (!detalle) return liso(a, b, y0 + 0.8, y1 - 0.8, 'ventana', 0.12)
    for (let y = y0; y < y1 - 1; y += PISO) liso(a, b, y + 1.05, y + 2.75, 'ventana', 0.08, 0.75 + 0.5 * r())
  }
  /** Columna de balcones: hueco oscuro, losa clara y barandal de cristal. */
  const balcones = (L, u0, u1, v, y0, y1, fondo = 1.5) => {
    const p = (u, w) => L.pt(u, w), sale = v - fondo
    liso(p(u0, v), p(u1, v), y0, y1, 'vidrio-oscuro', 0.06)
    for (let y = y0; y < y1 - 1; y += PISO * paso) {
      if (!detalle) { liso(p(u0, sale), p(u1, sale), y, y + 4, 'aplanado'); f.cara([p(u0, v), p(u0, sale), p(u1, sale), p(u1, v)].map(([x, z]) => [x, y + 4, z]), 'azotea'); continue }
      liso(p(u0 + 0.3, v), p(u1 - 0.3, v), y + 0.3, y + 2.7, 'ventana', 0.1, 0.7 + 0.5 * r())
      liso(p(u0, sale), p(u1, sale), y - 0.1, y + 0.35, 'aplanado'); liso(p(u0, sale), p(u1, sale), y + 0.35, y + 1.35, 'vidrio-claro')
      for (const [a, b] of [[p(u1, sale), p(u1, v)], [p(u0, v), p(u0, sale)]]) liso(a, b, y - 0.1, y + 1.35, 'vidrio-claro', 0, 0.9)
      f.cara([p(u0, sale), p(u1, sale), p(u1, v), p(u0, v)].map(([x, z]) => [x, y + 0.36, z]), 'azotea', 0.9)
      f.cara([p(u0, v), p(u1, v), p(u1, sale), p(u0, sale)].map(([x, z]) => [x, y - 0.1, z]), 'aplanado', 0.6)
    }
  }
  const pisosEn = (y0, y1) => y0 + Math.floor((y1 - y0) / PISO) * PISO

  // Estacionamiento y terraza con alberca al suroriente.
  solido(f, P([[-30, 4], [-19, -4], [4, -7], [9.5, -19.5], [27, -18], [24.8, 14], [4, 17], [-14, 10]]), -1, TERRAZA, 'aplanado', 'azotea-deck', 0.97)
  tapa(f, P([[14, -18.6], [19.4, -18], [17, 5], [11.7, 4.6]]), TERRAZA + 0.12, 'vidrio-alberca')
  if (detalle) for (const q of [[[22.4, -17], [26, -16.6], [25, -8], [21.6, -8.4]], [[18.6, 4], [24, 4.4], [23.6, 8], [18.2, 7.6]]]) solido(f, P(q), TERRAZA, TERRAZA + 1, 'aplanado', 'azotea', 1)

  // Vestíbulo de doble altura y bloque que une las dos torres, levemente cóncavo hacia el sur.
  const lazo = [O.pt(8, 0.6), O.pt(16.8, 0.4), E.pt(0.2, 0.4), E.pt(7, 0.2), E.pt(7, 15), E.pt(0, 16), O.pt(16.8, 16), O.pt(8, 16)]
  solido(f, lazo, -1, UNION, 'aplanado', 'azotea')
  const [l0, l1, l2] = [O.pt(10, 0.5), O.pt(16.8, 0.4), E.pt(0.2, 0.4)]
  const frente = [[O.pt(16.2, 0.4), O.pt(13.4, 0.4)], [l2, l1]]
  for (let y = TERRAZA + 6; y < UNION - 1; y += PISO * (detalle ? 1 : 3)) {
    const alto = detalle ? 1.7 : 6
    for (const [t0, t1] of [[0.04, 0.36], [0.42, 0.58], [0.64, 0.96]]) { const q = (t) => [l1[0] + (l2[0] - l1[0]) * t, l1[1] + (l2[1] - l1[1]) * t]; liso(q(t0), q(t1), y + 1, y + 1 + alto, 'ventana', 0.08, 0.75 + 0.5 * r()) }
  }
  if (detalle) { liso(l0, l1, UNION, UNION + 1.1, 'vidrio-claro'); liso(l1, l2, UNION, UNION + 1.1, 'vidrio-claro'); liso(l2, E.pt(6.8, 0.2), UNION, UNION + 1.1, 'vidrio-claro') }

  // Torre poniente: muro ciego de dos paños al poniente, columnas de balcones y pantalla central que asoma arriba.
  const w0 = TERRAZA + 6, wt = 107.6
  solido(f, [O.pt(0, 0), O.pt(16.6, 0), O.pt(16.6, 16.5), O.pt(1.6, 17.6), O.pt(-1.3, 12)], -1, wt, 'aplanado', 'azotea')
  caja(O, 9.4, 11.4, -1.6, 22.8, -1, 111.6, 'aplanado-gris'); caja(O, 11.4, 13, 3, 22.8, -1, 111, 'aplanado-gris')
  ventanas(O, 0.5, 2.6, 0, w0, pisosEn(w0, wt)); balcones(O, 3.2, 9, 0, w0, pisosEn(w0, wt)); balcones(O, 11.7, 14.4, 0, UNION, UNION + PISO * 17); ventanas(O, 14.7, 16.3, 0, w0, pisosEn(w0, wt))
  balcones(O, 11.7, 14.4, 0, w0, UNION - 1)

  // Torre oriente: cuerpo bajo más ancho y un remate de siete pisos remetido.
  const corte = UNION + PISO * 11, et = 109.4
  caja(E, 6, 22.6, 0, 16.5, -1, corte); caja(E, 0, 6, 0.3, 15.5, -1, 106.2); caja(E, 6, 20.4, 2.4, 15.5, corte, et)
  caja(E, 7, 9.2, -1.8, 16.5, -1, corte + 2.4, 'aplanado-gris'); caja(E, 9.4, 11.6, 0.8, 16, corte - 2, H, 'aplanado-gris'); caja(E, 11.6, 15.4, 14, 23.5, -1, H - 0.6, 'aplanado-gris')
  ventanas(E, 0.5, 2.4, 0.3, w0, pisosEn(w0, 106)); balcones(E, 2.7, 6.7, 0.3, w0, pisosEn(w0, 106), 1.3)
  balcones(E, 9.6, 14.6, 0, w0, UNION + PISO * 11 - 0.5, 1.6); ventanas(E, 15.4, 18.6, 0, w0, corte - 1)
  if (detalle) balcones(E, 14.8, 19.2, 0, w0, UNION + PISO * 2 - 1, 0.9)
  balcones(E, 12, 18.2, 2.4, corte + 0.3, corte + 0.3 + PISO * 6, 1.6); ventanas(E, 18.6, 20.1, 2.4, corte, corte + PISO * 6)
  caja(E, 12, 20.4, 0.8, 3, et - 0.9, et, 'aplanado')

  // Puente en lo alto entre las torres; deja un gran vano debajo.
  const y0 = 84.5, y1 = 89.8
  solido(f, [O.pt(16.4, 1.6), O.pt(18.8, 3), E.pt(0.2, 1.4), E.pt(0.2, 9), O.pt(16.4, 9)], y0, y1, 'aplanado', 'azotea')
  for (const [a, b] of [[O.pt(16.4, 1.6), O.pt(18.8, 3)], [O.pt(18.8, 3), E.pt(0.2, 1.4)]]) { liso(a, b, y0 + 1.9, y0 + 4, 'ventana', 0.08); if (detalle) liso(a, b, y1, y1 + 1.1, 'vidrio-claro') }

  // Testeros con ventanitas y cara norte sencilla.
  if (detalle) {
    for (let y = w0; y < corte - 2; y += PISO) for (const v of [5, 10.5]) liso(E.pt(22.6, v), E.pt(22.6, v + 1.2), y + 1.5, y + 2.2, 'ventana', 0.07)
    for (let y = UNION; y < 103; y += PISO) liso(O.pt(16.6, 6), O.pt(16.6, 7), y + 1.5, y + 2.2, 'ventana', 0.07)
    for (let y = w0; y < 104; y += PISO) liso(O.pt(-0.9, 7.5), O.pt(-0.65, 6), y + 1.5, y + 2.1, 'ventana', 0.12)
  }
  ventanas(O, 3, 7.2, 17.3, w0, pisosEn(w0, wt), true); ventanas(O, 13.4, 16, 16.8, w0, pisosEn(w0, wt), true)
  ventanas(E, 1, 5, 15.5, w0, pisosEn(w0, 105), true); ventanas(E, 8, 11, 16.5, w0, corte - 1, true); ventanas(E, 17, 21, 16.5, w0, corte - 1, true); ventanas(E, 16, 19.6, 15.5, corte, corte + PISO * 6, true)
  // Pretiles.
  if (detalle) for (const [L, u0, u1, v0, v1, y] of [[O, 0, 9.4, 0, 16.5, wt], [O, 13, 16.6, 0, 16.5, wt], [E, 12, 20.4, 2.4, 15.5, et]]) { liso(L.pt(u0, v0), L.pt(u1, v0), y, y + 1, 'aplanado'); liso(L.pt(u1, v0), L.pt(u0, v0), y, y + 1, 'aplanado', -0.25, 0.9) }
  return f
}
