// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, P, piel } from '../piezas.mjs'
import { graderio } from '../estadio.mjs'
import { azar } from '../fachada.mjs'

export const PANELES = { metal: [0, '#b2b7b9'], sombra: [1, '#454b50'], azul: [2, '#22529a'], blanco: [3, '#d6d7dc'], pasto: [4, '#5d9a45'], raya: [5, '#f2f5ee'], concreto: [6, '#b3afa6'], vidrio: [7, '#3d5663'] }
export const ficha = {
  name: 'Estadio BBVA (El Gigante de Acero)', center: [-100.24446, 25.66913], height_m: 49,
  height_source: 'https://www.tvazteca.com/aztecanoticias/la-capacidad-maxima-del-cuarto-estadio-mas-grande-mexico-para-la-copa-mundial-la/',
  visor: { categoria: 'Deporte', alias: ['Estadio Rayados', 'Gigante de Acero'], quita: [[0, 0, 105]], vista: { zoom: 16.6, rumbo: 165, inclinacion: 60 } },
}
const CONTORNO = [[18.6, 121.6], [-27.6, 123.4], [-42.5, 121.4], [-55.3, 116.5], [-66, 110.3], [-75.2, 103.5], [-84.9, 93.7], [-91.5, 83.3], [-96, 72.9], [-101.4, 50.6], [-107.2, 6.9], [-111.6, -48.6], [-105.5, -75.5], [-96.3, -89.1], [-87.4, -97.8], [-74.5, -106.9], [-62.9, -112.2], [-44.5, -118.1], [-14.5, -122.6], [17.9, -123.3], [48.8, -117.5], [63.1, -109.9], [73.5, -102.8], [81.6, -95.2], [90.1, -84.2], [101.1, -61.5], [105.4, -41.4], [109.2, -11.2], [112.3, 29.6], [110, 48.6], [106.1, 62.8], [100.8, 75.1], [93.6, 86.8], [84.4, 97.4], [68.9, 108.8], [56.4, 114], [40.4, 118.1]]

const LETRAS = { E: '1111 0100 1101 0100 1111', S: '0111 1000 0110 0001 1110', T: '1111 0110 0110 0110 0110', A: '0110 1001 1111 1001 1001', D: '1110 1001 1001 1001 1110', I: '0110 0110 0110 0110 0110', O: '0110 1001 1001 1001 0110', B: '1110 1001 1110 1001 1110', V: '1001 1001 1001 0110 0110' }

export function construir(detalle) {
  const f = new Forma(PANELES), N = detalle ? 104 : 34, L = lugar(1, 0.5, 7.3), e = graderio(f, L, P(CONTORNO), N, { boca: [41, 63], cancha: [36, 54.5] }), r = azar(7)
  const plano = e.anillo(0, () => 0), boca = e.anillo(1, () => 0), ancho = plano.map((a, i) => Math.hypot(boca[i][0] - a[0], boca[i][2] - a[2]))
  // Silla de montar: el techo sube en los costados largos y baja en las cabeceras, más al sur para enmarcar el cerro.
  const cima = Array.from({ length: N }, (_, i) => { const n = e.norte(i), k = Math.abs(n) ** 2.2; return 49 - (n > 0 ? 8 : 11) * k * k * (3 - 2 * k) })
  // Anillo a `d` metros del borde (negativo: hacia afuera); `y` es la altura en los costados y se comprime arriba de 14 m.
  const alto = (i, y) => (y < 14 ? y : 14 + (y - 14) * (cima[i] - 14) / 35)
  const an = (d, y) => plano.map((a, i) => { const t = (typeof d === 'function' ? d(i) : d) / ancho[i], b = boca[i]; return [a[0] + (b[0] - a[0]) * t, alto(i, y), a[2] + (b[2] - a[2]) * t] })

  // Lamas metálicas: al ras abajo, y desde media altura una orilla se despega de la siguiente; las rendijas miran al norte.
  const corte = [[8, 6, 0.25], [4.2, 9.5, 0.25], [1.3, 14, 0.25], [0.1, 22, 0.3], [1.6, 30, 1.5], [4.8, 36, 1.9], [10, 41, 1.3], [17, 44.4, 0.4], [23, 46, 0.2]]
  const niveles = detalle ? corte : [corte[0], corte[2], corte[3], corte[5], corte[8]]
  const fuera = niveles.map(([d, y, s]) => an(detalle ? d - s : d, y)), dentro = niveles.map(([d, y]) => an(d, y))
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, tono = (i % 2 ? 0.9 : 1.04) + 0.06 * r(), alNorte = Math.cos((i + 0.5) / N * 2 * Math.PI) > 0
    const [a, b] = alNorte ? [dentro, fuera] : [fuera, dentro]
    for (let k = 0; k + 1 < niveles.length; k++) {
      f.cara([a[k][i], b[k][j], b[k + 1][j], a[k + 1][i]], 'metal', tono * (niveles[k + 1][1] <= 14 ? 0.55 : 1))
      if (!detalle) continue
      if (k) { // junta oscura, visible también desde donde no se ve la rendija
        const c = (m) => { const [p, q] = alNorte ? [a[m][i], b[m][j]] : [b[m][j], a[m][i]]; return [p, p.map((x, z) => x + (q[z] - x) * 0.07)].map(([x, y, z]) => { const l = Math.hypot(x, z); return [x * (1 + 0.12 / l), y + 0.06, z * (1 + 0.12 / l)] }) }, [p, q] = [c(k), c(k + 1)]
        f.cara(alNorte ? [p[0], p[1], q[1], q[0]] : [p[1], p[0], q[0], q[1]], 'sombra')
      }
      const o = alNorte ? j : i, canto = [fuera[k][o], dentro[k][o], dentro[k + 1][o], fuera[k + 1][o]]
      f.cara(alNorte ? canto : canto.reverse(), 'sombra')
    }
  }
  // Techo engargolado, pasillo en el quiebre y anillo claro alrededor de la boca.
  const banda = (i) => ancho[i] - 9
  if (detalle) piel(f, [an(22.4, 46.1), an(22.5, 46.7), an(23.6, 46.9), an(23.7, 46.1)], 'blanco', () => 0.86)
  piel(f, [an(23, 46), an((i) => (23 + banda(i)) / 2, 47.9), an(banda, 48.6)], 'metal', (k, i) => (i % 2 ? 0.92 : 0.78))
  piel(f, [an(banda, 48.6), an(banda, 49), an((i) => ancho[i], 48.4), an((i) => ancho[i], 46.6)], 'blanco')
  piel(f, [an((i) => ancho[i], 46.6), an((i) => ancho[i] * 0.62, 43), an((i) => ancho[i] * 0.24, 36)], 'sombra')

  // Planta baja remetida: vidrio, plafón y puntales inclinados que cargan el cascarón.
  piel(f, [an(15, -1), an(15, 6.4)], 'vidrio'); piel(f, [an(15, 6.4), an(8, 6)], 'sombra')
  if (detalle) {
    const pie = an(12.5, -1), carga = an(7.6, 6.6)
    for (let i = 0; i < N; i += 3) for (const j of [(i + 1) % N, (i + N - 1) % N]) f.tubo(pie[i], carga[j], 0.4, 'concreto', 3)
  }

  // Gradas: abajo todo alrededor; arriba solo norte y costados, porque en la cabecera sur van palcos y pantallas.
  const asiento = (a, b, filas, blancos, h = (i, y) => y) => {
    const g = ([k, y]) => e.gradas(k, 0).map(([x, , z], i) => [x, h(i, y), z]), pasos = Array.from({ length: filas + 1 }, (_, i) => g([a[0] + (b[0] - a[0]) * i / filas, a[1] + (b[1] - a[1]) * i / filas]))
    piel(f, pasos, (k, i) => (r() < blancos(k / filas, i) ? 'blanco' : 'azul'), () => 0.88 + 0.2 * r())
    return pasos
  }
  const sur = (i) => e.norte(i) < -0.8, baja = (i, y) => 21 + (y - 21) * (sur(i) ? 0.45 : (cima[i] - 12) / 37)
  asiento([0, 35], [0.3, 25], detalle ? 3 : 1, (k, i) => (sur(i) ? 1 : 0.5 - 0.5 * k), baja)
  const g = (k, y) => e.gradas(k, y), gb = (k, y) => g(k, 0).map(([x, , z], i) => [x, baja(i, y), z])
  piel(f, [gb(0.3, 25), g(0.3, 21)], 'vidrio')
  if (!detalle) piel(f, [g(0.3, 21), g(0.42, 13)], 'blanco')
  else { piel(f, [g(0.3, 21), g(0.36, 20.4), g(0.36, 19.2)], 'blanco'); piel(f, [g(0.36, 19.2), g(0.38, 16.4)], 'vidrio')
  piel(f, [g(0.38, 16.4), g(0.42, 16), g(0.42, 14.8)], 'blanco'); piel(f, [g(0.42, 14.8), g(0.42, 13)], 'sombra') }
  asiento([0.42, 13], [1, 1.4], detalle ? 4 : 1, (k) => (detalle ? 0.05 + 0.3 * k : 0)); piel(f, [g(1, 1.4), g(1, 0.5)], 'sombra')
  e.campo('pasto', 'raya')
  if (!detalle) return f

  for (const s of [-1, 1]) { // pantallas en las esquinas del sur
    const [a, b] = [L.at(s * 33, 23, -66), L.at(s * 47, 23, -56)], c = [a, b].map(([x, , z]) => [x, 31, z]); f.cara(s > 0 ? [b, a, c[0], c[1]] : [a, b, c[1], c[0]], 'sombra', 0.6)
  }
  for (const v of [-52.5, 52.5]) { // porterías
    for (const u of [-3.66, 3.66]) f.tubo(L.at(u, 0.7, v), L.at(u, 3.1, v), 0.09, 'raya', 3)
    f.tubo(L.at(-3.66, 3.1, v), L.at(3.66, 3.1, v), 0.09, 'raya', 3)
  }
  // Letrero azul en la mitad sur de los costados oriente y poniente.
  for (const s of [-1, 1]) {
    const u = s < 0 ? -115.5 : 112.5, cell = 0.62
    ;[...'ESTADIO BBVA'].forEach((c, n) => LETRAS[c]?.split(' ').forEach((fila, y) => [...fila.matchAll(/1+/g)].forEach(({ 0: t, index: k }) => {
      const v = -36 + s * (n * 5 + k - 29) * cell, w = v + s * t.length * cell, y0 = 27 - y * cell * 1.25, y1 = y0 - cell * 1.25
      f.cara([[v, y1], [w, y1], [w, y0], [v, y0]].map(([z, h]) => L.at(u, h, z)), 'azul')
    })))
  }
  return f
}
