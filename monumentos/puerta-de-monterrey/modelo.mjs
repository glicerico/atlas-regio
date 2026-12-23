// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { lugar, torno } from '../piezas.mjs'

export const PANELES = { 'acero-rojo': [0, '#a02c2e'], concreto: [1, '#c3bfb2'], ladrillo: [2, '#9a6257'], sombra: [3, '#77736a'] }
export const ficha = {
  name: 'La Puerta de Monterrey', center: [-100.48811, 25.68478], height_m: 20,
  height_source: 'https://es.wikipedia.org/wiki/Anexo:Esculturas_de_Enrique_Carbajal',
  visor: {
    categoria: 'Puentes y espacio público', alias: ['Puerta de Monterrey'],
    quita: [[3.2, -0.5, 22]], vista: { zoom: 18, rumbo: 105, inclinacion: 68 },
  },
}
// Medidas tomadas sobre la foto de frente: pixeles desde el eje de la plataforma y sobre el desplante.
const PLATA = 1.5, K = (ficha.height_m - PLATA) / 992, EJE = 575, GIRO = 0.24, LADO = 228

export function construir(detalle) {
  const f = new Forma(PANELES), L = lugar(3.2, -0.5, 105)
  // Cada pieza se define por su cara de frente [x, alto, avance]; el fondo queda recto detrás, como se ve en la foto.
  const pieza = (escala, x0, x1) => {
    const p = ([x, y, z]) => L.at(((x - x0) * escala + x1 - EJE) * K, PLATA + y * escala * K, -z * escala * K)
    const atras = (q) => [q[0], q[1], q[2] - LADO], seccion = (a, b) => [a, b, atras(b), atras(a)].map(p)
    const cara = (t, c) => {
      const [a, b, d] = t, u = b.map((q, i) => q - a[i]), v = d.map((q, i) => q - a[i])
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      f.cara(n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) + n[2] * (a[2] - c[2]) < 0 ? [a, d, b] : t, 'acero-rojo')
    }
    const medio = (q) => [0, 1, 2].map((i) => q.reduce((s, r) => s + r[i], 0) / q.length)
    // Banda de triángulos entre dos secciones cuadradas giradas una respecto a la otra.
    const banda = (A, B, sentido, sin = -1) => {
      const c = medio([...A, ...B])
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        if (i === sin) continue
        for (const t of sentido ? [[A[i], A[j], B[i]], [A[j], B[j], B[i]]] : [[A[i], A[j], B[j]], [A[i], B[j], B[i]]]) cara(t, c)
      }
    }
    return { p, seccion, cara, medio, banda }
  }
  const G = 260 * GIRO
  // Obeliscos: fuste torcido y punta en pirámide.
  const obelisco = (escala, x1) => {
    const { p, seccion, cara, medio, banda } = pieza(escala, 50, x1)
    const base = seccion([50, 0, 0], [260, 0, 0]), alto = seccion([105, 546, G], [365, 546, -G]), punta = p([212, 750, -LADO / 2]), c = medio(alto)
    banda(base, alto, true)
    for (let i = 0; i < 4; i++) cara([alto[i], alto[(i + 1) % 4], punta], c)
  }
  // Escuadras: pata, codo y brazo que vuela hacia el obelisco.
  const escuadra = (escala, x1) => {
    const { seccion, cara, medio, banda } = pieza(escala, 865, x1)
    const base = seccion([865, 0, 0], [1100, 0, 0]), codo = seccion([775, 552, -G], [1030, 562, G]), techo = seccion([855, 796, G], [1090, 766, -G])
    const fin = seccion([395, 992, -G * 0.9], [290, 816, G * 0.9])
    banda(base, codo, false)
    banda(codo, techo, true, 3)
    const c = medio(techo); cara([techo[0], techo[1], techo[2]], medio([...codo, ...techo])); cara([techo[0], techo[2], techo[3]], medio([...codo, ...techo]))
    const raiz = [techo[0], codo[0], codo[3], techo[3]]
    banda(raiz, fin, false)
    const m = medio([...raiz, ...fin]); cara([fin[0], fin[1], fin[2]], m); cara([fin[0], fin[2], fin[3]], m)
  }
  obelisco(1, 50); escuadra(1, 865); obelisco(0.507, 322); escuadra(0.507, 680)

  // Explanada redonda con talud de concreto y orilla de ladrillo.
  const n = detalle ? 48 : 20, o = L.pt(0, 0), aro = (r, y) => [r, y]
  torno(f, o, [aro(21.6, -3), aro(21.6, 0.12), aro(20.6, 0.14)], n, 'ladrillo')
  torno(f, o, [aro(20.6, 0.14), aro(14.6, PLATA)], n, 'concreto')
  torno(f, o, [aro(14.6, PLATA), aro(0, PLATA + 0.01)], n, 'ladrillo')
  if (detalle) for (let i = 0; i < 16; i++) { // juntas del talud
    const a = i / 16 * 2 * Math.PI, q = (r, y, s) => [o[0] + r * Math.cos(a) - s * Math.sin(a), y, o[1] - r * Math.sin(a) - s * Math.cos(a)]
    f.cara([q(20.5, 0.21, -0.07), q(20.5, 0.21, 0.07), q(14.7, PLATA + 0.03, 0.07), q(14.7, PLATA + 0.03, -0.07)], 'sombra')
  }
  return f
}
