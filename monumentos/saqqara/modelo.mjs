// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, solido, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#5f8b9b'], blanco: [1, '#ddd8ce'], concreto: [2, '#d8d2c6'], 'vidrio-claro': [3, '#93aab4'], sombra: [4, '#4f6670'], azotea: [5, '#bcb8ae'] }
export const ficha = {
  name: 'Saqqara Residences', center: [-100.34960, 25.65186], height_m: 150,
  height_source: 'https://www.skyscrapercenter.com/building/saqqara-residences-1/20595',
  visor: { categoria: 'Torres', alias: ['Saqqara', 'Torre Saqqara'], quita: [[44.3, -12.2, 24], [-44, 12, 27], [-14.3, 0.5, 5]], vista: { zoom: 16.9, rumbo: 200, inclinacion: 68 } },
}
const BASE = 13.5, TECHO = 142, ALTO = 150, PISOS = 34
const p3 = ([e, n], y) => { const [x, z] = P([[e, n]])[0]; return [x, y, z] }

/** Muro delgado de a a b; `ya` y `yb` son la altura del remate en cada punta. */
function aleta(f, a, b, g, y0, ya, yb = ya, panel = 'blanco') {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l * g / 2, (b[1] - a[1]) / l * g / 2]
  f.prisma(P([[a[0] + d[1], a[1] - d[0]], [b[0] + d[1], b[1] - d[0]], [b[0] - d[1], b[1] + d[0]], [a[0] - d[1], a[1] + d[0]]]), y0, [ya, yb, yb, ya], panel)
}

/** Balcón curvo entre dos aletas: puntos de a a b con flecha `s`, recorridos `m` metros hacia afuera. */
const curva = (a, b, s, n, m = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = m + s * (1 - (2 * t - 1) ** 2)
  return [a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * o]
})

// Las dos torres son iguales. La segunda aún no está bien trazada en los mapas: su lugar y su giro salen de ajustar la planta a la altura satelital.
const TORRES = [[44.3, -12.2, 0], [-43.7, 11.8, 36]] // [este, norte, giro a la derecha en grados]

export function construir(detalle) {
  const f = new Forma(PANELES), t = torre(detalle), n = t.pos.length / 3
  TORRES.forEach(([e, m, giro], k) => {
    const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180), [[x, z]] = P([[e, m]])
    for (let i = 0; i < t.pos.length; i += 3) {
      f.pos.push(x + t.pos[i] * c - t.pos[i + 2] * s, t.pos[i + 1], z + t.pos[i] * s + t.pos[i + 2] * c)
      f.nor.push(t.nor[i] * c - t.nor[i + 2] * s, t.nor[i + 1], t.nor[i] * s + t.nor[i + 2] * c)
    }
    for (const v of t.col) f.col.push(v)
    for (const v of t.pan) f.pan.push(v)
    for (const i of t.idx) f.idx.push(i + k * n)
  })
  return f
}

function torre(detalle) {
  const f = new Forma(PANELES), h = (TECHO - BASE) / PISOS
  // Cuerpo de vidrio en abanico, con la fachada remetida detrás de los balcones.
  const cuerpo = P([[-27.9, -5.5], [-16.9, -6.8], [-16.1, -11.7], [-2.9, -12.8], [-2, -17], [8.5, -15], [7.5, -9.6], [18.9, -5.6], [17.2, -2], [28.2, 5.4], [21.1, 18.9], [10.2, 13.1], [12.7, 6.3], [4.8, 4.3], [3.5, 14], [-7.6, 12.4], [-6.3, 2.4], [-13.9, 2.1], [-14.1, 8.8], [-25.7, 10.2]])
  cuerpo.forEach(([x, z], i) => { const [u, w] = cuerpo[(i + 1) % cuerpo.length]; f.cara([[x, BASE, z], [u, BASE, w], [u, TECHO, w], [x, TECHO, z]], 'vidrio') })
  tapa(f, cuerpo, TECHO, 'azotea')
  tapa({ cara: (q, ...o) => f.cara([...q].reverse(), ...o) }, cuerpo, BASE, 'concreto', 0.8) // plafón
  // Vestíbulo de vidrio bajo la torre.
  f.prisma(P([[-13, -6], [-2, -10], [8, -9], [15, -1], [10, 5], [-7, 5], [-13, 2]]), -1, BASE, 'vidrio', null)
  // Siete pilas de balcones curvos: cinco al sur y dos al norte.
  const pilas = [[[-28, -7.5], [-16.6, -8.8]], [[-16.1, -13.7], [-2.8, -14.8]], [[-1.7, -19], [9, -17]], [[8.1, -11.5], [19.5, -7.5]], [[18.2, -3.7], [29.3, 3.7]], [[20.1, 20.6], [9.4, 14.9]], [[-14.1, 10.7], [-25.5, 12.2]]]
  const n = detalle ? 3 : 2, paso = detalle ? 1 : 5
  for (const [a, b] of pilas) {
    const c = curva(a, b, 1.7, n), dentro = [curva(a, b, 0, 1, -2.4)[1], curva(a, b, 0, 1, -2.4)[0]], losa = P([...c, ...dentro]), baranda = P(curva(a, b, 1.7, n, -0.12))
    for (let k = 0; k <= PISOS; k += paso) {
      const y = BASE + k * h, e = detalle ? 0.5 : 1.8
      for (let i = 0; i < n; i++) {
        const [q, r] = [losa[i], losa[i + 1]], [s, t] = [baranda[i], baranda[i + 1]]
        f.cara([[q[0], y - e, q[1]], [r[0], y - e, r[1]], [r[0], y, r[1]], [q[0], y, q[1]]], 'blanco')
        if (k < PISOS) f.cara([[s[0], y, s[1]], [t[0], y, t[1]], [t[0], y + (detalle ? 1.1 : 4), t[1]], [s[0], y + (detalle ? 1.1 : 4), s[1]]], 'vidrio-claro')
      }
      if (detalle || k === PISOS) f.cara(losa.map(([x, z]) => [x, y, z]), 'concreto')
      if (detalle || !k) f.cara([...losa].reverse().map(([x, z]) => [x, y - e, z]), 'blanco', 0.8)
    }
    // Celosía horizontal que corona cada pila.
    for (let k = 0; k < (detalle ? 4 : 2); k++) aleta(f, a, b, 0.7, 144.6 + k * (detalle ? 1.3 : 2.6), 144.95 + k * (detalle ? 1.3 : 2.6))
  }
  // Aletas entre las pilas: suben más que la azotea y bajan al suelo como pilotes.
  for (const [r, p] of [[[-16.9, -6.4], [-16, -15.4]], [[-3.4, -11.8], [-1.5, -20.6]], [[7.4, -8], [9.3, -18.8]], [[17, -0.6], [20.1, -9.2]], [[12.9, 6], [8.9, 16.6]], [[-13.9, 2], [-14.1, 12.5]]]) {
    aleta(f, r, p, 0.7, BASE - 1, ALTO - 3.5, ALTO)
    const l = Math.hypot(p[0] - r[0], p[1] - r[1]), q = (m) => [p[0] + (r[0] - p[0]) * m / l, p[1] + (r[1] - p[1]) * m / l]
    aleta(f, q(1.7), q(0), 1.3, -1, BASE - 1); aleta(f, q(l), q(l - 1.7), 1.3, -1, BASE - 1)
  }
  // Muros macizos del oriente y del poniente, con ranuras verticales.
  for (const [a, b] of [[[29.9, 2.6], [19.5, 21.7]], [[-25.3, 13.7], [-28.4, -9]]]) {
    aleta(f, a, b, 1, BASE - 1, ALTO)
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t, o) => p3([a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / l * o, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / l * o], 0)
    for (const t of [0.26, 0.5, 0.74]) { const w = 0.45 / l, i = q(t - w, 0.56), j = q(t + w, 0.56); f.cara([[i[0], BASE, i[2]], [j[0], BASE, j[2]], [j[0], TECHO, j[2]], [i[0], TECHO, i[2]]], 'sombra') }
    for (const t of [0.04, 0.35, 0.65, 0.96]) { const w = 0.85 / l, c = (s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; aleta(f, c(t - w), c(t + w), 1.3, -1, BASE - 1) }
  }
  // Brazo central del norte: núcleo blanco hasta el suelo con una franja de vidrio al centro.
  const nucleo = [[4.9, 6.2], [4.3, 13.6], [3.4, 14.6], [-7.2, 13], [-8, 11.9], [-7, 4.4]]
  solido(f, P(nucleo), -1, 146.5, 'blanco', 'azotea')
  const [i, j] = [[-0.6, 14.05], [-3.2, 13.65]].map(([e, m]) => p3([e, m + 0.12], 0))
  for (let k = 0; k < (detalle ? PISOS + 3 : 1); k++) {
    const y0 = detalle ? 1 + k * h : 1, y1 = detalle ? y0 + h - 0.45 : TECHO
    f.cara([[i[0], y0, i[2]], [j[0], y0, j[2]], [j[0], y1, j[2]], [i[0], y1, i[2]]], 'vidrio')
  }
  // Losas de servicio en las dos hendiduras.
  if (detalle) for (let k = 1; k < PISOS; k++) for (const [a, b] of [[[12.5, 7], [4.9, 5]], [[-6.5, 3.2], [-13.7, 2.9]]]) aleta(f, a, b, 0.9, BASE + k * h - 0.4, BASE + k * h)
  // Equipo de azotea.
  f.prisma(P([[-9, -5], [7, -7], [9, 1], [-8, 2]]), TECHO, 146, 'blanco', 'azotea')
  return f
}
