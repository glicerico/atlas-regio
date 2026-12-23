// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, solido } from '../piezas.mjs'

export const PANELES = { ventana: [0, '#5d6872'], oscuro: [1, '#414954'], concreto: [2, '#b0a89b'], cantera: [3, '#d6c1a8'], 'vidrio-claro': [4, '#a8c1c4'], blanco: [5, '#e7e2d8'], aplanado: [6, '#bd8459'], azotea: [7, '#bab5aa'] }
export const ficha = {
  name: 'Los Arcángeles', center: [-100.34235, 25.66040], height_m: 127.7,
  height_source: 'https://www.skyscrapercenter.com/building/los-arcangeles-torre-iii/39673',
  visor: { nota: 'La altura es la de la Torre III, la más alta de las tres.', categoria: 'Torres', alias: ['Torres Los Arcángeles', 'Arcángeles Torre III'], lista: false, iluminado: false, quita: [[66, -47, 27], [8.5, 13.5, 25], [-68.5, 50.4, 25]], vista: { zoom: 16.8, rumbo: 48, inclinacion: 70 } },
}

export function construir(detalle) {
  const f = new Forma(PANELES)
  /** Muro de a hacia b en el sistema local L, con el edificio a la izquierda: t metros desde a, s metros hacia afuera. */
  const lado = (L, a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (t, y, s = 0) => L.at(a[0] + d[0] * t + d[1] * s, y, a[1] + d[1] * t - d[0] * s)
    return { l, q, cara: (t0, t1, y0, y1, s, panel, k = 1) => f.cara([q(t0, y0, s), q(t1, y0, s), q(t1, y1, s), q(t0, y1, s)], panel, k) }
  }
  const bloque = (L, u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  basamento(f, detalle)
  torreTres(f, lado, bloque, detalle); torreCuatro(f, lado, bloque, detalle); torreCinco(f, lado, bloque, detalle)
  return f
}

/** Plataformas de estacionamiento de las tres torres, sobre la ladera. */
function basamento(f) {
  for (const [p, y] of [[[[28, -35], [64, -86], [105, -57], [65, -9]], 5], [[[-26, 17], [17, -22], [44, 10], [-1, 49]], 5.5], [[[-102, 39], [-46, 22], [-34, 60], [-92, 80]], 7]]) solido(f, P(p), -8, y, 'concreto', 'azotea')
}

function torreTres(f, lado, bloque, detalle) {
  const L = lugar(64.5, -45.5, 54.8), B = 8.5, H = 3.5, N = 32, R = B + N * H, F = -8.5, paso = detalle ? 1 : 6, g = detalle ? 0.5 : 1.2
  const w = lado(L, [-18.2, F], [19.3, F]), y = (k) => B + k * H
  // Fachada surponiente: ventanas, balcones, un paño oscuro al centro, balcones y ventanas.
  w.cara(12.8 + 0.4, 25.7, B, R, 0, 'oscuro')
  for (const [t0, t1] of [[0.8, 5.8], [31.7, 36.7]]) for (let k = 0; k < N; k += paso) w.cara(t0, t1, y(k), y(Math.min(N, k + paso)), 0, 'ventana', 0.78 + 0.5 * ((k * 7 + t0 * 3) % 5) / 4)
  for (const [t0, t1] of [[7.2, 13.2], [25.7, 31.7]]) {
    w.cara(t0, t1, B, R, -1.8, 'oscuro', 0.75)
    for (const t of [t0, t1]) { const s = t === t0 ? [0, -1.8] : [-1.8, 0]; f.cara([w.q(t, B, s[0]), w.q(t, B, s[1]), w.q(t, R, s[1]), w.q(t, R, s[0])], 'oscuro', 0.9) }
    for (let k = 0; k < N; k += paso) {
      f.cara([w.q(t0, y(k), 0), w.q(t1, y(k), 0), w.q(t1, y(k), -1.8), w.q(t0, y(k), -1.8)], 'concreto', 0.8)
      if (k !== 16) w.cara(t0, t1, y(k) + g, y(k) + (detalle ? 1.45 : 3), 0.05, 'vidrio-claro')
    }
  }
  for (let k = 0; k <= N; k += paso) if (k === 17 && detalle) w.cara(13.2, 25.7, y(k), y(k) + g, 0.12, 'cantera'); else w.cara(0.8, 36.7, y(k), y(k) + g, 0.12, 'cantera')
  bloque(L, -18.3, -17.4, F - 0.35, F + 1, B, 126, 'cantera'); bloque(L, 18.5, 19.4, F - 0.35, F + 1, B, R + 0.8, 'cantera')
  bloque(L, -12.4, -11, F - 0.55, F + 1.2, B, 126, 'cantera')
  // Costados ciegos de concreto y azotea.
  const np = lado(L, [-18.2, 0], [-18.2, F]); np.cara(0, np.l, B, 126.6, 0, 'concreto')
  const so = lado(L, [19.3, F], [19.3, -1]); so.cara(0, so.l, B, R + 0.8, 0, 'concreto')
  bloque(L, -18.2, -17.2, F, 0, R, 126.6, 'concreto')
  f.cara(L.pl(-18.2, 19.3, F, 0).map(([x, z]) => [x, R, z]), 'azotea')
  // Muro alto de cantera que recorre la torre y asoma al suroriente; abajo deja una franja de ventanas.
  bloque(L, 6, 24.4, -1.2, 0.6, 50, 127.7, 'cantera'); bloque(L, 23.3, 24.4, -1.2, 0.6, 5, 50, 'cantera')
  const v = lado(L, [19.3, -0.9], [23.3, -0.9]); v.cara(0, v.l, B, 50, 0, 'oscuro', 0.9)
  for (let k = 0; k < 12; k += paso) v.cara(0, v.l, y(k), y(k) + g, 0.1, 'cantera')
  // Pérgola de la azotea, volada hacia el frente.
  const [p0, p1, q0, q1] = [-20.6, 9, F - 4.6, 0.6]
  for (const [a, b, c, d] of [[p0, p1, q0, q0 + 0.7], [p0, p1, q1 - 0.7, q1], [p0, p0 + 0.7, q0, q1], [p1 - 0.7, p1, q0, q1], [p0, p1, F - 0.4, F + 0.4]]) bloque(L, a, b, c, d, 125.4, 126.3, 'concreto')
  if (detalle) for (let i = 1; i < 24; i++) { const u = p0 + (p1 - p0) * i / 24; bloque(L, u - 0.15, u + 0.15, q0 + 0.7, F - 0.4, 125.6, 126.2, 'concreto') } else f.cara(L.pl(p0, p1, q0, F).map(([x, z]) => [x, 126, z]), 'concreto', 0.8)
  f.cara(L.pl(p0, p1, F, q1).map(([x, z]) => [x, 126.25, z]), 'azotea'); f.cara(L.pl(p0, p1, F, q1).reverse().map(([x, z]) => [x, 125.5, z]), 'concreto', 0.7)
  bloque(L, -9, 4, -5, -1.4, R, 125.4, 'oscuro')
  for (const u of [-2, 7.6]) bloque(L, u, u + 0.6, F + 0.3, F + 0.9, R, 125.4, 'cantera')
  // Espalda: cristal al norte, machón de cantera, paño oscuro y cristal.
  const zonas = [[[19.3, 8.4], [11, 8.4], 'ventana', 0.95], [[11, 8.4], [1.5, 8.4], 'oscuro', 0.85], [[-3.4, 0], [-18.2, 0], 'ventana', 0.95]]
  for (const [a, b, panel, k] of zonas) { const z = lado(L, a, b); z.cara(0, z.l, B, R, 0, panel, k); if (panel === 'ventana') for (let i = 0; i <= N; i += paso) z.cara(0, z.l, y(i), y(i) + g, 0.12, 'cantera') }
  bloque(L, -3.4, 1.5, 0, 9.4, B, 126.8, 'cantera')
  bloque(L, 19.3, 24, 0.6, 5, 5, R + 0.5, 'concreto', 'azotea'); bloque(L, 19.3, 24, 5, 8.4, 5, 62, 'concreto', 'azotea')
  { const z = lado(L, [19.3, 5], [19.3, 8.4]); z.cara(0, z.l, 62, R, 0, 'concreto') }
  f.cara(L.pl(1.5, 19.3, 0, 8.4).map(([x, z]) => [x, R, z]), 'azotea')
  // Ala baja del norponiente, hasta el piso 15, con charolas oscuras en los primeros pisos.
  bloque(L, -24.2, -18.2, -6.6, 1.2, 5, y(15) - 0.6, 'concreto', 'azotea')
  { const a = lado(L, [-23.6, -6.6], [-18.6, -6.6]); a.cara(0, a.l, B, y(15) - 1, 0.08, 'ventana'); for (let k = 0; k < 15; k += paso) a.cara(0, a.l, y(k), y(k) + g, 0.2, 'cantera') }
  for (let k = 0; k < 4; k += detalle ? 1 : 2) bloque(L, -25.6, -18.4, -8, -2, y(k) + 2.7, y(k) + 3.4, 'oscuro')
  // Cuerpo bajo del frente, con terraza, y bloque del suroriente.
  bloque(L, -12.4, 15.9, F - 3.4, F, B, y(5), 'ventana', 'azotea')
  { const a = lado(L, [-12.4, F - 3.4], [15.9, F - 3.4]); for (let k = 0; k <= 5; k += detalle ? 1 : 5) a.cara(0, a.l, y(k), y(k) + 0.55, 0.12, 'cantera'); for (const [t0, t1] of [[5, 9], [19, 23]]) a.cara(t0, t1, B, y(5), 0.06, 'oscuro'); a.cara(0, a.l, y(5) + 0.5, y(5) + 1.6, 0.05, 'vidrio-claro') }
  for (const u of [-12.4, 14.8]) bloque(L, u, u + 1.1, F - 3.8, F - 0.1, B, y(5) + 0.6, 'cantera')
  bloque(L, 19.4, 24.6, F, -1.3, 5, y(5) + 2.6, 'concreto', 'azotea')
  { const a = lado(L, [19.8, F], [24.2, F]); a.cara(0, a.l, B, y(5) + 1.8, 0.08, 'ventana'); for (let k = 0; k < 6; k += detalle ? 1 : 3) a.cara(0, a.l, y(k), y(k) + 0.5, 0.15, 'cantera') }
  // Vestíbulo remetido y su marquesina.
  bloque(L, -23, 23, F, 8, 4, B, 'oscuro', 'concreto'); bloque(L, -19, 24, -17.5, F, B - 0.9, B, 'concreto', 'azotea')
  for (const u of detalle ? [-17, -7, 3, 13, 22] : [-17, 22]) bloque(L, u, u + 0.7, -16.6, -15.9, 4, B - 0.9, 'concreto')
}

function torreCuatro(f, lado, bloque, detalle) {
  const L = lugar(7.5, 13, 42.1), B = 5, H = 3.55, N = 18, R = B + N * H, y = (k) => B + k * H, paso = detalle ? 1 : 6
  bloque(L, -12.6, 13, -11, 12, B, R, 'blanco', 'azotea')
  // Frente surponiente: dos tiras de balcones, machón café, ventanas y esquina con celosía oscura.
  bloque(L, -13.4, -12.6, -12.6, -9, B, R - H, 'aplanado'); bloque(L, -3.4, 3.6, -13.6, -6, B, R + 3.6, 'aplanado'); bloque(L, -13.4, -3.4, -12.6, -9, R - H, R - H + 1.2, 'aplanado')
  const w = lado(L, [-12.6, -11], [13, -11]); w.cara(0, 9.2, B, R - H, 0.05, 'oscuro')
  for (let k = 0; k < N - 1; k += paso) {
    const a = y(k), b = a + (detalle ? 0.4 : 1)
    for (const [u0, u1, v0] of [[-13.6, -9, -13.8], [-8.4, -3.4, -13.2]]) {
      if (detalle) bloque(L, u0, u1, v0, -11, a, b, 'blanco'); const r = lado(L, [u0, v0], [u1, v0]); r.cara(0, r.l, b, b + (detalle ? 1 : 1.6), -0.05, 'vidrio-claro'); if (!detalle) r.cara(0, r.l, a, b, 0, 'blanco')
    }
  }
  for (let k = 0; k < N; k += paso) w.cara(16.8, 20, y(k) + 0.6, y(k) + (detalle ? 2.9 : 5 * H), 0.08, 'ventana')
  bloque(L, 8.4, 13.9, -11.9, -7.4, B, R - 0.8, 'oscuro')
  for (let k = 0; k < (detalle ? N * 2 : 0); k++) bloque(L, 8, 14.3, -12.3, -7.4, B + 0.6 + k * H / 2, B + 0.85 + k * H / 2, 'oscuro')
  // Costado suroriente, blanco, con ventanas chicas, pares y un hueco de balcones.
  const s = lado(L, [13, -11], [13, 12]), cols = detalle ? [[5.4, 1, 1.7], [9, 1.3, 2.4], [11.2, 2.7, 2.4], [20.6, 0.9, 1.4]] : [[9, 4.6, 6]]
  s.cara(15.2, 18.4, B + 2, R - 2 * H, 0.05, 'oscuro')
  for (let k = 0; k < N; k += paso) {
    for (const [t, an, al] of cols) if (t < 9 || t > 20 || k < N - 2) s.cara(t, t + an, y(k) + 0.7, y(k) + 0.7 + al, 0.08, 'ventana', 0.9)
    if (detalle && k < N - 2) s.cara(15.2, 18.4, y(k), y(k) + 0.45, 0.12, 'blanco')
  }
  s.cara(7.3, 8, R - 3 * H, R - 0.8, 0.08, 'ventana')
  // Espaldas, sencillas.
  for (const [a, b] of [[[13, 12], [-12.6, 12]], [[-12.6, 12], [-12.6, -9]]]) { const z = lado(L, a, b), n = detalle ? 4 : 2; for (let k = 0; k < N; k += paso) for (let i = 0; i < n; i++) z.cara(z.l * (i + 0.28) / n, z.l * (i + 0.72) / n, y(k) + 0.8, y(k) + (detalle ? 2.4 : 5 * H), 0.06, 'ventana', 0.9) }
  // Remate: marquesinas claras, cuerpo alto del norte y cuarto de máquinas café.
  bloque(L, 3.6, 15.4, -14, -5.4, R, R + 0.6, 'blanco', 'azotea'); bloque(L, -15.6, -3.4, -15, -9.4, R + 1.4, R + 1.9, 'concreto', 'azotea')
  bloque(L, -1, 13, 0, 12, R, R + 2.2, 'blanco', 'azotea'); bloque(L, -8, 2, -5, 5, R, R + 6, 'aplanado', 'azotea')
}

function torreCinco(f, lado, bloque, detalle) {
  const L = lugar(-68, 49.5, 16.9), B = 6.5, H = 3.4, N = 18, R = B + N * H, y = (k) => B + k * H, paso = detalle ? 1 : 6
  bloque(L, -13, 0, -14, 6, B, R, 'aplanado', 'azotea'); bloque(L, 0, 11.4, -12.6, 5, B, R, 'blanco', 'azotea'); bloque(L, -9, 13, 5, 15, B, R - 1, 'blanco', 'azotea')
  bloque(L, 6.4, 11.8, 1.6, 6.2, B, R + 9, 'aplanado', 'azotea')
  const filas = (a, b, cols, n = N, k0 = 0) => { const z = lado(L, a, b); for (let k = k0; k < n; k += paso) for (const [t, an] of detalle ? cols : [[cols[0][0], cols.reduce((m, [t, an]) => Math.max(m, t + an), 0) - cols[0][0]]]) z.cara(t, t + an, y(k) + 0.9, y(k) + (detalle ? 2.35 : 5 * H), 0.07, 'ventana', 0.92) }
  filas([-13, -14], [0, -14], [[1.2, 2], [4.6, 3.8], [10.4, 1.2]]); filas([0, -12.6], [11.4, -12.6], [[1.6, 0.9], [3.2, 0.9], [6.6, 2.8]])
  filas([11.4, -12.6], [11.4, 1.6], [[1, 2.8], [6, 1.1], [8.6, 2.8]]); filas([13, 5], [13, 15], [[1.4, 1.2], [5, 2.6]], N - 1)
  filas([13, 15], [-9, 15], [[2, 2.4], [8, 2.4], [15, 2.4]], N - 1); filas([-13, 6], [-13, -14], [[2, 2.6], [8, 1.2], [14, 2.6]])
  if (detalle) for (let k = 0; k < 40; k++) { const z = lado(L, [6.4, 1.6], [11.8, 1.6]), t = lado(L, [11.8, 1.6], [11.8, 6.2]), h = R - 6 + k * 0.36; if (h < R + 8) for (const q of [z, t]) q.cara(0.8, q.l - 0.6, h, h + 0.16, 0.08, 'oscuro') }
  // Corona café, volada sobre un piso remetido en sombra, y tinaco.
  bloque(L, -11, 9.6, -11, 12, R, R + 2, 'oscuro'); bloque(L, -14, -3, -15, 8, R + 2, R + 5.2, 'aplanado', 'azotea'); bloque(L, -3, 12.4, -13.6, 13, R + 2, R + 5.2, 'aplanado', 'azotea')
  for (const [a, b] of [[[-14, -15], [-3, -15]], [[-3, -13.6], [12.4, -13.6]], [[12.4, -13.6], [12.4, 1]]]) { const z = lado(L, a, b); z.cara(1.4, z.l - 1.4, R + 3.1, R + 4.6, 0.06, 'ventana') }
  bloque(L, -6, 6.4, -5, 6, R + 5.2, R + 8.4, 'aplanado', 'azotea')
  bloque(L, -10, -1, -17, -14, 0, y(2), 'aplanado', 'azotea')
}
