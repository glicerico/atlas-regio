// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, perfil, solido, tapa, vano } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#d0ad96'], vidrio: [1, '#34434a'], azotea: [2, '#bdb3a6'], metal: [3, '#e6dfcb'], 'cantera-oscura': [4, '#87705c'], concreto: [5, '#c9c4b9'], sombra: [6, '#2c2a2a'] }
export const ficha = {
  name: 'Capilla Alfonsina Biblioteca Universitaria', center: [-100.31066, 25.72443], height_m: 13, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['Capilla Alfonsina', 'Biblioteca Capilla Alfonsina'], estimada: true, quita: [[2, 0, 28], [-24, 0, 24], [33, 0, 14]], vista: { zoom: 18.1, rumbo: 222, inclinacion: 62 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES)
  // Cuerpos de cantera con pretil; donde el satélite marca techos más altos, un segundo volumen remetido.
  const cuerpo = (planta, h) => {
    const p = P(planta), n = p.length, c = [p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n]
    f.prisma(p, -1, h, 'cantera', null)
    const d = p.map(([x, z]) => [x + Math.sign(c[0] - x) * 0.4, z + Math.sign(c[1] - z) * 0.4])
    p.forEach((a, i) => { const j = (i + 1) % n; f.cara([[a[0], h, a[1]], [p[j][0], h, p[j][1]], [d[j][0], h, d[j][1]], [d[i][0], h, d[i][1]]], 'cantera'); f.cara([[d[j][0], h - 0.7, d[j][1]], [d[i][0], h - 0.7, d[i][1]], [d[i][0], h, d[i][1]], [d[j][0], h, d[j][1]]], 'cantera') })
    tapa(f, d, h - 0.7, 'azotea')
  }
  const r = (e0, n0, e1, n1) => [[e0, n0], [e1, n0], [e1, n1], [e0, n1]]
  cuerpo(r(-5.1, -27.6, 22.9, 26.5), 10); cuerpo(r(22.9, -6.1, 42, 16.3), 10); solido(f, P(r(27.9, -14.4, 42, -6.1)), -1, 9.3, 'cantera', 'azotea')
  cuerpo(r(-36.7, -26.4, -11, -7), 9.4); cuerpo(r(-36.5, 6.6, -11, 25.6), 8.2); cuerpo(r(-30.2, -7, -11, 6.6), 9)
  solido(f, P(r(-34.4, -7, -30.2, -3.4)), -1, 8.2, 'cantera', 'azotea'); solido(f, P(r(-34.8, 2.7, -30.2, 6.6)), -1, 8.2, 'cantera', 'azotea')
  solido(f, P(r(-11, -7.1, -5.1, 7.2)), -1, 9, 'cantera', 'azotea')
  solido(f, P(r(28.5, -11, 38.5, 12.8)), 9, 13, 'cantera', 'azotea'); solido(f, P(r(1, -8, 19, 9)), 9, 12, 'cantera', 'azotea')
  if (detalle) for (const [e, n, h, y] of [[-26, 14, 1.3, 7.5], [-19, 18, 1.1, 7.5], [-24, -17, 1.3, 8.7], [4, 17, 1.2, 9.3], [13, -19, 1.4, 9.3], [6, -20, 1.1, 9.3]]) f.prisma(P(r(e, n, e + 2.6, n + 1.8)), y, y + h, 'metal')

  // Entrada en la esquina nororiente: cancel de vidrio bajo un friso de cantera, junto al muro con el nombre.
  const [a, b] = P([[41.4, 16.3], [23.1, 16.3]]), l = 18.3
  vano(f, a, b, l / 2, 0, l, 6.5, 'vidrio', { s: 0.05 })
  for (const y of [3.1, 4.8, 6.3]) vano(f, a, b, l / 2, y, l, 0.16, 'metal', { s: 0.12 })
  for (let i = 0; i <= (detalle ? 12 : 6); i++) vano(f, a, b, 0.1 + (l - 0.2) * i / (detalle ? 12 : 6), 0, 0.12, 6.4, 'metal', { s: 0.11 })
  f.prisma(P(r(23, 16.3, 41.6, 17)), 6.5, 10, 'cantera')
  for (const y of [3.4, 5.3, 7.2, 9]) if (detalle) vano(f, ...P([[22.9, 16.4], [22.9, 26.5]]), 5.05, y, 10.1, 0.05, 'cantera-oscura', { s: 0.03 })

  // Escudo, siglas y cita en el muro que mira al oriente (u crece hacia el norte).
  const L = lugar(22.9, 16.4, -90), pieza = (pts, v = -0.16, panel = 'metal') => perfil(f, L, pts, v, 0.05, panel)
  const circulo = (radio, v, panel) => pieza(Array.from({ length: detalle ? 20 : 8 }, (_, i) => { const t = i / (detalle ? 20 : 8) * 2 * Math.PI; return [4.4 + radio * Math.cos(t), 8.45 + radio * Math.sin(t)] }), v, panel)
  circulo(0.95, -0.12, 'metal'); circulo(0.68, -0.16, 'cantera-oscura'); pieza([[4.1, 8.75], [4.1, 8.3], [4.4, 7.95], [4.7, 8.3], [4.7, 8.75]], -0.2)
  const y0 = 7.95, letra = (u, piezas) => { for (const q of piezas) pieza(q.map(([x, y]) => [u + x, y0 + y])) }
  letra(5.6, [[[0, 0.25], [0.2, 0.25], [0.2, 1.2], [0, 1.2]], [[0.55, 0.25], [0.7, 0.25], [0.7, 1.2], [0.55, 1.2]], [[0, 0.25], [0.2, 0], [0.5, 0], [0.7, 0.25]]])
  letra(6.45, [[[0, 0], [0.16, 0], [0.5, 1.2], [0.34, 1.2]], [[0.66, 0], [0.86, 0], [0.52, 1.2], [0.34, 1.2]], [[0.2, 0.38], [0.68, 0.38], [0.64, 0.52], [0.24, 0.52]]])
  letra(7.5, [[[0, 0], [0.14, 0], [0.14, 1.2], [0, 1.2]], [[0.66, 0], [0.8, 0], [0.8, 1.2], [0.66, 1.2]], [[0.6, 0], [0.8, 0], [0.2, 1.2], [0, 1.2]]])
  letra(8.5, [[[0, 0], [0.18, 0], [0.18, 1.2], [0, 1.2]], [[0, 0], [0.7, 0], [0.7, 0.16], [0, 0.16]]])
  pieza([[3.3, 7.3], [9.2, 7.3], [9.2, 7.38], [3.3, 7.38]], -0.08)
  if (detalle) for (const [u0, u1, y] of [[4.6, 9.1, 6.75], [4.4, 9.1, 6.3], [4.7, 9.1, 5.85], [7.9, 9.1, 5.35]]) for (let u = u0; u < u1 - 0.2; u += 0.62) pieza([[u, y], [Math.min(u + 0.48, u1), y], [Math.min(u + 0.48, u1), y + 0.17], [u, y + 0.17]], -0.07)

  // Bloque de cantera labrada de Federico Cantú, de 3.5 m, frente a la entrada.
  const K = lugar(30, 24, 0)
  f.prisma(K.pl(-0.95, 0.95, -0.95, 0.95), -1, 0.4, 'concreto')
  f.prisma(K.pl(-0.75, 0.75, -0.75, 0.75), 0.4, 3.9, 'cantera-oscura')
  if (detalle) {
    f.tubo(K.at(0.45, 0.5, 0.78), K.at(0.45, 3.5, 0.78), 0.2, 'cantera-oscura', 8); f.prisma(K.pl(0.18, 0.75, 0.7, 1.02), 3.5, 3.75, 'cantera-oscura')
    f.tubo(K.at(-0.3, 0.8, 0.76), K.at(-0.1, 1.9, 0.8), 0.24, 'cantera-oscura', 6); f.tubo(K.at(-0.1, 1.9, 0.76), K.at(-0.25, 2.8, 0.78), 0.2, 'cantera-oscura', 6); f.tubo(K.at(-0.25, 2.8, 0.76), K.at(-0.25, 3.15, 0.78), 0.15, 'cantera-oscura', 6)
    f.tubo(K.at(-0.5, 0.6, -0.76), K.at(0.4, 3, -0.78), 0.09, 'cantera-oscura', 5); f.tubo(K.at(0.5, 0.6, -0.76), K.at(-0.4, 3, -0.78), 0.09, 'cantera-oscura', 5)
  }
  // Plataforma de la entrada.
  f.prisma(P(r(23, 17, 42, 22)), -1, 0.12, 'concreto')
  return f
}
