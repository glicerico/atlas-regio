// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, lugar, solido, vano, vanos } from '../piezas.mjs'

export const PANELES = { piedra: [0, '#d3cdc0'], ladrillo: [1, '#9b4a3f'], aplanado: [2, '#dcc39c'], ventana: [3, '#3f5564'], azotea: [4, '#a9493b'], metal: [5, '#b4bcc2'], 'vidrio-claro': [6, '#6fae9d'], sombra: [7, '#5a5148'] }
// El hospital está en Pino Suárez y 15 de Mayo, en el Centro: https://www.gob.mx/cms/uploads/attachment/file/715981/PATRIMONIO_ARQUITECTONICO_IMSS_HORTOPEDIA_MONTERREY.pdf
export const ficha = {
  name: 'Hospital de Traumatología y Ortopedia No. 21 del IMSS', center: [-100.31933, 25.67187], height_m: 43.5, height_source: ESTIMADA, // satélite; 10 pisos
  visor: { categoria: 'Torres', lista: false, alias: ['Traumatología del IMSS', 'Hospital de Zona'], estimada: true, iluminado: false,
    quita: [[-2.4, -17.2, 14], [-6, -33.3, 6], [-2.1, 13.4, 8], [1.7, 32, 8], [22.3, 6.3, 7]], vista: { zoom: 18, rumbo: 35, inclinacion: 66 } },
}
const LARGO = 62.4, H = 38.4, P0 = 4.4, PISO = (H - P0) / 10

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(-34.5, -24.9, 4.9) // esquina surponiente de la torre: u al oriente, v al norte
  const caja = (u0, u1, v0, v1, y0, y1, panel, techo = panel, tinte = 1) => f.prisma(L.pl(u0, u1, v0, v1), y0, y1, panel, techo, tinte)
  const lado = (u0, u1, v0, v1, i) => { const p = L.pl(u0, u1, v0, v1); return [p[i], p[(i + 1) % 4]] }

  // Torre: balcones corridos hacia el sur que dan la vuelta en curva en los dos extremos.
  const n = detalle ? 7 : 4, media = (cu, s, a, b) => Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / n; return [cu + s * a * Math.cos(t), 7.5 + s * b * Math.sin(t)] })
  const planta = (a, b) => [...media(LARGO, 1, a, b), ...media(0, -1, a, b)].map(([u, v]) => L.pt(u, v)) // antihoraria: oriente de sur a norte, poniente de norte a sur
  const fuera = planta(5, 7.5), dentro = planta(2.9, 5.3), m = fuera.length
  const anillo = (y0, y1, p, panel, tinte = 1) => { for (let i = 0; i < m; i++) { if (i === n) continue; const a = p[i], b = p[(i + 1) % m]; f.cara([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], panel, tinte) } }
  const piso = (y, arriba, panel, tinte) => { for (let i = 0; i < m; i++) { if (i === n) continue; const j = (i + 1) % m, q = [fuera[i], fuera[j], dentro[j], dentro[i]].map(([x, z]) => [x, y, z]); f.cara(arriba ? q : q.reverse(), panel, tinte) } }
  anillo(P0 - 0.3, H, dentro, 'ventana', 1.9); anillo(-1, P0 - 0.3, planta(3.3, 5.7), 'piedra', 0.72) // cristal claro sobre un basamento de cantera
  if (detalle) {
    const [a, b] = [L.pt(0, 2.2), L.pt(LARGO, 2.2)]
    for (let i = 0; i <= 14; i++) vano(f, a, b, Math.min(Math.max(i * LARGO / 14, 0.5), LARGO - 0.5), 0, 1, H, 'aplanado', { s: 0.12 })
    for (let k = 0; k < 10; k++) { vano(f, a, b, LARGO / 2, P0 + k * PISO, LARGO, 0.85, 'aplanado', { s: 0.1, tinte: 0.9 }); vano(f, a, b, LARGO / 2, P0 + k * PISO + 2.9, LARGO, 0.5, 'aplanado', { s: 0.1, tinte: 0.8 }) }
  }
  for (let k = 0; k < 10; k++) {
    const y = P0 + k * PISO
    anillo(y - 0.35, y + (detalle ? 0.55 : 0.8), fuera, 'aplanado'); if (detalle) { anillo(y + 0.8, y + 0.92, fuera, 'sombra'); piso(y + 0.05, true, 'aplanado', 0.85) }
    piso(y - 0.35, false, 'aplanado', 0.75)
  }
  anillo(H - 0.5, H + 0.9, fuera, 'aplanado'); piso(H - 0.5, false, 'aplanado', 0.75); solido(f, fuera, H, H + 0.6, 'aplanado', 'azotea')
  // Cierre metálico en la curva norponiente.
  { const t = media(0, -1, 5.15, 7.65).slice(0, detalle ? 4 : 2).map(([u, v]) => L.pt(u, v)); for (let i = 0; i + 1 < t.length; i++) f.cara([[t[i][0], -1, t[i][1]], [t[i + 1][0], -1, t[i + 1][1]], [t[i + 1][0], H - 1, t[i + 1][1]], [t[i][0], H - 1, t[i][1]]], 'metal') }
  // Franja norte de la torre, de piedra, con ventanas sueltas.
  caja(0, LARGO, 14.4, 21.2, -1, H + 0.9, 'piedra', 'azotea')
  const ventanas = (l, n, y0, y1, paso, ancho = 1.9, alto = 1.8) => {
    const largo = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1])
    for (let y = y0; y < y1; y += paso * (detalle ? 1 : 2)) detalle ? vanos(f, l[0], l[1], n, y, ancho, alto, 'ventana') : vano(f, l[0], l[1], largo / 2, y, largo * 0.86, alto * 0.8, 'ventana', { tinte: 1.7 })
  }
  ventanas(lado(0, 19, 14.4, 21.2, 2), 5, P0 + 0.9, H - 1, PISO); ventanas(lado(38, LARGO, 14.4, 21.2, 2), 6, P0 + 0.9, H - 1, PISO); ventanas(lado(19, 38, 14.4, 21.2, 2), 4, 31.6, H - 1, PISO)
  if (detalle) { ventanas(lado(0, LARGO, 15.5, 21.2, 3), 1, P0 + 0.9, H - 1, PISO, 1.5); ventanas(lado(0, LARGO, 15.5, 21.2, 1), 1, P0 + 0.9, H - 1, PISO, 1.5) }
  // Torre de elevadores de ladrillo y cuartos de máquinas.
  caja(19.5, 31.5, 16, 24, -1, 43.5, 'ladrillo', 'azotea'); { const [a, b] = lado(19.5, 31.5, 16, 24, 3); vano(f, a, b, 4, 36.6, 3.6, 4.6, 'piedra') } { const [a, b] = lado(19.5, 31.5, 16, 24, 2); vano(f, a, b, 6, 37, 3.6, 4.6, 'piedra') }
  caja(55, 61, 10, 17, H, H + 3.4, 'piedra', 'azotea'); caja(4, 16, 11, 15, H, H + 2.6, 'piedra', 'azotea', 0.9); caja(36, 51, 12, 16, H, H + 2.2, 'metal')

  // Cuerpo que une los dos volúmenes, con el acceso hacia Pino Suárez.
  caja(20.7, 37.5, 21, 53, -1, 25.6, 'ladrillo', 'azotea'); caja(22.4, 36, 23, 58, 25.6, 29.2, 'piedra', 'azotea')
  const paso = 3.7, filas = [5.4, 26]
  ventanas(lado(20.7, 37.5, 24, 52.3, 3), 7, ...filas, paso, 2.2, 1.9); ventanas(lado(20.7, 37.5, 24, 52.3, 1), 7, ...filas, paso, 2.2, 1.9)
  if (detalle) ventanas(lado(22.4, 36, 24, 52.3, 3), 7, 26.5, 28, paso, 2.6, 1.6)
  { const [a, b] = lado(20.7, 37.5, 24, 52.3, 3); vano(f, a, b, 14.15, 23.9, 28.3, 1.5, 'piedra', { s: 0.2 }) }
  caja(13, 20.7, 30, 46, 1.2, 5.6, 'vidrio-claro', 'metal'); caja(2, 20.7, 24, 50, -1, 1.2, 'ladrillo', 'piedra')
  if (detalle) { caja(12.2, 20.7, 29.2, 46.8, 5.6, 6, 'metal'); for (let i = 0; i < 4; i++) caja(-1 + i * 0.75, 2, 34, 42, -1, 0.3 + i * 0.3, 'piedra') }

  // Volumen norte de seis niveles: cabeceras de piedra sobre zócalo y paños de ladrillo.
  caja(-3, 20.7, 52.3, 66.1, -1, 22.6, 'ladrillo', 'azotea'); caja(20.7, 37.5, 52.3, 66.1, -1, 25.8, 'ladrillo', 'azotea'); caja(37.5, 65, 52.3, 66.1, -1, 18.8, 'ladrillo', 'azotea')
  caja(-3.4, 1.2, 52, 66.4, -1, 23.6, 'piedra'); caja(-3.6, 1.4, 51.8, 66.6, -1, 4.6, 'sombra', 'piedra', 1.7); caja(62, 65.4, 52, 66.4, -1, 19.8, 'piedra')
  { const [a, b] = lado(-3.4, 1.2, 52, 66.4, 3); for (let k = 0; k < 5; k++) { if (detalle) vano(f, a, b, 9.6, 5.6 + k * paso - 0.3, 3.4, 2.1, 'piedra', { s: 0.12, tinte: 1.15 }); vano(f, a, b, 9.6, 5.6 + k * paso, 2.8, 1.5, 'ventana', { s: 0.2 }) } }
  ventanas(lado(1.2, 20.7, 52.3, 66.1, 0), 5, 5.4, 21, paso, 1.9, 1.7); ventanas(lado(37.5, 62, 52.3, 66.1, 0), 7, 5.4, 17, paso, 1.9, 1.7)
  ventanas(lado(1.2, 37.5, 52.3, 66.1, 2), 11, 2, 21, paso, 1.5, 1.4); ventanas(lado(37.5, 62, 52.3, 66.1, 2), 7, 2, 17, paso, 1.5, 1.4)

  // Agregados bajos: al sur, hacia Juan Ignacio Ramón, y en el patio oriente.
  caja(1, 33, -12.6, 1.5, -1, 5.6, 'ladrillo', 'azotea'); caja(33, 62, -10, 1.5, -1, 5, 'ladrillo', 'piedra')
  if (detalle) { const [a, b] = lado(1, 33, -12.6, 1.5, 0); vanos(f, a, b, 8, 0, 0.18, 5.4, 'piedra', { s: 0.08 }) }
  caja(43.5, 64.3, 25.8, 45.7, -1, 11, 'piedra', 'azotea', 0.95); if (detalle) ventanas(lado(43.5, 64.3, 25.8, 45.7, 1), 5, 2.4, 10, paso, 1.9, 1.5)
  return f
}
