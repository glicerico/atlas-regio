// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { concreto: [0, '#aaa7a1'], vidrio: [1, '#35424f'], 'vidrio-claro': [2, '#8496a1'], 'vidrio-bronce': [3, '#857a6a'], sombra: [4, '#3a3f45'], azotea: [5, '#c6c2ba'], oxido: [6, '#5d4638'], concreto2: [7, '#c6c3bd'] }
export const ficha = {
  name: 'Las Huastecas', center: [-100.4529, 25.6564], height_m: 85, height_source: ESTIMADA,
  visor: { nota: 'La altura es la de la torre más alta.', categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-81.9, -36.6, 12], [-30.7, -6.9, 12], [34.7, 23.2, 12], [90.8, 35.1, 12]], vista: { zoom: 16.4, rumbo: -14, inclinacion: 66 } },
}
// Cuatro torres de concreto escalonadas. Cada una: cuatro crujías al sur (de poniente a oriente), dos cuerpos al norte y el núcleo al centro.
const TORRES = [
  { en: [-76.7, -46.1], g: -28.4, sur: [58.5, 65, 68.5, 75.2], norte: [[-17, -7, 75.2], [6, 14.6, 72]], nucleo: [-7, 6, 78] },
  { en: [-25, -16.9], g: -29.5, sur: [76.5, 69.5, 65.5, 58.5], norte: [[-16, -6, 74], [8, 17, 70]], nucleo: [-6, 8, 80.5] },
  { en: [35.4, 11.3], g: -5.5, sur: [65, 68.5, 75.5, 78.7], norte: [[-15, -6, 81.7], [9, 20.5, 82]], nucleo: [-6, 9, 85] },
  { en: [91.5, 23.1], g: -5.4, sur: [69, 75, 68.5, 62], norte: [[-15, -4, 78], [10, 23.6, 78.7]], nucleo: [-4, 10, 81] },
]
const EJES = [-23.8, -12, 0, 12, 23.8], FONDO = 13.5, NORTE = 25.6, PB = 5, PISO = 3.25
// En cada crujía sur, de poniente a oriente: tramo de mosaico de vidrio y tramo de balcones, en metros desde su muro poniente.
const CRUJIA = [[[0.4, 4.8], [4.8, 11.4]], [[7, 11.6], [0.4, 7]], [[0.4, 5], [5, 11.6]], [[0.4, 4], [4, 11.4]]]

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(29)
  for (const [t, { en, g, sur, norte, nucleo }] of TORRES.entries()) {
    const L = lugar(...en, g), caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
    const alSur = (u0, u1, y0, y1, p, v = -0.08, tinte = 1) => f.cara([L.at(u0, y0, v), L.at(u1, y0, v), L.at(u1, y1, v), L.at(u0, y1, v)], p, tinte)
    const alNorte = (u0, u1, y0, y1, p, v, tinte = 1) => f.cara([L.at(u1, y0, v), L.at(u0, y0, v), L.at(u0, y1, v), L.at(u1, y1, v)], p, tinte)
    /** Mosaico de paños oscuros, claros y bronce, un renglón por piso. */
    const mosaico = (cara, u0, u1, h, v) => {
      const n = Math.floor((h - PB - 0.5) / PISO)
      if (!detalle) return cara(u0, u1, PB, h - 0.8, 'vidrio', v)
      for (let k = 0; k < n; k++) for (let c = 0; c < 2; c++) {
        const w = (u1 - u0) / 2, z = r(), p = z < 0.58 ? 'vidrio' : z < 0.82 ? 'vidrio-claro' : 'vidrio-bronce'
        cara(u0 + c * w, u0 + (c + 1) * w, PB + k * PISO, PB + (k + 1) * PISO - (c ? 0 : 0.15), p, v, 0.8 + 0.5 * r())
      }
    }
    sur.forEach((h, i) => {
      const u = EJES[i], [m, b] = CRUJIA[i], sale = i === 3 ? 1 : 0
      caja(u, EJES[i + 1], -sale, FONDO, -2, h, 'concreto', 'azotea')
      if (detalle || i > 1) alSur(detalle || sale ? u + 0.4 : EJES[0] + 0.4, EJES[i + 1] - 0.4, 0, PB - 0.6, 'sombra', -sale - 0.08)
      mosaico(alSur, u + m[0], u + m[1], h, -sale - 0.1)
      // Balcones: fondo oscuro y una losa clara por piso.
      alSur(u + b[0], u + b[1], PB, h - 0.7, 'sombra', -sale - 0.06)
      const n = detalle ? Math.floor((h - PB) / PISO) : 3, p = (h - PB - 0.7) / n
      for (let k = 0; k < n; k++) alSur(u + b[0], u + b[1], PB + k * p - 0.2, PB + k * p + (detalle ? 0.75 : 3.4), 'concreto2', -sale - (detalle ? 1 : 0.4), k % 3 ? 1 : 0.94)
      // La crujía da también al norte donde no hay cuerpo detrás.
      if (detalle && (i === 0 || i === 3)) { const [a, c] = i ? [Math.max(norte[1][1], 12) + 0.4, 23.4] : [-23.4, norte[0][0] - 0.4]; if (c - a > 2) for (let k = 0; k < n; k++) alNorte(a, c, PB + k * p + 0.9, PB + k * p + 2.6, 'vidrio', FONDO + 0.08) }
    })
    // Muros de concreto entre crujías, que sobresalen de la fachada y rematan cada escalón.
    if (detalle) EJES.forEach((u, i) => { const h = Math.max(sur[i - 1] ?? 0, sur[i] ?? 0) + 0.9; caja(u - 0.3, u + 0.3, i > 2 ? -2.3 : -1.3, i % 4 ? 1 : FONDO, 0, h, 'concreto2') })
    for (const [u0, u1, h] of norte) {
      caja(u0, u1, FONDO - 1, NORTE, -2, h, 'concreto', 'azotea')
      const c = u0 + (u1 - u0) * 0.45
      mosaico(alNorte, u0 + 0.6, c, h, NORTE + 0.08); alNorte(c, u1 - 0.6, PB, h - 0.7, 'sombra', NORTE + 0.06)
      if (detalle) for (let k = 0, n = Math.floor((h - PB) / PISO); k < n; k++) alNorte(c, u1 - 0.6, PB + k * PISO - 0.2, PB + k * PISO + 0.75, 'concreto2', NORTE + 0.9)
      // Donde asoma sobre las crujías del sur, sus últimos pisos llevan ventanas.
      const bajo = Math.max(...sur.filter((_, i) => EJES[i] < u1 - 1 && EJES[i + 1] > u0 + 1))
      if (detalle && h - bajo > 3) for (let y = bajo + 0.9; y + 2.4 < h; y += PISO) alSur(u0 + 0.8, u1 - 0.8, y, y + 2, 'vidrio', FONDO - 1.1)
    }
    const [n0, n1, hn] = nucleo
    caja(n0, n1, 10.5, 19.6, -2, hn, 'concreto2', 'azotea')
    if (detalle) for (let y = PB + 1; y + 3 < hn - 6; y += PISO * 3) alNorte(n0 + 1.5, n1 - 1.5, y, y + 1.6, 'sombra', 19.7)
    // Pérgola del acceso, hacia el jardín.
    if (detalle) caja(-13, 11, -5.5, -0.5, 4, 4.4, 'oxido')
    if (detalle) for (const u of [-12.4, -4.4, 3, 10.4]) caja(u - 0.15, u + 0.15, -5.2, -4.9, 0, 4, 'oxido')
  }
  return f
}
