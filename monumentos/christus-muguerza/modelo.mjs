// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, franja, lugar, vano, vanos } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#e4e4e2'], cantera: [1, '#dad0bb'], concreto: [2, '#a3a5ab'], ventana: [3, '#35424d'], azotea: [4, '#77876f'], luz: [5, '#97259b'], vidrio: [6, '#5c7f7c'], metal: [7, '#35a45c'] }
export const ficha = {
  name: 'Hospital Christus Muguerza Alta Especialidad', center: [-100.34837, 25.67321], height_m: 47, height_source: ESTIMADA, // satélite y pisos contados en fotos
  visor: { categoria: 'Torres', lista: false, alias: ['Hospital Muguerza', 'Christus Muguerza'], estimada: true, iluminado: false,
    quita: [[-0.8, 32.3, 20], [2.8, -18.2, 12], [-34, -5.9, 12], [35.1, -25.2, 7], [-84.2, 83.6, 9], [-112, 88, 7]], vista: { zoom: 17.3, rumbo: 0, inclinacion: 62 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (L, u0, u1, v0, v1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  /** Lado de una caja visto de frente: 0 sur, 1 oriente, 2 norte, 3 poniente. */
  const lado = (L, u0, u1, v0, v1, i) => { const p = L.pl(u0, u1, v0, v1); return [p[i], p[(i + 1) % 4]] }

  // Torre nueva: muro blanco con ventanas hundidas y remate gris con letrero.
  const T = lugar(-127.6, 84.8, 17), HB = 41, HG = 47
  caja(T, 0, 53, 0, 18, -1, HB, 'blanco'); caja(T, 0, 9.5, 12, 18, HB, HB + 5, 'blanco'); caja(T, 11, 20, 8, 16, HB, HB + 2.6, 'cantera', 'azotea', 0.8)
  caja(T, 40, 57, -0.7, 16, -1, HG, 'concreto'); caja(T, 52, 57.8, 10, 21.6, -1, HB + 0.6, 'concreto', 'concreto', 1.08)
  const [ts0, ts1] = [T.pt(0, 0), T.pt(40, 0)], [te0, te1] = [T.pt(57, -0.7), T.pt(57, 16)]
  for (let k = 0; k < 9; k++) for (let i = 0; i < 8; i++) {
    const t = 2.7 + i * 4.75, y = 2.4 + k * 4.25
    if (detalle) { vano(f, ts0, ts1, t, y, 3.5, 3.1, 'blanco', { s: 0.05, tinte: 0.72 }); vano(f, ts0, ts1, t + 0.45, y + 0.25, 1.4, 2.6, 'ventana', { s: 0.12 }) }
    else if (k % 2 === 0) vano(f, ts0, ts1, t + 0.2, y, 2.2, 4, 'ventana', { s: 0.12, tinte: 1.6 })
  }
  vano(f, te0, te1, 9.4, 1, 2.2, 37, 'vidrio')
  // Cara norte: ventanas en cuatro columnas junto al remate gris y, de ahí al poniente, cristal verde con losas claras.
  const [n0, n1] = lado(T, 0, 57.8, 0, 18, 2)
  vano(f, n0, n1, 38, 2, 35, HB - 4, 'vidrio', { s: 0.1 })
  for (let k = 0; k < (detalle ? 9 : 3); k++) {
    const y = 2.4 + k * (detalle ? 4.25 : 12.75)
    if (detalle) for (let i = 0; i < 4; i++) vano(f, n0, n1, 12.4 + i * 2, y + 0.4, 1.1, 2, 'ventana', { s: 0.4 })
    vano(f, n0, n1, 38, y - 0.4, 35, detalle ? 0.5 : 1.2, 'blanco', { s: 0.25 })
  }
  if (detalle) {
    for (let i = 0; i < 6; i++) vano(f, n0, n1, 21 + i * 6.8, 2, 0.4, HB - 4, 'blanco', { s: 0.3 })
    caja(T, 10, 46, 17, 17.4, HB, HB + 2.2, 'ventana')
    for (let k = 1; k < 9; k++) vano(f, te0, te1, 9.4, k * 4.25, 2.2, 0.4, 'concreto', { s: 0.2 })
    caja(T, 24, 39.6, 0.6, 1, HB, HB + 2.4, 'ventana')
  }
  const letrero = (a, b, t0, y, c) => ['CHRISTUS', 'MUGUERZA', 'ALTA ESPECIALIDAD'].forEach((r, j) => {
    const g = c * (j === 2 ? 0.55 : 1)
    if (detalle) [...r].forEach((l, i) => l !== ' ' && vano(f, a, b, t0 + (i + 0.5) * g, y - j * c * 1.5, g * 0.72, g * 1.15, j === 2 ? 'blanco' : 'luz', { s: 0.1 }))
    else if (j < 2) vano(f, a, b, t0 + 4 * c, y - j * c * 1.5, 8 * c, c, 'luz')
  })
  const cruz = (a, b, t, y, c) => { vano(f, a, b, t, y - 1.6 * c, 0.9 * c, 3.1 * c, 'luz', { s: 0.1 }); vano(f, a, b, t, y - 0.5 * c, 2.6 * c, 0.9 * c, 'luz', { s: 0.12 }) }
  const [g0, g1] = lado(T, 40, 57, -0.7, 16, 0); letrero(g0, g1, 4.7, 42.4, 1.25); cruz(g0, g1, 2.6, 41.8, 1.2)
  const [h0, h1] = lado(T, 52, 57.8, 10, 21.6, 1); letrero(h0, h1, 3.6, 38.2, 0.9); cruz(h0, h1, 2.1, 37.7, 0.85)

  // Plataforma de llegada y puente de cristal hacia el hospital.
  caja(T, 42, 60, -10.5, 0, -1, 5, 'concreto', 'cantera')
  const B = lugar(-70, 70, 31.7)
  caja(B, 0, 37, -2.6, 2.6, 8, 11.6, 'vidrio', null); caja(B, -1, 37, -3, 3, 11.6, 12.3, 'blanco'); caja(B, -1, 37, -3, 3, 7.2, 8, 'blanco'); caja(B, 14, 15.4, -1.5, 1.5, -1, 7.2, 'concreto')
  if (detalle) for (let i = 0; i < 9; i++) for (const [v, s] of [[-2.7, 1], [2.7, -1]]) f.tubo(B.at(i * 4, 8, v), B.at(i * 4 + (i % 2 ? -2.6 : 2.6) * s, 11.6, v), 0.14, 'blanco', 3)

  // Urgencias y hospitalización: cuerpo claro de cuatro pisos, ala alta con helipuerto.
  const U = lugar(-43.3, 24.2, 16.7)
  caja(U, 0, 26, 0, 43.8, -1, 18.4, 'blanco', 'azotea', 0.94); caja(U, 26, 80.4, 13, 43.9, -1, 14.6, 'blanco', 'azotea', 0.9); caja(U, 48.8, 73, -7.2, 13, -1, 15, 'blanco', 'azotea', 0.92); caja(U, 15, 34.6, -6.9, 0, -1, 7.4, 'blanco', 'azotea', 0.9); caja(U, 26, 48.8, -2.3, 13, -1, 13.6, 'blanco', 'azotea', 0.9)
  const h = U.pl(9, 24.6, 23, 38.6).map(([x, z]) => [x, z]); f.prisma(h, 18.4, 19, 'cantera'); f.cara(U.pl(10, 23.6, 24, 37.6).map(([x, z]) => [x, 19.03, z]), 'metal', 0.45)
  for (const [a, b] of [[4.6, 1.5], [1.5, 4.6]]) f.cara(U.pl(16.8 - a, 16.8 + a, 30.8 - b, 30.8 + b).map(([x, z]) => [x, 19.06 + a * 0.005, z]), 'cantera', 1.1)
  caja(U, 9, 20, 9, 17, 18.4, 21, 'cantera', 'azotea'); caja(U, 56, 62, 17, 24, 14.6, 17, 'blanco'); caja(U, 40, 45, 6, 15, 13.6, 17.5, 'cantera')
  for (const [u0, u1, v0, v1, i, n, p] of [[0, 26, 0, 43.8, 0, 7, 4], [0, 26, 0, 43.8, 3, 12, 4], [0, 26, 0, 43.8, 2, 7, 4], [26, 80.4, 13, 43.9, 2, 14, 3], [26, 80.4, 13, 43.9, 1, 8, 3]]) for (let k = 0; k < p; k++) {
    const [a, b] = lado(U, u0, u1, v0, v1, i)
    if (detalle) vanos(f, a, b, n, 2.6 + k * 3.8, 1.5, 1.5, 'ventana'); else if (k % 2) vanos(f, a, b, 1, 2.6 + k * 3.8, 0.8 * Math.hypot(b[0] - a[0], b[1] - a[1]), 0.8, 'ventana', { tinte: 1.7 })
  }

  // Torre de hospitalización, al poniente del edificio antiguo.
  const M = lugar(-54.2, -13.1, 16.7)
  caja(M, 0.2, 33.7, 10, 26, -1, 26, 'cantera', 'concreto', 1.05); caja(M, 0, 15.6, 0, 10, -1, 9.6, 'cantera', 'azotea', 1.05); caja(M, 20.9, 33.6, -3.6, 10, -1, 29, 'cantera', 'concreto', 1.05); caja(M, 1.4, 14.2, 3.6, 10, 9.6, 14, 'cantera', 'azotea', 1.05)
  caja(M, 24, 33.7, 10, 22, 26, 34, 'cantera', 'concreto', 1.1)
  for (let k = 0; k < (detalle ? 7 : 3); k++) {
    const q = detalle ? 1 : 2.2, y = 3 + k * 3.7 * q, [a, b] = lado(M, 20.9, 33.6, -3.6, 10, 0), [c, d] = lado(M, 20.9, 33.7, -3.6, 26, 1), [e, g] = lado(M, 0.2, 33.7, 10, 26, 3)
    vano(f, a, b, 7.6, y, 6.8, 1.1 * q, 'ventana'); vano(f, c, d, 20, y, 6, 1.5 * q, 'ventana'); vano(f, e, g, 8, y, 11, 1.4 * q, 'ventana')
    if (y > 9) { const [i, j] = lado(M, 0.2, 21, 10, 26, 0); vano(f, i, j, 9.6, y, 12, 1.4 * q, 'ventana') }
  }
  { const [a, b] = lado(M, 20.9, 33.6, -3.6, 26, 1); vano(f, a, b, 9, 7, 9, 21.4, 'concreto', { s: 0.3, tinte: 0.5 }) }

  // Edificio antiguo de 1934, con frente a la calle Hidalgo: pilastras con pináculos, antepechos verdes y planta baja de arcos.
  const A = lugar(-23.1, -26.2, 16.7), Y = 4.8
  const muro = (u0, u1, v0, v1, H, frentes) => {
    caja(A, u0, u1, v0, v1, -1, H, 'cantera', 'azotea')
    for (const [i, n, arcos] of frentes) {
      const [a, b] = lado(A, u0, u1, v0, v1, i), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = l / n, pisos = Math.floor((H - Y - 1.4) / 3.15), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ang = Math.atan2(d[1], d[0])
      franja(f, a, b, Y - 0.6, Y - 0.6, 0.7, 'cantera', 0.4)
      if (detalle) { franja(f, a, b, H - 0.9, H - 0.9, 0.4, 'cantera', 0.35); vanos(f, a, b, n, 0.4, Math.min(2, p * 0.6), 3.2, 'ventana', { redondo: arcos }) }
      for (let k = 0; k < n; k++) {
        const t = p * (k + 0.5), w = Math.min(1.7, p * 0.56)
        vano(f, a, b, t, Y + 0.9, w, pisos * 3.15 - 0.95, 'azotea', { s: 0.1, tinte: 0.8 })
        for (let j = 0; j < pisos; j++) vano(f, a, b, t, Y + 0.9 + j * 3.15, w, 2.2, 'ventana', { s: 0.16, tinte: 1.5 })
      }
      if (detalle) for (let k = 0; k <= n; k++) {
        const t = Math.min(Math.max(k * p, 0.3), l - 0.3), x = a[0] + d[0] * t, z = a[1] + d[1] * t
        f.caja(x - d[1] * 0.1, z + d[0] * 0.1, 0.6, 0.7, Y, H + 0.5, 'cantera', ang)
        f.caja(x - d[1] * 0.1, z + d[0] * 0.1, 0.34, 0.34, H + 0.5, H + 1.7, 'cantera', ang)
      }
    }
  }
  muro(0, 14.1, 0, 27, 12.6, [[0, 4, true]]); muro(14.1, 23.7, 3.6, 19.8, 19, [[0, 4, true]]); muro(21.3, 36.4, 14, 35.3, 14.5, []); muro(23.7, 37.1, 0.6, 19.5, 19, [[0, 5, true], [3, 1, false]])
  muro(37.1, 47.2, 4.8, 19.5, 15.8, [[0, 3, true]]); muro(47.2, 63.1, 6.4, 27.3, 12.8, [[0, 4, true], [1, 7, false]]); caja(A, 56.4, 63.2, 27.3, 32.5, -1, 12.8, 'cantera', 'azotea')
  caja(A, 27, 33, 6, 12, 19, 21.6, 'cantera', 'azotea')
  // Terraza, entrada en arco y escalinata.
  caja(A, 1, 62, -4.6, 0.6, -1, 0.45, 'cantera', 'concreto')
  { const [a, b] = lado(A, 23.7, 37.1, 0.6, 19.5, 0); vano(f, a, b, 6.7, 0.45, 3.4, 4.3, 'cantera', { redondo: true, s: 0.3, tinte: 1.15 }); vano(f, a, b, 6.7, 0.45, 2.4, 3.7, 'ventana', { redondo: true, s: 0.4, tinte: 0.6 }) }
  if (detalle) { const [a, b] = [A.pt(1, -4.6), A.pt(62, -4.6)]; franja(f, a, b, 0.45, 0.45, 0.8, 'azotea', 0.05); caja(A, 1, 62, -4.9, -4.6, -1, 1.25, 'azotea', 'azotea', 0.7); caja(A, 28, 33, -7, -4.6, -1, 0.2, 'cantera') }

  // Estacionamiento al norte, con rampa hasta la azotea verde y paso elevado al hospital.
  const E = lugar(-32.9, 92.6, 19), HE = 17
  caja(E, 0, 70.5, 0.8, 24.8, -1, HE, 'blanco', 'metal', 0.8)
  for (let k = 0; k < (detalle ? 5 : 3); k++) { const [a, b] = lado(E, 0, 70.5, 0.8, 24.8, 0); vano(f, a, b, 35, 1 + k * (detalle ? 3.3 : 5.4), 69, detalle ? 1.7 : 2.6, 'ventana', { s: 0.1 }) }
  for (const [u0, u1] of [[0, 6.4], [32.4, 38], [64, 70.5]]) caja(E, u0, u1, 0, 1.4, -1, HE + 1, 'blanco')
  caja(E, 0, 70.5, 24.4, 24.8, HE, HE + 1, 'blanco'); caja(E, 0, 0.4, 0.8, 24.8, HE, HE + 1, 'blanco'); caja(E, 70.1, 70.5, 0.8, 24.8, HE, HE + 1, 'blanco')
  caja(E, 32, 43, 10, 17, HE, HE + 3, 'concreto'); caja(E, 8, 30, 14.6, 15, HE, HE + 0.9, 'blanco'); caja(E, 45, 62, 14.6, 15, HE, HE + 0.9, 'blanco')
  caja(lugar(1.5, 59, 16.7), -2.2, 2.2, -3, 21, 6.8, 10, 'cantera')
  return f
}
