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
/** Posición sobre el muro; viaja en 1/32 de metro (ver trabajador.ts). */
export const MURO = `attribute vec3 aMuro32;
#define aMuro (aMuro32 / 32.)
`
// El dibujo de cada fachada sale del tipo (vDatos.x) y del uso (vDatos.z = parte + 4 * uso; ver edificio.ts).
const FACHADA = /* glsl */ `
varying vec3 vMuro; varying vec4 vDatos, vTema; uniform float uTema;
float vidrio = 0., prendida = 0.;
float hueco(vec2 f, vec4 m, vec2 w) { vec2 a = smoothstep(m.xz - w, m.xz + w, f) * (1. - smoothstep(m.yw - w, m.yw + w, f)); return a.x * a.y; }
void fachada(inout vec3 c) {
  float tipo = vDatos.x, s = vDatos.y / 255., v = vMuro.y, L = vMuro.z, alto = vDatos.w, claro = uTema > .5 ? .3 : 1.;
  int uso = int(vDatos.z * .25 + .02); float parte = vDatos.z - 4. * float(uso);
  if (uTema > .5) c = mix(mix(c, vec3(.70, .69, .66), .75), vTema.rgb, vTema.a);
  if (parte > .5) {
    if (parte > 2.5) return; // liso
    c *= .96 + .06 * azar(floor(vMuro.xz * .22));
    if (tipo > 2.5 && parte < 1.5 && (uso == 0 || uso == 8)) { // lámina acanalada con tiras de tragaluz
      float w = fwidth(vMuro.x), x = fract(vMuro.x / 9. + s);
      c *= 1. - .13 * (1. - smoothstep(.25, .8, w)) * step(.5, fract(vMuro.x));
      if (s > .35) c = mix(c, vec3(.80, .85, .84), .5 * claro * smoothstep(.06 + w * .1, .06 - w * .1, abs(x - .5)) * step(.12, fract(vMuro.z * .04 + s)));
    }
    if (uTema < .5) c *= vec3(1.14, 1.19, 1.08); // con el sol bajo los techos sólo reciben la luz azul del cielo
    return;
  }
  bool casa = tipo < .5 || uso == 12, torre = tipo > 1.5 && tipo < 2.5, nave = tipo > 2.5 || uso == 9;
  bool cristal = torre && s < (uso == 3 ? .8 : uso == 1 ? .16 : uso == 4 || uso == 6 ? .3 : .5);
  // Módulo de fachada en metros; hueco (izquierda, derecha, abajo, arriba) en fracción del módulo; peso del vidrio.
  vec2 lado = casa ? vec2(uso == 12 ? 3.2 : 4.4, 3.) : torre ? (cristal ? vec2(2.4, 3.8) : vec2(4., 3.4)) : nave ? vec2(8., 1e3) : vec2(3.6, 3.3);
  vec4 m = casa ? vec4(.3, .72, .34, .78) : torre ? (cristal ? vec4(.035, .965, .13, 1.) : vec4(.1, .9, .24, .92)) : vec4(.16, .84, .3, .82);
  float peso = casa ? .62 : torre ? .93 : .7;
  bool corrida = false, balcon = false, calle = false;
  if (!cristal && !nave) {
    if (uso == 1) { balcon = !casa; if (balcon) { lado = vec2(5.4, 3.15); m = vec4(.08, .92, .1, .84); peso = .82; } }
    else if (uso == 3) { corrida = true; lado = vec2(2.8, 3.7); m = vec4(.02, .98, .32, .84); peso = .9; }
    else if (uso == 4) { lado = vec2(3.5, 3.15); m = vec4(.2, .8, .26, .84); peso = .85; }
    else if (uso == 5) { corrida = true; lado = vec2(3.4, 3.3); m = vec4(.05, .95, .4, .84); peso = .72; }
    else if (uso == 6) { corrida = true; lado = vec2(2.2, 3.9); m = vec4(.02, .98, .38, .8); peso = .82; }
  }
  if (uso == 7) { lado = vec2(4.6, 1e3); m = vec4(.36, .64, 0., 0.); }
  if (uso == 2 && v < 2.7) { calle = true; lado = vec2(3.4, 2.7); m = vec4(.05, .95, .03, .97); peso = .85; corrida = true; }
  float n = max(1., floor(L / lado.x));
  vec2 q = vec2(vMuro.x / L * n, v / lado.y), id = floor(q), f = fract(q), w = fwidth(q);
  float cerca = 1. - smoothstep(.22, .75, max(w.x, w.y)), r = azar(id + s * 91.), marco = 0., medio = 0.;
  vec3 tono = cristal ? mix(vec3(.05, .17, .29), vec3(.13, .33, .40), fract(s * 1.6 + .1)) : vec3(.20, .245, .27);
  if (uso == 7) { // ventanas altas de arco
    float x = abs(f.x - .5) * L / n, y1 = alto * .56, arco = sqrt(max(.49 - x * x, 0.));
    marco = step(alto * .2, v) * smoothstep(.05, -.05, v - y1 - arco) * smoothstep(.75, .65, x) * step(3., L); medio = marco; tono = mix(vec3(.16, .2, .3), vec3(.32, .2, .14), r); peso = .85; cerca = max(cerca, .5);
  } else if (nave && !calle) { // muros ciegos; en las naves, portones de carga
    c *= 1. - .07 * cerca * step(.5, fract(vMuro.x * .9));
    c *= 1. - .14 * smoothstep(1.3, 1.2, v);
    if (uso == 8 && L > 14. && r > .35) { float p = hueco(vec2(f.x, v), vec4(.26, .74, -1., 4.3), vec2(w.x, .04)); c = mix(c, vec3(.36, .38, .4) * (.92 + .08 * step(.5, fract(v * 2.))), .85 * claro * p * cerca); }
    else if (uso == 9 && L > 20. && r > .6 && v < 4.2) { marco = hueco(vec2(f.x, v / 4.2), vec4(.04, .96, 0., .94), vec2(w.x, .02)); medio = marco; peso = .85; }
    if (uso == 0 || uso == 8) { marco = max(marco, step(alto - 2.4, v) * step(v, alto - 1.4) * .5 * step(.4, s)); medio = marco; }
  } else if (uso == 11) { // estacionamiento: pisos abiertos
    float a = smoothstep(.34 - w.y, .34 + w.y, f.y) * smoothstep(.96 + w.y, .96 - w.y, f.y); c = mix(c, vec3(.1, .1, .11), .82 * claro * mix(.55, a, cerca));
  } else {
    marco = hueco(f, m, w); medio = (m.y - m.x) * (m.w - m.z);
    if (casa) {
      if (v < 3. && (uso < 2 || uso == 12) && azar(vec2(s * 57., id.x)) > .58) { // portón o puerta
        float p = hueco(f, vec4(.1, .9, -1., .78), w); vec3 o = s * 11. - floor(s * 11.) > .5 ? vec3(.17, .11, .07) : r > .5 ? vec3(.5, .5, .48) : vec3(.07, .07, .075);
        c = mix(c, o * (.9 + .1 * step(.5, fract(vMuro.x * 3.))), .8 * claro * p * cerca); marco = 0.;
      } else marco *= step(.36, r);
      medio *= .58;
    }
    if (!cristal && !calle && cerca > 0.) c = mix(c, min(c * 1.3 + .05, vec3(.93)), claro * cerca * .75 * max(hueco(f, m + vec4(-.035, .035, -.045, .03), w) - marco, 0.) * (casa ? step(.36, r) : 1.)); // marco claro
    if (corrida) medio = min(1., medio * 1.05);
  }
  float ventana = mix(medio, marco, cerca) * step(.2, v);
  if (balcon) { // barandal y losa
    float baja = smoothstep(.44 + w.y, .44 - w.y, f.y) * marco * cerca; tono = mix(tono, r > .3 ? vec3(.40, .47, .5) : c * .85, .75 * baja);
    c *= 1. + .12 * cerca * claro * smoothstep(.08 + w.y, .08 - w.y, f.y);
  }
  if (uso == 5 && v < 1.15) c = mix(c, s < .33 ? vec3(.16, .3, .42) : s < .66 ? vec3(.42, .16, .12) : vec3(.2, .34, .24), .6 * claro); // guardapolvo
  tono *= mix(1., .72 + .56 * r, cerca);
  c = mix(c, tono, claro * ventana * peso);
  vidrio = claro * ventana * (cristal ? 1. : torre || corrida ? .55 : .3);
  float prende = calle ? step(.25, r) : nave ? .5 : step(.7, azar((corrida ? floor(id / vec2(3., 1.)) : id) * 1.7 + s * 37.));
  prendida = ventana * mix(calle ? .6 : .15, prende, cerca);
  c *= mix(.7, 1., smoothstep(-1., 10., v)); // oscurece junto al suelo
}`

const reemplazar = (s: string, pares: [string, string][]) => pares.reduce((t, [a, b]) => {
  if (!t.includes(a)) throw new Error(`Falta ${a} en el shader`)
  return t.replace(a, b)
}, s)

function preparar(m: T.MeshLambertMaterial, o: { vertice?: string; atributos?: string; usa?: string; color?: string; salida?: string; clave: string; propias?: Record<string, T.IUniform> }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, o.propias)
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
  clave: 'edificios', atributos: `${MURO} attribute vec4 aDatos; attribute float aManzana; varying vec3 vMuro; varying vec4 vDatos, vTema;
    uniform float uTema, uCortes[4]; uniform vec3 uRampa[5]; uniform sampler2D uTabla;`,
  vertice: `vMuro = aMuro; vDatos = aDatos; vTema = vec4(0.);
    if (uTema > .5 && uTema < 1.5) { int m = int(aManzana + .5); vTema = texelFetch(uTabla, ivec2(m % 64, m / 64), 0); }
    else if (uTema > 1.5 && uTema < 2.5) { int k = 0; for (int i = 0; i < 4; i++) if (aDatos.w >= uCortes[i]) k = i + 1; vTema = vec4(uRampa[k], .92); }`, usa: FACHADA, color: 'fachada(diffuseColor.rgb);', salida: REFLEJO })

// aHoja: -1 en el tronco; en la copa, de 0 (adentro y abajo) a 1 (arriba y afuera).
export const copas = preparar(new T.MeshLambertMaterial({ color: '#ffffff' }), {
  clave: 'copas', atributos: 'attribute float aHoja; varying float vHoja;', vertice: 'vHoja = aHoja;',
  usa: `varying float vHoja; float follaje = 0.;`,
  color: `if (vHoja < -.5) diffuseColor.rgb = vec3(.17, .125, .09);
    else {
      vec3 p = vMundo * 2.6; float d = distance(uCam, vMundo), cerca = 1. - smoothstep(60., 260., d);
      if (cerca > 0.) follaje = cerca * (sin(p.x + sin(p.y * 1.3 + p.z)) * sin(p.y * 1.2 + sin(p.x - p.z)) * sin(p.z + sin(p.x * 1.4)) + .6 * sin(p.x * 3.7 + 1.3 * sin(p.z * 2.9)) * sin(p.y * 4.1 + 1.3 * sin(p.x * 2.3)) * sin(p.z * 3.3 + p.y));
      diffuseColor.rgb *= mix(vec3(.42, .46, .44), vec3(1.16, 1.14, 1.), max(vHoja, 0.)) * (1. + .42 * follaje);
    }`,
  // De cerca, la orilla de la copa se rompe en hojas.
  salida: 'if (follaje != 0. && abs(dot(normalize(normal), normalize(vMundo - uCam))) < .16 + .32 * follaje) discard;' })

/** Clases de los paneles: el nombre se lee hasta el primer guion o número (`cantera-clara` y `cantera2` son `cantera`). */
const CLASES: Record<string, number> = {
  ladrillo: 1, cantera: 2, piedra: 2, concreto: 3, teja: 4, madera: 5, metal: 6, lamina: 6, acero: 6, oxido: 7,
  aplanado: 8, muro: 8, blanco: 8, azotea: 9, vidrio: 10, ventana: 11, vitral: 11, luz: 12,
  sombra: -1, oscuro: -1, oscura: -1, pasto: -1, agua: -1, espuma: -1, asfalto: -1, raya: -1, patio: -1, // sin textura ni reflectores
}
// Textura por clase, en metros sobre el muro: `u` a lo largo, `v` hacia arriba. Cada trazo conserva su tono medio al alejarse, para que no parpadee.
const PANELES = /* glsl */ `
flat varying float vClase; varying float vVidrio; varying vec3 vLugar, vNorma; uniform float uFoco, uAlto;
float vidrio = 0.; vec3 emite = vec3(0.);
float ruido(vec2 p) {
  vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  return mix(mix(azar(i), azar(i + vec2(1., 0.)), f.x), mix(azar(i + vec2(0., 1.)), azar(i + 1.), f.x), f.y);
}
float junta(float x, float w, float g) { // línea de grosor g en cada entero, con filtro de ancho w
  float d = abs(fract(x + .5) - .5);
  return mix(clamp((g * .5 + w * .5 - d) / w, 0., min(1., g / w)), g, smoothstep(.35, .9, w));
}
float lejos(float w) { return 1. - smoothstep(.3, .9, w); }
void panel(inout vec3 c) {
  int k = int(floor(vClase + .5));
  vidrio = vVidrio;
  if (k < 1) return;
  vec3 n = normalize(vNorma), p = vLugar, px = dFdx(p), py = dFdy(p);
  float plano = length(n.xz), g = floor(atan(n.z, n.x) * 10.186 + .5) / 10.186; // 64 rumbos: en un muro curvo la textura avanza por caras
  bool piso = plano < .3;
  vec2 t = piso ? vec2(1., 0.) : vec2(-sin(g), cos(g));
  float u = dot(p.xz, t), v = piso ? p.z : p.y / plano;
  vec2 w = vec2(abs(dot(px.xz, t)) + abs(dot(py.xz, t)), piso ? abs(px.z) + abs(py.z) : (abs(px.y) + abs(py.y)) / plano) + 1e-4;
  float mancha = ruido(vec2(u, v) * .35 + 7.) - .5; // tono suave de varios metros
  if (k == 1) {
    vec2 q = vec2(u / .6, v / .24), r = w / vec2(.6, .24); float hilada = floor(q.y); q.x += .5 * mod(hilada, 2.);
    c *= 1. + .26 * (azar(vec2(floor(q.x), hilada)) - .5) * lejos(max(r.x, r.y)) + .14 * mancha + .1 * (ruido(vec2(u * .9, v * 2.4)) - .5) * lejos(w.y * 2.4);
    c = mix(c, vec3(.62, .58, .52), .42 * max(junta(q.y, r.y, .13), junta(q.x, r.x, .055)));
  } else if (k == 2) {
    vec2 q = vec2(u / 1.15, v / .58), r = w / vec2(1.15, .58); float hilada = floor(q.y); q.x += .5 * mod(hilada, 2.) + .2 * azar(vec2(hilada, 3.));
    float s = azar(vec2(floor(q.x), hilada));
    c *= mix(vec3(1.), mix(vec3(.9, .9, .92), vec3(1.1, 1.07, 1.01), s), lejos(max(r.x, r.y))) * (1. + .13 * mancha);
    c *= 1. - .3 * max(junta(q.y, r.y, .09), junta(q.x, r.x, .045));
  } else if (k == 3) {
    vec2 q = vec2(u / 2.4, v / 1.8), r = w / vec2(2.4, 1.8);
    c *= 1. + .07 * (azar(floor(q)) - .5) * lejos(max(r.x, r.y)) + .1 * mancha;
    if (!piso) c *= 1. - .15 * smoothstep(.5, .95, ruido(vec2(u * 1.1, v * .09))) * lejos(w.x * 1.1); // escurrimientos
    c *= 1. - .22 * max(junta(q.y, r.y, .035), junta(q.x, r.x, .028));
  } else if (k == 4) {
    vec2 q = vec2(u / .42, v / .7), r = w / vec2(.42, .7);
    c *= 1. + .3 * (azar(floor(q)) - .5) * lejos(max(r.x, r.y)) + .22 * mancha;
    c *= 1. + .2 * cos(q.x * 6.2832) * lejos(r.x * 1.6) - .3 * junta(q.y, r.y, .16);
  } else if (k == 5) {
    float q = u / .28, r = w.x / .28;
    c *= 1. + .2 * (azar(vec2(floor(q), 5.)) - .5) * lejos(r) + .16 * (ruido(vec2(u * 5., v * .5)) - .5) * lejos(w.x * 5.) + .1 * mancha;
    c *= 1. - .4 * junta(q, r, .09);
  } else if (k == 6) {
    float q = u / .75, r = w.x / .75;
    c *= 1. + .09 * sin(q * 6.2832) * lejos(r * 1.6) + .1 * mancha;
    c *= 1. - .16 * junta(v / 3., w.y / 3., .03);
  } else if (k == 7) {
    float a = ruido(vec2(u * .55, v * .3)), b = ruido(vec2(u * 1.9, v * .55) + 31.) * lejos(w.x * 1.9);
    c *= mix(vec3(.66, .6, .6), vec3(1.26, 1.1, .92), smoothstep(.15, .85, a * .65 + b * .35));
  } else if (k == 8) {
    c *= 1. + .055 * mancha + .035 * (ruido(vec2(u * 1.3, v * .4)) - .5) * lejos(w.x * 1.3);
  } else if (k == 9) {
    c *= 1. + .1 * mancha + .07 * (ruido(p.xz * .9) - .5) * lejos((w.x + w.y) * .9);
  } else if (k == 10 && !piso) {
    vec2 q = vec2(u / 1.6, p.y / 4.), r = vec2(w.x / 1.6, w.y / 4.), id = floor(q);
    float cerca = lejos(max(r.x, r.y)), piezas = floor(id.x / 4.);
    c *= 1. + .16 * (azar(id) - .5) * cerca;
    float marco = max(junta(q.y, r.y, .13), junta(q.x, r.x, .06));
    c = mix(c, c * .5 + .05, .5 * marco); vidrio *= 1. - .55 * marco;
    // De noche se prenden oficinas completas, no ventanas sueltas; por eso se distinguen desde más lejos.
    vec2 of = vec2(piezas, id.y); float juntas = lejos(max(r.x * .25, r.y)), prende = step(.66, azar(of * 1.7)) * mix(.8, .6 + .4 * azar(id + 9.), cerca);
    emite = mix(vec3(1., .72, .38), vec3(1., .85, .6), azar(of.yx)) * mix(.27, prende, juntas) * (1. - marco) * .85;
  } else if (k == 11) {
    emite = mix(vec3(1., .66, .3), c * 2.2, .45) * (.75 + .25 * azar(floor(vec2(u, v) * .4)));
  } else if (k == 12) emite = c * 1.1 + .15;
  if (k < 9 && !piso) c *= mix(.8, 1., smoothstep(-.5, 5., p.y)); // oscurece junto al suelo
}`
const NOCTURNO = /* glsl */ `
  if (uNoche > .01) {
    float hora = smoothstep(.2, .9, uNoche); vec3 n = normalize(normal);
    outgoingLight += emite * hora;
    // Reflectores al pie: bañan el muro de abajo hacia arriba; techos y cristales casi no reciben luz.
    float sube = exp(-max(vLugar.y, 0.) / uAlto), charco = 1. + .16 * exp(-max(vLugar.y, 0.) / 7.) * (sin(vLugar.x * .8) + sin(vLugar.z * .8));
    float recibe = clamp(.8 - n.y * 1.1, .12, 1.) * (vClase < -.5 ? .15 : vClase > 9.5 ? .12 : .74);
    outgoingLight += diffuseColor.rgb * vec3(1., .69, .38) * hora * uFoco * recibe * sube * charco;
  }`

/** Material de un monumento según la clase de cada panel. `foco`: qué tanto lo alumbran de noche. Todos comparten un solo programa. */
export function monumento(paneles: Record<string, string>, altura: number, foco: number) {
  const clases = new Array<number>(8).fill(0), vidrios = new Array<number>(8).fill(0)
  for (const [i, nombre] of Object.entries(paneles)) {
    const k = CLASES[nombre.split(/[-\d]/)[0]] ?? 0
    clases[+i] = k; vidrios[+i] = nombre.startsWith('vidrio-claro') ? 0.85 : k === 10 ? 1 : k === 11 ? 0.4 : k === 6 ? 0.16 : 0
  }
  return preparar(new T.MeshLambertMaterial({ vertexColors: true }), {
    clave: 'monumento', propias: { uClases: { value: clases }, uVidrios: { value: vidrios }, uFoco: { value: foco }, uAlto: { value: Math.min(Math.max(altura * 0.55, 9), 42) } },
    atributos: 'attribute float _panel; uniform float uClases[8], uVidrios[8]; flat varying float vClase; varying float vVidrio; varying vec3 vLugar, vNorma;',
    vertice: 'int iP = int(_panel + .5); vClase = uClases[iP]; vVidrio = uVidrios[iP]; vLugar = transformed; vNorma = objectNormal;',
    usa: PANELES, color: 'panel(diffuseColor.rgb);', salida: REFLEJO.replace(/\n  outgoingLight \+=.*/, '') + NOCTURNO })
}
