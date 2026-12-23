// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, cinta, lugar, perfil, torno } from '../piezas.mjs'

export const PANELES = { aplanado: [0, '#ece2cd'], teja: [1, '#bd6a47'], 'teja-oscura': [2, '#a05c42'], cantera: [3, '#d6cab0'], ventana: [4, '#46545a'], madera: [5, '#4f3426'], oxido: [6, '#9b5c38'], vidrio: [7, '#2f5668'] }
export const ficha = {
  name: 'Museo La Milarca', center: [-100.3272, 25.64424], height_m: 16, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['La Milarca'], estimada: true, quita: [[-20, 2, 19], [4, 2, 21], [17, 3, 17]], vista: { zoom: 18.3, rumbo: -56, inclinacion: 60 } },
}

const L = lugar(0, 0, 0)
/** Techo de teja sobre un alero convexo [[e, n]...] hacia una cumbrera de uno o dos puntos [e, n]. */
function techo(f, planta, y0, y1, cumbre, teja, vuelo = 0.7, muro) {
  const c = [0, 1].map((k) => planta.reduce((s, p) => s + p[k], 0) / planta.length), n = planta.length
  const al = planta.map((p) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + Math.sign(p[0] - c[0]) * vuelo * (n === 4 ? 1 : Math.abs(p[0] - c[0]) / l), p[1] + Math.sign(p[1] - c[1]) * vuelo * (n === 4 ? 1 : Math.abs(p[1] - c[1]) / l)] })
  const q = ([e, m], y) => L.at(e, y, m), cerca = (p, r) => cumbre.reduce((a, b) => (Math.hypot(a[0] - r[0], a[1] - r[1]) <= Math.hypot(b[0] - r[0], b[1] - r[1]) ? a : b))
  for (let i = 0; i < n; i++) {
    const a = al[i], b = al[(i + 1) % n], ca = cerca(0, a), cb = cerca(0, b), hastial = muro?.includes(i)
    f.cara([q(a, y0 - 0.28), q(b, y0 - 0.28), q(b, y0), q(a, y0)], 'oxido')
    if (hastial) { const [pa, pb] = [planta[i], planta[(i + 1) % n]]; f.cara([q(pa, y0 - 0.3), q(pb, y0 - 0.3), q(ca, y1 - 0.15)], 'aplanado'); continue }
    f.cara(ca === cb ? [q(a, y0), q(b, y0), q(ca, y1)] : [q(a, y0), q(b, y0), q(cb, y1), q(ca, y1)], teja)
  }
  f.cara(al.map((p) => q(p, y0 - 0.28)).reverse(), 'madera', 0.9)
}
const caja = (e0, e1, n0, n1) => [[e0, n0], [e1, n0], [e1, n1], [e0, n1]]
const muros = (f, planta, y, y0 = -1) => f.prisma(P(planta), y0, y, 'aplanado', null)
/** Ventana remetida a la vista: marco delgado y vidrio sobre el muro que mira hacia -v de W. */
function ventana(f, W, u, y0, an, al, marco = 'madera', partes = 1) {
  f.cara([W.at(u - an / 2 - 0.12, y0 - 0.12, -0.04), W.at(u + an / 2 + 0.12, y0 - 0.12, -0.04), W.at(u + an / 2 + 0.12, y0 + al + 0.12, -0.04), W.at(u - an / 2 - 0.12, y0 + al + 0.12, -0.04)], marco)
  for (let i = 0; i < partes; i++) { const a = u - an / 2 + an * i / partes + 0.05, b = u - an / 2 + an * (i + 1) / partes - 0.05; f.cara([W.at(a, y0, -0.09), W.at(b, y0, -0.09), W.at(b, y0 + al, -0.09), W.at(a, y0 + al, -0.09)], 'ventana') }
}
/** Curva de arco apuntado de claro w, de la derecha a la izquierda; `g` la engruesa hacia afuera. */
const ojiva = (u, w, y, g = 0, n = 6) => {
  const r = w + g, tope = Math.acos(w / 2 / r), d = Array.from({ length: n + 1 }, (_, i) => { const a = tope * i / n; return [u - w / 2 + r * Math.cos(a), y + r * Math.sin(a)] })
  return [...d, ...d.slice(0, -1).reverse().map(([x, z]) => [2 * u - x, z])]
}
/** Ventanal gótico: vidrio, marco de piedra, parteluces y tracería. */
function gotico(f, W, u, y0, w, alto, detalle, { v = 0, libre = false, grueso = 0.4 } = {}) {
  const ys = y0 + alto - w * 0.866, n = detalle ? 6 : 3, dentro = ojiva(u, w, ys, 0, n), fuera = ojiva(u, w, ys, grueso, n), [a, b] = libre ? [v - 0.45, v + 0.45] : [v - 0.3, v]
  if (!libre) f.cara([[u - w / 2, y0], [u + w / 2, y0], ...dentro].map(([x, y]) => W.at(x, y, v - 0.05)), 'ventana')
  cinta(f, W, dentro, fuera, a, b, 'cantera')
  for (const s of [-1, 1]) perfil(f, W, [[u + s * w / 2, y0], [u + s * (w / 2 + grueso), y0], [u + s * (w / 2 + grueso), ys], [u + s * w / 2, ys]].map((p) => p), a, b, 'cantera')
  const m = libre ? 3 : 5, z = libre ? [v - 0.12, v + 0.12] : [v - 0.2, v - 0.06], g = 0.07
  for (let i = 1; i < m; i++) { const x = u - w / 2 + w * i / m; perfil(f, W, [[x - g, y0], [x + g, y0], [x + g, ys + 0.1], [x - g, ys + 0.1]], ...z, 'cantera') }
  if (!detalle) return
  const p = w / m; for (let i = 0; i < m; i++) { const x = u - w / 2 + p * (i + 0.5); cinta(f, W, ojiva(x, p - 0.14, ys, 0, 2), ojiva(x, p - 0.14, ys, 0.14, 2), ...z, 'cantera') }
  const aro = (x, y, r) => { const c = (k) => Array.from({ length: 9 }, (_, i) => [x + k * Math.cos(i * Math.PI / 4), y + k * Math.sin(i * Math.PI / 4)]); cinta(f, W, c(r), c(r + 0.13), ...z, 'cantera') }
  aro(u, ys + w * 0.5, w * 0.13); aro(u - w * 0.2, ys + w * 0.29, w * 0.1); aro(u + w * 0.2, ys + w * 0.29, w * 0.1); if (!libre) aro(u, ys + w * 0.23, w * 0.07)
}
const octagono = (e, n, r) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [e + r * Math.cos(a), n + r * Math.sin(a)] })
/** Plano de muro de la cara i de una planta, con u desde su centro. */
function pared(planta, i) {
  const a = planta[i], b = planta[(i + 1) % planta.length]
  return lugar((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)
}
const bajante = (f, [e, n], y) => { const [x, z] = P([[e, n]])[0]; f.tubo([x, 0, z], [x, y, z], 0.09, 'oxido', 4); f.caja(x, z, 0.4, 0.4, y - 1.6, y - 1.1, 'oxido') }

export function construir(detalle) {
  const f = new Forma(PANELES)
  // Nave mayor con remate poligonal al oriente.
  const nave = [[-5.5, -1], [22.5, -1], [28.4, 3], [28.4, 11], [22.5, 15], [-5.5, 15]], cN = [[-5.5, 7], [20.5, 7]]
  muros(f, nave, 10.9)
  {
    const al = [[-6, -1.8], [22.8, -1.8], [29.2, 2.6], [29.2, 11.4], [22.8, 15.8], [-6, 15.8]], q = ([e, n], y) => L.at(e, y, n), w = [-6, 7], o = [21, 7], Y = 14.7, y = 10.9
    al.forEach((a, i) => { const b = al[(i + 1) % 6]; f.cara([q(a, y - 0.28), q(b, y - 0.28), q(b, y), q(a, y)], 'oxido') })
    f.cara([q(al[0], y), q(al[1], y), q(o, Y), q(w, Y)], 'teja'); f.cara([q(al[4], y), q(al[5], y), q(w, Y), q(o, Y)], 'teja')
    for (const i of [1, 2, 3]) f.cara([q(al[i], y), q(al[i + 1], y), q(o, Y)], 'teja')
    f.cara([q([-5.5, 15], y - 0.3), q([-5.5, -1], y - 0.3), q([-5.5, 7], Y - 0.1)], 'aplanado'); f.cara(al.map((p) => q(p, y - 0.28)).reverse(), 'madera', 0.9)
    f.cara([q(al[5], y - 0.28), q(al[0], y - 0.28), q(al[0], y), q(w, Y), q(al[5], y)], 'aplanado')
  }
  const chimenea = (e, n, a, b, y0, y1, zoclo) => {
    if (zoclo) for (let i = 0; i < (detalle ? 4 : 1); i++) f.prisma(P(caja(e - a / 2, e + a / 2, n - b / 2 - 1.1 + i * 0.3, n + b / 2 + 1.1 - i * 0.3)), y0 + i * 0.45, y0 + (i + 1) * 0.45, 'aplanado')
    f.prisma(P(caja(e - a / 2, e + a / 2, n - b / 2, n + b / 2)), y0, y1 - 0.6, 'aplanado')
    f.prisma(P(caja(e - a / 2 - 0.25, e + a / 2 + 0.25, n - b / 2 - 0.25, n + b / 2 + 0.25)), y1 - 0.7, y1 - 0.4, 'aplanado'); f.prisma(P(caja(e - a / 2, e + a / 2, n - b / 2, n + b / 2)), y1 - 0.4, y1, 'aplanado')
  }
  chimenea(27.4, 7, 1.5, 2.6, 10.9, 15.4, true); chimenea(-5, 7, 1.2, 1.2, 13.5, 16, false)
  ventana(f, pared(nave, 1), -0.6, 5.8, 2.6, 3.4, 'oxido', 2)
  const surN = pared(nave, 0), norteN = pared(nave, 4) // u crece hacia el oriente en el sur y hacia el poniente en el norte
  gotico(f, surN, -4.3, 5, 3, 5, false, { grueso: 0.3 }); for (const u of [-12.4, -11.2]) ventana(f, surN, u, 7.8, 0.7, 1.8, 'aplanado')
  gotico(f, norteN, 1.5, 2.2, 4, 7, detalle); for (const u of [-9.5, -8.4, 10.5, 11.6]) ventana(f, norteN, u, 7.8, 0.7, 1.8, 'aplanado')
  if (detalle) for (const u of [-13, -6.5, 6.5, 13]) f.prisma([norteN.pt(u - 0.5, -0.8), norteN.pt(u + 0.5, -0.8), norteN.pt(u + 0.5, 0), norteN.pt(u - 0.5, 0)], -1, [9, 9, 10.4, 10.4], 'aplanado')
  // Cuerpo que sale de la nave junto a la entrada, con techo de un agua.
  const saliente = caja(16, 21.4, -5, -1), ys = [7.7, 7.7, 10.4, 10.4]
  f.prisma(P(saliente), -1, ys, 'aplanado', null)
  f.cara(P(caja(15.6, 21.9, -5.7, -1)).map(([x, z], i) => [x, ys[i] + 0.1, z]), 'teja')
  { const [a, b, c, d] = P(caja(15.6, 21.9, -5.7, -1)); for (const [p, q, y, w] of [[a, b, 7.8, 7.8], [b, c, 7.8, 10.5], [d, a, 10.5, 7.8]]) f.cara([[p[0], y - 0.28, p[1]], [q[0], w - 0.28, q[1]], [q[0], w, q[1]], [p[0], y, p[1]]], 'oxido') }
  ventana(f, pared(saliente, 0), -0.4, 5, 1.3, 1.5, 'oxido'); ventana(f, pared(saliente, 0), -0.4, 1.2, 1.3, 1.5, 'oxido')
  // Vestíbulo con el gran ventanal gótico, entre la torre y la nave.
  const vest = caja(9.8, 16, -14, -1)
  muros(f, vest, 8.3); techo(f, vest, 8.3, 10.6, [[12.9, -14], [12.9, -0.5]], 'teja', 0.6, [2])
  gotico(f, pared(vest, 1), -0.6, 0.7, 4.2, 6.9, detalle)
  // Torre octagonal de la entrada.
  const torre = octagono(12.6, -14.4, 4.8)
  muros(f, torre, 9); techo(f, torre, 9, 13.2, [[12.6, -14.4]], 'teja', 0.9)
  for (const i of [3, 4, 5, 6, 7]) for (const u of i % 2 ? [-0.8, 0, 0.8] : [-0.42, 0.42]) ventana(f, pared(torre, i), u, 7, 0.6, 1.4, 'madera')
  // Caras del octágono: 5 mira al sur y 6 al sureste, donde está la puerta.
  const S = pared(torre, 5), E = pared(torre, 6)
  ventana(f, S, 0.4, 1, 1.3, 1.9, 'oxido')
  f.prisma([E.pt(-1.7, -1.5), E.pt(1.7, -1.5), E.pt(1.7, 0), E.pt(-1.7, 0)], -1, 3.1, 'aplanado')
  f.cara([E.at(-1.1, 0, -1.56), E.at(1.1, 0, -1.56), E.at(1.1, 2.9, -1.56), E.at(-1.1, 2.9, -1.56)], 'madera')
  if (detalle) for (const u of [-0.55, 0.55]) for (const y of [0.4, 1.6]) f.cara([E.at(u - 0.35, y, -1.6), E.at(u + 0.35, y, -1.6), E.at(u + 0.35, y + 0.95, -1.6), E.at(u - 0.35, y + 0.95, -1.6)], 'madera', 1.5)
  { const [a, b, c, d] = [E.at(-2.4, 3.2, -2.5), E.at(2.4, 3.2, -2.5), E.at(2.4, 3.2, 0), E.at(-2.4, 3.2, 0)], [g, h] = [E.at(-1.2, 4.7, 0), E.at(1.2, 4.7, 0)]; f.cara([a, b, h, g], 'teja'); f.cara([b, c, h], 'teja'); f.cara([d, a, g], 'teja'); f.cara([d, c, b, a], 'madera'); f.cara([E.at(-2.4, 2.95, -2.5), E.at(2.4, 2.95, -2.5), b, a], 'oxido') }
  // Crujía baja del sur y galería que cierra el patio pequeño.
  const baja = caja(-6, 10.5, -16, -10.8), galeria = caja(-5.5, -0.8, -10.8, -1)
  muros(f, baja, 3.8); techo(f, baja, 3.8, 5.7, [[-4, -13.4], [10, -13.4]], 'teja', 0.6)
  muros(f, galeria, 6.4); techo(f, galeria, 6.4, 8.2, [[-3.1, -10.8], [-3.1, -0.5]], 'teja', 0.6, [2])
  for (const u of [-6, -3, 0, 3, 5.6]) ventana(f, pared(baja, 0), u, 0.9, 1.2, 1.7, 'oxido')
  // Pabellones del poniente alrededor del patio de entrada.
  const sp = caja(-29, -9.5, -16.4, -6), po = caja(-34, -24.4, -1.6, 12.4)
  muros(f, sp, 7); techo(f, sp, 7, 10, [[-23.5, -11.2], [-15, -11.2]], 'teja-oscura', 0.8)
  muros(f, po, 7); techo(f, po, 7, 9.8, [[-29.2, 3.6], [-29.2, 7.4]], 'teja-oscura', 0.8)
  for (let i = 0; i < 5; i++) { ventana(f, pared(sp, 0), -7.6 + i * 3.8, 4.5, 0.8, 1.6, 'madera'); if (detalle && i < 4) { const W = pared(sp, 0), u = -5.7 + i * 3.8; f.prisma([W.pt(u - 0.3, -0.3), W.pt(u + 0.3, -0.3), W.pt(u + 0.3, 0), W.pt(u - 0.3, 0)], -1, 6.7, 'aplanado') } }
  ventana(f, pared(sp, 1), 0, 4.4, 1.4, 1.6, 'madera', 2)
  { const W = pared(po, 1); ventana(f, W, 2.6, 4.6, 1.3, 1.5, 'oxido'); ventana(f, W, 2.6, 1, 1.5, 1.8, 'oxido'); f.cara([W.at(-1.9, 0, -0.1), W.at(0.1, 0, -0.1), W.at(0.1, 3, -0.1), W.at(-1.9, 3, -0.1)], 'madera')
    f.cara([W.at(-3, 3.4, -1.6), W.at(4.4, 3.4, -1.6), W.at(4.4, 4.2, 0), W.at(-3, 4.2, 0)], 'teja'); f.cara([W.at(-3, 3.2, -1.6), W.at(4.4, 3.2, -1.6), W.at(4.4, 3.4, -1.6), W.at(-3, 3.4, -1.6)], 'oxido'); f.cara([W.at(-3, 3.2, 0), W.at(4.4, 3.2, 0), W.at(4.4, 3.2, -1.6), W.at(-3, 3.2, -1.6)], 'madera') }
  // Torre octagonal del norte y su liga con la nave.
  const norte = octagono(-11.4, 17.2, 4.5), liga = caja(-10.5, -5.4, 9.5, 14.8)
  muros(f, liga, 4.6); techo(f, liga, 4.6, 6.3, [[-9, 12.1], [-6, 12.1]], 'teja-oscura', 0.5)
  muros(f, norte, 7.4); techo(f, norte, 7.4, 11, [[-11.4, 17.2]], 'teja-oscura', 0.9)
  for (let i = 0; i < 5; i++) for (const u of [-0.42, 0.42]) ventana(f, pared(norte, i), u, 5.6, 0.6, 1.1, 'madera')
  gotico(f, pared(norte, 0), 0, 0.7, 1.9, 3.7, false, { grueso: 0.25 })
  // Cuerpos bajos de servicio al poniente, vistos en la foto aérea.
  f.prisma(P(caja(-45, -34, 0, 11.4)), -1, 3, 'aplanado', 'cantera'); f.prisma(P(caja(-42, -30, -8, -3.2)), -1, 3, 'aplanado', 'cantera')
  if (detalle) for (const [e, n, a, b] of [[-42.5, 8, 2.4, 3], [-39, 8.4, 2, 2.4], [-41, 3, 4, 2], [-36.6, 4, 1.8, 4]]) f.prisma(P(caja(e - a / 2, e + a / 2, n - b / 2, n + b / 2)), 3, 4.5, 'cantera')
  // Patio, estanque y arco gótico exento.
  f.prisma(P(caja(-24.4, -5.5, -6, 9.5)), -1, 0.12, 'cantera'); f.prisma(P(caja(-22.5, -8, 9.5, 24)), -1, 0.12, 'cantera')
  for (const [a, b, c, d] of [[1.6, 2.8, 20, 37], [10.2, 11.4, 20, 37], [2.8, 10.2, 35.8, 37], [2.8, 10.2, 20, 21]]) f.prisma(P(caja(a, b, c, d)), -1, 0.35, 'cantera')
  f.prisma(P(caja(2.8, 10.2, 21, 35.8)), -1, 0.2, 'vidrio')
  const A = lugar(6.5, 36.4, 0)
  f.prisma([A.pt(-2.6, -0.6), A.pt(2.6, -0.6), A.pt(2.6, 0.6), A.pt(-2.6, 0.6)], -1, 0.8, 'cantera'); gotico(f, A, 0, 0.8, 3.1, 5.8, detalle, { libre: true, grueso: 0.75 })
  if (detalle) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) f.prisma([A.pt(s * 2.45 - 0.35, -0.5), A.pt(s * 2.45 + 0.35, -0.5), A.pt(s * 2.45 + 0.35, 0.5), A.pt(s * 2.45 - 0.35, 0.5)], 0.9 + i * 1.05, 1.45 + i * 1.05, 'cantera')
    for (const [p, y] of [[[22.7, -1.35], 10.6], [[28.7, 2.8], 10.6], [[15.8, -5.2], 7.4], [[17.2, -12.4], 8.7], [[9.3, -16.8], 3.5], [[-29.2, -16.7], 6.7], [[-9.2, -16.7], 6.7]]) bajante(f, p, y)
    // Escultura en el jardín: vela de acero con dos discos.
    const [x, z] = P([[27, 26.5]])[0], q = (s, t) => [x + s * 1.15 * Math.sin(Math.PI * t), 0.9 + 5.4 * t, z]
    torno(f, [x, z], [[3, -0.5], [3, 0.5], [0, 0.5]], 14, 'cantera'); f.tubo([x, 0.5, z], [x, 6.3, z], 0.12, 'madera', 4)
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) f.tubo(q(s, i / 7), q(s, (i + 1) / 7), 0.07, 'madera', 4)
    // Tres mujeres caminando, en el patio.
    for (const [e, n] of [[-17.2, 3.6], [-16.5, 4.3], [-15.8, 4]]) torno(f, P([[e, n]])[0], [[0.34, 0.12], [0.3, 0.9], [0.2, 1.25], [0.24, 1.5], [0.1, 1.65], [0.13, 1.8], [0, 1.95]], 6, 'madera')
  }
  return f
}
