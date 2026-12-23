// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar, vano } from '../piezas.mjs'

export const PANELES = { piedra: [0, '#47484b'], piedra2: [1, '#595a5c'], ventana: [2, '#73899a'], sombra: [3, '#2a2a2c'], vidrio: [4, '#59707c'], 'vidrio-claro': [5, '#86a0a7'], madera: [6, '#87593b'], azotea: [7, '#a3a19c'] }
export const ficha = {
  // La más alta es la poniente; la oriente mide 92 m según la misma fuente.
  name: 'Magma Towers', center: [-100.32468, 25.64828], height_m: 104.9,
  height_source: 'https://www.skyscrapercenter.com/building/magma-west-tower/17048',
  visor: { categoria: 'Torres', alias: ['Torres Magma', 'Magma'], quita: [[-45, 26, 17], [-15, 8.6, 17], [15, -8.6, 17], [45, -26, 17]], vista: { zoom: 16.6, rumbo: 335, inclinacion: 66 } },
}
const TERRAZA = 12.1, V0 = -11, V1 = 3, PISO = 3.5

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(53), L = lugar(0, 0, 30.26) // frente hacia el sur-suroeste, a la avenida
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)

  /** Ventanas de anchos al azar sobre el muro a→b (metros locales), con balcones que salen de algunas. */
  const fachada = (a, b, pisos, { anchos, libre = () => true, balcones = 0.17 }) => {
    const A = L.pt(...a), B = L.pt(...b), largo = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / largo, (b[1] - a[1]) / largo]
    if (!detalle) {
      const n = Math.round(largo / 5.6)
      for (let k = 0; k < pisos; k += 2) for (let i = 0; i < n; i++) { const t = largo * (i + 0.5) / n + (k % 4 ? 0.8 : -0.8); if (libre(t, 1.4, k)) vano(f, A, B, t, 14.6 + k * PISO, 2.6, 3.6, r() < 0.4 ? 'sombra' : 'ventana', { s: 0.15 }) }
      return
    }
    const q = (t, s, y) => L.at(a[0] + d[0] * t + d[1] * s, y, a[1] + d[1] * t - d[0] * s)
    let doble = []
    for (let k = 0; k < pisos; k++) {
      const y = 14.2 + k * PISO, arriba = []
      for (let t = 0.7 + r() * 0.9; ;) {
        const w = anchos[Math.floor(r() * anchos.length)], m = t + w / 2
        if (t + w > largo - 0.6) break
        const choca = doble.some(([p, s]) => t < s + 0.5 && t + w > p - 0.5)
        if (!choca && libre(m, w / 2 + 0.2, k)) {
          const alta = w > 1.2 && w < 3 && k < pisos - 1 && r() < 0.05, alto = alta ? 2.4 + PISO : 2.4, balcon = w > 2 && r() < balcones * 2.4
          if (alta) arriba.push([t, t + w])
          // Hueco oscuro y vidrio remetido: se lee la profundidad del muro.
          vano(f, A, B, m, y, w, alto, 'sombra', { s: 0.05 })
          const g = Math.min(0.45, w * 0.25)
          vano(f, A, B, m + g / 2, y + 0.05, w - g, alto - (balcon ? 0.75 : 0.45), 'ventana', { s: 0.09, tinte: 0.75 + 0.5 * r() })
          if (balcon) {
            const s = 1.1 + r() * 0.5, p0 = t - 0.25, p1 = t + w + 0.25, y0 = y - 0.45, y1 = y + 0.05, y2 = y + 1.05
            f.cara([q(p0, s, y0), q(p1, s, y0), q(p1, s, y1), q(p0, s, y1)], 'piedra', 1.25)
            f.cara([q(p0, 0, y0), q(p1, 0, y0), q(p1, s, y0), q(p0, s, y0)], 'piedra', 0.6)
            f.cara([q(p0, s, y1), q(p1, s, y1), q(p1, 0, y1), q(p0, 0, y1)], 'piedra2')
            f.cara([q(p0, 0, y0), q(p0, s, y0), q(p0, s, y1), q(p0, 0, y1)], 'piedra'); f.cara([q(p1, s, y0), q(p1, 0, y0), q(p1, 0, y1), q(p1, s, y1)], 'piedra')
            f.cara([q(p0, s, y1), q(p1, s, y1), q(p1, s, y2), q(p0, s, y2)], 'vidrio-claro')
            f.cara([q(p0, 0, y1), q(p0, s, y1), q(p0, s, y2), q(p0, 0, y2)], 'vidrio-claro'); f.cara([q(p1, s, y1), q(p1, 0, y1), q(p1, 0, y2), q(p1, s, y2)], 'vidrio-claro')
          }
        }
        t += w + 0.75 + r() * 1.1
      }
      doble = arriba
    }
  }

  /** Una torre; `lobby` es el lado (-1 oeste, 1 este) donde la base se abre en cuña de vidrio hacia la alberca. */
  const torre = (u0, u1, tope, pisos, lobby) => {
    const w = u1 - u0, m = lobby > 0 ? 0.34 : 0.66, bajo = [tope - 1.1, tope - 1.9], [iz, de] = lobby > 0 ? bajo : [...bajo].reverse()
    const planta = [[u0, V0, iz], [u0 + w * m, V0, tope], [u1, V0, de], [u1, V1, iz], [u0 + w * (1 - m), V1, tope], [u0, V1, de]]
    f.prisma(planta.map(([u, v]) => L.pt(u, v)), TERRAZA - 0.2, planta.map((p) => p[2]), 'piedra', null)
    // Pretil: cara interior y canto; la azotea queda abajo.
    const cu = (u0 + u1) / 2, cv = (V0 + V1) / 2, dentro = planta.map(([u, v, y]) => [cu + (u - cu) * (1 - 1 / w), cv + (v - cv) * (1 - 1 / (V1 - V0)), y]), azotea = tope - 4
    planta.forEach((p, i) => {
      const j = (i + 1) % 6, [a, b, c, d] = [p, planta[j], dentro[j], dentro[i]], x = ([u, v, y], h = y) => L.at(u, h, v)
      f.cara([x(a), x(b), x(c), x(d)], 'piedra2'); f.cara([x(c, azotea), x(d, azotea), x(d), x(c)], 'piedra')
    })
    f.cara(L.pl(u0 + 0.4, u1 - 0.4, V0 + 0.4, V1 - 0.4).map(([x, z]) => [x, azotea, z]), 'azotea')
    // Núcleo de elevadores, saliente por atrás.
    const n0 = u0 + w * 0.32, n1 = u0 + w * 0.68
    caja(n0, n1, V1 - 3, V1 + 1.9, TERRAZA - 0.2, tope - 2.4, 'piedra', 'azotea')
    // Cuña de vidrio del vestíbulo.
    const e = lobby > 0 ? u1 : u0, h = TERRAZA + 6.2, t0 = u0 + w / 2, s = 0.1 * lobby
    const cuña = (d, y, panel, k) => { const c = [L.at(t0 + d * lobby, TERRAZA, V0 - k), L.at(e, TERRAZA, V0 - k), L.at(e, y, V0 - k)]; f.cara(lobby > 0 ? c : c.reverse(), panel) }
    cuña(0, h + 0.6, 'sombra', 0.06); cuña(1.5, h, 'vidrio', 0.12)
    const lado = [L.at(e + s, TERRAZA, V0), L.at(e + s, TERRAZA, V1), L.at(e + s, TERRAZA + 3.4, V1), L.at(e + s, h, V0)]; f.cara(lobby > 0 ? lado : lado.reverse(), 'vidrio')
    const lejos = (t, k, piso, frente) => { const x = frente ? (lobby > 0 ? t - w / 2 : w / 2 - t) : 20; return x + k < 0 || 14 + piso * PISO > TERRAZA + 1 + 6.2 * (x + k) / (w / 2) }
    const anchos = [0.8, 0.8, 1.5, 1.5, 1.5, 2.3, 2.3, 3.1], angostos = [0.7, 0.7, 0.7, 1.4, 1.4, 2.3]
    fachada([u0, V0], [u1, V0], pisos, { anchos, libre: (t, k, p) => lejos(t, k, p, true) })
    fachada([u1, V1], [u0, V1], pisos, { anchos, libre: (t, k) => Math.abs(t - w / 2) > w * 0.18 + k + 0.2, balcones: 0.08 })
    fachada([u1, V0], [u1, V1], pisos, { anchos: angostos, balcones: 0.05, libre: (t, k, p) => lobby < 0 || p > 1 })
    fachada([u0, V1], [u0, V0], pisos, { anchos: angostos, balcones: 0.05, libre: (t, k, p) => lobby > 0 || p > 1 })
  }
  torre(-66.5, -27.5, 104.9, 25, 1)
  torre(10.5, 49.5, 92, 21, -1)

  // Basamento comercial: planta baja remetida, segundo nivel corrido y terraza con barandal de vidrio.
  caja(-70, 69, -13.4, 16.4, -1, 5.3, 'piedra', null)
  caja(-70, 69, -16.2, 16.4, 5.3, TERRAZA, 'piedra2', 'azotea')
  const g0 = L.pt(-70, -13.4), g1 = L.pt(69, -13.4), s0 = L.pt(-70, -16.2), s1 = L.pt(69, -16.2), bahias = detalle ? 26 : 9
  for (let i = 0; i < bahias; i++) vano(f, g0, g1, 139 * (i + 0.5) / bahias, 0.2, 139 / bahias * 0.74, 4.5, 'vidrio', { tinte: 0.7 + 0.5 * r() })
  vano(f, s0, s1, 69.5, 6.7, 127, 3, 'sombra', { s: 0.06 })
  if (detalle) for (let i = 0; i < 30; i++) vano(f, s0, s1, 8 + 4.24 * (i + 0.02) + 0.2, 6.9, 3.3, 2.3, 'ventana', { s: 0.12, tinte: 0.8 + 0.5 * r() })
  for (const [a, b] of [[[-70, -16], [69, -16]], [[69, -16], [69, 16]], [[-70, 16], [-70, -16]]]) {
    const A = L.at(a[0], TERRAZA, a[1]), B = L.at(b[0], TERRAZA, b[1]), up = ([x, , z]) => [x, TERRAZA + 1.1, z]
    f.cara([A, B, up(B), up(A)], 'vidrio-claro'); f.cara([B, A, up(A), up(B)], 'vidrio-claro')
  }
  // Alberca, tarima y pabellón de techo volado entre las dos torres.
  caja(-24, 8, -12, 11.5, TERRAZA, TERRAZA + 0.35, 'madera'); caja(-19.8, -1, -10, -1.8, TERRAZA + 0.3, TERRAZA + 0.42, 'vidrio-claro')
  caja(-18.5, 5.5, 6.5, 11, TERRAZA + 0.3, TERRAZA + 3.6, 'vidrio')
  const techo = [[-20, 2.6, 4.6], [7, 2.6, 4.6], [7, 11.5, 3.6], [-20, 11.5, 3.6]].map(([u, v, y]) => [u, v, TERRAZA + y]), capa = (h) => techo.map(([u, v, y]) => L.at(u, y + h, v))
  f.cara(capa(0.5), 'azotea'); f.cara(capa(0).reverse(), 'madera'); techo.forEach((_, i) => { const j = (i + 1) % 4, a = capa(0), b = capa(0.5); f.cara([a[i], a[j], b[j], b[i]], 'piedra') })
  return f
}
