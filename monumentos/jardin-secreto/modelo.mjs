// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, solido, tapa } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#357a7d'], 'vidrio-claro': [1, '#7f9aa8'], concreto: [2, '#c3bbad'], aplanado: [3, '#d8d0bd'], metal: [4, '#4a5252'], sombra: [5, '#2c4246'], madera: [6, '#9a8268'], azotea: [7, '#b9b6ae'] }
export const ficha = {
  name: 'Jardín Secreto', center: [-100.441, 25.6606], height_m: 82, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, estimada: true, iluminado: false, quita: [[-35, -14, 8], [-18, -20, 9], [3.8, -18.4, 12], [22, -20, 9], [38, -23, 9], [0, 0, 8], [-3.3, 18.3, 10], [3, 36, 8]], vista: { zoom: 16.9, rumbo: -28, inclinacion: 66 } },
}
// Metros [este, norte]. Un cuerpo en S de 16 pisos que sube seis escalones hacia el oriente, y un ala baja hacia el norte.
const PISO = 3.5, BASE = 9.2, TERRAZA = 4.8, FRANJA = BASE + 14 * PISO, ALA = BASE + 10 * PISO, N = 23
const SUR = [[-47, -14], [-38, -18.6], [-29, -22.4], [-20, -25], [-10, -26.3], [0, -26.4], [10, -25.8], [19, -25.4], [28, -26.6], [37, -29.4], [45.8, -33]]
const NORTE = [[-42.5, -5], [-34, -8.4], [-25.5, -11.2], [-17, -13], [-8, -13.6], [1, -13.6], [11, -13.2], [20.5, -13], [30, -14.8], [40, -18.4], [49.6, -22.5]]
const ALA_E = [[4.6, -13.4], [3.2, -3], [1.9, 8], [2, 17], [4.4, 26], [7.6, 34], [11, 42]], ALA_O = [[-6.5, -13.4], [-7.4, -3], [-8.8, 8], [-9.8, 18], [-6.8, 28], [-3, 37.5], [1, 46.6]]
const ESCALON = [4, 8, 12, 14, 17, 20], VANO = [11, 14], BALCON = new Set([1, 3, 12, 18, 19])

/** Punto de una curva suave que pasa por los puntos dados; t de 0 a 1. */
function curva(p, t) {
  const s = Math.min(t, 0.99999) * (p.length - 1), i = Math.floor(s), u = s - i, q = (k) => p[Math.max(0, Math.min(p.length - 1, k))]
  return [0, 1].map((c) => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return b + 0.5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))) })
}

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(11), paso = detalle ? 1 : 4
  const pared = (a, b, y0, y1, panel, s = 0, tinte = 1) => { // muro de a hacia b [este, norte], con el exterior a la derecha
    const [[ax, az], [bx, bz]] = P([a, b]), l = Math.hypot(bx - ax, bz - az), x = -(bz - az) / l * s, z = (bx - ax) / l * s
    f.cara([[ax + x, y0, az + z], [bx + x, y0, bz + z], [bx + x, y1, bz + z], [ax + x, y1, az + z]], panel, tinte)
  }
  const s = (i) => curva(SUR, i / N), n = (i) => curva(NORTE, i / N), nivel = (i) => ESCALON.filter((e) => i >= e).length
  const cortes = detalle ? Array.from({ length: N + 1 }, (_, i) => i) : [0, 4, 8, 11, 12, 14, 17, 20, 23]
  const tono = () => 0.72 + 0.5 * Math.floor(r() * 5) / 4

  // Cuerpo principal, claro por claro.
  for (let k = 0; k + 1 < cortes.length; k++) {
    const i = cortes[k], j = cortes[k + 1], tope = FRANJA + nivel(i) * PISO, hueco = i >= VANO[0] && i < VANO[1], abierto = i < 8
    // Sur: cristal verde abajo y más claro arriba, en una retícula de concreto.
    pared(s(i), s(j), -3, abierto ? TERRAZA : TERRAZA - 0.2, abierto ? 'metal' : 'sombra', 0, abierto ? 1 : 1.5)
    pared(s(i), s(j), TERRAZA, BASE, 'sombra', abierto ? -2.5 : 0, abierto ? 0.8 : 1.5)
    const pisos = 14 + nivel(i)
    for (let p = 0; p < pisos; p += paso) {
      const y = BASE + p * PISO, q = Math.min(paso, (p < 14 ? 14 : pisos) - p), y1 = y + q * PISO
      if (hueco && detalle && p >= 10 && p < 13) continue
      const alto = p >= 14, b = detalle && !alto && BALCON.has(i)
      pared(s(i), s(j), y, y1, b ? 'sombra' : alto ? 'vidrio-claro' : 'vidrio', b ? -1.2 : 0, detalle ? tono() : 0.95)
      if (!detalle && p < 14) p += q - paso
    }
    // Norte: pasillos abiertos con muro claro y barandal oscuro calado.
    if (k % 2 === 0 || !detalle || hueco) {
      const j2 = detalle && !hueco ? Math.min(N, i + 2) : j, t2 = FRANJA + nivel(i) * PISO, a = n(j2), b = n(i)
      if (!hueco || !detalle) pared(a, b, -3, t2, 'aplanado', 0, 0.8)
      else { pared(a, b, -3, ALA, 'aplanado', 0, 0.8); pared(a, b, ALA + 3 * PISO, t2, 'aplanado', 0, 0.8) }
      for (let p = 0; p < 14 + nivel(i); p += detalle ? 1 : 4) {
        if (hueco && detalle && p >= 10 && p < 13) continue
        pared(a, b, BASE + p * PISO - 0.3, BASE + p * PISO + (detalle ? 1.15 : 4.5), p < 14 ? 'metal' : 'aplanado', 0.5, p < 14 ? 1 : 1.1)
      }
    }
    // Azoteas escalonadas y su costado poniente.
    f.cara([s(i), s(j), n(j), n(i)].map((q) => P([q])[0]).map(([x, z]) => [x, tope, z]), nivel(i) === 6 ? 'azotea' : 'madera')
    if (ESCALON.includes(i)) {
      pared(n(i), s(i), tope - PISO, tope, 'vidrio-claro', 0, 0.8); pared(n(i), s(i), tope - 0.45, tope + 0.1, 'concreto', 1.3)
      if (detalle) f.cara([n(i), s(i)].flatMap((q) => P([q])).flatMap(([x, z], w) => w ? [[x, tope, z], [x - 1.3, tope, z]] : [[x - 1.3, tope, z], [x, tope, z]]), 'concreto')
    }
  }
  // Losas y montantes de concreto de la fachada sur.
  const lineas = detalle ? Array.from({ length: 21 }, (_, p) => p) : [0, 4, 8, 11, 14, 17, 20]
  for (const p of lineas) for (let k = 0; k + 1 < cortes.length; k++) {
    const i = cortes[k], j = cortes[k + 1], y = BASE + p * PISO
    if (p > 14 + nivel(i) || (detalle && i >= VANO[0] && i < VANO[1] && (p === 11 || p === 12))) continue
    const g = p === 0 || p === 14 ? 1 : detalle ? 0.42 : 0.8
    pared(s(i), s(j), y - g / 2, y + g / 2, 'concreto', 0.18)
  }
  if (detalle) {
    for (let i = 0; i <= N; i++) {
      const q = s(i), a = s(Math.max(0, i - 0.05)), b = s(Math.min(N, i + 0.05)), tope = FRANJA + nivel(Math.min(i, N - 1)) * PISO
      for (const [y0, y1, w] of i > VANO[0] && i < VANO[1] ? [[BASE, ALA, 0.2], [ALA + 3 * PISO, FRANJA, 0.2]] : [[i < 8 ? TERRAZA : -1, FRANJA, 0.2], [FRANJA, tope, 0.1]]) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l * w, (b[1] - a[1]) / l * w]
        if (y1 > y0) pared([q[0] - d[0], q[1] - d[1]], [q[0] + d[0], q[1] + d[1]], y0, y1, 'concreto', 0.22)
      }
    }
    // Barandales de cristal en las terrazas.
    for (let i = 0; i < 20; i += 1) pared(s(i), s(i + 1), FRANJA + nivel(i) * PISO, FRANJA + nivel(i) * PISO + 1, 'vidrio-claro', 0, 1.15)
    // Ventanal hueco que atraviesa el edificio sobre la terraza del ala norte.
    const [i0, i1] = VANO, im = 12.4, y0 = ALA, y1 = ALA + 3 * PISO, y2 = ALA + PISO
    const suelo = (i, j, y, panel, abajo) => { const q = [s(i), s(j), n(j), n(i)].flatMap((v) => P([v])).map(([x, z]) => [x, y, z]); f.cara(abajo ? q.reverse() : q, panel, abajo ? 0.8 : 1) }
    suelo(i0, i1, y0, 'madera'); suelo(i0, i1, y1, 'concreto', true); suelo(i0, im, y2, 'metal', true)
    pared(n(i1), s(i1), y0, y1, 'concreto', 0, 1.05); pared(s(i0), n(i0), y0, y1, 'concreto', 0, 0.8)
    pared(s(i0), s(im), y2, y1, 'sombra', -0.8, 0.9); pared(s(im), n(im), y2, y1, 'sombra'); pared(n(im), n(i0), y2, y1, 'sombra', -0.3)
  }
  // Cabeceras: muro oscuro hasta la franja; arriba, en la oriente, cristal.
  pared(n(0), s(0), -3, FRANJA + 0.4, 'metal'); pared(s(N), n(N), -3, FRANJA - 0.4, 'metal')
  pared(s(N), n(N), FRANJA - 0.4, FRANJA + 6 * PISO, 'vidrio-claro', 0, 0.85)
  for (let p = 14; p <= 20; p += detalle ? 1 : 3) pared(s(N), n(N), BASE + p * PISO - 0.3, BASE + p * PISO + 0.3, 'concreto', 0.15)

  // Ala norte: 12 pisos, cristal al oriente y pasillos al poniente.
  const m = detalle ? 12 : 3, e = (i) => curva(ALA_E, i / m), o = (i) => curva(ALA_O, i / m)
  for (let i = 0; i < m; i++) {
    pared(e(i), e(i + 1), -3, BASE, 'sombra', 0, 1.6)
    for (let p = 0; p < 10; p += detalle ? 1 : 5) {
      const y = BASE + p * PISO, y1 = y + (detalle ? 1 : 5) * PISO, b = detalle && [1, 3, 4, 8, 9].includes(i)
      pared(e(i), e(i + 1), y, y1, b ? 'sombra' : 'vidrio', b ? -1 : 0, detalle ? tono() * 1.08 : 1)
      if (detalle) pared(e(i), e(i + 1), y - (p ? 0.21 : 0.5), y + (p ? 0.21 : 0.5), 'concreto', 0.18)
    }
    pared(e(i), e(i + 1), ALA - 0.5, ALA + 0.2, 'concreto', 0.18)
    if (detalle) { const a = e(i), b = e(i + 0.08); pared(a, b, -1, ALA, 'concreto', 0.2); pared(e(i), e(i + 1), ALA, ALA + 1.1, 'vidrio-claro', 0, 1.15); pared(e(i), e(i + 1), 4.4, 5, 'concreto', 0.15) }
  }
  const mo = detalle ? 6 : 3, oo = (i) => curva(ALA_O, i / mo)
  for (let i = 0; i < mo; i++) {
    pared(oo(i + 1), oo(i), -3, ALA, 'aplanado', 0, 0.8)
    for (let p = -1; p <= 10; p += detalle ? 1 : 4) pared(oo(i + 1), oo(i), BASE + p * PISO - 0.3, BASE + p * PISO + (detalle ? 1.15 : 4.5) * (p === 10 ? 0.9 : 1), 'metal', 0.5)
  }
  pared(e(m), o(m), -3, ALA + 1, 'metal')
  for (let i = 0; i < m; i++) f.cara([e(i), e(i + 1), o(i + 1), o(i)].flatMap((q) => P([q])).map(([x, z]) => [x, ALA, z]), 'madera')
  // Techo volado de su terraza, sobre postes delgados.
  const med = (i) => { const [a, b] = [e(i), o(i)]; return [a[0] * 0.42 + b[0] * 0.58, a[1] * 0.42 + b[1] * 0.58] }, t0 = m * 0.18, t1 = m * 0.95, c = detalle ? 6 : 2
  const ida = Array.from({ length: c + 1 }, (_, k) => t0 + (t1 - t0) * k / c)
  solido(f, P([...ida.map(e), ...[...ida].reverse().map(med)]), ALA + 3.6, ALA + 4.1, 'concreto', 'azotea')
  if (detalle) for (let k = 0; k <= 9; k++) { const [x, z] = P([curva(ALA_E, (0.2 + 0.74 * k / 9))])[0]; f.caja(x - 0.4, z, 0.25, 0.25, ALA, ALA + 3.6, 'metal') }

  // Tres torres de elevadores: frente oscuro y costados de concreto.
  const nucleo = (q, y, lados) => { const p = P(q); f.prisma(p, -3, y, 'concreto', 'azotea'); for (const l of lados) pared(q[l], q[(l + 1) % 4], -3, y - 0.1, 'metal', 0.08) }
  nucleo([[-13.6, -17], [-5.2, -17], [-5.2, -9.6], [-13.6, -9.6]], FRANJA + 3.7 * PISO, [2])
  nucleo([[16.5, -17], [26.5, -19.4], [28.8, -10.2], [18.6, -7]], 82, [2])
  nucleo([[-9.4, 14.5], [-3.5, 16], [-5, 24], [-12.6, 21.5]], ALA + 3.4, [2, 3])
  // Patio triangular entre las alas y terraza de la alberca al sur.
  const patio = P([[-46.2, -7], [-42, -6], [-8.4, -13], [-8.8, 3.5], [-38, 1.5], [-45.4, -3]]), alberca = P([[-49.4, -17.5], [-46.4, -29.2], [-20, -28.6], [-20, -24.6], [-46.8, -13.6]])
  for (const q of [patio, alberca]) solido(f, q, -3, TERRAZA, 'metal', 'azotea')
  tapa(f, P([[-46.6, -19.6], [-45, -26.4], [-38.6, -26.2], [-40.4, -19.4]]), TERRAZA + 0.08, 'vidrio-claro', 1.2)
  if (detalle) for (const i of [0.4, 1.8, 3.2, 4.6, 6, 7.4]) { const [x, z] = P([s(i)])[0]; f.caja(x, z - 0.9, 0.7, 0.7, TERRAZA, BASE, 'concreto') }
  return f
}
