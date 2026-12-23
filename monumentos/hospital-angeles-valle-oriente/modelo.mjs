// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar, P, piel, solido, vanos } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#8ea8bd'], ventana: [1, '#4f7c8c'], blanco: [2, '#e6e3dc'], 'concreto-gris': [3, '#aeb0b0'], sombra: [4, '#343b42'], metal: [5, '#6d747a'], azotea: [6, '#d2ccbf'], 'aplanado-azul': [7, '#3b4a86'] }
export const ficha = {
  name: 'Hospital Ángeles Valle Oriente', center: [-100.321002, 25.64444], height_m: 131,
  height_source: 'https://skyscraperpage.com/b118350',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[74.3, 109.1, 15], [63.5, 24.4, 12]], vista: { zoom: 16.4, rumbo: 142, inclinacion: 66 } },
}
const C = [-81.5, -105.5] // la torre, en metros [este, norte] desde el hospital original
const H = 131, PODIO = 17.5, BASE = 21.2, VIDRIO = 126.6, PISOS = 23

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(28), L = lugar(0, 0, 34.5)
  const area = (p) => p.reduce((s, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return s + a * d - c * b }, 0)
  const G = (p) => P((area(p) > 0 ? p : [...p].reverse()).map(([e, n]) => [e - C[0], n - C[1]])) // de la ficha a planta antihoraria
  const caja = (M, u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  const lados = (p, y0, y1, o) => p.forEach((a, i) => muro(f, a, p[(i + 1) % p.length], y0, y1, { r, detalle, sencilla: true, variacion: 0.14, vidrio: 'vidrio', ...o }))
  // Base blanca de la torre, con tres hileras de ventanas a las calles.
  const podio = G([[-113, -109], [-45, -151], [-4, -91], [-22, -59], [-66, -70], [-90, -76]])
  solido(f, podio, -5, PODIO, 'blanco', 'azotea')
  const lado = (i, n, filas) => { const a = podio[i], b = podio[(i + 1) % podio.length]; for (const [y, h] of filas) detalle ? vanos(f, a, b, n, y, Math.hypot(b[0] - a[0], b[1] - a[1]) / n * 0.68, h, 'ventana') : vanos(f, a, b, 1, y, Math.hypot(b[0] - a[0], b[1] - a[1]) - 3, h, 'ventana') }
  const filas = [[1, 3.6], [6.8, 3.4], [11.6, 3.4]]
  lado(0, 22, filas); lado(1, 18, [[11.6, 3.4]]); lado(4, 8, filas); lado(5, 10, filas)
  solido(f, G([[-88, -131], [-79, -126], [-60, -139], [-68, -146]]), 4.6, 9, 'blanco') // marquesina a Lázaro Cárdenas
  // Torre de vidrio, separada de la base por un piso remetido.
  const A = 18, B = 14.5, planta = L.pl(-A, A, -B, B)
  caja(L, -A + 1.2, A - 1.2, -B + 1.2, B - 1.2, PODIO, BASE, 'sombra', null)
  lados(planta, BASE, VIDRIO, { losa: detalle ? 'metal' : null, piso: (VIDRIO - BASE) / PISOS, pano: 4.6, canto: 0.2, saliente: 0.05 })
  f.cara([...planta].reverse().map(([x, z]) => [x, BASE, z]), 'sombra')
  // Remate volado de acero y helipuerto.
  const aro = (s, y) => L.pl(-A - s, A + s, -B - s, B + s).map(([x, z]) => [x, y, z])
  piel(f, [aro(0, VIDRIO), aro(2.4, 129.2), aro(2.4, 129.9)], 'metal'); f.cara(aro(2.4, 129.9), 'azotea')
  if (detalle) for (const [a, b, n] of [[0, 1, 13], [1, 2, 11], [2, 3, 13], [3, 0, 11]]) { const p = aro(0, VIDRIO + 0.1), q = aro(2.5, 129.2); for (let i = 0; i <= n; i++) { const m = (w, t) => w[a].map((x, k) => x + (w[b][k] - x) * t); f.tubo(m(p, i / n), m(q, i / n), 0.14, 'azotea', 3) } }
  const disco = (R, y, panel, n = detalle ? 28 : 12) => f.cara(Array.from({ length: n }, (_, i) => L.at(-2.2 + R * Math.cos(i / n * 2 * Math.PI), y, R * Math.sin(i / n * 2 * Math.PI))), panel)
  const n = detalle ? 28 : 12, borde = Array.from({ length: n }, (_, i) => L.pt(-2.2 + 14.2 * Math.cos(i / n * 2 * Math.PI), 14.2 * Math.sin(i / n * 2 * Math.PI)))
  f.prisma(borde, 129.9, H - 0.1, 'metal', 'aplanado-azul')
  if (detalle) { disco(8.1, H - 0.07, 'azotea'); disco(7.6, H - 0.04, 'aplanado-azul') }
  for (const [a, b] of [[4.2, 1.5], [1.5, 4.2]]) f.cara(L.pl(-2.2 - a, -2.2 + a, -b, b).map(([x, z]) => [x, H, z]), 'blanco')
  if (detalle) {
    f.cara(L.pl(14.6, 16.8, -11, 10).map(([x, z]) => [x, 129.96, z]), 'sombra')
    for (const [v0, v1] of [[-12.6, -4], [-2.8, 4.6]]) caja(L, -A - 0.3, -A, v0, v1, 121.6, 123.8, 'blanco') // letrero al poniente
    for (const s of [-1, 1]) for (const [u0, u1] of [[8.4, 11], [11.8, 15.6]]) caja(L, u0, u1, s > 0 ? B : -B - 0.3, s > 0 ? B + 0.3 : -B, 120.4, 124.2, 'blanco')
    // Equipos en la azotea de la base y patio de máquinas.
    for (let i = 0; i < 4; i++) caja(L, 24 + i * 6, 28 + i * 6, 34, 40, PODIO, PODIO + 1.8, 'concreto-gris')
    caja(L, 38, 45, 48, 56, PODIO, PODIO + 3, 'blanco', 'azotea')
  }
  solido(f, G([[-21, -59], [7, -70], [-3, -90], [-10, -82]]), -5, 8, 'concreto-gris')
  if (detalle) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) caja(lugar(-5 - C[0], -72 - C[1], 28), -7 + i * 4.6, -3.6 + i * 4.6, -7 + j * 4.6, -4 + j * 4.6, 8, 9.8, 'metal')
  // Edificio de esquina redondeada, con celosía al norponiente y patio de equipos arriba.
  const tri = G([[-73, -52], [-10, -33.5], [-10, -29], [-44, -8], [-50, -6], [-58, -7.5], [-63.5, -12], [-66, -20]])
  solido(f, tri, -3, 20.5, 'blanco', 'azotea')
  f.cara(G([[-57, -32], [-38, -27], [-41, -16], [-46, -11.5], [-52, -11], [-58, -15], [-60, -21]]).map(([x, z]) => [x, 20.58, z]), 'sombra')
  solido(f, G([[-56, -30], [-51, -28.6], [-53, -21], [-58, -22]]), 20.5, 22.3, 'blanco', 'azotea'); solido(f, G([[-49, -28], [-40, -25.6], [-42, -19], [-50, -20.5]]), 20.5, 22.5, 'metal')
  const W = (i, n, y, a, h, panel) => vanos(f, tri[i], tri[(i + 1) % tri.length], n, y, a, h, panel)
  const l = (i) => Math.hypot(tri[(i + 1) % 8][0] - tri[i][0], tri[(i + 1) % 8][1] - tri[i][1])
  for (const y of [4.7, 9.1, 13.5]) { if (detalle) { W(7, 9, y, 2, 2.1, 'ventana'); W(0, 15, y, 2, 2.1, 'ventana') } else W(7, 1, y, l(7) - 4, 2.1, 'ventana') }
  for (const i of [4, 5, 6]) { W(i, 1, 3.5, l(i) - 0.1, 12.4, 'sombra'); if (detalle) for (let y = 4.9; y < 15.5; y += 1.5) W(i, 1, y, l(i) - 0.05, 0.3, 'blanco') }
  // Hospital original: cuerpo en arco con volúmenes escalonados hacia el poniente.
  solido(f, G([[-30, 62], [-12, 50], [-4, 35], [1, 18], [2, 6], [2, -8], [-1, -20], [-8, -26], [-16, -20], [-17, -8], [-14, 2], [-13, 12], [-16, 24], [-20, 36], [-26, 48], [-34, 56]]), -3, 21.5, 'blanco')
  for (const [e, n, g, w] of [[-31, 46, -42, 7], [-22.5, 33, -26, 7], [-19.5, 19, -14, 6.6], [-18.5, 5.8, 0, 6.6], [-19.5, -7.5, 15, 6.6], [-14, -20, 30, 7]]) {
    const M = lugar(e - C[0], n - C[1], g)
    caja(M, -7.5, 9, -w / 2, w / 2, -3, 22.5, 'blanco')
    if (!detalle) continue
    caja(M, -9.4, -7.4, -w / 2 + 0.2, -0.4, -3, 23.3, 'blanco'); caja(M, -8.6, 2, 0.2, 1, 22.5, 24.1, 'concreto-gris')
    for (const y of [5.6, 10, 14.4]) { const p = M.pl(-7.6, 9, -w / 2, w / 2); vanos(f, p[3], p[0], 1, y, w * 0.4, 2.6, 'ventana'); vanos(f, p[0], p[1], 2, y, 2.2, 2.2, 'ventana') }
  }
  // Extremo norte gris con escaleras, y alas bajas del oriente.
  solido(f, G([[-33, 70], [-31, 77], [-24, 82.5], [-20, 84], [-6, 76], [9, 63], [2, 42], [-4, 35], [-12, 50], [-30, 62]]), -1, 20.4, 'concreto-gris', 'azotea')
  solido(f, G([[-38, 58], [-33, 70], [-24, 66], [-30, 53]]), -1, 24.6, 'concreto-gris')
  if (detalle) for (const y of [9, 13.2, 17.4, 21]) solido(f, G([[-40.4, 58.8], [-35.6, 70.4], [-33, 70], [-38, 58]]), y, y + 1.1, 'concreto-gris')
  solido(f, G([[2, 38], [15, 59], [31, 50], [56, 34], [43, 12], [31, 21], [17, 28], [6, 10], [1, 18]]), -3, 15.6, 'blanco')
  solido(f, G([[17, 78], [30, 70], [23, 57], [11, 63]]), -1, 15.2, 'blanco')
  if (detalle) { solido(f, G([[4, 40], [15, 58], [30, 49.5], [18.5, 30]]), 15.6, 17, 'azotea'); solido(f, G([[14.6, 34.5], [25, 52], [26, 51.4], [15.6, 34]]), 17, 17.5, 'sombra'); solido(f, G([[38, 26], [44, 36], [48, 33.6], [42, 23.6]]), 15.6, 17.4, 'concreto-gris') }
  return f
}
