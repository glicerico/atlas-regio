// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b9b5ab'], butaca: [1, '#3f78bd'], lona: [2, '#2c3a57'], sombra: [3, '#3b4048'], pasto: [4, '#5f8f43'], tierra: [5, '#b98563'], rojo: [6, '#b0353c'], blanco: [7, '#e9ebea'] }
export const ficha = {
  name: 'Estadio de Béisbol Monterrey (Walmart Park)', center: [-100.31554, 25.71811], height_m: 36, height_source: ESTIMADA,
  visor: { categoria: 'Deporte', alias: ['Walmart Park', 'Estadio Mobil Super', 'Palacio Sultán', 'Estadio Sultanes'], estimada: true, quita: [[0, 0, 80], [20, -25, 74], [-102, -2, 15], [28, 98, 15], [-70, 92, 15]], vista: { zoom: 16.9, rumbo: 307, inclinacion: 60 } },
}
const G = Math.PI / 180, C = [-27.5, 35.8], R = 50 // centro y radio de la curva detrás de home
const HOME = [-24, 31], EJE = -52.5 // el jardín central queda al sureste
const xyz = ([e, n], y) => { const [x, z] = P([[e, n]])[0]; return [x, y, z] }

/** Marco número s de la tribuna: 0 a 1 ala poniente, 1 a 2 curva, 2 a 3 ala norte; t metros desde la fachada hacia el campo. */
function marco(s) {
  const a = (180 - 105 * Math.min(Math.max(s - 1, 0), 1)) * G, d = [-Math.cos(a), -Math.sin(a)]
  const k = s < 1 ? (s - 1) * 90 : s > 2 ? (s - 2) * 88 : 0
  const o = [C[0] - d[0] * R - d[1] * k, C[1] - d[1] * R + d[0] * k]
  return (t, y) => xyz([o[0] + d[0] * t, o[1] + d[1] * t], y)
}
const barda = (g) => 97.5 + 22.5 * Math.max(0, Math.cos(2 * g * G)) ** 1.3 // 320 pies en las líneas y 400 al centro
/** Punto del jardín: `g` grados a la derecha del central, visto desde home. */
const jardin = (g, r, y) => { const a = (EJE - g) * G; return xyz([HOME[0] + r * Math.cos(a), HOME[1] + r * Math.sin(a)], y) }
const campo = (a, l, y) => jardin(Math.atan2(l, a) / G, Math.hypot(a, l), y)

export function construir(detalle) {
  const f = new Forma(PANELES), marcos = detalle ? [...Array(9).keys()].map((i) => i / 9).concat([...Array(8).keys()].map((i) => 1 + i / 8), [...Array(10).keys()].map((i) => 2 + i / 9)) : [0, 1, 1.2, 1.4, 1.6, 1.8, 2, 3]
  const M = marcos.map(marco), entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
  // Corte de la tribuna, del campo a la fachada: [t, y, material del tramo que llega aquí, filas de butacas].
  const corte = [[39, -1], [39, 1.6, 'lona'], [22, 8.6, 'butaca', 10], [22, 9.2, 'sombra'], [27, 9.2, 'sombra'], [27, 10.7, 'lona'], [20.5, 13.4, 'butaca', 4], [20.5, 13.8, 'sombra'], [23, 13.8, 'sombra'], [23, 15.2, 'lona'], [19.5, 16.6, 'butaca', 3], [18.6, 16.6, 'concreto'], [18.6, 18.4, 'lona'], [4.5, 27.8, 'butaca', 9],
    [3.6, 28.4, 'concreto'], [3.6, 32, 'lona'], [5.4, 32.4, 'sombra'], [5.4, 33, 'concreto'], [0.8, 33.6, 'concreto'], [0.8, 32.8, 'concreto'], [2.2, 32.4, 'sombra'], [2, 28.4, 'sombra'], [1.9, 26.6, 'rojo'], [1.45, 18, 'lona'], [1.45, 17.4, 'concreto'], [0.9, 9.4, 'lona'], [0, 9.2, 'concreto'], [0, 8, 'concreto'], [0.9, 7.8, 'concreto'], [0.6, -1, 'sombra']]
  for (let i = 0; i + 1 < M.length; i++) {
    const [a, b] = [M[i], M[i + 1]], curva = marcos[i] >= 1.1 && marcos[i + 1] <= 1.9, q = (A, B, panel, tinte = 1, u = 0, v = 1) => f.cara([entre(a(...A), b(...A), u), entre(a(...A), b(...A), v), entre(a(...B), b(...B), v), entre(a(...B), b(...B), u)], panel, tinte)
    corte.forEach(([t, y, panel, filas], k) => {
      if (!k) return
      const A = corte[k - 1], B = [t, y]
      if (!filas || !detalle) return q(A, B, panel, filas && curva && k < 8 ? 0.4 : 1)
      // Pasillos claros a los lados y gradas escalonadas en medio.
      q(A, B, 'concreto', 1.08, 0, 0.09); q(A, B, 'concreto', 1.08, 0.91, 1)
      const p = (j) => [A[0] + (t - A[0]) * j / filas, A[1] + (y - A[1]) * j / filas], oscuro = curva && k < 8 ? 0.36 : 1
      for (let j = 0; j < filas; j++) {
        const [c, d] = [p(j), p(j + 1)], roja = k === 2 && j < 2 && !curva
        q(c, [c[0], d[1] + 0.12], roja ? 'rojo' : 'butaca', oscuro * 0.72, 0.09, 0.91); q([c[0], d[1] + 0.12], d, roja ? 'rojo' : 'butaca', oscuro * (j % 2 ? 1.12 : 1), 0.09, 0.91)
      }
    })
    if (curva) { q([24, 17.6], [18.4, 18.5], 'blanco'); q([24, 17], [24, 17.6], 'blanco') } // techo claro de los palcos
  }
  // Costillas de la fachada y del remate, en rojo y azul marino.
  if (detalle) M.forEach((m, i) => { const c = i % 2 ? 'rojo' : 'lona'; f.tubo(m(-0.8, -1), m(0.9, 32.9), 0.55, c, 4); f.tubo(m(4.2, 28), m(4.7, 32.6), 0.35, i % 2 ? 'rojo' : 'butaca', 4) })
  // Cabeceras de concreto de las dos alas.
  for (const [m, s] of [[M[0], 1], [M.at(-1), -1]]) {
    const cara = (p, panel, d = 0) => f.cara((s > 0 ? p : [...p].reverse()).map(([t, y]) => { const a = m(t, y), b = (s > 0 ? marco(0.1) : marco(2.9))(t, y), l = Math.hypot(a[0] - b[0], a[2] - b[2]); return [a[0] + (a[0] - b[0]) / l * d, y, a[2] + (a[2] - b[2]) / l * d] }), panel)
    cara([[0, -1], [21, -1], [21, 9.2], [0.9, 9.2]], 'concreto'); cara([[0.9, 9.2], [27, 9.2], [27, 10.7], [20.5, 13.6], [1.3, 13.6]], 'concreto'); cara([[1.3, 13.6], [23, 13.8], [23, 15.2], [18.6, 17.5], [1.8, 17.5]], 'concreto')
    cara([[1.8, 17.5], [18.6, 17.5], [18.6, 18.4], [4.5, 27.8], [2.2, 28.4]], 'concreto'); cara([[2.2, 28.4], [4.5, 28.4], [5.4, 33], [0.8, 33.6]], 'lona'); cara([[21, -1], [39, -1], [39, 1.6], [22, 8.6]], 'lona')
    if (detalle) for (const p of [[[4, 19.5], [8, 19.5], [8, 23.5], [4, 25.5]], [[9.5, 19.5], [15, 19.5], [9.5, 22.8]], [[8, 14.6], [16, 14.6], [16, 16.4], [8, 16.4]], [[4, -1], [17, -1], [17, 4.5], [4, 4.5]]]) cara(p, 'sombra', 0.12)
  }
  // Rampas circulares de acceso y su puente a la tribuna.
  for (const [e, n, r, h, s] of [[-102.5, -2.3, 13.6, 11, 0.44], [28.4, 98.5, 14.6, 13, 2.53], [-70, 92, 14, 9, 1.5]]) {
    const N = detalle ? 32 : 10, an = (k, y) => Array.from({ length: N }, (_, i) => xyz([e + k * Math.cos(i / N * 2 * Math.PI), n + k * Math.sin(i / N * 2 * Math.PI)], y))
    const banda = (a, b, panel, tinte) => a.forEach((_, i) => { const j = (i + 1) % N; f.cara([a[i], a[j], b[j], b[i]], panel, tinte) })
    banda(an(r - 1.4, -1), an(r - 1.4, h - 1.6), 'sombra'); banda(an(r, h - 1.6), an(r, h), 'lona'); banda(an(r - 0.4, h - 0.7), an(5.6, h - 0.7), 'concreto'); banda(an(r, h), an(r - 0.4, h), 'concreto'); banda(an(r - 0.4, h), an(r - 0.4, h - 0.7), 'concreto')
    banda(an(5.6, h + 0.1), an(5.6, 0.4), 'concreto', 0.5); f.cara(an(5.6, 0.4), 'sombra')
    if (detalle) { banda(an(r, h / 2 - 1.1), an(r, h / 2 + 0.7), 'lona'); banda(an(r, h / 2 + 0.7), an(r - 1.4, h / 2 + 0.7), 'concreto') }
    const m = marco(s), w = 10.6, u = (t, k, y) => { const a = m(t, y), b = m(t - 1, y), d = [b[0] - a[0], b[2] - a[2]]; return [a[0] - d[1] * k, y, a[2] + d[0] * k] }, L = s === 1.5 ? -8 : -14
    const planta = [u(1, w, 0), u(L, w, 0), u(L, -w, 0), u(1, -w, 0)].map(([x, , z]) => [x, z]), area = planta.reduce((q, [x, z], i) => { const [x2, z2] = planta[(i + 1) % 4]; return q + x * z2 - x2 * z }, 0)
    f.prisma(area < 0 ? planta : planta.reverse(), h - 1.6, h - 0.6, 'lona', 'concreto')
  }
  // Campo: pista de advertencia, pasto en franjas, cuadro de tierra y líneas.
  const nb = detalle ? 20 : 8, gs = Array.from({ length: nb + 1 }, (_, i) => 45 - 90 * i / nb)
  const borde = (t, r, y) => [...(detalle ? [0, 0.5, 1, 1.25, 1.5, 1.75, 2, 2.5, 3] : [0, 1, 1.5, 2, 3]).map((s) => marco(s)(t, y)), ...gs.map((g) => jardin(-g, barda(g) - r, y))].reverse()
  for (const [t, r, y, panel] of [[38.9, 0, 0.3, 'tierra'], [42.5, 4.5, 0.42, 'pasto']]) tapa(f, borde(t, r, y).map(([x, , z]) => [x, z]), y, panel, panel === 'tierra' ? 0.8 : 1)
  const cuadro = (l) => (Math.abs(l) < 20 ? 18.4 + Math.sqrt(29 * 29 - l * l) : Math.max(Math.abs(l), 18.4 + Math.sqrt(Math.max(0, 29 * 29 - l * l))))
  const fondo = (l) => { let a = 140; while (a > Math.abs(l) && Math.hypot(a, l) > barda(Math.atan2(l, a) / G) - 4.6) a -= 0.25; return a }
  if (detalle) for (let l = -65; l < 65; l += 5) if (l / 5 % 2) f.cara([campo(cuadro(l), l, 0.5), campo(fondo(l), l, 0.5), campo(fondo(l + 5), l + 5, 0.5), campo(cuadro(l + 5), l + 5, 0.5)].reverse(), 'pasto', 0.84)
  f.cara([campo(-2, 0, 0.56), ...Array.from({ length: 13 }, (_, i) => { const g = (45 - 7.5 * i) * G, r = 18.4 * Math.cos(g) + Math.sqrt(29 * 29 - (18.4 * Math.sin(g)) ** 2); return campo(r * Math.cos(g), -r * Math.sin(g), 0.56) }).reverse()], 'tierra')
  const disco = (a, r, y, panel) => f.cara(Array.from({ length: 14 }, (_, i) => campo(a + r * Math.cos(i / 7 * Math.PI), -r * Math.sin(i / 7 * Math.PI), y)), panel)
  disco(0, 4.2, 0.6, 'tierra'); f.cara([campo(4.5, 0, 0.66), campo(19.4, 14.6, 0.66), campo(34, 0, 0.66), campo(19.4, -14.6, 0.66)], 'pasto'); disco(18.4, 2.8, 0.72, 'tierra')
  for (const s of [-1, 1]) { const p = [campo(0.5, s * 0.2, 0.7), campo(66, s * 66 - 0.25, 0.7), campo(66, s * 66 + 0.25, 0.7)]; f.cara(p, 'blanco'); f.tubo(campo(69, s * 69, 0), campo(69, s * 69, 14), 0.2, 'tierra', 4) }
  // Jardines: barda, gradas, bullpens hundidos y pantalla negra al centro.
  const paso = detalle ? 3 : 8.334, zona = (g) => (Math.abs(g) < 8 ? 'ojo' : Math.abs(g) > 26 && Math.abs(g) < 39 ? 'bullpen' : 'gradas')
  for (let i = 0; i < Math.round(100 / paso); i++) {
    const a = 50 - i * paso, b = a - paso, z = zona((a + b) / 2), q = (ra, ya, rb, yb, panel, tinte) => f.cara([jardin(b, barda(b) + ra, ya), jardin(a, barda(a) + ra, ya), jardin(a, barda(a) + rb, yb), jardin(b, barda(b) + rb, yb)], panel, tinte)
    const H = z === 'ojo' ? 13 : 9
    q(0, 0, 0, 2.8, 'lona'); q(18, H, 18, -1, 'concreto', 0.95)
    if (z === 'ojo') { q(0, 2.8, 4, 2.8, 'pasto', 0.55); q(4, 2.8, 4, H, 'sombra', 0.5); q(4, H, 18, H, 'concreto') } else if (z === 'bullpen') { q(0.2, 2.8, 0.2, 0.5, 'lona'); q(0.2, 0.5, 9, 0.5, 'pasto', 0.8); q(9, 0.5, 9, 6.5, 'lona'); q(9, 6.5, 16, H, 'butaca'); q(16, H, 18, H, 'concreto') } else {
      const n = detalle ? 6 : 1
      for (let k = 0; k < n; k++) { const [r0, y0, r1, y1] = [k * 16 / n, 2.8 + k * 6.2 / n, (k + 1) * 16 / n, 2.8 + (k + 1) * 6.2 / n]; if (n > 1) { q(r0, y0, r0, y1, 'butaca', 0.72); q(r0, y1, r1, y1, 'butaca') } else q(0, 2.8, 16, 9, 'butaca') }
      q(16, H, 18, H, 'concreto')
    }
  }
  for (const g of [50, -50]) { const p = [jardin(g, barda(g), -1), jardin(g, barda(g) + 18, -1), jardin(g, barda(g) + 18, 9), jardin(g, barda(g) + 16, 9), jardin(g, barda(g), 2.8)]; f.cara(g > 0 ? p.reverse() : p, 'concreto', 0.9) }
  // Pantallas y anuncios sobre postes, de cara al campo.
  const tablero = (g0, g1, y0, y1, panel, tinte, d = 20) => {
    const q = (g, r, y) => jardin(g, barda((g0 + g1) / 2) + r, y), [a, b] = [Math.min(g0, g1), Math.max(g0, g1)]
    f.cara([q(a, d, y0), q(b, d, y0), q(b, d, y1), q(a, d, y1)], panel, tinte); f.cara([q(b, d + 0.8, y0), q(a, d + 0.8, y0), q(a, d + 0.8, y1), q(b, d + 0.8, y1)], 'concreto', 1.05)
    f.cara([q(a, d, y1), q(b, d, y1), q(b, d + 0.8, y1), q(a, d + 0.8, y1)], 'blanco', 0.8)
    if (detalle) for (const g of [a, b]) { f.tubo(q(g, d + 1, -1), q(g, d + 1, y1), 0.28, 'blanco', 4); f.tubo(q(g, d + 5, -1), q(g, d + 1, y1 - 2), 0.22, 'blanco', 4) }
  }
  tablero(9, 21, 12.5, 28, 'sombra', 0.35, 21); tablero(-7.8, -14.2, 14, 25, 'sombra', 0.35, 21)
  if (detalle) { tablero(9, 11.2, 12.8, 27.7, 'rojo', 1, 20.6); tablero(18.8, 21, 12.8, 27.7, 'rojo', 1, 20.6) }
  for (const s of [-1, 1]) for (let g = s > 0 ? 25 : 17; g < 49; g += 5.3) tablero(s * g, s * (g + 4.9), 9.6, g > 42 ? 19 : 17.3, 'lona', 0.9 + 0.5 * (Math.round(g * 3) % 3) / 2)
  for (let k = 0; k < 8; k++) { const g = (k - 3.5) * 1.5 + Math.sign(k - 3.5) * 0.7, a = jardin(g - 0.25, 141, 0), b = jardin(g + 0.25, 141, 0); if (detalle || k % 2) f.tubo(jardin(g, 139.5, 0), jardin(g, 139.5, 22.5), 0.5, 'blanco', 4) }
  // Cuatro torres de luz en los jardines.
  for (const g of [-32, -6.8, 7.4, 23]) {
    const r = barda(g) + 22, a = jardin(g - 1.1, r - 0.3, 0), b = jardin(g + 1.1, r - 0.3, 0)
    f.tubo(jardin(g, r, -1), jardin(g, r, 36), 0.45, 'blanco', detalle ? 6 : 4)
    for (const y of detalle ? [33.4, 34.6, 35.6] : [34.6]) f.tubo([a[0], y, a[2]], [b[0], y, b[2]], 0.4, 'blanco', 4)
  }
  return f
}
