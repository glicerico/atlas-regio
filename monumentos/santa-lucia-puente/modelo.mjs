// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar } from '../piezas.mjs'

export const PANELES = { ladrillo: [0, '#a65a42'], 'ladrillo-piso': [1, '#9d6858'], piedra: [2, '#8f8d86'], acero: [3, '#b9b6ae'], lamina: [4, '#6d6660'], sombra: [5, '#3b3a3a'], oscuro: [6, '#26282a'] }
export const ficha = {
  name: 'Puente La Purísima', center: [-100.30613, 25.67106], height_m: 4.4, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', alias: ['Puente de la Purísima'], estimada: true, quita: [], vista: { zoom: 18.5, rumbo: 22, inclinacion: 62 } },
}

// u: a través de la calle Diego de Montemayor; v: a lo largo, hacia el nornoreste.
const L = lugar(0.25, -0.55, 35), LARGO = 17.6, H = 4.4, VANOS = 5, PASO = 2.66

export function construir(detalle) {
  const f = new Forma(PANELES)
  // Calzada empedrada, banquetas de ladrillo y juntas metálicas.
  f.prisma(L.pl(-5.2, 5.2, -LARGO / 2, LARGO / 2), -1, 0.12, 'piedra')
  for (const s of [-1, 1]) {
    f.prisma(L.pl(...[5.2 * s, 8 * s].sort((a, b) => a - b), -LARGO / 2, LARGO / 2), -1, 0.3, 'ladrillo-piso')
    f.prisma(L.pl(-5.2, 5.2, s * 8.55 - 0.25, s * 8.55 + 0.25), 0, 0.15, 'sombra')
    muro(f, s, detalle); toldo(f, s, detalle)
  }
  // Placa en el extremo sur del muro oriente.
  if (detalle) f.prisma(L.pl(7.86, 7.93, -8.1, -7.2), 1.5, 2.6, 'oscuro')
  return f
}

/** Muro de ladrillo con cinco ventanas cuadradas de marcos escalonados; `s` = 1 oriente, -1 poniente. */
function muro(f, s, detalle) {
  const caja = (w0, w1, v0, v1, y0, y1, panel = 'ladrillo') => f.prisma(L.pl(...[w0 * s, w1 * s].sort((a, b) => a - b), v0, v1), y0, y1, panel) // w: distancia al eje de la calle
  const A = 7.92, B = 8.82, luz = 0.68, y0 = 1.05, y1 = 2.45, m = LARGO / 2
  const c = (i) => (i - (VANOS - 1) / 2) * PASO
  if (!detalle) {
    caja(A, B, -m, m, -1, y0); caja(A, B, -m, m, y1, H)
    for (let i = 0; i <= VANOS; i++) caja(A, B, i ? c(i - 1) + luz : -m, i < VANOS ? c(i) - luz : m, y0, y1)
    return
  }
  // Núcleo delgado y dos capas por cara que se retiran en escalón alrededor de cada ventana.
  const capas = [[A + 0.3, B - 0.3, 0], [A + 0.15, A + 0.3, 0.26], [B - 0.3, B - 0.15, 0.26], [A, A + 0.15, 0.5], [B - 0.15, B, 0.5]]
  for (const [w0, w1, e] of capas) {
    const l = luz + e, a = y0 - e * 0.8, b = y1 + e * 0.8
    caja(w0, w1, -m, m, -1, a); caja(w0, w1, -m, m, b, H - 0.12)
    for (let i = 0; i <= VANOS; i++) caja(w0, w1, i ? c(i - 1) + l : -m, i < VANOS ? c(i) - l : m, a, b)
  }
  caja(A - 0.05, B + 0.05, -m - 0.05, m + 0.05, H - 0.12, H)
  for (const y of [0.35, 3.15]) { caja(A - 0.05, A, -m, m, y, y + 0.1); caja(B, B + 0.05, -m, m, y, y + 0.1) } // hiladas salientes
  for (const v of [-m, m]) for (const y of [0.8, 2.0, 3.15]) caja(A + 0.05, B - 0.05, v - 0.05, v + 0.05, y, y + 0.1)
}

/** Toldo de acero en voladizo: escalerillas y cruces, con lámina en los triángulos largos. */
function toldo(f, s, detalle) {
  const W0 = 7.92, W1 = 5.55, y = (w) => 3.45 + (W0 - w) * 0.1, p = (w, v, d = 0) => L.at(w * s, y(w) + d, v)
  const ini = -VANOS * PASO / 2
  const doble = (q, panel, d) => { f.cara(q.map(([w, v]) => p(w, v, d)), panel); f.cara([...q].reverse().map(([w, v]) => p(w, v, d - 0.03)), panel) }
  const orden = (q) => (s > 0 ? [...q].reverse() : q)
  for (let i = 0; i < VANOS; i++) {
    const a = ini + i * PASO + 0.2, b = a + PASO - 0.4, m = (a + b) / 2, k = (W0 + W1) / 2
    doble(orden([[W0, a], [k, m], [W0, b]]), 'lamina', -0.02); doble(orden([[W1, b], [k, m], [W1, a]]), 'lamina', -0.02)
    if (detalle) { f.tubo(p(W0, a), p(W1, b), 0.035, 'acero', 4); f.tubo(p(W0, b), p(W1, a), 0.035, 'acero', 4) }
  }
  for (let i = 0; i <= VANOS; i++) {
    const v = ini + i * PASO
    if (!detalle) { f.tubo(p(W0, v), p(W1, v), 0.12, 'acero', 3); continue }
    for (const d of [-0.2, 0, 0.2]) f.tubo(p(W0, v + d), p(W1, v + d), 0.035, 'acero', 4)
    for (let j = 0; j <= 5; j++) { const w = W0 + (W1 - W0) * j / 5; f.tubo(p(w, v - 0.2), p(w, v + 0.2), 0.03, 'acero', 4) }
    f.tubo(L.at(W0 * s, 2.95, v), p(W1 + 1.2, v, -0.04), 0.035, 'acero', 4) // ménsula
  }
  for (const w of [W0, W1]) f.tubo(p(w, ini - 0.2), p(w, -ini + 0.2), 0.05, 'acero', 4)
}
