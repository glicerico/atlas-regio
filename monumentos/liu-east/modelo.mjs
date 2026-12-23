// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#5b88ab'], vidrio2: [1, '#6a9cbb'], 'vidrio-claro': [2, '#a4c6d8'], blanco: [3, '#d9cebc'], sombra: [4, '#2f3f4e'], metal: [5, '#8fb0c2'], azotea: [6, '#b3aea4'] }
export const ficha = {
  name: 'LIU East', center: [-100.32204, 25.6428], height_m: 172,
  height_source: 'https://www.skyscrapercenter.com/building/liu-east/13058',
  // El segundo círculo quita una huella angosta pegada a la torre, que tomó la altura de su azotea.
  visor: { categoria: 'Torres', alias: ['Liu Residences East', 'Torre LIU'], quita: [[0, 0, 17], [-24.4, 8.2, 4]], vista: { zoom: 16.6, rumbo: 320, inclinacion: 66 } },
}
const H = 172, CORTE = 106.6, CORNISA = 169, PISOS = 18, PISO = (CORNISA - CORTE) / PISOS

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(41), L = lugar(-0.35, -0.3, 5.83)
  const comun = { r, detalle, sencilla: true, variacion: 0.14 }
  const lados = (p, y0, y1, o) => p.forEach((a, i) => muro(f, a, p[(i + 1) % 4], y0, y1, { ...comun, ...o }))
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  // Parte baja: vidrio liso con bandas claras y, arriba, un nivel de rejillas.
  const A = 18.7, B = 17.6, bajo = L.pl(-A, A, -B, B)
  lados(L.pl(-A + 0.8, A - 0.8, -B + 0.8, B - 0.8), -1, 8, { vidrio: 'sombra', piso: 9, pano: 6 })
  lados(bajo, 8, 100, { vidrio: 'vidrio2', losa: 'vidrio-claro', piso: 4.6, pano: 4.2, canto: 1.25, saliente: 0.06 })
  lados(bajo, 100, CORTE, { vidrio: 'vidrio-claro', losa: 'metal', piso: 1.32, pano: 12, canto: 0.35, saliente: 0.12 })
  f.cara(bajo.map(([x, z]) => [x, CORTE, z]), 'azotea'); f.cara([...bajo].reverse().map(([x, z]) => [x, 8, z]), 'sombra')
  // Departamentos: cada losa se asoma como una línea clara.
  const a = 17.2, b = 16.1, alto = L.pl(-a, a, -b, b)
  lados(alto, CORTE, CORNISA, { vidrio: 'vidrio', losa: 'blanco', piso: PISO, pano: 3.4, canto: 0.42, saliente: 0.3, sencilla: !detalle })
  // Pares de franjas macizas: oriente y poniente en la parte alta; al norte bajan hasta el suelo.
  for (const s of [-1, 1]) for (const [v0, v1] of [[-4.3, -1.7], [1.7, 4.3]]) caja(...(s > 0 ? [a - 1, a + 0.75] : [-a - 0.75, -a + 1]), v0, v1, CORTE - 1.2, CORNISA + 1, 'blanco')
  for (const [u0, u1] of [[-5.2, -2.7], [2.7, 5.2]]) { caja(u0, u1, B - 2, B + 0.5, 0, CORTE, 'blanco'); caja(u0, u1, b - 1, b + 0.75, CORTE, CORNISA + 1, 'blanco') }
  // Balcones de esquina: losa volada, barandal de vidrio y hueco oscuro detrás.
  const hondo = [0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0]
  for (let k = 0; k < PISOS; k++) {
    if (!hondo[k]) continue
    const y = CORNISA - (k + 1) * PISO
    for (const n of [-1, 1]) for (const e of [-1, 1]) {
      const u = (x) => e * (a - x), v = (x) => n * (b + x), orden = (p) => (n * e < 0 ? p : [...p].reverse())
      if (!detalle) { caja(...[u(4.6), u(-1.1)].sort((p, q) => p - q), ...[v(0), v(1.9)].sort((p, q) => p - q), y, y + 0.6, 'blanco'); continue }
      // Dos piezas convexas: el frente y la vuelta hacia el costado.
      const piezas = [[[u(5.4), v(0.1)], [u(3.6), v(1.9)], [u(-1.1), v(1.9)], [u(-1.1), v(0.1)]], [[u(0), v(0.1)], [u(-1.1), v(0.1)], [u(-1.1), v(-1.2)], [u(0), v(-1.2)]]]
      for (const p of piezas) f.prisma(orden(p).map(([m, w]) => L.pt(m, w)), y - 0.05, y + 0.45, 'blanco')
      const borde = orden([[u(3.6), v(1.85)], [u(-1.05), v(1.85)]]), [p, q] = borde.map(([m, w]) => [L.at(m, y + 0.45, w), L.at(m, y + 1.5, w)])
      f.cara([p[0], q[0], q[1], p[1]], 'vidrio-claro'); f.cara([q[0], p[0], p[1], q[1]], 'vidrio-claro')
      const h = orden([[u(3.2), v(0.06)], [u(0.05), v(0.06)]]).map(([m, w]) => [L.at(m, y + 0.45, w), L.at(m, y + PISO - 0.05, w)])
      f.cara([h[0][0], h[1][0], h[1][1], h[0][1]], 'sombra')
    }
  }
  // Remate: cornisa ancha, azotea hundida y cubo de elevadores.
  const m = 1.3, fuera = L.pl(-a - m, a + m, -b - m - 0.6, b + m + 0.6), dentro = L.pl(-a, a, -b, b)
  f.cara([...fuera].reverse().map(([x, z]) => [x, CORNISA, z]), 'blanco', 0.7)
  fuera.forEach((p, i) => {
    const j = (i + 1) % 4, q = fuera[j], c = dentro[i], d = dentro[j], y = 171.6
    f.cara([[p[0], CORNISA, p[1]], [q[0], CORNISA, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], 'blanco')
    f.cara([[p[0], y, p[1]], [q[0], y, q[1]], [d[0], y, d[1]], [c[0], y, c[1]]], 'blanco')
    f.cara([[d[0], CORNISA, d[1]], [c[0], CORNISA, c[1]], [c[0], y, c[1]], [d[0], y, d[1]]], 'blanco', 0.8)
  })
  f.cara(dentro.map(([x, z]) => [x, CORNISA + 0.4, z]), 'azotea')
  caja(-7, 7, -4.5, 5, CORNISA, H, 'blanco', 'azotea')
  if (detalle) { caja(9, 14, -10, -5, CORNISA, 171, 'blanco', 'azotea'); caja(-14, -9.5, 6, 11, CORNISA, 171, 'blanco', 'azotea') }
  return f
}
