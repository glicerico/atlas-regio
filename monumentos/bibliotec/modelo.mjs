// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, tapa, torno } from '../piezas.mjs'

export const PANELES = { 'vidrio-claro': [0, '#7aa6b6'], vidrio: [1, '#2b5264'], metal: [2, '#b3bcc1'], piedra: [3, '#6f6963'], blanco: [4, '#e6e4dd'], madera: [5, '#ad7d52'], azotea: [6, '#c9c5b8'], concreto: [7, '#b5b2a9'] }
export const ficha = {
  name: 'BiblioTEC, Tecnológico de Monterrey', center: [-100.2899, 25.6504], height_m: 30, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['BiblioTEC', 'Biblioteca del Tec'], lista: false, estimada: true, iluminado: false, quita: [[2.6, -2.2, 30]], vista: { zoom: 17.6, rumbo: -38, inclinacion: 64 } },
}
// Medidas de las plantas publicadas por Sasaki, ajustadas al contorno real; alturas medidas sobre la foto frontal de la fachada poniente.
const U = 37.25, V = 23.65, BAJO = 3.6, PISO3 = 13.1, TERRAZA = 17.1, TECHO = 24, ALTO = 26
const VC = 'vidrio-claro', VO = 'vidrio'
const FACHADA = [[BAJO, 5.1, VO], [5.1, 11.6, VC], [11.6, PISO3, VO], [PISO3, 15.6, VC], [15.6, TERRAZA, VO], [TERRAZA, 19.5, VC], [19.5, 21, VO], [21, TECHO, VC], [TECHO, ALTO, VO]]
const PATIO = [...FACHADA.slice(0, 1), [5.1, 7.6, VC], [7.6, 9.1, VO], [9.1, 11.6, VC], ...FACHADA.slice(2)]

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(2.75, -2.2, -0.46), pt = L.pt
  const liso = (a, b, y0, y1, p, t = 1) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], p, t)
  const filas = (a, b, r, de = 0, hasta = 99) => { for (const [y0, y1, p] of r) if (y0 >= de - 0.01 && y1 <= hasta + 0.01) liso(a, b, y0, y1, p) }
  const piso = (u0, u1, v0, v1, y, p, t = 1) => f.cara(L.pl(u0, u1, v0, v1).map(([x, z]) => [x, y, z]), p, t)
  const cielo = (u0, u1, v0, v1, y, p, t = 1) => f.cara(L.pl(u0, u1, v0, v1).reverse().map(([x, z]) => [x, y, z]), p, t)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const [so, se, ne, no] = [pt(-U, -V), pt(U, -V), pt(U, V), pt(-U, V)]
  const tu = 28.75, tv = -5.98 // boca de la terraza en la esquina suroriente
  const e1 = pt(U, tv), s1 = pt(tu, -V)

  // Fachadas: franjas oscuras en los entrepisos y cristal claro.
  filas(so, s1, FACHADA); filas(s1, se, FACHADA, 0, TERRAZA); filas(se, e1, FACHADA, 0, TERRAZA); filas(e1, ne, FACHADA)
  filas(s1, se, FACHADA, TECHO); filas(se, e1, FACHADA, TECHO); filas(ne, no, FACHADA); filas(no, so, FACHADA)
  // Aletas verticales en sur, oriente y poniente; la fachada norte es lisa.
  const paso = detalle ? 1.5 : 7.4, g = detalle ? 0.34 : 1, s = detalle ? 0.62 : 0.3
  const aleta = (a, b, t, y0, y1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (k, w) => [a[0] + d[0] * (t + k) - d[1] * w, a[1] + d[1] * (t + k) + d[0] * w]
    const [p1, p2, p3, p4] = [q(-g / 2, 0), q(-g / 2, s), q(g / 2, s), q(g / 2, 0)]
    liso(p2, p3, y0, y1, 'metal')
    if (!detalle) return
    liso(p1, p2, y0, y1, 'metal'); liso(p3, p4, y0, y1, 'metal')
    f.cara([p1, p2, p3, p4].map(([x, z]) => [x, y1, z]), 'metal')
  }
  for (const [a, b, l, hueco] of [[so, se, 2 * U, [U + tu, 99]], [se, ne, 2 * V, [-1, tv + V]], [no, so, 2 * V, null]]) {
    const n = Math.round(l / paso)
    for (let i = 0; i <= n; i++) {
      const t = Math.min(Math.max(l * i / n, g / 2), l - g / 2)
      if (hueco && t > hueco[0] + 0.3 && t < hueco[1] - 0.3) { aleta(a, b, t, BAJO - 0.15, TERRAZA); aleta(a, b, t, TECHO, ALTO + 0.2) } else aleta(a, b, t, BAJO - 0.15, ALTO + 0.2)
    }
  }

  // Terraza cubierta: piso y plafón de madera, y al fondo el cristal quebrado que llega hasta el patio.
  const boca = [[U, -V], [U, tv], [26.85, -3.8], [26.85, 3.9], [20.4, 3.9], [20.4, -9.7], [tu, -22.3], [tu, -V]].map(([u, v]) => pt(u, v))
  tapa(f, boca, TERRAZA, 'madera'); tapa({ cara: (c, p, t) => f.cara([...c].reverse(), p, t) }, boca, TECHO, 'madera', 1.1)
  for (let i = 1; i < 7; i++) filas(boca[i + 1], boca[i], FACHADA, TERRAZA, TECHO)
  if (detalle) for (const [a, b] of [[s1, se], [se, e1]]) { liso(a, b, TERRAZA + 1, TERRAZA + 1.12, 'metal'); liso(b, a, TERRAZA + 1, TERRAZA + 1.12, 'metal') }

  // Patio central con sus tres núcleos de piedra oscura.
  const pu0 = -17.4, pu1 = 17.5, pv0 = -13, pv1 = 3.9
  const nucleos = [[-18.45, -8.5, -17.4, -9.7, 30], [8.7, 17.5, -13, -9.7, 0], [8.7, 18.6, 8.9, 18.6, 30]]
  const [ps, pe, pn, po] = [pt(pu0, pv0), pt(pu1, pv0), pt(pu1, pv1), pt(pu0, pv1)]
  filas(pn, pe, PATIO, 0, TERRAZA); filas(pn, pe, PATIO, TERRAZA); filas(po, pn, PATIO); filas(ps, po, PATIO); filas(pe, ps, PATIO)
  for (const [u0, u1, v0, v1, y] of nucleos) {
    if (v1 < 0) for (const [a, b] of [[pt(u1, v1), pt(u0, v1)], [pt(u1, v0), pt(u1, v1)], [pt(u0, v1), pt(u0, v0)]]) liso(a, b, 0, ALTO, 'piedra')
    if (y) caja(u0, u1, v0, v1, ALTO - 0.6, y, 'piedra', 'azotea'); else piso(u0, pu1, pv0 - 0.7, v1, ALTO, 'metal')
  }
  // Techo con pretil claro, y vientre blanco del volumen en voladizo; los dos con el hueco del patio.
  const anillo = (k, y, p, hace) => { hace(-U + k, pu0 - k, -V + k, V - k, y, p); hace(pu1 + k, U - k, -V + k, V - k, y, p); hace(pu0 - k, pu1 + k, pv1 + k, V - k, y, p); hace(pu0 - k, pu1 + k, -V + k, pv0 - k, y, p) }
  anillo(0, BAJO, 'blanco', cielo); anillo(0.7, ALTO - 0.5, 'azotea', piso)
  for (const [u0, u1, v0, v1] of [[-U, U, -V, -V + 0.7], [-U, U, V - 0.7, V], [-U, -U + 0.7, -V, V], [U - 0.7, U, -V, V]]) caja(u0, u1, v0, v1, ALTO - 0.5, ALTO, 'metal')
  for (const [u0, u1, v0, v1] of [[pu0 - 0.7, pu1 + 0.7, pv0 - 0.7, pv0], [pu0 - 0.7, pu1 + 0.7, pv1, pv1 + 0.7], [pu0 - 0.7, pu0, pv0, pv1], [pu1, pu1 + 0.7, pv0, pv1]]) caja(u0, u1, v0, v1, ALTO - 0.5, ALTO, 'metal')

  // Planta baja: tres cuerpos remetidos, de cristal y piedra, con pasos libres entre ellos.
  for (const [u0, u1, v0, v1, p] of [[-22.9, -5.2, 13.7, 23.3, VO], [-5.2, 3.6, 10, 23.3, 'piedra'], [18.6, U - 0.1, 10, 23.3, VO], [9.6, 18.6, 10, 23.3, 'piedra'], [-18.4, 28.2, -22.8, -9.75, VO]]) caja(u0, u1, v0, v1, -1, BAJO, p, null)
  if (detalle) for (const [u, v] of [[-18.1, -23], [-9, -23], [0, -23], [9, -23], [18.1, -23], [28.2, -23], [-18.1, 4.6], [-9, 4.6], [0, 4.6], [-27.2, 14], [28, 4.6], [28.2, -10]]) torno(f, pt(u, v), [[0.5, -1], [0.5, BAJO]], 8, 'concreto')

  // Puentes y escaleras del patio.
  const tramo = (a, b, w, ya, yb, t = 0.55) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], q = [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]].map(([u, v]) => pt(u, v)), y = [ya, yb, yb, ya]
    f.cara(q.map(([x, z], i) => [x, y[i], z]), 'madera')
    for (const [i, j] of [[0, 1], [2, 3]]) for (const [m, k] of [[i, j], [j, i]]) f.cara([[q[m][0], y[m] - t, q[m][1]], [q[k][0], y[k] - t, q[k][1]], [q[k][0], y[k] + 1, q[k][1]], [q[m][0], y[m] + 1, q[m][1]]], 'blanco')
    f.cara([...q].reverse().map(([x, z], i) => [x, y[3 - i] - t, z]), 'blanco', 0.8)
  }
  tramo([7.8, 3.8], [5.6, -12.9], 3.2, PISO3, PISO3); tramo([2.4, 3.8], [9.4, -9.6], 3, 5.1, 5.1)
  if (detalle) { tramo([8.4, 0.5], [17.4, -1.6], 2, PISO3, TERRAZA); tramo([-9, 2], [6.6, 1.2], 2, 5.1, PISO3) }
  if (detalle) { tramo([10, -9], [17.4, -8], 2, 5.1, 9.1); tramo([-7.5, -5], [4.3, -0.5], 2.2, 0, 5.1) }
  return f
}
