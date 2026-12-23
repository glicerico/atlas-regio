// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b9b5ac'], 'concreto-gris': [1, '#97948d'], vidrio: [2, '#252f38'], metal: [3, '#3a4148'], sombra: [4, '#4a4b4a'], lamina: [5, '#6b5a50'], azotea: [6, '#c9c6bd'], oscuro: [7, '#33383c'] }
const H = 184, G = 18.4
export const ficha = {
  name: 'Torre LoLa', center: [-100.34335, 25.66731], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/lola/33468',
  visor: { nota: 'En obra: el modelo la muestra como se veía en enero de 2026.', categoria: 'Torres', alias: ['Torre Loma Larga'], lista: false, iluminado: false, quita: [[-19.5, -15.8, 40]], vista: { zoom: 16.3, rumbo: 215, inclinacion: 70 } },
}
// Como se ve en fotos de enero de 2026: estructura terminada, cristal negro sólo en la mitad baja y arriba las losas abiertas.
const BASE = 28, PIE = 34, MEDIO = 100, TECHO = 179.8
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(44), L = lugar(0, -0.4, G)
  const caja = (u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (a, b, y0, y1, p, tinte = 1) => f.cara([L.at(a[0], y0, a[1]), L.at(b[0], y0, b[1]), L.at(b[0], y1, b[1]), L.at(a[0], y1, a[1])], p, tinte)
  // Planta de la torre: dos medias placas corridas entre sí, con una ranura al centro de cada costado.
  const planta = (detalle ? [[-25.6, -18.7], [23.7, -18.7], [23.7, -2.4], [21.6, -2.4], [21.6, 0.7], [25.8, 0.7], [25.8, 18.7], [-24, 18.7], [-24, 1.6], [-21.8, 1.6], [-21.8, -1.6], [-25.6, -1.6]]
    : [[-25.6, -18.7], [23.7, -18.7], [25.8, 18.7], [-24, 18.7]]).map(([u, v]) => L.pt(u, v))
  const losa = (y, g = 0.5, techo = 'concreto-gris') => f.prisma(planta, y - g, y, 'concreto', null) || (detalle || techo === 'azotea' ? tapas(y, g, techo) : f.cara(planta.map(([x, z]) => [x, y, z]), techo))
  const tapas = (y, g, techo) => { // las placas se cierran con tres rectángulos, arriba y abajo
    for (const [u0, u1, v0, v1] of [[-25.6, 23.7, -18.7, -2], [-21.8, 21.6, -2, 1.2], [-24, 25.8, 1.2, 18.7]]) { const q = L.pl(u0, u1, v0, v1); f.cara(q.map(([x, z]) => [x, y, z]), techo); f.cara([...q].reverse().map(([x, z]) => [x, y - g, z]), 'concreto', 0.55) }
  }

  // Basamento de estacionamiento y comercio, todavía en obra gris: entrepisos abiertos sobre columnas.
  const [P0, P1, Q0, Q1] = [-53, 25.6, -60.3, 18.6], niveles = [4.8, 9.5, 14, 17.5, 21, 24.5, BASE]
  caja(P0 + 5, P1 - 4, Q0 + 5, Q1 - 4, -1, BASE - 0.7, 'sombra', null)
  for (const y of detalle ? niveles : [9.5, 18.5, BASE]) caja(P0, P1, Q0, Q1, y - (y === BASE ? 1.1 : 0.6), y, 'concreto', y === BASE ? 'azotea' : 'concreto-gris')
  const nc = detalle ? 8 : 3
  for (let i = 0; i <= nc; i++) {
    const u = P0 + 0.6 + (P1 - P0 - 1.2) * i / nc, v = Q0 + 0.6 + (Q1 - Q0 - 1.2) * i / nc, a = detalle ? 0.5 : 0.7
    for (const [cu, cv] of i % nc ? [[u, Q0 + 0.6], [u, Q1 - 0.6], [P0 + 0.6, v], [P1 - 0.6, v]] : [[u, Q0 + 0.6], [u, Q1 - 0.6]]) caja(cu - a, cu + a, cv - a, cv + a, -1, BASE - 1, 'concreto-gris', null)
  }
  if (detalle) for (const [u, v, a, b, h] of [[-46, -8, 8, 5, 3], [-46, -22, 8, 5, 3], [-44, -38, 6, 9, 3.4], [-30, -52, 10, 6, 3], [-12, -50, 9, 7, 3.6], [8, -44, 11, 7, 3]]) caja(u - a / 2, u + a / 2, v - b / 2, v + b / 2, BASE, BASE + h, 'concreto', 'azotea')

  // Planta libre sobre el basamento y núcleo de elevadores que sube hasta la azotea.
  losa(PIE, 0.9)
  caja(-13, 13, -7.5, 7.5, BASE, TECHO - 0.4, 'oscuro', null)
  // Columnas de fachada, de abajo hasta la azotea.
  const cn = detalle ? [-22.6, -15.2, -7.6, 0, 7.6, 15.2, 22.6] : [-22.6, 0, 22.6]
  for (const u of cn) for (const v of [-17.4, 17.4]) caja(u - 0.55, u + 0.55, v - 0.55, v + 0.55, BASE, TECHO - 0.4, 'concreto', null)
  for (const u of [-22.8, 22.6]) for (const v of detalle ? [-8.5, 5, 11.5] : [0]) caja(u - 0.5, u + 0.5, v - 0.7, v + 0.7, BASE, TECHO - 0.4, 'concreto', null)

  // Mitad baja: cristal negro con parteluces al norte y al sur.
  for (const [a, b] of [[[-25.6, -18.7], [23.7, -18.7]], [[25.8, 18.7], [-24, 18.7]]]) {
    const n = detalle ? 6 : 1, k = detalle ? 6 : 1, en = (t) => [a[0] + (b[0] - a[0]) * t, a[1]], s = Math.sign(b[0] - a[0])
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) pano(en(i / n), en((i + 1) / n), PIE - 0.9 + (MEDIO - PIE + 0.9) * j / k, PIE - 0.9 + (MEDIO - PIE + 0.9) * (j + 1) / k, 'vidrio', 0.85 + 0.3 * r())
    const m = detalle ? 33 : 5, w = detalle ? 0.14 : 0.3
    for (let i = 0; i <= m; i++) {
      const [u, v] = en(i / m), o = v - s * 0.45
      pano([u - s * w, o], [u + s * w, o], PIE - 0.9, MEDIO, 'metal')
      if (detalle) { pano([u - s * w, v], [u - s * w, o], PIE - 0.9, MEDIO, 'metal'); pano([u + s * w, o], [u + s * w, v], PIE - 0.9, MEDIO, 'metal') }
    }
  }
  // Costados: muros ciegos en dos cuerpos con la ranura al centro. Al oriente, block a la vista; al poniente ya tiene su lámina café.
  const lisos = 83, pisos = 17, hp = (MEDIO - PIE) / pisos
  const costado = (s, tramos, esquina, bajo) => {
    const muro = (u, v0, v1, y0, y1, p, t = 1) => s > 0 ? pano([u, v0], [u, v1], y0, y1, p, t) : pano([u, v1], [u, v0], y0, y1, p, t)
    for (const [u, v0, v1] of tramos) {
      muro(u, v0, v1, BASE, lisos, bajo); muro(u, v0, v1, lisos, MEDIO, 'concreto-gris', 1.08)
      if (detalle) for (let k = 0; k < 4; k++) for (const t of [0.25, 0.72]) { const c = v0 + (v1 - v0) * t; muro(u + s * 0.06, c - 0.8, c + 0.8, lisos + 0.8 + k * 4.2, lisos + 3.4 + k * 4.2, 'oscuro') }
    }
    const [u, v0, v1] = esquina // franja de vanos en la esquina que da al río
    muro(u - s * 0.7, v0, v1, BASE, MEDIO, 'oscuro')
    for (let k = 0; k < (detalle ? pisos : 4); k++) { const h = detalle ? hp : (MEDIO - PIE) / 4, y = PIE + k * h; muro(u, v0, v1, y - (detalle ? 0.5 : 0.9), y + (detalle ? 0.5 : 0.9), 'concreto') }
    if (detalle) muro(u, (v0 + v1) / 2 - 0.6, (v0 + v1) / 2 + 0.6, BASE, MEDIO, 'concreto-gris')
  }
  costado(1, [[23.7, -18.7, -2.4], [25.8, 0.7, 12]], [25.8, 12, 18.7], 'concreto-gris')
  costado(-1, [[-25.6, -18.7, -1.6], [-24, 1.6, 14.7]], [-24, 14.7, 18.7], 'lamina')
  for (const [a, b] of [[[21.6, -2.4], [21.6, 0.7]], [[-21.8, 1.6], [-21.8, -1.6]], [[23.7, -2.4], [21.6, -2.4]], [[21.6, 0.7], [25.8, 0.7]], [[-24, 1.6], [-21.8, 1.6]], [[-21.8, -1.6], [-25.6, -1.6]]]) pano(a, b, BASE, MEDIO, 'oscuro')

  // Mitad alta: 21 losas abiertas.
  const n = detalle ? 21 : 7
  for (let k = 0; k <= n; k++) losa(MEDIO + (TECHO - MEDIO) * k / n, detalle ? 0.55 : 0.9, k === n ? 'azotea' : undefined)
  // Azotea: cuarto de máquinas y pantallas de los costados.
  caja(-13, 11, -7, 7.5, TECHO, H, 'concreto', 'azotea'); caja(-4, 4, 7.4, 7.6, TECHO + 0.3, H - 0.8, 'oscuro')
  for (const [u, v0, v1] of [[23.3, -18.7, -2.4], [25.4, 0.7, 12], [-25.2, -18.7, -1.6], [-23.6, 1.6, 14.7]]) caja(u - 0.35, u + 0.35, v0, v1, TECHO - 0.5, H - 0.5, 'concreto')
  return f
}
