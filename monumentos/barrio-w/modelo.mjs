// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b4b2ac'], ladrillo: [1, '#8f6a55'], vidrio: [2, '#34404c'], 'metal-malla': [3, '#35373b'], sombra: [4, '#33373c'], azotea: [5, '#bdbab3'], 'muro-lona': [6, '#d2b98f'], 'vidrio-alberca': [7, '#3c9fcf'] }
const H = 114.1, G = 6.6
export const ficha = {
  name: 'Barrio W', center: [-100.31142, 25.67465], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/barrio-w-torre-w/39678',
  visor: { nota: 'La altura es la de la Torre W; la Torre A mide 98.8 m.', categoria: 'Torres', lista: false, iluminado: false, quita: [[-9.2, -27.7, 14], [9.3, 29.1, 14], [10.9, 5.3, 11]], vista: { zoom: 17, rumbo: 318, inclinacion: 66 } },
}
// Plano común de las dos torres: u hacia el oriente, v hacia el norte.
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, G)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  const plano = (M, u0, u1, v0, v1, y, p, tinte = 1) => f.cara(M.pl(u0, u1, v0, v1).map(([x, z]) => [x, y, z]), p, tinte)
  const tiras = (M, v, y0, y1, l, tinte = 1) => { for (const [a, b, p] of l) pano(M, a, b, v, y0, y1, p, tinte) }
  /** Cantos de losa a lo largo de un muro; la versión ligera no los lleva. */
  const losas = (M, u0, u1, v, y0, n, piso, g) => { for (let k = 0; detalle && k <= n; k++) pano(M, u0, u1, v - 0.07, y0 + k * piso - g / 2, y0 + k * piso + g / 2, 'concreto') }
  /** Estacionamiento abierto: fondo oscuro y pretiles claros. */
  const niveles = (M, u0, u1, v, y0, y1, n, g = 1.25) => { pano(M, u0, u1, v, -1, y1, 'sombra'); for (let k = detalle ? 0 : 1; k < n; k += detalle ? 1 : 2) { const y = y0 + (y1 - y0) * (k + 1) / n; pano(M, u0, u1, v - 0.12, y - g, y, 'concreto') } }
  const lados = (e, n) => [0, 1, 2, 3].map((k) => lugar(e, n, G + 90 * k))

  // ---- Torre W: 36 m de largo de sur a norte; el oriente va en módulos que se escalonan.
  const [S, W, N, E] = lados(-9.2, -27.8), Y0 = 21.2, NP = 29, PISO = (110 - Y0) / NP, y = (k) => 110 - k * PISO
  caja(S, -9.5, 7.6, -17.6, 17.6, -1, y(1), 'concreto', 'azotea'); caja(S, -9.5, 1.5, -17.6, 17.6, y(1), 110, 'concreto', 'azotea')
  for (const [M, s] of [[S, 1], [N, -1]]) {
    // Dos placas de concreto y, al centro, ladrillo y ventanas; bajan hasta la calle.
    const x = (a, b) => s > 0 ? [a, b] : [-b, -a]
    if (detalle) { caja(M, ...x(-9.5, -3.3), -18, -17.5, -1, 110); caja(M, ...x(3.5, 7.9), -18, -17.5, -1, 110) }
    for (const [a, b, p] of [[-3.3, -1.9, 'ladrillo'], [-1.9, -1, 'vidrio'], [-1, 0.8, 'ladrillo'], [0.8, 3.5, 'vidrio']]) pano(M, ...x(a, b), -17.66, Y0, 110, p)
    losas(M, ...x(-3.3, 3.5), -17.66, Y0, NP - 1, PISO, 0.62)
    if (s > 0) pano(M, -3.3, 3.5, -17.7, 7.5, Y0, 'metal-malla')
  }
  const bahias = [
    [-18, -9.3, [[0, 0.12, 'ladrillo'], [0.12, 0.27, 'vidrio'], [0.27, 0.46, 'ladrillo'], [0.46, 1, 'sombra']], [[0, 9, 1.6], [9, 13, 0], [13, 25, 1.6], [25, 29, 0]]],
    [-9.3, -0.9, [[0, 0.38, 'sombra'], [0.38, 0.52, 'ladrillo'], [0.52, 0.86, 'vidrio'], [0.86, 1, 'ladrillo']], [[1, 3, 0], [3, 12, 0.8], [12, 20, 0], [20, 29, 0.8]]],
    [-0.9, 8.6, [[0, 0.16, 'ladrillo'], [0.16, 0.42, 'vidrio'], [0.42, 0.6, 'ladrillo'], [0.6, 1, 'sombra']], [[1, 3, 0.8], [3, 8, 0], [8, 29, 0.8]]],
    [8.6, 18, [[0, 0.5, 'sombra'], [0.5, 0.66, 'ladrillo'], [0.66, 0.83, 'vidrio'], [0.83, 1, 'ladrillo']], [[0, 4, 1.6], [4, 8, 0], [8, 15, 1.6], [15, 19, 0], [19, 26, 1.6], [26, 29, 0]]],
  ]
  for (const [u0, u1, traza, modulos] of bahias) for (const [a, b, s] of modulos) {
    const v = -7.9 - s, t = y(a) + (a ? 0 : 0.7), q = y(b)
    if (detalle && s) caja(E, u0, u1, v + 0.04, -7.8, q, t, 'concreto', 'azotea')
    else if (s > 1) { f.cara([E.at(u0, q, -7.6), E.at(u0, q, v), E.at(u0, t, v), E.at(u0, t, -7.6)], 'concreto'); f.cara([E.at(u1, q, v), E.at(u1, q, -7.6), E.at(u1, t, -7.6), E.at(u1, t, v)], 'concreto') }
    const m = s ? 0.35 : 0
    for (const [r0, r1, p] of detalle ? traza : traza[0][2] === 'sombra' ? [[0, 0.45, 'sombra'], [0.45, 1, 'ladrillo']] : [[0, 0.5, 'ladrillo'], [0.5, 1, 'sombra']]) pano(E, u0 + m + (u1 - u0 - 2 * m) * r0, u0 + m + (u1 - u0 - 2 * m) * r1, v, q + (s ? 0.3 : 0), a ? t : y(1), p, s ? 1 : 0.8)
    if (!a && detalle) pano(E, u0 + 0.4, u1 - 0.4, v, y(1) + 0.2, t - 0.6, 'vidrio')
    if (detalle) losas(E, u0, u1, v, q, b - a, PISO, 0.34)
    else if (s) pano(E, u0, u1, v - 0.07, q, q + 0.8, 'concreto')
    if (detalle) for (const r of traza.slice(1).filter((_, i) => i !== 1)) pano(E, u0 + (u1 - u0) * r[0] - 0.14, u0 + (u1 - u0) * r[0] + 0.14, v - 0.06, q, t, 'concreto')
  }
  tiras(W, -9.56, Y0, 109.6, !detalle ? [[-17.3, -13.5, 'vidrio'], [-13.5, -9.6, 'ladrillo'], [-8.8, -3.4, 'ladrillo'], [-3.4, 0.2, 'sombra'], [3.6, 8.8, 'ladrillo'], [9.6, 13.5, 'ladrillo'], [13.5, 17.3, 'vidrio']] : [[-17.3, -15, 'vidrio'], [-15, -12.6, 'ladrillo'], [-12.6, -11, 'vidrio'], [-11, -9.6, 'ladrillo'], [-8.8, -7, 'ladrillo'], [-7, -5.6, 'vidrio'], [-5.6, -3.4, 'ladrillo'], [-3.4, 0.2, 'sombra'], [3.6, 5.6, 'ladrillo'], [5.6, 7.2, 'vidrio'], [7.2, 8.8, 'ladrillo'], [9.6, 11, 'ladrillo'], [11, 12.6, 'vidrio'], [12.6, 15, 'ladrillo'], [15, 17.3, 'vidrio']])
  losas(W, -18, 0.2, -9.6, Y0, NP - 1, PISO, 0.3); losas(W, 3.6, 18, -9.6, Y0, NP - 1, PISO, 0.3)
  caja(W, 0.2, 3.6, -10.1, -9.4, Y0, 111)
  // Remate: marco de trabes de concreto sobre pilares.
  for (const [u0, u1] of [[-8.6, -5.4], [4.2, 7.6]]) for (const [v0, v1] of [[-18, -15.8], [15.8, 18]]) caja(S, u0, u1, v0, v1, 109.9, H)
  for (const u of [-8.2, 6.7]) { caja(S, u, u + 0.9, -15.8, 15.8, 112.7, H - 0.05); for (const v of detalle ? [-6, 3.6] : []) caja(S, u, u + 0.9, v, v + 0.9, 106, 112.7) }
  for (const v of [-17.4, 16.5]) caja(S, -5.4, 4.2, v, v + 0.9, 112.7, H - 0.05)
  if (detalle) caja(S, -4.5, 1, -4, 8, 110, 112.4, 'concreto', 'azotea')

  // ---- Torre A: 36 m de largo de poniente a oriente, dos frentes de ladrillo y cabeceras de concreto.
  const [s, w, n, e] = lados(9.25, 29.05), A0 = 23.4, AP = 22, AH = 91.6, aPiso = (AH - A0) / AP
  caja(s, -14, 18, -8.6, 8.6, -1, AH, 'concreto', 'azotea')
  caja(s, -18, -13.9, -9.5, 0.2, -1, 98.7); caja(s, -18, -13.9, 1.7, 9.5, -1, 93.6); if (detalle) caja(s, -17, -13.9, 0.2, 1.7, -1, 91, 'sombra')
  pano(s, -15.9, -14.7, -9.56, A0, 97.6, 'vidrio'); losas(s, -15.9, -14.7, -9.56, A0, AP + 1, aPiso, 0.5)
  pano(s, -14, 18, -8.66, A0, AH, 'ladrillo')
  tiras(s, -8.72, A0, AH - 0.4, [[-12.3, -10.7, 'vidrio'], [-8.7, -5.9, 'vidrio'], [-2.4, 0.3, 'vidrio'], [4.2, 7, 'vidrio'], ...(detalle ? [[9, 9.8, 'vidrio']] : []), [12.8, 15.6, 'vidrio']])
  losas(s, -14, 18, -8.72, A0, AP, aPiso, 0.26)
  if (detalle) for (const u of [-10.3, -4.1, 2.1, 8]) pano(s, u - 0.13, u + 0.13, -8.82, A0, AH, 'concreto')
  // Cabecera oriente: concreto, un entrepaño oscuro de balcones y concreto más alto.
  caja(e, -8.6, -3.6, -18.5, -17.9, -1, AH); caja(e, 3.4, 8, -18.5, -10, -1, 98); caja(e, -3.6, 3.4, -18.1, -10, AH - 1, 96.4)
  tiras(e, -18.16, A0, 95.6, [[-3.6, -0.9, 'vidrio'], [-0.9, 0.7, 'sombra'], [0.7, 3.4, 'vidrio']]); losas(e, -3.6, 3.4, -18.16, A0, AP + 1, aPiso, 0.3)
  if (detalle) for (const u of [-0.9, 0.7]) pano(e, u - 0.12, u + 0.12, -18.26, A0, 95.6, 'concreto')
  pano(e, 8, 8.6, -18.06, A0, AH, 'ladrillo')
  // Frente norte.
  pano(n, -18, 14, -8.66, A0, AH, 'ladrillo'); caja(n, 4.4, 7.4, -8.9, -8.5, A0, 97.6, 'ladrillo'); caja(n, -18, 4, -9.5, -8.5, A0, AH, 'ladrillo', 'azotea')
  tiras(n, -9.56, A0, AH - 0.4, [[-17.4, -15.2, 'vidrio'], ...(detalle ? [[-13.6, -13, 'vidrio']] : []), [-10.2, -7.8, 'vidrio'], [-5, -2.6, 'vidrio'], [0.1, 2.6, 'vidrio']]); losas(n, -18, 4, -9.56, A0, AP, aPiso, 0.26)
  tiras(n, -8.96, A0, 96, [[6, 7.2, 'vidrio']]); pano(n, 7.4, 14, -8.76, A0, AH, 'sombra'); losas(n, 7.4, 14, -8.76, A0, AP, aPiso, 0.55)
  // Salón de la azotea y su losa.
  caja(s, -2, 17, 1.5, 7.9, AH, 97.4, 'vidrio', null); caja(s, -7.4, 18, 0.6, 9.4, 97.4, 98.1, 'concreto', 'azotea')
  for (const M of [[s, -14, 18, -8.5], [n, -18, 4, -9.4], [e, -8.6, -3.6, -18.4]]) pano(...M, AH, AH + 1.1, 'metal-malla')
  if (detalle) plano(s, -9, 2, -7.4, -4, AH + 0.08, 'vidrio-alberca')
  // Ala inclinada con tres círculos calados, sobre la alberca.
  const alto = (v) => 94.4 + (0.6 - v) / 9.2 * 4.2, c0 = -13.9, c1 = 9.6, paso = (c1 - c0) / 7, m = 16
  if (!detalle) caja(s, c0, c1, -8.6, -7.8, 97.4, 98.6)
  const ala = (pts, abajo) => { const q = pts.map(([u, v]) => s.at(u, alto(v) - (abajo ? 0.35 : 0), v)); f.cara(abajo ? q.reverse() : q, 'concreto', abajo ? 0.75 : 1) }
  for (const abajo of detalle ? [false, true] : []) {
    ala([[c0, -8.6], [c0 + paso, -8.6], [c0 + paso, 0.6], [c0, 0.6]], abajo)
    for (let k = 0; k < 3; k++) {
      const a = c0 + paso * (1 + 2 * k), cu = a + paso, cv = -4.4, borde = (g) => { const x = Math.cos(g), z = Math.sin(g), t = Math.min(paso / Math.abs(x || 1e-9), (z < 0 ? 4.2 : 5) / Math.abs(z || 1e-9)); return [cu + x * t, cv + z * t] }, r = (g) => [cu + 2.5 * Math.cos(g), cv + 2.5 * Math.sin(g)]
      const esquinas = [Math.atan2(5, paso), Math.PI - Math.atan2(5, paso), Math.PI + Math.atan2(4.2, paso), 2 * Math.PI - Math.atan2(4.2, paso)]
      const g = [...Array.from({ length: m }, (_, i) => i / m * 2 * Math.PI), ...esquinas].sort((x, z) => x - z); g.push(2 * Math.PI)
      for (let i = 0; i + 1 < g.length; i++) if (g[i + 1] - g[i] > 1e-6) ala([r(g[i]), borde(g[i]), borde(g[i + 1]), r(g[i + 1])], abajo)
    }
  }
  f.cara([s.at(c0, alto(-8.6) - 0.35, -8.6), s.at(c1, alto(-8.6) - 0.35, -8.6), s.at(c1, alto(-8.6), -8.6), s.at(c0, alto(-8.6), -8.6)], 'concreto')
  if (detalle) for (const u of [-9.5, -4, 1.5, 7]) f.tubo(s.at(u, AH, 1), s.at(u, alto(-0.6) - 0.3, -0.6), 0.4, 'concreto', 4)

  // ---- Basamento: malla negra en la esquina, estacionamientos abiertos y terraza con alberca.
  const esq = 19.7, sur = -47, [bs, bw, , be] = lados(0, 0)
  caja(L, 3.55, esq, sur, -29, 8, 18, 'metal-malla', 'azotea'); caja(L, 3.55, 13, -40, -29, -1, 8, 'sombra', null)
  caja(L, 3.55, esq, -29, -6.5, -1, 17.6, 'sombra', 'azotea'); niveles(be, -29, -6.5, -esq - 0.1, 3.5, 18.2, 4)
  caja(L, 3.55, 16.4, sur + 0.4, -8, 20.1, 21.2, 'concreto', 'azotea'); caja(L, 3.55, 13.5, sur + 1.5, -9, 17.6, 20.1, 'sombra', null)
  for (const v of detalle ? [-46, -38, -30, -22, -14] : []) caja(L, 15.2, 16.2, v, v + 1, 17.6, 20.1)
  if (detalle) for (const [a, b] of [[18.6, -44.5], [14.5, -44.8], [18.4, -38]]) f.tubo(L.at(a - 3.4, -0.5, b + 3.4), L.at(a, 8.1, b), 0.45, 'metal-malla', 6)
  // Velas y alberca.
  for (let k = 0; k < (detalle ? 6 : 1); k++) { const v0 = -43.5 + k * 4, v1 = detalle ? v0 + 2.5 : -21; for (const abajo of [false, true]) { const q = [L.at(6, 24.6, v0), L.at(15, 23.6, v0 + 0.6), L.at(15, 24.2, v1), L.at(6, 24, v1)]; f.cara(abajo ? q.reverse() : q, 'muro-lona', abajo ? 0.7 : 1) } }
  if (detalle) for (const v of [-43.4, -32, -20]) for (const u of [6, 15]) caja(L, u - 0.12, u + 0.12, v - 0.12, v + 0.12, 21.2, 24, 'metal-malla')
  plano(L, 7.5, 14.6, -17, -10, 21.3, 'vidrio-alberca')
  // Estacionamiento entre las torres y al poniente.
  caja(L, -17.6, -15.4, sur, -10.7, -1, 20.6, 'concreto', 'azotea'); caja(L, -17.6, 14, -10.7, 8, -1, 20.6, 'concreto', 'azotea')
  niveles(bw, -8, -sur, -17.7, 6, 21.6, 5); pano(bs, -17.6, -15.4, sur - 0.1, 7, 21, 'metal-malla'); niveles(be, -6.5, 8, -14.1, 6, 21.4, 5)
  // Casa vecina, baja, al oriente del estacionamiento.
  caja(L, 14.2, 23.8, 1.5, 13.5, -1, 5.5, 'muro-lona', 'azotea')
  // Terrazas del costado sur de la torre A, con techo de lona.
  caja(L, -12.2, 10, 8, 20.6, -1, 18, 'concreto', 'azotea'); niveles(be, 8, 20.6, -10.1, 3, 18.6, 5); caja(L, -9, 9, 11, 19.4, 21, 21.3, 'muro-lona')
  if (detalle) for (const u of [-8.6, 0, 8.6]) caja(L, u - 0.15, u + 0.15, 11.2, 11.5, 18, 21, 'metal-malla')
  // Pie de la torre A: ranuras al oriente, malla y pórtico al norte.
  if (detalle) for (let k = 0; k < 5; k++) { pano(e, -3.4, -1, -18.2, 6 + k * 3.4, 7.7 + k * 3.4, 'sombra'); pano(e, 0.4, 3.2, -18.2, 6 + k * 3.4, 7.7 + k * 3.4, 'sombra') }
  caja(n, -18, 18, -9.9, -9.4, 4, 17, 'metal-malla'); caja(n, -18, 18, -9.6, -8.6, 17, 22, 'sombra', null); caja(n, -18, 18, -9.9, -8.6, 21.6, 23.4)
  for (let k = 0; k < (detalle ? 7 : 0); k++) { const u = -18 + 35 * k / 6; caja(n, u, u + 1, -9.8, -8.6, 17, 21.6) }
  return f
}
