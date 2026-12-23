// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'

export const PANELES = { concreto: [0, '#e9e2d3'], 'blanco-tirante': [1, '#f6f6f2'], asfalto: [2, '#8f979b'], raya: [3, '#f7f5ee'], sombra: [4, '#8d8a83'], luz: [5, '#fff3d6'], barandal: [6, '#b4553f'] }
export const ficha = {
  name: 'Puente de la Unidad', center: [-100.38019, 25.66768], height_m: 134,
  height_source: 'https://structurae.net/en/structures/puente-de-la-unidad',
  visor: { categoria: 'Puentes y espacio público', alias: ['Puente Atirantado', 'Puente Viaducto de la Unidad'], quita: [], vista: { zoom: 15.9, rumbo: 90, inclinacion: 70 } },
}
const G = -0.7 * Math.PI / 180, H = 134, TABLERO = 7

export function construir(detalle) {
  const f = new Forma(PANELES)
  // n: metros al norte de la base del pilón; e: metros al este.
  const p = (n, y, e) => [e * Math.cos(G) + n * Math.sin(G), y, -(n * Math.cos(G) - e * Math.sin(G))]

  // Pilón inclinado 60° hacia el sur: canto norte casi recto, canto sur con cintura y punta cortada en escuadra.
  const curva = (l, y) => { // Catmull-Rom por altura
    let i = l.findIndex(([, b]) => b >= y - 1e-6); i = Math.max(1, i < 0 ? l.length - 1 : i)
    const [a, b, c, d] = [l[Math.max(0, i - 2)], l[i - 1], l[i], l[Math.min(l.length - 1, i + 1)]], t = (y - b[1]) / (c[1] - b[1])
    return 0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t * t + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t ** 3)
  }
  const perfilSur = [[-23.4, 0], [-22.3, 9], [-21, 18], [-20, 33], [-21, 51], [-26.6, 68], [-37.5, 88], [-49, 109], [-60.2, 129.4]]
  const sur = (y) => curva(perfilSur, y), norte = (y) => 24.4 - 76.6 * y / H + 1.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 7) / (H - 7))))
  const grueso = (y) => 7.2 - 3.4 * y / H
  // Cada corte va del canto sur al norte; arriba se inclina para llegar a la punta en escuadra.
  const corte = (t) => { const y0 = 129.4 * t, y1 = H * t; return [[sur(y0), y0], [norte(y1), y1]] }
  const q = ([n, y], s, d = 0) => p(n, y, s * (grueso(y) / 2 - d))
  const cantos = (a, b) => {
    f.cara([q(a[0], -1), q(b[0], -1), q(b[0], 1), q(a[0], 1)], 'concreto'); f.cara([q(a[1], 1), q(b[1], 1), q(b[1], -1), q(a[1], -1)], 'concreto')
  }
  const tramo = (t0, t1, n) => {
    for (let i = 0; i < n; i++) {
      const a = corte(t0 + (t1 - t0) * i / n), b = corte(t0 + (t1 - t0) * (i + 1) / n)
      f.cara([q(a[0], 1), q(b[0], 1), q(b[1], 1), q(a[1], 1)], 'concreto'); f.cara([q(a[1], -1), q(b[1], -1), q(b[0], -1), q(a[0], -1)], 'concreto'); cantos(a, b)
    }
  }
  // Tramo con ojo: [n, y] y radio del hueco; el de la base queda dentro de un cono estriado más grande y descentrado.
  const conOjo = (t0, t1, n, hueco, cono) => {
    const c = Array.from({ length: n + 1 }, (_, i) => corte(t0 + (t1 - t0) * i / n)), borde = [...c.map((x) => x[1]), ...c.map((x) => x[0]).reverse()]
    for (let i = 0; i < n; i++) cantos(c[i], c[i + 1])
    const [cn, cy, r] = cono ?? hueco, rayo = (w) => {
      let m = 0
      borde.forEach((a, i) => {
        const b = borde[(i + 1) % borde.length], d = [Math.cos(w), Math.sin(w)], e = [b[0] - a[0], b[1] - a[1]], g = [a[0] - cn, a[1] - cy], den = d[0] * e[1] - d[1] * e[0]
        if (Math.abs(den) < 1e-9) return
        const k = (g[0] * e[1] - g[1] * e[0]) / den, u = (g[0] * d[1] - g[1] * d[0]) / den
        if (k > 0 && u >= -1e-6 && u <= 1 + 1e-6) m = Math.max(m, k)
      })
      return [cn + m * Math.cos(w), cy + m * Math.sin(w)]
    }
    const M = detalle ? (cono ? 56 : 24) : 10, en = ([a, b, R], w) => [a + R * Math.cos(w), b + R * Math.sin(w)]
    const ws = [...Array.from({ length: M }, (_, i) => i / M * 2 * Math.PI), ...borde.map(([a, b]) => (Math.atan2(b - cy, a - cn) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b).filter((w, i, l) => !i || w - l[i - 1] > 1e-4)
    ws.forEach((w, i) => {
      const v = ws[(i + 1) % ws.length] + (i + 1 === ws.length ? 2 * Math.PI : 0), [A, B, a, b, ha, hb] = [rayo(w), rayo(v), en([cn, cy, r], w), en([cn, cy, r], v), en(hueco, w), en(hueco, v)], h = cono ? 1.3 : 0
      for (const s of [1, -1]) {
        const cara = (l, panel, tinte) => f.cara(s > 0 ? [...l].reverse() : l, panel, tinte)
        cara([q(a, s), q(A, s), q(B, s), q(b, s)], 'concreto')
        if (cono) cara([q(ha, s, h), q(a, s), q(b, s), q(hb, s, h)], 'concreto', i % 2 ? 0.72 : 0.94)
      }
      f.cara([q(hb, 1, h), q(ha, 1, h), q(ha, -1, h), q(hb, -1, h)], 'concreto', 0.62)
    })
  }
  const D = detalle ? 1 : 0, ta = 0.055, tb = 0.235, tc = 0.905
  tramo(0, ta, 1); conOjo(ta, tb, D ? 5 : 2, [-8.4, 17.4, 5.1], [-6.4, 19.2, 7.7]); tramo(tb, tc, D ? 34 : 10); conOjo(tc, 1, 2, [-53.7, 126.9, 3])
  { const [a, b] = corte(1); f.cara([q(a, 1), q(a, -1), q(b, -1), q(b, 1)], 'concreto') }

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
        if (detalle && e) f.tubo(p(a, ya + 1.35, x(a, e + fuera)), p(b, yb + 1.35, x(b, e + fuera)), 0.17, 'barandal', 3)
      }
      const x = (n, d) => s * (abre(n) + d), bajo = [p(a, ya - 2.6, x(a, 0)), p(b, yb - 2.6, x(b, 0)), p(b, yb - 2.6, x(b, 12.4)), p(a, ya - 2.6, x(a, 12.4))]
      f.cara(s > 0 ? bajo : [...bajo].reverse(), 'sombra')
      if (detalle && ya > 5) { const [u, , w] = p((a + b) / 2, 0, x((a + b) / 2, 6.2)); f.caja(u, w, 10.6, 0.9, ya - 3.2, ya - 2.5, 'sombra', -G) } // vigas de piso
    }
    // Franja central entre calzadas, donde se anclan los tirantes.
    if (a > 34) f.cara([p(a, ya + 0.3, -abre(a)), p(a, ya + 0.3, abre(a)), p(b, yb + 0.3, abre(b)), p(b, yb + 0.3, -abre(b))], 'concreto')
  }
  for (const n of [-40, 196]) for (const s of [-1, 1]) f.caja(...(([x, , z]) => [x, z])(p(n, 0, s * (abre(n) + 6.2))), 9, 1.8, -6, sube(n) - 2.5, 'concreto', -G)

  // Trece pares de tirantes del canto norte del pilón al andador central, con su anclaje y su reflector.
  for (let i = 0; i < 13; i++) {
    const t = i / 12, y = 121 - 97 * t, n = 186 - 130 * t
    for (const s of [-1, 1]) f.tubo(p(norte(y) - 0.6, y, s * 0.9), p(n, sube(n) + 0.3, s * 1.1), detalle ? 0.24 : 0.3, 'blanco-tirante', detalle ? 5 : 3)
    if (!detalle) continue
    const [x, , z] = p(n + 0.8, 0, 0); f.caja(x, z, 3, 2.2, sube(n) + 0.2, sube(n) + 1.1, 'concreto', -G)
    if (i % 2) for (const s of [-1, 1]) { const [u, , w] = p(n, 0, s * (abre(n) + 12.5)); f.caja(u, w, 0.7, 0.9, sube(n) + 1, sube(n) + 1.8, 'luz', -G) }
  }
  // Par de cables verticales que bajan de la espalda del pilón.
  for (const s of [-1, 1]) f.tubo(p(sur(112) + 0.5, 112, s * 0.9), p(sur(112), 1, s * 0.9), detalle ? 0.22 : 0.3, 'blanco-tirante', detalle ? 5 : 3)
  { const [x, , z] = p(sur(112), 0, 0); f.caja(x, z, 3.4, 4, -4, 2.4, 'concreto', -G) }
  return f
}
