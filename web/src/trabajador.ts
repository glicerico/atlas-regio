// SPDX-License-Identifier: GPL-3.0-or-later
// Lee una tesela de ciudad.pmtiles y arma la geometría de sus edificios y árboles, fuera del hilo principal.
import { VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'
import { PMTiles } from 'pmtiles'
import { azar, levantar, lineal, Malla } from './edificio'

export interface Pedido { url: string; x: number; y: number; origen: [number, number]; escala: number }
export interface Tesela {
  clave: string; pos: Float32Array; nor: Int8Array; col: Uint8Array; muro: Int16Array; datos: Uint8Array; manzana: Float32Array; idx: Uint32Array; cortes: number[] // dónde empieza cada grupo de índices (ver Malla en edificio.ts)
  arboles: Float32Array // x, y, z, altura, azar
}
/** Edificios grandes o altos de toda la zona, por celdas de unos 4 km, para verlos más allá de las teselas. */
export interface PedidoLejos { lejos: string; url: string; origen: [number, number]; escala: number }
export interface Celda { x: number; z: number; radio: number; caja: Float32Array; lado: Float32Array; col: Uint8Array; techo: Uint8Array; datos: Uint8Array; manzana: Float32Array; tam: Float32Array } // de mayor a menor tamaño
export interface Lejania { lugares: string[]; celdas: Celda[] }
const Z = 15, LADO = 1 / 2 ** Z
let archivo: PMTiles | undefined, techos: Promise<number[][]> | undefined

// Colores de muro, decorativos: no describen el edificio real. En el orden casa, medio, torre, nave.
const MUROS = [
  ['#f6f3ec', '#efe8dc', '#f4efe6', '#e9e6df', '#e8d9bd', '#dcc6a4', '#d5d4d0', '#c4c3bf', '#f1e4c8', '#cfae86', '#c98f6f', '#e6c98f', '#dbb5a2', '#b9c9c4', '#a9bccb', '#c9cfae'],
  ['#efebe2', '#e4ddd0', '#d9d4ca', '#c3c0ba', '#dccbb0', '#cdb491', '#c9a284', '#b3bcc0'],
  ['#ccd3d6', '#dcd9d2', '#bcc7cd', '#e4e0d8', '#c5ccd0'],
  ['#dfdbd2', '#d3d0c8', '#e8e4db'],
].map((g) => g.map(lineal))

/** Medidas sobre el muro en 1/32 de metro, de cuatro en cuatro: ocupan un tercio menos. El sombreador las divide (ver MURO en materiales.ts). */
const enteros = (v: number[]) => { const s = new Int16Array(v.length / 3 * 4); v.forEach((x, i) => { s[Math.floor(i / 3) * 4 + i % 3] = Math.max(-32768, Math.min(32767, Math.round(x * 32))) }); return s }
/** Semilla y colores de un edificio, a partir de su primer vértice: así la caja de lejos y el detallado son iguales. */
const aspecto = (ax: number, az: number, t: number, u: number, techo?: number[]) => {
  const g = MUROS[u === 6 ? 3 : t], s = azar(ax, az), c = g[Math.floor(s * 997) % g.length] // los hospitales, en tonos claros
  return { s, semilla: Math.floor(s * 255), c, ct: (techo ?? c).map((v) => Math.min(255, v * (0.94 + 0.12 * azar(az, ax)))) }
}
/** La paleta de techos sale de la imagen de satélite (pipeline/techos.py) y viaja en los metadatos de ciudad.pmtiles. */
const leerTechos = () => techos ??= archivo!.getMetadata().then((m) => (m as { techos: string[] }).techos.map(lineal)).catch(() => { techos = undefined; return [] })

/** Abre lejos.bin (el formato está en pipeline/lejos.py). */
async function lejania({ lejos, url, origen, escala }: PedidoLejos) {
  archivo ??= new PMTiles(url)
  const paleta = await leerTechos()
  const r = await fetch(lejos)
  if (!r.ok) return
  const b = await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [nt, n] = new Uint32Array(b, 0, 2), tes = new Uint16Array(b, 8, nt * 3), u = new Uint8Array(b, 8 + nt * 6), signo = new Int8Array(b, 8 + nt * 6)
  const dos = (c: number, i: number) => u[2 * c * n + i] | (u[(2 * c + 1) * n + i] << 8), uno = (c: number, i: number) => u[(10 + c) * n + i]
  const lugares: string[] = [], grupos = new Map<string, number[][]>()
  for (let k = 0, i = 0; k < nt; k++) {
    const tx = tes[k * 3], ty = tes[k * 3 + 1], celda = `${tx >> 2}/${ty >> 2}`
    if (!grupos.has(celda)) grupos.set(celda, [])
    lugares.push(`${tx}/${ty}`)
    for (const fin = i + tes[k * 3 + 2]; i < fin; i++) {
      const ax = ((tx + (dos(0, i) - 8192) / 8192) * LADO - origen[0]) / escala, az = ((ty + (dos(1, i) - 8192) / 8192) * LADO - origen[1]) / escala
      const d = (c: number) => { const v = signo[(10 + c) * n + i]; return v * Math.abs(v) / 64 }, l = (c: number) => uno(c, i) ** 2 / 128
      const alto = dos(2, i) / 10, t = uno(5, i), { semilla, c, ct } = aspecto(ax, az, t, uno(7, i), paleta[uno(6, i)])
      grupos.get(celda)!.push([ax + d(0), az + d(1), dos(3, i) / 10, alto, l(2), l(3), uno(4, i) / 255 * Math.PI / 2, k, ...c, ...ct, t, semilla, Math.min(255, Math.round(alto)), dos(4, i), Math.max(alto, Math.sqrt(l(2) * l(3)) / 8), 4 * uno(7, i)])
    }
  }
  const celdas = [...grupos.values()].map((g): Celda => {
    g.sort((p, q) => q[18] - p[18])
    const junta = (f: (e: number[]) => number[]) => g.flatMap(f), xs = g.map((e) => e[0]), zs = g.map((e) => e[1]), medio = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2
    const x = medio(xs), z = medio(zs)
    return { x, z, radio: Math.max(...g.map((e) => Math.hypot(e[0] - x, e[1] - z))) + 400, caja: new Float32Array(junta((e) => e.slice(0, 4))), lado: new Float32Array(junta((e) => e.slice(4, 8))),
      col: new Uint8Array(junta((e) => [e[8], e[9], e[10], 255])), techo: new Uint8Array(junta((e) => [e[11], e[12], e[13], 255])), datos: new Uint8Array(junta((e) => [e[14], e[15], e[19], e[16]])),
      manzana: new Float32Array(junta((e) => [e[17]])), tam: new Float32Array(junta((e) => [e[18]])) }
  })
  ;(self as unknown as Worker).postMessage({ lugares, celdas } satisfies Lejania, celdas.flatMap((c) => [c.caja, c.lado, c.col, c.techo, c.datos, c.manzana, c.tam].map((a) => a.buffer as ArrayBuffer)))
}

self.onmessage = async ({ data }: MessageEvent<Pedido | PedidoLejos>) => {
  if ('lejos' in data) return void lejania(data).catch(console.warn) // sin este archivo el mapa funciona igual
  const { url, x: tx, y: ty, origen, escala } = data
  archivo ??= new PMTiles(url)
  const clave = `${tx}/${ty}`, cruda = await archivo.getZxy(Z, tx, ty).catch(() => undefined)
  if (!cruda) return void self.postMessage({ clave })
  const capas = new VectorTile(new PbfReader(new Uint8Array(cruda.data))).layers
  const M = new Malla()
  const X = (v: number, e: number) => ((tx + v / e) * LADO - origen[0]) / escala, Y = (v: number, e: number) => ((ty + v / e) * LADO - origen[1]) / escala
  const ed = capas.edificios, paleta = await leerTechos()
  for (let i = 0; i < (ed?.length ?? 0); i++) {
    const f = ed.feature(i), { h, z, t, m, c: color, u = 0, k = 0 } = f.properties as { h: number; z: number; t: number; m: number; c: number; u?: number; k?: number }, e = f.extent
    const anillos = f.loadGeometry().map((a) => a.slice(0, -1).map((p) => [X(p.x, e), Y(p.y, e)])).filter((a) => a.length > 2)
    if (!anillos.length) continue
    M.manzana = m + 1 // 0 significa sin manzana
    levantar(M, anillos, { alto: h / 10, suelo: z / 10, t, u, k, casas: MUROS[0], ...aspecto(anillos[0][0][0], anillos[0][0][1], t, u, paleta[color]) })
  }

  const ar = capas.arboles, arboles = new Float32Array((ar?.length ?? 0) * 5)
  for (let i = 0; i < (ar?.length ?? 0); i++) {
    const f = ar.feature(i), p = f.loadGeometry()[0][0], { h, z } = f.properties as { h: number; z: number }
    arboles.set([X(p.x, f.extent), z / 10, Y(p.y, f.extent), h / 10, azar(p.x, p.y)], i * 5)
  }
  const grupos = [M.lejano, M.principal, M.hileras, M.detalle]
  const t: Tesela = { clave, pos: new Float32Array(M.pos), nor: new Int8Array(M.nor), col: new Uint8Array(M.col), muro: enteros(M.muro),
    datos: new Uint8Array(M.datos), manzana: new Float32Array(M.manzanas), idx: new Uint32Array(grupos.reduce((s, g) => s + g.length, 0)), cortes: [], arboles }
  let n = 0
  for (const g of grupos) { t.cortes.push(n); t.idx.set(g, n); n += g.length }
  ;(self as unknown as Worker).postMessage(t, [t.pos.buffer, t.nor.buffer, t.col.buffer, t.muro.buffer, t.datos.buffer, t.manzana.buffer, t.idx.buffer, t.arboles.buffer])
}
