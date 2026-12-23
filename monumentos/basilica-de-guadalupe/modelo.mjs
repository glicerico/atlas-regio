// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, arco, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#a5a298'], concreto: [1, '#cfcabc'], blanco: [2, '#ebe5d6'], vitral: [3, '#4a3b2d'], sombra: [4, '#322b27'], aplanado: [5, '#cf9a3c'], 'aplanado-rojo': [6, '#98452f'], 'aplanado-crema': [7, '#e6d8b8'] }
export const ficha = {
  name: 'Basílica de Nuestra Señora de Guadalupe', center: [-100.31451, 25.65758], height_m: 37, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Basílica de Guadalupe', 'Santuario de Guadalupe'], estimada: true, quita: [[-8.3, 5.7, 14], [8, -73, 9]], vista: { zoom: 17.5, rumbo: 300, inclinacion: 64 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES)
  const q = (e, n, y) => { const [x, z] = P([[e, n]])[0]; return [x, y, z] }, mez = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
  // Cara orientada hacia afuera de un punto interior.
  const afuera = (o) => (p, panel, tinte) => {
    const [a, b, c] = p, u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]), g = [0, 1, 2].map((i) => p.reduce((s, x) => s + x[i], 0) / p.length - o[i])
    f.cara((u[1] * v[2] - u[2] * v[1]) * g[0] + (u[2] * v[0] - u[0] * v[2]) * g[1] + (u[0] * v[1] - u[1] * v[0]) * g[2] < 0 ? [...p].reverse() : p, panel, tinte)
  }
  const cara = afuera(q(-12, 5, 3))

  // ---- Basílica nueva: rombo con esquinas al oriente, norte, poniente y sur; la entrada va bajo la punta oriente.
  const H = 6.1, E = [21.7, -0.6], N = [-3.6, 38], W = [-37.6, 13], S = [-14.5, -26.3], C = [-8.5, 6], esq = [E, N, W, S], h = (p, y = H) => q(...p, y)
  const X = [-24.6, 3.2, 23], B1 = [-23.9, -0.9, 23.7], B2 = [-28.4, 11.6, 22]
  // Cumbrera: viga que sube desde la esquina A hasta la punta T y vuela hacia la izquierda sobre una franja de ventanas.
  const cumbrera = (A, T, B, tramos, ini, peralte, vuelo) => {
    const l = Math.hypot(T[0] - A[0], T[1] - A[1]), iz = [-(T[1] - A[1]) / l, (T[0] - A[0]) / l], z0 = H + 0.35
    const top = (t) => z0 + (T[2] - z0) * t, d = (t) => 0.5 + peralte * t, w = (t) => 0.25 + vuelo * t, tB = Math.hypot(B[0] - A[0], B[1] - A[1]) / l
    const pt = (t, s, y) => q(A[0] + (T[0] - A[0]) * t + iz[0] * s, A[1] + (T[1] - A[1]) * t + iz[1] * s, y), base = (t) => H + (B[2] - H) * t / tB
    const lado = afuera(pt(0.6, -8, 5))
    afuera(pt(0.5, 0, -30))([pt(0, w(0), top(0)), pt(0, 0, top(0)), pt(1, 0, top(1)), pt(1, w(1), top(1))], 'blanco')
    lado([pt(0, w(0), top(0)), pt(1, w(1), top(1)), pt(0.965, w(1) - 0.15, top(0.965) - d(1)), pt(0, w(0) - 0.05, top(0) - d(0))], 'blanco')
    if (detalle) for (const k of [0.33, 0.66]) lado([[0, 0], [1, 0], [1, 0.07], [0, 0.07]].map(([t, s]) => { const T2 = t * 0.985; return pt(T2, w(T2) + 0.03 - k * 0.1, top(T2) - d(T2) * k + s) }), 'concreto', 0.85)
    afuera(pt(0.5, 0, 80))([pt(0, w(0) - 0.05, top(0) - d(0)), pt(0.965, w(1) - 0.15, top(0.965) - d(1)), pt(0.965, -0.1, top(0.965) - d(1) + 0.3), pt(0, 0, top(0) - d(0))], 'blanco', 0.75)
    afuera(pt(0.5, 0, top(1)))([pt(1, w(1), top(1)), pt(1, 0, top(1)), pt(0.965, -0.1, top(0.965) - d(1) + 0.3), pt(0.965, w(1) - 0.15, top(0.965) - d(1))], 'blanco', 0.9)
    // Franja de ventanas con postes y diagonales; hacia la esquina baja el muro es macizo.
    const alto = (t) => top(t) - d(t) + 0.1, muro = (a, b, s, p, k) => lado([pt(a, s, base(a)), pt(b, s, base(b)), pt(b, s, alto(b)), pt(a, s, alto(a))], p, k)
    muro(0.02, ini, 0.1, 'blanco'); muro(ini, tB, 0.02, 'vitral')
    if (detalle) for (let i = 0; i <= tramos; i++) {
      const t = ini + (tB - ini) * i / tramos, a = 0.16 / l, t1 = ini + (tB - ini) * (i + 1) / tramos; muro(Math.max(t - a, 0), Math.min(t + a, tB), 0.2, 'blanco')
      if (i < tramos) lado([pt(t, 0.14, base(t)), pt(t + 2 * a, 0.14, base(t)), pt(t1, 0.14, alto(t1)), pt(t1 - 2 * a, 0.14, alto(t1))], 'blanco')
    } else muro(tB - 0.4 / l, tB, 0.15, 'blanco')
  }
  const T1 = [-26.1, -1.5, 32.3], T2 = [-27, 11.4, 29.9], t1 = q(...T1), t2 = q(...T2), x = q(...X), b1 = q(...B1), b2 = q(...B2)
  cara([h(E), h(N), t1], 'lamina'); cara([h(S), h(E), b1], 'lamina', 0.97); cara([h(W), h(S), x], 'lamina', 0.95); cara([h(S), b1, x], 'lamina', 0.95); cara([h(W), x, t2], 'lamina', 0.95)
  cara([h(N), h(W), b2], 'lamina', 0.93); cara([h(N), t1, x], 'concreto', 0.9); cara([h(N), x, b2], 'lamina', 0.93); cara([b1, t1, x], 'concreto')
  cumbrera(E, T1, B1, 8, 0.3, 1.9, 1.3); cumbrera(W, T2, B2, 5, 0.3, 1.7, 0.9)
  // Vidriera entre las dos puntas.
  const no = afuera(q(-34, 4, 20)); no([x, b2, t2], 'vitral')
  const marco = (a, b, r = 0.16, p = 'blanco') => f.tubo(a, b, r, p, 4); marco(x, t2, 0.28); marco(h(N), t1, 0.15); marco(h(S), b1, 0.15)
  if (detalle) { for (const t of [0.35, 0.7]) marco(mez(x, b2, t), mez(x, t2, t), 0.12); marco(b2, mez(x, t2, 0.7), 0.12); marco(mez(x, b2, 0.7), mez(x, t2, 0.35), 0.12) }

  // Alero de concreto inclinado hacia adentro y muros remetidos.
  const meter = (p, m) => { const l = Math.hypot(p[0] - C[0], p[1] - C[1]); return [p[0] + (C[0] - p[0]) * m / l, p[1] + (C[1] - p[1]) * m / l] }
  const banda = (a, b, y0, y1, m0, m1, p, k) => cara([h(meter(a, m0), y0), h(meter(b, m0), y0), h(meter(b, m1), y1), h(meter(a, m1), y1)], p, k)
  const punta = (o, t) => [E[0] + (o[0] - E[0]) * t, E[1] + (o[1] - E[1]) * t], cN = punta(N, 0.3), cS = punta(S, 0.3)
  esq.forEach((a, i) => { const b = esq[(i + 1) % 4]; banda(a, b, H - 0.05, H + 0.35, -0.2, -0.2, 'blanco'); f.cara([h(meter(a, -0.2), H + 0.35), h(meter(b, -0.2), H + 0.35), h(meter(b, 0.6), H + 0.45), h(meter(a, 0.6), H + 0.45)], 'blanco') })
  const tramoMuro = (a, b) => { banda(a, b, 4.9, H, 1.1, -0.1, 'concreto', 0.88); banda(a, b, -1, 4.9, 1.5, 1.3, 'concreto') }
  tramoMuro(N, W); tramoMuro(W, S); tramoMuro(punta(N, 0.26), N); tramoMuro(S, punta(S, 0.26))
  // Entrada: paños con inscripción que suben hacia la punta, plafón y vidriera al fondo.
  const pf = q(E[0] - 1, E[1] + 0.2, 5.1)
  for (const [o, k] of [[cN, 1], [cS, 1]]) { const bajo = h(meter(o, 1.4), 2.9); cara([h(meter(o, -0.1), H), h(E, H), pf, bajo], 'concreto', k); f.cara(o === cN ? [bajo, pf, h([8, 2.5], 4.6)] : [pf, bajo, h([8, 2.5], 4.6)], 'concreto', 0.6) }
  const gN = h(meter(cN, 1.6), -1), gS = h(meter(cS, 1.6), -1), alza = (p, y) => [p[0], y, p[2]], fr = afuera(q(-20, 9, 0)), g = h([9.6, 2.2], 5)
  fr([gS, gN, alza(gN, 3), g, alza(gS, 3)], 'vitral')
  if (detalle) for (let i = 1; i < 8; i++) { const p = mez(gS, gN, i / 8), y = 3 + 2 * (1 - Math.abs(i - 4) / 4); f.tubo(alza(p, 0), alza(p, y), 0.09, 'blanco', 4) }
  if (detalle) for (const [o, lados] of [[N, -1], [S, 1]]) for (let r = 0; r < 2; r++) for (let i = 0; i < 9 + r; i++) { // letras de la inscripción, como simples trazos
    const at = (s, y) => { const p = punta(o, 0.27 - s / 46), t = (H - y) / 1.7; return h(meter(p, -0.13 + t * 0.62), y) }, s0 = 0.6 + i * 0.62, y0 = 5.35 - r * 0.75
    if (i % 5 === 4) continue; const l = afuera(h(C, 0)); l([at(s0, y0 - 0.42), at(s0 + 0.3, y0 - 0.42), at(s0 + 0.3, y0), at(s0, y0)], 'aplanado')
  }
  // Puertas y vitrales de los costados; contrafuertes inclinados en las esquinas.
  const vanosDe = (o) => { for (const [a, b] of detalle ? [[1.1, 2.4], [3, 4.8], [5.6, 7.6], [8.4, 10.5], [11.3, 13.5], [14.3, 16.6]] : [[1.1, 7.6], [8.4, 16.6]]) {
    const l = Math.hypot(E[0] - o[0], E[1] - o[1]), u = [(E[0] - o[0]) / l, (E[1] - o[1]) / l], g = o === S ? 1 : -1, at = (s, y) => q(o[0] + u[0] * s - u[1] * 0.86 * g, o[1] + u[1] * s + u[0] * 0.86 * g, y), dep = afuera(h(C, 0))
    dep([at(a, 0), at(b, 0), at(b, 2.8), at(a, 2.8)], 'vitral'); if (detalle) for (let i = 0; i <= 4; i++) f.tubo(at(a + (b - a) * i / 4, 0), at(a + (b - a) * i / 4, 2.8), i % 4 ? 0.04 : 0.1, i % 4 ? 'sombra' : 'blanco', 3)
  } }
  vanosDe(S); vanosDe(N)
  for (const p of [N, S, W]) {
    const l = Math.hypot(p[0] - C[0], p[1] - C[1]), d = [(p[0] - C[0]) / l, (p[1] - C[1]) / l], at = (s, w, y) => q(p[0] + d[0] * s - d[1] * w, p[1] + d[1] * s + d[0] * w, y), o = afuera(at(-1, 0, 0))
    o([at(-1, -1.3, 5.6), at(-1, 1.3, 5.6), at(4.2, 1.3, 0), at(4.2, -1.3, 0)], 'concreto'); for (const w of [-1.3, 1.3]) o([at(-1, w, -1), at(4.2, w, -1), at(4.2, w, 0), at(-1, w, 5.6)], 'concreto', 0.95)
  }

  // ---- Cruz monumental de concreto al norte: dos pilares y brazos que suben.
  const K = lugar(24, 58, 12), pilar = (u0, u1, y, corte) => { const p = K.pl(u0, u1, -0.95, 0.95); f.prisma(p, -1.5, [y - corte, y, y, y - corte], 'concreto') }
  pilar(-1.85, -0.1, 37, 0); pilar(0.45, 2.05, 27, 1.2)
  for (const s of [-1, 1]) perfil(f, K, [[1.2, 24.2], [1.2 + s * 5.6, 26.8], [1.2 + s * 5.3, 28.5], [1.2, 26.4]], -1.1, 0.8, 'concreto')

  // ---- Santuario antiguo de 1895, con la fachada al norte.
  const L = lugar(12.4, -46.7, 189.5), caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t), Y = 2.7
  const franjaT = (m, v0, v1, y, a = 0.45, s = 0.3) => caja(-m - s, m + s, v0 - s, v1 + s, y, y + a, 'aplanado-rojo')
  const paño = (M, u, w, y0, y1, v, p, arcoN = 0) => f.cara((arcoN ? [[u - w / 2, y0], [u + w / 2, y0], ...arco(u, y1 - w / 2, w / 2, arcoN)] : [[u - w / 2, y0], [u + w / 2, y0], [u + w / 2, y1], [u - w / 2, y1]]).map(([a, b]) => M.at(a, b, v)), p)
  // Atrio y escalinata.
  caja(-9, 9, -4.6, 6, -1.5, Y, 'concreto'); for (let i = 0; i < (detalle ? 9 : 3); i++) { const k = detalle ? 9 : 3; caja(-4.8, 4.8, -4.6 - (i + 1) * 5 / k, -4.6 - i * 5 / k, -1.5, Y - (i + 1) * Y / (k + 0.01), 'concreto') }
  // Nave, crucero, ábside y cúpula.
  caja(-4.6, 4.6, 1, 51, -1, 13.8, 'aplanado-crema'); caja(-11.6, 13, 25, 35.5, -1, 12.4, 'aplanado-crema'); perfil(f, L, [[-4.6, 13.8], [4.6, 13.8], ...arco(0, 13.8, 4.4, 6, 1.3)], 2, 50, 'aplanado-crema')
  for (const s of [-1, 1]) {
    caja(s * 4.9 - 1.1, s * 4.9 + 1.1, 1, 3.2, -1, 14.3, 'aplanado'); caja(s * 5.6 - 0.9, s * 5.6 + 0.9, 0.9, 3.4, -1, 10.6, 'aplanado')
    for (const v of [9, 15, 21, 39, 45]) f.prisma(s > 0 ? L.pl(4.6, 5.9, v, v + 1.4) : L.pl(-5.9, -4.6, v, v + 1.4), -1, s > 0 ? [13, 9.6, 9.6, 13] : [9.6, 13, 13, 9.6], 'aplanado')
    if (!detalle) continue
    const M = lugar(12.4 + s * 4.6 * Math.cos(189.5 * Math.PI / 180), -46.7 - s * 4.6 * Math.sin(189.5 * Math.PI / 180), 189.5 - s * 90), sg = -s
    for (const v of [6.8, 12.7, 18.7]) { paño(M, sg * -v, 3.6, Y, 8.6, -0.06, 'aplanado', 8); paño(M, sg * -v, 3, Y, 8.2, -0.12, 'aplanado-crema', 8); f.cara(Array.from({ length: 12 }, (_, i) => M.at(sg * -v + 0.95 * Math.cos(i / 6 * Math.PI), 11.2 + 0.95 * Math.sin(i / 6 * Math.PI), -0.06)), 'aplanado'); f.cara(Array.from({ length: 12 }, (_, i) => M.at(sg * -v + 0.62 * Math.cos(i / 6 * Math.PI), 11.2 + 0.62 * Math.sin(i / 6 * Math.PI), -0.12)), 'sombra') }
    for (let i = 0; i < 7; i++) caja(s * 5.6 - 0.95, s * 5.6 + 0.95, 0.84, 3.46, 1.2 + i * 1.35, 1.8 + i * 1.35, 'aplanado-rojo')
  }
  const cu = L.pt(0, 30.2), gir = detalle ? 20 : 8
  torno(f, cu, [[5.1, 12.4], [5.1, 14.4], [5.3, 14.5], [4.9, 15.4], [3.9, 16.8], [2.4, 17.7], [1.1, 18], [1, 18], [1, 20.2], [1.25, 20.3], [0.7, 21.3], [0, 21.8]], gir, 'aplanado-crema'); f.tubo(L.at(0, 21.6, 30.2), L.at(0, 23, 30.2), 0.08, 'sombra', 4)
  if (detalle) for (let i = 0; i < 8; i++) { const a = i / 4 * Math.PI, M = [cu[0] + 1.02 * Math.cos(a), cu[1] + 1.02 * Math.sin(a)], t = [-Math.sin(a) * 0.24, Math.cos(a) * 0.24]; f.cara([[M[0] + t[0], 18.4, M[1] + t[1]], [M[0] - t[0], 18.4, M[1] - t[1]], [M[0] - t[0], 19.9, M[1] - t[1]], [M[0] + t[0], 19.9, M[1] + t[1]]], 'sombra') }

  // Torre de la fachada: tres cuerpos y espadaña.
  const V0 = -3.4, V1 = 1.2, cuerpos = [[4, 2.7, 8.1, 0], [3.5, 9.5, 14.1, 0.35], [3.3, 14.1, 19.4, 0.5]]
  caja(-4.1, 4.1, V0, V1, -1, 3.4, 'aplanado')
  cuerpos.forEach(([m, y0, y1, r], j) => {
    const a = V0 + r, b = V1 - r * 0.4; caja(-m, m, a, b, y0, y1, 'aplanado'); franjaT(m, a, b, y1 - 0.45, 0.5, 0.35)
    const F = L, lat = [-1, 1].map((s) => lugar(...[0, 1].map((k) => [12.4, -46.7][k] + s * m * [Math.cos(189.5 * Math.PI / 180), -Math.sin(189.5 * Math.PI / 180)][k]), 189.5 - s * 90)), mv = (a + b) / 2
    const arcoRojo = (M, u, w, y, top, v) => { paño(M, u, w + 0.8, y, top + 0.4, v, 'aplanado-rojo', 8); paño(M, u, w, y, top, v - 0.05, j === 1 ? 'vitral' : 'sombra', 8) }
    if (j < 2) {
      arcoRojo(F, 0, j ? 2.1 : 2.3, j ? 9.7 : Y, j ? 13.5 : 7.1, a - 0.05)
      for (const [k, M] of lat.entries()) arcoRojo(M, (k ? 1 : -1) * mv * 1, 1.3, j ? 9.9 : Y, j ? 13 : 6.6, -0.05)
      // Medias columnas por parejas.
      if (detalle) for (const u of [0.56, 0.72, 0.9]) for (const s of [-1, 1]) { torno(f, L.pt(s * u * m, a - 0.05), [[0.3, y0 + 0.2], [0.25, y1 - 0.5]], 6, 'aplanado-rojo') }
      else for (const s of [-1, 1]) paño(F, s * 0.74 * m, 1.6, y0, y1 - 0.45, a - 0.05, 'aplanado-rojo')
    } else {
      const camp = (M, u, w, y, t, v) => { paño(M, u, w + 0.5, y, t + 0.25, v, 'aplanado-rojo', 6); paño(M, u, w, y, t, v - 0.05, 'sombra', 6) }
      camp(F, 0, 1.25, 14.7, 18.3, a - 0.05); for (const s of [-1, 1]) camp(F, s * 1.75, 0.75, 14.7, 17.9, a - 0.05)
      for (const [k, M] of lat.entries()) for (const d of [-0.75, 0.75]) camp(M, (k ? 1 : -1) * mv + d, 0.75, 14.7, 17.9, -0.05)
      if (detalle) { for (const [u, r2, y] of [[0, 0.42, 16.6], [-1.75, 0.26, 16.5], [1.75, 0.26, 16.5]]) torno(f, L.pt(u, a - 0.25), [[r2, y], [r2 * 0.6, y + r2], [0, y + r2 * 1.6]], 8, 'sombra'); for (const s of [-1, 1]) caja(s * 3.1 - 0.25, s * 3.1 + 0.25, a - 0.08, a + 0.1, 14.2, 19, 'aplanado-rojo') }
    }
  })
  caja(-4.15, 4.15, V0 - 0.1, V1, 8.1, 9.5, 'aplanado')
  // Espadaña con volutas, óculo, remates y cruz.
  const e0 = V0 + 0.7, e1 = V0 + 1.8, H3 = 19.45
  perfil(f, L, [[-1.3, H3], [1.3, H3], [1.3, 23.4], [-1.3, 23.4]], e0, e1, 'aplanado'); caja(-1.6, 1.6, e0 - 0.2, e1 + 0.2, 21.9, 22.15, 'aplanado-rojo'); caja(-1.55, 1.55, e0 - 0.2, e1 + 0.2, 23.4, 23.7, 'aplanado-rojo')
  for (const s of [-1, 1]) { perfil(f, L, [[s * 1.3, H3], [s * 3, H3], [s * 2.6, 20.1], [s * 1.9, 20.5], [s * 1.3, 21.5]], e0, e1, 'aplanado', 'aplanado-rojo'); torno(f, L.pt(s * 3.1, e0 + 0.5), [[0.2, H3], [0.2, 20], [0.32, 20.5], [0.12, 21], [0, 21.7]], 6, 'aplanado-rojo'); torno(f, L.pt(s * 1.1, e0 + 0.5), [[0.15, 23.7], [0.24, 24.2], [0, 24.9]], 5, 'aplanado-rojo') }
  perfil(f, L, [[-0.9, 23.7], [0.9, 23.7], ...arco(0, 24.4, 0.9, 6, 0.9)], e0 + 0.1, e1 - 0.1, 'aplanado', 'aplanado-rojo')
  paño(L, 0, 1.35, 19.7, 21.7, e0 - 0.03, 'aplanado-rojo', 6); paño(L, 0, 0.95, 19.7, 21.5, e0 - 0.08, 'sombra', 6)
  f.cara(Array.from({ length: 10 }, (_, i) => L.at(0.4 * Math.cos(i / 5 * Math.PI), 22.75 + 0.4 * Math.sin(i / 5 * Math.PI), e0 - 0.05)), 'sombra')
  f.tubo(L.at(0, 25.2, e0 + 0.5), L.at(0, 26.8, e0 + 0.5), 0.08, 'sombra', 4); f.tubo(L.at(-0.5, 26.3, e0 + 0.5), L.at(0.5, 26.3, e0 + 0.5), 0.08, 'sombra', 4)
  return f
}
