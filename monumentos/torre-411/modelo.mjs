// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#aaa59d'], vidrio: [1, '#36485a'], 'vidrio-claro': [2, '#737d82'], sombra: [3, '#2a3238'], azotea: [4, '#c3c4c2'], lamina: [5, '#a19f99'], metal: [6, '#8d959a'] }
const H = 107.3, G = 11.8 // el frente mira al sur, hacia Constitución
export const ficha = {
  name: 'Torre 411', center: [-100.3231, 25.66638], height_m: H,
  height_source: 'https://www.skyscrapercenter.com/building/torre-411/42191',
  visor: { categoria: 'Torres', quita: [[0, 0, 24]], vista: { zoom: 16.9, rumbo: 38, inclinacion: 68 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(411), L = lugar(0, 0, G)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'concreto', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  const B = 20.7, ejes = [-18, -12.86, -7.71, -2.57, 2.57, 7.71, 12.86, 18]
  // Entrepisos: estacionamiento y comercio abajo, amenidades abiertas en medio, hotel y oficinas arriba.
  const pisos = []
  for (let k = 0; k < 6; k++) pisos.push([6.6 + k * 3.63, 3.63, 0.9])
  for (let k = 0; k < 15; k++) pisos.push([34.6 + k * 3.98, 3.98, 1.5])
  pisos.push([94.3, 6.5, 1.5])
  const cortes = detalle ? [-B, ...ejes, B] : [-B, B]
  for (let k = 0; k < 4; k++) {
    const M = lugar(0, 0, G + 90 * k)
    const hueco = (y, u0, u1) => Math.abs(y - 58.48) < 0.1 && ((k === 0 && u0 >= 7.7) || (k === 3 && u1 <= -17.9))
    for (const [y, h, losa] of pisos) for (let i = 0; i + 1 < cortes.length; i++) {
      const [u0, u1] = [cortes[i], cortes[i + 1]], tope = hueco(y, u0, u1) ? h - 1.9 : h
      pano(M, u0, u1, -B, y, y + losa, 'vidrio-claro', 0.94 + 0.12 * r()); pano(M, u0, u1, -B, y + losa, y + tope, 'vidrio', 0.8 + 0.45 * r())
      if (tope < h) pano(M, u0, u1, -B - 0.05, y + tope, y + h - 0.35, 'sombra')
    }
    // Vestíbulo y piso de amenidades, remetidos detrás de las columnas.
    pano(M, -17.6, 17.6, -17.6, -1, 6.6, 'vidrio', 0.8); pano(M, -18.6, 18.6, -18.6, 28.3, 34.6, 'sombra')
    if (detalle) for (const u of [-10.3, -5.1, 0, 5.1, 10.3]) { pano(M, u - 1.6, u + 1.6, -17.7, 0, 3.2, 'vidrio-claro'); pano(M, u - 2.2, u + 2.2, -18.7, 29.3, 33.4, 'vidrio') }
    // Trabes de borde donde arranca cada cuerpo.
    for (const y of [6.1, 34.1]) caja(M, -B - 0.15, B + 0.15, -B - 0.15, -B + 0.6, y, y + 0.7)
    // Columnas acarteladas de piso a remate; arriba se ensanchan hasta el anillo.
    for (const u of ejes) { caja(M, u - 0.36, u + 0.36, -22, -B + 0.05, -1, 100.6, 'concreto', null); caja(M, u - 0.36, u + 0.36, -22, -17.9, 100.6, H) }
    caja(M, -18.3, 18.3, -18.3, -17.7, 105.1, H - 0.02)
  }
  for (const y of [6.62, 34.62]) f.cara([...L.pl(-B, B, -B, B)].reverse().map(([x, z]) => [x, y - 0.02, z]), 'concreto', 0.55)
  f.cara(L.pl(-B, B, -B, B).map(([x, z]) => [x, 28.38, z]), 'azotea')
  // Azotea: núcleo y las cuatro trabes que lo amarran al anillo.
  f.cara(L.pl(-B, B, -B, B).map(([x, z]) => [x, 99.6, z]), 'azotea')
  for (let k = 0; k < 4; k++) pano(lugar(0, 0, G + 90 * k), B, -B, -B + 0.12, 99.6, 100.8, 'concreto')
  caja(L, -7.7, 7.7, -7.7, 7.7, 99.6, 105.4, 'metal', 'azotea')
  for (const s of [-7.71, 7.71]) { caja(L, s - 0.3, s + 0.3, -18, 18, 105.3, H - 0.04); caja(L, -18, 18, s - 0.3, s + 0.3, 105.3, H - 0.06) }
  if (detalle) { caja(L, 10, 15, 9.5, 13.5, 99.6, 102.8, 'metal'); caja(L, 10, 15, 1, 5, 99.6, 102.8, 'metal') }
  // Estacionamientos a los lados: losas con pretil de concreto, un paño de malla y marco al fondo.
  for (const s of [-1, 1]) {
    const c = (a, b, ...m) => caja(L, Math.min(s * a, s * b), Math.max(s * a, s * b), ...m), [v0, v1] = [-20, 22]
    c(B, 34.6, v0 + 2.2, v1 - 2.2, 5.8, 26, 'sombra', 'azotea'); c(B, 31.5, v0 + 3, v1 - 3, -1, 5.8, 'vidrio')
    for (let k = 0; k < 6; k++) { const y = 5.6 + k * 3.4; c(B, 36.6, v0, v0 + 2.4, y, y + 1.25); c(B, 36.6, v1 - 2.4, v1, y, y + 1.25); c(33.8, 36.6, v0 + 2.4, v1 - 2.4, y, y + 1.25) }
    c(B, 36.6, v0, v0 + 0.8, 25.6, 27.2); c(B, 36.6, v1 - 0.8, v1, 25.6, 27.2); c(35.8, 36.6, v0, v1, 25.6, 27.2)
    c(B, 36.2, v0 + 0.4, v1 - 0.4, 25.6, 26.3, 'concreto', 'azotea')
    for (const v of detalle ? [v0 + 0.9, v0 + 7, v0 + 13.6, v1 - 6.5, v1 - 1.9] : [v0 + 0.9, v1 - 1.9]) c(35.2, 36.4, v, v + 0.95, -1, 26)
    c(36.4, 36.75, v0 + 14, v1 - 7, 5.6, 25.6, 'lamina')
    if (detalle) { c(B, 34, v0 + 1.2, v0 + 1.4, 22.9, 25.6, 'vidrio'); for (const v of [v0 + 0.8, v1 - 1.6]) c(33.2, 34, v, v + 0.8, -1, 6) }
  }
  return f
}
