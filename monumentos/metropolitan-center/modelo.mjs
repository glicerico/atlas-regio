// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { P, lugar, piel, tapa, vano } from '../piezas.mjs'

export const PANELES = {
  vidrio: [0, '#2875ad'], vidrio2: [1, '#2c3b47'], ventana: [2, '#5c7588'], blanco: [3, '#e9e6de'],
  azotea: [4, '#b3aea3'], sombra: [5, '#20303d'], luz: [6, '#f4f6f7'], verde: [7, '#6f8f55'],
}
export const ficha = {
  name: 'Metropolitan Center', center: [-100.3326, 25.6499], height_m: 181,
  height_source: 'https://www.skyscrapercenter.com/building/metropolitan-center-torre-ii/17624',
  visor: { categoria: 'Torres', quita: [[-81, 20, 14], [-58.1, -30.3, 9]], vista: { zoom: 16.4, rumbo: 150, inclinacion: 66 } },
}
const G = 16.1, PISO = 3.7, PLAZA = 21

/**
 * Torre de dos cuerpos: a lo ancho (poniente a oriente), b a lo largo. Las caras norte y sur son planas y suben con el remate;
 * las otras llevan cintas claras y balcones. `t` va de 0 en el poniente a 1 en el oriente.
 */
const TORRES = [
  { e: -105.5, n: 28.5, a: 28, b: 28.5, abajo: (t) => 95 - 2 * Math.sin(t * Math.PI), arriba: (t) => 115 + 11 * (1 - t) ** 1.6, piso: 110,
    curva: (s) => 1.7 * Math.sin(2 * Math.PI * s), cintas: 12.2, columnas: [[0.14, 0.38], [0.72, 0.95]], alta: [0.36, 0.6], balcon: [0.5, 1.5], redondos: null },
  { e: -59, n: -28.4, a: 31, b: 32, abajo: (t) => 128 + 9 * t ** 1.7, arriba: (t) => 165 + 16 * (1 - t) ** 1.6, piso: 160,
    curva: (s) => -1.3 * Math.sin(Math.PI * s), cintas: 14.6, columnas: [[0.14, 0.38], [0.66, 0.9]], alta: [0.4, 0.62], balcon: [0.5, 1.6], redondos: [167, 159] },
]

function torre(f, T, detalle, r) {
  const L = lugar(T.e, T.n, G), nu = detalle ? 8 : 4, A = T.a / 2, B = T.b / 2
  // Contorno antihorario: sur, oriente, norte, poniente. Cada punto guarda su avance t.
  const contorno = (m) => {
    const x = A - m, y = B - m, q = []
    for (let i = 0; i < nu; i++) q.push([-x + 2 * x * i / nu, -y])
    q.push([x, -y], [x, y])
    for (let i = 1; i <= nu; i++) q.push([x - 2 * x * i / nu, y])
    for (let i = 1; i < nu; i++) q.push([-x - T.curva(i / nu), y - 2 * y * i / nu])
    return q
  }
  const anillo = (m, y) => contorno(m).map(([u, v]) => L.at(u, typeof y === 'function' ? y(Math.max(0, Math.min(1, (u + A) / T.a))) : y, v))
  const vidrios = (m, y0, y1) => {
    const a = anillo(m, y0), b = anillo(m, y1), n = a.length, h = detalle ? PISO * 2 : 40
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      for (let y = y0; y < Math.max(b[i][1], b[j][1]) - 0.01; y += h) {
        const yi = Math.max(y + 0.01, Math.min(y + h, b[i][1])), yj = Math.max(y + 0.01, Math.min(y + h, b[j][1]))
        f.cara([[a[i][0], y, a[i][2]], [a[j][0], y, a[j][2]], [b[j][0], yj, b[j][2]], [b[i][0], yi, b[i][2]]], 'vidrio', 0.9 + 0.2 * r())
      }
    }
  }
  const M = 0.9 // cuánto se mete el cuerpo alto
  vidrios(0, PLAZA, T.abajo)
  piel(f, [anillo(0, T.abajo), anillo(M, T.abajo)], 'azotea')
  vidrios(M, 88, T.arriba)
  // El remate es una pantalla: la azotea queda hundida detrás.
  piel(f, [anillo(M, T.arriba), anillo(M + 0.7, T.arriba)], 'blanco')
  piel(f, [anillo(M + 0.7, T.arriba), anillo(M + 0.7, T.piso)], 'blanco', () => 0.85)
  tapa(f, anillo(M + 0.7, T.piso).map(([x, , z]) => [x, z]), T.piso, 'azotea')
  f.prisma(L.pl(-5, 6, -7, 5), T.piso, T.piso + 3.6, 'blanco', 'azotea')
  if (detalle) for (const [u, v] of [[-9, -8], [-9, 0], [9, 8]]) f.prisma(L.pl(u - 1.6, u + 1.6, v - 2, v + 2), T.piso, T.piso + 2, 'azotea')

  // Marcos claros. s = 1 cara norte, s = -1 cara sur.
  const S = 0.4
  const marco = (s, m, u0, u1, ya, yb, k = 1) => { // franja entre las funciones ya(t) y yb(t)
    const v = s * (B - m), w = v + s * S
    for (let i = 0; i < k; i++) {
      const p = u0 + (u1 - u0) * i / k, q = u0 + (u1 - u0) * (i + 1) / k, [i0, i1] = s > 0 ? [q, p] : [p, q], t = (u) => Math.max(0, Math.min(1, (u + A) / T.a))
      f.cara([L.at(i0, ya(t(i0)), w), L.at(i1, ya(t(i1)), w), L.at(i1, yb(t(i1)), w), L.at(i0, yb(t(i0)), w)], 'blanco')
      f.cara([L.at(i0, yb(t(i0)), w), L.at(i1, yb(t(i1)), w), L.at(i1, yb(t(i1)), v), L.at(i0, yb(t(i0)), v)], 'blanco')
      f.cara([L.at(i0, ya(t(i0)), v), L.at(i1, ya(t(i1)), v), L.at(i1, ya(t(i1)), w), L.at(i0, ya(t(i0)), w)], 'blanco', 0.7)
      if (k > 1) continue
      f.cara([L.at(i1, ya(t(i1)), w), L.at(i1, ya(t(i1)), v), L.at(i1, yb(t(i1)), v), L.at(i1, yb(t(i1)), w)], 'blanco')
      f.cara([L.at(i0, ya(t(i0)), v), L.at(i0, ya(t(i0)), w), L.at(i0, yb(t(i0)), w), L.at(i0, yb(t(i0)), v)], 'blanco')
    }
  }
  const base = () => PLAZA, x = A - M
  // Esquinas: cierran el encuentro de los marcos de dos caras.
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const [m, y0, fn] of [[0, PLAZA, T.abajo], [M, T.abajo(i < 0 ? 0 : 1), T.arriba]]) {
    const u = i * (A - m), v = j * (B - m)
    f.prisma(L.pl(Math.min(u, u + i * S), Math.max(u, u + i * S), Math.min(v, v + j * S), Math.max(v, v + j * S)), y0, fn(i < 0 ? 0 : 1) + (m ? 0 : 0.3), 'blanco')
  }
  for (const s of [-1, 1]) {
    marco(s, 0, -A, -A + 2.7, base, T.abajo); marco(s, 0, A - 1.8, A, base, T.abajo)
    marco(s, 0, -A, A, (t) => T.abajo(t) - 1.4, (t) => T.abajo(t) + 0.3, nu)
    marco(s, M, -x, -x + 1.3, T.abajo, T.arriba); marco(s, M, x - 1, x, T.abajo, T.arriba)
    marco(s, M, -x, x, (t) => T.arriba(t) - 1.2, (t) => T.arriba(t), nu)
    // Columnas de ventanas, un renglón por piso.
    const renglones = (t0, t1, m, y0, y1) => {
      const u0 = -A + T.a * t0, u1 = -A + T.a * t1, v = s * (B - m), [a, b] = s > 0 ? [L.pt(u1, v), L.pt(u0, v)] : [L.pt(u0, v), L.pt(u1, v)], l = u1 - u0
      vano(f, a, b, l / 2, y0, l, y1 - y0, 'sombra', { s: 0.08 })
      if (detalle) for (let y = y0 + 0.4; y + 2.4 < y1; y += PISO) for (const q of [0.25, 0.75]) vano(f, a, b, l * q, y, l / 2 - 0.25, 2.3, 'ventana', { s: 0.16, tinte: 0.8 + 0.5 * r() })
    }
    for (const [t0, t1] of T.columnas) renglones(t0, t1, 0, PLAZA + 1.5, Math.min(T.abajo(t0), T.abajo(t1)) - 5)
    renglones(...T.alta, M, T.abajo(0.5) + 2.5, T.arriba(T.alta[1]) - 6)
  }

  // Caras poniente y oriente: cintas claras que siguen la curva y columna de balcones al centro.
  const nv = detalle ? 10 : 4
  for (const s of [-1, 1]) {
    const cara = (m, k, sal = 0) => { const y = B - m, q = s < 0 ? k : 1 - k; return [s < 0 ? -(A - m) - T.curva(q) - sal : A - m + sal, y - 2 * y * q] }
    const cinta = (m, y0, y1, k0 = 0, k1 = 1, sal = S, panel = 'blanco') => {
      const k = Math.max(1, Math.round(nv * (k1 - k0)))
      for (let i = 0; i < k; i++) {
        const p = k0 + (k1 - k0) * i / k, q = k0 + (k1 - k0) * (i + 1) / k, [a, b, c, d] = [cara(m, p, sal), cara(m, q, sal), cara(m, p), cara(m, q)]
        f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], panel)
        if (sal < 0.3) continue
        f.cara([L.at(a[0], y1, a[1]), L.at(b[0], y1, b[1]), L.at(d[0], y1, d[1]), L.at(c[0], y1, c[1])], panel)
        f.cara([L.at(c[0], y0, c[1]), L.at(d[0], y0, d[1]), L.at(b[0], y0, b[1]), L.at(a[0], y0, a[1])], panel, 0.7)
      }
    }
    const bajo = T.abajo(s < 0 ? 0 : 1), alto = T.arriba(s < 0 ? 0 : 1), an = 2.2 / T.b
    cinta(0, PLAZA, bajo + 0.3, 0, an); cinta(0, PLAZA, bajo + 0.3, 1 - an, 1)
    cinta(M, bajo, alto, 0, an / 2); cinta(M, bajo, alto, 1 - an / 2, 1)
    for (let y = bajo; y > PLAZA + 4; y -= T.cintas) cinta(0, y - 1.4, y + 0.3)
    cinta(M, alto - 1, alto)
    const [c, w] = T.balcon, k0 = c - w / T.b, k1 = c + w / T.b, tope = T.redondos ? T.redondos[s < 0 ? 0 : 1] : alto - 9
    cinta(0, PLAZA + 1, bajo - 1, k0, k1, 0.12, 'sombra')
    if (T.redondos) {
      // Balcones de media luna en el cuerpo alto.
      const R = 4.8, m = detalle ? 8 : 4
      for (let y = bajo + 2; y < tope; y += PISO) {
        const media = (rad) => Array.from({ length: m + 1 }, (_, i) => { const k = i / m * Math.PI, [u, v] = cara(M, c); return [u + s * rad * 0.62 * Math.sin(k), v + s * -rad * Math.cos(k)] })
        const q = media(R)
        for (let i = 0; i < m; i++) {
          f.cara([L.at(q[i][0], y, q[i][1]), L.at(q[i + 1][0], y, q[i + 1][1]), L.at(q[i + 1][0], y + 1.3, q[i + 1][1]), L.at(q[i][0], y + 1.3, q[i][1])], 'blanco', 0.92)
          if (detalle) f.cara([L.at(q[i + 1][0], y + 1.35, q[i + 1][1]), L.at(q[i][0], y + 1.35, q[i][1]), L.at(q[i][0], y + PISO, q[i][1]), L.at(q[i + 1][0], y + PISO, q[i + 1][1])].reverse(), 'sombra', 0.9)
        }
        f.cara(q.map(([u, v]) => L.at(u, y + 1.3, v)), 'azotea'); f.cara([...q].reverse().map(([u, v]) => L.at(u, y, v)), 'blanco', 0.6)
      }
    } else cinta(M, bajo + 1, tope, k0, k1, 0.12, 'sombra')
    if (detalle) for (let y = PLAZA + 3; y < (T.redondos ? bajo : tope) - 2; y += PISO) if (Math.abs(y - bajo) > 2) cinta(y > bajo ? M : 0, y, y + 1.1, k0, k1, 0.75)
  }
}

// Plaza comercial: contorno antihorario; el arco del norte es el patio de restaurantes.
const PLANTA = [[-136.5, 69.4], [-142.3, 60.7], [-153.4, 22.4], [-90.5, 6.9], [-102.5, -36.5], [-47.1, -52], [-23.5, 27.5], [-52.3, 35.9], [-40.5, 76.5], [-76, 86], [-74.9, 74.5], [-77.3, 66.6], [-84.9, 58.5], [-95.3, 56.5], [-107.4, 59], [-117.5, 65.4], [-121.9, 73.7]]

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(57), q = P(PLANTA), n = q.length
  for (let i = 0; i < n; i++) {
    const a = q[i], b = q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = { r, detalle, variacion: 0.35, vidrio: 'vidrio2' }
    const ancho = (y0, y1, panel, s) => vano(f, a, b, l / 2, y0, l, y1 - y0, panel, { s })
    if (i >= 2 && i <= 7) { // sur y oriente: muros claros casi ciegos
      muro(f, a, b, -1, 22, { ...o, vidrio: 'blanco', variacion: 0, piso: 23, pano: 60 })
      if (i === 5 || i === 3) for (let k = 0; k < 4; k++) { const t = l * (0.3 + 0.17 * k); vano(f, a, b, t, 13, 5.6, 5, 'blanco', { s: 0.3 }); vano(f, a, b, t, 13.6, 4.4, 3.8, 'vidrio2', { s: 0.4 }) }
    } else if (i >= 9) { // patio y remates: terrazas de cristal con losas claras
      muro(f, a, b, -1, 20.5, { ...o, piso: 4.3, pano: 4, losa: 'blanco', saliente: i < 16 ? 1.3 : 0.4, canto: 0.8 })
      muro(f, a, b, 20.5, 22, { ...o, vidrio: 'blanco', variacion: 0, piso: 2, pano: 60 })
      if (i > 9 && i < 15) ancho(22, 22.9, 'verde', 0.1)
    } else { // poniente, esquina y ala norte: marco blanco alto con cristal oscuro
      muro(f, a, b, -1, 22, { ...o, vidrio: 'blanco', variacion: 0, piso: 23, pano: 60 })
      const m = Math.max(1, Math.round(l / 13)); for (let k = 0; k < m; k++) vano(f, a, b, l * (k + 0.5) / m, 0, l / m - 2.4, 15.5, 'vidrio2', { s: 0.2, tinte: 0.9 + 0.3 * r() })
      if (detalle) for (const y of [5, 10]) ancho(y, y + 0.7, 'blanco', 0.35)
    }
  }
  // Pretil, azotea y jardines de la terraza.
  const [cx, cz] = P([[-95, 30]])[0], dentro = q.map(([x, z]) => { const d = Math.hypot(cx - x, cz - z); return [x + (cx - x) * 0.6 / d, z + (cz - z) * 0.6 / d] })
  piel(f, [q.map(([x, z]) => [x, 22, z]), dentro.map(([x, z]) => [x, 22, z]), dentro.map(([x, z]) => [x, PLAZA, z])], 'blanco')
  tapa(f, dentro, PLAZA, 'azotea')
  const J = lugar(-81, 20, G)
  for (const [u0, u1, v0, v1] of [[-6, 12, 2, 14], [16, 26, 8, 20], [-6, 14, -16, -6], [-60, -48, 4, 18]]) f.prisma(J.pl(u0, u1, v0, v1), PLAZA, PLAZA + 0.9, 'blanco', 'verde')
  for (const [u0, u1, v0, v1] of [[18, 28, -10, 2], [30, 38, -8, 4]]) f.prisma(J.pl(u0, u1, v0, v1), PLAZA, PLAZA + 4, 'blanco', 'azotea')

  // Cuerpo del letrero en la fachada poniente.
  const [a, b] = [[-142.3, 60.7], [-153.4, 22.4]], g = Math.atan2(a[0] - b[0], a[1] - b[1]) * 180 / Math.PI
  const F = lugar((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g + 90) // frente al poniente: u de norte a sur
  f.prisma(F.pl(-9.5, 9.5, -2.2, 4), -1, 25.5, 'blanco', 'azotea')
  const [p, s] = [F.pt(-9.5, -2.2), F.pt(9.5, -2.2)]
  vano(f, p, s, 9.5, 0, 14.4, 21, 'vidrio2'); vano(f, p, s, 9.5, 17.2, 14.4, 0.25, 'blanco', { s: 0.2 })
  const letras = (m, y, alto, paso) => { for (let i = 0; i < m; i++) vano(f, p, s, 9.5 + (i - (m - 1) / 2) * paso, y, paso * 0.68, alto, 'luz', { s: 0.3 }) }
  if (detalle) { letras(12, 18.7, 1.7, 1.06); letras(6, 17.6, 0.8, 0.62) } else vano(f, p, s, 9.5, 18.6, 12, 1.7, 'luz', { s: 0.3 })

  for (const T of TORRES) torre(f, T, detalle, r)
  return f
}
