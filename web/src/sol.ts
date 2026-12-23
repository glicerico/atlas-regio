// SPDX-License-Identifier: GPL-3.0-or-later
/** Posición del sol en Monterrey (UTC-6, sin horario de verano). Ángulos en grados; azimut desde el norte. */
export interface Sol { azimut: number; altura: number }
const LON = -100.33, LAT = 25.66, R = Math.PI / 180

export function posicion(dia: Date, hora: number): Sol {
  const inicio = Date.UTC(dia.getFullYear(), 0, 0)
  const n = (Date.UTC(dia.getFullYear(), dia.getMonth(), dia.getDate()) - inicio) / 864e5 + (hora - 12) / 24
  const b = 2 * Math.PI * (n - 81) / 364
  const ecuacion = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)
  const decl = 23.45 * R * Math.sin(2 * Math.PI * (284 + n) / 365)
  const angulo = 15 * R * (hora + (4 * (LON + 90) + ecuacion) / 60 - 12)
  const s = Math.sin(LAT * R) * Math.sin(decl) + Math.cos(LAT * R) * Math.cos(decl) * Math.cos(angulo)
  const alt = Math.asin(s)
  const az = Math.atan2(-Math.sin(angulo) * Math.cos(decl), (Math.sin(decl) - Math.sin(LAT * R) * s) / Math.cos(LAT * R))
  return { azimut: (az / R + 360) % 360, altura: alt / R }
}

/** Primera hora en que el sol cruza `altura` al bajar. */
export function horaDeAltura(dia: Date, altura: number) {
  for (let h = 12; h < 21; h += 0.05) if (posicion(dia, h).altura <= altura) return h
  return 18
}

type RGB = [number, number, number]
const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as RGB
export const css = (c: RGB) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(',')})`

/** Paleta por altura del sol. `luz` y `ambiente` son intensidades. */
interface Paso { a: number; sol: RGB; cielo: RGB; horizonte: RGB; bruma: RGB; suelo: RGB; luz: number; ambiente: number; noche: number; sombra: number }
const PASOS: Paso[] = [
  { a: -12, sol: hex('#5d6fa8'), cielo: hex('#0d1530'), horizonte: hex('#27305a'), bruma: hex('#1c2547'), suelo: hex('#20284a'), luz: 0.6, ambiente: 4.6, noche: 1, sombra: 0.1 },
  { a: -4, sol: hex('#b98fb0'), cielo: hex('#27376e'), horizonte: hex('#c98a86'), bruma: hex('#6d6590'), suelo: hex('#3f416b'), luz: 0.8, ambiente: 2.4, noche: 0.85, sombra: 0.2 },
  { a: 1, sol: hex('#ff9a5c'), cielo: hex('#5673ad'), horizonte: hex('#ffbd88'), bruma: hex('#d3a59b'), suelo: hex('#8f8398'), luz: 2.6, ambiente: 2, noche: 0.35, sombra: 0.7 },
  { a: 9, sol: hex('#ffc188'), cielo: hex('#6f9fd0'), horizonte: hex('#ffe0ba'), bruma: hex('#ead2bd'), suelo: hex('#cdbfb1'), luz: 4.4, ambiente: 2.5, noche: 0, sombra: 1 },
  { a: 28, sol: hex('#fff0d6'), cielo: hex('#5f9fdc'), horizonte: hex('#e3eef2'), bruma: hex('#d6e2e8'), suelo: hex('#d9d2c4'), luz: 4.3, ambiente: 2.5, noche: 0, sombra: 1 },
  { a: 80, sol: hex('#fffaf0'), cielo: hex('#4f97de'), horizonte: hex('#dcebf3'), bruma: hex('#d2e1ea'), suelo: hex('#dcd6c9'), luz: 3.2, ambiente: 2.4, noche: 0, sombra: 0.9 },
]
export type Luz = Omit<Paso, 'a'>
export function luz(altura: number): Luz {
  // Fuera de la tabla se queda en el extremo: noche cerrada abajo de -12°, mediodía arriba de 80°.
  const j = PASOS.findIndex((p) => p.a >= altura), i = j < 0 ? PASOS.length - 1 : Math.max(1, j), [p, q] = [PASOS[i - 1], PASOS[i]]
  const k = Math.max(0, Math.min(1, (altura - p.a) / (q.a - p.a)))
  const m = (a: any, b: any): any => (Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k)
  return Object.fromEntries(Object.keys(p).filter((c) => c !== 'a').map((c) => [c, m((p as any)[c], (q as any)[c])])) as unknown as Luz
}
