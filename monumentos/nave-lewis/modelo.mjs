// SPDX-License-Identifier: GPL-3.0-or-later
// Antiguo molino Lewis de la Fundidora: nave larga con techo escalonado, portales de vidrio y domo plateado al norte.
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar, perfil } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#a56c50'], oxido: [1, '#5b4b42'], vidrio: [2, '#36434a'], acero: [3, '#8a969d'], metal: [4, '#aeb6bc'], ventana: [5, '#3f4b52'], concreto: [6, '#a89f92'], 'oxido-claro': [7, '#835f4c'] }
export const ficha = {
  name: 'Nave Lewis', center: [-100.28472, 25.67959], height_m: 20, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', estimada: true, quita: [[-0.4, 0.1, 20], [-75, 38, 24], [70, -36, 24], [5.1, 44.7, 11], [-1.4, 26.8, 6]], vista: { zoom: 17.2, rumbo: 222, inclinacion: 62 } },
}
// Ejes propios: u a lo largo de la nave (hacia el oriente), v a lo ancho (hacia el norte).
const G = 18.1, C = Math.cos(G * Math.PI / 180), S = Math.sin(G * Math.PI / 180)
const EJE = 2, SEMI = 12, U0 = -125, U1 = 118.8 // eje y medio ancho de la nave central; extremos

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(0, 0, G), M = lugar(0, 0, G + 90), r = azar(1956) // M: perfiles que corren a lo largo de u
  const largo = (pts, u0, u1, k, canto) => perfil(f, M, pts.map(([v, y]) => [-v, y]), u0, u1, k, canto)
  const bloque = (u0, u1, v0, v1, y0, y1, k, techo) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, k, techo)
  /** Lugar cuyo frente es el muro que va de a hasta b, de izquierda a derecha de quien lo mira. */
  const frente = ([au, av], [bu, bv]) => { const l = Math.hypot(bu - au, bv - av), du = (bu - au) / l, dv = (bv - av) / l, u = (au + bu) / 2, v = (av + bv) / 2; return Object.assign(lugar(u * C + v * S, v * C - u * S, Math.atan2(du * S - dv * C, du * C + dv * S) * 180 / Math.PI), { l }) }
  const cuadro = (W, u0, u1, y0, y1, s, k, t = 1) => f.cara([W.at(u0, y0, -s), W.at(u1, y0, -s), W.at(u1, y1, -s), W.at(u0, y1, -s)], k, t)
  const barra = (W, a, b, g, s, k, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * g / 2, y = (b[0] - a[0]) / l * g / 2; f.cara([[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]].map(([p, q]) => W.at(p, q, -s)), k, t) }
  /** Muro de vidrio entre columnas de acero. */
  const vidriera = (W, y0, y1, tramo, col = 0.45, paneles = 3) => {
    const n = Math.max(1, Math.round(W.l / tramo)), t = W.l / n, h = W.l / 2
    if (!detalle) return cuadro(W, -h, h, y0, y1, 0.05, 'vidrio')
    for (let i = 0; i < n; i++) for (let j = 0; j < paneles; j++) cuadro(W, -h + t * (i + j / paneles), -h + t * (i + (j + 1) / paneles), y0, y1, 0.05, 'vidrio', 0.85 + 0.35 * r())
    if (col) for (let i = 0; i <= n; i++) f.prisma(W.pl(-h + i * t - col / 2, -h + i * t + col / 2, -0.45, 0), y0, y1, 'oxido')
  }
  /** Banda de celosía que corona los accesos. */
  const celosia = (W, y0, y1, s = 0.75) => {
    const h = W.l / 2; f.prisma(W.pl(-h, h, -s, 0), y0, y1, 'oxido')
    if (!detalle) return
    const n = Math.max(1, Math.round(W.l / 3.3)), t = W.l / n, k = 'oxido-claro', z = s + 0.05, m = (y0 + y1) / 2
    barra(W, [-h, y1 - 0.09], [h, y1 - 0.09], 0.18, z, k); barra(W, [-h, y0 + 0.09], [h, y0 + 0.09], 0.18, z, k)
    for (let i = 0; i < n; i++) { const x = -h + t * i, c = x + t / 2; barra(W, [x + 0.08, y0], [x + 0.08, y1], 0.16, z, k); barra(W, [c, y0], [c, y1], 0.14, z, k); barra(W, [x + 0.15, y0], [c, y1], 0.16, z + 0.02, k, 1.15); barra(W, [c, y1], [x + t - 0.15, y0], 0.16, z + 0.02, k, 1.15); barra(W, [x + t * 0.27, m], [x + t * 0.73, m], 0.12, z, k) }
  }

  // Nave central: tramos altos y bajos que se alternan, cada uno con su techo a dos aguas.
  const PASO = 23, ALTO = 13.5, tramo = (u0, u1, alero, vuelo) => {
    const [a, b, y] = [EJE - SEMI, EJE + SEMI, alero + 6], q = 0.5
    largo([[a, -1], [b, -1], [b, alero], [EJE, y], [a, alero]], u0, u1, 'oxido')
    for (const s of [-1, 1]) largo([[EJE, y], [EJE + s * (SEMI + vuelo), alero - vuelo * q], [EJE + s * (SEMI + vuelo), alero - vuelo * q + 0.25], [EJE, y + 0.25]], u0 - (alero > 12 ? 1.1 : 0), u1 + (alero > 12 ? 1.1 : 0), 'lamina', 'lamina')
    for (const s of [-1, 1]) {
      const W = s > 0 ? frente([u1, b], [u0, b]) : frente([u0, a], [u1, a])
      cuadro(W, -W.l / 2, W.l / 2, 8.6, 10, 0.12, 'acero'); if (detalle) vidriera(W, 10, alero - 0.3, 4.7, 0.22, 2); else cuadro(W, -W.l / 2, W.l / 2, 10, alero - 0.3, 0.06, 'vidrio')
    }
  }
  const alero = 13.75; let u = U0
  while (u < U1 - 1) { const a = Math.min(u + ALTO, U1); tramo(u, a, alero, 2); const b = Math.min(u + PASO, U1); if (b > a) tramo(a, b, 12, 1.4); u = b }
  // Hastiales: vidrio al centro, bajo el gran vuelo.
  for (const W of [frente([U0, EJE + SEMI - 1], [U0, EJE - SEMI + 1]), frente([U1, EJE - SEMI + 1], [U1, EJE + SEMI - 1])]) vidriera(W, 0, 9.5, 5.5)

  // Costado sur: nave baja y dos cuerpos anexos.
  largo([[-17.6, -1], [EJE - SEMI, -1], [EJE - SEMI, 8.6], [-17.6, 6.4]], U0, U1, 'oxido')
  largo([[-18.5, 6.1], [EJE - SEMI, 8.5], [EJE - SEMI, 8.75], [-18.5, 6.35]], U0 - 0.6, U1 + 0.6, 'lamina')
  for (const [a, b] of [[U0, 29], [87.4, 97]]) vidriera(frente([a, -17.6], [b, -17.6]), 0.6, 5.9, 7)
  for (const [a, b, v] of [[29.2, 87.3, -31.6], [97.2, 118.8, -36.2]]) {
    bloque(a, b, v, -16.9, -1, 7.6, 'concreto'); bloque(a - 0.2, b + 0.2, v - 0.2, -17.2, 7.6, 8.1, 'oxido', 'concreto')
    if (detalle) { vidriera(frente([a + 3, v], [b - 3, v]), 4.6, 6.4, 6, 0); for (let i = 0; i < (b - a) / 16; i++) bloque(a + 5 + i * 14, a + 9 + i * 14, v + 4, v + 7, 8.1, 9.6, 'acero') }
  }

  // Costado norte, al oriente: portal con techo de lámina sobre columnas en Y.
  largo([[17.3, -1], [14, -1], [14, 8.4], [17.3, 7.2]], 7, U1, 'oxido')
  largo([[14, 8.5], [21.4, 5.9], [21.4, 6.15], [14, 8.75]], 6.9, U1 + 0.8, 'lamina'); vidriera(frente([U1, 17.3], [7, 17.3]), 0, 6.9, 7, 0)
  const nc = detalle ? 16 : 8
  for (let i = 0; i <= nc; i++) {
    const c = 8.5 + (U1 - 9.5) * i / nc, p = (d, y, v) => L.at(c + d, y, v); f.tubo(p(0, -1, 20.4), p(0, 6.2, 20.4), 0.2, 'oxido', 4)
    if (detalle) { f.tubo(p(0, 0, 18.7), p(0, 6.8, 18.7), 0.16, 'oxido', 4); for (const d of [-1.7, 1.7]) f.tubo(p(0, 4.2, 20.4), p(d, 6.1, 20.4), 0.13, 'oxido', 3) }
  }
  // Caja de vidrio del vestíbulo y pabellón que lleva al domo.
  bloque(-24.5, 6.9, 13.9, 19.6, -1, 10.1, 'oxido', 'lamina'); bloque(-24.8, 7.4, 13.9, 20.2, 10.1, 10.45, 'oxido-claro', 'lamina')
  vidriera(frente([6.9, 19.6], [-24.5, 19.6]), 0, 9.8, 6.3); vidriera(frente([6.9, 14.2], [6.9, 19.4]), 0, 9.8, 6.3)
  const pab = [[-18.7, -1], [-1, -1], [-1, 5.2], [-9.85, 9.4], [-18.7, 5.2]]
  perfil(f, L, pab, 19, 27.6, 'oxido')
  for (const s of [-1, 1]) perfil(f, L, [[-9.85, 9.4], [-9.85 + s * 9.6, 4.85], [-9.85 + s * 9.6, 5.1], [-9.85, 9.65]], 19, 28.4, 'lamina')
  vidriera(frente([-1, 19.8], [-1, 27.4]), 0, 5, 3.8); vidriera(frente([-18.7, 27.4], [-18.7, 19.8]), 0, 5, 3.8)
  vidriera(frente([-1.4, 27.6], [-18.3, 27.6]), 0, 5, 5.6, 0.3)
  // Dos túneles de lámina, uno arriba del otro.
  for (const [c, y] of [[-5.9, 1.75], [-10.4, 6.6]]) {
    const n = detalle ? 14 : 7, R = 1.85, an = (v) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI; return L.at(c + R * Math.cos(t), y + R * Math.sin(t), v) }), A = an(27), B = an(37)
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.cara([A[j], A[i], B[i], B[j]], 'metal') }
    if (detalle) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const v = 28.5 + i * 1.3, W = s > 0 ? frente([c + R, v], [c + R, v + 1]) : frente([c - R, v + 1], [c - R, v]); cuadro(W, -W.l / 2, W.l / 2, y - 0.1, y + 0.65, 0.06, 'ventana') }
  }
  if (detalle) for (const v of [30, 33]) f.tubo(L.at(-10.4, -1, v), L.at(-10.4, 4.9, v), 0.2, 'oxido', 4)
  // Domo geodésico plateado.
  const filas = detalle ? 11 : 5, nd = detalle ? 26 : 13, R = 11.45, cy = 6.55, pd = (k, i) => { const a = (-38 + 128 * k / filas) * Math.PI / 180, t = (i + k / 2) / nd * 2 * Math.PI; return L.at(-8.95 + R * Math.cos(a) * Math.cos(t), cy + R * Math.sin(a), 44 + R * Math.cos(a) * Math.sin(t)) }
  for (let k = 0; k < filas; k++) for (let i = 0; i < nd; i++) {
    const sombra = k < filas * 0.42 ? 0.72 : 1, t = () => sombra * (0.9 + 0.2 * r())
    f.cara([pd(k, i), pd(k, i + 1), pd(k + 1, i)], 'metal', t()); if (k + 1 < filas) f.cara([pd(k, i + 1), pd(k + 1, i + 1), pd(k + 1, i)], 'metal', t())
  }

  // Costado norte, al poniente: galería de vidrio y accesos coronados con celosía.
  largo([[14, -1], [21.6, -1], [21.6, 7.7], [14, 8.5]], -91.6, -28.6, 'oxido'); largo([[14, 8.5], [22.4, 7.6], [22.4, 7.8], [14, 8.75]], -91.6, -28, 'acero')
  vidriera(frente([-28.6, 21.6], [-91.6, 21.6]), 0, 7.5, 6.3)
  for (const [a, b, c, d] of [[-117, -91.6, 14, 40.4], [-124, -117, 4, 22.7], [-130.8, -124, -11.7, 4]]) {
    bloque(a, b, c, d, -1, 10.3, 'oxido', 'concreto')
    for (const W of [frente([b, d], [a, d]), frente([a, d], [a, c])]) { vidriera(W, 0, 7.5, 6.3); celosia(W, 7.5, 10.6) }
  }
  const E = frente([-91.6, 22.2], [-91.6, 40.4]); vidriera(E, 0, 7.5, 6.3); celosia(E, 7.5, 10.6)
  if (detalle) for (const v of [21, 31]) bloque(-109, -101, v, v + 4, 10.3, 11.8, 'acero')
  // Esfera de cintas de acero frente al acceso.
  const ne = detalle ? 9 : 4, ns = detalle ? 14 : 8
  for (let i = 0; i < ne; i++) { const t = Math.PI * i / ne, q = (j) => { const a = 2 * Math.PI * j / ns; return L.at(-80 + 2.9 * Math.cos(a) * Math.cos(t), 2.9 + 2.9 * Math.sin(a), 32 + 2.9 * Math.cos(a) * Math.sin(t)) }; for (let j = 0; j < ns; j++) f.tubo(q(j), q(j + 1), 0.13, 'oxido-claro', 3) }
  return f
}
