// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { P, lugar, solido } from '../piezas.mjs'

export const PANELES = { lamina: [0, '#c9d1d7'], lamina2: [1, '#bcc4ca'], blanco: [2, '#e6e7e5'], vidrio: [3, '#4d6877'], sombra: [4, '#4b5257'], 'aplanado-azul': [5, '#2746a6'], madera: [6, '#a8764c'], azotea: [7, '#c9c9c5'] }
const H = 95, G = 12.6 // el frente de ventanas corridas da al norte, a Hidalgo; las celosías, a Venustiano Carranza
export const ficha = {
  name: 'Citica', center: [-100.33427, 25.66989], height_m: H,
  height_source: 'https://arquitecturaviva.com/obras/complejo-citica-monterrey',
  visor: { categoria: 'Torres', lista: false, iluminado: false, quita: [[0, 0, 15], [-0.6, -57.6, 12]], vista: { zoom: 17, rumbo: 215, inclinacion: 68 } },
}
// Alturas: comercio, estacionamiento tras la celosía, piso abierto, oficinas y departamentos.
const PB = 8, REJA = 28, LOSA = 29.4, OF = 32.6, DE = 63.8, AZ = 92.6
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(25), L = lugar(0, 0, G)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], p, tinte)
  const punto = (a, b, d, s = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * d - z * s, a[1] + z * d + x * s] } // s hacia afuera
  const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])

  // Basamento: bloque de la esquina (con el chaflán) y brazo largo sobre Carranza, de punta redonda.
  const esquina = P([[-21.5, 23.3], [-31.9, -10.6], [23.4, -24], [28.2, 4.2], [21.7, 13.8]])
  const brazo = P([[3, -19.1], [-0.6, -34.1], [-17.2, -99.1], [-17.5, -104.2], [-15.7, -108.4], [-11.6, -110.2], [-7.6, -110], [-1.9, -107.6], [-0.1, -103.2], [21, -23.4]])
  solido(f, esquina, PB, REJA, 'lamina2', 'azotea'); solido(f, brazo, PB, REJA - 0.6, 'lamina2', 'azotea')
  for (const p of [esquina, brazo]) f.cara([...p].reverse().map(([x, z]) => [x, PB - 0.06, z]), 'madera')
  // Rampa de caracol, atrás.
  solido(f, P([[-15.1, -14.6], [-18.8, -19.8], [-19.4, -27], [-17.1, -30.9], [-11.1, -33.7], [-0.6, -34.1], [3, -19.1]]), -1, REJA - 2, 'blanco', 'azotea')
  // Comercio remetido, con muros azules.
  caja(-26, 19.5, -16.5, 11.5, -1, PB, 'vidrio', null)
  const local = P([[0, -24], [-13.5, -98], [-3.8, -100], [15.6, -24]]); f.prisma(local, -1, PB, 'vidrio', null)
  const bc = [local[2], local[3]], nc = [L.pt(19.5, 11.5), L.pt(-26, 11.5)]
  for (const [a, b] of [bc, nc]) {
    const l = largo(a, b); pano(punto(a, b, 0, 0.3), punto(a, b, l, 0.3), 3.6, 4.5, 'aplanado-azul')
    for (const t of detalle ? [0.04, 0.3, 0.62, 0.9] : [0.1]) pano(punto(a, b, l * t, 0.25), punto(a, b, l * t + 4, 0.25), -1, 4.5, 'aplanado-azul')
  }
  caja(-27.4, -25.4, 10, 17.4, -1, PB, 'aplanado-azul', null)
  f.prisma(P([[-15.5, -101], [-14, -106.8], [-9.5, -107.8], [-4, -105.8], [-3.6, -100]]), -1, PB, 'aplanado-azul', null)

  // Columnas en V invertida y flecos de la celosía, sobre las dos calles.
  const calles = [[P([[23.4, -24]])[0], P([[28.2, 4.2]])[0]], [P([[28.2, 4.2]])[0], P([[21.7, 13.8]])[0]], [P([[21.7, 13.8]])[0], P([[-21.5, 23.3]])[0]], [P([[-0.1, -103.2]])[0], P([[21, -23.4]])[0]]]
  for (const [a, b] of calles) {
    const l = largo(a, b), n = Math.max(1, Math.round(l / (detalle ? 9 : 30)))
    for (let i = 0; i < n; i++) {
      const d = l * (i + 0.5) / n, y = (p, h) => [p[0], h, p[1]]
      for (const s of detalle ? [-1, 1] : [0]) f.tubo(y(punto(a, b, d + s * 1.1, -0.7), -1), y(punto(a, b, d, -0.5), PB + 0.6), detalle ? 0.24 : 0.7, 'blanco', detalle ? 5 : 3)
    }
    if (detalle) for (let d = 0.6; d < l - 0.6; d += 1.5) { const h = 0.3 + 1.5 * r(); pano(punto(a, b, d, -0.05), punto(a, b, d + 0.8, -0.05), PB - h, PB, 'lamina2') }
    if (detalle) for (let i = 1; i < 5; i++) { const y = PB + (REJA - PB) * i / 5; pano(punto(a, b, 0, 0.06), punto(a, b, l, 0.06), y - 0.1, y + 0.1, 'blanco') }
  }
  // Chaflán abierto de la esquina: se ve la estructura cruzada.
  const [ca, cb] = calles[1], cl = largo(ca, cb), en = (d, y) => { const p = punto(ca, cb, d, 0.2); return [p[0], y, p[1]] }
  pano(punto(ca, cb, 0.6, 0.08), punto(ca, cb, cl - 0.6, 0.08), PB + 1, REJA - 0.8, 'sombra', 2.6)
  if (detalle) for (let k = 0; k < 4; k++) { const y = PB + 1 + k * 4.7; f.tubo(en(0.6, y), en(cl - 0.6, y + 4.7), 0.16, 'blanco', 4); f.tubo(en(cl - 0.6, y), en(0.6, y + 4.7), 0.16, 'blanco', 4); f.tubo(en(0.6, y), en(cl - 0.6, y), 0.16, 'blanco', 4) }

  // Piso abierto entre el estacionamiento y las oficinas.
  caja(-27.3, 25.6, -17.6, 14, REJA, LOSA, 'blanco'); caja(-24, 21.5, -14.5, 10, LOSA, OF, 'sombra', null)
  if (detalle) for (const u of [-25, -15, -5, 5, 15, 23.5]) for (const v of [-15.6, 11.8]) caja(u - 0.5, u + 0.5, v - 0.5, v + 0.5, LOSA, OF, 'blanco', null)
  // Techo del brazo: pretil, hueco oscuro y losa volada; la punta sube forrada de celosía.
  const techo = P([[1, -26.6], [-15.2, -98.5], [1, -102.6], [20, -29]])
  solido(f, P([[3, -19.1], [-0.6, -34.1], [-16.4, -99.3], [0.4, -103.2], [21, -23.4]]), REJA - 0.6, REJA + 0.8, 'blanco', 'azotea')
  f.prisma(P([[-0.2, -30], [-13.8, -97.6], [-1, -101], [17.4, -30]]), REJA, 33, 'sombra', null); f.prisma(techo, 33, 34, 'blanco', 'azotea')
  f.prisma(P([[-17.2, -99.1], [-17.5, -104.2], [-15.7, -108.4], [-11.6, -110.2], [-7.6, -110], [-1.9, -107.6], [-0.1, -103.2]]), REJA - 0.6, 34.6, 'lamina', 'azotea')

  /** Ventanas corridas entre franjas blancas, en el costado norte (s = 1) o sur (s = -1). */
  const franjas = (u0, u1, v, s, y0, y1, pisos, alto, paneles) => {
    const [a, b] = s > 0 ? [L.pt(u1, v), L.pt(u0, v)] : [L.pt(u0, v), L.pt(u1, v)], l = largo(a, b), h = (y1 - y0) / pisos, g = 0.45, n = detalle ? paneles : 1
    for (let i = 0; i < n; i++) pano(punto(a, b, l * i / n), punto(a, b, l * (i + 1) / n), y0, y1, 'vidrio', 0.85 + 0.3 * r())
    for (let k = 0; k <= pisos; k++) {
      const c = y0 + k * h, [p, q] = [k ? c - alto / 2 : c, k < pisos ? c + alto / 2 : c], a1 = punto(a, b, 0, g), b1 = punto(a, b, l, g)
      pano(a1, b1, p, q, 'blanco')
      if (detalle) { f.cara([[a1[0], q, a1[1]], [b1[0], q, b1[1]], [b[0], q, b[1]], [a[0], q, a[1]]], 'blanco'); f.cara([[a[0], p, a[1]], [b[0], p, b[1]], [b1[0], p, b1[1]], [a1[0], p, a1[1]]], 'blanco', 0.6) }
    }
    if (detalle) for (let i = 1; i < paneles; i++) pano(punto(a, b, l * i / paneles - 0.12, 0.08), punto(a, b, l * i / paneles + 0.12, 0.08), y0, y1, 'blanco', 0.8)
  }
  /** Celosía de un costado con las dos esquinas redondas: puntos [u, v] en sentido antihorario. */
  const curva = (s, u, v0, v1, R, vuelta) => {
    const n = detalle ? 5 : 1, q = []
    const arco = (cv, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; q.push([u - s * R + R * Math.cos(a), cv + R * Math.sin(a)]) } }
    if (s > 0) { q.push([u - R - vuelta, v0]); arco(v0 + R, -Math.PI / 2); arco(v1 - R, 0); q.push([u - R - vuelta, v1]) }
    else { q.push([u + R + vuelta, v1]); arco(v1 - R, Math.PI / 2); arco(v0 + R, Math.PI); q.push([u + R + vuelta, v0]) }
    return q.map(([a, b]) => L.pt(a, b))
  }
  const celosia = (q, y0, y1) => { for (let i = 0; i + 1 < q.length; i++) pano(q[i], q[i + 1], y0, y1, 'lamina') }

  // Oficinas: ocho pisos.
  const [o0, o1, ov0, ov1] = [-26.8, 25, -17, 13.4]
  celosia(curva(1, o1, ov0, ov1, 3, 0.6), OF - 0.4, DE + 1); celosia(curva(-1, o0, ov0, ov1, 2, 0.4), OF - 0.4, DE + 1)
  for (const s of [-1, 1]) franjas(o0 + 2.4, o1 - 3.6, s > 0 ? ov1 - 0.5 : ov0 + 0.5, s, OF, DE + 0.6, 8, 1.35, 11)
  const plantaO = [...curva(1, o1 - 0.1, ov0, ov1 - 0.1, 3, 0.6), ...curva(-1, o0 + 0.1, ov0, ov1 - 0.1, 2, 0.4)]
  f.cara(plantaO.map(([x, z]) => [x, DE + 0.3, z]), 'azotea'); f.cara([...plantaO].reverse().map(([x, z]) => [x, OF - 0.3, z]), 'blanco', 0.7)
  // Departamentos: nueve pisos, remetidos; los costados son muros blancos con una banda de celosía que da la vuelta por la azotea.
  const [d0, d1, dv0, dv1] = [-23, 19.5, -10, 7.6], [b0, b1] = [-5.6, 1.6]
  for (const s of [-1, 1]) franjas(d0 + 1.2, d1 - 1.2, s > 0 ? dv1 - 0.5 : dv0 + 0.5, s, DE + 0.4, AZ, 9, 1.65, 14)
  for (const u of [d0, d1 - 1.2]) caja(u, u + 1.2, dv0, dv1, DE, AZ + 0.9)
  f.cara(L.pl(d0, d1, dv0, dv1).map(([x, z]) => [x, AZ, z]), 'azotea')
  for (const v of [dv0, dv1 - 0.3]) caja(d0, d1, v, v + 0.3, AZ - 0.4, AZ + 0.9)
  const m = detalle ? 4 : 1, R = 2.4, U0 = d0 - 0.5, U1 = d1 + 0.5, fuera = [[U1, DE]], pega = [[U1 - 0.6, DE]]
  for (const [c, a0] of [[U1 - R, 0], [U0 + R, Math.PI / 2]]) for (let i = 0; i <= m; i++) { const a = a0 + i / m * Math.PI / 2; fuera.push([c + R * Math.cos(a), H - R + R * Math.sin(a)]); pega.push([c + (R - 0.6) * Math.cos(a), H - R + (R - 0.6) * Math.sin(a)]) }
  fuera.push([U0, DE]); pega.push([U0 + 0.6, DE])
  for (let i = 0; i + 1 < fuera.length; i++) {
    const [a, b, c, d] = [fuera[i], fuera[i + 1], pega[i], pega[i + 1]], q = (p, v) => L.at(p[0], p[1], v)
    f.cara([q(a, b0), q(a, b1), q(b, b1), q(b, b0)], 'lamina'); f.cara([q(c, b1), q(c, b0), q(d, b0), q(d, b1)], 'lamina', 0.7)
    f.cara([q(a, b1), q(c, b1), q(d, b1), q(b, b1)], 'blanco'); f.cara([q(c, b0), q(a, b0), q(b, b0), q(d, b0)], 'blanco')
  }
  caja(-9, 3, b0 + 0.6, b1 - 0.6, AZ, H - 0.7, 'blanco'); if (detalle) for (const u of [-17, 11]) caja(u - 0.25, u + 0.25, b0, b0 + 0.5, AZ, H - 0.6, 'blanco', null)
  return f
}
