// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#7f7c79'], sombra: [1, '#2c2a2d'], 'acero-rojo': [2, '#cf3a2f'], azotea: [3, '#aea89f'], vidrio: [4, '#33424c'], letras: [5, '#c4302a'], piedra: [6, '#bdb5a8'], 'metal-letras': [7, '#c39a45'] }
export const ficha = {
  name: 'Teatro de la Ciudad', center: [-100.30904, 25.66897], height_m: 28, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', estimada: true, quita: [[0, 0, 32], [-12, 32, 13]], vista: { zoom: 18.2, rumbo: 143, inclinacion: 64 } },
}
const LETRAS = { A: '757755', C: '744447', D: '655556', E: '744647', I: '222222', L: '444447', O: '755557', R: '755765', T: '722222', U: '555557', ' ': '000000' }
/** Letrero de bloques sobre un muro: `en(a, y)` da el punto a `a` metros del inicio. */
function letrero(f, en, texto, y, alto, ancho, panel) {
  const p = ancho / (texto.length * 4 - 1), h = alto / 6
  ;[...texto].forEach((l, i) => [...LETRAS[l]].forEach((n, k) => {
    for (let c = 0; c < 3; c++) {
      if (!(+n >> (2 - c) & 1)) continue
      const c0 = c; while (c < 2 && +n >> (1 - c) & 1) c++
      const a = (i * 4 + c0) * p, b = (i * 4 + c + 1) * p, y1 = y + alto - k * h
      f.cara([en(a, y1 - h), en(b, y1 - h), en(b, y1), en(a, y1)], panel)
    }
  }))
}
/** Pretil: borde y cara interior de grosor g; la azotea queda hundida. */
function pretil(f, q, y, hondo, g) {
  const n = q.length, d = q.map(([x, z], i) => { const [a, b] = q[(i + 1) % n], l = Math.hypot(a - x, b - z); return [(b - z) / l, -(a - x) / l] })
  const r = q.map(([x, z], i) => { const a = d[(i + n - 1) % n], b = d[i], k = g / Math.max(0.2, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k] })
  q.forEach((a, i) => {
    const j = (i + 1) % n, b = q[j], [c, e] = [r[i], r[j]]
    f.cara([[a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]]], 'concreto', 1.08)
    f.cara([[e[0], y - hondo, e[1]], [c[0], y - hondo, c[1]], [c[0], y, c[1]], [e[0], y, e[1]]], 'concreto', 0.85)
  })
  tapa(f, r, y - hondo, 'azotea')
}
export function construir(detalle) {
  const f = new Forma(PANELES), k = detalle ? 8 : 3
  // Esquina norponiente en el origen: u corre al sur sobre la fachada de la Macroplaza; v, al oriente sobre la fachada norte.
  const L = lugar(-24.9, 46.8, 101.5), q = (pts) => pts.map(([u, v]) => L.pt(u, v)), TOPE = 14.5, CLARO = 9.1, PISO = 0.9
  const redondo = (u, v, r, a0) => Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + 90 * i / k) * Math.PI / 180; return [u + r * Math.cos(a), v + r * Math.sin(a)] })
  const macizo = (pts, y0, y1, hondo = 0.8) => { const p = q(pts); solido(f, p, y0, y1, 'concreto', null); pretil(f, p, y1, hondo, 0.45) }
  const caja = (u0, u1, v0, v1, y0, y1, panel = 'concreto', techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)

  // Vestíbulo y salas al poniente: la planta baja se remete bajo el frontón; arriba de ella corre el vidrio.
  const vest = q([[25.2, 1.7], [70, 1.7], [70, 34], [25.2, 34]])
  f.prisma(vest, CLARO, TOPE, 'concreto', null); pretil(f, vest, TOPE, 0.8, 0.4)
  caja(28.5, 69, 5, 34, -2, CLARO, 'vidrio', null)
  caja(25.2, 29, 26.5, 31.8, -2, CLARO, 'concreto', null) // machón junto a la entrada
  // Machón curvo de la esquina y trabes de concreto que cierran el pórtico.
  solido(f, q([...redondo(4.6, 4.6, 4.6, 180), [4.6, 4.6]]), -2, TOPE, 'concreto')
  caja(4.6, 70, 0, 1.7, CLARO, TOPE); caja(0, 1.7, 4.6, 34, CLARO, TOPE)
  // Muro bajo con el nombre: punta redonda, sube hasta la cinta de vidrio.
  solido(f, q([...redondo(18, 1.8, 1.6, 180), [70, 0.2], [70, 1.7], [16.4, 1.8 + 1.6]]), -2, 6.8, 'concreto')
  f.cara([L.at(24, 6.8, 0.7), L.at(66, 6.8, 0.7), L.at(66, CLARO, 1.1), L.at(24, CLARO, 1.1)], 'vidrio', 1.9)
  caja(66, 70, 0.2, 34, -2, CLARO); caja(13.8, 16.6, 2.2, 3.6, -1, 2.9)
  letrero(f, (a, y) => L.at(19.6 + a, y, 0.08), 'TEATRO', 2.75, 0.75, 2.9, 'letras'); letrero(f, (a, y) => L.at(19.6 + a, y, 0.08), 'DE LA CIUDAD', 1.75, 0.75, 5.6, 'letras')
  // Panel de la entrada con el nombre en dorado, frente al vidrio oscuro.
  caja(27.2, 28, 17, 21, -1, 7.2)
  for (const [i, t] of ['TEATRO', 'DE LA', 'CIUDAD'].entries()) letrero(f, (a, y) => L.at(27.1, y, 20.5 - a), t, 5 - i * 0.85, 0.65, t.length * 0.5, 'metal-letras')

  // Cuerpo oriente: su esquina entra en curva al pórtico.
  macizo([...redondo(4.2, 35.4, 3.6, 180), [70, 31.8], [70, 59.6], [0.6, 59.6]], -2, TOPE)
  macizo([[9, 36], [36, 36], [36, 53], [9, 53]], TOPE - 1, 18.5); macizo([[30, 53], [69, 53], [69, 59], [30, 59]], TOPE - 1, 18)
  // Sala: cubierta que sube hacia el escenario, con la esquina redonda, y torre del escenario.
  const sala = [...redondo(35, 13, 6, 180), [67, 7], [67, 34], [29, 34]], alto = sala.map(([, v]) => 14.4 + 4 * (v - 7) / 27)
  solido(f, q(sala), TOPE - 1, alto, 'concreto', 'azotea')
  macizo([[36, 33.5], [68.5, 33.5], [68.5, 53.5], [36, 53.5]], TOPE - 1, 28, 1)
  if (detalle) { caja(12, 17, 40, 46, 17.7, 19.6, 'concreto', 'azotea'); caja(24, 28, 42, 47, 17.7, 19.2, 'concreto', 'azotea'); caja(45, 49, 40, 44, 27, 28, 'concreto', 'azotea') }

  // Plataforma con gradas al norte y al poniente, banca y pantalla.
  caja(1, 28.6, 4.6, 32, -1, PISO, 'piedra'); caja(4.6, 25, 1.5, 4.6, -1, PISO, 'piedra')
  for (let i = 0; i < (detalle ? 4 : 2); i++) { const p = detalle ? 1 : 2; caja(-4 - i * 0.45 * p, 1, 6.5 - i * 0.45 * p, 32, -1, PISO - i * 0.22 * p, 'piedra') }
  caja(4, 23, 30.2, 31.8, -1, 1.9); caja(8.5, 14, 31.55, 31.9, 3, 6.2, 'sombra')
  // Armadura tridimensional roja, abierta al cielo.
  const n = detalle ? 8 : 3, m = detalle ? 10 : 4, r = detalle ? 0.085 : 0.16, U = 23.3 / n, V = 29.9 / m, tubo = (a, b, g = r) => f.tubo(a, b, g, 'acero-rojo', 3)
  const s = (i, j) => L.at(1.8 + U * i, 12, 1.8 + V * j), b = (i, j) => L.at(1.8 + U * (i + 0.5), 9.9, 1.8 + V * (j + 0.5))
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (i < n) tubo(s(i, j), s(i + 1, j))
    if (j < m) tubo(s(i, j), s(i, j + 1))
    if (i < n && j < m) {
      if (detalle) for (const [p, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) tubo(s(i + p, j + w), b(i, j), r * 0.8)
      if (i + 1 < n) tubo(b(i, j), b(i + 1, j))
      if (j + 1 < m) tubo(b(i, j), b(i, j + 1))
    }
  }
  tubo(L.at(1.8, 8.6, 31.6), L.at(25.1, 8.6, 31.6), 0.07); tubo(L.at(25, 8.6, 31.7), L.at(25, 8.6, 26.5), 0.07)
  return f
}
