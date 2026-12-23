// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, solido, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#61798a'], 'concreto-claro': [1, '#dcd4c5'], blanco: [2, '#ece8df'], azotea: [3, '#bfbab0'], sombra: [4, '#3f4c57'], 'metal-bronce': [5, '#aa9c84'], pasto: [6, '#8ba06c'] }
// Altura estimada: 36 pisos (skyscraperpage.com/b138408) de 3.5 m más el remate.
export const ficha = {
  name: 'El Árbol', center: [-100.35481, 25.64707], height_m: 132, height_source: ESTIMADA,
  visor: { categoria: 'Torres', alias: ['Torre El Árbol', '(el) Árbol'], lista: false, iluminado: false, estimada: true, quita: [[0, 0, 21]], vista: { zoom: 16.9, rumbo: 140, inclinacion: 70 } },
}
const BASE = 4.6, PISO = 3.5, T1 = BASE + 32 * PISO, T2 = T1 + PISO, T3 = T2 + PISO

export function construir(detalle) {
  const f = new Forma(PANELES), paso = detalle ? 1 : 5
  /** Fachada de a hacia b ([este, norte], con el edificio a la izquierda): q(t, y, s) es el punto a t metros de a y s metros hacia afuera. */
  const lado = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    const q = (t, y, s = 0) => { const [[x, z]] = P([[a[0] + d[0] * t + d[1] * s, a[1] + d[1] * t - d[0] * s]]); return [x, y, z] }
    return { l, q, cara: (t0, t1, y0, y1, s, panel, k = 1) => f.cara([q(t0, y0, s), q(t1, y0, s), q(t1, y1, s), q(t0, y1, s)], panel, k) }
  }
  /** Retícula de concreto claro con ventanas angostas de piso a techo. */
  const reticula = (a, b, y1, n, y0 = BASE) => {
    const w = lado(a, b), m = detalle ? n : Math.ceil(n / 3), an = detalle ? 0.95 : 2.2, p = w.l / m
    w.cara(0, w.l, y0, y1, 0, 'vidrio')
    for (let i = 0; i <= m; i++) {
      const t0 = Math.max(0, i * p - an / 2), t1 = Math.min(w.l, i * p + an / 2)
      w.cara(t0, t1, y0, y1, 0.4, 'concreto-claro')
      if (detalle) { f.cara([w.q(t0, y0, 0), w.q(t0, y0, 0.4), w.q(t0, y1, 0.4), w.q(t0, y1, 0)], 'concreto-claro'); f.cara([w.q(t1, y0, 0.4), w.q(t1, y0, 0), w.q(t1, y1, 0), w.q(t1, y1, 0.4)], 'concreto-claro') }
    }
    for (let y = y0; y < y1 - 1; y += PISO * paso) w.cara(0, w.l, y, y + (detalle ? 0.62 : 1.8), 0.36, 'concreto-claro')
  }
  /** Cristal corrido con el canto de cada losa. */
  const cristal = (a, b, y1, panel = 'vidrio', y0 = BASE) => {
    const w = lado(a, b); w.cara(0, w.l, y0, y1, 0, panel)
    for (let y = y0; y < y1 - 1; y += PISO * paso) w.cara(0, w.l, y, y + (detalle ? 0.5 : 1.2), 0.12, 'concreto-claro', 0.92)
  }
  /** Balcones de esquina: pts son los tres puntos del barandal, en orden; el cuarto cierra contra el muro. */
  const balcones = (pts, y1) => {
    const [a, b, c, d] = P(pts)
    for (let y = BASE; y < y1 - 2; y += PISO * paso) {
      const h = y + (detalle ? 1.35 : 2.6)
      for (const [p, q] of [[a, b], [b, c]]) f.cara([[p[0], y, p[1]], [q[0], y, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], 'blanco')
      f.cara([a, b, c, d].map(([x, z]) => [x, h - 0.05, z]), 'sombra', 1.5)
      if (detalle && y > 70) f.cara([d, c, b, a].map(([x, z]) => [x, y, z]), 'blanco', 0.75)
    }
  }
  // Poniente, de norte a sur: cristal de la esquina, retícula, ranura, retícula más alta y balcones.
  cristal([-13, 20.6], [-13, 13], T1)
  reticula([-15.6, 13], [-15.6, 0.2], T2, 7)
  cristal([-13.6, 0.2], [-13.6, -2.2], T3)
  reticula([-14.6, -2.2], [-14.6, -15.2], T3, 7)
  cristal([-12.2, -15.2], [-12.2, -19], T3, 'sombra')
  balcones([[-12.2, -15.4], [-15.2, -15.4], [-15.2, -21], [-12.2, -18.8]], T3)
  // Sur.
  cristal([-12.2, -18.8], [-6.8, -18.8], T3, 'sombra'); balcones([[-15.2, -18.8], [-15.2, -21], [-6.8, -21], [-6.8, -18.8]], T3)
  reticula([-6.8, -20.6], [6.8, -20.6], T3, 7)
  cristal([6.8, -18], [13.2, -18], T3)
  // Oriente, de sur a norte.
  cristal([13.2, -18], [13.2, -12.8], T3, 'sombra'); balcones([[13.2, -18], [16.4, -18], [16.4, -12.8], [13.2, -12.8]], T3)
  reticula([15.6, -12.8], [15.6, 0], T3, 7)
  cristal([14, 0], [14, 2.2], T3)
  reticula([15.6, 2.2], [15.6, 13], T2, 6)
  cristal([13.2, 13], [13.2, 18.4], T1, 'sombra')
  balcones([[13.2, 13], [16.6, 13], [16.6, 18.4], [13.2, 18.4]], T1)
  // Norte, de oriente a poniente.
  cristal([15.8, 18.4], [9, 18.4], T1)
  reticula([9, 20.6], [-4.6, 20.6], T1, 7)
  cristal([-4.6, 18.2], [-13, 18.2], T1, 'sombra'); balcones([[-4.6, 18.2], [-4.6, 21.2], [-13.4, 21.2], [-13.4, 18.2]], T1)
  // Costados de los cuerpos que sobresalen.
  for (const [a, b, y] of [[[-13, 13], [-15.6, 13], T2], [[-15.6, 0.2], [-13.6, 0.2], T2], [[-13.6, -2.2], [-14.6, -2.2], T3], [[-14.6, -15.2], [-12.2, -15.2], T3], [[-6.8, -18.8], [-6.8, -20.6], T3], [[6.8, -20.6], [6.8, -18], T3], [[13.2, -12.8], [15.6, -12.8], T3], [[15.6, 0], [14, 0], T3], [[14, 2.2], [15.6, 2.2], T2], [[15.6, 13], [13.2, 13], T2], [[9, 18.4], [9, 20.6], T1], [[-4.6, 20.6], [-4.6, 18.2], T1]]) { const w = lado(a, b); w.cara(0, w.l, 0, y, 0, 'concreto-claro') }
  // Azoteas escalonadas con su marco de concreto.
  for (const [pts, y, y0] of [[[[-13.4, 13], [16.6, 13], [16.6, 18.9], [9, 18.9], [9, 21.2], [-13.4, 21.2]], T1, 0], [[[-16.4, 0], [16.2, 2.2], [16.2, 13], [-16.4, 13]], T2, T1], [[[-15.2, -21.2], [6.8, -21.2], [6.8, -18], [16.4, -18], [16.4, 1.2], [-15.2, 0.2]], T3, T2]]) {
    solido(f, P(pts), y, y + 1, 'blanco', 'azotea')
    if (y0) { const w = lado([16, 13], [-15.6, 13]); if (y === T2) w.cara(0, w.l, T1, T2, 0, 'vidrio'); else { const u = lado([15.6, 1], [-14, 0.2]); u.cara(0, u.l, T2, T3, 0, 'vidrio') } }
  }
  for (const [e, n, y] of [[-16.05, 0.55, T2 + 1], [-15.05, -2.6, T3 + 1]]) f.prisma(P([[e - 0.35, n - 0.45], [e + 0.5, n - 0.45], [e + 0.5, n + 0.45], [e - 0.35, n + 0.45]]), 0, y, 'blanco')
  // Penthouse de tono bronce con ventanas altas.
  const box = [[-10.5, -15.2], [11, -15.2], [11, 9.8], [-10.5, 9.8]]
  solido(f, P(box), T2 + 1, 132, 'metal-bronce', 'azotea')
  tapa(f, P([[-10, -14.7], [10.5, -14.7], [10.5, 9.3], [-10, 9.3]]), 132, 'azotea')
  box.forEach((a, i) => { const w = lado(a, box[(i + 1) % 4]), n = detalle ? 8 : 4; for (let k = 0; k < n; k++) w.cara(w.l * (k + 0.2) / n, w.l * (k + 0.8) / n, T3 + 1.1, T3 + 5.4, 0.08, 'vidrio') })
  for (const p of [[[-14.8, 1.4], [-11.6, 1.4], [-11.6, 11.8], [-14.8, 11.8]], [[-11, 14.4], [6, 14.4], [6, 19.6], [-11, 19.6]], [[-14, -19.4], [4, -19.4], [4, -16.4], [-14, -16.4]]]) tapa(f, P(p), (p[0][1] > 14 ? T1 : p[0][1] > 0 ? T2 : T3) + 1.12, 'pasto')
  // Planta baja y villas de seis pisos al sur.
  solido(f, P([[-12.6, -18.6], [13.4, -18.6], [13.4, 18], [-12.6, 18]]), -3, BASE + 0.1, 'sombra', null)
  const v = [[-22, -34], [11, -34], [11, -21], [-22, -21]], alto = BASE + 5 * PISO + 1
  solido(f, P(v), -3, alto, 'concreto-claro', 'azotea')
  v.forEach((a, i) => { const b = v[(i + 1) % 4]; reticula(a, b, alto - 1, i % 2 ? 4 : 11, 1.1) })
  return f
}
