// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, franja, piel, solido, tapa, torno } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#bd664b'], piedra: [1, '#d8d0c0'], columna: [2, '#6f5cc4'], sombra: [3, '#3d2723'], bronce: [4, '#3a3532'], azotea: [5, '#cfc7ba'], lona: [6, '#d98a2b'], vidrio: [7, '#54666b'] }
export const ficha = {
  name: 'Museo de Arte Contemporáneo de Monterrey (MARCO)', center: [-100.30980, 25.66469], height_m: 25.6, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['MARCO'], estimada: true, quita: [[-2, 0, 32]], vista: { zoom: 18, rumbo: 138, inclinacion: 62 } },
}
// Planta en metros: x al oriente desde la calle Zuazua, y al norte desde el lindero sur; se ajusta al contorno real.
const pt = (x, y) => P([[1.0148 * x + 0.1933 * y - 50.51, -0.2151 * x + 1.0016 * y - 29.72]])[0]
const Q = (pts) => pts.map(([x, y]) => pt(x, y))

/** Muro a→b con huecos [t0, t1, y0, y1, hondo, fondo, corte]; sin fondo, el hueco es pasado; `corte` omite el antepecho ('abajo') o el dintel ('arriba'). */
function muro(f, a, b, y0, y1, panel, huecos = []) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = (t, y, s = 0) => [a[0] + d[0] * t + d[1] * s, y, a[1] + d[1] * t - d[0] * s]
  const c = [...new Set([0, l, ...huecos.flatMap((h) => [h[0], h[1]])])].sort((m, n) => m - n)
  for (let i = 0; i + 1 < c.length; i++) {
    let y = y0
    for (const h of [...huecos.filter((h) => h[0] < c[i + 1] - 1e-6 && h[1] > c[i] + 1e-6).sort((m, n) => m[2] - n[2]), [0, 0, y1, y1]]) {
      if (h[2] > y + 1e-6) f.cara([p(c[i], y), p(c[i + 1], y), p(c[i + 1], h[2]), p(c[i], h[2])], panel)
      y = Math.max(y, h[3])
    }
  }
  for (const [t0, t1, h0, h1, s, fondo, corte] of huecos) {
    f.cara([p(t0, h0), p(t0, h0, s), p(t0, h1, s), p(t0, h1)], panel); f.cara([p(t1, h0, s), p(t1, h0), p(t1, h1), p(t1, h1, s)], panel)
    if (corte !== 'abajo') f.cara([p(t0, h0), p(t1, h0), p(t1, h0, s), p(t0, h0, s)], panel)
    if (corte !== 'arriba') f.cara([p(t0, h1, s), p(t1, h1, s), p(t1, h1), p(t0, h1)], panel, 0.7)
    if (fondo) f.cara([p(t0, h0, s), p(t1, h0, s), p(t1, h1, s), p(t0, h1, s)], fondo)
  }
}
/** Borde blanco del pretil, cara interior y azotea hundida (sin azotea si `techo` es null). */
function pretil(f, q, y, hondo, g, panel, techo = 'azotea') {
  const n = q.length, d = q.map(([x, z], i) => { const [a, b] = q[(i + 1) % n], l = Math.hypot(a - x, b - z); return [(b - z) / l, -(a - x) / l] })
  const r = q.map(([x, z], i) => { const a = d[(i + n - 1) % n], b = d[i], k = g / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k] })
  q.forEach((a, i) => {
    const j = (i + 1) % n, b = q[j], [c, e] = [r[i], r[j]]
    f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]]], 'piedra')
    f.cara([[e[0], y - hondo, e[1]], [c[0], y - hondo, c[1]], [c[0], y, c[1]], [e[0], y, e[1]]], panel, 0.9)
  })
  if (techo) tapa(f, r, y - hondo, techo)
}
const LETRAS = { m: ['11111', '10101', '10101', '10101'], a: ['1111', '0001', '1111', '1111'], r: ['111', '100', '100', '100'], c: ['1111', '1000', '1000', '1111'], o: ['1111', '1001', '1001', '1111'] }

export function construir(detalle) {
  const f = new Forma(PANELES), ZOCLO = 2.35, tornea = detalle ? 14 : 8
  const arriba = (H) => H.map((h) => [h[0], h[1], Math.max(h[2], ZOCLO), h[3], h[4], h[5], h[2] < ZOCLO && 'abajo']), abajo = (H) => H.filter((h) => h[2] < ZOCLO).map((h) => [h[0], h[1], h[2], ZOCLO, h[4], h[5], 'arriba'])
  /** Volumen con zoclo de mármol; `h[i]` son los huecos del lado i. */
  const cuerpo = (pts, y1, h = {}, techo = 'azotea', zoclo = true, hondo = 0.7) => {
    const q = Q(pts)
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], H = h[i] ?? []
      muro(f, a, b, zoclo ? ZOCLO : 0, y1, 'aplanado', arriba(H))
      if (zoclo) { muro(f, a, b, -2, ZOCLO, 'piedra', abajo(H)); if (detalle && !H.some((x) => x[2] < ZOCLO)) franja(f, a, b, ZOCLO - 0.22, ZOCLO - 0.22, 0.22, 'piedra', 0.12) }
    })
    if (techo !== false) pretil(f, q, y1, hondo, 0.4, 'aplanado', techo)
    return q
  }
  const fila = (n, t, paso, ancho, y0, y1, hondo, fondo) => Array.from({ length: n }, (_, i) => [t + i * paso, t + i * paso + ancho, y0, y1, hondo, fondo])

  // Bloque norte: ranuras hacia Ocampo; hacia la plaza, pórtico de columnas moradas y galería de ocho vanos.
  const norte = cuerpo([[61.1, 82.7], [21.2, 82.7], [21.2, 62.6], [26, 60], [61.1, 60]], 16.5, {
    0: [...fila(3, 11, 8.3, 1.4, ZOCLO, 12.6, 1.1, 'vidrio'), [34.2, 37, 7.6, 10.6, 0.7, 'vidrio'], [34.2, 37, 2.5, 5.3, 0.7, 'vidrio']],
    1: [[4.2, 19.6, 1, 4.4, 4, 'sombra'], ...fila(8, 4.5, 1.95, 1.3, 9.3, 11.3, 1.3, 'sombra')],
  })
  const [no, so] = [norte[1], norte[2]], ln = Math.hypot(so[0] - no[0], so[1] - no[1]), en = (t, s) => [no[0] + (so[0] - no[0]) * t / ln + (so[1] - no[1]) * s / ln, no[1] + (so[1] - no[1]) * t / ln - (so[0] - no[0]) * s / ln]
  for (const t of [8.2, 12.2, 16.2]) torno(f, en(t, 0.75), [[0.62, 1], [0.62, 4.4]], tornea, 'columna')
  for (let i = 0; i < 8; i++) { // balaustres calados bajo cada vano
    const t = 4.5 + i * 1.95, [a, b] = [en(t, 0), en(t + 1.3, 0)]
    franja(f, a, b, 9.2, 9.2, 0.14, 'piedra', 0.06)
    if (detalle) for (let k = 0; k < 5; k++) { const [c, d] = [en(t + 0.04 + k * 0.27, 0), en(t + 0.18 + k * 0.27, 0)]; franja(f, c, d, 8.2, 8.2, 0.9, 'sombra', 0.03) }
  }
  // Ala de Zuazua: muro ciego con el letrero; la esquina es un patio sin techo que se ve a través de dos vanos.
  const T = 13.3, esquina = [[2, 5, 9.2, 12.3, 0.5]], sesgo = [[17.6, 20.7, 9.2, 12.3, 0.5]]
  const ala = Q([[0, 70.9], [0, 0], [26, 1.5], [26, 60.7], [21.4, 62.5]])
  const oeste = [...esquina, [25.6, 28.7, 0.2, 13, 0.8, 'vidrio'], ...fila(2, 32, 3.1, 1.8, 8.8, 10.6, 0.5, 'vidrio'), [32.5, 36.3, ZOCLO, 6.1, 0.5, 'vidrio'], [40.6, 42.7, 8.9, 11, 0.6, 'sombra'], ...fila(3, 46.5, 3.4, 3.1, 8, 10.9, 0.9, 'sombra'), ...fila(4, 59.3, 3.2, 1.8, 8.7, 10.7, 0.5, 'vidrio'), [45, 60.7, ZOCLO, 4.2, 0.5, 'columna']]
  ala.forEach((a, i) => {
    const b = ala[(i + 1) % 5], H = i === 0 ? oeste : i === 4 ? sesgo : []
    muro(f, a, b, ZOCLO, T, 'aplanado', arriba(H)); muro(f, a, b, -2, ZOCLO, 'piedra', abajo(H))
    if (detalle && i !== 0) franja(f, a, b, ZOCLO - 0.22, ZOCLO - 0.22, 0.22, 'piedra', 0.12)
  })
  pretil(f, ala, T, 0.6, 0.5, 'aplanado', null)
  tapa(f, Q([[0.4, 58.1], [0.4, 0.4], [25.6, 1.9], [25.6, 60.4], [21.4, 62], [10.4, 66.3], [10.4, 58.1]]), T - 0.6, 'azotea')
  const patio = Q([[0.5, 70.1], [0.5, 58.1], [10.4, 58.1], [10.4, 66.3]])
  tapa(f, patio, 8.2, 'azotea')
  muro(f, patio[2], patio[1], 8.2, T - 0.6, 'aplanado'); muro(f, patio[3], patio[2], 8.2, T - 0.6, 'aplanado')
  { const l = Math.hypot(patio[1][0] - patio[0][0], patio[1][1] - patio[0][1]); muro(f, patio[1], patio[0], 8.2, T, 'aplanado', [[l - 4.2, l - 1.2, 9.2, 12.3, 0.01]]) }
  { const l = Math.hypot(patio[3][0] - patio[0][0], patio[3][1] - patio[0][1]); muro(f, patio[0], patio[3], 8.2, T, 'aplanado', [[1.7, 4.8, 9.2, 12.3, 0.01]].filter((h) => h[1] < l)) }
  // Letrero de la esquina y mantas de las exposiciones.
  const lo = Math.hypot(ala[1][0] - ala[0][0], ala[1][1] - ala[0][1]), dO = [(ala[1][0] - ala[0][0]) / lo, (ala[1][1] - ala[0][1]) / lo], O = (t, y, s) => [ala[0][0] + dO[0] * t - dO[1] * s, y, ala[0][1] + dO[1] * t + dO[0] * s]
  let t0 = 1.9
  for (const c of 'marco') {
    const g = LETRAS[c], w = 0.24, h = 0.3
    g.forEach((r, k) => { for (let i = 0; i < r.length; i++) { if (r[i] !== '1') continue; const j = i; while (r[i + 1] === '1') i++; f.cara([O(t0 + j * w, 5.7 - (k + 1) * h, 0.2), O(t0 + (i + 1) * w, 5.7 - (k + 1) * h, 0.2), O(t0 + (i + 1) * w, 5.7 - k * h, 0.2), O(t0 + j * w, 5.7 - k * h, 0.2)], 'piedra') } })
    t0 += (g[0].length + 0.8) * w
  }
  ;[8, 11.3, 14.3, 17.3].forEach((t, i) => { f.tubo(O(t, 12.4, 0), O(t, 12.4, 2.8), 0.07, 'bronce', 4); const m = [O(t, 9.2, 0.4), O(t, 9.2, 2.6), O(t, 12.4, 2.6), O(t, 12.4, 0.4)]; f.cara(m, 'lona', i % 2 ? 0.8 : 1.1); f.cara(m.reverse(), 'lona', i % 2 ? 0.8 : 1.1) })

  // Cuerpo central con el patio cubierto y sus tragaluces de vigas; salas del sur.
  cuerpo([[61.1, 27], [61.1, 67.5], [26, 67.5], [26, 27]], 17.5, {}, 'azotea', false, 0.5)
  cuerpo([[53, 2.6], [53, 27], [26, 27], [26, 1.4]], 15.5)
  const tragaluz = (x0, x1, y0, y1, y, n, alLargo) => {
    f.prisma(Q([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), y, y + 0.25, 'vidrio')
    if (detalle) for (let i = 0; i < n; i++) { const k = (i + 0.3) / n, w = 0.4 / n; f.prisma(Q(alLargo ? [[x0, y0 + (y1 - y0) * k], [x1, y0 + (y1 - y0) * k], [x1, y0 + (y1 - y0) * (k + w)], [x0, y0 + (y1 - y0) * (k + w)]] : [[x0 + (x1 - x0) * k, y0], [x0 + (x1 - x0) * (k + w), y0], [x0 + (x1 - x0) * (k + w), y1], [x0 + (x1 - x0) * k, y1]]), y, y + 0.7, 'azotea') }
  }
  tragaluz(33, 51, 71.5, 78, 15.8, 12, false); tragaluz(30, 53, 59.5, 65.5, 17, 14, false); tragaluz(38, 53, 28.5, 33.5, 17, 9, false); tragaluz(28, 50, 13, 22, 14.8, 13, false); tragaluz(28, 50, 4, 10, 14.8, 13, false)
  f.prisma(Q([[37, 35], [53, 35], [53, 58], [37, 58]]), 17, 18.3, 'azotea')
  if (detalle) {
    f.prisma(Q([[6, 16], [16, 16], [16, 24], [6, 24]]), 12.7, 14.5, 'aplanado', 'azotea'); f.prisma(Q([[14, 34], [24, 34], [24, 36], [14, 36]]), 12.7, 14.3, 'aplanado', 'azotea')
    f.prisma(Q([[6, 28], [9, 28], [9, 31], [6, 31]]), 12.7, 14, 'aplanado', 'sombra'); f.prisma(Q([[17, 12], [21, 12], [21, 17], [17, 17]]), 12.7, 14.2, 'aplanado', 'columna')
  }
  // Lado oriente, hacia Coss: salas bajas con pretil, terraza y torre de instalaciones hueca.
  cuerpo([[80.5, 59.2], [61.1, 59.2], [61.1, 35], [82.4, 35]], 16, { 3: [[18.4, 23.2, 8.1, 12.9, 0.5, 'vidrio'], [18.4, 23.2, 2.6, 6, 0.4, 'sombra'], [1.8, 4.4, 10.3, 13, 0.5, 'vidrio']] }, 'azotea', true, 3)
  if (detalle) for (let i = 0; i < 4; i++) f.prisma(Q([[66 + i * 3.2, 41], [68.4 + i * 3.2, 41], [68.4 + i * 3.2, 47], [66 + i * 3.2, 47]]), 13, 15, 'azotea')
  cuerpo([[84.6, 4.3], [82.4, 35], [53, 35], [53, 2.6]], 7.8, {}, 'azotea', true, 3)
  cuerpo([[82.9, 26.8], [82.5, 34.8], [76.6, 34.8], [76.6, 26.8]], 21.2, {}, 'azotea', false, 5)
  // Torre girada de la esquina nororiente, sin techo, unida por un paso con celosía.
  cuerpo([[72, 58], [72, 66], [63, 72], [61.1, 72], [61.1, 58]], 15.3)
  const rombo = [[70.4, 81], [62.4, 72.7], [70.4, 64.4], [78.6, 72.7]], z = cuerpo(rombo, 25.6, { 3: [[8, 10.2, 21.3, 24.1, 0.5]] }, 'azotea', true, 5)
  { const [a, b] = Q([[63.6, 74.5], [61.1, 74.5]]); muro(f, a, b, 0, 15.3, 'columna', [[0.3, Math.hypot(a[0] - b[0], a[1] - b[1]) - 0.3, 1, 3.6, 0.3, 'sombra']]) }
  { const [x, y] = [z[0][0], z[0][1] - 1.4]; f.prisma(Q([[69.2, 81.6], [71.6, 81.6], [71.6, 83.6], [69.2, 83.6]]), -1, 1.4, 'piedra'); torno(f, pt(70.4, 82.6), [[0.02, 1.35], [0.5, 1.6], [0.7, 2.05], [0.5, 2.5], [0, 2.75]], tornea, 'piedra') }

  // Plaza de la entrada: plataforma con escalinata hacia la esquina.
  for (let k = 0; k < 6; k++) { const x = 4.6 - k * 0.8, y = 78.4 + k * 0.8; f.prisma(Q([[x, 70.9 - 0.392 * x], [21.2, 62.6], [21.2, y], [x, y]]), -1, 1.05 - k * 0.17, 'piedra', 'piedra', k % 2 ? 0.94 : 1) }
  // La Paloma, de Juan Soriano: bronce de 6 m, con el cuello erguido y la cola baja hacia el sur.
  const [px, pz] = pt(9, 71.8), co = Math.cos(1.9), si = Math.sin(1.9), n = detalle ? 14 : 7
  const anillo = ([a, y, ra, rb, inc = 0]) => Array.from({ length: n }, (_, i) => { const w = i / n * 2 * Math.PI, u = a + ra * Math.cos(w), v = rb * Math.sin(w); return [px + u * co + v * si, y + inc * ra * Math.cos(w), pz + u * si - v * co] })
  piel(f, [[0, 1, 1.25, 1.1], [0, 1.15, 1.2, 1], [0.05, 1.6, 0.7, 0.62], [0.15, 2.2, 0.95, 0.85], [0.25, 2.9, 1.65, 1.35], [0.1, 3.7, 1.75, 1.45], [-0.15, 4.5, 1.1, 0.98], [-0.3, 5.3, 0.66, 0.62], [-0.35, 6.1, 0.46, 0.44], [-0.42, 6.5, 0.6, 0.5], [-0.42, 6.85, 0.5, 0.42], [-0.4, 7.05, 0.02, 0.02]].map(anillo), 'bronce')
  const cola = [[0.4, 3.4, 1.05, 1.15], [1.7, 3.1, 0.75, 0.95], [2.9, 2.6, 0.42, 0.6], [3.7, 2.2, 0.3, 0.42], [4.1, 1.95, 0.42, 0.5], [4.4, 1.75, 0.02, 0.02]].map(([a, y, r, w]) => Array.from({ length: n }, (_, i) => { const k = i / n * 2 * Math.PI, u = a + 0.45 * r * Math.sin(k), v = w * Math.cos(k); return [px + u * co + v * si, y + r * Math.sin(k), pz + u * si - v * co] }))
  piel(f, cola, 'bronce')
  return f
}
