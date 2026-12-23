// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, perfil, piel, solido, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#a0886b'], 'cantera-clara': [1, '#b49c7c'], 'cantera-labrada': [2, '#8a7255'], metal: [3, '#3b3b36'], piedra: [4, '#dcd8cc'], 'aplanado-jardin': [5, '#875040'] }
export const ficha = {
  name: 'Monumento a Benito Juárez', center: [-100.30905, 25.672006], height_m: 16.2, height_source: ESTIMADA,
  visor: { categoria: 'Puentes y espacio público', estimada: true, quita: [[0, 0, 7]], vista: { zoom: 18.5, rumbo: 325, inclinacion: 66 } },
}
export function construir(detalle) {
  const f = new Forma(PANELES), G = 8.6, L = lugar(0, 0, G), n = detalle ? 20 : 10
  const caja = (q, u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(q.pl(u0, u1, v0, v1), y0, y1, p, t)
  const cuadro = (r, y0, y1, p, t) => caja(L, -r, r, -r, r, y0, y1, p, t)
  // Jardinera de esquinas cortadas con guarnición de cantera.
  const jardin = (r, c) => [[-r, -r + c], [-r + c, -r], [r - c, -r], [r, -r + c], [r, r - c], [r - c, r], [-r + c, r], [-r, r - c]].map(([u, v]) => L.pt(u, v))
  solido(f, jardin(8.8, 2.4), -0.6, 0.35, 'cantera-clara'); f.prisma(jardin(8.45, 2.25), 0.3, 0.42, 'aplanado-jardin')
  // Basamento escalonado y cuatro machones en diagonal, cada uno con su león.
  cuadro(3.1, -0.6, 0.75); cuadro(2.75, 0.75, 1.2, 'cantera-clara'); cuadro(2.4, 1.2, 2.45); cuadro(2.6, 2.45, 2.75, 'cantera-clara')
  for (let k = 0; k < 4; k++) {
    const D = lugar(0, 0, G + 45 + 90 * k)
    caja(D, -1.25, 1.25, -5.2, -2, -0.6, 0.75); caja(D, -1.1, 1.1, -5.02, -2, 0.75, 1.05, 'cantera-clara'); caja(D, -0.92, 0.92, -4.8, -2, 1.05, 2.2)
    caja(D, -1.02, 1.02, -4.92, -2, 2.2, 2.36, 'cantera-clara'); caja(D, -1.15, 1.15, -5.08, -2, 2.36, 2.6, 'cantera-clara'); caja(D, -0.72, 0.72, -4.75, -2.5, 2.6, 2.88)
    leon(D, -4.35, 2.88)
  }
  // Pedestal con placas de mármol.
  cuadro(2.1, 2.75, 3.05, 'cantera-clara'); cuadro(1.85, 3.05, 3.35); cuadro(1.55, 3.35, 4.75); cuadro(1.7, 4.75, 4.88, 'cantera-clara'); cuadro(1.92, 4.88, 5.1, 'cantera-clara')
  for (let k = 0; k < 4; k++) { const Q = lugar(0, 0, G + 90 * k); f.cara([Q.at(-1.05, 3.65, -1.59), Q.at(1.05, 3.65, -1.59), Q.at(1.05, 4.4, -1.59), Q.at(-1.05, 4.4, -1.59)], 'piedra') }
  // Columna: basa, dos bandas labradas, fuste y ábaco cuadrado.
  const c = L.pt(0, 0)
  torno(f, c, [[1.42, 5.1], [1.48, 5.25], [1.4, 5.42], [1.18, 5.5], [1.24, 5.62], [1.05, 5.75]], n, 'cantera-clara')
  torno(f, c, [[1.08, 5.75], [1.1, 6.65], [0.94, 6.75]], n, 'cantera-labrada'); torno(f, c, [[0.93, 6.7], [0.85, 9.5]], n, 'cantera')
  torno(f, c, [[0.85, 9.5], [0.93, 9.6], [0.95, 10.55], [0.88, 10.65]], n, 'cantera-labrada'); torno(f, c, [[0.9, 10.6], [1, 10.75], [0.98, 10.85], [1.2, 11.05]], n, 'cantera-clara')
  cuadro(1.38, 11.05, 11.32, 'cantera-clara')
  if (detalle) for (let k = 0; k < 16; k++) { // hojarasca en relieve de las dos bandas
    const a = k / 16 * 2 * Math.PI, b = a + 0.2
    for (const [r, y0, y1] of [[1.14, 5.85, 6.55], [0.99, 9.7, 10.45]]) {
      const q = (t, s, y) => [c[0] + s * Math.cos(t), y, c[1] - s * Math.sin(t)], m = (y0 + y1) / 2 + (k % 2 ? 0.12 : -0.12), p = q((a + b) / 2, r + 0.06, m)
      for (const [i, j] of [[q(a, r - 0.06, m), q((a + b) / 2, r - 0.06, y0)], [q((a + b) / 2, r - 0.06, y0), q(b, r - 0.06, m)], [q(b, r - 0.06, m), q((a + b) / 2, r - 0.06, y1)], [q((a + b) / 2, r - 0.06, y1), q(a, r - 0.06, m)]]) f.cara([i, j, p], 'cantera-clara')
    }
    if (k > 5 && k < 11) continue
    if (k % 4 === 0) f.tubo([c[0] + 0.92 * Math.cos(a), 9.6, c[1] - 0.92 * Math.sin(a)], [c[0] + 0.9 * Math.cos(a), 8.4, c[1] - 0.9 * Math.sin(a)], 0.13, 'cantera-labrada', 5) // colgantes
  }
  // Juárez de pie, de levita, mira a la explanada (sur); la bandera en su diestra.
  caja(L, -0.75, 0.75, -0.7, 0.9, 11.32, 11.45, 'metal')
  const lados = detalle ? 10 : 6, anillo = (y, a, b, u = 0, v = 0) => Array.from({ length: lados }, (_, i) => { const t = i / lados * 2 * Math.PI; return L.at(u + a * Math.cos(t), y, v - b * Math.sin(t)).map((x) => x) })
  const cuerpo = (...r) => piel(f, r.map((x) => anillo(...x)).map((r) => [...r]), 'metal')
  for (const s of [-1, 1]) { f.tubo(L.at(s * 0.2, 11.45, s * -0.1), L.at(s * 0.17, 12.6, 0), 0.16, 'metal', 6); caja(L, s * 0.2 - 0.13, s * 0.2 + 0.13, -0.42, 0.1, 11.45, 11.6, 'metal') }
  cuerpo([12.05, 0.5, 0.4, 0, 0.05], [12.7, 0.42, 0.32, 0, 0.02], [13.15, 0.36, 0.28], [13.75, 0.47, 0.31], [14.05, 0.46, 0.27], [14.2, 0.2, 0.18], [14.32, 0.13, 0.13], [14.42, 0.19, 0.2, 0, -0.03], [14.66, 0.23, 0.25, 0, -0.03], [14.86, 0.17, 0.2, 0, -0.02], [14.95, 0.02, 0.02])
  f.tubo(L.at(-0.42, 13.95, 0), L.at(-0.75, 13.45, -0.1), 0.13, 'metal', 6); f.tubo(L.at(-0.75, 13.45, -0.1), L.at(-1.12, 13.75, -0.2), 0.11, 'metal', 6)
  f.tubo(L.at(0.44, 13.95, 0), L.at(0.6, 13.25, -0.02), 0.13, 'metal', 6); f.tubo(L.at(0.6, 13.25, -0.02), L.at(0.38, 13.1, -0.45), 0.11, 'metal', 6); caja(L, 0.12, 0.45, -0.56, -0.44, 12.8, 13.2, 'metal')
  // Asta inclinada con la bandera recogida.
  const pie = [-0.72, 11.45, -0.3], tip = [-1.42, 16.2, -0.12], en = (t, d = 0) => L.at(pie[0] + (tip[0] - pie[0]) * t + d, pie[1] + (tip[1] - pie[1]) * t, pie[2] + (tip[2] - pie[2]) * t)
  f.tubo(en(0), en(1), 0.045, 'metal', 5)
  const tela = (...r) => piel(f, r.map(([t, ancho, d]) => Array.from({ length: lados }, (_, i) => { const k = i / lados * 2 * Math.PI, w = 1 + 0.18 * Math.cos(3 * k), q = en(t, d); return [q[0] + ancho * w * Math.cos(k), q[1], q[2] - ancho * 0.6 * w * Math.sin(k)] })), 'metal')
  tela([0.1, 0.02, -0.1], [0.11, 0.24, -0.12], [0.2, 0.3, -0.1], [0.36, 0.2, -0.06], [0.52, 0.08, 0]); tela([0.55, 0.06, 0], [0.6, 0.25, -0.04], [0.68, 0.26, -0.05], [0.82, 0.15, -0.03], [0.95, 0.04, 0])
  // Águila a sus pies, con el ala levantada.
  perfil(f, { at: (x, y, w) => L.at(w, y, x) }, [[0.25, 11.45], [1.05, 11.45], [1.2, 12.1], [0.95, 13], [0.6, 12.5]], 0.35, 0.75, 'metal')
  torno(f, L.pt(0.75, 0.75), [[0.3, 11.32], [0.42, 11.6], [0.3, 11.95], [0, 12.1]], 6, 'metal')

  /** León de bronce echado, con la cabeza en alto y hacia afuera. */
  function leon(D, v, y) {
    const l = detalle ? 7 : 5, t = (a, b, r) => f.tubo(D.at(...a), D.at(...b), r, 'metal', l)
    caja(D, -0.6, 0.6, v - 0.3, v + 1.75, y, y + 0.1, 'metal')
    t([0, y + 0.42, v + 1.55], [0, y + 0.62, v + 0.35], 0.33) // lomo
    torno(f, D.pt(0, v + 0.18), [[0.3, y + 0.3], [0.44, y + 0.65], [0.46, y + 0.95], [0.34, y + 1.25], [0, y + 1.38]], l + 1, 'metal') // melena
    t([0, y + 0.98, v + 0.05], [0, y + 0.88, v - 0.42], 0.19) // hocico
    f.cara([D.at(-0.19, y + 0.88, v - 0.42), D.at(0, y + 0.69, v - 0.42), D.at(0.19, y + 0.88, v - 0.42), D.at(0, y + 1.07, v - 0.42)], 'metal')
    for (const s of [-1, 1]) { t([s * 0.27, y + 0.6, v + 0.25], [s * 0.3, y + 0.1, v - 0.1], 0.13); t([s * 0.3, y + 0.35, v + 1.5], [s * 0.38, y + 0.14, v + 0.95], 0.18) }
    if (detalle) t([0.25, y + 0.3, v + 1.75], [0.5, y + 0.16, v + 1.1], 0.06)
  }
  return f
}
