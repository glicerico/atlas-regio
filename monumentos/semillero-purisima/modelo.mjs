// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#bcbdbc'], 'vidrio-verde': [1, '#587a66'], vidrio: [2, '#45535c'], madera: [3, '#7d5644'], blanco: [4, '#e2e3e0'], lamina: [5, '#82904f'], azotea: [6, '#c3c2bd'], sombra: [7, '#3d4347'] }
const H = 110, G = 9.3 // el frente angosto mira al sur, a Padre Mier y la plaza de La Purísima
export const ficha = {
  name: 'Semillero Purísima', center: [-100.32511, 25.67063], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/semillero-purisima/39672',
  visor: { nota: 'Los acabados siguen las imágenes del desarrollador.', categoria: 'Torres', lista: false, iluminado: false, quita: [[-12, -10, 18]], vista: { zoom: 17, rumbo: 38, inclinacion: 66 } },
}
const U = 13, V = 18.1, B = 23, T = 103.4, PISOS = 27 // medios lados de la torre, basamento, pretil y pisos de departamentos
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(663), L = lugar(0.1, 0.05, G)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Caras de la torre: M mira de frente a cada costado; `a` va de izquierda a derecha y `s` hacia afuera del muro.
  const cara = (k) => { const M = lugar(0.1, 0.05, G + 90 * k), w = k % 2 ? V : U, d = k % 2 ? U : V; return {
    w, pano: (a0, a1, y0, y1, p, s = 0, t = 1) => f.cara([M.at(a0, y0, -d - s), M.at(a1, y0, -d - s), M.at(a1, y1, -d - s), M.at(a0, y1, -d - s)], p, t),
    losa: (a0, a1, s, y0, y1, p) => { const q = (a, y, v) => M.at(a, y, -d - v); f.cara([q(a0, y0, s), q(a1, y0, s), q(a1, y1, s), q(a0, y1, s)], p); f.cara([q(a0, y1, s), q(a1, y1, s), q(a1, y1, 0), q(a0, y1, 0)], p); f.cara([q(a0, y0, 0), q(a1, y0, 0), q(a1, y0, s), q(a0, y0, s)], p, 0.6) },
    caja: (a0, a1, s0, s1, y0, y1, p, t = p) => f.prisma(M.pl(a0, a1, -d - s1, -d - s0), y0, y1, p, t) } }
  const h = (T - 0.8 - B) / PISOS, n = detalle ? PISOS : 6, hn = (T - 0.8 - B) / n

  /** Columna de balcones remetidos: fondo de cristal y persiana de madera, con losa y pretil en cada piso. */
  const balcones = (c, a0, a1, y0 = B, persiana = 0.45) => {
    c.pano(a0, a1, y0, T - 0.8, 'vidrio', 0.02); c.pano(a1 - (a1 - a0) * persiana, a1, y0, T - 0.8, 'madera', 0.05)
    for (let k = 0; k < n; k++) { const y = B + k * hn; if (y < y0 - 0.1) continue; if (detalle) c.losa(a0, a1, 0.9, y - 0.15, y + 0.2, 'blanco'); else c.pano(a0, a1, y - 0.4, y + 0.5, 'blanco', 0.5) }
  }
  const ranura = (c, a, ancho = 0.8) => { // ventanas angostas, una por piso
    if (!detalle) return c.pano(a - ancho / 2, a + ancho / 2, B, T - 1, 'vidrio', 0.05)
    for (let k = 0; k < PISOS; k++) c.pano(a - ancho / 2, a + ancho / 2, B + k * h + 0.5, B + (k + 1) * h - 0.35, 'vidrio', 0.05)
  }

  // Cuerpo de la torre.
  caja(-U, U, -V, V, -1, T - 0.8, 'concreto', 'azotea')
  for (const [u0, u1, v0, v1] of [[-U, U, -V, -V + 0.4], [-U, U, V - 0.4, V], [-U, -U + 0.4, -V, V], [U - 0.4, U, -V, V]]) caja(u0, u1, v0, v1, T - 0.8, T)
  // Sur: una terraza ancha al poniente y tres columnas de balcones entre pilastras.
  const s = cara(0)
  balcones(s, -12.2, -6.4, B, 0.25)
  for (const a of [-3.4, 2.4, 8]) { balcones(s, a, a + 2.9); ranura(s, a - 1.5) }
  for (const a of detalle ? [-6.3, -3.9, 0, 2, 5.8, 7.6, 11.6] : [-6.3, 0, 5.8]) detalle ? s.caja(a - 0.35, a + 0.35, 0, 0.9, B, T, 'concreto') : s.pano(a - 0.5, a + 0.5, B, T, 'concreto', 0.8)
  // Poniente: páneles verdes con retícula clara cada dos pisos y dos columnas de balcones.
  const w = cara(1) // de izquierda (norte) a derecha (sur)
  const verdes = [[-17.6, -9.4], [-8.8, -0.6], [3.4, 11.4]]
  for (const [a0, a1] of verdes) {
    const m = detalle ? 14 : 1
    for (let k = 0; k < m; k++) w.pano(a0, a1, B + (T - 0.8 - B) * k / m, B + (T - 0.8 - B) * (k + 1) / m, 'vidrio-verde', 0.06, 0.88 + 0.26 * r())
    if (detalle) for (const t of [0.3, 0.72]) { const a = a0 + (a1 - a0) * t; w.pano(a - 0.35, a + 0.35, B, T - 0.8, 'vidrio', 0.1) }
  }
  balcones(w, -0.2, 3, B, 0.6); balcones(w, 11.8, 15, B, 0.6)
  for (let k = 0; k <= n / (detalle ? 2 : 1); k++) { const y = B + k * hn * (detalle ? 2 : 1); w.pano(-V, 11.6, y - 0.22, y + 0.22, 'blanco', detalle ? 0.95 : 0.6) }
  // Norte: balcones de madera y ventanas entre pilastras claras.
  const o = cara(2)
  for (const a of [-11.8, -6, -0.2, 5.6]) { balcones(o, a, a + 2.8, B, 0.6); ranura(o, a + 4.2, 1.1) }
  for (const a of detalle ? [-12.4, -8.6, -6.6, -2.8, -0.8, 3, 5, 8.8, 12.4] : [-6.6, -0.8, 5]) detalle ? o.caja(a - 0.25, a + 0.25, 0, 0.9, B, T, 'blanco') : o.pano(a - 0.5, a + 0.5, B, T, 'blanco', 0.8)
  // Oriente: muro de concreto casi ciego.
  const e = cara(3)
  for (const a of [-14.8, -5, 14.4]) ranura(e, a, 1.3)
  // Jardineras voladas en la esquina que da a la plaza.
  if (detalle) for (const k of [2, 4, 6, 8]) { const y = B + k * h; caja(-U - 2, -U + 5, -V - 2, -V + 0.2, y - 0.5, y + 0.5, 'concreto', 'lamina'); caja(-U - 2, -U + 0.2, -V + 0.2, -V + 4, y - 0.5, y + 0.5, 'concreto', 'lamina') }
  // Remate: piso de azotea remetido, con patio al centro, y el cubo de elevadores en la esquina nororiente.
  const [r0, r1, q0, q1] = [-11.6, 12, -12.6, 17]
  caja(r0 + 0.8, r1 - 0.8, q0 + 2, q1 - 0.8, T - 0.8, 107, 'sombra', null)
  for (const [u0, u1, v0, v1] of [[r0, r1, q0, -3.6], [r0, r1, 6.4, q1], [r0, -4.4, -3.6, 6.4], [5, r1, -3.6, 6.4]]) caja(u0, u1, v0, v1, 107, 107.8, 'concreto', 'azotea')
  f.cara(L.pl(-4.4, 5, -3.6, 6.4).map(([x, z]) => [x, 107.05, z]), 'sombra')
  if (detalle) for (const u of [-11, -5.4, 0.2, 5.8, 11.4]) caja(u - 0.35, u + 0.35, q0 + 0.2, q0 + 0.9, T - 0.8, 107, 'concreto', null)
  caja(5.6, 12, 10.6, 17, 107.8, H, 'concreto', 'azotea')
  if (detalle) for (const u of [-9, -5, -1.4, 3, 7]) caja(u - 0.7, u + 0.7, -16.4, -15, T - 0.8, T + 0.8, 'blanco')

  // Basamento en L: estacionamiento forrado de malla verde al poniente y norte.
  const [P0, P1, Q0, Q1] = [-39, 13, -43, 18.2], F = -34.5
  caja(P0, -U, F, Q1, -1, B, 'concreto', 'azotea'); caja(-U, P1, F, -V, -1, B, 'concreto', 'azotea')
  const malla = (a, b, y0, y1, p, t) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, t)
  const x = P0 - 0.12, nm = detalle ? 4 : 2
  for (let i = 0; i < nm; i++) for (let k = 0; k < (detalle ? 5 : 1); k++) { const v = (j) => 17.2 + (F + 1.2 - 17.2) * j / nm, a = 5, g = (B - 1.4 - a) / (detalle ? 5 : 1); malla([x, v(i) - 0.3], [x, v(i + 1) + 0.3], a + k * g + 0.35, a + (k + 1) * g, 'lamina', 0.85 + 0.3 * r()) }
  malla([-U - 1, Q1 + 0.12], [P0 + 1, Q1 + 0.12], 5, B - 1.4, 'lamina')
  // Frente a la plaza: cristal con costillas claras arriba.
  const z = F - 0.15
  malla([P0 + 0.8, z], [P1 - 0.8, z], 13.4, B - 0.9, 'vidrio')
  for (const y of [13, 17, B - 0.9]) malla([P0, z - 0.3], [P1, z - 0.3], y, y + (y > 20 ? 1.5 : 0.6), 'blanco')
  const nb = detalle ? 40 : 7
  for (let i = 0; i <= nb; i++) { const u = P0 + 0.3 + (P1 - P0 - 0.6) * i / nb, g = i % 8 === 0 || !detalle ? 0.3 : 0.1; malla([u - g, z - 0.4], [u + g, z - 0.4], 13, B, 'blanco') }
  // Comercio: dos alas de terrazas y un patio al centro.
  malla([P0, F - 0.1], [P1, F - 0.1], 0, 12.6, 'vidrio')
  for (const [u0, u1] of [[P0, -25], [-6, P1]]) {
    for (const y of detalle ? [4.6, 8.7, 12.8] : [6, 12.8]) { caja(u0, u1, Q0, F, y - 0.35, y + 0.75, 'concreto', 'azotea'); if (detalle) caja(u0 + 0.3, u1 - 0.3, Q0 + 0.1, Q0 + 0.9, y + 0.75, y + 1.15, 'lamina') }
    caja(u0 + 0.6, u1 - 0.6, Q0 + 3.2, F, -1, 12.6, 'vidrio', null)
    if (detalle) for (const u of [u0 + 0.8, (u0 + u1) / 2, u1 - 0.8]) caja(u - 0.4, u + 0.4, Q0 + 0.6, Q0 + 1.4, -1, 12.6, 'concreto', null)
  }
  for (const y of detalle ? [4.6, 8.7] : [6]) caja(-25, -6, F - 3.6, F, y - 0.35, y + 0.3, 'concreto', 'azotea')
  // Terraza de amenidades: alberca, jardín y pretil.
  if (detalle) for (const [u0, u1, v0, v1] of [[P0, P1, F, F + 0.4], [P0, P0 + 0.4, F, Q1], [P0, -U, Q1 - 0.4, Q1], [P1 - 0.4, P1, F, -V]]) caja(u0, u1, v0, v1, B, B + 1.2, 'blanco')
  const plano = (u0, u1, v0, v1, y, p, t = 1) => f.cara(L.pl(u0, u1, v0, v1).map(([a, b]) => [a, y, b]), p, t)
  caja(-12, 3, -31, -25, B, B + 0.6, 'blanco'); plano(-11.4, 2.4, -30.4, -25.6, B + 0.64, 'vidrio-verde', 1.7)
  plano(-36, -18, -30, -8, B + 0.08, 'lamina', 0.8); if (detalle) { caja(-37, -29, -4, 8, B, B + 3, 'blanco', 'azotea'); caja(5, 11, -31, -24, B, B + 0.3, 'madera') }
  return f
}
