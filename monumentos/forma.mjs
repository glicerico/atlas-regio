// SPDX-License-Identifier: GPL-3.0-or-later
// Piezas para construir monumentos con código: +X este, +Y arriba, -Z norte, en metros.
/** Una planta convexa va entera; una cóncava se parte en triángulos (recorte de orejas). */
function triangulos(p) {
  const cruz = (a, b, c) => (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]), q = [...p], sale = []
  if (p.every((b, i) => cruz(p[(i + p.length - 1) % p.length], b, p[(i + 1) % p.length]) >= -1e-6)) return [[...p]]
  while (q.length > 2) {
    const en = (i) => [q[(i + q.length - 1) % q.length], q[i], q[(i + 1) % q.length]]
    const i = Math.max(0, q.findIndex((_, k) => { const [a, b, c] = en(k); return cruz(a, b, c) > 0 && !q.some((r) => r !== a && r !== b && r !== c && cruz(a, b, r) >= 0 && cruz(b, c, r) >= 0 && cruz(c, a, r) >= 0) }))
    sale.push(en(i)); q.splice(i, 1)
  }
  return sale
}
export class Forma {
  pos = []; nor = []; col = []; pan = []; idx = []
  constructor(paneles) { this.paneles = paneles } // { nombre: [índice, '#color'] }

  /** Triángulos planos a partir de un polígono convexo en 3D, visto desde afuera en sentido antihorario. */
  cara(p, panel, tinte = 1) {
    const [a, b, c] = p
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...n)
    if (l < 1e-9) return
    n = n.map((x) => x / l)
    const [k, hex] = this.paneles[panel], base = this.pos.length / 3
    // Los colores de vértice de glTF son lineales.
    const rgb = [1, 3, 5].map((i) => Math.min(1, (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2 * tinte))
    for (const q of p) { this.pos.push(...q); this.nor.push(...n); this.col.push(...rgb); this.pan.push(k) }
    for (let i = 2; i < p.length; i++) this.idx.push(base, base + i - 1, base + i)
  }

  /** Prisma: `planta` es [[x, z]...] en sentido antihorario visto desde arriba. `alto` puede variar por vértice. */
  prisma(planta, y0, y1, panel, techo = panel, tinte = 1) {
    const alto = (i) => (Array.isArray(y1) ? y1[i] : y1), n = planta.length
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [ax, az] = planta[i], [bx, bz] = planta[j]
      this.cara([[ax, y0, az], [bx, y0, bz], [bx, alto(j), bz], [ax, alto(i), az]], panel, tinte)
    }
    if (techo) this.cara(planta.map(([x, z], i) => [x, alto(i), z]), techo)
    if (y0 > 0.5) for (const t of triangulos(planta)) this.cara(t.reverse().map(([x, z]) => [x, y0, z]), panel, 0.6)
  }

  /** Extruye un perfil [[u, y]...] (antihorario visto desde +n) entre los planos -g/2 y g/2. */
  placa(perfil, g, a3d, panel, canto = panel) {
    const f = (u, y, w) => a3d(u, y, w)
    this.cara(perfil.map(([u, y]) => f(u, y, g / 2)), panel)
    this.cara([...perfil].reverse().map(([u, y]) => f(u, y, -g / 2)), panel)
    perfil.forEach(([u, y], i) => {
      const [u2, y2] = perfil[(i + 1) % perfil.length]
      this.cara([f(u, y, g / 2), f(u, y, -g / 2), f(u2, y2, -g / 2), f(u2, y2, g / 2)], canto)
    })
  }

  /** Tubo recto entre dos puntos. */
  tubo(a, b, r, panel, lados = 5) {
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), t = d.map((v) => v / l)
    const s = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]
    const cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
    const uni = (p) => { const m = Math.hypot(...p); return p.map((v) => v / m) }
    const e = uni(cruz(s, t)), f = cruz(t, e)
    const punto = (o, i) => { const k = i / lados * 2 * Math.PI; return o.map((v, j) => v + r * (Math.cos(k) * e[j] + Math.sin(k) * f[j])) }
    for (let i = 0; i < lados; i++) this.cara([punto(a, i), punto(a, i + 1), punto(b, i + 1), punto(b, i)], panel)
  }

  caja(cx, cz, ancho, fondo, y0, y1, panel, giro = 0, techo = panel) {
    const c = Math.cos(giro), s = Math.sin(giro)
    this.prisma([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => {
      const x = i * ancho / 2, z = j * fondo / 2
      return [cx + x * c - z * s, cz + x * s + z * c]
    }), y0, y1, panel, techo)
  }
}
