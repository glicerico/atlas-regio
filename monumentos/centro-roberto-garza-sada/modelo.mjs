// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b3b0aa'], concreto2: [1, '#bdbab4'], ventana: [2, '#4f6f7c'], vidrio: [3, '#5d7f8a'], sombra: [4, '#4c4b49'], azotea: [5, '#a19d95'], 'azotea-clara': [6, '#d6d3cb'] }
export const ficha = {
  name: 'Centro Roberto Garza Sada', center: [-100.42227, 25.66198], height_m: 32.4,
  height_source: 'https://arquitecturaviva.com/obras/centro-roberto-garza-sada-monterrey',
  visor: { categoria: 'Universidades', alias: ['Puerta de la Creación', 'CRGS UDEM'], quita: [[-32, -12.8, 17], [0, 0, 17], [32, 12.8, 17]], vista: { zoom: 17.5, rumbo: -8, inclinacion: 72 } },
}
const LARGO = 98.5, W = 26.7, H = 32.4, CORTE = 23.8, FIN = 0.765 * LARGO // el corte baja de una esquina hasta tocar el suelo

/** Parte del polígono convexo donde el eje `k` queda entre a y b. */
function recorte(p, k, a, b) {
  for (const [m, s] of [[a, 1], [b, -1]]) {
    const q = []
    p.forEach((c, i) => {
      const d = p[(i + 1) % p.length], x = (c[k] - m) * s, y = (d[k] - m) * s
      if (x >= 0) q.push(c)
      if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y); q.push([c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t]) }
    })
    p = q
  }
  return p
}
/** Muro plano convexo [[u, y]...] con ventanas remetidas [u0, u1, y0, y1]. */
function conHuecos(f, p, huecos, a3d, fondo, muro, vidrio) {
  const cara = (q, w, m, t) => q.length > 2 && f.cara(q.map(([u, y]) => a3d(u, y, w)), m, t), ys = [-99, ...new Set(huecos.flatMap((h) => [h[2], h[3]])), 99].sort((a, b) => a - b)
  for (let i = 0; i + 1 < ys.length; i++) {
    const banda = recorte(p, 1, ys[i], ys[i + 1]); let u = -999
    for (const [a, b] of huecos.filter((h) => h[2] <= ys[i] && h[3] >= ys[i + 1]).sort((a, b) => a[0] - b[0])) { cara(recorte(banda, 0, u, a), 0, muro); u = b }
    cara(recorte(banda, 0, u, 999), 0, muro)
  }
  for (const [a, b, c, d] of huecos) {
    cara([[a, c], [b, c], [b, d], [a, d]], fondo, vidrio)
    for (const [p0, p1] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) f.cara([a3d(...p0, 0), a3d(...p1, 0), a3d(...p1, fondo), a3d(...p0, fondo)], muro, 0.7)
  }
}

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-40.4, -30.9, -21.75)
  const alto = (u) => CORTE * (1 - u / FIN), borde = (u) => (u < LARGO / 2 ? 8 * u / (LARGO / 2) : 8 + 2 * (u - LARGO / 2) / (FIN - LARGO / 2))
  // El edificio es igual a sí mismo si se le da media vuelta: se construye una mitad y se repite.
  for (const vuelta of [false, true]) {
    const at = vuelta ? (u, y, v) => L.at(LARGO - u, y, W - v) : L.at
    const F = LARGO, tiras = [[0.69, vuelta ? 0.16 : 0.21], [0.53, vuelta ? 0.32 : 0.43], [0.365, vuelta ? 0.5 : 0.66], ...(vuelta ? [[0.2, 0.69]] : [])]
    conHuecos(f, [[0, CORTE], [FIN, 0], [F, 0], [F, H], [0, H]], tiras.map(([y, a]) => [a * F, 0.785 * F, y * H - 0.5, y * H + 0.5]), (u, y, w) => at(u, y, w), 0.6, 'concreto', 'ventana')
    f.cara([at(FIN, -3, 0), at(F, -3, 0), at(F, 0, 0), at(FIN, 0, 0)], 'concreto')
    if (detalle) for (const [y, a] of tiras) for (let u = a * F + 3.4; u < 0.785 * F - 1; u += 3.4) f.cara([at(u - 0.09, y * H - 0.5, 0.45), at(u + 0.09, y * H - 0.5, 0.45), at(u + 0.09, y * H + 0.5, 0.45), at(u - 0.09, y * H + 0.5, 0.45)], 'sombra')
    // Plafón liso junto al corte.
    const m = LARGO / 2
    f.cara([at(0, CORTE, 0), at(m, alto(m), borde(m)), at(m, alto(m), 0)], 'concreto', 0.85)
    f.cara([at(m, alto(m), 0), at(m, alto(m), borde(m)), at(FIN, 0, borde(FIN)), at(FIN, 0, 0)], 'concreto', 0.85)
    f.cara([at(FIN, -3, 0), at(FIN, 0, 0), at(FIN, 0, borde(FIN)), at(FIN, -3, borde(FIN))], 'concreto', 0.8)
    // Superficie reglada: una recta que gira a lo largo del edificio, en tablones escalonados.
    const n = detalle ? 52 : 18, U0 = LARGO - FIN, paso = detalle ? 0.4 : 0
    const arriba = (u, d = 0) => [u, alto(u) + d * 0.3, borde(u) + d], abajo = (u, d = 0) => (u < U0 ? [u, 0, (W - borde(FIN)) * u / U0 + d] : [u, alto(LARGO - u) + d, W - borde(LARGO - u)])
    for (let i = 0; i < n; i++) {
      const u0 = m * i / n, u1 = m * (i + 1) / n, a = arriba(u0), b = arriba(u1, paso), c = abajo(u1, paso), d = abajo(u0)
      f.cara([at(...a), at(...d), at(...c)], 'concreto2'); f.cara([at(...a), at(...c), at(...b)], 'concreto2')
      if (paso) f.cara([at(...b), at(...c), at(...abajo(u1)), at(...arriba(u1))], 'concreto2', 0.55)
      if (u1 <= U0 + 1) f.cara([at(d[0], -3, d[2]), at(c[0], -3, c[2]), at(...c), at(...d)], 'concreto2')
    }
    // Testero con portal alto que da a un patio interior.
    const p0 = W / 2 - 4, p1 = W / 2 + 4, PH = 24.7, D = 5.5
    const muro = (v0, v1, y0, y1) => f.cara([at(0, y0, v1), at(0, y0, v0), at(0, y1, v0), at(0, y1, v1)], 'concreto')
    muro(0, p0, -3, H); muro(p1, W, -3, H); muro(p0, p1, PH, H)
    f.cara([at(0, 0, p0), at(D, 0, p0), at(D, PH, p0), at(0, PH, p0)].reverse(), 'concreto', 0.75); f.cara([at(0, 0, p1), at(D, 0, p1), at(D, PH, p1), at(0, PH, p1)], 'concreto', 0.75)
    f.cara([at(0, PH, p0), at(D, PH, p0), at(D, PH, p1), at(0, PH, p1)], 'concreto', 0.6); f.cara([at(0, 0.05, p0), at(0, 0.05, p1), at(D, 0.05, p1), at(D, 0.05, p0)], 'azotea')
    for (const [y0, y1, q, x] of [[0, 4.6, 'vidrio', 0], [4.6, 5.6, 'concreto', 1.2], [5.6, 9.8, 'sombra', 0], [9.8, 10.8, 'concreto', 1.2], [10.8, 15.2, 'vidrio', 0], [15.2, 16.2, 'concreto', 1.2], [16.2, PH, 'sombra', 0]]) {
      f.cara([at(D - x, y0, p1), at(D - x, y0, p0), at(D - x, y1, p0), at(D - x, y1, p1)], q)
      if (x) f.cara([at(D - x, y1, p1), at(D - x, y1, p0), at(D, y1, p0), at(D, y1, p1)], q)
    }
    if (detalle) for (const v of [-2, 0, 2]) f.cara([at(D - 0.1, 0, W / 2 + v + 0.1), at(D - 0.1, 0, W / 2 + v - 0.1), at(D - 0.1, 4.6, W / 2 + v - 0.1), at(D - 0.1, 4.6, W / 2 + v + 0.1)], 'sombra')
  }
  // Azotea: pretil bajo, franjas claras en los extremos y tres patios abiertos.
  const Y = H - 0.7, techo = (u0, u1, v0, v1, q) => f.cara([L.at(u0, Y, v0), L.at(u1, Y, v0), L.at(u1, Y, v1), L.at(u0, Y, v1)], q)
  const e = 0.6, C = [[10, 18.3, e, 17], [35.2, 63.3, 9.6, 17.1], [LARGO - 18.3, LARGO - 10, W - 17, W - e]]
  const cortes = [e, 10, 18.3, 19, 35.2, 63.3, LARGO - 19, LARGO - 18.3, LARGO - 10, LARGO - e]
  for (let i = 0; i + 1 < cortes.length; i++) {
    const [a, b] = [cortes[i], cortes[i + 1]], q = b <= 19 || a >= LARGO - 19 ? 'azotea-clara' : 'azotea', h = C.find((c) => c[0] <= a && c[1] >= b)
    if (!h) techo(a, b, e, W - e, q)
    else { if (h[2] > e) techo(a, b, e, h[2], q); if (h[3] < W - e) techo(a, b, h[3], W - e, q) }
  }
  for (const [u0, u1, v0, v1] of [[0, LARGO, 0, e], [0, LARGO, W - e, W], [0, e, e, W - e], [LARGO - e, LARGO, e, W - e]]) f.cara([L.at(u0, H, v0), L.at(u1, H, v0), L.at(u1, H, v1), L.at(u0, H, v1)], 'concreto', 1.1)
  for (const q of [[[e, e], [LARGO - e, e]], [[LARGO - e, e], [LARGO - e, W - e]], [[LARGO - e, W - e], [e, W - e]], [[e, W - e], [e, e]]]) { const [[a, b], [c, d]] = q; f.cara([L.at(c, Y, d), L.at(a, Y, b), L.at(a, H, b), L.at(c, H, d)], 'concreto', 0.8) }
  C.forEach(([u0, u1, v0, v1], i) => {
    const y0 = i === 1 ? 14 : 21.5, centro = i === 1, lados = [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]]
    f.cara([L.at(u0, y0, v0), L.at(u1, y0, v0), L.at(u1, y0, v1), L.at(u0, y0, v1)], 'azotea', 0.8)
    lados.forEach(([a, b, c, d], k) => {
      const largo = k % 2 === (centro ? 0 : 1) // vidrio en los dos lados largos
      for (const [p, q, t] of largo ? [[y0, y0 + 1, 'concreto'], [y0 + 1, Y - 1.6, 'vidrio'], [Y - 1.6, Y, 'concreto']] : [[y0, Y, 'concreto']]) f.cara([L.at(c, p, d), L.at(a, p, b), L.at(a, q, b), L.at(c, q, d)], t, 0.9)
    })
  })
  // Puente de vidrio que cruza el patio central.
  f.cara([L.at(44, H - 2.2, 9.6), L.at(52, H - 2.2, 9.6), L.at(52, H - 2.2, 13), L.at(44, H - 2.2, 13)], 'azotea-clara')
  f.cara([L.at(44, H - 6, 13), L.at(44, H - 2.2, 13), L.at(52, H - 2.2, 13), L.at(52, H - 6, 13)], 'vidrio')
  return f
}
