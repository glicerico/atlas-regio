// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, P, franja, lugar, perfil, tapa, torno, vanos } from '../piezas.mjs'

export const PANELES = { metal: [0, '#ccd0d4'], vidrio: [1, '#2b5b87'], 'metal-amarillo': [2, '#e3b02c'], azotea: [3, '#b7b5b0'], sombra: [4, '#26313a'], concreto: [5, '#c3c0b8'], acero: [6, '#8b8683'], vitral: [7, '#d8d2a8'] }
export const ficha = {
  // El edificio mide unos 46 m; la altura incluye la antena de celosía de la azotea.
  name: 'Torre de Rectoría UANL', center: [-100.31041, 25.72549], height_m: 84, height_source: ESTIMADA,
  visor: { nota: 'La altura incluye la antena; el edificio mide unos 46 m.', categoria: 'Universidades', alias: ['Rectoría UANL', 'Rectoría de la UANL'], estimada: true, quita: [[0.3, 0.1, 9], [-25.5, -31.4, 14]], vista: { zoom: 17.3, rumbo: 318, inclinacion: 68 } },
}
const PISO = 3.53, B0 = 3.4, TOPE = 46

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(11), l = detalle ? 8 : 4
  // Fachada de vidrio con franjas amarillas en cada entrepiso, pretil de lámina y columnas redondas entre los tramos.
  const fachada = (a, b, tramos, pisos, tope, postes) => {
    const [p, q] = P([a, b]), alto = B0 + pisos * PISO
    muro(f, p, q, -1, B0, { piso: 5, pano: 6, vidrio: 'sombra', variacion: 0.2, r, detalle })
    if (detalle) muro(f, p, q, B0, alto, { piso: PISO, pano: 2.9, losa: 'metal-amarillo', saliente: 0.14, canto: 0.92, sencilla: true, variacion: 0.28, r })
    else { muro(f, p, q, B0, alto, { piso: PISO, pano: 100, variacion: 0.1, r }); for (let k = 0; k < pisos; k++) franja(f, p, q, B0 + k * PISO, B0 + k * PISO, 0.92, 'metal-amarillo', 0.14) }
    franja(f, p, q, alto, alto, 0.92, 'metal-amarillo', 0.14)
    muro(f, p, q, alto, tope, { piso: 9, pano: 100, vidrio: 'metal', variacion: 0, detalle })
    for (let i = 0; i <= tramos; i++) if (postes(i)) torno(f, [p[0] + (q[0] - p[0]) * i / tramos, p[1] + (q[1] - p[1]) * i / tramos], [[0.36, -1], [0.36, tope + 0.15], [0, tope + 0.15]], l, 'metal')
  }
  const ciego = (a, b, tope, y0 = -1) => muro(f, ...P([a, b]), y0, tope, { piso: 99, pano: 100, vidrio: 'metal', variacion: 0, detalle })
  // Torre: caras largas de vidrio; las cabeceras son ciegas y al norte sobresale el cubo de elevadores.
  const [O, E, S, N, NC, OC] = [-16.7, 17.1, -7.3, 7.2, 13, 9]
  fachada([O, S], [E, S], 6, 11, TOPE, () => true)
  ciego([E, S], [E, NC], TOPE); ciego([E, NC], [OC, NC], TOPE); ciego([OC, NC], [OC, N], TOPE)
  fachada([OC, N], [O, N], 5, 11, TOPE, (i) => i > 0)
  ciego([O, N], [O, S], TOPE)
  // Azotea hundida tras el pretil, con cuartos de máquinas.
  tapa(f, P([[O, S], [E, S], [E, NC], [OC, NC], [OC, N], [O, N]]), TOPE - 1, 'azotea')
  for (const [a, b] of [[[E, S], [O, S]], [[E, NC], [E, S]], [[OC, NC], [E, NC]], [[OC, N], [OC, NC]], [[O, N], [OC, N]], [[O, S], [O, N]]]) ciego(a, b, TOPE, TOPE - 1)
  f.prisma(P([[9.6, 2], [15.5, 2], [15.5, 11.5], [9.6, 11.5]]), TOPE - 1, TOPE + 1.2, 'metal', 'azotea')
  if (detalle) for (const [e, n] of [[-6, 1], [-6, 4], [3, 2.5]]) f.prisma(P([[e, n], [e + 3, n], [e + 3, n + 2.2], [e, n + 2.2]]), TOPE - 1, TOPE + 0.5, 'acero')
  // Escudo en la cabecera oriente.
  const Lo = lugar(E, 2.9, -90), disco = (radio, v, panel) => perfil(f, Lo, Array.from({ length: detalle ? 24 : 10 }, (_, i) => { const a = i / (detalle ? 24 : 10) * 2 * Math.PI; return [radio * Math.cos(a), 30.6 + radio * Math.sin(a)] }), v, 0.1, panel)
  disco(2.25, -0.16, 'vitral'); disco(1.62, -0.24, 'sombra')
  perfil(f, Lo, [[-0.75, 31.4], [-0.75, 30.4], [0, 29.6], [0.75, 30.4], [0.75, 31.4]], -0.32, 0.1, 'vitral')
  // Reflectores sobre el pretil.
  if (detalle) {
    for (let i = 0; i <= 6; i++) { const e = O + (E - O) * i / 6, [a, b] = P([[e, S], [e, S - 1]]); f.tubo([a[0], TOPE, a[1]], [b[0], TOPE + 0.9, b[1]], 0.07, 'acero', 3) }
    const [a, b] = P([[E + 0.9, S], [E + 0.9, NC]]); f.tubo([a[0], TOPE + 0.5, a[1]], [b[0], TOPE + 0.5, b[1]], 0.07, 'acero', 3)
    for (let i = 0; i < 6; i++) { const n = S + 1 + i * 3.6, [c, d] = P([[E - 0.2, n], [E + 1.1, n]]); f.tubo([c[0], TOPE - 0.2, c[1]], [d[0], TOPE + 0.5, d[1]], 0.07, 'acero', 3) }
  }
  // Antena de celosía.
  const [ax, az] = P([[-11.5, -1.6]])[0], y0 = TOPE - 1, y1 = 76, pata = (i, y) => { const g = 1.45 - 1.15 * (y - y0) / (y1 - y0), s = [[-1, -1], [1, -1], [1, 1], [-1, 1]][(i + 4) % 4]; return [ax + s[0] * g, y, az + s[1] * g] }
  const n = detalle ? 14 : 4
  for (let i = 0; i < 4; i++) {
    f.tubo(pata(i, y0), pata(i, y1), detalle ? 0.1 : 0.16, 'acero', 3)
    for (let k = 0; k < n; k++) { const a = y0 + (y1 - y0) * k / n, b = y0 + (y1 - y0) * (k + 1) / n; f.tubo(pata(i + (k % 2), a), pata(i + 1 - (k % 2), b), detalle ? 0.055 : 0.1, 'acero', 3) }
  }
  f.tubo([ax, y1 - 1, az], [ax, ficha.height_m, az], 0.12, 'acero', 4)
  if (detalle) for (const [y, dx, dz] of [[53.5, 1.7, 1], [64, -1.3, 0.8]]) torno(f, [ax + dx, az + dz], [[0.1, y - 0.6], [0.6, y], [0.1, y + 0.6]], 8, 'metal')

  // Departamento Escolar y de Archivo: escuadra de tres niveles unida a la torre.
  const t2 = 12.4, nada = () => false
  fachada([-3.0, -42.8], [-3.6, -7.3], 6, 2, t2, (i) => i < 6)
  fachada([-51.9, -42.5], [-3.0, -42.8], 8, 2, t2, (i) => i < 8)
  fachada([-51.9, -23.4], [-51.9, -42.5], 3, 2, t2, (i) => i < 3)
  fachada([-9.6, -23.7], [-51.9, -23.4], 7, 2, t2, () => true)
  fachada([-9.6, -7.3], [-9.6, -23.7], 3, 2, t2, nada)
  tapa(f, P([[-3.0, -42.8], [-3.6, -7.3], [-9.6, -7.3], [-9.6, -23.7], [-51.9, -23.4], [-51.9, -42.5]]), t2 - 0.6, 'azotea')
  for (const [a, b] of [[[-3.6, -7.3], [-3, -42.8]], [[-3, -42.8], [-51.9, -42.5]], [[-51.9, -42.5], [-51.9, -23.4]], [[-51.9, -23.4], [-9.6, -23.7]], [[-9.6, -23.7], [-9.6, -7.3]]]) ciego(a, b, t2, t2 - 0.6)
  if (detalle) for (const e of [-44, -33, -20]) f.prisma(P([[e, -35], [e + 4, -35], [e + 4, -31], [e, -31]]), t2 - 0.6, t2 + 0.9, 'metal')
  // Planta baja clara con ventanas y marquesina curva hacia la explanada.
  const [pa, pb] = P([[-3, -43], [-3.5, -8]])
  franja(f, pa, pb, -1, -1, 4.4, 'metal', 0.06); vanos(f, pa, pb, 6, 1.1, 2.6, 1.9, 'sombra', { s: 0.1 })
  const M = lugar(-51.9, -42.5, 0)
  perfil(f, { at: (u, y, v) => M.at(v, y, u) }, [[-4.6, 3.1], [-0.1, 3.1], [-0.1, 3.75], [-4.6, 3.75], [-4.95, 3.42]], 0.5, 36, 'metal')
  for (let i = 0; i < (detalle ? 7 : 3); i++) torno(f, M.pt(2 + i * 32.5 / (detalle ? 6 : 2), -3.9), [[0.2, -1], [0.2, 3.1]], detalle ? 6 : 4, 'metal')

  // Terraza de acceso, asta y letras de la UANL.
  f.prisma(P([[-3, -47], [19, -41], [19, -7.3], [-3, -7.3]]), -1, 0.5, 'concreto')
  f.prisma(P([[-9, -52], [1, -52], [1, -43], [-9, -43]]), -1, 0.9, 'concreto')
  torno(f, P([[-4, -48.5]])[0], [[1.5, 0], [1.5, 2.6], [0.34, 2.7], [0.3, 13], [0.14, 27], [0, 27.1]], l, 'metal')
  const L = lugar(8, -42.3, -30), g = 0.75, c = 'metal-amarillo', h = (y) => 0.5 + y
  const letra = (u0, piezas) => { for (const p of piezas) perfil(f, L, p.map(([u, y]) => [u0 + u, h(y)]), -g, g, c) }
  letra(0, [[[0, 0.7], [0.6, 0.7], [0.6, 2.7], [0, 2.7]], [[1.4, 0.7], [2, 0.7], [2, 2.7], [1.4, 2.7]], [[0, 0.7], [0.45, 0], [1.55, 0], [2, 0.7]]])
  letra(2.4, [[[0, 0], [0.65, 0], [1.35, 2.7], [0.8, 2.7]], [[1.55, 0], [2.2, 0], [1.4, 2.7], [0.85, 2.7]], [[0.6, 0.65], [1.6, 0.65], [1.5, 1.15], [0.7, 1.15]]])
  letra(5, [[[0, 0], [0.55, 0], [0.55, 2.7], [0, 2.7]], [[1.45, 0], [2, 0], [2, 2.7], [1.45, 2.7]], [[1.4, 0], [2, 0], [0.6, 2.7], [0, 2.7]]])
  letra(7.4, [[[0, 0], [0.6, 0], [0.6, 2.7], [0, 2.7]], [[0, 0], [1.8, 0], [1.8, 0.6], [0, 0.6]]])
  return f
}
