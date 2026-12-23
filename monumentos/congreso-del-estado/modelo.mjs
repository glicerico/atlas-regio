// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#97928b'], vidrio: [1, '#45697a'], azotea: [2, '#aaa59c'], sombra: [3, '#35343a'], 'metal-letras': [4, '#b8832f'], 'acero-verde': [5, '#3c9a6c'], escudo: [6, '#35549a'], 'concreto-claro': [7, '#b3aea5'] }
export const ficha = {
  name: 'Congreso del Estado de Nuevo León', center: [-100.31091, 25.66929], height_m: 47.5, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Palacio Legislativo'], estimada: true, quita: [[-2, 0, 27]], vista: { zoom: 17.9, rumbo: 302, inclinacion: 66 } },
}
const LETRAS = { A: '757755', C: '744447', D: '655556', E: '744647', G: '744557', H: '555755', L: '444447', N: '577755', O: '755557', R: '755765', S: '744717', T: '722222', '.': '000002', ' ': '000000' }
/** Letrero de bloques sobre un muro: `en(a, y)` da el punto a `a` metros del inicio. */
function letrero(f, en, texto, y, alto, ancho, panel) {
  const p = ancho / (texto.length * 4 - 1), h = alto / 6
  ;[...texto].forEach((l, i) => [...LETRAS[l]].forEach((n, k) => {
    for (let c = 0; c < 3; c++) {
      if (!(+n >> (2 - c) & 1)) continue
      const c0 = c; while (c < 2 && +n >> (1 - c) & 1) c++
      const a = (i * 4 + c0) * p, b = (i * 4 + c + 1) * p, y1 = y + alto - k * h
      f.cara([en(a, y1 - h), en(b, y1 - h), en(b, y1), en(a, y1)], panel)
    }
  }))
}
/** Pretil: borde y cara interior de grosor g; la azotea queda hundida. */
function pretil(f, q, y, hondo, g, panel, techo = 'azotea') {
  const n = q.length, d = q.map(([x, z], i) => { const [a, b] = q[(i + 1) % n], l = Math.hypot(a - x, b - z); return [(b - z) / l, -(a - x) / l] })
  const r = q.map(([x, z], i) => { const a = d[(i + n - 1) % n], b = d[i], k = g / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k] })
  q.forEach((a, i) => {
    const j = (i + 1) % n, b = q[j], [c, e] = [r[i], r[j]]
    f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]]], panel, 1.1)
    f.cara([[e[0], y - hondo, e[1]], [c[0], y - hondo, c[1]], [c[0], y, c[1]], [e[0], y, e[1]]], panel, 0.85)
  })
  tapa(f, r, y - hondo, techo)
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(9)
  // u corre sobre la trabe hacia el nororiente; v, sobre el muro del letrero hacia el norponiente. Se cruzan a escuadra en el quiebre de la planta.
  const L = lugar(9.8, 5.2, -34.45), q = (pts) => pts.map(([u, v]) => L.pt(u, v))
  const MURO = 9.5, VIGA = 18.4, CLARO = 10.3, TORRE = 47.5
  // Salón de sesiones: cuña baja de concreto; su muro sigue recto por debajo de la techumbre.
  const bajo = q([[0, 31], [-8.1, 38.9], [-16.2, 28.6], [-46, -1.1], [0, -46.1]])
  solido(f, bajo, -2, MURO, 'concreto', null); pretil(f, bajo, MURO, 0.9, 0.5, 'concreto')
  const cara = (v0, v1, y0, y1, panel, s = 0.1, t = 1) => f.cara([L.at(s, y0, v0), L.at(s, y0, v1), L.at(s, y1, v1), L.at(s, y1, v0)], panel, t)
  if (detalle) for (let i = 0; i < 44; i++) cara(-46.05 + i * 1.047, -45.5 + i * 1.047, 0, MURO - 0.05, 'concreto', 0.05, 0.91) // estriado vertical
  cara(-27, -8.5, 0, 1.9, 'sombra', 0.12); cara(-5, -1.4, 2.6, 5.2, 'sombra', 0.12)
  // Escudo y letrero.
  cara(-41.1, -38.9, 4.5, 7.2, 'concreto-claro', 0.25); cara(-40.8, -39.2, 4.8, 6.9, 'escudo', 0.3); cara(-40.4, -39.6, 7.2, 8, 'metal-letras', 0.25)
  if (detalle) { cara(-40.7, -40.1, 5, 5.8, 'metal-letras', 0.34); cara(-39.9, -39.3, 5.9, 6.7, 'concreto-claro', 0.34); cara(-41.4, -38.6, 4, 4.4, 'concreto-claro', 0.3) }
  letrero(f, (a, y) => L.at(0.3, y, -38 + a), 'H. CONGRESO DEL ESTADO', 5.8, 1.15, 19.5, 'metal-letras')
  // Techumbre triangular: trabes de concreto sobre un machón en cuña, abierta por debajo.
  const G = 1.3, hip = (d, w) => [32 - 0.716 * d - 0.698 * w, 0.698 * d - 0.716 * w]
  solido(f, q([[21.8, 0], [32, 0], hip(10, 0), [21.8, 5]]), -2, VIGA, 'concreto-claro')
  f.prisma(q([[-16.2, 0], [21.8, 0], [21.8, G], [-16.2, G]]), CLARO, VIGA, 'concreto-claro')
  f.prisma(q([hip(10, 0), hip(49, 0), hip(49, G), hip(10, G)]), CLARO, VIGA, 'concreto-claro')
  f.prisma(q([hip(49, 0), hip(56, 0), [-6.8, 36], hip(49, G)]), -2, VIGA, 'concreto-claro')
  f.prisma(q([[-8.1, G], [-6.8, G], [-6.8, 37.6], [-8.1, 38.9]]), CLARO, VIGA, 'concreto-claro')
  const n = detalle ? 10 : 4, p = 36.5 / n, k = detalle ? 0.09 : 0.16, nudo = (i, j) => L.at(-6.8 + i * p, 13.2, G + j * p * 0.965), abajo = (i, j) => L.at(-6.8 + (i + 0.4) * p, 10.8, G + (j + 0.4) * p * 0.965), tubo = (a, b, g = k) => f.tubo(a, b, g, 'acero-verde', 3)
  for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) {
    tubo(nudo(i, j), nudo(i + 1, j)); tubo(nudo(i, j), nudo(i, j + 1)); tubo(nudo(i + 1, j), nudo(i, j + 1))
    if (i + j + 1 < n) { tubo(abajo(i, j), abajo(i + 1, j)); tubo(abajo(i, j), abajo(i, j + 1)) }
    if (detalle) for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) tubo(nudo(i + a, j + b), abajo(i, j), k * 0.8)
  }
  // Torre triangular de vidrio espejo.
  const t = q([[-16, 28.6], [-44.4, 0], [-16.2, 0]])
  t.forEach((a, i) => muro(f, a, t[(i + 1) % 3], 0, TORRE, { r, detalle, piso: 3.8, pano: 2.8, losa: 'sombra', saliente: 0.05, canto: 0.16, variacion: 0.3, sencilla: true }))
  if (detalle) t.forEach((a, i) => { // manguetería vertical
    const b = t[(i + 1) % 3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.8), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], w = 0.07, p = (s, y) => [a[0] + d[0] * s - d[1] * 0.06, y, a[1] + d[1] * s + d[0] * 0.06]
    for (let k = 0; k <= n; k++) { const s = Math.min(Math.max(k / n * l, w), l - w); f.cara([p(s - w, 0), p(s + w, 0), p(s + w, TORRE), p(s - w, TORRE)], 'sombra') }
  })
  pretil(f, t, TORRE, 1.2, 0.4, 'concreto')
  if (detalle) { f.prisma(q([[-24, 4], [-18.5, 4], [-18.5, 11], [-24, 11]]), TORRE - 1.2, TORRE - 0.1, 'concreto', 'azotea') }
  // Rampa de acceso entre el muro y el machón, con sus pretiles.
  const rampa = (u0, u1, a, b, panel) => f.prisma(q([[u0, -16.5], [u1, -16.5], [u1, 9], [u0, 9]]), -1, [a, a, b, b], panel)
  rampa(5, 13, 0.1, 1.6, 'azotea'); rampa(4.5, 5, 1, 2.5, 'concreto'); rampa(13, 13.5, 1, 2.5, 'concreto')
  return f
}
