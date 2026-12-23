// SPDX-License-Identifier: GPL-3.0-or-later
// Capa 3D de MapLibre dibujada con three.js: edificios, árboles y monumentos, con sol y sombras.
import { MercatorCoordinate, type CustomLayerInterface, type CustomRenderMethodInput, type CustomTerrainRenderInput, type Map as Mapa } from 'maplibre-gl'
import * as T from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Laser } from './laser'
import { copas, edificios, monumento, U, MURO } from './materiales'
import { luz, type Sol } from './sol'
import type { Lejania, Pedido, PedidoLejos, Tesela } from './trabajador'

export interface Monumento { id: string; nombre: string; categoria?: string; alias?: string[]; nota?: string; centro: [number, number]; altura: number; estimada?: boolean; iluminado?: boolean; lista?: boolean; // false: no sale en el menú
  fuente: string; base: number; paneles: Record<string, string>; vista: { zoom: number; rumbo: number; inclinacion: number } }
export interface Area { id: string; nombre: string; ciudad: [number, number, number, number]; sierra: [number, number, number, number]; monumentos: Monumento[]; teselas: [number, number][] }

const MOVIL = matchMedia('(pointer: coarse)').matches
const RADIO = MOVIL ? 2600 : 5200 // metros alrededor de la vista donde hay edificios en 3D
const MAPA = MOVIL ? 2048 : 4096
const SUELO = MOVIL ? 1300 : 2600 // medio lado del área con sombras en el piso, vista de cerca; de lejos crece
const INICIO = RADIO * 0.5, FIN = RADIO * 0.9 // entre estas distancias van desapareciendo las casas
const PIXEL = MOVIL ? 1 / 500 : 1 / 900 // una caja lejana se dibuja si mide más que esta parte de su distancia
const ARBOLES = MOVIL ? 1700 : 3300 // hasta dónde hay árboles; más allá miden menos de un pixel
const O = { uOrilla: { value: new T.Vector4(0, 0, INICIO, FIN) }, uPuestas: { value: null as T.DataTexture | null }, uHacia: { value: new T.Vector2() } }
// Las casas se hunden poco a poco entre INICIO y FIN, cada una a su distancia, para que la ciudad no
// termine en una línea recta. Los edificios grandes no: más allá los sustituyen las cajas de lejos.bin.
// Hacia la cámara (uHacia) duran más, porque ahí las casas del borde quedan en primer plano.
const QUEDA = /* glsl */ `uniform vec4 uOrilla; uniform vec2 uHacia;
  float queda(vec2 p, float s) {
    vec2 q = p - uOrilla.xy; float d = length(q), a = clamp(1.4 * dot(q, uHacia) / max(d, 1.), 0., 1.);
    vec2 r = mix(uOrilla.zw, vec2(${(RADIO * 0.85).toFixed(1)}, ${(RADIO * 1.05).toFixed(1)}), a);
    return 1. - smoothstep(0., .3, (d - r.x) / (r.y - r.x) - s * .7);
  }
`
const ARBOLEDA = /* glsl */ `float quedaArbol(vec2 p) { return 1. - smoothstep(0., .2, (distance(p, uOrilla.xy) / ${ARBOLES}. - .65) / .35 - fract(p.x * .37) * .8); }`
const HUNDE = /* glsl */ `if (aDatos.x < .5) { float k = 1. - queda((modelMatrix * vec4(position, 1.)).xz, aDatos.y / 255.); transformed.y -= max(aMuro.y, 0.) * k + 60. * pow(k, 8.); }`
const VERDES = ['#5c7d40', '#6d8a48', '#4b6d3c', '#7a9050', '#557a48', '#869553'].map((c) => new T.Color(c))

/** Árbol de 1 m de alto y 1 m de copa. Cada forma une varias bolas [x, y, z, radio] en una sola piel suave; sin forma, la versión de lejos. */
const COPAS = [
  [[0, 0.62, 0, 0.27], [0.27, 0.55, 0.07, 0.2], [-0.2, 0.62, -0.2, 0.21], [-0.14, 0.48, 0.24, 0.2], [0.1, 0.78, -0.08, 0.2], [0.1, 0.5, -0.27, 0.18], [-0.14, 0.76, 0.12, 0.19]], // redonda
  [[0, 0.58, 0, 0.25], [0.2, 0.44, -0.12, 0.19], [-0.2, 0.52, 0.08, 0.2], [0.07, 0.78, 0.05, 0.22], [0.13, 0.62, 0.17, 0.2], [-0.13, 0.74, -0.12, 0.21], [-0.02, 0.42, 0.22, 0.18]], // alta
  [[0.02, 0.62, 0, 0.25], [0.31, 0.62, -0.05, 0.19], [-0.28, 0.66, 0.12, 0.2], [0.07, 0.58, 0.29, 0.19], [-0.08, 0.6, -0.3, 0.19], [-0.08, 0.81, 0.02, 0.18], [0.18, 0.74, 0.14, 0.18]], // extendida
]
function arbol(bolas?: number[][]) {
  const g = bolas ? new T.BufferGeometry() : new T.IcosahedronGeometry(0.4, 0).scale(1, 0.8, 1).translate(0, 0.62, 0)
  if (!bolas) { // las normales radiales redondean el sombreado sin más triángulos
    const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3()
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(v.x, (v.y - 0.62) * 1.25, v.z).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
    g.deleteAttribute('uv')
    return g.setAttribute('aHoja', new T.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => T.MathUtils.smoothstep(p.getY(i), 0.25, 0.8)), 1))
  }
  const LADOS = 11, PISOS = 6, centro = new T.Vector3(0, 0.6, 0), pos: number[] = [], hoja: number[] = [], ix: number[] = [], d = new T.Vector3(), c = new T.Vector3()
  const piel = (lat: number, lon: number) => {
    d.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
    // Distancia a la que el rayo sale de cada bola, unidas con un máximo suave.
    const r = bolas.map(([x, y, z, q]) => { c.set(x, y, z).sub(centro); const b = c.dot(d), e = b * b - c.lengthSq() + q * q; return e > 0 ? b + Math.sqrt(e) : 0 })
    const s = r.reduce((t, v) => t + Math.max(v, 0) ** 9, 0) ** (1 / 9)
    pos.push(d.x * s, centro.y + d.y * s * (d.y < 0 ? 0.8 : 1), d.z * s)
    hoja.push(T.MathUtils.clamp((s - 0.27) * 3, 0, 0.45) + 0.55 * T.MathUtils.smoothstep(d.y, -0.7, 0.8)) // oscuro abajo y entre los bultos
  }
  piel(-Math.PI / 2, 0)
  for (let i = 0; i < PISOS; i++) for (let j = 0; j < LADOS; j++) piel(Math.PI * ((i + 1) / (PISOS + 1) - 0.5), (j + (i % 2) / 2) / LADOS * 2 * Math.PI)
  piel(Math.PI / 2, 0)
  const tope = pos.length / 3 - 1, en = (i: number, j: number) => 1 + i * LADOS + ((j + LADOS) % LADOS)
  for (let j = 0; j < LADOS; j++) {
    ix.push(0, en(0, j), en(0, j + 1), tope, en(PISOS - 1, j + 1), en(PISOS - 1, j))
    for (let i = 0; i < PISOS - 1; i++) { const k = i % 2; ix.push(en(i, j), en(i + 1, j - 1 + k), en(i + 1, j + k), en(i, j), en(i + 1, j + k), en(i, j + 1)) }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals()
  g.setAttribute('aHoja', new T.Float32BufferAttribute(hoja, 1))
  const tronco = new T.CylinderGeometry(0.022, 0.038, 0.5, 5, 1, true).translate(0, 0.25, 0)
  tronco.deleteAttribute('uv')
  tronco.setAttribute('aHoja', new T.Float32BufferAttribute(new Array(tronco.attributes.position.count).fill(-1), 1))
  return mergeGeometries([g, tronco])!
}

/** Si un rayo toca algún triángulo a menos de `lejos` metros. El Raycaster de three.js tarda varias veces más con tantos triángulos. */
function toca(g: T.BufferGeometry, { origin: o, direction: d }: T.Ray, lejos: number) {
  const e = g.boundingSphere!, al = e.center.clone().sub(o), medio = al.dot(d)
  if (medio + e.radius < 0 || medio - e.radius > lejos || al.lengthSq() - medio * medio > e.radius ** 2) return false
  const p = g.attributes.position.array, ix = g.index!.array, fin = Math.min(ix.length, g.drawRange.start + g.drawRange.count)
  for (let i = g.drawRange.start; i < fin; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, x = p[a], y = p[a + 1], z = p[a + 2]
    const ux = p[b] - x, uy = p[b + 1] - y, uz = p[b + 2] - z, vx = p[c] - x, vy = p[c + 1] - y, vz = p[c + 2] - z
    const nx = d.y * vz - d.z * vy, ny = d.z * vx - d.x * vz, nz = d.x * vy - d.y * vx, det = ux * nx + uy * ny + uz * nz
    if (Math.abs(det) < 1e-9) continue
    const tx = o.x - x, ty = o.y - y, tz = o.z - z, u = (tx * nx + ty * ny + tz * nz) / det
    if (u < 0 || u > 1) continue
    const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux, v = (d.x * qx + d.y * qy + d.z * qz) / det
    if (v < 0 || u + v > 1) continue
    const t = (vx * qx + vy * qy + vz * qz) / det
    if (t > 0 && t < lejos) return true
  }
  return false
}

/** Agrega código al vértice de un material sin tocar lo que ya hacía. */
function conVertice<M extends T.Material>(m: M, clave: string, antes: string, cambios: [string, string][], base = m.onBeforeCompile, previa = m.customProgramCacheKey()) {
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r)
    Object.assign(s.uniforms, O)
    for (const [a, b] of [['void main() {', `${antes}\nvoid main() {`], ...cambios]) {
      if (!s.vertexShader.includes(a)) throw new Error(`Falta ${a} en el shader`)
      s.vertexShader = s.vertexShader.replace(a, b)
    }
  }
  m.customProgramCacheKey = () => `${previa} ${clave}`
  return m
}
const HUNDIR: [string, string][] = [['#include <begin_vertex>', `#include <begin_vertex>\n${HUNDE}`]]
// Las cajas de lejos usan el mismo material que los edificios: mismo color, ventanas, noche y capas de datos.
const cajas = conVertice(edificios.clone(), 'cajas', `attribute vec4 aCaja, aLado, aTecho; uniform sampler2D uPuestas; vec4 datosCaja; vec3 muroCaja;
  vec3 girar(vec3 p) { float c = cos(aLado.z), s = sin(aLado.z); return vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c); }
  void armar() {
    float largo = abs(normal.x) > .5 ? aLado.y : aLado.x;
    datosCaja = vec4(aDatos.xy, aDatos.z + step(.5, normal.y), aDatos.w);
    muroCaja = normal.y > .5 ? vec3(position.x * aLado.x, aCaja.w, position.z * aLado.y) : vec3(((abs(normal.x) > .5 ? position.z : position.x) + .5) * largo, position.y * (aCaja.w + 5.) - 5., largo);
  }
  #define aDatos datosCaja
  #undef aMuro
  #define aMuro muroCaja`, [
  ['#include <color_vertex>', 'armar();\n#include <color_vertex>\nif (normal.y > .5) vColor = aTecho;'],
  ['#include <beginnormal_vertex>', 'vec3 objectNormal = girar(normal);'],
  // Si la tesela detallada ya está puesta, la caja se reduce a un punto.
  ['#include <begin_vertex>', `int lugar = int(aLado.w + .5);
    vec3 transformed = texelFetch(uPuestas, ivec2(lugar % 64, lugar / 64), 0).r > .5 ? vec3(0.) : girar(vec3(position.x * aLado.x, muroCaja.y, position.z * aLado.y)) + aCaja.xzy;`]],
  edificios.onBeforeCompile, edificios.customProgramCacheKey())
conVertice(edificios, 'orilla', QUEDA, HUNDIR)
conVertice(copas, 'orilla', QUEDA + ARBOLEDA, [['#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= quedaArbol(instanceMatrix[3].xz);']])
const profundidad = conVertice(new T.MeshDepthMaterial({ side: T.DoubleSide }), 'orilla', `${MURO} attribute vec4 aDatos; ${QUEDA}`, HUNDIR)

interface Pieza { grupo: T.Group; casas: T.BufferGeometry; cortes: number[]; x: number; z: number; cerca?: T.InstancedMesh[]; lejos?: T.InstancedMesh }

export class Ciudad implements CustomLayerInterface {
  id = 'ciudad'; type = 'custom' as const; renderingMode = '3d' as const
  private mapa!: Mapa
  private dibujo!: T.WebGLRenderer
  private escena = new T.Scene()
  private camara = new T.Camera()
  private sol = new T.DirectionalLight()
  private cielo = new T.HemisphereLight()
  private piezas = new Map<string, Pieza | null>()
  private trabajadores: Worker[] = []
  private origen: [number, number]
  private escala: number
  private aLocal = new T.Matrix4()
  private foco = new T.Vector3()
  private focoSombra = new T.Vector3(1e9, 0, 0)
  private sucia = true
  private lineas = new T.Group()
  private deCerca = true // de lejos no se dibujan edificios: serían una mancha gris
  private vacio = new T.WebGLRenderTarget(1, 1)
  private ciega = new T.OrthographicCamera(1e7, 1e7 + 1, 1, 0, 0, 1)
  private arbolCerca = COPAS.map(arbol)
  private arbolLejos = arbol()
  readonly sombra = new Sombra()
  private laser?: Laser
  private modelos = new Map<string, { grupo: T.Object3D; nivel: 0 | 1 }>()
  private detallados = new Set<string>()
  private ligeros = new Set<string>()
  private teselas: { x: number; y: number; cx: number; cz: number }[]
  private paso = { t: 0, x: 0, z: 0 }
  private lejania = new T.Group()
  private lugares = new Map<string, number>()
  private medio = SUELO

  constructor(private area: Area, private datos: string, private alListo: () => void) {
    const [o, s, e, n] = area.ciudad, c = MercatorCoordinate.fromLngLat([(o + e) / 2, (s + n) / 2])
    this.origen = [c.x, c.y]
    this.escala = c.meterInMercatorCoordinateUnits()
    const k = this.escala
    // Local: +X este, +Y arriba, +Z sur, en metros. Mercator: x este, y sur, z arriba.
    this.aLocal.set(k, 0, 0, c.x, 0, 0, k, c.y, 0, k, 0, 0, 0, 0, 0, 1)
    const lado = 1 / 2 ** 15
    this.teselas = area.teselas.map(([x, y]) => ({ x, y, cx: ((x + 0.5) * lado - c.x) / k, cz: ((y + 0.5) * lado - c.y) / k }))
  }

  local(p: [number, number], y = 0) {
    const m = MercatorCoordinate.fromLngLat(p)
    return new T.Vector3((m.x - this.origen[0]) / this.escala, y, (m.y - this.origen[1]) / this.escala)
  }

  onAdd(mapa: Mapa, gl: WebGL2RenderingContext) {
    this.mapa = mapa
    this.dibujo = new T.WebGLRenderer({ canvas: mapa.getCanvas(), context: gl })
    this.dibujo.autoClear = false
    this.dibujo.shadowMap.enabled = true
    this.dibujo.shadowMap.autoUpdate = false
    this.camara.matrixAutoUpdate = false
    this.sol.castShadow = true
    this.sol.shadow.mapSize.set(MAPA, MAPA)
    this.sol.shadow.bias = -0.0006
    this.sol.shadow.normalBias = 0.6
    this.escena.add(this.sol, this.sol.target, this.cielo)
    this.escena.add(this.lejania)
    this.sombra.excluir = this.lineas
    this.sombra.iniciar(gl, this.dibujo, this.origen, this.escala)
    for (let i = 0; i < (MOVIL ? 2 : 4); i++) {
      const t = new Worker(new URL('./trabajador.ts', import.meta.url), { type: 'module' })
      t.onmessage = ({ data }: MessageEvent<Tesela | Lejania>) => ('celdas' in data ? this.poblarLejania(data) : this.recibir(data))
      this.trabajadores.push(t)
    }
    const faro = this.area.monumentos.find((m) => m.id === 'faro-del-comercio')
    if (faro) this.laser = new Laser(mapa, this.local(faro.centro, faro.base + faro.altura))
    mapa.on('move', () => this.pedir())
    mapa.on('moveend', () => this.pedir(true))
    this.pedir(true)
  }

  /** Primero los monumentos cercanos; los demás, cuando la primera vista ya está completa. */
  private traerMonumentos(radio: number) {
    for (const m of this.area.monumentos) if (!this.ligeros.has(m.id) && this.local(m.centro).distanceTo(this.foco) < radio) { this.ligeros.add(m.id); void this.cargar(m, 1) }
  }

  /** Nivel 1: modelo ligero, para verlo de lejos; nivel 0: el detallado, que lo sustituye al acercarse. */
  private async cargar(m: Monumento, nivel: 0 | 1) {
    if (nivel === 0) this.detallados.add(m.id)
    const g = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`monumentos/${m.id}/lod${nivel}.glb`)
      .catch((e) => { if (nivel === 0) this.detallados.delete(m.id); throw e })).scene
    if (nivel === 1 && this.modelos.get(m.id)?.nivel === 0) return
    const material = monumento(m.paneles, m.altura, m.iluminado === false ? 0 : 1)
    g.position.copy(this.local(m.centro, m.base))
    g.traverse((o) => { if (o instanceof T.Mesh) { o.material = material; o.castShadow = o.receiveShadow = true; o.layers.enable(1); o.userData.base = m.base } })
    const previo = this.modelos.get(m.id)
    if (previo) { this.escena.remove(previo.grupo); previo.grupo.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); (o.material as T.Material).dispose() } }) }
    this.modelos.set(m.id, { grupo: g, nivel })
    this.escena.add(g)
    this.ensuciar()
  }

  /** Pide las teselas a menos de `radio` metros de un punto, de la más cercana a la más lejana. */
  private traer(x: number, z: number, radio: number) {
    this.teselas.map((t) => ({ t, d: Math.hypot(t.cx - x, t.cz - z) })).filter((t) => t.d < radio).sort((a, b) => a.d - b.d).forEach(({ t }, i) => {
      const k = `${t.x}/${t.y}`
      if (this.piezas.has(k)) return
      this.piezas.set(k, null)
      const p: Pedido = { url: new URL(`${this.datos}/ciudad.pmtiles`, document.baseURI).href, x: t.x, y: t.y, origen: this.origen, escala: this.escala }
      this.trabajadores[i % this.trabajadores.length].postMessage(p)
    })
  }

  /** Antes de volar a un lugar lejano, empieza a cargar lo que habrá alrededor. */
  adelantar(p: [number, number]) { const d = this.local(p); this.destino = d; this.traer(d.x, d.z, RADIO * 0.5) }
  private destino?: T.Vector3

  /** Libera la memoria de lo que quedó lejos, para poder recorrer toda la ciudad. */
  private soltar() {
    for (const [k, p] of this.piezas) {
      if (!p || Math.hypot(p.x - this.foco.x, p.z - this.foco.z) < RADIO * 1.7 || (this.destino && Math.hypot(p.x - this.destino.x, p.z - this.destino.z) < RADIO)) continue
      this.escena.remove(p.grupo)
      p.casas.dispose()
      for (const i of [...p.cerca ?? [], p.lejos]) if (i) { i.geometry.dispose(); i.dispose() }
      this.piezas.delete(k)
    }
  }

  private pedir(quieto = false) {
    const c = this.mapa.getCenter(), cerca = this.mapa.getZoom() > 12.4
    if (cerca !== this.deCerca) { this.deCerca = cerca; this.ensuciar() }
    this.foco.copy(this.local([c.lng, c.lat]))
    // En un vuelo rápido no se carga lo que sólo se ve pasar.
    const ahora = performance.now(), v = Math.hypot(this.foco.x - this.paso.x, this.foco.z - this.paso.z) / Math.max(ahora - this.paso.t, 1) * 1000
    this.paso = { t: ahora, x: this.foco.x, z: this.foco.z }
    if (quieto && !this.mapa.isMoving()) this.destino = undefined
    if (cerca && (quieto || v < 2500)) { this.traer(this.foco.x, this.foco.z, RADIO); this.soltar() }
    for (const p of this.piezas.values()) if (p) {
      const d = Math.hypot(p.x - this.foco.x, p.z - this.foco.z)
      p.grupo.visible = this.deCerca && d < RADIO * 1.25
      const detalle = d < (MOVIL ? 700 : 1300), hileras = d < (MOVIL ? 1000 : 1900), [, principal, medio, fin] = p.cortes
      p.casas.setDrawRange(hileras ? principal : 0, detalle ? Infinity : hileras ? fin - principal : medio)
      for (const i of p.cerca ?? []) i.visible = detalle
      if (p.lejos) p.lejos.visible = !detalle && d < ARBOLES
    }
    this.traerMonumentos(RADIO)
    for (const m of this.area.monumentos) if (!this.detallados.has(m.id) && this.local(m.centro).distanceTo(this.foco) < (MOVIL ? 1200 : 2400)) void this.cargar(m, 0)
    O.uOrilla.value.set(this.foco.x, this.foco.z, INICIO, FIN)
    const g = this.mapa.getBearing() * Math.PI / 180
    O.uHacia.value.set(-Math.sin(g), Math.cos(g)).multiplyScalar(Math.min(1, Math.max(0, (this.mapa.getPitch() - 30) / 40)))
    this.verLejania()
    // Con la vista alejada, la sombra del piso cubre hasta donde hay casas.
    const medio = Math.min(FIN, SUELO * Math.max(1, 2 ** (14.6 - this.mapa.getZoom())))
    if (Math.abs(medio / this.medio - 1) > 0.15 || (medio === SUELO && this.medio !== SUELO)) { this.medio = medio; this.ensuciar() }
    if (this.foco.distanceTo(this.focoSombra) > this.medio * 0.18) this.ensuciar()
    if ([...this.piezas.values()].every(Boolean)) {
      this.alListo()
      // La ciudad lejana baja al final, cuando la primera vista ya está completa.
      if (!this.pedida) { this.pedida = true; this.traerMonumentos(Infinity); this.trabajadores[0].postMessage({ lejos: new URL(`${this.datos}/lejos.bin`, document.baseURI).href, url: new URL(`${this.datos}/ciudad.pmtiles`, document.baseURI).href, origen: this.origen, escala: this.escala } satisfies PedidoLejos) }
    }
  }

  private pedida = false

  private poblarLejania({ lugares, celdas }: Lejania) {
    lugares.forEach((k, i) => this.lugares.set(k, i))
    O.uPuestas.value = new T.DataTexture(new Uint8Array(64 * Math.ceil(lugares.length / 64)), 64, Math.ceil(lugares.length / 64), T.RedFormat)
    O.uPuestas.value.needsUpdate = true
    const caja = new T.BoxGeometry().translate(0, 0.5, 0), indices = [...caja.index!.array].filter((_, i) => i < 18 || i > 23) // sin la cara de abajo
    for (const c of celdas) {
      const g = new T.InstancedBufferGeometry(), pon = (n: string, a: Float32Array | Uint8Array, k: number) => g.setAttribute(n, new T.InstancedBufferAttribute(a, k, a instanceof Uint8Array && n !== 'aDatos'))
      g.setIndex(indices); g.setAttribute('position', caja.attributes.position); g.setAttribute('normal', caja.attributes.normal)
      pon('aCaja', c.caja, 4); pon('aLado', c.lado, 4); pon('color', c.col, 4); pon('aTecho', c.techo, 4); pon('aDatos', c.datos, 4); pon('aManzana', c.manzana, 1)
      g.boundingSphere = new T.Sphere(new T.Vector3(c.x, 700, c.z), c.radio + 300)
      const m = new T.Mesh(g, cajas)
      m.userData.celda = c
      this.lejania.add(m)
    }
    this.verLejania()
    this.mapa.triggerRepaint()
  }

  /** Apaga las cajas donde ya está la tesela detallada y las que a su distancia no se notarían. */
  private verLejania() {
    const t = O.uPuestas.value
    this.lejania.visible = this.deCerca && !!t
    if (!t || !this.deCerca) return
    const antes = t.image.data as Uint8Array, d = new Uint8Array(antes.length)
    for (const [k, p] of this.piezas) if (p?.grupo.visible) { const i = this.lugares.get(k); if (i !== undefined) d[i] = 255 }
    if (d.some((v, i) => v !== antes[i])) { antes.set(d); t.needsUpdate = true }
    for (const m of this.lejania.children as T.Mesh<T.InstancedBufferGeometry>[]) {
      const { x, z, radio, tam } = m.userData.celda as Lejania['celdas'][number], minimo = Math.max(0, Math.hypot(x - this.foco.x, z - this.foco.z) - radio) * PIXEL
      let a = 0, b = tam.length
      while (a < b) { const c = (a + b) >> 1; if (tam[c] > minimo) a = c + 1; else b = c }
      m.geometry.instanceCount = a
      m.visible = a > 0
    }
  }

  private recibir(t: Tesela) {
    if (!t.pos) { this.piezas.delete(t.clave); return }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(t.pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(t.nor, 4, true))
    g.setAttribute('color', new T.BufferAttribute(t.col, 4, true))
    g.setAttribute('aMuro32', new T.BufferAttribute(t.muro, 4))
    g.setAttribute('aDatos', new T.BufferAttribute(t.datos, 4))
    g.setAttribute('aManzana', new T.BufferAttribute(t.manzana, 1))
    // Ya en la tarjeta gráfica, la copia en memoria sobra; posiciones e índices se usan para saber qué se tocó.
    for (const n of ['normal', 'color', 'aMuro32', 'aDatos', 'aManzana']) (g.attributes[n] as T.BufferAttribute).onUpload(function (this: { array: unknown }) { this.array = null })
    g.setIndex(new T.BufferAttribute(t.idx, 1))
    g.computeBoundingSphere()
    const grupo = new T.Group(), casas = new T.Mesh(g, edificios)
    casas.castShadow = casas.receiveShadow = true
    casas.customDepthMaterial = profundidad
    grupo.add(casas)
    // El centro es el de la tesela: hay teselas sólo con árboles, sin edificios de donde sacarlo.
    const c = this.teselas.find((q) => `${q.x}/${q.y}` === t.clave)!, pieza: Pieza = { grupo, casas: g, cortes: t.cortes, x: c.cx, z: c.cz }, n = t.arboles.length / 5
    if (n) {
      const m = new T.Matrix4(), q = new T.Quaternion(), arriba = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(), color = new T.Color()
      const forma = (i: number) => Math.floor(t.arboles[i * 5 + 4] * 7919) % COPAS.length, cuantos = COPAS.map(() => 0)
      for (let i = 0; i < n; i++) cuantos[forma(i)]++
      const hacer = (geo: T.BufferGeometry, k: number) => {
        const i = new T.InstancedMesh(geo.clone(), copas, k)
        i.geometry.setAttribute('aBase', new T.InstancedBufferAttribute(new Float32Array(k), 1)); i.castShadow = i.receiveShadow = true; grupo.add(i); return i
      }
      const cerca = pieza.cerca = this.arbolCerca.map((geo, k) => hacer(geo, cuantos[k])), lejos = pieza.lejos = hacer(this.arbolLejos, n)
      for (let i = 0; i < n; i++) {
        // Altura medida, sin exagerar; el ancho de copa se queda algo abajo de lo que muestra el mapa de copas, que junta árboles vecinos.
        const [x, y, z, h, r] = t.arboles.subarray(i * 5, i * 5 + 5), alto = Math.min(h, 16) + 0.3, ancho = (1.8 + alto * 0.65) * (0.85 + 0.3 * ((r * 31) % 1)), f = forma(i)
        m.compose(v.set(x, y - 0.3, z), q.setFromAxisAngle(arriba, r * 6.28), s.set(ancho, alto, ancho * (0.88 + 0.24 * ((r * 17) % 1))))
        color.copy(VERDES[Math.floor(r * 997) % VERDES.length]).multiplyScalar(0.86 + 0.28 * ((r * 53) % 1))
        for (const [k, j] of [[cerca[f], --cuantos[f]], [lejos, i]] as const) { k.setMatrixAt(j, m); k.setColorAt(j, color); k.geometry.attributes.aBase.setX(j, y) }
      }
    }
    this.piezas.set(t.clave, pieza)
    this.escena.add(grupo)
    this.pedir()
    this.ensuciar()
  }

  /** Pinta los edificios: con el color de su manzana, por altura, en tono neutro o al natural (null). */
  pintar(tema: null | { manzanas: (string | null)[] } | { rampa: string[]; cortes: number[] } | 'neutro') {
    if (!tema) U.uTema.value = 0
    else if (tema === 'neutro') U.uTema.value = 3
    else if ('manzanas' in tema) {
      const lado = 64, alto = Math.ceil((tema.manzanas.length + 1) / lado), d = new Uint8Array(lado * alto * 4), c = new T.Color()
      tema.manzanas.forEach((h, i) => { if (h) d.set([...c.set(h).toArray().map((v) => Math.round(v * 255)), 235], (i + 1) * 4) })
      U.uTabla.value?.dispose()
      U.uTabla.value = new T.DataTexture(d, lado, alto)
      U.uTabla.value.needsUpdate = true
      U.uTema.value = 1
    } else {
      tema.rampa.forEach((h, i) => U.uRampa.value[i].set(h))
      U.uCortes.value = tema.cortes
      U.uTema.value = 2
    }
    this.mapa?.triggerRepaint()
  }

  /** Líneas del metro como cinta elevada; lo que tapan los edificios se ve tenue. */
  ponerLineas(lineas: { color: string; obra?: number; p: [number, number, number][] }[]) {
    for (const l of lineas) {
      const v: number[] = [], ix: number[] = [], q = l.p.map(([x, y, z]) => this.local([x, y], z + 11)), a = l.obra ? 3.5 : 5
      q.forEach((p, i) => {
        const d = q[Math.min(i + 1, q.length - 1)].clone().sub(q[Math.max(i - 1, 0)]).setY(0).normalize()
        v.push(p.x - d.z * a, p.y, p.z + d.x * a, p.x + d.z * a, p.y, p.z - d.x * a)
        if (i) ix.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
      })
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix)
      for (const tenue of [true, false]) {
        const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: l.color, side: T.DoubleSide, transparent: true, opacity: tenue ? 0.35 : 1, depthTest: !tenue, depthWrite: !tenue }))
        m.renderOrder = tenue ? 1 : 2
        this.lineas.add(m)
      }
    }
    this.lineas.visible = false
    this.escena.add(this.lineas)
  }
  verLineas(si: boolean) { this.lineas.visible = si; this.mapa?.triggerRepaint() }

  ensuciar() { this.sucia = true; this.mapa?.triggerRepaint() }

  ponerSol(s: Sol) {
    const l = luz(s.altura), a = s.azimut * Math.PI / 180, h = Math.max(s.altura, 3.5) * Math.PI / 180
    U.uSol.value.set(Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h))
    U.uColorSol.value.setRGB(...l.sol, T.SRGBColorSpace).multiplyScalar(Math.min(1, l.luz / 2))
    U.uCielo.value.setRGB(...l.cielo, T.SRGBColorSpace); U.uHorizonte.value.setRGB(...l.horizonte, T.SRGBColorSpace); U.uBruma.value.setRGB(...l.bruma, T.SRGBColorSpace)
    U.uNoche.value = l.noche
    this.sol.color.setRGB(...l.sol, T.SRGBColorSpace); this.sol.intensity = l.luz
    this.cielo.color.setRGB(...l.cielo, T.SRGBColorSpace).lerp(new T.Color('#ffffff'), 0.45 * (1 - l.noche)); this.cielo.groundColor.setRGB(...l.suelo, T.SRGBColorSpace); this.cielo.intensity = l.ambiente
    this.sombra.fuerza = l.sombra; this.sombra.noche = l.noche
    this.ensuciar()
  }

  /** Monumento que se ve en un punto de la pantalla (o a menos de `margen` pixeles); lo tapan los edificios y el terreno, no los árboles. */
  monumentoEn(x: number, y: number, margen: number, suelo: [number, number]): Monumento | undefined {
    const { clientWidth: w, clientHeight: h } = this.mapa.getContainer(), ojo = U.uCam.value, rayo = new T.Raycaster(), v = new T.Vector4()
    const piso = this.local(suelo, this.mapa.queryTerrainElevation(suelo) ?? 0).distanceTo(ojo)
    const grupos = [...this.modelos].map(([id, m]) => ({ id, grupo: m.grupo }))
    // Primero el punto exacto; después, un anillo a su alrededor.
    for (let i = 0; i <= 8; i++) {
      const a = i * Math.PI / 4, r = i ? margen : 0
      v.set((x + Math.cos(a) * r) / w * 2 - 1, 1 - (y + Math.sin(a) * r) / h * 2, 0, 1).applyMatrix4(this.camara.projectionMatrixInverse)
      rayo.ray.origin.copy(ojo); rayo.ray.direction.set(v.x / v.w, v.y / v.w, v.z / v.w).sub(ojo).normalize(); rayo.far = Infinity
      let id = '', d = Infinity
      for (const g of grupos) { const t = rayo.intersectObject(g.grupo)[0]; if (t && t.distance < d) { d = t.distance; id = g.id } }
      if (!id || d > piso * 1.03 + 15) continue
      const tapado = [...this.piezas.values()].some((p) => p?.grupo.visible && toca(p.casas, rayo.ray, d - 1))
      return tapado ? undefined : this.area.monumentos.find((m) => m.id === id)
    }
  }

  prerender(gl: WebGL2RenderingContext) {
    if (!this.sucia) return
    this.sucia = false
    this.focoSombra.copy(this.foco)
    const y = this.mapa.queryTerrainElevation(this.mapa.getCenter()) ?? 600, s = this.sol.shadow.camera
    const medio = this.medio * 0.9, lejos = this.lejania.visible
    this.lejania.visible = false // las cajas no dan sombra
    this.sol.target.position.set(this.foco.x, y, this.foco.z)
    this.sol.position.copy(this.sol.target.position).addScaledVector(U.uSol.value, 4000)
    Object.assign(s, { left: -medio, right: medio, top: medio, bottom: -medio, near: Math.min(500, 3700 - medio), far: Math.max(8000, 4300 + medio) }); s.updateProjectionMatrix()
    this.dibujo.resetState()
    // MapLibre recorta el rango de profundidad en `render`; el mapa de sombras necesita el rango completo.
    gl.depthRange(0, 1)
    this.dibujo.shadowMap.needsUpdate = true
    this.dibujo.setRenderTarget(this.vacio)
    this.dibujo.render(this.escena, this.ciega)
    this.dibujo.setRenderTarget(null)
    this.sombra.dibujar(this.escena, this.foco, U.uSol.value, this.medio)
    this.lejania.visible = lejos
    this.dibujo.resetState()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  render(gl: WebGL2RenderingContext, e: CustomRenderMethodInput) {
    const m = new T.Matrix4().fromArray(e.defaultProjectionData.mainMatrix as unknown as number[]).multiply(this.aLocal)
    this.camara.projectionMatrix.copy(m)
    this.camara.projectionMatrixInverse.copy(m).invert()
    // Posición de la cámara: el punto que la matriz manda al infinito.
    const i = this.camara.projectionMatrixInverse, p = new T.Vector4(0, 0, 1, 0).applyMatrix4(i)
    U.uCam.value.set(p.x / p.w, p.y / p.w, p.z / p.w)
    const v = gl.getParameter(gl.VIEWPORT) as Int32Array
    this.dibujo.resetState()
    this.dibujo.setViewport(v[0], v[1], v[2], v[3])
    this.dibujo.render(this.escena, this.camara)
    this.laser?.dibujar(this.dibujo, this.camara, this.foco)
    this.dibujo.resetState()
  }
}

/** Sombra de la ciudad sobre el terreno: se dibuja una vez en un plano y MapLibre la tiende sobre el relieve. */
export class Sombra implements CustomLayerInterface {
  id = 'sombra-suelo'; type = 'custom' as const; renderingMode = '2d' as const
  terrainTileRevision = 0
  fuerza = 1; noche = 0
  excluir?: T.Object3D
  private mapa?: Mapa
  private dibujo!: T.WebGLRenderer
  private blanco!: T.WebGLRenderTarget
  private camara = new T.OrthographicCamera(-SUELO, SUELO, SUELO, -SUELO, 1, 20000)
  private programa!: WebGLProgram
  private vao!: WebGLVertexArrayObject
  private lugar: Record<string, WebGLUniformLocation | null> = {}
  private centro = new T.Vector3()
  private medio = SUELO
  private origen!: [number, number]; private escala!: number
  private uniformes = { uCorre: { value: new T.Vector2() }, uCanal: { value: new T.Vector3() } }
  private materiales = ['aMuro', 'arbol', 'monumento'].map((c) => new T.ShaderMaterial({
    uniforms: { ...this.uniformes, uOrilla: O.uOrilla, uHacia: O.uHacia }, side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    defines: { [`ES_${c.toUpperCase()}`]: 1 },
    vertexShader: /* glsl */ `uniform vec2 uCorre; uniform vec3 uCanal; ${QUEDA} ${ARBOLEDA}
      #ifdef ES_AMURO
        ${MURO} attribute vec4 aDatos;
      #endif
      #ifdef ES_ARBOL
        attribute float aBase;
      #endif
      void main() {
        vec4 p = vec4(position, 1.); float h = 0.;
        #ifdef USE_INSTANCING
          p.xyz *= quedaArbol(instanceMatrix[3].xz); p = instanceMatrix * p;
        #endif
        p = modelMatrix * p;
        #ifdef ES_AMURO
          h = max(aMuro.y, 0.) * (aDatos.x < .5 ? queda(p.xz, aDatos.y / 255.) : 1.);
        #endif
        #ifdef ES_ARBOL
          h = max(p.y - aBase, 0.);
        #endif
        #ifdef ES_MONUMENTO
          h = max(position.y, 0.);
        #endif
        p.xz += uCorre * h;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: 'uniform vec3 uCanal; void main() { gl_FragColor = vec4(uCanal, 1.); }',
  }))

  iniciar(gl: WebGL2RenderingContext, dibujo: T.WebGLRenderer, origen: [number, number], escala: number) {
    Object.assign(this, { dibujo, origen, escala })
    this.blanco = new T.WebGLRenderTarget(MAPA, MAPA, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })
    const compilar = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)!); return x }
    const p = this.programa = gl.createProgram()!
    gl.attachShader(p, compilar(gl.VERTEX_SHADER, `#version 300 es
      precision highp float; uniform vec4 uTesela; uniform vec4 uMapa; out vec2 vUv;
      void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
        vec2 m = (uTesela.xy + q * uTesela.z - uMapa.xy) / uMapa.z; vUv = vec2(m.x * .5 + .5, .5 - m.y * .5); }`))
    gl.attachShader(p, compilar(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform sampler2D uSombra; uniform vec4 uLuz, uMapa; in vec2 vUv; out vec4 c;
      void main() {
        float orilla = 1. - smoothstep(uMapa.w, 1., length(vUv * 2. - 1.)), s = 0., o = 0.;
        const vec2 G[8] = vec2[8](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1),vec2(.7,.7),vec2(-.7,.7),vec2(.7,-.7),vec2(-.7,-.7));
        for (int i = 0; i < 8; i++) { s += textureLod(uSombra, vUv + G[i] * uLuz.z * .9, 0.).r; o += textureLod(uSombra, vUv + G[i] * uLuz.z * 4., 2.).g; }
        s = s / 8. * uLuz.x; o = o / 8.;
        float a = orilla * (1. - (1. - .46 * s) * (1. - .2 * o));
        vec3 noche = vec3(.07, .09, .2); float n = uLuz.y * .74;
        c = vec4(mix(vec3(.13, .15, .27) * a, noche, n), 1. - (1. - a) * (1. - n));
      }`))
    gl.linkProgram(p)
    for (const n of ['uTesela', 'uMapa', 'uLuz', 'uSombra']) this.lugar[n] = gl.getUniformLocation(p, n)
    this.vao = gl.createVertexArray()!
  }

  onAdd(mapa: Mapa) { this.mapa = mapa }

  dibujar(escena: T.Scene, foco: T.Vector3, sol: T.Vector3, medio: number) {
    this.centro.copy(foco)
    if (medio !== this.medio) { this.medio = medio; Object.assign(this.camara, { left: -medio, right: medio, top: medio, bottom: -medio }); this.camara.updateProjectionMatrix() }
    this.camara.position.set(foco.x, 10000, foco.z)
    this.camara.up.set(0, 0, -1)
    this.camara.lookAt(foco.x, 0, foco.z)
    this.camara.updateMatrixWorld()
    const antes: [T.Mesh, T.Material][] = [], [muro, arbol, monumento] = this.materiales
    const lineas = this.excluir?.visible
    if (this.excluir) this.excluir.visible = false
    escena.traverseVisible((o) => { if (o instanceof T.Mesh) { antes.push([o, o.material as T.Material]); o.material = o instanceof T.InstancedMesh ? arbol : o.geometry.attributes.aMuro32 ? muro : monumento } })
    const previa = this.dibujo.shadowMap.enabled
    this.dibujo.shadowMap.enabled = false
    this.dibujo.setRenderTarget(this.blanco)
    this.dibujo.setClearColor(0, 0); this.dibujo.clear()
    this.uniformes.uCorre.value.set(-sol.x / sol.y, -sol.z / sol.y); this.uniformes.uCanal.value.set(1, 0, 0)
    this.dibujo.render(escena, this.camara)
    this.uniformes.uCorre.value.set(0, 0); this.uniformes.uCanal.value.set(0, 1, 0)
    this.dibujo.render(escena, this.camara)
    this.dibujo.setRenderTarget(null)
    this.dibujo.shadowMap.enabled = previa
    for (const [o, m] of antes) o.material = m
    if (this.excluir) this.excluir.visible = lineas!
    this.terrainTileRevision++
    this.mapa?.triggerRepaint()
  }

  /** Obliga a volver a dibujar el piso: MapLibre lo guarda y no nota el cambio de capas. */
  refrescar() { this.terrainTileRevision++; this.mapa?.triggerRepaint() }

  renderToTerrainTile(gl: WebGL2RenderingContext, { tileID }: CustomTerrainRenderInput) {
    const { x, y, z } = tileID.canonical, n = 2 ** z
    const textura = (this.dibujo.properties.get(this.blanco.texture) as { __webglTexture?: WebGLTexture }).__webglTexture
    if (!textura) return
    gl.useProgram(this.programa)
    gl.bindVertexArray(this.vao)
    // Relativo al origen local, para no perder precisión.
    gl.uniform4f(this.lugar.uTesela, (x / n - this.origen[0]) / this.escala, (y / n - this.origen[1]) / this.escala, 1 / n / this.escala, 0)
    gl.uniform4f(this.lugar.uMapa, this.centro.x, this.centro.z, this.medio, this.medio > SUELO ? 0.5 : 0.7)
    gl.uniform4f(this.lugar.uLuz, this.fuerza, this.noche, SUELO / this.medio / MAPA, 0)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textura); gl.uniform1i(this.lugar.uSombra, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.bindVertexArray(null)
  }
  render() {}
}
