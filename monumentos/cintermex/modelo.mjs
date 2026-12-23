// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#ced3d2'], acero: [1, '#c4383a'], vidrio: [2, '#2b3e4c'], 'lamina-amarilla': [3, '#d8bb3c'], lamina: [4, '#e6e9e8'], azotea: [5, '#cfd0ca'], sombra: [6, '#43474a'], metal: [7, '#bcc3c5'] }
export const ficha = {
  name: 'Cintermex', center: [-100.28827, 25.67836], height_m: 34, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Centro Internacional de Negocios Monterrey'], estimada: true, quita: [[0, 0, 32], [106, -83, 26]], vista: { zoom: 17, rumbo: 48, inclinacion: 64 } },
}
const resta = (a, b) => a.map((v, i) => v - b[i]), medio = (p) => p[0].map((_, i) => p.reduce((s, q) => s + q[i], 0) / p.length)
/** Cara que siempre mira hacia el lado contrario de `centro`. */
function haz(f, p, centro, panel, tinte) {
  const [u, v, w] = [resta(p[1], p[0]), resta(p[2], p[0]), resta(medio(p), centro)]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  f.cara(n[0] * w[0] + n[1] * w[1] + n[2] * w[2] >= 0 ? p : [...p].reverse(), panel, tinte)
}
export function construir(detalle) {
  const f = new Forma(PANELES), T = lugar(-94.8, -123.8, 6.7) // origen en la esquina de la entrada: u al oriente por la fachada sur, v al norte por la poniente
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(T.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  /** Nave de cubierta inclinada: perfil [[v, y]...] que corre de u0 a u1. */
  const nave = (pts, u0, u1) => {
    const A = pts.map(([v, y]) => T.at(u0, y, v)), B = pts.map(([v, y]) => T.at(u1, y, v)), c = medio([...A, ...B])
    haz(f, A, c, 'metal'); haz(f, B, c, 'metal'); A.forEach((_, i) => { const j = (i + 1) % A.length; haz(f, [A[i], A[j], B[j], B[i]], c, pts[i][0] === pts[j][0] ? 'metal' : 'azotea') })
  }
  // Cuerpo de la entrada: la esquina superior vuela sobre un muro en diagonal.
  const H = 27.3, S = 21.5, W = 23, E = 24.4
  solido(f, [[E, 0], [109, 0], [109, 105], [2.5, 105], [2.5, W * (1 - 2.5 / E)]].map(([u, v]) => T.pt(u, v)), -1, 22.5, 'concreto', 'azotea')
  f.prisma([[0, 0], [109, 0], [109, 72], [0, 72]].map(([u, v]) => T.pt(u, v)), S, H, 'concreto', null)
  haz(f, [T.at(0, S - 0.05, 0), T.at(E, S - 0.05, 0), T.at(0, S - 0.05, W)], T.at(5, 40, 5), 'sombra')
  // Azotea detrás del pretil, con la cresta y el cuarto de máquinas que mide el satélite.
  const pretil = [[0, 0], [109, 0], [109, 72], [0, 72]], cresta = [[42, 26], [66, 26], [66, 46], [42, 46]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.cara([T.at(pretil[i][0], H - 0.9, pretil[i][1]), T.at(pretil[j][0], H - 0.9, pretil[j][1]), T.at(cresta[j][0], 30, cresta[j][1]), T.at(cresta[i][0], 30, cresta[i][1])], 'azotea') }
  f.cara(cresta.map(([u, v]) => T.at(u, 30, v)), 'azotea'); caja(40, 57, 42, 56, 26, 33.4, 'metal', 'azotea')
  for (const [u0, u1, v0, v1] of [[0.1, 108.9, 0.1, 0.6], [0.1, 108.9, 71.4, 71.9], [108.4, 108.9, 0.6, 71.4], [0.1, 0.6, 0.6, 71.4]]) caja(u0, u1, v0, v1, H - 1.2, H + 0.05, 'concreto')
  caja(109, 118, 6, 104.8, -1, 19.5, 'concreto', 'azotea')
  // Muro poniente con sus dos ventanales hundidos.
  for (const [v0, v1, y0, y1] of [[W, 58.7, -1, S], [58.7, 67.2, -1, 7.2], [58.7, 67.2, 20.4, S], [67.2, 69, -1, S], [72, 88, S, H], [88, 93, -1, H]]) caja(0, 2.6, v0, v1, y0, y1, 'concreto')
  const poniente = (u, v0, v1, y0, y1, panel) => haz(f, [T.at(u, y0, v0), T.at(u, y0, v1), T.at(u, y1, v1), T.at(u, y1, v0)], T.at(50, 10, 50), panel)
  for (const [v0, v1, y0, y1, y2] of [[58.7, 67.2, 7.2, 11.4, 20.4], [69, 77, 0, 11.7, S]]) { poniente(2.3, v0, v1, y0, y1, 'vidrio'); poniente(2.3, v0, v1, y1, y2, 'lamina-amarilla'); if (detalle) for (let y = y1; y < y2; y += 0.9) caja(2, 2.3, v0, v1, y, y + 0.22, 'sombra') }
  haz(f, [T.at(2.1, 0, 69), T.at(2.1, 0, 77), T.at(2.1, 4, 77), T.at(2.1, 4, 69)], T.at(50, 2, 73), 'acero', 0.5)
  const curva = Array.from({ length: detalle ? 9 : 5 }, (_, i, a) => { const t = Math.PI * i / ((detalle ? 9 : 5) - 1); return [2.4 - 3.4 * Math.sin(t), 82.5 + 5.5 * Math.cos(t)] })
  for (let i = 0; i + 1 < curva.length; i++) { const [[a, b], [c, d]] = [curva[i], curva[i + 1]]; haz(f, [T.at(a, -1, b), T.at(c, -1, d), T.at(c, S, d), T.at(a, S, b)], T.at(3, 10, 82.5), 'vidrio', i % 2 ? 1 : 1.25) }
  haz(f, curva.map(([u, v]) => T.at(u, S, v)), T.at(2, 0, 82), 'concreto')
  // Entrada: ventanal con cancelería roja, puertas y el nombre en bloques sencillos.
  const [we, wn] = [-94.8 + 0.1167 * W, -123.8 + 0.9932 * W], C = lugar(we, wn, 50)
  const pieza = (u0, u1, y0, y1, v0, v1, panel) => f.prisma(C.pl(u0, u1, v0, v1), y0, y1, panel)
  const muro = (u0, u1, y0, y1, panel, v = -0.08) => f.cara([C.at(u0, y0, v), C.at(u1, y0, v), C.at(u1, y1, v), C.at(u0, y1, v)], panel)
  muro(3.6, 4.3, 0, 19, 'sombra'); muro(6.1, 27.2, 5.1, 14.7, 'vidrio'); muro(6.1, 27.2, 0, 2.7, 'vidrio')
  const g = detalle ? 0.1 : 0.2
  for (let i = 0; i <= 9; i += detalle ? 1 : 3) pieza(6.1 + 2.344 * i - g, 6.1 + 2.344 * i + g, 5.1, 14.7, -0.3, 0, 'acero')
  for (let i = 0; i <= 4; i += detalle ? 1 : 4) pieza(6.1, 27.2, 5.1 + 2.4 * i - g, 5.1 + 2.4 * i + g, -0.3, 0, 'acero')
  for (let i = 0; i <= 12; i += detalle ? 1 : 6) pieza(6.1 + 1.758 * i - g, 6.1 + 1.758 * i + g, 0, 2.7, -0.3, 0, 'acero')
  pieza(6.1, 27.2, 2.6, 2.85, -0.4, 0, 'acero')
  if (detalle) { let u = 10.4; for (const n of [6, 13, 2, 8]) { for (let i = 0; i < n; i++, u += 0.4) pieza(u, u + 0.28, 3.5, i ? 3.95 : 4.15, -0.2, 0, 'acero'); u += 0.4 } } else pieza(10.4, 23, 3.5, 3.95, -0.2, 0, 'acero')
  // Pórtico rojo: armadura espacial de dos planos frente a la esquina.
  const R = lugar(-94.66, -124.27, 57.9), A = 17.7, alto = 21, prof = 3.4, c = A / 10, lado = 4 * c, b = 6.2 / 4
  const barra = (p, q, r = 0.13) => f.tubo(R.at(...p), R.at(...q), detalle ? r : r * 1.7, 'acero', 3)
  const fino = detalle ? 1 : 2, baja = alto - 4 * b, medioV = alto - 3 * b
  for (const v of [0, prof]) {
    for (let j = 0; j <= 4; j += fino) { const y = alto - j * b; if (j < 4) barra([-A, y, v], [A, y, v], j ? 0.12 : 0.18); else { barra([-A, y, v], [-A + lado, y, v]); barra([0, y, v], [A, y, v], 0.16) } }
    for (let i = 0; i <= 20; i += fino) { const u = -A + i * c, pata = i <= 4 || i >= 16; barra([u, pata ? 0 : i >= 10 ? baja : medioV, v], [u, alto, v], i % 4 ? 0.13 : 0.18) }
    for (let i = 0; i < 20; i += fino) for (let j = 0; j < 4; j += fino) { if (j === 3 && i >= 4 && i < 10) continue; const u = -A + i * c, y = alto - j * b; barra([u, y - b * fino, v], [u + c * fino, y, v], 0.09) }
    const filas = detalle ? 6 : 3, h = baja / filas
    for (const u0 of [-A, A - lado]) for (let j = 0; j < filas; j++) {
      barra([u0, j * h, v], [u0 + lado, j * h, v])
      for (let i = 0; i < 4; i += fino) { const u = u0 + i * c, w = u + c * fino; barra(i / fino % 2 ? [w, j * h, v] : [u, j * h, v], i / fino % 2 ? [u, (j + 1) * h, v] : [w, (j + 1) * h, v], 0.09); if (detalle) barra(i % 2 ? [u, j * h, v] : [w, j * h, v], i % 2 ? [w, (j + 1) * h, v] : [u, (j + 1) * h, v], 0.09) }
    }
  }
  if (detalle) {
    for (let i = 0; i <= 20; i += 2) { const u = -A + i * c; barra([u, alto, 0], [u, alto, prof]); barra([u, i > 9 || i < 5 ? baja : medioV, 0], [u, i > 9 || i < 5 ? baja : medioV, prof]); if (i < 20) { barra([u, alto, 0], [u + 2 * c, alto, prof], 0.09); barra([u, medioV, prof], [u + 2 * c, medioV, 0], 0.09) } }
    for (const u of [-A, -A + lado, A - lado, A]) for (let j = 0; j <= 6; j++) { const y = j * baja / 6; barra([u, y, 0], [u, y, prof]); if (j < 6) barra([u, y, j % 2 ? prof : 0], [u, y + baja / 6, j % 2 ? 0 : prof], 0.09) }
    // Armadura a la vista bajo el vuelo.
    for (let i = 1; i < 6; i++) { const t = i / 6; f.tubo(T.at(E * t, S - 0.7, 0.3), T.at(E * t, S - 0.7, W * (1 - t)), 0.12, 'metal', 3); f.tubo(T.at(0.3, S - 0.7, W * t), T.at(E * (1 - t), S - 0.7, W * t), 0.12, 'metal', 3) }
  } else for (const u of [-A, A]) for (const y of [0, alto]) barra([u, y, 0], [u, y, prof])
  // Escalinata y astas de la explanada.
  for (let i = 0; i < 3; i++) { const e = 3.2 - i * 0.6; f.prisma(R.pl(-A - e, A + e, -e - 1, prof + 9 - i), -1, 0.12 + i * 0.13, 'concreto', 'azotea') }
  for (const [e, n, y] of [[-106.4, -108.8, 15], [-107.4, -110.6, 16.2]]) { const [x, z] = P([[e, n]])[0]; f.tubo([x, 0, z], [x, y, z], 0.13, 'metal', 5) }
  // Galería central: larga bóveda de franjas blancas y grises sobre una banda de ventanas.
  const eje = 117, r = 8.5, ini = -3, fin = 229, paso = detalle ? 3.41 : 10.1, k = detalle ? 10 : 5, nf = Math.round((fin - ini) / paso)
  caja(ini, fin, 105, 125.5, -1, 22, 'concreto', 'azotea'); caja(ini, fin, eje - r, eje + r, 22, 25.5, 'vidrio', null)
  const arco = Array.from({ length: k + 1 }, (_, i) => { const a = Math.PI * i / k; return [eje - (r + 0.3) * Math.cos(a), 25.4 + 8.6 * Math.sin(a)] })
  for (let j = 0; j < nf; j++) for (let i = 0; i < k; i++) { const [u0, u1] = [ini + (fin - ini) * j / nf, ini + (fin - ini) * (j + 1) / nf], [p, q] = [arco[i], arco[i + 1]]; haz(f, [T.at(u0, p[1], p[0]), T.at(u1, p[1], p[0]), T.at(u1, q[1], q[0]), T.at(u0, q[1], q[0])], T.at((u0 + u1) / 2, 20, eje), 'lamina', j % 2 ? 1 : 0.6) }
  for (const u of [ini, fin]) haz(f, arco.map(([v, y]) => T.at(u, y, v)), T.at(100, 26, eje), 'vidrio')
  if (detalle) for (const [u, s] of [[ini, -0.1], [fin, 0.1]]) { for (const v of [-5, -2.5, 0, 2.5, 5]) f.tubo(T.at(u + s, 25.4, eje + v), T.at(u + s, 25.4 + 8.5 * Math.sqrt(1 - (v / 8.8) ** 2), eje + v), 0.14, 'acero', 3); f.tubo(T.at(u + s, 29, eje - 8), T.at(u + s, 29, eje + 8), 0.14, 'acero', 3) }
  // Vestíbulo poniente de vidrio, con su muro bajo escalonado.
  caja(-25, ini, 101.4, 127.4, -1, 22, 'vidrio', 'azotea'); caja(ini, 2.5, 93, 105, -1, 22, 'vidrio', 'azotea')
  caja(-54, ini, 94.5, 101.4, -1, 13, 'vidrio', 'azotea'); caja(-54, -3, 93, 94.5, -1, 8.1, 'concreto'); caja(-3, 0, 92.5, 93, -1, 14.4, 'concreto')
  caja(-54, -3, 92.9, 94.6, 8.1, 8.7, 'lamina-amarilla'); caja(-54.2, -3, 94.2, 101.5, 12.6, 13.3, 'lamina-amarilla', 'azotea'); caja(-25.2, ini, 101.2, 127.5, 21.3, 22.4, 'concreto', 'azotea')
  if (detalle) { for (let u = -50; u < -4; u += 4.2) f.tubo(T.at(u, 8, 94.4), T.at(u, 12.6, 94.4), 0.12, 'acero', 3); for (let u = -24.8; u < -3; u += 3.6) f.tubo(T.at(u, 13, 101.3), T.at(u, 21.3, 101.3), 0.14, 'acero', 3); for (let v = 102; v < 127; v += 4.2) f.tubo(T.at(-25.1, 0, v), T.at(-25.1, 21.3, v), 0.14, 'acero', 3); for (const y of [5, 9, 13, 17]) f.tubo(T.at(-25.1, y, 101.4), T.at(-25.1, y, 127.4), 0.14, 'acero', 3) }
  // Naves de exposición del norte y del oriente.
  caja(-24, fin, 125.5, 131, -1, 14.5, 'metal', 'azotea')
  for (const [v0, v1, y0, y1] of [[131, 175, 18, 17.4], [175, 218.8, 17.4, 15.4]]) nave([[v0, -1], [v1, -1], [v1, y1], [(v0 + v1) / 2, 20], [v0, y0]], v0 > 140 ? -54.9 : -55.6, fin)
  caja(-41, fin, 218.8, 223.8, -1, 8, 'metal', 'azotea')
  nave([[21.5, -1], [104.9, -1], [104.9, 18.6], [21.5, 13.4]], 149, fin); caja(fin, 240, 27.2, 117.4, -1, 16.5, 'metal', 'azotea')
  if (detalle) {
    for (const v of [148, 192]) for (let u = -30; u < 225; u += 48) { const y = 19.3; caja(u, u + 3.4, v - 1.3, v + 1.3, y - 1, y + 1.5, 'metal') }
    for (const v of [44, 80]) for (const u of [172, 206]) { const y = 13.4 + (v - 21.5) / 83.4 * 5.2; caja(u, u + 3.4, v, v + 2.6, y - 1, y + 1.7, 'metal') }
    for (const u of [16, 44, 78]) caja(u, u + 5, 84, 88, 22, 24.4, 'metal')
  }
  return f
}
