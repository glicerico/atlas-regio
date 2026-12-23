// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, vano } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#eeece4'], 'vidrio-claro': [1, '#b4d0c8'], ventana: [2, '#8fa9a4'], azotea: [3, '#aaa6a6'], piedra: [4, '#77756f'], concreto: [5, '#cfc3b8'], sombra: [6, '#3a3835'], madera: [7, '#a06c42'] }
export const ficha = {
  name: 'Pabellón La Carreta', center: [-100.29, 25.65145], height_m: 5.4, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['La Carreta'], estimada: true, quita: [[-0.4, 0.5, 13]], vista: { zoom: 18.5, rumbo: 280, inclinacion: 60 } },
}
// Techo de 49.3 x 27.1 m que vuela alrededor de un salón de vidrio de 38 x 14.4 m; u corre al oriente y v al norte.
const U = 24.65, V = 13.55, u = 19, v = 7.2, BAJO = 4.55, ALTO = 4.9

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-0.4, 0.5, 0.2)
  const bloque = (a, b, c, d, y0, y1, panel, techo = panel) => f.prisma(L.pl(a, b, c, d), y0, y1, panel, techo)
  bloque(-21, 21, -9.2, 9.2, -1, 0.12, 'concreto')
  // Techo: centro macizo con pretil bajo, orilla delgada y pérgola de vidrio entre vigas blancas.
  bloque(-u - 0.3, u + 0.3, -v - 0.3, v + 0.3, BAJO - 0.15, 5.15, 'blanco', 'azotea')
  for (const s of [-1, 1]) {
    const p = (a, b) => (s > 0 ? [a, b] : [-b, -a])
    bloque(-u - 0.3, u + 0.3, ...p(v, v + 0.3), 5.15, 5.4, 'blanco'); bloque(...p(u, u + 0.3), -v, v, 5.15, 5.4, 'blanco')
    bloque(-U, U, ...p(V - 0.28, V), BAJO + 0.05, ALTO, 'blanco'); bloque(...p(U - 0.28, U), -V + 0.28, V - 0.28, BAJO + 0.05, ALTO, 'blanco')
    for (const [a, b, c, d] of [[-U + 0.28, U - 0.28, ...p(v + 0.3, V - 0.28)], [...p(u + 0.3, U - 0.28), -v - 0.3, v + 0.3]]) {
      const q = L.pl(a, b, c, d); f.cara(q.map(([x, z]) => [x, 4.8, z]), 'vidrio-claro'); f.cara([...q].reverse().map(([x, z]) => [x, 4.74, z]), 'vidrio-claro', 0.9)
    }
    // Vigas del vuelo: una por columna y otra a medio claro; largueros paralelos a la orilla.
    const n = detalle ? 18 : 9, m = detalle ? 8 : 4
    for (let i = 0; i <= n; i++) { const x = -u + 2 * u * i / n; bloque(x - 0.1, x + 0.1, ...p(v + 0.3, V - 0.28), BAJO, 4.86, 'blanco') }
    for (let i = 0; i <= m; i++) { const y = -v + 2 * v * i / m; bloque(...p(u + 0.3, U - 0.28), y - 0.1, y + 0.1, BAJO, 4.86, 'blanco') }
    if (detalle) {
      for (const k of [1, 2]) { const w = v + 0.3 + k * 1.95; bloque(-U + 0.28, U - 0.28, ...p(w - 0.05, w + 0.05), 4.62, 4.84, 'blanco') }
      for (const k of [1, 2]) { const w = u + 0.3 + k * 1.75; bloque(...p(w - 0.05, w + 0.05), -v, v, 4.62, 4.84, 'blanco'); for (const t of [-1, 1]) for (const j of [2, 4]) bloque(...p(w - 0.05, w + 0.05), t * (v + j) - 0.05, t * (v + j) + 0.05, 4.62, 4.84, 'blanco') }
      for (const t of [-1, 1]) for (const j of [2.1, 4.1]) bloque(...p(u + 0.3, U - 0.28), t * (v + j) - 0.1, t * (v + j) + 0.1, BAJO, 4.86, 'blanco')
    }
    // Columnas: diez por lado largo y cinco por lado corto.
    for (let i = 0; i < 10; i++) { const x = -u + 0.3 + i * (2 * u - 0.6) / 9; bloque(x - 0.2, x + 0.2, ...p(v - 0.5, v), 0, BAJO, 'blanco', null) }
    for (const y of [-3.45, 0, 3.45]) if (s > 0 || y) bloque(...p(u - 0.5, u), y - 0.18, y + 0.18, 0, BAJO, 'blanco', null)
  }
  // Salón de vidrio, remetido al oriente para formar el pórtico.
  const a = -16.6, b = 16.2, w = 6.5
  bloque(a, b, -w, w, 0, BAJO, 'ventana', null)
  const c = [L.pt(a, -w), L.pt(b, -w), L.pt(b, w), L.pt(a, w)]
  c.forEach((p, i) => {
    const q = c[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / (detalle ? 1.4 : 4.2))
    if (detalle) for (let k = 0; k <= n; k++) vano(f, p, q, Math.min(Math.max(l * k / n, 0.06), l - 0.06), 0.1, 0.11, 4.4, 'blanco', { s: 0.06 })
    if (detalle) vano(f, p, q, l / 2, 2.55, l, 0.12, 'blanco', { s: 0.07 })
  })
  // Cafetería: muro de piedra gris con barra y persianas al poniente.
  bloque(a - 1.2, a + 0.2, -4.1, 4.1, 0, 3.35, 'piedra'); bloque(a - 1.1, a + 0.2, -4.1, 4.1, 3.35, BAJO, 'blanco', null)
  const [m, n] = [L.pt(a - 1.2, 4.1), L.pt(a - 1.2, -4.1)]
  vano(f, m, n, 4.1, 0.1, 6.8, 2.1, 'sombra', { s: 0.05 }); vano(f, m, n, 4.1, 0.1, 6.8, 1.05, 'madera', { s: 0.3 })
  if (detalle) for (let k = 0; k < 4; k++) vano(f, m, n, 4.1, 3.45 + k * 0.26, 8, 0.06, 'piedra', { s: 0 })
  return f
}
