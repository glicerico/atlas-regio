// SPDX-License-Identifier: GPL-3.0-or-later
// Genera cada monumento en monumentos/<id>/ y lo copia al visor: npm run monumentos
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url)), WEB = join(AQUI, '../web')
const traer = async (m) => import(pathToFileURL(createRequire(join(WEB, 'x.js')).resolve(m)))
const { Document, NodeIO } = await traer('@gltf-transform/core')
const { EXTMeshoptCompression, KHRMeshQuantization } = await traer('@gltf-transform/extensions')
const { MeshoptEncoder, MeshoptDecoder } = await traer('meshoptimizer')
await MeshoptEncoder.ready; await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })

async function escribir(forma, nombre, ruta) {
  const d = new Document(), b = d.createBuffer()
  const dato = (t, a) => d.createAccessor().setType(t).setArray(a).setBuffer(b)
  const p = d.createPrimitive()
    .setAttribute('POSITION', dato('VEC3', Float32Array.from(forma.pos, (v) => Math.round(v * 128) / 128)))
    .setAttribute('NORMAL', dato('VEC3', Int8Array.from(forma.nor, (v) => Math.round(v * 127))).setNormalized(true))
    .setAttribute('COLOR_0', dato('VEC3', new Uint8Array(forma.col.map((v) => Math.round(v * 255)))).setNormalized(true))
    .setAttribute('_PANEL', dato('SCALAR', new Uint8Array(forma.pan)))
    .setIndices(dato('SCALAR', new Uint32Array(forma.idx)))
    .setMaterial(d.createMaterial(nombre).setMetallicFactor(0).setRoughnessFactor(0.6))
  d.createScene().addChild(d.createNode(nombre).setMesh(d.createMesh(nombre).addPrimitive(p)))
  d.createExtension(KHRMeshQuantization).setRequired(true)
  d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  await io.write(ruta, d)
  return { triangulos: forma.idx.length / 3, bytes: statSync(ruta).size, tope: Math.max(...forma.pos.filter((_, i) => i % 3 === 1)) }
}

const indice = []
for (const id of readdirSync(AQUI).filter((d) => existsSync(join(AQUI, d, 'modelo.mjs'))).sort()) {
  const m = await import(`./${id}/modelo.mjs`), dir = join(AQUI, id)
  const { visor, ...datos } = m.ficha
  const manifiesto = {
    version: 1, id, city_id: 'atlas-regio', author: 'glicerico', license: 'CC-BY-4.0', units: 'm', up: 'Y', base_y: 0,
    lod0: 'lod0.glb', lod1: 'lod1.glb', attributes: ['NORMAL', '_PANEL'], ...datos,
    panels: Object.fromEntries(Object.entries(m.PANELES).map(([n, [k]]) => [k, n])),
  }
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifiesto, null, 2) + '\n')
  // lod0 es el detallado y lod1 el ligero, como en los modelos de Atlas CDMX.
  for (const [archivo, detalle] of [['lod0.glb', true], ['lod1.glb', false]]) {
    const r = await escribir(m.construir(detalle), id, join(dir, archivo))
    if (r.bytes >= 300000) throw new Error(`${id}/${archivo} pesa ${r.bytes} bytes`)
    if (Math.abs(r.tope - datos.height_m) > 0.6) throw new Error(`${id}: mide ${r.tope} m, no ${datos.height_m}`)
    console.log(id, archivo, r.triangulos, 'triángulos', (r.bytes / 1000).toFixed(0), 'KB', r.tope.toFixed(1), 'm')
  }
  const sale = join(WEB, 'public/monumentos', id)
  mkdirSync(sale, { recursive: true })
  for (const a of ['lod0.glb', 'lod1.glb']) cpSync(join(dir, a), join(sale, a))
  indice.push({ id, nombre: datos.name, centro: datos.center, altura: datos.height_m, fuente: datos.height_source, paneles: manifiesto.panels, ...visor })
}
writeFileSync(join(WEB, 'public/monumentos/indice.json'), JSON.stringify(indice))
