// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, franja, lugar, solido, tapa, vano } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { blanco: [0, '#ebe8e2'], oscuro: [1, '#55555a'], ventana: [2, '#8d989c'], vidrio: [3, '#5b8089'], aplanado: [4, '#7a2f38'], azotea: [5, '#bdb8ad'], metal: [6, '#6d737b'], luz: [7, '#f2f0ea'] }
export const ficha = {
  name: 'Fiesta Inn Monterrey Tecnológico', center: [-100.2928, 25.6548], height_m: 75, height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['Fiesta Inn Tec', 'Paseo Tec'], lista: false, estimada: true, iluminado: false, quita: [[2.2, 3.3, 12], [-6.2, 35.7, 8]], vista: { zoom: 17.2, rumbo: 150, inclinacion: 66 } },
}
// Alturas medidas sobre la foto del hotel, con la cámara deducida del contorno real; 18 niveles de unos 3.5 m.
const TOPE = 69.5, PISO = 3.5, ROJO = 29.5, VUELO = 14.8

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(29)
  // u corre a lo largo de la torre, de nororiente a surponiente; v, de la calle hacia adentro.
  const T = lugar(7.2, 31.5, 125.6), planta = [[0, 0.6], [18, 2.2], [36, 0.8], [50.9, 2], [48.4, 24.5], [19.4, 29.5], [19.2, 21.2], [-1, 19.5]].map(([u, v]) => T.pt(u, v))
  const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
  solido(f, planta, 10, TOPE - 1, 'blanco', 'azotea')
  planta.forEach((a, i) => { const b = planta[(i + 1) % 8]; f.cara([[a[0], TOPE - 1, a[1]], [b[0], TOPE - 1, b[1]], [b[0], TOPE, b[1]], [a[0], TOPE, a[1]]], 'blanco'); f.cara([[b[0], TOPE - 1, b[1]], [a[0], TOPE - 1, a[1]], [a[0], TOPE, a[1]], [b[0], TOPE, b[1]]], 'blanco', 0.85) })
  // [tramo, posiciones de las ventanas en metros, piso más bajo a la vista]
  const VENTANAS = [[0, [2.1, 6, 9.7, 13.3, 17], 29], [1, [4.2, 8.2, 12.2, 16], 29], [2, [2.2, 5.8, 9.4, 13], 18], [3, [3.6, 19.5], 18], [4, [3.5, 7.4, 13, 16.8, 20.6, 26], 18], [6, [3.4, 7.2, 11, 15, 18.4], 29], [7, [3.4, 15.8], 31]]
  for (let k = 0; k < 16; k++) {
    const y = TOPE - 3.1 - PISO * k
    if (detalle || k % 2 === 0) planta.forEach((a, i) => { if (y > (i < 2 || i > 5 ? 29.6 : 17)) franja(f, a, planta[(i + 1) % 8], y - (detalle ? 0.16 : 0.3), y - (detalle ? 0.16 : 0.3), detalle ? 0.32 : 0.6, 'oscuro', 0.08) })
    for (const [i, us, bajo] of VENTANAS) if (y - PISO > bajo) us.forEach((u, j) => {
      if (!detalle && (j + k) % 5) return
      const w = detalle ? 1.75 : 2.6, tono = 0.8 + 0.35 * r(), p = r() < 0.4 ? 'ventana' : 'vidrio'
      if (detalle) vano(f, planta[i], planta[(i + 1) % 8], u, y - 2.85, w + 0.35, 2.3, 'blanco', { s: 0.05, tinte: 0.72 })
      vano(f, planta[i], planta[(i + 1) % 8], u, y - 2.7, w, 2, p, { s: 0.1, tinte: tono })
    })
  }
  // Ranuras de cristal en las cabeceras del pasillo y en el quiebre oriente.
  for (const [i, u, w, y0] of [[3, 11.2, 5, 17.7], [7, 9.4, 3.6, ROJO], [5, 4.2, 5.6, 17.7]]) {
    const a = planta[i], b = planta[(i + 1) % 8]
    vano(f, a, b, u, y0, w, TOPE - 4 - y0, 'vidrio', { s: 0.12 })
    if (detalle) for (let y = TOPE - 7.5; y > y0 + 2; y -= PISO) vano(f, a, b, u, y, w + 0.3, 0.7, 'blanco', { s: 0.3 })
  }
  // Letrero sobre la fachada que ve a 2 de Abril.
  { const a = planta[2], b = planta[3]; vano(f, a, b, 1.6, TOPE - 3, 2.6, 2.6, 'aplanado', { s: 0.3, redondo: true, tinte: 1.7 }); if (detalle) for (const [u, w] of [[4.1, 1], [5.3, 0.4], [6.4, 1], [7.7, 0.9], [8.9, 0.9], [10.2, 1], [12, 0.4], [13, 0.9], [14.2, 0.9]]) vano(f, a, b, u, TOPE - 2.5, w, 1.6, 'luz', { s: 0.3 }); else vano(f, a, b, 9, TOPE - 2.4, 10.6, 1.3, 'luz', { s: 0.3 }) }
  // Terraza del último piso: cubierta clara sobre columnas, con aletas de metal inclinadas en la orilla.
  const caja = (L, u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  caja(T, 17, 49, 4.5, 21, 71.9, 73, 'blanco', 'azotea'); caja(T, 21, 32, 11, 20, TOPE - 1, 71.9, 'blanco')
  for (const u of detalle ? [18.5, 26, 33.5, 41, 48] : [18.5, 48]) for (const v of [5.5, 20]) caja(T, u - 0.35, u + 0.35, v - 0.35, v + 0.35, TOPE - 1, 71.9, 'blanco', null)
  const aleros = [[[17, 4.5], [49, 4.5], [50.2, 3.2], [16, 3.2]], [[49, 4.5], [49, 21], [50.2, 22], [50.2, 3.2]], [[17, 21], [17, 4.5], [16, 3.2], [16, 22]], [[49, 21], [17, 21], [16, 22], [50.2, 22]]]
  for (const [a, b, c, d] of aleros) { const q = [T.at(a[0], 73, a[1]), T.at(b[0], 73, b[1]), T.at(c[0], 75, c[1]), T.at(d[0], 75, d[1])]; f.cara(q, 'metal'); f.cara([...q].reverse(), 'metal', 0.8) }

  // Salón rojo en voladizo sobre la calle 2 de Abril; w corre de poniente a oriente.
  const R = lugar(26.7, 26.5, 180 + 30.4), L = 53.8 // frente a la calle: u de oriente a poniente
  const salon = [[-19.7, 53.7], [-30.3, 36.6], [-0.6, 20.7], [7.2, 31.5], [23.6, 21], [26.7, 26.5]].map(([e, n]) => lugar(e, n, 0).pt(0, 0))
  solido(f, salon, VUELO, ROJO, 'aplanado', null); tapa(f, salon, ROJO - 0.7, 'azotea')
  salon.forEach((a, i) => { const b = salon[(i + 1) % 6]; f.cara([[b[0], ROJO - 0.7, b[1]], [a[0], ROJO - 0.7, a[1]], [a[0], ROJO, a[1]], [b[0], ROJO, b[1]]], 'aplanado', 0.8) })
  const [r1, r2, r3] = [salon[0], salon[1], salon[5]]
  // Ventanales de esquina y letras blancas del salón.
  for (const [a, b, u, w] of [[r1, r2, 5.6, 11], [r3, r1, L - 3.6, 7], [r3, r1, 6, 11]]) {
    vano(f, a, b, u, 17.2, w, 7.2, 'blanco', { s: 0.08 }); vano(f, a, b, u, 17.5, w - 0.4, 6.6, 'vidrio', { s: 0.16, tinte: 1.25 })
    if (detalle) { for (const y of [19.6, 21.8]) vano(f, a, b, u, y, w - 0.4, 0.14, 'blanco', { s: 0.22 }); for (let k = 1; k < 3; k++) vano(f, a, b, u - w / 2 + w * k / 3, 17.5, 0.14, 6.6, 'blanco', { s: 0.22 }) }
  }
  if (detalle) for (let k = 0; k < 9; k++) vano(f, r3, r1, L - 2 - k * 1.35, 25.4, k % 4 === 3 ? 0.4 : 0.95, 2.4, 'luz', { s: 0.25 }); else vano(f, r3, r1, L - 7.4, 25.6, 12, 1.8, 'luz', { s: 0.25 })
  // Debajo: locales remetidos, muro blanco en la esquina y columnas hacia la calle.
  const fondo = largo(r1, r2)
  caja(R, 1, L - 14, 4, 11.5, -1, VUELO, 'blanco', null); caja(R, L - 14, L - 0.6, 1.2, fondo - 0.4, -1, 13.4, 'blanco', 'azotea')
  for (const [y0, y1] of [[0.4, 4], [5.4, 8.6], [10, 13]]) vano(f, R.pt(1, 4), R.pt(L - 14, 4), (L - 15) / 2, y0, L - 17, y1 - y0, 'vidrio')
  for (let k = 0; k < (detalle ? 6 : 3); k++) { const u = 2 + k * (detalle ? 7 : 17); f.tubo(R.at(u, -1, 2.6), R.at(u, VUELO, 1), 0.55, 'blanco', detalle ? 6 : 4) }
  // Escalera de acero en la cabecera poniente.
  if (detalle) {
    const E = (w, y, s) => { const t = [(r2[0] - r1[0]) / fondo, (r2[1] - r1[1]) / fondo]; return [r1[0] + t[0] * w - t[1] * s, y, r1[1] + t[1] * w + t[0] * s] }
    for (const w of [13.4, 19.4]) for (const s of [0.5, 3.4]) f.tubo(E(w, 0, s), E(w, 34, s), 0.2, 'metal', 4)
    for (const s of [0.5, 3.4]) f.tubo(E(13.4, 34, s), E(19.4, 34, s), 0.2, 'metal', 4)
    for (let k = 0; k < 6; k++) { const y = 14.5 + k * 2.6, [p, q] = k % 2 ? [19, 13.8] : [13.8, 19]; const c = [E(p, y, 0.7), E(q, y + 2.6, 0.7), E(q, y + 2.6, 3.2), E(p, y, 3.2)]; f.cara(c, 'metal'); f.cara([...c].reverse(), 'metal', 0.7) }
  }
  return f
}
