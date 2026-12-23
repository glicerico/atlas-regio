// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { P, solido, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#7495ab'], piedra: [1, '#cfa576'], concreto: [2, '#a39d95'], blanco: [3, '#e6ddcf'], oscuro: [4, '#55514d'], azotea: [5, '#bcb6ab'], 'vidrio-claro': [6, '#a5c0ce'], sombra: [7, '#3d4a55'] }
export const ficha = {
  name: 'Arboleda (La Nube y torres vecinas)', center: [-100.35501, 25.64810], height_m: 132,
  height_source: 'https://www.skyscrapercenter.com/building/la-nube/42188',
  visor: { nota: 'La altura es la de La Nube, la torre más alta del grupo.', categoria: 'Torres', alias: ['La Nube', 'Torre La Nube', 'Cássea', 'JW Marriott Monterrey Valle'], lista: false, iluminado: false, quita: [[1, 4, 23], [16, -46, 29], [-101, -119, 15], [-134, -82, 14], [-24, 67, 17], [-188, 175, 24]], vista: { zoom: 16.6, rumbo: 255, inclinacion: 68 } },
}

/** Muro de a hacia b ([este, norte], con el edificio a la izquierda): t metros desde a, s metros hacia afuera. */
function lado(f, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  const q = (t, y, s = 0) => { const [[x, z]] = P([[a[0] + d[0] * t + d[1] * s, a[1] + d[1] * t - d[0] * s]]); return [x, y, z] }
  return { l, q, cara: (t0, t1, y0, y1, s, panel, k = 1, y1b = y1) => f.cara([q(t0, y0, s), q(t1, y0, s), q(t1, y1b, s), q(t0, y1, s)], panel, k) }
}
const vuelta = (p, fn) => p.forEach((a, i) => fn(a, p[(i + 1) % p.length], i))

export function construir(detalle) {
  const f = new Forma(PANELES)
  laNube(f, detalle); cassea(f, detalle); hermana(f, detalle); hotel(f, detalle); cytrus(f, detalle)
  return f
}

/** La Nube (Pelli Clarke): torre de lóbulos curvos con balcones en los quiebres, hombro de 22 pisos y un ala baja de siete. */
function laNube(f, detalle) {
  const H = 3.5, N = 34, T = H * N, r = azar(11), paso = detalle ? 1 : 7, g = detalle ? 0.55 : 1.7
  // [centro e, centro n, radio, ángulo inicial, ángulo final, tramos, alto del remate al empezar y al terminar]
  const LOB = [[9, -14, 9.2, -100, 10, 4, 122.6, 125.4], [15, 2.5, 8.6, -45, 55, 3, 126, 124.2], [5.5, 16.5, 9.2, 0, 115, 4, 123.4, 125.4], [-12.5, 15, 10, 70, 235, 5, 123.6, 127.6], [-7.5, -9, 9.5, 150, 255, 3, 124.8, 122.8]]
  const arco = ([e, n, R, a0, a1, m], d = 0, k = detalle ? m : 2) => Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; return [e + (R + d) * Math.cos(a), n + (R + d) * Math.sin(a)] })
  LOB.forEach((q, i) => {
    const sig = LOB[(i + 1) % LOB.length], muro = arco(q, -0.5), losa = arco(q), a = muro.at(-1), b = arco(sig, -0.5)[0], c = losa.at(-1), d = arco(sig)[0]
    for (let k = 0; k + 1 < muro.length; k++) {
      const w = lado(f, muro[k], muro[k + 1]), v = lado(f, losa[k], losa[k + 1]), m = muro.length - 1, y0 = q[6] + (q[7] - q[6]) * k / m, y1 = q[6] + (q[7] - q[6]) * (k + 1) / m, alza = 0.7
      w.cara(0, w.l, -4, T, 0, 'vidrio', 0.9 + 0.2 * ((k * 3 + i * 2) % 5) / 4)
      w.cara(0, w.l, T, y0 + (k ? alza : 0), 0, 'vidrio-claro', 0.95, y1 + (k + 1 < m ? alza : 0))
      const z = lado(f, muro[k + 1], muro[k]); z.cara(0, z.l, T, y1 + (k + 1 < m ? alza : 0), -0.6, 'vidrio-claro', 0.7, y0 + (k ? alza : 0))
      for (let y = H; y <= T; y += H * paso) v.cara(0, v.l, y - g, y, 0, 'concreto')
      // Paños de barro que cambian de lugar cada pocos pisos; abajo hay más.
      if (detalle) for (let p = 0; p < N;) { const n = 2 + Math.floor(r() * 3), t = r() * (w.l - 1.5), e = Math.min(N, p + n); if (r() < 0.95 - 0.55 * p / N) w.cara(t, t + 1.35, p * H, e * H, 0.12, 'piedra', 0.92 + 0.16 * r()); p = e }
      else if (k % 2 === 0) w.cara(w.l * 0.55, w.l * 0.75, 0, T * 0.93, 0.12, 'piedra')
    }
    // Quiebre entre lóbulos: cristal remetido en sombra, losa corrida y barandal.
    const h = lado(f, a, b), s = lado(f, c, d), fondo = -2
    h.cara(0, h.l, -4, T + 2, fondo, 'sombra', 1.25); f.cara([h.q(0, -4, 0), h.q(0, -4, fondo), h.q(0, T, fondo), h.q(0, T, 0)], 'vidrio', 0.8); f.cara([h.q(h.l, -4, fondo), h.q(h.l, -4, 0), h.q(h.l, T, 0), h.q(h.l, T, fondo)], 'vidrio', 0.8)
    for (let y = H; y <= T; y += H * paso) { s.cara(0, s.l, y - g, y, 0, 'concreto'); if (detalle && y < T) s.cara(0.2, s.l - 0.2, y, y + 1.05, -0.1, 'vidrio-claro'); if (y > T - 0.1) f.cara([s.q(0, y, 0), s.q(s.l, y, 0), h.q(h.l, y, fondo), h.q(0, y, fondo)], 'concreto', 0.85) }
  })
  const planta = P(LOB.flatMap((q) => arco(q, -0.3))); tapa(f, planta, T + 0.4, 'azotea')
  // Pantalla inclinada del cuarto de máquinas.
  const caja = P([[-7, -6], [5, -8], [9, 1], [2, 8], [-6, 6]]); solido(f, caja, T, [127, 129.5, 132, 130.5, 128], 'vidrio-claro', 'azotea')
  // Hombro sur y ala baja, con las mismas losas curvas.
  const cuerpo = (p, y0, y1, techo = true) => {
    vuelta(p, (a, b, i) => {
      const w = lado(f, a, b); w.cara(0, w.l, y0 || -4, y1, 0, 'vidrio', 0.85 + 0.2 * (i % 3) / 2)
      for (let y = y0 + H; y <= y1 + 0.1; y += H * (detalle ? 1 : 7)) w.cara(-0.1, w.l + 0.1, y - (detalle ? 0.55 : 1), y + (y > y1 - 0.2 ? 0.5 : 0), 0.7, 'concreto')
      for (let k = 0; k * 4 + 1 < w.l && detalle; k++) for (let p = 0; p * H * 5 < y1 - y0; p++) w.cara(k * 4 + 0.4 + 1.3 * (p % 2), k * 4 + 2 + 1.3 * (p % 2), y0 + p * H * 5, Math.min(y1, y0 + (p + 1) * H * 5), 0.12, 'piedra')
    })
    if (techo) tapa(f, P(p), y1 + 0.1, 'azotea')
  }
  cuerpo([[-9.5, -17], [-9, -25], [-4.5, -29.5], [6, -30.5], [13, -27.5], [15.5, -20]], 0, 22 * H)
  const ala = [[-5, -29], [-5.5, -40], [-9.5, -50], [-9.5, -58], [-5, -63.5], [3, -66], [14, -64.5], [27, -66], [36, -66], [43.5, -63], [47, -56], [46.5, -48], [42, -42], [35, -38.5], [25, -38], [15.5, -40], [12, -36], [11.5, -29]]
  cuerpo(ala, 0, 5 * H); cuerpo(ala.map(([e, n]) => [15 + (e - 15) * (e > 15 ? 0.8 : 0.93), -51 + (n + 51) * 0.84]), 5 * H, 7 * H)
  f.prisma(P([[18, 6], [31, 5], [31, 12], [18, 13]]), 4.4, 5, 'blanco')
}

/** Cássea: 24 pisos claros, con una tira de balcones, una franja café y la esquina norte en balcones oscuros. */
function cassea(f, detalle) {
  const H = 3.33, N = 24, T = N * H, paso = detalle ? 1 : 6, E = [-79.5, -122], NN = [-102, -97.5], O = [-122.5, -116], SS = [-100, -140.5]
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], rincon = entre(E, NN, 0.81), dentro = entre(O, SS, 0.1).map((v, i) => rincon[i] + (v - entre(NN, O, 0)[i]) * 0.16), costado = entre(NN, O, 0.2)
  solido(f, P([E, rincon, dentro, costado, O, SS]), -4, T, 'blanco', 'azotea')
  const ne = lado(f, E, rincon)
  ne.cara(16.2, 18.4, 0, T - 0.4, 0.15, 'piedra', 0.75); ne.cara(23.2, 24.6, 6 * H, T - H, 0.1, 'piedra', 0.75); ne.cara(7.4, 15.4, 0, T - 3 * H, 0.06, 'sombra', 1.3); ne.cara(9.4, 10.6, T - 3 * H, T - 1, 0.1, 'piedra', 0.75)
  const so = lado(f, O, SS), no = lado(f, costado, O), se = lado(f, SS, E), n1 = lado(f, rincon, dentro), n2 = lado(f, dentro, costado)
  so.cara(1.5, so.l - 1.5, 0, T - H, 0.06, 'vidrio')
  for (const w of [n1, n2]) w.cara(0, w.l, 0, T - H, 0.06, 'sombra', 1.2)
  for (let k = 0; k < N; k += paso) {
    const y = k * H, a = y + (detalle ? 0.8 : 1.5), b = y + (detalle ? 2.75 : H * paso - 1.5)
    ne.cara(1.2, 6.5, a, b, 0.08, 'vidrio', 0.8); if (k > 5 || !detalle) ne.cara(19.6, 22.7, a, b, 0.08, 'vidrio', 0.8); else ne.cara(20.6, 26.2, a, b, 0.08, 'vidrio', 0.8)
    if (k > N - 4) ne.cara(11.2, 15.2, a, b, 0.08, 'vidrio', 0.8); else { ne.cara(7.2, 15.6, y, y + (detalle ? 0.4 : 1), 1, 'blanco'); if (detalle) ne.cara(7.2, 15.6, y + 0.4, y + 1.4, 0.95, 'vidrio-claro') }
    if (k < N - 1) { so.cara(0.6, so.l - 0.6, y, y + (detalle ? 0.5 : 1.3), 1.2, 'blanco'); if (detalle) so.cara(0.8, so.l - 0.8, y + 0.5, y + 1.4, 1.1, 'vidrio-claro') }
    if (k && k < N) { const p = P([rincon, entre(NN, O, 0), costado, dentro]), z = y + (detalle ? 1.4 : 2); for (const [i, j] of [[0, 1], [1, 2]]) f.cara([[p[i][0], y, p[i][1]], [p[j][0], y, p[j][1]], [p[j][0], z, p[j][1]], [p[i][0], z, p[i][1]]], 'oscuro', 1.6); f.cara(p.map(([x, w]) => [x, z, w]), 'concreto') }
    for (const w of [no, se]) for (const t of [0.18, 0.62]) w.cara(w.l * t, w.l * (t + 0.18), a, b, 0.08, 'vidrio', 0.8)
  }
  solido(f, P([[-104, -122], [-94, -122], [-94, -112], [-104, -112]]), T, T + 5, 'blanco', 'azotea'); solido(f, P([[-112, -120], [-105, -120], [-105, -113], [-112, -113]]), T, T + 2.6, 'blanco', 'azotea')
}

/** Torre compañera de Cássea, de 15 pisos: muros claros con tiras de cristal y techo escalonado. */
function hermana(f, detalle) {
  const H = 3.33, N = 15, T = N * H, paso = detalle ? 1 : 5, p = [[-134, -102], [-114, -86.5], [-134, -62], [-154.5, -78.5]], c = [-134, -82]
  solido(f, P(p), -4, T - H, 'blanco', 'azotea'); solido(f, P(p.map(([e, n], i) => [c[0] + (e - c[0]) * (i === 3 ? 0.35 : 0.96), c[1] + (n - c[1]) * (i === 3 ? 0.35 : 0.96)])), T - H, T, 'blanco', 'azotea')
  vuelta(p, (a, b, i) => {
    const w = lado(f, a, b), tiras = i % 2 ? [[0.2, 0.3], [0.42, 0.58], [0.72, 0.8]] : [[0.06, 0.4], [0.5, 0.92]]
    for (const [t0, t1] of tiras) { w.cara(w.l * t0, w.l * t1, 0, T - H - 0.6, 0.08, 'vidrio', 0.9); for (let k = 0; k < N - 1; k += paso) w.cara(w.l * t0 - 0.2, w.l * t1 + 0.2, k * H, k * H + (detalle ? 0.5 : 1.1), i % 2 ? 0.15 : 1, 'blanco') }
  })
  solido(f, P([[-138, -84], [-131, -84], [-131, -78], [-138, -78]]), T, T + 3.5, 'blanco', 'azotea')
}

/** Hotel JW Marriott: prisma oscuro con ventanas en cuatro columnas y una línea clara en cada piso. */
function hotel(f, detalle) {
  const p = [[-38.5, 50], [-10, 51], [-11, 85], [-33, 85], [-32.5, 64], [-38.5, 64]], B = 12, H = 3.45, N = 23, T = B + H * N, paso = detalle ? 1 : 6
  solido(f, P(p), -4, T + 1.4, 'oscuro', 'azotea')
  vuelta(p, (a, b, i) => {
    if (i === 3 || i === 4) return
    const w = lado(f, a, b), sur = i === 0, cols = [[0.09, 0.24], [0.36, 0.51], [0.62, 0.73], [0.79, 0.94]], m = i === 5 ? 0 : 1
    if (!m) { w.cara(4, 10, B, T, 0.06, 'sombra'); return }
    w.cara(w.l * 0.07, w.l * 0.96, B, T, 0.05, 'oscuro', 1.35)
    if (!sur || !detalle) for (const [t0, t1] of cols) w.cara(w.l * t0, w.l * t1, B, T, 0.1, 'vidrio', 0.55)
    for (let k = 0; k < N; k += paso) { if (sur && detalle) for (const [t0, t1] of cols) w.cara(w.l * t0, w.l * t1, B + k * H + 0.4, B + (k + 1) * H, 0.1, 'vidrio', 0.45 + 0.25 * ((k * 5 + t0 * 40) % 4) / 3); if (sur || k % 2 === 0) w.cara(0, w.l, B + k * H, B + k * H + (detalle ? 0.4 : 1), 0.2, 'concreto', 1.1) }
    for (const [t0, t1] of [[0.08, 0.46], [0.55, 0.95]]) { w.cara(w.l * t0, w.l * t1, 5.4, 10.4, 0.12, 'vidrio-claro'); w.cara(w.l * t0, w.l * t1, 0, 4.4, 0.1, 'sombra') }
  })
  solido(f, P([[-28, 58], [-15, 58], [-15, 76], [-28, 76]]), T + 1, T + 4.5, 'oscuro', 'azotea')
}

/** Edificio Cytrus: oficinas de cristal con fachadas curvas al norte y al sur, y franjas de cantera en los quiebres. */
function cytrus(f, detalle) {
  const sur = [[-214, 156.5], [-207, 154.3], [-200, 153]], sur2 = [[-196.6, 152.6], [-187, 152], [-176, 153.6], [-166, 156.6]], p = [...sur, [-200, 155], [-196.6, 154.6], ...sur2, [-162, 160], [-163, 193], [-176, 197], [-188, 198], [-199, 196.4], [-214, 193]]
  const H = 4.15, N = 14, T = H * N, cantera = new Set([2, 3, 4, 8]), paso = detalle ? 1 : 5
  vuelta(p, (a, b, i) => {
    const w = lado(f, a, b), pi = cantera.has(i), corona = i < 8 && !pi
    w.cara(0, w.l, -4, corona ? T + 3.4 : T + 0.6, 0, 'vidrio', pi ? 0.65 : 0.88 + 0.16 * (i % 3) / 2)
    if (corona) { const z = lado(f, b, a); z.cara(0, z.l, T, T + 3.4, -0.5, 'vidrio-claro', 0.75) }
    if (i === 2 || i === 4) return
    for (let k = 1; k <= N; k += paso) {
      if (pi) w.cara(0, w.l, k * H - 1.1, k * H + (detalle ? 0.8 : 3), 0.15, 'piedra'); else w.cara(0, w.l, k * H - 0.35, k * H + (detalle ? 0.15 : 1), 0.15, 'concreto', 1.25)
      if (detalle && i === 9) for (const t of [0.32, 0.72]) w.cara(w.l * t, w.l * (t + 0.24), k * H - 1.1, k * H + 0.8, 0.2, 'piedra')
    }
  })
  tapa(f, P(p), T + 0.4, 'azotea')
  solido(f, P([[-205, 166], [-176, 166], [-176, 185], [-205, 185]]), T, T + 4.6, 'piedra', 'azotea')
  f.prisma(P([[-176, 153], [-160, 157], [-160, 170], [-176, 170]]), T + 4.8, T + 5.4, 'blanco')
}
