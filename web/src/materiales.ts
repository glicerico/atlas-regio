// SPDX-License-Identifier: GPL-3.0-or-later
// Materiales de la ciudad: fachadas con ventanas, vidrio que refleja el cielo, copas de árbol y bruma.
import * as T from 'three'

export const U = {
  uCam: { value: new T.Vector3() }, uSol: { value: new T.Vector3(0, 1, 0) }, uColorSol: { value: new T.Color() },
  uCielo: { value: new T.Color() }, uHorizonte: { value: new T.Color() }, uBruma: { value: new T.Color() },
  uAlcance: { value: 9000 }, uNoche: { value: 0 },
  // 0 natural, 1 color de la manzana (uTabla), 2 color por altura, 3 ciudad en tono neutro para que destaquen líneas y puntos
  uTema: { value: 0 }, uTabla: { value: null as T.DataTexture | null },
  uRampa: { value: Array.from({ length: 5 }, () => new T.Color()) }, uCortes: { value: [0, 0, 0, 0] },
}
const COMUN = /* glsl */ `
uniform vec3 uCam, uSol, uColorSol, uCielo, uHorizonte, uBruma; uniform float uAlcance, uNoche;
varying vec3 vMundo;
float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 cieloEn(vec3 d) { return mix(uHorizonte, uCielo, smoothstep(-.05, .55, d.y)) + uColorSol * pow(max(dot(d, uSol), 0.), 90.) * 1.6; }
vec3 conBruma(vec3 c) {
  c = mix(c, 1. - .42 * exp(-(c - .58) / .42), step(.58, c)); // conserva detalle en lo muy iluminado
  float d = distance(uCam, vMundo) / uAlcance;
  vec3 v = normalize(vMundo - uCam);
  vec3 b = mix(uBruma, uHorizonte, .35) + uColorSol * pow(max(dot(v, uSol), 0.), 8.) * .12;
  return mix(c, b, 1. - exp(-pow(d, 1.35)));
}`
const FACHADA = /* glsl */ `
varying vec3 vMuro; varying vec4 vDatos, vTema; uniform float uTema;
float vidrio = 0., prendida = 0.;
void fachada(inout vec3 c) {
  float tipo = vDatos.x, s = vDatos.y / 255., v = vMuro.y;
  if (uTema > .5) c = mix(mix(c, vec3(.70, .69, .66), .75), vTema.rgb, vTema.a);
  if (vDatos.z > .5) { // azotea
    c *= .96 + .06 * azar(floor(vMuro.xz * .22));
    return;
  }
  bool torre = tipo > 1.5 && tipo < 2.5, cristal = torre && s < .62;
  vec2 lado = tipo < .5 ? vec2(4.4, 3.) : tipo < 1.5 ? vec2(3.6, 3.3) : torre ? (cristal ? vec2(2.4, 3.8) : vec2(4., 3.4)) : vec2(7., 40.);
  vec2 q = vec2(vMuro.x / vMuro.z * max(1., floor(vMuro.z / lado.x)), v / lado.y), id = floor(q), f = fract(q), w = fwidth(q);
  float cerca = 1. - smoothstep(.22, .75, max(w.x, w.y));
  vec4 m = tipo < .5 ? vec4(.3, .72, .34, .78) : tipo < 1.5 ? vec4(.16, .84, .3, .82) : cristal ? vec4(.035, .965, .13, 1.) : vec4(.1, .9, .24, .92);
  vec2 a = smoothstep(m.xz - w, m.xz + w, f) * (1. - smoothstep(m.yw - w, m.yw + w, f));
  float marco = a.x * a.y, medio = (m.y - m.x) * (m.w - m.z), r = azar(id + s * 91.);
  if (tipo < .5) { marco *= step(.42, r); medio *= .58; }
  if (tipo > 2.5) { marco = 0.; medio = 0.; c *= 1. - .05 * cerca * step(.93, fract(vMuro.x / 7.)); }
  float ventana = mix(medio, marco, cerca) * step(.2, v);
  vec3 tono = cristal ? mix(vec3(.05, .17, .29), vec3(.13, .33, .40), s * 1.6) : vec3(.20, .245, .27);
  tono *= mix(1., .72 + .56 * r, cerca);
  float claro = uTema > .5 ? .3 : 1.;
  c = mix(c, tono, claro * ventana * (tipo < .5 ? .62 : tipo < 1.5 ? .7 : .93));
  vidrio = claro * ventana * (cristal ? 1. : torre ? .55 : .3);
  prendida = ventana * mix(.15, step(.7, azar(id * 1.7 + s * 37.)), cerca);
  c *= mix(.7, 1., smoothstep(-1., 10., v)); // oscurece junto al suelo
}`

const reemplazar = (s: string, pares: [string, string][]) => pares.reduce((t, [a, b]) => {
  if (!t.includes(a)) throw new Error(`Falta ${a} en el shader`)
  return t.replace(a, b)
}, s)

function preparar(m: T.MeshLambertMaterial, o: { vertice?: string; atributos?: string; usa?: string; color?: string; salida?: string; clave: string }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = reemplazar(s.vertexShader, [
      ['#include <common>', `#include <common>\nvarying vec3 vMundo;\n${o.atributos ?? ''}`],
      ['#include <project_vertex>', `#include <project_vertex>
        vec4 vM = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          vM = instanceMatrix * vM;
        #endif
        vMundo = (modelMatrix * vM).xyz; ${o.vertice ?? ''}`]])
    s.fragmentShader = reemplazar(s.fragmentShader, [
      ['#include <common>', `#include <common>\n${COMUN}\n${o.usa ?? ''}`],
      ['#include <color_fragment>', `#include <color_fragment>\n${o.color ?? ''}`],
      ['#include <opaque_fragment>', `${o.salida ?? ''}\noutgoingLight = conBruma(outgoingLight);\n#include <opaque_fragment>`]])
  }
  m.customProgramCacheKey = () => o.clave
  return m
}
const REFLEJO = /* glsl */ `
  if (vidrio > .001) {
    vec3 mira = normalize(vMundo - uCam), n = normalize(normal), d = reflect(mira, n);
    float fr = .16 + .72 * pow(1. - abs(dot(n, mira)), 3.);
    outgoingLight = mix(outgoingLight, cieloEn(d) * (.55 + .45 * smoothstep(-.1, .3, d.y)), fr * vidrio);
  }
  outgoingLight += vec3(1., .72, .38) * prendida * uNoche * .85;`

export const edificios = preparar(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), {
  clave: 'edificios', atributos: `attribute vec3 aMuro; attribute vec4 aDatos; attribute float aManzana; varying vec3 vMuro; varying vec4 vDatos, vTema;
    uniform float uTema, uCortes[4]; uniform vec3 uRampa[5]; uniform sampler2D uTabla;`,
  vertice: `vMuro = aMuro; vDatos = aDatos; vTema = vec4(0.);
    if (uTema > .5 && uTema < 1.5) { int m = int(aManzana + .5); vTema = texelFetch(uTabla, ivec2(m % 64, m / 64), 0); }
    else if (uTema > 1.5 && uTema < 2.5) { int k = 0; for (int i = 0; i < 4; i++) if (aDatos.w >= uCortes[i]) k = i + 1; vTema = vec4(uRampa[k], .92); }`, usa: FACHADA, color: 'fachada(diffuseColor.rgb);', salida: REFLEJO })

export const copas = preparar(new T.MeshLambertMaterial({ color: '#ffffff' }), {
  clave: 'copas', atributos: 'varying float vAlto;', vertice: 'vAlto = position.y;', usa: 'varying float vAlto;',
  color: 'diffuseColor.rgb *= mix(.55, 1.12, smoothstep(.15, .95, vAlto));' })

/** Material de un monumento; `vidrios` dice cuánto refleja cada panel del estándar. */
export function monumento(vidrios: number[]) {
  const v = Array.from({ length: 8 }, (_, i) => vidrios[i] ?? 0).map((x) => x.toFixed(2)).join(', ')
  return preparar(new T.MeshLambertMaterial({ vertexColors: true }), {
    clave: `monumento ${v}`, atributos: 'attribute float _panel; varying float vPanel;', vertice: 'vPanel = _panel;',
    usa: `varying float vPanel; const float VIDRIOS[8] = float[8](${v}); float vidrio = 0., prendida = 0.;`,
    color: `vidrio = VIDRIOS[int(vPanel + .5)];
      vec2 casilla = floor(vec2(dot(vMundo.xz, vec2(.31, .23)), vMundo.y * .25));
      prendida = step(.3, vidrio) * step(.6, azar(casilla)) * .8;`,
    salida: REFLEJO })
}
