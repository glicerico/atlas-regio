// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, tapa, torno, vano } from '../piezas.mjs'

export const PANELES = {
  blanco: [0, '#efece4'], cantera: [1, '#b28c80'], vidrio: [2, '#a9c0ba'], madera: [3, '#4b3a31'],
  azotea: [4, '#dedad0'], piedra: [5, '#96948d'], sombra: [6, '#57544e'], luz: [7, '#f6efd2'],
}
export const ficha = {
  name: 'Palacio Municipal de Guadalupe', center: [-100.26, 25.6773], height_m: 14.6, height_source: ESTIMADA,
  visor: { categoria: 'Historia', lista: false, alias: ['Presidencia Municipal de Guadalupe', 'Museo Ciudad Guadalupe'], estimada: true, iluminado: false, quita: [[1.5, 1.9, 14]], vista: { zoom: 18.4, rumbo: 286, inclinacion: 66 } },
}
export function construir(detalle) {
  // La fachada mira al oriente, a la plaza; u al norte, v hacia adentro (poniente).
  const f = new Forma(PANELES), L = lugar(16.3, 1.9, -90), W = 18.7, PISO = 1.6
  const cajas = (K) => (u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(K.pl(u0, u1, v0, v1), y0, y1, p, t), caja = cajas(L)
  const cara = (pts, v, p, t) => f.cara(pts.map(([u, h]) => L.at(u, h, v)), p, t)
  const pretil = (K, u0, u1, v0, v1, y, alto, g = 0.3) => { // azotea hundida con pretil
    const a = K.pl(u0, u1, v0, v1), b = K.pl(u0 + g, u1 - g, v0 + g, v1 - g)
    a.forEach((p, i) => { const j = (i + 1) % 4, [q, r, s] = [a[j], b[j], b[i]]; f.cara([[p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], [s[0], y, s[1]]], 'blanco'); f.cara([[s[0], y, s[1]], [r[0], y, r[1]], [r[0], y - alto, r[1]], [s[0], y - alto, s[1]]], 'blanco', 0.85) })
    tapa(f, b, y - alto, 'azotea')
  }

  // Cuerpo alto liso, con un cubo en cada extremo del frente.
  f.prisma(L.pl(-W, W, 9, 29.4), -1, 12.3, 'blanco', null); pretil(L, -W, W, 9, 29.4, 12.3, 0.7)
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-W + 1.2, -W + 5.6] : [W - 5.6, W - 1.2]; caja(a, b, 8.4, 12.6, 6, 13.5); if (detalle) caja(a + 0.15, b - 0.15, 8.55, 12.4, 13.5, 13.7) }
  const frente = [L.pt(-W, 9), L.pt(W, 9)] // de los costados y el fondo no hay fotos: van lisos
  for (const t of [-2.2, 0.4, 3]) vano(f, ...frente, W + t, 9.3, 0.9, 1.7, 'sombra', { s: 0.05, tinte: 1.5 })

  // Cuerpo bajo del frente: dos pabellones y el pórtico al centro.
  const P = 9.9, C = 7.2 // medio pórtico y altura de la cornisa
  caja(-W, W, 4.2, 9, -1, PISO, 'blanco')
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W, -P] : [P, W], m = (a + b) / 2
    caja(a, b, 0, 9, -1, C - 0.5)
    for (const o of [-1.15, 1.15]) { // ventanas altas de madera
      cara([[m + o - 0.85, PISO + 0.5], [m + o + 0.85, PISO + 0.5], [m + o + 0.85, 5.3], [m + o - 0.85, 5.3]], -0.05, 'madera', 1)
      if (detalle) { for (const d of [-0.42, 0, 0.42]) caja(m + o + d - 0.03, m + o + d + 0.03, -0.1, 0, PISO + 0.5, 5.3, 'madera'); caja(m + o - 1, m + o + 1, -0.18, 0, 5.3, 5.45); caja(m + o - 1, m + o + 1, -0.2, 0, PISO + 0.3, PISO + 0.48) }
    }
    for (const u of detalle ? [a + 0.45, m - 2.6, m + 2.6, b - 0.45] : []) { caja(u - 0.38, u + 0.38, -0.2, 0, PISO, 5.9); if (detalle) caja(u - 0.5, u + 0.5, -0.32, 0, 5.75, 6.05) }
    // Frontón curvo sobre la cornisa.
    const n = detalle ? 10 : 4, r = 2.9, h = 1.25, ar = arco(m, C + 0.1, r, n, h), den = arco(m, C + 0.1, r - 0.35, n, h - 0.32)
    perfil(f, L, ar, 0, 0.5, 'blanco'); if (detalle) cinta(f, L, den, ar, -0.35, 0, 'blanco')
  }
  // Cornisa corrida y azotea del frente.
  caja(-W - 0.1, W + 0.1, -0.25, 9, C - 0.5, C - 0.25); caja(-W - 0.3, W + 0.3, -0.55, 9, C - 0.25, C + 0.1, 'blanco', 'azotea')
  if (detalle) { caja(-P, P, 0, 0.4, C + 0.1, C + 0.65); caja(-W, W, 5.6, 5.9, C + 0.1, C + 0.5) }
  // Pórtico de cinco claros: columnas y arquitrabe de cantera rosa, cancel de cristal al fondo.
  caja(-P, P, 0, 0.65, 5.75, C - 0.5, 'cantera'); f.cara([L.at(-P, 5.75, 4.2), L.at(P, 5.75, 4.2), L.at(P, 5.75, 0.6), L.at(-P, 5.75, 0.6)], 'blanco', 0.8)
  caja(-P, P, 4.2, 4.5, PISO, 5.75, 'vidrio'); caja(-P, P, 0, 4.2, -1, PISO, 'blanco', 'piedra')
  for (let i = 0; i <= 5; i++) {
    const u = -P + 2 * P * i / 5, borde = i === 0 || i === 5, o = L.pt(borde ? u - Math.sign(u) * 0.25 : u, 0.33)
    if (detalle) { torno(f, o, [[0.36, PISO], [0.36, PISO + 0.25], [0.29, PISO + 0.35], [0.25, 5.1], [0.33, 5.2], [0.42, 5.6]], 8, 'cantera'); f.prisma(L.pl(u - (borde && u > 0 ? 0.7 : 0.45), u + (borde && u < 0 ? 0.7 : 0.45), -0.1, 0.75), 5.55, 5.75, 'cantera') } else f.prisma(L.pl(u - 0.28, u + 0.28, 0.05, 0.6), PISO, 5.75, 'cantera', null)
    if (detalle && i < 5) { const m = u + P / 5; for (const d of [-0.98, 0.98]) caja(m + d - 0.04, m + d + 0.04, 4.1, 4.2, PISO, 5.75, 'blanco'); cara(i === 2 ? [[m - 0.9, PISO], [m + 0.9, PISO], [m + 0.9, 4.3], ...arco(m, 4.3, 0.9, 6).slice(1)] : [[m - 0.75, PISO], [m + 0.75, PISO], [m + 0.75, 4.2], [m - 0.75, 4.2]], 4.05, i === 2 ? 'madera' : 'vidrio', i === 2 ? 0.8 : 0.45) }
  }
  // Arco de la campana sobre el claro central.
  if (detalle) { const n = 10; cinta(f, L, arco(0, C + 0.6, 1.9, n, 0.95), arco(0, C + 0.6, 2.2, n, 1.25), 0, 0.35, 'blanco'); torno(f, L.pt(0, 0.18), [[0.24, 7.85], [0.2, 8], [0.13, 8.25], [0, 8.4]], 6, 'madera') }

  // Terrazas con balaustrada y escalinata al centro.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W + 0.4, -4.4] : [4.4, W - 0.4]
    caja(a, b, -6.6, 0, -1, PISO, 'blanco', 'piedra')
    const baranda = (p, q, n) => { // de [u, v] a [u, v]
      const g = 0.14, u0 = Math.min(p[0], q[0]) - g, u1 = Math.max(p[0], q[0]) + g, v0 = Math.min(p[1], q[1]) - g, v1 = Math.max(p[1], q[1]) + g
      if (detalle) caja(u0, u1, v0, v1, PISO + 0.72, PISO + 0.9); if (detalle) for (let i = 0; i <= n; i++) { const t = i / n, u = p[0] + (q[0] - p[0]) * t, v = p[1] + (q[1] - p[1]) * t, w = i % 5 ? 0.075 : 0.15; caja(u - w, u + w, v - w, v + w, PISO, PISO + 0.72) } else caja(u0, u1, v0, v1, PISO, PISO + 0.9)
    }
    baranda([a + 0.2, -6.4], [b - 0.2, -6.4], 30); baranda([s < 0 ? a + 0.2 : b - 0.2, -6.4], [s < 0 ? a + 0.2 : b - 0.2, -0.2], 15)
    // Alfarda inclinada a los lados de la escalera.
    if (!detalle) continue
    const e = s < 0 ? [-4.4, -4] : [4, 4.4], q = [[0, -1], [0, PISO + 0.5], [-2.4, PISO + 0.5], [-7, 0.5], [-7, -1]]
    f.cara(q.map(([v, y]) => L.at(e[0], y, v)).reverse(), 'blanco'); f.cara(q.map(([v, y]) => L.at(e[1], y, v)), 'blanco')
    for (let i = 1; i + 1 < q.length; i++) f.cara([L.at(e[0], q[i + 1][1], q[i + 1][0]), L.at(e[1], q[i + 1][1], q[i + 1][0]), L.at(e[1], q[i][1], q[i][0]), L.at(e[0], q[i][1], q[i][0])], 'blanco')
  }
  const pasos = detalle ? 9 : 2
  for (let i = 0; i < pasos; i++) caja(-4, 4, -6.4 + 4.2 * i / pasos, 0, -1, PISO * (i + 1) / pasos, 'piedra')
  if (detalle) for (const u of [9, 13.4]) { f.tubo(L.at(u, PISO, -4.4), L.at(u, PISO + 2.5, -4.4), 0.05, 'sombra', 3); torno(f, L.pt(u, -4.4), [[1.5, PISO + 2.2], [0, PISO + 2.8]], 6, 'sombra') } // sombrillas del café

  // Torre del reloj, suelta entre el palacio y la parroquia.
  const T = lugar(17.6, -24.9, -90), t = cajas(T), R = 1.75, caras = (r, fn) => { const p = T.pl(-r, r, -r, r); p.forEach((a, i) => fn(a, p[(i + 1) % 4], 2 * r)) }
  const cono = (r0, r1, y0, y1, p) => { const a = T.pl(-r0, r0, -r0, r0), b = T.pl(-r1, r1, -r1, r1); a.forEach((q, i) => { const j = (i + 1) % 4; f.cara([[q[0], y0, q[1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]]], p) }) }
  t(-2.5, 2.5, -2.5, 2.5, -1, 0.5); cono(2.5, R + 0.1, 0.5, 1.5, 'blanco')
  t(-R, R, -R, R, 1.4, 8); t(-R - 0.3, R + 0.3, -R - 0.3, R + 0.3, 8, 8.3); t(-R + 0.1, R - 0.1, -R + 0.1, R - 0.1, 8.3, 11.3); t(-R - 0.2, R + 0.2, -R - 0.2, R + 0.2, 11.3, 11.6)
  caras(R, (a, b, l) => {
    if (detalle) for (let i = 0; i < 9; i++) for (const s of [0, 1]) { const w = i % 2 ? 0.34 : 0.6; vano(f, a, b, s ? l - w / 2 : w / 2, 1.6 + i * 0.68, w, 0.6, 'blanco', { s: 0.05, tinte: 0.86 }) } // esquinas dentadas
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = (u, y, s) => [a[0] + d[0] * u - d[1] * s, y, a[1] + d[1] * u + d[0] * s]
    f.cara([o(l / 2, 6.1, 0.06), o(l / 2 + 0.33, 6.55, 0.06), o(l / 2, 7, 0.06), o(l / 2 - 0.33, 6.55, 0.06)], 'sombra')
    const disco = (r, s, p, n, k) => f.cara(Array.from({ length: n }, (_, i) => o(l / 2 + r * Math.cos(i / n * 2 * Math.PI), 9.85 + r * Math.sin(i / n * 2 * Math.PI), s)), p, k), n = detalle ? 16 : 6
    disco(1.12, -0.04, 'blanco', n, 0.8); disco(0.95, 0, 'luz', n)
    if (detalle) { f.tubo(o(l / 2, 9.85, 0.04), o(l / 2 + 0.05, 10.6, 0.04), 0.035, 'sombra', 3); f.tubo(o(l / 2, 9.85, 0.04), o(l / 2 + 0.45, 10.05, 0.04), 0.045, 'sombra', 3) }
  })
  // Campanario abierto con frontoncitos y remates en las esquinas.
  const H = 0.98
  if (detalle) {
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) t(i * H - 0.13 + (i ? -i * 0.03 : 0), i * H + 0.13, j * H - 0.13, j * H + 0.13, 11.6, 13.2)
    torno(f, T.pt(0, 0), [[0.5, 12.2], [0.42, 12.45], [0.3, 12.95], [0, 13.1]], 8, 'madera')
    for (const i of [-1, 1]) for (const j of [-1, 1]) torno(f, T.pt(i * 1.6, j * 1.6), [[0.16, 11.6], [0.24, 11.95], [0.08, 12.2], [0, 12.4]], 6, 'blanco')
  } else { t(-H, H, -H, H, 11.6, 13.2); caras(H, (a, b, l) => vano(f, a, b, l / 2, 11.8, 1.2, 1.2, 'sombra', { s: 0.04 })) }
  t(-H - 0.15, H + 0.15, -H - 0.15, H + 0.15, 13.1, 13.75); t(-H - 0.3, H + 0.3, -H - 0.3, H + 0.3, 13.75, 13.95)
  if (!detalle) cono(H + 0.3, 0.05, 13.95, 14.6, 'blanco')
  else for (const K of [T, lugar(17.6, -24.9, 0)]) { const q = [[-H - 0.3, 13.95], [H + 0.3, 13.95], [0, 14.6]]; perfil(f, K, q, -H - 0.3, -H - 0.05, 'blanco'); perfil(f, K, q, H + 0.05, H + 0.3, 'blanco') }
  return f
}
