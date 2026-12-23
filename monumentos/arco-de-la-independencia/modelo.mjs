// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { arco, cinta, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#8a786c'], 'cantera-clara': [1, '#9b897b'], 'cantera-oscura': [2, '#6f6057'], metal: [3, '#3d3b36'], 'metal-verde': [4, '#2f8465'], placa: [5, '#cfc9bd'] }
export const ficha = {
  name: 'Arco de la Independencia', center: [-100.31802, 25.68447], height_m: 25,
  height_source: 'https://ru.historicas.unam.mx/handle/20.500.12525/1115',
  visor: { categoria: 'Puentes y espacio público', alias: ['Arco de Independencia'], quita: [[-2.75, 1.2, 6]], vista: { zoom: 18.7, rumbo: 8, inclinacion: 68 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-2.75, 1.2, 7), n = detalle ? 28 : 12 // v negativo mira al sur, hacia Pino Suárez
  const caja = (u0, u1, v0, v1, y0, y1, p = 'cantera') => f.prisma(L.pl(Math.min(u0, u1), Math.max(u0, u1), v0, v1), y0, y1, p)
  const bloque = (c, a, b, y0, y1, p) => caja(c - a, c + a, -b, b, y0, y1, p)
  for (const s of [-1, 1]) {
    // Pilar: zócalo con placa, cuerpo con pilastras en las cuatro caras y entablamento volado.
    const c = s * 6.9
    bloque(c, 2.95, 2.45, -1, 0.6, 'cantera'); bloque(c, 2.7, 2.2, 0.6, 2.5, 'cantera'); bloque(c, 2.9, 2.4, 2.5, 2.9, 'cantera-clara'); bloque(c, 2.2, 1.7, 2.9, 9, 'cantera-oscura')
    for (const v of [-1, 1]) for (const u of [-1.85, 0, 1.85]) { const x = c + u, w = v * 1.9; caja(x - 0.42, x + 0.42, w - 0.3, w + 0.3, 2.9, 8.9); if (detalle) for (const [y0, y1, g, p] of [[2.9, 3.3, 0.1, 'cantera-clara'], [5.3, 5.6, 0.06, 'cantera-clara'], [8.35, 8.9, 0.1, 'cantera-clara']]) caja(x - 0.42 - g, x + 0.42 + g, w - 0.3 - g, w + 0.3 + g, y0, y1, p) }
    for (const u of [-1, 1]) for (const v of detalle ? [-0.55, 0.55] : [0]) { const x = c + u * 2.3; caja(x - 0.25, x + 0.25, v - 0.36, v + 0.36, 2.9, 8.9); if (detalle) for (const [y0, y1] of [[2.9, 3.3], [5.3, 5.6], [8.35, 8.9]]) caja(x - 0.33, x + 0.33, v - 0.44, v + 0.44, y0, y1, 'cantera-clara') }
    bloque(c, 2.45, 2.25, 8.9, 9.4, 'cantera-clara'); bloque(c, 2.35, 2.15, 9.4, 10, 'cantera'); bloque(c, 2.65, 2.45, 10, 10.3, 'cantera-clara'); bloque(c, 3, 2.75, 10.3, 10.75, 'cantera-clara')
    if (detalle) for (const v of [-1, 1]) caja(c - 1.3, c + 1.3, v * 2.22 - 0.04, v * 2.22 + 0.04, 1, 2, 'placa')
    // Frontón curvo y pedestal de las águilas.
    for (const v of [-1, 1]) { const q = arco(s * 6.2, 10.7, 1.9, detalle ? 10 : 5, 1.05); perfil(f, L, q, v < 0 ? -2.4 : 1.5, v < 0 ? -1.5 : 2.4, 'cantera'); if (detalle) cinta(f, L, q, arco(s * 6.2, 10.7, 2.15, 10, 1.3), v < 0 ? -2.6 : 1.4, v < 0 ? -1.4 : 2.6, 'cantera-clara') }
    caja(s * 7, s * 9.6, -2, 2, 10.7, 11.9); caja(s * 6.9, s * 9.75, -2.15, 2.15, 11.9, 12.2, 'cantera-clara'); caja(s * 7.3, s * 9.3, -1.8, 1.8, 12.2, 12.6)
    // Águilas de metal con las alas abiertas, una hacia cada calle.
    for (const v of [-1, 1]) {
      const x = s * 8.3, y = 12.6, at = (u, h, d) => L.at(x + u, y + h, v * (1 + d))
      f.tubo(at(0, 0.15, -0.35), at(0, 1.15, 0.1), 0.33, 'metal', detalle ? 7 : 4); f.tubo(at(0, 1.05, 0.05), at(0, 1.75, 0.2), 0.19, 'metal', 5)
      if (detalle) { f.tubo(at(0, 1.72, 0.12), at(0, 1.6, 0.62), 0.1, 'metal', 4); for (const u of [-0.2, 0.2]) f.tubo(at(u, 0, 0.1), at(u, 0.5, 0), 0.09, 'metal', 4); f.tubo(at(-0.5, 0.55, 0.45), at(0.35, 0.95, 0.45), 0.06, 'metal', 4) }
      for (const k of [-1, 1]) for (const [q, g] of [[[[0.15, 0.7], [0.55, 0.35], [0.75, 1.05], [0.3, 1.25]], 0.24], [[[0.55, 0.35], [1.05, 0.2], [1.3, 1], [0.75, 1.3]], 0.18], [[[0.62, 1.1], [1.3, 0.9], [1.25, 1.75], [0.95, 2.15]], 0.14]])
        perfil(f, L, q.map(([u, h]) => [x + k * u, y + h]), v * 0.95 - g / 2, v * 0.95 + g / 2, 'metal')
    }
  }
  // Arco de medio punto: molduras a la orilla y friso labrado en medio.
  const y0 = 10.7, r0 = [4.25, 4.25], r1 = [6.75, 6.6], curva = (t) => arco(0, y0, r0[0] + (r1[0] - r0[0]) * t, n, r0[1] + (r1[1] - r0[1]) * t)
  cinta(f, L, curva(0), curva(1), -1.6, 1.6, 'cantera')
  if (detalle) for (const s of [-1, 1]) {
    const [a, b, c] = s < 0 ? [-1.9, -1.58, -1.75] : [1.58, 1.9, 1.75]
    cinta(f, L, curva(-0.03), curva(0.16), a, b, 'cantera-clara'); cinta(f, L, curva(0.16), curva(0.27), Math.min(c, s * 1.58), Math.max(c, s * 1.58), 'cantera'); cinta(f, L, curva(0.84), curva(1.04), a, b, 'cantera-clara')
    for (let i = 1; i < 26; i++) { const t = Math.PI * i / 26; if (Math.abs(t - Math.PI / 2) < 0.2) continue; const [p, q] = [t - 0.04, t + 0.04].map((z) => [0.36, 0.55, 0.75].map((k) => [(r0[0] + (r1[0] - r0[0]) * k) * Math.cos(z), y0 + (r0[1] + (r1[1] - r0[1]) * k) * Math.sin(z)])); perfil(f, L, [[(p[0][0] + q[0][0]) / 2, (p[0][1] + q[0][1]) / 2], p[1], [(p[2][0] + q[2][0]) / 2, (p[2][1] + q[2][1]) / 2], q[1]], Math.min(c, s * 1.58), Math.max(c, s * 1.58), 'cantera-oscura') }
  }
  // Clave con ménsulas y pedestal escalonado: 19 m a los pies de la escultura.
  perfil(f, L, [[-0.75, 14.75], [0.75, 14.75], [1.15, 17.5], [-1.15, 17.5]], -2.05, 2.05, 'cantera-clara'); if (detalle) for (const s of [-1, 1]) perfil(f, L, [[-0.5, 15.9], [0.5, 15.9], [0.6, 16.8], [-0.6, 16.8]], s < 0 ? -2.12 : 2.04, s < 0 ? -2.04 : 2.12, 'cantera-oscura')
  bloque(0, 1.75, 1.75, 17.1, 17.8, 'cantera'); bloque(0, 1.35, 1.35, 17.8, 18.3, 'cantera-clara'); bloque(0, 1.05, 1.05, 18.3, 18.75, 'cantera'); bloque(0, 1.2, 1.2, 18.75, 19, 'cantera-clara')
  // Alegoría de la Independencia, "La Mona": túnica, cabeza coronada y el brazo izquierdo en alto con la esfera.
  const g = detalle ? 12 : 7, M = 'metal-verde', at = (u, y, v) => L.at(u, 19 + y, v)
  torno(f, L.pt(0, 0.1), [[0.8, 19], [0.68, 19.35], [0.56, 20], [0.5, 21], [0.46, 21.7]], g, M); torno(f, L.pt(0, 0), [[0.46, 21.5], [0.34, 22.05], [0.42, 22.5], [0.43, 22.8], [0.3, 23.02], [0.13, 23.12], [0.12, 23.35]], g, M)
  torno(f, L.pt(0, -0.02), [[0.12, 23.2], [0.25, 23.42], [0.27, 23.62], [0.18, 23.85], [0, 23.92]], detalle ? 9 : 5, M)
  if (detalle) { torno(f, L.pt(0, 0.02), [[0.27, 23.6], [0.33, 23.68], [0.29, 23.8]], 9, M); torno(f, L.pt(0, 0.28), [[0, 23.4], [0.14, 23.52], [0, 23.68]], 6, M); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; f.tubo(at(0.72 * Math.cos(a), 0.02, 0.1 + 0.72 * Math.sin(a)), at(0.46 * Math.cos(a), 2.5, 0.05 + 0.46 * Math.sin(a)), 0.09, M, 3) } f.tubo(at(-0.35, 2.4, -0.3), at(0.45, 1.7, -0.35), 0.12, M, 4) }
  f.tubo(at(0, 0.05, 0.75), at(0, 1.5, 0.25), 0.3, M, 5) // cola de la túnica
  f.tubo(at(0.36, 3.7, 0), at(0.62, 4.35, -0.02), 0.14, M, 5); f.tubo(at(0.62, 4.35, -0.02), at(0.66, 5.2, -0.05), 0.11, M, 5); torno(f, L.pt(0.66, -0.05), Array.from({ length: 7 }, (_, i) => [0.42 * Math.sin(Math.PI * i / 6), 24.58 - 0.42 * Math.cos(Math.PI * i / 6)]), g, M)
  f.tubo(at(-0.38, 3.65, 0), at(-0.62, 2.85, 0), 0.14, M, 5); f.tubo(at(-0.62, 2.85, 0), at(-0.55, 2.1, -0.2), 0.11, M, 5)
  return f
}
