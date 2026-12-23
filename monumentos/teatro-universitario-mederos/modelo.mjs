// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, franja, solido, vano } from '../piezas.mjs'

export const PANELES = {
  concreto: [0, '#b3b2ac'], 'concreto-claro': [1, '#d2cec3'], aplanado: [2, '#8d867c'], azotea: [3, '#dad9d3'],
  sombra: [4, '#2f2c2a'], ventana: [5, '#4f5a5c'], metal: [6, '#8d9190'],
}
export const ficha = {
  name: 'Teatro Universitario de la UANL', center: [-100.28095, 25.61398], height_m: 24, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Teatro Universitario Mederos'], estimada: true, quita: [[0, 0, 22]], vista: { zoom: 17.9, rumbo: 240, inclinacion: 66 } },
}
const FAJA = 2.44 // alto de cada hilada de concreto estriado
export function construir(detalle) {
  const f = new Forma(PANELES)
  // Volumen de concreto estriado con fajas lisas en cada hilada; `alto` puede variar por vértice.
  const estriado = (pts, y0, y1, desde = 0) => {
    const q = P(pts), alto = (i) => Array.isArray(y1) ? y1[i % pts.length] : y1
    solido(f, q, y0, y1, 'concreto', 'azotea')
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], ya = alto(i), yb = alto(i + 1), n = detalle ? Math.floor((Math.min(ya, yb) - desde - 0.5) / FAJA) : 0
      for (let k = 0; k <= n; k++) franja(f, a, b, ya - 0.42 - k * FAJA, yb - 0.42 - k * FAJA, 0.42, 'concreto-claro', 0.12)
    })
  }
  const liso = (pts, y0, y1) => { const q = P(pts); solido(f, q, y0, y1, 'aplanado', 'azotea'); return q }

  // Caja del escenario, foro trasero y sala en abanico que baja hacia el vestíbulo.
  estriado([[-15.2, 2], [-1.6, 1.3], [-0.2, 28.6], [-13.9, 29.3]], -1, 24, 12)
  estriado([[-14.4, 27.2], [8.7, 25.8], [9.2, 35], [-13.9, 36.2]], -1, 12.2)
  estriado([[-1.6, 5.9], [26.5, -0.9], [27.8, 24.9], [-0.7, 22.4]], -1, [17.3, 14, 14, 17.3], 8)

  // Vestíbulo de aplanado rugoso, con el pórtico hundido hacia el estacionamiento.
  const H = 4, [a] = P([[33.5, -1.1]]), dentro = P([[29, -0.6], [30, 18.9]]), c1 = P([[34.55, 18.9]])[0]
  liso([[24.4, -1.2], [33.5, -1.1], [35, 27.5], [30.5, 27.7], [30.4, 24.6], [24.6, 24.9]], H, 8.6)
  solido(f, P([[24.4, -1.2], [29, -1.2], [29, -0.6], [30, 18.9], [34.55, 18.9], [35, 27.5], [30.5, 27.7], [30.4, 24.6], [24.6, 24.9]]), -1, H, 'aplanado', null)
  f.cara([[dentro[0][0], 0, dentro[0][1]], [dentro[1][0], 0, dentro[1][1]], [dentro[1][0], H, dentro[1][1]], [dentro[0][0], H, dentro[0][1]]].map(([x, y, z]) => [x + 0.03, y, z]), 'sombra')
  f.cara([[a[0], H, a[1]], [dentro[0][0], H, dentro[0][1]], [dentro[1][0], H, dentro[1][1]], [c1[0], H, c1[1]]], 'aplanado', 0.6)
  solido(f, P([[29, -1], [33.4, -1], [34.5, 18.9], [30, 18.9]]), -1, 0.25, 'concreto-claro')
  if (detalle) {
    for (let i = 0; i < 6; i++) vano(f, ...dentro, 1.9 + i * 3.15, 0.3, 2.7, 3, 'ventana', { s: 0.08 })
  }

  // Ala de la taquilla, al sureste, con su puerta en sombra.
  const w = liso([[27.2, -12.8], [47.6, -13.9], [48, -6.9], [33.5, -1.1], [27.6, -1.1]], -1, 6.6)
  vano(f, w[1], w[2], 3.9, 0, 3, 3.4, 'sombra', { s: 0.05 })

  // Cuerpos de salones y camerinos hacia la calle Praga.
  liso([[-19.6, -22], [-20.2, -32.5], [26, -35.1], [27.2, -12.8], [27.6, -1.1], [-1.6, 1.3], [-15.2, 2], [-28.8, 1], [-30.1, -21.5]], -1, 12.4)
  if (detalle) {
    for (const [e, n, x, z, h] of [[-6, -17, 3.4, 7, 1.7], [-6, -26, 6, 4, 1.4], [6.5, -18, 4, 3.4, 1.5], [6, -25.5, 3, 2.4, 1.2], [15.5, -26, 4, 1.8, 1.1], [2, -4, 3.6, 7, 1.6], [13.5, -8, 1.6, 8, 1.3], [19, -8, 1.6, 8, 1.3]]) { const p = P([[e, n]])[0]; f.caja(p[0], p[1], x, z, 12.4, 12.4 + h, 'metal', 0.05) }
  }

  // Anexo de ensayos de la orquesta, al poniente.
  liso([[-37.7, 5.9], [-37.9, 1.5], [-28.8, 1], [-15.2, 2], [-14.4, 21.2], [-22.6, 21.6], [-35.3, 22.2], [-35.6, 17.3]], -1, 7.2)
  liso([[-48.5, 6.5], [-37.7, 5.9], [-35.6, 17.3], [-47.9, 18]], -1, 6.4)
  return f
}
