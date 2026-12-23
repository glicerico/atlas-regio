// SPDX-License-Identifier: GPL-3.0-or-later
// Forma de cada edificio genérico. La huella, la altura, el uso y la cadena son datos; remates, balcones, tinacos y equipos son dibujo.
import earcut from 'earcut'

/** Número repetible entre 0 y 1 a partir de la posición. */
export const azar = (a: number, b: number) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s) }
export const lineal = (h: string) => [1, 3, 5].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * 255))

// Usos, en el orden de pipeline/usos.py.
const DEPTO = 1, LOCAL = 2, HOTEL = 4, IGLESIA = 7, INDUSTRIA = 8, TIENDA = 9, TECHUMBRE = 10, HILERA = 12
// Qué se dibuja en cada cara; viaja en aDatos.z junto con el uso (parte + 4 * uso). MURO lleva ventanas y LISO sólo su color.
const MURO = 0, AZOTEA = 1, EQUIPO = 2, LISO = 3
/** Franjas de cada cadena, de arriba abajo; la posición es la de MARCAS en pipeline/usos.py. Las tres últimas son gasolineras. */
const MARCAS = [[], ['#d8232a', '#f6b81a'], ['#e87722', '#1f8a4c', '#d8232a'], ['#d8232a'], ['#d8232a', '#2f8f46'], ['#3f8f3a'], ['#1f6fc4'], ['#1c4fa0', '#d8232a'],
  ['#c8202f'], ['#2a63ad'], ['#e8722a'], ['#f0c419', '#1c57a5'], ['#d8232a', '#f0c419'], ['#1d7a4b'], ['#d8232a'], ['#e9e9e4', '#2a63ad']].map((g) => g.map(lineal))
const LETREROS = ['#a8432f', '#2f5d86', '#d9d4c8', '#3c6b52', '#c98b2e', '#5a4a6a', '#e4e0d6', '#7d2f3a', '#40454d'].map(lineal)
const TINACOS = ['#26272a', '#26272a', '#c9b48c', '#dfdcd4', '#3a5c86'].map(lineal), CLARO = lineal('#e6e3dc'), GRIS = lineal('#a9a9a5')

type Punto = number[]
export interface Datos { alto: number; suelo: number; t: number; u: number; k: number; s: number; semilla: number; c: number[]; ct: number[]; casas: number[][] }

export class Malla {
  pos: number[] = []; nor: number[] = []; col: number[] = []; muro: number[] = []; datos: number[] = []; manzanas: number[] = []
  // Triángulos por distancia: `lejano` sólo de lejos, `principal` siempre, `hileras` a media distancia y `detalle` sólo de cerca.
  lejano: number[] = []; principal: number[] = []; hileras: number[] = []; detalle: number[] = []; idx = this.principal
  manzana = 0

  punto(p: Punto, n: number[], c: number[], m: number[], d: number[]) {
    this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); this.col.push(c[0], c[1], c[2], 255)
    this.muro.push(m[0], m[1], m[2]); this.datos.push(d[0], d[1], d[2], d[3]); this.manzanas.push(this.manzana)
    return this.pos.length / 3 - 1
  }
  /** Agrega un triángulo con el giro que corresponde a su normal. */
  cara(a: number, b: number, c: number) {
    const { pos, nor } = this, p = (i: number, j: number) => pos[i * 3 + j]
    const ux = p(b, 0) - p(a, 0), uy = p(b, 1) - p(a, 1), uz = p(b, 2) - p(a, 2), vx = p(c, 0) - p(a, 0), vy = p(c, 1) - p(a, 1), vz = p(c, 2) - p(a, 2)
    const g = (uy * vz - uz * vy) * nor[a * 4] + (uz * vx - ux * vz) * nor[a * 4 + 1] + (ux * vy - uy * vx) * nor[a * 4 + 2]
    g > 0 ? this.idx.push(a, b, c) : this.idx.push(a, c, b)
  }
  /** Polígono convexo plano; `m` es la posición de cada punto sobre el muro. */
  plano(p: Punto[], n: number[], c: number[], m: number[][], d: number[]) {
    const v = p.map((q, i) => this.punto(q, n, c, m[i], d))
    for (let i = 2; i < v.length; i++) this.cara(v[0], v[i - 1], v[i])
  }
  paredes(a: Punto[], y0: number, y1: number, alto: number, c: number[], d: number[], minimo = 0.05, omite?: (x: number, z: number) => boolean) {
    const l = derecho(a), base = y1 - alto
    l.forEach((p, i) => {
      const q = l[(i + 1) % l.length], dx = q[0] - p[0], dz = q[1] - p[1], largo = Math.hypot(dx, dz)
      if (largo < minimo || omite?.((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) return
      this.plano([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], [dz / largo, 0, -dx / largo], c,
        [[0, y0 - base, largo], [largo, y0 - base, largo], [largo, alto, largo], [0, alto, largo]], d)
    })
  }
  techo(anillos: Punto[][], y: number, alto: number, c: number[], d: number[], eje = [1, 0], abajo = false) {
    const plano = anillos.flat(2), hoyos: number[] = [], [ox, oz] = anillos[0][0]
    let n = 0
    for (const a of anillos.slice(0, -1)) hoyos.push(n += a.length)
    const base = this.pos.length / 3
    for (const [x, z] of anillos.flat()) this.punto([x, y, z], [0, abajo ? -1 : 1, 0], c, [(x - ox) * eje[0] + (z - oz) * eje[1], alto, (z - oz) * eje[0] - (x - ox) * eje[1]], d)
    const t = earcut(plano, hoyos)
    for (let i = 0; i < t.length; i += 3) this.cara(base + t[i], base + t[i + 1], base + t[i + 2])
  }
  caja(a: Punto[], y0: number, y1: number, suelo: number, c: number[], ct: number[], d: (parte: number) => number[], parte = EQUIPO) {
    this.paredes(a, y0, y1, y1 - suelo, c, d(parte)); this.techo([a], y1, y1 - suelo, ct, d(parte === EQUIPO ? AZOTEA : parte))
  }
}

const derecho = (a: Punto[]) => { let g = 0; a.forEach(([x, z], i) => { const [q, w] = a[(i + 1) % a.length]; g += x * w - q * z }); return g > 0 ? a : [...a].reverse() }
const superficie = (a: Punto[]) => Math.abs(a.reduce((s, [x, z], i) => { const [q, w] = a[(i + 1) % a.length]; return s + x * w - q * z }, 0)) / 2
const dentro = (a: Punto[], p: Punto) => { let q = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > p[1]) !== (a[j][1] > p[1]) && p[0] < (a[j][0] - a[i][0]) * (p[1] - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) q = !q; return q }
const escalar = (a: Punto[], k: number) => { const x = a.reduce((s, p) => s + p[0], 0) / a.length, z = a.reduce((s, p) => s + p[1], 0) / a.length; return a.map((p) => [x + (p[0] - x) * k, z + (p[1] - z) * k]) }
/** La parte del polígono donde n·p <= k. */
const recortar = (a: Punto[], n: number[], k: number) => a.flatMap((p, i) => {
  const q = a[(i + 1) % a.length], g = p[0] * n[0] + p[1] * n[1] - k, h = q[0] * n[0] + q[1] * n[1] - k, t = g / (g - h)
  return [...(g <= 0 ? [p] : []), ...((g < 0 && h > 0) || (g > 0 && h < 0) ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : [])]
})
/** Contorno corrido hacia afuera, con las esquinas a inglete. */
const ensanchar = (a: Punto[], e: number) => {
  const l = derecho(a), n = l.map((p, i) => { const q = l[(i + 1) % l.length], dx = q[0] - p[0], dz = q[1] - p[1], r = Math.hypot(dx, dz) || 1; return [dz / r, -dx / r] })
  return l.map((p, i) => { const a = n[(i + l.length - 1) % l.length], b = n[i], k = e / Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k] })
}

export function levantar(M: Malla, anillos: Punto[][], { alto, suelo, t, u, k, s, semilla, c, ct, casas }: Datos) {
  const cm = Math.min(255, Math.round(alto)), d = (parte: number) => [t, semilla, parte + 4 * u, cm], cima = suelo + alto
  const p0 = anillos[0], [ax, az] = p0[0], solo = anillos.length === 1
  let w = 0, L = 0
  p0.forEach((p, i) => { const q = p0[(i + 1) % p0.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; w = i } })
  const p1 = p0[(w + 1) % p0.length], ex = [(p1[0] - p0[w][0]) / L, (p1[1] - p0[w][1]) / L]
  // Rectángulo alineado con el lado más largo: `a` a lo largo de ex y `b` a lo ancho.
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9
  for (const [x, z] of p0) { const a = x * ex[0] + z * ex[1], b = z * ex[0] - x * ex[1]; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b) }
  const en = (a: number, b: number) => [a * ex[0] - b * ex[1], a * ex[1] + b * ex[0]], A = a1 - a0, B = b1 - b0, lleno = superficie(p0) / (A * B)
  const cuadro = (x: number, z: number, m: number, f: number) => [[-m, -f], [m, -f], [m, f], [-m, f]].map(([i, j]) => [x + i * ex[0] - j * ex[1], z + i * ex[1] + j * ex[0]])
  M.idx = M.principal

  if (u === TECHUMBRE) { // losa sobre columnas
    const franjas = k > 12 ? MARCAS[k] : [CLARO], g = Math.min(1.1, alto * 0.22)
    franjas.forEach((f, i) => M.paredes(p0, cima - g * (i + 1) / franjas.length, cima - g * i / franjas.length, alto - g * i / franjas.length, f, d(LISO)))
    M.techo(anillos, cima, alto, ct, d(AZOTEA), ex); M.techo(anillos, cima - g, alto - g, CLARO, d(LISO), ex, true)
    const na = Math.min(4, Math.max(2, Math.round(A / 14))), nb = B > 9 ? 2 : 1
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
      const q = en(a0 + A * (0.12 + 0.76 * i / (na - 1)), nb === 1 ? (b0 + b1) / 2 : b0 + B * (0.2 + 0.6 * j))
      if (dentro(p0, q)) M.paredes(cuadro(q[0], q[1], 0.28, 0.28), suelo - 3, cima - g, alto - g, GRIS, d(LISO))
    }
    return
  }

  const iglesia = u === IGLESIA && solo && lleno > 0.86 && Math.min(A, B) < 34, nave = solo && lleno > 0.93 && t === 3 && (u === 0 || u === INDUSTRIA)
  if (iglesia || nave) { // techo de dos aguas; las naves anchas llevan varios
    const lar = A >= B, C = lar ? B : A, D = lar ? A : B, n = iglesia ? 1 : Math.max(1, Math.round(C / 30)), sube = iglesia ? Math.min(5.5, C * 0.36) : Math.min(2.8, C / n * 0.075)
    const alero = cima - sube * (iglesia ? 0.7 : 0.5), h = alero - suelo, q = (x: number, y: number) => lar ? en(a0 + x, b0 + y) : en(a0 + y, b0 + x)
    M.paredes([q(0, 0), q(D, 0), q(D, C), q(0, C)], suelo - 5, alero, h, c, d(MURO))
    for (let i = 0; i < n; i++) {
      const y0 = C * i / n, y1 = C * (i + 1) / n, ym = (y0 + y1) / 2, inc = Math.hypot(ym - y0, sube)
      for (const [y, lado] of [[y0, 1], [y1, -1]]) {
        const e = q(0, y), f = q(D, y), g = q(D, ym), j = q(0, ym), o = q(0, y + lado), nx = (e[0] - o[0]) * sube / inc, nz = (e[1] - o[1]) * sube / inc
        M.plano([[e[0], alero, e[1]], [f[0], alero, f[1]], [g[0], alero + sube, g[1]], [j[0], alero + sube, j[1]]], [nx, Math.abs(ym - y) / inc, nz], ct, [[0, h, 0], [D, h, 0], [D, h, inc], [0, h, inc]], d(AZOTEA))
      }
      for (const x of [0, D]) {
        const e = q(x, y0), f = q(x, y1), g = q(x, ym), o = q(x === 0 ? 1 : D - 1, y0)
        M.plano([[e[0], alero, e[1]], [f[0], alero, f[1]], [g[0], alero + sube, g[1]]], [e[0] - o[0], 0, e[1] - o[1]], c, [[0, h, C], [y1 - y0, h, C], [ym - y0, h + sube, C]], d(LISO))
      }
    }
    if (iglesia) { // una cruz al frente; de cuál lado queda el frente no se sabe
      const f = q(s > 0.5 ? 0.3 : D - 0.3, C / 2), y = alero + sube, ancho = lar ? [0.09, 0.09, 0.09, 0.55] : [0.09, 0.09, 0.55, 0.09]
      M.caja(cuadro(f[0], f[1], ancho[0], ancho[1]), y - 0.3, y + 2.2, suelo, CLARO, CLARO, d, LISO); M.caja(cuadro(f[0], f[1], ancho[2], ancho[3]), y + 1.35, y + 1.53, suelo, CLARO, CLARO, d, LISO)
    }
    return
  }

  const pretil = t === 0 ? 0.35 : 0.9
  let cuerpo = alto, arriba = p0
  if (t === 2 && solo) { // remate: cuarto de máquinas remetido o los últimos pisos escalonados; la altura total no cambia
    const paso = s * 7 % 1, rem = escalar(p0, paso < 0.45 ? 0.58 : 0.8), baja = paso < 0.45 ? 4.4 : Math.max(6, alto * 0.11)
    if (paso < 0.8 && rem.every((p) => dentro(p0, p))) {
      cuerpo = alto - baja; arriba = rem
      M.paredes(rem, cima - baja - 1, cima, alto, c, d(paso < 0.45 ? LISO : MURO)); M.techo([rem], cima - 0.5, alto, ct, d(AZOTEA), ex)
    }
  }
  if (u === HILERA && solo) { // casas en hilera: una sola huella, dividida cada 7 m a lo largo y cada 15 a lo ancho
    const lar = A > B, na = Math.max(1, Math.round(A / (lar ? 7 : 15))), nb = Math.max(1, Math.round(B / (lar ? 15 : 7))), ey = [-ex[1], ex[0]], neg = (v: number[]) => [-v[0], -v[1]]
    const r = (i: number, j: number, q: number) => azar(ax + i * 5.3 + q * 17.1, az + j * 9.1 - q * 3.7)
    const alta = (i: number, j: number) => alto > 5.4 && r(i, j, 1) < 0.28 ? alto - 2.7 : alto - r(i, j, 2) * 0.7
    M.idx = M.lejano
    M.paredes(p0, suelo - 5, cima, alto, c, d(MURO)); M.techo(anillos, cima - 0.35, alto, ct, d(AZOTEA), ex)
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
      let q = p0
      if (na > 1) { q = i ? recortar(q, neg(ex), -(a0 + A * i / na)) : q; q = i < na - 1 ? recortar(q, ex, a0 + A * (i + 1) / na) : q }
      if (nb > 1) { q = j ? recortar(q, neg(ey), -(b0 + B * j / nb)) : q; q = j < nb - 1 ? recortar(q, ey, b0 + B * (j + 1) / nb) : q }
      if (q.length < 3 || superficie(q) < 6) continue
      const h = alta(i, j), z = r(i, j, 3), muro = casas[Math.floor(z * casas.length)], dd = (parte: number) => [t, Math.floor(r(i, j, 4) * 255), parte + 4 * u, cm]
      M.idx = M.hileras
      // El muro entre dos casas sólo se dibuja en la más alta.
      M.paredes(q, suelo - 5, suelo + h, h, muro, dd(MURO), 0.05, (x, y) => {
        const a = (x * ex[0] + y * ex[1] - a0) / A * na, b = (x * ey[0] + y * ey[1] - b0) / B * nb
        return (i > 0 && Math.abs(a - i) < 1e-3 && alta(i - 1, j) >= h) || (i < na - 1 && Math.abs(a - i - 1) < 1e-3 && alta(i + 1, j) >= h)
          || (j > 0 && Math.abs(b - j) < 1e-3 && alta(i, j - 1) >= h) || (j < nb - 1 && Math.abs(b - j - 1) < 1e-3 && alta(i, j + 1) >= h)
      })
      M.techo([q], suelo + h - 0.3, h, ct.map((v) => Math.min(255, v * (0.82 + 0.36 * r(i, j, 5)))), dd(AZOTEA), ex)
      const m = escalar(q, 0.4)[0], o = [0, 1, 2, 3, 4, 5].map((n) => [m[0] + 0.55 * Math.cos(n * Math.PI / 3), m[1] + 0.55 * Math.sin(n * Math.PI / 3)]), tono = TINACOS[Math.floor(z * 5077) % TINACOS.length]
      M.idx = M.detalle
      if (r(i, j, 6) < 0.5 && o.every((p) => dentro(q, p))) M.caja(o, suelo + h - 0.3, suelo + h + 1.2, suelo, tono, tono, dd, LISO)
    }
    return
  }
  if (t === 0 && solo && u !== LOCAL && alto > 5.4 && lleno > 0.8 && Math.min(A, B) > 6.5 && A * B > 85 && s * 31 % 1 > 0.42) { // casas con la planta alta más chica y una terraza
    const lar = A > B * 0.8, inicio = s * 41 % 1 > 0.5, f = 0.52 + 0.24 * (s * 53 % 1), n = (lar ? ex : [-ex[1], ex[0]]).map((v) => inicio ? v : -v)
    const [r0, r1] = lar ? [a0, a1] : [b0, b1], k = inicio ? r0 + (r1 - r0) * f : -(r1 - (r1 - r0) * f), alta = recortar(p0, n, k), baja = recortar(p0, n.map((v) => -v), -k)
    if (alta.length > 2 && baja.length > 2) {
      M.paredes(p0, suelo - 5, suelo + 3.3, 3.3, c, d(MURO)); M.techo([baja], suelo + 3, 3.3, ct, d(AZOTEA), ex)
      M.paredes(alta, suelo + 3, cima, alto, c, d(MURO)); M.techo([alta], cima - pretil, alto, ct, d(AZOTEA), ex)
      if (s < 0.72) { // tinaco sobre la planta alta
        const o = [0, 1, 2, 3, 4, 5].map((j) => [Math.cos(j * Math.PI / 3), Math.sin(j * Math.PI / 3)]), m = escalar(alta, 0.35)[0], q = o.map(([x, z]) => [m[0] + 0.58 * x, m[1] + 0.58 * z]), tono = TINACOS[Math.floor(s * 5077) % TINACOS.length]
        M.idx = M.detalle
        if (q.every((p) => dentro(alta, p))) M.caja(q, cima - pretil, cima - pretil + 1.55, suelo, tono, tono, d, LISO)
      }
      return
    }
  }
  const tope = suelo + cuerpo
  for (const a of anillos) M.paredes(a, suelo - 5, tope, cuerpo, c, d(MURO))
  M.techo(anillos, tope - pretil, cuerpo, ct, d(AZOTEA), ex)

  // Balcones corridos en torres de vivienda y hoteles.
  if (t === 2 && solo && p0.length <= 16 && (u === DEPTO || u === HOTEL || (u === 0 && s > 0.6))) {
    const vuelo = ensanchar(p0, 0.95), l = derecho(p0), baranda = s * 13 % 1 > 0.7 ? 1.05 : 0.26, tono = s * 17 % 1 > 0.4 ? CLARO : c, todos = s * 29 % 1 > 0.5
    for (let y = 6.3; y < cuerpo - 2.5; y += 3.15) l.forEach((p, i) => {
      const j = (i + 1) % l.length, q = l[j], e = vuelo[i], f = vuelo[j], largo = Math.hypot(q[0] - p[0], q[1] - p[1])
      if (largo < 0.4 || (!todos && largo < L * 0.7)) return
      const n = [(q[1] - p[1]) / largo, 0, -(q[0] - p[0]) / largo], y0 = suelo + y, y1 = y0 + baranda, m = [[0, y, 1], [1, y, 1], [1, y, 1], [0, y, 1]]
      M.plano([[e[0], y0, e[1]], [f[0], y0, f[1]], [f[0], y1, f[1]], [e[0], y1, e[1]]], n, tono, m, d(LISO))
      M.plano([[p[0], y0, p[1]], [q[0], y0, q[1]], [f[0], y0, f[1]], [e[0], y0, e[1]]], [0, -1, 0], tono, m, d(LISO))
      if (baranda < 1) M.plano([[p[0], y1, p[1]], [q[0], y1, q[1]], [f[0], y1, f[1]], [e[0], y1, e[1]]], [0, 1, 0], tono, m, d(LISO))
    })
  }

  // Desde aquí, sólo de cerca.
  M.idx = M.detalle
  const marca = MARCAS[k] ?? []
  if (marca.length || (u === LOCAL && azar(az, ax) > 0.35)) { // letrero corrido sobre los aparadores
    const f = marca.length ? marca : [LETREROS[Math.floor(s * 7919) % LETREROS.length]], g = t === 3 || u === TIENDA ? 1.7 : 0.75, y = t === 3 || u === TIENDA ? Math.min(cuerpo - 0.2, 7.5) : Math.min(cuerpo - 0.2, 3.45), fuera = ensanchar(p0, 0.14)
    if (y > g + 1.5) f.forEach((x, i) => M.paredes(fuera, suelo + y - g * (i + 1) / f.length, suelo + y - g * i / f.length, y - g * i / f.length, x, d(LISO), 2.5))
  }
  const xs = p0.map((p) => p[0]), zs = p0.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), area = (x1 - x0) * (z1 - z0)
  const piso = tope - pretil, cuantos = t === 0 ? (s > 0.28 ? 1 : 0) : t === 2 ? 2 : Math.min(7, 1 + Math.floor(area / 420))
  for (let i = 0; i < cuantos; i++) {
    const r = (j: number) => azar(ax + i * 3.1, az + j * 7.7), x = x0 + (x1 - x0) * (0.2 + 0.6 * r(1)), z = z0 + (z1 - z0) * (0.2 + 0.6 * r(2))
    if (t === 0 && s < 0.72) { // tinaco
      const o = Array.from({ length: 6 }, (_, j) => [x + 0.58 * Math.cos(j * Math.PI / 3), z + 0.58 * Math.sin(j * Math.PI / 3)]), tono = TINACOS[Math.floor(s * 5077) % TINACOS.length]
      if (o.every((p) => dentro(p0, p))) M.caja(o, piso, piso + 1.55, suelo, tono, tono, d, LISO)
      continue
    }
    const m = t === 0 ? 1.1 + r(3) * 0.9 : t === 2 ? 2 + r(3) * 1.6 : 1.3 + r(3) * 2.6, q = cuadro(x, z, m, m * (0.6 + r(4) * 0.6)), h = t === 0 ? 1.5 : t === 2 ? 2 : 1.4 + r(5) * 1.4
    if (q.every((p) => dentro(p0, p)) && (arriba === p0 || q.every((p) => !dentro(arriba, p)))) M.caja(q, piso, piso + h, suelo, c, ct, d)
  }
}
