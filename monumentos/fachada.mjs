// SPDX-License-Identifier: GPL-3.0-or-later
/** Azar repetible, para que cada compilación produzca el mismo modelo. */
export function azar(semilla) {
  let s = semilla
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
}

/** Muro cortina entre dos esquinas: paños de vidrio con variación de tono y, si se pide, losas salientes. */
export function muro(f, a, b, y0, y1, o) {
  const { piso = 4, pano = 3, vidrio = 'vidrio', losa, saliente = 0.35, canto = 0.55, r = () => 0.5, variacion = 0.35, sencilla = false, detalle = true, y1b = y1 } = o
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]), n = detalle ? Math.max(1, Math.round(largo / pano)) : 1
  const tope = Math.max(y1, y1b), pisos = Math.max(1, Math.round((tope - y0) / (detalle ? piso : piso * 4))), h = (tope - y0) / pisos
  const nx = -(b[1] - a[1]) / largo, nz = (b[0] - a[0]) / largo // hacia afuera, con la planta antihoraria vista desde arriba
  const p = (t, s = 0) => [a[0] + (b[0] - a[0]) * t - nx * s * -1, a[1] + (b[1] - a[1]) * t + nz * s]
  const alto = (t) => y1 + (y1b - y1) * t
  for (let k = 0; k < pisos; k++) {
    const base = y0 + k * h
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, l0 = Math.min(base + h, alto(t0)), l1 = Math.min(base + h, alto(t1))
      if (l0 <= base && l1 <= base) continue
      const [x0, z0] = p(t0), [x1, z1] = p(t1)
      f.cara([[x0, base, z0], [x1, base, z1], [x1, Math.max(l1, base), z1], [x0, Math.max(l0, base), z0]], vidrio, 1 - variacion / 2 + variacion * Math.floor(r() * 6) / 5)
    }
    if (!losa || base + canto > Math.min(y1, y1b) + 0.01) continue
    const [x0, z0] = p(0, saliente), [x1, z1] = p(1, saliente), [u0, w0] = p(0), [u1, w1] = p(1)
    f.cara([[x0, base, z0], [x1, base, z1], [x1, base + canto, z1], [x0, base + canto, z0]], losa)
    if (detalle && !sencilla) {
      f.cara([[x0, base + canto, z0], [x1, base + canto, z1], [u1, base + canto, w1], [u0, base + canto, w0]], losa)
      f.cara([[u0, base, w0], [u1, base, w1], [x1, base, z1], [x0, base, z0]], losa, 0.6)
    }
  }
}

/** Volumen de muro cortina con techo. */
export function volumen(f, planta, y0, y1, o) {
  const alto = (i) => (Array.isArray(y1) ? y1[i % planta.length] : y1)
  planta.forEach((a, i) => muro(f, a, planta[(i + 1) % planta.length], y0, alto(i), { ...o, y1b: alto(i + 1) }))
  f.cara(planta.map(([x, z], i) => [x, alto(i), z]), o.techo ?? 'azotea')
  if (y0 > 1) f.cara([...planta].reverse().map(([x, z]) => [x, y0, z]), o.techo ?? 'azotea', 0.6)
}

/** Rectángulo [u0, u1] x [v0, v1] (este, norte) girado `g` grados a la derecha, antihorario visto desde arriba. */
export function rect(u0, u1, v0, v1, g = 0) {
  const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180)
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [u * c + v * s, -(v * c - u * s)])
}
