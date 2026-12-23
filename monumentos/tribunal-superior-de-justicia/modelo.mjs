// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, P, tapa } from '../piezas.mjs'

export const PANELES = {
  concreto: [0, '#a19f99'], 'concreto-claro': [1, '#b6b3ac'], vidrio: [2, '#6d8c9d'], 'vidrio-claro': [3, '#a9c3cf'],
  sombra: [4, '#3b2b29'], oxido: [5, '#74332c'], azotea: [6, '#a8a7a2'], metal: [7, '#8f7442'],
}
export const ficha = {
  name: 'Tribunal Superior de Justicia', center: [-100.31046, 25.67050], height_m: 64, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Palacio de Justicia'], estimada: true, quita: [[0, 0, 20], [-2.1, 37.2, 6]], vista: { zoom: 17.4, rumbo: 268, inclinacion: 70 } },
}
// Letras de palo en una retícula de 4 x 6: [u0, u1, y0, y1].
const LETRAS = {
  P: [[0, 1, 0, 6], [1, 4, 5, 6], [3, 4, 3, 5], [1, 3, 2.6, 3.5]], A: [[0, 1, 0, 6], [3, 4, 0, 6], [1, 3, 5, 6], [1, 3, 2.3, 3.2]], L: [[0, 1, 0, 6], [1, 4, 0, 1]],
  C: [[0, 1, 0, 6], [1, 4, 0, 1], [1, 4, 5, 6]], I: [[1.5, 2.5, 0, 6]], O: [[0, 1, 0, 6], [3, 4, 0, 6], [1, 3, 0, 1], [1, 3, 5, 6]], D: [[0, 1, 0, 6], [3, 4, 0.7, 5.3], [1, 3.3, 0, 1], [1, 3.3, 5, 6]],
  E: [[0, 1, 0, 6], [1, 4, 0, 1], [1, 4, 5, 6], [1, 3.2, 2.5, 3.5]], J: [[3, 4, 0, 6], [0, 3, 0, 1], [0, 1, 1, 2.2]], U: [[0, 1, 0, 6], [3, 4, 0, 6], [1, 3, 0, 1]], S: [[0, 4, 0, 1], [0, 4, 5, 6], [0, 4, 2.5, 3.5], [0, 1, 3.5, 5], [3, 4, 1, 2.5]], T: [[1.5, 2.5, 0, 5], [0, 4, 5, 6]],
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(5), H = 64, D = 51, CUB = 62.8
  const SE = [15.7, -26], NE = [22.7, 15.2], l = Math.hypot(NE[0] - SE[0], NE[1] - SE[1]), d = [(NE[0] - SE[0]) / l, (NE[1] - SE[1]) / l]
  // Fachada a la calle Zaragoza: t metros desde la esquina sur, h metros hacia adentro.
  const fa = (t, h = 0) => [SE[0] + d[0] * t - d[1] * h, SE[1] + d[1] * t + d[0] * h], q = (t, y, h = 0) => { const [x, z] = P([fa(t, h)])[0]; return [x, y, z] }
  const T0 = 4.6, T1 = l - 4.6, B = 2.2
  // Atrio en ángulo: dos muros de vidrio a escuadra que se juntan al fondo, girados respecto a la fachada.
  const s0 = fa(T0, B), n0 = fa(T1, B), ds = [-0.433, 0.901], dn = [-0.902, -0.432], FON = [3.1, 2.6]
  const resto = [[15.8, 16.3], [10.3, 27.5], [-1.7, 21.6], [-3.4, 24.9], [-17.1, 18.3], [-15.4, 14.9], [-24.3, 10.6], [-23.3, 8.4], [-24.5, -0.6], [-20.3, -9.3], [-18.2, -8.3], [-12.6, -19.7], [-7.9, -17.5], [-2.4, -28.9], [6.8, -24.5]]
  const todo = P([SE, NE, ...resto]), atrio = P([fa(T0), s0, FON, n0, fa(T1)])
  const cierra = (planta, y0, y1, p, giro = false, w = 1) => planta.forEach((a, i) => { const b = planta[(i + 1) % planta.length], c = [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]; f.cara(giro ? c.reverse() : c, p, w) })

  // Muros escalonados de concreto y pilares de la fachada.
  todo.forEach((a, i) => { if (!i) return; const b = todo[(i + 1) % todo.length]; f.cara([[a[0], -2, a[1]], [b[0], -2, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], 'concreto') })
  f.cara([q(0, -2), q(T0, -2), q(T0, D), q(0, D)], 'concreto'); f.cara([q(T1, -2), q(l, -2), q(l, D), q(T1, D)], 'concreto')
  f.cara([q(T0, -2), q(T0, -2, B), q(T0, D, B), q(T0, D)], 'concreto', 0.9); f.cara([q(T1, -2, B), q(T1, -2), q(T1, D), q(T1, D, B)], 'concreto', 0.9)
  // Dintel con siete triángulos calados, alternados hacia arriba y hacia abajo.
  const Y0 = 54.2, Y1 = 56.9, paso = 4.25, a = 1.5, c0 = l / 2 - 3 * paso
  f.cara([q(0, D), q(l, D), q(l, Y0), q(0, Y0)], 'concreto'); f.cara([q(0, Y1), q(l, Y1), q(l, H), q(0, H)], 'concreto')
  for (let i = 0; i < 7; i++) {
    const c = c0 + i * paso, arriba = i % 2 === 0, [y0, y1] = arriba ? [Y0, Y1] : [Y1, Y0], h = 0.9
    const tri = [[c - a, y0], [c + a, y0], [c, y1]], o = arriba ? tri : [tri[1], tri[0], tri[2]]
    f.cara(o.map(([t, y]) => q(t, y, detalle ? h : 0)), 'vidrio-claro')
    if (detalle) o.forEach(([t, y], k) => { const [t2, y2] = o[(k + 1) % 3]; f.cara([q(t, y), q(t2, y2), q(t2, y2, h), q(t, y, h)], 'concreto', 0.75) })
    const c2 = c + paso; if (i < 6) f.cara(arriba ? [q(c + a, Y0), q(c2, Y0), q(c2 - a, Y1), q(c, Y1)] : [q(c, Y0), q(c2 - a, Y0), q(c2, Y1), q(c + a, Y1)], 'concreto')
  }
  f.cara([q(0, Y0), q(c0 - a, Y0), q(c0, Y1), q(0, Y1)], 'concreto'); { const c = c0 + 6 * paso; f.cara([q(c + a, Y0), q(l, Y0), q(l, Y1), q(c, Y1)], 'concreto') }

  // Vidrio espejo del atrio, con ranura, aleta de concreto y paños.
  const g = { r, detalle, piso: 3.6, pano: 3.2, vidrio: 'vidrio', variacion: 0.16 }
  const [ps, pf, pn] = P([s0, FON, n0])
  muro(f, ps, pf, 0, D, g); muro(f, pf, pn, 0, D, { ...g, variacion: 0.22 })
  for (const [o, v, giro] of [[s0, ds, 1], [n0, dn, -1]]) { // la aleta sobresale 0.8 m del vidrio
    const m = [-v[1] * -giro, v[0] * -giro], e = (x, y) => [o[0] + v[0] * x + m[0] * y, o[1] + v[1] * x + m[1] * y], c = P([e(1.4, -0.3), e(1.4, 0.8), e(5.6, 0.8), e(5.6, -0.3)])
    f.prisma(giro > 0 ? [c[0], c[1], c[2], c[3]] : [...c].reverse(), -2, D, 'concreto-claro', null)
  }
  // Plafón oscuro con vigas rojas paralelas a la fachada.
  f.cara(atrio.map(([x, z]) => [x, D, z]), 'sombra') // el atrio va en sentido horario: el plafón mira hacia abajo
  for (let i = 0; i < (detalle ? 8 : 0); i++) {
    const h = 1.2 + i * 2.1, corte = (o, v) => { // cruce de la viga con el muro que empieza en o
      const w = (p) => -(p[0] - SE[0]) * d[1] + (p[1] - SE[1]) * d[0], k = h < B ? 0 : (h - w(o)) / (v[0] * -d[1] + v[1] * d[0]); return (o[0] + v[0] * k - SE[0]) * d[0] + (o[1] + v[1] * k - SE[1]) * d[1] }
    const t0 = corte(s0, ds), t1 = corte(n0, dn); if (t1 - t0 < 1) break
    f.cara([q(t0, D - 0.7, h), q(t1, D - 0.7, h), q(t1, D, h), q(t0, D, h)], 'oxido'); f.cara([q(t0, D - 0.7, h + 0.3), q(t1, D - 0.7, h + 0.3), q(t1, D - 0.7, h), q(t0, D - 0.7, h)], 'oxido')
  }
  f.cara([...atrio].reverse().map(([x, z]) => [x, 0.1, z]).slice(1, 4), 'azotea'); f.cara([q(T0, 0.1), q(T1, 0.1), q(T1, 0.1, B), q(T0, 0.1, B)], 'azotea')
  // Puerta de cristal con marquesina.
  if (detalle) { const pl = (t0, t1, h0, h1) => P([fa(t0, h0), fa(t1, h0), fa(t1, h1), fa(t0, h1)]); f.prisma(pl(19, 27, 7.5, 14), -1, 3.4, 'vidrio-claro', null); f.prisma(pl(18.4, 27.6, 6.6, 14), 3.4, 4, 'concreto-claro') }

  // Ranuras verticales de vidrio en los ángulos entrantes: [ángulo, hacia dónde].
  for (const [p0, p1] of [[[15.8, 16.3], [10.3, 27.5]], [[-1.7, 21.6], [-3.4, 24.9]], [[-2.4, -28.9], [6.8, -24.5]], [[-12.6, -19.7], [-7.9, -17.5]]]) {
    const [m, n] = P([p0, p1]), w = Math.hypot(n[0] - m[0], n[1] - m[1]), e = [(n[0] - m[0]) / w, (n[1] - m[1]) / w], fin = p1[1] < -10 // al sur el ángulo está al final del tramo
    const [x0, x1] = fin ? [w - 1.5, w - 0.15] : [0.15, 1.5], k = (x) => [m[0] + e[0] * x - e[1] * 0.12, m[1] + e[1] * x + e[0] * 0.12]
    muro(f, k(x0), k(x1), 0, H - 6, { ...g, piso: 7.2 })
  }

  // Azotea hundida con pretil; el cuerpo del extremo poniente es más bajo.
  tapa(f, todo, CUB, 'azotea'); cierra(todo, CUB, H, 'concreto', true, 0.85)
  const bajo = P([[-23.3, 8.4], [-30.1, 5.1], [-26.8, -1.7], [-24.5, -0.6]]); f.prisma(bajo, -2, 59, 'concreto', 'azotea')
  if (detalle) for (const [e, n, w, h, y] of [[-8, 4, 9, 6, 1.1], [2, -12, 5, 4, 0.9], [9, 12, 4, 3, 0.8], [-14, -6, 4, 3, 0.7]]) f.prisma(P([[e, n], [e + w, n + w * 0.17], [e + w - h * 0.17, n + w * 0.17 + h], [e - h * 0.17, n + h]]), CUB, CUB + y, 'concreto-claro')

  // Cuerpo triangular bajo del norte, con el letrero hacia la plaza.
  const N = [[-14, 22], [25.2, 40.1], [-12.7, 50.5], [-18.3, 30.7]], HN = 16.5, pn4 = P(N)
  f.prisma(pn4, -2, HN, 'concreto', null); tapa(f, pn4, HN - 0.9, 'azotea'); cierra(pn4, HN - 0.9, HN, 'concreto', true, 0.85)
  const [w0, w1] = pn4, lw = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]), e = [(w1[0] - w0[0]) / lw, (w1[1] - w0[1]) / lw]
  const pared = (t, y) => [w0[0] + e[0] * t - e[1] * 0.12, y, w0[1] + e[1] * t + e[0] * 0.12], rec = (t0, t1, y0, y1, p) => f.cara([pared(t0, y0), pared(t1, y0), pared(t1, y1), pared(t0, y1)], p)
  if (detalle) { const k = 0.155; [...'PALACIO DE JUSTICIA'].forEach((x, i) => { for (const [u0, u1, y0, y1] of LETRAS[x] ?? []) { const t = lw * 0.64 + i * 0.66; rec(t + u0 * k * 0.75, t + u1 * k * 0.75, 10.8 + y0 * k, 10.8 + y1 * k, 'metal') } }); rec(lw * 0.64 - 2.2, lw * 0.64 - 1, 9.6, 12.2, 'metal') }
  else rec(lw * 0.64, lw * 0.92, 11, 11.6, 'metal')
  return f
}
