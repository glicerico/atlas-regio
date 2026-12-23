// SPDX-License-Identifier: GPL-3.0-or-later
// El rayo verde del Faro del Comercio: de noche sale de la punta de la torre y gira despacio.
import type { Map as Mapa } from 'maplibre-gl'
import * as T from 'three'
import { U } from './materiales'

const LARGO = 5000, ALCANCE = 6000, VUELTA = 60, CUADRO = 100 // metros, metros, segundos por vuelta, ms entre cuadros
const BASE = /* glsl */ `uniform vec3 uCam, uPunta; uniform float uGiro; varying vec2 vUv; varying float vBrillo;`
const material = (propias: Record<string, T.IUniform>, vertice: string, fragmento: string) => new T.ShaderMaterial({
  uniforms: { uCam: U.uCam, uNoche: U.uNoche, ...propias }, side: T.DoubleSide, transparent: true, depthWrite: false,
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  vertexShader: `${BASE} void main() { ${vertice} }`, fragmentShader: `uniform float uNoche; varying vec2 vUv; varying float vBrillo; void main() { float a; ${fragmento} gl_FragColor = vec4(vec3(.16, 1., .4) * a * vBrillo * smoothstep(.5, 1., uNoche), 0.); }`,
})

export class Laser {
  private escena = new T.Scene()
  private giro = { value: 2 }
  private quieto = matchMedia('(prefers-reduced-motion: reduce)')
  private reloj = 0
  private q = new T.Vector4()

  constructor(private mapa: Mapa, private punta: T.Vector3) {
    const u = { uPunta: { value: punta }, uGiro: this.giro }
    // Cinta que siempre da la cara a la cámara; de lejos conserva un grosor de un par de pixeles.
    const haz = new T.Mesh(new T.PlaneGeometry(2, 1, 1, 32), material(u, /* glsl */ `
      float s = position.y + .5; vec3 d = vec3(cos(uGiro), .012, sin(uGiro)), p = uPunta + d * s * s * ${LARGO}., m = p - uCam; float r = length(m);
      p += normalize(cross(d, m)) * position.x * max(1., r * .004);
      vUv = vec2(position.x, s * s); vBrillo = exp(-r / 7000.) * (.75 + .6 * pow(max(dot(d, -m / r), 0.), 3.));
      gl_Position = projectionMatrix * vec4(p, 1.);`,
    `float x = abs(vUv.x); a = (.8 * exp(-x * x * 60.) + .13 * pow(1. - x, 2.)) * pow(1. - vUv.y, 1.4);`))
    const halo = new T.Mesh(new T.PlaneGeometry(2, 2), material(u, /* glsl */ `
      vec3 m = uPunta - uCam; float r = length(m); vec3 l = normalize(cross(m, vec3(0., 1., 0.))), a = normalize(cross(l, m)); m /= r;
      vUv = position.xy; vBrillo = exp(-r / 7000.);
      gl_Position = projectionMatrix * vec4(uPunta - m * 4. + (l * position.x + a * position.y) * max(7., r * .016), 1.);`,
    `float x = length(vUv); a = .9 * exp(-x * x * 40.) + .22 * pow(max(1. - x, 0.), 2.5);`))
    for (const o of [haz, halo]) { o.frustumCulled = false; this.escena.add(o) }
  }

  dibujar(dibujo: T.WebGLRenderer, camara: T.Camera, foco: T.Vector3) {
    if (U.uNoche.value < 0.5 || Math.hypot(foco.x - this.punta.x, foco.z - this.punta.z) > ALCANCE) return
    if (!this.quieto.matches) this.giro.value = (performance.now() / 1000 / VUELTA * Math.PI * 2) % (Math.PI * 2)
    dibujo.render(this.escena, camara)
    if (this.quieto.matches || this.reloj) return
    // Sólo pide más cuadros mientras la punta o el rayo caen dentro del encuadre.
    const se = (d: number) => {
      const q = this.q.set(this.punta.x + Math.cos(this.giro.value) * d, this.punta.y, this.punta.z + Math.sin(this.giro.value) * d, 1).applyMatrix4(camara.projectionMatrix)
      return q.w > 0 && Math.abs(q.x) < q.w * 1.1 && Math.abs(q.y) < q.w * 1.1
    }
    if (![0, 60, 120, 200, 300, 450, 700, 1000, 1500, 2200, 3200].some(se)) return
    this.reloj = window.setTimeout(() => { this.reloj = 0; this.mapa.triggerRepaint() }, CUADRO)
  }
}
