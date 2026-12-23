// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { P, lugar, solido } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#54687f'], oscuro: [1, '#333b45'], 'vidrio-claro': [2, '#c6d9de'], 'vidrio-claro2': [3, '#9dbac3'], luz: [4, '#dcebf0'], concreto: [5, '#c9c5bc'], blanco: [6, '#e2e0da'], azotea: [7, '#a9aaa8'] }
export const ficha = {
  name: 'Torre Helicón', center: [-100.32445, 25.6446], height_m: 156.2,
  height_source: 'https://www.skyscrapercenter.com/building/helicon/11384',
  visor: { categoria: 'Torres', alias: ['Helicon Tower', 'Helicón'], quita: [[0, 0, 18]], vista: { zoom: 16.6, rumbo: 32, inclinacion: 68 } },
}
const H = 156.2, TECHO = 129, U0 = -8, U1 = 24, PISO = 3.9
// Cara sur del volumen claro: vuela sobre la plaza y se mete conforme sube.
const sur = (y) => -16.5 + (y - 34) / (H - 34) * 8.5

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(29), L = lugar(0, 0, -16.2)
  const cuerpo = { r, detalle, piso: PISO, pano: 4, losa: 'oscuro', canto: 1.05, saliente: 0.1, sencilla: true, variacion: 0.16 }
  const lados = (p, y0, y1, o, menos = []) => p.forEach((a, i) => menos.includes(i) || muro(f, a, p[(i + 1) % 4], y0, y1, { ...cuerpo, ...o }))
  // Cuerpo de vidrio oscuro con franjas en cada losa.
  lados(L.pl(U0, U1, 1, 20.6), -1, TECHO)
  f.cara(L.pl(U0, U1, 1, 20.6).map(([x, z]) => [x, TECHO, z]), 'azotea')
  // Volumen claro: paños verticales de dos tonos al azar.
  const claro = (y) => (r() < 0.62 ? (y > TECHO + 3 ? 'luz' : 'vidrio-claro') : 'vidrio-claro2')
  const tramo = (a, b, k) => Array.from({ length: k }, (_, i) => a + (b - a) * i / k), filas = [...tramo(34, 63, detalle ? 7 : 2), ...tramo(63, TECHO, detalle ? 17 : 5), ...tramo(TECHO, H, detalle ? 7 : 2), H]
  const pano = (a, b, y0, y1, n) => { for (let i = 0; i < n; i++) { const m = (s, t) => s.map((v, k) => v + (t[k] - v) * i / n), q = (s, t) => s.map((v, k) => v + (t[k] - v) * (i + 1) / n); const c = claro(y0); f.cara([m(a[0], b[0]), q(a[0], b[0]), q(a[1], b[1]), m(a[1], b[1])], c, 0.9 + 0.2 * r()) } }
  const u0 = U0 - 0.2, u1 = U1 + 0.2, n = detalle ? 1 : 4
  filas.slice(0, -1).forEach((y, k) => {
    const s = filas[k + 1], a = sur(y), b = sur(s)
    const frente = (p, q, m) => pano([L.at(p, y, a), L.at(p, s, b)], [L.at(q, y, a), L.at(q, s, b)], y, s, Math.max(1, Math.round(m / n)))
    if (s < 63.1 || y > TECHO - 0.1) frente(u0, u1, 20)
    else { frente(u0, U0 + 2, 1); frente(U1 - 1, u1, 1) }
    pano([L.at(u0, y, 1), L.at(u0, s, 1)], [L.at(u0, y, a), L.at(u0, s, b)], y, s, detalle ? 7 : 2)
    pano([L.at(u1, y, a), L.at(u1, s, b)], [L.at(u1, y, 1), L.at(u1, s, 1)], y, s, detalle ? 7 : 2)
  })
  // Arranque en diagonal: el borde de afuera queda más alto que el de adentro.
  for (const [u, giro] of [[u0, 1], [u1, 0]]) { const t = [L.at(u, 34, -16.5), L.at(u, 26, 1), L.at(u, 34, 1)]; f.cara(giro ? [t[0], t[1], t[2]].reverse() : t, 'vidrio-claro') }
  f.cara([L.at(u0, 26, 1), L.at(u1, 26, 1), L.at(u1, 34, -16.5), L.at(u0, 34, -16.5)], 'concreto', 0.75)
  // Remate: caja de vidrio que sigue sobre la azotea.
  const [, , c, d] = L.pl(u0, u1, 0, 1); muro(f, c, d, TECHO, H, { ...cuerpo, vidrio: 'vidrio-claro2', losa: 'vidrio', canto: 0.4, variacion: 0.25 })
  f.cara([L.at(u0, H, sur(H)), L.at(u1, H, sur(H)), L.at(u1, H, 1), L.at(u0, H, 1)], 'azotea')
  // Vidrio oscuro a plomo que sale de la cara inclinada.
  const v = sur(63) - 0.1, caja = L.pl(U0 + 2, U1 - 0.6, v, 0)
  lados(caja, 63, TECHO, {}, [2]); f.cara(caja.map(([x, z]) => [x, TECHO, z]), 'azotea')
  f.cara([...caja].reverse().map(([x, z]) => [x, 63, z]), 'oscuro')
  // Cubo de vidrio que abraza la esquina noroeste.
  const cubo = L.pl(U0 - 3.6, U0 + 11, 9, 24)
  lados(cubo, 80, 97.5, { vidrio: 'vidrio-claro2', losa: 'oscuro', canto: 0.6, piso: 4.37, pano: 2.4, variacion: 0.4 })
  f.cara(cubo.map(([x, z]) => [x, 97.5, z]), 'azotea'); f.cara([...cubo].reverse().map(([x, z]) => [x, 80, z]), 'oscuro')
  // Alero de la azotea, abierto hacia el poniente y el norte.
  const e = [[U0 - 5, 1.2, 133], [U1 + 0.5, 1.2, 131.4], [U1 + 0.5, 24.6, 131.4], [U0 - 5, 24.6, 133]], losa = (h) => e.map(([u, w, y]) => L.at(u, y + h, w))
  f.cara(losa(0.7), 'blanco'); f.cara(losa(0).reverse(), 'blanco', 0.8)
  e.forEach((_, i) => { const j = (i + 1) % 4, a = losa(0), b = losa(0.7); f.cara([a[i], a[j], b[j], b[i]], 'blanco') })
  if (detalle) {
    for (let i = 0; i < 12; i++) { const w = 2.5 + i * 2; f.tubo(L.at(U0 - 4.9, 132.9, w), L.at(U0 + 3, 132.4, w), 0.18, 'oscuro', 3) }
    for (const [a, b] of [[U0 + 1, 19.6], [U0 + 12, 19.6], [U1 - 1, 19.6], [U0 + 1, 8]]) f.tubo(L.at(a, TECHO, b), L.at(a, 132, b), 0.3, 'concreto', 4)
  }
  f.prisma(L.pl(2, 18, 5, 16), TECHO, 131.2, 'concreto')
  // Pilares esbeltos y travesaños bajo el volumen claro.
  for (const u of detalle ? [-6, 1.5, 9, 16.5, 22.5] : [-6, 8, 22.5]) for (const [w, alto] of [[-14.2, 33], [-6.5, 29.6]]) f.prisma(L.pl(u - 0.6, u + 0.6, w - 0.9, w + 0.9), 0, alto, 'concreto')
  for (const w of [-14.2, -6.5]) f.prisma(L.pl(-6, 22.5, w - 0.35, w + 0.35), 19.5, 20.5, 'concreto')
  // Basamento bajo que ocupa el resto del predio.
  const base = P([[-20.7, -27.9], [16.3, -17.2], [29.9, 2.1], [23.9, 21.8], [22.1, 27.2], [-16, 15.9], [-27.7, 0.2], [-25.2, -8.4], [-31.2, -10.1], [-27.4, -23.3], [-22.4, -21.9]])
  solido(f, base, -1, 8, 'blanco', 'azotea')
  base.forEach((a, i) => { const b = base[(i + 1) % base.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 9 && detalle) for (const k of [0.6, 4.4]) muro(f, ...[[a, b], [b, a]].map(([p, q]) => [p[0] + (q[0] - p[0]) * 0.04, p[1] + (q[1] - p[1]) * 0.04]).map(([x, z]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * 0.12, z + (b[0] - a[0]) / l * 0.12] }), k, k + 2.6, { ...cuerpo, losa: undefined, piso: 2.6, pano: 3 }) })
  return f
}
