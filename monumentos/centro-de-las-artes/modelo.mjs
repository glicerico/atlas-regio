// SPDX-License-Identifier: GPL-3.0-or-later
// Dos naves gemelas de ladrillo, frente a frente: la I (Cineteca y Fototeca) mira al oriente y la II al poniente.
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#b06046'], lamina: [1, '#a36d53'], madera: [2, '#9c8463'], ventana: [3, '#5b6972'], metal: [4, '#4c4f4c'], vidrio: [5, '#3c474b'], 'ladrillo-claro': [6, '#ba6b4e'], 'vidrio-claro': [7, '#8f9ea4'] }
export const ficha = {
  name: 'Centro de las Artes', center: [-100.28395, 25.67765], height_m: 18.3, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Cineteca Nuevo León', 'Fototeca Nuevo León', 'Centro de las Artes CONARTE'], estimada: true, quita: [[-43.6, 11.9, 28], [50.3, -16.7, 27]], vista: { zoom: 17.7, rumbo: 238, inclinacion: 64 } },
}
// Alturas de la sección: alero y arranque de las naves laterales, alero y cumbrera de la central.
const Y = { a0: 7.6, a1: 11.2, c0: 13.9, c1: 18 }, VUELO = 1

/** Ventana de arco rebajado con marco de madera, parteluz y repisa. */
function ventana(f, L, u, y, a, h, v, fina) {
  const forma = (m, s) => { const r = a / 2 - m, b = 0.13 * a * r / (a / 2), t = y + h - m; return [[u - r, y + m], [u + r, y + m], ...(fina ? [1, 0.5, 0, -0.5, -1] : [1, -1]).map((k) => [u + k * r, t - (fina ? k * k : 0.5) * b])].map(([p, q]) => L.at(p, q, v - s)) }
  if (fina) {
    f.cara(forma(0, 0.05), 'madera'); f.cara(forma(0.16, 0.09), 'ventana')
    const c = (u0, u1, y0, y1) => f.cara([L.at(u0, y0, v - 0.13), L.at(u1, y0, v - 0.13), L.at(u1, y1, v - 0.13), L.at(u0, y1, v - 0.13)], 'madera')
    if (a > 1.9) c(u - 0.12, u + 0.12, y + 0.1, y + h - 0.12); else c(u - a / 2 + 0.1, u + a / 2 - 0.1, y + h * 0.5 - 0.06, y + h * 0.5 + 0.06)
    f.cara([L.at(u - a / 2 - 0.15, y - 0.2, v - 0.24), L.at(u + a / 2 + 0.15, y - 0.2, v - 0.24), L.at(u + a / 2 + 0.15, y, v - 0.24), L.at(u - a / 2 - 0.15, y, v - 0.24)], 'ladrillo-claro')
    f.cara([L.at(u - a / 2 - 0.15, y, v - 0.24), L.at(u + a / 2 + 0.15, y, v - 0.24), L.at(u + a / 2 + 0.15, y, v), L.at(u - a / 2 - 0.15, y, v)], 'ladrillo-claro')
  } else f.cara(forma(0, 0.08), 'ventana')
}

/** Capa de muro entre v0 (al frente) y v1 con el borde de abajo quebrado: cortes [[u, abajo, arriba]...]. */
function capa(f, L, v0, v1, cortes, panel) {
  for (let i = 0; i + 1 < cortes.length; i++) {
    const [a, y0, t0] = cortes[i], [b, y1, t1] = cortes[i + 1]
    if (Math.abs(b - a) < 1e-6) { // canto vertical
      const [m, n] = [Math.min(y0, y1), Math.max(y0, y1)], q = [L.at(a, m, v0), L.at(a, m, v1), L.at(a, n, v1), L.at(a, n, v0)]
      f.cara(y1 > y0 ? q : q.reverse(), panel, 0.9); continue
    }
    f.cara([L.at(a, y0, v0), L.at(b, y1, v0), L.at(b, t1, v0), L.at(a, t0, v0)], panel)
    if (y0 > 0 || y1 > 0) f.cara([L.at(a, y0, v1), L.at(b, y1, v1), L.at(b, y1, v0), L.at(a, y0, v0)], panel, 0.7)
  }
}

/** Puerta de madera de medio punto. */
function porton(f, L, u, v, a, h) {
  const r = a / 2, n = 8, g = (k, s) => [[u - r * k, 0], [u + r * k, 0], ...Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return [u + r * k * Math.cos(t), h - r + r * k * Math.sin(t)] })].map(([p, q]) => L.at(p, q, v - s))
  f.cara(g(1.16, 0.05), 'ladrillo-claro'); f.cara(g(1, 0.09), 'madera')
  f.cara([L.at(u - 0.05, 0, v - 0.12), L.at(u + 0.05, 0, v - 0.12), L.at(u + 0.05, h - 0.3, v - 0.12), L.at(u - 0.05, h - 0.3, v - 0.12)], 'metal')
}

function nave(f, L, W, D, detalle) {
  const w = W / 2, c = W * 0.202, { a0, a1, c0, c1 } = Y
  const yc = (u) => c1 - (c1 - c0) * Math.abs(u) / c, ya = (u) => a1 - (a1 - a0) * (Math.abs(u) - c) / (w - c), R = 0.55 // R: fondo de los arcos
  // Cuerpos: nave central alta y dos laterales bajas.
  perfil(f, L, [[-c, -1], [c, -1], [c, c0], [0, c1], [-c, c0]], R, D - 0.3, 'ladrillo')
  for (const s of [-1, 1]) {
    perfil(f, L, [[s * c, -1], [s * w, -1], [s * w, a0], [s * c, a1]], R - 0.25, D - 0.3, 'ladrillo')
    // Frente de la nave lateral: pilastras y cornisa escalonada bajo el techo.
    const o = (u) => s * u, e = 1.15, lad = [[c + 0.9, -1], [c + 0.9, ya(c + 0.9) - 1.5], [w - e, ya(w - e) - 1.5], [w - e, -1]]
    const k = [[c, -1], lad[0], lad[1], lad[2], lad[3], [w, -1]].map(([u, y]) => [o(u), y, ya(u)])
    capa(f, L, -0.05, R - 0.25, s > 0 ? k : k.reverse(), 'ladrillo')
    if (detalle) {
      const b = [[c + 0.9, 0], [w - e, 0]].map(([u]) => [o(u), ya(u) - 1.95, ya(u) - 1.5]); capa(f, L, 0.12, R - 0.25, s > 0 ? b : b.reverse(), 'ladrillo-claro')
    }
    // Techos con vuelo, y vidriera corrida entre los dos niveles.
    const m = (a1 - a0) / (w - c), n = (c1 - c0) / c, g = 0.32
    perfil(f, L, [[s * (c - 0.1), a1], [s * (w + VUELO), a0 - m * VUELO], [s * (w + VUELO), a0 - m * VUELO + g], [s * (c - 0.1), a1 + g]], -0.9, D + 0.6, 'lamina')
    perfil(f, L, [[0, c1], [s * (c + VUELO), c0 - n * VUELO], [s * (c + VUELO), c0 - n * VUELO + g], [0, c1 + 0.3]], -0.9, D + 0.6, 'lamina')
    const lado = (v, y) => L.at(s * (c + 0.08), y, v), q = [lado(1.2, a1 + 0.6), lado(D - 1.2, a1 + 0.6), lado(D - 1.2, c0 - 0.35), lado(1.2, c0 - 0.35)]
    f.cara(s > 0 ? q : q.reverse(), 'vidrio-claro')
    if (detalle) for (let i = 0; i <= 16; i++) { const v = 1.2 + (D - 2.4) * i / 16, z = [L.at(s * (c + 0.16), a1 + 0.4, v - 0.15), L.at(s * (c + 0.16), a1 + 0.4, v + 0.15), L.at(s * (c + 0.16), c0 - 0.3, v + 0.15), L.at(s * (c + 0.16), c0 - 0.3, v - 0.15)]; f.cara(s > 0 ? z : z.reverse(), 'madera') }
    // Costado largo: pilastras y dos filas de ventanas por tramo.
    const giro = L.lado(s, w, D), N = 16, t = D / N
    for (let i = 0; i < N; i++) {
      const u = -D / 2 + t * (i + 0.5)
      if (detalle) {
        ventana(f, giro, u, 1.25, 1.9, 2.5, 0, true); ventana(f, giro, u, 4.9, 1.7, 2, 0, true)
        const x = u - t / 2, [A, B] = [i ? x - 0.45 : x, x + 0.45], p = (uu, y, v) => giro.at(uu, y, v)
        f.cara([p(A, -1, -0.35), p(B, -1, -0.35), p(B, a0, -0.35), p(A, a0, -0.35)], 'ladrillo'); f.cara([p(B, -1, -0.35), p(B, -1, 0), p(B, a0, 0), p(B, a0, -0.35)], 'ladrillo', 0.9); f.cara([p(A, -1, 0), p(A, -1, -0.35), p(A, a0, -0.35), p(A, a0, 0)], 'ladrillo', 0.9)
        if (i) f.tubo(p(x, a0 - 1.5, -0.3), p(x, a0 - m * 0.7, -0.85), 0.07, 'madera', 3)
      } else if (i % 2) { ventana(f, giro, u - t / 2, 1.25, 3.4, 2.5, 0, false); ventana(f, giro, u - t / 2, 4.9, 3, 2, 0, false) }
    }
  }
  // Frente central: pilastras y tres arcos ciegos; encima, el hastial con su cornisa escalonada.
  const cort = [], ar = (c - 0.75) / 3 - 0.32, ej = [-1, 0, 1].map((i) => i * (2 * ar + 0.64)), n = detalle ? 10 : 4, banda = (u) => yc(u) - 1.55
  cort.push([-c, -1, banda(-c)])
  for (const x of ej) { cort.push([x - ar, -1, banda(x - ar)]); for (let i = 0; i <= n; i++) { const t = Math.PI * (1 - i / n), u = x + ar * Math.cos(t); cort.push([u, 12.6 - ar + ar * Math.sin(t), banda(u)]) } cort.push([x + ar, -1, banda(x + ar)]) }
  cort.push([c, -1, banda(c)]); capa(f, L, 0.12, R, cort, 'ladrillo')
  capa(f, L, -0.05, 0.12, [[-c, -1, yc(c)], [-c + 0.7, -1, yc(c - 0.7)], [-c + 0.7, banda(c - 0.7), yc(c - 0.7)], [0, banda(0), yc(0)], [c - 0.7, banda(c - 0.7), yc(c - 0.7)], [c - 0.7, -1, yc(c - 0.7)], [c, -1, yc(c)]], 'ladrillo')
  if (detalle) capa(f, L, 0.03, 0.12, [[-c + 0.7, banda(c - 0.7) - 0.4, banda(c - 0.7)], [0, banda(0) - 0.4, banda(0)], [c - 0.7, banda(c - 0.7) - 0.4, banda(c - 0.7)]], 'ladrillo-claro')
  for (const x of ej) ventana(f, L, x, 9.1, 2.1, 1.75, R, detalle)
  for (const s of [-1, 1]) {
    for (const y of [1.4, 4.9]) ventana(f, L, s * ej[2], y, 2.3, 1.75, R, detalle)
    const m = (c + 0.9 + w - 1.15) / 2, d = (w - c - 2.05) * 0.33
    for (const i of [-1, 0, 1]) { ventana(f, L, s * m + i * d, 4.7, 1.4, 1.95, R - 0.25, detalle); if (i) ventana(f, L, s * m + i * d, 1.3, 1.4, 1.95, R - 0.25, detalle) }
    if (detalle) porton(f, L, s * m, R - 0.25, 2.7, 3.7); else f.cara([L.at(s * m - 1.3, 0, 0.2), L.at(s * m + 1.3, 0, 0.2), L.at(s * m + 1.3, 3.3, 0.2), L.at(s * m - 1.3, 3.3, 0.2)], 'madera')
  }
  // Acceso: caja de vidrio con marquesina de lámina oscura.
  const p = (u0, u1, y0, y1, v0, v1, k) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, k)
  p(-2.45, 2.45, -1, 4.6, -2.1, R, 'vidrio')
  const an = (u, v, y) => L.pl(-u, u, v, R).map(([x, z]) => [x, y, z]), r0 = an(2.75, -2.3, 4.4), r1 = an(3.3, -3, 5), r2 = an(3.3, -3, 7)
  for (const [a, b] of [[r0, r1], [r1, r2]]) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.cara([a[i], a[j], b[j], b[i]], 'metal') }
  f.cara(r2, 'metal'); f.cara([...r0].reverse(), 'metal', 0.7)
  if (detalle) {
    p(-3.45, 3.45, 7, 7.18, -3.15, R, 'metal'); p(-2.55, 2.55, 2.45, 2.7, -2.2, -2, 'metal')
    for (const u of [-2.45, -1.15, 1.15, 2.45]) p(u - 0.08, u + 0.08, 0, 4.4, -2.22, -2.05, 'metal')
    for (const u of [-2.2, -1.1, 0, 1.1, 2.2]) p(u - 0.05, u + 0.05, 5, 7, -3.08, -3, 'metal')
  }
  // Fachada de atrás, con el mismo perfil escalonado.
  const T = L.lado(0, w, D)
  for (const x of [-c * 0.6, 0, c * 0.6]) for (const y of [1.4, 4.9, 9.1]) ventana(f, T, x, y, 2.1, 1.8, 0, detalle)
  for (const s of [-1, 1]) for (const i of [-1, 0, 1]) for (const y of [1.3, 4.7]) ventana(f, T, s * (c + w) / 2 + i * 3, y, 1.4, 1.95, 0, detalle)
}

export function construir(detalle) {
  const f = new Forma(PANELES)
  const sitio = (e, n, g) => {
    const L = lugar(e, n, g), s = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180), en = (u, v) => [e + u * c + v * s, n + v * c - u * s]
    // Costados (s = 1 derecha, -1 izquierda) y espalda, como frentes propios.
    L.lado = (k, w, D) => (k ? lugar(...en(k * w, D / 2), g - k * 90) : lugar(...en(0, D - 0.3), g + 180))
    return L
  }
  nave(f, sitio(-9.9, 0.6, -71.4), 38.6, 71.2, detalle)
  nave(f, sitio(17.05, -5.35, 108.8), 36.5, 70.4, detalle)
  return f
}
