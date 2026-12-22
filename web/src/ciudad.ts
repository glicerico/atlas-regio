// SPDX-License-Identifier: GPL-3.0-or-later
// Capa 3D de MapLibre dibujada con three.js: edificios, árboles y monumentos, con sol y sombras.
import { MercatorCoordinate, type CustomLayerInterface, type CustomRenderMethodInput, type CustomTerrainRenderInput, type Map as Mapa } from 'maplibre-gl'
import * as T from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { copas, edificios, monumento, U } from './materiales'
import { luz, type Sol } from './sol'
import type { Pedido, Tesela } from './trabajador'

export interface Monumento { id: string; nombre: string; centro: [number, number]; altura: number; estimada?: boolean; fuente: string; base: number; paneles: Record<string, string>; vista: { zoom: number; rumbo: number; inclinacion: number } }
export interface Area { id: string; nombre: string; ciudad: [number, number, number, number]; sierra: [number, number, number, number]; monumentos: Monumento[]; teselas: [number, number][] }

const MOVIL = matchMedia('(pointer: coarse)').matches
const RADIO = MOVIL ? 2600 : 5200 // metros alrededor de la vista donde hay edificios en 3D
const MAPA = MOVIL ? 2048 : 4096
const SUELO = MOVIL ? 1300 : 2600 // medio lado del área con sombras en el piso
const VERDES = ['#5f8f45', '#76a34d', '#4d7f42', '#83a552', '#5a9150', '#94ab58'].map((c) => new T.Color(c))

/** Copa de tres volúmenes suaves y un tronco, de 1 m de alto. */
function arbol(detalle: boolean) {
  const bola = (r: number, x: number, y: number, z: number, d: number) => {
    const g = new T.IcosahedronGeometry(r, d)
    g.deleteAttribute('uv')
    return g.scale(1, 0.86, 1).translate(x, y, z)
  }
  if (!detalle) return bola(0.36, 0, 0.6, 0, 0)
  const tronco = new T.CylinderGeometry(0.03, 0.045, 0.4, 4, 1, true).toNonIndexed()
  tronco.deleteAttribute('uv')
  return mergeGeometries([bola(0.31, 0, 0.66, 0, 1), bola(0.23, 0.2, 0.5, 0.06, 0), bola(0.22, -0.17, 0.52, -0.13, 0), tronco.translate(0, 0.2, 0)])!
}

interface Pieza { grupo: T.Group; casas: T.BufferGeometry; lejosIdx: number; x: number; z: number; cerca?: T.InstancedMesh; lejos?: T.InstancedMesh }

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
  private arbolCerca = arbol(true)
  private arbolLejos = arbol(false)
  readonly sombra = new Sombra()
  private modelos = new Map<string, { grupo: T.Object3D; nivel: 0 | 1 }>()
  private detallados = new Set<string>()
  private teselas: { x: number; y: number; cx: number; cz: number }[]
  private paso = { t: 0, x: 0, z: 0 }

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
    this.sombra.excluir = this.lineas
    this.sombra.iniciar(gl, this.dibujo, this.origen, this.escala)
    for (let i = 0; i < (MOVIL ? 2 : 4); i++) {
      const t = new Worker(new URL('./trabajador.ts', import.meta.url), { type: 'module' })
      t.onmessage = ({ data }: MessageEvent<Tesela>) => this.recibir(data)
      this.trabajadores.push(t)
    }
    for (const m of this.area.monumentos) void this.cargar(m, 1)
    mapa.on('move', () => this.pedir())
    mapa.on('moveend', () => this.pedir(true))
    this.pedir(true)
  }

  /** Nivel 1: modelo ligero, para verlo de lejos; nivel 0: el detallado, que lo sustituye al acercarse. */
  private async cargar(m: Monumento, nivel: 0 | 1) {
    if (nivel === 0) this.detallados.add(m.id)
    const g = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`monumentos/${m.id}/lod${nivel}.glb`)
      .catch((e) => { if (nivel === 0) this.detallados.delete(m.id); throw e })).scene
    if (nivel === 1 && this.modelos.get(m.id)?.nivel === 0) return
    const vidrios: number[] = []
    for (const [k, clase] of Object.entries(m.paneles)) vidrios[+k] = clase === 'vidrio' ? 1 : clase === 'vidrio-claro' ? 0.85 : clase === 'metal' ? 0.12 : 0
    const material = monumento(vidrios)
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
      for (const i of [p.cerca, p.lejos]) if (i) { i.geometry.dispose(); i.dispose() }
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
      const detalle = d < (MOVIL ? 700 : 1300)
      p.casas.setDrawRange(0, detalle ? Infinity : p.lejosIdx)
      if (p.cerca) p.cerca.visible = detalle
      if (p.lejos) p.lejos.visible = !detalle && d < (MOVIL ? 1700 : 3300) // más allá miden menos de un pixel
    }
    for (const m of this.area.monumentos) if (!this.detallados.has(m.id) && this.local(m.centro).distanceTo(this.foco) < (MOVIL ? 1200 : 2400)) void this.cargar(m, 0)
    if (this.foco.distanceTo(this.focoSombra) > SUELO * 0.18) this.ensuciar()
    if ([...this.piezas.values()].every(Boolean)) this.alListo()
  }

  private recibir(t: Tesela) {
    if (!t.pos) { this.piezas.delete(t.clave); return }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(t.pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(t.nor, 4, true))
    g.setAttribute('color', new T.BufferAttribute(t.col, 4, true))
    g.setAttribute('aMuro', new T.BufferAttribute(t.muro, 3))
    g.setAttribute('aDatos', new T.BufferAttribute(t.datos, 4))
    g.setAttribute('aManzana', new T.BufferAttribute(t.manzana, 1))
    g.setIndex(new T.BufferAttribute(t.idx, 1))
    g.computeBoundingSphere()
    const grupo = new T.Group(), casas = new T.Mesh(g, edificios)
    casas.castShadow = casas.receiveShadow = true
    grupo.add(casas)
    // El centro es el de la tesela: hay teselas sólo con árboles, sin edificios de donde sacarlo.
    const c = this.teselas.find((q) => `${q.x}/${q.y}` === t.clave)!, pieza: Pieza = { grupo, casas: g, lejosIdx: t.lejos, x: c.cx, z: c.cz }, n = t.arboles.length / 5
    if (n) {
      const m = new T.Matrix4(), q = new T.Quaternion(), arriba = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(), color = new T.Color()
      const base = new T.InstancedBufferAttribute(new Float32Array(n), 1)
      const hacer = (geo: T.BufferGeometry) => { const i = new T.InstancedMesh(geo.clone(), copas, n); i.geometry.setAttribute('aBase', base); i.castShadow = i.receiveShadow = true; grupo.add(i); return i }
      pieza.cerca = hacer(this.arbolCerca); pieza.lejos = hacer(this.arbolLejos)
      for (let i = 0; i < n; i++) {
        const [x, y, z, h, r] = t.arboles.subarray(i * 5, i * 5 + 5), alto = Math.min(h, 16) * 1.12, ancho = Math.min(alto, 4.5 + alto * 0.45) * (1 + r * 0.25)
        m.compose(v.set(x, y - 0.3, z), q.setFromAxisAngle(arriba, r * 6.28), s.set(ancho, alto, ancho))
        color.copy(VERDES[Math.floor(r * 997) % VERDES.length]).multiplyScalar(0.86 + 0.28 * ((r * 53) % 1))
        base.setX(i, y)
        for (const k of [pieza.cerca, pieza.lejos]) { k.setMatrixAt(i, m); k.setColorAt(i, color) }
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

  prerender(gl: WebGL2RenderingContext) {
    if (!this.sucia) return
    this.sucia = false
    this.focoSombra.copy(this.foco)
    const y = this.mapa.queryTerrainElevation(this.mapa.getCenter()) ?? 600, s = this.sol.shadow.camera
    const medio = SUELO * 0.9
    this.sol.target.position.set(this.foco.x, y, this.foco.z)
    this.sol.position.copy(this.sol.target.position).addScaledVector(U.uSol.value, 4000)
    Object.assign(s, { left: -medio, right: medio, top: medio, bottom: -medio, near: 500, far: 8000 }); s.updateProjectionMatrix()
    this.dibujo.resetState()
    // MapLibre recorta el rango de profundidad en `render`; el mapa de sombras necesita el rango completo.
    gl.depthRange(0, 1)
    this.dibujo.shadowMap.needsUpdate = true
    this.dibujo.setRenderTarget(this.vacio)
    this.dibujo.render(this.escena, this.ciega)
    this.dibujo.setRenderTarget(null)
    this.sombra.dibujar(this.escena, this.foco, U.uSol.value)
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
  private origen!: [number, number]; private escala!: number
  private uniformes = { uCorre: { value: new T.Vector2() }, uCanal: { value: new T.Vector3() } }
  private materiales = ['aMuro', 'arbol', 'monumento'].map((c) => new T.ShaderMaterial({
    uniforms: this.uniformes, side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    defines: { [`ES_${c.toUpperCase()}`]: 1 },
    vertexShader: /* glsl */ `uniform vec2 uCorre; uniform vec3 uCanal;
      #ifdef ES_AMURO
        attribute vec3 aMuro;
      #endif
      #ifdef ES_ARBOL
        attribute float aBase;
      #endif
      void main() {
        vec4 p = vec4(position, 1.); float h = 0.;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        p = modelMatrix * p;
        #ifdef ES_AMURO
          h = max(aMuro.y, 0.);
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
      uniform vec4 uTesela; uniform vec4 uMapa; out vec2 vUv;
      void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
        vec2 m = (uTesela.xy + q * uTesela.z - uMapa.xy) / uMapa.z; vUv = vec2(m.x * .5 + .5, .5 - m.y * .5); }`))
    gl.attachShader(p, compilar(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform sampler2D uSombra; uniform vec4 uLuz; in vec2 vUv; out vec4 c;
      void main() {
        vec2 b = min(vUv, 1. - vUv); float orilla = smoothstep(0., .06, min(b.x, b.y)), s = 0., o = 0.;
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

  dibujar(escena: T.Scene, foco: T.Vector3, sol: T.Vector3) {
    this.centro.copy(foco)
    this.camara.position.set(foco.x, 10000, foco.z)
    this.camara.up.set(0, 0, -1)
    this.camara.lookAt(foco.x, 0, foco.z)
    this.camara.updateMatrixWorld()
    const antes: [T.Mesh, T.Material][] = [], [muro, arbol, monumento] = this.materiales
    const lineas = this.excluir?.visible
    if (this.excluir) this.excluir.visible = false
    escena.traverseVisible((o) => { if (o instanceof T.Mesh) { antes.push([o, o.material as T.Material]); o.material = o instanceof T.InstancedMesh ? arbol : o.geometry.attributes.aMuro ? muro : monumento } })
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
    gl.uniform4f(this.lugar.uMapa, this.centro.x, this.centro.z, SUELO, 0)
    gl.uniform4f(this.lugar.uLuz, this.fuerza, this.noche, 1 / MAPA, 0)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textura); gl.uniform1i(this.lugar.uSombra, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.bindVertexArray(null)
  }
  render() {}
}
