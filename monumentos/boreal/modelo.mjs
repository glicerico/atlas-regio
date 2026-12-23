// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#d6d0c4'], lamina: [1, '#54565a'], vidrio: [2, '#4d5a61'], blanco: [3, '#e6e4de'], 'muro-rojo': [4, '#b8402f'], madera: [5, '#a98a5c'], azotea: [6, '#cfccc4'], sombra: [7, '#33363a'] }
export const ficha = {
  // Los trazos del mapa salieron de una foto inclinada; los pies de las torres se midieron con el modelo de alturas y el relieve de las fachadas.
  name: 'Boreal', center: [-100.30284, 25.63066], height_m: 98, height_source: ESTIMADA,
  visor: {
    categoria: 'Torres', alias: ['Torres Boreal', 'Boreal Alfonso Reyes'], lista: false, estimada: true, iluminado: false,
    quita: [[-10, 10, 16], [-34, 17, 12], [-54, -20, 17], [-4, -53, 13], [9, -62, 10], [-17, -44, 11]],
    vista: { zoom: 16.6, rumbo: 280, inclinacion: 66 },
  },
}
const PISO = 3.65, G = -54

const lados = (L, u0, u1, v0, v1) => { const p = L.pl(u0, u1, v0, v1); return p.map((a, i) => [a, p[(i + 1) % 4]]) }
/** Rectángulo sobre el muro [a, b], de t0 a t1 metros y de y0 a y1, salido `s` metros. */
function paño(f, [a, b], t0, t1, y0, y1, panel, s = 0.08, tinte = 1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, y) => [a[0] + x * t - z * s, y, a[1] + z * t + x * s]
  f.cara([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], panel, tinte)
}

/** Torre de departamentos: marco claro, campo gris oscuro y tiras de ventanas; B es la azotea del estacionamiento y T el pretil. */
function torre(f, L, B, T, detalle) {
  const U = 18.3, V = 13.3, caja = (u0, u1, v0, v1, y0, y1, p, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  caja(-U, U, -V, V, B, T, 'lamina', 'azotea')
  const l = lados(L, -U, U, -V, V), W = 2 * U, n = Math.floor((T - 1.6 - B) / PISO), base = T - 1.6 - n * PISO, medio = T - 1.4 - 5 * PISO, bajo = B + 2 * PISO - 0.6
  for (const i of [0, 2]) {
    const m = l[i]
    // Tiras verticales de vidrio con un antepecho blanco por piso; dos franjas rojas.
    for (const [a, b, h] of [[1.7, 2.7, 1.5], [3.7, 8.9, 0.6], [10.8, 13.8, 1.5], [16.4, 20.4, 1.5], [21.9, 25.5, 0.6], [29.2, 33, 0.6], [33.8, 35.2, 1.5]]) {
      paño(f, m, a, b, base, T - 1.7, 'vidrio', 0.06)
      if (h > 1) { if (detalle) { const c = (b - a) / 3; for (let k = 0; k < n; k++) for (const t of b - a > 2 ? [a, a + 2 * c] : [a]) paño(f, m, t, t + (b - a > 2 ? c : b - a), base + k * PISO + 0.5, base + k * PISO + 2.6, 'blanco', 0.12) } else paño(f, m, a, a + (b - a) / 3, base, T - 2, 'blanco', 0.14) }
      else for (let k = 0; k < n; k += detalle ? 1 : 4) paño(f, m, a, b, base + k * PISO - 0.1, base + k * PISO + h, 'blanco', 0.3, 0.97)
    }
    for (const t of [9.2, 26.8]) paño(f, m, t, t + 0.8, B + 0.5, T - 1.6, 'muro-rojo', 0.22)
    if (detalle) for (const t of [15, 27.8]) for (let k = 0; k < n; k++) paño(f, m, t, t + 0.5, base + k * PISO + 0.5, base + k * PISO + 2.6, 'sombra', 0.05)
    // Marco: orillas, remate, banda alta con su parteluz y banda baja.
    const s = 0.7, borde = (t0, t1, y0, y1) => { if (!detalle) return paño(f, m, t0, t1, y0, y1, 'concreto', s); const [a, b] = m, d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / d, z = (b[1] - a[1]) / d, q = (t, w) => [a[0] + x * t - z * w, a[1] + z * t + x * w]; f.prisma([q(t0, s), q(t1, s), q(t1, -0.05), q(t0, -0.05)], y0, y1, 'concreto', 'concreto') }
    borde(0, 1.3, B, T); borde(W - 1.3, W, B, T); borde(1.3, W - 1.3, T - 1.6, T); borde(1.3, W - 1.3, medio, medio + 1); borde(1.3, W - 1.3, bajo, bajo + 0.8); borde(13.9, 15.5, medio + 1, T - 1.6)
  }
  // Costados claros con una columna ancha de ventanas y dos angostas.
  for (const i of [1, 3]) {
    const m = l[i]; paño(f, m, 0, 2 * V, B, T, 'concreto', 0.02)
    paño(f, m, 9.8, 13.8, B + 1, T - 5, 'vidrio', 0.08)
    if (detalle) for (let k = 0; k < n - 1; k++) paño(f, m, 9.8, 13.8, base + k * PISO - 0.2, base + k * PISO + 0.9, 'concreto', 0.14)
    for (const t of [6.2, 18.8]) if (detalle) for (let k = 0; k < n - 1; k++) paño(f, m, t, t + 1.1, base + k * PISO + 0.9, base + k * PISO + 2.4, 'sombra', 0.08); else paño(f, m, t, t + 0.7, B + 2, T - 5, 'sombra', 0.08)
  }
  // Azotea: pretil, patio de equipos hundido y su caja.
  caja(-U, U, V - 0.5, V, T, T + 0.3, 'concreto'); caja(-7, 6, -6, 6.5, T, T + 0.1, 'sombra'); caja(-2, 5.5, -5.5, 3, T, T + 1.9, 'lamina', 'azotea')
}

export function construir(detalle) {
  const f = new Forma(PANELES), N = lugar(-10, 10, G), S = lugar(-54, -20, G), B = 20
  const caja = (L, u0, u1, v0, v1, y0, y1, p, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  // Estacionamiento de siete niveles forrado de lámina gris; arriba, la terraza con alberca entre las torres.
  const cuerpos = [[N, -19, 19, -14, 13.5], [N, 19, 23.5, -9, 13.5], [N, -31.5, -19, 2, 32], [N, -19, 12, 13.5, 32], [S, -19.5, 18.6, -14, 14]]
  for (const [L, ...r] of cuerpos) caja(L, ...r, -1, r[0] === 19 ? B - 2 : B, 'lamina', 'azotea')
  for (const [L, ...r] of cuerpos.filter((c, i) => i !== 1)) for (const [m, l] of lados(L, ...r).map((m) => [m, Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1])])) {
    if (detalle) for (let t = 2.2, k = 0; t < l - 1; t += 2.6, k++) paño(f, m, t, t + 0.35, 2.5, B - 1.2 - (k % 3) * 2, 'sombra', 0.06)
    paño(f, m, 0, l, B - 1.4, B, 'concreto', 0.12)
  }
  // Marco claro del basamento hacia la avenida.
  for (const [L, u0, u1] of [[N, -19, 19], [S, -19.5, 18.6]]) { const m = lados(L, u0, u1, -14, 0)[0]; paño(f, m, 0, 1.5, 3, B, 'concreto', 0.14); paño(f, m, 0, u1 - u0, 3, 4.2, 'concreto', 0.14); if (detalle) for (let k = 0; k < 6; k++) paño(f, m, 4 + k * 5.6, 6 + k * 5.6, 4.6, B - 2, 'lamina', 0.05, 1.18) }
  caja(N, -14, 4, 20, 27, B, B + 0.15, 'vidrio', 'vidrio'); caja(N, -30, -22, 6, 14, B, B + 3.2, 'blanco', 'azotea')
  torre(f, N, B, 96.2, detalle); torre(f, S, B, 93.6, detalle)
  caja(N, -1, 4.5, -4.5, 2, 96.2, 98, 'lamina', 'azotea')

  // Edificio bajo hacia la avenida, de ocho niveles.
  const A = lugar(-4, -53, G), H = 29.5, a = lados(A, -11.5, 11.5, -25, 25), P0 = 4.4
  caja(A, -10.6, 10.6, -23.8, 24.6, -1, P0, 'lamina'); caja(A, -11.5, 11.5, -25, 25, P0, H, 'concreto', 'azotea')
  const pisos = 6, h = (H - 1.4 - P0 - 0.8) / pisos
  const vidriera = (m, t0, t1) => { paño(f, m, t0, t1, P0 + 0.8, H - 1.4, 'vidrio', 0.08); for (let k = 1; k < pisos; k++) if (detalle || k % 2) paño(f, m, t0, t1, P0 + 0.6 + k * h, P0 + 1.1 + k * h, 'lamina', 0.16); if (detalle) for (let t = t0 + 3.4; t < t1 - 1; t += 3.4) paño(f, m, t, t + 0.4, P0 + 0.8, H - 1.4, 'lamina', 0.14) }
  vidriera(a[1], 1.4, 48.6); vidriera(a[3], 6, 44); vidriera(a[2], 8, 15)
  paño(f, a[1], 32.5, 35.5, P0 + 0.8, H - 1.4, 'madera', 0.2)
  for (const [t0, t1] of [[24.5, 32], [36.5, 41]]) for (let k = 0; k < pisos; k++) paño(f, a[1], t0, t1, P0 + 0.7 + k * h, P0 + 1.2 + k * h, 'blanco', 0.5)
  // Cabecera: balcones hundidos a la izquierda y muro claro a la derecha.
  paño(f, a[0], 3, 17.5, P0 + 0.8, H - 1.4, 'sombra', 0.05)
  for (let k = 0; k < pisos; k++) for (const [t0, t1] of [[3, 6.6], [8.2, 13.6]]) { paño(f, a[0], t0, t1, P0 + 0.6 + k * h, P0 + 1 + k * h, 'concreto', 0.3); if (detalle) paño(f, a[0], t0, t1, P0 + 1 + k * h, P0 + 1.9 + k * h, 'vidrio', 0.28, 1.3) }
  paño(f, a[0], 6.6, 8.2, P0 + 0.8, H - 1.4, 'concreto', 0.32); paño(f, a[0], 13.6, 14.4, P0 + 0.8, H - 1.4, 'lamina', 0.2)
  caja(A, -9, 8, -23, -9, H, H + 0.1, 'lamina'); caja(A, -8, 4, -1, 21, H, H + 3.4, 'concreto', 'azotea'); caja(A, -8, 6, -9, -1, H + 2.9, H + 3.3, 'lamina')
  // Acceso con cubierta blanca entre este edificio y las torres.
  caja(A, 11.5, 27, 12, 27, 0, 4.6, 'blanco', 'azotea')
  return f
}
