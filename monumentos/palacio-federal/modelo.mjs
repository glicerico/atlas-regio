// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, piel, torno } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#e9dfc6'], 'aplanado-claro': [1, '#f4eedd'], granito: [2, '#a95a4b'], ventana: [3, '#4d5a60'], madera: [4, '#4a2a26'], azotea: [5, '#a5685a'], sombra: [6, '#a0957f'], talavera: [7, '#2a3f7d'] }
export const ficha = {
  name: 'Antiguo Palacio Federal (LABNL)', center: [-100.309107, 25.673714], height_m: 49.5, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Palacio Federal', 'LABNL', 'Edificio de Correos'], estimada: true, quita: [[0, 0, 24], [36, -2, 5]], vista: { zoom: 17.7, rumbo: 25, inclinacion: 66 } },
}
const H = 17, H2 = 21.4 // pretiles del cuerpo principal y del quinto nivel
const PISOS = [[4.7, 7.2], [8.8, 11.3], [12.9, 15.4]]

export function construir(detalle) {
  const f = new Forma(PANELES), G = 5.37
  const caras = [0, 90, 180, 270].map((g) => lugar(0, 0, G + g)), [S, O, N, E] = caras // frentes sur, oeste, norte y este; v negativa hacia la calle
  const caja = (L, u0, u1, v0, v1, y0, y1, p = 'aplanado', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const hoja = (L, pts, v, p) => f.cara(pts.map(([u, y]) => L.at(u, y, v)), p)
  const rec = (L, u0, u1, y0, y1, v, p) => hoja(L, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], v, p)
  // Ventana de guillotina: marco, dos vidrios y repisa.
  const guillotina = (L, u, w, y0, y1, v, repisa = true) => {
    if (!detalle) return rec(L, u - w / 2, u + w / 2, y0, y1, v - 0.04, 'ventana')
    const m = (y0 + y1) / 2
    rec(L, u - w / 2, u + w / 2, y0, y1, v - 0.04, 'madera')
    rec(L, u - w / 2 + 0.09, u + w / 2 - 0.09, y0 + 0.09, m - 0.05, v - 0.08, 'ventana'); rec(L, u - w / 2 + 0.09, u + w / 2 - 0.09, m + 0.05, y1 - 0.09, v - 0.08, 'ventana')
    if (repisa) caja(L, u - w / 2 - 0.12, u + w / 2 + 0.12, v - 0.16, v, y0 - 0.2, y0, 'aplanado-claro')
  }
  // Pretil hueco alrededor de una azotea.
  const pretil = (L, u0, u1, v0, v1, y, h, g = 0.35) => {
    if (!detalle) return caja(L, u0, u1, v0, v1, y, y + h - 0.4, 'aplanado', 'azotea')
    caja(L, u0, u1, v0, v0 + g, y, y + h); caja(L, u0, u1, v1 - g, v1, y, y + h)
    caja(L, u0, u0 + g, v0 + g, v1 - g, y, y + h); caja(L, u1 - g, u1, v0 + g, v1 - g, y, y + h)
  }
  // Cuerpo principal con las esquinas remetidas y dos alas cortas al oriente y al poniente.
  caja(S, -24.95, 24.95, -14.35, 14.35, -1, 16.2, 'aplanado', 'azotea'); caja(S, -29.4, 29.4, -8.7, 8.7, -1, 15.6, 'aplanado', 'azotea')
  pretil(S, -25.3, 25.3, -14.7, 14.7, 16.1, H - 16.1); pretil(S, -29.75, -25.3, -9.05, 9.05, 15.6, 0.9); pretil(S, 25.3, 29.75, -9.05, 9.05, 15.6, 0.9)
  // Muros en relieve: basamento, pilastras y banda superior dejan hundidos los pares de ventanas.
  const lienzo = (L, u0, u1, v, centros, alto, medio = 1.95) => {
    if (!detalle) {
      caja(L, u0, u1, v - 0.2, v + 0.36, -1, 0.9, 'granito'); caja(L, u0, u1, v, v + 0.36, 0.9, alto)
      for (const c of centros) for (const s of [-1, 1]) for (const [y0, y1] of PISOS) guillotina(L, c + s * 1.02, 1.4, y0, y1, v)
      return
    }
    caja(L, u0, u1, v - 0.12, v + 0.36, 0.9, 4.1); caja(L, u0, u1, v - 0.2, v + 0.36, -1, 0.9, 'granito'); caja(L, u0, u1, v - 0.2, v + 0.36, 4.1, 4.35, 'aplanado-claro')
    caja(L, u0, u1, v, v + 0.36, 15.75, alto)
    let a = u0
    for (const c of [...centros, null]) { const b = c === null ? u1 : c - medio; if (b - a > 0.05) caja(L, a, b, v, v + 0.36, 4.35, 15.75); a = c + medio }
    for (const c of centros) {
      if (detalle) caja(L, c - 0.22, c + 0.22, v + 0.14, v + 0.36, 4.35, 15.75)
      for (const s of [-1, 1]) for (const [y0, y1] of PISOS) guillotina(L, c + s * 1.02, 1.4, y0, y1, v + 0.33)
    }
  }
  for (const L of [S, N]) {
    lienzo(L, -25.3, -7.4, -14.7, [-21.9, -16.3, -10.7], 16.2); lienzo(L, 7.4, 25.3, -14.7, [10.7, 16.3, 21.9], 16.2)
    for (const c of [-21.9, -16.3, -10.7, 10.7, 16.3, 21.9]) for (const s of [-1, 1]) guillotina(L, c + s * 1.05, 1.5, 1.1, 3.3, -14.82, false)
  }
  for (const L of [O, E]) {
    lienzo(L, -9.05, 9.05, -29.75, [-5.7, 0, 5.7], 15.7)
    for (const c of [-5.7, 5.7]) for (const s of [-1, 1]) guillotina(L, c + s * 1.05, 1.5, 1.1, 3.3, -29.87, false)
    // Esquinas remetidas: una ventana ancha por piso en cada lado.
    for (const s of [-1, 1]) {
      const a = s < 0 ? -14.7 : 9.05; caja(L, a, a + 5.65, -25.3, -24.9, -1, 16.2)
      for (const [y0, y1] of [[1.1, 3.3], ...PISOS]) guillotina(L, s * 11.85, 1.9, y0, y1, -25.3)
    }
  }
  for (const [L, v] of [[S, 1], [N, 1]]) for (const s of [-1, 1]) {
    const a = s < 0 ? -29.75 : 25.3; caja(L, a, a + 4.45, -9.05, -8.65, -1, 15.7)
    for (const [y0, y1] of [[1.1, 3.3], ...PISOS]) guillotina(L, s * 27.5, 1.9, y0, y1, -9.05 * v)
  }
  // Quinto nivel en cruz y cajas de azotea.
  caja(S, -13.3, 13.3, -6.4, 6.4, 16, H2 - 0.5, 'aplanado', 'azotea'); pretil(S, -13.4, 13.4, -6.5, 6.5, H2 - 0.6, 0.6)
  for (const L of [S, N]) {
    caja(L, -7.5, 7.5, -13.6, -6.4, 16, H2 - 0.5, 'aplanado', 'azotea')
    for (const s of [-1, 1]) { caja(L, s * 7.3 - 0.2, s * 7.3 + 0.2, -13.6, -6.4, H2 - 0.6, H2); guillotina(L, s * 10.4, 1.1, 17.9, 19.9, -6.5) }
  }
  for (const L of [O, E]) for (const u of [-3.6, -1.9, 3.4]) guillotina(L, u, 1.1, 17.6, 19.8, -13.4)
  for (const s of [-1, 1]) { caja(S, s * 20.5 - 2, s * 20.5 + 2, -14.2, -10, 16, 19.2, 'aplanado', 'azotea'); if (detalle) for (const u of [15.5, 19.5]) caja(N, s * u - 1.6, s * u + 1.6, -13, -10.6, 16, 17.9, 'sombra') }
  // Portadas norte y sur: dos macizos y el gran arco hundido.
  const n = detalle ? 18 : 6, VP = -15.7
  for (const L of [S, N]) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-7.8, -3.95] : [3.95, 7.8]
      caja(L, a, b, VP, -12.8, -1, H2 + 0.3); caja(L, a - 0.15, b + 0.15, VP - 0.25, -14, -1, 4.1); caja(L, a - 0.2, b + 0.2, VP - 0.32, -14, -1, 0.9, 'granito')
      const c = (a + b) / 2
      for (const [y0, y1] of PISOS) guillotina(L, c, 1.15, y0, y1, VP)
      if (detalle) for (let i = 0; i < 5; i++) caja(L, c - 0.95 + i * 0.4, c - 0.72 + i * 0.4, VP - 0.1, VP, 19.2, H2 + 0.1, 'aplanado-claro')
      hoja(L, [[c - 0.62, 17.4], [c, 16.78], [c + 0.62, 17.4], [c, 18.02]], VP - 0.05, 'aplanado-claro'); hoja(L, [[c - 0.4, 17.4], [c, 17], [c + 0.4, 17.4], [c, 17.8]], VP - 0.08, 'talavera')
    }
    // Paño central: el muro rodea el arco; la puerta y el ventanal quedan al fondo.
    const R = 2.75, y = 11.5, V = VP + 0.45
    const curva = arco(0, y, R, n), marco = arco(0, y, R + 0.85, n)
    const esquina = Math.atan(5.5 / 3.95)
    const orilla = curva.map((_, i) => { const k = Math.PI * i / n; if (Math.abs(Math.min(k, Math.PI - k) - esquina) < Math.PI / n / 2) return [3.95 * Math.sign(Math.cos(k)), 17]; return Math.abs(Math.cos(k)) * (17 - y) > Math.sin(k) * 3.95 ? [3.95 * Math.sign(Math.cos(k)), y + 3.95 * Math.abs(Math.tan(k))] : [(17 - y) / Math.tan(k), 17] })
    cinta(f, L, curva, orilla, V, V + 1.2, 'aplanado')
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-3.95, -R] : [R, 3.95]; caja(L, a, b, V, V + 1.2, 3, y); const [c, d] = s < 0 ? [-R - 0.85, -R] : [R, R + 0.85]; caja(L, c, d, V - 0.22, V + 0.02, 3.4, y, 'aplanado-claro') }
    cinta(f, L, curva, marco, V - 0.22, V + 0.02, 'aplanado-claro')
    if (detalle) { cinta(f, L, arco(0, y, R + 0.1, n), arco(0, y, R + 0.42, n), V - 0.36, V - 0.2, 'aplanado-claro'); for (const s of [-1, 1]) caja(L, s * (R + 0.26) - 0.16, s * (R + 0.26) + 0.16, V - 0.36, V - 0.2, 3.4, y, 'aplanado-claro') }
    caja(L, -3.95, 3.95, V, -13, 17, 20.4); caja(L, -3.95, 3.95, V - 0.3, V + 0.2, 20.1, 20.5, 'aplanado-claro')
    const fondo = V + 0.72
    hoja(L, [[-R, 3.4], [R, 3.4], ...arco(0, y, R, n)], fondo, 'madera')
    // Ventanal: tres calles de vidrio, puerta y abanico.
    for (const [a, b] of [[-2.5, -1.5], [-1.2, 1.2], [1.5, 2.5]]) { rec(L, a, b, 7.4, 10.7, fondo - 0.1, 'ventana'); rec(L, a, b, 3.7, 6.4, fondo - 0.1, 'ventana') }
    hoja(L, arco(0, y, R - 0.25, n), fondo - 0.1, 'ventana')
    if (detalle) {
      for (const [y0, y1, s] of [[6.5, 7.2, 0.35], [10.8, 11.4, 0.35]]) caja(L, -R, R, fondo - s, fondo, y0, y1, 'madera')
      for (const u of [-1.35, 1.35]) caja(L, u - 0.15, u + 0.15, fondo - 0.25, fondo, 3.4, 11, 'madera')
      for (const u of [-1.5, -0.75, 0, 0.75, 1.5]) rec(L, u - 0.04, u + 0.04, 11.5, 11.5 + Math.sqrt(2.45 ** 2 - u * u), fondo - 0.16, 'madera')
      for (const u of [-0.6, 0, 0.6]) rec(L, u - 0.04, u + 0.04, 3.7, 10.7, fondo - 0.16, 'madera')
      for (const s of [-1, 1]) caja(L, s * 3.1 - 0.5, s * 3.1 + 0.5, V - 0.14, V, 15.35, 16.5, 'aplanado-claro')
    }
  }
  // Friso esculpido al sur; al norte, galería de ventanas en arco.
  const V = VP + 0.45
  rec(S, -3.85, 3.85, 17.5, 20, V - 0.04, 'sombra')
  if (detalle) for (let i = 0; i < 15; i++) { // figuras en relieve: de pie al centro, inclinadas hacia los lados
    const u = -3.5 + i * 0.5, k = Math.abs(u) / 3.5, h = 2 - 0.75 * k + (i % 2) * 0.12, t = -Math.sign(u) * k * 0.5 * (i % 3 ? 1 : -0.6), y = 17.55, w = 0.2 + 0.08 * (i % 2)
    perfil(f, S, [[u - w, y], [u + w, y], [u + t + w * 0.9, y + h * 0.72], [u + t, y + h * 0.82], [u + t - w * 0.9, y + h * 0.72]], V - 0.2 - 0.06 * (i % 2), V - 0.02, 'aplanado-claro')
    perfil(f, S, [0, 1, 2, 3, 4, 5].map((j) => [u + t * 1.12 + 0.15 * Math.cos(j * Math.PI / 3), y + h * 0.9 + 0.17 * Math.sin(j * Math.PI / 3)]), V - 0.24, V - 0.02, 'aplanado-claro')
  }
  else rec(S, -3.6, 3.6, 17.7, 19.5, V - 0.08, 'aplanado-claro')
  for (let i = 0; i < 5; i++) { const u = -2.9 + i * 1.45; hoja(N, [[u - 0.42, 17.6], [u + 0.42, 17.6], ...arco(u, 19.1, 0.42, 6)], V - 0.05, 'ventana') }
  // Escalinatas de granito rojo: grandes al norte y al sur, menores a los lados.
  const escalera = (L, v, ancho, pasos, faroles) => {
    const m = detalle ? pasos : 3, alto = 3.4 / m, huella = 0.42 * pasos / m
    for (let i = 0; i < m; i++) { const e = i < m * 0.2 ? 1.1 * (1 - i / (m * 0.2)) + 0.25 : 0.06; caja(L, -ancho - e, ancho + e, v - (m - i) * huella - 0.9, v + 0.6, i ? i * alto - 0.02 : -1, (i + 1) * alto, 'granito') }
    const largo = pasos * 0.42
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-ancho - 0.75, -ancho] : [ancho, ancho + 0.75], w = v - largo * 0.72
      const lado = [[v + 0.5, -1], [v + 0.5, 4.2], [v - 0.5, 4.2], [w, 1.75], [w, -1]], q = (u) => lado.map(([x, y]) => L.at(u, y, x))
      f.cara(q(a), 'aplanado'); f.cara(q(b).reverse(), 'aplanado')
      for (let i = 1; i < 4; i++) { const [x, y] = lado[i], [z, t] = lado[i + 1]; f.cara([L.at(b, y, x), L.at(a, y, x), L.at(a, t, z), L.at(b, t, z)].reverse(), 'aplanado-claro') }
      const c = (a + b) / 2
      if (!detalle) caja(L, c - 0.6, c + 0.6, w - 0.8, w + 0.7, -1, faroles ? 2.8 : 2.2, 'aplanado-claro')
      else if (faroles) {
        caja(L, c - 0.75, c + 0.75, w - 0.8, w + 0.7, -1, 2.4); caja(L, c - 0.55, c + 0.55, w - 0.6, w + 0.5, 2.4, 3, 'aplanado-claro')
        torno(f, L.pt(c, w - 0.05), [[0.36, 3], [0.17, 5.4], [0.3, 5.55]], 4, 'aplanado-claro', 0.7); torno(f, L.pt(c, w - 0.05), [[0.2, 5.55], [0.27, 6.1], [0, 6.35]], 4, 'ventana', 0.7)
      } else { // cabezas de serpiente de piedra
        caja(L, c - 0.6, c + 0.6, w - 1.9, w + 0.2, -1, 0.9, 'granito')
        const cab = (x0, x1, y0, y1, e) => perfil(f, lugar2(L, c), [[x0, y0], [x1, y0], [x1, y1 - e], [x0, y1]], -0.5, 0.5, 'aplanado-claro')
        cab(-w - 0.2, -w + 1.6, 1.4, 2.35, 0.35); cab(-w - 0.2, -w + 1.45, 0.9, 1.25, 0.1); cab(-w - 0.1, -w + 1.1, 1.2, 1.5, 0)
        torno(f, L.pt(c, v - 0.9), [[0.3, 4], [0.15, 6], [0.27, 6.1]], 4, 'aplanado-claro', 0.7); torno(f, L.pt(c, v - 0.9), [[0.18, 6.1], [0.24, 6.6], [0, 6.85]], 4, 'ventana', 0.7)
      }
    }
  }
  const lugar2 = (L, c) => ({ at: (x, y, w) => L.at(c + w, y, -x) }) // perfil visto de costado
  escalera(S, -15.9, 4.1, 18, true); escalera(N, -15.9, 4.1, 18, true)
  for (const L of [O, E]) {
    escalera(L, -30, 2.9, 18, false)
    // Portada menor con entablamento.
    const v = -29.75
    caja(L, -2.45, 2.45, v - 0.45, v + 0.3, 3.3, 8.2, 'aplanado-claro'); caja(L, -2.75, 2.75, v - 0.75, v + 0.3, 8.2, 8.7, 'aplanado-claro')
    hoja(L, [[-1.3, 3.4], [1.3, 3.4], ...arco(0, 6, 1.3, detalle ? 10 : 6)], v - 0.49, 'madera'); hoja(L, arco(0, 6.05, 1.1, detalle ? 10 : 6), v - 0.53, 'ventana')
    for (const s of [-1, 1]) { rec(L, s * 0.55 - 0.32, s * 0.55 + 0.32, 4, 5.6, v - 0.53, 'ventana'); if (detalle) caja(L, s * 1.95 - 0.28, s * 1.95 + 0.28, v - 0.6, v - 0.4, 3.4, 7.4, 'aplanado-claro') }
  }
  // Torre: cuatro caras iguales con recuadro ochavado y ventanas en tres calles.
  const T = 5.6, y0 = 16.5
  caja(S, -T + 0.5, T - 0.5, -T + 0.5, T - 0.5, y0, 35, 'aplanado', 'azotea')
  if (!detalle) for (const L of caras) {
    perfil(f, L, [[-T, y0], [T, y0], [T, 34.7], [4.2, 34.7], [2.3, 36.4], [-2.3, 36.4], [-4.2, 34.7], [-T, 34.7]], -T, -T + 0.6, 'aplanado')
    for (const u of [-2.3, 0, 2.3]) for (const [a, b] of [[21.6, 23.4], [25, 27.1], [28.7, 30.8], [32.2, 33.8]]) guillotina(L, u, 1.6, a, b, -T)
    torno(f, L.pt(4.7, -4.7), [[0.4, 34.7], [0.3, 36], [0, 36.35]], 4, 'aplanado-claro')
  }
  else for (const L of caras) {
    const m = 3.5
    for (const s of [-1, 1]) perfil(f, L, s < 0 ? [[-T, y0], [-m, y0], [-m, 34], [-T, 34]] : [[m, y0], [T, y0], [T, 34], [m, 34]], -T, -T + 0.6, 'aplanado')
    perfil(f, L, [[-m, y0], [m, y0], [m, 24], [-m, 24]], -T, -T + 0.6, 'aplanado')
    // Remate ochavado del frente.
    perfil(f, L, [[-m, 32.4], [-m, 34], [-T, 34], [-T + 0.01, 34.7], [-4.2, 34.7], [-2.3, 36.4], [-1.75, 34.2]].reverse(), -T, -T + 0.6, 'aplanado')
    perfil(f, L, [[m, 32.4], [m, 34], [T, 34], [T - 0.01, 34.7], [4.2, 34.7], [2.3, 36.4], [1.75, 34.2]], -T, -T + 0.6, 'aplanado')
    perfil(f, L, [[-1.75, 34.2], [1.75, 34.2], [2.3, 36.4], [-2.3, 36.4]], -T, -T + 0.6, 'aplanado')
    for (const u of [-1.15, 1.15]) caja(L, u - 0.2, u + 0.2, -T + 0.12, -T + 0.6, 24, 34.4, 'aplanado')
    if (detalle) { // moldura alrededor del recuadro
      const borde = [[m, 24], [m, 32.4], [1.75, 34.2], [-1.75, 34.2], [-m, 32.4], [-m, 24]], fuera = [[m + 0.3, 24], [m + 0.3, 32.5], [1.9, 34.5], [-1.9, 34.5], [-m - 0.3, 32.5], [-m - 0.3, 24]]
      cinta(f, L, borde, fuera, -T - 0.14, -T + 0.02, 'aplanado-claro')
    }
    for (const u of [-2.3, 0, 2.3]) {
      guillotina(L, u, 1.45, 21.6, 23.4, -T, false)
      for (const [a, b] of [[25, 27.1], [28.7, 30.8]]) guillotina(L, u, 1.6, a, b, -T + 0.5, false)
      if (u === 0) guillotina(L, u, 1.6, 32.2, 34.1, -T + 0.5, false)
      else { const s = Math.sign(u), p = [[u - s * 0.8, 32.2], [u + s * 0.8, 32.2], [u + s * 0.8, 32.7], [u - s * 0.8, 34.05]]; hoja(L, s > 0 ? p : p.reverse(), -T + 0.46, 'ventana') }
    }
    // Dados de talavera en las esquinas y pináculos.
    for (const s of [-1, 1]) { caja(L, s * 5.1 - 0.62, s * 5.1 + 0.62, -T - 0.12, -T + 1, 32.9, 34.1, 'aplanado-claro'); hoja(L, [[s * 5.1 - 0.4, 33.1], [s * 5.1 + 0.4, 33.1], [s * 5.1 + 0.4, 33.9], [s * 5.1 - 0.4, 33.9]], -T - 0.16, 'talavera') }
    caja(L, 4.9 - 0.7, 4.9 + 0.82, -T - 0.18, -4.1, 34.1, 34.5, 'aplanado-claro')
    torno(f, L.pt(4.7, -4.7), [[0.42, 34.5], [0.3, 35.2], [0.42, 35.5], [0.18, 35.6], [0.36, 35.95], [0, 36.35]], detalle ? 8 : 5, 'aplanado-claro')
  }
  // Linterna de ocho lados, techo escalonado, bola y asta.
  const oct = Math.PI / 8 - G * Math.PI / 180, c = S.pt(0, 0), ocho = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = oct + i / 8 * 2 * Math.PI; return [c[0] + r * Math.cos(a), y, c[1] - r * Math.sin(a)] })
  piel(f, [ocho(3.6, 34.9), ocho(3.6, 37.2)], 'aplanado'); piel(f, [ocho(3.1, 37.2), ocho(3.1, 38.9)], 'ventana'); f.cara(ocho(3.6, 37.2), 'aplanado')
  if (detalle) for (let i = 0; i < 8; i++) { const [x, , z] = ocho(3.35, 0)[i]; f.caja(x, z, 0.62, 0.62, 37.2, 38.9, 'aplanado', oct + i * Math.PI / 4) }
  piel(f, [ocho(3.4, 38.9), ocho(4.05, 39), ocho(4.05, 39.3), ocho(4.3, 39.35), ocho(4.3, 39.75), ocho(3.7, 39.8)], 'aplanado-claro')
  const gradas = detalle ? 5 : 2, anillos = []
  for (let i = 0; i < gradas; i++) { const r = 3.7 - i * 2.9 / gradas, y = 39.8 + i * 2.6 / gradas; anillos.push(ocho(r, y), ocho(r - 0.12, y + 2.6 / gradas * 0.55)) }
  piel(f, [...anillos, ocho(0.8, 42.4)], 'aplanado-claro')
  torno(f, c, [[0.8, 42.3], [0.85, 42.7], [0.5, 42.9], [0.55, 43.3], [0.25, 43.6], [0.3, 43.9], [0.08, 44.1]], detalle ? 10 : 6, 'aplanado-claro')
  f.tubo([c[0], 44, c[1]], [c[0], 49.5, c[1]], 0.09, 'madera', 5)
  return f
}
