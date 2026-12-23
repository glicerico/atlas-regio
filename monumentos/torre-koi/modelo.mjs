// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro, rect } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#5688a8'], 'vidrio-claro': [1, '#79a5bf'], metal: [2, '#dfe5e6'], azotea: [3, '#b9bab4'], 'vidrio-oscuro': [4, '#3f6078'], sombra: [5, '#2c4252'] }
export const ficha = {
  name: 'Torre KOI', center: [-100.32195, 25.64202], height_m: 279.1,
  height_source: 'https://www.skyscrapercenter.com/building/torre-koi/13057',
  visor: { categoria: 'Torres', alias: ['KOI'], quita: [[0, 0, 24]], vista: { zoom: 15.8, rumbo: 48, inclinacion: 74 } },
}
// Medidas en metros [este, norte] desde el centro, sacadas de fotos: la torre va recargada al oriente, sobre una base más ancha.
const G = 5.5, H = 279.1, O = -26.7, E = 26.7, S = -23.1, N = 23.1, To = -17, Ts = -17.7, Tn = 14.5
const BASE = 80, ALTA = 93, HOMBRO = 171, CORONA = 253, BALCON = 232, PISO = 3.93, C = 2.8

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(7), pt = (u, v) => rect(u, u, v, v, G)[0]
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1, y1b = y1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
    f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1b, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
  }
  /** Muro de cristal con una losa clara en cada piso. */
  const franjas = (a, b, y0, y1, vidrio = 'vidrio') => {
    muro(f, a, b, y0, y1, { r, detalle, piso: PISO * 3, pano: 9, vidrio, variacion: 0.16 })
    const n = Math.max(1, Math.round((y1 - y0) / (detalle ? PISO : PISO * 3)))
    for (let k = 0; k < n; k++) { const y = y0 + (y1 - y0) * k / n, c = detalle ? 0.75 : 1.5; liso(a, b, y, y + c, 'metal', 0.4); if (detalle) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * 0.4, z = (b[0] - a[0]) / l * 0.4; f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [b[0] + x, y, b[1] + z], [a[0] + x, y, a[1] + z]], 'metal', 0.55) } }
  }
  /** Placa vertical delgada que sobresale del muro a→b en la fracción t. */
  const costilla = (a, b, t, y0, y1, g, s) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (k, w) => [a[0] + (b[0] - a[0]) * t + d[0] * k - d[1] * w, a[1] + (b[1] - a[1]) * t + d[1] * k + d[0] * w]
    const [p1, p2, p3, p4] = [q(-g / 2, 0), q(-g / 2, s), q(g / 2, s), q(g / 2, 0)]
    liso(p1, p2, y0, y1, 'metal'); liso(p2, p3, y0, y1, 'metal'); liso(p3, p4, y0, y1, 'metal')
  }
  // Base de oficinas: franjas al oriente y poniente.
  const lobby = 8
  for (const [a, b, alto] of [[pt(O, N), pt(O, S), BASE - 8], [pt(E, S), pt(E, Tn), BASE]]) {
    liso(a, b, -4, lobby, 'vidrio-oscuro'); franjas(a, b, lobby, alto)
    if (alto < BASE) { liso(a, b, alto, BASE, 'vidrio-oscuro'); liso(a, b, BASE - 0.4, BASE + 0.9, 'metal', 0.3) }
  }
  f.cara([pt(O, S), pt(E, S), pt(E, N), pt(O, N)].map(([x, z]) => [x, BASE, z]), 'azotea')
  // Sus costados norte y sur son dos pantallas de cristal con aristas verticales, que suben en diagonal hacia el oriente.
  for (const [v0, v1] of [[S, Ts], [Tn + 1.2, N]]) {
    const e = E - 0.05, [so, se, ne, no] = [pt(O, v0), pt(e, v0), pt(e, v1), pt(O, v1)], fuera = v0 === S ? [so, se, BASE, ALTA] : [ne, no, ALTA, BASE], dentro = v0 === S ? [ne, no, ALTA, BASE] : [so, se, BASE, ALTA]
    for (const [a, b, ya, yb] of [fuera, dentro]) liso(a, b, a === fuera[0] ? -4 : BASE, ya, 'vidrio-claro', 0, 1, yb)
    liso(se, ne, v0 === S ? BASE : -4, ALTA, 'vidrio-claro', 0, 0.9)
    f.cara([[so, BASE], [se, ALTA], [ne, ALTA], [no, BASE]].map(([[x, z], y]) => [x, y, z]), 'azotea', 0.85)
    const [a, b, ya, yb] = fuera, n = detalle ? 16 : 6
    for (let i = 0; i <= n; i++) costilla(a, b, i / n, -4, ya + (yb - ya) * i / n + 0.6, detalle ? 0.35 : 0.8, 0.35)
  }
  // Alberca y pretil de la terraza poniente.
  f.prisma([pt(-25.4, -15), pt(-18.6, -15), pt(-18.6, 3), pt(-25.4, 3)], BASE, BASE + 0.5, 'metal'); f.cara([pt(-24.6, -14), pt(-20, -14), pt(-20, 1), pt(-24.6, 1)].map(([x, z]) => [x, BASE + 0.56, z]), 'vidrio-claro')

  // Hombro suroriente, hasta 171 m; su costado poniente es un hueco oscuro.
  const ho = 2, hs = S + 0.5
  franjas(pt(ho, hs), pt(E, hs), BASE, HOMBRO); franjas(pt(E, hs), pt(E, Ts + C), BASE, HOMBRO); franjas(pt(ho, Ts), pt(ho, hs), BASE, HOMBRO, 'sombra')
  f.cara([pt(ho, hs), pt(E, hs), pt(E, Ts + C), pt(ho, Ts + C)].map(([x, z]) => [x, HOMBRO, z]), 'azotea')
  for (const [a, b] of [[pt(ho, hs), pt(E, hs)], [pt(E, hs), pt(E, Ts)], [pt(ho, Ts), pt(ho, hs)]]) { liso(a, b, HOMBRO, HOMBRO + 1.3, 'metal', 0.3); liso(b, a, HOMBRO, HOMBRO + 1.3, 'metal', -0.25) }

  // Torre: cuatro caras y esquinas en chaflán con balcones.
  const caras = [[pt(To + C, Ts), pt(E - C, Ts)], [pt(E, Ts + C), pt(E, Tn - C)], [pt(E - C, Tn), pt(To + C, Tn)], [pt(To, Tn - C), pt(To, Ts + C)]]
  const picos = [pt(E, Ts), pt(E, Tn), pt(To, Tn), pt(To, Ts)]
  caras.forEach(([a, b], i) => {
    franjas(a, b, BASE, CORONA)
    const c = caras[(i + 1) % 4][0], p = picos[i]
    liso(b, c, BASE, BALCON, 'sombra'); liso(b, c, BALCON, H, 'vidrio-oscuro'); liso(c, b, CORONA + 8, H, 'vidrio-oscuro', 0, 0.8)
    // Balcones de esquina: placas con la punta recortada.
    const m = (q, w) => [q[0] + (w[0] - q[0]) * 0.72, q[1] + (w[1] - q[1]) * 0.72], [p1, p2] = [m(b, p), m(c, p)], n = Math.round((BALCON - BASE) / PISO / (detalle ? 1 : 4))
    for (let k = 0; k <= n; k++) {
      const y = BASE + (BALCON - BASE) * k / n, y1 = y + (detalle ? 1.05 : 1.7)
      for (const [s, t] of [[b, p1], [p1, p2], [p2, c]]) liso(s, t, y, y1, 'metal')
      if (detalle) { f.cara([[b, y1], [p1, y1], [p2, y1], [c, y1]].map(([[x, z], h]) => [x, h, z]), 'metal', 0.8); f.cara([c, p2, p1, b].map(([x, z]) => [x, y, z]), 'metal', 0.55) }
    }
  })
  // Columnas de balcones al centro de las caras poniente y oriente.
  for (const [u, v, y0, y1, dir] of [[To, -0.6, BASE + 4, BALCON, -1], [E, -8, ALTA + 3, 185, 1], [E, -1.6, 206, 246, 1]]) {
    const w = 2.3, a = pt(u, v - w * dir), b = pt(u, v + w * dir), a1 = pt(u + 0.9 * dir, v - w * dir), b1 = pt(u + 0.9 * dir, v + w * dir), n = Math.round((y1 - y0) / PISO / (detalle ? 1 : 4))
    liso(a, b, y0, y1, 'sombra', 0.45)
    for (let k = 0; k < n; k++) {
      const y = y0 + (y1 - y0) * k / n, t = y + (detalle ? 1.1 : 2)
      for (const [p, q] of [[a, a1], [a1, b1], [b1, b]]) liso(p, q, y, t, 'metal', 0, 0.94)
      if (detalle) { f.cara([a, a1, b1, b].map(([x, z]) => [x, t, z]), 'sombra'); f.cara([b, b1, a1, a].map(([x, z]) => [x, y, z]), 'metal', 0.55) }
    }
  }
  // Remate de 26 m: cristal oscuro abajo y celosía abierta arriba, con costillas claras de arriba a abajo.
  const vidrioAlto = CORONA + 13
  f.cara([[To, Ts], [E, Ts], [E, Tn], [To, Tn]].map(([u, v]) => pt(u, v)).map(([x, z]) => [x, vidrioAlto - 1, z]), 'azotea')
  f.prisma(rect(To + 4, E - 4, Ts + 4, Tn - 4, G), vidrioAlto - 1, 273, 'vidrio-oscuro', 'azotea')
  caras.forEach(([a, b], i) => {
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(largo / (detalle ? 2.4 : 6)), ang = Math.atan2(b[1] - a[1], b[0] - a[0])
    liso(a, b, CORONA, vidrioAlto, 'vidrio-oscuro'); liso(a, b, CORONA, CORONA + 1.1, 'metal', 0.5)
    for (let k = 0; k <= n; k++) f.caja(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, detalle ? 0.5 : 1.3, 0.7, CORONA, H, 'metal', ang)
    for (const y of detalle ? [vidrioAlto, 269.4, 272.6, 275.8, H - 0.6] : [vidrioAlto, H - 1]) f.caja((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, largo, 0.35, y, Math.min(H, y + (detalle ? 0.5 : 1)), 'metal', ang)
  })
  return f
}
