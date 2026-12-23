// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil, solido } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#29333a'], 'vidrio-oscuro': [1, '#1f252c'], 'metal-gris': [2, '#535b61'], 'metal-claro': [3, '#dfe3e2'], lamina: [4, '#4c4f54'], azotea: [5, '#c3c0b8'], 'vidrio-claro': [6, '#8ea6b0'], 'metal-negro': [7, '#24282d'] }
export const ficha = {
  name: 'Torre BH', center: [-100.37419, 25.66973], height_m: 97,
  height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['Business Hub', 'BH Monterrey'], lista: false, estimada: true, iluminado: false, quita: [[-0.4, -6, 16], [-0.6, 14, 16], [-1, 35, 14]], vista: { zoom: 17.1, rumbo: 325, inclinacion: 68 } },
}
// Torre de oficinas de 24 pisos: 10 de estacionamiento, una terraza abierta y 13 de oficinas. Alturas de satélite y de la inclinación en foto aérea.
const L = lugar(-14.3, -18, -0.5), A = 27.6, F = 42.5, FR = 8.4, LOBBY = 8, TERRAZA = 38, OFIC = 42.3, AZOTEA = 91, H = 97

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(3), pt = L.pt
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
  }
  const en = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, t = 1) => solido(f, L.pl(u0, u1, v0, v1), y0, y1, panel, techo, t)
  /** Cristal por pisos con entrepiso saliente. */
  const pisos = (a, b, y0, y1, n, banda, { alto = 0.5, s = 0.18, tramos = 1, vidrio = 'vidrio' } = {}) => {
    const m = detalle ? n : Math.max(2, Math.round(n / 3)), d = (y1 - y0) / m
    if (!detalle) liso(a, b, y0, y1, vidrio, 0.06)
    for (let k = 0; k < m; k++) {
      const y = y0 + k * d
      if (detalle) for (let i = 0; i < tramos; i++) liso(en(a, b, i / tramos), en(a, b, (i + 1) / tramos), y, y + d, vidrio, 0.06, 0.88 + 0.08 * Math.floor(r() * 4))
      if (banda) liso(a, b, y, y + alto * (detalle ? 1 : 1.6), banda, s)
    }
  }
  // Cuerpos: cabeza de cristal al frente y nave de atrás, partidos por la terraza abierta del piso 11.
  const cabeza = [-0.6, A + 0.6, 0, FR], nave = [0, A, FR, F]
  for (const [q, tramos] of [[cabeza, 3], [nave, 4]]) {
    const [u0, u1, v0, v1] = q
    caja(u0, u1, v0, v1, LOBBY, TERRAZA, 'vidrio-oscuro', 'azotea'); caja(u0, u1, v0, v1, OFIC, AZOTEA - 0.8, 'vidrio-oscuro', 'azotea')
    const lado = q === cabeza ? { alto: 0.55, tramos: 1 } : { alto: 1.1, tramos, s: 0.25 }
    for (const [y0, y1, n] of [[LOBBY, TERRAZA, 9], [OFIC, AZOTEA, 13]]) {
      pisos(pt(u1, v0), pt(u1, v1), y0, y1, n, 'metal-gris', lado); pisos(pt(u0, v1), pt(u0, v0), y0, y1, n, 'metal-gris', lado)
      if (q === cabeza) pisos(pt(u0, v0), pt(u1, v0), y0, y1, n, 'metal-gris', { alto: 0.55, tramos: 5 })
      else pisos(pt(u1, v1), pt(u0, v1), y0, y1, n, 'metal-gris', { alto: 0.8, tramos: 2 })
    }
  }
  // Terraza: núcleo remetido, columnas y plafón claro.
  caja(3, A - 3, 5, F - 3, TERRAZA, OFIC, 'vidrio-claro', null, 0.2); caja(-0.5, A + 0.5, 0.1, F, OFIC - 0.3, OFIC + 0.1, 'metal-claro')
  if (detalle) for (const u of [2.5, 10, 17.6, 25.1]) for (const v of [1.4, 9.4, 17.8, 26.2, 34.6]) if (v < 2 || u < 3 || u > 25) f.caja(...pt(u, v), 0.8, 0.8, TERRAZA, OFIC, 'metal-gris')
  for (const [a, b] of [[pt(-0.6, 0), pt(A + 0.6, 0)], [pt(A + 0.6, 0), pt(A + 0.6, FR)], [pt(-0.6, FR), pt(-0.6, 0)]]) liso(a, b, TERRAZA, TERRAZA + 1.1, 'vidrio-claro', 0.05, 0.8)
  // Pretiles, núcleo de escaleras al norte y equipo tras una celosía oscura.
  for (const [a, b] of [[pt(-0.6, 0), pt(A + 0.6, 0)], [pt(A + 0.6, 0), pt(A + 0.6, FR)], [pt(A, FR), pt(A, F)], [pt(A, F), pt(0, F)], [pt(0, F), pt(0, FR)], [pt(-0.6, FR), pt(-0.6, 0)]]) { liso(a, b, AZOTEA - 0.5, AZOTEA + 0.5, 'metal-gris', 0.2); liso(b, a, AZOTEA - 0.8, AZOTEA + 0.5, 'metal-gris', -0.15, 0.8) }
  caja(9, 18.6, F, F + 5, -1, AZOTEA + 1.6, 'metal-gris', 'azotea')
  caja(3.6, A - 2.8, 8.6, 38, AZOTEA - 0.8, H - 1.6, 'metal-negro', 'azotea'); caja(8, A - 5, 14, 33, H - 1.6, H, 'metal-negro', 'azotea')
  if (detalle) for (let i = 0; i < 5; i++) caja(10, 14.6, 10 + i * 0.8, 10.45 + i * 0.8, H - 1.6, H - 0.9, 'azotea')

  // Quilla blanca que recorre el frente.
  caja(9.8, 10.5, -2.3, detalle ? 5 : 1, LOBBY - 0.4, AZOTEA + 3.4, 'metal-claro')

  // Vestíbulo y marquesina facetada sobre cuatro apoyos inclinados.
  caja(1.5, A - 1.5, 3.4, F, -1, LOBBY, 'vidrio-claro', null, 0.6)
  if (detalle) for (const u of [2, 25.6]) for (const v of [12, 22, 32]) caja(u - 0.6, u + 0.6, v - 0.6, v + 0.6, -1, LOBBY, 'metal-gris')
  const p = (u, y, v) => L.at(u, y, v), q = [[-2.6, 7.1, -5.4], [13, 8.6, -7.2], [A + 2.6, 7.1, -5.4], [A + 2.2, 7.4, 3], [-2.2, 7.4, 3]]
  f.cara(q.map(([u, y, v]) => p(u, y + 0.9, v)), 'metal-claro'); f.cara([...q].reverse().map(([u, y, v]) => p(u, y, v)), 'metal-claro', 0.8)
  q.forEach((a, i) => { const b = q[(i + 1) % 5]; f.cara([p(...a), p(...b), p(b[0], b[1] + 0.9, b[2]), p(a[0], a[1] + 0.9, a[2])], 'metal-claro') })
  for (const u of [1.6, 9.6, 17.6, 25.6]) perfil(f, L, [[u - 0.9, -1], [u + 0.5, -1], [u + 1.6, 7.6], [u - 1.2, 7.6]], -3.6, -2.7, 'metal-claro')

  // Estacionamiento de lámina gris: abraza la torre y sigue hacia el norte, con terraza y pérgola arriba.
  const [e0, e1, n0, n1] = [-3.6, A + 3, FR, 65.6]
  caja(e0, 0.4, n0, n1, -1, TERRAZA - 0.6, 'lamina', 'azotea'); caja(A - 0.4, e1, n0, n1, -1, TERRAZA - 0.6, 'lamina', 'azotea'); caja(0.4, A - 0.4, F, n1, -1, TERRAZA - 0.6, 'lamina', 'azotea')
  for (const [a, b] of [[pt(e1, n0), pt(e1, n1)], [pt(e1, n1), pt(e0, n1)], [pt(e0, n1), pt(e0, n0)]]) { liso(a, b, TERRAZA - 1.4, TERRAZA + 0.5, 'metal-gris', 0.15, 1.3); liso(b, a, TERRAZA - 0.6, TERRAZA + 0.5, 'metal-gris', -0.1) }
  liso(pt(e1, 11), pt(e1, 38), TERRAZA - 6.4, TERRAZA - 3.2, 'metal-claro', 0.12); liso(pt(e1, 11.5), pt(e1, 37.5), TERRAZA - 5.9, TERRAZA - 3.7, 'vidrio-claro', 0.18, 0.7)
  if (detalle) {
    for (let i = 1; i < 9; i++) { const v = n0 + i * (n1 - n0) / 9; liso(pt(e1, v), pt(e1, v + 0.25), 0, TERRAZA - 7, 'metal-negro', 0.08); liso(pt(e0, v + 0.25), pt(e0, v), 0, TERRAZA - 2, 'metal-negro', 0.08) }
    for (const v of [50, 57]) { caja(6, 20, v, v + 5, TERRAZA + 3, TERRAZA + 3.3, 'metal-negro'); for (const u of [8, 18]) caja(u - 0.15, u + 0.15, v + 2.3, v + 2.7, TERRAZA - 0.6, TERRAZA + 3, 'metal-negro') }
  }
  return f
}
