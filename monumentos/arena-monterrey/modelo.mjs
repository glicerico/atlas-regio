// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { ESTIMADA, cinta, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#2f6b8f'], blanco: [1, '#eee9dc'], azotea: [2, '#c9ccca'], muro: [3, '#b9bcb9'], junta: [4, '#1f465e'], letras: [5, '#f5f3ec'] }
export const ficha = {
  name: 'Arena Monterrey', center: [-100.28825, 25.68087], height_m: 36, height_source: ESTIMADA,
  visor: { estimada: true, quita: [[0, 0, 60], [-75, 40, 12], [-80, -18, 12]], vista: { zoom: 17.2, rumbo: 78, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(23), L = lugar(-67.5, 8.5, 97) // la fachada de vidrio mira al poniente
  const n = detalle ? 24 : 10, y = (u) => 13 + 22 * (1 - (u / 61) ** 2)
  const us = Array.from({ length: n + 1 }, (_, i) => -61 + 122 * i / n), largo = 102
  // Bóveda blanca y muros laterales.
  for (let i = 0; i < n; i++) {
    const [a, b] = [us[i], us[i + 1]]
    f.cara([L.at(a, y(a), 1), L.at(b, y(b), 1), L.at(b, y(b), largo), L.at(a, y(a), largo)], 'azotea', i % 2 ? 1 : 0.96)
    // Fachada de vidrio por paños.
    const filas = detalle ? 9 : 2
    for (let k = 0; k < filas; k++) f.cara([L.at(a, y(a) * k / filas, 0.8), L.at(b, y(b) * k / filas, 0.8), L.at(b, y(b) * (k + 1) / filas, 0.8), L.at(a, y(a) * (k + 1) / filas, 0.8)], 'vidrio', 0.85 + 0.35 * r())
    f.cara([L.at(b, -1, largo), L.at(a, -1, largo), L.at(a, y(a), largo), L.at(b, y(b), largo)], 'muro')
  }
  for (const s of [-1, 1]) { const q = [L.at(s * 61, -1, 1), L.at(s * 61, -1, largo), L.at(s * 61, 13, largo), L.at(s * 61, 13, 1)]; f.cara(s > 0 ? q : q.reverse(), 'muro') }
  cinta(f, L, us.map((u) => [u, y(u) - 0.7]), us.map((u) => [u, y(u) + 1]), -1.6, 2.4, 'blanco')
  f.prisma(L.pl(-59, 59, largo, 138), -1, 20, 'muro', 'azotea')
  // Alas de vidrio con remate cilíndrico a los lados de la explanada.
  for (const [u, s] of [[-37, -1], [33, 1]]) {
    f.prisma(L.pl(s > 0 ? u : u - 18, s > 0 ? u + 18 : u, -12, 1), -1, 15, 'vidrio', 'azotea')
    torno(f, L.pt(u, -13), [[6.4, -1], [6.4, 27], [0, 27.2]], detalle ? 20 : 8, 'vidrio')
    if (detalle) for (let k = 3; k < 27; k += 3) torno(f, L.pt(u, -13), [[6.46, k], [6.46, k + 0.15]], 20, 'junta')
  }
  // Letrero: una barra clara a la altura del nombre.
  perfil(f, L, [[-17, 21], [17, 21], [17, 23.4], [-17, 23.4]], 0.2, 0.7, 'letras')
  return f
}
