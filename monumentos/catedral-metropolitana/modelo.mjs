// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, lugar, perfil, piel, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#ded1ba'], cantera: [1, '#8b7566'], blanco: [2, '#efe9dc'], sombra: [3, '#3b322c'], azotea: [4, '#c9bfad'], metal: [5, '#3a3a3a'], madera: [6, '#7c4a2b'], vitral: [7, '#56707a'] }
export const ficha = {
  name: 'Catedral Metropolitana de Monterrey', center: [-100.30962, 25.66555], height_m: 46, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Catedral de Monterrey'], estimada: true, quita: [[-14, 14, 9], [12, 8, 26], [-30, 12, 10]], vista: { zoom: 18.5, rumbo: 116, inclinacion: 66 } },
}

/** Muro de grosor g con huecos de arco: `tope` da la altura en cada u; huecos: { c, r, y0, y1 } (y1, donde arranca el arco). */
function tabique(f, L, u0, u1, y0, tope, huecos, v, g, panel, { cortes = [], n = 6, canto = panel, tapas = true } = {}) {
  const alto = typeof tope === 'function' ? tope : () => tope, arcos = huecos.map((h) => ({ ...h, a: h.plano ? [[h.c + h.r, h.y1], [h.c - h.r, h.y1]] : arco(h.c, h.y1, h.r, n) }))
  const xs = [...new Set([u0, u1, ...cortes, ...arcos.flatMap((h) => h.a.map((p) => p[0]))].map((x) => +x.toFixed(4)))].sort((a, b) => a - b)
  const par = (p) => { f.cara(p.map(([u, y]) => L.at(u, y, v)), panel); f.cara([...p].reverse().map(([u, y]) => L.at(u, y, v + g)), panel, 0.75) }
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]], m = (a + b) / 2, h = arcos.find((q) => Math.abs(m - q.c) < q.r)
    if (h) {
      const y = (u) => (h.plano ? h.y1 : h.y1 + Math.sqrt(Math.max(0, h.r ** 2 - (u - h.c) ** 2)))
      if (h.y0 > y0 + 0.01) par([[a, y0], [b, y0], [b, h.y0], [a, h.y0]])
      par([[a, y(a)], [b, y(b)], [b, alto(b)], [a, alto(a)]])
      f.cara([L.at(a, y(a), v + g), L.at(b, y(b), v + g), L.at(b, y(b), v), L.at(a, y(a), v)], canto, 0.8)
    } else par([[a, y0], [b, y0], [b, alto(b)], [a, alto(a)]])
    if (tapas) f.cara([L.at(a, alto(a), v), L.at(b, alto(b), v), L.at(b, alto(b), v + g), L.at(a, alto(a), v + g)], canto)
  }
  for (const { c, r, y0: b, y1: t } of huecos) {
    f.cara([L.at(c - r, b, v), L.at(c - r, b, v + g), L.at(c - r, t, v + g), L.at(c - r, t, v)], canto, 0.85)
    f.cara([L.at(c + r, b, v + g), L.at(c + r, b, v), L.at(c + r, t, v), L.at(c + r, t, v + g)], canto, 0.85)
    f.cara([L.at(c - r, b, v), L.at(c + r, b, v), L.at(c + r, b, v + g), L.at(c - r, b, v + g)], canto)
  }
  if (tapas) for (const [u, s] of [[u0, 1], [u1, -1]]) { const q = [L.at(u, y0, v + g), L.at(u, y0, v), L.at(u, alto(u), v), L.at(u, alto(u), v + g)]; f.cara(s > 0 ? q : q.reverse(), panel) }
}

export function construir(detalle) {
  // La fachada mira al poniente, hacia la plaza. u = 0 es su centro; la portada queda un poco a la izquierda.
  const f = new Forma(PANELES), L = lugar(-18.76, 14.76, 99), Z = -0.95
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cornisa = (u0, u1, v0, v1, y, h = 0.4, s = 0.35, p = 'cantera') => caja(u0 - s, u1 + s, v0 - s, v1 + s, y, y + h, p, 'azotea')
  const columna = (u, v, y0, y1, r = 0.3, k = 7) => { torno(f, L.pt(u, v), [[r * 1.25, y0], [r, y0 + 0.2], [r * 0.88, y1 - 0.5]], k, 'aplanado'); torno(f, L.pt(u, v), [[r * 0.95, y1 - 0.5], [r * 1.45, y1]], k, 'cantera') }
  const jarron = (u, v, y, h, p = 'aplanado', k = detalle ? 6 : 4) => torno(f, L.pt(u, v), (detalle ? [[0.17, 0], [0.09, 0.14], [0.26, 0.42], [0.2, 0.57], [0.08, 0.68], [0, 1]] : [[0.12, 0], [0.24, 0.45], [0, 1]]).map(([r, t]) => [r * h * 0.85, y + t * h]), k, p)
  const pinaculo = (u, v, y, h) => { if (detalle) caja(u - 0.85, u + 0.85, v - 0.85, v + 0.85, y, y + 0.25, 'cantera'); caja(u - 0.42, u + 0.42, v - 0.42, v + 0.42, y + 0.25, y + 0.8, 'cantera'); if (detalle) caja(u - 0.6, u + 0.6, v - 0.6, v + 0.6, y + 0.8, y + 1, 'cantera'); jarron(u, v, y + 1, h) }

  // Nave, naves laterales, crucero y anexos.
  const T = 11.4, nave = [-6.1, 6.9, 10.4, 54.2]
  caja(...nave, -1, T, 'aplanado', 'azotea'); cornisa(...nave, T - 0.15, 0.4)
  caja(-11.7, 13.4, 34, 46, -1, T - 0.5, 'aplanado', 'azotea'); cornisa(-11.7, 13.4, 34, 46, T - 0.65, 0.4)
  caja(-11.6, -6, 10.4, 34, -1, 7.6, 'aplanado', 'azotea'); cornisa(-11.6, -6, 10.4, 34, 7.4, 0.35, 0.2)
  caja(6.8, 10.1, 10.4, 34, -1, 7.6, 'aplanado', 'azotea'); cornisa(6.8, 10.1, 10.4, 34, 7.4, 0.35, 0.2)
  caja(10, 17.2, 31, 56, -1, 7.4, 'aplanado', 'azotea'); cornisa(10, 17.2, 31, 56, 7.2, 0.35, 0.2)
  for (const [a, b] of [[L.pt(-6.1, 34), L.pt(-6.1, 10.4)], [L.pt(6.9, 10.4), L.pt(6.9, 34)]]) vanos(f, a, b, 5, 8.3, 1.25, 2.3, 'vitral', { redondo: detalle })
  if (detalle) for (const u of [-6.6, 7.4]) for (const v of [14.6, 19.6, 24.6, 29.6]) { caja(u - 0.5, u + 0.5, v - 0.4, v + 0.4, 7.7, 9.6, 'aplanado', 'cantera'); torno(f, L.pt(u, v), [[0.45, 9.6], [0.3, 10.1], [0.4, 10.3], [0, 11.1]], 4, 'blanco') }
  // Cúpula sobre tambor, con linterna.
  const c = L.pt(0.4, 40), n = detalle ? 24 : 10
  torno(f, c, [[4.9, T], [4.9, 14.7]], n, 'aplanado'); torno(f, c, [[4.9, 14.7], [5.2, 14.8], [5.2, 15.2], [4.7, 15.3]], n, 'cantera')
  torno(f, c, [[4.7, 15.3], [4.6, 16.2], [4.15, 17.4], [3.3, 18.5], [2.1, 19.3], [0.95, 19.6]], n, 'blanco')
  torno(f, c, [[1.1, 19.55], [1.1, 19.9]], detalle ? 12 : 6, 'cantera'); torno(f, c, [[0.85, 19.9], [0.85, 21], [1.05, 21.1], [0.75, 21.6], [0.2, 22]], detalle ? 12 : 6, 'blanco')
  f.tubo(L.at(0.4, 21.9, 40), L.at(0.4, 23, 40), 0.06, 'metal', 4)
  if (detalle) for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4, q = (r, d) => L.pt(0.4 + r * Math.cos(a) - d * Math.sin(a), 40 + r * Math.sin(a) + d * Math.cos(a))
    vano(f, q(4.86, -1.2), q(4.86, 1.2), 1.2, 12.3, 1.1, 1.9, 'vitral', { redondo: true, s: 0.08 }); vano(f, q(0.86, -0.4), q(0.86, 0.4), 0.4, 20, 0.34, 0.85, 'sombra', { redondo: true, s: 0.04 })
  }
  // Capilla del Sagrario, al noreste: esquinas labradas, copetes y su propia portada.
  caja(-19, -11.2, 30.4, 56, -1, 12.6, 'aplanado', 'azotea'); cornisa(-19, -11.2, 30.4, 56, 12.4, 0.45)
  const copete = (u, a, h) => perfil(f, L, [[u - a, 12.85], [u + a, 12.85], [u + a * 0.7, 12.85 + h * 0.35], [u + a * 0.25, 12.85 + h * 0.9], [u, 12.85 + h], [u - a * 0.25, 12.85 + h * 0.9], [u - a * 0.7, 12.85 + h * 0.35]], 30.1, 30.7, 'cantera')
  copete(-15.1, 1.7, 1.7); if (detalle) { copete(-18.4, 0.8, 1); copete(-11.9, 0.8, 1) }
  caja(-15.2, -15, 30.3, 30.5, 14.5, 16, 'aplanado'); caja(-15.55, -14.65, 30.3, 30.5, 15.3, 15.5, 'aplanado')
  caja(-17.5, -12.7, 29.7, 30.4, -1, 5.6, 'cantera'); caja(-17.8, -12.4, 29.5, 30.4, 5.6, 6.2, 'cantera')
  vano(f, L.pt(-17.5, 29.7), L.pt(-12.7, 29.7), 2.4, 0, 2.4, 4.4, 'madera', { redondo: true })
  perfil(f, L, [[-16.3, 7], [-13.9, 7], [-14.1, 9.9], [-15.1, 11.2], [-16.1, 9.9]], 30.1, 30.4, 'cantera'); vano(f, L.pt(-19, 30.1), L.pt(-11.2, 30.1), 3.9, 7.4, 1.4, 2.4, 'vitral')
  if (detalle) {
    for (const u of [-18.3, -11.9]) for (let y = 0.6; y < 12; y += 0.8) caja(u - 0.55 + (y * 5 % 2 ? 0 : 0.15), u + 0.55 - (y * 5 % 2 ? 0 : 0.15), 30.28, 30.4, y, y + 0.5, 'blanco')
    for (const u of [-17.2, -16.4, -13.8, -13]) jarron(u, 29.9, 6.2, 1.1, 'cantera')
    vanos(f, L.pt(-19, 56), L.pt(-19, 30.4), 5, 7.4, 1.3, 2.4, 'vitral')
  }
  // Portada lateral, al sur, junto a las oficinas.
  const lado = { at: (u, y, v) => L.at(10.1 - v, y, 23 + u), pt: (u, v) => L.pt(10.1 - v, 23 + u) }
  perfil(f, lado, [[-2.9, -1], [2.9, -1], [2.9, 9], [2.1, 10.8], [0.8, 12], [-0.8, 12], [-2.1, 10.8], [-2.9, 9]], -0.5, 1, 'aplanado', 'cantera')
  perfil(f, lado, [[-3.1, 5.7], [3.1, 5.7], [3.1, 6.6], [-3.1, 6.6]], -0.95, 0, 'cantera'); vano(f, lado.pt(-2.9, -0.5), lado.pt(2.9, -0.5), 2.9, 0, 2.6, 4.8, 'madera', { redondo: true })
  if (detalle) for (const u of [-2.5, -0.95, 0.95, 2.5]) torno(f, lado.pt(u, -0.6), [[0.24, 6.6], [0.2, 9.4], [0.32, 9.7]], 6, 'cantera')
  if (detalle) vanos(f, L.pt(10, 31), L.pt(17.2, 31), 2, 4.6, 1.3, 1.5, 'vitral')

  // Cuerpo bajo de la fachada, con contrafuertes escalonados en las esquinas.
  const C = 12.1
  caja(-11.3, 11.3, 0, 10.4, -1, C, 'aplanado', 'azotea'); cornisa(-11.3, 11.3, 0, 10.4, C); caja(-11.4, 11.4, -0.1, 10.5, 10.6, 10.8, 'cantera')
  for (const s of [-1, 1]) for (const [v0, v1] of [[-0.55, 1.8], [8.3, 10.6]]) {
    const q = (m, y0, y1, p) => { const a = s * (9.35 + (v0 > 0 ? 1.5 : 0) - m), b = s * (11.75 + m); caja(Math.min(a, b), Math.max(a, b), v0 - m, v1 + m, y0, y1, p) }
    if (detalle) q(0.12, -1, 7.5, 'aplanado'); q(0, detalle ? 7.5 : -1, C, 'aplanado'); q(0.35, C, C + 0.4, 'cantera')
    if (detalle) { q(0.2, 7.4, 7.6, 'cantera'); q(0.1, 9.6, 9.78, 'cantera'); q(0.1, 10.7, 10.88, 'cantera') }
    if (detalle || v0 < 0) pinaculo(s * 10.75, (v0 + v1) / 2, C + 0.4, 1.5)
  }
  tabique(f, L, -8.7, -6.1, 2.4, 6, [{ c: -7.4, r: 0.75, y0: 3, y1: 5.3, plano: true }], -0.06, 0.05, 'aplanado', { tapas: false })
  vano(f, L.pt(-8.7, 0), L.pt(-6.1, 0), 1.3, 3, 1.5, 2.3, 'sombra', { s: 0.03 }); vano(f, L.pt(5, 0), L.pt(9, 0), 2.6, 2.3, 1.1, 1.2, 'sombra', { s: 0.05 })
  if (detalle) for (let i = 0; i < 6; i++) f.tubo(L.at(-8.05 + i * 0.26, 3, -0.12), L.at(-8.05 + i * 0.26, 5.3, -0.12), 0.025, 'metal', 3)

  // Torre del reloj: bloque liso, remate ondulado con tres huecos de campana y tejado que baja hacia atrás.
  const K = -8.05, R = (u, y, v) => L.at(K + u, y, v), Q = { at: R, pt: (u, v) => L.pt(K + u, v) }, k0 = 0.35
  caja(K - 2.9, K + 2.9, k0, k0 + 3.9, C, 17.6, 'aplanado')
  const costado = { at: (u, y, v) => L.at(K - 2.9 + v, y, k0 + 3.9 - u) }
  perfil(f, costado, [[0, 17.6], [3, 17.6], [3, 19.3], [0, 18]], 0, 5.8, 'aplanado', 'cantera')
  const ola = (u) => { const a = Math.abs(u); return a > 2 ? 21 : a > 1.5 ? 21 + (2 - a) * 1.5 : 21.75 + (1.5 - a) * 0.62 }
  tabique(f, Q, -2.9, 2.9, 17.6, 20.5, [-1.35, 1.35].map((c) => ({ c, r: 0.35, y0: 18.6, y1: 20.05 })), k0, 0.9, 'aplanado', { tapas: false, n: detalle ? 6 : 4 })
  tabique(f, Q, -2.9, 2.9, 20.5, ola, [{ c: 0, r: 0.37, y0: 20.55, y1: 21.25 }], k0, 0.9, 'aplanado', { cortes: [-2, -1.5, 0, 1.5, 2], n: detalle ? 6 : 4 })
  for (const s of [1, -1]) f.cara((s > 0 ? [[k0], [k0 + 0.9]] : [[k0 + 0.9], [k0]]).flatMap(([v], i) => (i ? [R(s * 2.9, 17.6, v), R(s * 2.9, 20.5, v)] : [R(s * 2.9, 20.5, v), R(s * 2.9, 17.6, v)])), 'aplanado')
  const linea = [-3.2, -2, -1.5, 0, 1.5, 2, 3.2]
  for (let i = 0; i + 1 < linea.length; i++) { const [a, b] = [linea[i], linea[i + 1]]; perfil(f, Q, [[a, ola(a) - 0.12], [b, ola(b) - 0.12], [b, ola(b) + 0.2], [a, ola(a) + 0.2]], k0 - 0.35, k0 + 1.05, 'cantera') }
  for (const [u, y] of [[-2.5, 21.2], [-1.35, 22.05], [1.35, 22.05], [2.5, 21.2]]) jarron(K + u, k0 + 0.35, y, 1.35)
  f.tubo(R(0, 22.8, k0 + 0.3), R(0, 24.2, k0 + 0.3), 0.035, 'metal', 3)
  const reloj = (M, uc, v) => {
    const d = (r, s, p) => f.cara(Array.from({ length: detalle ? 24 : 12 }, (_, i, t = i / (detalle ? 12 : 6) * Math.PI) => M.at(uc + r * Math.cos(t), 16.1 + r * Math.sin(t), v - s)), p)
    d(1.12, 0.05, 'cantera'); d(0.99, 0.1, 'blanco')
    if (!detalle) return
    const raya = (a, r0, r1, w) => { const [x, y] = [Math.sin(a), Math.cos(a)], g = (r, e) => M.at(uc + r * x + e * y, 16.1 + r * y - e * x, v - 0.14); f.cara([g(r0, w), g(r0, -w), g(r1, -w), g(r1, w)].reverse(), 'sombra') }
    for (let i = 0; i < 12; i++) raya(i * Math.PI / 6, 0.68, 0.88, i % 3 ? 0.03 : 0.055)
    raya(-1.03, -0.12, 0.5, 0.05); raya(-0.5, -0.12, 0.8, 0.035)
  }
  reloj(Q, 0, k0); reloj({ at: (u, y, v) => L.at(K - 2.9 + v, y, k0 + 2 - u) }, 0, 0)
  if (detalle) {
    for (const s of [-1, 1]) { caja(K + s * 2.55 - 0.3, K + s * 2.55 + 0.3, k0 - 0.12, k0, C + 0.4, 20.8, 'aplanado'); caja(K + s * 1.55 - 0.08, K + s * 1.55 + 0.08, k0 - 0.07, k0, C + 0.4, 17.9, 'aplanado'); caja(K + s * 1.35 - 0.65, K + s * 1.35 + 0.65, k0 - 0.3, k0, 18.25, 18.5, 'cantera'); caja(K + s * 1.35 - 0.6, K + s * 1.35 + 0.6, k0 - 0.2, k0, 20.55, 20.7, 'cantera') }
    for (const [u, y] of [[-1.35, 19.1], [1.35, 19.1], [0, 20.8]]) torno(f, Q.pt(u, k0 + 0.4), [[0.25, y], [0.16, y + 0.3], [0.06, y + 0.42]], 6, 'metal')
    perfil(f, Q, [[-1.6, 17.85], [-0.9, 17.95], [0, 18.3], [0.9, 17.95], [1.6, 17.85], [1.6, 18], [0, 18.47], [-1.6, 18]].slice(0, 8), k0 - 0.12, k0, 'cantera')
  }

  // Campanario: tres cuerpos iguales, dos arcos por lado entre columnas, y cupulín.
  const U = 7.75, V = 4, lados = (h) => [(a, b) => [U + a, V - h + b], (a, b) => [U + h - b, V + a], (a, b) => [U - a, V + h - b], (a, b) => [U - h + b, V - a]].map((g) => ({ at: (u, y, v) => L.at(g(u, v)[0], y, g(u, v)[1]), pt: (u, v) => L.pt(...g(u, v)) }))
  const anillo = (h, y) => [[-h, h], [-h, -h], [h, -h], [h, h]].map(([a, b]) => L.at(U + a, y, V + b)).reverse()
  const talud = (h0, y0, h1, y1, p) => piel(f, [anillo(h0, y0).reverse(), anillo(h1, y1).reverse()], p)
  const cuadro = (h, y0, y1, p, t = p) => caja(U - h, U + h, V - h, V + h, y0, y1, p, t)
  for (const [y0, yc, y1, h] of [[C + 0.4, 17.2, 18.9, 2.8], [19.7, 23.7, 25.5, 2.72], [26.3, 30.4, 32.4, 2.62]]) {
    cuadro(h + 0.42, y0, y0 + 0.5, 'aplanado')
    const b = y0 + 0.5, r = 0.62, ys = yc - 1.05, cs = [-0.98, 0.98]
    for (const [i, M] of lados(h).entries()) {
      if (detalle) {
        tabique(f, M, -h, h, b, yc, cs.map((c) => ({ c, r, y0: b, y1: ys })), 0, 0.7, 'aplanado', { tapas: false, n: 5 })
        for (const c of cs) cintaArco(f, M, c, ys, r + 0.02, r + 0.2, -0.07)
        for (const u of [-h + 0.12, -h + 0.72, 0, h - 0.72, h - 0.12]) { const [p] = [M.pt(u, -0.14)]; torno(f, p, [[0.24, b], [0.2, yc - 0.45]], 5, 'aplanado'); torno(f, p, [[0.22, yc - 0.45], [0.34, yc]], 5, 'cantera') }
        if (i !== 2) for (const c of cs) torno(f, M.pt(c, 0.75), [[0.46, ys - 1], [0.36, ys - 0.75], [0.27, ys - 0.2], [0.08, ys - 0.05]], 7, 'metal')
        for (const c of cs) for (const dy of [0.45, 0.85]) f.cara([M.at(c - r, b + dy, 0.05), M.at(c + r, b + dy, 0.05), M.at(c + r, b + dy + 0.06, 0.05), M.at(c - r, b + dy + 0.06, 0.05)], 'metal')
      } else { f.cara([M.at(-h, b, 0), M.at(h, b, 0), M.at(h, yc, 0), M.at(-h, yc, 0)], 'aplanado'); if (i !== 2) for (const c of cs) vano(f, M.pt(-h, 0), M.pt(h, 0), h + c, b, r * 2, ys + r - b, 'sombra', { redondo: true }) }
    }
    cuadro(h + 0.12, yc, y1 - 0.45, 'cantera'); if (detalle) cuadro(h + 0.55, y1 - 0.45, y1 - 0.25, 'cantera'); cuadro(h + 0.72, y1 - 0.25, y1, 'cantera')
    if (detalle) for (const M of lados(h + 0.12)) for (const u of [-h * 0.88, -h * 0.45, 0, h * 0.45, h * 0.88]) { const w = Math.abs(u) === h * 0.45 ? 0.62 : 0.3; perfil(f, M, [[u - w, yc + 0.3], [u + w, yc + 0.3], [u + w, y1 - 0.62], [u - w, y1 - 0.62]], -0.1, 0, w > 0.5 ? 'cantera' : 'aplanado', 'aplanado') }
    if (y1 < 32) talud(h + 0.62, y1, h + 0.32, y1 + 0.8, 'aplanado')
  }
  const t = L.pt(U, V), o8 = Math.PI / 8 - 9 * Math.PI / 180, o4 = Math.PI / 4 - 9 * Math.PI / 180
  torno(f, t, [[2.75, 32.4], [2.7, 34.3]], 8, 'aplanado', o8); torno(f, t, [[2.9, 34.3], [2.9, 34.55], [2.78, 34.9]], 8, 'cantera', o8)
  const gajos = detalle ? 28 : 8, cup = [[2.5, 34.8], [2.42, 35.4], [2.1, 36.4], [1.6, 37.3], [1.15, 37.9]]
  piel(f, cup.map(([r, y]) => Array.from({ length: gajos }, (_, i) => { const a = i / gajos * 2 * Math.PI, q = detalle && i % 2 ? r * 0.965 : r; return [t[0] + q * Math.cos(a), y, t[1] - q * Math.sin(a)] })), 'blanco', (k, i) => (detalle && i % 2 ? 0.8 : 1))
  torno(f, t, [[1.55, 37.8], [1.55, 38.3], [1.2, 38.35]], 4, 'cantera', o4)
  torno(f, t, [[1.12, 38.3], [1.08, 41]], 4, 'aplanado', o4); torno(f, t, [[1.15, 40.7], [1.4, 41.2], [1.45, 41.4], [0.9, 41.5]], 4, 'cantera', o4)
  torno(f, t, [[1.0, 41.45], [0.75, 41.9], [0.4, 42.6], [0.25, 43]], detalle ? 8 : 4, 'aplanado', o4); torno(f, t, [[0.3, 42.95], [0.32, 43.2], [0, 43.4]], 6, 'cantera')
  f.tubo(L.at(U, 43.2, V), L.at(U, 46, V), 0.07, 'metal', 4); f.tubo(L.at(U - 0.65, 45, V), L.at(U + 0.65, 45, V), 0.06, 'metal', 4)
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const [u, v] = [U + a * 2.75, V + b * 2.75]; caja(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 32.4, 32.9, 'cantera'); torno(f, L.pt(u, v), [[0.2, 32.9], [0.14, 33.4], [0.32, 34], [0.2, 34.2], [0.2, 34.5], [0, 35.4]], detalle ? 6 : 4, 'aplanado') }
  if (detalle) {
    for (const M of lados(0.77)) vano(f, M.pt(-0.77, 0), M.pt(0.77, 0), 0.77, 38.5, 0.62, 2, 'sombra', { redondo: true, s: 0.04 })
    for (const M of lados(0.8)) for (const u of [-0.62, 0.62]) torno(f, M.pt(u, -0.03), [[0.14, 38.35], [0.11, 40.4], [0.18, 40.7]], 5, 'aplanado')
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = (w, y, s) => L.at(U + (2.52 + s) * Math.cos(a) - w * Math.sin(a), y, V + (2.52 + s) * Math.sin(a) + w * Math.cos(a)); for (const [r, s, p] of [[0.55, 0.04, 'cantera'], [0.3, 0.09, 'sombra']]) f.cara(Array.from({ length: 10 }, (_, j) => { const b = j / 5 * Math.PI; return q(r * Math.cos(b), 33.35 + r * Math.sin(b), s) }), p) }
  }

  // Portada barroca de dos cuerpos y remate.
  const B = { at: (u, y, v) => L.at(Z + u, y, v), pt: (u, v) => L.pt(Z + u, v) }, cb = (u0, u1, v0, v1, y0, y1, p, tt = p) => caja(Z + u0, Z + u1, v0, v1, y0, y1, p, tt)
  const col = [-4.8, -2.45, 2.45, 4.8]
  if (detalle) {
    tabique(f, B, -5.3, 5.3, -1, 5, [{ c: 0, r: 1.35, y0: 0, y1: 3.2 }, ...[-3.62, 3.62].map((c) => ({ c, r: 0.42, y0: 1.6, y1: 3 }))], -0.9, 0.9, 'aplanado', { n: 8, tapas: false })
    tabique(f, B, -5.3, 5.3, 7, 11, [{ c: 0, r: 0.75, y0: 7.7, y1: 9.7, plano: true }, ...[-3.62, 3.62].map((c) => ({ c, r: 0.42, y0: 7.8, y1: 9 }))], -0.8, 0.8, 'aplanado', { tapas: false })
    for (const s of [-1, 1]) { const q = [B.at(s * 5.3, -1, 0), B.at(s * 5.3, -1, -0.9), B.at(s * 5.3, 11, -0.8), B.at(s * 5.3, 11, 0)]; f.cara(s < 0 ? q : q.reverse(), 'cantera') }
    const w = [B.pt(-5.3, -0.05), B.pt(5.3, -0.05)]
    vano(f, ...w, 5.3, 0, 2.7, 4.55, 'madera', { redondo: true, s: 0 }); vano(f, ...w, 5.3, 0, 1.5, 2.3, 'sombra', { redondo: true, s: 0.04 }); vano(f, ...w, 5.3, 7.7, 1.5, 2, 'vitral', { s: 0 })
    cintaArco(f, B, 0, 3.2, 1.37, 1.65, -1.02); cb(-1.75, -1.35, -1.05, -0.9, 0, 3.2, 'cantera'); cb(1.35, 1.75, -1.05, -0.9, 0, 3.2, 'cantera')
    for (const s of [-1, 1]) {
      const c0 = s * 3.62
      for (const [y, vf, a] of [[1.45, -0.9, 3], [7.65, -0.8, 9]]) { cintaArco(f, B, c0, a, 0.44, 0.66, vf - 0.12); cb(c0 - 0.7, c0 + 0.7, vf - 0.2, vf, y - 0.15, y, 'cantera'); perfil(f, B, [[c0 - 0.85, a + 0.95], [c0 + 0.85, a + 0.95], [c0, a + 1.75]], vf - 0.18, vf, 'cantera'); torno(f, B.pt(c0, vf + 0.45), [[0.25, y], [0.22, y + 0.7], [0.12, y + 1.15], [0.14, y + 1.4], [0, y + 1.55]], 6, y < 3 ? 'cantera' : 'madera') }
      cb(s * 1.35 - 0.2, s * 1.35 + 0.2, -0.95, -0.8, 7.3, 10.6, 'cantera'); cb(s * 1.95 - 0.13, s * 1.95 + 0.13, -0.95, -0.8, 7.3, 10.7, 'cantera'); cb(s * 5.12 - 0.13, s * 5.12 + 0.13, -0.95, -0.8, 7.3, 10.7, 'cantera')
      f.cara(Array.from({ length: 10 }, (_, j) => { const b = j / 5 * Math.PI; return B.at(s * 1.75 + 0.33 * Math.cos(b), 4.45 + 0.45 * Math.sin(b), -1) }), 'cantera')
    }
    perfil(f, B, [[-0.95, 9.75], [0.95, 9.75], [0.7, 10.2], [0, 10.4], [-0.7, 10.2]], -1.05, -0.8, 'cantera'); cb(-0.95, 0.95, -1, -0.8, 7.45, 7.7, 'cantera')
    for (const u of col) { cb(u - 0.5, u + 0.5, -1.75, -0.9, -1, 1.05, 'aplanado', 'cantera'); columna(Z + u, -1.32, 1.05, 5, 0.36, 8); columna(Z + u, -1.2, 7.1, 11, 0.31, 8) }
  } else {
    cb(-5.3, 5.3, -1.2, 0, -1, 11, 'aplanado')
    const [p, q] = [B.pt(-5.3, -1.2), B.pt(5.3, -1.2)]
    vano(f, p, q, 5.3, 0, 2.7, 4.5, 'madera', { redondo: true }); vano(f, p, q, 5.3, 7.7, 1.5, 2, 'vitral'); for (const s of [-3.62, 3.62]) for (const y of [1.6, 7.8]) vano(f, p, q, 5.3 + s, y, 0.9, 1.8, 'cantera')
  }
  // Entablamentos con resaltos sobre cada columna.
  for (const [y0, y1, y2, v] of [[5, 6.1, 7.05, -1.25], [11, 11.9, 12.85, -1.1]]) {
    cb(-5.4, 5.4, v, 0, y0, y1, 'cantera'); cb(-5.7, 5.7, v - 0.35, 0, y1, y1 + 0.28, 'cantera'); cb(-5.35, 5.35, v, 0, y1 + 0.28, y2, 'aplanado')
    if (detalle) {
      for (const u of col) { cb(u - 0.52, u + 0.52, v - 0.55, v, y0, y1, 'cantera'); cb(u - 0.72, u + 0.72, v - 0.8, v, y1, y1 + 0.28, 'cantera'); cb(u - 0.52, u + 0.52, v - 0.5, v, y1 + 0.28, y2, 'cantera') }
      for (const [a, b] of [[-4.2, -3.05], [-1.8, 1.8], [3.05, 4.2]]) cb(a, b, v - 0.08, v, y1 + 0.38, y2 - 0.1, 'cantera')
    }
  }
  // Remate: arco central con nicho entre tableros labrados.
  const m0 = 12.85, ar = (r, dy = 0) => arco(0, 17.15 + dy, r, detalle ? 10 : 6)
  if (detalle) {
    tabique(f, B, -2, 2, m0, (u) => 17.15 + Math.sqrt(Math.max(0, 1.7 ** 2 - Math.min(1.7, Math.abs(u)) ** 2)), [{ c: 0, r: 0.48, y0: 13.9, y1: 15.7 }], -0.55, 0.6, 'aplanado', { cortes: ar(1.7).map((p) => p[0]) })
    vano(f, B.pt(-1, 0), B.pt(1, 0), 1, 13.9, 0.96, 2.3, 'aplanado', { redondo: true, s: 0 }); torno(f, B.pt(0, -0.3), [[0.32, 13.9], [0.26, 14.8], [0.16, 15.3], [0.17, 15.65], [0, 15.85]], 7, 'madera')
    cintaArco(f, B, 0, 15.7, 0.5, 0.75, -0.7); for (const s of [-1, 1]) cb(s * 0.63 - 0.12, s * 0.63 + 0.12, -0.7, -0.55, 13.7, 15.7, 'cantera')
    const [d, g] = [ar(1.62), ar(1.98)]; for (let i = 0; i + 1 < d.length; i++) perfil(f, B, [d[i], g[i], g[i + 1], d[i + 1]], -0.8, 0.15, 'cantera')
    for (const u of [-2.45, 2.45]) columna(Z + u, -0.85, m0, 17, 0.27, 8)
  } else perfil(f, B, [[-2, m0], [2, m0], ...ar(2)], -0.55, 0.05, 'aplanado', 'cantera')
  for (const s of [-1, 1]) {
    const esp = (p) => (s > 0 ? p : p.map(([u, y]) => [-u, y]).reverse())
    cb(s * 2.45 - 0.45, s * 2.45 + 0.45, -1.1, 0.05, 17, 17.45, 'cantera'); jarron(Z + s * 2.45, -0.5, 17.45, 1.5)
    perfil(f, B, esp([[2, m0], [5.3, m0], [5.3, 14.3], [4.9, 15.6], [4, 16.3], [2, 16.6]]), -0.5, 0.05, 'cantera'); perfil(f, B, esp([[1.2, m0], [2.1, m0], [2.1, 17], [1.2, 17]]), -0.6, 0.02, 'cantera')
    if (detalle) cb(s * 4.1 - 0.35, s * 4.1 + 0.35, -0.7, 0.05, 16.2, 16.6, 'cantera'); if (detalle) jarron(Z + s * 4.1, -0.35, 16.6, 1.3)
    // Follaje labrado: pequeños realces repartidos sobre los tableros.
    if (detalle) for (let i = 0; i < 24; i++) {
      const u = s * (2.95 + (i * 0.618 % 1) * 2), y = 13.15 + (i * 0.7549 % 1) * (Math.abs(u) > 4.4 ? 1.6 : 2.7), w = 0.17 + 0.05 * (i % 3), q = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => B.at(u + (a + b) * 0.7, y + (b - a) * 0.7, -0.5)), pico = B.at(u, y, -0.63)
      for (let j = 0; j < 4; j++) f.cara([q[j], q[(j + 1) % 4], pico], 'cantera', 1 + 0.18 * (i % 4))
    }
  }
  cb(-0.3, 0.3, -0.4, 0.1, 18.8, 19.2, 'cantera'); cb(-0.14, 0.14, -0.28, 0, 19.2, 20.9, 'blanco'); cb(-0.55, 0.55, -0.28, 0, 20, 20.28, 'blanco')

  // Barda del atrio: pilares con jarrón, reja y portón frente a la portada.
  const F = -14.5, pil = [-16.2, -12.8, -9.3, -5.8, -2.3, 1.9, 5.4, 8.9, 12.4, 15.9, 19.4, 22.9], norte = [-9.5, -4.5, 0.5, 5.5, 10.5, 15.5, 20.5, 25.5]
  const pilar = (u, v) => { caja(u - 0.36, u + 0.36, v - 0.36, v + 0.36, -1, 2.75, 'aplanado'); if (detalle) { caja(u - 0.46, u + 0.46, v - 0.46, v + 0.46, 2.75, 2.95, 'cantera'); jarron(u, v, 2.95, 1.05, 'aplanado', 4) } }
  const reja = (a, b, alto = 2.5) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (s, y) => L.at(a[0] + d[0] * s, y, a[1] + d[1] * s), dos = (s0, s1, y0, y1) => { const p = [q(s0, y0), q(s1, y0), q(s1, y1), q(s0, y1)]; f.cara(p, 'metal'); f.cara([...p].reverse(), 'metal') }
    for (const y of [0.75, alto - 0.35]) dos(0.36, l - 0.36, y, y + 0.07)
    for (let s = 0.62; s < l - 0.4; s += 0.66) dos(s - 0.03, s + 0.03, 0.45, alto)
  }
  pil.forEach((u, i) => { if (detalle || i % 2 === 0) pilar(u, F); const w = pil[i + 1]; if (w === undefined || w === 1.9) return; caja(u, w, F - 0.2, F + 0.2, -1, 0.45, 'aplanado'); if (detalle) reja([u, F], [w, F]) })
  norte.forEach((v, i) => { if (detalle || i % 2) pilar(-16.2, v); const w = i ? norte[i - 1] : F; caja(-16.4, -16, w, v, -1, 0.45, 'aplanado'); if (detalle) reja([-16.2, v], [-16.2, w]) })
  return f
}

/** Arco moldurado (archivolta) al frente de un hueco. */
function cintaArco(f, L, c, y, r0, r1, v) {
  const a = arco(c, y, r0, 6), b = arco(c, y, r1, 6)
  for (let i = 0; i < 6; i++) f.cara([a[i], b[i], b[i + 1], a[i + 1]].map(([u, h]) => L.at(u, h, v)), 'cantera')
}
