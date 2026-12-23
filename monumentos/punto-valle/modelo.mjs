// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, lugar, perfil, solido, tapa, torno, vanos } from '../piezas.mjs'

export const PANELES = {
  vidrio: [0, '#6c9ba8'], blanco: [1, '#dedbd3'], piedra: [2, '#514744'], ventana: [3, '#93a7ad'],
  concreto: [4, '#b7ae9f'], metal: [5, '#45484b'], azotea: [6, '#b5b1a8'], luz: [7, '#f3efe4'],
}
export const ficha = {
  name: 'Punto Valle', center: [-100.35436, 25.65904], height_m: 51, height_source: ESTIMADA,
  visor: {
    categoria: 'Puentes y espacio público', alias: ['Punto Valle The Town Center'], estimada: true,
    quita: [[-124, 42, 30], [-81, 27, 30], [-38, 13, 30], [5, -1, 30], [47, -16, 30], [90, -29, 30], [128, -40, 26]],
    vista: { zoom: 16.8, rumbo: 318, inclinacion: 62 },
  },
}

// u corre a lo largo de Río Missouri, de Gómez Morín (-) a Ricardo Margáin (+); v crece hacia el norte.
const L = lugar(0, 0, 18.3)
const entre = (pts, u) => { // línea quebrada [[u, valor]...]
  if (u <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (u - a) / (b - a) }
  return pts.at(-1)[1]
}
/** Recorta un polígono [[u, y]...] a la parte donde d(u, y) >= 0. */
const recorta = (p, d) => p.flatMap((a, i) => {
  const b = p[(i + 1) % p.length], x = d(...a), y = d(...b), t = x / (x - y), s = x >= 0 ? [a] : []
  return x * y < 0 ? [...s, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]] : s
})

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(33), tono = (m = 0.3) => 1 - m / 2 + m * r()
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  /** Polígono (u, y) sobre una fachada que mira al sur (s = 1) o al norte (s = -1); v(u) es su profundidad. */
  const cara = (q, s, v, p, t) => { if (q.length > 2) f.cara((s > 0 ? q : [...q].reverse()).map(([u, y]) => L.at(u, y, v(u))), p, t) }
  /** Losa delgada que sigue una fachada quebrada. */
  const losa = (us, s, v, y, g, sale, fondo, p) => {
    for (let i = 0; i + 1 < us.length; i++) {
      const [a, b] = [us[i], us[i + 1]], e = (u) => v(u) - s * sale, d = (u) => v(u) + s * fondo
      cara([[a, y], [b, y], [b, y + g], [a, y + g]], s, e, p)
      for (const [yy, arriba] of [[y + g, 1], [y, -1]]) {
        const q = [L.at(a, yy, e(a)), L.at(b, yy, e(b)), L.at(b, yy, d(b)), L.at(a, yy, d(a))]
        f.cara(s * arriba > 0 ? q : q.reverse(), p, arriba > 0 ? 1 : 0.7)
      }
    }
  }
  /** Dos plantas comerciales con terraza, barandal de cristal y techo volado. */
  const barra = (u0, u1, v0, v1, { oeste = 0, este = 0, sur = 4, norte = 2 } = {}) => {
    const [a, b, c, d] = [u0 + oeste, u1 - este, v0 + sur, v1 - norte]
    caja(a, b, c, d, -1, 8.2, 'concreto', null)
    caja(u0, u1, v0, v1, 8.2, 9.2, 'blanco')
    caja(a + 1, b - 1, c + 1.5, d - 1, 9.2, 16.4, 'concreto', null)
    caja(u0 + 1.4, u1 - 1.4, v0 + 1.4, v1 - 0.8, 16.4, 17.3, 'metal', 'azotea')
    const q = L.pl(u0, u1, v0, v1), w = L.pl(a, b, c, d), k = L.pl(a + 1, b - 1, c + 1.5, d - 1), n = (l) => Math.max(1, Math.round(l / (detalle ? 7 : 40)))
    for (const [i, l] of [[0, b - a], [1, d - c], [2, b - a], [3, d - c]]) {
      const j = (i + 1) % 4, m = n(l)
      vanos(f, w[i], w[j], m, 0.3, l / m * 0.8, 5.4, 'ventana'); vanos(f, k[i], k[j], m, 9.4, l / m * 0.84, 5.6, 'ventana')
      f.cara([[q[i][0], 9.2, q[i][1]], [q[j][0], 9.2, q[j][1]], [q[j][0], 10.4, q[j][1]], [q[i][0], 10.4, q[i][1]]], 'vidrio', 1.15)
      if (detalle) f.cara([[q[j][0], 9.2, q[j][1]], [q[i][0], 9.2, q[i][1]], [q[i][0], 10.4, q[i][1]], [q[j][0], 10.4, q[j][1]]], 'vidrio', 1.05)
    }
  }

  // Basamentos sobre Río Missouri; entre los dos queda la plaza abierta hacia el andador.
  barra(-158, -47, -40, 11.5, { oeste: 8, norte: 3 })
  barra(24, 162, -40, -4.5, { este: 5 })
  if (detalle) for (const [a, b] of [[-140, -50], [28, 156]]) { // pérgola de acero sobre la banqueta
    for (let u = a; u <= b; u += 4) caja(u, u + 0.35, -44, -40, 7.7, 8.1, 'metal')
    caja(a, b, -44.3, -43.9, 7.6, 8.2, 'metal')
  }
  // Pabellones de techo oscuro que bajan hacia la plaza.
  for (const [a, b, v0, v1, y] of [[-47, -33, -39, -25, 11.5], [-37, -21, -42, -30, 5.5]]) {
    caja(a, b - 2, v0 + 2, v1 - 1, -1, y, 'ventana', null)
    f.prisma(L.pl(a, b, v0, v1), y, [y + 2.4, y + 0.7, y + 0.7, y + 2.4], 'metal')
  }

  // Hotel: siete pisos de piedra oscura que terminan en un gran plano inclinado con lucarnas.
  const hu = (y) => -92 + (50 - y) * 1.37, H0 = 22.2, HP = 3.95, VS = -33.5, VN = -14, UO = -148
  const cortes = [-148, -134, -118, -103, -88, -72, -56]
  const quiebre = (k, s) => (u) => (s > 0 ? VS : VN) + s * entre(cortes.map((c, i) => [c, i === cortes.length - 1 ? 0 : 0.75 * Math.sin(k * 2.1 + i * 2.4 + s)]), Math.min(u, 200))
  caja(-151, -58, VS - 1.5, VN + 1.5, 17.3, 21.4, 'vidrio', 'azotea'); caja(-151.6, -56, VS - 2, VN + 2, 21.4, H0, 'blanco')
  for (let k = 0; k < 7; k++) {
    const y0 = H0 + k * HP, y1 = y0 + HP + (k === 6 ? 1.1 : 0), limite = (u, y) => hu(y) - u
    for (const s of [1, -1]) {
      const v = quiebre(k, s)
      for (let i = 0; i < cortes.length; i++) {
        const a = cortes[i], b = cortes[i + 1] ?? hu(y0) + 1
        cara(recorta([[a, y0], [b, y0], [b, y1], [a, y1]], limite), s, v, 'piedra', tono(0.16))
        const n = detalle ? 4 : 0, claro = (u) => v(u) - s * 0.12
        for (let j = 0; j < n; j++) {
          const c = a + (b - a) * (j + 0.5) / n + (k % 2 ? 0.6 : -0.6)
          if (c + 1.6 < hu(y0 + 3)) cara([[c - 0.85, y0 + 0.8], [c + 0.85, y0 + 0.8], [c + 0.85, y0 + 3.1], [c - 0.85, y0 + 3.1]], s, claro, 'ventana', tono(0.5))
        }
      }
      if (!detalle) cara([[UO + 1, y0 + 1], [hu(y0 + 3) - 1, y0 + 1], [hu(y0 + 3) - 1, y0 + 2.9], [UO + 1, y0 + 2.9]], s, () => (s > 0 ? VS - 0.8 : VN + 0.8), 'ventana', 0.85)
      if (detalle && k) losa([...cortes.filter((c) => c < hu(y0) - 2), hu(y0)], s, v, y0 - 0.15, 0.3, 0.45, 0.9, 'blanco')
    }
    // Cabecera hacia Gómez Morín, también quebrada.
    const vs = quiebre(k, 1)(UO), vn = quiebre(k, -1)(UO), vm = (vs + vn) / 2, um = UO - 1.4 * Math.sin(k * 1.9 + 1) - 0.8
    for (const [[p, a], [q, b]] of [[[UO, vn], [um, vm]], [[um, vm], [UO, vs]]]) {
      const w = (t, y, o = 0) => L.at(p + (q - p) * t - o, y, a + (b - a) * t)
      f.cara([w(0, y0), w(1, y0), w(1, y1), w(0, y1)], k === 6 ? 'vidrio' : 'piedra', tono(0.16))
      if (k < 6 && detalle) for (const t of [0.25, 0.72]) f.cara([w(t - 0.09, y0 + 0.8, 0.12), w(t + 0.09, y0 + 0.8, 0.12), w(t + 0.09, y0 + 3.1, 0.12), w(t - 0.09, y0 + 3.1, 0.12)], 'ventana', tono(0.5))
    }
    for (const y of k ? [y0 - 0.15, y0 + 0.15] : []) {
      const p = [[um - 0.9, vm], [UO - 0.7, vs - 0.4], [UO + 6, vs - 0.4], [UO + 6, vn + 0.4], [UO - 0.7, vn + 0.4]].map(([u, v]) => L.at(u, y, v))
      f.cara(y > y0 ? p : p.reverse(), 'blanco', y > y0 ? 1 : 0.7)
    }
    if (k) for (const [p, a, q, b] of [[UO - 0.7, vn + 0.4, um - 0.9, vm], [um - 0.9, vm, UO - 0.7, vs - 0.4]]) f.cara([L.at(p, y0 - 0.15, a), L.at(q, y0 - 0.15, b), L.at(q, y0 + 0.15, b), L.at(p, y0 + 0.15, a)], 'blanco')
  }
  caja(UO, hu(50), VS + 0.5, VN - 0.5, 49.4, 49.85, 'azotea')
  caja(-138, -100, -20, -15.5, 49.8, 51, 'metal', 'azotea')
  torno(f, L.pt(-140, -26), [[4.2, 49.8], [3.4, 50.5], [0, 51]], detalle ? 10 : 6, 'blanco')
  perfil(f, L, [[hu(50.9) - 1.5, 50.9], [hu(18) - 1.5, 18], [hu(18) + 0.8, 18], [hu(50.9) + 0.8, 50.9]], VS - 1.2, VN + 1.2, 'blanco', 'concreto')
  if (detalle) for (let i = 0; i < 6; i++) for (const [j, v] of [-30, -25.5, -21, -17].entries()) {
    if ((i * 5 + j * 3) % 7 === 0) continue
    const y = 46.5 - i * 4.1 - (j % 2) * 0.9, w = (yy, vv, o) => L.at(hu(yy) + 0.8 + o * 0.6, yy + o * 0.8, vv)
    f.cara([w(y - 1.7, v - 1.1, 0.06), w(y - 1.7, v + 1.1, 0.06), w(y, v + 1.1, 0.06), w(y, v - 1.1, 0.06)], 'metal', 0.8)
    f.cara([w(y - 1.2, v - 1.3, 1.3), w(y - 1.2, v + 1.3, 1.3), w(y, v + 1.3, 0.1), w(y, v - 1.3, 0.1)], 'concreto', 1.1) // tapa levantada
    f.cara([w(y, v - 1.3, 0.1), w(y, v + 1.3, 0.1), w(y - 1.2, v + 1.3, 1.3), w(y - 1.2, v - 1.3, 1.3)], 'metal')
  }

  // Oficinas: cinco pisos de cristal con losas quebradas; el vientre se levanta sobre la plaza.
  const O0 = 19.2, OP = 5, UE = 156, ou = (y) => -47 + (45 - y) * 1.25, B = [[-25, 27], [8, 25], [32, O0], [UE, O0]], panza = (u) => entre(B, u)
  const nudos = [-50, -25, 8, 32, 74, 116, UE], os = [[0, 1, -0.4, 0.8, -0.6], [0.2, -0.8, 1, -0.5, 0.9], [1.3, 0.2, 1.5, 0.4, 1.7], [-0.6, 0.9, -0.7, 0.7, -1], [0.7, -0.3, 0.8, -0.9, 0]]
  for (let k = 0; k < 5; k++) {
    const y0 = O0 + k * OP, y1 = y0 + OP, q = os[k], ue = UE + [0, 0.5, 2.6, -1.2, -1.6][k]
    const orilla = (s) => (u) => (s > 0 ? -31 : -9.5) - s * entre([[-25, 0], [8, q[0]], [32, q[1]], [74, q[2]], [116, q[3]], [UE, q[4]]], u)
    for (const s of [1, -1]) {
      const v = orilla(s)
      for (let i = 0; i + 1 < nudos.length; i++) {
        const a = nudos[i], b = i === nudos.length - 2 ? ue : nudos[i + 1], n = detalle ? Math.round((b - a) / 4.2) : 1
        for (let j = 0; j < n; j++) {
          const c = a + (b - a) * j / n, d = a + (b - a) * (j + 1) / n
          let p = recorta([[c, y0], [d, y0], [d, y1], [c, y1]], (u, y) => u - ou(y))
          if (p.length > 2 && i < 3) p = recorta(p, (u, y) => y - panza(u))
          cara(p, s, v, 'vidrio', tono(0.34))
        }
      }
      const ini = Math.max(ou(y0), k === 1 ? 10 : -99), us = [ini, ...nudos.filter((u) => u > ini + 1 && u < UE), ue]
      if (k > 0) losa(us, s, v, y0 - 0.25, 0.5, detalle ? 0.9 : 0.5, 3, 'blanco')
    }
    const [s, n] = [orilla(1)(UE), orilla(-1)(UE)], m = (s + n) / 2, up = ue + [0.8, 0.3, 1, 2, 2.4][k]
    for (const [[p, a], [t, b]] of [[[ue, s], [up, m]], [[up, m], [ue, n]]]) {
      const z = detalle ? 3 : 1
      for (let j = 0; j < z; j++) { const w = (x, y) => L.at(p + (t - p) * x, y, a + (b - a) * x); f.cara([w(j / z, y0), w((j + 1) / z, y0), w((j + 1) / z, y1), w(j / z, y1)], 'vidrio', tono(0.34)) }
    }
    if (k) for (const [y, ord] of [[y0 + 0.25, 1], [y0 - 0.25, -1]]) { const p = [L.at(ue - 6, y, s - 0.5), L.at(ue + 0.9, y, s - 0.5), L.at(up + 1.1, y, m), L.at(ue + 0.9, y, n + 0.5), L.at(ue - 6, y, n + 0.5)]; f.cara(ord > 0 ? p : p.reverse(), 'blanco', ord > 0 ? 1 : 0.7) }
    if (k) for (const [[p, a], [t, b]] of [[[ue + 0.9, s - 0.5], [up + 1.1, m]], [[up + 1.1, m], [ue + 0.9, n + 0.5]]]) f.cara([L.at(p, y0 - 0.25, a), L.at(t, y0 - 0.25, b), L.at(t, y0 + 0.25, b), L.at(p, y0 + 0.25, a)], 'blanco')
  }
  const techo = [[ou(45.4) - 1, -32.2], [30, -33], [116, -31.8], [158, -32.6], [160.4, -20], [157.5, -8], [40, -7.6], [ou(45.4) - 1, -8.6]].map(([u, v]) => L.pt(u, v))
  solido(f, techo, 44.2, 45.5, 'blanco', 'azotea'); tapa(f, [...techo].reverse().map(([x, z]) => [x, z]), 44.2, 'blanco')
  // Canto inclinado, faja blanca del vientre y plafón.
  perfil(f, L, [[ou(45), 45], [ou(27), 27], [ou(27) + 1.6, 25.6], [ou(27) - 1.4, 25.6], [ou(45) - 1.6, 45]], -32, -8.5, 'blanco')
  for (let i = 0; i < 2; i++) { const [a, p] = B[i], [b, q] = B[i + 1]; perfil(f, L, [[a, p - 1.5], [b, q - 1.7], [b, q + 0.2], [a, p + 0.2]], -32.4, -8.1, 'blanco', 'concreto') }
  caja(32, 154, -29.5, -11, 17.3, O0, 'metal', null); caja(31, 157, -32, -8.5, O0 - 0.4, O0 + 0.2, 'blanco')
  for (const u of [-24, -6, 13]) for (const v of [-28, -12]) caja(u - 1.3, u + 1.3, v - 0.8, v + 0.8, -1, panza(u) - 1.2, 'concreto', null)
  for (const [a, b, v0, v1, h] of [[-20, 14, -25, -15, 47.6], [40, 58, -22, -14, 46.8], [98, 124, -24, -15, 47.2]]) caja(a, b, v0, v1, 45.4, h, 'azotea')

  // Barra norte: comercio, terraza curva sobre el andador y cines.
  const andador = [[-164, 18.3], [-147, 18.3], [-127, 18.7], [-118, 16.8], [-109, 12.8], [-98, 12.6], [-92, 11.3], [-84, 6.9], [-73, 6.7], [-64, 4.6], [-54, 1.5], [-32, 2.3], [31, 15], [46, 10], [66, 6.6]]
  const norte = [...andador, [161, 11.6], [158, 32.4], [96, 32.5], [95, 44], [-163.6, 44]]
  const planta = (mete) => norte.map(([u, v], i) => L.pt(Math.min(Math.max(u, -160 + mete), 159 - mete), i < andador.length + 1 ? v + mete : v - Math.min(mete, 1)))
  const bajo = planta(4), losa9 = planta(0)
  solido(f, bajo, -1, 8, 'concreto', null); solido(f, losa9, 8, 9.1, 'blanco'); tapa(f, [...losa9].reverse(), 8, 'blanco', 0.75)
  const alto = planta(6); solido(f, alto, 9, 17, 'concreto', 'azotea')
  for (let i = 0; i < andador.length; i++) {
    const l = (q) => Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), n = (q) => Math.max(1, Math.round(l(q) / (detalle ? 7 : 60)))
    if (l(bajo) > 3) vanos(f, bajo[i], bajo[i + 1], n(bajo), 0.3, l(bajo) / n(bajo) * 0.8, 5.2, 'ventana')
    if (l(alto) > 3) vanos(f, alto[i], alto[i + 1], n(alto), 9.4, l(alto) / n(alto) * 0.8, 5.2, 'ventana')
    const [a, b] = [losa9[i], losa9[i + 1]]
    f.cara([[a[0], 9.1, a[1]], [b[0], 9.1, b[1]], [b[0], 10.3, b[1]], [a[0], 10.3, a[1]]], 'vidrio', 1.15)
  }
  caja(-157, -24, 21, 42, 17, 23.4, 'concreto', 'azotea'); caja(-158, -23, 19.5, 43, 23.4, 24.4, 'blanco', 'azotea')
  caja(46, 94, 14, 42, 17, 21, 'concreto', 'azotea'); caja(94, 155, 17, 30.5, 17, 20.6, 'concreto', 'azotea')
  f.prisma(L.pl(-22, 45, 13, 42.5), 17, [33, 33, 26.5, 26.5], 'concreto', 'azotea')
  for (const [a, b] of [[-150, -30], [50, 90]]) { const q = L.pl(a, b, a < 0 ? 21 : 14, 42), n = detalle ? 10 : 1; vanos(f, q[0], q[1], n, 18, (b - a) / n * 0.86, 3.4 - (a > 0 ? 1 : 0), 'vidrio'); vanos(f, q[2], q[3], n, 18, (b - a) / n * 0.5, 2, 'ventana') }
  if (detalle) for (const [a, b, v, h] of [[-120, -108, 30, 26], [-84, -70, 33, 26.2], [-48, -40, 29, 25.8], [60, 74, 28, 22.6], [110, 124, 23, 22]]) caja(a, b, v - 3, v + 3, 20, h, 'metal', 'azotea')
  // Puentes de cristal del andador y elevador panorámico.
  for (const [u, v0, v1, y] of [[50, -5, 11, 9], [50, -5, 11, 14.2], [-62, 11, 6, 9]]) {
    const [a, b] = [Math.min(v0, v1), Math.max(v0, v1)]
    caja(u - 2, u + 2, a, b, y - 0.9, y, 'metal'); caja(u - 2, u - 1.85, a, b, y, y + 1.2, 'vidrio'); caja(u + 1.85, u + 2, a, b, y, y + 1.2, 'vidrio')
  }
  caja(47, 53, -5, 12, 18, 18.4, 'metal'); caja(53, 56.4, 1, 4.4, -1, 19.5, 'vidrio', 'metal')

  // Letrero de la esquina de Gómez Morín.
  caja(-165.4, -164.2, -14, 12, -1, 0.7, 'concreto')
  const letra = (v, a) => caja(-165, -164.6, v - a / 2, v + a / 2, 0.8, 2.9, 'luz')
  if (detalle) { for (const v of [6.4, 4.4, 2.4, 0.4, -1.6, -5, -7, -9, -11, -13]) letra(v, 1.4); f.placa(Array.from({ length: 12 }, (_, i) => [1.7 * Math.cos(i * Math.PI / 6), 2.3 + 1.7 * Math.sin(i * Math.PI / 6)]), 0.4, (u, y, w) => L.at(-164.8 + w, y, 9.6 + u), 'luz') } else caja(-165, -164.6, -13.7, 11, 0.8, 2.9, 'luz')
  return f
}
