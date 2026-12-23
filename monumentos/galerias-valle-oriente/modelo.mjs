// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { ESTIMADA, lugar, P, solido } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#4a6a80'], 'vidrio-claro': [1, '#7fa3ab'], blanco: [2, '#ece8de'], aplanado: [3, '#dfd4bd'], lamina: [4, '#b9bebd'], azotea: [5, '#d2cbbb'], 'aplanado-rojo': [6, '#bf7f61'], sombra: [7, '#434b50'] }
export const ficha = {
  // Las cubiertas salen de imagen aérea y alturas de satélite; el hotel está 12 m cuesta arriba del centro, así que mide unos 64 m desde su calle.
  name: 'Galerías Valle Oriente', center: [-100.314495, 25.637798], height_m: 76, height_source: ESTIMADA,
  visor: { nota: 'La altura es la del hotel conectado a la plaza.', categoria: 'Torres', lista: false, iluminado: false, estimada: true, quita: [[37.4, 37, 18], [32, -168, 7], [45, -180, 6]], vista: { zoom: 16.4, rumbo: 20, inclinacion: 60 } },
}
const C = [110, -90], H = 76

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(64)
  const area = (p) => p.reduce((s, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return s + a * d - c * b }, 0)
  // Plantas en metros [este, norte] de la ficha original; el modelo se centra en C.
  const G = (p) => P((area(p) > 0 ? p : [...p].reverse()).map(([e, n]) => [e - C[0], n - C[1]])), punto = (e, n, y) => { const [x, z] = G([[e, n]])[0]; return [x, y, z] }
  const masa = (p, y0, y1, panel = 'blanco', techo = 'azotea') => solido(f, G(p), y0, y1, panel, techo)
  const parche = (p, y, panel) => f.cara(G(p).map(([x, z]) => [x, y, z]), panel)
  // `n` franjas entre los lados a-b y d-c de un cuadrilátero [a, b, c, d].
  const franjas = (q, n, y, panel, lleno = 0.6) => { const m = (s, t, k) => q[s][k] + (q[t][k] - q[s][k]) * w, [a, b, c, d] = [0, 1, 2, 3]; let w; for (let i = 0; i < n; i++) { w = (i + 0.2) / n; const p = [m(a, d, 0), m(a, d, 1)], s = [m(b, c, 0), m(b, c, 1)]; w += lleno / n; parche([p, s, [m(b, c, 0), m(b, c, 1)], [m(a, d, 0), m(a, d, 1)]], y, panel) } }

  // Basamento hacia Lázaro Cárdenas, con su curva y el pretil claro.
  const base = [[10, -9], [60, -49], [163, -121], [236, -166], [262, -124], [275, -131], [301, -95], [288, -88], [266, -56], [241, -31], [204, -1], [147, 36], [100, 59], [89, 69], [69, 70], [67, 82], [57, 82], [30, 44], [40, 36], [36, 28]]
  masa(base, -14, 8.4, 'aplanado', null); masa(base, 8.4, 9.6)
  masa([[30, 45], [57, 83], [66, 82], [76, 70], [62, 50], [52, 36]], 8, 14, 'aplanado'); masa([[64, 46], [92, 74], [103, 62], [80, 33]], 8, 17.5, 'vidrio-claro')
  parche([[241, -89], [262, -83], [273, -71], [290, -97], [276, -108], [256, -104], [242, -100]], 9.7, 'aplanado-rojo')
  // Dos naves blancas del cine.
  masa([[146, 28], [164, 9], [127, -34], [101, -21], [122, 1], [139, 19]], 9, 14.5, 'blanco', 'blanco'); masa([[170, 11], [206, -15], [176, -68], [136, -40]], 9, 14.8, 'blanco', 'blanco')
  // Pabellones facetados con tragaluces, uno en cada extremo de la galería.
  const pabellon = (centro, luces, alas, y) => {
    masa(centro, 8, y, 'aplanado')
    for (const q of luces) parche(q, y + 0.08, 'vidrio-claro')
    for (const [p, alto, techo] of alas) { const q = area(p) > 0 ? [p, alto] : [[...p].reverse(), [...alto].reverse()]; solido(f, G(q[0]), 8, q[1], 'aplanado', techo) }
  }
  pabellon([[60, 23], [96, 29], [97, 0], [63, -6]], [[[70, 23.5], [74, 24.2], [75, 1], [71, 0]], [[83, 25.6], [87, 26.3], [88, 3.2], [84, 2.4]]],
    [[[[33, 11], [63, -6], [60, 23]], [18, 24.5, 24.5], 'lamina'], [[[96, 29], [97, 0], [122, 25]], [24.5, 24.5, 20], 'lamina'], [[[122, 25], [97, 1], [115, -5], [133, 17]], [21, 21, 18, 18], 'azotea']], 24.5)
  pabellon([[232, -65], [235, -103], [201, -108], [198, -71]], [[[207, -77], [207.6, -82], [231, -78.6], [230.6, -73.8]], [[209.4, -90], [210, -95], [233, -91.6], [232.6, -86.8]]],
    [[[[209, -31], [185, -63], [203, -69], [223, -45]], [18, 18, 21, 21], 'azotea'], [[[223, -45], [203, -69], [232, -65]], [19, 22.5, 22.5], 'lamina'], [[[235, -103], [233, -122], [201, -108]], [22.5, 17, 22.5], 'lamina']], 22.5)
  // Tiendas departamentales de los dos extremos, con tragaluces en moño.
  masa([[-6, 0], [58, -51], [31, -96], [-2, -83], [-45, -57]], -6, 25, 'blanco', 'lamina'); masa([[163, -121], [238, -164], [241, -173], [190, -238], [163, -211], [150, -188], [138, -161]], -6, 26, 'blanco', 'lamina')
  for (const [y, ...l] of [[25.1, [[30, -27], [19, -24], [12, -39], [17, -41]], [[7, -41], [12, -45], [8, -63], [3, -63]]], [26.1, [[198, -139], [205, -153], [194, -166], [189, -163]], [[188, -168], [192, -173], [174, -184], [171, -181]]]]) for (const q of l) parche(q, y, 'vidrio-claro')
  // Galería: bóveda de lámina con franjas de vidrio de lado a lado.
  const L = lugar(27 - C[0], -1 - C[1], 35.3), largo = 239, lados = detalle ? 6 : 2, eje = Array.from({ length: lados + 1 }, (_, i) => { const a = (i / lados - 0.5) * 2; return [13.2 * a, 17.4 + 4.2 * (1 - a * a)] }), cortes = detalle ? [] : [[0, largo, 'lamina']]
  if (detalle) { let u = 0; for (let i = 0; i < 13; i++) { const s = 7 + i * 18; cortes.push([u, s, 'lamina'], [s, s + 4.6, 'vidrio-claro']); u = s + 4.6 } cortes.push([u, largo, 'lamina']) }
  for (const [u0, u1, panel] of cortes) for (let i = 0; i < lados; i++) { const [v0, y0] = eje[i], [v1, y1] = eje[i + 1]; f.cara([L.at(u0, y0, v0), L.at(u1, y0, v0), L.at(u1, y1, v1), L.at(u0, y1, v1)], panel === 'vidrio-claro' && (i === 0 || i === lados - 1) ? 'lamina' : panel) }
  f.cara([L.at(0, 8, 13.2), L.at(0, 8, -13.2), ...eje.map(([v, y]) => L.at(0, y, v))], 'vidrio-claro'); f.cara([L.at(largo, 8, -13.2), L.at(largo, 8, 13.2), ...[...eje].reverse().map(([v, y]) => L.at(largo, y, v))], 'vidrio-claro')
  for (const s of [-1, 1]) { const q = [L.at(0, 8, s * 13.2), L.at(largo, 8, s * 13.2), L.at(largo, 17.4, s * 13.2), L.at(0, 17.4, s * 13.2)]; f.cara(s < 0 ? q : q.reverse(), 'blanco') }
  // Azoteas bajas del centro, con paneles solares.
  masa([[60, -51], [161, -121], [137, -159], [35, -94]], -6, 13.5, 'aplanado')
  if (detalle) {
    franjas([[75, -62], [64, -54], [41, -90], [53, -98]], 15, 13.62, 'sombra')
    franjas([[131, -105], [120, -98], [102, -124], [113, -132]], 11, 13.62, 'sombra'); franjas([[154, -121], [138, -110], [119, -139], [134, -150]], 12, 13.62, 'sombra')
    for (const [e, n] of [[88, -72], [100, -82], [82, -92], [96, -104], [112, -92]]) masa([[e, n], [e + 5, n - 3.4], [e + 2.6, n - 7], [e - 2.4, n - 3.6]], 13.5, 15.2, 'lamina', 'lamina')
    for (const [e, n] of [[110, 44], [122, 38], [172, 14], [188, 2], [206, -10], [128, 8], [138, -10], [246, -46], [258, -60], [250, -72], [84, -14], [170, -78], [154, -66]]) masa([[e, n], [e + 5, n - 3.4], [e + 2.8, n - 6.4], [e - 2.2, n - 3]], 9.6, 11.6, 'lamina', 'lamina')
  }
  // Frente a Fundadores: techo blanco largo, plaza acristalada y pabellón rojizo con pirámides de vidrio.
  masa([[36, -93], [150, -170], [139, -189], [23, -112]], 0, 19); parche([[85, -131], [84, -140], [80, -146], [73, -141]], 19.1, 'vidrio-claro')
  masa([[25, -114], [73, -145.5], [57, -154]], 2, 15.5, 'vidrio-claro'); masa([[22.4, -111.6], [24, -112.8], [58, -155], [56.4, -156]], 2, 17, 'blanco', 'blanco')
  masa([[75, -142], [83, -149], [60, -199], [35, -174]], 4, 20.4, 'aplanado', 'aplanado-rojo')
  for (const [e, n, ...q] of [[70, -158, [63, -150], [69, -147], [78, -163], [65, -168]], [61, -178, [54, -171], [62, -168], [67, -178], [60, -192]]]) { const p = G(q), [x, y, z] = punto(e, n, 23.4); p.forEach((a, i) => { const b = p[(i + 1) % 4]; f.cara([[a[0], 20.45, a[1]], [b[0], 20.45, b[1]], [x, y, z]], 'vidrio-claro') }) }
  // Hotel de vidrio: lámina alta y cuerpo escalonado al oriente.
  const cristal = (p, y0, y1, piso) => { const q = G(p); q.forEach((a, i) => muro(f, a, q[(i + 1) % q.length], y0, y1, { r, detalle, sencilla: true, variacion: 0.16, vidrio: 'vidrio', losa: detalle ? 'sombra' : null, piso, pano: 5.6, canto: 0.35, saliente: 0.06 })); return q }
  const cima = G([[150.6, -188.6], [167.6, -200.6], [126.6, -255.6], [110.6, -243.6]])
  cristal([[150.6, -188.6], [167.6, -200.6], [126.6, -255.6], [110.6, -243.6]], 8, 74, 4); solido(f, cima, 74, 75, 'blanco', 'azotea')
  masa([[148.6, -192], [155.4, -197], [119, -246], [112.8, -241.4]], 75, H, 'lamina', 'sombra')
  cristal([[164, -210], [185, -225.5], [143, -278.5], [122.4, -259.8]], 6, 54, 4); masa([[164, -210], [185, -225.5], [143, -278.5], [122.4, -259.8]], 54, 55)
  if (detalle) for (const [e, n] of [[163, -222], [166.4, -224.6], [153, -236], [156.4, -238.6]]) parche([[e, n], [e + 1.8, n - 1.4], [e - 5.2, n - 10.6], [e - 7, n - 9.2]], 55.1, 'sombra')
  masa([[101, -246], [111, -239], [141, -262], [133, -271]], 6, 27, 'vidrio-claro', 'lamina')
  return f
}
