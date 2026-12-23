// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#bbb6a9'], lamina: [1, '#8f9699'], 'lamina-clara': [2, '#bcc2c3'], metal: [3, '#a9b2b6'], blanco: [4, '#e9e6dc'], vidrio: [5, '#31514e'], sombra: [6, '#42474a'], azotea: [7, '#cfcfc8'] }
export const ficha = {
  name: 'Auditorio Banamex', center: [-100.28078, 25.67761], height_m: 29, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Auditorio Citibanamex', 'Auditorio Coca-Cola', 'Auditorio Fundidora'], estimada: true, quita: [[0, 0, 40]], vista: { zoom: 17.4, rumbo: 248, inclinacion: 66 } },
}
const resta = (a, b) => a.map((v, i) => v - b[i]), medio = (p) => p[0].map((_, i) => p.reduce((s, q) => s + q[i], 0) / p.length)
/** Cara que siempre mira hacia el lado contrario de `centro`. */
function haz(f, p, centro, panel, tinte) {
  const [u, v, w] = [resta(p[1], p[0]), resta(p[2], p[0]), resta(medio(p), centro)]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  f.cara(n[0] * w[0] + n[1] * w[1] + n[2] * w[2] >= 0 ? p : [...p].reverse(), panel, tinte)
}
/** Sólido convexo entre dos caras iguales; `canto` puede dar un material por lado. */
function bloque(f, A, B, panel, canto = () => panel) {
  const c = medio([...A, ...B]); haz(f, A, c, panel); haz(f, B, c, panel)
  A.forEach((_, i) => { const j = (i + 1) % A.length; haz(f, [A[i], A[j], B[j], B[i]], c, canto(i)) })
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(8, -35, -9.5) // v apunta del escenario al acceso norte; la planta es un abanico simétrico
  const O = -7.6, R = 91.6, r = 79, A0 = 33.4 * Math.PI / 180, n = detalle ? 36 : 14
  const arc = (rad, y) => Array.from({ length: n + 1 }, (_, i) => { const a = A0 + (Math.PI - 2 * A0) * i / n; return L.at(rad * Math.cos(a), y, O + rad * Math.sin(a)) })
  const banda = (a, b, panel, tinte = () => 1) => { for (let i = 0; i < n; i++) f.cara([a[i], a[i + 1], b[i + 1], b[i]], panel, tinte(i)) }
  // Anillo bajo de malla metálica y tambor de la sala, con su remate más claro.
  banda(arc(R, -1), arc(R, 9), 'metal', (i) => 0.94 + 0.1 * (i % 2)); banda(arc(R, 9), arc(r, 11.8), 'lamina-clara')
  banda(arc(r, 11.5), arc(r, 19), 'lamina'); banda(arc(r + 0.5, 18.6), arc(r + 0.5, 21.4), 'metal', (i) => 1.1 + 0.06 * (i % 2)); banda(arc(r + 0.5, 21.4), arc(r - 0.4, 21.4), 'metal'); banda(arc(r, 18.6), arc(r + 0.5, 18.6), 'sombra')
  if (detalle) for (const [rad, y0, y1] of [[R + 0.12, 0, 9], [r + 0.6, 18.6, 21.4]]) { const a = arc(rad, y0), b = arc(rad, y1); for (let i = 0; i <= n; i++) f.tubo(a[i], b[i], 0.12, 'lamina', 3) }
  // Techo de la sala: abanico apenas abombado que baja hacia el escenario.
  const borde = [...arc(r - 0.4, 20.6), L.at(-20, 20, 1.3), L.at(20, 20, 1.3)], cima = L.at(0, 23, 46)
  borde.forEach((p, i) => f.cara([p, borde[(i + 1) % borde.length], cima], 'azotea'))
  for (const [a, b] of [[borde[n], borde[n + 1]], [borde[n + 2], borde[0]]]) f.cara([[a[0], 5, a[2]], [b[0], 5, b[2]], b, a], 'lamina')
  // Caja del escenario: blanca, con la armadura a la vista bajo la tapa.
  f.prisma(L.pl(-20, 20, -15, 14), -1, 26, 'blanco', 'azotea'); f.prisma(L.pl(-19, 19, -14, 13), 26, 28.2, 'sombra', null); f.prisma(L.pl(-20.4, 20.4, -15.4, 14.4), 28.2, 29, 'blanco', 'azotea')
  if (detalle) for (const [a, b, k] of [[[-20, -15], [20, -15], 12], [[20, -15], [20, 14], 9], [[20, 14], [-20, 14], 12], [[-20, 14], [-20, -15], 9]]) for (let i = 0; i < k; i++) {
    const q = (t, y) => L.at(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t); f.tubo(q(i / k, 26), q((i + 0.5) / k, 28.2), 0.16, 'blanco', 3); f.tubo(q((i + 0.5) / k, 28.2), q((i + 1) / k, 26), 0.16, 'blanco', 3)
  }
  for (const u of [-10, 9]) f.prisma(L.pl(u - 3, u + 3, -5, 1), 29 - 0.9, 28.95, 'metal', 'metal')
  // Los dos vestíbulos simétricos: L1 al oriente y L2 al poniente.
  for (const s of [1, -1]) {
    // t: del borde exterior hacia la sala; a: hacia afuera de la fachada.
    const q = (t, y, a) => L.at(s * (88.5 - 0.597 * t + 0.803 * a), y, 26.7 + 0.803 * t + 0.597 * a), dentro = q(14, 0, -30)
    const placa = (p, t0, t1, panel, canto) => bloque(f, p.map(([a, y]) => q(t0, y, a)), p.map(([a, y]) => q(t1, y, a)), panel, canto)
    const caja = (t0, t1, y0, y1, a0, a1, panel) => placa([[a0, y0], [a1, y0], [a1, y1], [a0, y1]], t0, t1, panel)
    const m = detalle ? 18 : 7, alto = (t) => 12 * Math.max(0, 1 - (1 - Math.min(t, 16) / 16) ** 2) ** 0.72 - (t > 16 ? (t - 16) * 0.06 : 0)
    const ts = Array.from({ length: m + 1 }, (_, i) => 19 * (i / m) ** 1.35), vuelo = (t) => 0.8 + 4.2 * t / 19, F = -67
    for (let i = 0; i < m; i++) {
      const [a, b] = [ts[i], ts[i + 1]], [ya, yb] = [alto(a) + 0.6, alto(b) + 0.6]
      haz(f, [q(a, ya, vuelo(a)), q(b, yb, vuelo(b)), q(b, yb, F), q(a, ya, F)], dentro, 'lamina-clara', i % 2 ? 1 : 0.95)
      haz(f, [q(a, ya, vuelo(a)), q(b, yb, vuelo(b)), q(b, yb - 0.6, vuelo(b)), q(a, ya - 0.6, vuelo(a))], dentro, 'blanco')
      haz(f, [q(a, ya - 0.6, vuelo(a)), q(b, yb - 0.6, vuelo(b)), q(b, yb - 0.6, 0), q(a, ya - 0.6, 0)], q(10, 40, 0), 'lamina', 0.75)
    }
    for (const [a, panel] of [[0, 'lamina'], [F, 'lamina']]) haz(f, [q(0, -1, a), q(19, -1, a), ...[...ts].reverse().map((t) => q(t, alto(t), a))], dentro, panel)
    caja(-0.7, 0.3, -1, 0.9, F, 1.4, 'blanco')
    if (detalle) for (let y = 1; y < 11.4; y += 0.8) { const t = ts.find((v) => alto(v) > y + 0.3) ?? 16, hasta = y < 4.4 ? 10.6 : 18; if (t < hasta) haz(f, [q(t, y, 0.12), q(hasta, y, 0.12), q(hasta, y + 0.22, 0.12), q(t, y + 0.22, 0.12)], dentro, 'lamina', 0.66) }
    // Puertas de vidrio junto al muro.
    haz(f, [q(10.8, 0, 0.2), q(18, 0, 0.2), q(18, 4.3, 0.2), q(10.8, 4.3, 0.2)], dentro, 'vidrio')
    if (detalle) { for (const t of [10.8, 13.2, 15.6, 18]) caja(t - 0.09, t + 0.09, 0, 4.3, 0.15, 0.4, 'blanco'); for (const y of [2.5, 4.3]) caja(10.8, 18, y - 0.09, y + 0.09, 0.15, 0.4, 'blanco') }
    // Muro de concreto en forma de proa; la punta lleva persianas entre dos cantos.
    placa([[-17, -1], [8, -1], [14, 17.6], [-17, 6.6]], 18, 22.3, 'concreto', (i) => i === 1 ? 'lamina' : 'concreto')
    const canto = (y) => 8 + 6 * (y + 1) / 18.6, k = detalle ? 26 : 0
    for (const [t0, t1] of [[18, 18.45], [21.85, 22.3]]) placa([[7.8, -1], [8.35, -1], [14.35, 17.6], [13.8, 17.5]], t0, t1, 'concreto')
    for (let i = 0; i < k; i++) { const y = -0.4 + i * 0.69; haz(f, [q(18.45, y, canto(y) + 0.12), q(21.85, y, canto(y) + 0.12), q(21.85, y + 0.4, canto(y + 0.4) + 0.12), q(18.45, y + 0.4, canto(y + 0.4) + 0.12)], dentro, 'lamina-clara', i > 22 ? 1.15 : 0.95) }
    // Segunda proa, más corta, que asoma sobre la bóveda.
    placa([[-24, 8], [-10.5, 8], [-7.5, 17.2], [-24, 9.4]], 13.6, 17, 'concreto', (i) => i === 1 ? 'lamina' : 'concreto')
    // Rótulo del muro y número del vestíbulo, en bloques sencillos (se leen desde la fachada).
    const rotulo = (a, y, w, h) => caja(17.8, 18.05, y, y + h, a, a + w, 'sombra')
    if (detalle) { for (let i = 0; i < 7; i++) rotulo(5.2 + i * 0.62, 11.4, 0.44, i % 3 ? 0.7 : 1); for (let i = 0; i < 9; i++) rotulo(5.4 + i * 0.34, 12.8, 0.22, 0.42); placa([[4.2, 7.6], [5, 7.6], [5.5, 11.2], [5, 11.2]], 17.8, 18.05, 'sombra') }
    else rotulo(5.2, 11.4, 4.2, 1)
    const x = (d) => s > 0 ? 5 + d : 8.2 - d, letra = (d0, d1, y0, y1) => caja(x(d0), x(d1), y0, y1, 0.1, 0.45, 'blanco') // de izquierda a derecha para quien mira la fachada
    letra(0, 0.4, 2.6, 4.6); letra(0.4, 1.3, 2.6, 3)
    if (s > 0) letra(2.2, 2.6, 2.6, 4.6); else for (const [a, b, c, d] of [[1.8, 3.2, 4.2, 4.6], [2.8, 3.2, 3.4, 4.2], [1.8, 3.2, 3.4, 3.8], [1.8, 2.2, 2.6, 3.4], [1.8, 3.2, 2.6, 3]]) letra(a, b, c, d)
  }
  // Acceso norte: volumen claro que vuela hacia el parque.
  const N = (p, u0, u1, panel, canto) => bloque(f, p.map(([v, y]) => L.at(u0, y, v)), p.map(([v, y]) => L.at(u1, y, v)), panel, canto)
  for (const [a, b] of [[-18.3, -17], [16.3, 17.6]]) N([[66, -1], [87.5, -1], [94.6, 17], [66, 14.6]], a, b, 'blanco')
  N([[66, 9], [84, 9], [93, 12.8], [94.6, 17], [66, 14.6]], -17, 16.3, 'blanco', (i) => i === 3 ? 'azotea' : 'blanco')
  f.prisma(L.pl(-17, 16.3, 80, 84.5), -1, 9.2, 'vidrio')
  if (detalle) { for (let i = 0; i <= 10; i++) { const u = -17 + 3.33 * i; f.tubo(L.at(u, 0, 84.6), L.at(u, 9, 84.6), 0.14, 'blanco', 4) } for (const y of [3, 6]) f.tubo(L.at(-17, y, 84.6), L.at(16.3, y, 84.6), 0.12, 'blanco', 4) }
  return f
}
