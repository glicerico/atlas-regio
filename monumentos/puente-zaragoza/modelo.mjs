// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA } from '../piezas.mjs'

export const PANELES = {
  concreto: [0, '#cdc8bd'], 'concreto-verde': [1, '#94a088'], 'concreto-rojo': [2, '#ab5b50'], 'acero-gris': [3, '#454d57'],
  'blanco-lona': [4, '#dccdab'], 'acero-rojo': [5, '#a5343a'], 'aplanado-planta': [6, '#6f8653'], sombra: [7, '#7f7c75'],
}
// Contorno de OpenStreetMap; alturas estimadas con el relieve y las fotos. y = 0 es el terreno a la mitad del puente.
export const ficha = {
  name: 'Puente Multimodal Zaragoza', center: [-100.3113, 25.66278], height_m: 12, height_source: ESTIMADA,
  visor: {
    categoria: 'Puentes y espacio público', alias: ['Puente Zaragoza', 'Plaza Multimodal Zaragoza'], estimada: true,
    quita: [], vista: { zoom: 16.9, rumbo: 335, inclinacion: 64 },
  },
}
const GIRO = 11.95 * Math.PI / 180, CRESTA = 7, ANCHO = 11.6, GRUESO = 1.5
// Bordes del tablero [s, d]: s corre de la Independencia a la Macroplaza; d, del poniente al oriente.
const PONIENTE = [[-130.6, -26.8], [-126, -23.6], [-113.4, -16.6], [-98.6, -ANCHO], [128, -ANCHO]]
const ORIENTE = [[-130.6, 15], [-115.1, ANCHO], [79.5, ANCHO], [84.5, 12.3], [88.2, 14.9], [90.5, 18.3], [117.9, 19.3], [123.1, 21.6], [128, 24.5]]

export function construir(detalle) {
  const f = new Forma(PANELES), c = Math.cos(GIRO), s0 = Math.sin(GIRO)
  const p = (s, d, y) => [s * s0 + d * c, y, -(s * c - d * s0)]
  const lee = (t, s) => { const i = Math.max(1, t.findIndex(([a]) => a >= s - 1e-6)), [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))) }
  const suave = (k) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t) }
  // Rasante: al nivel de la calle en las cabeceras y elevada sobre las avenidas y el río.
  const alto = (s) => (s < 0 ? 2.9 + (CRESTA - 2.9) * suave((s + 130.6) / 48) : 4.1 + (CRESTA - 4.1) * suave((128 - s) / 40))
  const cara = (q, panel, hacia, tinte) => { // orienta la cara hacia `hacia`
    const u = q[1].map((v, i) => v - q[0][i]), w = q[2].map((v, i) => v - q[0][i])
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    f.cara(n[0] * hacia[0] + n[1] * hacia[1] + n[2] * hacia[2] < 0 ? [...q].reverse() : q, panel, tinte)
  }
  const ARRIBA = [0, 1, 0], ABAJO = [0, -1, 0], lado = (g) => [g * c, 0, g * s0]
  const bloque = (a, b, d0, d1, h0, h1, panel, techo = panel) => { // tramo que sigue la rasante
    const [ya, yb] = [alto(a), alto(b)]
    cara([p(a, d0, ya + h1), p(a, d1, ya + h1), p(b, d1, yb + h1), p(b, d0, yb + h1)], techo, ARRIBA)
    for (const [d, g] of [[d0, -1], [d1, 1]]) cara([p(a, d, ya + h0), p(b, d, yb + h0), p(b, d, yb + h1), p(a, d, ya + h1)], panel, lado(g))
  }

  // Tablero por estaciones; en las cabeceras baja macizo hasta el terreno.
  const paso = detalle ? 6 : 16, cortes = [...PONIENTE, ...ORIENTE].map(([s]) => s).concat([-118, 118])
  for (let s = -124; s < 126; s += paso) cortes.push(s)
  const S = [...new Set(cortes.map((s) => +s.toFixed(1)))].sort((a, b) => a - b).filter((s, i, l) => !i || s - l[i - 1] > 0.8 || s === 128)
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b] = [S[i], S[i + 1]], [ya, yb] = [alto(a), alto(b)], macizo = b <= -117.9 || a >= 117.9
    const w = [lee(PONIENTE, a), lee(PONIENTE, b)], e = [lee(ORIENTE, a), lee(ORIENTE, b)]
    // Franjas del piso: banqueta, explanada, ciclovía y banqueta.
    const franjas = [[w, [-7.4, -7.4], 'concreto', 0.14], [[-7.4, -7.4], [3.4, 3.4], 'concreto-verde', 0], [[3.4, 3.4], [7, 7], 'concreto-rojo', 0], [[7, 7], e, 'concreto', 0.14]]
    for (const [q, r, panel, h] of franjas) cara([p(a, q[0], ya + h), p(a, r[0], ya + h), p(b, r[1], yb + h), p(b, q[1], yb + h)], panel, ARRIBA)
    if (detalle) for (const [d, g] of [[-7.4, 1], [7, -1]]) cara([p(a, d, ya), p(b, d, yb), p(b, d, yb + 0.14), p(a, d, ya + 0.14)], 'concreto', lado(g), 0.8)
    for (const [q, g] of [[w, -1], [e, 1]]) {
      const y0 = macizo ? [-1, -1] : [ya - GRUESO, yb - GRUESO]
      cara([p(a, q[0], y0[0]), p(b, q[1], y0[1]), p(b, q[1], yb + 0.14), p(a, q[0], ya + 0.14)], 'concreto', lado(g))
      // Pretil claro y barandal de tubo grueso.
      const m = q.map((v) => v - g * 0.35), h = 0.85
      cara([p(a, q[0], ya), p(b, q[1], yb), p(b, q[1], yb + h), p(a, q[0], ya + h)], 'concreto', lado(g), 1.15)
      cara([p(a, m[0], ya), p(b, m[1], yb), p(b, m[1], yb + h), p(a, m[0], ya + h)], 'concreto', lado(-g), 1.15)
      cara([p(a, q[0], ya + h), p(b, q[1], yb + h), p(b, m[1], yb + h), p(a, m[0], ya + h)], 'concreto', ARRIBA, 1.15)
      if (detalle) f.tubo(p(a, m[0], ya + 1.2), p(b, m[1], yb + 1.2), 0.17, 'acero-gris', 6)
    }
    if (!macizo) cara([p(a, w[0], ya - GRUESO), p(a, e[0], ya - GRUESO), p(b, e[1], yb - GRUESO), p(b, w[1], yb - GRUESO)], 'sombra', ABAJO)
  }
  for (const [s, g] of [[-130.6, -1], [128, 1]]) cara([p(s, lee(PONIENTE, s), -1), p(s, lee(ORIENTE, s), -1), p(s, lee(ORIENTE, s), alto(s) + 0.14), p(s, lee(PONIENTE, s), alto(s) + 0.14)], 'concreto', [g * s0, 0, -g * c])
  for (const [s, g] of [[-118, 1], [118, -1]]) cara([p(s, lee(PONIENTE, s), -1), p(s, lee(ORIENTE, s), -1), p(s, lee(ORIENTE, s), alto(s) - GRUESO), p(s, lee(PONIENTE, s), alto(s) - GRUESO)], 'sombra', [g * s0, 0, -g * c])

  // Apoyos: cabezal y tres columnas, con el pie bajo el lecho del río.
  for (const s of [-98, -74, -46, -18, 10, 38, 56, 80, 99]) {
    const y = alto(s) - GRUESO, [x, , z] = p(s, 0, 0)
    f.caja(x, z, 21.4, 1.7, y - 1.1, y, 'concreto', -GIRO, null)
    for (const d of detalle ? [-8, 0, 8] : [-7, 7]) f.tubo(p(s, d, -5), p(s, d, y - 1), 0.75, 'concreto', detalle ? 10 : 5)
  }

  // Velarias: costillas curvas que nacen en el pretil y se inclinan sobre las banquetas, con lonas entre una y otra.
  const M = detalle ? 7 : 3, N = 21, S0 = -84, SEP = 6.4, TOPE = 70 * Math.PI / 180
  for (const g of [-1, 1]) {
    const costilla = (k) => {
      const s = S0 + k * SEP, e = 0.72 + 0.28 * suave(Math.min(k, N - 1 - k) / 4)
      return Array.from({ length: M + 1 }, (_, i) => {
        const t = TOPE * i / M, g1 = 0.3 - 0.21 * i / M, d = ANCHO - 0.1 - 5.6 * e * (1 - Math.cos(t)), y = alto(s) + 0.5 + (ficha.height_m - CRESTA - 0.62) * e * Math.sin(t) / Math.sin(TOPE)
        return { s, d: g * d, y, n: [-g * Math.cos(t) * g1, Math.sin(t) * g1].map((v, j) => (j ? v : -v)) }
      })
    }
    const R = Array.from({ length: N }, (_, k) => costilla(k))
    R.forEach((r, k) => {
      for (let i = 0; i < M; i++) {
        const a = r[i], b = r[i + 1], q = (o, l, j) => p(o.s + l * 0.13, o.d + j * o.n[0], o.y + j * o.n[1])
        for (const l of [-1, 1]) cara([q(a, l, -1), q(a, l, 1), q(b, l, 1), q(b, l, -1)], 'acero-gris', [l * s0, 0, -l * c])
        for (const j of detalle ? [-1, 1] : []) cara([q(a, -1, j), q(a, 1, j), q(b, 1, j), q(b, -1, j)], 'acero-gris', [j * g * c, j * 0.3, j * g * s0])
      }
      if (k === N - 1) return
      const o = R[k + 1], en = (l, i) => p(l[i].s, l[i].d, l[i].y + 0.1)
      f.tubo(en(r, M), en(o, M), 0.09, 'acero-gris', detalle ? 5 : 3)
      for (let i = detalle ? 2 : 1; i < M; i++) { // lona, colgada un poco al centro del claro
        const medio = (i1) => { const [a, b] = [en(r, i1), en(o, i1)]; return a.map((v, j) => (v + b[j]) / 2 - (j === 1 ? 0.22 : 0)) }
        const tiras = detalle ? [[en(r, i), medio(i), medio(i + 1), en(r, i + 1)], [medio(i), en(o, i), en(o, i + 1), medio(i + 1)]] : [[en(r, i), en(o, i), en(o, i + 1), en(r, i + 1)]]
        for (const t of tiras) { cara(t, 'blanco-lona', ARRIBA); cara(t.map(([x, y, z]) => [x, y - 0.04, z]), 'blanco-lona', ABAJO, 0.85) }
      }
    })
  }

  // Jardineras al centro, con pérgolas de acero en forma de embudo.
  for (let i = 0; i < 6; i++) {
    const a = -80 + i * 21, b = a + 16
    bloque(a, b, -4.2, -1.8, 0, 0.5, 'concreto'); bloque(a + 0.25, b - 0.25, -3.95, -2.05, 0.5, detalle ? 0.95 : 0.7, 'aplanado-planta')
    const s = (a + b) / 2, d = -3, y = alto(s)
    f.tubo(p(s, d, y), p(s, d, y + 2.7), 0.17, 'concreto', detalle ? 8 : 4)
    const cuadro = (r, h) => [[-r, -r], [-r, r], [r, r], [r, -r]].map(([u, v]) => p(s + u, d + v, y + h))
    const [q, r] = [cuadro(0.22, 2.3), cuadro(1.5, 3.3)]
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, m = [0, 1, 2].map((t) => (r[k][t] + r[j][t]) / 2 - p(s, d, y)[t]); cara([q[k], q[j], r[j], r[k]], 'acero-rojo', [m[0], -1, m[2]]) }
    cara(cuadro(1.5, 3.3), 'aplanado-planta', ARRIBA)
    if (detalle) {
      for (const v of [-2.2, 2.2]) f.tubo(p(s - 5, d + v, y + 3.45), p(s + 5, d + v, y + 3.45), 0.12, 'acero-rojo', 4)
      for (let k = 0; k < 6; k++) f.tubo(p(s - 5 + 2 * k, d - 2.2, y + 3.45), p(s - 5 + 2 * k, d + 2.2, y + 3.45), 0.08, 'acero-rojo', 4)
    }
  }
  return f
}
