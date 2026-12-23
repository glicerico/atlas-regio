// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, solido, tapa } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#ddd6c9'], sombra: [1, '#4a4a48'], azotea: [2, '#a3a39d'], 'azotea-gris': [3, '#87908f'], vidrio: [4, '#5f7a80'], 'vidrio-claro': [5, '#9db8ba'], acero: [6, '#3d4246'], 'azotea-verde': [7, '#5f7f45'] }
export const ficha = {
  name: 'Museo del Noreste', center: [-100.30668, 25.67081], height_m: 20.5, height_source: ESTIMADA,
  visor: { categoria: 'Museos y cultura', alias: ['MUNE', '3 Museos'], estimada: true, quita: [[0, 0, 20]], vista: { zoom: 17.9, rumbo: 140, inclinacion: 62 } },
}

// Origen en la esquina norponiente: u hacia el oriente, v hacia el norte (el edificio queda en v negativa).
const L = lugar(-18.6, 24.8, 3.67), H = 16.5, PB = 4.4
const planta = (q) => q.map(([u, v]) => L.pt(u, v))
const HILADAS = [1.3, 2.9, 3.7, 5.2, 6.1, 7.6, 8.3, 9.9, 10.6, 12.2, 13.5, 14.2, 15.4]

export function construir(detalle) {
  const f = new Forma(PANELES)
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)
  /** Hiladas en sombra que marcan las franjas de cantera de los muros. */
  const hiladas = (q, y0, y1) => {
    if (!detalle) return
    q.forEach(([a, c], i) => {
      const [b, d] = q[(i + 1) % q.length], l = Math.hypot(b - a, d - c); if (l < 3) return
      const [x, z] = [(d - c) / l * 0.04, -(b - a) / l * 0.04]
      for (const y of HILADAS) if (y > y0 && y < y1) f.cara([L.at(a + x, y, c + z), L.at(b + x, y, d + z), L.at(b + x, y + 0.13, d + z), L.at(a + x, y + 0.13, c + z)], 'cantera', 0.55)
    })
  }

  // Cuerpo principal: esquina norponiente volada, hendidura en V al norte y nivel de azotea corrido.
  const cola = [[4.5, -24.5], [4.5, -34.1], [20.4, -34.1], [20.4, -31.5], [43.3, -31.4], [43.4, -9.7], [41.5, -9.7], [41.5, 0], [17, 0], [15.5, -7.2], [14.8, -7.7]]
  const alto = [[0, 0], [0, -22], ...cola, [13, 0]], bajo = [[1.9, -1.9], [1.9, -21], ...cola, [13, -1.9]]
  solido(f, planta(alto), PB, H, 'cantera', 'azotea'); hiladas(alto, PB, H)
  f.prisma(planta(bajo), -1, PB, 'cantera', null); hiladas(cola, 0, PB)
  f.cara([...planta([[0, 0], [0, -22], [4.5, -24.5], [13, -10], [13, 0]])].reverse().map(([x, z]) => [x, PB, z]), 'cantera', 0.6)
  for (const [a, b] of [[[1.8, -1.8], [1.8, -21]], [[13, -1.8], [1.8, -1.8]]]) f.cara([L.at(a[0], 0, a[1]), L.at(b[0], 0, b[1]), L.at(b[0], PB, b[1]), L.at(a[0], PB, a[1])], 'vidrio')
  if (detalle) for (let i = 0; i <= 8; i++) caja(1.68, 1.8, -2 - i * 2.3, -1.88 - i * 2.3, 0, PB, 'acero')

  // Cuerpo sur, con jardín hundido en la azotea.
  const sur = [[0, -34.1], [0, -52.6], [29.2, -52.7], [29.1, -43.7], [31.7, -43.7], [31.7, -34.2]]
  f.prisma(planta(sur), -1, H, 'cantera', null); hiladas(sur, 0, H)
  tapa(f, planta([[0, -34.1], [0, -47], [29.1, -47], [29.1, -43.7], [31.7, -43.7], [31.7, -34.2]]), H, 'azotea')
  caja(0.6, 28.6, -52.1, -47, 12, H - 2.6, 'azotea-verde')
  f.cara([L.at(28.6, H - 2.6, -47), L.at(0.6, H - 2.6, -47), L.at(0.6, H, -47), L.at(28.6, H, -47)].reverse(), 'vidrio')
  for (const [a, b, c, d] of [[0, 29.2, -52.7, -52.1], [0, 0.6, -52.1, -47], [28.6, 29.2, -52.1, -47]]) caja(a, b, c, d, H - 2.7, H + 0.02, 'cantera')
  caja(20, 22.2, -52.85, -52.6, 6, 8.2, 'sombra')
  // Fondo del paso entre los dos cuerpos.
  caja(20.4, 24, -34.1, -31.5, -1, 8, 'sombra')

  // Torre nororiente separada por una rendija.
  const torre = [[45, 0], [45, -8.1], [51.6, -6.6], [51.6, 0]]
  f.prisma(planta(torre), -1, H, 'cantera', null); hiladas(torre, 0, H)
  const aro = (q, y0, y1, g) => { const c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), dentro = q.map(([u, v]) => { const l = Math.hypot(u - c[0], v - c[1]); return [u - (u - c[0]) / l * g, v - (v - c[1]) / l * g] })
    q.forEach((a, i) => { const j = (i + 1) % q.length; f.prisma(planta([a, q[j], dentro[j], dentro[i]]), y0, y1, 'cantera') }); return dentro }
  tapa(f, planta(aro(torre, H - 2, H, 0.6)), H - 2, 'acero')
  if (detalle) { caja(46.6, 48.4, -3, -1.4, H - 2, H - 0.7, 'azotea'); caja(46.4, 48.2, -6.4, -4.2, H - 2, H - 0.6, 'azotea'); caja(49, 50.6, -5, -3, H - 2, H - 0.9, 'vidrio-claro') }
  caja(41.5, 45, -9.7, -0.8, -1, 7.5, 'vidrio', 'azotea-gris')
  // Acceso de vidrio con marco de cantera sobre Diego de Montemayor.
  caja(44.6, 51, -15.2, -8.4, -1, 3.9, 'vidrio', 'vidrio-claro'); caja(50.6, 51.5, -15.6, -8, 3.2, 4.4, 'cantera'); for (const v of [-15.6, -8.6]) caja(50.6, 51.5, v, v + 0.6, -1, 3.2, 'cantera')
  caja(43.3, 45.6, -26, -15.6, -1, 1, 'cantera'); caja(43.3, 44.5, -29, -15.6, -1, 2, 'cantera')

  // Azotea: pretiles, tragaluz en L de la esquina, terraza ranurada y casetas de vidrio.
  const pretil = (a, b, g = 0.45, h = 1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * g, z = (b[0] - a[0]) / l * g; f.prisma(planta([a, b, [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]), H - 0.1, H + h, 'cantera') }
  const D = [[41.5, -8.6], [25.9, -13.3], [25.9, -31.4], [43.3, -31.4], [43.4, -9.7]]
  tapa(f, planta(D), H + 0.12, 'azotea-gris'); D.forEach((a, i) => pretil(a, D[(i + 1) % 5]))
  for (const [a, b] of [[[0, 0], [0, -22]], [[41.5, 0], [17, 0]], [[13, 0], [0, 0]], [[13, -9.4], [13, 0]], [[3, -9.4], [13, -9.4]]].slice(0, detalle ? 5 : 3)) pretil(a, b, 0.7, 0.45)
  caja(0.7, 12.4, -3, -0.7, H - 0.1, H + 0.15, 'vidrio-claro'); caja(0.7, 3, -9.4, -3, H - 0.1, H + 0.15, 'vidrio-claro')
  caja(0.7, 3, -22, -9.4, H - 0.1, H + 0.3, 'cantera')
  if (detalle) {
    for (const [u, v0, v1] of [[40.2, -26, -12], [38.9, -19.5, -17.5], [37.2, -24, -15.5], [36.3, -29.5, -26], [34.6, -19.5, -14.6], [33.8, -28, -23.4], [32, -21, -15], [30.8, -29, -22.5], [29.5, -20.4, -14.6], [28.3, -28.6, -24], [27.3, -20.5, -15.2]]) caja(u, u + 0.42, v0, v1, H, H + 0.17, 'sombra')
    for (const [u, v] of [[4.8, -4.6], [8.4, -4.6], [8.4, -7.6]]) caja(u, u + 2.4, v - 1, v + 1, H - 0.1, H + 0.4, 'vidrio-claro')
    f.tubo(L.at(17.2, H + 1.25, -0.5), L.at(41.3, H + 1.25, -0.5), 0.05, 'acero', 4); for (let i = 0; i <= 12; i++) f.tubo(L.at(17.2 + i * 2, H, -0.5), L.at(17.2 + i * 2, H + 1.25, -0.5), 0.04, 'acero', 3)
  }
  for (const [a, b, c, d] of [[36.8, 41.2, -6.6, -1.2], [6.4, 10.6, -27.4, -22]]) {
    caja(a, b, c, d, H, 20.2, 'vidrio', null); caja(a - 0.15, b + 0.15, c - 0.15, d + 0.15, 20.2, 20.5, 'azotea-gris')
  }

  // Puente cubierto sobre el canal hacia el Museo de Historia Mexicana.
  const [p, q, V0, V1] = [19.9, 22.9, -0.2, 27.6]
  caja(p - 0.1, q + 0.1, V0, V1, 3.5, 3.95, 'acero'); caja(p + 0.12, q - 0.12, V0, V1, 3.95, 6.7, 'vidrio-claro'); caja(p - 0.15, q + 0.15, V0, V1, 6.7, 7.05, 'acero', 'cantera')
  if (detalle) for (const u of [p, q]) for (let i = 0; i < 10; i++) {
    const a = 0.1 + i * 2.72, b = a + 2.72; f.tubo(L.at(u, 3.9, a), L.at(u, 6.75, a), 0.07, 'acero', 4); f.tubo(L.at(u, i % 2 ? 6.7 : 3.95, a), L.at(u, i % 2 ? 3.95 : 6.7, b), 0.06, 'acero', 4)
  }
  return f
}
