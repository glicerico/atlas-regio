// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, P, franja, lugar, solido, torno } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b7b2a7'], vidrio: [1, '#3f4e63'], vidrio2: [2, '#303a49'], 'vidrio-claro': [3, '#8fa3a6'], sombra: [4, '#2b2f35'], 'concreto-claro': [5, '#d3cfc5'], azotea: [6, '#a5a39c'], verde: [7, '#6f8a52'] }
export const ficha = {
  // Alturas medidas sobre los planos a escala de Landa + Martínez: 98.6 m la de oficinas (poniente) y 96.3 m la de los hoteles, desde la plaza.
  // https://www.archdaily.com/1154860/trebol-park-landa-plus-martinez-architects
  name: 'Trébol Park', center: [-100.33275, 25.65203], height_m: 99.1, height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['Live Aqua Monterrey'], lista: false, estimada: true, iluminado: false, quita: [[-30.2, 17, 14], [29.2, -16.7, 14], [-22.2, 40.5, 4], [-7.6, -52.7, 5], [-64, 1.6, 5]], vista: { zoom: 16.8, rumbo: 322, inclinacion: 66 } },
}
// Plano local: u al oriente a lo largo de la avenida, v hacia adentro; las dos torres son triángulos con la punta hacia la avenida.
const L = lugar(-0.5, 0.15, 29.57), PLAZA = 0.5, PISO = 3.98, SEP = 35
const pl = (pts) => pts.map(([u, v]) => L.pt(u, v))

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(24)
  const liso = (a, b, y0, y1, panel, tinte = 1) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], panel, tinte)

  const torre = (cu, alto, cristal, meta) => {
    const g = (k, [u, v], s = 1) => { const c = Math.cos(k * 2 * Math.PI / 3), n = Math.sin(k * 2 * Math.PI / 3); return L.pt(cu + (u * c - v * n) * s, (u * n + v * c) * s) }
    const cuerpo = [], alzado = [], y0 = PLAZA
    for (let k = 0; k < 3; k++) {
      const [a, b, b2, c, d] = [[11.63, 15.77], [-11.63, 15.77], [-11.63, 14.2], [-13.5, 11.1], [-16.4, 6.1]].map((p) => g(k, p))
      cuerpo.push(a, b, b2, c, d); alzado.push(...[[10.4, 14.5], [-10.4, 14.5], [-13.5, 11.1], [-16.4, 6.1]].map((p) => g(k, p)))
      // Fachada de vidrio oscuro con una franja más opaca en cada piso.
      const n = Math.round((cristal - y0 - 4) / PISO), h = (cristal - y0 - 4) / n, m = 4
      const pt = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      liso(a, b, -6, y0 + 4, 'sombra')
      if (detalle) for (let i = 0; i < n; i++) {
        const y = y0 + 4 + i * h
        for (let j = 0; j < m; j++) liso(pt(j / m), pt((j + 1) / m), y, y + h * 0.66, 'vidrio', 0.86 + 0.28 * r())
        liso(a, b, y + h * 0.66, y + h, 'vidrio2')
      } else for (let i = 0; i < 3; i++) { const y = y0 + 4 + (cristal - y0 - 4) * i / 3, y1 = y + (cristal - y0 - 4) / 3; liso(a, b, y, y1, 'vidrio', 0.8 + 0.1 * (i % 3)) }
      liso(b, b2, -6, cristal, 'vidrio2'); liso(g(k, [11.63, 14.2]), a, -6, cristal, 'vidrio2'); liso(c, d, -6, meta, 'sombra')
      if (detalle) for (let i = 1; i < 12; i++) franja(f, c, d, y0 + 8 * i, y0 + 8 * i, 0.5, 'vidrio', 0.1)
      // Dos cuchillas de concreto por fachada, con el canto exterior en punta.
      f.prisma([[17, 17.1], [12.55, 15.8], [8.85, 9.56], [11.63, 7.9]].map((p) => g(k, p)), -6, alto, 'concreto')
      f.prisma([[-17, 17.1], [-11.63, 7.9], [-8.85, 9.56], [-12.55, 15.8]].map((p) => g(k, p)), -6, alto, 'concreto')
    }
    f.cara(cuerpo.filter((_, i) => i % 5 !== 2).map(([x, z]) => [x, cristal, z]), 'azotea')
    return { g, alzado }
  }
  // Oficinas, al poniente: los dos últimos pisos van remetidos y arriba hay una losa delgada.
  const T1 = PLAZA + 98.4, a = torre(-SEP, T1, PLAZA + 88.9, PLAZA + 96)
  a.alzado.forEach((p, i) => { const q = a.alzado[(i + 1) % 12]; if (i % 4 === 0) { liso(p, q, PLAZA + 88.9, PLAZA + 94.6, 'vidrio-claro', 0.8); liso(p, q, PLAZA + 94.6, PLAZA + 96, 'concreto-claro') } else liso(p, q, PLAZA + 88.9, PLAZA + 96, 'sombra') })
  f.cara(a.alzado.map(([x, z]) => [x, PLAZA + 96, z]), 'azotea')
  f.prisma([0, 1, 2].flatMap((k) => [a.g(k, [9, 8]), a.g(k, [-9, 8])]), PLAZA + 98.1, PLAZA + 98.6, 'concreto')
  f.prisma([0, 1, 2].flatMap((k) => [a.g(k, [6, 5]), a.g(k, [-6, 5])]), PLAZA + 96, PLAZA + 98.1, 'sombra')
  // Hoteles, al oriente: el centro es un atrio con techo de cristal.
  const T2 = PLAZA + 95.5, b = torre(SEP, T2, PLAZA + 94.6, PLAZA + 94.6)
  f.prisma([0, 1, 2].flatMap((k) => [b.g(k, [6.5, 8]), b.g(k, [-6.5, 8])]), PLAZA + 94.6, PLAZA + 95.3, 'vidrio-claro')
  if (detalle) for (let k = 0; k < 3; k++) f.prisma([[3, -8.2], [3, -11.4], [-3, -11.4], [-3, -8.2]].reverse().map((p) => b.g(k, p)), PLAZA + 94.6, PLAZA + 96.3, 'concreto')
  // Letrero vertical sobre el canto de la cuchilla sur.
  const p2 = b.g(2, [17, 17.1]), q2 = b.g(2, [12.55, 15.8])
  const letrero = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], y1 = T2 - 28.5
    const pt = (x, y) => { const u = l - 1.1 - y * 2.5, s = 0.18; return [p[0] + d[0] * u - d[1] * s, y1 + x, p[1] + d[1] * u + d[0] * s] } // x corre hacia arriba
    const raya = (x, [ax, ay], [bx, by], g = 0.26) => {
      const m = Math.hypot((bx - ax) * 2.2, (by - ay) * 2.5), nx = -(by - ay) * 2.5 / m * g, ny = (bx - ax) * 2.2 / m * g
      f.cara([[x + ax * 2.2 - nx, ay - ny / 2.5], [x + bx * 2.2 - nx, by - ny / 2.5], [x + bx * 2.2 + nx, by + ny / 2.5], [x + ax * 2.2 + nx, ay + ny / 2.5]].map(([s, t]) => pt(s, t)), 'sombra')
    }
    const A = [[[0, 0], [0.5, 1]], [[0.5, 1], [1, 0]], [[0.2, 0.35], [0.8, 0.35]]]
    const LETRAS = [[[[0, 0], [0, 1]], [[0, 0], [0.8, 0]]], [[[0.4, 0], [0.4, 1]]], [[[0, 1], [0.5, 0]], [[0.5, 0], [1, 1]]], [[[0, 0], [0, 1]], [[0, 0], [0.8, 0]], [[0, 0.5], [0.7, 0.5]], [[0, 1], [0.8, 1]]], [], A,
      [[[0, 0], [0, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[0, 0], [1, 0]], [[0.6, 0.3], [1.1, -0.15]]], [[[0, 1], [0, 0]], [[0, 0], [1, 0]], [[1, 0], [1, 1]]], A]
    LETRAS.forEach((rayas, i) => rayas.forEach(([s, t]) => raya(i * 2.95, s, t)))
  }
  if (detalle) letrero(p2, q2)
  else { const m = (t) => { const s = 0.15, x = q2[0] - p2[0], z = q2[1] - p2[1], l = Math.hypot(x, z); return [p2[0] + x * t - z / l * s, p2[1] + z * t + x / l * s] }; liso(m(0.25), m(0.8), T2 - 28, T2 - 3, 'concreto', 0.6) }

  // Plaza en alto, con el jardín al centro.
  solido(f, pl([[-40, -75], [-15, -75], [-15, -66], [15, -66], [15, -75], [40, -75], [52, -40], [44, -14], [24, 8], [-24, 8], [-44, -14], [-52, -40]]), -7, PLAZA, 'concreto', 'azotea', 1.1)
  if (detalle) for (let i = 1; i < 7; i++) f.prisma(pl([[-15, -66 - i * 1.4], [15, -66 - i * 1.4], [15, -64.6 - i * 1.4], [-15, -64.6 - i * 1.4]]), -7, PLAZA - i * 0.9, 'concreto-claro', 'concreto')
  if (detalle) for (const s of [-1, 1]) for (const [u, v, w, d] of [[24, -68, 13, 8], [17, -52, 5, 14], [29, -17, 5, 9]]) f.cara(pl([[u * s - w / 2, v - d / 2], [u * s + w / 2, v - d / 2], [u * s + w / 2, v + d / 2], [u * s - w / 2, v + d / 2]]).map(([x, z]) => [x, PLAZA + 0.08, z]), 'verde')
  f.cara(pl([[-7.5, -24], [7.5, -24], [20, -5], [-20, -5]]).map(([x, z]) => [x, PLAZA + 0.08, z]), 'verde')
  // Edificio bajo de atrás, entre las torres.
  const cuatro = [[24, 8], [16.4, 21.8], [-16.4, 21.8], [-24, 8]], bajo = pl(cuatro)
  f.prisma(bajo, -6, PLAZA + 12.2, 'vidrio2', null); f.prisma(pl([[25, 7], [17, 22.6], [-17, 22.6], [-25, 7]]), PLAZA + 12.2, PLAZA + 13.2, 'concreto-claro', 'azotea')
  if (detalle) for (const y of [4, 8.4]) bajo.forEach((a, i) => franja(f, a, bajo[(i + 1) % 4], PLAZA + y, PLAZA + y, 0.9, 'concreto-claro', 0.3))
  // Restaurantes: un cuerpo de dos pisos sale de la punta de cada torre y termina en un volumen redondo de losas claras.
  for (const s of [-1, 1]) {
    const punta = [[35.8, -16.2], [49.6, -36], [43, -48], [28.5, -41.6], [25.9, -33.2]].map(([u, v]) => [u * s, v]), cc = L.pt(43.6 * s, -49.1), n = detalle ? 28 : 7
    if (s > 0) punta.reverse()
    const orden = pl(punta); f.prisma(orden, -6, PLAZA + 8.1, 'vidrio2', null); f.prisma(orden, PLAZA + 8.1, PLAZA + 9, 'concreto-claro', 'azotea')
    if (detalle) orden.forEach((a, i) => franja(f, a, orden[(i + 1) % 5], PLAZA + 3.6, PLAZA + 3.6, 1.3, 'concreto-claro', 0.25))
    if (!detalle) { torno(f, cc, [[12.4, -6], [12.4, PLAZA + 9.3]], n, 'concreto-claro'); torno(f, cc, [[12.4, PLAZA + 9.3], [0, PLAZA + 9.3]], n, 'azotea'); continue }
    torno(f, cc, [[11.6, -6], [11.6, PLAZA - 0.4]], n, 'concreto')
    for (const [y, yb] of [[-0.4, 0.9], [3.6, 5.1], [8.1, 9.3]]) torno(f, cc, [[11.6, PLAZA + y], [13, PLAZA + y], [13, PLAZA + yb], [11.4, PLAZA + yb]], n, 'concreto-claro')
    torno(f, cc, [[11.6, PLAZA + 0.9], [11.6, PLAZA + 3.6]], n, 'vidrio'); torno(f, cc, [[11.6, PLAZA + 5.1], [11.6, PLAZA + 8.1]], n, 'vidrio'); torno(f, cc, [[11.6, PLAZA + 8.9], [0, PLAZA + 8.9]], n, 'azotea')
    f.prisma(pl(s > 0 ? [[4, -39.6], [30, -39.6], [30, -37.4], [4, -37.4]] : [[-30, -39.6], [-4, -39.6], [-4, -37.4], [-30, -37.4]]), PLAZA + 4.2, PLAZA + 5.1, 'sombra')
  }
  // Escaleras de la plaza bajo un disco de vidrio, y torre de escaleras sobre la calle Casolar.
  f.prisma(pl([[-3.6, -42.8], [3.6, -42.8], [3.6, -32], [-3.6, -32]]), -6, PLAZA + 7.6, 'sombra')
  if (detalle) torno(f, L.pt(0, -34), [[0, PLAZA + 8.2], [7.4, PLAZA + 8.3], [7.4, PLAZA + 8.8], [0, PLAZA + 8.7]], 24, 'vidrio-claro')
  if (detalle) torno(f, L.pt(0, -34), [[7.35, PLAZA + 8.2], [7.6, PLAZA + 8.2], [7.6, PLAZA + 8.95], [7.35, PLAZA + 8.95]], 24, 'sombra')
  if (detalle) f.prisma(pl([[51.5, -33.7], [58.5, -33.7], [58.5, -29.5], [51.5, -29.5]]), -6, PLAZA + 8.6, 'concreto')
  if (detalle) for (const s of [-1, 1]) for (const [u, v] of [[14, -39], [22, -39]]) f.tubo([...L.pt(u * s, v)].toSpliced(1, 0, 0), [...L.pt(u * s, v)].toSpliced(1, 0, PLAZA + 4.3), 0.3, 'sombra', 4)
  // Edificio vecino que el mapa dibujaba encajado en el restaurante poniente.
  solido(f, P([[-69.5, -8.5], [-60, -4.4], [-60.6, 1], [-51.9, 4.8], [-56.3, 15.1], [-76, 6.6]]), -2, 16.6, 'concreto', 'azotea')
  return f
}
