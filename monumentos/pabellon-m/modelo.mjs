// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar, piel, solido, tapa, vano } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#2a5478'], concreto: [1, '#cfcac0'], sombra: [2, '#2d3b47'], azotea: [3, '#c3c2bd'], blanco: [4, '#f1f1ee'], 'vidrio-claro': [5, '#5b7f92'], ladrillo: [6, '#8a5445'], lamina: [7, '#dcdcd7'] }
export const ficha = {
  name: 'Pabellón M', center: [-100.31700, 25.66560], height_m: 207.6,
  height_source: 'https://www.skyscrapercenter.com/monterrey/pabellon-m/1520/',
  visor: { categoria: 'Torres', alias: ['Auditorio Pabellón M'], quita: [[10, 5, 62], [-38, -28, 20], [42, 1, 40], [85, -4, 5]], vista: { zoom: 16.1, rumbo: 335, inclinacion: 72 } },
}
export function construir(detalle) {
  // Medidas de los planos de azoteas y fachadas de Landa + Martínez: u y v en metros desde el eje de la torre; y = nivel del plano + 10.
  const f = new Forma(PANELES), r = azar(13), T = lugar(-38.6, -27.6, 11.5), P = 10.5
  const caja = (u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(T.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cortina = (pts, y0, y1, o = {}) => pts.slice(1).forEach((b, i) => muro(f, T.pt(...pts[i]), T.pt(...b), y0, y1, { r, detalle, piso: 4.12, pano: 6.5, vidrio: 'vidrio', losa: 'sombra', saliente: 0.05, canto: 1.35, variacion: 0.4, sencilla: true, ...o }))
  const cerrado = (p) => [...p, p[0]]

  // Torre: planta de rehilete, ocho pantallas de concreto que salen del cristal y dos pisos remetidos.
  const rehilete = [[-17.5, -16.3], [-7, -16.3], [-7, -17.5], [16.3, -17.5], [16.3, -7], [17.5, -7], [17.5, 16.3], [7, 16.3], [7, 17.5], [-16.3, 17.5], [-16.3, 7], [-17.5, 7]]
  const cuadro = (a) => [[-a, -a], [a, -a], [a, a], [-a, a]], pt = (p) => p.map((q) => T.pt(...q))
  for (const [y0, y1] of [[20.9, 74.5], [79.8, 115.8], [121, 194.2]]) {
    cortina(cerrado(rehilete), y0, y1); tapa(f, pt(rehilete), y1, 'azotea')
    f.cara([...pt(cuadro(16.3))].reverse().map(([x, z]) => [x, y0, z]), 'sombra')
  }
  for (const [y0, y1] of [[74.5, 79.8], [115.8, 121]]) cortina(cerrado(cuadro(13.9)), y0, y1, { piso: 5.3, canto: 0.6, variacion: 0.2 })
  cortina(cerrado(cuadro(13.9)), 19.1, 20.9, { piso: 2, losa: null, vidrio: 'sombra' })
  cortina(cerrado(cuadro(16.2)), 11.6, 19.1, { piso: 3.75, vidrio: 'vidrio-claro', canto: 0.4 }); tapa(f, pt(cuadro(16.2)), 19.1, 'azotea'); f.cara([...pt(cuadro(16.2))].reverse().map(([x, z]) => [x, 11.6, z]), 'sombra')
  cortina(cerrado(cuadro(12)), -1, 11.6, { piso: 6.3, vidrio: 'vidrio-claro', canto: 0.5 })
  for (const s of [-7, 7]) for (const [a, b] of [[-19.7, -12.8], [12.8, 19.7]]) { caja(s - 0.5, s + 0.5, a, b, -2, 207); caja(a, b, s - 0.5, s + 0.5, -2, 207) }
  // Remate: piso de cristal, celosía, losa y helipuerto.
  cortina(cerrado(cuadro(14.7)), 194.2, 197.3, { piso: 3.1, losa: null }); caja(-14.3, 14.3, -14.3, 14.3, 197.3, 201.4, 'sombra', 'azotea'); caja(-15, 15, -15, 15, 201.4, 202.3)
  if (detalle) for (let i = 0; i < 13; i++) { const a = -13.8 + i * 2.3; if (Math.abs(Math.abs(a) - 7) < 0.7) continue; for (const s of [-1, 1]) { caja(a - 0.45, a + 0.45, s * 14.5 - 0.2, s * 14.5 + 0.2, 197.4, 200.6); caja(s * 14.5 - 0.2, s * 14.5 + 0.2, a - 0.45, a + 0.45, 197.4, 200.6) } }
  caja(-7, 7, -7, 7, 202.3, 206.6); caja(-13, 13, -13, 13, 206.9, 207.5, 'sombra', 'azotea')
  if (detalle) for (const [k, y, p] of [[4.6, 207.56, 'blanco'], [4, 207.6, 'azotea']]) f.cara(Array.from({ length: 20 }, (_, i) => T.at(k * Math.cos(i / 10 * Math.PI), y, k * Math.sin(i / 10 * Math.PI))), p)

  // Podio de concreto con perforaciones, plaza de acceso y rampas hacia Constitución.
  const podio = [[-19.7, 20.5], [17.5, 20.5], [17.5, -1.8], [112.9, -1.8], [112.9, 78], [98, 78], [98, 111], [-19.7, 111]]
  solido(f, pt(podio), -3, P, 'concreto', 'azotea')
  for (const [u0, u1, v0, v1] of [[69.8, 112.9, -1.8, -1.3], [112.4, 112.9, -1.8, 67]]) caja(u0, u1, v0, v1, P, 11.9)
  const este = [T.pt(112.9, -1.8), T.pt(112.9, 78)]
  if (detalle) for (let i = 0; i < 30; i++) { const t = 3 + i * 2.5, k = Math.floor(r() * 4), y = i % 2 ? 6 : 2.8; k < 2 ? vano(f, ...este, t, y, 0.45, 2.4, 'sombra') : [0, 1.1].forEach((d) => vano(f, ...este, t, y + d, 0.8, 0.8, 'sombra', { redondo: true })) }
  else vano(f, ...este, 38, 5.8, 70, 0.8, 'sombra')
  caja(17.5, 43, -19, -1.8, -3, 10.2, 'concreto', 'azotea'); caja(12, 43.4, -19.6, -1.8, 10.2, 11)
  { const [a, b] = [T.pt(17.5, -19), T.pt(43, -19)]; vano(f, a, b, 7, 0.4, 11, 7.4, 'sombra'); vano(f, a, b, 19.5, 0.4, 9, 7.4, 'vidrio-claro') }
  for (const [v0, v1, a, b] of [[-8, -1.8, 10, 7], [-14.5, -8, 5, 0.6]]) f.prisma(T.pl(43, 104, v0, v1), -3, [a, b, b, a], 'concreto', 'azotea')
  for (const [v, a, b] of [[-8, 10, 7], [-14.5, 5, 0.6]]) f.prisma(T.pl(43, 104, v, v + 0.5), -3, [a + 1, b + 1, b + 1, a + 1], 'concreto')

  // Vestíbulo de cristal con terraza y pantalla hacia el sur.
  cortina([[17.2, -1.8], [69.5, -1.8], [69.5, 84]], P, 30.5, { piso: 4, pano: 8, vidrio: 'vidrio-claro', canto: 0.3 }); f.cara(T.pl(17, 69.5, -1.8, 84).map(([x, z]) => [x, 30.5, z]), 'azotea')
  caja(17.2, 69.5, -1.9, -1.5, 30.5, 31.7, 'vidrio-claro'); caja(69.1, 69.6, -1.8, 12, 30.5, 31.7, 'vidrio-claro')
  caja(43.5, 69.9, -2.6, -1.7, 15, 31.9, 'sombra'); caja(69.4, 69.95, -2.6, 5, 15, 31.9, 'blanco')

  // Auditorio: huevo blanco, romo al poniente y con la punta hacia Juárez.
  const n = detalle ? 40 : 18, m = detalle ? 11 : 5, huevo = (t, a, e = 0) => { const c = Math.cos(a), k = (c > 0 ? 52 : 30) + e; return T.at(60.9 + k * Math.cos(t) * c, 23.7 + 26.7 * Math.sin(t), 41.6 + (30.6 + e) * Math.cos(t) * Math.sin(a)) }
  piel(f, Array.from({ length: m + 1 }, (_, k) => { const t = -0.53 + (Math.PI / 2 + 0.525) * k / m; return Array.from({ length: n }, (_, i) => huevo(t, i / n * 2 * Math.PI)) }), 'blanco')
  { const t0 = Math.asin((30.6 - 23.7) / 26.7), q = detalle ? 18 : 8, x = Array.from({ length: q + 1 }, (_, i) => 1.45 + i / q * (2 * Math.PI - 2.9)) // tragaluz que rodea al cascarón en la terraza
    for (let i = 0; i < q; i++) { const p = [huevo(t0, x[i], -0.5), huevo(t0, x[i], 2.6), huevo(t0, x[i + 1], 2.6), huevo(t0, x[i + 1], -0.5)]; f.cara(p.map(([a, , c]) => [a, 30.75, c]), 'sombra') } }
  caja(17, 38, 33, 50.6, 30.5, 34, 'concreto', 'azotea'); for (const v of [32.4, 41.5, 50.3]) caja(17, 39.5, v, v + 0.7, 30.5, 35)
  caja(69.3, 78, 64, 84, P, 39.5, 'ladrillo', 'azotea'); for (const u of [69, 77.7]) caja(u, u + 0.8, 63, 84, 30.5, 44.5)

  // Cines: caja de lámina sobre el volumen poniente, con armaduras a la vista en lo alto del costado oriente.
  caja(-17.2, 16.9, 28.6, 93.8, 9, 56, 'lamina', 'azotea')
  for (const [u, s] of [[16.9, 1], [-17.2, -1]]) for (let i = 0; i <= (detalle ? 7 : -1); i++) {
    const v = 29 + i * 9.2; caja(Math.min(u, u + s * 0.7), Math.max(u, u + s * 0.7), v - 0.35, v + 0.35, 30, 56.9)
    if (i === 7) break
    const w = u + s * 0.12; { const p = [T.at(w, 51.5, v), T.at(w, 51.5, v + 9.2), T.at(w, 55.6, v + 9.2), T.at(w, 55.6, v)]; f.cara(s > 0 ? p : p.reverse(), 'sombra') }
    for (let j = 0; j < 4; j++) { const a = v + j * 2.3, x = u + s * 0.3; f.tubo(T.at(x, j % 2 ? 55.5 : 51.6, a), T.at(x, j % 2 ? 51.6 : 55.5, a + 2.3), 0.18, 'lamina', 3) }
  }
  // Volumen de comercios: pantallas verticales entre costillas de concreto a Melchor Ocampo y Garibaldi.
  caja(-17.2, 78, 84, 110.6, 9, 39.2, 'vidrio', 'azotea'); caja(-10, 77.5, 101, 110.6, 39.2, 44, 'lamina', 'azotea'); caja(-17.2, -12, 21, 28.6, 9, 34, 'concreto', 'azotea')
  const letrero = (u0, u1, v0, v1) => caja(u0, u1, v0, v1, 13, 39.8, 'sombra')
  for (let k = 0; k < 12; k++) { const u = 78 - k * 8.7; caja(u - 0.35, u + 0.35, 110, 113.2, -2, 44.5); if (k > 1 && k < 11) letrero(u + 1.3, u + 7.5, 111, 112.6); if (detalle && k) vano(f, T.pt(98, 111), T.pt(-19.7, 111), 98 - u - 4.35, 0.5, 7, 7, 'vidrio-claro') }
  for (let k = 0; k < 11; k++) { const v = 24.3 + k * 8.7; caja(-19.7, -16.6, v - 0.35, v + 0.35, -2, 44.5); if (k < 6) letrero(-19.1, -17.4, v + 1.3, v + 7.5) }
  if (detalle) { for (const u of [41.8, 50.3, 58.6, 66.7]) { caja(u - 2.4, u + 2.4, 87.8, 93.8, 39.8, 42.4, 'blanco'); for (const i of [-1.2, 1.2]) for (const j of [-1.5, 1.5]) f.cara(Array.from({ length: 8 }, (_, k) => T.at(u + i + 0.95 * Math.cos(k * Math.PI / 4), 42.45, 90.8 + j + 0.95 * Math.sin(k * Math.PI / 4))), 'sombra') } }

  // Cuerpo nororiente: caja de cristal volada sobre muro de concreto, con el rincón de ladrillo y pérgola.
  const L = [[81.4, 80.9], [98.6, 80.9], [98.6, 67.5], [114.8, 67.5], [114.8, 113.2], [81.4, 113.2]]
  solido(f, pt([[81.4, 82], [99.5, 82], [99.5, 69], [113, 69], [113, 111.4], [81.4, 111.4]]), -3, 17.7, 'concreto', null)
  f.cara([...pt([[98.6, 67.5], [114.8, 67.5], [114.8, 113.2], [98.6, 113.2]])].reverse().map(([x, z]) => [x, 17.7, z]), 'sombra')
  cortina([L[0], L[1], L[2]], P, 43.7, { piso: 40, pano: 40, vidrio: 'ladrillo', losa: null, variacion: 0 })
  cortina([L[2], L[3], L[4], L[5], L[0]], 17.7, 43.7, { piso: 4.3 }); tapa(f, pt(L), 43.7, 'azotea')
  for (const [a, b] of [[L[2], L[3]], [L[3], L[4]], [L[4], L[5]]]) { const [u0, u1] = [a[0], b[0]].sort((x, y) => x - y), [v0, v1] = [a[1], b[1]].sort((x, y) => x - y); caja(u0 - 0.1, u1 + 0.1, v0 - 0.1, v1 + 0.1, 43.7, 44.4, 'sombra') }
  if (detalle) { const q = [[100, 69.5], [113.5, 69.5], [113.5, 112], [100, 112]]; q.forEach((p, i) => { const w = q[(i + 1) % 4]; f.tubo(T.at(p[0], 43.7, p[1]), T.at(p[0], 47, p[1]), 0.2, 'sombra', 4); f.tubo(T.at(p[0], 47, p[1]), T.at(w[0], 47, w[1]), 0.3, 'sombra', 4) }); for (let v = 74; v < 111; v += 5) f.tubo(T.at(100, 47, v), T.at(113.5, 47, v), 0.15, 'sombra', 4)
    for (let i = 0; i < 24; i++) for (const d of [0, 1.1]) vano(f, T.pt(113, 69), T.pt(113, 111.4), 2 + i * 1.65, 14 + d + (i % 3 ? 0 : 0.6), 0.75, 0.75, 'sombra', { redondo: true }) }
  // Puente peatonal sobre Juárez.
  caja(114.8, 149.5, 82.2, 90.4, 6.6, 10.3, 'vidrio-claro', 'azotea')
  return f
}
