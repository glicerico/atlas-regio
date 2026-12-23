// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, piel } from '../piezas.mjs'
import { graderio } from '../estadio.mjs'

export const PANELES = { concreto: [0, '#b3aa9a'], sombra: [1, '#4b4a49'], amarillo: [2, '#dfa92c'], azul: [3, '#22458c'], pasto: [4, '#5d9a45'], raya: [5, '#f2f5ee'], piedra: [6, '#6f7072'], luz: [7, '#eef1ea'] }
export const ficha = {
  name: 'Estadio Universitario (El Volcán)', center: [-100.31199, 25.72255], height_m: 33, height_source: ESTIMADA,
  visor: { categoria: 'Deporte', alias: ['Estadio Tigres', 'El Volcán'], estimada: true, quita: [[0, 0, 88], [-95, -40, 14]], vista: { zoom: 16.8, rumbo: 220, inclinacion: 60 } },
}
const CONTORNO = [[-80.3, 43.8], [-87.9, 15.7], [-90, -1.4], [-90.2, -26.5], [-88.1, -46.6], [-84.6, -58.3], [-75.8, -74], [-65.6, -84], [-52.3, -92.3], [-35.3, -99.8], [0.8, -104.6], [31.7, -102], [41.5, -97.9], [54.8, -88.3], [65.5, -76], [74, -62.7], [77.3, -55.5], [87.5, -23], [89.5, -5.9], [90.2, 31.1], [88.3, 45.8], [84.7, 59.5], [76.8, 72.6], [65, 82.9], [54.2, 90], [33.9, 98.7], [17.4, 102.5], [-0.4, 103.8], [-18.9, 103.5], [-30.9, 101.4], [-42.1, 97.4], [-55, 88.4], [-65.7, 76.4], [-71.7, 65.2]]

export function construir(detalle) {
  const f = new Forma(PANELES), N = detalle ? 112 : 36, L = lugar(2, -1, 9.5), e = graderio(f, L, P(CONTORNO), N, { boca: [36, 54.5], cancha: [40, 56] }), g = L.at
  const borde = e.anillo(0, () => 0), boca = e.anillo(1, () => 0), largo = borde.map((a, i) => Math.hypot(boca[i][0] - a[0], boca[i][2] - a[2]))
  const an = (d, y) => borde.map((a, i) => { const t = d / largo[i], b = boca[i]; return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t] })
  const R = 19 // borde de la grada alta

  // Afuera: talud de piedra volcánica, andador con barandal amarillo, muro remetido y la grada alta volada.
  piel(f, [an(-6, -1), an(-3.2, 5.6)], 'piedra', () => 0.95); piel(f, [an(-3.2, 5.6), an(7, 5.6)], 'concreto')
  piel(f, [an(7, 5.6), an(7, 9.4)], 'sombra', (k, i) => (i % 4 ? 1.2 : 0.7)); piel(f, [an(7, 9.4), an(4.6, 9.4), an(4.6, 9.9), an(7, 9.9)], 'concreto'); piel(f, [an(7, 9.9), an(7, 11.5)], 'sombra')
  if (detalle) for (let k = 0; k < 3; k++) { const d = 7 - k * 2.27, y = 11.5 + k * 2; piel(f, [an(d, y), an(d - 2.27, y), an(d - 2.27, y + 2)], 'concreto', (m) => (m ? 0.66 : 0.4)) }
  else piel(f, [an(7, 11.5), an(0.2, 17.5)], 'concreto', () => 0.5)
  piel(f, [an(0.2, 17.5), an(-0.1, 17.6), an(-0.1, R)], 'concreto', (k, i) => (i % 8 < 6 ? 1.25 : 0.9)); piel(f, [an(-0.1, R), an(0.8, R), an(0.8, R - 0.9)], 'concreto')
  if (detalle) {
    const q = [an(6.4, 5.6), an(6.2, 11), an(-0.5, 17.2), an(-0.5, R)]
    for (let i = 0; i < N; i += 2) { f.tubo(q[0][i], q[1][i], 0.42, 'azul', 4); f.tubo(q[1][i], q[2][i], 0.55, 'azul', 4); f.tubo(q[2][i], q[3][i], 0.42, 'azul', 4) }
    const b = [an(-3, 5.6), an(-3, 6.7), an(-3, 6.15)]
    for (let i = 0; i < N; i += 2) { const j = (i + 2) % N; f.tubo(b[1][i], b[1][j], 0.1, 'amarillo', 3); f.tubo(b[2][i], b[2][j], 0.07, 'amarillo', 3); f.tubo(b[0][i], b[1][i], 0.07, 'amarillo', 3) }
  }

  // Gradas: butacas amarillas con un bloque azul al surponiente y pasillos más oscuros.
  const lado = (i) => { const a = Math.atan2(e.norte(i), e.este(i)) * 180 / Math.PI; return a < 0 ? a + 360 : a }, azules = (i) => { const a = lado(i); return (a > 212 && a < 236) }
  const luz = (k, i) => (k % 2 ? 0.92 : 1.02) * (detalle && i % 5 === 3 ? 0.62 : 1)
  const butacas = (a, b, filas) => {
    const p = ([d, y]) => (d < 1 ? e.gradas(d, y) : an(d, y)), en = (t) => { const [m, n] = [p(a), p(b)]; return m.map((v, i) => v.map((x, k) => x + (n[i][k] - x) * t)) }
    piel(f, Array.from({ length: filas + 1 }, (_, k) => en(k / filas)), (k, i) => (azules(i) ? 'azul' : 'amarillo'), luz)
  }
  butacas([1.2, R - 0.9], [10.5, 13.4], detalle ? 2 : 1)
  piel(f, [an(10.5, 13.4), an(10.5, 12.5)], 'raya', () => 0.85); piel(f, [an(10.5, 12.5), an(12, 12.3), an(12, 11.5)], 'azul', () => 0.7); piel(f, [an(12, 11.5), an(14, 11.3), an(14, 9.8)], 'sombra')
  const baja = an(14, 9.8), fondo = e.gradas(1, 1.6), medio = (t, y) => baja.map((v, i) => [v[0] + (fondo[i][0] - v[0]) * t, y, v[2] + (fondo[i][2] - v[2]) * t])
  const tono = (k, i) => (azules(i) ? 'azul' : 'amarillo')
  piel(f, detalle ? [baja, medio(0.28, 7.7), medio(0.55, 5.6)] : [baja, medio(0.55, 5.6)], tono, luz); piel(f, [medio(0.55, 5.6), medio(0.57, 4.6)], 'azul', () => 0.6)
  piel(f, detalle ? [medio(0.57, 4.6), medio(0.8, 3), fondo] : [medio(0.57, 4.6), fondo], tono, luz); piel(f, [fondo, e.gradas(1, 0.5)], 'azul', () => 0.6)
  e.campo('pasto', 'raya')

  // Caja con lados paralelos a la cancha.
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  const orilla = (u, v) => { // punto del borde más cercano a la dirección local (u, v)
    const w = Math.atan2(v, u); return borde[Math.round((w < 0 ? w + 2 * Math.PI : w) / (2 * Math.PI) * N) % N]
  }
  const local = ([x, , z]) => { const [o, a, b] = [L.pt(0, 0), L.pt(1, 0), L.pt(0, 1)], d = [x - o[0], z - o[1]]; return [d[0] * (a[0] - o[0]) + d[1] * (a[1] - o[1]), d[0] * (b[0] - o[0]) + d[1] * (b[1] - o[1])] }

  // Cuatro torres de luz por costado, con manta vertical bajo las lámparas.
  for (const s of [-1, 1]) for (const v of [-54, -19, 19, 54]) {
    const [u, w] = local(orilla(s * 88, v)), c = u + s * 0.6
    if (detalle) {
      for (const k of [-2.6, 2.6]) f.tubo(g(c, 15.5, w + k), g(c, 30, w + k), 0.28, 'sombra', 4)
      for (const y of [21, 28.6]) f.tubo(g(c, y, w - 2.6), g(c, y, w + 2.6), 0.18, 'sombra', 3)
      for (const y of [30, 31.05, 32.1]) { caja(c - 0.35, c + 0.35, w - 6.2, w + 6.2, y, y + 0.9, 'sombra'); const x = c - s * 0.42, q = [g(x, y + 0.1, w + 5.9), g(x, y + 0.1, w - 5.9), g(x, y + 0.8, w - 5.9), g(x, y + 0.8, w + 5.9)]; f.cara(s > 0 ? q.reverse() : q, 'luz') }
    } else caja(c - 0.35, c + 0.35, w - 6.2, w + 6.2, 30, 33, 'luz')
    caja(c - 0.2, c + 0.2, w - 2.4, w + 2.4, 21.2, 28.4, 'azul')
  }
  // Marcador de la cabecera sur: armazón, pantalla hacia la cancha y dos franjas de anuncios.
  const z = local(orilla(0, -100))[1] + 2.5
  caja(-14, 14, z - 0.8, z, 20.6, 30.4, 'sombra'); caja(-14, 14, z - 0.4, z + 0.3, 17, 18.5, 'raya'); caja(-14, 14, z - 0.4, z + 0.3, 18.9, 20.4, 'amarillo')
  const hoja = (u0, u1, y0, y1, panel) => f.cara([g(u1, y0, z + 0.1), g(u0, y0, z + 0.1), g(u0, y1, z + 0.1), g(u1, y1, z + 0.1)], panel)
  hoja(-6.2, 6.2, 21.4, 28.4, 'luz')
  if (detalle) { for (const s of [-1, 1]) { hoja(s * 10 - 3, s * 10 + 3, 21.4, 24.4, 'azul'); hoja(s * 10 - 3, s * 10 + 3, 25, 28.4, 'amarillo'); for (const u of [6, 13]) { f.tubo(g(s * u, 5.6, z - 4), g(s * u, 20.6, z - 0.4), 0.3, 'sombra', 4); f.tubo(g(s * u, 14, z - 2.2), g(s * u, 29.8, z - 0.9), 0.2, 'sombra', 3) } } }
  // Palcos de prensa del poniente, con losa volada.
  const o = local(orilla(-90, 0))[0]
  caja(o + 1.4, o + 7, -30, 30, 14, 20.4, 'concreto'); caja(o + 0.6, o + 9.4, -32, 32, 22.6, 23.1, 'concreto', 'raya'); caja(o + 1.8, o + 6.4, -30, 30, 20.4, 22.6, 'sombra')
  if (detalle) for (let v = -30; v <= 30; v += 6) f.tubo(g(o + 6.9, 20.4, v), g(o + 6.9, 22.6, v), 0.16, 'raya', 4)
  if (!detalle) return f

  // Astas con banderines en el borde.
  for (let i = 3; i < N; i += 7) { const [x, , y] = an(0.4, 0)[i]; f.tubo([x, R, y], [x, R + 5.5, y], 0.07, 'raya', 3); const k = (i + 1) % N, [a, , b] = an(0.4, 0)[k], t = 1.7 / Math.hypot(a - x, b - y), m = [x + (a - x) * t, y + (b - y) * t], c = i % 2 ? 'amarillo' : 'azul'; f.cara([[x, R + 4.4, y], [m[0], R + 4.4, m[1]], [m[0], R + 5.4, m[1]], [x, R + 5.4, y]], c); f.cara([[x, R + 5.4, y], [m[0], R + 5.4, m[1]], [m[0], R + 4.4, m[1]], [x, R + 4.4, y]], c) }
  return f
}
