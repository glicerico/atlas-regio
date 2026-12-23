// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, piel, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#c8bda3'], agua: [1, '#62aeb0'], oxido: [2, '#8a6a3c'], espuma: [3, '#eef7f8'], piedra: [4, '#b0a797'], seto: [5, '#5f7546'] }
export const ficha = {
  name: 'Fuente de Neptuno (Fuente de la Vida)', center: [-100.31007, 25.66841], height_m: 11, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', alias: ['Fuente de la Vida', 'Fuente Neptuno'], estimada: true, quita: [], vista: { zoom: 19, rumbo: 265, inclinacion: 70 } },
}

const resta = (a, b) => a.map((x, i) => x - b[i]), cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
let fino = true // la versión ligera usa figuras de pocas caras
const uni = (p) => { const m = Math.hypot(...p) || 1; return p.map((x) => x / m) }

/** Volumen que sigue una línea de puntos con radio variable: músculo, cuello, cola. */
function carne(f, pts, radios, lados = 6, panel = 'oxido') {
  let e = null
  const anillos = pts.map((p, i) => {
    const t = uni(resta(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]))
    e = e ?? (Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])
    const g = uni(cruz(t, e)); e = uni(cruz(g, t))
    const h = cruz(t, e)
    return Array.from({ length: lados }, (_, k) => { const a = k / lados * 2 * Math.PI; return p.map((x, j) => x + Math.max(radios[i], 0.004) * (Math.cos(a) * e[j] + Math.sin(a) * h[j])) })
  })
  piel(f, anillos, panel)
  f.cara([...anillos[0]].reverse(), panel); f.cara(anillos.at(-1), panel)
}
const lamina = (f, p, panel = 'oxido') => { f.cara(p, panel); f.cara([...p].reverse(), panel) }

/** Persona de altura h: cada punto va como [adelante, izquierda, arriba] en fracciones de h. */
function persona(f, M, h, o, k = 6) {
  const q = (p) => M(p[0] * h, p[1] * h, p[2] * h), { incl = [0, 0], base = 0.5 } = o
  const eje = (z, da = 0) => [incl[0] * (z - 0.5) + da, incl[1] * (z - 0.5), base + (z - 0.5) * Math.sqrt(Math.max(0.05, 1 - incl[0] ** 2 - incl[1] ** 2))]
  const hombro = eje(0.8), cad = eje(0.5)
  if (fino) carne(f, [eje(0.45), eje(0.52), eje(0.62), eje(0.72, 0.01), eje(0.79), eje(0.83), eje(0.87)].map(q), [0.062, 0.085, 0.066, 0.09, 0.082, 0.036, 0.032].map((r) => r * h), k)
  else carne(f, [eje(0.45), eje(0.76), eje(0.87)].map(q), [0.08, 0.09, 0.03].map((r) => r * h), 4)
  const c = o.cabeza ?? eje(0.92, 0.01); carne(f, [[c[0], c[1], c[2] - 0.06], [c[0] + 0.01, c[1], c[2] - 0.02], [c[0], c[1], c[2] + 0.03], [c[0] - 0.01, c[1], c[2] + 0.065]].map(q), [0.03, 0.056, 0.056, 0.024].map((r) => r * h), k)
  for (const [s, mano, codo] of [[1, o.izq, o.codoI], [-1, o.der, o.codoD]]) {
    const a = [hombro[0], hombro[1] + s * 0.095, hombro[2] - 0.01], m = codo ?? a.map((x, i) => (x + mano[i]) / 2 + (i === 2 ? -0.03 : 0))
    if (!fino) { carne(f, [a, mano].map(q), [0.035 * h, 0.02 * h], 3); continue }
    carne(f, [a, m, mano, mano.map((x, i) => x + (mano[i] - m[i]) * 0.1)].map(q), [0.034, 0.026, 0.017, 0.012].map((r) => r * h), Math.max(4, k - 1))
  }
  for (const [s, pie, rod] of [[1, o.pieI ?? [0, 0.05, 0], o.rodI], [-1, o.pieD ?? [0, -0.05, 0], o.rodD]]) {
    const a = [cad[0], cad[1] + s * 0.045, cad[2] - 0.02], m = rod ?? a.map((x, i) => (x + pie[i]) / 2 + (i ? 0 : 0.03))
    if (!fino) { carne(f, [a, pie].map(q), [0.06 * h, 0.025 * h], 3); continue }
    carne(f, [a, m, [pie[0], pie[1], pie[2] + 0.035], [pie[0] + 0.09, pie[1], pie[2] + 0.012]].map(q), [0.062, 0.043, 0.026, 0.014].map((r) => r * h), Math.max(4, k - 1))
  }
  if (o.pelo && fino) carne(f, [c, c.map((x, i) => x + o.pelo[i] * 0.3), c.map((x, i) => x + o.pelo[i] * 0.7)].map((p) => q([p[0] - 0.025, p[1], p[2] + 0.02])), [0.05, 0.042, 0.012].map((r) => r * h), 5)
  return { q, c }
}

export function construir(detalle) {
  // El conjunto mira al sur: +v es norte y +u es oriente.
  fino = detalle
  const f = new Forma(PANELES), L = lugar(0.3, -0.4, 6), n = detalle ? 72 : 16, N = 2.1
  const ovalo = (d, k = n) => Array.from({ length: k }, (_, i) => { const t = i / k * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), e = 2 / 2.35; return L.pt((13.4 - d) * Math.sign(c) * Math.abs(c) ** e, (20.8 - d) * Math.sign(s) * Math.abs(s) ** e) })
  const corona = (p, panel, tinte, k = n) => piel(f, p.map(([d, y]) => ovalo(d, k).map(([x, z]) => [x, y, z])), panel, tinte)
  // Andador, alberca baja, moldura acanalada y taza alta.
  corona([[-1.9, -2], [-1.9, 0.12], [0, 0.12]], 'piedra')
  corona([[0, 0.12], [0, 0.5], [0.4, 0.5], [0.4, 0.3]], 'concreto'); corona([[0.4, 0.3], [1.9, 0.3]], 'agua')
  corona([[1.7, 0.3], [1.7, 0.85]], 'concreto'); corona([[1.4, 0.85], [1.4, 1.18]], 'concreto', (_, i) => (detalle && i % 2 ? 0.72 : 1.05), detalle ? 176 : n); corona([[1.7, 0.85], [1.45, 0.85]], 'concreto', () => 0.6)
  corona(detalle ? [[1.4, 1.18], [2.3, 1.22], [2.35, 1.6], [2.1, 1.85], [1.95, 1.95], [1.95, 2.12], [2.1, 2.2], [2.6, 2.2], [2.65, N]] : [[1.4, 1.18], [2.3, 1.22], [2.35, 1.6], [1.95, 1.95], [2, 2.2], [2.65, 2.18]], 'concreto')
  tapa(f, ovalo(2.65), N, 'agua')
  // Seto recortado alrededor, con pasos.
  const m = detalle ? 40 : 16, [s0, s1] = [ovalo(-0.7, m), ovalo(-1.6, m)]
  for (let i = 0; i < m; i++) { if (i % (m / 4) === 0) continue; const j = (i + 1) % m, h = 0.95 + (i * 0.37 % 0.2), p = [s1[i], s1[j], s0[j], s0[i]]; f.prisma(p, 0.1, h, 'seto', 'seto', 0.92 + (i % 3) * 0.08) }

  // Sistema de cada escultura: en (u, v), mirando a `g` grados a la derecha del sur.
  const sitio = (u, v, g, y = N) => { const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (x, iz, z) => L.at(u - x * s + iz * c, y + z, v - x * c - iz * s) }
  const roca = (u, v, r, h, k = detalle ? 8 : 5) => { const M = sitio(u, v, r * 37), A = (e, y, w) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * Math.PI, q = r * e * (1 + w * Math.sin(i * 2.4)); return M(q * Math.cos(a), q * Math.sin(a), y) }); piel(f, [A(1, -0.2, 0.18), A(0.85, h * 0.6, 0.15), A(0.5, h, 0.12)], 'oxido'); f.cara(A(0.5, h, 0.12), 'oxido') }
  const K = detalle ? 7 : 4

  // Hipocampos: cuerpo de caballo encabritado que termina en cola de pez.
  const hipocampo = (u, v, g) => {
    const M = sitio(u, v, g), p = (a) => a.map(([x, z, y = 0]) => M(x, y, z))
    carne(f, p([[-2.9, 0.75, 0.5], [-2.8, 0.3, 0.3], [-2.1, 0.25], [-1.2, 0.42], [-0.4, 0.85], [0.25, 1.6], [0.85, 2.35], [1.2, 3.05], [1.25, 3.75], [1.45, 4.35]]), [0.1, 0.17, 0.26, 0.42, 0.56, 0.66, 0.72, 0.56, 0.42, 0.33], K)
    carne(f, p([[1.25, 4.45], [1.65, 4.4], [2.05, 4.05], [2.45, 3.6], [2.55, 3.45]]), [0.22, 0.33, 0.24, 0.19, 0.12], K)
    for (const [y, r, h] of [[0.3, [2, 2.55], [2.15, 1.75]], [-0.3, [1.85, 2], [2.2, 1.35]]]) carne(f, [M(0.85, y, 2.15), M(r[0], y, r[1]), M(h[0], y, h[1]), M(h[0] + 0.15, y, h[1] - 0.18)], [0.27, 0.14, 0.09, 0.1], Math.max(3, K - 2))
    lamina(f, [M(-2.85, 0.5, 0.65), M(-3.4, 1, 1.5), M(-2.9, 0.65, 1.2)]); lamina(f, [M(-2.85, 0.5, 0.65), M(-2.6, 0.1, 1.45), M(-2.9, 0.55, 1.2)])
    const crin = [[0.2, 2.6], [0.62, 3.2], [0.8, 3.8], [1.05, 4.4], [1.5, 4.7]]
    for (let i = 0; i + 1 < crin.length; i++) lamina(f, [M(crin[i][0], 0, crin[i][1]), M(crin[i + 1][0], 0, crin[i + 1][1]), M(crin[i][0] - 0.35, 0.12 * (i % 2 ? 1 : -1), crin[i][1] + 0.45)])
    if (detalle) { for (const y of [0.13, -0.13]) carne(f, [M(1.4, y, 4.55), M(1.36, y * 1.3, 4.95)], [0.08, 0.01], 4); lamina(f, [M(-0.2, 0.55, 1.1), M(-1.2, 1, 1.5), M(-0.7, 0.55, 0.75)]); lamina(f, [M(-0.2, -0.55, 1.1), M(-1.2, -1, 1.5), M(-0.7, -0.55, 0.75)]) }
    roca(u, v + 0.3, 1.1, 0.55)
  }
  hipocampo(1.7, -2.4, -18); hipocampo(-1.7, -2.7, 24)

  // Carro: concha acanalada, dos ruedas y el dios de pie, con corona, capa y tridente.
  const C = sitio(0, 1.6, 0)
  roca(0, 1.5, 1.45, 1); roca(0, 1.3, 0.95, 2)
  const abanico = detalle ? 12 : 4, conch = (r, x, i) => { const a = -0.35 + i / abanico * (Math.PI + 0.7); return C(x, r * Math.cos(a) * 0.95, 1.3 + r * Math.sin(a)) }
  for (let i = 0; i < abanico; i++) { const z = i % 2 ? 0.16 : 0; lamina(f, [conch(0.3, 0.1, i), conch(0.3, 0.1, i + 1), conch(1.95, -0.85 - (i % 2 ? 0 : 0.16), i + 1), conch(1.95, -0.85 - z, i)]) }
  for (const s of [-1, 1]) {
    const w = detalle ? 14 : 7, R = (r, d, i) => { const a = i / w * 2 * Math.PI; return C(-0.2 + r * Math.cos(a), s * (1.75 + d), 0.95 + r * Math.sin(a)) }
    for (let i = 0; i < w; i++) { lamina(f, [R(0.7, 0.12, i), R(0.94, 0.12, i), R(0.94, 0.12, i + 1), R(0.7, 0.12, i + 1)]); lamina(f, [R(0.94, -0.12, i), R(0.94, 0.12, i), R(0.94, 0.12, i + 1), R(0.94, -0.12, i + 1)]) }
    if (detalle) for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI; f.tubo(C(-0.2, s * 1.85, 0.95), C(-0.2 + 0.8 * Math.cos(a), s * 1.85, 0.95 + 0.8 * Math.sin(a)), 0.05, 'oxido', 3) }
  }
  const D = sitio(0, 1.7, 0, N + 2.05), Hn = 4.75
  const { q, c } = persona(f, D, Hn, { incl: [-0.06, 0], der: [0.42, -0.2, 0.76], codoD: [0.22, -0.17, 0.77], izq: [0.17, 0.2, 0.62], codoI: [-0.02, 0.22, 0.62], pieI: [-0.08, 0.07, 0], pieD: [0.12, -0.07, 0.03], rodD: [0.13, -0.06, 0.28] }, detalle ? 8 : 5)
  carne(f, [[c[0] + 0.045, 0, c[2] - 0.02], [c[0] + 0.06, 0, c[2] - 0.075], [c[0] + 0.05, 0, c[2] - 0.12]].map(q), [0.035, 0.032, 0.008].map((r) => r * Hn), detalle ? 5 : 3)
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * Math.PI, g = (e, r, z) => q([c[0] - 0.005 + r * Math.cos(e), r * Math.sin(e), c[2] + z]); lamina(f, [g(a - 0.42, 0.05, 0.035), g(a + 0.42, 0.05, 0.035), g(a, 0.062, 0.095)]) }
  // La capa cae del brazo derecho y rodea la cadera.
  const capa = [[0.24, -0.2, 0.78, 0.7], [0.16, -0.21, 0.76, 0.56], [0.04, -0.19, 0.68, 0.5], [-0.06, -0.15, 0.58, 0.44], [-0.12, -0.04, 0.52, 0.4], [-0.12, 0.08, 0.49, 0.39], [-0.05, 0.18, 0.5, 0.41], [0.06, 0.25, 0.54, 0.47], [0.13, 0.27, 0.6, 0.56]]
  for (let i = 0; i + 1 < capa.length; i++) { const [a, b] = [capa[i], capa[i + 1]]; lamina(f, [[a[0], a[1], a[3]], [b[0], b[1], b[3]], [b[0], b[1], b[2]], [a[0], a[1], a[2]]].map(q)) }
  // Tridente en la mano izquierda, inclinado hacia afuera; su punta es lo más alto.
  const mano = q([0.17, 0.2, 0.62]), pie = D(1.05, 0.55, 1), alto = 10.05, k = (alto - pie[1]) / (mano[1] - pie[1]), punta = pie.map((x, i) => x + (mano[i] - pie[i]) * k)
  f.tubo(pie, punta, 0.07, 'oxido', 5)
  const T = (d, y) => { const o = L.pt(d, 0), z = L.pt(0, 0); return [punta[0] + o[0] - z[0], y, punta[2] + o[1] - z[1]] }
  f.tubo(T(-0.42, alto), T(0.42, alto), 0.06, 'oxido', 4)
  for (const d of [-0.42, 0, 0.42]) { f.tubo(T(d, alto), T(d * 1.1, 10.7), 0.055, 'oxido', 4); carne(f, [T(d * 1.1, 10.62), T(d * 1.1, 11)], [0.12, 0.004], 4) }

  // Cinco ninfas al norte: una bebe, otra abre los brazos, otra los levanta, otra lleva guirnalda y la última toca la trompeta.
  const k5 = detalle ? 6 : 4
  if (detalle) for (const [u, v, r] of [[-2.6, 9.6, 0.8], [-1.1, 11.2, 0.8], [0.3, 13.2, 0.9], [1.9, 12, 0.9], [2.9, 13.9, 0.8]]) roca(u, v, r, 0.4)
  persona(f, sitio(-2.6, 9.6, 20, N + 0.3), 3.5, { incl: [0.86, 0], der: [0.5, -0.05, 0.42], izq: [0.52, 0.08, 0.36], pieI: [0.06, 0.06, 0], pieD: [-0.05, -0.06, 0], pelo: [0.03, 0, -0.14] }, k5)
  persona(f, sitio(-1.1, 11.2, 25, N + 0.3), 3.5, { incl: [0.12, 0], der: [0.3, -0.36, 0.86], izq: [0.34, 0.24, 0.9], pieI: [0.09, 0.05, 0], pieD: [-0.12, -0.05, 0], pelo: [-0.12, 0, 0.02] }, k5)
  persona(f, sitio(0.3, 13.2, 10, N + 0.3), 3.9, { incl: [-0.22, 0.05], der: [0.02, -0.22, 1.1], izq: [-0.04, 0.19, 1.16], pieI: [0.05, 0.05, 0], pieD: [-0.05, -0.05, 0], pelo: [-0.3, 0, -0.03] }, k5)
  const g = persona(f, sitio(1.9, 12, -30, N + 0.3), 3.6, { incl: [-0.1, -0.05], der: [0.1, -0.2, 1.1], izq: [0.24, 0.3, 0.78], pieI: [0.12, 0.05, 0], pieD: [-0.1, -0.05, 0], pelo: [-0.1, 0, -0.2] }, k5)
  carne(f, [[0.1, -0.2, 1.05], [0.2, 0.02, 0.86], [0.26, 0.2, 0.74], [0.26, 0.32, 0.72], [0.24, 0.35, 0.5]].map(g.q), [0.08, 0.14, 0.15, 0.13, 0.05], 5)
  const t = persona(f, sitio(2.9, 13.9, 170, N + 0.3), 3.4, { incl: [-0.12, 0], der: [0.2, -0.05, 0.98], codoD: [0.13, -0.2, 0.82], izq: [0.14, 0.05, 0.95], codoI: [0.1, 0.2, 0.8], pieI: [-0.22, 0.05, 0.2], rodI: [0.06, 0.05, 0.27], pieD: [0, -0.04, 0] }, k5)
  carne(f, [[0.04, 0, 0.91], [0.3, 0, 1.13], [0.36, 0, 1.18], [0.41, 0, 1.22]].map(t.q), [0.035, 0.05, 0.12, 0.26], detalle ? 8 : 5)

  // Al sur, la diosa que corona al león.
  const A = sitio(-0.5, -13.2, 8, N + 0.25); roca(-0.4, -13.1, 1.5, 0.35)
  carne(f, [[-1.45, 1.35], [-1.1, 1.4], [-0.3, 1.3], [0.45, 1.45], [0.9, 1.6]].map(([x, z]) => A(x, 0, z)), [0.3, 0.46, 0.43, 0.55, 0.5], K)
  carne(f, [[0.5, 1.75], [0.85, 1.85], [1.2, 1.9], [1.45, 1.9]].map(([x, z]) => A(x, 0, z)), [0.45, 0.78, 0.74, 0.42], detalle ? 9 : 4)
  carne(f, [[1.3, 1.95], [1.7, 1.9], [2, 1.75], [2.12, 1.7]].map(([x, z]) => A(x, 0, z)), [0.42, 0.37, 0.24, 0.16], K)
  for (const [x, y, d] of [[0.65, 0.32, 0.35], [0.6, -0.32, -0.1], [-1.15, 0.3, -0.15], [-1.05, -0.3, 0.25]]) carne(f, [A(x, y, 1.25), A(x + d * 0.6, y, 0.7), A(x + d, y, 0.12), A(x + d + 0.25, y, 0.06)], [0.3, 0.18, 0.14, 0.12], Math.max(4, K - 2))
  carne(f, [A(-1.6, 0, 1.5), A(-2.1, 0.1, 1.2), A(-2.5, 0.2, 1.4), A(-2.7, 0.2, 1.75)], [0.09, 0.06, 0.06, 0.12], 4)
  persona(f, sitio(0.55, -12.9, 5, N + 0.25), 3.9, { incl: [-0.3, -0.08], der: [0.32, -0.3, 0.72], codoD: [0.08, -0.26, 0.73], izq: [-0.1, 0.12, 1.13], pieI: [-0.24, 0.05, 0], pieD: [0.2, -0.05, 0], rodD: [0.17, -0.05, 0.27], pelo: [-0.24, 0, -0.02] }, k5)
  // Dos niños: uno con el cuerno de la abundancia y otro con un pez.
  const nino = (u, v, giro) => { roca(u, v, 0.95, 0.7); return persona(f, sitio(u, v, giro, N + 0.1), 2.3, { base: 0.42, incl: [-0.1, 0], der: [0.28, -0.12, 0.66], izq: [0.26, 0.16, 0.62], pieI: [0.42, 0.14, 0.1], rodI: [0.28, 0.12, 0.46], pieD: [0.2, -0.24, 0.06], rodD: [0.3, -0.16, 0.36] }, k5) }
  const n1 = nino(4.4, -5, -60); carne(f, [[0.12, -0.3, 0.98], [0.2, -0.2, 0.74], [0.32, 0, 0.6], [0.46, 0.14, 0.52]].map(n1.q), [0.04, 0.16, 0.26, 0.42], K)
  const n2 = nino(-4.4, -5.4, 60); carne(f, [[0.36, -0.3, 0.62], [0.34, -0.1, 0.66], [0.32, 0.12, 0.66], [0.3, 0.3, 0.8]].map(n2.q), [0.08, 0.26, 0.2, 0.05], k5); lamina(f, [[0.3, 0.27, 0.78], [0.2, 0.42, 1.02], [0.32, 0.36, 0.86], [0.42, 0.44, 1]].map(n2.q))

  // Agua: dos chorros altos rodeados de borbollones y los arcos que lanzan los hipocampos.
  const chorro = (u, v, h, r) => carne(f, [L.at(u, N, v), L.at(u, N + h * 0.5, v), L.at(u, N + h * 0.86, v), L.at(u, N + h, v)], [r * 0.55, r * 0.8, r * 0.75, 0.03], detalle ? 5 : 4, 'espuma')
  chorro(0, 6.4, 8.2, 0.24); chorro(0, -8.6, 5.4, 0.2)
  if (detalle) {
    for (const [v, r, h] of [[6.4, 1.5, 2.6], [-8.6, 1.3, 1.7]]) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI; chorro(r * Math.cos(a), v + r * Math.sin(a), h * (0.55 + 0.45 * (i * 0.618 % 1)), 0.17) }
    for (const [v, h] of [[6.4, 7.2], [-8.6, 4.6]]) for (let i = 0; i < 3; i++) chorro(0.2 * Math.cos(i * 2.1), v + 0.2 * Math.sin(i * 2.1), h - i * 0.9, 0.13)
    for (const [u, v, s] of [[2.3, -4.8, 1], [-2.6, -4.9, -1]]) { const p = Array.from({ length: 7 }, (_, i) => { const x = i / 6; return L.at(u + s * x * 2.6, N + 3.5 * (1 - x) + 2.2 * x * (1 - x), v - x * 4) }); carne(f, p, [0.05, 0.06, 0.07, 0.09, 0.11, 0.13, 0.16], 4, 'espuma') }
  }
  return f
}
