// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#4b4d51'], vidrio: [1, '#43515a'], blanco: [2, '#e4e4e1'], 'vidrio-claro': [3, '#8c9ca1'], metal: [4, '#828587'], 'muro-rojo': [5, '#a81f3a'], azotea: [6, '#c3bfb6'], sombra: [7, '#2b2d31'] }
export const ficha = {
  // No viene en los datos del mapa: pie medido con la foto aérea y el modelo de alturas. Altura: 25 pisos contados en foto más el remate.
  name: 'Torre Connexity', center: [-100.303556, 25.629983], height_m: 95, height_source: ESTIMADA,
  visor: {
    categoria: 'Torres', alias: ['Connexity', 'Condominio Connexity'], lista: false, estimada: true, iluminado: false,
    quita: [[0, 0, 11], [-4.5, -11, 9], [4.5, 11, 9], [-18.5, -3, 9], [-12, 13, 10], [-2.5, 25, 8]],
    vista: { zoom: 17, rumbo: 285, inclinacion: 66 },
  },
}

const lados = (L, u0, u1, v0, v1) => { const p = L.pl(u0, u1, v0, v1); return p.map((a, i) => [a, p[(i + 1) % 4]]) }
/** Rectángulo sobre el muro [a, b], de t0 a t1 metros y de y0 a y1, salido `s` metros. */
function paño(f, [a, b], t0, t1, y0, y1, panel, s = 0.08, tinte = 1) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, q = (t, y) => [a[0] + x * t - z * s, y, a[1] + z * t + x * s]
  f.cara([q(t0, y0), q(t1, y0), q(t1, y1), q(t0, y1)], panel, tinte)
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(2612), L = lugar(0, 0, -68), p = (...q) => q.map(([u, v]) => L.pt(u, v))
  const caja = (u0, u1, v0, v1, y0, y1, m, techo = 'azotea') => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, m, techo)
  const ZOCALO = 6, MALLA = 18, LOSAS = 34, T = 86, H = 95, n = 15, PISO = (T - LOSAS) / n

  // Cuerpo: malla de estacionamiento, muro cortina de oficinas y departamentos; la esquina norte va achaflanada.
  const planta = p([-20.4, -11], [17.4, -11], [20.6, -7.6], [20.6, 4], [-20.4, 4]), orden = Math.sign(planta.reduce((s, [x, z], i) => { const [a, b] = planta[(i + 1) % 5]; return s + x * b - a * z }, 0)), ref = L.pl(0, 1, 0, 1)
  const gira = Math.sign(ref.reduce((s, [x, z], i) => { const [a, b] = ref[(i + 1) % 4]; return s + x * b - a * z }, 0)) === orden ? planta : [...planta].reverse()
  f.prisma(gira, -1, MALLA, 'metal', 'azotea'); f.prisma(gira, MALLA, T, 'vidrio', 'azotea')
  const [A, B, C, D] = planta, frente = [A, B], chaflan = [B, C], norte = [C, D], lf = 37.8, lc = Math.hypot(3.2, 3.4)

  // Vidrios de tono distinto por crujía, para que el frente no sea una sola lámina.
  for (let k = 0; k < n; k++) for (const [t, w] of detalle ? [[0, 4], [4, 4.6], [8.6, 3.2], [11.8, 3.6], [15.4, 4.4], [19.8, 5.8], [25.6, 5.6], [31.2, 6.6]] : k % 3 ? [] : [[8.6, 6.8], [25.6, 12.2]]) {
    if (k < 2 && t > 23) continue
    paño(f, frente, t, t + w - 0.15, LOSAS + k * PISO + 0.9, LOSAS + (k + 1) * PISO - 0.3, r() < 0.22 ? 'vidrio-claro' : r() < 0.35 ? 'sombra' : 'vidrio', 0.05, 0.75 + r() * 0.4)
  }
  // Una losa blanca volada por piso, con barandal; las dos primeras se cortan en la terraza roja.
  for (let k = 0; k <= n; k += detalle || k === n - 0 ? 1 : 2) {
    const y = LOSAS + k * PISO, corto = k < 2, s = 1.3, fin = corto ? 23.2 : lf + 0.4
    const canto = p([-20.4, -11 - s], [corto ? 2.8 : 17.9, -11 - s], ...(corto ? [[2.8, -11]] : [[21.6, -8.2], [20.6, -7.6], [17.4, -11]]), [-20.4, -11])
    paño(f, frente, 0, fin, y - 0.4, y + 0.08, 'blanco', s); if (!detalle) continue
    paño(f, frente, 0, fin, y + 0.08, y + 1.05, 'vidrio-claro', s - 0.08, 0.62)
    if (!corto) { const m = p([17.9, -11 - s], [21.6, -8.2]), l = Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]); paño(f, m, 0, l, y - 0.4, y + 0.08, 'blanco', 0); paño(f, m, 0, l, y + 0.08, y + 1.05, 'vidrio-claro', -0.08, 0.62) }
    for (const [h, t] of [[y - 0.4, 0.7], [y + 0.08, 1]]) { const c = h > y ? canto : [...canto].reverse(); for (let i = 1; i < c.length - 1; i++) { const t3 = [c[0], c[i], c[i + 1]].map(([x, z]) => [x, h, z]); f.cara(gira === planta ? t3 : [t3[0], t3[2], t3[1]], 'blanco', t) } }
  }
  for (const t of [11.6, 23.2]) paño(f, frente, t, t + 0.3, LOSAS, t > 20 ? LOSAS + 2 * PISO : T, 'blanco', t > 20 ? 1.3 : 0.12)

  // Terraza roja de doble altura en la esquina.
  const y1 = LOSAS + 2 * PISO - 0.4
  paño(f, frente, 23.5, lf, LOSAS + 0.1, y1, 'muro-rojo', 0.1, 0.55); paño(f, chaflan, 0, lc, LOSAS + 0.1, y1, 'muro-rojo', 0.1, 0.7); paño(f, frente, 24, lf, LOSAS + 0.1, LOSAS + 2.4, 'sombra', 0.14); caja(14.6, 16.2, -11.9, -11, LOSAS, y1, 'muro-rojo', 'muro-rojo')
  paño(f, frente, 23.2, lf + 0.4, LOSAS, LOSAS + 1, 'vidrio-claro', 0.5, 0.8)

  // Retícula clara del muro cortina y juntas de la malla.
  const pasos = detalle ? 9 : 3
  for (let k = 0; k <= pasos; k++) { const y = MALLA + (LOSAS - MALLA) * k / pasos; paño(f, frente, 0, lf, y - 0.08, y + 0.08, 'metal', 0.09); if (detalle) { paño(f, chaflan, 0, lc, y - 0.08, y + 0.08, 'metal', 0.09); paño(f, norte, 0, 2.6, y - 0.08, y + 0.08, 'metal', 0.09) } }
  for (let k = 0; k <= (detalle ? 14 : 5); k++) { const t = lf * k / (detalle ? 14 : 5); paño(f, frente, Math.max(t - 0.08, 0), t + 0.08, MALLA, LOSAS, 'metal', 0.09) }
  if (detalle) { for (const y of [9, 12, 15]) paño(f, frente, 0, lf, y - 0.12, y + 0.12, 'vidrio-claro', 0.06, 1.15); for (const t of [9.4, 18.9, 28.4]) paño(f, frente, t - 0.15, t + 0.15, ZOCALO, MALLA, 'vidrio-claro', 0.07, 1.15) }

  // Marco oscuro: hoja sur con ventana en el remate, muros de atrás y trabe blanca que los une.
  caja(-21.2, -20.3, -12.6, 5, -1, T, 'lamina', 'lamina'); caja(-21.2, -20.3, -12.6, 5, H - 3, H, 'lamina', 'lamina'); caja(-21.2, -20.3, -12.6, -8.6, T, H - 3, 'lamina', 'lamina'); caja(-21.2, -20.3, -5.4, 5, T, H - 3, 'lamina', 'lamina')
  caja(-20.3, -9.5, 3.8, 5, -1, H, 'lamina', 'lamina'); caja(7.5, 22.4, 3.8, 5, -1, H, 'lamina', 'lamina'); caja(-9.5, 7.5, 3.9, 5, -1, T + 0.6, 'lamina', 'lamina'); caja(20.5, 22.4, -4.8, 3.9, -1, H, 'lamina', 'lamina')
  caja(-9.5, 7.5, 4, 4.8, H - 0.8, H - 0.1, 'blanco', 'blanco'); caja(0.2, 1, 4, 4.8, T + 0.6, H - 0.8, 'blanco', 'blanco')
  // Penthouse retirado en la terraza.
  caja(-8, 13.5, -7.5, 1.5, T, T + 3.2, 'vidrio', 'blanco'); caja(-9, 7, -8.6, 2, T + 3.2, T + 3.5, 'blanco', 'blanco'); caja(-13, -8, -7, 1, T + 2.7, T + 3, 'lamina', 'lamina')
  if (detalle) for (const t of [2, 7, 13, 18]) paño(f, lados(L, -8, 13.5, -7.5, 1.5)[0], t, t + 1.6, T + 0.1, T + 3.1, 'blanco', 0.05)

  // Costado sur: columna de balcones con sus losas claras.
  const sur = lados(L, -21.2, 22.4, -12.6, 5)[3]
  paño(f, sur, 2.4, 11, LOSAS + 2, T - 1, 'vidrio', 0.08, 0.8)
  for (let k = 1; k < n; k += detalle ? 1 : 3) paño(f, sur, 2.4, 11, LOSAS + k * PISO - 0.15, LOSAS + k * PISO + 0.35, 'vidrio-claro', 0.3)
  // Núcleo trasero: sin fotos, muros lisos con bandas de ventanas.
  caja(-6, 14, 5, 13, -1, 88.5, 'lamina'); const atras = lados(L, -20.3, 22.4, -4, 5)[2]
  for (let k = 0; k < n; k += detalle ? 1 : 3) paño(f, atras, 29.5, 40, LOSAS + k * PISO + 0.8, LOSAS + k * PISO + 2.5, 'vidrio', 0.08)
  for (const t of [3, 14.5]) paño(f, lados(L, -6, 14, 5, 13)[2], t, t + 2.4, 38, 85, 'vidrio', 0.08)

  // Cuerpo poniente con alberca y torre baja del lado norte.
  caja(-21, 14, 5, 27.5, -1, 29, 'lamina'); caja(-20, -3, 14.5, 20.5, 29, 29.3, 'blanco', 'blanco'); caja(-18.8, -4.2, 15.4, 19.6, 29.3, 29.4, 'vidrio', 'vidrio')
  caja(22.4, 25.6, 0, 27.5, -1, 34.5, 'vidrio', 'azotea'); caja(25.6, 30, -3, 27.5, -1, 37, 'lamina', 'azotea'); caja(14, 22.4, 5, 27.5, -1, 34.5, 'lamina', 'azotea')
  const an = lados(L, 22.4, 25.6, 0, 27.5)[0]
  for (let y = 4; y < 34; y += detalle ? 3.4 : 6.8) paño(f, an, 0, 3.2, y, y + 0.2, 'metal', 0.06)
  for (const y of detalle ? [6, 12, 18, 24] : [12, 24]) paño(f, lados(L, -21, 14, 5, 27.5)[2], 2, 33, y, y + 1.4, 'sombra', 0.08)

  // Comercio a pie de avenida, con techos y pérgola blanca.
  caja(-21, 3, -20, -11, 0, 5.2, 'sombra', 'azotea'); caja(-22, 4, -21, -11, 5.2, ZOCALO + 0.4, 'lamina', 'azotea')
  for (let k = 0; k < (detalle ? 9 : 3); k++) { const u = -19 + k * (detalle ? 1.7 : 5); caja(u, u + (detalle ? 0.9 : 3), -19.5, -13, ZOCALO + 0.4, ZOCALO + 0.8, 'blanco', 'blanco') }
  for (const t of detalle ? [0, 6, 12, 18, 23] : [0, 23]) paño(f, lados(L, -21, 3, -20, -11)[0], t, t + 0.9, 0, 5.2, 'lamina', 0.3)
  caja(-26, -21.2, -12, 8, -1, 8, 'lamina', 'azotea')
  return f
}
