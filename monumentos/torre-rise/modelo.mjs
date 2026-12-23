// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#71899a'], concreto: [2, '#bcb3a5'], sombra: [3, '#4a4744'], metal: [4, '#d3dadd'], lamina: [6, '#87929a'], oscuro: [7, '#4b4e52'] }
export const ficha = {
  // En obra: el 3 de noviembre de 2026 se coló la última losa, a 412 m. En diciembre de 2026 empezaba el montaje de la antena, con la que medirá 484 m; no se modela porque no hay altura publicada del avance.
  name: 'Torre Rise (en construcción)', center: [-100.34756, 25.67160], height_m: 412,
  height_source: 'https://sintesis.mx/2026/11/03/cemex-ancore-concluyen-colado-torre-rise-monterrey/',
  visor: { categoria: 'Torres', alias: ['Rise Tower', 'The Rise'], quita: [[0, 0, 24]], vista: { zoom: 15.4, rumbo: 55, inclinacion: 78 } },
}
const U = 20, V = 23, C = 10 // medio ancho, medio fondo y radio de las esquinas redondeadas
const LOSAS = 392, TOPE = 412, PISO = 4

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(17), L = lugar(0.2, -0.3, 11.5)
  const n = detalle ? 5 : 3 // caras por esquina
  /** Planta con esquinas redondeadas, en orden sur, oriente, norte y poniente; `m` la encoge o agranda en metros. */
  const planta = (m = 0, k = n) => {
    const c = Math.max(1.5, C + m * 0.6), p = []
    for (const [su, sv, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= k; i++) {
      const a = (a0 + 90 * i / k) * Math.PI / 180
      p.push(L.pt(su * (U + m - c) + c * Math.cos(a), sv * (V + m - c) + c * Math.sin(a)))
    }
    return p
  }
  // Fachada de cristal ya colocada (hasta unos 290 m, estimado con fotos de fines de 2026); cada cara va a distinta altura.
  const q = planta(), t = q.length, tope = [288, 292, 294, 298], esquina = 284
  q.forEach((a, i) => {
    const b = q[(i + 1) % t], lado = Math.floor(i / (n + 1)), plano = i % (n + 1) === n // los planos: oriente, norte, poniente y sur
    const y1 = plano ? tope[lado] : esquina
    muro(f, a, b, -4, y1, { r, detalle, piso: 2 * PISO, pano: 10, losa: 'metal', saliente: 0.1, canto: 0.4, variacion: 0.12, sencilla: true })
    if (!plano) return
    // Pisos de máquinas cerrados con lámina, y aristas claras en los bordes y al centro.
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    const tira = (u0, u1, y0, y2, s, panel) => f.cara([[u0, y0], [u1, y0], [u1, y2], [u0, y2]].map(([u, y]) => [a[0] + d[0] * u - d[1] * s, y, a[1] + d[1] * u + d[0] * s]), panel)
    for (const y of [89, 181]) tira(0.4, l - 0.4, y, y + 8, 0.16, 'lamina')
    for (const u of [0, l / 2, l]) {
      const [x, z] = [a[0] + d[0] * u, a[1] + d[1] * u]
      f.caja(x, z, 0.55, 0.7, -4, y1 + 0.8, 'metal', Math.atan2(d[1], d[0]))
    }
  })
  // Estructura a la vista: núcleo, columnas en los bordes y al centro de cada cara, y losas con esquinas voladas.
  f.prisma(planta(-8.5, 1), 276, LOSAS, 'sombra', null)
  const pasos = detalle ? Math.round((LOSAS - 284) / PISO) : 9
  for (let i = 0; i <= pasos; i++) { const y = 284 + (LOSAS - 284) * i / pasos; f.prisma(planta(-0.3, detalle ? 3 : 2), y - (detalle ? 0.55 : 1.4), y, 'concreto') }
  const fu = U - C, fv = V - C, columnas = (m, y0, y1, g) => {
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) for (const [u, v] of [[k * fu * m, s * (V * m - 1.3)], [s * (U * m - 1.3), k * fv * m]]) { const [x, z] = L.pt(u, v); f.caja(x, z, g, g, y0, y1, 'concreto', 0.2, null) }
  }
  columnas(1, 280, LOSAS, 1.5)
  // Malla oscura de protección en los últimos pisos.
  const malla = planta(1.1, 2)
  malla.forEach(([x, z], i) => { const [a, b] = malla[(i + 1) % malla.length]; f.cara([[x, 377, z], [a, 377, b], [a, 390, b], [x, 390, z]], 'oscuro', 0.95 + 0.1 * r()); f.cara([[a, 377, b], [x, 377, z], [x, 390, z], [a, 390, b]], 'oscuro', 0.6) })
  // Remate escalonado, hasta la última losa.
  for (const [m, y0, y1, k] of [[-5, LOSAS, 402, 2], [-9.5, 402, TOPE, 2]]) {
    f.prisma(planta(m - 3.5, 1), y0, y1 - 1, 'sombra', null)
    for (let i = 1; i <= k; i++) f.prisma(planta(m, 2), y0 + (y1 - y0) * i / k - 0.7, y0 + (y1 - y0) * i / k, 'concreto')
    const w = (U + m) / U; columnas(w, y0, y1 - 0.6, 1.2)
  }
  if (detalle) for (const [u, v, h] of [[-6, -8, 3], [5, 9, 2.4], [6, -9, 2]]) f.prisma(L.pl(u - 1.5, u + 1.5, v - 1.5, v + 1.5), 402, 402 + h, 'lamina')
  return f
}
