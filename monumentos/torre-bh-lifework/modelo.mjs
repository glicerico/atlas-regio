// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido, tapa } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#3d4d5e'], 'vidrio-oscuro': [1, '#262d36'], 'vidrio-claro': [2, '#7d97a8'], 'metal-negro': [3, '#23262b'], lamina: [4, '#4b4a4b'], 'aplanado-gris': [5, '#8d837e'], azotea: [6, '#c4c1b9'], 'azotea-verde': [7, '#6d8250'] }
export const ficha = {
  name: 'Torre BH Lifework', center: [-100.38577, 25.67161], height_m: 133,
  height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['BH Lifework'], lista: false, estimada: true, iluminado: false, quita: [[-0.1, 0.1, 18], [-6, -33, 14]], vista: { zoom: 16.6, rumbo: 325, inclinacion: 70 } },
}
// Planta de la torre medida en foto aérea: lienzo plano al surponiente y un paño curvo al suroriente. Altura estimada por los pisos (33 sobre la calle) y por su inclinación en la foto aérea.
const L = lugar(-25.9, -43.9, 17.5), LOBBY = 7, TERRAZA = 40, PISO = 4, LOSA = TERRAZA + 22 * PISO - 0.6, H = 133

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(9), pt = L.pt
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1, y1b = y1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1b, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
  }
  const en = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, t = 1) => solido(f, L.pl(u0, u1, v0, v1), y0, y1, panel, techo, t)
  // Curvas del lado oriente: el frente sur se abomba y dobla en arista hacia el oriente.
  const curva = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]] })
  const nc = detalle ? 7 : 3, sur = curva([20.2, 1.9], [29, -0.6], [38.6, 4.2], nc).map(([u, v]) => pt(u, v)), este = curva([38.6, 4.2], [41, 8.2], [40.6, 14.5], detalle ? 4 : 2).map(([u, v]) => pt(u, v))
  const planta = [pt(0, 0), pt(18.6, 0), pt(18.6, 1.9), ...sur, ...este.slice(1), pt(40.6, 36.5), pt(0, 36.5)]
  const corona = LOSA + 3.6

  // Cuerpo, con la losa de azotea por debajo del pretil de cristal.
  f.prisma(planta, LOBBY, LOSA, 'vidrio-oscuro', null); tapa(f, planta, LOSA, 'azotea')
  /** Paño de cristal por pisos, cada uno con su tono; `banda` pone el entrepiso saliente. */
  const pano = (a, b, y0, n, h, vidrio, { banda, alto = 0.9, s = 0.3, tramos = 1 } = {}) => {
    const g = detalle ? 1 : 3, m = Math.round(n / g), d = n * h / m
    for (let k = 0; k < m; k++) {
      const y = y0 + k * d
      if (detalle) for (let i = 0; i < tramos; i++) liso(en(a, b, i / tramos), en(a, b, (i + 1) / tramos), y, y + d, vidrio, 0.07, 0.9 + 0.06 * Math.floor(r() * 4) + y / 700)
      if (banda) liso(a, b, y + d - alto * (detalle ? 0.5 : 1), y + d + alto * (detalle ? 0.5 : 1), banda, s)
    }
    if (!detalle) liso(a, b, y0, y0 + n * h, vidrio, 0.07)
  }
  const [abajo, ha, na, nb] = [LOBBY, (TERRAZA - LOBBY) / 9, 9, 22]
  const lados = [[pt(0, 0), pt(18.6, 0), 3], [pt(0, 36.5), pt(0, 0), 5]]
  for (const [a, b, tramos] of lados) { // lienzos planos: juntas finas y claras en cada piso
    pano(a, b, abajo, na, ha, 'vidrio', { banda: 'lamina', alto: 0.5, s: 0.12, tramos }); pano(a, b, TERRAZA, nb, (LOSA - TERRAZA) / nb, 'vidrio', { banda: 'lamina', alto: 0.5, s: 0.12, tramos })
  }
  if (detalle) for (const v of [9, 18, 27]) liso(pt(0, v + 0.5), pt(0, v - 0.5), TERRAZA, LOSA, 'aplanado-gris', 0.09, 0.55) // columnas que se adivinan tras el cristal
  const curvas = [sur, este]
  for (const c of curvas) for (let i = 0; i + 1 < c.length; i++) { // paño curvo: entrepisos negros muy marcados
    pano(c[i], c[i + 1], abajo, na, ha, 'vidrio', { banda: 'metal-negro', alto: 1.1, s: 0.45 }); pano(c[i], c[i + 1], TERRAZA, nb, (LOSA - TERRAZA) / nb, 'vidrio', { banda: 'metal-negro', alto: 1.1, s: 0.45 })
  }
  liso(pt(40.6, 22), pt(40.6, 36.5), LOBBY, corona, 'lamina', 0.1, 0.8); liso(pt(40.6, 14.5), pt(40.6, 22), LOBBY, corona, 'lamina', 0.25, 1.25) // testero ciego del núcleo
  if (detalle) for (let k = 1; k < 9; k++) liso(pt(40.6, 14.5), pt(40.6, 36.5), LOBBY + k * 14 - 0.15, LOBBY + k * 14 + 0.15, 'metal-negro', 0.3)
  pano(pt(40.6, 36.5), pt(0, 36.5), TERRAZA, nb, (LOSA - TERRAZA) / nb, 'vidrio-oscuro', { banda: 'lamina', alto: 0.8, s: 0.12, tramos: 3 })

  // Corona: pretil de cristal claro, sombra del nudo entre lienzo y curva, y marco a la altura de la terraza.
  const borde = [[pt(0, 36.5), pt(0, 0)], [pt(0, 0), pt(18.6, 0)], ...curvas.flatMap((c) => c.slice(1).map((b, i) => [c[i], b])), [pt(40.6, 36.5), pt(0, 36.5)]]
  for (const [a, b] of borde) { liso(a, b, LOSA, corona, 'vidrio-claro', 0.12); liso(b, a, LOSA, corona, 'vidrio-claro', 0.02, 0.8); if (detalle) liso(a, b, corona - 0.35, corona, 'metal-negro', 0.2) }
  liso(pt(18.6, 0), pt(18.6, 1.9), LOBBY, corona, 'metal-negro', 0.05); liso(pt(18.6, 1.9), pt(20.2, 1.9), LOBBY, corona - 1.6, 'metal-negro', 0.1)
  for (const [a, b] of borde.slice(0, -1)) liso(a, b, TERRAZA - 0.5, TERRAZA + 0.5, 'aplanado-gris', 0.5)
  // Núcleo al oriente, que asoma sobre la azotea.
  tapa(f, [[25.8, 13.8], [40.5, 13.8], [40.5, 36.4], [19.7, 36.4], [19.6, 21.2]].map(([u, v]) => pt(u, v)), LOSA + 0.08, 'metal-negro') // patio hundido, siempre en sombra
  caja(28.7, 40.5, 18.4, 38.4, LOBBY, H, 'lamina', 'azotea', 0.9)
  if (detalle) caja(32.6, 34.6, 26, 38.5, H - 0.1, H + 0.02, 'metal-negro')

  // Vestíbulo remetido y pórtico negro hacia el bulevar.
  f.prisma([[1.5, 1.8], [36, 5], [38, 14], [38, 34], [1.5, 34]].map(([u, v]) => pt(u, v)), -1, LOBBY, 'vidrio-claro', null, 0.55)
  for (const [u, v] of [[0.6, 0.6], [9.5, 0.6], [18.4, 1.4], [29, 1.6], [37.8, 5], [39.6, 13]]) if (detalle || u < 1 || u > 37) caja(u - 0.5, u + 0.5, v - 0.5, v + 0.5, -1, LOBBY, 'metal-negro')
  caja(12.7, 30, -15, -0.5, 5.6, 6.6, 'metal-negro', 'azotea', 1.2)
  for (const [u, v] of [[14.5, -13], [28.2, -13], [14.5, -7], [28.2, -7]]) caja(u - 0.6, u + 0.6, v - 0.6, v + 0.6, -1, 5.6, 'metal-negro')

  // Estacionamiento de lámina oscura que llena el predio hacia el norte, con jardín en la azotea.
  const predio = [[-27, -28.9], [-5.7, 41.9], [34.9, 10.2], [32.1, 0], [16.5, 5.3], [1.5, -39]], alto = [36.8, TERRAZA, TERRAZA, TERRAZA, TERRAZA, 36.8]
  const pp = P(predio), jardin = P([[-12.5, 8], [-5.2, 37.5], [20, 18], [11, 6]])
  const pies = [...pp].reverse(), techo = [...alto].reverse()
  f.prisma(pies, -1, techo, 'lamina', null); tapa(f, pies, techo, 'azotea'); tapa(f, [...jardin].reverse(), TERRAZA + 0.35, 'azotea-verde')
  if (detalle) {
    // Pliegues verticales con perforaciones, y una franja clara junto a la torre.
    for (const [a, b, n] of [[pp[1], pp[0], 14], [pp[2], pp[1], 11], [pp[3], pp[2], 2]]) for (let i = 0; i < n; i++) if (i % 2) liso(en(a, b, i / n), en(a, b, (i + 1) / n), 0, 36.6, 'metal-negro', 0.15, 1.6)
    liso(en(pp[1], pp[0], 0.86), pp[0], 8, 36.4, 'aplanado-gris', 0.35)
    for (const [a, b] of [[pp[1], en(pp[1], pp[0], 0.7)], [pp[2], pp[1]], [pp[3], pp[2]]]) liso(a, b, TERRAZA - 1, TERRAZA + 1.2, 'vidrio-claro', 0.05, 0.9)
    for (let i = 0; i < 6; i++) { const [x, z] = en(en(pp[1], pp[0], 0.12 + i * 0.08), pp[4], 0.16 + 0.1 * (i % 2)); f.caja(x, z, 2.6, 2.6, TERRAZA - 0.6, TERRAZA + 1, 'lamina', 0.3, 'azotea-verde') }
  }
  return f
}
