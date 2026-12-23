// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, solido, tapa } from '../piezas.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { 'aplanado-morado': [0, '#5d4a8e'], vidrio: [1, '#456a80'], 'vidrio-claro': [2, '#96a8b2'], 'metal-gris': [3, '#4a5c68'], sombra: [4, '#241f33'], ventana: [5, '#8a9fae'], azotea: [6, '#d9d5ca'], cantera: [7, '#cdb9a2'] }
export const ficha = {
  name: 'Oficinas en el Parque', center: [-100.37745, 25.67026], height_m: 115,
  height_source: 'https://www.skyscrapercenter.com/building/oficinas-en-el-parque-torre-ii/4868',
  visor: { nota: 'La altura es la de la Torre 2; la Torre 1 mide 98 m.', categoria: 'Torres', alias: ['Torres Moradas', 'Torre Morada 1', 'Torre Morada 2'], lista: false, iluminado: false, quita: [[-26, -41, 10], [-37, -47, 7], [-18, -22, 7], [-17, -43, 8], [25.5, 52, 10], [12.5, 46, 7], [32, 73, 7], [35, 49, 8]], vista: { zoom: 16.5, rumbo: 335, inclinacion: 68 } },
}
// Dos torres gemelas de distinta altura: un muro morado angosto y, al frente, un prisma de cristal con el techo inclinado.
// Torre 1: 98 m y 24 pisos (https://www.skyscrapercenter.com/building/oficinas-en-el-parque-torre-i/29636). Torre 2: 115 m y 28 pisos.
// Plantas y lugar medidos en foto aérea; el remate inclinado, en fotos.
const TORRES = [{ L: lugar(-43.1, -53.8, -53.1), A: 48.5, H: 98, n: 24 }, { L: lugar(8.4, 38.1, -54.1), A: 49.3, H: 115, n: 28 }]
const F = 5.8, PILA = 4.4, VIGA = 8.6, CAIDA = 0.25, SALE = 19.3, CHAFLAN = 10.2, PIE = -3

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(21)
  for (const { L, A, H, n } of TORRES) {
    const pt = L.pt, caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, t = 1) => solido(f, L.pl(u0, u1, v0, v1), y0, y1, panel, techo, t)
    const liso = (a, b, y0, y1, panel, s = 0, tinte = 1) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * s, z = (b[0] - a[0]) / l * s
      f.cara([[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], panel, tinte)
    }
    // Muro morado: dos hojas separadas por una ranura oscura que se ve en los testeros y corta el remate.
    caja(0, A, 0, 2.2, PIE, H, 'aplanado-morado', 'azotea'); caja(0, A, 3.6, F, PIE, H, 'aplanado-morado', 'azotea')
    caja(1.1, A - 1.1, 2.2, 3.6, PIE, H - 2.6, 'sombra', 'metal-gris'); caja(A * 0.38, A * 0.62, 2.2, 3.6, H - 2.6, H, 'aplanado-morado', 'azotea')
    if (detalle) for (const u of [0.13, 0.2, 0.27, 0.7, 0.77, 0.84]) caja(A * u, A * u + 2, 2.3, 3.5, H - 2.6, H - 1.2, 'azotea')

    // Prisma de cristal: planta de trapecio; el techo baja desde la viga morada hasta el canto del frente.
    const alto = H - VIGA, bajo = H * (1 - CAIDA), piso = alto / (n - 1)
    const a = pt(PILA, 0), b = pt(PILA + CHAFLAN, -SALE), c = pt(A - PILA - CHAFLAN, -SALE), d = pt(A - PILA, 0)
    const en = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    /** Paño p→q con remate de yp a yq, cortado en pisos de tono parejo, con junta oscura en cada entrepiso. */
    const pano = (p, q, yp, yq, tramos, tono) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, t0 = (y) => yp === yq ? 0 : Math.min(1, Math.max(0, (y - yp) / (yq - yp)))
      const punto = (t, y, s) => { const [x, z] = en(p, q, t); return [x + nx * s, y, z + nz * s] }
      const franja = (y0, y1, panel, s, tinte) => { // recorta la franja con la línea inclinada del remate
        const m = [Math.min(y1, yp), Math.min(y1, yq)], sube = yq >= yp, u0 = t0(y0), u1 = t0(y1)
        const q0 = sube ? [[u0, y0], [1, y0], [1, m[1]], [u1, m[1]], [u0, Math.max(y0, m[0])]] : [[0, y0], [u0, y0], [u0, Math.max(y0, m[1])], [u1, m[0]], [0, m[0]]]
        const v = q0.filter(([t, y], i) => { const [e, g] = q0[(i + q0.length - 1) % q0.length]; return Math.hypot((t - e) * l, y - g) > 0.02 })
        if (v.length > 2) f.cara(v.map(([t, y]) => punto(t, y, s)), panel, tinte)
      }
      const g = detalle ? 1 : 4
      for (let y = 0, k = 0; y < Math.max(yp, yq) - 0.4; y += piso * g, k++) {
        const y0 = k ? y : PIE
        franja(y0, Math.min(y + piso * g, Math.max(yp, yq)), 'vidrio', 0, tono * (0.88 + 0.24 * y / H + 0.08 * r()))
        if (k) franja(y - (detalle ? 0.22 : 0.5), y + (detalle ? 0.22 : 0.5), 'metal-gris', 0.08, 1)
      }
      if (detalle) for (let i = 1; i < tramos; i++) { const t = i / tramos, y = yp + (yq - yp) * t; f.cara([punto(t - 0.09 / l, PIE, 0.1), punto(t + 0.09 / l, PIE, 0.1), punto(t + 0.09 / l, y, 0.1), punto(t - 0.09 / l, y, 0.1)], 'metal-gris') }
    }
    pano(b, c, bajo, bajo, 8, 1); pano(a, b, alto, bajo, 8, 1.12); pano(c, d, bajo, alto, 8, 0.8)
    tapa(f, [a, b, c, d], [alto, bajo, bajo, alto], 'vidrio-claro')
    // Nervaduras del techo inclinado y filo claro en sus cuatro orillas.
    const T = (u, w, s = 0.12) => { const h = w / SALE; return L.at(PILA + CHAFLAN * h + (A - 2 * PILA - 2 * CHAFLAN * h) * u, alto - (alto - bajo) * h + s, -w) }
    const linea = (p, q, e, panel) => { const l = [q[0] - p[0], q[2] - p[2]], k = Math.hypot(...l), x = -l[1] / k * e, z = l[0] / k * e; f.cara([[p[0] - x, p[1], p[2] - z], [p[0] + x, p[1], p[2] + z], [q[0] + x, q[1], q[2] + z], [q[0] - x, q[1], q[2] - z]], panel) }
    if (detalle) for (let i = 1; i < 14; i++) linea(T(i / 14, SALE), T(i / 14, 0), 0.1, 'metal-gris')
    for (const [p, q] of [[T(0, SALE, 0.2), T(0, 0, 0.2)], [T(1, SALE, 0.2), T(1, 0, 0.2)], [T(0, SALE, 0.2), T(1, SALE, 0.2)]]) linea(p, q, 0.3, 'azotea')

    // Cara de atrás: grupos de cuatro ventanitas por piso cerca de cada extremo.
    const m = detalle ? n - 2 : 7, dy = (H - 14) / m
    for (let k = 0; k < m; k++) for (const u of [9, A - 13.4]) {
      const y = 8 + k * dy
      if (detalle) for (let i = 0; i < 4; i++) liso(pt(u + i * 1.2 + 0.8, F), pt(u + i * 1.2, F), y, y + 1.2, 'ventana', 0.06, 0.8 + 0.4 * r())
      else liso(pt(u + 4.4, F), pt(u, F), y, y + dy * 0.4, 'ventana', 0.08)
    }
  }
  // Acceso bajo de cantera detrás de la torre 2.
  const { L } = TORRES[1]
  solido(f, L.pl(16, 34, F, 9.8), PIE, 7, 'cantera', 'azotea'); solido(f, L.pl(20, 30, 9.8, 9.9), 0, 4.2, 'sombra', null)
  return f
}
