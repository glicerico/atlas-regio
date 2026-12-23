// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar, perfil, tapa, torno } from '../piezas.mjs'

export const PANELES = {
  cantera: [0, '#9c8473'], 'cantera-rosa': [1, '#ac8572'], 'cantera-clara': [2, '#b19b8a'], ventana: [3, '#39322e'],
  madera: [4, '#6a4433'], metal: [5, '#39423c'], teja: [6, '#93564b'], blanco: [7, '#d9d5ca'],
}
export const ficha = {
  name: 'Palacio de Gobierno de Nuevo León', center: [-100.30927, 25.67231], height_m: 26, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Museo del Palacio'], estimada: true, quita: [[4, 30, 36]], vista: { zoom: 18.1, rumbo: 4, inclinacion: 66 } },
}
const U = 42.5, V0 = 5.5, V1 = 57.5, PISO = 1.5, TECHO = 13

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, 8.6), r = azar(7)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  // Sistema de cada muro: `t` metros desde a, `s` metros hacia afuera.
  const muro = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    return (t, y, s) => [a[0] + d[0] * t - d[1] * s, y, a[1] + d[1] * t + d[0] * s]
  }
  // Bloque adosado a un muro: frente, arriba, abajo y costados.
  const bloque = (m, t0, t1, y0, y1, s, p, costados = true) => {
    f.cara([m(t0, y0, s), m(t1, y0, s), m(t1, y1, s), m(t0, y1, s)], p)
    f.cara([m(t0, y1, s), m(t1, y1, s), m(t1, y1, 0), m(t0, y1, 0)], p)
    if (!detalle) return
    f.cara([m(t0, y0, 0), m(t1, y0, 0), m(t1, y0, s), m(t0, y0, s)], p, 0.6)
    if (costados) { f.cara([m(t0, y0, 0), m(t0, y0, s), m(t0, y1, s), m(t0, y1, 0)], p); f.cara([m(t1, y0, s), m(t1, y0, 0), m(t1, y1, 0), m(t1, y1, s)], p) }
  }
  // Hueco con jambas y arco de cantera; `f1` es la flecha del arco.
  const curva = (t, w, y, f1, n) => Array.from({ length: n + 1 }, (_, i) => { const x = -1 + 2 * i / n; return [t + x * w / 2, y + f1 * Math.sqrt(Math.max(0, 1 - x * x * (f1 < w / 3 ? 0.75 : 1))) - (f1 < w / 3 ? f1 / 2 : 0)] })
  const hueco = (m, t, y0, w, h, o = {}) => {
    const { f1 = 0.35, p = 'ventana', g = 0.32, s = 0.24, clave = true, pares = 0 } = o, n = f1 > w / 3 ? 6 : 3, y1 = y0 + h - f1
    const dentro = [[t - w / 2, y0], ...curva(t, w, y1, f1, detalle ? n : 2), [t + w / 2, y0]]
    f.cara([dentro[0], ...[...dentro].reverse().slice(0, -1)].map(([x, y]) => m(x, y, 0.06)), p)
    if (!detalle) return
    const W = w + 2 * g, fuera = [[t - W / 2, y0], ...curva(t, W, y1 + g * 0.4, f1 + g * 0.6, n), [t + W / 2, y0]]
    for (let i = 0; i + 1 < dentro.length; i++) {
      const [a, b, c, d] = [dentro[i], dentro[i + 1], fuera[i + 1], fuera[i]]
      f.cara([a, b, c, d].map(([x, y]) => m(x, y, s)), 'cantera-clara')
      f.cara([m(...b, s), m(...a, s), m(...a, 0.06), m(...b, 0.06)], 'cantera', 0.7)
    }
    if (pares) bloque(m, t - 0.16, t + 0.16, y0, y0 + h - 0.1, s, 'cantera-clara')
    if (clave) bloque(m, t - 0.28, t + 0.28, y0 + h - 0.05, y0 + h + (pares ? 1.05 : 0.75), s + 0.16, 'cantera-clara', pares > 0)
  }
  const balcon = (m, t, w, y, h = 0.95) => { if (!detalle && m === lados[2]) return; bloque(m, t - w / 2, t + w / 2, y, y + h, 0.55, 'metal'); if (detalle) f.cara([m(t - w / 2 - 0.1, y - 0.2, 0.62), m(t + w / 2 + 0.1, y - 0.2, 0.62), m(t + w / 2 + 0.1, y, 0.62), m(t - w / 2 - 0.1, y, 0.62)], 'cantera-clara') }
  const alta = (m, t, doble = false) => { hueco(m, t, 7.25, doble ? 3 : 1.35, 3.5, { f1: doble ? 0.6 : 0.35, pares: doble }); balcon(m, t, doble ? 3.5 : 1.9, 7.2) }
  const baja = (m, t, doble = false, reja = true) => { hueco(m, t, PISO + 0.35, doble ? 3 : 1.35, 3.35, { f1: doble ? 0.6 : 0.35, pares: doble }); if (reja) balcon(m, t, doble ? 3.5 : 1.9, PISO + 0.35, 0.85) }
  const puerta = (m, t, y0 = PISO, w = 2, h = 4) => hueco(m, t, y0, w, h, { f1: w / 2, p: 'madera', g: 0.4, s: 0.28 })

  // Crujías alrededor del patio central y de un patio chico al noroeste.
  for (const [a, b, c, d] of [[-U, U, V0, 28], [-U, -10, 28, 46], [10, U, 28, 46], [-U, -30, 46, V1], [-30, -22, 54, V1], [-22, U, 46, V1]]) caja(a, b, c, d, -2, TECHO, 'cantera', 'teja')
  caja(-10, 10, 28, 46, -1, 1.2, 'cantera-clara'); caja(-30, -22, 46, 54, -1, 1.2, 'cantera-clara')
  if (detalle) {
    const e = [L.pt(-10, 46), L.pt(10, 46), L.pt(10, 28), L.pt(-10, 28)]
    e.forEach((a, i) => { const m = muro(a, e[(i + 1) % 4]), l = i % 2 ? 18 : 20; for (const t of [0.17, 0.5, 0.83]) { hueco(m, t * l, 1.2, 4.2, 5, { f1: 2.1, clave: false }); hueco(m, t * l, 7.3, 4.2, 4.6, { f1: 2.1, clave: false }) } })
    e.forEach((a, i) => bloque(muro(a, e[(i + 1) % 4]), 0, i % 2 ? 18 : 20, 12.4, 14, 0.3, 'cantera-clara'))
  }

  // Molduras corridas: zócalo, entrepiso, friso y cornisa.
  const q = L.pl(-U, U, V0, V1), lados = q.map((a, i) => muro(a, q[(i + 1) % 4])), largo = [85, 52, 85, 52]
  lados.forEach((m, i) => { for (const [y0, y1, s] of [[-2, 1.4, 0.18], [6.55, 7.05, 0.4], [11.9, 12.7, 0.16], [12.7, 13.35, 0.75]]) bloque(m, -s, largo[i] + s, y0, y1, s, y0 < 0 ? 'cantera' : 'cantera-clara') })

  // Balaustrada con pedestales y remates de piedra.
  const balaustrada = (m, l, tramos, y = 13.35, s = 0.45, remates = true, inicio = 0) => {
    const pone = (t0, t1, y0, y1, a, b, p) => { // caja entre los planos a y b
      f.cara([m(t0, y0, b), m(t1, y0, b), m(t1, y1, b), m(t0, y1, b)], p); f.cara([m(t1, y0, a), m(t0, y0, a), m(t0, y1, a), m(t1, y1, a)], p); f.cara([m(t0, y1, b), m(t1, y1, b), m(t1, y1, a), m(t0, y1, a)], p)
    }
    if (!detalle) return pone(inicio, l, y - 0.4, y + 1.45, s - 0.45, s, 'cantera')
    pone(inicio, l, y - 0.4, y + 0.25, s - 0.5, s, 'cantera'); pone(inicio, l, y + 1.2, y + 1.45, s - 0.5, s, 'cantera-clara')
    f.cara([m(l, y + 1.2, s - 0.5), m(inicio, y + 1.2, s - 0.5), m(inicio, y + 1.2, s), m(l, y + 1.2, s)].reverse(), 'cantera', 0.6)
    const paso = (l - inicio) / tramos
    for (let k = 0; k <= tramos; k++) {
      const t = inicio + k * paso, w = 0.38
      pone(t - w, t + w, y, y + 1.55, s - 0.6, s + 0.1, 'cantera'); for (const [x, g] of [[t - w, 1], [t + w, -1]]) f.cara((g > 0 ? [[x, y, s - 0.6], [x, y, s + 0.1], [x, y + 1.55, s + 0.1], [x, y + 1.55, s - 0.6]] : [[x, y, s + 0.1], [x, y, s - 0.6], [x, y + 1.55, s - 0.6], [x, y + 1.55, s + 0.1]]).map((c) => m(...c)), 'cantera')
      if (remates) { const [x, , z] = m(t, 0, s - 0.25); torno(f, [x, z], [[0.16, y + 1.5], [0.36, y + 2.1], [0, y + 2.9]], 5, 'cantera-clara') }
      if (k === tramos) break
      const n = Math.round(paso / 0.85)
      for (let i = 1; i < n; i++) { const c = t + i * paso / n; for (const d of [1, -1]) f.cara([m(c - 0.17 * d, y + 0.25, s - 0.25), m(c + 0.17 * d, y + 0.25, s - 0.25), m(c + 0.17 * d, y + 1.2, s - 0.25), m(c - 0.17 * d, y + 1.2, s - 0.25)], 'cantera-clara') }
    }
  }
  balaustrada(lados[1], 52, 9); balaustrada(lados[2], 85, 14); balaustrada(lados[3], 52, 9)
  balaustrada(lados[0], 27.5, 4, 13.35, 0.45, true, 6.6); balaustrada(lados[0], 78.4, 4, 13.35, 0.45, true, 57.5)

  // Fachada sur: tres ventanas pareadas y una puerta a cada lado del pórtico.
  const S = lados[0], [E, N, O] = lados.slice(1)
  for (const g of [-1, 1]) {
    for (const u of [17.3, 22.8, 32.7]) { alta(S, U + g * u, true); baja(S, U + g * u, true) }
    alta(S, U + g * 27.7); puerta(S, U + g * 27.7)
  }
  // Costados: un vano suelto al sur y dos grupos de cinco a los lados del eje.
  const eje = 29.1, tramo = [2.9, ...[-20, -16.5, -13, -9.5, -6, 6, 9.5, 13, 16.5, 20].map((d) => eje + d)]
  for (const [m, s] of [[E, (t) => t], [O, (t) => 52 - t]]) { for (const t of tramo) { alta(m, s(t)); baja(m, s(t)) } alta(m, s(eje), true); puerta(m, s(eje)) }
  // Fachada norte.
  for (const u of [0, 4.2, 8.3, 12.3, 17.3, 22.8, 28.3, 33.7, 39.2]) for (const g of u ? [-1, 1] : [1]) {
    alta(N, U + g * u); if (u < 18 || u > 39) baja(N, U + g * u); else if (u === 28.3) puerta(N, U + g * u, 0.1, 2.3, 4.4)
  }
  if (detalle) for (const [m, ts] of [[S, [15, 20, 34, 37.4, 50, 65, 70]], [E, [6, 26, 32.2]], [O, [46, 26, 19.8]]]) for (const t of m === S ? [12.4, 17.2, 22.4, 62.6, 67.8, 72.6] : ts) for (const [a, b] of [[1.4, 6.5], [7.05, 11.9]]) { bloque(m, t - 0.35, t + 0.35, a, b, 0.14, 'cantera'); bloque(m, t - 0.45, t + 0.45, b - 0.75, b, 0.3, 'cantera-clara') }

  // Columna corintia: basa, fuste con éntasis y capitel.
  const columna = (u, v, y0, y1, R, n = detalle ? (R > 0.5 ? 12 : 7) : 5) => {
    if (detalle) caja(u - R * 1.4, u + R * 1.4, v - R * 1.4, v + R * 1.4, y0, y0 + R * 0.5, 'cantera-rosa')
    torno(f, L.pt(u, v), [[R * 1.3, y0 + R * 0.5], [R, y0 + R], [R, y0 + (y1 - y0) * 0.35], [R * 0.84, y1 - R * 2.3]], n, 'cantera-rosa')
    torno(f, L.pt(u, v), detalle ? [[R * 0.98, y1 - R * 2.3], [R * 1.05, y1 - R * 1.3], [R * 1.45, y1 - R * 0.35]] : [[R * 0.95, y1 - R * 2.3], [R * 1.4, y1 - R * 0.3]], n, 'cantera-clara')
    caja(u - R * 1.4, u + R * 1.4, v - R * 1.4, v + R * 1.4, y1 - R * 0.35, y1, 'cantera-clara')
  }
  const escalera = (cu, w, v, n, y, lado = 0.36) => { for (let i = 0; i < n; i++) caja(cu - w / 2 - lado * (n - 1 - i), cu + w / 2 + lado * (n - 1 - i), v - lado * (n - 1 - i), V0, i ? y / n * i - 0.05 : -1.5, y / n * (i + 1), 'cantera-clara') }

  // Pórtico: escalinata por tres lados, ocho columnas al frente y muro de fondo con vanos de medio punto.
  escalera(0, 29.6, -1.3, detalle ? 9 : 4, PISO, detalle ? 0.36 : 0.8)
  const fondo = muro(L.pt(-14, V0), L.pt(14, V0))
  for (let i = 0; i < 8; i++) columna(-13.4 + i * 26.8 / 7, 0, PISO, 11.1, 0.62)
  for (const u of [-13.4, 13.4]) columna(u, 4.9, PISO, 11.1, 0.62)
  for (const u of [3.75, 7.5, 11.2]) for (const g of [-1, 1]) hueco(fondo, 14 + g * u, 3.1, 1.3, 3.6, { f1: 0.65 })
  hueco(fondo, 14, PISO, 2.4, 5.4, { f1: 1.2, p: 'madera', g: 0.5 })
  if (detalle) for (const u of [-9.4, -5.6, -1.9, 1.9, 5.6, 9.4]) { bloque(fondo, 14 + u - 0.4, 14 + u + 0.4, PISO, 11.1, 0.18, 'cantera'); bloque(fondo, 14 + u - 0.5, 14 + u + 0.5, 10.1, 11.1, 0.32, 'cantera-clara') }
  caja(-14.3, 14.3, -0.75, V0, 11.1, 11.9, 'cantera'); caja(-14.15, 14.15, -0.6, V0, 11.9, 12.75, 'cantera-clara'); caja(-15, 15, -1.45, V0, 12.75, 13.35, 'cantera-clara', 'cantera')
  const bp = L.pl(-14.3, 14.3, -0.75, V0 + 0.4)
  balaustrada(muro(bp[0], bp[1]), 9.8, 3, 13.35, 0, true, 0.2); balaustrada(muro(bp[0], bp[1]), 28.4, 3, 13.35, 0, true, 18.8)
  balaustrada(muro(bp[1], bp[2]), 6.3, 1, 13.35, 0); balaustrada(muro(bp[3], bp[0]), 6.5, 1, 13.35, 0)

  // Copete con volutas, frontón y pedestal de la Victoria.
  caja(-4.6, 4.6, -0.7, 1.2, 13.3, 14.9, 'cantera')
  const copete = [[4, 14.9], [2.9, 15.7], [2.2, 16.9], [1.8, 18.6]]
  for (let i = 0; i < 3; i++) perfil(f, L, [[-copete[i][0], copete[i][1]], [copete[i][0], copete[i][1]], [copete[i + 1][0], copete[i + 1][1]], [-copete[i + 1][0], copete[i + 1][1]]], -0.5, 1, 'cantera')
  caja(-2.2, 2.2, -0.8, 1.3, 18.6, 18.9, 'cantera-clara'); perfil(f, L, [[-2.2, 18.9], [2.2, 18.9], [0, 19.9]], -0.8, 1.3, 'cantera-clara')
  caja(-0.85, 0.85, -0.55, 1.05, 19.2, 20.5, 'cantera'); caja(-1.05, 1.05, -0.75, 1.25, 20.4, 20.7, 'cantera-clara')
  if (detalle) {
    perfil(f, L, [[-1.5, 16.9], [0, 15.5], [1.5, 16.9], [0.6, 18.1], [-0.6, 18.1]], -0.75, -0.4, 'cantera-clara') // escudo con águila
    for (const g of [-1, 1]) torno(f, L.pt(g * 4.2, 0.2), [[0.3, 14.9], [0.5, 15.5], [0.25, 16.2], [0, 16.8]], 6, 'cantera-clara')
  }
  // Victoria alada con el brazo tendido y el asta.
  const vic = L.pt(0, 0.25)
  torno(f, vic, [[0.5, 20.7], [0.38, 21.8], [0.27, 22.6], [0.36, 23.2], [0.12, 23.6], [0.2, 23.85], [0, 24.15]], detalle ? 7 : 4, 'metal')
  f.tubo(L.at(-0.2, 23.3, 0.2), L.at(-1.7, 23.45, -0.5), 0.09, 'metal', 4); f.tubo(L.at(0.3, 23.2, 0.2), L.at(-0.75, 22.7, -0.45), 0.09, 'metal', 4); f.tubo(L.at(-0.8, 20.7, -0.5), L.at(-0.8, 26, -0.5), 0.055, 'metal', 4)
  for (const g of [-1, 1]) { const ala = [[0.1, 22.5], [0.7, 22.3], [1.25, 23.6], [1.15, 25.1], [0.45, 23.7]].map(([u, y]) => [g * u, y]); f.placa(g > 0 ? ala : ala.reverse(), 0.12, (u, y, w) => L.at(u, y, 0.45 + Math.abs(u) * 0.4 - w), 'metal') }

  // Logias de las esquinas: dos órdenes de columnas, balcón, balaustrada y león.
  for (const g of [-1, 1]) {
    const c = g * 39.5, u0 = c - 3.15, u1 = c + 3.15, F = 2.1
    caja(u0, u1, F, V0, -2, PISO, 'cantera'); escalera(c, 4.6, F - 0.05, detalle ? 7 : 3, PISO, 0.42)
    caja(u0 - 0.1, u1 + 0.1, F - 0.15, V0, 6.3, 7.1, 'cantera-clara'); caja(u0, u1, F, V0, 11.2, 12.1, 'cantera'); caja(u0 - 0.55, u1 + 0.55, F - 0.65, V0, 12.7, 13.35, 'cantera-clara', 'cantera'); caja(u0 - 0.1, u1 + 0.1, F - 0.1, V0, 12.1, 12.7, 'cantera-clara')
    for (const u of [u0 + 0.45, u1 - 0.45]) { columna(u, F + 0.45, PISO, 6.3, 0.36); columna(u, F + 0.45, 7.1, 11.2, 0.36) }
    puerta(S, U + c); hueco(S, U + c, 7.25, 1.5, 3.5)
    const b = L.pl(u0, u1, F, V0 + 0.3)
    bloque(muro(b[0], b[1]), 0.7, 5.6, 7.1, 8.1, -0.3, 'metal'); bloque(muro(b[1], b[2]), 0.7, 3.4, 7.1, 8.1, -0.3, 'metal'); bloque(muro(b[3], b[0]), 0.3, 3, 7.1, 8.1, -0.3, 'metal')
    balaustrada(muro(b[0], b[1]), 6.3, 2, 13.35, 0.1, detalle, 0); balaustrada(muro(b[1], b[2]), 3.7, 1, 13.35, 0.1, false); balaustrada(muro(b[3], b[0]), 3.7, 1, 13.35, 0.1, false)
    caja(c - 1.1, c + 1.1, F - 0.2, F + 0.9, 13.35, 15.4, 'cantera')
    f.tubo(L.at(c - g * 0.8, 15.85, F + 0.35), L.at(c + g * 0.5, 16, F + 0.35), 0.38, 'metal', 6); torno(f, L.pt(c + g * 0.7, F + 0.3), [[0.3, 15.5], [0.55, 16.2], [0, 16.8]], 6, 'metal')
  }

  // Azotea: gran salón de techo rojo, tragaluces, cubierta de lámina y equipos.
  const lomo = (u0, u1, v0, v1, y0, y1, y2, d, pared, techo) => {
    caja(u0, u1, v0, v1, y0, y1, pared, null)
    const a = L.pl(u0, u1, v0, v1), b = L.pl(u0 + d, u1 - d, v0 + d, v1 - d)
    a.forEach((p, i) => { const j = (i + 1) % 4; f.cara([[p[0], y1, p[1]], [a[j][0], y1, a[j][1]], [b[j][0], y2, b[j][1]], [b[i][0], y2, b[i][1]]], techo) }); tapa(f, b, y2, techo)
  }
  lomo(-14, 14, 9.5, 25.5, TECHO, 16, 17.1, 4.5, 'blanco', 'teja')
  lomo(24, 34.6, 41.5, 52.5, TECHO, 13.7, 14.9, 3.4, 'blanco', 'blanco'); lomo(27.6, 31, 45.2, 48.8, 14.8, 15.2, 15.9, 1.3, 'blanco', 'blanco')
  lomo(-35, -22.5, 18, 30, TECHO, 13.7, 14.9, 3.8, 'blanco', 'blanco'); lomo(-30.8, -26.7, 21.9, 26.1, 14.8, 15.2, 15.9, 1.5, 'blanco', 'blanco')
  { const y = [16, 16, 14.9, 14.9]; f.prisma(L.pl(-36, -15, 32, 43.5), TECHO, y, 'blanco', 'blanco', 0.85) }
  caja(-14, 1.5, 48.5, 53.5, TECHO, 15.4, 'blanco', 'teja')
  // Pasillo gris junto a la balaustrada.
  for (const [a, b, c, d] of [[-U + 0.3, U - 0.3, V1 - 3, V1 - 0.3], [U - 3.5, U - 0.3, 8, V1 - 3], [-U + 0.3, -U + 3.5, 8, V1 - 3]]) tapa(f, L.pl(a, b, c, d), TECHO + 0.05, 'blanco', 0.6)
  for (const [a, b, c, d] of [[11.5, 23, 29, 54], [15.5, 38.5, 8, 17], [-22, -11, 30, 45], [-38.8, -16, 7, 16]]) tapa(f, L.pl(a, b, c, d), TECHO + 0.04, 'blanco', 0.62)
  if (detalle) {
    const zonas = [[17, 38, 9, 26], [12, 22, 29, 55], [-21, -13, 29, 31], [-20, -2, 54.4, 56.5], [3, 22, 47.5, 55], [-39, -17, 9, 17], [-38.6, -36.6, 32, 55]]
    zonas.forEach(([a, b, c, d], k) => { for (let i = 0; i < [9, 7, 1, 4, 6, 7, 4][k]; i++) { const u = a + r() * (b - a - 2), v = c + r() * Math.max(0.1, d - c - 1.6), w = 1.2 + r() * 1.6; f.prisma(L.pl(u, u + w, v, v + 1.2 + r()), TECHO, TECHO + 0.9 + r() * 0.8, 'blanco', 'blanco', 0.8 + r() * 0.2) } })
    for (const [u0, v0, u1, v1] of [[17, 14, 33, 14], [33, 14, 33, 24], [14, 33, 14, 45], [22, 30, 36, 30], [-37, 13, -18, 13]]) f.tubo(L.at(u0, 13.7, v0), L.at(u1, 13.7, v1), 0.35, 'blanco', 5)
    caja(-24.5, -23.7, 11, 11.2, 13, 15, 'metal')
  }
  return f
}
