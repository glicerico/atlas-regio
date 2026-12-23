// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, arco, cinta, lugar, perfil, solido, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#e4dccb'], 'cantera-clara': [1, '#f1ebdd'], 'piedra-gris': [2, '#a99f8d'], sombra: [3, '#b9b0a0'], ventana: [4, '#56606a'], metal: [5, '#33322f'], azotea: [6, '#d9cdb8'], madera: [7, '#5b3a29'] }
export const ficha = {
  name: 'Casino Monterrey', center: [-100.30956, 25.66614], height_m: 24.3, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Casino de Monterrey'], estimada: true, quita: [[0, 0, 24]], vista: { zoom: 18.1, rumbo: 78, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), n = detalle ? 12 : 6
  // O: fachada poniente, hacia la Macroplaza. S: costado sur, hacia la Catedral. Cada una con su propio giro.
  const O = lugar(-32.85, -5.55, 101.3), S = lugar(-35.6, -19.3, 7.25)
  const caja = (L, u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => {
    const e = (v) => (L === O && u1 > 13.8 ? u1 - Math.max(v, 0) * 0.071 : u1) // la esquina sur no es recta: sigue el paño del costado
    f.prisma([L.pt(u0, v0), L.pt(e(v0), v0), L.pt(e(v1), v1), L.pt(u0, v1)], y0, y1, p, t)
  }
  const hoja = (L, pts, v, p) => f.cara(pts.map(([u, y]) => L.at(u, y, v)), p)
  const rec = (L, u0, u1, y0, y1, v, p) => hoja(L, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], v, p)
  const balaustrada = (L, u0, u1, v, y, h) => {
    caja(L, u0, u1, v - 0.12, v + 0.12, y, y + h * 0.16, 'cantera-clara'); caja(L, u0, u1, v - 0.14, v + 0.14, y + h * 0.84, y + h, 'cantera-clara')
    if (!detalle) return rec(L, u0, u1, y, y + h, v, 'sombra')
    const k = Math.max(2, Math.round((u1 - u0) / 0.42))
    for (let i = 0; i < k; i++) torno(f, L.pt(u0 + (u1 - u0) * (i + 0.5) / k, v), [[0.07, y + h * 0.16], [0.12, y + h * 0.35], [0.05, y + h * 0.84]], 4, 'cantera-clara')
  }
  // Ventanal de medio punto con abanico, puertas y balcón de balaustres.
  const ventanal = (L, u, v, y0 = 6.2, y1 = 12.4, r = 1.35, balcon = true) => {
    const yc = y1 - r, a = arco(u, yc, r, n)
    cinta(f, L, a, arco(u, yc, r + 0.3, n), v - 0.12, v, 'cantera-clara')
    hoja(L, [[u - r, y0], [u + r, y0], ...a], v - 0.04, 'cantera-clara')
    const g = v - 0.08, z = yc - 0.75
    for (const [p, q] of [[-r + 0.12, -0.72], [-0.6, -0.05], [0.05, 0.6], [0.72, r - 0.12]]) { rec(L, u + p, u + q, y0 + 0.1, z - 1.1, g, 'ventana'); if (detalle) rec(L, u + p, u + q, z - 1, z - 0.1, g, 'ventana') }
    hoja(L, arco(u, yc + 0.05, 0.72, n), g, 'ventana')
    const m = detalle ? 5 : 1
    for (let i = 0; i < m; i++) { const b = Math.PI * i / m + 0.05, c = Math.PI * (i + 1) / m - 0.05, q = (t, s) => [u + s * Math.cos(t), yc + 0.05 + s * Math.sin(t)]; if (detalle) hoja(L, [q(b, 0.84), q(b, r - 0.12), q((b + c) / 2, r - 0.1), q(c, r - 0.12), q(c, 0.84)], g, 'ventana') }
    perfil(f, L, [[u - 0.22, y1 - 0.05], [u + 0.22, y1 - 0.05], [u + 0.36, y1 + 0.85], [u - 0.36, y1 + 0.85]], v - 0.3, v, 'cantera-clara') // clave
    if (balcon) balaustrada(L, u - r - 0.15, u + r + 0.15, v - 0.3, y0 - 0.1, 0.95)
  }
  // Sillares: hiladas horizontales marcadas.
  const hiladas = (L, u0, u1, v, y0, y1, d = 1.05) => { if (detalle) for (let y = y0 + d; y < y1 - 0.2; y += d) rec(L, u0, u1, y - 0.05, y + 0.05, v - 0.03, 'sombra') }
  const cornisa = (L, u0, u1, v, v1) => {
    caja(L, u0 - 0.1, u1 + 0.1, v - 0.15, v1, 13.5, 13.75, 'cantera-clara'); caja(L, u0 - 0.3, u1 + 0.3, v - 0.35, v1, 15.1, 15.4, 'cantera-clara'); caja(L, u0 - 0.65, u1 + 0.65, v - 0.7, v1, 15.4, 15.85, 'cantera-clara')
    if (detalle) for (let u = u0 + 0.2; u < u1; u += 0.55) caja(L, u - 0.13, u + 0.13, v - 0.32, v, 14.85, 15.1, 'cantera-clara')
  }
  // Volúmenes: cuerpo sur, salón principal, crujía oriente, patio y terrazas al norte.
  const vol = (pts, y1, techo = 'azotea', y0 = -1) => solido(f, P(pts), y0, y1, 'cantera', techo)
  caja(S, 7, 43, 0.05, 13.5, -1, 15.9, 'cantera', 'azotea'); solido(f, [S.pt(0.05, 0.05), S.pt(7.1, 0.05), O.pt(13, 7.1), O.pt(13, 0.1)], -1, 15.9, 'cantera', 'azotea'); caja(S, 43, 47.2, 2.5, 13, -1, 9, 'cantera', 'azotea'); caja(S, 47.2, 51.8, 0.05, 12.5, -1, 16.4, 'cantera', 'azotea')
  const curva = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + Math.PI / 2 * i / n; return S.pt(60.5 + 5 * Math.cos(a), 5.05 + 5 * Math.sin(a)) })
  solido(f, [S.pt(51.8, 0.05), ...curva, S.pt(67.2, 17), S.pt(51.8, 17)], -1, 11.6, 'cantera', 'azotea'); solido(f, [S.pt(51.8, -0.05), ...curva.slice(0, 1), S.pt(60.5, 0.3), S.pt(51.8, 0.3)], 11.6, 12.3, 'cantera')
  vol([[14, -13], [33.4, -9.5], [36.2, 4], [18, 4]], 9); vol([[17.9, 1.9], [35.8, 1.9], [39, 18.1], [21, 21.6]], 11); vol([[4, 1], [17.9, 1.9], [21, 21.6], [6, 24.5]], 9.5); vol([[-19.6, 13.1], [6, 8], [6, 24.5], [-16.5, 28.9]], 5.5); vol([[-30.1, 8.2], [0, 3], [6, 8], [-19.6, 13.1]], 6)
  caja(O, -14.9, -0.2, 6, 48.6, -1, 17, 'cantera', null)
  perfil(f, { at: (u, y, v) => O.at(u, y, v) }, [[-15.2, 17], [0.1, 17], [0.1, 17.25], [-7.55, 18.5], [-15.2, 17.25]], 5.8, 48.8, 'cantera-clara')
  // Domos traslúcidos del salón y remates de azotea vistos desde el aire.
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const v = 8.2 + i * 6.3 + (i > 2 ? 3 : 0), a = s < 0 ? [-13.6, -9.3] : [-5.8, -1.5], y = (u) => 17.38 + (7.65 - Math.abs(u + 7.55)) * 0.163; f.cara([O.at(a[0], y(a[0]), v), O.at(a[1], y(a[1]), v), O.at(a[1], y(a[1]), v + 5), O.at(a[0], y(a[0]), v + 5)], 'azotea') }
  // Pabellón curvo y torre de servicio sobre el cuerpo sur.
  const ab = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 + Math.PI / 2 * i / n; return S.pt(17.5 + 9 * Math.cos(a), 0.9 + 9 * Math.sin(a)) })
  solido(f, [S.pt(8.5, 0.9), S.pt(20, 0.9), S.pt(20, 9.9), ...ab.slice(0, -1)], 15.8, 19.3, 'cantera', 'azotea'); caja(S, 24.6, 28, 0.9, 7, 15.8, 19.3, 'cantera', 'azotea')
  rec(S, 9.2, 14.2, 17.2, 18.9, 0.84, 'ventana'); for (const u of [16.6, 26]) rec(S, u - 0.55, u + 0.55, 17.3, 18.7, 0.84, 'ventana')
  caja(S, 20, 24.6, 0.7, 7.2, 15.8, 23, 'cantera', 'azotea'); caja(S, 19.85, 24.75, 0.55, 7.35, 22, 22.25, 'cantera-clara')
  if (detalle) { for (const [u, v] of [[32, 4], [36, 6.5], [39.5, 3.5]]) caja(S, u - 1, u + 1, v - 0.7, v + 0.7, 15.8, 17.1, 'sombra'); caja(S, 54, 57, 1.5, 4.5, 11.5, 13.6, 'cantera', 'azotea') }
  // Fachada poniente. Planta baja corrida; arriba, dos cuerpos laterales y logia al centro.
  caja(O, -14, 13.9, 0.05, 6.5, -1, 5.7); caja(O, -14.12, 14, -0.25, 6.5, 5.7, 6.05, 'cantera-clara'); caja(O, -14.1, 14, -0.15, 6.5, -1, 0.7, 'cantera-clara')
  for (const [a, b] of [[-14, -7.4], [7.4, 13.9]]) { caja(O, a, b, -0.25, 6.5, 6, 13.5); hiladas(O, a, b, -0.25, 6, 13.5); ventanal(O, (a + b) / 2, -0.25) }
  hiladas(O, -14, 13.9, 0.05, 0.7, 5.6)
  caja(O, -7.4, 7.4, 4, 6.5, 6, 13.5, 'cantera-clara'); for (const u of [-4.9, 0, 4.9]) ventanal(O, u, 4, 6.1, 12, 1.3, false)
  if (detalle) for (const u of [-2.45, 2.45]) caja(O, u - 0.35, u + 0.35, 3.75, 4, 6, 13.2, 'cantera-clara')
  // Pares de columnas estriadas y pilastras en los extremos.
  for (const u of [-3.45, -2.3, 2.3, 3.45]) {
    caja(O, u - 0.48, u + 0.48, 0.12, 1.08, 6, 6.35, 'piedra-gris'); torno(f, O.pt(u, 0.6), [[0.45, 6.35], [0.38, 6.6], [0.36, 9.4], [0.31, 12.75], [0.42, 13.05], [0.42, 13.15]], detalle ? 12 : 6, 'piedra-gris'); caja(O, u - 0.47, u + 0.47, 0.13, 1.07, 13.15, 13.5, 'piedra-gris')
  }
  for (const s of [-1, 1]) caja(O, s * 7.15 - 0.3, s * 7.15 + 0.3, 0.1, 1, 6, 13.5, 'piedra-gris')
  for (const [a, b] of [[-6.8, -3.95], [-1.8, 1.8], [3.95, 6.8]]) balaustrada(O, a, b, 0.5, 6.05, 1)
  // Entablamento, cornisa y pretil con dados.
  caja(O, -14, 13.9, 0, 6.5, 13.5, 15.9, 'cantera', 'azotea'); cornisa(O, -14, 13.9, -0.05, 1.5)
  for (const [a, b] of [[-14, -7.4], [7.4, 13.9]]) { caja(O, a, b, -0.25, 1, 13.5, 15.1); caja(O, a - 0.3, b + 0.3, -1, 1, 15.35, 15.85, 'cantera-clara') }
  caja(O, -14, 13.9, -0.1, 0.5, 15.85, 16.6); for (const u of [-12.7, -8.4, -3, 3, 8.4, 12.6]) caja(O, u - 1.2, u + 1.2, -0.25, 0.6, 15.85, 16.9, 'cantera-clara')
  f.tubo(O.at(0, 15.9, 1.6), O.at(0, 24.3, 1.6), 0.08, 'metal', 5)
  // Planta baja: acceso con arco rebajado y reja, y ventanas altas.
  perfil(f, O, [[-2.3, 0.1], [2.3, 0.1], [2.3, 3], [1.5, 3.75], [0, 4.1], [-1.5, 3.75], [-2.3, 3]], -0.12, 0.06, 'metal')
  perfil(f, O, [[-1.05, 0.1], [1.05, 0.1], [1.05, 2.3], [0.7, 2.9], [0, 3.2], [-0.7, 2.9], [-1.05, 2.3]], -0.2, -0.1, 'cantera-clara'); rec(O, -0.85, -0.05, 0.15, 2.2, -0.24, 'madera'); rec(O, 0.05, 0.85, 0.15, 2.2, -0.24, 'madera')
  if (detalle) for (const s of [-1, 1]) { f.tubo(O.at(s * 2.9, 2.5, -0.1), O.at(s * 2.9, 2.5, -0.5), 0.06, 'metal', 4); torno(f, O.pt(s * 2.9, -0.5), [[0.12, 2.5], [0.24, 3], [0, 3.3]], 6, 'ventana') }
  for (const u of [-12.4, -10.8, -9.2, -6.2, 6.2, 9.2, 10.8, 12.4]) rec(O, u - 0.45, u + 0.45, 1, 4.2, -0.02, 'ventana')
  // Marquesina de hierro con tramo central en arco, sobre postes; antepecho de balaustres a la calle.
  const V0 = -4.8, crestas = (a, b) => { if (detalle) for (let u = a; u < b; u += 1.15) perfil(f, O, [[u - 0.22, 4.55], [u + 0.22, 4.55], [u, 5.05]], V0 - 0.04, V0 + 0.04, 'metal') }
  for (const [a, b] of [[-14.8, -2.9], [2.9, 14.6]]) {
    const q = [[V0, 4.35], [0, 4.65]]
    f.cara([O.at(a, q[0][1] + 0.12, V0), O.at(b, q[0][1] + 0.12, V0), O.at(b, 4.77, 0), O.at(a, 4.77, 0)], 'metal'); f.cara([O.at(a, 4.65, 0), O.at(b, 4.65, 0), O.at(b, 4.35, V0), O.at(a, 4.35, V0)], 'metal')
    caja(O, a, b, V0 - 0.1, V0 + 0.05, 3.95, 4.6, 'metal'); caja(O, a, a + 0.1, V0, 0, 4, 4.7, 'metal'); caja(O, b - 0.1, b, V0, 0, 4, 4.7, 'metal'); crestas(a + 0.6, b)
    for (const u of a < 0 ? [-14.2, -8] : [8, 14]) { f.tubo(O.at(u, 0, V0 + 0.3), O.at(u, 4.3, V0 + 0.3), 0.11, 'metal', 6); if (detalle) f.tubo(O.at(u, 4.6, V0 + 0.2), O.at(u, 5.75, -0.2), 0.035, 'metal', 4) }
  }
  const seg = (r) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (0.18 + 0.64 * i / n), R = 3.45 + r; return [R * Math.cos(a), 2 + R * Math.sin(a)] })
  cinta(f, O, seg(0), seg(0.14), V0 - 0.5, 0, 'metal'); cinta(f, O, seg(-0.4), seg(0.2), V0 - 0.6, V0 - 0.48, 'metal')
  for (const [a, b] of [[-14.6, -2.6], [2.6, 14.4]]) { caja(O, a, b, V0 - 0.7, V0 - 0.4, -1, 0.25, 'cantera-clara'); balaustrada(O, a, b, V0 - 0.55, 0.25, 0.85); for (const u of [a, (a + b) / 2, b]) caja(O, u - 0.3, u + 0.3, V0 - 0.85, V0 - 0.25, -1, 1.2, 'cantera-clara') }
  caja(O, -14.6, 14.4, V0 - 0.4, 0, -1, 0.12, 'azotea')
  // Costado sur: tres tramos entre pilastras, dos ventanales y vanos pequeños.
  hiladas(S, 0.05, 43, 0.05, 0.7, 5.6); hiladas(S, 0.05, 43, 0.05, 6, 13.5)
  caja(S, 0.05, 43, -0.12, 0.2, -1, 0.7, 'cantera-clara'); caja(S, 0, 43, -0.25, 0.2, 5.7, 6.05, 'cantera-clara'); cornisa(S, 0, 43, 0.05, 0.4); caja(S, 0.1, 43, -0.05, 0.45, 15.85, 16.6)
  for (const u of [6.6, 21, 37.5]) caja(S, u - 0.4, u + 0.4, -0.2, 0.2, 0, 13.5, 'cantera-clara')
  for (const u of [10.4, 17.2]) ventanal(S, u, 0.05)
  const ciego = (u, w, y0, y1, p = 'sombra') => { rec(S, u - w / 2, u + w / 2, y0, y1, -0.02, p); if (detalle) caja(S, u - w / 2 - 0.08, u + w / 2 + 0.08, -0.1, 0.05, y0 - 0.14, y0, 'cantera-clara') }
  for (const [y0, y1] of [[11.1, 12.9], [7, 9.6], [3.8, 4.8], [1, 3.2]]) ciego(3.3, 1.15, y0, y1)
  for (const u of [23.4, 26.6, 30.4, 33.6]) for (const [y0, y1] of [[10.8, 12.4], [7, 9.4]]) ciego(u, 1, y0, y1)
  rec(S, 8.2, 13.8, 3.9, 4.8, -0.02, 'ventana'); for (const u of [17.2, 24.5, 30.5]) ciego(u, 1, 3.8, 4.8)
  // Costado oriente, sencillo.
  const E = lugar(33.6, -9, 281); for (const [u, y0, y1] of [[-8, 7, 9.4], [-4, 7, 9.4]]) rec(E, u - 0.6, u + 0.6, y0, y1, -0.15, 'ventana')
  return f
}
