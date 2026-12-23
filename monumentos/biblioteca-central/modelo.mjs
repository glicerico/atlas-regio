// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, figura, lugar, piel, solido, tapa, vano } from '../piezas.mjs'

export const PANELES = { concreto: [0, '#b7ada0'], piedra: [1, '#d3d6d2'], azotea: [2, '#aaa59b'], ventana: [3, '#3e4b55'], vidrio: [4, '#28323a'], sombra: [5, '#57504a'], metal: [6, '#5a5b5c'], blanco: [7, '#e9e6de'] }
export const ficha = {
  name: 'Biblioteca Central Fray Servando Teresa de Mier', center: [-100.30889, 25.66998], height_m: 45, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['Biblioteca Central del Estado', 'Biblioteca Fray Servando'], estimada: true, quita: [[0.2, -0.1, 8], [-2.5, -19, 4]], vista: { zoom: 17.7, rumbo: 128, inclinacion: 66 } },
}
const BAJO = 39, ALTO = 45, BASE = 8.6, PISO = 3.2

/** Volumen con pretil: la azotea queda hundida `h` metros detrás de un borde de `g`. Planta [[x, z]...] antihoraria. */
function conPretil(f, planta, y0, y1, panel, h = 0.9, g = 0.35, techo = 'azotea') {
  f.prisma(planta, y0, y1, panel, null)
  const n = planta.length, dentro = planta.map((p, i) => {
    const a = planta[(i + n - 1) % n], b = planta[(i + 1) % n], u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / l, (r[1] - q[1]) / l] }
    const d = u(a, p), e = u(p, b), m = [d[1] + e[1], -d[0] - e[0]], k = g / (1 + d[0] * e[0] + d[1] * e[1])
    return [p[0] + m[0] * k, p[1] + m[1] * k]
  }), aro = (q, y) => q.map(([x, z]) => [x, y, z])
  piel(f, [aro(planta, y1), aro(dentro, y1), aro(dentro, y1 - h)], panel); tapa(f, dentro, y1 - h, techo)
}

export function construir(detalle) {
  // u hacia el oriente, v hacia el norte, con el giro del edificio. La fachada con la entrada da al poniente, a la Macroplaza.
  const f = new Forma(PANELES), L = lugar(0.2, 0, 9.4), T = lugar(2, -0.4, 9.4), R = (pts, X = L) => pts.map(([u, v]) => X.pt(u, v))
  const cuerpo = (pts, y0, y1, panel, X = L) => (detalle ? conPretil(f, R(pts, X), y0, y1, panel) : solido(f, R(pts, X), y0, y1, panel, 'azotea'))

  // Basamento de dos pisos; la entrada es un hueco triangular bajo un gran dintel.
  const W = -19.4, E = 19.4, S = -17, N = 17, F = 12, r = 3.3, H = 5.5
  f.prisma(R([[W, S], [E, S], [E, N], [W + r, N], [W + r, F], [W, F], [W, F - 1], [W + 3, F - 6], [W + 0.7, -5.4], [W, -5.4]]), -2, H, 'piedra', null)
  cuerpo([[W, S], [E, S], [E, N], [W + r, N], [W + r, F], [W, F]], H, BASE, 'piedra')
  tapa(f, R([[W, F - 1], [W + 3, F - 6], [W + 0.7, -5.4], [W, -5.4]].reverse()).reverse(), H - 0.01, 'piedra', 0.75)
  f.cara([L.at(W, H, F - 1), L.at(W, H, -5.4), L.at(W + 0.7, H, -5.4), L.at(W + 3, H, F - 6)], 'piedra', 0.7)
  const g0 = L.pt(W + 3, F - 6), g1 = L.pt(W + 0.7, -5.4), lg = Math.hypot(g1[0] - g0[0], g1[1] - g0[1])
  vano(f, g0, g1, lg / 2, 0, lg - 0.1, H - 0.05, 'vidrio', { s: 0.12 })
  // Muro del escudo, apenas adelantado y quebrado.
  solido(f, R([[W + 0.2, S + 0.2], [W + 0.2, -5.4], [W - 0.5, -5.4], [W - 1.1, -12.5], [W, S]].reverse()), -2, H + 0.3, 'piedra')
  // Puerta norponiente con marquesina.
  const p0 = L.pt(W + r, N), p1 = L.pt(W + r, F)
  vano(f, p0, p1, 2.6, 0, 4.2, 3, 'vidrio'); f.prisma(L.pl(W + r - 1.3, W + r, F + 0.1, N - 0.2), 3.1, 3.35, 'metal')
  if (detalle) {
    const e0 = L.pt(W - 0.5, -5.4), e1 = L.pt(W - 1.1, -12.5)
    vano(f, e0, e1, 4, 1.7, 1.7, 2.6, 'metal'); vano(f, e0, e1, 4, 2.1, 1.1, 1.7, 'blanco', { s: 0.2 })
    // Letrero, puertas y barandal de la rampa.
    const j0 = L.pt(W, F - 1), j1 = L.pt(W + 3, F - 6); let t = 0.75
    for (const a of [0.42, 0.2, 0.42, 0.4, 0.2, 0.46, 0.4, 0.36, 0.42, 0.42]) { vano(f, j0, j1, t + a / 2, 2.9, a, 0.56, 'metal', { s: 0.2 }); t += a + 0.1 }
    vano(f, j0, j1, 2.7, 2.5, 3.8, 0.22, 'metal', { s: 0.2 })
    vano(f, g0, g1, 1.8, 0, 3, 2.5, 'metal', { s: 0.2 }); for (const q of [1.1, 2.5]) vano(f, g0, g1, q, 0.05, 1.2, 2.3, 'ventana', { s: 0.26 })
    f.prisma(L.pl(W - 2.6, W - 2.5, -4.5, 6.5), 0.15, 1.05, 'metal'); f.prisma(L.pl(W - 2.6, W - 0.6, 6.4, 6.5), 0.15, 1.05, 'metal')
    for (const [u, v, a, b, h] of [[10, -13, 5, 3, 1.5], [15, -8, 2.5, 2.5, 1.2], [-15.5, 6, 2, 3, 1.3], [-11, 12.6, 4, 2.4, 1.2]]) f.prisma(L.pl(u - a / 2, u + a / 2, v - b / 2, v + b / 2), BASE - 0.9, BASE - 0.9 + h, 'metal', 'azotea')
  }
  // Fray Servando, en mármol, junto a la esquina surponiente.
  const x = L.pt(W - 2.2, S - 1.4)
  f.caja(...x, 1.5, 1.5, -1, 1.9, 'piedra', 0.16); f.caja(...x, 0.9, 0.9, 1.9, 2.2, 'blanco', 0.16); figura(f, x, 2.2, 2, 'blanco', Math.PI + 0.16)

  // Torre: dos placas a 45 grados, la del norponiente más alta, con remates ortogonales. Planta simétrica respecto al centro.
  const media = [[-15.4, -0.4], [-15.4, -6.9], [-10, -6.9]], n = [[-12.8, -0.4], [2, 14.4], [2, 16.2], [10, 16.2], [10, 6.9]], op = (q) => q.map(([u, v]) => [-u, -v])
  cuerpo([...media, ...n.slice().reverse()], BASE - 0.9, ALTO, 'concreto', T)
  cuerpo([...op(media), ...op(n).reverse()], BASE - 0.9, BAJO, 'concreto', T)
  // Franjas corridas de ventanas remetidas: 7 al norponiente y 5 al suroriente.
  const franjas = (k, pisos, y) => {
    const a = [2 * k, 14.4 * k], b = [-12.8 * k, -0.4 * k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [d[1], -d[0]]
    const q = (t, s) => [a[0] + d[0] * t + o[0] * s, a[1] + d[1] * t + o[1] * s], at = (t, h, s) => T.at(q(t, s)[0], h, q(t, s)[1])
    const A = 0.25, B = l - 0.25, G = 0.7
    for (let i = 0; i < pisos; i++) {
      const y1 = y - i * PISO, y0 = y1 - 1.4
      f.cara([at(A, y0, 0.04), at(B, y0, 0.04), at(B, y1, 0.04), at(A, y1, 0.04)], 'ventana')
      if (!detalle) continue
      // Antepecho volado: la ventana queda en sombra.
      const z = y1 - PISO, w = i === pisos - 1 ? y0 - 1.8 : z
      f.cara([at(A, w, G), at(B, w, G), at(B, y0, G), at(A, y0, G)], 'concreto')
      f.cara([at(A, y0, G), at(B, y0, G), at(B, y0, 0), at(A, y0, 0)], 'concreto'); f.cara([at(A, w, 0), at(B, w, 0), at(B, w, G), at(A, w, G)], 'sombra')
      f.cara([at(A, w, 0), at(A, w, G), at(A, y0, G), at(A, y0, 0)], 'concreto'); f.cara([at(B, w, G), at(B, w, 0), at(B, y0, 0), at(B, y0, G)], 'concreto')
      for (let t = A + 2.4; t < B - 1; t += 2.4) f.cara([at(t - 0.06, y0, 0.08), at(t + 0.06, y0, 0.08), at(t + 0.06, y1, 0.08), at(t - 0.06, y1, 0.08)], 'sombra')
    }
    if (detalle) {
      const y0 = y, y1 = k > 0 ? ALTO : BAJO // El paño alto sale lo mismo que los antepechos.
      f.cara([at(A, y0, G), at(B, y0, G), at(B, y1, G), at(A, y1, G)], 'concreto'); f.cara([at(A, y0, 0), at(B, y0, 0), at(B, y0, G), at(A, y0, G)], 'sombra')
      f.cara([at(A, y1, G), at(B, y1, G), at(B, y1, 0), at(A, y1, 0)], 'concreto')
      f.cara([at(A, y0, 0), at(A, y0, G), at(A, y1, G), at(A, y1, 0)], 'concreto'); f.cara([at(B, y0, G), at(B, y0, 0), at(B, y1, 0), at(B, y1, G)], 'concreto')
    }
  }
  franjas(1, 7, 39.2); franjas(-1, 5, 32.8)
  // Ranura vertical entre las dos placas y ventanas chicas del remate oriente.
  vano(f, T.pt(-15.4, -6.9), T.pt(-10, -6.9), 5.05, BASE - 0.8, 0.6, 26, 'vidrio')
  for (let i = 0; i < 5; i++) vano(f, T.pt(15.4, 6.9), T.pt(10, 6.9), 1.9, 33.2 - i * 3.3, 1.2, 1.2, 'ventana')
  if (detalle) {
    for (const [u, v, a, b, y, h] of [[-9, -2.5, 4, 3, ALTO, 0.8], [6, 11.5, 5, 4, ALTO, 0.8], [2, 6, 3, 2.4, ALTO, 0.6], [9, 1, 4, 3, BAJO, 0.8], [-5, -12, 4, 3.4, BAJO, 0.8]]) f.prisma(T.pl(u - a / 2, u + a / 2, v - b / 2, v + b / 2), y - 0.95, y - 0.9 + h, 'metal', 'azotea')
  }
  return f
}
