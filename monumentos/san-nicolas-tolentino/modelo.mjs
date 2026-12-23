// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, arco, cinta, franja, lugar, perfil, solido, torno, vano, vanos } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#f3efe6'], 'aplanado-ocre': [1, '#e2be74'], madera: [2, '#9a6a33'], metal: [3, '#4a443d'], sombra: [4, '#4b443c'], azotea: [5, '#c4beb2'], 'aplanado-casa': [6, '#dcc9a4'], oxido: [7, '#7d7258'] }
export const ficha = {
  name: 'Parroquia de San Nicolás Tolentino', center: [-100.28969, 25.75638], height_m: 17.3, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['San Nicolás de Tolentino'], estimada: true, quita: [[-10.5, 7, 8]], vista: { zoom: 18.5, rumbo: 346, inclinacion: 66 } },
}
const E0 = 9.96, N0 = -6.75 // la fachada antigua, en metros desde el centro del predio
const OCRE = 'aplanado-ocre'
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(11.6 - E0, -11.2 - N0, -14), n = detalle ? 10 : 4
  const caja = (u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pina = (u, v, y, h, r = 0.27) => torno(f, L.pt(u, v), [[r, y], [r, y + h * 0.3], [r * 1.25, y + h * 0.34], [r * 0.7, y + h * 0.45], [r * 0.75, y + h * 0.75], [0, y + h]], detalle ? 6 : 4, 'blanco', 0.8)
  // Nave baja de techo plano detrás de la fachada.
  caja(-5.1, 5.1, 1, 13, -1, 7.9, 'blanco', 'azotea')
  if (detalle) { caja(-5.1, -4.8, 1, 13, 7.9, 8.4); caja(4.8, 5.1, 1, 13, 7.9, 8.4); caja(-4.8, 4.8, 12.7, 13, 7.9, 8.4) }
  // Cuerpo bajo de la fachada y contrafuertes escalonados.
  caja(-4.5, -1.38, 0, 1.2, -1, 10.5); caja(1.38, 4.5, 0, 1.2, -1, 10.5); caja(-1.38, 1.38, 0, 1.2, 4.86, 10.5)
  cinta(f, L, arco(0, 3.75, 1.38, n, 1.1), arco(0, 3.75, 1.38, n, 1.1).map(([u]) => [u, 4.87]), 0, 1.2, 'blanco')
  caja(-1.4, 1.4, 0.75, 1.1, -1, 4.86, 'madera')
  if (detalle) { caja(-0.05, 0.05, 0.68, 0.76, 0, 4.75, 'sombra'); for (const u of [-1.02, -0.38, 0.38, 1.02]) for (const [y, h] of [[0.4, 0.9], [1.6, 1.1], [3, 0.8]]) caja(u - 0.23, u + 0.23, 0.69, 0.76, y, y + h, 'madera') }
  for (const s of [-1, 1]) {
    const c = (a, b, ...r) => caja(Math.min(a * s, b * s), Math.max(a * s, b * s), ...r)
    c(4.5, 5.45, -0.35, 1.5, -1, 11.6); pina(s * 5, 0.2, 11.6, 1.5)
    c(4.2, 4.75, 0, 1.2, 10.5, 12.5); c(4.2, 4.5, 0, 1.2, 12.5, 13.4); c(3.75, 4.35, 0, 1.2, 13.2, 13.75); pina(s * 4.05, 0.5, 13.75, 1.2)
    if (detalle) { c(4.45, 5.6, -0.5, 1.6, 11.05, 11.25, OCRE); c(4.55, 5.35, -0.42, 1.5, 10.8, 11.05, OCRE) }
    // Cornisa lateral, pilastras de la portada y sus capiteles.
    c(2.5, 4.5, -0.2, 0, 8, 8.3, OCRE); c(4.4, 5.6, -0.55, 0, 8, 8.3, OCRE)
    if (detalle) { c(3, 4.5, -0.1, 0, 6.2, 6.35, OCRE); c(4.4, 5.55, -0.45, 0, 6.2, 6.35, OCRE) }
    c(1.5, 2.4, -0.3, 0, 0, 0.75, OCRE); c(1.55, 2.32, -0.18, 0, 0.75, 8.4, OCRE)
    if (detalle) {
      for (const y of [4.05, 6.35, 7.5]) c(1.45, 2.45, -0.32, 0, y, y + 0.17, OCRE)
      // Estípites cortos sobre la puerta.
      c(0.42, 1.02, -0.18, 0, 6.35, 8.4, OCRE); c(0.36, 1.08, -0.28, 0, 7.5, 7.67, OCRE); c(0.6, 0.84, -0.2, -0.17, 6.65, 7.2, 'blanco')
      c(0.3, 1.14, -0.24, 0, 8, 8.12, OCRE)
    }
  }
  caja(-2.5, 2.5, -0.4, 0, 8.4, 8.75, OCRE); caja(-1.1, 1.1, -0.25, 0, 6.12, 6.35, OCRE)
  cinta(f, L, arco(0, 3.75, 1.38, n, 1.1), arco(0, 3.75, 1.56, n, 1.95), -0.15, 0, OCRE)
  // Espadaña: tres arcos abiertos con campanas.
  const A = [[-2.35, 0.58, 12.8], [0, 0.72, 13.35], [2.35, 0.58, 12.8]], Y = 14.12
  let u = -4.2
  for (const [c, r, y] of A) { caja(u, c - r, 0, 1.2, 10.5, Y); u = c + r; const a = arco(c, y, r, n); cinta(f, L, a, a.map(([x]) => [x, Y]), 0, 1.2, 'blanco') }
  caja(u, 4.2, 0, 1.2, 10.5, Y)
  // Remate mixtilíneo.
  const borde = [[3.85, Y + 0.01], [3.62, 14.5], [3.1, 14.8], [2.5, 14.98], [2, 15.2], [1.6, 15.5], [1.3, 15.9], [0.6, 15.9]], R = [...borde, ...[...borde].reverse().map(([x, y]) => [-x, y])]
  cinta(f, L, R.map(([x]) => [x, Y]), R, 0, 1.2, 'blanco')
  for (const s of [-1, 1]) pina(s * 0.88, 0.5, 15.9, 0.75, 0.2)
  caja(-0.45, 0.45, 0.1, 1.1, 15.9, 16.15)
  f.tubo(L.at(0, 16.1, 0.6), L.at(0, 17.3, 0.6), 0.05, 'metal', 4); f.tubo(L.at(-0.4, 16.95, 0.6), L.at(0.4, 16.95, 0.6), 0.05, 'metal', 4)
  // Adornos ocres del campanario.
  for (const [u0, u1] of [[-3.9, -3.13], [-1.72, -0.8], [0.8, 1.72], [3.13, 3.9]]) { caja(u0, u1, -0.12, 0, 10.5, 12.8, OCRE); if (detalle) { caja(u0 - 0.07, u1 + 0.05, -0.18, 0, 12.8, 12.92, OCRE); caja(u0 - 0.07, u1 + 0.05, -0.18, 0, 10.75, 10.87, OCRE) } }
  cinta(f, L, arco(0, 13.35, 0.8, n), arco(0, 13.35, 1.2, n), -0.12, 0, OCRE)
  if (detalle) for (let i = 0; i < 7; i++) { const c = -3.36 + i * 1.12; perfil(f, L, [[c - 0.56, 10.5], [c - 0.56, 10.2], [c - 0.4, 10.02], [c + 0.4, 10.02], [c + 0.56, 10.2], [c + 0.56, 10.5]], -0.2, 0, OCRE) }
  else caja(-3.9, 3.9, -0.2, 0, 10.05, 10.5, OCRE)
  if (detalle) for (const [c, y, w] of [[0, 14.8, 1.35], [-2.35, 14.25, 0.45], [2.35, 14.25, 0.45]]) for (let i = 0, k = w > 1 ? 7 : 3; i < k; i++) { const x = c - w + (i + 0.5) * 2 * w / k, d = i % 2 ? 0.13 : 0.2; caja(x - w / k * 0.9, x + w / k * 0.9, -0.08, 0, y - d, y + d, OCRE) }
  for (const [c, r, y] of A) {
    const k = c ? 1 : 1.2, t = y - 0.15
    caja(c - r, c + r, 0.45, 0.7, t, t + 0.18, 'madera')
    torno(f, L.pt(c, 0.57), [[0.46 * k, t - 1.05 * k], [0.36 * k, t - 0.8 * k], [0.28 * k, t - 0.35 * k], [0.14 * k, t - 0.15 * k], [0.06, t]], detalle ? 12 : 5, 'oxido')
  }
  // Atrio: barda baja, reja y pilares del acceso sobre Porfirio Díaz.
  const B = lugar(-11 - E0, -22.5 - N0, -11.8), barda = (a, b, v0, v1, y0, y1, p = 'blanco') => f.prisma(B.pl(a, b, v0, v1), y0, y1, p), G = 24.7
  for (const [a, b] of [[0, G - 2.7], [G + 2.7, 28.9]]) {
    barda(a, b, -0.18, 0.18, -1, 0.95)
    for (const y of detalle ? [1.25, 2.75] : [2.75]) f.tubo(B.at(a, y, 0), B.at(b, y, 0), 0.03, 'metal', 3)
    if (detalle) for (let x = a + 0.3; x < b; x += 0.42) f.tubo(B.at(x, 0.95, 0), B.at(x, 3, 0), 0.022, 'metal', 3)
  }
  for (const s of [-1, 1]) { barda(G + s * 2.25 - 0.45, G + s * 2.25 + 0.45, -0.45, 0.45, -1, 3.1); torno(f, B.pt(G + s * 2.25, 0), [[0.64, 3.1], [0, 3.4]], 4, 'blanco', Math.PI / 4 + 0.2) }
  if (detalle) { for (let x = -1.7; x < 1.8; x += 0.34) f.tubo(B.at(G + x, 0.1, 0), B.at(G + x, 2.9, 0), 0.022, 'metal', 3); for (const y of [0.3, 1.5, 2.6]) f.tubo(B.at(G - 1.8, y, 0), B.at(G + 1.8, y, 0), 0.035, 'metal', 3) }
  // Casa parroquial al fondo del patio.
  const casa = P([[-14.9, 20.6], [-9.2, 0.7], [-4.8, 1.9], [-6.3, 7], [11, 11.4], [7.4, 26]].map(([e, n]) => [e - E0, n - N0]))
  solido(f, casa, -1, 6.2, 'aplanado-casa', 'azotea')
  casa.forEach((a, i) => franja(f, a, casa[(i + 1) % 6], 5.95, 5.95, 0.3, 'blanco', 0.12))
  vanos(f, casa[3], casa[4], 5, 0, 2.3, 2.8, 'sombra', { redondo: true }); vanos(f, casa[3], casa[4], 5, 3.9, 1.2, 1.4, 'sombra')
  vano(f, casa[1], casa[2], 2.2, 0, 2, 2.6, 'sombra', { redondo: true })
  return f
}
