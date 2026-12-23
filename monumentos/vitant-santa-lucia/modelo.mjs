// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#d8d1c2'], muro: [1, '#b3aa9b'], ventana: [2, '#57686e'], piedra: [3, '#55565a'], madera: [4, '#80583a'], vidrio: [5, '#8fb0b8'], azotea: [6, '#a19c93'], sombra: [7, '#34373a'] }
export const ficha = {
  name: 'Vitant Santa Lucía (antes La Capital)', center: [-100.3001, 25.6729], height_m: 96, height_source: ESTIMADA,
  visor: { categoria: 'Torres', lista: false, alias: ['La Capital'], estimada: true, iluminado: false, quita: [[0.4, 0.5, 16], [43, 1, 14]], vista: { zoom: 16.7, rumbo: -42, inclinacion: 66 } },
}
// u corre al oriente a lo largo del canal, v entra hacia el norte (calle Washington).
const L = lugar(-16.1, -21.6, 8), PISO = 3.25, B1 = 4.6, N1 = 27, B2 = B1 + PISO, N2 = 10

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, techo)
  const pano = (k, a, b, d, y0, y1, p, t = 1) => { // k: lado hacia el que mira; d: plano; a < b sobre el otro eje
    const [q, r] = { S: [[a, d], [b, d]], O: [[d, b], [d, a]], N: [[b, d], [a, d]], E: [[d, a], [d, b]] }[k]
    f.cara([L.at(q[0], y0, q[1]), L.at(r[0], y0, r[1]), L.at(r[0], y1, r[1]), L.at(q[0], y1, q[1])], p, t)
  }
  const fuera = (k, d, s) => d + (k === 'S' || k === 'O' ? -s : s)
  // Retícula: vidrio al fondo, tableros que se alternan por piso, pilastras y losas claras salientes.
  const reticula = (k, a, b, d, y0, n, m) => {
    const bahias = detalle ? m : Math.ceil(m * 0.6), w = (b - a) / bahias
    for (let i = 0; i <= bahias; i++) { const c = a + i * w; pano(k, Math.max(a, c - 0.32), Math.min(b, c + 0.32), fuera(k, d, 0.3), y0, y0 + n * PISO, 'aplanado') }
    for (let i = 0; i < bahias; i++) {
      const c = a + i * w
      if (!detalle) { pano(k, c + w * 0.4, c + w * 0.68, fuera(k, d, 0.12), y0, y0 + n * PISO, 'muro'); continue }
      for (let j = 0; j < n; j++) { const t = (j * 5 + i * 3) % 7 < 3 ? 0.1 : (j + i) % 3 ? 0.36 : 0.6; pano(k, c + w * t, c + w * (t + 0.3), fuera(k, d, 0.12), y0 + j * PISO + 0.4, y0 + (j + 1) * PISO, 'muro') }
    }
  }
  const losas = (u0, u1, v0, v1, y0, n, s = 0.5) => { for (let j = detalle ? 0 : n % 4; j <= n; j += detalle ? 1 : 4) caja(u0 - s, u1 + s, v0 - s, v1 + s, y0 + j * PISO - (detalle ? 0.1 : 0.35), y0 + j * PISO + (detalle ? 0.45 : 0.6), 'aplanado', j === n ? 'azotea' : 'aplanado') }

  // Torre de 28 niveles; el último es un marco abierto en la mitad sur.
  const Y1 = B1 + (N1 - 1) * PISO, Y2 = B1 + N1 * PISO, U = 20.9, V = 48.4
  caja(0.4, U - 0.4, 0.4, V - 0.4, -1, B1, 'piedra', null); caja(0, U, 0, V, B1, Y1, 'ventana', 'azotea')
  caja(0.2, U - 0.2, 25, V, Y1, Y2, 'ventana', 'azotea'); caja(5, U - 5, 6, 25, Y1, Y2 - 0.6, 'muro', 'azotea')
  reticula('O', 2.4, V, 0, B1, N1 - 1, 9); reticula('E', 2.4, 31, U, B1, N1 - 1, 6); reticula('S', 0, U - 2.4, 0, B1, N1 - 1, 4); reticula('N', 2.4, U, V, B1, N1 - 1, 4)
  losas(0, U, 0, V, B1, N1 - 1); caja(-0.6, U + 0.6, -0.6, V + 0.6, Y2 - 0.5, Y2 + 0.1, 'aplanado', 'azotea')
  for (let i = 0; i < 5; i += detalle ? 1 : 2) { caja(0, 0.7, i * 5.6, i * 5.6 + 0.7, Y1, Y2, 'aplanado', null); caja(U - 0.7, U, i * 5.6, i * 5.6 + 0.7, Y1, Y2, 'aplanado', null) }
  for (let i = 1; detalle && i < 4; i++) caja(i * 5.2 - 0.3, i * 5.2 + 0.4, 0, 0.7, Y1, Y2, 'aplanado', null)
  // Balcones de esquina.
  for (const [k, a, b, d] of [['O', 0, 2.4, 0], ['S', U - 2.4, U, 0], ['E', 0, 2.4, U], ['N', 0, 2.4, V]]) {
    pano(k, a, b, fuera(k, d, 0.1), B1, Y1, 'sombra')
    if (detalle) for (let j = 0; j < N1 - 1; j++) pano(k, a, b, fuera(k, d, 0.48), B1 + j * PISO + 0.45, B1 + j * PISO + 1.4, 'vidrio')
  }
  // Paños oscuros que rompen la retícula.
  const oscuro = (k, a, b, d, j0, j1) => { pano(k, a, b, fuera(k, d, 0.62), B1 + j0 * PISO, B1 + j1 * PISO, 'piedra'); const n = Math.max(1, Math.round((b - a) / 3)), w = (b - a) / n; for (let i = 0; i < n; i++) for (let j = j0; j < j1; j += detalle ? 1 : 9) pano(k, a + i * w + w * 0.2, a + i * w + w * 0.8, fuera(k, d, 0.68), B1 + j * PISO + 0.6, B1 + (detalle ? j + 1 : j1) * PISO - 0.3, 'ventana') }
  oscuro('E', 0, 17, U, 20, 22); oscuro('S', 11, U, 0, 20, 22); oscuro('E', 13.2, 15.4, U, 10, 17); oscuro('S', 5.4, 8, 0, 5, 14); oscuro('O', 26, 35, 0, 16, 19); oscuro('O', 14, 16.4, 0, 6, 14)

  // Núcleo de elevadores, más alto que la torre.
  caja(U, 27, 31, 47.4, -1, 96, 'piedra', 'azotea'); caja(6, 14, 30, 36, Y2, 95, 'muro', 'azotea')

  // Cuerpo bajo de doce niveles con terraza en la azotea.
  const W0 = 27, W1 = 79.6, Z0 = 28.7, Z1 = 48.6, T = B2 + N2 * PISO
  caja(W0, W1 + 0.2, Z0 - 0.2, Z1 + 0.2, -1, B2, 'piedra', null); caja(W0, W1, Z0, Z1, B2, T, 'ventana', 'azotea')
  reticula('S', W0, W1, Z0, B2, N2, 10); reticula('N', W0, W1, Z1, B2, N2, 10); reticula('E', Z0, 37.4, W1, B2, N2, 2); reticula('E', 44, Z1, W1, B2, N2, 1)
  losas(W0 + 0.5, W1, Z0, Z1, B2, N2)
  oscuro('S', 38, 40.4, Z0, 5, 10); oscuro('N', 44, 62, Z1, 9, 11)
  caja(W1, 82.6, 37.4, 44, -1, 46, 'piedra', 'azotea'); caja(46, 60, 33, Z1, T, T + 3.2, 'sombra', 'azotea'); caja(30, 40, 34, 43, T, T + 2.6, 'muro', 'azotea')
  for (const [k, a, b, d] of [['S', W0, W1, Z0 + 0.4], ['E', Z0 + 0.4, Z1, W1 - 0.3], ['N', 62, W1, Z1 - 0.4]]) pano(k, a, b, d, T + 0.4, T + 1.8, 'vidrio')
  if (detalle) for (let u = 47; u < 60; u += 2.6) caja(u, u + 0.3, 31, 34, T + 2.7, T + 3, 'sombra')

  // Locales y terraza de amenidades hacia el canal, con remate de madera.
  const q = P([[13.8, 3.2], [12.4, -9.2], [24.8, -10.6], [24.9, -8], [40.6, -9.5], [54.5, -21.8], [69.3, -21], [69.5, -4.6]])
  solido(f, q, -1, 4.2, 'ventana', null); solido(f, q, 4.2, B2, 'madera', null); solido(f, q, B2 - 0.7, B2 - 0.6, 'azotea')
  if (detalle) { solido(f, q, 3.6, 4.2, 'piedra', null); for (const [u, v] of [[32, 22.5], [41, 22.5], [50, 22.5], [59, 20], [67, 15], [76, 14.5]]) caja(u, u + 2.4, v, v + 1.2, B2 - 0.6, B2 + 0.5, 'muro') }
  for (let v = 34; v < 48; v += detalle ? 4.5 : 20) pano('E', v, Math.min(v + 3.4, 48), W1 + 0.25, 0.5, 6, 'vidrio')
  for (let u = 30; u < 78; u += detalle ? 5 : 48) pano('N', u, u + (detalle ? 3.6 : 47), Z1 + 0.25, 0.4, 3.8, 'ventana')
  return f
}
