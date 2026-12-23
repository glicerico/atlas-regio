// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#e9dfc3'], 'aplanado-ocre': [1, '#d0a052'], cantera: [2, '#b8785f'], madera: [3, '#86563a'], metal: [4, '#3b3a38'], azotea: [5, '#c4b7a2'], sombra: [6, '#4a4034'], piedra: [7, '#b9ab99'] }
export const ficha = {
  name: 'Museo Metropolitano de Monterrey', center: [-100.31131, 25.66625], height_m: 14.5, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Antiguo Palacio Municipal'], estimada: true, quita: [[0, -0.5, 14]], vista: { zoom: 18.6, rumbo: -104, inclinacion: 66 } },
}
// Niveles tomados de los cortes del libro de restauración: piso alto, cornisa, barandal de azotea y remates.
const ALTA = 5.2, CORNISA = 10.6, PRETIL = 12, H = 14.5, OCRE = 'aplanado-ocre'
export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = OCRE, t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  const plano = (M, u0, u1, v0, v1, y, p, tinte = 1) => f.cara(M.pl(u0, u1, v0, v1).map(([x, z]) => [x, y, z]), p, tinte)
  const techo = (M, u0, u1, v0, v1, y, p, tinte = 1) => f.cara(M.pl(u0, u1, v0, v1).reverse().map(([x, z]) => [x, y, z]), p, tinte)
  const saliente = (M, u0, u1, s, y0, y1, p = OCRE) => {
    pano(M, u0, u1, -s, y0, y1, p); plano(M, u0, u1, -s, 0, y1, p)
    if (!detalle) return
    f.cara([M.at(u0, y0, 0), M.at(u0, y0, -s), M.at(u0, y1, -s), M.at(u0, y1, 0)], p); f.cara([M.at(u1, y0, -s), M.at(u1, y0, 0), M.at(u1, y1, 0), M.at(u1, y1, -s)], p)
    if (s > 0.2 && y0 > 2) techo(M, u0, u1, -s, 0, y0, p, 0.65)
  }
  const lado = (M, L, n, paso, r, central) => {
    const m = (L - (n - 1) * paso) / 2, ejes = Array.from({ length: n }, (_, i) => m + i * paso), esp = 2.6, k = 10, tope = ALTA - 0.35
    // Portal: arcos sobre pilares, con corredor techado y puertas al fondo.
    if (!detalle) { // versión ligera: arcos dibujados sobre el muro
      pano(M, 0, L, 0, -1, tope, OCRE); pano(M, 0, L, -0.03, 3.6, tope, 'aplanado')
      for (const u of ejes) { f.cara([M.at(u - r - 0.3, esp, -0.06), M.at(u + r + 0.3, esp, -0.06), ...arco(u, esp, r + 0.3, 6).slice(1, -1).map(([a, y]) => M.at(a, y, -0.06))], OCRE); f.cara([M.at(u - r, 0, -0.1), M.at(u + r, 0, -0.1), ...arco(u, esp, r, 6).map(([a, y]) => M.at(a, y, -0.1))], 'sombra') }
    } else {
    pano(M, 0, m - r, 0, -1, tope, 'aplanado'); pano(M, L - m + r, L, 0, -1, tope, 'aplanado')
    ejes.forEach((u, i) => {
      const q = arco(u, esp, r, k).map(([a, y]) => M.at(a, y, 0)), h = k / 2
      f.cara([M.at(u + r, tope, 0), ...q.slice(0, h + 1).reverse()], 'aplanado'); f.cara([M.at(u - r, tope, 0), ...q.slice(h).reverse()], 'aplanado')
      const a0 = arco(u, esp, r, k), a1 = arco(u, esp, r + 0.32, k)
      for (let j = 0; j < k; j++) { f.cara([M.at(...a0[j], -0.08), M.at(...a1[j], -0.08), M.at(...a1[j + 1], -0.08), M.at(...a0[j + 1], -0.08)], OCRE); f.cara([M.at(...a0[j], 0.9), M.at(...a0[j], -0.08), M.at(...a0[j + 1], -0.08), M.at(...a0[j + 1], 0.9)], OCRE, 0.8) }
      f.cara([M.at(u - r, tope, 0), q[h], M.at(u + r, tope, 0)], 'aplanado')
      if (i + 1 < n) { pano(M, u + r, u + paso - r, 0, -1, tope, 'aplanado'); caja(M, u + r - 0.05, u + paso - r + 0.05, -0.1, 0.9, -1, esp - 0.3); caja(M, u + r - 0.2, u + paso - r + 0.2, -0.25, 1.05, -1, 0.55); caja(M, u + r - 0.18, u + paso - r + 0.18, -0.23, 1.03, esp - 0.3, esp); saliente(M, u + paso / 2 - 0.42, u + paso / 2 + 0.42, 0.1, esp, tope) }
      pano(M, u - r, u + r, 5.65, 0.1, ALTA - 0.4, 'aplanado', 0.8)
      const w = i === (n - 1) / 2 ? 1.15 : 0.75, y1 = i === (n - 1) / 2 ? 3 : 2.2
      f.cara([M.at(u - w, 0.1, 5.6), M.at(u + w, 0.1, 5.6), ...arco(u, y1, w, 6).map(([a, y]) => M.at(a, y, 5.6))], 'sombra')
    })
    for (const u of [m - r, L - m + r]) { const s = u < L / 2 ? -1 : 1, [a, b] = [u + s * -0.05, u + s * 1.5].sort((x, y) => x - y); caja(M, a, b, -0.1, 0.9, -1, esp - 0.3); caja(M, a - 0.12, b + 0.12, -0.22, 1, esp - 0.3, esp); caja(M, a - 0.12, b + 0.12, -0.22, 1, -1, 0.55); saliente(M, u + s * 0.72 - 0.42, u + s * 0.72 + 0.42, 0.1, esp, tope) }
    }
    // Balcón corrido sobre ménsulas, con barandal de fierro.
    saliente(M, -1.1, L + 1.1, 1.1, ALTA - 0.35, ALTA, OCRE); pano(M, -1.12, L + 1.12, -1.12, ALTA - 0.18, ALTA + 0.02, 'aplanado'); plano(M, -1, L + 1, -1, 0, ALTA + 0.03, 'piedra')
    if (detalle) for (let i = 0, c = Math.round(L / 1.3); i < c; i++) { const u = L * (i + 0.5) / c; pano(M, u - 0.14, u + 0.14, -0.85, ALTA - 0.68, ALTA - 0.35, OCRE); f.cara([M.at(u - 0.14, ALTA - 0.9, 0), M.at(u - 0.14, ALTA - 0.68, -0.85), M.at(u - 0.14, ALTA - 0.35, -0.85), M.at(u - 0.14, ALTA - 0.35, 0)], OCRE); f.cara([M.at(u + 0.14, ALTA - 0.68, -0.85), M.at(u + 0.14, ALTA - 0.9, 0), M.at(u + 0.14, ALTA - 0.35, 0), M.at(u + 0.14, ALTA - 0.35, -0.85)], OCRE) }
    for (const y of detalle ? [0.12, 0.96] : [0.96]) pano(M, -1.05, L + 1.05, -1.05, ALTA + y, ALTA + y + 0.07, 'metal')
    if (detalle) for (let i = 0, c = Math.round(L / 0.42); i <= c; i++) { const u = -1.05 + (L + 2.05) * i / c; pano(M, u, u + 0.05, -1.05, ALTA, ALTA + 1, 'metal') }
    // Piso alto: puertas de madera con marco, tablero y pilastras.
    pano(M, 0, L, 0, ALTA, CORNISA, 'aplanado')
    ejes.forEach((u, i) => {
      if (central && i === (n - 1) / 2) {
        pano(M, u - 0.75, u + 0.75, -0.06, ALTA, 8.2, 'madera'); pano(M, u - 0.04, u + 0.04, -0.09, ALTA, 8.2, 'sombra')
        for (const s of [-1, 1]) { saliente(M, u + s * 1 - 0.25, u + s * 1 + 0.25, 0.12, ALTA, 8.4); torno(f, M.pt(u + s * 1.05, -0.3), [[0.24, ALTA], [0.17, ALTA + 0.3], [0.15, 8.1], [0.24, 8.4]], detalle ? 7 : 4, OCRE) }
        saliente(M, u - 1.35, u + 1.35, 0.5, 8.4, 8.75); saliente(M, u - 1.5, u + 1.5, 0.7, 8.75, 8.95)
      } else {
        pano(M, u - 0.6, u + 0.6, -0.04, ALTA, 7.75, 'madera')
        if (detalle) { pano(M, u - 0.03, u + 0.03, -0.07, ALTA, 7.75, 'sombra'); for (const s of [-0.31, 0.31]) pano(M, u + s - 0.2, u + s + 0.2, -0.07, 6.2, 7.5, 'sombra') }
        for (const s of [-1, 1]) saliente(M, u + s * 0.85 - 0.25, u + s * 0.85 + 0.25, detalle ? 0.14 : 0.03, ALTA, 7.75); saliente(M, u - 1.1, u + 1.1, detalle ? 0.14 : 0.03, 7.75, 8.25)
      }
      if (detalle && !(central && i === (n - 1) / 2)) { pano(M, u - 1.1, u + 1.1, -0.05, 8.75, 9.3, OCRE); pano(M, u - 1, u + 1, -0.08, 8.85, 9.2, 'aplanado') }
    })
    const pil = [0.4, ...Array.from({ length: n + 1 }, (_, i) => m + (i - 0.5) * paso), L - 0.4]
    for (const u of pil) { saliente(M, u - 0.36, u + 0.36, 0.16, ALTA, 9.55); if (detalle) { saliente(M, u - 0.48, u + 0.48, 0.28, 9.3, 9.6); saliente(M, u - 0.46, u + 0.46, 0.26, ALTA, ALTA + 0.45) } saliente(M, u - 0.36, u + 0.36, 0.14, 9.85, 10.15) }
    // Entablamento y balaustrada con remates.
    saliente(M, -0.2, L + 0.2, 0.2, 9.6, 9.82); saliente(M, -0.4, L + 0.4, 0.4, 10.15, 10.35); saliente(M, -0.65, L + 0.65, 0.65, 10.35, CORNISA)
    caja(M, 0, L, 0, 0.45, CORNISA, 10.85); caja(M, 0, L, 0, 0.45, PRETIL - 0.22, PRETIL)
    for (const u of pil) {
      if (central === 'escudo' && Math.abs(u - L / 2) < 3) continue
      detalle ? caja(M, u - 0.34, u + 0.34, -0.08, 0.53, CORNISA, PRETIL + 0.08) : pano(M, u - 0.34, u + 0.34, -0.08, CORNISA, PRETIL + 0.08, OCRE); torno(f, M.pt(u, 0.22), detalle ? [[0.14, PRETIL + 0.08], [0.3, PRETIL + 0.45], [0.1, PRETIL + 0.9], [0, PRETIL + 1.25]] : [[0.3, PRETIL + 0.08], [0, PRETIL + 1.25]], detalle ? 5 : 4, OCRE)
    }
    const cada = 0.55
    if (!detalle) pano(M, 0, L, 0.2, 10.85, 11.78, 'aplanado', 0.75); else for (let i = 0; i + 1 < pil.length; i++) { const [a, b] = [pil[i] + 0.34, pil[i + 1] - 0.34], c = Math.floor((b - a) / cada); if (central === 'escudo' && Math.abs((a + b) / 2 - L / 2) < 1) continue; for (let j = 0; j < c; j++) { const u = a + (b - a) * (j + 0.5) / c; pano(M, u - 0.15, u + 0.15, 0.12, 10.85, 11.78, 'aplanado'); pano(M, u + 0.15, u - 0.15, 0.32, 10.85, 11.78, 'aplanado') } }
  }
  const W = 37.75, F = 45.4
  const E = lugar(19.1, -22.9, -80.2), S = lugar(-25.6, -15.3, 9.8), O = lugar(-19.2, 21.9, 99.8), N = lugar(25.5, 14.2, 189.8)
  lado(E, W, 7, 5.05, 1.98, 'escudo'); lado(O, W, 7, 5.05, 1.98, 'puerta'); lado(S, F, 9, 4.8, 1.8); lado(N, F, 9, 4.8, 1.8)
  // Corredores, techo y patio central con arquería en la planta alta.
  const p = [11.1, 26.6, 15.6, 31.4], anillo = [[0, W, 0, p[2]], [0, W, p[3], F], [0, p[0], p[2], p[3]], [p[1], W, p[2], p[3]]]
  caja(E, 0, W, 0, F, -1, 0.1, 'piedra')
  for (const a of anillo) { plano(E, ...a, 10.45, 'azotea'); techo(E, ...a, ALTA - 0.36, 'madera', 0.8) }
  for (const M of [[E, 0, W, F], [O, 0, W, F], [S, 0, F, W], [N, 0, F, W]]) pano(M[0], M[2], 0, 0.45, 10.45, PRETIL - 1.15, 'aplanado')
  const patio = [[E, p[0], p[1], p[3]], [O, W - p[1], W - p[0], F - p[2]], [S, F - p[3], F - p[2], W - p[0]], [N, p[2], p[3], p[1]]]
  for (const [M, a, b, v] of patio) { // muros que ven al patio
    pano(M, a, b, v, 0, 11, 'aplanado'); const s = (b - a) / 5
    for (let i = 0; i < 5; i++) { const u = a + s * (i + 0.5); f.cara([M.at(u - 1.15, ALTA, v - 0.05), M.at(u + 1.15, ALTA, v - 0.05), ...arco(u, 7.8, 1.15, detalle ? 8 : 4).map(([c, y]) => M.at(c, y, v - 0.05))], 'sombra') }
    pano(M, a, b, v - 0.1, ALTA - 0.3, ALTA, OCRE); pano(M, (a + b) / 2 - 1.2, (a + b) / 2 + 1.2, v - 0.05, 0.1, 3.4, 'sombra')
  }
  // Remate de cantera sobre la fachada a Zaragoza.
  const c = W / 2, K = 'cantera', placa = (q, g0 = -0.1, g1 = 0.5) => perfil(f, E, q.map(([u, y]) => [c + u, y]), g0, g1, K)
  placa([[-3.6, CORNISA], [3.6, CORNISA], [3.6, 11.5], [-3.6, 11.5]], -0.25, 0.55); placa([[-3.75, 11.5], [3.75, 11.5], [3.75, 11.68], [-3.75, 11.68]], -0.35, 0.6)
  placa([[-3.3, 11.68], [3.3, 11.68], [3, 12.15], [2.3, 12.35], [-2.3, 12.35], [-3, 12.15]]); placa([[-2.3, 12.35], [2.3, 12.35], [1.8, 12.95], [1.3, 13.2], [-1.3, 13.2], [-1.8, 12.95]]); placa([[-1.2, 13.2], [1.2, 13.2], ...arco(0, 13.25, 1.2, detalle ? 8 : 4, 0.6)])
  placa([[-0.3, 13.8], [0.3, 13.8], [0.5, 14.15], [0.28, H - 0.08], [0, H], [-0.28, H - 0.08], [-0.5, 14.15]], -0.15, 0.4)
  if (detalle) {
    const o = (a, b, v) => Array.from({ length: 14 }, (_, i) => { const t = i / 7 * Math.PI; return E.at(c + a * Math.cos(t), 12.75 + b * Math.sin(t), v) })
    f.cara(o(1.05, 0.95, -0.16), 'piedra'); f.cara(o(0.88, 0.78, -0.2), K)
    for (const [y, l] of [[13, 0.5], [12.72, 1], [12.44, 1]]) pano(E, c - l / 2, c + l / 2, -0.24, y, y + 0.13, 'sombra')
    for (let i = 0; i < 24; i++) if (i % 6 !== 1) { const u = c - 3 + i * 0.25; pano(E, u, u + 0.17, -0.28, 10.9, 11.2, 'sombra') }
    for (const s of [-1, 1]) { torno(f, E.pt(c + s * 2.6, 0.1), [[0.3, 12.2], [0.36, 12.45], [0.1, 12.75]], 7, K); f.tubo(E.at(c + s * 3.1, 11.95, -0.15), E.at(c + s * 1.5, 12.9, -0.15), 0.16, K, 5) }
  }
  return f
}
