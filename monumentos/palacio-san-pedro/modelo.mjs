// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, tapa, torno, vano } from '../piezas.mjs'

export const PANELES = {
  blanco: [0, '#ebe9e3'], ventana: [1, '#7f9f9b'], concreto: [2, '#c9c7c0'], 'piedra-negra': [3, '#45464a'],
  azotea: [4, '#a6a89d'], 'metal-verde': [5, '#23866a'], 'metal-rojo': [6, '#bf3543'], metal: [7, '#2f3336'],
}
export const ficha = {
  name: 'Palacio Municipal de San Pedro Garza García', center: [-100.40251, 25.66519], height_m: 12, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Presidencia Municipal de San Pedro', 'Alcaldía de San Pedro'], estimada: true, quita: [[0.4, 0.5, 11]], vista: { zoom: 18.5, rumbo: 302, inclinacion: 66 } },
}
const U = 18.95, F = 0.9, V = 21.3, PISO = 4.9, TOPE = 10.6 // medio frente, paño del muro, fondo, plafón y pretil
export function construir(detalle) {
  // Frente hacia la calle Juárez y la plaza; u al norte, v hacia adentro.
  const f = new Forma(PANELES), L = lugar(10.35, -3.35, -68.5), ejes = [-17.4, -5.8, 5.8, 17.4]
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const q = L.pl(-U, U, F, V)

  // Planta alta volada: muro blanco, pretil y azotea hundida.
  f.prisma(q, PISO, TOPE, 'blanco', null)
  const hondo = L.pl(-U + 0.35, U - 0.35, F + 0.35, V - 0.35)
  q.forEach((a, i) => { const j = (i + 1) % 4, [b, c, d] = [q[j], hondo[j], hondo[i]]; f.cara([[a[0], TOPE, a[1]], [b[0], TOPE, b[1]], [c[0], TOPE, c[1]], [d[0], TOPE, d[1]]], 'blanco'); f.cara([[d[0], TOPE, d[1]], [c[0], TOPE, c[1]], [c[0], TOPE - 0.5, c[1]], [d[0], TOPE - 0.5, d[1]]], 'blanco', 0.8) })
  tapa(f, hondo, TOPE - 0.5, 'azotea')
  for (const [u, v] of detalle ? [[-1.5, 13], [8, 12]] : []) caja(u - 0.7, u + 0.7, v - 0.5, v + 0.5, TOPE - 0.5, TOPE + 0.2, 'concreto')

  // Cinta corrida de ventanas entre los machones y en los costados.
  const cinta = (a, b, y0, y1, n, s) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    vano(f, a, b, l / 2, y0, l, y1 - y0, 'ventana', { s })
    if (detalle) for (let i = 0; i <= n; i++) vano(f, a, b, l * i / n, y0, 0.09, y1 - y0, 'metal', { s: s + 0.03 })
    if (detalle) for (const y of [y0 - 0.05, y1 - 0.05]) vano(f, a, b, l / 2, y, l, 0.1, 'metal', { s: s + 0.03 })
  }
  cinta(L.pt(-U, F), L.pt(-6.2, F), 7.9, 8.85, 9, 0.05); cinta(L.pt(6.2, F), L.pt(U, F), 7.9, 8.85, 9, 0.05)
  cinta(L.pt(-U, V), L.pt(-U, F), 7.9, 8.85, 14, 0.05); cinta(L.pt(U, F), L.pt(U, V), 7.9, 8.85, 14, 0.05)

  // Cuerpo central: ventanal, faldón superior y balcón de sesiones con el escudo.
  cinta(L.pt(-5.4, F), L.pt(5.4, F), 6.7, 8.45, 8, 0.05)
  if (detalle) { const a = L.pt(-5.4, F), b = L.pt(5.4, F); vano(f, a, b, 5.4, 7.6, 10.8, 0.08, 'metal', { s: 0.09 }) }
  caja(-5.45, 5.45, 0.15, F, 8.45, TOPE, 'blanco'); caja(-5.45, 5.45, 0.35, F, PISO, 6.1, 'concreto')
  caja(-5, 5, -1.15, F, 5.15, 6.75, 'blanco')
  { const w = (u, y) => L.at(u, y, -1.2); f.cara([w(0, 5.5), w(0.36, 5.72), w(0.42, 6.45), w(-0.42, 6.45), w(-0.36, 5.72)], 'metal') }

  // Machones que rematan en capiteles abiertos, y tres filas de columnas.
  for (const u of ejes) {
    const a = u - 0.36, b = u + 0.36, pf = [[F, TOPE + 0.04], [0, TOPE + 0.04], [-0.25, TOPE - 0.35], [-0.75, 5.3], [-0.5, PISO - 0.1], [F, PISO - 0.1]]
    f.cara(pf.map(([v, y]) => L.at(b, y, v)).reverse(), 'blanco', 0.96); f.cara(pf.map(([v, y]) => L.at(a, y, v)), 'blanco', 0.96)
    for (let i = 0; i + 1 < pf.length; i++) { const [[v, y], [w, z]] = [pf[i], pf[i + 1]]; f.cara([L.at(b, y, v), L.at(a, y, v), L.at(a, z, w), L.at(b, z, w)], 'blanco') }
    for (const v of detalle ? [0.9, 11, 20.4] : [0.9, 20.4]) {
      const abajo = L.pl(u - 0.42, u + 0.42, v - 0.42, v + 0.42), arriba = L.pl(u - 1.25, u + 1.25, v - 0.9, v + 1.25)
      f.prisma(abajo, -1, 3.6, 'concreto', null)
      abajo.forEach((p, i) => { const j = (i + 1) % 4; f.cara([[p[0], 3.6, p[1]], [abajo[j][0], 3.6, abajo[j][1]], [arriba[j][0], PISO, arriba[j][1]], [arriba[i][0], PISO, arriba[i][1]]], 'concreto', 0.92) })
    }
    if (detalle) caja(u - 0.45, u + 0.45, 1.5, 20.5, PISO - 0.45, PISO, 'concreto')
  }

  // Planta baja abierta: núcleo oscuro al fondo, plataforma de granito negro con escalinata al norte.
  caja(-6.6, 6.6, 9, 20.6, -1, PISO, 'piedra-negra'); caja(6.6, U, 15.5, 20.8, -1, PISO, 'concreto')
  caja(-4.9, 6.2, 0.5, 9, -1, 1.5, 'piedra-negra', 'concreto'); caja(6.2, U, 4.4, 15.5, -1, 1.25, 'piedra-negra', 'concreto')
  caja(6.2, 9.2, 0.7, 4.4, -1, 1.3, 'piedra-negra', 'azotea'); caja(15.6, U, 0.7, 4.4, -1, 1.3, 'piedra-negra', 'azotea')
  const pasos = detalle ? 7 : 2
  for (let i = 0; i < pasos; i++) caja(9.2, 15.6, 1 + 3.4 * i / pasos, 4.4, -1, 1.25 * (i + 1) / pasos, 'piedra-negra', 'concreto')
  if (detalle) {
    { const a = L.pt(-6.6, 9), b = L.pt(6.6, 9); vano(f, a, b, 6.6, 4.1, 7, 0.4, 'blanco', { s: 0.08 }) }
    for (const u of [-14.5, -11.6, -8.7, 8.7, 11.6, 14.5]) for (const v of [3.5, 7]) { const [w, z] = [L.at(u - 0.5, PISO - 0.02, v), L.at(u + 0.5, PISO - 0.02, v)], [m, k] = [L.at(u + 0.5, PISO - 0.02, v + 0.25), L.at(u - 0.5, PISO - 0.02, v + 0.25)]; f.cara([w, k, m, z], 'blanco', 1.2) }
    for (const u of [7.2, 8.3, 16.4, 17.6]) torno(f, L.pt(u, 1.6), [[0.2, 1.3], [0.38, 1.7], [0.3, 1.72]], 6, 'concreto')
  }

  // Marco tricolor con la campana.
  const g = detalle ? 0.14 : 0.18, y = 11.86
  for (const s of [-1, 1]) {
    const p = s < 0 ? 'metal-verde' : 'metal-rojo', [a, b] = [s * 6, s * 2]
    caja(Math.min(a, b), Math.max(a, b), 0.35, 0.35 + g * 2, y - g, y + g, p); caja(s * 5.4 - g, s * 5.4 + g, 0.35, 0.35 + g * 2, TOPE - 0.1, y - g, p)
  }
  f.tubo(L.at(-2, y, 0.5), L.at(2, y, 0.5), 0.05, 'blanco', 4)
  if (detalle) torno(f, L.pt(0, 0.5), [[0.3, 11.2], [0.24, 11.32], [0.17, 11.62], [0, 11.8]], 8, 'metal')
  return f
}
