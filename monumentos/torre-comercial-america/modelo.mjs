// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { arco, cinta, lugar, perfil, piel, vano } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#4a83b0'], vidrio2: [1, '#24394c'], piedra: [2, '#b29280'], piedra2: [3, '#927769'], lamina: [4, '#5f5049'], azotea: [5, '#8d8880'] }
export const ficha = {
  name: 'Torre Comercial América', center: [-100.33292, 25.64865], height_m: 128,
  height_source: 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Monterrey',
  visor: { categoria: 'Torres', quita: [[-7.5, -34.3, 11]], vista: { zoom: 17, rumbo: 322, inclinacion: 70 } },
}
const E0 = -7.5, N0 = -34.3, G = 20.9
// Niveles: basamento, cornisa, fuste rayado, pretil de cuadros, columnas, entablamento, cornisa, techo.
const Y = { zocalo: 16, base: 30, fuste: 94, pretil: 98.4, columnas: 112.6, friso: 117.6, cornisa: 119.6, techo: 128 }
const PISO = 4, HOMBRO = 4.4, BAHIA = 11.3, FONDO = 13.7, FRENTE = 16.2 // medidas desde el eje de cada cara

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(94), comun = { r, detalle, piso: PISO, pano: 3.2, variacion: 0.3 }
  const C = lugar(E0, N0, G)
  // Núcleo con esquinas de cristal liso.
  const nucleo = C.pl(-FONDO, FONDO, -FONDO, FONDO)
  nucleo.forEach((a, i) => muro(f, a, nucleo[(i + 1) % 4], Y.zocalo, Y.friso, comun))
  f.prisma(C.pl(-FONDO - 0.7, FONDO + 0.7, -FONDO - 0.7, FONDO + 0.7), -1, Y.zocalo, 'piedra', 'azotea')

  for (let k = 0; k < 4; k++) {
    const L = lugar(E0, N0, G + 90 * k), caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
    const paño = (u0, u1, v, y0, y1, p, s = 0.05, tinte = 1) => vano(f, L.pt(u0, v), L.pt(u1, v), (u1 - u0) / 2, y0, u1 - u0, y1 - y0, p, { s, tinte })
    for (const s of [-1, 1]) {
      const [u0, u1] = s < 0 ? [-BAHIA, -HOMBRO] : [HOMBRO, BAHIA], [p, q, a, b] = [L.pt(u0, -FRENTE), L.pt(u1, -FRENTE), L.pt(u0, -FONDO), L.pt(u1, -FONDO)]
      // Cuerpo saliente de cristal con una franja de granito por piso.
      for (const [x, z] of [[p, q], [q, b], [a, p]]) {
        muro(f, x, z, Y.base, Y.fuste, comun)
        const l = Math.hypot(z[0] - x[0], z[1] - x[1])
        for (let y = Y.base + PISO; y < Y.fuste - 1; y += PISO) vano(f, x, z, l / 2, y - 0.65, l, 1.3, 'piedra', { s: 0.1 })
      }
      // Basamento de pilastras con cornisa.
      const B = FRENTE + 1
      caja(u0 - 0.9, u1 + 0.9, -B, -FONDO, -1, Y.base - 1.2, 'piedra', null)
      caja(u0 - 1.4, u1 + 1.4, -B - 0.7, -FONDO, Y.base - 1.2, Y.base, 'piedra2')
      for (let i = 0; i < 3; i++) {
        const c = (u0 + u1) / 2 + (i - 1) * 2.6
        paño(c - 0.85, c + 0.85, -B, Y.zocalo + 1, Y.base - 2.6, 'vidrio2'); paño(c - 0.85, c + 0.85, -B, 1, Y.zocalo - 2, 'vidrio2')
      }
      if (detalle) paño(u0 - 0.9, u1 + 0.9, -B, Y.zocalo - 1, Y.zocalo, 'piedra2', 0.2)
      // Pretil con tres ventanas cuadradas.
      caja(u0 - 0.2, u1 + 0.2, -FRENTE - 0.3, -FONDO, Y.fuste, Y.pretil, 'piedra')
      for (let i = 0; i < 3; i++) { const c = (u0 + u1) / 2 + (i - 1) * 2.2; paño(c - 0.7, c + 0.7, -FRENTE - 0.3, Y.fuste + 1.5, Y.fuste + 3, 'vidrio2') }
      // Dos columnas por lado, exentas frente al cristal.
      for (const c of [u0 + 1.1, u1 - 1.1]) {
        caja(c - 0.75, c + 0.75, -FRENTE + 0.1, -FRENTE + 1.6, Y.pretil, Y.columnas, 'piedra', null)
        if (!detalle) continue
        caja(c - 1, c + 1, -FRENTE - 0.15, -FRENTE + 1.85, Y.columnas - 1, Y.columnas, 'piedra2'); caja(c - 1, c + 1, -FRENTE - 0.15, -FRENTE + 1.85, Y.pretil, Y.pretil + 0.8, 'piedra2')
      }
    }
    // Cristal del centro, más metido, con dos franjas en lo alto.
    muro(f, L.pt(-HOMBRO, -FONDO - 0.4), L.pt(HOMBRO, -FONDO - 0.4), 3, Y.columnas, comun)
    for (const y of [Y.fuste - 1, Y.pretil - 1.6]) paño(-HOMBRO, HOMBRO, -FONDO - 0.4, y, y + 1.5, 'piedra', 0.12)
    for (const s of [-1, 1]) for (const y of [Y.fuste + 0.2, Y.pretil - 1.3]) paño(s < 0 ? -FONDO : BAHIA, s < 0 ? -BAHIA : FONDO, -FONDO, y, y + 1.2, 'piedra', 0.1)
    // Entablamento: viga de granito, friso de cristal y cornisas.
    caja(-BAHIA - 0.2, BAHIA + 0.2, -FRENTE, -FONDO, Y.columnas, Y.columnas + 1.3, 'piedra')
    const w = BAHIA - 0.1
    const [a, b] = [L.pt(-w, -FRENTE + 0.4), L.pt(w, -FRENTE + 0.4)]
    muro(f, a, b, Y.columnas + 1.3, Y.friso, comun)
    for (const s of [-1, 1]) { const [x, z] = s > 0 ? [b, L.pt(w, -FONDO)] : [L.pt(-w, -FONDO), a]; muro(f, x, z, Y.columnas + 1.3, Y.friso, comun) }
    paño(-FONDO, -BAHIA, -FONDO, Y.columnas, Y.columnas + 1.2, 'piedra', 0.1); paño(BAHIA, FONDO, -FONDO, Y.columnas, Y.columnas + 1.2, 'piedra', 0.1)
    for (const [u0, u1] of [[-BAHIA - 0.8, -HOMBRO - 0.3], [HOMBRO + 0.3, BAHIA + 0.8]]) {
      caja(u0, u1, -FRENTE - 0.8, -FONDO, Y.friso, Y.friso + 0.8, 'piedra2'); caja(u0 + 0.8, u1 - 0.8, -FRENTE + 0.2, -FONDO, Y.friso + 0.8, Y.cornisa, 'piedra', 'azotea')
    }
    // Frontón de medio punto, de cristal con marco de granito.
    const n = detalle ? 12 : 6, y0 = Y.friso + 0.9, R = HOMBRO + 0.3
    perfil(f, L, [[-R, Y.friso], [R, Y.friso], ...arco(0, y0, R, n)], -FRENTE + 0.3, -FONDO + 4.5, 'vidrio', 'lamina')
    cinta(f, L, arco(0, y0, R - 0.1, n), arco(0, y0, R + 0.6, n), -FRENTE - 0.1, -FRENTE + 0.9, 'piedra')
  }
  // Cornisa de las esquinas y techo de cuatro aguas, trunco.
  f.prisma(C.pl(-FONDO - 0.7, FONDO + 0.7, -FONDO - 0.7, FONDO + 0.7), Y.friso, Y.friso + 0.8, 'piedra2')
  f.prisma(C.pl(-FONDO + 0.1, FONDO - 0.1, -FONDO + 0.1, FONDO - 0.1), Y.friso + 0.8, Y.cornisa, 'piedra', 'azotea')
  const aro = (m, c, y) => [[-m + c, -m], [m - c, -m], [m, -m + c], [m, m - c], [m - c, m], [-m + c, m], [-m, m - c], [-m, -m + c]].map(([u, v]) => C.at(u, y, v))
  piel(f, [aro(FONDO - 0.6, 1.6, Y.cornisa), aro(5.9, 1.4, Y.techo - 0.9), aro(5.9, 1.4, Y.techo)], 'lamina', (k, i) => (k ? 0.85 : i % 2 ? 0.9 : 1))
  if (!detalle) { f.cara(aro(5.9, 1.4, Y.techo), 'azotea'); return f }
  piel(f, [aro(5.9, 1.4, Y.techo), aro(5.5, 1.3, Y.techo), aro(5.5, 1.3, Y.techo - 1.4)], 'lamina')
  f.cara(aro(5.5, 1.3, Y.techo - 1.4), 'azotea')
  f.prisma(C.pl(-2.5, 2, -2, 2.5), Y.techo - 1.4, Y.techo - 0.2, 'azotea')
  return f
}
