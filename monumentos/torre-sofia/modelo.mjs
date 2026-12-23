// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { P, solido, tapa } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#7fa5c0'], 'vidrio-claro': [1, '#a3c1d3'], blanco: [2, '#e9e4d9'], azotea: [3, '#bdb9ae'], sombra: [4, '#4d6373'], piedra: [5, '#b99f7c'], 'muro-verde': [6, '#8c9a6c'], pasto: [7, '#93a873'] }
export const ficha = {
  name: 'Torre Sofía', center: [-100.35341, 25.64799], height_m: 158,
  height_source: 'https://www.skyscrapercenter.com/building/torre-sofia/25617',
  visor: { categoria: 'Torres', alias: ['Sofia'], lista: false, iluminado: false, quita: [[0, 0, 26], [-30, 7, 12]], vista: { zoom: 16.7, rumbo: 250, inclinacion: 70 } },
}
// Planta de Pelli: cada fachada tiene una mitad que se comba hacia afuera y otra hacia adentro, con un quiebre al centro.
// Se dibuja la mitad (fachadas sur y oriente); la otra es la misma girada 180 grados. [este, norte], de poniente a oriente y de sur a norte.
const LOSA = [[-16.4, -27.4], [-8.5, -26.6], [-0.6, -24.6], [0.4, -27.2], [7, -26.5], [14.6, -28.8], [15.7, -15], [14.3, -0.6], [16.8, 0.4], [15.8, 13]]
const VIDRIO = [[-14.9, -25], [-8, -24.8], [-0.4, -23.4], [0.4, -25.4], [7, -25.2], [13.1, -26.8], [13.6, -14], [12.6, -0.4], [15, 0.4], [14.5, 13]]
const doble = (m) => [...m, ...m.map(([e, n]) => [-e, -n])].map(([e, n]) => [e, n - 0.8])
// Remate: [punto, altura] a lo largo de las mismas dos fachadas; baja en onda de la esquina suroriente al quiebre y vuelve a subir.
const ONDA = [[-14.9, -25, 155.4], [-11.5, -24.9, 154.1], [-7, -24.7, 153.7], [-0.4, -23.4, 154.6], [0.4, -25.4, 155.4], [4, -25.1, 156.9], [8.5, -25.4, 157.8], [13.1, -26.8, 158], [13.55, -20.5, 157.7], [13.6, -14, 156.7], [13.3, -7.5, 155.3], [12.6, -0.4, 154.2], [15, 0.4, 154.2], [14.6, 7, 153.3], [14.5, 13, 153.3], [14.6, 19, 154.1]]
const VESTIBULO = 7.6, OFICINAS = 51.8, CASAS = 60.8, PENT = 112, AZOTEA = 147.7

export function construir(detalle) {
  const f = new Forma(PANELES), menos = (m) => detalle ? m : m.filter((_, i) => [0, 2, 3, 5, 7, 8].includes(i)), losa = P(doble(menos(LOSA))), v = P(doble(menos(VIDRIO))), n = losa.length, m2 = n / 2
  const pared = (a, b, y0, y1, panel, t = 1, y1b = y1) => f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1b, b[1]], [a[0], y1, a[1]]], panel, t)
  // Niveles de losa: oficinas, un piso alto de amenidades, casas y los pisos altos del remate.
  const pisos = [], tramo = (y0, y1, k) => { for (let i = 0; i < k; i++) pisos.push(y0 + (y1 - y0) * i / k) }
  if (detalle) { tramo(VESTIBULO, OFICINAS, 11); pisos.push(OFICINAS); tramo(CASAS, PENT, 13); tramo(PENT, AZOTEA, 8) } else { tramo(VESTIBULO, OFICINAS, 3); pisos.push(OFICINAS); tramo(CASAS, PENT, 4); tramo(PENT, AZOTEA, 3) }
  pisos.push(AZOTEA)
  // Cristal, en paños de tres pisos con un cambio leve de tono.
  const cortes = detalle ? [VESTIBULO, 19.6, 31.7, 43.7, OFICINAS, CASAS, 72.6, 84.4, 96.2, PENT, 125.4, AZOTEA] : [VESTIBULO, OFICINAS, CASAS, AZOTEA]
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, quiebre = detalle ? i % 10 === 2 || i % 10 === 7 : i % m2 === 1 || i % m2 === 4
    for (let k = 0; k + 1 < cortes.length; k++) pared(v[i], v[j], cortes[k], cortes[k + 1], quiebre ? 'sombra' : cortes[k] === OFICINAS ? 'vidrio-claro' : 'vidrio', 0.94 + 0.12 * ((i * 7 + k * 5) % 6) / 5)
  }
  // Vestíbulo remetido.
  const bajo = P(doble(menos(VIDRIO)).map(([e, m]) => [e * 0.92, m * 0.95]))
  for (let i = 0; i < n; i++) pared(bajo[i], bajo[(i + 1) % n], -2, VESTIBULO, 'vidrio')
  tapa({ cara: (q, ...o) => f.cara([...q].reverse(), ...o) }, losa, VESTIBULO, 'blanco', 0.8)
  // Losas ondulantes que hacen de balcón.
  const g = detalle ? 0.5 : 1.3
  for (const y of pisos) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [a, b, c, d] = [losa[i], losa[j], v[j], v[i]]
    pared(a, b, y, y + g, 'blanco')
    if (detalle || y === AZOTEA) f.cara([[a[0], y + g, a[1]], [b[0], y + g, b[1]], [c[0], y + g, c[1]], [d[0], y + g, d[1]]], 'blanco', 0.9)
    if (detalle && y > 100) f.cara([[d[0], y, d[1]], [c[0], y, c[1]], [b[0], y, b[1]], [a[0], y, a[1]]], 'blanco', 0.72)
  }
  // Remate de cristal en onda, abierto por arriba, con la azotea y sus máquinas hundidas detrás.
  const media = detalle ? ONDA : ONDA.filter((_, i) => [0, 2, 3, 4, 7, 9, 11, 12].includes(i)), cima = [...media, ...media.map(([e, m, y]) => [-e, -m, y])], c = P(cima.map(([e, m]) => [e, m - 0.8]))
  const dentro = P(cima.map(([e, m]) => [e * 0.965, m * 0.98 - 0.8]))
  cima.forEach(([, , y], i) => {
    const j = (i + 1) % cima.length, y2 = cima[j][2], t = Math.abs(cima[i][0] - cima[j][0]) + Math.abs(cima[i][1] - cima[j][1]) < 4 && y !== 158 && y2 !== 158 && i % media.length !== 0
    pared(c[i], c[j], AZOTEA, y, t ? 'sombra' : 'vidrio-claro', 1, y2); pared(dentro[j], dentro[i], AZOTEA + 1, y2, 'vidrio-claro', 0.75, y)
    f.cara([[c[i][0], y, c[i][1]], [c[j][0], y2, c[j][1]], [dentro[j][0], y2, dentro[j][1]], [dentro[i][0], y, dentro[i][1]]], 'blanco')
  })
  tapa(f, c, AZOTEA + 1.5, 'azotea')
  f.prisma(P([[-7, -14], [7, -14], [7, 14], [-7, 14]]), AZOTEA + 1.5, 153, 'blanco', 'azotea')
  // Estacionamiento con jardín en el techo, al poniente, y marquesina curva de la entrada.
  solido(f, P([[-58, 18], [-34, -9], [-17.5, -10], [-17.5, 20]]), -3, 15.5, 'muro-verde', 'azotea')
  tapa(f, P([[-54, 17], [-40, 1.5], [-36, 4], [-37, 17.6]]), 15.65, 'pasto')
  tapa(f, P([[-33, -5.5], [-24, -6], [-24, -1], [-30, 0]]), 15.65, 'pasto')
  tapa(f, P([[-32.5, 4], [-29, 4], [-29, 16], [-32.5, 16]]), 15.7, 'vidrio-claro')
  f.prisma(P([[-19.5, -14], [-17, -14], [-17, -9.5], [-19.5, -9.5]]), -2, 18, 'piedra')
  solido(f, P([[-25, -19], [-13, -23], [-13, -10], [-19, -10]]), 7.6, 8.8, 'blanco')
  return f
}
