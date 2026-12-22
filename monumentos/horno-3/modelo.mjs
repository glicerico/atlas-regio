// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, piel, solido, tapa, torno, vanos } from '../piezas.mjs'

export const PANELES = { acero: [0, '#4a4542'], oxido: [1, '#7b4a35'], lamina: [2, '#a7adae'], vidrio: [3, '#4d6975'], pasto: [4, '#8d9a58'], concreto: [5, '#b7b1a6'], oscuro: [6, '#322f2e'] }
export const ficha = {
  name: 'Horno 3 (Museo del Acero)', center: [-100.28272, 25.67633], height_m: 70,
  height_source: 'https://www.dezeen.com/2008/09/05/horno-3-by-grimshaw/',
  visor: { quita: [[0, 0, 42], [-46, 1, 14], [-40, -28, 10]], vista: { zoom: 17.7, rumbo: 25, inclinacion: 72 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), n = detalle ? 16 : 8, q = (e, n_, y) => { const [x, z] = P([[e, n_]])[0]; return [x, y, z] }
  // Nave de vaciado, con la cubierta curva de lámina.
  const H = lugar(-24, 12, -22), anillo = (u, v, y) => H.pl(-u, u, -v, v).map(([x, z]) => [x, y, z])
  const nave = [anillo(14.5, 34, -1), anillo(14.5, 34, 8), anillo(12.8, 33, 10.5), anillo(9.8, 31, 14.5), anillo(7.6, 29, 19.5), anillo(6.6, 28, 24)]
  piel(f, nave, 'lamina', (k, i) => (k ? 1 - 0.05 * k : 0.85)); tapa(f, H.pl(-6.6, 6.6, -28, 28), 24, 'lamina')
  if (detalle) for (let i = 0; i < 12; i++) { const v = -31 + i * 5.6; for (const s of [-1, 1]) f.tubo(H.at(s * 14.7, 8, v), H.at(s * 7.7, 19.6, v), 0.16, 'acero', 3) }
  // Galería nueva: disco con techo de pasto.
  torno(f, P([[-46.5, 1.6]])[0], [[16.4, -1], [16.4, 3.6], [15.6, 4.2], [0, 5.4]], detalle ? 32 : 14, 'pasto')
  // Base de servicios del horno.
  const base = P([[-5.2, -33.4], [45.3, -30.3], [43.8, -1.2], [26.6, 15.5], [-1.3, 5.6]]); solido(f, base, -1, 9.5, 'acero', 'concreto')
  base.forEach((a, i) => vanos(f, a, base[(i + 1) % 5], 8, 1, 3.6, 6.6, 'vidrio'))
  // Horno alto: crisol, cuba y tragante.
  const c = [28, -13], C = P([c])[0]
  torno(f, C, [[6.4, 9], [6.4, 16], [7.4, 20], [7.2, 25], [4.8, 43], [4.8, 47], [3, 49.5], [3, 53]], n, 'acero')
  for (const y of [18, 27, 35, 43, 48.5]) torno(f, C, [[9.4, y], [9.4, y + 0.5], [6, y + 0.52]], detalle ? 12 : 6, 'oscuro')
  // Torre de celosía alrededor.
  const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]], R = 8.6, ys = [9, 18, 27, 35, 43, 51, 59, 66]
  for (let k = 0; k + 1 < ys.length; k++) e.forEach(([i, j], w) => {
    const [a, b] = e[(w + 1) % 4], m = (y) => (y > 50 ? 5.2 : R), [y0, y1] = [ys[k], ys[k + 1]]
    f.tubo(q(c[0] + i * m(y0), c[1] + j * m(y0), y0), q(c[0] + i * m(y1), c[1] + j * m(y1), y1), 0.42, 'acero', 4)
    f.tubo(q(c[0] + i * m(y1), c[1] + j * m(y1), y1), q(c[0] + a * m(y1), c[1] + b * m(y1), y1), 0.32, 'acero', 4)
    if (detalle) f.tubo(q(c[0] + i * m(y0), c[1] + j * m(y0), y0), q(c[0] + a * m(y1), c[1] + b * m(y1), y1), 0.24, 'oxido', 3)
  })
  f.prisma(P([[c[0] - 6, c[1] - 6], [c[0] + 6, c[1] - 6], [c[0] + 6, c[1] + 6], [c[0] - 6, c[1] + 6]]), 59, 59.8, 'oscuro')
  // Tubos ascendentes y bajante de gas.
  for (const [i, j] of [[-2.4, 0], [2.4, 0]]) { f.tubo(q(c[0] + i, c[1] + j, 50), q(c[0] + i, c[1] + j, 65), 1.05, 'acero', 7); torno(f, P([[c[0] + i, c[1] + j]])[0], [[1.4, 65], [1.4, 67], [0.5, 68], [0.5, 70], [0, 70]], 7, 'oxido') }
  f.tubo(q(c[0] - 2.4, c[1], 63), q(12, -20, 40), 1.3, 'acero', 7); torno(f, P([[12, -20]])[0], [[1, 9], [3.8, 16], [3.8, 34], [1.6, 41]], n, 'acero')
  // Estufas de aire caliente.
  for (const e0 of [-19, -9, 1]) { torno(f, P([[e0, -12]])[0], [[4.1, 0], [4.1, 40], [3.7, 43.5], [2.4, 46], [0, 47]], n, 'acero'); torno(f, P([[e0, -12]])[0], [[5, 38], [5, 38.4], [4, 38.42]], detalle ? 12 : 6, 'oscuro') }
  f.tubo(q(-22, -17.5, 12), q(26, -16, 14), 1.1, 'oxido', 6)
  // Chimeneas.
  for (const [a, b, h] of [[-26, -20, 54], [8, -2, 52]]) torno(f, P([[a, b]])[0], [[1.9, 0], [1.4, h - 1], [1.7, h - 0.9], [1.7, h]], detalle ? 10 : 6, 'acero')
  // Puente inclinado de carga, de los patios a la punta.
  const p0 = [78, -40, 3], p1 = [c[0] + 3, c[1] - 1.5, 60], pt = (t, s, y) => q(p0[0] + (p1[0] - p0[0]) * t + s * 0.47, p0[1] + (p1[1] - p0[1]) * t + s * 0.88, p0[2] + (p1[2] - p0[2]) * t + y), N = detalle ? 12 : 4
  for (let i = 0; i < N; i++) for (const s of [-1.7, 1.7]) for (const y of [0, 3.2]) { f.tubo(pt(i / N, s, y), pt((i + 1) / N, s, y), 0.3, 'acero', 4); if (detalle && !y) f.tubo(pt(i / N, s, 0), pt((i + 1) / N, s, 3.2), 0.2, 'oxido', 3) }
  for (const t of [0.35, 0.65]) for (const s of [-2, 2]) { const a = pt(t, s, 0); f.tubo([a[0], -1, a[2]], a, 0.5, 'acero', 4) }
  return f
}
