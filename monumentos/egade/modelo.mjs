// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, solido, tapa } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#a94c37'], aplanado: [1, '#4a60bd'], 'aplanado-morado': [2, '#85589c'], ventana: [3, '#3f6a72'], azotea: [4, '#dbd3c6'], sombra: [5, '#4a2620'], vidrio: [6, '#7fb3a8'], piedra: [7, '#aca08e'] }
export const ficha = {
  name: 'EGADE Business School', center: [-100.32567, 25.64333], height_m: 41, height_source: ESTIMADA,
  visor: {
    categoria: 'Universidades', alias: ['EGADE', 'EGADE del Tec de Monterrey'], estimada: true,
    quita: [[0, 0, 33], [-30, 8, 24], [-26, -25, 14], [-55, -3, 13], [36, 20, 16], [12, -32, 14]], vista: { zoom: 17.4, rumbo: -170, inclinacion: 62 },
  },
}
const ANILLO = 18, BAJO = 13.6, NUCLEO = 22.8, TORRE = 41, ATRIO = 12.4

/** Curva suave que pasa por los puntos, repartida en n tramos iguales. */
function curva(pts, n) {
  const q = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, c, d] = [pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, pts.length - 1)]]
    for (let k = 0; k < 12; k++) { const t = k / 12; q.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))) }
  }
  q.push(pts[pts.length - 1])
  const s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]))
  return Array.from({ length: n + 1 }, (_, i) => {
    const l = s[s.length - 1] * i / n, k = Math.min(Math.max(s.findIndex((v) => v >= l - 1e-9), 1), q.length - 1), t = (l - s[k - 1]) / (s[k] - s[k - 1])
    return [0, 1].map((j) => q[k - 1][j] + (q[k][j] - q[k - 1][j]) * t)
  })
}
const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Tramo de muro a→b con filas de ventanas remetidas: [cuántas, ancho, y0, y1]. */
function tramo(f, a, b, y0, y1, filas, muro, detalle, { fondo = 0.45, vidrio = 'ventana', margen = 0 } = {}) {
  const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, y, w = 0) => [a[0] + d[0] * u + d[1] * w, y, a[1] + d[1] * u - d[0] * w]
  const plano = (u0, u1, v0, v1, m, w = 0) => f.cara([q(u0, v0, w), q(u1, v0, w), q(u1, v1, w), q(u0, v1, w)], m)
  if (!detalle) { plano(0, l, y0, y1, muro); for (const [n, an, c, e] of filas) for (let i = 0; i < n; i++) { const u = margen + (l - 2 * margen) * (i + 0.5) / n; plano(u - an / 2, u + an / 2, c, e, vidrio, -0.12) } return }
  let y = y0
  for (const [n, an, c, e] of filas) {
    plano(0, l, y, c, muro); y = e; let u = 0
    for (let i = 0; i < n; i++) {
      const m = margen + (l - 2 * margen) * (i + 0.5) / n, u0 = m - an / 2, u1 = m + an / 2
      plano(u, u0, c, e, muro); u = u1; plano(u0, u1, c, e, vidrio, fondo)
      f.cara([q(u0, c), q(u0, c, fondo), q(u0, e, fondo), q(u0, e)], muro, 0.8); f.cara([q(u1, c, fondo), q(u1, c), q(u1, e), q(u1, e, fondo)], muro, 0.8); f.cara([q(u0, c), q(u1, c), q(u1, c, fondo), q(u0, c, fondo)], muro)
      f.cara([q(u0, e, fondo), q(u1, e, fondo), q(u1, e), q(u0, e)], muro, 0.6)
    }
    plano(u, l, c, e, muro)
  }
  plano(0, l, y, y1, muro)
}
/** Pretil: canto y cara interior de un muro a→b. */
function pretil(f, a, b, y, g, panel, alto = 0.9) {
  const l = largo(a, b), n = [(b[1] - a[1]) / l * g, -(b[0] - a[0]) / l * g], c = [a[0] + n[0], a[1] + n[1]], d = [b[0] + n[0], b[1] + n[1]]
  f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]]], panel); f.cara([[d[0], y - alto, d[1]], [c[0], y - alto, c[1]], [c[0], y, c[1]], [d[0], y, d[1]]], panel, 0.85)
}
/** Volumen con pretil y azotea hundida. */
function cuerpo(f, planta, y0, y1, panel, filas = () => [], detalle = true, o = {}) {
  planta.forEach((a, i) => { const b = planta[(i + 1) % planta.length]; tramo(f, a, b, y0, y1, filas(i), panel, detalle, o); pretil(f, a, b, y1, 0.4, panel) })
  tapa(f, planta, y1 - 0.9, 'azotea')
}
/** Ventana en caja que sobresale del muro a→b. */
function cajon(f, a, b, t, y0, an, alto, s = 0.9) {
  const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, y, w) => [a[0] + d[0] * u - d[1] * w, y, a[1] + d[1] * u + d[0] * w], [u0, u1, y1] = [t - an / 2, t + an / 2, y0 + alto]
  f.cara([q(u0, y0, s), q(u1, y0, s), q(u1, y1, s), q(u0, y1, s)], 'ventana')
  f.cara([q(u0, y0, 0), q(u0, y0, s), q(u0, y1, s), q(u0, y1, 0)], 'aplanado-morado'); f.cara([q(u1, y0, s), q(u1, y0, 0), q(u1, y1, 0), q(u1, y1, s)], 'aplanado-morado')
  f.cara([q(u0, y1, s), q(u1, y1, s), q(u1, y1, 0), q(u0, y1, 0)], 'aplanado-morado'); f.cara([q(u0, y0, 0), q(u1, y0, 0), q(u1, y0, s), q(u0, y0, s)], 'aplanado-morado', 0.6)
}

export function construir(detalle) {
  const f = new Forma(PANELES), paso = detalle ? 1 : 2
  // Anillo en espiral: por fuera rojo, hacia el patio azul.
  const fuera = P(curva([[38.3, -9.5], [30.7, -19.1], [20, -26.9], [12.5, -30.1], [3, -32.2], [-5.1, -32.9], [-19.4, -30.4], [-26, -27.5], [-37.3, -17.7], [-43, -5.5], [-43.5, 5.8], [-42.2, 13], [-38, 21.8], [-30.9, 29.5], [-21.6, 33.5], [-12.4, 33.9], [-4.2, 31.2], [1.3, 27.5], [4.9, 20.2], [5.8, 13], [4.8, 7.7]], 32 / paso))
  const dentro = P(curva([[28.4, -3], [24.5, -9.9], [19.1, -14.6], [9.1, -20.4], [0, -22.4], [-8.6, -22.2], [-20.7, -17.7], [-24.6, -14.5], [-30.3, -7.4], [-32.4, 0], [-32.6, 5.1], [-31.1, 12.1], [-26.9, 18.4], [-21.3, 21.9], [-14, 23.3], [-8.2, 21.1], [-4.8, 16.7], [-4.6, 9]], 32 / paso))
  const rojas = (n) => [[Math.round(n * 0.6), 1.7, 3.7, 6.3], [Math.round(n * 0.6), 1.6, 8.1, 10.8], [n, 1, 13, 15.4]], n = fuera.length - 1, enAtrio = (p) => p[0] < -20 && -p[1] > -3.5
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [fuera[i], fuera[i + 1], dentro[i], dentro[i + 1]], patio = !enAtrio(dentro[i]) && i < n / 2
    tramo(f, b, a, -1, ANILLO, rojas(detalle ? 3 : 5), 'cantera', detalle)
    tramo(f, c, d, patio ? -1 : ATRIO, ANILLO, patio ? [[detalle ? 2 : 3, 1.1, 0.6, 4.6], [detalle ? 2 : 3, 1, 8.2, 10.8], [detalle ? 2 : 3, 1, 13, 15.4]] : [[detalle ? 1 : 2, 1, 13.4, 15.6]], 'aplanado', detalle)
    pretil(f, b, a, ANILLO, 0.45, 'cantera'); pretil(f, c, d, ANILLO, 0.35, 'aplanado')
    f.cara([[a[0], ANILLO - 0.9, a[1]], [b[0], ANILLO - 0.9, b[1]], [d[0], ANILLO - 0.9, d[1]], [c[0], ANILLO - 0.9, c[1]]].reverse(), 'azotea')
    if (detalle && i % 5 === 2) { // bajadas de agua con su caja
      const l = largo(a, b), o = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], g = Math.atan2(o[1], o[0]), x = b[0] - o[1] * 0.2, z = b[1] + o[0] * 0.2
      f.caja(x, z, 0.7, 0.45, 0, 16.2, 'cantera', g); f.caja(x, z, 1.3, 0.8, 16.2, 17.3, 'cantera', g)
    }
  }
  f.cara([[...dentro[0], -1], [...fuera[0], -1], [...fuera[0], ANILLO], [...dentro[0], ANILLO]].map(([x, z, y]) => [x, y, z]).reverse(), 'aplanado')
  // Tramo oriente, un piso más bajo, hasta el auditorio.
  const e1 = P(curva([[42.9, 11.6], [42.2, 5], [40.4, -0.4], [38.3, -9.5]], 4)), i1 = P(curva([[31.5, 11.7], [31, 5], [29.9, 0.5], [28.4, -3]], 4))
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [e1[i], e1[i + 1], i1[i], i1[i + 1]]
    tramo(f, b, a, -1, BAJO, [[2, 1.6, 3.7, 6.3], [3, 1, 8.6, 11]], 'cantera', detalle); tramo(f, c, d, -1, BAJO, [[2, 1, 0.6, 4.6], [2, 1, 8.6, 11]], 'aplanado', detalle)
    pretil(f, b, a, BAJO, 0.45, 'cantera'); pretil(f, c, d, BAJO, 0.35, 'aplanado')
    f.cara([[c[0], BAJO - 0.9, c[1]], [d[0], BAJO - 0.9, d[1]], [b[0], BAJO - 0.9, b[1]], [a[0], BAJO - 0.9, a[1]]], 'azotea')
  }
  // Atrio: techo claro bajo el nivel del anillo y franja de tragaluz.
  const arco = dentro.filter((p) => enAtrio(p) || (-p[1] > 8.5 && p[0] < -4)), muroRecto = P([[-31, -3.2], [-11, 8.9]])
  tapa(f, [muroRecto[0], muroRecto[1], ...[...arco].reverse()], ATRIO, 'azotea')
  const c0 = P([[-18.5, 9]])[0], hacia = (p, k) => [p[0] + (c0[0] - p[0]) * k, p[1] + (c0[1] - p[1]) * k]
  for (let i = 0; i + 1 < arco.length && -arco[i + 1][1] < 19 && arco[i + 1][0] < -18; i++) {
    const [a, b, c, d] = [hacia(arco[i], 0.05), hacia(arco[i + 1], 0.05), hacia(arco[i], 0.36), hacia(arco[i + 1], 0.36)]
    f.cara([[c[0], ATRIO + 0.2, c[1]], [d[0], ATRIO + 0.2, d[1]], [b[0], ATRIO + 0.5, b[1]], [a[0], ATRIO + 0.5, a[1]]], 'vidrio')
    if (detalle) f.tubo([a[0], ATRIO + 0.55, a[1]], [c[0], ATRIO + 0.3, c[1]], 0.18, 'azotea', 4)
  }
  // Núcleo: la espiral se cierra y sube hacia la torre; el techo rojo baja hacia el poniente.
  const sur = curva([[-24.5, 0], [-19, -3.2], [-13, -4.2], [-8, -4], [-3, -2.8], [1, -0.3], [2.9, 1.8]], detalle ? 10 : 5)
  const base = P([...sur, [-10, 4.2], [-11, 8.9]]), sube = ([e]) => 18.5 + (NUCLEO - 18.5) * Math.min(1, Math.max(0, (e + 24.5) / 14)), altos = [...sur.map(sube), NUCLEO, NUCLEO]
  base.forEach((a, i) => {
    const j = (i + 1) % base.length, b = base[j], y = Math.min(altos[i], altos[j])
    const filas = i > 0 && i < sur.length - 2 ? [[detalle ? 2 : 3, 0.8, 9.6, 10.6], [detalle ? 2 : 3, 0.8, 13.6, 14.6]] : []
    tramo(f, a, b, -1, y, filas, 'cantera', detalle, { fondo: 0.35 })
    f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], altos[j], b[1]], [a[0], altos[i], a[1]]], 'cantera')
  })
  tapa(f, base, altos, 'cantera')
  cuerpo(f, P([[2.9, 1.8], [4.3, 4.6], [4.8, 7.7], [-4.6, 9], [-11, 8.9], [-10, 4.2]]), -1, ANILLO, 'cantera', (i) => (i < 2 ? [[2, 1, 13, 15.4]] : []), detalle)
  const [w0, w1] = P([[-31.2, -3.4], [-24, 0.6]]); f.prisma([w0, P([[-30.8, -4.1]])[0], P([[-23.7, -0.1]])[0], w1], -1, [ANILLO - 1, ANILLO - 1, 18.5, 18.5], 'cantera')
  cajon(f, base[sur.length - 2], base[sur.length - 1], largo(base[sur.length - 2], base[sur.length - 1]) / 2, 9, 1.8, 2.8)
  // Torre: cuña con un hueco cuadrado en lo alto y las letras TEC.
  const T = P([[-11, 8.9], [-20.2, 3.2], [-20.6, 1.2], [-19.2, -1.2], [-16.6, -2.7], [-13.4, -3.3], [-8.6, 7.2]]), y0 = 12
  const [h0, h1] = [TORRE - 6.4, TORRE - 2.9], ta = 1.1, tb = 4.1
  const cara = (a, b, inverso) => { // el hueco queda del lado de la arista norte
    const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], [u0, u1] = inverso ? [l - tb, l - ta] : [ta, tb], q = (u, y, w = 0) => [a[0] + d[0] * u - d[1] * w, y, a[1] + d[1] * u + d[0] * w]
    const r = (p0, p1, v0, v1, m = 'cantera', w = 0) => f.cara([q(p0, v0, w), q(p1, v0, w), q(p1, v1, w), q(p0, v1, w)], m)
    r(0, l, y0, h0); r(0, l, h1, TORRE); r(0, u0, h0, h1); r(u1, l, h0, h1)
    const m = inverso ? l - 1.6 : 1.6 // columna de letras y cuadros
    const letra = (y, trazos) => { for (const [x0, x1, v0, v1] of trazos) r(m + x0, m + x1, y + v0, y + v1, 'sombra', 0.1) }
    letra(h0 - 1.9, [[-0.5, 0.5, 0.9, 1.15], [-0.13, 0.13, 0, 0.9]]); letra(h0 - 3.7, [[-0.45, -0.2, 0, 1.15], [-0.2, 0.45, 0.93, 1.15], [-0.2, 0.3, 0.47, 0.68], [-0.2, 0.45, 0, 0.22]]); letra(h0 - 5.5, [[-0.45, -0.2, 0, 1.15], [-0.2, 0.45, 0.93, 1.15], [-0.2, 0.45, 0, 0.22]])
    for (let k = 0; k < 5; k++) r(m - 0.42, m + 0.42, h0 - 7.4 - k * 1.75, h0 - 6.6 - k * 1.75, 'sombra', 0.1)
    return [[u0, h0], [u1, h0], [u1, h1], [u0, h1]].map(([u, y]) => q(u, y))
  }
  const A = cara(T[0], T[1], false), B = cara(T[5], T[6], true), cruza = [[A[0], A[1], B[0], B[1]], [A[1], A[2], B[3], B[0]], [A[2], A[3], B[2], B[3]], [A[3], A[0], B[1], B[2]]]
  for (const [a, b, c, d] of cruza) { f.cara([b, a, d, c], 'aplanado-morado'); }
  for (const i of [1, 2, 3, 4, 6]) { const a = T[i], b = T[(i + 1) % 7]; f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], TORRE, b[1]], [a[0], TORRE, a[1]]], 'cantera') }
  T.forEach((a, i) => pretil(f, a, T[(i + 1) % 7], TORRE, 0.35, 'cantera')); tapa(f, T, TORRE - 0.9, 'azotea')
  // Auditorio con escalera exterior curva.
  const curvo = curva([[49.2, 11.6], [49.3, 18.8], [47.7, 24.6], [42.9, 29.7], [35.1, 33.7], [27.4, 35.2]], detalle ? 14 : 7), aud = P([[25.7, 12], ...curvo])
  cuerpo(f, aud, -1, 15.5, 'cantera')
  const N = detalle ? 24 : 7, borde = curva([[49.3, 18.8], [47.7, 24.6], [42.9, 29.7], [35.1, 33.7], [27.4, 35.2], [25, 35.4]].reverse(), N), centro = [33, 17]
  const sale = (p, k) => { const l = Math.hypot(p[0] - centro[0], p[1] - centro[1]); return [p[0] + (p[0] - centro[0]) / l * k, p[1] + (p[1] - centro[1]) / l * k] }
  for (let i = 0; i < N; i++) {
    const [a, b, y] = [borde[i], borde[i + 1], 8 * (i + 1) / N], pl = P([a, sale(a, 3), sale(b, 3), b]), mu = P([sale(a, 3), sale(a, 3.4), sale(b, 3.4), sale(b, 3)])
    solido(f, pl.reverse(), -1, y, 'piedra'); solido(f, mu.reverse(), -1, [8 * (i + 1) / N + 1, 8 * (i + 1) / N + 1, 8 * i / N + 1, 8 * i / N + 1], 'cantera')
  }
  // Bloques salientes del poniente y del sur, con ventanas en caja.
  const pon = P([[-54, 4.9], [-53.1, -6.3], [-42.6, -5.6], [-43.2, 5.7]]), sud = P([[15.6, -42.5], [26.6, -38.1], [23.1, -28.9], [11.9, -32.8]])
  cuerpo(f, pon, -1, 19.5, 'cantera', (i) => (i === 0 ? [[1, 2, 4, 6.6], [1, 2, 8.8, 11.4], [1, 2, 13.4, 16]] : []), detalle)
  cuerpo(f, sud, -1, 18.8, 'cantera', (i) => (i === 0 ? [[1, 2, 4, 6.6], [1, 2, 8.8, 11.4], [1, 2, 13.4, 16]] : []), detalle)
  for (const [a, b, u, v] of [[pon[3], pon[0], 7.4, 3], [sud[3], sud[0], 7.6, 3]]) {
    for (const y of [4, 8.6]) cajon(f, a, b, v, y, 2.4, 2.4); for (const y of [4, 8.6, 13.2]) cajon(f, a, b, u, y, 2.2, 2.4)
  }
  // Patio: terraza baja, puente rojo y pórtico de tres niveles.
  solido(f, P([[-20, -3], [-17, -8.3], [-8, -9.8], [0.5, -8.6], [1.6, -0.5], [-8, -3.6]]), -1, 5, 'cantera', 'azotea')
  f.prisma(P([[-4.6, -3.2], [4.1, -18], [8.3, -15.6], [0, -1]]), 4.9, 8.4, 'cantera')
  const pq = [[11.7, -18.7], [7.5, -11.3], [3.7, -13.5], [7.9, -20.9]], mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  f.prisma(P([mez(pq[1], pq[0], 0.3), pq[1], pq[2], mez(pq[2], pq[3], 0.3)]), -1, ANILLO - 0.5, 'cantera')
  for (const [a, b] of [[7.2, 8.6], [11.6, 13], [15.6, ANILLO - 0.5]]) f.prisma(P(pq), a, b, 'cantera')
  // Muro morado del jardín, balcón y reja.
  const jardin = P(curva([[-51, -8], [-45, -21], [-37, -29.3], [-27, -34.8], [-17, -37.8], [-5, -38.6], [11, -36.2]], detalle ? 16 : 6)), jd = P(curva([[-50.4, -7.8], [-44.5, -20.7], [-36.7, -28.8], [-26.8, -34.2], [-16.9, -37.2], [-5, -38], [11.1, -35.6]], detalle ? 16 : 6))
  for (let i = 0; i + 1 < jardin.length; i++) { f.prisma([jardin[i], jardin[i + 1], jd[i + 1], jd[i]], -1, 3.4, 'aplanado-morado') }
  const bal = curva([[-38, 21.8], [-30.9, 29.5], [-21.6, 33.5]], 4), fu = (p, k) => { const l = Math.hypot(p[0] + 19, p[1] - 9.5); return [p[0] + (p[0] + 19) / l * k, p[1] + (p[1] - 9.5) / l * k] }
  for (let i = 1; i < 4; i++) {
    const [a, b] = [bal[i], bal[i + 1]]; f.prisma(P([a, fu(a, 2), fu(b, 2), b]).reverse(), 6.6, 7.8, 'cantera')
    const [c, d] = P([fu(b, 1.9), fu(a, 1.9)]); for (const y of detalle ? [8.1, 8.45, 8.8] : [8.8]) f.tubo([c[0], y, c[1]], [d[0], y, d[1]], 0.05, 'aplanado-morado', 4)
  }
  if (detalle) for (let i = 0; i < 34; i++) { const t = i / 33, [x, z] = P([[5.9 + 20.1 * t, 11.5 + 4 * t]])[0]; f.caja(x, z, 0.16, 0.16, 0, 3, 'aplanado', 0) }
  return f
}
