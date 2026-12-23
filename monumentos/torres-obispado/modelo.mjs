// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { azar, muro } from '../fachada.mjs'
import { P, franja, lugar, vano } from '../piezas.mjs'

export const PANELES = { vidrio: [0, '#658f93'], 'vidrio-claro': [1, '#97c0c2'], metal: [2, '#d3d9d7'], blanco: [3, '#dfd9cc'], azotea: [4, '#b7b3aa'], sombra: [5, '#3a4a4d'], ventana: [6, '#33484f'], luz: [7, '#ffffff'] }
export const ficha = {
  name: 'Torres Obispado (T.Op)', center: [-100.34663, 25.67151], height_m: 305.3,
  height_source: 'https://www.skyscrapercenter.com/building/top-torre-1/24089',
  visor: { categoria: 'Torres', alias: ['T.Op', 'T.Op Torre 1', 'Torres Obispado'], quita: [[0, 0, 44], [12.5, -26.5, 18], [-18, 34, 16]], vista: { zoom: 15.7, rumbo: 50, inclinacion: 74 } },
}
const SUR = 305.3, NORTE = 287, REMATE = 285.5 // el remate baja del sur hacia el norte
const TERRAZAS = [[85.5, 95], [131.5, 141], [181.5, 191.2], [226.8, 236.6]], CAE = 13.6 // terrazas al sur; sus bandas bajan hacia el norte
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export function construir(detalle) {
  const f = new Forma(PANELES), r = azar(31)
  /** Polígono sobre el muro a→b: puntos [fracción del largo, altura], separados `s` metros hacia afuera. */
  const sobre = (a, b, pts, panel, s = 0, tinte = 1) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * s, nz = (b[0] - a[0]) / l * s
    f.cara(pts.map(([t, y]) => { const [x, z] = mezcla(a, b, t); return [x + nx, y, z + nz] }), panel, tinte)
  }
  const liso = (a, b, y0, y1, panel, s = 0, tinte = 1, t0 = 0, t1 = 1) => sobre(a, b, [[t0, y0], [t1, y0], [t1, y1], [t0, y1]], panel, s, tinte)

  // Base de comercios y estacionamiento.
  const [sw, se, e1, ne, n1, n2, n3, o1] = P([[-49.9, -31.8], [27.2, -50.7], [36.2, -16.7], [47.6, 32.2], [0.1, 43], [-2.1, 44.9], [-27.7, 51.2], [-34.5, 23.9]])
  const base = [sw, se, e1, ne, n1, n2, n3, o1]
  base.forEach((a, i) => { const b = base[(i + 1) % 8]; liso(a, b, -4, 32, 'blanco'); liso(b, a, 30.6, 32, 'blanco') })
  f.cara(base.map(([x, z]) => [x, 30.6, z]), 'azotea')
  const niveles = [5.5, 10.5, 15.5, 20.5, 25.5]
  for (const [a, b, t0, t1] of [[se, e1, 0.04, 0.96], [e1, ne, 0.04, 0.97], [ne, n1, 0.04, 0.96], [o1, sw, 0.03, 0.42]]) for (const y of niveles) liso(a, b, y, y + 2.4, 'sombra', 0.12, 1, t0, t1)
  if (detalle) { // al poniente, ventanas angostas dispersas
    for (let k = 0; k < 4; k++) for (let i = 0; i < 13; i++) if (r() > 0.42) vano(f, o1, sw, 26.5 + i * 2.35, 6 + k * 6, 0.85, 3.4, 'ventana')
  } else for (let k = 0; k < 4; k++) liso(o1, sw, 6.8 + k * 6, 8.4 + k * 6, 'ventana', 0.12, 1, 0.48, 0.96)
  // Frente a Constitución: planta baja abierta, cristal corrido, pantalla oscura y terraza.
  liso(sw, se, 0, 6, 'sombra', 0.12, 1, 0.03, 0.97); liso(sw, se, 8, 15, 'vidrio', 0.12, 1, 0.03, 0.97); liso(sw, se, 17.5, 28.5, 'sombra', 0.12, 1, 0.12, 0.62)
  for (const y of [18, 24]) liso(sw, se, y, y + 4, 'ventana', 0.12, 1, 0.66, 0.97)
  if (detalle) for (let i = 0; i <= 10; i++) { const [x, z] = mezcla(sw, se, 0.03 + i * 0.094); f.caja(x, z, 1, 1, -4, 6.4, 'blanco', 0.24) }
  // Azotea de la base: alberca, pabellón y equipos.
  const L = lugar(-30, -20, 13.8), pl = (...q) => L.pl(...q)
  f.prisma(pl(-14, 10, -9, 7), 30.6, 31.1, 'blanco'); f.cara(pl(-9, 6, -6, 0).map(([x, z]) => [x, 31.16, z]), 'vidrio-claro', 0.9)
  f.prisma(pl(12, 21, -10, 16), 30.6, 34.6, 'vidrio', 'blanco'); f.prisma(pl(10.5, 21.6, -11.5, 17.5), 34.6, 35.2, 'metal')
  if (detalle) for (const [u, v] of [[-12, 13], [-6, 13], [0, 13], [-12, 20], [-5, 21]]) f.prisma(pl(u, u + 4, v, v + 4), 30.6, 33.6, 'metal')

  // Torre 1.
  const [SE, NE, NO, SO] = P([[24.7, -48.1], [33.3, -12.8], [0.4, -4.9], [-8.2, -40.2]])
  const cortes = detalle ? [0, 0.2, 0.4, 0.6, 0.78, 0.84, 1] : [0, 0.78, 0.84, 1]
  // Costados: `alto` y `bajo` son los bordes de cada banda, medidos desde el norte (t = 0).
  const alto = (k, t) => TERRAZAS[k][1] - CAE * Math.max(0, 1 - t / 0.78), bajo = (k, t) => TERRAZAS[k][0] - CAE * Math.max(0, 1 - t / 0.84)
  for (const [a, b, al] of [[NO, SO, (t) => t], [SE, NE, (t) => 1 - t]]) {
    const tramo = (t0, t1, y0, y1, panel, s = 0, tinte = 1) => { const q = [[t0, y0(t0)], [t1, y0(t1)], [t1, y1(t1)], [t0, y1(t0)]].map(([t, y]) => [al(t), y]); sobre(a, b, a === NO ? q : [q[1], q[0], q[3], q[2]], panel, s, tinte) }
    for (let i = 0; i + 1 < cortes.length; i++) {
      const t0 = cortes[i], t1 = cortes[i + 1]
      for (let k = 0; k <= 4; k++) tramo(t0, t1, (t) => (k ? alto(k - 1, t) : 30), (t) => (k < 4 ? bajo(k, t) : REMATE), 'vidrio', 0, 0.93 + 0.14 * r())
      if (t1 <= 0.79) for (let k = 0; k < 4; k++) tramo(t0, t1, (t) => bajo(k, t), (t) => alto(k, t), 'vidrio-claro', 0, 0.86 + 0.14 * r())
    }
    for (let k = 0; k < 4; k++) for (const [g, m] of [[alto, 0.78], [bajo, 0.84]]) for (const [t0, t1] of [[0, m], [m, 1]]) tramo(t0, t1, (t) => g(k, t) - 0.5, (t) => g(k, t) + 0.5, 'metal', 0.35)
    tramo(0, 1, () => REMATE, (t) => NORTE + (SUR - NORTE) * t, 'metal', 0, 0.84)
    tramo(0.03, 0.74, () => 145, () => 148.2, 'metal', 0.12)
  }
  // Norte: vidrio con las bandas claras a nivel.
  let y0 = 30
  for (const [b, t] of TERRAZAS) { liso(NE, NO, y0, b - CAE, 'vidrio'); liso(NE, NO, b - CAE, t - CAE, 'vidrio-claro', 0, 0.92); for (const y of [b, t]) liso(NE, NO, y - CAE - 0.4, y - CAE + 0.4, 'metal', 0.3); y0 = t - CAE }
  liso(NE, NO, y0, REMATE, 'vidrio'); liso(NE, NO, REMATE, NORTE, 'metal')
  // Sur: parteluces blancos y las cuatro terrazas de doble altura, con su columnata.
  const dentro = [mezcla(SO, NO, 0.21), mezcla(SE, NE, 0.21)], tramos = [], prof = 0.55
  y0 = 30
  for (const [b, t] of TERRAZAS) { tramos.push([y0, b]); y0 = t }
  tramos.push([y0, REMATE])
  const giro = Math.atan2(SE[1] - SO[1], SE[0] - SO[0])
  for (const [a, b] of tramos) {
    liso(SO, SE, a, b, 'vidrio')
    const n = detalle ? 24 : 0, l = Math.hypot(SE[0] - SO[0], SE[1] - SO[1]), nx = -(SE[1] - SO[1]) / l * prof, nz = (SE[0] - SO[0]) / l * prof
    if (!detalle) for (let i = 0; i < 8; i++) liso(SO, SE, a, b, 'metal', 0.3, 0.9, (i + 0.3) / 8, (i + 0.7) / 8)
    for (let i = 0; i < n; i++) {
      const [p, q] = [mezcla(SO, SE, (i + 0.5) / n - 0.006), mezcla(SO, SE, (i + 0.5) / n + 0.006)], P1 = [p[0] + nx, p[1] + nz], Q1 = [q[0] + nx, q[1] + nz]
      for (const [c, d] of [[p, P1], [P1, Q1], [Q1, q]]) liso(c, d, a, b, 'metal')
    }
  }
  for (const [b, t] of TERRAZAS) {
    f.cara([SO, SE, dentro[1], dentro[0]].map(([x, z]) => [x, b, z]), 'azotea'); f.cara([dentro[0], dentro[1], SE, SO].map(([x, z]) => [x, t, z]), 'blanco', 0.75)
    liso(dentro[0], dentro[1], b, t, 'ventana'); liso(SO, SE, b - 0.5, b + 0.6, 'metal', 0.3); liso(SO, SE, t - 0.6, t + 0.5, 'metal', 0.3)
    for (let i = 0; i < 6; i++) { const [x, z] = mezcla(mezcla(SO, SE, 0.025 + i * 0.19), mezcla(NO, NE, 0.025 + i * 0.19), 0.03); f.caja(x, z, 1.1, 1.1, b, t, 'blanco', giro, null) }
  }
  liso(SO, SE, REMATE, SUR, 'metal', 0, 0.84)
  // Interior del remate: azotea hundida, caras de adentro y equipos.
  const piso = 283.5, T = [SE, NE, NO, SO], h = [SUR, NORTE, NORTE, SUR]
  f.cara(T.map(([x, z]) => [x, piso, z]), 'azotea')
  T.forEach((a, i) => { const j = (i + 1) % 4, b = T[j]; f.cara([[b[0], piso, b[1]], [a[0], piso, a[1]], [a[0], h[i], a[1]], [b[0], h[j], b[1]]], 'metal', 0.72) })
  const C = lugar(12.5, -26.5, 13.7); f.prisma(C.pl(-9, 6, -8, 5), piso, 291, 'blanco', 'azotea')
  if (detalle) {
    f.prisma(C.pl(-4, 4, -5, 2), 291, 294.5, 'metal')
    for (const [a, b] of [[NO, SO], [SE, NE], [SO, SE]]) for (let i = 1; i < 8; i++) { const t = i / 8, [x, z] = mezcla(mezcla(a, b, t), [(SE[0] + NO[0]) / 2, (SE[1] + NO[1]) / 2], 0.03), y = a === SO ? SUR : a === NO ? NORTE + (SUR - NORTE) * t : SUR + (NORTE - SUR) * t; f.caja(x, z, 0.5, 0.5, piso, y - 0.3, 'metal', giro, null) }
    // Rótulo sencillo en el remate, al sur y al poniente.
    const letra = { B: [[0, -0.05, 0, 1.05], [0, 0, 0.55, 0], [0, 0.52, 0.5, 0.52], [0, 1, 0.5, 1], [0.55, 0, 0.8, 0.14], [0.8, 0.12, 0.8, 0.4], [0.8, 0.38, 0.5, 0.52], [0.5, 0.52, 0.7, 0.64], [0.7, 0.62, 0.7, 0.9], [0.7, 0.88, 0.5, 1]], V: [[0, 1, 0.45, 0], [0.9, 1, 0.45, 0]], A: [[0, 0, 0.45, 1], [0.9, 0, 0.45, 1], [0.2, 0.35, 0.7, 0.35]] }
    for (const [a, b, t0, y, alt] of [[SO, SE, 0.16, 291, 9], [NO, SO, 0.42, 287.4, 6.5]]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = 0.62
      ;[...'BBVA'].forEach((c, i) => { for (const [u0, v0, u1, v1] of letra[c]) {
        const p = [t0 * l + (i * 1.12 + u0) * alt * 0.66, y + v0 * alt], q = [t0 * l + (i * 1.12 + u1) * alt * 0.66, y + v1 * alt], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d * g, (q[0] - p[0]) / d * g]
        const pts = [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]
        sobre(a, b, pts.map(([m, k]) => [m / l, k]), 'luz', 0.5)
      } })
    }
  }

  // Torre 2: departamentos; muros claros al oriente y poniente, cristal con losas al norte y sur.
  const [no2, so2, se2, ne2] = [n3, o1, P([[-8.9, 17.6]])[0], n2], alto2 = [151.5, 156]
  for (const [a, b, ya, yb] of [[no2, so2, ...alto2], [se2, ne2, alto2[1], alto2[0]]]) {
    sobre(a, b, [[0, 0], [1, 0], [1, yb], [0, ya]], 'blanco')
    liso(a, b, 34, 146, 'sombra', 0.1, 1, 0.46, 0.55)
    if (detalle) for (let y = 36; y < 140; y += 3.4) { for (const t of [0.12, 0.36, 0.65, 0.88]) vano(f, a, b, t * 28.1, y, 1, 1.5, 'ventana', { s: 0.12 }); liso(a, b, y - 1, y + 0.2, 'blanco', 0.2, 1, 0.45, 0.56) }
    for (const t of [0.14, 0.62]) liso(a, b, 142.5, 145.5, 'ventana', 0.12, 1, t, t + 0.24)
  }
  for (const [a, b, y] of [[so2, se2, alto2[1]], [ne2, no2, alto2[0]]]) {
    muro(f, a, b, 0, y - 5, { r, detalle, piso: 3.4, pano: 9, losa: 'blanco', saliente: 0.15, canto: 0.5, variacion: 0.14, sencilla: true })
    liso(a, b, y - 5, y, 'blanco')
    if (detalle) for (const t of [0, 0.5, 0.96]) liso(a, b, 32, y - 5, 'blanco', 0.3, 1, t, t + 0.04)
  }
  const q2 = [no2, so2, se2, ne2], h2 = [alto2[0], alto2[1], alto2[1], alto2[0]]
  f.cara(q2.map(([x, z]) => [x, 148.5, z]), 'azotea')
  q2.forEach((a, i) => { const j = (i + 1) % 4, b = q2[j]; f.cara([[b[0], 148.5, b[1]], [a[0], 148.5, a[1]], [a[0], h2[i], a[1]], [b[0], h2[j], b[1]]], 'blanco', 0.8) })
  f.prisma(lugar(-18.3, 34.4, 14).pl(-6, 6, -6, 6), 148.5, 151, 'metal', 'azotea')
  return f
}
