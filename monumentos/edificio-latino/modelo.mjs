// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { lugar } from '../piezas.mjs'

export const PANELES = { blanco: [0, '#efece5'], vidrio: [1, '#3f5a68'], azotea: [2, '#bdb9b0'], metal: [3, '#c23b30'], concreto: [4, '#d2cabd'], sombra: [5, '#33393c'], 'metal-blanco': [6, '#f1efea'] }
export const ficha = {
  name: 'Edificio Latino', center: [-100.31106, 25.67093], height_m: 140, height_source: 'https://es.wikipedia.org/wiki/Edificio_Latino', // 100 m de edificio y 40 m de antena
  visor: { nota: 'La altura incluye la antena; el edificio mide 100 m.', categoria: 'Torres', alias: ['Condominio Latino'], quita: [[0, 0, 18]], vista: { zoom: 17, rumbo: 235, inclinacion: 70 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(3), L = lugar(0, -0.4, 6.4), W = 23.4, N = 12.25
  const caja = (u0, u1, v0, v1, y0, y1, p = 'blanco', t = p) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, p, t)
  const UT = -10.6, UE = 14.2, YT = 84, YE = 90 // la torre arranca en UT; de UE al oriente va la losa alta
  // Basamento, visible solo al poniente de la torre.
  caja(-W, UT, -N, N, -2, 14, 'concreto', 'azotea')
  for (const [a, b] of [[L.pt(-W, -N), L.pt(UT, -N)], [L.pt(-W, N), L.pt(-W, -N)], [L.pt(UT, N), L.pt(-W, N)]]) muro(f, a, b, 1, 13, { r, detalle, piso: 4, pano: 4, losa: 'concreto', saliente: 0.35, canto: 1.3, variacion: 0.3 })
  for (const v of [-N, N - 0.4]) caja(-W, UT, v, v + 0.4, 14, 15); caja(-W, -W + 0.4, -N, N, 14, 15)
  // Cuerpo de oficinas: losas corridas al sur y al norte, tres crujías; muro liso al poniente.
  caja(UT, UE, -N + 0.9, N - 0.5, -2, YT, 'sombra', 'azotea')
  const g = { r, detalle, piso: 3.45, pano: 2.8, vidrio: 'vidrio', variacion: 0.45 }
  muro(f, L.pt(UT, -N + 0.85), L.pt(UE, -N + 0.85), 0, YT, { ...g, losa: 'blanco', saliente: 0.95, canto: 0.55 })
  muro(f, L.pt(UE, N - 0.4), L.pt(UT, N - 0.4), 0, YT, { ...g, losa: 'blanco', saliente: 0.4, canto: 0.4 })
  caja(UT - 0.3, UT + 0.35, -N, N, -2, YT + 1)
  for (const k of [1, 2]) { const u = UT + (UE - UT) * k / 3; caja(u - 0.22, u + 0.22, -N, -N + 0.9, 0, YT) }
  for (const v of [-N, N - 0.35]) caja(UT, UE, v, v + 0.35, YT - 0.4, YT + 1)
  caja(UT + 8, UE, -8.5, 9, YT, YT + 4); if (detalle) { caja(UT + 1.5, UT + 6, -6, 1, YT, YT + 2.4, 'concreto', 'azotea'); caja(UT + 10, UE - 2, -6, 6, YT + 4, YT + 5, 'concreto', 'azotea') }
  // Losa del oriente: muro ciego blanco hacia la Macroplaza y rejilla fina de parteluces en los costados.
  caja(UE, W, -N + 0.5, N - 0.5, -2, 86, 'blanco', 'azotea')
  caja(W - 0.9, W, -N, N, -2, 86); caja(W - 0.9, W, -N, 6.4, 86, YE); caja(UE, UE + 0.9, -N, N, -2, YT + 1); caja(UE, UE + 0.9, -N, 6.4, YT + 1, YE)
  caja(UE, W, -N + 0.5, 6.4, 86, YE, 'blanco', 'azotea')
  for (const [a, b, y1] of [[L.pt(UE + 0.9, -N + 0.45), L.pt(W - 0.9, -N + 0.45), YE - 1.2], [L.pt(W - 0.9, N - 0.45), L.pt(UE + 0.9, N - 0.45), 85]])
    muro(f, a, b, 4, y1, { r, detalle, piso: detalle ? 1.725 : 4, pano: 8, vidrio: 'sombra', losa: 'concreto', saliente: 0.3, canto: detalle ? 0.55 : 3, variacion: 0.1, sencilla: true })
  // Remate escalonado, corrido hacia el sur del muro ciego.
  caja(UE + 0.4, W, -6.4, 8.4, YE, 92.6, 'blanco', 'azotea'); caja(UE + 1, W - 0.05, -6.4, 6, 92.6, 98.2, 'blanco', 'azotea'); caja(UE + 0.4, W + 0.5, -7, 6.6, 98.2, 98.9, 'concreto', 'azotea')
  caja(UE + 2.2, W - 1.2, -5, 4.6, 98.9, 100, 'concreto', 'azotea')
  if (detalle) {
    for (const u of [16.2, 18.8, 21.4]) caja(u - 0.8, u + 0.8, -6.55, -6.4, 95.2, 97, 'sombra')
    for (const [u, v] of [[15.6, -6], [22.6, -6], [22.6, 5.6], [15.6, 5.6], [22.8, -0.4], [19, -6.2]]) { const [x, z] = L.pt(u, v); f.caja(x, z, 1, 1, 99, 100.9, 'metal-blanco', u + v) }
    const c = L.at(15.4, 90, -8.6); f.tubo(c, [c[0], 104, c[2]], 0.12, 'metal-blanco', 4)
  }
  // Antena de celosía en franjas rojas y blancas.
  const y0 = 100, y1 = 140, [ua, va] = [18.9, -0.2], m = (y) => (y < 126 ? 1.35 - 0.75 * (y - y0) / 26 : 0.6 - 0.25 * (y - 126) / 14), n = detalle ? 15 : 6, e = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const nivel = (k) => y0 + (y1 - y0) * k / n
  for (let k = 0; k < n; k++) {
    const a = nivel(k), b = nivel(k + 1), t = Math.floor(k * 6 / n) % 2 ? 'metal-blanco' : 'metal'
    e.forEach(([i, j], q) => { const [p, s] = e[(q + 1) % 4]; f.tubo(L.at(ua + i * m(a), a, va + j * m(a)), L.at(ua + i * m(b), b, va + j * m(b)), 0.17, t, 3); if (detalle) f.tubo(L.at(ua + i * m(a), a, va + j * m(a)), L.at(ua + p * m(b), b, va + s * m(b)), 0.1, t, 3) })
  }
  return f
}
