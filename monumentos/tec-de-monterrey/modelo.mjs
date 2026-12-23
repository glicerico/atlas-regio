// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, lugar, perfil, tapa, torno } from '../piezas.mjs'

export const PANELES = { 'concreto-claro': [0, '#cdc7bc'], vidrio: [1, '#2d7186'], 'muro-relieve': [2, '#b9a68d'], 'muro-rojo': [3, '#c4492f'], 'muro-fondo': [4, '#827879'], 'muro-azul': [5, '#3f7384'], 'muro-ocre': [6, '#bd922f'], sombra: [7, '#343a3c'] }
export const ficha = {
  name: 'Rectoría y CETEC, Tecnológico de Monterrey', center: [-100.29088, 25.65100], height_m: 42, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['Tecnológico de Monterrey', 'ITESM', 'CETEC', 'Rectoría del Tec'], estimada: true, quita: [[4, 50, 20], [-4.9, -47, 5], [-9.2, -61.9, 4], [-19.7, -76.9, 6]], vista: { zoom: 17.3, rumbo: 140, inclinacion: 66 } },
}
const CL = 'concreto-claro'
/** Recorta un polígono convexo [[u, y]...] con otro convexo antihorario. */
const recorta = (p, borde) => borde.reduce((q, a, i) => {
  const b = borde[(i + 1) % borde.length], d = ([x, y]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
  return q.flatMap((m, j) => { const n = q[(j + 1) % q.length], s = d(m), t = d(n), r = s >= 0 ? [m] : []; if (s * t < 0) { const k = s / (s - t); r.push([m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k]) } return r })
}, p)
const area = (p) => p.reduce((s, [u, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + u * b - a * y }, 0) / 2

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(41)
  cetec(f, detalle, r); rectoria(f, detalle, r)
  return f
}

// CETEC: dos prismas iguales y encontrados (uno es el otro girado media vuelta). Medidas ajustadas a cinco fotos y a sus dos plantas.
function cetec(f, detalle, r) {
  const L = lugar(0, 0, 0) // u = este, v = norte
  const A = [[-29.6, -1], [8, -1], [21.4, 25.7], [-5.6, 42]], B = A.map(([u, y]) => [-20.6 - u, y]).reverse()
  // Cada uno son dos cuerpos con una ranura oscura entre ellos, visible en los cantos.
  const dos = (q, n0, n1, n2) => {
    perfil(f, L, q, n0, n1 - 0.18, CL); perfil(f, L, q, n1 + 0.18, n2, CL)
    const c = [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4]
    perfil(f, L, q.map(([u, y]) => [c[0] + (u - c[0]) * 0.975, c[1] + (y - c[1]) * 0.975]), n1 - 0.2, n1 + 0.2, 'sombra')
  }
  dos(A, -54.7, -44.4, -39.2); dos(B, -84.9, -79.7, -69.4)
  // Las piezas de las caras norte se ven desde el norte: su frente es v mayor.
  const cara = (q, v, p, t = 1) => { if (q.length > 2 && Math.abs(area(q)) > 0.05) f.cara((area(q) > 0 ? [...q].reverse() : q).map(([u, y]) => L.at(u, y, v)), p, t) }
  const c = [-13, 22], marco = recorta(B.map(([u, y]) => [c[0] + (u - c[0]) * 0.975, c[1] + (y - c[1]) * 0.975]), [[-60, 16], [20, 16], [20, 60], [-60, 60]])
  if (!detalle) { cara(marco, -69.3, 'vidrio'); cara([[-10, 5], [-10, 32], [-15.6, 22], [-15.6, 5]], -39.1, 'sombra', 2.4); return }
  // Vidrio del prisma sur: paños por piso y dos líneas oscuras en cada entrepiso.
  for (let y = 16; y < 42; y += 4) {
    for (let u = -48; u < 10; u += 3.2) cara(recorta([[u, y], [u + 3.2, y], [u + 3.2, y + 4], [u, y + 4]], marco), -69.3, 'vidrio', 0.85 + 0.35 * Math.floor(r() * 5) / 4)
    for (const d of [0, 0.85]) cara(recorta([[-60, y + d], [20, y + d], [20, y + d + 0.17], [-60, y + d + 0.17]], marco), -69.22, 'sombra')
  }
  perfil(f, L, [[-33.5, 13.6], [0.6, 13.6], [0, 16], [-34.8, 16]], -69.4, -68.7, CL)
  // Celosía del prisma norte: huecos inclinados como el canto, en una franja vertical.
  const pend = 24 / 43, banda = [[-15.6, 3], [-10, 3], [-10, 32.2], [-15.6, 22.1]]
  for (let k = 0; k < 16; k++) for (let j = -2; j < 14; j++) {
    const y = 3.4 + k * 1.85, h = k % 2 ? 0.85 : 1.35, u = -17 + j * 1.75 + ((y - 3.4) * pend) % 1.75
    cara(recorta([[u, y], [u + 1.2, y], [u + 1.2 + h * pend, y + h], [u + h * pend, y + h]], banda), -39.12, 'sombra', 2.2)
  }
  // Cuerpo bajo que une los dos prismas.
  f.prisma(L.pl(-22.4, 3.9, -69.3, -54.8), -1, 10, CL, CL); f.prisma(L.pl(-22.5, 4, -66, -58), 4.5, 8.5, 'vidrio', null)
}

// Rectoría: caja sobre seis columnas con el mural en relieve de Jorge González Camarena al poniente.
function rectoria(f, detalle, r) {
  const q = lugar(-20, 50.25, 90 - 1.1), G = 32.7, H0 = 5, H1 = 12.95 // u de norte a sur, v hacia adentro
  const caja = (u0, u1, v0, v1, y0, y1, p, techo = p) => f.prisma(q.pl(u0 - G / 2, u1 - G / 2, v0, v1), y0, y1, p, techo)
  caja(0, G, 0.4, 5, H0, H1, CL); caja(0.35, G - 0.35, 5, 47.5, H0, H1 - 0.3, CL)
  caja(1.6, G - 1.6, 5.4, 46, -1, H0, 'vidrio', null) // planta baja remetida
  // Marco de piedra del mural.
  for (const [a, b, c, d] of [[0, G, H0, H0 + 0.5], [0, G, H1 - 0.4, H1], [0, 0.5, H0 + 0.5, H1 - 0.4], [G - 0.5, G, H0 + 0.5, H1 - 0.4]]) caja(a, b, 0, 0.4, c, d, CL)
  for (let i = 0; i < 6; i++) torno(f, q.pt(1.4 + i * 5.99 - G / 2, 1.5), [[0.4, -1], [0.4, H0]], detalle ? 10 : 5, 'muro-fondo')
  // Costados y espalda: franjas de ventana entre antepechos claros.
  const lados = [[q.pt(G / 2 - 0.3, 5.2), q.pt(G / 2 - 0.3, 47.5)], [q.pt(G / 2, 47.55), q.pt(-G / 2, 47.55)], [q.pt(0.3 - G / 2, 47.5), q.pt(0.3 - G / 2, 5.2)]]
  for (const [a, b] of lados) for (const [y0, y1] of [[6.2, 7.9], [9.7, 11.4]]) muro(f, a, b, y0, y1, { r, detalle, piso: 4, pano: 3.2, variacion: 0.4 })
  if (detalle) {
    for (const u of [-0.15, G - 0.55]) for (const y of [5, 7.9, 11.4]) caja(u, u + 0.7, 5, 30, y, y + (y < 6 ? 1.2 : y < 9 ? 1.8 : 1.3), CL)
    caja(G - 1.1, G + 0.9, 30.5, 36, -1, 13, 'muro-relieve') // torre de escalera
    // Vestíbulo: entrepiso claro a los lados, montantes y puerta.
    for (const [a, b] of [[0.6, 7.6], [25.4, 32]]) caja(a, b, 4.4, 5.6, 2.5, 3.1, CL)
    for (let u = 1.6; u < 31.5; u += 2.95) caja(u, u + 0.14, 5.25, 5.45, 0, H0, 'sombra')
    for (const u of [7.6, 25]) caja(u, u + 0.7, 4.8, 5.6, 0, H0, CL)
    caja(14.6, 18, 5.15, 5.45, 0, 2.7, 'sombra'); for (const u of [14.75, 16.4]) caja(u, u + 1.45, 5.05, 5.2, 0.05, 2.55, 'vidrio')
    caja(-0.6, G + 0.6, -1.4, 5.4, -1, 0.16, CL) // plataforma de la entrada
    for (const [a, b, c, d] of [[0.35, G - 0.35, 5, 5.35], [0.35, G - 0.35, 47.1, 47.5], [0.35, 0.7, 5, 47.5], [G - 0.7, G - 0.35, 5, 47.5]]) caja(a, b, c, d, H1 - 0.3, H1 + 0.25, CL)
    caja(9, 14, 16, 22, H1 - 0.3, H1 + 0.7, CL); caja(18, 25, 28, 33, H1 - 0.3, H1 + 0.6, CL)
  }
  // Mural: masas principales del relieve, simplificadas. Los puntos se midieron sobre una foto frontal y pasan a metros con su homografía.
  const m = ([x, y]) => { const w = 1 - 0.00017557 * x; return [(0.021978 * x - 0.92307) / w, H0 + (-0.00074244 * x - 0.025571 * y + 8.9042) / w] }
  const pieza = (pts, s, p, t = 1) => {
    let k = pts.map(m).map(([u, y]) => [Math.min(Math.max(u, 0.5), G - 0.5), Math.min(Math.max(y, H0 + 0.5), H1 - 0.4)]); if (area(k) < 0) k = k.reverse()
    const en = ([u, y], v) => q.at(u - G / 2, y, v)
    tapa({ cara: (c) => f.cara(c.map(([u, , z]) => en([u, -z], 0.4 - s)), p, t) }, k.map(([u, y]) => [u, -y]), 0, p)
    if (detalle) k.forEach((a, i) => { const b = k[(i + 1) % k.length]; f.cara([en(a, 0.42), en(b, 0.42), en(b, 0.4 - s), en(a, 0.4 - s)], p, t * 0.72) })
  }
  pieza([[43, 38], [1212, 68], [1212, 313], [43, 347]], 0.04, 'muro-fondo')
  for (const [s, p, t, pts] of MURAL) if (detalle || t === 1) pieza(pts, s, p, t)
}
// [saliente en m, panel, tono, puntos en la foto]
const T = 'muro-relieve', R = 'muro-rojo', Z = 'muro-azul', O = 'muro-ocre'
const MURAL = [
  [0.2, R, 1, [[440, 262], [560, 262], [640, 235], [740, 230], [780, 238], [890, 222], [900, 235], [870, 250], [960, 262], [1060, 266], [1120, 262], [1110, 240], [1190, 232], [1196, 285], [1165, 300], [960, 304], [890, 288], [830, 300], [700, 308], [620, 290], [560, 312], [310, 312], [320, 290], [430, 292]]],
  [0.2, R, 1, [[78, 215], [180, 205], [270, 240], [150, 232], [105, 240], [92, 318], [70, 318]]],
  [0.3, T, 1, [[640, 110], [830, 105], [960, 80], [1195, 88], [1150, 112], [1060, 120], [1190, 150], [1195, 190], [1120, 200], [1000, 215], [940, 232], [850, 228], [715, 228], [680, 235], [600, 268], [540, 262], [430, 250], [330, 240], [270, 235], [235, 185], [130, 190], [105, 180], [108, 130], [230, 130], [212, 95], [215, 65], [320, 62], [325, 100], [300, 130], [340, 170], [420, 175], [430, 140], [480, 135], [430, 70], [470, 75], [500, 98], [580, 100], [600, 125]]],
  [0.36, R, 1, [[90, 60], [200, 62], [235, 100], [230, 160], [195, 145], [170, 100], [95, 108]]],
  [0.36, R, 1, [[325, 68], [390, 64], [388, 85], [420, 95], [400, 115], [420, 140], [385, 135], [378, 165], [352, 165], [350, 110]]],
  [0.28, T, 0.9, [[610, 70], [780, 72], [830, 104], [640, 118]]],
  [0.4, T, 1.12, [[900, 140], [1000, 150], [1010, 215], [900, 225]]], [0.4, T, 0.9, [[955, 80], [1060, 85], [1060, 145], [960, 145]]], [0.4, T, 1.1, [[1120, 115], [1195, 120], [1190, 200], [1095, 195]]],
  [0.34, T, 1.1, [[455, 190], [520, 205], [600, 262], [480, 246]]], [0.36, T, 0.86, [[860, 112], [940, 100], [945, 118], [862, 128]]], [0.36, T, 1.1, [[855, 150], [890, 146], [890, 172], [857, 176]]],
  [0.32, T, 1.05, [[90, 225], [120, 220], [150, 290], [230, 295], [270, 240], [310, 260], [290, 310], [110, 315]]],
  [0.24, 'sombra', 1.6, [[135, 258], [185, 238], [185, 290], [152, 288]]], [0.3, Z, 1, [[190, 235], [215, 235], [215, 294], [185, 290]]],
  [0.3, T, 1, [[315, 243], [430, 250], [442, 300], [320, 300]]], [0.36, CL, 1.45, [[340, 275], [410, 278], [412, 290], [348, 296]]], [0.36, Z, 1, [[355, 243], [405, 245], [400, 262], [360, 262]]],
  [0.36, O, 1, [[470, 145], [500, 155], [520, 185], [560, 200], [600, 190], [590, 150], [590, 140], [645, 145], [625, 165], [610, 200], [570, 212], [520, 198], [490, 165]]],
  [0.36, O, 1, [[725, 220], [745, 195], [740, 180], [765, 180], [785, 160], [805, 180], [830, 180], [828, 200], [845, 222], [810, 222], [785, 200], [760, 222]]],
  ...[[556, 270, 312], [667, 248, 291], [770, 267, 307], [873, 247, 289], [970, 265, 304], [1064, 264, 301]].map(([x, a, b]) => [0.26, Z, 1, [[x, a], [x + 20, a], [x + 20, b], [x, b]]]),
  [0.38, CL, 1.45, [[485, 116], [538, 119], [538, 128], [487, 126]]], [0.38, CL, 1.45, [[452, 84], [464, 90], [462, 108], [454, 100]]],
  [0.46, CL, 1.45, [[895, 185], [1005, 187], [1005, 195], [895, 194]]], [0.46, CL, 1.45, [[904, 164], [914, 164], [918, 216], [906, 216]]], [0.46, CL, 1.45, [[968, 166], [980, 166], [986, 218], [973, 218]]],
  [0.46, CL, 1.45, [[972, 112], [980, 94], [1000, 86], [1020, 94], [1028, 112], [1020, 132], [1000, 142], [980, 132]]], [0.48, T, 0.8, [[984, 112], [1000, 98], [1016, 112], [1000, 128]]], [0.46, CL, 1.45, [[1008, 86], [1062, 113], [1058, 126], [1050, 118], [1008, 95]]], [0.46, CL, 1.45, [[1012, 134], [1052, 118], [1058, 126], [1010, 143]]],
  [0.46, CL, 1.45, [[1122, 116], [1190, 186], [1122, 186]]], [0.48, T, 1, [[1131, 143], [1163, 178], [1131, 178]]],
  [0.36, CL, 1.45, [[978, 248], [1030, 225], [1035, 262]]], [0.36, 'sombra', 1.8, [[1035, 225], [1085, 225], [1080, 262], [1040, 262]]], [0.38, CL, 1.45, [[1085, 262], [1100, 215], [1118, 215], [1105, 245], [1118, 272]]], [0.36, Z, 1, [[1120, 218], [1138, 220], [1132, 250], [1112, 246]]],
]
