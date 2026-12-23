// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { P, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#34506e'], 'vidrio-claro': [1, '#6d8b9c'], metal: [2, '#30353c'], concreto: [3, '#b3b1ac'], sombra: [4, '#1d2126'], azotea: [5, '#a9a69f'], acero: [6, '#bfbdb6'] }
const H = 189
export const ficha = {
  name: 'Santamaria Torre 6', center: [-100.37512, 25.66968], height_m: H,
  height_source: 'https://corporativosantamaria.mx/torre6/',
  visor: { categoria: 'Torres', alias: ['Torre 6 Santamaria', 'Santa María Torre 6'], lista: false, iluminado: false, quita: [[8, 6, 18]], vista: { zoom: 16.3, rumbo: 328, inclinacion: 68 } },
}
// Pisos de la ficha técnica: 8 a 15 de 3.2 m y 17 a 48 de 4 m; entre ellos, un piso abierto que se ve como ranura.
const U = 16.8, V = 17.15, ESQ = 1.9, VENT = 10.7, HONDO = 1.5, R0 = 48, R1 = 54, TECHO = 182.5, MURO = 188, PODIO = 40.2

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(6), L = lugar(0.5, -0.05, -5.8)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte)
  /** Cristal liso azul: tableros grandes con un tono apenas distinto. a y b pueden moverse hacia afuera al subir. */
  const cristal = (a, b, y0, y1, n, m, a1 = a, b1 = b, p = 'vidrio') => {
    if (!detalle) { n = Math.max(1, Math.round(n / 4)); m = 1 }
    const q = (t, k) => { const w = [0, 1].map((j) => { const x0 = a[j] + (b[j] - a[j]) * t, x1 = a1[j] + (b1[j] - a1[j]) * t; return x0 + (x1 - x0) * k }); return L.at(w[0], y0 + (y1 - y0) * k, w[1]) }
    for (let k = 0; k < n; k++) for (let i = 0; i < m; i++) f.cara([q(i / m, k / n), q((i + 1) / m, k / n), q((i + 1) / m, (k + 1) / n), q(i / m, (k + 1) / n)], p, 0.93 + 0.16 * r())
  }

  // Costados oriente y poniente: un solo paño plano, de la calle al remate.
  for (const s of [-1, 1]) {
    cristal([s * U, s * -V], [s * U, s * V], -4, MURO, 24, 5)
    pano([s * (U - 0.5), s * V], [s * (U - 0.5), s * -V], TECHO, MURO, 'metal'); f.cara(L.pl(Math.min(s * U, s * (U - 0.5)), Math.max(s * U, s * (U - 0.5)), -V, V).map(([x, z]) => [x, MURO, z]), 'acero')
  }
  // Frentes sur y norte.
  for (const s of [-1, 1]) {
    const w = (v) => s * v, de = (u) => -s * u // de izquierda a derecha de quien mira el frente
    const g = V - HONDO, i0 = [de(-U + ESQ), w(g)], i1 = [de(U - ESQ), w(g)]
    // Esquinas oscuras que enmarcan el frente completo.
    for (const e of [-1, 1]) caja(...(e < 0 ? [-U + 0.03, -U + ESQ] : [U - ESQ, U - 0.03]), ...(s < 0 ? [-V - 0.02, -V + HONDO] : [V - HONDO, V + 0.02]), -4, MURO, 'metal')
    cristal(i0, i1, -4, R0, 9, 5)
    // Ranura del piso 16: terraza techada con tres columnas.
    const [a, b] = s < 0 ? [-V + HONDO, -V + 7] : [V - 7, V - HONDO], piso = L.pl(-U + 0.3, U - 0.3, a, b)
    f.cara(piso.map(([x, z]) => [x, R0, z]), 'azotea'); f.cara([...piso].reverse().map(([x, z]) => [x, R1, z]), 'sombra')
    pano([de(-U + 0.3), w(V - 7)], [de(U - 0.3), w(V - 7)], R0, R1, 'sombra')
    pano(i0, i1, R0, R0 + 1.1, 'vidrio-claro'); pano(i1, i0, R0, R0 + 1.1, 'vidrio-claro')
    for (const u of [-7.8, 0, 7.8]) f.tubo(L.at(u, R0, w(g - 1)), L.at(u, R1, w(g - 1)), 0.65, 'concreto', detalle ? 8 : 4)
    // Arriba: cristal remetido junto a las esquinas y un cuerpo central que se inclina hacia afuera.
    for (const [x, y] of [[-U + ESQ, -VENT], [VENT, U - ESQ]]) cristal([de(x), w(g)], [de(y), w(g)], R1, MURO - 1.5, 8, 1)
    const v0 = V - 0.7, v1 = V + 4, c0 = [de(-VENT), w(v0)], c1 = [de(VENT), w(v0)], t0 = [de(-VENT), w(v1)], t1 = [de(VENT), w(v1)], k = (TECHO - R1) / (H - R1), m = (p, q) => [p[0], p[1] + (q[1] - p[1]) * k]
    cristal(c0, c1, R1, TECHO, 16, 4, m(c0, t0), m(c1, t1))
    cristal(m(c0, t0), m(c1, t1), TECHO, H, 1, 4, t0, t1, 'vidrio-claro')
    for (const [q, t, lado] of [[c0, t0, -1], [c1, t1, 1]]) {
      const atras = [q[0], w(g)], z = [L.at(q[0], R1, q[1]), L.at(atras[0], R1, atras[1]), L.at(atras[0], H, atras[1]), L.at(t[0], H, t[1])]
      f.cara(lado < 0 ? [z[1], z[0], z[3], z[2]] : z, 'sombra', 1.6)
    }
    f.cara([L.at(...de3(c0, R1)), L.at(...de3([c0[0], w(g)], R1)), L.at(...de3([c1[0], w(g)], R1)), L.at(...de3(c1, R1))], 'sombra')
    pano([de(VENT), w(g)], [de(-VENT), w(g)], TECHO, H, 'metal') // reverso del remate, visto desde la azotea
    f.cara([L.at(...de3(t0, H)), L.at(...de3(t1, H)), L.at(...de3([c1[0], w(g)], H)), L.at(...de3([c0[0], w(g)], H))], 'acero')
  }
  // Azotea hundida con cuarto de máquinas y marco de vigas claras.
  caja(-U + 0.4, U - 0.4, -V + HONDO, V - HONDO, TECHO - 1, TECHO, 'sombra', 'azotea')
  caja(-6, 7, -6, 6, TECHO, TECHO + 3.6, 'concreto', 'azotea')
  const g = V - HONDO, viga = (u0, u1, v0, v1) => caja(u0, u1, v0, v1, MURO - 1.1, MURO - 0.2, 'acero')
  for (const u of detalle ? [-10.7, -3.6, 3.6, 10.7] : [-10.7, 10.7]) viga(u - 0.35, u + 0.35, -g, g)
  for (const v of detalle ? [-9.5, -3.2, 3.2, 9.5] : [0]) viga(-U + 0.5, U - 0.5, v - 0.35, v + 0.35)

  // Estacionamiento: planta baja abierta y tableros de concreto desfasados que dejan rendijas oscuras.
  const est = [[17.8, -4.4], [55.9, 0], [49.8, 51.9], [12.6, 47.6], [14.7, 30.3], [-19.1, 26.4], [-18, 15.3], [15.4, 18.7]], pl = P(est), PIE = 4.6, FILAS = 5
  const centro = P([[34, 24]])[0], mete = (d) => pl.map(([x, z], i) => { const c = i > 4 ? P([[0, 20]])[0] : centro, l = Math.hypot(c[0] - x, c[1] - z); return [x + (c[0] - x) * d / l, z + (c[1] - z) * d / l] })
  solido(f, mete(3.2), -4, PIE, 'sombra', null)
  solido(f, mete(0.5), PIE, PODIO - 1.2, 'sombra', 'azotea'); tapa(f, [...pl].reverse().map(([x, z]) => [x, z]), PIE, 'concreto', 0.6)
  for (let i = 0; i < 6; i++) {
    const a = pl[i], b = pl[(i + 1) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), en = (t) => [a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]
    const cara = (t0, t1, y0, y1, tinte) => { const p = en(Math.max(0, t0)), q = en(Math.min(l, t1)); f.cara([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], 'concreto', tinte) }
    const w = detalle ? 2.7 : 6.5, h = (PODIO - PIE) / FILAS
    for (let k = 0; k < FILAS; k++) for (let t = -w * ((k * 0.37) % 1); t < l - 0.3; t += w) {
      const hueco = detalle ? 0.12 + 0.62 * r() : 0.9
      cara(t, Math.min(l, t + w - hueco), PIE + k * h, PIE + (k + 1) * h - 0.12 + (k === FILAS - 1 && detalle ? r() * 0.9 : 0), 0.9 + 0.2 * r())
    }
    f.cara([[b[0], PODIO - 1.2, b[1]], [a[0], PODIO - 1.2, a[1]], [a[0], PODIO - 0.1, a[1]], [b[0], PODIO - 0.1, b[1]]], 'concreto', 0.85)
    if (detalle) for (let t = 1; t < l; t += 8) { const c = en(t); f.caja(c[0] + (centro[0] - c[0]) * 0.02, c[1] + (centro[1] - c[1]) * 0.02, 0.9, 0.9, -4, PIE, 'concreto') }
  }
  // Acceso al vestíbulo, en la esquina entre la torre y el estacionamiento.
  const [q0, q1] = [-15.5, -6.2]
  caja(U, U + 2.2, q0, q0 + 0.6, -2, 8.6, 'concreto'); caja(U, U + 2.2, q1 - 0.6, q1, -2, 8.6, 'concreto'); caja(U, U + 2.2, q0, q1, 7.9, 8.6, 'concreto'); caja(U, U + 3.4, q0 + 0.6, q1, 4, 4.5, 'concreto')
  pano([U + 0.4, q0 + 0.6], [U + 0.4, q1 - 0.6], 0, 7.9, 'vidrio-claro', 0.7)
  return f
}
const de3 = ([u, v], y) => [u, y, v]
