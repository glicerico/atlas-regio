// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, cinta, lugar, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#5187a8'], blanco: [1, '#eee6d3'], azotea: [2, '#cfcdc3'], muro: [3, '#b9b6ab'], lamina: [4, '#8b8d89'], luz: [5, '#f7f5ee'], sombra: [6, '#7a6146'], acero: [7, '#8f979a'] }
export const ficha = {
  name: 'Arena Monterrey', center: [-100.28825, 25.68087], height_m: 36, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', estimada: true, quita: [[0, 0, 60], [-75, 40, 12], [-80, -18, 12]], vista: { zoom: 17.4, rumbo: 72, inclinacion: 68 } },
}
// Letras de trazos rectos en un cuadro de 1 x 1.
const LETRAS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.32, 0.8, 0.32]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.9, 0.5], [0, 0, 1, 0]], I: [[0.5, 0, 0.5, 1]], L: [[0, 0, 0, 1], [0, 0, 1, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.25], [0.5, 0.25, 1, 1], [1, 1, 1, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], Q: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0], [0.6, 0.35, 1.1, -0.1]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.48], [1, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]], Y: [[0, 1, 0.5, 0.45], [1, 1, 0.5, 0.45], [0.5, 0.45, 0.5, 0]],
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(23), L = lugar(-67.5, 8.5, 97) // u al sur, v al oriente; la fachada mira al poniente
  const B = 61.3, C = 50.5, RA = 77.6, D = 137.6, y = (u) => 35 - RA + Math.sqrt(RA * RA - u * u), n = detalle ? 44 : 14
  const tramo = (a, b, k) => Array.from({ length: k + 1 }, (_, i) => a + (b - a) * i / k), us = [...tramo(-B, -C, detalle ? 4 : 2), ...tramo(-C, C, n - (detalle ? 8 : 4)).slice(1), ...tramo(C, B, detalle ? 4 : 2).slice(1)]
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]], centro = Math.abs(a + b) / 2 < C
    // Bóveda clara al centro; a los lados, faldones de lámina más bajos.
    const h = centro ? 0 : 0.9, vs = centro && detalle ? [0, 33, 68, 103, D] : [0, D]
    for (let k = 0; k + 1 < vs.length; k++) f.cara([L.at(a, y(a) - h, vs[k]), L.at(b, y(b) - h, vs[k]), L.at(b, y(b) - h, vs[k + 1]), L.at(a, y(a) - h, vs[k + 1])], centro ? 'azotea' : 'lamina', centro ? 1 + 0.03 * (k % 2) : 1)
    // Muro cortina: zócalo oscuro de accesos y paños que aclaran hacia arriba.
    const filas = detalle ? [-1, 3.4, 6.4, 9.4, 12.4, 15.4, 18.4, 21.4, 24.4, 27.4, 30.4, 33.4, 36] : [-1, 3.4, 14, 36]
    for (let k = 0; k + 1 < filas.length; k++) {
      const p = filas[k], ta = Math.min(filas[k + 1], y(a)), tb = Math.min(filas[k + 1], y(b)); if (ta <= p && tb <= p) continue
      const t = (k ? 0.72 + 0.4 * (p + 3) / 36 : 0.4) * (detalle ? 0.94 + 0.12 * r() : 1), q = [[a, p], [b, p], [b, Math.max(tb, p)], [a, Math.max(ta, p)]]
      f.cara(q.map(([u, h]) => L.at(u, h, 0.8)), 'vidrio', t); f.cara([...q].reverse().map(([u, h]) => L.at(u, h, D - 0.8)), 'vidrio', t)
    }
  }
  for (const s of [-1, 1]) {
    const lado = (u, y1, p) => { const q = [L.at(s * u, -1, 0), L.at(s * u, -1, D), L.at(s * u, y1, D), L.at(s * u, y1, 0)]; f.cara(s > 0 ? q : q.reverse(), p) }
    lado(B, y(B) - 0.9, 'muro')
    { const q = [L.at(s * C, y(C) - 0.9, 0), L.at(s * C, y(C) - 0.9, D), L.at(s * C, y(C), D), L.at(s * C, y(C), 0)]; f.cara(s > 0 ? q : q.reverse(), 'blanco') }
    // Costillas de los faldones.
    if (detalle) for (let i = 1; i < 11; i++) { const e = tramo(C, B, 3).map((u) => [s * u, y(u) - 0.95]), a = s > 0 ? e : e.reverse(), v = D * i / 11; cinta(f, L, [...a].reverse(), [...a].reverse().map(([u, h]) => [u, h + 0.75]), v - 0.25, v + 0.25, 'blanco') }
  }
  // Arco blanco que remata las dos fachadas y baja hasta el piso.
  const ar = [...us].reverse(), g = (u) => 1 + 0.4 * Math.abs(u) / B
  for (const [a, b] of [[-1.7, 1.6], [D - 1.6, D + 1.7]]) { cinta(f, L, ar.map((u) => [u, y(u) - 0.8]), ar.map((u) => [u * (1 + 0.6 / B), y(u) + g(u) * (Math.abs(u) < 60 ? 1 : 0.7)]), a, b, 'blanco'); for (const s of [-1, 1]) f.prisma(L.pl(s * B - 0.6, s * B + 0.6, a, b), -1, y(B), 'blanco') }
  // Alas de vidrio de punta redonda a los lados de cada explanada, con pretil y azotea clara.
  const lados = detalle ? 14 : 6
  for (const [cu, cv, ra, s] of [[-33.9, -16.9, 4.6, -1], [28.9, -16.9, 4.6, -1], [-34, 143.4, 4.4, 1], [27.6, 143.4, 4.4, 1]]) {
    const curva = (k) => [...(s < 0 ? [[cu + k, 0.8], [cu - k, 0.8]] : [[cu - k, D - 0.8], [cu + k, D - 0.8]]), ...Array.from({ length: lados + 1 }, (_, i) => { const a = Math.PI * i / lados; return [cu + s * k * Math.cos(a), cv + s * k * Math.sin(a)] })]
    const q = curva(ra).map(([u, v]) => L.pt(u, v)), pisos = detalle ? [-1, 3.4, 6.4, 9.4, 12.4, 15.4, 18.4, 20.5] : [-1, 3.4, 20.5]
    for (let k = 0; k + 1 < pisos.length; k++) q.forEach((a, i) => {
      if (!i) return
      const b = q[(i + 1) % q.length], m = detalle && Math.hypot(b[0] - a[0], b[1] - a[1]) > 4 ? 5 : 1
      for (let j = 0; j < m; j++) { const z = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [c, d] = [z(j / m), z((j + 1) / m)]; f.cara([[c[0], pisos[k], c[1]], [d[0], pisos[k], d[1]], [d[0], pisos[k + 1], d[1]], [c[0], pisos[k + 1], c[1]]], 'vidrio', (k ? 0.72 + 0.4 * (pisos[k] + 3) / 36 : 0.45) * (detalle ? 0.92 + 0.16 * r() : 1)) }
    })
    const w = curva(ra - 0.5).map(([u, v]) => L.pt(u, v)); tapa(f, w, 19.8, 'azotea')
    q.forEach((a, i) => { const j = (i + 1) % q.length, b = q[j], c = w[i], d = w[j]; f.cara([[a[0], 20.5, a[1]], [b[0], 20.5, b[1]], [d[0], 20.5, d[1]], [c[0], 20.5, c[1]]], 'blanco'); f.cara([[d[0], 19.8, d[1]], [c[0], 19.8, c[1]], [c[0], 20.5, c[1]], [d[0], 20.5, d[1]]], 'blanco', 0.85) })
  }
  // Letrero entre dos líneas y taquilla con su techo, al centro de la explanada.
  const cara = (pts, v, p, t) => f.cara(pts.map(([u, h]) => L.at(u, h, v)), p, t), centro = -2.5
  const raya = (u0, h0, u1, h1, w, v) => { const l = Math.hypot(u1 - u0, h1 - h0), x = -(h1 - h0) / l * w / 2, z = (u1 - u0) / l * w / 2; cara([[u0 - x, h0 - z], [u1 - x, h1 - z], [u1 + x, h1 + z], [u0 + x, h0 + z]], v, 'luz') }
  const texto = (t, c, h, alto, paso, ancho, w) => [...t].forEach((k, i) => (LETRAS[k] ?? []).forEach(([a, b, d, e]) => { const u = c + (i - t.length / 2) * paso + (paso - ancho) / 2; raya(u + a * ancho, h + b * alto, u + d * ancho, h + e * alto, w, 0.45) }))
  for (const h of [16.3, 20.6]) raya(centro - 16.8, h, centro + 16.8, h, 0.35, 0.45)
  if (detalle) { texto('ARENA MONTERREY', centro, 17.15, 2.6, 2.22, 1.6, 0.56); texto('TAQUILLA', centro, 7.4, 1.3, 1.45, 1, 0.32) } else cara([[centro - 16.5, 17.3], [centro + 16.5, 17.3], [centro + 16.5, 19.6], [centro - 16.5, 19.6]], 0.45, 'luz', 0.8)
  f.prisma(L.pl(centro - 13.5, centro + 13.5, -6.5, 0.4), 4.3, 4.8, 'muro'); f.prisma(L.pl(centro - 10, centro + 10, -2.6, 0.6), -1, 3.4, 'vidrio', null, 0.35)
  if (detalle) {
    for (let i = 0; i < 6; i++) f.tubo(L.at(centro - 12.8 + i * 5.12, 0, -6), L.at(centro - 12.8 + i * 5.12, 4.4, -6), 0.14, 'acero', 5)
    // Rejillas de ventilación, puertas de acceso y barandales.
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = s * 44 - 3 + i * 1.55; cara([[u, 16.2], [u + 1.35, 16.2], [u + 1.35, 18.5], [u, 18.5]], 0.55, 'sombra') }
    for (let i = 0; i < 30; i++) { const u = -58 + i * 4; if (Math.abs(u + 33.9) < 6 || Math.abs(u - 28.9) < 6 || Math.abs(u - centro) < 14) continue; cara([[u - 1.4, 0], [u + 1.4, 0], [u + 1.4, 2.7], [u - 1.4, 2.7]], 0.55, 'vidrio', 0.2) }
    for (const v of [-10, -13]) { f.tubo(L.at(centro - 11, 1, v), L.at(centro + 11, 1, v), 0.07, 'acero', 3); for (let i = 0; i < 9; i++) f.tubo(L.at(centro - 11 + i * 2.75, 0, v), L.at(centro - 11 + i * 2.75, 1, v), 0.07, 'acero', 3) }
    f.prisma(L.pl(-1.6, 1.6, 66, 69), 34, 35.9, 'blanco')
  }
  return f
}
