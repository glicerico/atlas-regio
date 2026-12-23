// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, cinta, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = {
  blanco: [0, '#e6e6e1'], 'lamina-arena': [1, '#cdb795'], 'lamina-blanca': [2, '#dcdbd2'], concreto: [3, '#aaa8a1'],
  vidrio: [4, '#34506a'], 'metal-verde': [5, '#5e9c78'], sombra: [6, '#3f3e3c'], 'vidrio-claro': [7, '#a9bfc8'],
}
export const ficha = {
  name: 'Estación Cuauhtémoc del Metro', center: [-100.3169, 25.6861], height_m: 24.6, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', lista: false, alias: ['Metro Cuauhtémoc'], estimada: true, iluminado: false, quita: [[4.4, 3.2, 12], [-38.4, 49.6, 14]], vista: { zoom: 17.6, rumbo: 12, inclinacion: 60 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES)
  // ── Línea 1, elevada sobre la avenida Colón. u al oriente, v al norte; las vías pasan por v = 0 y quedan libres a 11 m de altura.
  const L = lugar(4.4, 3.5, 7.25), S = -18.5, N = 12, TECHO = 18.6, ANDEN = 10.4, U0 = -29, U1 = 21.5, UC = (U0 + U1) / 2, B = (U1 - U0) / 2, TOPE = 24.6, ARR = 17.4
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const muro = (s, pts, w, p, k) => { const q = pts.map(([u, y]) => L.at(u, y, w)); f.cara(s < 0 ? q : q.reverse(), p, k) } // cara que mira al sur (s = -1) o al norte
  // Techos planos de las dos alas, con las puntas escalonadas.
  const ala = (s, u0, fin) => { // s: sentido hacia la punta
    const p = [[u0, S], [fin - s * 12, S], [fin - s * 12, S + 2.6], [fin - s * 8, S + 2.6], [fin - s * 8, S + 5.2], [fin - s * 4, S + 5.2], [fin - s * 4, S + 7.8], [fin, S + 7.8], [fin, N - 7.2], [fin - s * 4, N - 7.2], [fin - s * 4, N - 4.8], [fin - s * 8, N - 4.8], [fin - s * 8, N - 2.4], [fin - s * 12, N - 2.4], [fin - s * 12, N], [u0, N]]
    if (!detalle) p.splice(0, p.length, [u0, S], [fin - s * 11, S], [fin - s, S + 7], [fin - s, N - 6.6], [fin - s * 11, N], [u0, N])
    solido(f, (s > 0 ? p : p.reverse()).map(([u, v]) => L.pt(u, v)), TECHO - 0.8, TECHO, 'concreto', 'lamina-arena')
    if (detalle) for (let i = 0; i < 9; i++) if (i % 2 || i < 3) { const a = u0 + s * (0.3 + i * 2.8), b = a + s * 2.6, y = TECHO + 0.05; f.cara((s > 0 ? L.pl(a, b, S + 0.3, N - 0.3) : L.pl(b, a, S + 0.3, N - 0.3)).map(([x, z]) => [x, y, z]), 'lamina-arena', i < 3 ? 1.16 : 1.07) }
    if (detalle) caja(...(s > 0 ? [u0, fin - 0.5] : [fin + 0.5, u0]), -3.5, -3.2, TECHO, TECHO + 0.12, 'blanco')
  }
  ala(-1, U0, -66); ala(1, U1, 63)
  // Bóveda que cruza la avenida Cuauhtémoc, entre las dos alas.
  const n = detalle ? 24 : 8, arc = (u) => ARR + (TOPE - ARR) * (1 - Math.abs((u - UC) / B) ** 2.3), us = Array.from({ length: n + 1 }, (_, i) => U0 + 2 * B * i / n)
  for (let i = 0; i < n; i++) { const [a, b] = [us[i], us[i + 1]], q = (v, d) => [L.at(a, arc(a) - d, v), L.at(b, arc(b) - d, v)], [p0, p1] = q(S - 1, 0), [p2, p3] = q(N + 1, 0), [q0, q1] = q(S - 1, 0.6), [q2, q3] = q(N + 1, 0.6); f.cara([p0, p1, p3, p2], 'lamina-arena', detalle && i % 2 ? 0.97 : 1.02); f.cara([q2, q3, q1, q0], 'sombra', 1.3) }
  if (detalle) { const r = [...us].reverse(); for (const [a, b] of [[S - 1.15, S - 0.75], [N + 0.75, N + 1.15]]) cinta(f, L, r.map((u) => [u, arc(u) - 0.85]), r.map((u) => [u, arc(u) + 0.05]), a, b, 'concreto') }

  // Andenes, vías, trabes y columnas; la avenida pasa por abajo.
  caja(-65, 62, S + 0.8, -5.4, 8.2, ANDEN, 'concreto'); caja(-65, 62, 5.4, N - 0.4, 8.2, ANDEN, 'concreto'); caja(-66, 63, -5.4, 5.4, 8.2, 9.3, 'concreto', 'sombra')
  if (detalle) for (const v of [-2.4, -0.9, 0.9, 2.4]) caja(-66, 63, v - 0.08, v + 0.08, 9.3, 9.5, 'concreto')
  const cols = detalle ? 9 : 4; for (let i = 0; i < cols; i++) { const u = -60 + 117 * i / (cols - 1); for (const v of [-13.5, 8.2]) caja(u - 0.75, u + 0.75, v - 0.75, v + 0.75, -1, 8.2, 'concreto', null); if (detalle) caja(u - 0.9, u + 0.9, S + 1.5, N - 1, 7.4, 8.2, 'concreto', null) }
  caja(U0 + 1, U1 - 1, S + 3, N - 2.4, 5, 8.2, 'concreto', null) // vestíbulo de transbordo bajo los andenes
  for (const s of [-1, 1]) muro(s, [[U0 + 2, 5.9], [U1 - 2, 5.9], [U1 - 2, 7.5], [U0 + 2, 7.5]], s < 0 ? S + 2.95 : N - 2.35, 'vidrio-claro', 0.7)

  // Muros laterales blancos con ventanas ovaladas, y al centro el gran círculo dentro del arco.
  const ovalo = (u, y, a, b, k) => Array.from({ length: k }, (_, i) => [u + a * Math.cos(i / k * 2 * Math.PI), y + b * Math.sin(i / k * 2 * Math.PI)])
  for (const s of [-1, 1]) {
    const w = s < 0 ? S + 0.6 : N - 0.6, g = (d) => w + s * d // `g`: hacia afuera
    const [m0, m1] = [Math.min(w, w - s * 0.25), Math.max(w, w - s * 0.25)]
    for (const [a, b] of [[-54, U0], [U1, 51]]) {
      caja(a, b, m0, m1, ANDEN, TECHO - 0.8, 'blanco', null)
      const k = detalle ? Math.round((b - a) / 3.5) : 2, d = (b - a) / k
      for (let i = 0; i < k; i++) { const u = a + d * (i + 0.5); if (detalle) { muro(s, ovalo(u, 14.4, 1.5, 2.55, 14), g(0.05), 'concreto', 1.15); muro(s, ovalo(u, 14.4, 1.32, 2.37, 14), g(0.09), 'vidrio-claro') } else muro(s, ovalo(u, 14.4, d * 0.42, 2.2, 6), g(0.06), 'vidrio-claro') }
    }
    if (detalle) for (const [a, b, c] of [[-65, -54, 5], [51, 62, 5]]) caja(a, b, ...(s < 0 ? [S + c + 0.8, S + c + 1] : [N - c - 0.6, N - c - 0.4]), ANDEN, ANDEN + 1.2, 'blanco')
    // Tramo del arco: antepecho, parteluces, cristal azul con celosía y círculo.
    caja(U0, U1, m0, m1, ANDEN, 14.4, 'blanco', null)
    muro(s, [[U0, 14.4], [U1, 14.4], [U1, ARR], [U0, ARR]], w, 'vidrio', 0.8)
    const e = [...us].reverse().map((u) => [u, arc(u) - 0.5]).filter(([, y]) => y > ARR); muro(s, [[U0 + 1, ARR], [U1 - 1, ARR], ...e], w, 'vidrio')
    muro(s, [[U0, ARR - 0.3], [U1, ARR - 0.3], [U1, ARR + 0.15], [U0, ARR + 0.15]], g(0.12), 'blanco')
    const R = 6.6, yc = 17.2
    if (detalle) {
      const raya = (u0, y0, u1, y1, a) => { const l = Math.hypot(u1 - u0, y1 - y0), x = -(y1 - y0) / l * a / 2, z = (u1 - u0) / l * a / 2; muro(s, u1 > u0 ? [[u0 - x, y0 - z], [u1 - x, y1 - z], [u1 + x, y1 + z], [u0 + x, y0 + z]] : [[u1 + x, y1 + z], [u0 + x, y0 + z], [u0 - x, y0 - z], [u1 - x, y1 - z]].reverse(), g(0.08), 'blanco') }
      for (let i = 1; i < 26; i++) { const u = U0 + 2 * B * i / 26; if (Math.abs(u - UC) > Math.sqrt(R * R - 4)) raya(u, 14.4, u + 0.01, ARR, 0.22) }
      for (const h of [1, -1]) for (let i = 0; i < 5; i++) { // diagonales a los lados del círculo
        const u = UC + h * (R + 0.6 + i * 3), sube = (d) => { let t = 0; while (t < 8 && ARR + t < arc(u + d * t) - 0.6 && Math.hypot(u + d * t - UC, ARR + t - yc) > R) t += 0.2; return t }
        for (const d of [-1, 1]) { const t = sube(d); if (t > 0.8) raya(u, ARR, u + d * t, ARR + t, 0.18) }
      }
    }
    const k = detalle ? 28 : 10, o = (r) => ovalo(UC, yc, r, r, k), [x, y] = [o(R), o(R - 0.55)]
    muro(s, x, g(0.16), 'blanco'); muro(s, y, g(0.22), 'vidrio', 0.85)
    if (detalle) { muro(s, [[UC - R + 0.5, yc - 0.12], [UC + R - 0.5, yc - 0.12], [UC + R - 0.5, yc + 0.12], [UC - R + 0.5, yc + 0.12]], g(0.26), 'blanco'); muro(s, [[UC - 0.12, yc - R + 0.5], [UC + 0.12, yc - R + 0.5], [UC + 0.12, yc + R - 0.5], [UC - 0.12, yc + R - 0.5]], g(0.26), 'blanco') }
  }

  // ── Línea 2: abanico de cuatro peldaños alrededor de la esquina, partido por la vía curva. Ángulos y radios medidos desde C.
  const C = [-17.5, 24.5], pol = (r, a) => [C[0] + r * Math.cos(a * Math.PI / 180), C[1] + r * Math.sin(a * Math.PI / 180)]
  const en = (t, g) => { let i = 1; while (i < t.length - 1 && t[i][0] < g) i++; const [[a, x], [b, y]] = [t[i - 1], t[i]]; return x + (y - x) * Math.min(1, Math.max(0, (g - a) / (b - a))) }
  const VIA = [[81.3, 60.3], [88, 58.6], [95, 53], [103, 48], [118, 45.4], [135.7, 43.9], [150, 47.5], [156, 51], [169, 60.5], [173.5, 61.9]] // orilla del techo junto a la vía
  const DENTRO = [[97, 56.4], [103, 53], [118, 50.6], [135.7, 49.1], [146, 51.6], [153, 55.2]], BORDE = [[81.3, 60.3], [97, 56.8], [118, 55.6], [133, 55.6], [153, 56.6], [173.5, 61.9]]
  const g3 = (p, y) => { const [x, z] = P([p])[0]; return [x, y, z] }, pared = (a, b, y0, y1, p, k) => f.cara([g3(a, y0), g3(b, y0), g3(b, y1), g3(a, y1)], p, k)
  const ANG = [81.3, 104.4, 127.4, 150.5, 173.5], ALTO = [13.9, 14.8, 15.7, 16.6], RI = 16, CUB = 11.4, paso = detalle ? 4 : 2, corte = []
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < paso; j++) {
      const a = ANG[i] + (ANG[i + 1] - ANG[i]) * j / paso, b = ANG[i] + (ANG[i + 1] - ANG[i]) * (j + 1) / paso, [p, q, r, s] = [pol(RI, a), pol(en(VIA, a), a), pol(en(VIA, b), b), pol(RI, b)], y = ALTO[i]
      f.cara([p, q, r, s].map((k) => g3(k, y)), 'lamina-blanca', detalle ? [1, 0.95, 1.03, 0.97][j] : 1)
      pared(q, r, 0, y, 'blanco'); pared(s, p, CUB - 0.5, y, 'concreto', 0.75); corte.push(q)
    }
    if (i) { // escalón entre gajos, con su tira de ventanas
      const a = pol(RI, ANG[i]), b = pol(en(VIA, ANG[i]), ANG[i]), y = ALTO[i - 1], d = [(b[0] - a[0]) / 60, (b[1] - a[1]) / 60], s = (k) => [k[0] + d[1] * 0.1, k[1] - d[0] * 0.1]
      pared(a, b, y, ALTO[i], 'blanco'); pared(s(a), s(b), y + 0.2, ALTO[i] - 0.25, 'sombra', 1.2)
    }
  }
  // Media luna del otro lado de la vía, y el lecho de la vía entre las dos partes.
  { const m = detalle ? 10 : 4, an = Array.from({ length: m + 1 }, (_, i) => 97 + 56 * i / m)
    for (let i = 0; i < m; i++) {
      const [a, b] = [an[i], an[i + 1]], [p, q, r, s] = [pol(en(DENTRO, a), a), pol(en(BORDE, a), a), pol(en(BORDE, b), b), pol(en(DENTRO, b), b)]
      f.cara([p, q, r, s].map((k) => g3(k, 14)), 'lamina-blanca', 1.05); pared(q, r, -1, 14, 'blanco'); pared(s, p, 9, 14, 'blanco', 0.9)
      if (detalle) { const h = (k, t) => [C[0] + (k[0] - C[0]) * t, C[1] + (k[1] - C[1]) * t]; pared(h(q, 1.002), h(r, 1.002), 6.9, 8.7, 'vidrio', 0.9); pared(h(q, 1.002), h(r, 1.002), 0, 4, 'sombra', 1.3) }
      f.cara([pol(en(VIA, a), a), p, s, pol(en(VIA, b), b)].map((k) => g3(k, 9.6)), 'sombra', 0.9)
    }
    const [a, b] = [97, 153]; pared(pol(en(VIA, a), a), pol(en(DENTRO, a), a), -1, 9.6, 'concreto'); pared(pol(en(DENTRO, b), b), pol(en(VIA, b), b), -1, 9.6, 'concreto')
    pared(pol(en(DENTRO, a), a), pol(en(BORDE, a), a), -1, 14, 'metal-verde', 1.3); pared(pol(en(BORDE, b), b), pol(en(DENTRO, b), b), -1, 14, 'metal-verde', 1.3) }

  // Fachada a la avenida Cuauhtémoc: lámina blanca apoyada en pilas que se ensanchan hacia arriba.
  const F0 = [-14.6, 32.9], F1 = pol(60.3, 81.3), LF = Math.hypot(F1[0] - F0[0], F1[1] - F0[1]), d = [(F1[0] - F0[0]) / LF, (F1[1] - F0[1]) / LF]
  const fa = (t, y, s = 0) => g3([F0[0] + d[0] * t + d[1] * s, F0[1] + d[1] * t - d[0] * s], y), plano = (t0, t1, y0, y1, p, s = 0, k = 1) => f.cara([fa(t0, y0, s), fa(t1, y0, s), fa(t1, y1, s), fa(t0, y1, s)], p, k)
  const T0 = 7.4, claros = 7, cl = (LF - T0) / claros
  plano(0, T0, -1, 13.9, 'concreto', 0, 1.1); plano(T0, LF, 4.4, 13.9, 'blanco'); plano(T0, LF, -1, 4.4, 'sombra', -2.2, 1.4)
  f.cara([fa(T0, 4.4, -2.2), fa(LF, 4.4, -2.2), fa(LF, 4.4), fa(T0, 4.4)], 'concreto', 0.6)
  for (let i = 0; i <= claros; i++) { const t = T0 + cl * i, a = i ? 0.75 : 0, b = i < claros ? 0.75 : 0, q = (s) => [fa(t - a * 0.55, -1, s), fa(t + b * 0.55, -1, s), fa(t + b * 1.5, 4.4, s), fa(t - a * 1.5, 4.4, s)]; f.cara(q(0.02), 'blanco', 0.97); if (detalle) f.cara([fa(t + b * 0.55, -1, 0), fa(t + b * 0.55, -1, -2.2), fa(t + b * 1.5, 4.4, -2.2), fa(t + b * 1.5, 4.4, 0)], 'blanco', 0.8), f.cara([fa(t - a * 0.55, -1, -2.2), fa(t - a * 0.55, -1, 0), fa(t - a * 1.5, 4.4, 0), fa(t - a * 1.5, 4.4, -2.2)], 'blanco', 0.8) }
  for (let i = 0; i < claros; i++) {
    const t = T0 + cl * i
    if (!detalle) { if (!i) plano(T0 + 0.4, LF - 0.4, 6.9, 8.8, 'vidrio', 0.05); continue }
    for (let k = 0; k < 4; k++) plano(t + 0.35 + k * (cl - 0.6) / 4, t + 0.2 + (k + 1) * (cl - 0.6) / 4, 6.9, 8.8, 'vidrio', 0.06)
    if (i > 2) plano(t + 1.2, t + cl - 1.2, 3.3, 4.4, 'lamina-arena', 0.05, 1.05)
  }
  if (detalle) { for (const y of [5.6, 10.2, 11.5, 12.7]) plano(T0, LF, y, y + 0.07, 'sombra', 0.05, 1.8); plano(LF - 6.3, LF - 1.6, 4.55, 5.35, 'lamina-arena', 0.1, 1.4); plano(LF - 5.6, LF - 2.3, 4.85, 5.1, 'sombra', 0.13); for (const y of [4, 7.3, 10.6]) plano(0, T0, y, y + 0.07, 'sombra', 0.05, 1.8) }

  // Patio de equipos sobre la esquina y muro curvo de cristal verde.
  const arco = Array.from({ length: detalle ? 8 : 4 }, (_, i, k = detalle ? 7 : 3) => pol(8.2, 72 + 98 * i / k))
  tapa(f, P([F0, ...ANG.map((a) => pol(RI, a)), ...[...arco].reverse()]), CUB, 'concreto', 0.9)
  const sur = [pol(RI, 173.5), [-52.6, 28.4], [-53.3, 23.9], [-26, 20.4], pol(8.2, 170)]; tapa(f, P(sur), 16.6, 'lamina-blanca', 0.97)
  pared(sur[1], sur[2], -1, 16.6, 'blanco'); pared(sur[2], sur[3], -1, 16.6, 'blanco'); pared(sur[3], sur[4], -1, 16.6, 'metal-verde', 1.2); pared(sur[4], sur[0], CUB, 16.6, 'concreto', 0.8)
  pared(pol(61.9, 173.5), sur[1], -1, 16.6, 'blanco')
  for (let i = 0; i + 1 < arco.length; i++) { const [b, a] = [arco[i], arco[i + 1]]; pared(a, b, -1, 13, 'metal-verde', 1.2); if (detalle) for (const y of [0.4, 3.8, 7.2, 10.2]) { const t = (k) => [C[0] + (k[0] - C[0]) * 0.99, C[1] + (k[1] - C[1]) * 0.99], m = (u) => [t(a)[0] + (t(b)[0] - t(a)[0]) * u, t(a)[1] + (t(b)[1] - t(a)[1]) * u]; pared(m(0.07), m(0.93), y, y + 2.7, 'vidrio-claro') } }
  if (detalle) for (const a of [92, 114, 137, 160]) { const o = pol(12.3, a), K = lugar(...o, 90 - a); f.prisma(K.pl(-1.5, 1.5, -2.2, 2.2), CUB, CUB + 2.3, 'lamina-arena', 'concreto') }
  return f
}
