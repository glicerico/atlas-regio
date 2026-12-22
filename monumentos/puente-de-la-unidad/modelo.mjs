// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'

export const PANELES = { concreto: [0, '#e9e4d9'], tirante: [1, '#f4f4f0'], asfalto: [2, '#8f979b'], raya: [3, '#f7f5ee'], sombra: [4, '#8d8a83'] }
export const ficha = {
  name: 'Puente de la Unidad', center: [-100.38019, 25.66768], height_m: 134,
  height_source: 'https://structurae.net/en/structures/puente-de-la-unidad',
  visor: { quita: [], vista: { zoom: 15.6, rumbo: 62, inclinacion: 72 } },
}
const G = -0.7 * Math.PI / 180, H = 134, TABLERO = 7

export function construir(detalle) {
  const f = new Forma(PANELES)
  // n: metros al norte de la base del pilón; e: metros al este.
  const p = (n, y, e) => [e * Math.cos(G) + n * Math.sin(G), y, -(n * Math.cos(G) - e * Math.sin(G))]

  // Pilón inclinado hacia el sur, con ojo en la base y en la punta.
  const sur = [[-22, 0], [-22, 20], [-21, 35], [-22.5, 49], [-28, 67], [-39, 89], [-53, 112], [-63.5, 128]]
  const norte = [[21, 0], [16, 8], [4, 28], [-8, 51], [-20, 75], [-32, 94], [-41, 114], [-49, 128]]
  const curva = (l, y) => { // Catmull-Rom por altura
    let i = l.findIndex(([, b]) => b >= y); i = Math.max(1, i < 0 ? l.length - 1 : i)
    const [a, b, c, d] = [l[Math.max(0, i - 2)], l[i - 1], l[i], l[Math.min(l.length - 1, i + 1)]], t = (y - b[1]) / (c[1] - b[1])
    return 0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t * t + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t ** 3)
  }
  const grueso = (y) => 7.2 - 3.4 * y / 128, ojos = [[-9, 11, 5.4], [-56.6, 126.6, 3.6]]
  const N = detalle ? 64 : 16, niveles = Array.from({ length: N + 1 }, (_, i) => 128 * i / N)
  const lado = (y0, y1, a0, b0, a1, b1) => { // tramo del pilón entre dos alturas, de a (sur) a b (norte)
    const w0 = grueso(y0) / 2, w1 = grueso(y1) / 2
    f.cara([p(a0, y0, -w0), p(a1, y1, -w1), p(b1, y1, -w1), p(b0, y0, -w0)].reverse(), 'concreto')
    f.cara([p(b0, y0, w0), p(b1, y1, w1), p(a1, y1, w1), p(a0, y0, w0)].reverse(), 'concreto')
    return [w0, w1]
  }
  for (let i = 0; i < N; i++) {
    const [y0, y1] = [niveles[i], niveles[i + 1]], [s0, s1, n0, n1] = [curva(sur, y0), curva(sur, y1), curva(norte, y0), curva(norte, y1)]
    const corte = (y) => { const o = ojos.find(([, c, r]) => Math.abs(y - c) < r); if (!o || !detalle) return null; const m = Math.sqrt(o[2] ** 2 - (y - o[1]) ** 2); return [o[0] - m, o[0] + m] }
    const c0 = corte(y0), c1 = corte(y1), o = ojos.find(([, c, r]) => y1 > c - r && y0 < c + r)
    let w0, w1
    if (detalle && (c0 || c1)) {
      const a = c0 ?? [o[0], o[0]], b = c1 ?? [o[0], o[0]]
      ;[w0, w1] = lado(y0, y1, s0, a[0], s1, b[0]); lado(y0, y1, a[1], n0, b[1], n1)
      f.cara([p(a[0], y0, -w0), p(a[0], y0, w0), p(b[0], y1, w1), p(b[0], y1, -w1)], 'sombra')
      f.cara([p(a[1], y0, w0), p(a[1], y0, -w0), p(b[1], y1, -w1), p(b[1], y1, w1)], 'sombra')
    } else [w0, w1] = lado(y0, y1, s0, n0, s1, n1)
    f.cara([p(s0, y0, -w0), p(s1, y1, -w1), p(s1, y1, w1), p(s0, y0, w0)], 'concreto')
    f.cara([p(n0, y0, w0), p(n1, y1, w1), p(n1, y1, -w1), p(n0, y0, -w0)], 'concreto')
  }
  { // Punta redondeada.
    const w = grueso(128) / 2, M = detalle ? 10 : 4, arco = Array.from({ length: M + 1 }, (_, i) => { const k = Math.PI * i / M; return [-56.25 - 7.25 * Math.cos(k), 128 + 6 * Math.sin(k)] })
    f.cara(arco.map(([n, y]) => p(n, y, w)), 'concreto'); f.cara([...arco].reverse().map(([n, y]) => p(n, y, -w)), 'concreto')
    for (let i = 0; i < M; i++) { const [a, b] = [arco[i], arco[i + 1]]; f.cara([p(a[0], a[1], w), p(a[0], a[1], -w), p(b[0], b[1], -w), p(b[0], b[1], w)], 'concreto') }
  }

  // Tablero: 304 m, con rampas en los extremos; se abre en dos para rodear el pilón.
  const D0 = -76, D1 = 228, M = detalle ? 38 : 12
  const sube = (n) => { const k = Math.min(1, Math.min(n - D0, D1 - n) / 60); return 0.8 + (TABLERO - 0.8) * k * k * (3 - 2 * k) }
  const abre = (n) => { const k = Math.min(1, Math.max(0, (Math.abs(n) - 30) / 45)); return 6 - 4.2 * k * k * (3 - 2 * k) }
  for (let i = 0; i < M; i++) {
    const a = D0 + (D1 - D0) * i / M, b = D0 + (D1 - D0) * (i + 1) / M, ya = sube(a), yb = sube(b)
    for (const s of [-1, 1]) {
      const franja = (e0, e1, y, panel) => { // tira horizontal
        const [q0, q1] = s > 0 ? [e0, e1] : [e1, e0], x = (n, e) => s * (abre(n) + e)
        f.cara([p(a, ya + y, x(a, q0)), p(a, ya + y, x(a, q1)), p(b, yb + y, x(b, q1)), p(b, yb + y, x(b, q0))], panel)
      }
      franja(0, 12.4, 0, 'asfalto')
      if (detalle) { franja(0.5, 0.8, 0.06, 'raya'); franja(11.5, 11.8, 0.06, 'raya'); if (i % 2) for (const c of [4.1, 7.9]) franja(c, c + 0.25, 0.06, 'raya') }
      for (const e of [0, 12.4]) { // cantos y pretiles
        const x = (n, d) => s * (abre(n) + d), fuera = e > 0 ? 0.4 : -0.4, afuera = (s > 0) === (e > 0)
        const canto = [p(a, ya - 2.6, x(a, e)), p(b, yb - 2.6, x(b, e)), p(b, yb + 1, x(b, e + fuera)), p(a, ya + 1, x(a, e + fuera))]
        f.cara(afuera ? [...canto].reverse() : canto, 'concreto')
        const dentro = [p(a, ya, x(a, e)), p(b, yb, x(b, e)), p(b, yb + 1, x(b, e + fuera)), p(a, ya + 1, x(a, e + fuera))]
        f.cara(afuera ? dentro : [...dentro].reverse(), 'concreto')
      }
      const x = (n, d) => s * (abre(n) + d), bajo = [p(a, ya - 2.6, x(a, 0)), p(b, yb - 2.6, x(b, 0)), p(b, yb - 2.6, x(b, 12.4)), p(a, ya - 2.6, x(a, 12.4))]
      f.cara(s > 0 ? bajo : [...bajo].reverse(), 'sombra')
    }
    // Franja central entre calzadas, donde se anclan los tirantes.
    if (a > 34) f.cara([p(a, ya + 0.3, -abre(a)), p(a, ya + 0.3, abre(a)), p(b, yb + 0.3, abre(b)), p(b, yb + 0.3, -abre(b))], 'concreto')
  }
  for (const n of [-40, 196]) for (const s of [-1, 1]) f.caja(...(([x, , z]) => [x, z])(p(n, 0, s * (abre(n) + 6.2))), 9, 1.8, -6, sube(n) - 2.5, 'concreto', -G)

  // Trece pares de tirantes del borde norte del pilón al centro del tablero.
  for (let i = 0; i < 13; i++) {
    const t = i / 12, y = 121 - 98 * t, n = 186 - 128 * t
    for (const s of [-1, 1]) f.tubo(p(curva(norte, y) - 0.6, y, s * 0.9), p(n, sube(n) + 0.3, s * 1.1), detalle ? 0.24 : 0.3, 'tirante', detalle ? 5 : 3)
  }
  return f
}
