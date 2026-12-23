// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido, torno } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { ladrillo: [0, '#a34e3f'], blanco: [1, '#e9e5da'], 'lamina-roja': [2, '#b23a30'], ventana: [3, '#59605f'], sombra: [4, '#5e2d27'], azotea: [5, '#b9b0a2'], verde: [6, '#5f7238'], concreto: [7, '#c4bcae'] }
// Edificio histórico en la esquina suroriente de la planta: frente sur al jardín, costado oriente a Alfonso Reyes.
// Medidas tomadas de una fotografía calibrada con la huella y revisadas con las alturas de satélite.
export const ficha = {
  name: 'Cervecería Cuauhtémoc', center: [-100.3173, 25.69398], height_m: 59.6, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['La Cervecería'], estimada: true, quita: [[-94.7, 21, 6]], vista: { zoom: 17.5, rumbo: 318, inclinacion: 66 } },
}
const E0 = 27.8, N0 = -26.8, G = 0.7 // esquina suroriente [este, norte] y giro del frente

/** Muro con huecos remetidos, visto de frente desde -v. Cada hueco: { u, w, y0, y1, r: flecha del arco, p: panel, hondo }. */
function muro(f, L, u0, u1, v, y0, y1, huecos, detalle) {
  const alto = (h, u) => h.y1 - (h.r ?? 0) + (h.r ?? 0) * Math.sqrt(Math.max(0, 1 - ((u - h.u) / (h.w / 2)) ** 2)), n = 8
  const lados = (h) => (h.r ? Array.from({ length: n + 1 }, (_, i) => h.u - h.w / 2 * Math.cos(Math.PI * i / n)) : [h.u - h.w / 2, h.u + h.w / 2])
  const q = (p, k = 'ladrillo', t = 1) => f.cara(p.map(([u, y, w]) => L.at(u, y, w)), k, t)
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
    const s = lados(h), a = s[0], b = s.at(-1), w = v + (detalle ? h.hondo ?? 0.35 : -0.08), panel = h.p ?? 'ventana'
    q([[a, h.y0, w], [b, h.y0, w], ...[...s].reverse().map((u) => [u, alto(h, u), w])], panel, panel === 'ladrillo' ? 0.86 : 1)
    if (!detalle) continue
    q([[a, h.y0, v], [b, h.y0, v], [b, h.y0, w], [a, h.y0, w]]); q([[a, h.y0, v], [a, h.y0, w], [a, alto(h, a), w], [a, alto(h, a), v]], 'ladrillo', 0.8); q([[b, h.y0, w], [b, h.y0, v], [b, alto(h, b), v], [b, alto(h, b), w]], 'ladrillo', 0.8)
    for (let i = 0; i + 1 < s.length; i++) q([[s[i], alto(h, s[i]), w], [s[i + 1], alto(h, s[i + 1]), w], [s[i + 1], alto(h, s[i + 1]), v], [s[i], alto(h, s[i]), v]], 'ladrillo', 0.6)
    if (h.p) continue
    // Cancelería blanca.
    const barra = (a0, a1, b0, b1) => q([[a0, b0, w - 0.06], [a1, b0, w - 0.06], [a1, b1, w - 0.06], [a0, b1, w - 0.06]], 'blanco'), g = h.w > 1.2 ? 0.1 : 0.07
    barra(a, a + g, h.y0, alto(h, a)); barra(b - g, b, h.y0, alto(h, b)); barra(a, b, h.y0, h.y0 + g); if (h.w > 1.2) barra(h.u - 0.04, h.u + 0.04, h.y0, h.y1)
    const k = Math.round((h.y1 - h.y0) / 1.1); for (let i = 1; i < k; i++) { const y = h.y0 + i * (h.y1 - h.y0) / k; if (y < alto(h, a)) barra(a, b, y - 0.035, y + 0.035) }
  }
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(7), g = G * Math.PI / 180, c = Math.cos(g), s = Math.sin(g)
  const de = (u, v, giro = 0) => lugar(E0 + u * c + v * s, N0 + v * c - u * s, G + giro), L = de(0, 0)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'ladrillo', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  /** Cuerpo con fachadas sur y oriente trabajadas, pretil y azotea hundida. */
  const cuerpo = (u0, u1, v0, v1, y1, sur = [], ori = [], techo = 'azotea') => {
    muro(f, L, u0, u1, v0, -1, y1, sur, detalle); muro(f, de(u1, v0, -90), 0, v1 - v0, 0, -1, y1, ori, detalle)
    f.cara([L.at(u1, -1, v1), L.at(u0, -1, v1), L.at(u0, y1, v1), L.at(u1, y1, v1)], 'ladrillo'); f.cara([L.at(u0, -1, v1), L.at(u0, -1, v0), L.at(u0, y1, v0), L.at(u0, y1, v1)], 'ladrillo')
    if (!detalle) return f.cara(L.pl(u0, u1, v0, v1).map(([x, z]) => [x, y1, z]), techo)
    const a = L.pl(u0, u1, v0, v1), b = L.pl(u0 + 0.45, u1 - 0.45, v0 + 0.45, v1 - 0.45), h = y1 - 0.8
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, p = ([x, z], y) => [x, y, z]; f.cara([p(a[i], y1), p(a[j], y1), p(b[j], y1), p(b[i], y1)], 'ladrillo'); f.cara([p(b[i], y1), p(b[j], y1), p(b[j], h), p(b[i], h)], 'ladrillo') }
    f.cara(b.map(([x, z]) => [x, h, z]), techo)
  }
  // Cornisa volada con dentículos sobre un frente de `F` entre a y b.
  const cornisa = (F, a, b, y, sale = 0.35) => {
    f.prisma(F.pl(a, b, -sale, 0.1), y - 0.35, y + 0.05, 'ladrillo'); if (!detalle) return
    f.prisma(F.pl(a, b, -sale * 0.5, 0.1), y - 1.15, y - 0.95, 'ladrillo')
    const n = Math.round((b - a) / 1.15); for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * (b - a) / n; f.prisma(F.pl(u - 0.2, u + 0.2, -sale * 0.7, 0.05), y - 0.95, y - 0.35, 'ladrillo', null) }
  }
  const pilastra = (F, u, w, y0, y1, sale = 0.28) => f.prisma(F.pl(u - w / 2, u + w / 2, -sale, 0.05), y0, y1, 'ladrillo')
  const arcoCiego = (F, u, y, r1, r2) => { const n = 10; for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => Math.PI * k / n), p = (r, t) => F.at(u + r * Math.cos(t), y + r * Math.sin(t), -0.12); f.cara([p(r1, a), p(r2, a), p(r2, b), p(r1, b)], 'ladrillo', 0.82) } }

  // Frente sur: ala derecha, ala izquierda y torre. Cada tramo lleva arco abajo, ventana alta, arco y par de arquitos.
  const tramo = (u) => [{ u, w: 1.9, y0: 0.6, y1: 7, r: 0.95 }, { u, w: 1.5, y0: 10.1, y1: 14.6 }, { u, w: 1.6, y0: 16, y1: 19.1, r: 0.8 }, ...[-0.82, 0.82].map((d) => ({ u: u + d, w: 0.85, y0: 22.7, y1: 24.7, r: 0.42 }))]
  const der = [-26.2, -21.3, -16.4], izq = [-38.7, -41.9, -45.2]
  cuerpo(-29.4, -13.2, 0.6, 14.5, 26.7, der.flatMap(tramo)); cuerpo(-48.3, -36.7, 0.6, 26, 27.2, izq.flatMap(tramo))
  const F = de(0, 0.6)
  for (const [a, b, us, y] of [[-29.4, -13.4, der, 26.7], [-48.3, -36.8, izq, 27.2]]) {
    f.prisma(F.pl(a, b, -0.3, 0.05), 21.9, 22.4, 'blanco'); f.prisma(F.pl(a, b, -0.4, 0.05), 8.3, 8.9, 'blanco'); cornisa(F, a, b, y)
    const paso = Math.abs(us[1] - us[0])
    for (const u of us) {
      for (const d of [-1, 1]) pilastra(F, u + d * (paso / 2 - 0.55), paso > 4 ? 0.95 : 0.7, 8.9, 25.6)
      if (detalle) { arcoCiego(F, u, 18.3, 1.05, 1.4); f.prisma(F.pl(u - 0.2, u + 0.2, -0.3, 0), 6.9, 8.3, 'blanco'); for (const [w, y0] of [[2, 15.8], [1.9, 9.9]]) f.prisma(F.pl(u - w / 2, u + w / 2, -0.18, 0), y0, y0 + 0.2, 'blanco') }
    }
  }
  // Cuerpo bajo del poniente, con ventanitas en pares.
  const chicas = detalle ? Array.from({ length: 6 }, (_, i) => -51 - i * 3.6).flatMap((u) => [-0.7, 0.7].flatMap((d) => [22.9, 20.9, 18.6].map((y) => ({ u: u + d, w: 0.7, y0: y, y1: y + 1.1, p: 'ventana' })))) : []
  cuerpo(-72.5, -48.3, 1, 34, 25.8, [...chicas, ...[-52.4, -58.4, -64.4, -69.8].map((u) => ({ u, w: 1.8, y0: 10, y1: 14.5, r: 0.5 }))]); cornisa(de(0, 1), -72.5, -48.3, 25.8, 0.25)
  caja(-62, -49.5, 8, 28, 24, 30.5, 'concreto', 'azotea'); caja(-46.5, -38, 10, 20, 25, 29.3, 'concreto', 'azotea')

  // Torre: cuerpo cuadrado con balaustrada y su ampliación hacia atrás.
  const tu = -33, T0 = -36.8, T1 = -29.3, alt = 38.8, rasgos = [
    { u: tu, w: 2.4, y0: 0.2, y1: 7, r: 1.2, p: 'sombra' }, { u: tu, w: 1.7, y0: 10.6, y1: 13.6, r: 0.85 },
    ...[-1.15, 0, 1.15].flatMap((d) => [{ u: tu + d, w: 0.75, y0: 16.1, y1: 19.2, p: 'sombra' }, { u: tu + d, w: 0.75, y0: 22.8, y1: 24.8, r: 0.37, p: 'sombra' }, { u: tu + d, w: 0.75, y0: 28, y1: 31.2 }])]
  muro(f, L, T0, T1, 0, -1, alt, rasgos, detalle)
  const TE = de(T1, 0, -90), TO = de(T0, 0, 90), luces = [{ u: 9.5, w: 1.7, y0: 35.6, y1: 37.9 }, { u: 9.5, w: 1.7, y0: 31.8, y1: 34 }, { u: 14.4, w: 1.7, y0: 35.2, y1: 37.5 }]
  muro(f, TE, 0, 16.4, 0, 24, alt, luces, detalle); f.cara([TE.at(0, -1, 0), TE.at(0.7, -1, 0), TE.at(0.7, 24, 0), TE.at(0, 24, 0)], 'ladrillo'); f.cara([TO.at(-0.7, -1, 0), TO.at(0, -1, 0), TO.at(0, 24, 0), TO.at(-0.7, 24, 0)], 'ladrillo'); f.cara([TO.at(-16.4, 24, 0), TO.at(0, 24, 0), TO.at(0, alt, 0), TO.at(-16.4, alt, 0)], 'ladrillo')
  f.cara([L.at(T1, 24, 16.4), L.at(T0, 24, 16.4), L.at(T0, alt, 16.4), L.at(T1, alt, 16.4)], 'ladrillo'); f.cara(L.pl(T0, T1, 0, 16.4).map(([x, z]) => [x, alt, z]), 'azotea')
  caja(T0, T1, 11.3, 16.4, alt - 0.1, 39.7, 'ladrillo', 'azotea')
  for (const [Q, a, b] of [[L, T0, T1], [TE, 0, 0.6], [TO, -0.6, 0]]) f.prisma(Q.pl(a, b, -0.3, 0.05), 21.9, 22.4, 'blanco')
  f.prisma(L.pl(T0, T1, -0.3, 0.05), 8.3, 8.9, 'blanco')
  cornisa(L, T0 - 0.4, T1 + 0.4, 38.3, 0.55); cornisa(TE, -0.4, 11.3, 38.3, 0.55); cornisa(TO, -11.3, 0.4, 38.3, 0.55)
  for (const u of [T0 + 0.6, T1 - 0.6]) pilastra(L, u, 1.2, 8.9, 36.6, 0.2)
  for (const u of [0.5, 10.8]) pilastra(TE, u, 1, 27, 36.6, 0.2)
  // Medios puntos de tres luces: al frente y al costado.
  const luneta = (Q, u, y, R) => {
    const N = detalle ? 14 : 8, arco = (rr, w) => Array.from({ length: N + 1 }, (_, i) => Q.at(u + rr * Math.cos(Math.PI * i / N), y + rr * Math.sin(Math.PI * i / N), w))
    f.cara(arco(R, -0.06), 'sombra'); if (!detalle) return
    for (const [a, b] of [[-0.95, -0.42], [-0.27, 0.27], [0.42, 0.95]]) { // luz de vidrio con marco blanco
      const p = (k, m) => Array.from({ length: 5 }, (_, i) => { const t = a + (b - a) * (4 - i) / 4; return [t * R * m, Math.max(0.12, Math.sqrt(Math.max(0, 1 - t * t)) * R * m - 0.12)] }).map(([x, h]) => Q.at(u + x, y + h, k))
      f.cara([Q.at(u + a * R, y + 0.06, -0.1), Q.at(u + b * R, y + 0.06, -0.1), ...p(-0.1, 1)], 'blanco'); f.cara([Q.at(u + (a + 0.05) * R, y + 0.16, -0.14), Q.at(u + (b - 0.05) * R, y + 0.16, -0.14), ...p(-0.14, 1).map((q, i) => { const m = Q.at(u + (a + b) / 2 * R, y + 0.8, -0.14); return q.map((x, j) => x + (m[j] - x) * 0.12) })], 'ventana')
    }
    const o = arco(R + 0.45, -0.16), d = arco(R, -0.16); for (let i = 0; i < N; i++) f.cara([d[i], o[i], o[i + 1], d[i + 1]], 'ladrillo', 0.85)
  }
  luneta(L, tu, 32.5, 1.85); luneta(TE, 4.3, 33.2, 2.1)
  // Balcón de ladrillo.
  caja(tu - 1.9, tu + 1.9, -1.1, 0.1, 26.1, 27.7); if (detalle) { caja(tu - 1.5, tu + 1.5, -0.75, 0.1, 25.7, 26.1); caja(tu - 2.05, tu + 2.05, -1.25, 0.1, 27.7, 27.95) }
  // Balaustrada blanca.
  const baranda = (Q, a, b, tramos) => {
    f.prisma(Q.pl(a, b, -0.35, 0), alt - 0.1, alt + 0.3, 'blanco'); f.prisma(Q.pl(a, b, -0.3, -0.02), alt + 1.25, alt + 1.5, 'blanco')
    if (!detalle) return f.prisma(Q.pl(a, b, -0.2, -0.1), alt + 0.3, alt + 1.25, 'blanco')
    for (let i = 0; i <= tramos; i++) { const u = a + (b - a) * i / tramos; f.prisma(Q.pl(u - 0.3, u + 0.3, -0.45, 0.1), alt - 0.1, alt + 1.75, 'blanco'); if (i < tramos) for (let k = 1, n = Math.round((b - a) / tramos / 0.52); k < n; k++) { const x = u + (b - a) / tramos * k / n; f.prisma(Q.pl(x - 0.09, x + 0.09, -0.26, -0.08), alt + 0.3, alt + 1.25, 'blanco', null) } }
  }
  baranda(L, T0, T1, 3); baranda(TE, 0, 11.3, 4); baranda(TO, -11.3, 0, 4)
  // Linterna octagonal, cúpula roja y asta.
  const o = L.pt(tu, 4.2), oct = Math.PI / 8 + g, poligono = (R, giro = 0) => Array.from({ length: 8 }, (_, i) => { const a = oct + giro + i * Math.PI / 4; return [o[0] + R * Math.cos(a), o[1] - R * Math.sin(a)] })
  f.prisma(poligono(2.7), alt, 42.2, 'ladrillo'); torno(f, o, [[2.95, 42.2], [2.95, 42.7], [2.55, 43], [2.55, 43.6], [2.35, 43.9], [2.05, 44]], 8, 'blanco', oct)
  f.prisma(poligono(2.05), 43.9, 47.4, 'ladrillo', null); torno(f, o, [[2.05, 47.2], [2.35, 47.5], [2.35, 47.8], [2.7, 48.1], [2.7, 48.4], [2.1, 48.5]], 8, 'blanco', oct)
  const cupula = [[2.12, 48.45], [2.1, 49.2], [1.9, 50], [1.5, 50.8], [0.95, 51.4], [0.35, 51.75], [0.2, 52]], K = detalle ? 16 : 8
  torno(f, o, cupula, K, 'lamina-roja', oct)
  poligono(2.05).forEach((a, i, p) => {
    const b = p[(i + 1) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, y, k) => [a[0] + d[0] * u - d[1] * k, y, a[1] + d[1] * u + d[0] * k]
    for (const [R, y0, k, panel] of detalle ? [[0.5, 44.2, 0.05, 'blanco'], [0.35, 44.35, 0.1, 'sombra']] : [[0.42, 44.2, 0.06, 'sombra']]) f.cara([q(l / 2 - R, y0, k), q(l / 2 + R, y0, k), ...Array.from({ length: 7 }, (_, j) => q(l / 2 + R * Math.cos(Math.PI * j / 6), 46.2 + R * Math.sin(Math.PI * j / 6), k))], panel)
  })
  f.tubo([o[0], 51.9, o[1]], [o[0], 59.6, o[1]], 0.09, 'concreto', 4); torno(f, o, [[0.05, 52], [0.28, 52.25], [0.05, 52.5]], 6, 'lamina-roja')

  // Linternilla larga y remate blanco sobre el ala derecha.
  caja(-27.6, -14.6, 4.6, 11, 25.5, 30.2, 'blanco', null)
  const ce = [[-28, 4.2], [-14.2, 4.2], [-14.2, 11.4], [-28, 11.4]].map(([u, v]) => L.at(u, 30.2, v)), cu = [[-24.5, 7.8], [-17.7, 7.8]].map(([u, v]) => L.at(u, 32, v))
  f.cara([ce[0], ce[1], cu[1], cu[0]], 'blanco'); f.cara([ce[1], ce[2], cu[1]], 'blanco'); f.cara([ce[2], ce[3], cu[0], cu[1]], 'blanco'); f.cara([ce[3], ce[0], cu[0]], 'blanco'); f.cara([...ce].reverse(), 'blanco', 0.7)
  if (detalle) for (let i = 0; i < 9; i++) { const u = -26.8 + i * 1.42; f.cara([L.at(u - 0.5, 27.4, 4.55), L.at(u + 0.5, 27.4, 4.55), L.at(u + 0.5, 29.5, 4.55), L.at(u - 0.5, 29.5, 4.55)], 'ventana') }
  torno(f, L.pt(-19.6, 7.8), [[0.95, 31.6], [0.95, 32.6], [1.25, 32.7], [0.7, 33.1], [0.6, 33.7], [0.85, 33.8], [0.3, 34.3], [0, 35.3]], detalle ? 8 : 5, 'blanco')

  // Cubo de la esquina, cubierto de hiedra, y nave baja sobre Alfonso Reyes con arcos ciegos y letrero.
  const ciego = (u, w, y0, y1) => ({ u, w, y0, y1, r: w / 2, p: 'ladrillo', hondo: 0.3 }), O = de(0, 0, -90), O2 = de(-0.3, 20.6, -90), bahias = [2.8, 6.7, 10.6, 14.5, 18.3]
  cuerpo(-13.4, 0, 0, 20.6, 25.3, [], bahias.map((u) => ciego(u, 1.9, 3.5, 20.8))); cornisa(L, -13.4, 0.35, 25.3); cornisa(O, -0.35, 20.6, 25.3)
  for (const u of [0.7, 4.75, 8.65, 12.55, 16.4, 20]) pilastra(O, u, 1.2, -1, 24.2, 0.22)
  if (detalle) for (const u of bahias) { arcoCiego(O, u, 19.85, 1.1, 1.5); for (const y of [9, 15]) f.prisma(O.pl(u - 0.95, u + 0.95, 0.12, 0.3), y, y + 0.25, 'ladrillo') }
  cuerpo(-14, -0.3, 20.6, 45.6, 19.6, [], [2, 6.2, 10.4].map((u) => ciego(u, 1.9, 3.5, 16.4))); cornisa(O2, 0, 25, 19.6, 0.25)
  for (const u of [0.1, 4.1, 8.3, 12.2]) pilastra(O2, u, 0.9, -1, 18.5, 0.2)
  f.prisma(O2.pl(0, 24.9, -0.3, 0.05), 8.7, 9.1, 'concreto')
  f.prisma(O2.pl(12.9, 18.1, -0.3, 0), 9.6, 15.6, 'blanco')
  if (detalle) for (const [y, letras] of [[14, [2, 8]], [12.4, [2, 9]], [10.7, [1, 3]]]) { const n = letras[0] + letras[1] - 1; for (let i = 0; i < n; i++) { const u = 15.5 + (i - (n - 1) / 2) * 0.45; f.cara([O2.at(u - 0.15, y, -0.34), O2.at(u + 0.15, y, -0.34), O2.at(u + 0.15, y + (i ? 0.5 : 0.75), -0.34), O2.at(u - 0.15, y + (i ? 0.5 : 0.75), -0.34)], 'sombra') } }
  // Hiedra: manto irregular sobre el sur y buena parte del oriente.
  const manto = (Q, ancho, tope, borde) => {
    if (!detalle) return f.cara([Q.at(0, 0, -0.45), Q.at(ancho, 0, -0.45), Q.at(ancho * (borde ? 0.8 : 1), tope, -0.45), Q.at(0, tope, -0.45)], 'verde')
    const nu = Math.round(ancho / 1.1), ny = 19, m = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => { const fin = borde ? borde(j / ny) * (0.94 + 0.12 * r()) : ancho; return Q.at(fin * i / nu, tope * j / ny + (j === ny ? r() * 0.35 : 0), i === 0 || (i === nu && !borde) ? -0.45 : -0.42 - 0.38 * r()) }))
    for (let j = 0; j < ny; j++) for (let i = 0; i < nu; i++) { const t = 0.8 + 0.4 * r(); f.cara([m[j][i], m[j][i + 1], m[j + 1][i + 1]], 'verde', t); f.cara([m[j][i], m[j + 1][i + 1], m[j + 1][i]], 'verde', t * 0.92) }
  }
  const S = de(-13.4, 0); manto(S, 13.85, 25.2); manto(de(0, -0.45, -90), 12.6, 25.2, (t) => 12.6 - 2.6 * t + (t > 0.55 && t < 0.75 ? -1.4 : 0) + (t > 0.93 ? 2.4 : 0))
  // Tanques, chimenea y barandal de la azotea.
  for (const [u, v, h] of [[-8, 5.5, 31.3], [-4, 7.2, 30.4]]) { torno(f, L.pt(u, v), [[1.15, 24.4], [1.15, h - 0.6], [0.7, h], [0, h + 0.1]], detalle ? 12 : 6, 'blanco'); if (detalle) torno(f, L.pt(u, v), [[1.2, h - 2.6], [1.95, h - 2.6], [1.95, h - 2.45], [1.2, h - 2.45]], 12, 'concreto') }
  torno(f, L.pt(-3, 14), [[0.65, 24.4], [0.65, 28.5], [1.35, 29], [1.35, 29.3], [0, 29.3]], detalle ? 12 : 6, 'concreto')
  if (detalle) for (const [Q, a, b] of [[S, 0, 13.2], [O, 0.3, 20.4]]) { for (const y of [25.9, 26.4]) f.tubo(Q.at(a, y, 0.35), Q.at(b, y, 0.35), 0.035, 'concreto', 3); for (let i = 0; i <= 8; i++) { const u = a + (b - a) * i / 8; f.tubo(Q.at(u, 25.2, 0.35), Q.at(u, 26.4, 0.35), 0.035, 'concreto', 3) } }

  // Resto de la planta en volúmenes sencillos, porque comparte huella con el edificio histórico.
  caja(-40.6, -14.6, 17, 31, -1, 29, 'concreto', null)
  for (const [a, b] of [[17, 24], [31, 24]]) f.cara((a < b ? [[-40.6, 29, a], [-14.6, 29, a], [-14.6, 33, b], [-40.6, 33, b]] : [[-14.6, 29, a], [-40.6, 29, a], [-40.6, 33, b], [-14.6, 33, b]]).map(([u, y, v]) => L.at(u, y, v)), 'concreto')
  f.cara([L.at(-14.6, 29, 17), L.at(-14.6, 29, 31), L.at(-14.6, 33, 24)], 'concreto'); f.cara([L.at(-40.6, 29, 31), L.at(-40.6, 29, 17), L.at(-40.6, 33, 24)], 'concreto')
  caja(-40.6, -14, 31, 45.6, -1, 18.5, 'concreto', 'azotea')
  const plano = (p, y, panel = 'concreto') => solido(f, P(p), -1, y, panel, 'azotea')
  plano([[-42.5, 21], [-15.6, 21], [-15.3, 42], [-42.5, 42]], 26.5, 'ladrillo'); plano([[-42.5, 42], [-15.3, 42], [-15, 55], [-42.5, 55]], 36); plano([[-42.5, 55], [-15, 55], [-14.2, 70.6], [-42.5, 70.9]], 10)
  plano([[-125, 25], [-53, 25], [-53, 71], [-125, 72]], 19.5); plano([[-165, 22], [-125, 22], [-125, 47], [-165, 47]], 12.5); plano([[-207, 47], [-125, 47], [-125, 72], [-207.2, 72.9]], 13); plano([[-243.8, 59.5], [-207, 32], [-207, 67.7], [-229, 61.8], [-236.6, 68.4]], 15)
  plano([[-90, -25], [-56, -25], [-56, 16], [-90, 16]], 18); plano([[-165, 0.3], [-92, -54.6], [-92, 22], [-165, 22]], 16); plano([[-92, -54.6], [-80.9, -63], [-80.3, -41.5], [-59.4, -41.3], [-59.7, -25], [-92, -25]], 5.5)
  return f
}
