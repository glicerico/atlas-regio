// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, P, arco, lugar, perfil, solido, tapa, vano, vanos } from '../piezas.mjs'

export const PANELES = {
  metal: [0, '#8b7153'], blanco: [1, '#dfddd5'], vidrio: [2, '#4a6466'], sombra: [3, '#2c2c2f'],
  cantera: [4, '#cfc2ad'], 'azotea-roja': [5, '#a9503f'], luz: [6, '#e2773a'], concreto: [7, '#bebab1'],
}
export const ficha = {
  name: 'Galerías Monterrey', center: [-100.35457, 25.68145], height_m: 32.8, height_source: ESTIMADA,
  visor: {
    categoria: 'Puentes y espacio público', estimada: true,
    quita: [[-60, -52, 24], [102, 99, 24], [-35, -127, 24], [-120, -91, 16], [62, -21, 8]],
    vista: { zoom: 16.8, rumbo: 178, inclinacion: 60 },
  },
}

const ALTO = 24.6, TECHO = 23.6
// Muro norponiente de la ampliación: u corre hacia el surponiente desde el quiebre, v entra al edificio.
const M = lugar(113, 184, 147.3), MALL = lugar(-31, 64.6, 147)
/** Desplaza una línea quebrada [x, z] hacia afuera (a la derecha de la marcha). */
const fuera = (q, d) => q.map((p, i) => {
  const n = [[i - 1, i], [i, i + 1]].filter(([a, b]) => q[a] && q[b]).map(([a, b]) => { const x = q[b][0] - q[a][0], z = q[b][1] - q[a][1], l = Math.hypot(x, z); return [-z / l, x / l] })
  const s = [n.reduce((t, k) => t + k[0], 0), n.reduce((t, k) => t + k[1], 0)], m = Math.hypot(...s), k = d / Math.max(0.6, (s[0] * n[0][0] + s[1] * n[0][1]) / m) / m
  return [p[0] + s[0] * k, p[1] + s[1] * k]
})

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(83)
  const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
  const pared = (a, b, y0, y1, p, t) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], p, t)
  /** Muro colgado con pretil visible por los dos lados. */
  const colgado = (pts, y0, y1, p) => {
    const q = P(pts), o = fuera(q, 0.9), d = fuera(q, -0.4)
    for (let i = 0; i + 1 < q.length; i++) {
      pared(o[i], o[i + 1], y0, y1, p); pared(d[i + 1], d[i], TECHO - 0.2, y1, p)
      f.cara([[o[i][0], y1, o[i][1]], [o[i + 1][0], y1, o[i + 1][1]], [d[i + 1][0], y1, d[i + 1][1]], [d[i][0], y1, d[i][1]]], 'metal')
      f.cara([[q[i][0], y0, q[i][1]], [q[i + 1][0], y0, q[i + 1][1]], [o[i + 1][0], y0, o[i + 1][1]], [o[i][0], y0, o[i][1]]], p, 0.6)
    }
    for (const [i, a, b] of [[0, d, o], [q.length - 1, o, d]]) pared(a[i], b[i], y0, y1, p)
    return o
  }
  /** Placas cuadradas de bronce sobre fondo oscuro. */
  const placas = (pts, y0) => {
    const o = colgado(pts, y0, ALTO, detalle ? 'sombra' : 'metal')
    if (!detalle) return
    const nv = Math.round((ALTO - y0) / 2.35), h = (ALTO - y0) / nv
    for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]], l = largo(a, b), n = Math.max(1, Math.round(l / 2.35))
      for (let j = 0; j < n; j++) for (let k = 0; k < nv; k++) vano(f, a, b, l * (j + 0.5) / n, y0 + k * h + 0.12, l / n - 0.24, h - 0.24, 'metal', { s: 0.2, tinte: 0.86 + 0.28 * r() })
    }
  }
  /** Estacionamiento: losas claras y huecos en sombra. */
  const cajones = (pts, alto, niveles, muro = 'concreto') => {
    const q = P(pts), h = alto / niveles, o = fuera([q.at(-1), ...q, q[0]], 0.3).slice(1, -1)
    solido(f, q, -1, alto - 1, 'sombra', 'concreto')
    for (let k = 0; k <= niveles; k++) q.forEach((_, i) => { const [a, b] = [o[i], o[(i + 1) % q.length]]; pared(a, b, k ? k * h - 1.1 : -1, k ? k * h + (k === niveles ? 0 : 0.7) : 0.9, muro) })
    if (detalle) q.forEach((_, i) => { const [a, b] = [o[(i + 1) % q.length], o[i]]; pared(a, b, alto - 1.1, alto, muro) })
  }

  // Ampliación: cuerpo blanco con muro curvo de placas de bronce hacia el norponiente.
  const oriente = [[176, 84], [190, 88], [200, 112], [198, 137], [194, 161], [192, 180]]
  const curva = [[192, 180], [189, 191], [185, 199], [182.5, 203]], pantalla = [[182.5, 203], [179.8, 206], [175, 209.8], [169.3, 211.9], [163.4, 212.8], [159.7, 212.6]]
  const m1 = [[159.7, 212.6], [135.9, 203], [109.4, 190.1]], m2 = [[112.5, 184], [73.1, 160.8], [35.4, 134.1]], m3 = [[25.9, 126.3], [-2.5, 101.3], [-28.1, 74]]
  const cuerpo = P([...oriente, ...curva.slice(1), ...pantalla.slice(1), ...m1.slice(1), ...m2, [37.4, 131.1], [27.3, 124.4], ...m3, [-23, 66.2], [-4.5, 77.6], [1, 69], [-2, 56.2], [8.6, 40.2], [33, 55], [108, 104], [122, 79]])
  solido(f, cuerpo, -1, TECHO, 'blanco')
  placas(curva, 3.4); placas(m1, 3.4); placas(m2, 4.6); placas(m3, 3.4)
  const [g0, g1] = P([[37.4, 131.1], [27.3, 124.4]]); vano(f, g0, g1, largo(g0, g1) / 2, 0.2, 11.4, 22.6, 'vidrio')
  const [q0, q1] = P(m2); vano(f, q0, q1, 16, -0.5, 24, 5.1, 'sombra'); vano(f, q0, q1, 41, -0.5, 3.4, 4.6, 'sombra')
  if (detalle) for (const u of [9, 17, 25]) f.prisma(M.pl(u - 0.6, u + 0.6, -1, 0.2), -1, 4.7, 'concreto')
  // Letrero de la tienda ancla: bloques lisos.
  const letra = (t, a, y0, y1) => vano(f, q0, q1, t + a / 2, y0, a, y1 - y0, 'sombra', { s: 1.35 })
  if (detalle) { letra(9, 3.2, 15.4, 18.8); [1, 0, 0, 0, 0, 0, 0, 1].reduce((t, alta, i) => { const a = i === 1 || i === 7 ? 0.7 : 1.7; letra(t, a, 15.7, alta ? 18.7 : 17.9); return t + a + 0.55 }, 13.4) } else letra(9, 20, 15.7, 18.2)
  // Pantalla curva con marco negro.
  const marco = P(pantalla), ext = fuera(marco, 1.5), PY = 26.2
  for (let i = 0; i + 1 < marco.length; i++) {
    pared(ext[i], ext[i + 1], 1, PY, 'sombra'); pared(marco[i + 1], marco[i], TECHO - 0.2, PY, 'sombra')
    f.cara([[ext[i][0], PY, ext[i][1]], [ext[i + 1][0], PY, ext[i + 1][1]], [marco[i + 1][0], PY, marco[i + 1][1]], [marco[i][0], PY, marco[i][1]]], 'sombra')
    const a = ext[i], b = ext[i + 1], l = largo(a, b), corte = i === 0 || i === 4 ? 0.7 : 0
    const c = (t, y) => { const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return [a[0] + (b[0] - a[0]) * t + n[0] * 0.15, y, a[1] + (b[1] - a[1]) * t + n[1] * 0.15] }
    const [t0, t1] = [i === 0 ? corte : 0, i === 4 ? 1 - corte : 1]
    f.cara([c(t0, 4), c(t1, 4), c(t1, 20), c(t0, 20)], 'luz', 0.95 + 0.1 * (i % 2))
  }
  pared(marco[0], ext[0], 1, PY, 'sombra'); pared(ext.at(-1), marco.at(-1), 1, PY, 'sombra')
  const aleta = P([[159.7, 212.6], [154.5, 207.5], [151.5, 203]])
  for (let i = 0; i < 2; i++) { pared(aleta[i], aleta[i + 1], TECHO, PY, 'sombra'); pared(aleta[i + 1], aleta[i], TECHO, PY, 'sombra') }
  // Equipos detrás de la pantalla.
  solido(f, P([[156, 198], [169, 189], [178, 201], [165, 206]]), TECHO, 25.2, 'blanco', 'sombra')

  /** Diente de sierra: frente de cristal con armadura blanca y techo que baja hacia atrás. */
  const diente = (T, a, fondo, y0, y1, yv, ytras, tramos) => {
    const p = [T.pt(-a / 2, 0), T.pt(a / 2, 0), T.pt(a / 2, fondo), T.pt(-a / 2, fondo)]
    f.prisma(p, y0, [y1, y1, ytras, ytras], 'blanco')
    const l = a / tramos, h0 = yv, h1 = y1 - 0.7
    if (!detalle) return vano(f, p[0], p[1], a / 2, h0, a - 1, h1 - h0, 'vidrio')
    for (let i = 0; i < tramos; i++) {
      vano(f, p[0], p[1], l * (i + 0.5), h0, l - 0.35, h1 - h0, 'vidrio', { s: 0.06 })
      const u0 = -a / 2 + l * i + 0.2, u1 = u0 + l - 0.4, [ya, yb] = i % 2 ? [h0, h1] : [h1, h0], g = 0.24
      f.cara([T.at(u0, ya - g, -0.2), T.at(u1, yb - g, -0.2), T.at(u1, yb + g, -0.2), T.at(u0, ya + g, -0.2)], 'blanco')
    }
  }
  for (let i = 0; i < 7; i++) diente(lugar(163, 187 - 16 * i, 180), 30, 13, TECHO, 29.6, 25.6, 24.4, 6)
  for (let i = 0; i < 8; i++) diente(lugar(132.5 - 13.9 * i, 185.5 - 9.8 * i, 166.8), 13.4, 13, TECHO, 31 + 0.6 * Math.min(i, 3), 26.6 + 0.4 * Math.min(i, 3), 26, 4)
  if (detalle) for (const [u, v, a, b, h] of [[12, 9, 6, 4, 25.4], [47, 10, 9, 4, 25.2], [70, 8, 5, 3, 25.6], [84, 9, 8, 4, 25], [60, 44, 12, 7, 25.4], [82, 46, 8, 8, 25]]) f.prisma(M.pl(u, u + a, v, v + b), TECHO, h, 'concreto')

  // Marquesinas escalonadas sobre la avenida González Garza.
  const ej = [[206, 189, 191.5, 187], [213, 172, 194, 170], [215, 161, 195, 160], [216.5, 149, 197, 148], [217, 137, 199, 136], [217, 124, 200, 123], [217, 112, 201, 111], [215, 99, 197, 98], [213, 86, 189, 86]]
  for (let i = 0; i < 8; i++) {
    const [a, b, c, d] = ej[i], [e, g, h, k] = ej[i + 1], q = P([[c, d], [h, k], [e, g], [a, b]])
    f.prisma(q, 15.3, [17, 16, 16, 17], 'blanco')
    if (detalle) f.prisma(P([[a - 1.2, b - 2], [a - 1.2, b - 2.8], [a - 0.4, b - 2.8], [a - 0.4, b - 2]]), -1, 15.4, 'concreto', null)
  }
  const or = P(oriente); for (let i = 0; i < 5; i++) { const l = largo(or[i], or[i + 1]); vanos(f, or[i], or[i + 1], detalle ? Math.round(l / 6) : 1, 0.4, detalle ? 5.2 : l * 0.9, 13, 'vidrio') }
  solido(f, P([[149.7, 29.9], [140.4, 44.7], [162.7, 59], [173, 76], [176, 84], [122, 79]]), -1, 16, 'cantera', 'blanco')

  // Tienda ancla original, de azotea roja.
  f.prisma(M.pl(47, 148, 64, 149), -1, 17.6, 'cantera', 'azotea-roja')
  const aro = [[55, 73], [141, 73], [141, 142], [55, 142]].map(([u, v]) => M.pt(u, v)), den = fuera([aro[3], ...aro, aro[0]], -1.2).slice(1, -1)
  aro.forEach((_, i) => { const j = (i + 1) % 4; pared(aro[i], aro[j], 17.5, 21, 'concreto'); pared(den[j], den[i], 17.5, 21, 'concreto'); f.cara([[aro[i][0], 21, aro[i][1]], [aro[j][0], 21, aro[j][1]], [den[j][0], 21, den[j][1]], [den[i][0], 21, den[i][1]]], 'blanco') })
  f.prisma(M.pl(68, 108, 91, 131), 17.5, 22.8, 'concreto', 'azotea-roja')
  if (detalle) for (const [u, v, a, b, h] of [[60, 78, 5, 6, 20], [60, 100, 4, 9, 19.6], [114, 84, 9, 5, 20.4], [116, 104, 7, 12, 20.8], [122, 124, 12, 8, 20], [82, 104, 10, 6, 24]]) f.prisma(M.pl(u, u + a, v, v + b), 17.5, h, 'concreto')

  // Centro comercial original (1983): muros de mármol claro y bóvedas blancas.
  const viejo = P([[-144.7, -133.1], [-107.7, -114], [-108.8, -146.3], [-91.8, -172.9], [46.1, -87.8], [37.1, -73.8], [76.3, -48.9], [70.1, -39.3], [57.4, -37.7], [48.3, -23.5], [63.8, -13.5], [24.4, 49.9], [8.6, 40.2], [-2, 56.2], [1, 69], [-4.5, 77.6], [-35.4, 57.6], [-66.3, 37.8], [-75, -0.1], [-86.7, 3.2], [-94.3, -1.8], [-99, 6], [-112.3, 8.7], [-128.5, -1.4], [-131.4, -13.8], [-122.7, -28.6], [-144.9, -56.5]])
  solido(f, viejo, -1, 10, 'cantera', 'concreto')
  const V = lugar(-22, -14, 147)
  for (let i = 0; i < 5; i++) perfil(f, V, arco(-17 + i * 8.4, 9.9, 4, detalle ? 8 : 4, 2.6), -24, 24, 'blanco')
  if (detalle) for (const [e, n, a, b] of [[-104, -18, 9, 5], [-86, -30, 6, 9], [28, 12, 8, 6], [34, -48, 9, 6], [10, 26, 7, 5], [-70, -10, 6, 6]]) f.prisma(lugar(e, n, 147).pl(-a / 2, a / 2, -b / 2, b / 2), 10, 12.2, 'concreto')
  // Tiendas ancla del surponiente.
  solido(f, P([[-84.7, -72.1], [-95.4, -55.3], [-103.1, -60.2], [-113.4, -44.5], [-141.7, -62.1], [-144.7, -133.1], [-130.9, -140.5], [-115.4, -134.9], [-116, -118.8], [-87.4, -102.2], [-100, -82.2]]), 0, 23.6, 'cantera', 'concreto')
  solido(f, P([[-100, -82.2], [-87.4, -102.2], [-116, -118.8], [-115, -134], [-108.8, -146.3], [-91.8, -172.9], [-12, -123.6], [-38, -82], [-84.7, -72.1]]), 0, 20.8, 'cantera', 'concreto')
  solido(f, P([[-12, -123.6], [46.1, -87.8], [32, -65.5], [-26.5, -101]]), 0, 16, 'cantera', 'concreto')

  // Estacionamientos.
  cajones([[-224.6, -129.7], [-145, -133.1], [-142, -62.1], [-146.6, -53.8], [-220.8, -50.4]], 13, 3)
  cajones([[-230.2, -254.5], [-91, -190.2], [-91.8, -173.2], [-108.8, -146.6], [-224.9, -140.8]], 15.6, 4)
  f.prisma(P([[-91, -190.2], [36, -131.4], [30, -98], [-91.8, -173.2]]), -1, [15.4, 3, 3, 15.4], 'concreto')
  cajones([[102.9, -100.5], [149.3, -69], [193.7, -40.5], [157, 17.4], [79.8, -31.1], [95.8, -56.3]], 15.5, 4, 'cantera')

  // Entrada antigua frente a Insurgentes: torre gris, alero naranja y toldos.
  f.prisma(MALL.pl(-8, 8, -1.2, 9), -1, 10.6, 'concreto')
  const [e0, e1] = MALL.pl(-8, 8, -1.2, 9); vano(f, e0, e1, 8, 0.1, 10.5, 4.6, 'vidrio'); vanos(f, e0, e1, 3, 6, 2.8, 2.4, 'vidrio')
  perfil(f, { at: (v, y, u) => MALL.at(u, y, v) }, [[-6.5, 13], [10, 10.7], [10, 11], [-6.5, 13.4]], -9.5, 9.5, 'luz')
  for (const t of detalle ? [-5.33, 0, 5.33] : []) { const q = [MALL.at(t - 1.7, 6.7, -3), MALL.at(t + 1.7, 6.7, -3), MALL.at(t + 1.7, 8.5, -1.3), MALL.at(t - 1.7, 8.5, -1.3)]; f.cara(q, 'luz'); f.cara([...q].reverse(), 'luz', 0.7) }
  if (detalle) for (let i = 0; i < 9; i++) f.prisma(MALL.pl(13 + i * 1.6, 14.1 + i * 1.6, 1, 1.6), 5.4, i ? 6.7 : 7.1, 'sombra')
  return f
}
