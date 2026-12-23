// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#a9523f'], 'ladrillo-oscuro': [1, '#6e382e'], cantera: [2, '#cdbfa3'], ventana: [3, '#4d453b'], madera: [4, '#5b4132'], lamina: [5, '#b3a48e'], 'lamina-roja': [6, '#a8392b'], blanco: [7, '#dedacd'] }
// Alturas medidas sobre fotografías calibradas con la huella real (18.8 x 15.3 m).
export const ficha = {
  name: 'Museo del Vidrio', center: [-100.30624, 25.68921], height_m: 18.2, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['MUVI'], estimada: true, quita: [[0.4, -0.4, 9]], vista: { zoom: 18.3, rumbo: 35, inclinacion: 52 } },
}

/** Muro con huecos remetidos, visto de frente desde -v. Cada hueco: { u, w, y0, y1, r: flecha del arco }. */
function muro(f, L, u0, u1, v, y0, y1, huecos, detalle, panel = 'ladrillo') {
  const alto = (h, u) => h.y1 - (h.r ?? 0) + (h.r ?? 0) * Math.sqrt(Math.max(0, 1 - ((u - h.u) / (h.w / 2)) ** 2))
  const lados = (h) => (h.r ? Array.from({ length: 7 }, (_, i) => h.u - h.w / 2 * Math.cos(Math.PI * i / 6)) : [h.u - h.w / 2, h.u + h.w / 2])
  const q = (p, k = panel, t = 1) => f.cara(p.map(([u, y, w]) => L.at(u, y, w)), k, t)
  if (!detalle) q([[u0, y0, v], [u1, y0, v], [u1, y1, v], [u0, y1, v]])
  else {
    const cortes = [...new Set([u0, u1, ...huecos.flatMap(lados)].map((x) => +x.toFixed(4)))].sort((a, b) => a - b)
    for (let i = 0; i + 1 < cortes.length; i++) {
      const a = cortes[i], b = cortes[i + 1], m = (a + b) / 2; let ya = y0, yb = y0
      for (const h of huecos.filter((h) => Math.abs(h.u - m) < h.w / 2).sort((p, s) => p.y0 - s.y0)) { q([[a, ya, v], [b, yb, v], [b, h.y0, v], [a, h.y0, v]]); ya = alto(h, a); yb = alto(h, b) }
      q([[a, ya, v], [b, yb, v], [b, y1, v], [a, y1, v]])
    }
  }
  for (const h of huecos) {
    const s = lados(h), a = s[0], b = s.at(-1), p = detalle ? 0.32 : -0.06, w = v + p
    q([[a, h.y0, w], [b, h.y0, w], ...[...s].reverse().map((u) => [u, alto(h, u), w])], h.p ?? 'ventana')
    if (!detalle) continue
    q([[a, h.y0, v], [b, h.y0, v], [b, h.y0, w], [a, h.y0, w]]); q([[a, h.y0, v], [a, h.y0, w], [a, alto(h, a), w], [a, alto(h, a), v]], panel, 0.8); q([[b, h.y0, w], [b, h.y0, v], [b, alto(h, b), v], [b, alto(h, b), w]], panel, 0.8)
    for (let i = 0; i + 1 < s.length; i++) q([[s[i], alto(h, s[i]), w], [s[i + 1], alto(h, s[i + 1]), w], [s[i + 1], alto(h, s[i + 1]), v], [s[i], alto(h, s[i]), v]], panel, 0.6)
    const barra = (a0, a1, b0, b1) => q([[a0, b0, w - 0.07], [a1, b0, w - 0.07], [a1, b1, w - 0.07], [a0, b1, w - 0.07]], 'madera', h.p === 'madera' ? 0.55 : 1)
    const ym = h.y0 + (h.y1 - h.y0) * 0.5, g = 0.09
    barra(a, a + g, h.y0, alto(h, a)); barra(b - g, b, h.y0, alto(h, b)); barra(a, b, h.y0, h.y0 + g)
    if (h.p === 'madera') { barra(h.u - 0.03, h.u + 0.03, h.y0, h.y1 - 0.6); barra(a, b, h.y1 - 0.72, h.y1 - 0.6) } else barra(a, b, ym - 0.06, ym + 0.06)
  }
}

export function construir(detalle) {
  const f = new Forma(PANELES), A = 18.8, B = 15.3, H = 11.7
  const S = lugar(-10.3, -6.1, 10.7), O = lugar(-7.5, 8.9, 100.7), N = lugar(11.1, 5.4, 190.7), E = lugar(8.2, -9.6, 280.7)
  const caja = (L, u0, u1, v0, v1, y0, y1, p = 'ladrillo', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const alta = (u, w = 1.05) => ({ u, w, y0: 6.35, y1: 8.4, r: 0.16 }), baja = (u, w = 1.3, y0 = 1.45) => ({ u, w, y0, y1: 4.5, r: 0.2 })
  // En el norte `n` cuenta desde la esquina con la fachada poniente.
  const n = (u) => A - u
  const caras = [
    [O, B, [alta(3.35), { u: 7.75, w: 0.95, y0: 5.65, y1: 8.4, r: 0.16 }, alta(12.05), baja(3.35), { u: 7.75, w: 2.5, y0: 0.45, y1: 3.75, r: 0.5, p: 'madera' }, baja(12.05)]],
    [N, A, [...[2.45, 5.85, 8.15, 10.5, 12.8, 16.2].map((u) => alta(n(u))), baja(n(2.5), 1.15, 0.6), { u: n(7), w: 2.4, y0: 0.05, y1: 4.7, r: 0.5, p: 'madera' }, baja(n(10.5), 1.15, 0.6), baja(n(12.9), 1.15, 0.6), baja(n(16.2), 1.15, 0.6)]],
    [S, A, [1.9, 4.9, 7.9, 10.9, 13.9, 16.9].flatMap((u) => [alta(u), baja(u, 1.15)])],
    [E, B, [3.2, 7.65, 12.1].flatMap((u) => [alta(u), baja(u)])],
  ]
  for (const [L, largo, huecos] of caras) {
    muro(f, L, -0.06, largo + 0.06, 0, -1, H, huecos, detalle)
    // Rodapié de piedra, hiladas oscuras, cornisa escalonada y remate del pretil.
    const libre = huecos.filter((h) => h.p === 'madera').flatMap((h) => [h.u - h.w / 2, h.u + h.w / 2]).sort((a, b) => a - b), t = [-0.12, ...libre, largo + 0.12]
    for (let i = 0; i < t.length; i += 2) { caja(L, t[i], t[i + 1], -0.12, 0.05, -1, 0.5, 'cantera'); caja(L, t[i], t[i + 1], -0.06, 0.05, 1.12, 1.32, 'ladrillo-oscuro') }
    caja(L, -0.07, largo + 0.07, -0.07, 0.05, 6.02, 6.26, 'ladrillo-oscuro')
    if (detalle) for (const [y0, y1, s] of [[9.3, 9.42, 0.07], [9.85, 10, 0.1], [10.1, 10.25, 0.17], [10.35, 10.5, 0.24], [10.98, 11.1, 0.1]]) caja(L, -s, largo + s, -s, 0.05, y0, y1, 'ladrillo-oscuro')
    else caja(L, -0.2, largo + 0.2, -0.2, 0.05, 9.95, 10.5, 'ladrillo-oscuro')
    caja(L, 0, largo, -0.06, 0.4, H, H + 0.14, 'ladrillo-oscuro')
    if (detalle) f.cara([L.at(largo - 0.4, 11, 0.4), L.at(0.4, 11, 0.4), L.at(0.4, H, 0.4), L.at(largo - 0.4, H, 0.4)], 'ladrillo')
    // Pilar de esquina con remate.
    caja(L, -0.12, 0.65, -0.12, 0.65, 10.5, 12.45); caja(L, -0.2, 0.73, -0.2, 0.73, 12.45, 12.65, 'ladrillo-oscuro')
    if (detalle) for (const h of huecos) {
      if (h.y0 > 0.7) caja(L, h.u - h.w / 2 - 0.14, h.u + h.w / 2 + 0.14, -0.14, 0.05, h.y0 - 0.26, h.y0, 'blanco')
      if (h.y0 < 5) { // ceja de ladrillo sobre los vanos bajos
        const r = h.w / 2 + 0.3, y = h.y1 - 0.05, c = Array.from({ length: 7 }, (_, i) => [h.u - r + 2 * r * i / 6, y + (h.r + 0.32) * Math.sin(Math.PI * i / 6)])
        for (let i = 0; i < 6; i++) f.cara([L.at(c[i][0], c[i][1], -0.05), L.at(c[i + 1][0], c[i + 1][1], -0.05), L.at(c[i + 1][0], c[i + 1][1] + 0.13, -0.05), L.at(c[i][0], c[i][1] + 0.13, -0.05)], 'ladrillo-oscuro')
      }
    }
  }
  // Techo de lámina a cuatro aguas, cortado arriba, con filete rojo.
  const aro = (s, y) => [[s, s], [A - s, s], [A - s, B - s], [s, B - s]].map(([u, v]) => S.at(u, y, v)), a = aro(0.4, 11), b = aro(3.7, 14.1), c = aro(3.7, 14.4)
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.cara([a[i], a[j], b[j], b[i]], 'lamina'); f.cara([b[i], b[j], c[j], c[i]], 'lamina-roja') }
  f.cara(c, 'lamina', 0.95)
  const pilar = (L, u, w, y0, y1, s) => { caja(L, u - w / 2, u + w / 2, -s, 0.5, y0, y1); caja(L, u - w / 2 - 0.08, u + w / 2 + 0.08, -s - 0.08, 0.58, y1, y1 + 0.2, 'ladrillo-oscuro'); if (detalle) for (const y of [y1 - 0.95, y1 - 0.75]) caja(L, u - w / 2 - 0.06, u + w / 2 + 0.06, -s - 0.06, 0.56, y, y + 0.1, 'ladrillo-oscuro') }
  const techito = (L, u0, u1, y, yc, fondo) => { const m = (u0 + u1) / 2; f.cara([L.at(u1, y, 0.4), L.at(u1, y, fondo), L.at(m, yc, fondo), L.at(m, yc, 0.4)], 'lamina'); f.cara([L.at(u0, y, fondo), L.at(u0, y, 0.4), L.at(m, yc, 0.4), L.at(m, yc, fondo)], 'lamina'); caja(L, u0, u1, 0.4, fondo, 11, y, 'ladrillo', null); f.cara([L.at(u1, y, fondo), L.at(u0, y, fondo), L.at(m, yc, fondo)], 'ladrillo') }
  const paño = (L, u0, u1, y0, y1, huecos = []) => { // hastial delgado, con espalda y remate
    muro(f, L, u0, u1, -0.08, y0, y1, huecos, detalle); f.cara([L.at(u1, y0, 0.4), L.at(u0, y0, 0.4), L.at(u0, y1, 0.4), L.at(u1, y1, 0.4)], 'ladrillo')
    f.cara([L.at(u1, y0, -0.08), L.at(u1, y0, 0.4), L.at(u1, y1, 0.4), L.at(u1, y1, -0.08)], 'ladrillo'); f.cara([L.at(u0, y0, 0.4), L.at(u0, y0, -0.08), L.at(u0, y1, -0.08), L.at(u0, y1, 0.4)], 'ladrillo')
    caja(L, u0, u1, -0.18, 0.46, y1, y1 + 0.16, 'ladrillo-oscuro'); caja(L, u0, u1, -0.14, 0.05, y1 - 0.75, y1 - 0.6, 'ladrillo-oscuro')
  }
  // Hastiales chicos al poniente (y su par al oriente, que se ve desde el aire).
  for (const L of [O, E]) {
    const m = L === O ? 7.75 : 7.55
    paño(L, m - 1.5, m + 1.5, 10.5, 14.7, [{ u: m, w: 0.95, y0: 11, y1: 13.7, r: 0.42 }]); techito(L, m - 1.4, m + 1.4, 12.9, 14.1, 4.4)
    if (detalle) caja(L, m - 0.62, m + 0.62, -0.24, 0, 10.76, 11, 'blanco')
    for (const u of [m - 1.6, m + 1.6]) pilar(L, u, 0.55, 10, 15.2, 0.2)
  }
  // Hastial escalonado del norte, con pilastras y dos ventanas de arco.
  paño(N, n(11.3), n(6.8), 10.5, 17.3, [8.4, 9.75].map((u) => ({ u: n(u), w: 0.92, y0: 11, y1: 14.35, r: 0.44 })))
  paño(N, n(13.7), n(11.3), 10.5, 14.1); paño(N, n(6.8), n(4.5), 10.5, 14.1); techito(N, n(11.4), n(6.7), 13.4, 15.9, 5)
  if (detalle) {
    caja(N, n(10.5), n(7.6), -0.26, 0, 10.74, 11, 'blanco')
    for (const u of [5.6, 12.5]) for (const s of [0, 0.22]) f.prisma(N.pl(n(u) - 0.55 + s, n(u) + 0.55 - s, -0.13 + s / 4, 0), 11.6 + s, 13 - s, s ? 'ladrillo' : 'ladrillo-oscuro')
    for (const u of [8.4, 9.75]) { const p = Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI * i / 8), Math.sin(Math.PI * i / 8)]); for (let i = 0; i < 8; i++) f.cara([[0.62, i], [0.8, i], [0.8, i + 1], [0.62, i + 1]].map(([r, k]) => N.at(n(u) + p[k][0] * Math.min(r, 0.67), 13.95 + p[k][1] * r, -0.13)), 'ladrillo-oscuro') }
  }
  for (const [u, y] of [[4.55, 14.85], [6.75, 18], [11.35, 18], [13.75, 14.85]]) pilar(N, n(u), 0.55, 6.2, y, 0.2)
  pilar(N, n(9.1), 0.45, 6.2, 10.3, 0.17)
  // Escalones de la puerta y bajante roja.
  for (const [k, y] of [[0.4, 0.45], [0.8, 0.3], [1.2, 0.15]]) caja(O, 6.2 - k / 4, 9.3 + k / 4, -k, 0.3, -1, y, 'cantera')
  for (const [k, y] of [[0.5, 0.16]]) caja(N, n(8.6), n(5.4), -k, 0.3, -1, y, 'cantera')
  if (detalle) f.tubo(O.at(1.25, 0.1, -0.16), O.at(1.25, 11.2, -0.32), 0.09, 'lamina-roja', 6)
  return f
}
