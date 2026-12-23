// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, tapa, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#dedacf'], cantera: [1, '#bab7af'], piedra: [2, '#4d413d'], ventana: [3, '#3b3a3a'], madera: [4, '#6e3f2b'], azotea: [5, '#b9b2a6'], sombra: [6, '#4a4543'], metal: [7, '#2d2b2b'] }
export const ficha = {
  name: 'Colegio Civil Centro Cultural Universitario', center: [-100.31577, 25.67414], height_m: 15.3, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Colegio Civil', 'Aula Magna'], estimada: true, quita: [[-16.5, 2.4, 34]], vista: { zoom: 17.9, rumbo: 290, inclinacion: 66 } },
}
const LARGO = 82, FONDO = 54, CORNISA = 10.25, PRETIL = 11.5
export function construir(detalle) {
  // Medidas tomadas de una foto de frente, a escala con los 82 m de la fachada; u va de sur a norte y v de oriente a poniente.
  const f = new Forma(PANELES), F = lugar(4.6, -41.8, -82), T = lugar(-37.7, 46.5, 98), S = lugar(-49, -34.7, 7.5), N = lugar(16, 39.4, 187.5)
  const caja = (L, u0, u1, v0, v1, y0, y1, p, t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const hueco = (L, u, v, y0, w, h, p = 'ventana', o = {}) => vano(f, L.pt(u - 20, v), L.pt(u + 20, v), 20, y0, w, h, p, { s: 0.05, ...o })
  // Adorno pegado al muro: frente, costados y tapa.
  const relieve = (L, u0, u1, v0, v1, y0, y1, p) => {
    const q = (u, y, v) => L.at(u, y, v)
    f.cara([q(u0, y0, v0), q(u1, y0, v0), q(u1, y1, v0), q(u0, y1, v0)], p); f.cara([q(u0, y1, v0), q(u1, y1, v0), q(u1, y1, v1), q(u0, y1, v1)], p)
    f.cara([q(u1, y0, v0), q(u1, y0, v1), q(u1, y1, v1), q(u1, y1, v0)], p); f.cara([q(u0, y0, v1), q(u0, y0, v0), q(u0, y1, v0), q(u0, y1, v1)], p)
  }
  const remate = (L, u, v, y, h = 1.7) => {
    if (!detalle) return torno(f, L.pt(u, v), [[0.5, y], [0.3, y + h * 0.6], [0, y + h]], 4, 'cantera')
    caja(L, u - 0.42, u + 0.42, v - 0.42, v + 0.42, y, y + h * 0.18, 'cantera')
    torno(f, L.pt(u, v), [[0.36, y + h * 0.18], [0.27, y + h * 0.5], [0.42, y + h * 0.58], [0.16, y + h * 0.68], [0.24, y + h * 0.82], [0, y + h]], 6, 'cantera')
  }
  // Ventana con repisa y copete de cantera, reja abajo.
  const ventana = (L, u, v = 0) => {
    for (const [y, w, h] of [[1.45, 1.35, 2.05], [6.75, 1.1, 1.55]]) {
      if (!detalle) { hueco(L, u, v, y, w, h); continue }
      hueco(L, u, v, y - 0.05, w + 0.36, h + 0.2, 'cantera', { s: 0.1 }); hueco(L, u, v, y, w, h, 'ventana', { s: 0.14 })
      relieve(L, u - w / 2 - 0.26, u + w / 2 + 0.26, v - 0.32, v, y - 0.24, y - 0.02, 'cantera'); relieve(L, u - w / 2 - 0.3, u + w / 2 + 0.3, v - 0.26, v, y + h + 0.05, y + h + 0.4, 'cantera')
      hueco(L, u, v, y, 0.08, h, 'metal', { s: 0.18 }); hueco(L, u, v, y + h * 0.55, w, 0.08, 'metal', { s: 0.18 })
    }
  }

  // Cuerpo de dos plantas alrededor de dos patios, con el Aula Magna en medio.
  const patios = [[11, 30], [52, 71]], [pv0, pv1] = [13, 42]
  caja(F, 0, LARGO, 0, pv0, -1, 10.4, 'aplanado', 'azotea'); caja(F, 0, LARGO, pv1, FONDO, -1, 10.4, 'aplanado', 'azotea')
  for (const [a, b] of [[0, 11], [30, 52], [71, LARGO]]) caja(F, a, b, pv0, pv1, -1, 10.4, 'aplanado', 'azotea')
  caja(F, 33.5, 48.9, 8, 46, 10.4, 13.2, 'aplanado', 'azotea'); caja(F, 33.2, 49.2, 7.7, 46.3, 13, 13.3, 'cantera', 'azotea')
  for (const [a, b] of patios) {
    const q = F.pl(a, b, pv0, pv1); tapa(f, q, 0.15, 'cantera')
    // Las caras del patio miran hacia adentro: arcos abajo y corredor abierto arriba.
    q.forEach((p, i) => {
      const s = q[(i + 1) % 4], n = i % 2 ? 6 : 4, o = { s: 0.06 }
      vanos(f, s, p, n, 0.1, 3.6, 4.4, 'sombra', { ...o, redondo: detalle }); vanos(f, s, p, n, 6.2, 3.9, 2.9, 'sombra', o)
    })
  }
  // Pretiles, cornisa y rodapié por los cuatro lados.
  const lados = [[F, LARGO], [N, FONDO], [T, LARGO], [S, FONDO]]
  for (const [L, l] of lados) {
    caja(L, 0, l, 0, 0.45, 10.4, PRETIL - 0.2, 'aplanado'); caja(L, -0.12, l + 0.12, -0.12, 0.57, PRETIL - 0.2, PRETIL, 'cantera')
    relieve(L, -0.35, l + 0.35, -0.35, 0, 9.9, CORNISA, 'cantera'); relieve(L, -0.12, l + 0.12, -0.12, 0, -1, 0.9, 'cantera')
    for (const u of [0.6, l - 0.6]) { caja(L, u - 0.7, u + 0.7, -0.16, 0.5, -1, PRETIL + 0.15, 'cantera'); if ((L === F || L === T) && (detalle || L === F)) remate(L, u, 0.3, PRETIL + 0.1) }
  }
  for (const u of [3.75, 6.86, 20, 25.7, 28.8, 31.9]) { ventana(F, u); ventana(F, 82.4 - u) }
  for (const L of [N, S]) for (let i = 0; i < 9; i++) ventana(L, 5 + i * 5.5)

  // Portadas laterales: tezontle entre pilastras, puerta, balcón y copete mixtilíneo.
  const lateral = (L, c, frente) => {
    const v = -0.3, fondo = frente ? 'piedra' : 'aplanado'
    caja(L, c - 3.9, c + 3.9, v + 0.1, 0.5, -1, 11.4, fondo)
    for (const s of [-1, 1]) {
      const u = c + s * 3.45
      caja(L, u - 0.45, u + 0.45, v - 0.2, 0.5, -1, 11.4, 'cantera'); if (detalle) caja(L, u - 0.65, u + 0.65, v - 0.4, 0.65, 11.4, 11.6, 'cantera'); if (detalle || frente) remate(L, u, 0.1, detalle ? 11.6 : 11.4, 1.7)
      if (detalle) relieve(L, u - 0.6, u + 0.6, v - 0.5, 0, 9.85, 10.3, 'cantera')
    }
    relieve(L, c - 4.2, c + 4.2, v - 0.55, 0, 5.25, 5.7, 'cantera')
    for (const [w0, w1, y0, y1] of [[1.9, 1.3, 10.3, 11.95], [0.75, 0.68, 11.95, 12.9]]) perfil(f, L, [[c - w0, y0], [c + w0, y0], [c + w1, y1], [c - w1, y1]], v + 0.1, 0.5, fondo)
    if (detalle) caja(L, c - 0.8, c + 0.8, v, 0.55, 12.82, 12.95, 'cantera'); relieve(L, c - 0.5, c + 0.5, v - 0.06, v + 0.1, 11.2, 12.4, 'cantera')
    if (frente) {
      // Puerta con marco de cantera y montante; arriba, balcón entre pilastras chicas.
      relieve(L, c - 1.75, c + 1.75, v - 0.12, 0, -1, 4.75, 'cantera'); hueco(L, c, v - 0.12, 0.2, 2.5, 3, 'madera')
      for (const s of [-1, 1]) { hueco(L, c + s * 0.7, v - 0.12, 3.6, 1.15, 0.75); relieve(L, c + s * 1.55 - 0.32, c + s * 1.55 + 0.32, v - 0.15, 0, 5.7, 9.55, 'cantera'); relieve(L, c + s * 1.55 - 0.55, c + s * 1.55 + 0.55, v - 0.32, 0, 9.4, 9.7, 'cantera') }
      relieve(L, c - 1.15, c + 1.15, v - 0.08, 0, 5.7, 8.95, 'cantera'); hueco(L, c, v - 0.08, 5.75, 1.7, 2.85)
      balcon(L, c, 2.4, v - 0.5, 5.7)
    } else { hueco(L, c, v + 0.1, 0.2, 2.2, 4.2, 'ventana', { redondo: true }); hueco(L, c, v + 0.1, 5.8, 2.2, 3.6, 'ventana', { redondo: true }) }
    if (!detalle) return
    const [d, g] = [[1.35, 0.9], [1.8, 1.3]].map(([r, h]) => arco(c, 9.6, r, 8, h)); cinta(f, L, d, g, v - 0.35, 0, 'cantera')
  }
  const balcon = (L, c, a, v, y) => {
    if (!detalle) return
    for (const h of [0.1, 0.95]) caja(L, c - a, c + a, v, v + 0.05, y + h, y + h + 0.06, 'metal')
    for (let i = 0, n = Math.round(a * 4); i <= n; i++) { const u = c - a + 2 * a * i / n; f.cara([L.at(u - 0.02, y, v), L.at(u + 0.02, y, v), L.at(u + 0.02, y + 1, v), L.at(u - 0.02, y + 1, v)], 'metal') }
  }
  for (const c of [13.5, 68.5]) { lateral(F, c, true); lateral(T, c, false) }
  // Al poniente, la fachada terminada en 2005: la misma traza, con cantera y aplanado.
  for (const u of [2.8, 5.3, 7.8]) { ventana(T, u); ventana(T, LARGO - u) }
  for (let i = 0; i < 10; i++) ventana(T, 19.8 + i * 4.71)

  // Portada central, más alta y saliente.
  const c = 41.2, v = -0.7, par = (g) => [-1, 1].forEach((s) => g(s, (a, b) => (s < 0 ? [c - b, c - a] : [c + a, c + b])))
  caja(F, c - 6.95, c + 6.95, v, 8, -1, 12, 'cantera', 'azotea'); caja(F, c - 7.35, c + 7.35, v - 0.4, 8, 11.95, 12.3, 'cantera', 'azotea'); relieve(F, c - 7.3, c + 7.3, v - 0.35, 0, 5.4, 5.8, 'cantera')
  par((s, m) => {
    const cajas = (a, b, v0, v1, y0, y1, p) => { const [u0, u1] = m(a, b); (v1 === v ? relieve : caja)(F, u0, u1, v0, v1, y0, y1, p) }
    for (const [y0, y1] of [[0.9, 4.55], [6.1, 11.1]]) cajas(3.25, 6.1, v - 0.04, v, y0, y1, 'piedra')
    cajas(6.1, 6.95, v - 0.18, v, -1, 11.95, 'cantera')
    // Roseta con óculo.
    const o = c + s * 4.6, n = detalle ? 32 : 6, disco = (r, d, p, onda = 0) => f.cara(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, q = r * (1 + onda * Math.cos(8 * a)); return F.at(o + q * Math.cos(a), 8.45 + q * Math.sin(a), v - d) }), p)
    disco(1.14, 0.18, 'cantera', detalle ? 0.05 : 0); if (detalle) disco(0.62, 0.22, 'aplanado'); disco(0.46, 0.25, 'sombra')
    hueco(F, o, v - 0.06, 1.45, 1.5, 1.9); cajas(3.5, 5.7, v - 0.3, v, 3.5, 3.85, 'cantera'); if (detalle) cajas(3.65, 5.55, v - 0.25, v, 1.2, 1.42, 'cantera')
    // Columna salomónica sobre pedestal, con su remate.
    const u = c + s * 2.55, t = F.pt(u, v - 0.45)
    cajas(1.95, 3.15, v - 0.35, v, -1, 5.2, 'cantera'); cajas(1.85, 3.25, v - 0.95, v, 5.2, 5.9, 'cantera'); cajas(2.05, 3.05, v - 0.85, v, 5.9, 7.1, 'cantera')
    torno(f, t, [[0.42, 7.1], [0.3, 7.3], ...(detalle ? Array.from({ length: 9 }, (_, i) => [i % 2 ? 0.27 : 0.34, 7.5 + i * 0.35]) : []), [0.3, 10.4], [0.45, 10.8]], detalle ? 8 : 4, 'cantera')
    cajas(2.05, 3.05, v - 0.85, v, 10.8, 11.95, 'cantera'); cajas(1.8, 3.3, v - 1, 0.6, 11.95, 12.35, 'cantera')
    cajas(1.75, 3.15, v - 0.35, 0.6, 12.35, 13.9, 'cantera'); if (detalle) cajas(1.6, 3.3, v - 0.5, 0.75, 13.9, 14.15, 'cantera'); remate(F, u, v + 0.15, 14.15, 1.15)
    remate(F, c + s * 6.45, v + 0.35, 12.3, 1.55)
    // Copete oscuro con roleos.
    const q = [[3.1, 12.3], [4.65, 12.3], [4.2, 13], [3.7, 13.75], [3.1, 13.85]].map(([a, y]) => [c + s * a, y]); perfil(f, F, q, v + 0.05, 0.5, 'piedra')
    if (detalle) for (const [a, y, r] of [[4.5, 12.55, 0.24], [3.75, 13.45, 0.26], [1.2, 14.05, 0.2]]) { const [p1, p2] = [F.at(c + s * a, y, v - 0.1), F.at(c + s * a, y, 0.5)]; f.tubo(p1, p2, r, 'cantera', 8); disco2(c + s * a, y, r, v - 0.1) }
  })
  function disco2(u, y, r, w) { f.cara(Array.from({ length: 8 }, (_, i) => F.at(u + r * Math.cos(i / 4 * Math.PI), y + r * Math.sin(i / 4 * Math.PI), w)), 'cantera') }
  caja(F, c - 1.75, c + 1.75, v + 0.05, 0.5, 12.3, 14, 'piedra'); caja(F, c - 0.62, c + 0.62, v + 0.05, 0.5, 14, 14.3, 'piedra'); caja(F, c - 0.72, c + 0.72, v - 0.05, 0.6, 14.28, 14.42, 'cantera')
  perfil(f, F, [[c, 12.9], [c + 0.48, 13.2], [c + 0.48, 14.1], [c - 0.48, 14.1], [c - 0.48, 13.2]], v - 0.12, v + 0.05, 'cantera')
  if (detalle) { const n = 8; cinta(f, F, arco(c, 11.9, 1.6, n, 0.45), arco(c, 11.9, 1.95, n, 0.85), v - 0.7, v + 0.1, 'cantera') }
  // Puerta principal, inscripción y ventana de arco con balcón.
  relieve(F, c - 1.9, c + 1.9, v - 0.6, v, 4.3, 5.2, 'cantera'); relieve(F, c - 1.6, c + 1.6, v - 0.12, v, -1, 4.1, 'cantera'); hueco(F, c, v - 0.12, 0.3, 2.45, 3.5, 'madera')
  if (detalle) { relieve(F, c - 1.5, c + 1.5, v - 0.64, v - 0.6, 4.5, 5, 'aplanado'); for (const [g, y] of [[1.4, 0.15], [1.05, 0.3]]) relieve(F, c - 1.9, c + 1.9, v - g, v, -1, y, 'cantera'); caja(F, c - 0.03, c + 0.03, v - 0.2, v, 0.3, 3.8, 'metal') }
  hueco(F, c, v, 5.8, 3.3, 4, 'aplanado', { redondo: detalle }); if (detalle) { const n = 10; cinta(f, F, arco(c, 8.15, 1.6, n), arco(c, 8.15, 1.85, n), v - 0.2, v, 'cantera') }
  hueco(F, c, v, 5.85, 2.35, 3.5, 'ventana', { redondo: true, s: 0.1 }); balcon(F, c, 1.9, v - 0.9, 5.8)
  return f
}
