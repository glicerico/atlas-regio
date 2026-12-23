// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, lugar, perfil, tapa, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#d9a23a'], 'aplanado-claro': [1, '#efd9a0'], blanco: [2, '#e9e2d2'], piedra: [3, '#a89b86'], sombra: [4, '#4a3a2e'], teja: [5, '#a5644a'], madera: [6, '#6b4630'], ventana: [7, '#4c4a48'] }
export const ficha = {
  name: 'Palacio del Obispado', center: [-100.34225, 25.67332], height_m: 25,
  height_source: 'https://inah.gob.mx/images/boletines/2025/297/Boletin%20297.pdf',
  visor: { categoria: 'Historia', alias: ['Obispado', 'Museo Regional del Obispado', 'Cerro del Obispado'], quita: [[-13, 6, 23], [18, -21, 20]], vista: { zoom: 18.5, rumbo: 325, inclinacion: 68 } },
}
const G = -48.4, S = Math.sin(G * Math.PI / 180), C = Math.cos(G * Math.PI / 180)

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-1.05, -4.6, G) // la capilla mira al suroriente, cerro abajo; v = 0 es el muro del frente
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const B = 2.4, PISO = 5, AZ = 10.6 // plataforma, piso del corredor y azotea
  /** Muro de arcos sobre v = `v`: enjutas arriba de cada claro y pilares entre ellos. */
  const arcada = (M, u0, u1, v, g, n, y0, y1, claro, alto, panel) => {
    if (!detalle) { f.prisma(M.pl(u0, u1, v, v + g), y0, y1, panel); return vanos(f, M.pt(u0, v), M.pt(u1, v), n, y0, claro, alto, 'sombra', { redondo: true, s: 0.05 }) }
    const p = (u1 - u0) / n, m = 8, r = claro / 2
    const bloque = (a, b, h0, h1) => f.prisma(M.pl(a, b, v, v + g), h0, h1, panel)
    for (let i = 0; i < n; i++) {
      const c = u0 + (i + 0.5) * p, q = arco(c, y0 + alto - r, r, m)
      bloque(c - p / 2, c - r, y0, y1); bloque(c + r, c + p / 2, y0, y1)
      for (let k = 0; k < m; k++) perfil(f, M, [q[k], [q[k][0], y1], [q[k + 1][0], y1], q[k + 1]], v, v + g, panel)
    }
  }

  // Plaza baja, plataforma de piedra y escalinata ancha con alfardas.
  caja(-19.7, 19.7, -44, 32, -1, 0.12, 'piedra')
  caja(-19.7, 19.7, -13.5, 32.6, -1, B, 'piedra')
  const e1 = detalle ? 9 : 3
  for (let i = 0; i < e1; i++) caja(-9.2, 9.2, -18.5 + i * 5 / e1, -13.4, 0, (i + 1) * B / e1, 'piedra')
  const alfarda = (u0, u1, v0, v1, ya, yb, y0, p) => f.prisma(L.pl(u0, u1, v0, v1), y0, [ya, ya, yb, yb], p)
  for (const s of [-1, 1]) {
    alfarda(Math.min(s * 9.2, s * 10.2), Math.max(s * 9.2, s * 10.2), -18.9, -13, 1, B + 0.9, -1, 'piedra')
    if (detalle) { caja(Math.min(s * 10.2, s * 19.7), Math.max(s * 10.2, s * 19.7), -13.5, -13, B, B + 0.8, 'piedra'); caja(Math.min(s * 13, s * 19.7), Math.max(s * 13, s * 19.7), -31, -30.4, 0, 1.2, 'piedra') }
  }
  // Escalera de la capilla, entre dos muretes blancos inclinados.
  const e2 = detalle ? 12 : 3
  for (let i = 0; i < e2; i++) caja(-3.6, 3.6, -11.4 + i * 5 / e2, -5.4, B, B + (i + 1) * 3.2 / e2, 'piedra')
  for (const s of [-1, 1]) alfarda(Math.min(s * 3.6, s * 4.6), Math.max(s * 3.6, s * 4.6), -11.8, -5.3, B + 1.1, B + 4.2, B, 'blanco')

  // Casa de 32 m por lado alrededor de un patio pequeño.
  const [pu, p0, p1] = [6, 7.2, 22.5]
  for (const [a, b, c, d] of [[-16, 16, 0, p0], [-16, 16, p1, 32], [-16, -pu, p0, p1], [pu, 16, p0, p1]]) caja(a, b, c, d, B, AZ, 'blanco')
  for (const [a, b, c, d] of [[-16, 16, 0, 0.5], [-16, 16, 31.5, 32], [-16, -15.5, 0.5, 31.5], [15.5, 16, 0.5, 31.5]]) caja(a, b, c, d, AZ, 11.2, 'blanco')
  tapa(f, L.pl(-pu, pu, p0, p1), B + 0.1, 'piedra')
  // Corredores del patio: arcos sobre los muros interiores.
  const O = { redondo: true, s: 0.08 }
  for (const [a, b, n] of [[L.pt(-pu, p1), L.pt(pu, p1), 3], [L.pt(-pu, p0), L.pt(-pu, p1), 4], [L.pt(pu, p1), L.pt(pu, p0), 4], [L.pt(pu, p0), L.pt(-pu, p0), 3]]) for (const y of detalle ? [B + 0.1, 6.4] : [6.4]) vanos(f, a, b, n, y, 3, 3.3, 'sombra', O)
  for (const [a, b] of [[L.pt(16, 0), L.pt(16, 32)], [L.pt(16, 32), L.pt(-16, 32)], [L.pt(-16, 32), L.pt(-16, 0)]]) vanos(f, a, b, 7, 6.4, 1.3, 2.4, 'ventana')

  for (const s of [-1, 1]) {
    const [u0, u1] = s > 0 ? [6, 19.7] : [-19.7, -6], w = (u1 - u0) / 4
    // Portal bajo de arcos y corredor alto con columnas salomónicas y tejado.
    arcada(L, u0, u1, -4.4, 0.55, 4, B, PISO - 0.25, w - 0.6, 2, 'blanco')
    caja(u0, u1, -4.5, 0, PISO - 0.25, PISO, 'blanco', 'piedra')
    const lado = lugar(-1.05 + s * 19.7 * C, -4.6 - s * 19.7 * S, G - s * 90) // costado abierto del portal
    arcada(lado, s > 0 ? -4.4 : 0, s > 0 ? 0 : 4.4, 0, 0.5, 1, B, PISO - 0.25, 3, 2, 'blanco')
    const fin = s * 16; caja(Math.min(fin, s * 19.7), Math.max(fin, s * 19.7), -0.3, 0, B, PISO, 'blanco')
    const al = (v) => 8.05 + (v + 5.1) * 0.24, a = Math.min(u0, u1) - (s < 0 ? 0.6 : 0), b = Math.max(u0, u1) + (s > 0 ? 0.6 : 0)
    f.prisma(L.pl(a, b, -5.1, 0.02), 7.85, [al(-5.1), al(-5.1), al(0), al(0)], 'madera', 'teja')
    if (detalle) f.tubo(L.at(a, al(-5.1) + 0.02, -5.1), L.at(b, al(-5.1) + 0.02, -5.1), 0.13, 'teja', 5)
    const cols = [0.4, 1.45, 2.75, 3.9].map((k) => [u0 + (s > 0 ? k : 4 - k) * w, -4.15]); cols.push([s * 19.4, -0.3])
    for (const [u, v] of cols) {
      const p = L.pt(u, v)
      if (!detalle) { torno(f, p, [[0.17, PISO], [0.17, 7.9]], 4, 'aplanado-claro'); continue }
      torno(f, p, [[0.3, PISO], [0.3, PISO + 0.25]], 6, 'piedra'); torno(f, p, [[0.18, 7.6], [0.32, 7.9]], 6, 'piedra')
      for (let i = 0; i < 7; i++) torno(f, p, [[0.15, PISO + 0.25 + i * 0.336], [0.2, PISO + 0.42 + i * 0.336], [0.15, PISO + 0.586 + i * 0.336]], 6, i % 2 ? 'teja' : 'blanco', i * 0.5)
    }
    // Barandal de herrería.
    if (detalle) {
      for (const y of [PISO + 0.15, PISO + 0.95]) { f.tubo(L.at(u0, y, -4.3), L.at(u1, y, -4.3), 0.04, 'sombra', 3); f.tubo(L.at(s * 19.6, y, -4.3), L.at(s * 19.6, y, 0), 0.04, 'sombra', 3) }
      for (let i = 0; i <= 22; i++) f.tubo(L.at(u0 + i * (u1 - u0) / 22, PISO + 0.1, -4.3), L.at(u0 + i * (u1 - u0) / 22, PISO + 0.95, -4.3), 0.025, 'sombra', 3)
    }
    const [m, n] = s > 0 ? [L.pt(6, 0), L.pt(16, 0)] : [L.pt(-16, 0), L.pt(-6, 0)], x = s > 0 ? 4.6 : 5.4
    vano(f, m, n, x, PISO, 1.3, 2.4, 'madera'); vano(f, m, n, x - s * 2.9, PISO + 0.8, 1.4, 1.5, 'ventana')
    // Chimeneas con anillos sobre el pretil.
    for (const u of [s * 15.2, s * 10]) { caja(u - 0.42, u + 0.42, 0.2, 1.04, 11.2, 12.6, 'blanco'); if (detalle) for (const y of [11.9, 12.25, 12.6]) caja(u - 0.55, u + 0.55, 0.07, 1.17, y, y + 0.13, 'blanco') }
  }

  // Capilla: cuerpo ocre, portada barroca, campaniles y cúpula octagonal.
  const F = -5.4, D = 1.2, claro = 'aplanado-claro'
  caja(-6, 6, F, 7.2, B, 14.6, 'aplanado')
  caja(-6.3, 6.3, F - 0.35, F + 1, B, 5.3, 'aplanado')
  for (const s of [-1, 1]) {
    const c = (a, b, ...r) => caja(Math.min(s * a, s * b), Math.max(s * a, s * b), ...r)
    c(4.9, 6.2, F - 0.3, F + 1, 5.3, 13.6, 'aplanado'); c(5.15, 5.95, F - 0.4, F, 5.7, 13.2, claro) // pilastra ornamentada de la esquina
    c(4.8, 6.35, F - 0.5, F + 1.1, 13.5, 13.8, claro); c(4.75, 6.45, F - 0.6, F + 1.2, 13.8, 14.15, 'aplanado'); c(4.65, 6.6, F - 0.75, F + 1.35, 14.15, 14.6, claro)
    // Campanil de arcos con su cupulín.
    c(3.7, 6, F, F + 2.3, 14.6, 17.3, 'aplanado'); c(3.5, 6.2, F - 0.2, F + 2.5, 16.6, 16.75, claro); c(3.45, 6.25, F - 0.25, F + 2.55, 17.3, 17.6, claro)
    torno(f, L.pt(s * 4.85, F + 1.15), [[1.15, 17.6], [1.0, 18.05], [0.6, 18.4], [0, 18.55]], detalle ? 10 : 6, 'blanco')
    const [m, n] = s > 0 ? [L.pt(3.7, F), L.pt(6, F)] : [L.pt(-6, F), L.pt(-3.7, F)], [g, h] = s > 0 ? [L.pt(6, F), L.pt(6, F + 2.3)] : [L.pt(-6, F + 2.3), L.pt(-6, F)]
    vano(f, m, n, 1.15, 14.75, 1, 2.1, 'sombra', { redondo: true, s: 0.05 }); vano(f, g, h, 1.15, 14.75, 1, 2.1, 'sombra', { redondo: true, s: 0.05 })
    c(5.6, 6, 6.8, 7.2, 14.6, 15.6, 'aplanado'); torno(f, L.pt(s * 5.8, 7), [[0.25, 15.6], [0.5, 15.8], [0.25, 16], [0.55, 16.3], [0.3, 16.5], [0, 16.5]], 6, 'aplanado')
    if (!detalle) continue
    // Primer cuerpo: dos estípites y un nicho a cada lado de la puerta.
    for (const u of [2.35, 4.25]) {
      const p = L.pt(s * u, F - 0.45); c(u - 0.45, u + 0.45, F - 0.8, F, 5.3, 6.4, 'aplanado'); c(u - 0.3, u + 0.3, F - 0.86, F - 0.8, 5.55, 6.2, claro)
      torno(f, p, [[0.2, 6.4], [0.36, 7.7], [0.4, 7.9], [0.26, 8], [0.26, 8.3], [0.42, 8.5], [0.36, 9.5], [0.26, 9.7], [0.44, 10]], 6, (k) => (k % 2 ? 'aplanado' : claro), G * -Math.PI / 180)
      c(u - 0.48, u + 0.48, F - 0.85, F, 10, 10.3, 'aplanado')
    }
    const [i, j] = [L.pt(-6, F), L.pt(6, F)]
    vano(f, i, j, 6 + s * 3.3, 7.2, 1.3, 2.2, claro, { redondo: true, s: 0.06 }); vano(f, i, j, 6 + s * 3.3, 7.4, 0.85, 1.7, 'sombra', { redondo: true, s: 0.1 }); c(2.85, 3.75, F - 0.35, F, 6.9, 7.2, claro)
  }
  // Entablamento, segundo cuerpo con nicho y roleos.
  caja(-4.85, 4.85, F - 0.6, F, 10.3, 10.65, claro); caja(-4.7, 4.7, F - 0.35, F, 10.65, 11.5, 'aplanado'); caja(-4.4, 4.4, F - 0.42, F - 0.3, 10.85, 11.3, claro); caja(-5, 5, F - 0.75, F, 11.5, 11.85, 'aplanado')
  const pin = [[-4.4, 11.85], [4.4, 11.85], [4.2, 12.5], [3, 12.85], [2.3, 13.7], [1.5, 14.9], [-1.5, 14.9], [-2.3, 13.7], [-3, 12.85], [-4.2, 12.5]]
  f.placa(pin, 0.35, (u, y, w) => L.at(u, y, F - 0.15 - w), 'aplanado')
  const [i, j] = [L.pt(-6, F - 0.33), L.pt(6, F - 0.33)], V = (u, y, a, h, p, s = 0.05, redondo = true) => vano(f, i, j, 6 + u, y, a, h, p, { redondo, s })
  V(0, 12.1, 1.5, 2.4, claro); V(0, 12.2, 1, 1.9, 'sombra', 0.1); caja(-1.8, 1.8, F - 0.7, F, 14.75, 15.1, claro)
  // Puerta de arco conopial con marco labrado.
  caja(-1.95, 1.95, F - 0.2, F, 5.6, 10.3, 'aplanado'); V(0, 5.6, 3.1, 4.2, claro, 0.02); V(0, 5.6, 2.2, 3.4, 'madera', 0.08); V(0, 5.6, 1.2, 2.2, 'sombra', 0.12, false)
  if (detalle) {
    V(0, 9.2, 1.4, 0.85, claro, 0.1, false); torno(f, L.pt(0, F - 0.45), [[0.18, 12.25], [0.24, 13], [0.1, 13.3], [0.14, 13.5], [0, 13.65]], 6, 'blanco')
    for (const s of [-1, 1]) {
      const r = [[4.35, 12.65], [3.6, 12.45], [3, 13], [2.45, 13.8], [2, 14.5], [1.7, 14.9]].map(([u, y]) => L.at(s * u, y, F - 0.4))
      for (let k = 0; k + 1 < r.length; k++) f.tubo(r[k], r[k + 1], 0.13, claro, 5)
      V(s * 1.9, 12.2, 0.8, 1.2, claro); for (const u of [2.35, 4.25]) torno(f, L.pt(s * u, F - 0.35), [[0.3, 11.85], [0.14, 12.2], [0.24, 12.5], [0, 13.1]], 6, claro)
    }
  }
  // Tambor con contrafuertes, ventanas, cornisa y cúpula gallonada.
  const c = L.pt(0, D), g = Math.PI / 8 - G * Math.PI / 180, r = 5 * Math.cos(Math.PI / 8)
  torno(f, c, [[5, 14.6], [5, 19], [5.35, 19.15], [5.35, 19.4], [5.75, 19.6], [5.75, 19.95], [4.8, 20]], 8, (k) => (k === 2 || k === 4 ? claro : 'aplanado'), g)
  for (let q = 0; q < 8; q++) {
    const K = lugar(-1.05 + D * S, -4.6 + D * C, G + q * 45), ap = [K.pt(-2, -r), K.pt(2, -r)]
    vano(f, ...ap, 2, 15.6, 1.9, 2.9, claro, { s: 0.04 }); vano(f, ...ap, 2, 15.8, 1.4, 2.4, 'ventana', { s: 0.09 })
    const E = lugar(-1.05 + D * S, -4.6 + D * C, G + 22.5 + q * 45)
    if (detalle) f.prisma(E.pl(-0.4, 0.4, -5.9, -4.6), 14.6, [16.4, 16.4, 19, 19], 'aplanado')
    const nervio = [[4.95, 20], [4.6, 21.3], [3.6, 22.45], [2.2, 23.1], [0.9, 23.3]]
    if (detalle) for (let k = 0; k < 4; k++) f.tubo(E.at(0, nervio[k][1], -nervio[k][0]), E.at(0, nervio[k + 1][1], -nervio[k + 1][0]), 0.17, 'aplanado', 5)
  }
  torno(f, c, [[4.8, 20], [4.5, 21.25], [3.5, 22.4], [2.1, 23.05], [0.8, 23.25]], detalle ? 24 : 8, 'blanco', g)
  torno(f, c, [[0.75, 23.1], [0.75, 23.9], [0.95, 24], [0.6, 24.25], [0, 24.4]], 8, (k) => (k > 1 ? 'blanco' : 'aplanado'), g)
  f.tubo(L.at(0, 24.3, D), L.at(0, 25, D), 0.06, 'sombra', 4); f.tubo(L.at(-0.3, 24.75, D), L.at(0.3, 24.75, D), 0.05, 'sombra', 4)
  return f
}
