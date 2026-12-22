// SPDX-License-Identifier: GPL-3.0-or-later
// Lee una tesela de ciudad.pmtiles y arma la geometría de sus edificios y árboles, fuera del hilo principal.
import { VectorTile } from '@mapbox/vector-tile'
import earcut from 'earcut'
import { PbfReader } from 'pbf'
import { PMTiles } from 'pmtiles'

export interface Pedido { url: string; x: number; y: number; origen: [number, number]; escala: number }
export interface Tesela {
  clave: string; pos: Float32Array; nor: Int8Array; col: Uint8Array; muro: Float32Array; datos: Uint8Array; manzana: Float32Array; idx: Uint32Array; lejos: number // índices sin los detalles de azotea
  arboles: Float32Array // x, y, z, altura, azar
}
const Z = 15, LADO = 1 / 2 ** Z
let archivo: PMTiles | undefined

// Colores decorativos: no describen el edificio real. En el orden casa, medio, torre, nave.
const lineal = (h: string) => [1, 3, 5].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * 255))
const MUROS = [
  ['#efe8dc', '#e6dccd', '#f4efe6', '#ddd2c2', '#eadfd0', '#e3ded4'],
  ['#e4ddd0', '#d9d4ca', '#ece7dd', '#cfc9be', '#ddd0c0'],
  ['#ccd3d6', '#dcd9d2', '#bcc7cd', '#e4e0d8', '#c5ccd0'],
  ['#dfdbd2', '#d3d0c8', '#e8e4db'],
].map((g) => g.map(lineal))
const TECHOS = [
  ['#e9e3d8', '#f3efe7', '#ddd5c8', '#d9b7a2', '#efe9df', '#cfc8bc', '#e6ddd0', '#cda28d'],
  ['#dcd7cd', '#e8e4db', '#cbc6bc', '#d5cdc1'],
  ['#b9bec0', '#c9cac7', '#d3d2cd'],
  ['#e7e4dd', '#d6d5d0', '#c7cacb', '#efece6'],
].map((g) => g.map(lineal))

/** Número repetible entre 0 y 1 a partir de la posición. */
const azar = (a: number, b: number) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s) }

self.onmessage = async ({ data }: MessageEvent<Pedido>) => {
  const { url, x: tx, y: ty, origen, escala } = data
  archivo ??= new PMTiles(url)
  const clave = `${tx}/${ty}`, cruda = await archivo.getZxy(Z, tx, ty).catch(() => undefined)
  if (!cruda) return void self.postMessage({ clave })
  const capas = new VectorTile(new PbfReader(new Uint8Array(cruda.data))).layers
  const pos: number[] = [], nor: number[] = [], col: number[] = [], muro: number[] = [], datos: number[] = [], detalle: number[] = []
  const manzanas: number[] = []
  let idx: number[] = [], manzana = 0
  const principal = idx
  const X = (v: number, e: number) => ((tx + v / e) * LADO - origen[0]) / escala, Y = (v: number, e: number) => ((ty + v / e) * LADO - origen[1]) / escala
  const punto = (p: number[], n: number[], c: number[], m: number[], d: number[]) => {
    pos.push(...p); nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); col.push(...c, 255); muro.push(...m); datos.push(...d); manzanas.push(manzana)
    return pos.length / 3 - 1
  }
  /** Agrega un triángulo con el giro que corresponde a su normal. */
  const cara = (a: number, b: number, c: number) => {
    const p = (i: number, j: number) => pos[i * 3 + j]
    const u = [0, 1, 2].map((j) => p(b, j) - p(a, j)), v = [0, 1, 2].map((j) => p(c, j) - p(a, j))
    const g = (u[1] * v[2] - u[2] * v[1]) * nor[a * 4] + (u[2] * v[0] - u[0] * v[2]) * nor[a * 4 + 1] + (u[0] * v[1] - u[1] * v[0]) * nor[a * 4 + 2]
    g > 0 ? idx.push(a, b, c) : idx.push(a, c, b)
  }
  const paredes = (a: number[][], y0: number, y1: number, alto: number, c: number[], d: number[]) => {
    let giro = 0
    a.forEach(([x, z], i) => { const [q, w] = a[(i + 1) % a.length]; giro += x * w - q * z })
    const l = giro > 0 ? a : [...a].reverse()
    l.forEach((p, i) => {
      const q = l[(i + 1) % l.length], dx = q[0] - p[0], dz = q[1] - p[1], largo = Math.hypot(dx, dz)
      if (largo < 0.05) return
      const n = [dz / largo, 0, -dx / largo]
      const v = [[p, y0, 0], [q, y0, largo], [q, y1, largo], [p, y1, 0]].map(([s, y, u]: any) =>
        punto([s[0], y, s[1]], n, c, [u, y - (y1 - alto), largo], d))
      cara(v[0], v[1], v[2]); cara(v[0], v[2], v[3])
    })
  }
  const techo = (anillos: number[][][], y: number, alto: number, c: number[], d: number[]) => {
    const plano = anillos.flat(2), hoyos: number[] = []
    let n = 0
    for (const a of anillos.slice(0, -1)) hoyos.push(n += a.length)
    const base = pos.length / 3
    for (const [x, z] of anillos.flat()) punto([x, y, z], [0, 1, 0], c, [x, alto, z], d)
    const t = earcut(plano, hoyos)
    for (let i = 0; i < t.length; i += 3) cara(base + t[i], base + t[i + 1], base + t[i + 2])
  }

  const ed = capas.edificios
  for (let i = 0; i < (ed?.length ?? 0); i++) {
    const f = ed.feature(i), { h, z, t, m } = f.properties as { h: number; z: number; t: number; m: number }, e = f.extent
    const alto = h / 10, suelo = z / 10, cm = Math.min(255, Math.round(alto))
    manzana = m + 1 // 0 significa sin manzana
    const anillos = f.loadGeometry().map((a) => a.slice(0, -1).map((p) => [X(p.x, e), Y(p.y, e)])).filter((a) => a.length > 2)
    if (!anillos.length) continue
    const [ax, az] = anillos[0][0], s = azar(ax, az), semilla = Math.floor(s * 255)
    const c = MUROS[t][Math.floor(s * 997) % MUROS[t].length], ct = TECHOS[t][Math.floor(s * 7919) % TECHOS[t].length]
    const pretil = t === 0 ? 0.35 : 0.9
    for (const a of anillos) paredes(a, suelo - 5, suelo + alto, alto, c, [t, semilla, 0, cm])
    techo(anillos, suelo + alto - pretil, alto, ct, [t, semilla, 1, cm])

    // Cuartos de azotea y equipos: decorativos, dentro de la huella.
    const xs = anillos[0].map((p) => p[0]), zs = anillos[0].map((p) => p[1])
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], area = (x1 - x0) * (z1 - z0)
    const cuantos = t === 0 ? (s > 0.45 ? 1 : 0) : Math.min(5, 1 + Math.floor(area / 700))
    const p0 = anillos[0], largo = (k: number) => Math.hypot(p0[(k + 1) % p0.length][0] - p0[k][0], p0[(k + 1) % p0.length][1] - p0[k][1])
    let w = 0
    p0.forEach((_, k) => { if (largo(k) > largo(w)) w = k })
    const L = largo(w), ex = [(p0[(w + 1) % p0.length][0] - p0[w][0]) / L, (p0[(w + 1) % p0.length][1] - p0[w][1]) / L]
    idx = detalle
    for (let k = 0; k < cuantos; k++) {
      const r = (j: number) => azar(ax + k * 3.1, az + j * 7.7)
      const cx = x0 + (x1 - x0) * (0.2 + 0.6 * r(1)), cz = z0 + (z1 - z0) * (0.2 + 0.6 * r(2))
      const tam = t === 0 ? 1.1 + r(3) * 0.9 : t === 2 ? 3 + r(3) * 3 : 1.8 + r(3) * 2.6, fondo = tam * (0.6 + r(4) * 0.6)
      const caja = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + (a * tam * ex[0] - b * fondo * ex[1]), cz + (a * tam * ex[1] + b * fondo * ex[0])])
      const dentro = (p: number[]) => { let q = false; for (let a = 0, b = p0.length - 1; a < p0.length; b = a++) if ((p0[a][1] > p[1]) !== (p0[b][1] > p[1]) && p[0] < (p0[b][0] - p0[a][0]) * (p[1] - p0[a][1]) / (p0[b][1] - p0[a][1]) + p0[a][0]) q = !q; return q }
      if (!caja.every(dentro)) continue
      const y0 = suelo + alto - pretil, a = t === 0 ? 1.5 : t === 2 ? 3.6 : 2.2
      paredes(caja, y0, y0 + a, alto + a, ct, [3, semilla, 2, cm])
      techo([caja], y0 + a, alto + a, ct, [3, semilla, 1, cm])
    }
    idx = principal
  }

  const ar = capas.arboles, arboles = new Float32Array((ar?.length ?? 0) * 5)
  for (let i = 0; i < (ar?.length ?? 0); i++) {
    const f = ar.feature(i), p = f.loadGeometry()[0][0], { h, z } = f.properties as { h: number; z: number }
    arboles.set([X(p.x, f.extent), z / 10, Y(p.y, f.extent), h / 10, azar(p.x, p.y)], i * 5)
  }
  const t: Tesela = { clave, pos: new Float32Array(pos), nor: new Int8Array(nor), col: new Uint8Array(col), muro: new Float32Array(muro),
    datos: new Uint8Array(datos), manzana: new Float32Array(manzanas), idx: new Uint32Array(principal.concat(detalle)), lejos: principal.length, arboles }
  ;(self as unknown as Worker).postMessage(t, [t.pos.buffer, t.nor.buffer, t.col.buffer, t.muro.buffer, t.datos.buffer, t.manzana.buffer, t.idx.buffer, t.arboles.buffer])
}
