// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, parabola, perfil, piel, tapa, torno } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#cfc5a9'], 'concreto-claro': [1, '#ece8dd'], piedra: [2, '#8d8069'], sombra: [3, '#3d3832'], vitral: [4, '#c9a370'], metal: [5, '#4a4a46'], vidrio: [6, '#5c6f78'], 'concreto-gris': [7, '#c4bba8'] }
export const ficha = {
  name: 'Basílica de la Purísima', center: [-100.32633, 25.66973], height_m: 46,
  height_source: 'https://www.archdaily.com/992548/architecture-classics-la-purisima-church-in-monterrey-enrique-de-la-mora-y-palomar',
  visor: { categoria: 'Iglesias', alias: ['Iglesia de la Purísima'], quita: [[-6, 0, 22], [18, -1, 13], [25.8, -16.6, 5]], vista: { zoom: 17.8, rumbo: 315, inclinacion: 62 } },
}
const G = -83, S = Math.sin(G * Math.PI / 180), C = Math.cos(G * Math.PI / 180)
const EN = (u, v) => [30 + u * C + v * S, -4.3 + v * C - u * S] // del sistema de la nave a [este, norte]

/** Cara orientada para que se vea desde el lado contrario al punto `o`. */
function mira(f, p, o, panel, tinte) {
  const r = (i, k) => p[i][k] - p[0][k], n = [r(1, 1) * r(2, 2) - r(1, 2) * r(2, 1), r(1, 2) * r(2, 0) - r(1, 0) * r(2, 2), r(1, 0) * r(2, 1) - r(1, 1) * r(2, 0)]
  f.cara(n[0] * (p[0][0] - o[0]) + n[1] * (p[0][1] - o[1]) + n[2] * (p[0][2] - o[2]) >= 0 ? p : [...p].reverse(), panel, tinte)
}
/** Cascarón parabólico entre v0 (boca) y v1; `hueco` metros de la boca se ven también por dentro. */
function boveda(f, L, ancho, alto, v0, v1, n, { g = 0.5, hueco = 0, fuera = 'concreto', dos = false } = {}) {
  const a = parabola(0, ancho, alto, n), b = parabola(0, ancho - g * 2, alto - g, n)
  for (let i = 0; i < n; i++) {
    const q = (c, v) => [L.at(...c[i], v), L.at(...c[i + 1], v)], eje = (v) => L.at(0, alto * 0.3, v), tubo = (c, x, y) => { const [p, r] = q(c, x), [s, t] = q(c, y); return [p, r, t, s] }
    mira(f, tubo(a, v0, v1), eje((v0 + v1) / 2), fuera)
    const canto = (v, o) => { const [p, r] = q(a, v), [s, t] = q(b, v); mira(f, [p, r, t, s], L.at(0, 0, o), 'concreto-claro') }
    canto(v0, v1); if (dos) canto(v1, v0)
    const piso = (x, y) => { const m = tubo(b, x, y), c = m.reduce((z, p) => z.map((w, k) => w + p[k] / 4), [0, 0, 0]), e = eje((x + y) / 2); mira(f, m, c.map((w, k) => 2 * w - e[k]), 'concreto-claro', 0.92) }
    if (hueco) { piso(v0, v0 + hueco); if (dos) piso(v1 - hueco, v1) }
  }
}
/** Santo de túnica, de pie. */
const santo = (f, c, y, h, panel) => torno(f, c, [[0.15, 0], [0.17, 0.45], [0.2, 0.74], [0.07, 0.82], [0.1, 0.9], [0, 1]].map(([r, k]) => [r * h * 0.85, y + k * h]), 6, panel)

export function construir(detalle) {
  const f = new Forma(PANELES), n = detalle ? 32 : 12, L = lugar(30, -4.3, G) // la fachada mira al oriente, a la plaza
  const W = 17, H = 20.5, medio = (y, g = 0.5) => (W / 2 - g) * Math.sqrt(Math.max(0, 1 - y / (H - g)))
  const caja = (M, u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)

  // Nave y crucero: dos cascarones de concreto que se cruzan.
  boveda(f, L, W, H, 0, 50, n, { hueco: 5.4 })
  const X = lugar(-10, -21.7, 7); boveda(f, X, 14.6, 19.6, 0, 45.2, n, { hueco: 1.4, dos: true })
  for (const [v, s] of [[1.4, 1], [43.8, -1]]) {
    perfil(f, X, parabola(0, 13.6, 19.1, n), v, v + 0.2, 'vidrio')
    if (detalle) { for (const u of [-3.6, 0, 3.6]) caja(X, u - 0.15, u + 0.15, v - (s > 0 ? 0.25 : 0), v + (s > 0 ? 0.2 : 0.45), 0, 19.1 * (1 - (u / 6.8) ** 2) - 0.2, 'concreto-gris'); for (const y of [4, 8, 12]) { const m = 6.8 * Math.sqrt(1 - y / 19.1) - 0.1; caja(X, -m, m, v - (s > 0 ? 0.25 : 0), v + (s > 0 ? 0.2 : 0.45), y, y + 0.3, 'concreto-gris') } }
  }
  // Remate poniente: franja de vitral y ábside ovoide.
  perfil(f, L, parabola(0, 16, 20, n), 49.6, 49.9, 'vitral')
  const m = detalle ? 6 : 3
  for (let k = 0; k < m; k++) {
    const an = [k / m, (k + 1) / m].map((t) => parabola(0, 13 * Math.sqrt(1 - t * t) + 0.01, 16.5 * Math.sqrt(1 - t * t) + 0.01, n / 2).map(([u, y]) => L.at(u, y, 49.8 + 4.3 * t)))
    for (let i = 0; i < n / 2; i++) mira(f, [an[0][i], an[0][i + 1], an[1][i + 1], an[1][i]], L.at(0, 4, 49), 'concreto')
  }

  // Ocho capillas laterales, con muro de piedra bajo arcos parabólicos.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const v = 8 + i * 6.1, E = lugar(...EN(s * 11.4, v), G - s * 90)
    boveda(f, E, 6.1, 11, 0, 6, detalle ? 16 : 6, { g: 0.34, hueco: 0.9 })
    perfil(f, E, parabola(0, 5.5, 10.6, detalle ? 16 : 6), 0.8, 0.95, detalle ? 'sombra' : 'piedra')
    if (!detalle) continue
    perfil(f, E, parabola(0, 4.9, 10, 14), 0.6, 0.8, 'piedra')
    if (i < 3) { const u = s > 0 ? -3.05 : 3.05; caja(E, u - 0.3, u + 0.3, -0.35, 0.25, 0, 1.6, 'concreto-claro'); santo(f, E.pt(u, -0.1), 1.6, 2.6, 'concreto-claro') }
  }

  // Fachada: gradas, puertas, repisa de los apóstoles, retícula de ónix y Cristo.
  for (let i = 0; i < (detalle ? 4 : 1); i++) caja(L, -9.6 + i * 0.5, 9.6 - i * 0.5, -3.2 + i * 0.55, detalle ? -1 : 0, -1, 0.15 + i * 0.15, 'concreto-gris')
  caja(L, -7.9, 7.9, -1, 5.4, -1, 0.6, 'concreto-gris')
  perfil(f, L, parabola(0, W - 1, H - 0.5, n), 5, 5.2, 'vitral')
  const y1 = 3.8, b = medio(y1)
  if (detalle) {
    for (const [u, g, s] of [[-3.3, 0.24, 0.45], [3.3, 0.24, 0.45], [-1.65, 0.1, 0.2], [1.65, 0.1, 0.2], [-4.95, 0.1, 0.2], [4.95, 0.1, 0.2]]) caja(L, u - g, u + g, 5 - s, 5, 0.6, (H - 0.5) * (1 - (u / 8) ** 2) - 0.25, 'concreto-gris')
    for (let y = 7.9; y < 18; y += 1.95) { const w = medio(y) - 0.05; caja(L, -w, w, 4.72, 5, y, y + 0.26, 'concreto-gris') }
    caja(L, -b, b, 4.8, 5, y1, 6, 'concreto-claro') // muro liso detrás de los apóstoles
    for (let i = 0; i < 12; i++) { const u = (i - 5.5) * 1.03 + (i > 5 ? 0.18 : -0.18); santo(f, L.pt(u, 4.05), y1 + 0.3, 2.35, 'metal') }
  }
  caja(L, -b, b, 3.5, 5, y1, y1 + 0.3, 'concreto-claro')
  caja(L, -0.4, 0.4, 4.1, 5, 0.6, H - 1.2, 'concreto-gris')
  caja(L, -5.2, 5.2, 3.7, 5, 11.9, 12.6, 'concreto-claro')
  for (const [u0, u1, p] of [[-6.9, -5.2, 'metal'], [0.6, 3.05, 'vidrio'], [3.6, 6.9, 'metal']]) caja(L, u0, u1, 4.75, 5, 0.6, y1, p)
  // Cristo de bronce frente a la cruz de concreto.
  const q = (u, y) => L.at(u, y, 3.6)
  f.tubo(q(0, 7.6), q(0, 10.2), 0.24, 'metal', 5); f.tubo(q(0, 10.2), q(0, 12.4), 0.36, 'metal', 5)
  for (const s of [-1, 1]) f.tubo(q(s * 0.25, 12.1), q(s * 2.4, 12.85), 0.15, 'metal', 4)
  if (detalle) torno(f, L.pt(0, 3.6), [[0.16, 12.4], [0.32, 12.9], [0.26, 13.4], [0, 13.6]], 6, 'metal')

  // Campanario exento de piedra: aspilleras, celosía de concreto en el canto poniente y cruz.
  const T = lugar(25.8, -16.6, G), k = (y) => 1.07 - 0.14 * y / 43, U = 2.95, V = 3.5
  const cuerpo = (v0, v1, y0, y1) => {
    const an = [y0, y1].map((y) => [[-U, v0], [U, v0], [U, v1], [-U, v1]].map(([u, v]) => T.at(u * k(y), y, v * k(y))))
    piel(f, an, 'piedra'); tapa(f, an[1].map(([x, , z]) => [x, z]), y1, 'piedra'); if (y0 > 0) f.cara([...an[0]].reverse(), 'piedra', 0.6)
  }
  cuerpo(-V, 1.4, -1, 43); cuerpo(1.4, V, -1, 34.8); cuerpo(1.4, V, 40.9, 43)
  const paso = detalle ? 0.72 : 1.5
  for (let y = 35.1; y < 40.8; y += paso) caja(T, -U - 0.25, U + 0.25, 1.3, V + 0.35, y, y + (detalle ? 0.17 : 0.5), 'concreto-claro')
  if (detalle) {
    const ranura = (p, y) => mira(f, [[-0.1, y], [0.1, y], [0.1, y + 1.3], [-0.1, y + 1.3]].map(([d, h]) => { const [u, v] = p(d); return T.at(u * k(h), h, v * k(h)) }), T.at(0, y, 0), 'sombra')
    for (let i = 0; i < 10; i++) { for (const s of [-1, 1]) { ranura((d) => [s * (U + 0.05), -1.9 + d], 6 + i * 3.5); if (i < 8) ranura((d) => [s * (U + 0.05), 1.6 + d], 4.3 + i * 3.7) } if (i < 9) ranura((d) => [0.5 + d, -V - 0.05], 5 + i * 3.6) }
    torno(f, T.pt(0, -4), [[0, 37.6], [0.5, 38], [0, 38.5]], 6, 'metal'); santo(f, T.pt(0, -3.95), 38.3, 3.9, 'metal'); for (const u of [-1, 1]) f.tubo(T.at(u * 0.5, 41, -4), T.at(u * 1, 39.9, -4.5), 0.16, 'metal', 4)
  }
  caja(T, -0.3, 0.3, 2.1, 2.8, 42.9, 46, 'concreto-claro'); caja(T, -1.25, 1.25, 2.1, 2.8, 44.4, 45.1, 'concreto-claro')
  return f
}
