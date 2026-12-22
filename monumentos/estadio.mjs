// SPDX-License-Identifier: GPL-3.0-or-later
/** Geometría común de los estadios: anillos entre el contorno exterior y la boca, y la cancha con sus líneas. */
export function graderio(f, L, contorno, N, { boca, cancha }) {
  const c = L.pt(0, 0)
  const rayo = (a) => { // cruce del contorno con el rayo que sale del centro en la dirección local `a`
    const p = L.pt(Math.cos(a), Math.sin(a)), d = [p[0] - c[0], p[1] - c[1]]
    let t = 0
    contorno.forEach((q, i) => {
      const s = contorno[(i + 1) % contorno.length], e = [s[0] - q[0], s[1] - q[1]], w = [q[0] - c[0], q[1] - c[1]]
      const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) return
      const k = (w[0] * e[1] - w[1] * e[0]) / den, m = (w[0] * d[1] - w[1] * d[0]) / den
      if (k > 0 && m >= 0 && m <= 1) t = Math.max(t, k)
    })
    return t
  }
  const ovalo = ([a, b], t) => 1 / ((Math.abs(Math.cos(t)) / a) ** 5 + (Math.abs(Math.sin(t)) / b) ** 5) ** 0.2
  const ang = Array.from({ length: N }, (_, i) => i / N * 2 * Math.PI), fuera = ang.map(rayo), dentro = ang.map((t) => ovalo(boca, t)), campo = ang.map((t) => ovalo([cancha[0] + 3, cancha[1] + 3], t))
  const mezcla = (r, k, y) => ang.map((t, i) => { const m = fuera[i] + (r[i] - fuera[i]) * k; return L.at(m * Math.cos(t), y(i), m * Math.sin(t)) })
  return {
    norte: (i) => Math.sin(ang[i]), este: (i) => Math.cos(ang[i]),
    anillo: (k, y) => mezcla(dentro, k, y),
    gradas: (k, y) => ang.map((t, i) => { const a = fuera[i] + (dentro[i] - fuera[i]) * 0.28, m = a + (campo[i] - a) * k; return L.at(m * Math.cos(t), y, m * Math.sin(t)) }),
    campo(pasto, raya) {
      const [a, b] = [34, 52.5], p = (u0, u1, v0, v1, y, panel, tinte) => { const q = L.pl(u0, u1, v0, v1); f.cara(q.map(([x, z]) => [x, y, z]), panel, tinte) }
      f.cara(campo.map((m, i) => L.at(m * Math.cos(ang[i]), 0.5, m * Math.sin(ang[i]))), pasto, 0.9)
      for (let i = 0; i < 12; i++) p(-a, a, -b + i * 2 * b / 12, -b + (i + 1) * 2 * b / 12, 0.62, pasto, i % 2 ? 1.12 : 0.98)
      const l = (u0, u1, v0, v1) => p(u0 - 0.12, u1 + 0.12, v0 - 0.12, v1 + 0.12, 0.74, raya)
      for (const s of [-1, 1]) { l(s * a, s * a, -b, b); l(-a, a, s * b, s * b); l(-20.2, 20.2, s * (b - 16.5), s * (b - 16.5)); for (const u of [-20.2, 20.2]) l(u, u, Math.min(s * b, s * (b - 16.5)), Math.max(s * b, s * (b - 16.5))) }
      l(-a, a, 0, 0)
      for (let i = 0; i < 32; i++) { const [t, w] = [i / 32 * 2 * Math.PI, (i + 1) / 32 * 2 * Math.PI], q = (r, x) => L.at(r * Math.cos(x), 0.74, r * Math.sin(x)); f.cara([q(9.05, t), q(9.3, t), q(9.3, w), q(9.05, w)], raya) }
    },
  }
}
