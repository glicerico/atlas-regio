// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, vano, vanos } from '../piezas.mjs'

export const PANELES = {
  'metal-naranja': [0, '#dd7a22'], lamina: [1, '#b7b8b4'], acero: [2, '#949ca2'], vidrio: [3, '#46605f'],
  azotea: [4, '#e2e0d8'], muro: [5, '#cbc5b8'], blanco: [6, '#eceded'], oscuro: [7, '#3a3d40'],
}
export const ficha = {
  name: 'Aeropuerto Internacional de Monterrey (Terminal A)', center: [-100.114941, 25.776623], height_m: 14.2, height_source: ESTIMADA,
  visor: {
    categoria: 'Puentes y espacio público', alias: ['Aeropuerto Mariano Escobedo', 'Aeropuerto Internacional General Mariano Escobedo'], estimada: true,
    quita: [[22, 53, 40], [46, -13, 14], [-28, 33, 14], [-7, -14, 9], [8, 11, 9]], vista: { zoom: 17.3, rumbo: 14, inclinacion: 66 },
  },
}
// Letras de palo en una retícula de 4 x 6: cada trazo es [x0, y0, x1, y1].
const LETRAS = {
  A: [4, [0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]], C: [4, [4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 1], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1]],
  E: [3.4, [0, 0, 0, 6], [0, 6, 3.4, 6], [0, 3, 3, 3], [0, 0, 3.4, 0]], I: [0.6, [0.3, 0, 0.3, 6]], L: [3.2, [0, 6, 0, 0], [0, 0, 3.2, 0]],
  N: [4, [0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], O: [4.4, [0, 1.3, 0, 4.7], [0, 4.7, 1.3, 6], [1.3, 6, 3.1, 6], [3.1, 6, 4.4, 4.7], [4.4, 4.7, 4.4, 1.3], [4.4, 1.3, 3.1, 0], [3.1, 0, 1.3, 0], [1.3, 0, 0, 1.3]],
  P: [3.6, [0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.6, 5], [3.6, 5, 3.6, 3.8], [3.6, 3.8, 3, 2.8], [3, 2.8, 0, 2.8]], R: [3.6, [0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.6, 5], [3.6, 5, 3.6, 3.8], [3.6, 3.8, 3, 2.8], [3, 2.8, 0, 2.8], [1.8, 2.8, 3.8, 0]],
  T: [3.8, [0, 6, 3.8, 6], [1.9, 6, 1.9, 0]], U: [4, [0, 6, 0, 1.2], [0, 1.2, 1.1, 0], [1.1, 0, 2.9, 0], [2.9, 0, 4, 1.2], [4, 1.2, 4, 6]],
  e: [3, [0, 2.2, 3, 2.2], [3, 2.2, 3, 3.4], [3, 3.4, 2.3, 4.1], [2.3, 4.1, 0.7, 4.1], [0.7, 4.1, 0, 3.4], [0, 3.4, 0, 0.7], [0, 0.7, 0.7, 0], [0.7, 0, 2.8, 0]], r: [1.8, [0, 0, 0, 4.1], [0, 3.2, 1.8, 4.1]],
  m: [4.4, [0, 0, 0, 4.1], [0, 4, 2.2, 4], [2.2, 4, 2.2, 0], [2.2, 4, 4.4, 4], [4.4, 4, 4.4, 0]], i: [0.6, [0.3, 0, 0.3, 4.1], [0.3, 5.2, 0.3, 6]], n: [3, [0, 0, 0, 4.1], [0, 4, 3, 4], [3, 4, 3, 0]],
  a: [3, [0.2, 4, 3, 4], [3, 4, 3, 0], [3, 2.4, 0, 2.2], [0, 2.2, 0, 0], [0, 0, 3, 0]], l: [0.6, [0.3, 0, 0.3, 6]], ' ': [2.2],
}
export function construir(detalle) {
  // Frente recto de la terminal: u hacia el sureste, v hacia las pistas; v = 0 es el muro de vidrio.
  const f = new Forma(PANELES), L = lugar(0, 0, 32)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const barra = (a, b, r, p = 'acero', l = 4) => f.tubo(L.at(a[0], a[2], a[1]), L.at(b[0], b[2], b[1]), r, p, l)
  // Texto sobre un plano: `sitio(x, y)` da el punto 3D; se ve por delante y por detrás.
  const texto = (t, x, alto, sitio, atras = true) => {
    const k = alto / 6, g = 0.55 * k
    for (const c of t) {
      const [w, ...trazos] = LETRAS[c]
      for (const [a, b, d, e] of trazos) {
        const l = Math.hypot(d - a, e - b), nx = -(e - b) / l * g, ny = (d - a) / l * g, dx = (d - a) / l * g, dy = (e - b) / l * g
        const q = [[a * k - nx - dx, b * k - ny - dy], [d * k - nx + dx, e * k - ny + dy], [d * k + nx + dx, e * k + ny + dy], [a * k + nx - dx, b * k + ny - dy]].map(([i, j]) => sitio(x + i, j))
        f.cara(q, 'blanco'); if (atras) f.cara(q.reverse(), 'blanco', 0.8)
      }
      x += (w + 1.7) * k
    }
    return x
  }

  // Salas detrás del frente: nave antigua de azotea plana con sus equipos, y cuerpos bajos entre los salones.
  caja(-109.3, 92.9, 26, 83, -1, 9.8, 'muro', 'azotea'); caja(-7.6, 7.4, 83, 93.2, -1, 7, 'muro', 'azotea'); caja(-146, 96, 3, 27, -1, 9, 'muro', 'azotea')
  const S = [L.pt(92.9, 83), L.pt(-109.3, 83)]
  if (detalle) {
    vanos(f, ...S, 34, 5.6, 4.6, 2, 'vidrio', { s: 0.06 })
    caja(-60, -58.8, 27, 60, 9.8, 10.5, 'muro'); caja(62, 63, 27, 82, 9.8, 10.5, 'muro')
    for (const [u, v, a, b, h] of [[-46, 74, 9, 4, 1.6], [-33, 76, 10, 3, 1.3], [-40, 62, 5, 8, 1.9], [-22, 66, 12, 5, 1.7], [-6, 72, 8, 6, 2.2], [6, 60, 7, 9, 1.8], [18, 73, 11, 5, 1.6], [30, 62, 8, 8, 2], [41, 75, 7, 4, 1.4], [-28, 45, 9, 7, 1.7], [-10, 47, 12, 5, 1.3], [12, 44, 10, 6, 1.6], [34, 46, 12, 9, 1.2], [50, 58, 6, 5, 1.6], [-85, 70, 6, 5, 1.2], [78, 66, 6, 5, 1.2]]) caja(u - a / 2, u + a / 2, v - b / 2, v + b / 2, 9.8, 9.8 + h, 'acero')
    for (const u of [-84, 0, 88]) for (const v of [8, 14, 20]) caja(u - 3, u + 3, v - 1.5, v + 1.5, 9, 10.6, 'acero')
  }

  // Tres salones altos de vidrio con armadura exterior y parasol.
  const salones = [[-145.8, -91], [-75.6, -8], [9, 81.5]], VUELO = -5.6, ALTO = 12
  for (const [a, b] of salones) {
    const A = L.pt(a, 0), B = L.pt(b, 0), n = Math.round((b - a) / 8.2), w = (b - a) / n
    f.prisma(L.pl(a, b, 0, 27), -1, 11.4, 'vidrio', null); caja(a - 0.3, b + 0.3, -0.4, 27.3, 11.4, 12.1, 'blanco', 'azotea')
    f.cara([L.at(a, -1, 27.05), L.at(a, 11.4, 27.05), L.at(b, 11.4, 27.05), L.at(b, -1, 27.05)], 'muro')
    if (detalle) { vanos(f, A, B, n * 3, 0, 0.12, 11.4, 'oscuro', { s: 0.05 }); for (const y of [2.8, 5.6, 8.4]) vano(f, A, B, (b - a) / 2, y, b - a, 0.1, 'oscuro', { s: 0.05 }) }
    barra([a, VUELO, ALTO], [b, VUELO, ALTO], 0.24); if (detalle) for (const v of [-4.5, -3.4, -2.3, -1.2]) barra([a, v, ALTO - 0.15], [b, v, ALTO - 0.15], 0.09, 'acero', 3)
    for (let i = 0; i <= n; i++) {
      const u = a + i * w
      barra([u, VUELO, ALTO], [u, -0.3, 11.2], 0.16, 'acero', detalle ? 4 : 3); if (detalle) barra([u, -0.7, 0], [u, -0.7, 11.4], 0.24, 'acero', 6)
      if (i % 2) { // apoyo en V: dos puntales que se abren y uno al centro
        barra([u, -1.4, -0.5], [u, -3.2, 5.4], 0.24, 'acero', detalle ? 6 : 3); barra([u, -3.2, 5.4], [u - w, VUELO, ALTO], 0.2, 'acero', detalle ? 6 : 3)
        if (i < n) barra([u, -3.2, 5.4], [u + w, VUELO, ALTO], 0.2, 'acero', detalle ? 6 : 3); if (detalle) barra([u, -3.2, 5.4], [u, VUELO, ALTO], 0.17, 'acero', 6)
      } else if (detalle && i && i < n) for (const s of [-1, 1]) barra([u, -1.4, -0.5], [u + s * w * 0.55, -3.9, 7.6], 0.16)
    }
  }

  // Portales naranjas (el rótulo solo se confirma en el del noroeste): prisma cuyo frente se inclina hacia la calle, con la puerta hundida entre dos piernas.
  for (const u0 of [-83.4, 0.5, 88.6]) {
    const M = 7.3, fr = (y) => -1.4 - 7.4 * y / 12.8, p = (u, y, v) => L.at(u0 + u, y, v), T = 12.8, D = 3.9, J = 4.6
    const frente = (a, b, y0, y1) => f.cara([p(a, y0, fr(y0)), p(b, y0, fr(y0)), p(b, y1, fr(y1)), p(a, y1, fr(y1))], 'metal-naranja')
    frente(-M, M, D, T); frente(-M, -J, 0, D); frente(J, M, 0, D)
    f.cara([p(M, 0, fr(0)), p(M, 0, 6), p(M, T, 6), p(M, T, fr(T))], 'metal-naranja', 0.92); f.cara([p(-M, 0, 6), p(-M, 0, fr(0)), p(-M, T, fr(T)), p(-M, T, 6)], 'metal-naranja', 0.92)
    f.cara([p(-M, T, fr(T)), p(M, T, fr(T)), p(M, T, 6), p(-M, T, 6)], 'metal-naranja'); f.cara([p(M, 9, 6), p(-M, 9, 6), p(-M, T, 6), p(M, T, 6)], 'metal-naranja', 0.85)
    f.cara([p(-J, D, fr(D)), p(-J, D, 1), p(J, D, 1), p(J, D, fr(D))], 'metal-naranja', 0.55)
    f.cara([p(-J, 0, fr(0)), p(-J, 0, 1), p(-J, D, 1), p(-J, D, fr(D))], 'metal-naranja', 0.75); f.cara([p(J, 0, 1), p(J, 0, fr(0)), p(J, D, fr(D)), p(J, D, 1)], 'metal-naranja', 0.75)
    f.cara([p(-J, -0.5, 1), p(J, -0.5, 1), p(J, D, 1), p(-J, D, 1)], 'oscuro'); if (detalle) for (const u of [-2.3, 2.3]) f.cara([p(u - 1.7, 0, 0.9), p(u + 1.7, 0, 0.9), p(u + 1.7, 2.7, 0.9), p(u - 1.7, 2.7, 0.9)], 'vidrio')
    if (detalle && u0 < -50) texto('Terminal A', -5.35, 1.45, (x, y) => p(x, 9 + y, fr(9 + y) - 0.12), false)
  }

  // Remates de los extremos: cajas de lámina gris con el frente también inclinado.
  for (const [a, b, vuelo, pie] of [[-180.6, -146.2, -13.4, -5.8], [97.2, 121.4, -5.2, 0.5]]) {
    const T = 12.6, q = (u, y, v) => L.at(u, y, v)
    f.cara([q(a, 0, pie), q(b, 0, pie), q(b, T, vuelo), q(a, T, vuelo)], 'lamina'); f.cara([q(b, 0, pie), q(b, 0, 25), q(b, T, 25), q(b, T, vuelo)], 'lamina', 0.94)
    f.cara([q(a, 0, 25), q(a, 0, pie), q(a, T, vuelo), q(a, T, 25)], 'lamina', 0.94); f.cara([q(b, 0, 25), q(a, 0, 25), q(a, T, 25), q(b, T, 25)], 'lamina', 0.9)
    f.cara([q(a, 0, pie), q(a, -1, pie), q(b, -1, pie), q(b, 0, pie)], 'lamina', 0.8)
    // Corona de lámina y patio de máquinas hundido.
    const o = [[a, vuelo], [b, vuelo], [b, 25], [a, 25]], m = 5, i4 = [[a + m, vuelo + m + 2], [b - m, vuelo + m + 2], [b - m, 21], [a + m, 21]]
    o.forEach((c, i) => { const j = (i + 1) % 4; f.cara([q(c[0], T, c[1]), q(o[j][0], T, o[j][1]), q(i4[j][0], T, i4[j][1]), q(i4[i][0], T, i4[i][1])], 'azotea'); f.cara([q(i4[i][0], T, i4[i][1]), q(i4[j][0], T, i4[j][1]), q(i4[j][0], T - 2, i4[j][1]), q(i4[i][0], T - 2, i4[i][1])], 'lamina', 0.7) })
    f.cara(i4.map(([u, v]) => q(u, T - 2, v)), 'azotea', 0.8)
    if (detalle) for (let i = 0; i < 4; i++) { const u = a + m + 2 + i * (b - a - 2 * m - 4) / 3; caja(u - 1, u + 1, vuelo + m + 5, 18, T - 2, T - 0.7, 'acero') }
    if (detalle) for (const y of [2.6, 5.1, 7.6, 10.1]) { const v = pie + (vuelo - pie) * y / T - 0.04; f.cara([q(a, y, v), q(b, y, v), q(b, y + 0.07, v), q(a, y + 0.07, v)], 'acero') }
  }

  // Cubierta de la banqueta con columnas que se ramifican, cruces hacia el andén exterior y su cubierta.
  const cubierta = (u0, u1, v0, v1, y, paso) => {
    caja(u0, u1, v0, v1, y - 0.12, y + 0.12, 'acero', 'blanco')
    for (const v of [v0, v1]) caja(u0, u1, v - 0.1, v + 0.1, y - 0.28, y + 0.24, 'acero')
    const n = Math.max(1, Math.round((u1 - u0) / paso)), vm = (v0 + v1) / 2
    for (let i = 0; i < n; i++) {
      const u = u0 + (u1 - u0) * (i + 0.5) / n
      barra([u, vm, -1], [u, vm, detalle ? y - 1.9 : y], 0.2, 'acero', detalle ? 6 : 3)
      if (detalle) for (const [s, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barra([u, vm, y - 2], [u + s * 2.4, vm + w * (v1 - v0) * 0.42, y - 0.2], 0.12)
    }
  }
  for (const [a, b] of [[-143, -91.4], [-75.6, -7.6], [8.6, 80.4], [96.8, 142]]) cubierta(a, b, -14.4, -7.4, 5, 9.5)
  for (const [a, b] of [[-104, -91.4], [-75.6, -10], [9, 78], [96, 125]]) cubierta(a, b, -32.4, -26.8, 4.2, 10)
  for (const u of [-83.5, 0.2, 88.2]) {
    caja(u - 7.2, u + 7.2, -32.6, -6.8, 6, 6.25, 'acero', 'blanco')
    for (const s of [-1, 1]) { caja(u + s * 7.2 - 0.15, u + s * 7.2 + 0.15, -32.6, -6.4, 5.7, 6.5, 'acero'); for (const v of [-29.5, -11.5]) { barra([u + s * 6, v, -1], [u + s * 6, v, 5.9], 0.26, 'acero', detalle ? 6 : 3); if (detalle) barra([u + s * 6, v, 0], [u + s * 6, v + (v < -20 ? 5 : -4), 5.9], 0.2, 'acero', 6) } }
    if (detalle) for (let i = 1; i < 9; i++) caja(u - 7, u + 7, -32.6 + i * 2.87 - 0.1, -32.6 + i * 2.87 + 0.1, 5.7, 6, 'acero')
  }

  // Letrero sobre la armadura del salón central.
  const base = 12.75, alto = 1.42
  if (detalle) {
    const fin = texto('AEROPUERTO INTERNACIONAL', -73.6, alto, (x, y) => L.at(-73.6 + (x + 73.6) * 1.45, base + y, VUELO), true)
    for (let u = -73; u < -73.6 + (fin + 73.6) * 1.45 - 1; u += 1.5) barra([u, VUELO, ALTO], [u, VUELO + 0.02, base + 0.1], 0.04, 'acero', 3)
  } else for (const [a, b] of [[-73.6, -54], [-51, -23]]) { const q = [L.at(a, base, VUELO), L.at(b, base, VUELO), L.at(b, base + alto, VUELO), L.at(a, base + alto, VUELO)]; f.cara(q, 'blanco', 0.85); f.cara([...q].reverse(), 'blanco', 0.7) }
  return f
}
