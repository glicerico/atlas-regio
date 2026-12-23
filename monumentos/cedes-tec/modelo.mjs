// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, franja, lugar, solido, tapa } from '../piezas.mjs'
import { azar, muro } from '../fachada.mjs'

export const PANELES = { vidrio: [0, '#3677ab'], 'vidrio-claro': [1, '#4b9bae'], 'vidrio-verde': [2, '#4c8a80'], concreto: [3, '#d3d1ca'], sombra: [4, '#24455a'], azotea: [5, '#b7b3a9'], 'vidrio-oscuro': [6, '#2b5566'] }
export const ficha = {
  name: 'CEDES, Tecnológico de Monterrey', center: [-100.29244, 25.6536], height_m: 74, height_source: ESTIMADA,
  visor: { categoria: 'Universidades', alias: ['CEDES', 'La Licuadora'], lista: false, estimada: true, iluminado: false, quita: [[-8, 3, 22], [16.2, 12.6, 3.5], [18, -4.2, 3]], vista: { zoom: 17, rumbo: 42, inclinacion: 66 } },
}
// Podio cuadrado de tres escalones; encima, dos alas de cristal y un núcleo remetido que remata en diagonal.
// Alturas medidas sobre fotos, en proporción con el hotel vecino: el satélite marca de más en estas torres.
const PODIO = 13.6, HOMBRO = 64, PISO = 3.8

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(53), B = lugar(-9, 3, 0.8), T = lugar(-8.4, 4, 0.8), U = 27.6, V = 30
  const cuadro = (k) => [[-U + k, -V + k], [U - k, -V + k], [U - k, V - k], [-U + k, V - k]]
  // Podio: bandas de concreto acanalado que se inclinan hacia adentro, con cristal remetido entre ellas.
  f.prisma(cuadro(1.8).map(([u, v]) => B.pt(u, v)), -1, 1.2, 'vidrio-oscuro', null)
  for (let n = 0; n < 3; n++) {
    const y0 = 1.2 + n * 4.6, k0 = n * 3.3, tiras = detalle ? 8 : 1
    for (let j = 0; j < tiras; j++) {
      const a = cuadro(k0 + 1.5 * j / tiras), b = cuadro(k0 + 1.5 * (j + 1) / tiras), ya = y0 + 3.2 * j / tiras, yb = y0 + 3.2 * (j + 1) / tiras
      for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; f.cara([B.at(a[i][0], ya, a[i][1]), B.at(a[m][0], ya, a[m][1]), B.at(b[m][0], yb, b[m][1]), B.at(b[i][0], yb, b[i][1])], 'concreto', detalle ? (j % 2 ? 1.12 : 0.74) : 0.92) }
    }
    f.cara([...cuadro(k0)].reverse().map(([u, v]) => B.at(u, y0, v)), 'concreto', 0.6)
    f.cara(cuadro(k0 + 1.5).map(([u, v]) => B.at(u, y0 + 3.2, v)), 'azotea')
    if (n < 2) f.prisma(cuadro(k0 + 4.6).map(([u, v]) => B.pt(u, v)), y0 + 3.2, y0 + 4.6, 'vidrio-oscuro', null)
  }

  // Alas norte y sur, con las esquinas interiores en ángulo agudo.
  const alas = [[[-17, -18.5], [16.5, -18.5], [16.5, -4.2], [9.7, -6], [-9.7, -6], [-17, -4.2]], [[-9.7, 9.8], [9.7, 9.8], [16, 8], [16, 18.5], [-16, 18.5], [-16, 8]]]
  const techo = (pts, y, p = 'azotea') => tapa(f, pts, y, p)
  const cristal = (a, b, y0, y1, vidrio, y1b = y1) => muro(f, a, b, y0, y1, { r, detalle, piso: detalle ? PISO * 2 : PISO * 4, pano: 8, vidrio, variacion: 0.13, y1b })
  const lineas = (a, b, y0, y1, y1b = y1) => { if (detalle) for (let y = y0 + PISO; y < Math.min(y1, y1b) - 0.5; y += PISO) franja(f, a, b, y, y, 0.2, 'sombra', 0.06) }
  for (const ala of alas) {
    const p = ala.map(([u, v]) => T.pt(u, v))
    p.forEach((a, i) => {
      const b = p[(i + 1) % 6], interior = Math.abs(ala[i][0]) < 10 && Math.abs(ala[(i + 1) % 6][0]) < 10
      if (!interior) { cristal(a, b, PODIO - 0.3, HOMBRO, 'vidrio'); lineas(a, b, PODIO, HOMBRO) }
      f.cara([[b[0], HOMBRO - 1.2, b[1]], [a[0], HOMBRO - 1.2, a[1]], [a[0], HOMBRO, a[1]], [b[0], HOMBRO, b[1]]], 'concreto', 0.9)
    })
    techo(p, HOMBRO - 1.2)
  }
  // Núcleo: cristal más claro entre las alas y corona verde de borde inclinado, hueca por dentro.
  const c = [[-9.7, -12], [9.7, -12], [9.7, 12.5], [-9.7, 12.5]].map(([u, v]) => T.pt(u, v)), alto = [70, 74, 74, 70]
  for (const [i, u, v0, v1] of [[1, 9.7, -6, 9.8], [3, -9.7, 9.8, -6]]) { const a = T.pt(u, v0), b = T.pt(u, v1); cristal(a, b, PODIO - 0.3, HOMBRO, 'vidrio-claro'); lineas(a, b, PODIO, HOMBRO) }
  c.forEach((a, i) => {
    const j = (i + 1) % 4, b = c[j]
    muro(f, a, b, HOMBRO - 1.2, alto[i], { r, detalle: false, piso: 9, vidrio: 'vidrio-verde', y1b: alto[j] })
    if (detalle) for (const y of [HOMBRO + 1.9, HOMBRO + 4.3]) franja(f, a, b, y, y, 0.2, 'sombra', 0.06)
    f.cara([[b[0], HOMBRO + 2, b[1]], [a[0], HOMBRO + 2, a[1]], [a[0], alto[i], a[1]], [b[0], alto[j], b[1]]], 'concreto', 0.85)
  })
  techo(c, HOMBRO + 2)
  if (detalle) solido(f, T.pl(-4, 4, -5, 3), HOMBRO + 2, HOMBRO + 5, 'concreto', 'azotea')
  return f
}
