// SPDX-License-Identifier: GPL-3.0-or-later
// Piezas de arquitectura que comparten los monumentos. Las plantas van en metros [este, norte] de la cuadrícula UTM.
const GAMA = -0.0099 // giro de la cuadrícula UTM 14 respecto al norte verdadero en Monterrey, en radianes
export const ESTIMADA = 'https://github.com/glicerico/atlas-regio#alturas-de-los-monumentos'

/** De [este, norte] UTM al plano [x, z] del modelo. */
export const P = (pts) => pts.map(([e, n]) => [e + n * GAMA, -(n - e * GAMA)])

/** Sistema local con frente hacia -v: u a la derecha de quien mira el frente, v hacia adentro; `g` gira a la derecha en grados. */
export function lugar(e0, n0, g) {
  const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180)
  const pt = (u, v) => P([[e0 + u * c + v * s, n0 + v * c - u * s]])[0]
  return {
    pt, at: (u, y, v) => { const [x, z] = pt(u, v); return [x, y, z] },
    pl: (u0, u1, v0, v1) => [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)],
  }
}

/** Tapa horizontal o inclinada de una planta cualquiera, también cóncava (recorte de orejas). */
export function tapa(f, planta, y, panel, tinte = 1) {
  const alto = (i) => (Array.isArray(y) ? y[i] : y), q = planta.map((_, i) => i)
  const cruz = (a, b, c) => -((planta[b][0] - planta[a][0]) * (planta[c][1] - planta[a][1]) - (planta[b][1] - planta[a][1]) * (planta[c][0] - planta[a][0]))
  while (q.length > 2) {
    const k = q.findIndex((b, i) => {
      const a = q[(i + q.length - 1) % q.length], c = q[(i + 1) % q.length]
      return cruz(a, b, c) > 0 && !q.some((p) => p !== a && p !== b && p !== c && cruz(a, b, p) >= 0 && cruz(b, c, p) >= 0 && cruz(c, a, p) >= 0)
    })
    const i = Math.max(k, 0), t = [q[(i + q.length - 1) % q.length], q[i], q[(i + 1) % q.length]]
    f.cara(t.map((j) => [planta[j][0], alto(j), planta[j][1]]), panel, tinte)
    q.splice(i, 1)
  }
}

/** Volumen macizo sobre una planta cualquiera; y1 puede variar por vértice. */
export function solido(f, planta, y0, y1, panel, techo = panel, tinte = 1) {
  f.prisma(planta, y0, y1, panel, null, tinte)
  if (techo) tapa(f, planta, y1, techo)
}

/** Superficie entre anillos del mismo número de puntos [x, y, z]. */
export function piel(f, anillos, panel, tinte = () => 1) {
  for (let k = 0; k + 1 < anillos.length; k++) {
    const a = anillos[k], b = anillos[k + 1], n = a.length
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.cara([a[i], a[j], b[j], b[i]], typeof panel === 'function' ? panel(k, i) : panel, tinte(k, i)) }
  }
}

/** Cuerpo de revolución: perfil [[radio, y]...] de abajo hacia arriba. */
export function torno(f, [x, z], perfil, lados, panel, giro = 0) {
  piel(f, perfil.map(([r, y]) => Array.from({ length: lados }, (_, i) => {
    const a = giro + i / lados * 2 * Math.PI; return [x + Math.max(r, 0.004) * Math.cos(a), y, z - Math.max(r, 0.004) * Math.sin(a)]
  })), panel)
}

/** Perfil [[u, y]...] convexo extruido entre v0 (frente) y v1. */
export function perfil(f, L, pts, v0, v1, panel, canto = panel) {
  const area = pts.reduce((s, [u, y], i) => { const [p, q] = pts[(i + 1) % pts.length]; return s + u * q - p * y }, 0)
  f.placa(area > 0 ? pts : [...pts].reverse(), v1 - v0, (u, y, w) => L.at(u, y, (v0 + v1) / 2 - w), panel, canto)
}

/** Cinta entre dos curvas del mismo número de puntos (arcos, bóvedas), extruida entre v0 y v1. */
export function cinta(f, L, dentro, fuera, v0, v1, panel, canto = panel) {
  for (let i = 0; i + 1 < dentro.length; i++) perfil(f, L, [dentro[i], fuera[i], fuera[i + 1], dentro[i + 1]], v0, v1, panel, canto)
}

export const arco = (cu, y, r, n = 10, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [cu + r * Math.cos(a), y + ry * Math.sin(a)] })
export const parabola = (cu, ancho, alto, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = 1 - 2 * i / n; return [cu + ancho / 2 * t, alto * (1 - t * t)] })

/** Ventana o puerta dibujada sobre el muro a→b, centrada a `t` metros de a. */
export function vano(f, a, b, t, y0, ancho, alto, panel, { redondo = false, s = 0.14, tinte = 1 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  const q = (u, y) => [a[0] + d[0] * u - d[1] * s, y, a[1] + d[1] * u + d[0] * s], r = ancho / 2, y1 = y0 + alto
  f.cara(redondo ? [q(t - r, y0), q(t + r, y0), ...arco(t, y1 - r, r, 8).map(([u, y]) => q(u, y))]
    : [q(t - r, y0), q(t + r, y0), q(t + r, y1), q(t - r, y1)], panel, tinte)
}
export function vanos(f, a, b, n, y0, ancho, alto, panel, o = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  for (let i = 0; i < n; i++) vano(f, a, b, l * (i + 0.5) / n, y0, ancho, alto, panel, o)
}

/** Franja recta sobre el muro a→b, de la altura ya en a a la yb en b. */
export function franja(f, a, b, ya, yb, g, panel, s = 0.2) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
  f.cara([[a[0] + x, ya, a[1] + z], [b[0] + x, yb, b[1] + z], [b[0] + x, yb + g, b[1] + z], [a[0] + x, ya + g, a[1] + z]], panel)
}

/** Figura humana esquemática para esculturas; mira hacia `rumbo` (radianes). */
export function figura(f, [x, z], y, h, panel, rumbo = 0, brazo = 0.8) {
  const c = Math.cos(rumbo), s = Math.sin(rumbo), q = (u, v, k) => [x + c * u - s * v, y + h * k, z + s * u + c * v]
  f.tubo(q(0, -0.07 * h, 0), q(0, -0.04 * h, 0.5), 0.05 * h, panel, 4); f.tubo(q(0, 0.07 * h, 0), q(0, 0.04 * h, 0.5), 0.05 * h, panel, 4)
  f.tubo(q(0, 0, 0.44), q(0, 0, 0.84), 0.1 * h, panel, 5); torno(f, [x, z], [[0.03 * h, y + 0.84 * h], [0.065 * h, y + 0.92 * h], [0, y + h]], 5, panel)
  f.tubo(q(0, -0.09 * h, 0.8), q(0.3 * h, -0.14 * h, brazo), 0.032 * h, panel, 4); f.tubo(q(0, 0.09 * h, 0.8), q(0.1 * h, 0.2 * h, 0.55), 0.032 * h, panel, 4)
}
export function caballo(f, [x, z], y, h, panel, rumbo = 0) {
  const c = Math.cos(rumbo), s = Math.sin(rumbo), q = (u, v, k) => [x + c * u - s * v, y + h * k, z + s * u + c * v]
  f.tubo(q(-0.4 * h, 0, 0.42), q(0.25 * h, 0, 0.62), 0.15 * h, panel, 6); f.tubo(q(0.2 * h, 0, 0.62), q(0.48 * h, 0, 0.95), 0.085 * h, panel, 5)
  f.tubo(q(0.45 * h, 0, 0.96), q(0.68 * h, 0, 0.84), 0.055 * h, panel, 4)
  for (const v of [-0.09, 0.09]) { f.tubo(q(-0.36 * h, v * h, 0.4), q(-0.42 * h, v * h, 0), 0.04 * h, panel, 4); f.tubo(q(0.24 * h, v * h, 0.55), q(0.52 * h, v * h, 0.42), 0.035 * h, panel, 4); f.tubo(q(0.52 * h, v * h, 0.42), q(0.46 * h, v * h, 0.2), 0.03 * h, panel, 4) }
}
