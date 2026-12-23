// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, lugar, perfil, solido } from '../piezas.mjs'
import { azar, muro } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#38898c'], vidrio2: [1, '#2c6a70'], cantera: [2, '#cabdb3'], metal: [3, '#4b5459'], muro: [4, '#57423b'], ladrillo: [5, '#94553f'], ventana: [6, '#3a4549'], azotea: [7, '#b3aba0'] }
export const ficha = {
  name: 'Wyndham Monterrey Ambassador Centro (Hotel Ambassador)', center: [-100.3138, 25.6662], height_m: 52, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, alias: ['Hotel Ambassador', 'Sheraton Ambassador'], estimada: true, iluminado: false, quita: [[0.7, 19.3, 8], [5.4, -5, 8], [-25.1, 13.2, 8]], vista: { zoom: 17.6, rumbo: -150, inclinacion: 64 } },
}
// Frente a la calle Hidalgo: u corre al poniente desde la esquina nororiente de la torre, v entra hacia el sur.
const L = lugar(20, 25.6, -161.6), BASE = 16, ALTO = 52, W = 32.2, F = 24.2

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(7)
  const planta = (q) => q.map(([u, v]) => L.pt(u, v))
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const pano = (k, a, b, d, y0, y1, p, t = 1) => { // k: F al frente (norte), D al poniente, A atrás, I al oriente
    const [q, s] = { F: [[a, d], [b, d]], I: [[d, b], [d, a]], A: [[b, d], [a, d]], D: [[d, a], [d, b]] }[k]
    f.cara([L.at(q[0], y0, q[1]), L.at(s[0], y0, s[1]), L.at(s[0], y1, s[1]), L.at(q[0], y1, q[1])], p, t)
  }
  // Muro cortina con reflejos disparejos entre dos esquinas.
  const cristal = (a, b, y0, y1, vidrio = 'vidrio', variacion = 0.3) => muro(f, L.pt(...a), L.pt(...b), y0, y1, { piso: 3.27, pano: 4.4, vidrio, variacion, r, detalle })

  // Torre: franja superior de cristal que abraza los cuatro lados, con la esquina en chaflán.
  const C = 1.5, corona = [[C, 0], [W, 0], [W, F], [0.3, F], [0, C]], Y = 45.4
  solido(f, planta(corona), Y, ALTO, 'vidrio', null); solido(f, planta([[C + 0.5, 0.5], [W - 0.5, 0.5], [W - 0.5, F - 0.5], [0.8, F - 0.5], [0.5, C + 0.5]]), ALTO - 1.1, ALTO - 1, 'azotea')
  for (const y of detalle ? [47, 48.6, 50.3] : [48.6]) solido(f, planta([[C - 0.03, -0.06], [W + 0.06, -0.06], [W + 0.06, F + 0.06], [0.24, F + 0.06], [-0.06, C - 0.03]]), y, y + 0.12, 'vidrio2', null)
  // Frente norte: marco de cristal y seis crujías hundidas entre aletas oscuras.
  const H = 1.3, u0 = 3.4, u1 = 29.6
  cristal([0, C], [C, 0], BASE, Y); cristal([C, 0], [u0, 0], BASE, Y); cristal([u1, 0], [W, 0], BASE, Y); cristal([u0, H], [u1, H], BASE, Y - 2.4, 'vidrio2', 0.7)
  f.cara([L.at(u0, Y - 2.4, H), L.at(u1, Y - 2.4, H), L.at(u1, Y, 0), L.at(u0, Y, 0)], 'ventana')
  pano('D', 0, H, u0, BASE, Y, 'vidrio2'); pano('I', 0, H, u1, BASE, Y, 'vidrio2')
  for (let i = detalle ? 0 : 1; i <= (detalle ? 6 : 5); i++) { const u = u0 + (u1 - u0) * i / 6; caja(u - 0.22, u + 0.22, 0.25, H, BASE, Y - 1.6, 'metal', null); if (detalle && i < 6) pano('F', u + 1.9, u + 2.5, H - 0.06, BASE, Y - 2.4, 'vidrio', 1.15) }
  // Costado oriente: cantera, banda de persianas y tiro oscuro saliente.
  cristal([0.1, F - 2.6], [0, C], BASE, Y); caja(0.05, 2, 2.4, F - 2.6, BASE, 42.6, 'cantera', null)
  pano('I', 2.4, F - 2.6, -0.02, BASE, 42.6, 'cantera'); f.cara([L.at(-0.05, 42.6, F - 2.2), L.at(-0.05, 42.6, 2), L.at(-0.6, Y, 1.4), L.at(-0.6, Y, F - 1.6)], 'metal'); caja(-0.6, 0.3, 1.4, F - 1.6, Y, Y + 0.3, 'metal')
  cristal([0.3, F], [0.2, F - 2.6], BASE, Y)
  caja(-3, 0.2, 10.8, 18, BASE + 0.8, 46.6, 'metal'); if (detalle) { for (let v = 12.2; v < 18; v += 1.45) pano('I', v - 0.05, v + 0.05, -3.05, BASE + 0.8, 46.6, 'azotea', 0.7); for (const v of [11.2, 17.2]) caja(-2.8, -2.4, v, v + 0.4, BASE - 0.5, BASE + 0.8, 'metal') }
  // Lados sur y poniente, sin foto: cristal y cantera lisos.
  cristal([W, F], [0.3, F], BASE, Y, 'vidrio2', 0.16); pano('D', 0, F, W, BASE, Y, 'cantera'); pano('D', 0, 2.6, W + 0.05, 32, Y, 'vidrio'); pano('D', F - 2.6, F, W + 0.05, 32, Y, 'vidrio')
  caja(11, 21, 8, 16, ALTO - 1, ALTO - 0.05, 'cantera', 'azotea'); if (detalle) for (const u of [5, 25]) caja(u, u + 3, 14, 19, ALTO - 1, ALTO - 0.2, 'metal', 'azotea')

  // Basamento de cuatro niveles.
  const B = [[-16.4, 0], [W, 0], [32, 56.8], [-18.5, 51.9]], dentro = (d) => planta([[-16.4 + d, d], [W, d], [32, 56.8 - d], [-18.5 + d, 51.9 - d]])
  solido(f, dentro(0.7), -1, 12, 'muro', null); solido(f, planta(B), 11.4, BASE, 'cantera', null); solido(f, dentro(0.6), BASE - 0.8, BASE - 0.7, 'azotea')
  // Frente a Hidalgo: caja de cristal bajo un recorte trapezoidal, pilastra café, muro con ventanas y arcada de ladrillo.
  cristal([-16, 0.3], [0.2, 0.3], -1, 12); perfil(f, L, [[-16.4, 9], [-13.4, 9], [-9.6, 11.5], [-16.4, 11.5]], -0.05, 0.6, 'cantera')
  pano('F', -8.6, -1.2, -0.05, 11.3, 13, 'vidrio'); caja(0.2, 2.6, -0.5, 0.8, -1, 13.6, 'muro')
  caja(2.6, W, 0, 1, 8.6, 12, 'cantera'); for (let i = 0; i < 6; i++) if (detalle) pano('F', 3.4 + i * 4.1, 7 + i * 4.1, -0.06, 13, 15.1, 'ventana'); if (!detalle) pano('F', 3.4, 27.5, -0.06, 13, 15.1, 'ventana')
  pano('F', 2.6, W, 0, 4.2, 8.6, 'ladrillo'); pano('F', 2.6, W, 0.05, -1, 4.2, 'ventana'); caja(2.6, W, -1.4, 0.2, 4.1, 4.6, detalle ? 'cantera' : 'ladrillo')
  if (detalle) for (let i = 0; i < 13; i++) { const u = 3.9 + i * 2.2; f.cara([L.at(u - 0.72, 4.7, -0.08), L.at(u + 0.72, 4.7, -0.08), ...arco(u, 7.2, 0.72, 6).map(([a, y]) => L.at(a, y, -0.08))], 'ventana') }
  if (detalle) for (let u = 4; u < W; u += 5.4) caja(u - 0.3, u + 0.3, -1.3, -0.7, -1, 4.1, 'ladrillo', null)
  // Costado oriente del basamento.
  const e = (v, y, d = 0.62) => L.at(-16.4 - 2.1 * v / 51.9 + d, y, v)
  f.cara([e(10, 11.5, -0.02), e(6.5, 9, -0.02), e(0, 9, -0.02), e(0, 11.5, -0.02)], 'cantera')
  if (detalle) { f.cara([e(0, 9), e(6.5, 9), e(10, 11.5), e(10, 11.5, 0)], 'cantera', 0.6); for (let v = 13; v < 46; v += 7) f.cara([e(v + 4.6, 1), e(v, 1), e(v, 3.8), e(v + 4.6, 3.8)], 'ventana') }

  // Anexo de siete niveles al poniente: canto café y fajas de cristal.
  const A = [[32.2, -0.6], [44.9, -0.8], [47.1, 0.3], [48.6, 3], [41.6, 56.4], [38.5, 58.4], [32, 57]]
  solido(f, planta(A), -1, 32.6, 'muro', 'azotea')
  const lados = [[[35.6, -0.75], [44.9, -0.9]], [[44.9, -0.9], [47.2, 0.25]], [[47.2, 0.25], [48.7, 3]], [[48.7, 3], [41.7, 56.4]]]
  for (let k = 0; k < 7; k++) for (const [a, b] of detalle ? lados : [lados[0], lados[3]]) { const [p, q] = [L.pt(...a), L.pt(...b)], y = 5.6 + k * 3.8; f.cara([[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + 2.5, q[1]], [p[0], y + 2.5, p[1]]], k % 3 ? 'vidrio2' : 'vidrio', 0.9 + 0.1 * (k % 2)) }
  caja(36, 43, 20, 34, 32.6, 34.6, 'cantera', 'azotea')
  // Cuartos de servicio sobre el basamento, al sur de la torre.
  caja(6, 22, 34, 48, BASE - 0.8, BASE + 2.6, 'cantera', 'azotea')
  return f
}
