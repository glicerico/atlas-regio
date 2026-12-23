// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, P, lugar, solido, torno } from '../piezas.mjs'

export const PANELES = { muro: [0, '#e6e0d5'], vidrio: [1, '#1f4a68'], azotea: [2, '#64775c'], sombra: [3, '#3a3f42'], piedra: [4, '#c9b79a'], 'vidrio-claro': [5, '#bcae86'], 'vidrio-verde': [6, '#2f7d80'], madera: [7, '#8d5a33'] }
export const ficha = {
  name: 'Hospital San José', center: [-100.3511, 25.6689], height_m: 39.5, height_source: ESTIMADA, // satélite: torre 1 a 33 m con remates a 36 m y 10 pisos; torre 2 a 39 m
  visor: { nota: 'TecSalud anunció en octubre de 2025 el traslado gradual de sus servicios al Zambrano Hellion.', categoria: 'Torres', lista: false, alias: ['Hospital San José Tec de Monterrey', 'Hospital San José TecSalud'], estimada: true, iluminado: false, quita: [[3.5, 4.9, 9], [-8.6, -10.1, 4], [-67.8, 11.8, 14], [-49, -40.2, 12], [2.6, -138.8, 9]], vista: { zoom: 17.6, rumbo: 215, inclinacion: 68 } },
}
const H = 33, R = 36, A = 18.8, F = 8.7 // azotea, remates, medio largo y medio fondo de la torre

export function construir(detalle) {
  const f = new Forma(PANELES), T = lugar(3.5, 4.9, 7.5), V = lugar(-49, -40.2, 8.6)
  const caja = (L, u0, u1, v0, v1, y0, y1, panel, techo = panel) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo)

  // Torre: cuerpo de vidrio oscuro con placas de concreto claro que suben sin cortes.
  caja(T, -A + 0.5, A - 0.5, -F + 0.9, F - 0.6, -1, H - 0.8, 'vidrio', 'azotea')
  // Cara norte: dos pórticos con dintel perforado, y muros ciegos entre ranuras de vidrio.
  caja(T, -1.8, 1.8, F - 1.2, F, -1, H, 'muro')
  for (const s of [-1, 1]) {
    const b = (a, c, v0, v1, y0, y1, panel) => caja(T, Math.min(s * a, s * c), Math.max(s * a, s * c), v0, v1, y0, y1, panel)
    b(3.5, 4.9, F - 1.2, F + 0.9, -1, R, 'muro'); b(13.2, 14.7, F - 1.2, F + 0.9, -1, R, 'muro'); b(4.9, 13.2, F - 1.6, F + 0.9, H, R, 'muro')
    b(6.8, 11.5, F - 1.2, F - 0.2, -1, H - 0.7, 'muro')
    b(3.5, 14.7, F - 4, F - 1.6, H - 0.8, R - 1.2, 'muro')
    if (detalle) for (let i = 0; i < 5; i++) { const u = s * 9.05 + (i - 2) * 1.75; f.cara([[u + 0.35, R - 1.5], [u - 0.35, R - 1.5], [u - 0.35, R - 0.8], [u + 0.35, R - 0.8]].map(([a, y]) => T.at(a, y, F + 0.96)), 'sombra') }
  }
  // Costados: muro ancho, ranura de vidrio y muro angosto.
  for (const s of [-1, 1]) for (const [v0, v1] of [[-2, F], [-F, -4]]) caja(T, s > 0 ? A - 2.3 : -A, s > 0 ? A : -A + 2.3, v0, v1, -1, H, 'muro')
  caja(T, -A, A, -F, -F + 1.4, H - 1.6, H, 'muro')
  // Cara sur: cuatro muros y tres tramos de ventanas corridas con antepechos.
  const tramo = 9, pie = (2 * A - 3 * tramo) / 4
  for (let i = 0; i < 4; i++) { const u = -A + i * (tramo + pie); caja(T, u, u + pie, -F, -F + 1.5, -1, H, 'muro') }
  for (let i = 0; i < 3; i++) for (let k = 0; k < (detalle ? 9 : 4); k++) {
    const u = -A + pie + i * (tramo + pie), y = 5.2 + k * (detalle ? 3.1 : 7)
    if (detalle) caja(T, u, u + tramo, -F + 0.1, -F + 1, y, y + 1.3, 'muro')
    else f.cara([T.at(u, y, -F + 0.6), T.at(u + tramo, y, -F + 0.6), T.at(u + tramo, y + 2.8, -F + 0.6), T.at(u, y + 2.8, -F + 0.6)], 'muro')
  }
  // Letrero en tres renglones, arriba del costado oriente.
  if (detalle) ['HOSPITAL', 'SAN JOSE DE', 'MONTERREY'].forEach((t, r) => [...t].forEach((c, i) => {
    if (c === ' ') return
    const v = 0.4 + i * 0.72, y = H - 4.2 - r * 1.35
    f.cara([[v, y], [v + 0.52, y], [v + 0.52, y + 1], [v, y + 1]].map(([w, h]) => T.at(A + 0.06, h, w)), 'sombra')
  }))
  // Equipos en la azotea.
  caja(T, A - 9, A - 3.2, 0.5, 5.5, H - 0.8, H + 1.9, 'sombra', 'azotea'); caja(T, -14.5, -9.5, -5.5, -1.5, H - 0.8, H + 1.6, 'muro', 'azotea')
  // Al sur: basamento con jardinera, pórtico de llegada y anexo bajo.
  caja(T, -2.5, A, -F - 7.5, -F, -1, 4.6, 'piedra', 'muro'); caja(T, -15.4, -4.4, -F - 14, -F, 4.6, 5.5, 'piedra')
  if (detalle) for (const u of [-14.4, -5.4]) for (const v of [-F - 13, -F - 6]) caja(T, u - 0.4, u + 0.4, v - 0.4, v + 0.4, -0.5, 4.6, 'muro')
  caja(T, -25, -15.5, -F - 5, 2, -1, 4.6, 'muro', 'azotea')

  // Vestíbulo principal, al poniente: cristal iluminado bajo un friso ancho y azotea verde.
  const a = 30.6, b = 15
  caja(V, -a + 2, a - 1.5, -b, b - 3, -1, 8.6, 'vidrio-claro', null)
  f.prisma(V.pl(-a, a, -b, b), 8.6, 12.4, 'muro', null); f.prisma(V.pl(-a + 0.6, a - 0.6, -b + 0.6, b - 0.6), 8.6, 11.6, 'muro', 'azotea')
  caja(V, -a, a, -b, -b + 1.5, -1, 8.6, 'muro'); caja(V, a - 1.5, a, -b, b - 3, -1, 8.6, 'muro')
  caja(V, a - 13, a - 4, b - 3.4, b - 2.6, 0, 8.6, 'madera')
  for (let i = 0; i < (detalle ? 7 : 4); i++) { const u = -a + 0.8 + i * (detalle ? 7 : 14); caja(V, u, u + 1, b - 1.8, b - 0.8, -1, 8.6, 'muro') }
  if (detalle) {
    for (const v of [-4, 6]) caja(V, -a + 0.4, -a + 1.4, v, v + 1, -1, 8.6, 'muro')
    for (let i = 0; i < 8; i++) for (const v of [10, 1]) caja(V, -26 + i * 7, -24.4 + i * 7, v, v + 1.4, 11.6, 12.9, 'azotea')
    caja(V, -18, 18, -13, -9.5, 11.6, 13.4, 'sombra', 'azotea')
  }
  // Plaza con ocho jardineras redondas.
  solido(f, P([[-49.6, -11.7], [-43.4, 28.8], [-86, 35.3], [-92.2, -5.2]]), -1, 0.7, 'piedra')
  if (detalle) for (let i = 0; i < 8; i++) {
    const [x, z] = lugar(-67.8, 11.8, 8.7).pt(-12 + (i % 4) * 8, i < 4 ? 5.5 : -6.5)
    torno(f, [x, z], [[3.6, 0.6], [3.6, 1.5], [2.7, 1.5], [2.7, 0.9], [1.2, 0.9], [1.2, 1.5], [0, 1.6]], 8, i % 2 ? 'muro' : 'muro')
  }
  // Torre 2, al sur: planta en L de muros claros con ranuras oscuras y una esquina de vidrio verde girada a 45 grados.
  const S = lugar(2.6, -138.8, 7.7), h2 = 34.5, h3 = 38.5
  caja(S, -19.6, 5, -7, 11.6, -1, h2 - 0.6, 'vidrio', 'azotea'); caja(S, 4.6, 17.2, -20.8, 8.4, -1, h3 - 0.6, 'vidrio', 'azotea'); caja(S, 3.8, 11.8, 8, 17.6, -1, 27, 'muro', 'azotea')
  f.prisma([[-13, 12.6], [-19.4, 18.4], [-26.9, 10.4], [-20.1, 4.9]].map(([u, v]) => S.pt(u, v)), -1, 30, 'vidrio-verde', 'azotea')
  caja(S, -21.5, -19, 4, 7, -1, h2 + 1.5, 'muro')
  for (const [u0, u1] of [[-20.6, -16.2], [-14.6, -10.4], [-7.6, -3.8], [-2.6, 1]]) caja(S, u0, u1, -8, -5.5, -1, h2, 'muro')
  for (const [u0, u1] of [[-13, -10], [-8.6, -4.6], [-3, 0.6]]) caja(S, u0, u1, 10.6, 12.6, -1, h2, 'muro')
  for (const [u0, u1] of [[3.3, 9], [10.3, 18.4]]) caja(S, u0, u1, -21.7, -19, -1, h3, 'muro')
  for (const [v0, v1] of [[-19, -13.5], [-12, -5], [-3.5, 2], [3.4, 9.2]]) caja(S, 16, 18.1, v0, v1, -1, h3, 'muro')
  caja(S, 6, 15, -12, 2, h3 - 0.6, h3 + 1, 'sombra', 'azotea'); caja(S, -14, -3, -2, 7, h2 - 0.6, h2 + 1.3, 'piedra')
  return f
}
