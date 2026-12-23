// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, P, franja, lugar, solido } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#394961'], vidrio2: [1, '#252c37'], piedra: [2, '#c6b89d'], piedra2: [3, '#806a5e'], concreto: [4, '#b3aea4'], sombra: [5, '#23262b'], azotea: [6, '#a9a69e'], 'concreto-claro': [7, '#d6d2c8'] }
export const ficha = {
  // El mapa la conocía por un negocio del piso 6, La Capital Business Center; el edificio es la Torre Sienna (Av. Fundadores 955).
  name: 'Torre Sienna', center: [-100.31598, 25.63773], height_m: 88, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-0.3, -0.4, 9], [-43.4, 12, 9]], vista: { zoom: 17, rumbo: 335, inclinacion: 66 } },
}
// u a lo largo de la fachada ancha, que mira al sur-suroeste, a la avenida; v hacia adentro.
const L = lugar(-0.3, -0.4, 22.2)
const FRENTE = -9.1, FONDO = 9.1, U0 = -16.9, PILAR = 11.4, U1 = 15.6, BASE = 11, CRISTAL = 68, BAJO = 72.6, TERRAZA = 78.6, NUCLEO = 85.6, H = 88

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(955)
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  const liso = (a, b, y0, y1, panel, tinte = 1) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], panel, tinte)
  /** Cristal oscuro por pisos: paño de visión y antepecho más negro. */
  const cortina = (a, b, y0, y1, pisos, m) => {
    const h = (y1 - y0) / pisos, q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (!detalle) { for (let k = 0; k < 4; k++) liso(a, b, y0 + (y1 - y0) * k / 4, y0 + (y1 - y0) * (k + 1) / 4, 'vidrio', 0.72 + 0.07 * k); return }
    for (let k = 0; k < pisos; k++) {
      const y = y0 + k * h
      liso(a, b, y, y + h * 0.36, 'vidrio2')
      for (let j = 0; j < m; j++) liso(q(j / m), q((j + 1) / m), y + h * 0.36, y + h, 'vidrio', 0.8 + 0.4 * r())
    }
  }
  // Fachada ancha de vidrio sobre dos pisos de locales, y pilar de piedra en su orilla oriente.
  cortina(L.pt(U0 + 0.5, FRENTE), L.pt(PILAR, FRENTE), BASE, CRISTAL, 14, 9)
  caja(U0, U0 + 0.5, FRENTE, 6.6, -4, CRISTAL, 'piedra')
  caja(PILAR, U1, FRENTE - 0.35, FRENTE + 1.5, -4, BAJO, 'piedra')
  f.cara([[U0, FRENTE], [PILAR, FRENTE], [PILAR, FONDO], [U0, FONDO]].map(([u, v]) => L.at(u, CRISTAL, v)), 'azotea')
  caja(U0 + 1.5, PILAR, FRENTE + 2, 6.6, -4, BASE, 'sombra', null)
  f.cara([[U0, FRENTE], [U0, 6.6], [PILAR, 6.6], [PILAR, FRENTE]].map(([u, v]) => L.at(u, BASE, v)), 'concreto', 0.7)
  caja(U0 - 0.5, PILAR + 0.5, FRENTE - 1.8, FRENTE + 2, 5, 5.6, 'concreto-claro')
  for (const u of detalle ? [-14, -7.5, -1, 5.5] : []) caja(u, u + 0.8, FRENTE + 0.2, FRENTE + 1, -4, BASE, 'concreto')
  // Costado oriente: cristal remetido entre el pilar y la losa de atrás, con un ducto metálico.
  cortina(L.pt(U1 - 1.6, FRENTE + 1.5), L.pt(U1 - 1.6, 3.4), -1, CRISTAL, 17, 3)
  caja(U1 - 2, U1 - 0.6, 3.4, 4.6, -4, CRISTAL, 'concreto'); caja(U1 - 3, U1 - 1.2, 4.6, 6.6, -4, NUCLEO, 'vidrio2')
  // Piso abierto, y encima la caja de vidrio que vuela sobre las tres fachadas.
  caja(U0 + 3.5, U1 - 3.5, FRENTE + 3.2, 3, CRISTAL, BAJO, 'sombra', null)
  if (detalle) for (const [u, v] of [[-15.5, -7.8], [-8.5, -7.8], [-1.5, -7.8], [5.5, -7.8], [-15.5, 0.5]]) caja(u - 0.35, u + 0.35, v - 0.35, v + 0.35, CRISTAL, BAJO, 'concreto')
  const [p, q, s, t] = L.pl(U0 - 1.7, U1 + 0.6, FRENTE - 2.2, 3)
  f.cara([t, s, q, p].map(([x, z]) => [x, BAJO, z]), 'piedra', 0.85)
  for (const [a, b, m] of [[p, q, 12], [q, s, 4], [t, p, 4]]) {
    if (detalle) for (let j = 0; j < m; j++) { const c = (k) => [a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]; liso(c(j), c(j + 1), BAJO + 0.5, TERRAZA - 0.6, 'vidrio', 0.85 + 0.3 * r()) } else liso(a, b, BAJO + 0.5, TERRAZA - 0.6, 'vidrio')
    liso(a, b, BAJO, BAJO + 0.5, 'piedra'); liso(a, b, TERRAZA - 0.6, TERRAZA, 'vidrio2')
  }
  liso(s, t, BAJO, TERRAZA, 'concreto'); f.cara([p, q, s, t].map(([x, z]) => [x, TERRAZA, z]), 'azotea')
  if (detalle) for (const [u, v, w, d, h] of [[-9, -5, 5, 3, 1.8], [-1, -5.5, 4, 3, 2.2], [7, -5, 5, 3, 1.6]]) caja(u - w / 2, u + w / 2, v - d / 2, v + d / 2, TERRAZA, TERRAZA + h, 'concreto')
  // Núcleo de concreto y gran losa de piedra de atrás, más alta que todo lo demás.
  caja(U0 + 1.5, U1 - 1.6, 3, 6.6, BASE, NUCLEO, 'piedra2', 'azotea')
  const [a, b, c, d] = L.pl(U0, 16.9, 6.6, FONDO)
  liso(a, b, -4, H, 'piedra2'); liso(b, c, -4, H, 'piedra'); liso(c, d, -4, H, 'piedra2', 1.1); liso(d, a, -4, H, 'piedra')
  f.cara([a, b, c, d].map(([x, z]) => [x, H, z]), 'piedra')
  // Plaza Sienna: dos pisos de locales en escuadra, con losas claras hacia el patio de coches.
  const plaza = P([[-55.1, 32.4], [-69, -2.2], [-53, -8.8], [-44.9, 10.2], [-18.8, -0.8], [-12.4, 14.5]]), ALTO = 12.6
  const dentro = P([[-54.9, 31.6], [-68, -1.2], [-56.2, -6.6], [-47.3, 13.6], [-20.2, 2.2], [-15.4, 13.4]])
  solido(f, dentro, -4, ALTO - 0.9, 'vidrio2', null)
  for (const [y0, y1] of [[-4, 0.9], [5, 6.3], [ALTO - 1.2, ALTO]]) solido(f, plaza, y0, y1, 'concreto-claro', y1 === ALTO ? 'azotea' : 'concreto')
  liso(plaza[0], plaza[1], -4, ALTO, 'concreto-claro'); liso(plaza[5], plaza[0], -4, ALTO, 'concreto-claro'); f.prisma(P([[-69.4, -2.7], [-53.2, -9.4], [-52.7, -8.4], [-68.9, -1.7]]), -4, ALTO + 0.9, 'piedra')
  if (detalle) {
    for (const [i, j, n] of [[2, 3, 4], [3, 4, 5]]) for (let k = 0; k <= n; k++) { const x = plaza[i][0] + (plaza[j][0] - plaza[i][0]) * k / n, z = plaza[i][1] + (plaza[j][1] - plaza[i][1]) * k / n; f.caja(x, z, 0.7, 0.7, 0, ALTO - 1, 'piedra', 0.39) }
    for (const [e, n] of [[-60, 8], [-54, 20], [-40, 18], [-28, 13]]) f.caja(...P([[e, n]])[0], 4, 3, ALTO, ALTO + 1.8, 'concreto', 0.39)
    franja(f, plaza[3], plaza[4], ALTO, ALTO, 1, 'vidrio', 0); franja(f, plaza[4], plaza[3], ALTO, ALTO, 1, 'vidrio', 0)
  }
  return f
}
