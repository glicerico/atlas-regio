// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, torno, vanos } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#d8caab'], blanco: [1, '#ebe7de'], ladrillo: [2, '#99523f'], vitral: [3, '#3b3540'], vidrio: [4, '#9db4b6'], sombra: [5, '#3a332e'], piedra: [6, '#c9c0b0'], 'aplanado-ocre': [7, '#a98a57'] }
export const ficha = {
  name: 'Parroquia Santuario de Nuestra Señora de Fátima', center: [-100.37166, 25.64939], height_m: 25, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Iglesia de Fátima', 'Parroquia de Fátima'], estimada: true, quita: [[2.3, -4, 21], [19.8, 30.1, 6]], vista: { zoom: 18.2, rumbo: 205, inclinacion: 66 } },
}
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(2.3, 35, 180), n = detalle ? 8 : 3 // la fachada mira al norte, a la plaza
  const q = (p, d = 0) => L.at(p[0], p[1] + d, p[2]) // puntos [u, alto, v]
  const doble = (p, panel) => { f.cara(p, panel); f.cara([...p].reverse(), panel) }
  // Cascarón reglado entre cuatro esquinas (paraboloide hiperbólico), con canto blanco en a→d y b→c.
  const manto = (a, b, c, d, cantos) => {
    const s = (i, j) => mezcla(mezcla(a, b, i / n), mezcla(d, c, i / n), j / n)
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p = [s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)]
      for (const t of [[p[0], p[1], p[2]], [p[0], p[2], p[3]]]) doble(t.map((x) => q(x)), 'concreto')
    }
    for (const [x, y] of cantos) doble([q(x), q(y), q(y, -0.75), q(x, -0.75)], 'blanco')
  }
  // Marco blanco grueso sobre el borde de un hastial.
  const borde = (a, b, r = 0.26) => f.tubo(q(a), q(b), r, 'blanco', 4)
  const A = [0, 16.2, 5.2]
  for (const s of [1, -1]) {
    const F = [[11.3, 0.6, 8.6], [15.3, 1.6, 24.6], [17.2, 1.6, 36.6], [19.2, 1.6, 48.6], [14.1, 1, 62]].map(([u, y, v]) => [s * u, y, v])
    const B = [[15.6, 16.8, 17.8], [17.5, 16.8, 30.6], [19.4, 16.8, 42.6], [18.2, 16.2, 56.5]].map(([u, y, v]) => [s * u, y, v])
    const C = [[0, 14.6, 17.8], [0, 14.6, 30.6], [0, 14.6, 42.6], [0, 14.2, 55]], K = [null, [0, 13, 24.6], [0, 13, 36.6], [0, 13, 48.6]]
    const G = [s * 13.9, 0.6, 12.6] // pie delantero del primer hastial lateral
    manto(A, C[0], B[0], F[0], [])
    doble([q(F[0]), q(G), q(B[0])], 'concreto')
    for (let i = 0; i < 4; i++) {
      if (i) manto(K[i], C[i], B[i], F[i], [])
      if (i < 3) manto(C[i], K[i + 1], F[i + 1], B[i], [])
      const a = i ? F[i] : G, b = F[i + 1], p = B[i], m = mezcla(a, b, 0.5)
      borde(a, p, 0.34); borde(b, p, 0.34)
      // Hastial lateral: vitral remetido con costillas blancas.
      const hondo = (x, k = 1.1) => [x[0] - s * k, x[1], x[2]], pie = (x) => [x[0], -1, x[2]]
      const [ha, hb, hp] = [hondo(a), hondo(b), [p[0] - s * 1.5, p[1] - 1.7, p[2]]]
      doble([q(ha), q(hb), q(hp)], 'vitral'); doble([q(pie(ha)), q(pie(hb)), q(hb), q(ha)], 'aplanado-ocre')
      doble([q(a), q(p), q(hp), q(ha)], 'aplanado-ocre'); doble([q(b), q(p), q(hp), q(hb)], 'aplanado-ocre')
      if (detalle) for (const [t, w] of [[0.24, 0.42], [0.4, 0.72], [0.5, 0.96], [0.6, 0.72], [0.76, 0.42]]) {
        const x = mezcla(ha, hb, t), z = mezcla(mezcla(ha, hb, t), hp, w * 0.96); x[0] += s * 0.12; z[0] += s * 0.12; z[2] = x[2] + (m[2] - x[2]) * 0.16
        f.tubo(q([x[0], 0, x[2]]), q(z), 0.17, 'blanco', 4)
      }
    }
    // Ábside en punta hacia el sur.
    const P = [0, 13.2, 63], E = [s * 8, 1, 64.5], R = [0, 12.6, 77]
    manto(C[3], P, F[4], B[3], []); doble([q(P), q(F[4]), q(E)], 'concreto'); doble([q(P), q(E), q(R)], 'concreto')
    doble([q([E[0], -1, E[2]]), q([0, -1, 76.4]), q(R), q(E)], 'aplanado-ocre'); doble([q([F[4][0], -1, 62]), q([E[0], -1, E[2]]), q(E), q(F[4])], 'aplanado-ocre')
    borde(A, F[0], 0.36); borde(R, E, 0.25)
  }
  // Fachada: vitral triangular con costillas en zigzag y la Virgen sobre la marquesina.
  const V = 7.2
  doble([q([-10.4, 0.6, V + 1]), q([10.4, 0.6, V + 1]), q([0, 15.6, V - 0.6])], 'vitral')
  const enV = (u, y) => [u, y, V + 1 - 0.107 * y - 0.35]
  for (const s of [1, -1]) for (const [u0, u1, y1] of [[1.7, 0.12, 15.2], [1.95, 2.4, 11.7], [3.6, 2.5, 11.7], [3.85, 4.2, 9.1], [5.3, 4.3, 9.1], [5.7, 6.1, 6.7]])
    f.tubo(q(enV(s * u0, 4.8)), q(enV(s * u1, y1)), 0.22, 'blanco', 4)
  torno(f, L.pt(0, 4.6), [[0.7, 5.4], [0.7, 5.8], [0.5, 5.9], [0.58, 7.2], [0.62, 8.2], [0.34, 8.75], [0.34, 9.2], [0, 9.6]], detalle ? 10 : 5, 'blanco')
  f.prisma(L.pl(-7.8, 7.8, 0.4, 7), 5, 5.45, 'blanco')
  f.prisma(L.pl(-7.2, 7.2, 2, 8), 1.1, 5, 'vidrio', null)
  vanos(f, L.pt(-5, 2), L.pt(5, 2), 3, 1.1, 1.7, 2.5, 'sombra')
  if (detalle) for (let i = 0; i <= 8; i++) f.prisma(L.pl(-7.2 + i * 1.8 - 0.05, -7.2 + i * 1.8 + 0.05, 1.86, 2), 1.1, 5, 'blanco')
  const gradas = detalle ? 6 : 1
  for (let i = 0; i < gradas; i++) f.prisma(L.pl(-10.4, 10.4, -1.6 + i * 0.42, 8), -1, 1.1 * (i + 1) / gradas, 'piedra')
  // Torres gemelas de ladrillo: se adelgazan hacia la esquina interior trasera; aleta blanca y cruz.
  for (const s of [1, -1]) {
    const base = [[7.1, 1.4], [9.8, 1.4], [9.8, 7.8], [5.9, 7.8]], punta = [[6.2, 5.1], [6.9, 5.1], [6.95, 7.6], [5.6, 7.6]], y1 = 21
    const an = (pl, y) => pl.map(([u, v]) => [s * u, y, v]), en = (y) => an(base.map((b, i) => mezcla(b, punta[i], (y - 1) / (y1 - 1))), y)
    const pisos = [-1, 1, y1].map((y, i) => (i ? en(y) : an(base, y)))
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; doble([q(pisos[k][i]), q(pisos[k][j]), q(pisos[k + 1][j]), q(pisos[k + 1][i])], k ? 'ladrillo' : 'blanco') }
    doble(pisos[2].map((p) => q(p)), 'ladrillo')
    // Hueco de campanas en el costado exterior y en el interior.
    for (const [x, y, t0, t1, d] of [[1, 2, 0.52, 0.93, 0.06], [0, 3, 0.45, 0.93, -0.06]]) {
      const pt = (h, t) => { const a = en(h), r = mezcla(a[x], a[y], t); r[0] += s * d; return r }
      doble([q(pt(15.6, t0 + 0.12)), q(pt(15.6, t1)), q(pt(20.4, t1)), q(pt(20.4, t0))], 'sombra')
      if (detalle) for (const h of [16.9, 18, 19.1]) { const z = (k, t) => { const r = pt(k, t); r[0] += s * d; return r }; doble([q(z(h, t0)), q(z(h, t1)), q(z(h + 0.28, t1)), q(z(h + 0.28, t0))], 'aplanado-ocre') }
    }
    f.prisma(L.pl(...(s > 0 ? [5.3, 6.75] : [-6.75, -5.3]), 7.55, 7.85), 15.4, 22.3, 'blanco')
    const c = [s * 6.05, 22.3, 7.7]
    f.tubo(q(c, -0.3), q(c, 2.7), 0.09, 'blanco', 4); f.tubo(q([c[0] - 0.55, 24.1, 7.7]), q([c[0] + 0.55, 24.1, 7.7]), 0.09, 'blanco', 4)
  }
  // Pabellón de cristal al oriente, con losa volada sobre dos columnas.
  f.prisma(L.pl(-24.2, -10, 2.2, 8.2), -1, 4, 'vidrio', null); f.prisma(L.pl(-26.4, -9.8, 1, 9.2), 4, 4.5, 'blanco'); f.prisma(L.pl(-17, -11.5, 4, 8), 4.5, 5.3, 'blanco')
  for (const v of [3.2, 6.8]) torno(f, L.pt(-25.4, v), [[0.24, -1], [0.24, 4]], detalle ? 8 : 4, 'blanco')
  if (detalle) for (let i = 0; i <= 8; i++) f.prisma(L.pl(-24.2 + i * 1.75, -24.12 + i * 1.75, 2.1, 2.2), 0, 4, 'blanco')
  return f
}
