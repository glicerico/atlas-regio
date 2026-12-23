// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, vano } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { ventana: [0, '#76a8b6'], 'metal-rojo': [1, '#8a383f'], metal: [2, '#aeb4b6'], lamina: [3, '#aab2b9'], concreto: [4, '#bdb7aa'], sombra: [5, '#39424a'], vidrio: [6, '#56707e'], azotea: [7, '#bdb8ac'] }
export const ficha = {
  name: 'Condominio Acero', center: [-100.31145, 25.66579], height_m: 78, height_source: ESTIMADA,
  visor: { categoria: 'Torres', estimada: true, quita: [[0.3, -0.3, 23]], vista: { zoom: 17.8, rumbo: 318, inclinacion: 66 } },
}
const L = lugar(0.3, -0.3, 11) // frente a Ocampo; Zaragoza queda a la derecha

/** Rectángulo con las esquinas redondeadas. */
function redondo(u0, u1, v0, v1, r, n) {
  const p = []
  for (const [cu, cv, a0] of [[u1 - r, v0 + r, -90], [u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180]])
    for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; p.push(L.pt(cu + r * Math.cos(a), cv + r * Math.sin(a))) }
  return p
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(59), n = detalle ? 6 : 2
  // Basamento: planta baja remetida y banda de lámina con esquinas redondeadas.
  f.prisma(redondo(-24.4, 24.2, -21.8, 23.4, 1.2, n), -1, 3.9, 'sombra', null)
  f.prisma(redondo(-26, 26, -23.6, 23.5, 2.2, n), 3.8, 13, 'lamina', 'azotea')
  for (const [t, w] of [[10, 13], [28, 12]]) vano(f, L.pt(26, -23.6), L.pt(26, 23.5), t, 5.2, w, 3, 'sombra')
  if (detalle) for (const t of [10, 28]) for (let i = -2; i <= 2; i++) vano(f, L.pt(26, -23.6), L.pt(26, 23.5), t + i * 2.4, 5.2, 0.14, 3, 'metal', { s: 0.2 })
  // Nivel remetido con terraza y su losa volada.
  f.prisma(L.pl(-22.5, 23.4, -11.5, 14), 13, 16, 'vidrio', null)
  f.prisma(redondo(-24.6, 25.4, -14.2, 16.4, 1.6, n), 15.6, 16.7, 'concreto', 'azotea')
  if (detalle) {
    for (const [a, b, m] of [[[-22.5, -11.5], [23.4, -11.5], 16], [[23.4, -11.5], [23.4, 14], 9], [[23.4, 14], [-22.5, 14], 16]])
      for (let i = 0; i <= m; i++) f.caja(...L.pt(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m), 0.3, 0.3, 13, 15.6, 'concreto', 0, null)
    const b = [[-25.4, -23], [25.4, -23], [25.4, 22.9], [-25.4, 22.9]]
    for (let k = 0; k < 4; k++) {
      const p = b[k], q = b[(k + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(l / 2.4)
      f.tubo(L.at(p[0], 13.95, p[1]), L.at(q[0], 13.95, q[1]), 0.05, 'sombra', 3)
      for (let i = 0; i < m; i++) f.tubo(L.at(p[0] + (q[0] - p[0]) * i / m, 13, p[1] + (q[1] - p[1]) * i / m), L.at(p[0] + (q[0] - p[0]) * i / m, 13.95, p[1] + (q[1] - p[1]) * i / m), 0.04, 'sombra', 3)
    }
  }
  // Torre: 14 pisos de ventanas y tableros rojos alternados, con montantes de aluminio.
  const U0 = -19.5, U1 = 23.5, V0 = -9, V1 = 10.6, Y0 = 16.7, Y1 = 65.7, pisos = 14, h = (Y1 - Y0) / pisos
  const e = [[U0, V0], [U1, V0], [U1, V1], [U0, V1]]
  e.forEach((p, k) => {
    const q = e[(k + 1) % 4], cols = (k % 2 ? 14 : 30) / (detalle ? 1 : 2), at = (t, s, y) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
      return L.at(p[0] + d[0] * t * l + d[1] * s, y, p[1] + d[1] * t * l - d[0] * s)
    }
    const pano = (t0, t1, a, b, s, panel, tinte) => { a = Math.max(a, Y0); b = Math.min(b, Y1); if (b - a > 0.05) f.cara([at(t0, s, a), at(t1, s, a), at(t1, s, b), at(t0, s, b)], panel, tinte) }
    if (!detalle) pano(0, 1, Y0, Y1, 0, 'ventana', 1)
    for (let i = 0; i < cols; i++) {
      const t0 = i / cols, t1 = (i + 1) / cols, corre = i % 2 ? 0.26 : 0
      for (let j = -1; j < pisos; j++) {
        const y = Y0 + (j + 0.62 + corre) * h
        pano(t0, t1, y, y + 0.38 * h, detalle ? 0 : 0.06, 'metal-rojo', 0.92 + 0.16 * r())
        if (detalle) pano(t0, t1, y + 0.38 * h, y + h, 0, 'ventana', r() < 0.08 ? 0.45 : 0.8 + 0.4 * r())
      }
      if (detalle) { const w = 0.045 / cols * 1.4; for (const [a, b, s0, s1] of [[t0 - w, t0 + w, 0.16, 0.16], [t0 - w, t0 - w, 0, 0.16], [t0 + w, t0 + w, 0.16, 0]]) f.cara([at(a, s0, Y0), at(b, s1, Y0), at(b, s1, Y1), at(a, s0, Y1)], 'metal') }
    }
  })
  if (detalle) for (const [u, v] of e) f.caja(...L.pt(u, v), 0.4, 0.4, Y0, Y1, 'metal', 11 * Math.PI / 180)
  // Azotea: losa volada, penthouse al poniente con su propia losa y cuarto de máquinas escalonado.
  f.prisma(L.pl(U0 + 0.3, U1 - 0.3, V0 + 0.3, V1 - 0.3), Y1 - 0.1, 66.1, 'sombra', null)
  f.prisma(L.pl(U0 - 1, U1 + 1, V0 - 1, V1 + 1), 66, 66.9, 'concreto', 'azotea')
  f.prisma(L.pl(-19, 3.6, -8, 8.6), 66.9, 69.6, 'vidrio', null)
  if (detalle) for (let i = 0; i <= 8; i++) for (const v of [-8, 8.6]) f.caja(...L.pt(-19 + 22.6 * i / 8, v), 0.35, 0.35, 66.9, 69.6, 'concreto', 0, null)
  f.prisma(L.pl(-20.4, 5.2, -9.4, 9.8), 69.5, 70.3, 'concreto', 'azotea')
  f.prisma(L.pl(-15, -10.4, -3.4, 5), 70.3, 74.4, 'concreto', 'azotea')
  f.prisma(L.pl(-10.4, -2.4, -4, 5.4), 70.3, 76.4, 'lamina', 'azotea')
  f.prisma(L.pl(-2.4, 0.4, -3.4, 4.6), 70.3, 74, 'lamina', 'azotea')
  f.prisma(L.pl(-10.2, -3, -3.6, 5), 76.4, 77, 'sombra', null)
  f.prisma(L.pl(-11, -2, -4.6, 6), 77, 78, 'concreto', 'azotea')
  return f
}
