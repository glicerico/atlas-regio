// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, cinta, ESTIMADA, lugar, P, perfil, solido, vano, vanos } from '../piezas.mjs'

export const PANELES = { piedra: [0, '#ab9f88'], cantera: [1, '#c4aca1'], concreto: [2, '#9b8f80'], teja: [3, '#a15746'], ventana: [4, '#37322f'], mosaico: [5, '#ab8f50'], madera: [6, '#6d3d27'], azotea: [7, '#dcd7ca'] }
export const ficha = {
  name: 'Parroquia de Nuestra Señora del Carmen', center: [-100.3613, 25.6748], height_m: 22, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['Iglesia del Carmen'], estimada: true, lista: false, quita: [[2, 6, 18], [3, -19, 15]], vista: { zoom: 18.2, rumbo: 205, inclinacion: 68 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0.7, 24.3, 180), S = 0.6, B = 8.4, T = 4.35, A = B - T // piso del templo, medio ancho, lado de la torre, medio vano central
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), S + y0, S + y1, p, t)
  const at = (u, y, v) => L.at(u, S + y, v), pf = (pts, v0, v1, p, c = p) => perfil(f, L, pts.map(([u, y]) => [u, S + y]), v0, v1, p, c)
  // Naves laterales de cantera con ventanas altas de medio punto.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-B, -5.4] : [5.4, B]; caja(a, b, T, 33, -1.6, 6.5, 'cantera', 'azotea'); caja(Math.min(s * B, s * (B + 0.2)), Math.max(s * B, s * (B + 0.2)), T, 33, 6.3, 6.8, 'concreto')
    const [p, q] = s < 0 ? [L.pt(-B, 32.4), L.pt(-B, T)] : [L.pt(B, T), L.pt(B, 32.4)]
    if (detalle) vanos(f, p, q, 9, S + 1, 1.7, 3.9, 'concreto', { redondo: true, s: 0.06 })
    vanos(f, p, q, 9, S + 1.1, 1.2, 3.55, 'ventana', { redondo: detalle, s: 0.12 })
    caja(Math.min(s * B, s * (B + 0.12)), Math.max(s * B, s * (B + 0.12)), T, 32.4, -1.6, 0.9, 'piedra')
  }
  if (detalle) for (const [v, l] of [[6.2, 3.2], [10.2, 2.6], [14, 2.6]]) caja(-B + 0.5, -B + 2.4, v, v + l, 6.9, 8.6, 'azotea') // aire acondicionado sobre la nave oriente
  // Nave central de bóveda con costillas y ábside redondeado.
  const n = detalle ? 10 : 6, boveda = arco(0, 9.2, 5.5, n, 3.2)
  caja(-5.4, 5.4, 1.2, 34, 6, 9.2, 'cantera', null)
  for (let i = 0; i < n; i++) { const [a, b] = [boveda[i], boveda[i + 1]]; f.cara([at(a[0], a[1], 1.4), at(a[0], a[1], 36), at(b[0], b[1], 36), at(b[0], b[1], 1.4)], 'teja'); f.cara([at(a[0], a[1], 36), at(0, 10.9, 41), at(b[0], b[1], 36)], 'teja') }
  if (detalle) for (const v of [10.5, 21.5, 35.5]) cinta(f, { at }, boveda, arco(0, 9.2, 5.62, n, 3.34), v, v + 0.4, 'teja')
  // Cuerpo trasero de tres niveles con techo rojo.
  solido(f, P([[-10.9, -8.4], [-10.7, -24.9], [4.5, -24.6], [5.1, -33.2], [16.8, -32.9], [14.9, -8.4]]), -1, S + 10.6, 'cantera', 'teja')
  { const p = P([[-10.7, -24.9], [4.5, -24.6], [16.8, -32.9], [14.9, -8.4]]); for (const y of [2, 5.4, 8.6]) { vanos(f, p[0], p[1], 5, y, 1.4, 1.5, 'ventana'); vanos(f, p[2], p[3], 7, y, 1.4, 1.5, 'ventana') } }
  solido(f, P([[9.1, -8.4], [14.9, -8.4], [13.9, 4], [9.1, 3.8]]), -1, S + 3.4, 'cantera', 'azotea')
  // Fachada: hastial de cantera con remate festonado y medallón de la Virgen.
  pf([[-A, 5], [A, 5], [A, 10.1], [0, 12.7], [-A, 10.1]], 0.9, 1.5, 'cantera')
  for (const s of [-1, 1]) {
    pf([[s * A, 9.6], [s * A, 10.25], [0, 13], [0, 12.35]], 0.7, 1.7, 'concreto')
    if (detalle) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, u = s * A * (1 - t), y = 9.5 + 2.75 * t, k = 0.68; f.cara([[u - 0.29, y - 0.1 - s * 0.29 * k * -1], [u + 0.29, y - 0.1 + s * -0.29 * k], ...arco(u, y, 0.29, 6, 0.3).map(([x, z]) => [x, z - (x - u) * s * k])].map(([x, z]) => at(x, z, 0.66)), 'cantera') }
  }
  const disco = (y, r, v, p, m = detalle ? 24 : 12) => f.cara(Array.from({ length: m }, (_, i) => at(r * Math.cos(i / m * 2 * Math.PI), y + r * Math.sin(i / m * 2 * Math.PI), v)), p)
  disco(9, 1.62, 0.8, 'concreto'); disco(9, 1.36, 0.74, 'mosaico')
  if (detalle) { f.cara([at(-0.75, 8, 0.7), at(0.8, 8, 0.7), at(0.42, 9.3, 0.7), at(0, 9.7, 0.7), at(-0.42, 9.2, 0.7)], 'madera'); f.cara(Array.from({ length: 10 }, (_, i) => at(0.05 + 0.22 * Math.cos(i * Math.PI / 5), 9.55 + 0.26 * Math.sin(i * Math.PI / 5), 0.67)), 'azotea') }
  // Friso con letrero, tres puertas bajo toldos y pilares.
  caja(-A, A, 0.55, 1.2, 5, 5.65, 'concreto'); caja(-A + 0.1, A - 0.1, 0.5, 0.6, 5.1, 5.5, 'madera')
  if (detalle) for (const [u, l] of [[-1.5, 1.7], [1.1, 2.6]]) caja(u - l / 2, u + l / 2, 0.44, 0.5, 5.22, 5.4, 'mosaico')
  caja(-A, A, 1.5, 1.8, 0, 5, 'cantera'); caja(-A, A, 0.9, 1.5, 4.2, 5, 'cantera')
  for (const u of [-2.9, 0, 2.9]) {
    const a = L.pt(-A, 1.5), b = L.pt(A, 1.5); vano(f, a, b, A + u, S, 2.3, 3.2, 'madera', { s: 0.05 }); vano(f, a, b, A + u, S, 1.7, 2.9, 'ventana', { s: 0.1 })
    const [m, k] = detalle ? [8, 3] : [4, 1], q = (i, j) => { const t = Math.PI * i / m, h = Math.PI / 2 * j / k; return at(u + 1.4 * Math.cos(t), 3.1 + 1.45 * Math.sin(t) * Math.cos(h), 0.9 - 1.3 * Math.sin(t) * Math.sin(h)) }
    for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) f.cara([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], 'azotea', i % 2 ? 0.8 : 0.94)
  }
  for (const u of [-1.45, 1.45]) caja(u - 0.17, u + 0.17, 0.9, 1.6, 0, 4.2, 'concreto')
  // Dos torres gemelas de piedra con campanario abierto y techo de teja.
  for (const s of [-1, 1]) {
    const cu = s * (B - T / 2), h = T / 2, losa = (o, y0, y1, p = 'concreto') => caja(cu - h - o, cu + h + o, -o, T + o, y0, y1, p)
    losa(0.12, -1.6, 0.7, 'piedra'); losa(0, 0.7, 11.6, 'piedra'); losa(0.18, 8.2, 8.5); losa(0.24, 11.55, 11.9); losa(0.22, 15.3, 15.6); losa(0, 15.6, 17.1, 'piedra')
    const caras = [0, 90, 180, 270].map((g) => lugar(0.7 - cu, 24.3 - h, 180 + g))
    if (detalle) for (const K of caras) { // arcos abiertos: pilares, enjutas y barandal
      const kj = (u0, u1, v0, v1, y0, y1, p) => f.prisma(K.pl(u0, u1, v0, v1), S + y0, S + y1, p, null)
      kj(-h, -h + 0.62, -h, -h + 0.62, 11.9, 15.3, 'piedra'); kj(-0.21, 0.21, -h, -h + 0.45, 11.9, 15.3, 'concreto')
      for (const c of [-0.88, 0.88]) {
        const d = arco(c, 13.9, 0.67, 5), q = (u, y, v) => K.at(u, y + S, v)
        for (let i = 0; i + 1 < d.length; i++) { const [a, b] = [d[i], d[i + 1]], p = [b, a, [a[0], 15.3], [b[0], 15.3]]; f.cara(p.map(([u, y]) => q(u, y, -h)), 'piedra'); f.cara([...p].reverse().map(([u, y]) => q(u, y, -h + 0.45)), 'piedra'); f.cara([q(...a, -h), q(...b, -h), q(...b, -h + 0.45), q(...a, -h + 0.45)], 'concreto', 0.85) }
        arco(c, 13.9, 0.86, 5).forEach((b, i, r) => { if (i) f.cara([d[i], d[i - 1], r[i - 1], b].map(([u, y]) => K.at(u, y + S, -h - 0.08)), 'concreto') })
        for (const z of [-0.77, 0.77]) kj(c + z - 0.1, c + z + 0.1, -h - 0.08, -h + 0.02, 11.9, 13.9, 'concreto')
        kj(c - 0.67, c + 0.67, -h + 0.2, -h + 0.26, 12.7, 12.76, 'ventana'); for (const z of [-0.4, 0, 0.4]) f.cara([[-0.04, 11.9], [0.04, 11.9], [0.04, 12.7], [-0.04, 12.7]].map(([u, y]) => K.at(c + z + u, y + S, -h + 0.2)), 'ventana')
      }
      const a = K.pt(-h, -h), b = K.pt(h, -h); vano(f, a, b, h, S + 16.35, T, 0.75, 'concreto', { s: 0.06 }); vanos(f, a, b, 7, S + 16.2, 0.45, 0.62, 'piedra', { redondo: true, s: 0.1 })
    } else { losa(0, 11.9, 15.3, 'piedra'); for (const K of caras) vanos(f, K.pt(-h + 0.4, -h), K.pt(h - 0.4, -h), 2, S + 12.1, 1.3, 2.5, 'ventana', { redondo: true }) }
    { const K = lugar(0.7 - cu, 24.3 - h, 180 + s * -90), a = K.pt(-h, -h), b = K.pt(h, -h); for (const y of [5.6, 9]) { if (detalle) vano(f, a, b, h, S + y - 0.2, 1.5, 2.4, 'concreto', { redondo: true, s: 0.08 }); vano(f, a, b, h, S + y, 0.95, 1.95, 'ventana', { redondo: true, s: 0.14 }) } }
    losa(0.4, 17.1, 17.35); const q = L.pl(cu - h - 0.42, cu + h + 0.42, -0.42, T + 0.42), c = at(cu, 18.7, h)
    q.forEach(([x, z], i) => { const [w, k] = q[(i + 1) % 4]; f.cara([[x, S + 17.35, z], [w, S + 17.35, k], c], 'teja', 0.72) })
    caja(cu - 0.3, cu + 0.3, h - 0.3, h + 0.3, 18.4, 19.1, 'concreto'); caja(cu - 0.09, cu + 0.09, h - 0.09, h + 0.09, 19.1, 21.4, 'concreto'); caja(cu - 0.75, cu + 0.75, h - 0.09, h + 0.09, 20.5, 20.68, 'concreto')
  }
  // Escalinata entre jardineras de piedra.
  for (let i = 0; i < 6; i++) if (detalle || i === 5) caja(-6.4 + i * 0.35, 6.4 - i * 0.35, -4.2 + i * 0.5, 1.6, -1.6, -0.5 + i * 0.1, 'concreto')
  for (const s of [-1, 1]) { const a = s * 6.5, b = s * 9.6, [u0, u1] = [Math.min(a, b), Math.max(a, b)]; caja(u0, u1, -4.3, -1, -1.6, 0.6, 'piedra') }
  return f
}
