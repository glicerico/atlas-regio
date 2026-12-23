// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, franja, lugar, solido, tapa, vano } from '../piezas.mjs'

export const PANELES = { 'muro-crema': [0, '#e8dbc0'], aplanado: [1, '#cf8549'], 'piedra-cafe': [2, '#b98d62'], vidrio: [3, '#5f909b'], 'vidrio-azul': [4, '#1f3557'], ventana: [5, '#6e8797'], 'metal-rosa': [6, '#d9498d'], azotea: [7, '#c9c2b4'] }
export const ficha = {
  name: 'Hospital Zambrano Hellion', center: [-100.33387, 25.64695], height_m: 88, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['Zambrano Hellion', 'Centro Médico Zambrano Hellion'], estimada: true, quita: [[0, 0, 14], [12.3, 64.2, 6], [-14.5, -68, 6]], vista: { zoom: 16.6, rumbo: 222, inclinacion: 68 } },
}
const PISO = 4.8, BASE = 5.5, TECHO = 81 // entrepiso, plataforma de piedra y azotea de la torre
const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Tapa vista desde abajo. */
const plafon = (f, planta, y, panel) => { const g = new Forma(PANELES), p = (i) => g.pos.slice(g.idx[i] * 3, g.idx[i] * 3 + 3); tapa(g, planta, y, panel); for (let i = 0; i < g.idx.length; i += 3) f.cara([p(i + 2), p(i + 1), p(i)], panel) }
/** Planta metida `g` metros hacia adentro. */
const remete = (q, g) => q.map((b, i) => {
  const a = q[(i + q.length - 1) % q.length], c = q[(i + 1) % q.length], n = (p, r) => [(r[1] - p[1]) / largo(p, r), -(r[0] - p[0]) / largo(p, r)], [x, z] = n(a, b), [u, w] = n(b, c), k = g / (1 + x * u + z * w)
  return [b[0] + (x + u) * k, b[1] + (z + w) * k]
})
/** Muros y techo sin tapa inferior, para plantas cóncavas en alto. */
const volado = (f, q, y0, y1, panel, techo) => { q.forEach(([x, z], i) => { const [u, w] = q[(i + 1) % q.length]; f.cara([[x, y0, z], [u, y0, w], [u, y1, w], [x, y1, z]], panel) }); if (techo) tapa(f, q, y1, techo) }
const medio = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export function construir(detalle) {
  const f = new Forma(PANELES)
  // Caja sobre el muro a→b entre u0 y u1, que sale de s0 a s1.
  const pieza = (a, b, u0, u1, s0, s1, y0, y1, panel) => {
    const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, s) => [a[0] + d[0] * u - d[1] * s, a[1] + d[1] * u + d[0] * s]
    f.prisma([q(u0, s1), q(u1, s1), q(u1, s0), q(u0, s0)], y0, y1, panel)
  }
  const pretil = (q, y, panel) => { if (detalle) q.forEach((a, i) => { const b = q[(i + 1) % q.length]; pieza(a, b, 0, largo(a, b), -0.4, 0, y, y + 1, panel) }) }

  torre(f, detalle, pieza)

  // Dos edificios gemelos en V al norte, con retícula honda de muros crema y fondo naranja.
  const nudo = [-45.4, 85.9], corte = (p, m) => { const l = largo(nudo, p); return medio(nudo, p, m / l) }
  const op = [-70.5, 106.7], on = [-86.8, 86.6], ep = [-24.9, 110.1], es = [-5.6, 93.2]
  const c1 = corte(op, 6.5), c2 = corte(ep, 6.5)
  const planta = P([on, [-56, 61.5], [-33.5, 59.6], es, ep, c2, c1, op]), n = planta.length
  const adentro = remete(planta, 3.6), fondo = remete(planta, 1.4)
  solido(f, planta, -5, 1.4, 'muro-crema', null)
  volado(f, fondo, 1.4, 27, 'aplanado')
  volado(f, planta, 27, 28.3, 'muro-crema', 'muro-crema'); volado(f, adentro, 28.3, 31.6, 'vidrio-azul')
  plafon(f, planta, 31.6, 'vidrio-azul'); volado(f, planta, 31.6, 33, 'muro-crema', 'azotea')
  for (let i = 0; i < n; i++) {
    const a = planta[i], b = planta[(i + 1) % n], l = largo(a, b)
    if (i === 5) { // nudo de vidrio oscuro entre los dos edificios
      pieza(a, b, 0.2, l - 0.2, -1.5, -0.6, -5, 31.6, 'vidrio-azul')
      if (detalle) for (let y = 1.4; y < 31; y += 5.1) pieza(a, b, 0.2, l - 0.2, -0.7, -0.5, y, y + 0.7, 'vidrio')
      continue
    }
    if (i === 1) { pieza(a, b, 0, l, -1.4, 0, 1.4, 27, 'muro-crema'); continue }
    // Los costados largos llevan un tramo liso junto al nudo.
    const liso = i === 0 ? l - 22 : i === 2 ? l - 22 : 0, u0 = i === 2 ? liso : 0, u1 = i === 0 ? l - liso : l, m = Math.round((u1 - u0) / 3.25), w = (u1 - u0) / m
    if (liso) { const [p, q] = i === 0 ? [u1, l] : [0, u0]; pieza(a, b, p, q, -1.4, 0, 1.4, 27, 'muro-crema'); if (detalle) for (let k = 0; k < 5; k++) vano(f, a, b, i === 0 ? u1 + 3 : u0 - 3, 3 + k * 5.12, 1, 1.5, 'ventana', { s: 0.05 }) }
    if (detalle) {
      for (let j = 0; j <= m; j++) { const g = j === 0 || j === m ? 0.75 : 0.4, u = Math.min(Math.max(u0 + j * w, u0 + g), u1 - g); pieza(a, b, u - g, u + g, -1.4, 0, 1.4, 27, 'muro-crema') }
      for (let k = 1; k < 5; k++) pieza(a, b, u0, u1, -1.4, -0.03, 0.9 + k * 5.12, 1.9 + k * 5.12, 'muro-crema')
      const [A, B] = [fondo[i], fondo[(i + 1) % n]], e = (largo(A, B) - l) / 2
      for (let k = 0; k < 5; k++) for (let j = 0; j < m; j++) vano(f, A, B, u0 + (j + 0.5) * w + e, 2.4 + k * 5.12, 1.25, 2, 'ventana', { s: 0.08 })
    } else {
      for (let j = 0; j <= m; j++) { const u = u0 + j * w, g = 0.45; vano(f, a, b, Math.min(Math.max(u, g), l - g), 1.4, 2 * g, 25.6, 'muro-crema', { s: 0 }) }
      for (let k = 1; k < 5; k++) vano(f, a, b, (u0 + u1) / 2, 0.9 + k * 5.12, u1 - u0, 1, 'muro-crema', { s: 0.02 })
    }
  }
  // Letrero vertical al frente del nudo.
  const L = lugar(-46.5, 98, 175); f.prisma(L.pl(-1.9, 1.9, -0.6, 0.6), -5, 10, 'vidrio-azul')

  hospital(f, detalle, pieza, pretil)
  return f
}

function torre(f, detalle, pieza) {
  // Frente al norte: u corre al poniente y v al sur.
  const T = lugar(-42.3, 57, 174.6), A = 22, H = 36, izq = (q) => q.map(([u, v]) => [-u, v]).reverse()
  const nc = detalle ? 9 : 4, curva = Array.from({ length: nc }, (_, i) => { const t = i / (nc - 1); return [20.9 - 15.9 * t, 5.2 * Math.sin(t * Math.PI / 2)] })
  const medioP = [...curva.reverse(), [A - 0.1, -0.6], [A, 1.6], [A - 0.8, 1.6], [A - 0.8, 9.8], [A, 9.8], [A, H]]
  const planta = [...medioP, ...izq(medioP)].map(([u, v]) => T.pt(u, v))
  solido(f, planta, -3, TECHO, 'muro-crema', 'azotea')
  const muro = (p, q) => [T.pt(...p), T.pt(...q)]
  // Aletas naranjas y cubo de vidrio oscuro al centro.
  for (const s of [-1, 1]) f.prisma(T.pl(...(s > 0 ? [3.8, 5.2] : [-5.2, -3.8]), -9, 6), -3, 88, 'aplanado')
  f.prisma(T.pl(-3.8, 3.8, -6.6, 6), -3, TECHO + 0.8, 'vidrio-azul', 'azotea')
  if (detalle) for (let k = 0; k < 15; k++) { const [a, b] = muro([-3.8, -6.6], [3.8, -6.6]); vano(f, a, b, 3.8, 7 + k * PISO, 3.4, 3.7, 'vidrio', { s: 0.1 }) }
  // Ranuras verticales de los dos frentes cóncavos, con costillas.
  const q = detalle ? 6 : 3
  for (const s of [-1, 1]) for (let j = 0; j < q; j++) {
    const t = 0.97 - j * (detalle ? 0.115 : 0.23), x = (t) => [s * (20.9 - 15.9 * t), 5.2 * Math.sin(t * Math.PI / 2)], g = detalle ? 0.033 : 0.045
    const [a, b] = s > 0 ? muro(x(t + g), x(t - g)) : muro(x(t - g), x(t + g)), l = largo(a, b)
    vano(f, a, b, l / 2, 6.5, l, 66, 'vidrio-azul', { s: 0.2 })
    if (detalle) for (let k = 0; k < 14; k++) vano(f, a, b, l / 2, 7.4 + k * PISO, l, 2.6, 'ventana', { s: 0.24 })
    if (detalle && j) { const [c, d] = s > 0 ? muro(x(t + 0.082), x(t + 0.034)) : muro(x(t + 0.034), x(t + 0.082)); pieza(c, d, 0, largo(c, d), 0, 0.6, 5.5, 72.5, 'muro-crema') }
  }
  // Costados: ventanas en retícula y franja de vidrio junto al frente.
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? muro([A, 9.8], [A, H]) : muro([-A, H], [-A, 9.8]), l = largo(a, b), [c, d] = s > 0 ? muro([A - 0.8, 1.6], [A - 0.8, 9.8]) : muro([-A + 0.8, 9.8], [-A + 0.8, 1.6])
    vano(f, c, d, 4.1, BASE - 1, 8.2, TECHO - BASE + 0.4, 'vidrio', { s: 0.05 })
    for (let k = 0; k <= 15; k++) franja(f, c, d, BASE - 0.6 + k * PISO, BASE - 0.6 + k * PISO, 1.1, 'vidrio-azul', 0.12)
    for (let k = 0; k < 15; k++) if (detalle) for (let j = 0; j < 7; j++) { const u = 3.4 + j * 2.92; vano(f, a, b, s > 0 ? u + 0.9 : l - u - 0.9, 7.1 + k * PISO, 1.4, 2.7, 'ventana', { s: 0.06 }) }
    if (!detalle) for (let j = 0; j < 7; j++) for (let k = 0; k < 5; k++) { const u = 3.4 + j * 2.92; vano(f, a, b, s > 0 ? u + 0.9 : l - u - 0.9, 8 + k * PISO * 3, 1.3, 9, 'ventana', { s: 0.06 }) }
  }
  const [a, b] = muro([A, H], [-A, H])
  if (detalle) for (let k = 5; k < 15; k++) for (let j = 0; j < 13; j++) vano(f, a, b, 2.6 + j * 3.24, 7.1 + k * PISO, 1.4, 2.7, 'ventana', { s: 0.06 })
  // Mirador rosa en la esquina suroriente.
  const R = (u0, u1, v0, v1, y0, y1, p) => f.prisma(T.pl(u0, u1, v0, v1), y0, y1, p)
  R(-A - 1.6, -A + 5, H - 5.5, H + 4.2, 58, 59.2, 'metal-rosa'); R(-A - 1.6, -A + 5, H - 5.5, H + 4.2, 69.3, 70.5, 'metal-rosa')
  R(-A - 1.6, -A, H - 5.5, H - 4.4, 59.2, 69.3, 'metal-rosa'); R(-A + 3.9, -A + 5, H, H + 4.2, 59.2, 69.3, 'metal-rosa')
  R(-A - 1.2, -A + 3.9, H - 4.4, H + 3.8, 59.2, 69.3, 'vidrio')
  if (detalle) R(-A - 1.35, -A + 3.95, H - 4.4, H + 3.95, 63.9, 64.7, 'vidrio-azul')
  // Cuarto de máquinas.
  R(-9, 9, 17, 29, TECHO, TECHO + 2.4, 'muro-crema')
}

function hospital(f, detalle, pieza, pretil) {
  const cuerpo = (pts, y0, y1, panel = 'aplanado') => { const q = P(pts), area = pts.reduce((s, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return s + a * d - c * b }, 0); if (area < 0) q.reverse(); volado(f, q, y0, y1, panel, 'azotea'); pretil(q, y1, panel); return q }
  // Plataforma de piedra con ranuras hacia las avenidas del oriente.
  const base = cuerpo([[-10, 33.6], [43.6, 38.4], [63.1, 14.6], [79.2, -7.1], [88.2, -27.3], [95.4, -47], [96.7, -69.2], [25.5, -74.6], [24.6, -65], [-18, -68], [-26, 22], [-11, 23.5]].reverse(), -4, BASE, 'piedra-cafe')
  if (detalle) base.forEach((a, i) => { const b = base[(i + 1) % base.length], l = largo(a, b); if ((a[0] + b[0]) / 2 > 58) for (let u = 1.5; u < l - 1; u += 1.7) vano(f, a, b, u, 0.8, 0.6, 3, 'vidrio-azul', { s: 0.05 }) })
  // Cuerpos naranjas; las alturas salen del satélite.
  const oeste = cuerpo([[-64, 19], [-54, 20], [-47, -61], [-32, -59], [-31, -69], [-55, -71]], -3, 14)
  const espina = cuerpo([[-54, 20], [-26, 22], [-18, -58], [-47, -61]], -3, 31)
  cuerpo([[-53.6, 19.6], [-26, 21.6], [-24, 5], [-6.4, 5.6], [-4.4, -14], [-50.6, -18]], 31, 38)
  cuerpo([[-36, -17], [-38, -5], [-29, -4], [-28, -17]], 38, 42.5, 'muro-crema')
  const medioC = cuerpo([[-24, 5], [-6, 6], [-1, -49], [-18.6, -51]], 0, 31.6)
  const sur = cuerpo([[-2, -38], [50, -32], [52, -52], [56, -51], [58, -62], [-10, -68], [-11, -61], [-18, -58], [-18, -50.5], [-1, -49]], -3, 26)
  cuerpo([[4, -46], [6, -59], [48, -56], [47, -42]], 26, 29.5)
  const norte = cuerpo([[-18, 25], [28, 30], [29, 14], [38, 15], [40, -17], [21, -19], [20, -2], [-5, -4], [-6, 6], [-24, 5], [-26, 22], [-18, 23]], 0, 27)
  cuerpo([[-4, 4], [-5, 18], [22, 20], [23, 6]], 27, 31)
  // Puente de vidrio que cierra el patio.
  const puente = P([[29, -34.4], [32.5, -34], [30.5, -17.5], [27, -18]]); f.prisma(puente, 10, 23.5, 'vidrio', 'azotea')
  for (const k of [10, 14.6, 19.2, 22.9]) { const m = P([[28.8, -34.4], [32.7, -34], [30.7, -17.5], [26.8, -18]]); f.prisma(m, k, k + 0.8, 'vidrio-azul') }
  // Ventanas cuadradas con visera y costado salientes.
  const hood = (a, b, u, y) => {
    const l = largo(a, b), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (u, y, s) => [a[0] + d[0] * u - d[1] * s, y, a[1] + d[1] * u + d[0] * s], A = u - 1.35, B = u + 1.35, C = u + 1.05, D = y + 2.1, E = y + 2.4, g = 0.9
    for (const c of [[q(A, D, g), q(B, D, g), q(B, E, g), q(A, E, g)], [q(A, E, g), q(B, E, g), q(B, E, 0), q(A, E, 0)], [q(A, D, 0), q(C, D, 0), q(C, D, g), q(A, D, g)], [q(C, y, g), q(B, y, g), q(B, D, g), q(C, D, g)], [q(B, y, g), q(B, y, 0), q(B, E, 0), q(B, E, g)], [q(C, y, 0), q(C, y, g), q(C, D, g), q(C, D, 0)], [q(A, D, 0), q(A, D, g), q(A, E, g), q(A, E, 0)]]) f.cara(c, 'aplanado')
  }
  const visera = (a, b, u, y) => { vano(f, a, b, u, y, 2.1, 2.1, 'ventana', { s: 0.06 }); if (detalle) { hood(a, b, u, y) } }
  const patio = (a, b) => { const m = medio(a, b, 0.5); return m[0] < 25 && m[0] > -10 && m[1] > 0 && m[1] < 41 }
  for (const [q, h] of [[norte, 27], [sur, 26]]) q.forEach((a, i) => {
    const b = q[(i + 1) % q.length], l = largo(a, b), m = medio(a, b, 0.5)
    if (l < 8 || m[0] < -14) return
    const paso = detalle ? (patio(a, b) ? 5 : 4) : 6, c = Math.max(1, Math.floor((l - 2) / paso))
    if (l < 21 && m[0] > 30) { for (let k = 0; k < 4; k++) for (let j = 0; j < (detalle ? 7 : 2); j++) vano(f, a, b, l / 2 + (detalle ? (j - 3) * 1.15 : j * 4 - 2), 7.2 + k * 4.7, 0.5, 2, 'vidrio-azul', { s: 0.06 }); return }
    for (let k = 0; k < 3; k++) for (let j = 0; j < c; j++) visera(a, b, l / 2 + (j - (c - 1) / 2) * paso, 10.8 + k * 4.8)
    vano(f, a, b, l / 2, 6, l - 3, 2.6, 'vidrio-azul', { s: 0.05 })
  })
  for (const [q, h] of [[espina, 31], [oeste, 14], [medioC, 31.6]]) q.forEach((a, i) => { // lados sin foto: ventanas sencillas
    const b = q[(i + 1) % q.length], l = largo(a, b), m = medio(a, b, 0.5)
    if (l < 16 || m[1] < -10 && q !== espina || q === medioC && m[0] < -8 || q === espina && m[0] > -30 && m[1] < 40) return
    for (let y = q === espina && m[0] < -40 ? 16.5 : 5; y < h - 3; y += 4.8) for (let j = 0, c = Math.floor(l / (detalle ? 5 : 10)); j < c; j++) vano(f, a, b, l * (j + 0.5) / c, y, 2, 2, 'ventana', { s: 0.06 })
  })
  // Motor lobby: monolito de piedra con puerta, vigas naranjas y plafón rosa.
  const M = lugar(-3.7, 65.2, -5)
  for (const v of [-5, 4.2]) f.prisma(M.pl(-16, 8, v, v + 0.8), 4.4, 6.8, 'aplanado')
  f.prisma(M.pl(-16, 8, -4.2, 4.2), 5.8, 6.2, 'metal-rosa')
  if (detalle) for (let u = -14; u < 8; u += 1.8) f.prisma(M.pl(u, u + 0.35, -4.2, 4.2), 5, 5.8, 'metal-rosa')
  f.prisma(M.pl(8, 9.3, -5.6, -1), -3, 9.5, 'piedra-cafe'); f.prisma(M.pl(8, 9.3, 0.6, 5.6), -3, 9.5, 'piedra-cafe'); f.prisma(M.pl(8, 9.3, -1, 0.6), 3.6, 9.5, 'piedra-cafe')
  f.prisma(M.pl(-17.5, -16, -5.4, 5.4), -3, 6.8, 'aplanado')
  // Marquesina de servicio al sur.
  f.prisma(P([[-18, -75], [-10, -74], [-11, -61], [-19, -62]]), 4.5, 5.3, 'aplanado')
}
