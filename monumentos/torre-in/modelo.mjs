// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, solido, tapa } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#56707f'], 'vidrio-oscuro': [1, '#39454f'], blanco: [2, '#dcd8d1'], muro: [3, '#77726f'], 'lamina-roja': [4, '#b4212b'], azotea: [5, '#b8b2a7'], sombra: [6, '#2d3238'], 'vidrio-claro': [7, '#8ea3a9'] }
export const ficha = {
  name: 'Torre IN', center: [-100.37929, 25.67045], height_m: 100,
  height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['IN', 'WorkIN'], lista: false, estimada: true, iluminado: false, quita: [[-14, -4, 18], [15, 3, 18], [-3, -45, 16], [23, -40, 16]], vista: { zoom: 16.9, rumbo: 28, inclinacion: 68 } },
}
// Dos volúmenes: la losa alta (24 pisos sobre la base) y uno más bajo al oriente. Enfrente, las oficinas WorkIN. Alturas contadas en fotos.
const L = lugar(-29.3, -19.4, -6.4), BASE = 17.5, PISO = 3.35, H = 100
const FRENTE = BASE + 21 * PISO, CORTE = BASE + 17 * PISO

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(11), pt = L.pt
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
  }
  const en = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  /** Pisos de cristal con antepecho corrido; `cortes` marca [inicio, fin] de los balcones remetidos, en fracción del muro. */
  const pisos = (a, b, y0, n, h, vidrio, banda, { alto = 1.15, s = 0.45, cortes = [], bajo = true } = {}) => {
    const g = detalle ? 1 : 3, m = Math.max(1, Math.round(n / g)), d = n * h / m
    if (!detalle) liso(a, b, y0, y0 + n * h, vidrio, 0.12)
    const orilla = [0, ...cortes.flat(), 1].filter((v, i, q) => !i || v > q[i - 1])
    for (let k = 0; k < m; k++) {
      const y = y0 + k * d
      if (detalle) for (let i = 0; i + 1 < orilla.length; i++) {
        const hondo = cortes.some((c) => c[0] === orilla[i])
        liso(en(a, b, orilla[i]), en(a, b, orilla[i + 1]), y + alto, y + d, vidrio, 0.06, hondo ? 0.5 : 0.8 + 0.4 * r())
      }
      liso(a, b, y, y + alto * (detalle ? 1 : 2.4), banda, s)
      if (detalle && bajo) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
        f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [b[0] + x, y, b[1] + z], [a[0] + x, y, a[1] + z]], banda, 0.6)
      }
    }
  }
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, t = 1) => solido(f, L.pl(u0, u1, v0, v1), y0, y1, panel, techo, t)

  // Base de tres pisos sobre el vestíbulo, con plaza elevada al frente.
  caja(0, 33, 12.4, 31.9, -1, BASE, 'muro', 'azotea')
  pisos(pt(1.5, 12.4), pt(33, 12.4), 7, 3, 3.4, 'vidrio-oscuro', 'muro', { s: 0.3, alto: 1.3, bajo: false })
  liso(pt(2, 12.4), pt(24, 12.4), 1.5, 6, 'vidrio-claro', 0.1, 0.8); liso(pt(25, 12.4), pt(33, 12.4), 1.5, 9.5, 'vidrio-claro', 0.35, 1.2)
  pisos(pt(0, 31.9), pt(0, 27), 7, 3, 3.4, 'vidrio-oscuro', 'muro', { s: 0.2, alto: 1.3, bajo: false })
  caja(-0.4, 60.4, 0, 12.4, -1, 1.5, 'muro', 'azotea', 1.15)
  if (detalle) { caja(3, 26, 8.6, 12.4, 6, 6.9, 'muro'); caja(16, 40, -0.4, 5, -1, 0.8, 'azotea') }

  // Losa alta: remate oscuro, muro gris al poniente con una ventanita por piso y balcones blancos al norte.
  const [O, E0, E1, S, N, M] = [7.4, 53.4, 52, 18.8, 31.9, 27.9], So = 21.4 // el frente se abre un poco hacia el oriente
  const sesgo = (u) => So + (S - So) * (u - O) / (E0 - O), planta = [pt(O, So), pt(E1, S), pt(E1, M), pt(O, M)]
  solido(f, planta, BASE, H - 0.9, 'muro', 'azotea')
  for (const [u0, u1, v0, v1] of [[O, E0, N - 0.8, N], [O, O + 0.8, So, N], [E0 - 0.8, E0, S, N]]) caja(u0, u1, v0, v1, H - 2.4, H, 'muro')
  solido(f, [pt(O, So - 0.3), pt(E0, S - 0.3), pt(E0, S + 0.6), pt(O, So + 0.6)], H - 2.4, H, 'muro')
  if (detalle) for (const [u0, u1] of [[9, 20], [22, 35], [37, 49]]) { caja(u0, u1, 23, 29.5, H - 0.9, H - 0.35, 'azotea', 'azotea', 0.8) }
  pisos(pt(O + 0.8, So), pt(E1, S), FRENTE, 3, PISO, 'vidrio', 'blanco', { cortes: [[0.3, 0.42]] })
  pisos(pt(33, sesgo(33)), pt(E1, S), CORTE, 4, PISO, 'vidrio', 'blanco', { cortes: [[0.05, 0.3]] })
  // Fondo norte: losas blancas con balcones.
  solido(f, L.pl(O + 1.2, E1 - 0.6, M, N - 1.3), BASE, H - 0.9, 'vidrio-oscuro', 'azotea')
  for (let k = 0, n = detalle ? 24 : 8, d = 24 * PISO / n; k < n; k++) {
    const y = BASE + k * d, y1 = y + (detalle ? 1.2 : 3.2)
    for (const [a, b] of [[pt(E1, N), pt(O, N)], [pt(O, N), pt(O, M)]]) liso(a, b, y, y1, 'blanco')
    if (detalle) { tapa(f, L.pl(O, E1, M, N), y + 0.2, 'azotea', 0.9); liso(pt(O, 26.4), pt(O, 24), y + 1.9, y + 2.6, 'vidrio-claro', 0.08) }
  }

  // Capa delantera blanca, tres pisos más baja que la losa, con pilastra clara al poniente.
  caja(O, 33, 15.4, So + 0.2, BASE, FRENTE + 0.5, 'blanco', 'azotea')
  liso(pt(O + 1.6, 15.4), pt(33, 15.4), BASE, FRENTE, 'vidrio', 0.05)
  pisos(pt(O + 1.6, 15.4), pt(33, 15.4), BASE, 21, PISO, 'vidrio', 'blanco', { cortes: [[0.2, 0.48], [0.86, 1]], s: 0.4 })
  if (detalle) liso(pt(O + 1, 15.4), pt(33, 15.4), FRENTE - 0.5, FRENTE, 'lamina-roja', 0.5)

  // Volumen oriente: antepechos grises, cristal oscuro y testero rojo hasta el suelo.
  caja(33, 59, 15, 31.9, 1.5, CORTE + 1.8, 'muro', 'azotea')
  pisos(pt(33.2, 15), pt(58.6, 15), BASE, 17, PISO, 'vidrio-oscuro', 'muro', { s: 0.35, cortes: [[0, 0.16], [0.55, 0.85]] })
  pisos(pt(33.2, 15), pt(58.6, 15), 7, 3, 3.4, 'vidrio-oscuro', 'muro', { s: 0.35, bajo: false })
  liso(pt(36, 15), pt(58, 15), 1.6, 6.6, 'vidrio-claro', 0.1, 0.7)
  pisos(pt(59, 31.9), pt(33, 31.9), BASE, 17, PISO, 'vidrio-oscuro', 'muro', { s: 0.3, bajo: false })
  caja(33, 59.5, 14.3, 15.2, CORTE + 0.4, CORTE + 1.8, 'muro')
  const testero = (u, du, v0, v1, y0, y1, g, panel) => { // muro inclinado: arriba sobresale más que abajo
    const p = (a, y, v) => L.at(a, y, v), [a0, a1] = [u, u + du]
    f.cara([p(a0, y0, v0), p(a0 + g, y0, v0), p(a1 + g, y1, v0), p(a1, y1, v0)], panel)
    f.cara([p(a0 + g, y0, v0), p(a0 + g, y0, v1), p(a1 + g, y1, v1), p(a1 + g, y1, v0)], panel, 0.95)
    f.cara([p(a0 + g, y0, v1), p(a0, y0, v1), p(a1, y1, v1), p(a1 + g, y1, v1)], panel)
    f.cara([p(a1, y1, v0), p(a1 + g, y1, v0), p(a1 + g, y1, v1), p(a1, y1, v1)], 'muro')
  }
  for (const [d0, d1, panel] of [[0, 2.6, 'lamina-roja'], [2.6, 17.9, 'muro']]) testero(58.4, 1, 14.2 + d0, 14.2 + d1, 1.5, CORTE + 1.9, 1.5, panel)
  for (const [d0, d1, panel] of [[0, 2.4, 'lamina-roja'], [2.4, 13, 'muro']]) testero(E1 - 0.4, 1.4, S - 0.6 + d0, S - 0.6 + d1, CORTE + 1.6, H - 0.1, 1.2, panel)

  // WorkIN: cuatro pisos de cristal entre dos testeros rojos, sobre columnas blancas inclinadas.
  const [w0, w1, z0, z1] = [8.2, 63.9, -41, -12.4], piso = 3.9, Y = 9.6
  caja(30, w1 - 2, z0 + 2.5, z1, -1, Y - 1.3, 'vidrio-claro', null); caja(w0 + 4, 30, z0 + 9, z1, -1, Y - 1.3, 'azotea', null, 0.95)
  caja(w0, w1, z0, z1, Y - 1.4, Y, 'muro')
  caja(w0 + 1.2, w1 - 1.2, z0 + 1.7, z1 - 0.6, Y, Y + 3 * piso + 1.5, 'vidrio-claro', 'azotea')
  for (let k = 0; k < 3; k++) {
    const y = Y + (k + 1) * piso - 0.5, largo = [w1 - 5, w1 - 13, w1 - 21][k]
    if (detalle || k === 1) { caja(w0 - 0.2, largo, z0 - 0.3, z0 + 1.9, y, y + 0.75, 'blanco'); caja(w0 - 0.2, w0 + 1.4, z0 + 3.4, z1, y, y + 0.75, 'blanco') }
    if (detalle) { liso(pt(largo, z0 + 1.7), pt(w1 - 1.2, z0 + 1.7), y, y + 0.7, 'sombra', 0.1); liso(pt(30, z0 + 1.7), pt(w1 - 1.2, z0 + 1.7), y - 2.9 + 0.1, y, 'vidrio-oscuro', 0.06, [1.1, 0.8, 1][k]) }
  }
  caja(w0 - 0.3, w1 + 0.3, z0, z1, Y + 3 * piso + 0.9, Y + 3 * piso + 2.4, 'sombra', 'azotea')
  for (const u of [w0 - 0.1, w1 - 1.1]) caja(u, u + 1.2, z0, z0 + 3.4, Y, Y + 3 * piso + 1.2, 'lamina-roja')
  // Último piso en cuña, con terraza triangular al suroriente.
  const alto = Y + 3 * piso + 2.4, cuna = [pt(w0 + 1, z0 + 0.8), pt(w1 - 1, z0 + 12), pt(w1 - 1, z1 - 0.8), pt(w0 + 1, z1 - 0.8)]
  solido(f, cuna, alto, [alto + 5.4, alto + 3.2, alto + 3.2, alto + 4.6], 'vidrio-claro', 'azotea')
  for (let i = 0; i < 4; i++) { const h = [5.4, 3.2, 3.2, 4.6], a = cuna[i], b = cuna[(i + 1) % 4]; f.cara([[a[0], alto + h[i] - 0.6, a[1]], [b[0], alto + h[(i + 1) % 4] - 0.6, b[1]], [b[0], alto + h[(i + 1) % 4] + 0.1, b[1]], [a[0], alto + h[i] + 0.1, a[1]]].map(([x, y, z]) => [x, y, z]), 'sombra') }
  caja(w0 + 8, w0 + 28, z1 - 14, z1 - 3, alto + 3, alto + 7.2, 'blanco', 'azotea')
  if (detalle) for (const u of [11, 16, 21, 26]) { const p = (a, y, v) => L.at(a, y, v); f.placa([[u, -0.5], [u + 1.5, -0.5], [u + 0.4, Y - 1.3], [u - 1.4, Y - 1.3]], 1.2, (a, y, w) => p(a, y, z0 + 2 - w), 'blanco') }
  // Montantes del cristal, para dar escala.
  if (detalle) for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14, a = en(pt(w0 + 1.4, z0 + 1.7), pt(w1 - 1.4, z0 + 1.7), t), b = en(pt(w0 + 1.4, z0 + 1.7), pt(w1 - 1.4, z0 + 1.7), t + 0.004); liso(a, b, Y, Y + 3 * piso, 'sombra', 0.12) }
  return f
}
