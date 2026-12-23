// SPDX-License-Identifier: GPL-3.0-or-later
import { Forma } from '../forma.mjs'
import { ESTIMADA, arco, cinta, lugar, perfil, piel, solido, tapa, torno } from '../piezas.mjs'

export const PANELES = { cantera: [0, '#b5a58a'], 'cantera-clara': [1, '#c8baa0'], metal: [2, '#5b5e5f'], ventana: [3, '#86a0ab'], blanco: [4, '#eeece4'], sombra: [5, '#45392f'], aplanado: [6, '#cfc7b8'], lamina: [7, '#7d2c37'] }
export const ficha = {
  name: 'Gran Hotel Ancira', center: [-100.31226, 25.66606], height_m: 29.5, height_source: ESTIMADA,
  visor: { categoria: 'Historia', alias: ['Hotel Ancira'], estimada: true, quita: [[-33.5, -11, 14]], vista: { zoom: 18.3, rumbo: -124, inclinacion: 68 } },
}
const PISO = 6.4, CORNISA = 17.4, ATICO = 21.3, TECHO = 24.2, C = 7 // alturas de los cuerpos y corte de la esquina
export function construir(detalle) {
  const f = new Forma(PANELES), N = lugar(9.5, 8.3, -168.4), O = lugar(-1, -42.3, -78.4), E = lugar(9.5, 8.3, -123.4)
  const caja = (M, u0, u1, v0, v1, y0, y1, p = 'cantera', t = p) => f.prisma(M.pl(u0, u1, v0, v1), y0, y1, p, t)
  const pano = (M, u0, u1, v, y0, y1, p, tinte = 1) => f.cara([M.at(u0, y0, v), M.at(u1, y0, v), M.at(u1, y1, v), M.at(u0, y1, v)], p, tinte)
  // Saliente de fachada sin cara posterior; en la versión ligera, sólo frente y tapa.
  const saliente = (M, u0, u1, s, y0, y1, p = 'cantera') => {
    pano(M, u0, u1, -s, y0, y1, p); f.cara([M.at(u0, y1, -s), M.at(u1, y1, -s), M.at(u1, y1, 0), M.at(u0, y1, 0)], p)
    if (!detalle) return
    f.cara([M.at(u0, y0, 0), M.at(u0, y0, -s), M.at(u0, y1, -s), M.at(u0, y1, 0)], p); f.cara([M.at(u1, y0, -s), M.at(u1, y0, 0), M.at(u1, y1, 0), M.at(u1, y1, -s)], p)
    if (y0 > 1 && s > 0.3) f.cara([M.at(u0, y0, 0), M.at(u1, y0, 0), M.at(u1, y0, -s), M.at(u0, y0, -s)], p, 0.6)
  }
  const planta = (q) => q.map(([u, v]) => N.pt(u, v))
  // Plantas en metros desde la esquina: u al poniente por Hidalgo, v al sur por Escobedo.
  const ele = (d) => planta([[C + d * 0.41, d], [68.4 - d, d], [68.4 - d, 15 - d], [16 - d, 15 - d], [16 - d, 51.7 - d], [d, 51.7 - d], [d, C + d * 0.41]])
  const anillo = (d, y) => ele(d).map(([x, z]) => [x, y, z])
  solido(f, ele(0.8), -1, ATICO, 'cantera', null)
  piel(f, [anillo(0.4, ATICO), anillo(2.1, TECHO)], 'metal'); tapa(f, ele(2.1), TECHO, 'aplanado')
  // Cuerpos posteriores, sin ventanas: no hay fotos de ese lado, sólo huella y altura de satélite.
  caja(N, 15, 47, 14, 38, -1, 8, 'aplanado'); caja(N, 15, 54, 37, 51.6, -1, 16.6, 'aplanado'); caja(N, 53.6, 86.2, 33.8, 51.7, -1, 23, 'aplanado')
  caja(N, 46, 53.6, 14, 37.5, -1, 22.4, 'aplanado'); caja(N, 53.6, 68.4, 14, 21.5, -1, 20.5, 'aplanado')


  const hoja = (M, u, y, w, h, v, redondo) => {
    const b = 0.13, yt = y + h * 0.7
    if (redondo) {
      const r = w / 2, ys = y + h - r
      f.cara([M.at(u - r, y, v), M.at(u + r, y, v), ...arco(u, ys, r, 8).map(([a, c]) => M.at(a, c, v))], 'blanco')
      f.cara(arco(u, ys + 0.1, r - b, 8).map(([a, c]) => M.at(a, c, v - 0.03)), 'ventana')
      for (const s of [-1, 0, 1]) pano(M, u + s * w / 3 - w / 6 + 0.07, u + s * w / 3 + w / 6 - 0.07, v - 0.03, y + b, ys - 0.08, 'ventana')
    } else {
      pano(M, u - w / 2, u + w / 2, v, y, y + h, 'blanco')
      pano(M, u - w / 2 + b, u - 0.05, v - 0.03, y + b, yt - 0.05, 'ventana'); pano(M, u + 0.05, u + w / 2 - b, v - 0.03, y + b, yt - 0.05, 'ventana'); pano(M, u - w / 2 + b, u + w / 2 - b, v - 0.03, yt + 0.05, y + h - b, 'ventana')
    }
  }
  // Muro con huecos remetidos, todos sobre el mismo eje.
  const muro = (M, u0, u1, y0, y1, huecos, p = 'cantera') => {
    const u = (u0 + u1) / 2, F = 0.36
    if (!detalle) { pano(M, u0, u1, 0, y0, y1, p); for (const [y, w, h, r] of huecos) r ? f.cara([M.at(u - w / 2, y, -0.05), M.at(u + w / 2, y, -0.05), ...arco(u, y + h - w / 2, w / 2, 6).map(([a, c]) => M.at(a, c, -0.05))], 'ventana') : pano(M, u - w / 2, u + w / 2, -0.05, y, y + h, 'ventana'); return }
    let piso = y0
    for (const [y, w, h, r] of huecos) {
      const a = u - w / 2, b = u + w / 2, t = y + h
      pano(M, u0, u1, 0, piso, y, p); pano(M, u0, a, 0, y, t, p); pano(M, b, u1, 0, y, t, p); piso = t
      f.cara([M.at(a, y, 0), M.at(b, y, 0), M.at(b, y, F), M.at(a, y, F)], p); f.cara([M.at(a, y, 0), M.at(a, y, F), M.at(a, t, F), M.at(a, t, 0)], p, 0.8); f.cara([M.at(b, y, F), M.at(b, y, 0), M.at(b, t, 0), M.at(b, t, F)], p, 0.8)
      if (r) { const q = arco(u, t - w / 2, w / 2, 8).map(([m, n]) => M.at(m, n, 0)); f.cara([M.at(b, t, 0), ...q.slice(4).reverse().map((_, i) => q[4 - i])], p); f.cara([M.at(a, t, 0), ...q.slice(4).reverse()], p) }
      hoja(M, u, y, w, h, F - 0.02, r)
    }
    pano(M, u0, u1, 0, piso, y1, p)
  }
  const barandal = (M, u, y, w, v = -0.45) => {
    if (!detalle) return
    saliente(M, u - w / 2, u + w / 2, 0.05 - v, y - 0.22, y, 'cantera-clara')
    for (const k of [0.08, 0.72]) pano(M, u - w / 2, u + w / 2, v, y + k, y + k + 0.09, 'blanco')
    for (let i = 0; i < 6; i++) { const a = u - w / 2 + (w - 0.09) * i / 5; pano(M, a, a + 0.09, v, y, y + 0.8, 'blanco') }
  }
  const balcon = (M, u, w, v = -1.35) => { // balaustrada de piedra sobre ménsulas de voluta
    caja(M, u - w / 2, u + w / 2, v, 0, PISO - 0.55, PISO, 'cantera-clara')
    for (const s of [-1, 1]) { caja(M, u + s * (w / 2 - 0.45) - 0.45, u + s * (w / 2 - 0.45) + 0.45, v + 0.05, 0, PISO, PISO + 1.15, 'cantera-clara'); if (detalle) torno(f, M.pt(u + s * (w / 2 - 0.45), v + 0.5), [[0.3, PISO + 1.15], [0.48, PISO + 1.5], [0.42, PISO + 1.8], [0.15, PISO + 2]], 7, 'cantera') }
    caja(M, u - w / 2 + 0.9, u + w / 2 - 0.9, v + 0.1, v + 0.4, PISO + 0.85, PISO + 1.05, 'cantera-clara')
    if (!detalle) return
    const n = Math.round((w - 1.8) / 0.38); for (let i = 0; i < n; i++) { const a = u - w / 2 + 0.9 + (w - 1.8) * (i + 0.5) / n; pano(M, a - 0.1, a + 0.1, v + 0.2, PISO, PISO + 0.85, 'cantera-clara') }
    for (const s of [-1, 1]) for (const k of [0.45, 1.15]) f.tubo(M.at(u + s * (w / 2 - k) - 0.24, PISO - 1, -0.45), M.at(u + s * (w / 2 - k) + 0.24, PISO - 1, -0.45), 0.5, 'cantera-clara', 7)
  }
  const pilastra = (M, u, w, y0, y1, s = 0.28, p = 'cantera') => saliente(M, u - w / 2, u + w / 2, s, y0, y1, p)
  const almohadillado = (M, u, rico) => { if (!detalle || !rico) return pilastra(M, u, 1.1, -1, CORNISA, 0.35); pilastra(M, u, 0.95, -1, CORNISA, 0.24); for (let y = 0; y < CORNISA - 0.9; y += 0.95) pilastra(M, u, 1.1, y + 0.08, y + 0.87, 0.36) }
  const cornisas = (M, u0, u1) => {
    saliente(M, u0, u1, 0.4, PISO - 0.45, PISO, 'cantera-clara'); saliente(M, u0, u1, 0.35, 16.7, CORNISA)
    saliente(M, u0, u1, 1, CORNISA, CORNISA + 0.55, 'cantera-clara'); caja(M, u0, u1, -0.5, 0.6, ATICO - 0.45, ATICO, 'cantera-clara')
    if (detalle) for (let u = u0 + 0.6; u < u1; u += 1.35) saliente(M, u - 0.17, u + 0.17, 0.85, CORNISA - 0.4, CORNISA)
  }
  const lucarna = (M, u, w = 1.7) => { // buhardilla con frontón curvo en la mansarda
    caja(M, u - w / 2, u + w / 2, 0.15, 2.2, ATICO, detalle ? 23.1 : 23.6, 'cantera'); const v = 0.12
    detalle ? hoja(M, u, ATICO + 0.25, w * 0.62, 1.55, v) : pano(M, u - w * 0.3, u + w * 0.3, v, ATICO + 0.25, ATICO + 1.8, 'ventana')
    if (detalle) perfil(f, M, [[u - w / 2 - 0.2, 23.05], [u + w / 2 + 0.2, 23.05], ...arco(u, 23.2, w / 2 + 0.2, 6, 0.55)], -0.1, 2.4, 'cantera-clara')
  }
  const toldo = (M, u, w) => { // toldo curvo sobre el escaparate
    pano(M, u - w / 2, u + w / 2, -0.04, 0, 4.7, 'sombra'); const q = [[-1.5, 3.1], [-1.4, 3.7], [-0.95, 4.3], [-0.1, 4.75]]
    for (let i = 0; i < 3; i++) f.cara([M.at(u - w / 2, q[i][1], q[i][0]), M.at(u + w / 2, q[i][1], q[i][0]), M.at(u + w / 2, q[i + 1][1], q[i + 1][0]), M.at(u - w / 2, q[i + 1][1], q[i + 1][0])], 'lamina')
    if (detalle) for (const s of [-1, 1]) { const p = [[-0.1, 3.1], ...q].map(([v, y]) => M.at(u + s * w / 2, y, v)); f.cara(s > 0 ? p.reverse() : p, 'lamina') }
  }
  const crujia = (M, u0, u1, arcos) => {
    const u = (u0 + u1) / 2
    muro(M, u0, u1, 0, CORNISA, arcos ? [[6.7, 1.9, 3.1, true], [11, 1.4, 2.6], [14.2, 1.4, 2.4]] : [[7, 1.4, 2.7], [11, 1.4, 2.6], [14.2, 1.4, 2.4]]); muro(M, u0, u1, CORNISA, ATICO, [[18.6, 1.7, 1.6]])
    for (const y of [11, 14.2]) barandal(M, u, y, 1.8); if (!arcos) barandal(M, u, 7, 1.8)
    toldo(M, u, 2.6); lucarna(M, u); if (detalle) pilastra(M, u0, 0.75, PISO, 16.8, 0.22)
  }
  // Pabellón con balcón, ventana en arco y frontón curvo sobre la cornisa.
  const pabellon = (M, u0, u1, portico) => {
    const u = (u0 + u1) / 2, w = u1 - u0
    muro(M, u0, u1, 0, CORNISA, [[6.6, 2.5, 3.5, true], [11, 1.6, 2.7], [14.2, 1.6, 2.5]]); muro(M, u0, u1, CORNISA, ATICO, [[18.4, 1.9, 1.4]])
    balcon(M, u, w - 2.2); for (const y of [11, 14.2]) barandal(M, u, y, 2)
    for (const k of [u0 + 0.6, u1 - 0.6]) { almohadillado(M, k, portico); saliente(M, k - 0.65, k + 0.65, 1.15, CORNISA - 0.1, CORNISA + 0.65, 'cantera-clara'); pilastra(M, k, 1.1, CORNISA + 0.65, ATICO, 0.4) }
    if (portico) { pano(M, u - 2.3, u + 2.3, -0.05, 0, 5.4, 'sombra'); for (const s of [-1.75, 1.75]) { caja(M, u + s - 0.5, u + s + 0.5, -1.1, -0.1, -1, 0.95, 'cantera'); torno(f, M.pt(u + s, -0.6), [[0.42, 0.95], [0.36, 1.3], [0.3, 5], [0.45, 5.15], [0.45, 5.85]], detalle ? 10 : 5, 'blanco') } } else toldo(M, u, 3)
    // Frontón segmentado, cartela y remate.
    const r = 2.9, k = detalle ? 12 : 5, y0 = 20.1
    perfil(f, M, [[u - r, y0], [u + r, y0], ...arco(u, y0, r, k, 2.1)], -0.32, 0.8, 'cantera'); if (detalle) cinta(f, M, arco(u, y0, r, k, 2.1), arco(u, y0, r + 0.4, k, 2.5), -0.7, 0.8, 'cantera-clara')
    caja(M, u - 2.5, u + 2.5, 0.2, 1.6, ATICO, 23.1, 'cantera'); caja(M, u - 2.7, u + 2.7, 0, 1.8, 23.1, 23.45, 'cantera-clara')
    if (!detalle) return
    perfil(f, M, arco(u, 20.8, 0.75, 10, 0.75).concat([[u - 0.5, 20.3], [u + 0.5, 20.3]].slice(0, 2)), -0.55, -0.3, 'cantera-clara')
    for (const s of [-1.9, 1.9]) for (const y of [12, 15]) { perfil(f, M, [[u + s - 0.1, y - 1.1], [u + s + 0.1, y - 1.1], [u + s + 0.38, y + 0.3], [u + s + 0.3, y + 1.1], [u + s - 0.3, y + 1.1], [u + s - 0.38, y + 0.3]], -0.16, 0, 'cantera-clara') }
    perfil(f, M, [[u - 0.35, 9.9], [u + 0.35, 9.9], [u + 1.1, 10.5], [u - 1.1, 10.5]], -0.25, 0, 'cantera-clara')
  }
  // Fachada a Escobedo, de sur a norte, y fachada a Hidalgo, de la esquina al poniente.
  pabellon(O, 0, 8, false); for (let i = 0; i < 7; i++) crujia(O, 8 + i * 4.14, 12.14 + i * 4.14, false); pabellon(O, 37, 51.7 - C, true); cornisas(O, 0, 51.7 - C)
  pabellon(N, C, 14.7, true); for (let i = 0; i < 5; i++) crujia(N, 14.7 + i * 4, 18.7 + i * 4, i < 4); balcon(N, 23.1, 15.6); pabellon(N, 34.7, 43, false); cornisas(N, C, 43)
  // Ampliación al poniente, más clara y lisa, con la misma mansarda.
  for (let i = 0; i < 6; i++) { const a = 43 + i * 4.233, b = a + 4.233; muro(N, a, b, 0, ATICO, [[7.2, 1.3, 2.1], [10.6, 1.3, 2.1], [14, 1.3, 2.1], [17.4, 1.3, 2.1]], 'aplanado'); saliente(N, a - 0.3, a + 0.3, 0.15, PISO, 20.3, 'aplanado'); if (i < 3) toldo(N, (a + b) / 2, 2.6); lucarna(N, (a + b) / 2) }
  caja(N, 43, 68.4, -0.5, 0.6, ATICO - 0.4, ATICO, 'aplanado'); caja(N, 43, 68.4, -0.25, 0.1, PISO - 0.4, PISO, 'aplanado')
  // Marquesina de campana del acceso de autos.
  const Q = (m, y) => [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([a, b]) => N.at(62 + a * m, y, b ? -2 + m : -2 - m))
  piel(f, [Q(2.7, 4.2), Q(2.8, 4.7), Q(1.7, 5.4), Q(0.9, 6.3), Q(0.5, 7.2), Q(0.05, 8.2)], 'metal'); f.cara(Q(2.7, 4.2).reverse(), 'metal', 0.6); pano(N, 60, 64, -0.05, 0, 4.2, 'sombra')
  for (const s of [-1, 1]) f.tubo(N.at(62 + s * 2.4, -0.5, -4.4), N.at(62 + s * 2.4, 4.3, -4.4), 0.12, 'metal', 5)

  // Torreón de la esquina: cuerpo curvo entre dos pilastras y remate en arco.
  const w = 3.3, R = 4.1, fr = C / Math.SQRT2, n = detalle ? 10 : 5, ancho = fr
  const curva = (s, k = n) => Array.from({ length: k + 1 }, (_, i) => { const a = Math.asin(w / R) * (2 * i / k - 1); return [(R + s) * Math.sin(a), fr + Math.sqrt(R * R - w * w) - (R + s) * Math.cos(a)] })
  const tambor = (s, y0, y1, p, t = p) => { const c = curva(s); solido(f, [...c, [w + s * 0.6, fr + 1.5], [-w - s * 0.6, fr + 1.5]].map(([u, v]) => E.pt(u, v)), y0, y1, p, t) }
  caja(E, -ancho, ancho, fr, fr + 5, PISO - 0.5, 25, 'cantera'); pano(E, -3, 3, fr + 0.6, -0.5, PISO, 'sombra')
  tambor(0, PISO, 24.9, 'cantera'); tambor(1.5, PISO - 0.6, PISO, 'cantera-clara'); tambor(0.5, CORNISA, CORNISA + 0.55, 'cantera-clara'); tambor(0.5, ATICO - 0.3, ATICO + 0.25, 'cantera-clara')
  for (const s of [-1, 1]) {
    caja(E, s * 3.9 - 1.1, s * 3.9 + 1.1, fr - 0.15, fr + 2, -1, PISO, 'cantera')
    caja(E, s * 4.4 - 0.55, s * 4.4 + 0.55, fr - 0.3, fr + 2.6, ATICO, 25.2, 'cantera'); caja(E, s * 4.7 - 0.95, s * 4.7 + 0.95, fr - 0.85, fr + 2.9, 25.2, 25.85, 'cantera-clara')
    perfil(f, E, [[s * 4.9, 21.6], [s * 6.6, 21.6], [s * 6.2, 22.3], [s * 5.3, 23.4], [s * 5.1, 25.2], [s * 4.9, 25.2]], fr + 0.6, fr + 2.4, 'cantera')
    caja(E, s * 2.2 - 0.5, s * 2.2 + 0.5, 2.1, 3.1, -1, 0.95, 'cantera'); torno(f, E.pt(s * 2.2, 2.6), [[0.45, 0.95], [0.38, 1.3], [0.32, 5], [0.48, 5.15], [0.48, 5.85]], detalle ? 12 : 6, 'blanco')
    for (const y of [12.4, 15.6, 19.5]) { // óvalos
      const o = (a, b, v) => Array.from({ length: detalle ? 12 : 6 }, (_, i) => { const t = i / (detalle ? 6 : 3) * Math.PI; return E.at(s * 4.05 + a * Math.cos(t), y + b * Math.sin(t), v) })
      if (detalle) f.cara(o(0.5, 0.95, fr - 0.04), 'cantera-clara'); f.cara(o(0.36, 0.78, fr - 0.08), 'sombra')
    }
  }
  // Ventanas triples sobre la curva y balcón principal.
  const cv = (s, u, y) => { const [x, z] = E.pt(u, fr + Math.sqrt(R * R - w * w) - Math.sqrt((R + s) ** 2 - u * u)); return [x, y, z] }
  const enCurva = (u0, u1, y0, y1, s, p, tinte = 1) => f.cara([cv(s, u0, y0), cv(s, u1, y0), cv(s, u1, y1), cv(s, u0, y1)], p, tinte)
  for (const [y, h] of [[11, 2.6], [14.2, 2.5], [18.5, 1.9]]) {
    enCurva(-1.75, -0.7, y - 0.15, y + h + 0.15, 0.08, 'cantera', 0.7); enCurva(-0.7, 0.7, y - 0.15, y + h + 0.15, 0.08, 'cantera', 0.7); enCurva(0.7, 1.75, y - 0.15, y + h + 0.15, 0.08, 'cantera', 0.7)
    for (const [a, b] of [[-1.62, -0.86], [-0.6, 0.6], [0.86, 1.62]]) { enCurva(a, b, y, y + h, 0.14, 'blanco'); enCurva(a + 0.12, b - 0.12, y + 0.1, y + h * 0.66, 0.18, 'ventana'); enCurva(a + 0.12, b - 0.12, y + h * 0.72, y + h - 0.1, 0.18, 'ventana') }
    if (detalle) for (const u of [-1.9, -0.73, 0.73, 1.9]) enCurva(u - 0.12, u + 0.12, y - 0.1, y + h + 0.2, 0.24, 'cantera-clara')
    if (y < 18 && detalle) { const pts = [-2, -1.2, -0.4, 0.4, 1.2, 2]; for (let i = 0; i < 5; i++) { enCurva(pts[i], pts[i + 1], y - 0.25, y, 0.55, 'cantera-clara'); for (const k of [0.1, 0.72]) enCurva(pts[i], pts[i + 1], y + k, y + k + 0.09, 0.5, 'blanco') } for (let u = -2; u <= 2; u += 0.4) enCurva(u - 0.045, u + 0.045, y, y + 0.8, 0.5, 'blanco') }
  }
  const ventanal = (r, h, s, p) => { const q = arco(0, 8.1, r, 8, h).map(([u, y]) => cv(s, u, y)); for (let i = 0; i < 8; i++) { const [a, b] = [arco(0, 8.1, r, 8, h)[i], arco(0, 8.1, r, 8, h)[i + 1]]; f.cara([cv(s, b[0], 6.5), cv(s, a[0], 6.5), q[i], q[i + 1]], p) } }
  ventanal(2.15, 2.4, 0.08, 'cantera-clara'); ventanal(1.85, 2.1, 0.13, 'blanco')
  for (const [a, b] of [[-1.7, -0.95], [-0.8, 0.8], [0.95, 1.7]]) enCurva(a, b, 6.7, 8.1, 0.19, 'ventana'); for (const [a, b, h] of [[-1.45, -0.6, 0.9], [-0.5, 0.5, 1.7], [0.6, 1.45, 0.9]]) enCurva(a, b, 8.25, 8.25 + h, 0.19, 'ventana')
  { const c = curva(1.3); for (let i = 0; i < n; i++) { const [a, b] = [c[i], c[i + 1]].map(([u, v]) => E.pt(u, v)); f.cara([[a[0], 7.2, a[1]], [b[0], 7.2, b[1]], [b[0], 7.42, b[1]], [a[0], 7.42, a[1]]], 'cantera-clara'); if (detalle) for (const t of [0.25, 0.75]) f.tubo([a[0] + (b[0] - a[0]) * t, PISO, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * t, 7.25, a[1] + (b[1] - a[1]) * t], 0.1, 'cantera-clara', 4) } }
  for (const s of [-1, 1]) { caja(E, s * 3.5 - 0.5, s * 3.5 + 0.5, fr - 1.3, fr + 0.1, PISO, 7.55, 'cantera-clara'); if (detalle) torno(f, E.pt(s * 3.5, fr - 0.7), [[0.32, 7.55], [0.52, 7.95], [0.45, 8.3], [0.15, 8.5]], 8, 'cantera') }
  // Gran arco: panel curvo, arquivolta con dentellones, mascarón y guirnalda.
  const cy = 25.1, m = detalle ? 16 : 8
  perfil(f, E, [[-4.3, 23], [4.3, 23], ...arco(0, cy, 4.3, m)], fr - 0.1, fr + 3.4, 'cantera')
  { const q = arco(0, cy - 0.1, w, m).map(([u, y]) => cv(0, Math.max(-w, Math.min(w, u)), y)); for (let i = 0; i < m; i++) f.cara([[q[i + 1][0], cy - 0.3, q[i + 1][2]], [q[i][0], cy - 0.3, q[i][2]], q[i], q[i + 1]], 'cantera') }
  if (detalle) cinta(f, E, arco(0, cy, 3.45, m), arco(0, cy, 4.4, m), fr - 1.5, fr + 1, 'cantera', 'cantera-clara'); cinta(f, E, arco(0, cy, detalle ? 4.05 : 3.5, m), arco(0, cy, 4.4, m), fr - 1.95, fr + 1.2, 'cantera-clara')
  if (detalle) {
    for (let i = 0; i < 19; i++) { const a = Math.PI * (i + 0.5) / 19, c = Math.cos(a), s = Math.sin(a), t = 0.14, p = (r, k) => [r * c - k * s, cy + r * s + k * c]; perfil(f, E, [p(3.7, -t), p(4.05, -t), p(4.05, t), p(3.7, t)], fr - 1.8, fr - 1.45, 'cantera-clara') }
    const g = (a0, a1, r, x, y, k = 8) => { for (let i = 0; i < k; i++) { const p = [i, i + 1].map((j) => { const a = a0 + (a1 - a0) * j / k; return cv(0.12, x + r * Math.cos(a), y + r * Math.sin(a)) }); f.tubo(...p, 0.24, 'cantera-clara', 5) } }
    g(-Math.PI, 0, 1.9, 0, 25.4); for (const s of [-1, 1]) f.tubo(cv(0.12, s * 1.9, 25.4), cv(0.12, s * 2.1, 26.6), 0.22, 'cantera-clara', 5); torno(f, E.pt(0, 3), [[0.1, 26.1], [0.5, 26.4], [0.55, 27], [0.4, 27.5], [0.1, 27.7]], 8, 'cantera-clara'); enCurva(-1.5, 1.5, 25.9, 26.7, 0.16, 'cantera-clara'); enCurva(-0.8, 0.8, 24.7, 27.6, 0.12, 'cantera-clara'); enCurva(-0.6, 0.6, 22.5, 23.1, 0.12, 'cantera-clara')
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) f.tubo(cv(0.1, s * 2.9, 21.9 + i * 0.85), cv(0.1, s * 2.9, 22.5 + i * 0.85), 0.16, 'cantera-clara', 5)
  }
  return f
}
