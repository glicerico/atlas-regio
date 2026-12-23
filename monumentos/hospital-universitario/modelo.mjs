// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, figura, franja, lugar, solido, vano } from '../piezas.mjs'

export const PANELES = { muro: [0, '#e6d8b2'], 'muro-claro': [1, '#efe6cc'], ventana: [2, '#74868c'], sombra: [3, '#45423e'], 'muro-rosado': [4, '#d0a993'], azotea: [5, '#c3bbad'], 'metal-bronce': [6, '#5d4d3f'], concreto: [7, '#a59d92'] }
export const ficha = {
  name: 'Hospital Universitario Dr. José Eleuterio González', center: [-100.34962, 25.68875], height_m: 30.4, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['Hospital Universitario', 'Hospital Civil de Monterrey', 'HU'], estimada: true, quita: [[-54.1, 5.7, 6]], vista: { zoom: 17.5, rumbo: 338, inclinacion: 65 } },
}
const E0 = 54.2, N0 = -6 // centro del cuerpo histórico respecto al levantamiento
const NIVELES = [1.1, 4.6, 8.9, 12.6, 16.3, 19.9], ALTO = 23
const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
const planta = (pts) => { const q = P(pts.map(([e, n]) => [e - E0, n - N0])), a = pts.reduce((s, [x, y], i) => { const [c, d] = pts[(i + 1) % pts.length]; return s + x * d - c * y }, 0); return a < 0 ? q.reverse() : q }

export function construir(detalle) {
  const f = new Forma(PANELES)
  const pieza = (a, b, u0, u1, s, y0, y1, panel) => {
    const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, y, s) => [a[0] + d[0] * u - d[1] * s, y, a[1] + d[1] * u + d[0] * s]
    for (const c of [[q(u0, y0, s), q(u1, y0, s), q(u1, y1, s), q(u0, y1, s)], [q(u0, y1, s), q(u1, y1, s), q(u1, y1, 0), q(u0, y1, 0)], [q(u0, y0, 0), q(u0, y0, s), q(u0, y1, s), q(u0, y1, 0)], [q(u1, y0, s), q(u1, y0, 0), q(u1, y1, 0), q(u1, y1, s)]]) f.cara(c, panel)
  }
  const pretil = (a, b, y, h, panel) => {
    const l = largo(a, b), x = (b[1] - a[1]) / l * 0.35, z = -(b[0] - a[0]) / l * 0.35, q = (p, y, s) => [p[0] + x * s, y, p[1] + z * s]
    f.cara([q(a, y, 0), q(b, y, 0), q(b, y + h, 0), q(a, y + h, 0)], panel); f.cara([q(a, y + h, 0), q(b, y + h, 0), q(b, y + h, 1), q(a, y + h, 1)], panel); f.cara([q(b, y, 1), q(a, y, 1), q(a, y + h, 1), q(b, y + h, 1)], panel)
  }
  // Ala histórica: molduras cada dos niveles, pilastras y ventanas parejas; arcos en el piso principal de los lados largos.
  const ala = (pts, alto, y0) => {
    const q = planta(pts); solido(f, q, y0, alto, 'muro', 'azotea')
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], l = largo(a, b); if (l < 3) return
      if (detalle) { pieza(a, b, 0, l, 0.28, 2.9, 3.4, 'muro-claro'); pieza(a, b, 0, l, 0.28, 7.6, 8.1, 'muro-claro'); pieza(a, b, 0, l, 0.35, alto - 1.1, alto - 0.6, 'muro-claro') }
      else franja(f, a, b, 7.6, 7.6, 0.6, 'muro-claro', 0.1)
      if (l < 6) return
      const n = Math.max(1, Math.round((l - 1.5) / (detalle ? 3 : 6.5))), w = (l - 1.5) / n
      for (let k = 0; k < NIVELES.length; k++) { if (NIVELES[k] + 2 > alto) continue; for (let j = 0; j < n; j++) { const u = 0.75 + (j + 0.5) * w; if (detalle) vano(f, a, b, u, NIVELES[k], 1.5, k ? 1.95 : 1.2, 'ventana', { redondo: k === 1 && l > 20, s: 0.08 }) } }
      if (detalle) for (let j = 0; j <= n; j += 2) { const u = Math.min(Math.max(0.75 + j * w, 0.35), l - 0.35); pieza(a, b, u - 0.3, u + 0.3, 0.16, 8.1, alto - 1.1, 'muro-claro') }
      if (!detalle) for (let j = 0; j < n; j++) vano(f, a, b, 0.75 + (j + 0.5) * w, 8.9, 2, alto - 11, 'ventana', { s: 0.08 })
    })
    if (detalle) q.forEach((a, i) => pretil(a, q[(i + 1) % q.length], alto, 0.7, 'muro'))
    return q
  }
  // Cuatro alas en dos ejes cruzados; el terreno baja hacia el oriente.
  ala([[47.5, -13.1], [38.7, -12.1], [5, -30.2], [-3, -17.7], [25.2, -0.5], [8.6, 25.6], [20.8, 33.3], [37.6, 17.8], [41.1, 7.2], [49.6, 4.2]], ALTO, -2)
  ala([[60.4, -14.5], [70.1, -15.4], [95.8, -41.8], [107.6, -30.7], [86.5, -8.6], [108.6, 12.2], [97.4, 23.9], [72.5, 0.5], [63.9, 1.9]], ALTO, -5)
  ala([[49.6, 2], [53.4, 37.5], [68.7, 35.6], [63.9, 1.9]], 20.6, -2)
  centro(f, detalle, pieza)

  // Ampliaciones modernas al norte y al poniente, sencillas.
  const nuevo = (pts, alto, panel, filas) => {
    const q = planta(pts); solido(f, q, -2, alto, panel, 'azotea')
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = largo(a, b); if (detalle) pretil(a, b, alto, 0.8, panel); if (l < 9 || !filas) return
      if (panel === 'muro-rosado') vano(f, a, b, l / 2, -1, l, 3.6, 'concreto', { s: 0.05 })
      const n = Math.floor(l / (detalle ? 5.5 : 11)); for (let k = 0; k < filas; k++) for (let j = 0; j < n; j++) vano(f, a, b, l * (j + 0.5) / n, alto - 3 - k * 3.7, 3.4, 1.25, 'ventana', { s: 0.08 }) })
  }
  nuevo([[53.4, 37.5], [54.3, 45.2], [48.9, 45.8], [50.2, 58.5], [71.4, 55.9], [68.7, 35.6]], 9.2, 'muro', 2)
  nuevo([[-34.5, 36], [-31.8, 58.6], [18.1, 52.7], [16.2, 36.3], [4.2, 37.8], [3.1, 28.4], [9.9, 18], [7.2, -9.8], [-3.7, -16.6], [-1.5, -31], [-41, -37.5], [-38.2, -13.4], [-40, -12.3]], 11.8, 'muro', 2)
  nuevo([[-44.4, -37.1], [-47, -60.3], [-2.6, -65.3], [1.5, -29.8]].reverse(), 15.4, 'muro', 3)
  nuevo([[-56.6, 38.6], [-34.5, 36], [-40, -12.3], [-62.4, -9.7]], 21, 'muro', 4)
  nuevo([[-102.1, -5], [-104.4, -24.5], [-50.8, -30.8], [-48.6, -11.3]], 11.4, 'muro-rosado', 2)
  return f
}

/** Cuerpo central escalonado, con frente al sur, hacia la calzada Madero. */
function centro(f, detalle, pieza) {
  const L = lugar(53.8 - E0, -20.2 - N0, 6), pol = (m) => [...m, ...m.map(([u, v]) => [-u, v]).reverse()].map(([u, v]) => L.pt(u, v))
  const der = (pts, y0, y1, techo = 'azotea') => { const q = pol(pts); solido(f, q, y0, y1, 'muro', techo); if (detalle) q.forEach((a, i) => { const b = q[(i + 1) % q.length]; pieza(a, b, 0, largo(a, b), 0.12, y1 - 0.45, y1 - 0.15, 'muro-claro') }); return q }
  // Las mitades van del eje hacia la derecha, en sentido antihorario.
  der([[4.65, 0], [6.75, 1.9], [6.75, 8]], -3, 11.9); der([[2.7, 2.3], [2.7, 3.4], [6.9, 3.4], [6.9, 10]], 0, 19); 
  const torre = [[1.9, 5.6], [4.3, 5.6], [4.3, 6.2], [5.2, 6.2], [5.2, 7], [6, 7], [6, 8.1], [6.7, 8.1], [6.7, 9.5], [7.2, 9.5], [7.2, 22]]
  solido(f, pol(torre), 0, 29.6, 'muro', 'azotea'); f.prisma(L.pl(-1.9, 1.9, 4.9, 9), 11, 30.4, 'muro', 'azotea')
  const v = (u0, v0, u1, v1, t, y, w, h, panel, o) => vano(f, L.pt(u0, v0), L.pt(u1, v1), t, y, w, h, panel, o)
  const caja = (u0, u1, v0, v1, y0, y1, panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel)
  for (const s of [-1, 1]) {
    for (const u of [2.5, 3.65]) { // ranuras de vidrio de la torre
      v(-10, 5.6, 10, 5.6, 10 + s * u, 19.2, 0.75, 9.5, 'ventana', { s: 0.06 })
      if (detalle) for (const y of [21.6, 24.2, 26.8]) v(-10, 5.6, 10, 5.6, 10 + s * u, y, 0.75, 0.6, 'sombra', { s: 0.09 })
    }
    const [a, b] = s > 0 ? [L.pt(7.2, 9.5), L.pt(7.2, 22)] : [L.pt(-7.2, 22), L.pt(-7.2, 9.5)]
    for (const t of [2, 4.2, 8.3, 10.5]) vano(f, a, b, s > 0 ? t : 12.5 - t, 23.6, 0.8, 5, 'ventana', { s: 0.06 })
    v(-10, 3.4, 10, 3.4, 10 + s * 4.8, 12.9, 1.5, 1.95, 'ventana', { s: 0.06 }); v(-10, 3.4, 10, 3.4, 10 + s * 4.8, 16.2, 1.5, 1.8, 'ventana', { s: 0.06 })
    v(-10, 0, 10, 0, 10 + s * 3.2, 8.8, 1.5, 1.9, 'ventana', { s: 0.06 }); v(-10, 0, 10, 0, 10 + s * 0.68, 8.5, 1.1, 2.5, 'ventana', { redondo: true, s: 0.06 })
    if (detalle) { const [c, d] = s > 0 ? [[4.65, 0], [6.75, 1.9]] : [[-6.75, 1.9], [-4.65, 0]]; v(...c, ...d, 1.4, 8.8, 1.2, 1.9, 'ventana', { s: 0.06 }); v(...c, ...d, 1.4, 4.6, 1.2, 1.9, 'ventana', { s: 0.06 }) }
    for (const y of [12.9, 16.2]) v(-10, 2.3, 10, 2.3, 10 + s * 0.8, y, 1.4, 1.95, 'ventana', { s: 0.06 })
  }
  v(-10, 4.9, 10, 4.9, 10, 19.6, 1.5, 1.7, 'ventana', { s: 0.06 }); v(-10, 4.9, 10, 4.9, 10, 22.2, 1.5, 1.7, 'ventana', { s: 0.06 }); caja(-1, 1, 4.1, 4.9, 24, 25.7, 'muro-claro')
  // Puerta, escalones y nombre en letras lisas.
  v(-10, 0, 10, 0, 10, 0, 3.2, 5, 'sombra', { s: 0.05 }); caja(-3.6, 3.6, -2.2, 0, -3, 0.4, 'concreto'); caja(-4.4, 4.4, -3.4, -2.2, -3, 0, 'concreto')
  if (detalle) {
    caja(-2.1, -1.6, -0.35, 0, 0.4, 5.4, 'muro-claro'); caja(1.6, 2.1, -0.35, 0, 0.4, 5.4, 'muro-claro'); caja(-2.1, 2.1, -0.35, 0, 5.4, 5.9, 'muro-claro')
    ;[...'HOSPITAL UNIVERSITARIO'].forEach((c, i, t) => { if (c !== ' ') v(-10, 0, 10, 0, 10 + (i - (t.length - 1) / 2) * 0.38, 7, c === 'I' ? 0.1 : 0.26, 0.6, 'sombra', { s: 0.07 }) })
  }
  // Jardín del frente: estatua del doctor González sobre su pedestal.
  caja(-1.5, 1.5, -19.5, -16.5, -3, 0.3, 'concreto'); caja(-1, 1, -19, -17, 0.3, 3, 'concreto'); caja(-1.2, 1.2, -19.2, -16.8, 3, 3.3, 'concreto')
  if (detalle) figura(f, L.pt(0, -18), 3.3, 3, 'metal-bronce', Math.PI / 2, 0.75); else f.prisma(L.pl(-0.4, 0.4, -18.4, -17.6), 3.3, 6.3, 'metal-bronce')
}
