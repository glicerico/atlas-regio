// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, lugar, perfil, piel, solido, tapa, torno, vano } from '../piezas.mjs'

export const PANELES = { acero: [0, '#585b5d'], oxido: [1, '#775b4b'], lamina: [2, '#a3a5a1'], vidrio: [3, '#56717c'], pasto: [4, '#94925f'], concreto: [5, '#c0b9ab'], luz: [6, '#e8702e'], blanco: [7, '#ece8de'] }
export const ficha = {
  name: 'Horno 3 (Museo del Acero)', center: [-100.28272, 25.67633], height_m: 70,
  height_source: 'https://www.dezeen.com/2008/09/05/horno-3-by-grimshaw/',
  visor: { categoria: 'Museos y cultura', alias: ['Horno3', 'Horno Tres', 'Museo del Acero'], quita: [[0, 0, 42], [-46, 1, 14], [-40, -28, 10]], vista: { zoom: 17.6, rumbo: 62, inclinacion: 72 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), n = detalle ? 18 : 8
  // Plano del museo en metros: el horno alto es el origen, u al oriente y v al norte (girado 4 grados).
  const L = lugar(-9.9, -8.4, -4), utm = (u, v) => [-9.9 + u * 0.9976 - v * 0.0698, -8.4 + u * 0.0698 + v * 0.9976]
  const pl = (pts) => pts.map(([u, v]) => L.pt(u, v)), tubo = (a, b, r, p = 'acero', l = 4) => f.tubo(L.at(a[0], a[2], a[1]), L.at(b[0], b[2], b[1]), r, p, l)
  const caja = (u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t), giro = (u, v, q, p, l = n) => torno(f, L.pt(u, v), q, l, p)
  const doble = (q, p, t) => { f.cara(q, p, t); f.cara([...q].reverse(), p, t) }
  const baranda = (q, y, cierra = true) => { if (detalle) q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if (cierra || i + 1 < q.length) { tubo([...a, y + 1.1], [...b, y + 1.1], 0.09, 'acero', 3); tubo([...a, y], [...a, y + 1.1], 0.07, 'acero', 3) } }) }
  const anden = (q, y, g = 0.4, p = 'acero') => { solido(f, pl(q), y - g, y, p); baranda(q, y) }
  const rueda = (r, l = 12) => Array.from({ length: l }, (_, i) => [r * Math.cos(i / l * 2 * Math.PI), r * Math.sin(i / l * 2 * Math.PI)])
  const torre = ([u0, u1, v0, v1], ys, r, p = 'acero', cruz = true) => {
    const e = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
    for (let k = 0; k + 1 < ys.length; k++) e.forEach((a, i) => { const b = e[(i + 1) % 4]; tubo([...a, ys[k]], [...a, ys[k + 1]], r, p); if (detalle || k % 2) tubo([...a, ys[k + 1]], [...b, ys[k + 1]], r * 0.75, p, detalle ? 4 : 3); if (cruz && detalle) tubo([...(k % 2 ? a : b), ys[k]], [...(k % 2 ? b : a), ys[k + 1]], r * 0.6, 'oxido', 3) })
  }

  // Nave de vaciado: planta baja remetida, muros de persianas y cubierta a dos aguas que envuelve al horno.
  const alero = [[-12.8, 3.4], [-10.8, -5.9], [-4.4, -11.6], [6, -10.6], [11.9, -5.4], [11.9, 4.1], [-2.9, 50.1], [-26.5, 42.5]]
  const cima = [[-6.1, 6.5], [-6.3, -2.6], [-2.8, -6], [2.8, -6], [6.6, -2.6], [5.8, 5.2], [-7.8, 43.2], [-18.4, 39.7]]
  const nivel = (q, y, k = 1) => pl(q.map(([u, v]) => [(u + 6) * k - 6, (v - 18) * k + 18])).map(([x, z]) => [x, y, z])
  piel(f, [nivel(alero, -1, 0.95), nivel(alero, 5.8, 0.95)], 'vidrio', () => 0.8)
  const franjas = detalle ? 9 : 1
  for (let i = 0; i < franjas; i++) { const a = 5.8 + 11.8 * i / franjas, b = 5.8 + 11.8 * (i + 1) / franjas; piel(f, detalle ? [nivel(alero, a, 1), nivel(alero, a + 0.95, 1.008), nivel(alero, b, 1)] : [nivel(alero, a), nivel(alero, b)], 'lamina', (k) => detalle ? (k ? 0.55 : 1.05) : 0.9) }
  f.cara(nivel(alero, 5.8, 1).reverse(), 'acero', 0.7)
  piel(f, [nivel(alero, 17.6, 1.015), nivel(alero, 18.1, 1.015), nivel(cima, 26)], 'lamina', (k, i) => k ? 0.68 + 0.05 * (i % 2) : 0.5); tapa(f, pl(cima), 26, 'lamina', 0.7)
  const H = lugar(...utm(-13.1, 41.4), -21.9)
  f.prisma(H.pl(-3.3, 3.3, -33, 0), 26, 28.4, 'lamina', null, 1.35); perfil(f, H, [[-3.9, 28], [3.9, 28], [0, 31.9]], -33.4, 0.4, 'lamina')
  if (detalle) for (let i = 0; i < 16; i++) for (const s of [-1, 1]) f.tubo(H.at(s * 3.36, 26, -1 - i * 2.05), H.at(s * 3.36, 28.3, -1 - i * 2.05), 0.1, 'acero', 3)
  f.prisma(H.pl(-14.1, -11.7, -38, -14.4), 6.4, 10.3, 'vidrio', 'lamina')
  // Anexo de servicio al norte de la nave.
  f.prisma(P([[-41.9, 35.3], [-31, 39.5], [-37.9, 57.1], [-48.8, 53.2]]), -1, 10, 'concreto', 'blanco')

  // Loma con pastizal que sube hasta la galería, con su muro de lámina hacia la entrada.
  const loma = [[0, 0], [0.16, 1.6], [0.36, 4], [0.52, 5.1], [1, 5.7]].map(([t, y]) => { const x = 123 + 743 * t, z = 461 - 254 * t; return [[(x - 1173) / 11.6, (700 - z) / 11.6, y], [Math.min(x + (809 - z) * 0.351, 1055) / 11.6 - 101.12, -9.4, y]] })
  for (let i = 0; i + 1 < loma.length; i++) {
    const [[a, s], [b, t]] = [loma[i], loma[i + 1]], q = (p, y = p[2]) => L.at(p[0], y, p[1])
    f.cara([q(s), q(t), q(b), q(a)], 'pasto', 0.95 + 0.06 * (i % 2)); f.cara([q(s, -1), q(t, -1), q(t, t[2] + 0.5), q(s, s[2] + 0.5)], 'blanco', 0.85); f.cara([q(b, -1), q(a, -1), q(a), q(b)], 'vidrio')
  }
  // Galería del Acero: disco inclinado con cubierta plegada y terraza al centro.
  const m = detalle ? 36 : 14, gal = [-35.95, 12.6], ter = [-31, 14.1], aro = (c, r, y) => Array.from({ length: m }, (_, i) => { const a = i / m * 2 * Math.PI; return L.at(c[0] + r * Math.cos(a), typeof y === 'function' ? y(Math.cos(a), i) : y, c[1] + r * Math.sin(a)) })
  const borde = (d) => (c) => 7.7 - 0.8 * c + d
  piel(f, [aro(gal, 15.2, -1), aro(gal, 15.2, borde(-0.7)), aro(gal, 16.3, borde(-0.2)), aro(gal, 16.3, borde(0.25)), aro(gal, 15, borde(0.05))], (k) => k ? 'blanco' : 'concreto', (k) => k ? 0.95 : 0.65)
  piel(f, [aro(gal, 15, borde(0.05)), aro(gal, 11.5, (c, i) => 6.6 - 0.3 * c + (i % 2 ? 0.35 : -0.1)), aro(ter, 7.5, 6.9)], 'pasto', (k, i) => i % 2 ? 0.6 : 0.85)
  piel(f, [aro(ter, 7.5, 6.9), aro(ter, 7.5, 7.3), aro(ter, 0.01, 7.3)], 'concreto')
  // Tambor de vidrio de la escalera helicoidal.
  giro(-20.3, -3.4, [[4.6, -1], [4.6, 12.3]], 'vidrio'); giro(-20.3, -3.4, [[4.9, 12.2], [4.9, 12.7], [0, 12.9]], 'concreto')

  // Cuerpo de entrada: vestíbulo de vidrio y aulas de marco de acero, con el letrero hacia el poniente.
  caja(-47, -5.3, -16, -9.4, -1, 6, 'vidrio', 'concreto'); caja(-47.2, -5, -24.6, -16, -1, 7.2, 'lamina', 'concreto'); caja(-25, -11.2, -23.6, -16.6, 7.2, 8.6, 'acero', 'lamina')
  caja(-47.6, -5, -25, -9.2, 7.1, 7.6, 'acero', 'concreto')
  for (let i = 0; i <= (detalle ? 12 : 0); i++) { const u = -47.4 + i * 3.52; tubo([u, -24.8, 0], [u, -24.8, 7.2], 0.17); if (i < 12) { const a = L.pt(u, -24.6), b = L.pt(u + 3.52, -24.6); vano(f, a, b, 1.76, 0.3, 3, 3, 'vidrio'); if (i % 3) vano(f, a, b, 1.76, 3.8, 3, 2.9, 'vidrio') } }
  { const a = L.pt(-47.2, -16), b = L.pt(-47.2, -24.6); vano(f, a, b, 4.3, 3.9, 7, 2.7, 'acero', { s: 0.25 }); vano(f, a, b, 4.6, 4.9, 4, 1, 'blanco', { s: 0.35 }); vano(f, a, b, 1.9, 4.9, 1, 1.2, 'luz', { s: 0.35 }); vano(f, a, b, 7.1, 5.5, 0.6, 0.8, 'luz', { s: 0.35 }) }
  // Marcos de acero de la explanada.
  for (const u of [-66, -56]) {
    const q = [[u, -22], [u + 8.5, -22], [u + 8.5, -11], [u, -11]]
    q.forEach((a, i) => { tubo([...a, -1], [...a, 7.2], 0.28); tubo([...a, 7.2], [...q[(i + 1) % 4], 7.2], 0.28) }); if (detalle) { tubo([...q[0], 7.1], [...q[2], 7.1], 0.08, 'acero', 3); tubo([...q[1], 7.1], [...q[3], 7.1], 0.08, 'acero', 3) }
  }
  // Antiguo cuarto del malacate: volumen blanco de techo inclinado bajo el puente de carga.
  caja(-12.3, 13.4, -22, -9, -1, 7, 'vidrio', 'concreto'); f.prisma(L.pl(-3.3, 18.5, -22.2, -10.7), 7, [15, 15, 22, 22], 'blanco', 'lamina')
  if (detalle) {
    const S = [L.pt(-3.3, -22.2), L.pt(18.5, -22.2)], O = [L.pt(-3.3, -10.7), L.pt(-3.3, -22.2)]
    for (const y of [8.4, 12]) for (let i = 0; i < 6; i++) vano(f, ...S, 1.9 + i * 3.6, y, 3.1, 1.5, 'vidrio')
    for (const y of [8.4, 12, 15.4]) vano(f, ...O, y > 13 ? 3.6 : 5.7, y, y > 13 ? 5 : 8.6, 1.4, 'vidrio')
    for (let i = 0; i < 7; i++) tubo([-3.3 + i * 3.63, -22.4, 0], [-3.3 + i * 3.63, -22.4, 15], 0.18, 'oxido')
  }

  // Horno alto: cuba, anillos, andén de 37.85 m y sus ménsulas.
  giro(0, 0, [[6, 20], [5.9, 26], [5.4, 27.5], [5.1, 31], [4.7, 34], [4.4, 38]], 'acero')
  for (const [r, y] of detalle ? [[5.7, 28.2], [5.5, 32.4], [5.1, 35]] : []) giro(0, 0, [[r - 0.6, y], [r, y], [r, y + 0.5], [r - 0.6, y + 0.5]], 'oxido', detalle ? n : 6)
  anden(rueda(7.2, detalle ? 10 : 6), 25.6, 0.4); anden(rueda(8, detalle ? 10 : 6), 30, 0.4)
  const oct = [[-7, 5.2], [-7, -6], [-3.7, -10.2], [2.8, -10.2], [7.6, -6], [7.6, 5.2], [3.2, 9.3], [-3.3, 9.3]]
  anden(oct, 37.85, 0.9); oct.forEach(([u, v]) => { const r = 5.3 / Math.hypot(u, v); tubo([u * r, v * r, 30], [u * 0.97, v * 0.97, 37], 0.38, 'acero'); if (detalle) tubo([u * 0.72, v * 0.72, 33.6], [u * r, v * r, 36], 0.2, 'oxido', 3) })
  // Cuatro tubos ascendentes que se unen de dos en dos, y la bajante de gas al colector de polvo.
  const lt = detalle ? 8 : 5
  for (const s of [-4.2, 4.2]) {
    for (const v of [-4.25, 4.25]) { tubo([s * 0.8, v * 0.8, 33], [s, v, 38], 1.15, 'acero', lt); tubo([s, v, 38], [s, v, 46.4], 1.15, 'acero', lt); tubo([s, v, 46], [s, 0, 52.6], 1.15, 'acero', lt); if (detalle) for (const y of [41, 45.4]) giro(s, v, [[1.15, y], [1.4, y], [1.4, y + 0.35], [1.15, y + 0.35]], 'oxido', 9) }
    giro(s, 0, [[1.3, 51.5], [1.3, 63.6], [1.75, 64.8], [1.75, 66.9], [0, 67]], 'acero', lt)
  }
  tubo([-4.2, 0, 59.3], [4.2, 0, 59.3], 1.45, 'acero', lt); tubo([0.6, 0.3, 59.8], [18.4, 9.8, 36], 1.65, 'acero', lt)
  // Torre de la punta, andenes altos, pluma hacia el norte y asta.
  torre([-3.1, 3.1, -5, 2.6], detalle ? [37.85, 44, 51.7, 57.4, 63.3] : [37.85, 51.7, 63.3], 0.3)
  if (detalle) for (const s of [-1, 1]) torre(s < 0 ? [-6.4, -3.1, -7, -5] : [3.1, 6.4, -7, -5], [37.85, 46, 55], 0.17, 'oxido')
  anden([[-5.4, -6.4], [5.4, -6.4], [5.4, 3.6], [-5.4, 3.6]], 51.7); anden([[-7.6, -3], [7.6, -3], [7.6, 3], [-7.6, 3]], 63.5); if (detalle) { anden([[-6, -8], [6, -8], [6, -4], [-6, -4]], 45.5, 0.3, 'oxido'); anden([[-5.6, -3.4], [5.6, -3.4], [5.6, 2], [-5.6, 2]], 57.4, 0.3) }
  for (const s of [-2.1, 2.1]) { tubo([s, -4, 50.6], [s, 16.5, 50.6], 0.42); tubo([s, 3, 42], [s, 15, 49.6], 0.36); if (detalle) { tubo([s, 2.6, 46.6], [s, 12.5, 47.8], 0.28); tubo([s, 9, 45.8], [s, 9, 50.6], 0.22); tubo([s, 13, 48], [s, 16, 50.5], 0.22) } }
  tubo([-2.1, 16.5, 50.6], [2.1, 16.5, 50.6], 0.42); tubo([-2.1, 9, 50.6], [2.1, 9, 50.6], 0.3); giro(1.6, 1.6, [[0.13, 63.5], [0.07, 70], [0, 70]], 'acero', 4)

  // Puente inclinado de carga, hoy elevador: sube del sur hasta la punta.
  const pt = (t, u, y = 0) => [u, -34.5 + 34.5 * t, 0.3 + 52.7 * t + y], N = detalle ? 13 : 3
  doble([pt(0, -2.6), pt(0, 2.6), pt(1, 2.6), pt(1, -2.6)].map(([u, v, y]) => L.at(u, y, v)), 'acero', 0.75)
  for (const s of [-2.7, 2.7]) for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N; tubo(pt(a, s), pt(b, s), 0.36, 'oxido'); if (i) tubo(pt(a, s, 4.6), pt(b, s, 4.6), 0.3, 'oxido')
    if (detalle) { tubo(pt(a, s), pt(a, s, i ? 4.6 : 0.1), 0.2, 'oxido', 3); if (i) tubo(pt(a, s, i % 2 ? 0 : 4.6), pt(b, s, i % 2 ? 4.6 : 0), 0.2, 'oxido', 3); if (i && s > 0) tubo(pt(a, -s, 4.6), pt(a, s, 4.6), 0.2, 'oxido', 3); if (s > 0) tubo(pt(a, -0.9, 0.15), pt(b, -0.9, 0.15), 0.12, 'concreto', 3), tubo(pt(a, 0.9, 0.15), pt(b, 0.9, 0.15), 0.12, 'concreto', 3) }
  }
  for (const s of [-3, 3]) { tubo([s * 1.2, -13, 6], [s, -13, 32], 0.4, 'oxido'); if (detalle) tubo([s, -19, 6], [s, -19, 23], 0.34, 'oxido') }
  // Escalera y descansos al poniente del puente.
  const des = detalle ? [0.3, 0.41, 0.52, 0.63] : []
  des.forEach((t, i) => { const [, v, y] = pt(t, 0, 1); anden([[-6.2, v - 1.5], [-2.8, v - 1.5], [-2.8, v + 1.9], [-6.2, v + 1.9]], y, 0.3, 'oxido'); const b = pt(des[i + 1] ?? 0.72, 0, 1); for (const u of [-5.6, -4]) tubo([u, v + 1.8, y], [u, b[1] - 1.4, b[2]], 0.17, 'oxido', 3) })
  anden([[-6, -15.6], [6, -15.6], [6, -11.4], [-6, -11.4]], 32, 0.4, 'oxido')

  // Tres estufas de aire caliente sobre su andén, y la tubería que las une.
  const es = [24.5, 35.1, 45.8]
  caja(19.4, 53.6, -15.9, 1.2, 6.4, 7, 'acero', 'concreto'); if (detalle) for (const u of [20, 30, 40.4, 53]) for (const v of [-15.4, -1, 0.8]) tubo([u, v, -1], [u, v, 6.5], 0.24)
  for (const u of es) {
    giro(u, -7.4, [[4.2, -1], [4.2, 33.7], [3.7, 35.7], [2.4, 37.2], [0, 37.8]], 'acero'); if (detalle) for (const y of [12, 20, 27.6]) giro(u, -7.4, [[4.2, y], [4.34, y + 0.2], [4.2, y + 0.4]], 'acero', n)
    giro(u, -7.4, [[4.2, 33.2], [5.1, 33.4], [5.1, 33.75], [4, 33.75]], 'oxido', detalle ? n : 6); if (detalle) { giro(u + 1.9, -2.3, [[0.95, 7], [0.95, 24], [0.5, 25]], 'acero', 8); tubo([u, -11.4, 11], [u, -16.4, 14.6], 0.8, 'oxido', 6) }
  }
  tubo([10, -15, 14.6], [51.5, -16.4, 14.6], 1, 'oxido', 6)
  // Pasarela alta de 37.85 m, del horno al elevador.
  const paso = [[7.6, -4.9], [21.6, -6.4], [45.9, -6.4], [45.9, 2]]
  for (let i = 0; i < 3; i++) { const [a, b] = [paso[i], paso[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), w = [-(b[1] - a[1]) / d * 0.9, (b[0] - a[0]) / d * 0.9]; anden([[a[0] - w[0], a[1] - w[1]], [b[0] - w[0], b[1] - w[1]], [b[0] + w[0], b[1] + w[1]], [a[0] + w[0], a[1] + w[1]]], 37.85, 0.5) }
  torre([44.4, 47.4, 2.4, 5.5], detalle ? [0, 7, 14, 21, 28, 35, 41, 46.5] : [0, 24, 46.5], 0.26); if (detalle) for (let i = 0; i < 8; i++) { const y = 0.5 + i * 4.7; tubo([48.8, i % 2 ? 6 : 1.8, y], [48.8, i % 2 ? 1.8 : 6, y + 4.7], 0.3, 'oxido', 3); caja(47.6, 50, i % 2 ? 1 : 5.6, i % 2 ? 2.2 : 6.8, y + 4.5, y + 4.7, 'acero') }
  // Chimenea, tubo doble de purga y tubo delgado.
  giro(40.7, -15.7, [[1.85, -1], [1.85, 60.6], [2.3, 61], [2.3, 62.2], [1.85, 62.2], [1.6, 62.2], [1.6, 60]], 'acero'); if (detalle) for (const y of [20, 34, 48]) giro(40.7, -15.7, [[1.87, y], [2, y], [2, y + 0.3], [1.87, y + 0.3]], 'acero')
  giro(40.4, -9.9, [[1, 7], [1, 60.4]], 'acero', lt); if (detalle) anden([[37, -11.6], [43.8, -11.6], [43.8, -8.2], [37, -8.2]], 63.2); for (const s of [-1.55, 1.55]) { tubo([40.4, -9.9, 60], [40.4 + s, -9.9, 62.6], 0.7, 'acero', lt); giro(40.4 + s, -9.9, [[0.75, 62.4], [0.95, 64.2], [0.95, 66.9], [0, 66.9]], 'acero', lt) }
  if (detalle) for (const y of [44, 52, 58]) tubo([40.4, -9.9, y], [40.7, -15.7, y + 1.6], 0.22, 'oxido', 3)
  giro(17.2, 0, [[0.65, 0], [0.6, 66.4], [0, 67]], 'acero', 6); if (detalle) anden([[15.9, -1.3], [18.5, -1.3], [18.5, 1.3], [15.9, 1.3]], 65.4, 0.3)
  // Colector de polvo y lavadores de gas.
  giro(18.4, 9.8, [[0.9, 3.4], [6, 8], [6, 24.2], [3.5, 26.8], [3.4, 30.2], [1.65, 32], [1.65, 36.4]], 'acero'); giro(18.4, 9.8, [[3.5, 27], [6.2, 27.1], [6.2, 27.5], [3.5, 27.5]], 'oxido', detalle ? n : 6)
  for (let i = 0; i < 8; i += detalle ? 1 : 4) { const [a, b] = [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]; tubo([18.4 + 6 * a, 9.8 + 6 * b, -1], [18.4 + 6 * a, 9.8 + 6 * b, 12], 0.32) }
  giro(37.7, 14.1, [[2.75, 5], [2.75, 27.3], [1, 29.6], [1, 32]], 'acero'); giro(29.3, 12.7, [[0.7, 6], [2.6, 12], [2.6, 18], [1, 20], [1, 30.5]], 'acero')
  tubo([18.4, 9.8, 28.6], [29.3, 12.7, 28.6], 1.1, 'oxido', 6); tubo([29.3, 12.7, 29.6], [37.7, 14.1, 29.6], 0.9, 'acero', 6); tubo([37.7, 14.1, 24], [38, 1, 24], 0.8, 'acero', 6)
  caja(25.8, 40.6, 11.3, 16.8, 4.2, 5, 'concreto'); for (const u of detalle ? [26.4, 33.2, 40] : []) for (const v of [11.9, 16.2]) tubo([u, v, -1], [u, v, 4.3], 0.45, 'concreto'); anden([[25, 9.5], [42, 9.5], [42, 17.5], [25, 17.5]], 20.6, 0.3, 'oxido')

  // Restaurante en el antiguo cuarto de control y salón bajo de techo blanco.
  caja(25, 44.2, -24.2, -15.7, -1, 11, 'vidrio', 'concreto'); caja(24.6, 44.8, -24.6, -15.4, 11, 11.5, 'concreto'); caja(21, 57, -41, -24.6, -1, 9.2, 'vidrio'); caja(20.2, 57.8, -41.8, -24.4, 9.2, 10, 'blanco')
  if (detalle) for (let i = 0; i <= 9; i++) tubo([20.9 + i * 4.02, -41.2, 0], [20.9 + i * 4.02, -41.2, 9.3], 0.18)
  { const q = [[4.5, -23.5, 6.8], [15.5, -24, 3.6], [14.8, -38.5, 6.2], [5, -38, 3.4]], c = [10, -31, 5.6]; q.forEach((a, i) => { const b = q[(i + 1) % 4], w = (p) => L.at(p[0], p[2], p[1]); doble([w(a), w(b), w(c)], 'blanco'); if (detalle) tubo([a[0], a[1], -1], a, 0.12, 'acero', 4) }) }

  // Grúa portal del patio de mineral, exenta al sureste.
  const Q = lugar(69, -38.5, 174.4), tr = detalle ? 11 : 2, ar = (u, k, y) => Q.at(u, y, k * 61.6 / tr)
  for (const u of [-4, 4]) for (let k = 0; k < tr; k++) {
    for (const y of [6.2, 10.2]) f.tubo(ar(u, k, y), ar(u, k + 1, y), 0.26, 'oxido', 4)
    if (detalle) { f.tubo(ar(u, k, k % 2 ? 6.2 : 10.2), ar(u, k + 1, k % 2 ? 10.2 : 6.2), 0.17, 'oxido', 3); f.tubo(ar(u, k, 6.2), ar(u, k, 10.2), 0.17, 'oxido', 3); if (u > 0) for (const y of [6.2, 10.2]) f.tubo(ar(-u, k, y), ar(u, k, y), 0.17, 'oxido', 3) }
  }
  for (const k of [0.6, tr / 2, tr - 0.6]) for (const u of [-4, 4]) f.tubo(ar(u * 1.25, k, -1), ar(u, k, 6.2), 0.34, 'oxido', 4)

  // Luminarias de los andenes.
  if (detalle) { for (const [u, v] of oct) caja(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 38.9, 39.3, 'luz'); for (const u of es) caja(u - 0.2, u + 0.2, -5.7, -5.3, 38.9, 39.3, 'luz'); for (const [u, v] of rueda(7.9, 6)) caja(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 31.1, 31.5, 'luz') }
  return f
}
