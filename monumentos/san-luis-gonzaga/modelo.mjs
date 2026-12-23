// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, piel, solido, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#8f7467'], 'cantera-clara': [1, '#ddd3c0'], sombra: [2, '#3a302c'], vitral: [3, '#4d5a60'], azotea: [4, '#b3a699'], aplanado: [5, '#c9beb0'], metal: [6, '#8b8f92'], luz: [7, '#e8dcb8'] }
export const ficha = {
  name: 'Templo Expiatorio San Luis Gonzaga', center: [-100.31918, 25.66737], height_m: 32.9, height_source: ESTIMADA,
  visor: { categoria: 'Iglesias', alias: ['San Luis Gonzaga', 'Expiatorio'], estimada: true, quita: [[-6, 5, 12]], vista: { zoom: 18.2, rumbo: 180, inclinacion: 54 } },
}
const E0 = 5.35, N0 = 28.9, G = 190 // centro de la fachada, que mira al norte, hacia el atrio y la calle Hidalgo
const R = Math.PI / 180, en = (u, v) => [E0 + u * Math.cos(G * R) + v * Math.sin(G * R), N0 + v * Math.cos(G * R) - u * Math.sin(G * R)]

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(E0, N0, G), CV = 10.3, n = detalle ? 7 : 2
  // Arco ojival de derecha a izquierda, con el arranque en y y un ancho w.
  const ojiva = (w, y, flecha = 0.87, k = n) => {
    const h = w * flecha, r = (h * h + w * w / 4) / w, t = Math.acos(1 - w / 2 / r), a = []
    for (let i = 0; i <= k; i++) { const b = t * i / k; a.push([w / 2 - r + r * Math.cos(b), y + r * Math.sin(b)]) }
    for (let i = k - 1; i >= 0; i--) a.push([-a[i][0], a[i][1]])
    return a
  }
  const contorno = (w, y0, y1, flecha, k) => { const a = ojiva(w, y1 - w * (flecha ?? 0.87), flecha, k); return [[w / 2, y0], ...a, [-w / 2, y0]] }
  const hoja = (K, pts, v, p, tinte) => f.cara(pts.map(([u, y]) => K.at(u, y, v)), p, tinte)
  // Moldura alrededor de un vano: cara de frente y canto exterior.
  const moldura = (K, w, y0, y1, g, v, p = 'cantera-clara', fondo = 0.25, k = n) => {
    const a = contorno(w, y0, y1, 0.87, k), b = contorno(w + 2 * g, y0, y1 + g * 1.25, 0.87, k)
    for (let i = 0; i + 1 < a.length; i++) {
      const [A, B, C, D] = [a[i], b[i], b[i + 1], a[i + 1]]
      f.cara([K.at(...A, v), K.at(...B, v), K.at(...C, v), K.at(...D, v)], p)
      f.cara([K.at(...B, v), K.at(...B, v + fondo), K.at(...C, v + fondo), K.at(...C, v)], p, 0.92)
    }
  }
  // Muro con un hueco ojival que se ve de lado a lado.
  const calado = (K, m, y0, y1, w, a, b, v) => {
    const c = contorno(w, a, b, 0.87, 4), q = (u, y, d = v) => K.at(u, y, d)
    f.cara([q(-m, y0), q(m, y0), q(m, a), q(-m, a)], 'cantera')
    f.cara([q(-m, a), q(-w / 2, a), q(-w / 2, y1), q(-m, y1)], 'cantera'); f.cara([q(w / 2, a), q(m, a), q(m, y1), q(w / 2, y1)], 'cantera')
    for (let i = 1; i + 2 < c.length; i++) f.cara([q(...c[i]), q(c[i][0], y1), q(c[i + 1][0], y1), q(...c[i + 1])], 'cantera')
    for (let i = 0; i + 1 < c.length; i++) f.cara([q(...c[i]), q(...c[i + 1]), q(...c[i + 1], v + 0.5), q(...c[i], v + 0.5)], 'cantera', 0.7)
    f.cara([q(-w / 2, a), q(w / 2, a), q(w / 2, a, v + 0.5), q(-w / 2, a, v + 0.5)], 'cantera-clara')
  }
  const oct = (u, v, m, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, r = m / Math.cos(Math.PI / 8); const [x, z] = L.pt(u + r * Math.cos(a), v + r * Math.sin(a)); return [x, y, z] })
  const cuerpo = (u, v, tramos, p) => piel(f, tramos.map(([m, y]) => oct(u, v, m, y)), p)
  const anillo = (u, v, m, y, h = 0.5, s = 0.28) => cuerpo(u, v, detalle ? [[m, y - 0.25], [m + s, y], [m + s, y + h], [m - 0.1, y + h + 0.12]] : [[m + s, y], [m + s, y + h], [m - 0.1, y + h]], 'cantera-clara')
  const cono = (u, v, r, y0, y1, p, l = 4) => torno(f, L.pt(u, v), [[r, y0], [0, y1]], l, p, Math.PI / 4)

  // Cuerpo circular con pretil curvo.
  const c = L.pt(0, CV), l = detalle ? 40 : 16, RC = 8.7
  torno(f, c, [[RC + 0.15, -1], [RC + 0.15, 0.7], [RC, 0.75], [RC, 14.1]], l, 'cantera')
  torno(f, c, [[RC - 0.1, 14.1], [RC + 0.18, 14.1], [RC + 0.18, 14.4], [RC - 0.4, 14.4]], l, 'cantera-clara')
  torno(f, c, [[RC, 12.75], [RC + 0.3, 13], [RC + 0.3, 13.35], [RC, 13.45]], l, 'cantera-clara')
  torno(f, c, [[RC, 5.1], [RC + 0.22, 5.2], [RC + 0.22, 5.5], [RC, 5.6]], l, 'cantera-clara')
  f.cara(Array.from({ length: l }, (_, i) => { const a = i / l * 2 * Math.PI; return [c[0] + (RC - 0.4) * Math.cos(a), 13.9, c[1] - (RC - 0.4) * Math.sin(a)] }), 'azotea')
  // Tambor y cúpula ochavados, con nervios claros y medallones.
  const D = 5.25
  cuerpo(0, CV, [[D, 13.9], [D, 18.7]], 'cantera'); anillo(0, CV, D, 18.7, 0.75, 0.35)
  const gajo = Array.from({ length: (detalle ? 8 : 4) + 1 }, (_, i) => { const t = i / (detalle ? 8 : 4) * 1.33; return [5.15 * Math.cos(t) ** 0.92, 19.5 + 6.75 * Math.sin(t)] })
  cuerpo(0, CV, gajo, 'cantera')
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4, k = 1 / Math.cos(Math.PI / 8), q = ([m, y], d, s) => { const [x, z] = L.pt((m * k + d) * Math.cos(a) - s * Math.sin(a), CV + (m * k + d) * Math.sin(a) + s * Math.cos(a)); return [x, y + d * 0.4, z] }
    for (let j = 0; j + 1 < gajo.length; j++) f.cara([q(gajo[j], 0.1, -0.17), q(gajo[j], 0.1, 0.17), q(gajo[j + 1], 0.1, 0.17), q(gajo[j + 1], 0.1, -0.17)], 'cantera-clara')
    const K = lugar(...en(0, CV), G + i * 45)
    hoja(K, contorno(2, 14.6, 17.7), -D - 0.05, 'vitral'); moldura(K, 2, 14.4, 17.7, 0.36, -D - 0.16, 'cantera-clara', 0.25, detalle ? 5 : 2)
    if (!detalle) continue
    const [r0, y0] = [4.35, 22.65], [r1, y1] = [3.45, 24.1], aro = (w, h, t) => { const x = w * Math.cos(t), y = h * Math.sin(t); return K.at(x, (y0 + y1) / 2 + y * 0.85, -(r0 + r1) / 2 - 0.12 + y * 0.53) }
    for (let j = 0; j < 12; j++) { const [s, t] = [j, j + 1].map((x) => x / 6 * Math.PI), w = (x) => 0.85 + (x % 3 ? 0 : 0.18); f.cara([aro(0.48, 0.44, s), aro(w(j), w(j) * 0.9, s), aro(w(j + 1), w(j + 1) * 0.9, t), aro(0.48, 0.44, t)], 'cantera-clara') }
  }
  // Linterna con ocho ventanitas, corona de gabletes y cruz.
  anillo(0, CV, 1.25, 26, 0.35, 0.15); cuerpo(0, CV, [[1, 26.3], [1, 28.4]], 'cantera-clara'); cuerpo(0, CV, [[1.05, 28.4], [0, 29.9]], 'cantera')
  if (detalle) for (let i = 0; i < 8; i++) { const K = lugar(...en(0, CV), G + i * 45); hoja(K, contorno(0.5, 26.6, 28.1, 0.87, 3), -1.04, 'vitral'); hoja(K, [[-0.42, 28.3], [0.42, 28.3], [0, 29.2]], -1.08, 'cantera-clara') }
  const cruz = (r) => { f.tubo(L.at(0, 29.7, CV), L.at(0, 32.9, CV), r, 'metal', 4); f.tubo(L.at(-0.65, 32, CV), L.at(0.65, 32, CV), r, 'metal', 4) }; cruz(0.09)

  // Cuatro torres ochavadas de tres tramos, con vanos abiertos, gabletes, pináculos y aguja.
  for (const [u, v] of [[-7.45, 2.6], [7.45, 2.6], [-7.45, 17.8], [7.45, 17.8]]) {
    const tr = [[2.25, -1, 5.3], [2.2, 5.3, 13], [2.08, 13, 18]], frente = v < CV
    tr.forEach(([m, y0, y1], j) => {
      if (!detalle || j === 0) cuerpo(u, v, [[m, y0], [m, y1]], 'cantera')
      else for (let i = 0; i < 8; i++) {
        const K = lugar(...en(u, v), G + i * 45), s = m * Math.tan(Math.PI / 8), [a, b] = j === 1 ? [5.75, 11.3] : [13.75, 17.1]
        if (i % 2 === 0) { calado(K, s, y0, y1, 1.02, a, b, -m); moldura(K, 1.02, b - 1.5, b, 0.24, -m - 0.1, 'cantera-clara', 0.25, 4) }
        else { f.cara([K.at(-s, y0, -m), K.at(s, y0, -m), K.at(s, y1, -m), K.at(-s, y1, -m)], 'cantera'); f.cara([K.at(s, y0, 0.5 - m), K.at(-s, y0, 0.5 - m), K.at(-s, y1, 0.5 - m), K.at(s, y1, 0.5 - m)], 'cantera', 0.6) }
      }
      anillo(u, v, m, y1 - 0.15)
      if (j && detalle) f.cara(oct(u, v, m, y0 + 0.4), 'azotea')
      if (!detalle && j) for (let i = 0; i < 8; i += 2) hoja(lugar(...en(u, v), G + i * 45), contorno(1.1, j === 1 ? 5.8 : 13.8, j === 1 ? 11.3 : 17.1), -m - 0.05, 'sombra')
    })
    if (detalle) { anillo(u, v, 2.08, 14.4, 0.12, 0.1); for (const g of [0, 90, 270]) { const K = lugar(...en(u, v), G + (frente ? 0 : 180) + g); hoja(K, contorno(1.15, 0, 3.6), -2.3, 'sombra'); moldura(K, 1.15, 0, 3.6, 0.32, -2.42, 'cantera-clara', 0.25, 4) } }
    cuerpo(u, v, [[2, 18.2], [2, 19.3]], 'cantera'); anillo(u, v, 2, 19.2, 0.25, 0.2)
    cuerpo(u, v, [[1.95, 19.4], [1.72, 20.4], [0.2, 26.7]], 'cantera'); cono(u, v, 0.24, 26.3, 27.7, 'cantera-clara')
    for (let i = 0; i < 8; i += 2) {
      const K = lugar(...en(u, v), G + i * 45), s = 0.86, v0 = -2.02
      hoja(K, [[-s, 19.4], [s, 19.4], [s, 20.7], [0, 23.2], [-s, 20.7]], v0, 'cantera')
      for (const [a, b] of [[[s, 19.4], [s, 20.7]], [[s, 20.7], [0, 23.2]], [[0, 23.2], [-s, 20.7]], [[-s, 20.7], [-s, 19.4]]]) f.cara([K.at(...a, v0), K.at(...a, v0 + 1.4), K.at(...b, v0 + 1.4), K.at(...b, v0)], 'cantera', 0.9)
      if (!detalle) continue
      f.cara(Array.from({ length: 14 }, (_, j) => K.at(0.62 * Math.cos(j / 7 * Math.PI), 20.4 + 0.62 * Math.sin(j / 7 * Math.PI), v0 - 0.08)), 'cantera-clara')
      for (let j = 0; j < 7; j++) { const t = j / 6 * 2 * Math.PI, r = j === 6 ? 0 : 0.36; f.cara(Array.from({ length: 6 }, (_, k) => K.at(r * Math.cos(t) + 0.12 * Math.cos(k / 3 * Math.PI), 20.4 + r * Math.sin(t) + 0.12 * Math.sin(k / 3 * Math.PI), v0 - 0.1)), 'cantera', 0.85) }
      hoja(K, [[-0.36, 21.35], [0.36, 21.35], [0, 22.4]], v0 - 0.08, 'cantera-clara')
    }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, k = 2.08 / Math.cos(Math.PI / 8); if (detalle) torno(f, L.pt(u + k * Math.cos(a), v + k * Math.sin(a)), [[0.24, 19.3], [0.24, 20], [0, 22.1]], 4, 'cantera-clara', Math.PI / 4); if (detalle && i % 2 === 0) cono(u + 1.95 * Math.cos(i * Math.PI / 4), v + 1.95 * Math.sin(i * Math.PI / 4), 0.13, 23, 24.2, 'cantera-clara') }
  }

  // Portada: arco abocinado entre dos jambas, y arriba el ventanal con tracería.
  f.prisma(L.pl(-2.95, 2.95, 0.7, 4), -1, 7.05, 'cantera'); f.prisma(L.pl(-3.05, 3.05, 0.6, 4), 7.05, 7.25, 'cantera-clara')
  for (let i = 0; i < 3; i++) { const g = 0.12 * i, v = 0.62 - 0.16 * (2 - i); moldura(L, 2.75 + 0.5 * (2 - i), 0, 6.1 + 0.32 * (2 - i), 0.26, v + g, 'cantera-clara', 0.5) }
  hoja(L, contorno(2.8, 0, 6.15), 0.66, 'sombra')
  if (detalle) {
    hoja(L, [[-1.25, 0], [-0.6, 0], [-0.6, 2.6], [-1.25, 2.6]], 0.62, 'vitral'); hoja(L, [[0.6, 0], [1.25, 0], [1.25, 2.6], [0.6, 2.6]], 0.62, 'vitral'); hoja(L, [[-1.3, 2.7], [1.3, 2.7], [1.3, 3.5], [-1.3, 3.5]], 0.62, 'vitral')
    for (const s of [-1, 1]) for (const d of [-0.17, 0.17]) { f.prisma(L.pl(s * 2.72 + d - 0.15, s * 2.72 + d + 0.15, 0.35, 0.8), -1, 6.4, d * s > 0 ? 'cantera' : 'cantera-clara'); cono(s * 2.72 + d, 0.58, 0.21, 6.4, 7.5, 'cantera-clara') }
  }
  for (let i = 0; i < 3; i++) f.prisma(L.pl(-4.2 - 0.35 * i, 4.2 + 0.35 * i, -0.5 - 0.35 * i, 1.5), -1, 0.45 - 0.15 * i, 'cantera-clara')
  const vw = 1.3, V = (w, y0, y1) => contorno(w, y0, y1)
  f.prisma(L.pl(-2.35, 2.35, vw + 0.1, 4), 7.1, 7.6, 'cantera-clara'); hoja(L, V(3.9, 7.6, 12.55), vw, 'vitral'); moldura(L, 3.9, 7.3, 12.55, 0.33, vw - 0.22, 'cantera-clara', 0.9)
  if (detalle) {
    const v = vw - 0.12; for (let i = 1; i < 6; i++) { const u = -1.95 + i * 0.65; hoja(L, [[u - 0.09, 7.5], [u + 0.09, 7.5], [u + 0.09, 9.9], [u - 0.09, 9.9]], v, 'cantera-clara') }
    // Tracería: paño claro calado por rosetas.
    const o = ojiva(3.9, 12.55 - 3.9 * 0.87, 0.87, 8).filter(([, y]) => y > 9.9); hoja(L, [[1.93, 9.75], ...o, [-1.93, 9.75]], v, 'cantera-clara')
    const flor = (u, y, r, k) => { for (let i = 0; i < k; i++) { const t = (i + 0.5) / k * 2 * Math.PI; f.cara(Array.from({ length: 6 }, (_, j) => L.at(u + r * Math.cos(t) + r * 0.34 * Math.cos(j / 3 * Math.PI), y + r * Math.sin(t) + r * 0.34 * Math.sin(j / 3 * Math.PI), v - 0.04)), 'vitral') } }
    flor(0, 11.35, 0.52, 6); flor(0, 11.35, 0.17, 3); flor(-1.02, 10.45, 0.27, 5); flor(1.02, 10.45, 0.27, 5)
    for (let i = 0; i < 6; i++) hoja(L, contorno(0.42, 9.6, 10.02, 0.87, 3).map(([u, y]) => [u - 1.625 + i * 0.65, y]), v - 0.04, 'vitral')
    // Ventanas chicas junto a las torres, faroles de la entrada.
    for (const s of [-1, 1]) { const a = s * 34, K = lugar(...en(0, CV), G + a); hoja(K, contorno(0.75, 5.8, 8.6), -RC - 0.04, 'sombra'); moldura(K, 0.75, 7.4, 8.6, 0.24, -RC - 0.16); f.tubo(L.at(s * 3.7, 0, -0.9), L.at(s * 3.7, 3.3, -0.9), 0.07, 'sombra', 5); torno(f, L.pt(s * 3.7, -0.9), [[0.1, 3.3], [0.2, 3.7], [0.05, 4]], 6, 'luz') }
  }

  // Anexos de atrás y del costado poniente: volúmenes sencillos, sin fotos de su aspecto.
  const pret = (q, h) => { solido(f, q, -1, h, 'aplanado', 'azotea') }
  const atras = P([[-15, -26.5], [5.3, -30.5], [11.6, 9.4], [-8.2, 12.9]]); pret(atras, 14.3)
  const lado = P([[-19.5, -49.2], [-7.7, 9.9], [-16.2, 11.4], [-27.7, -47.3]]); pret(lado, 11)
  return f
}
