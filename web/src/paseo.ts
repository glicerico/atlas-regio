// SPDX-License-Identifier: GPL-3.0-or-later
// Paseo Santa Lucía: un vuelo bajo y tranquilo sobre el canal, de la Macroplaza a Fundidora.
import { LngLat, type Map as Mapa } from 'maplibre-gl'
import type { Ciudad } from './ciudad'
import { buscarId, nodo } from './dom'

type Punto = [lon: number, lat: number, alto: number]
interface Ruta { camara: Punto[]; mira: Punto[]; agua: GeoJSON.Polygon } // puntos a tiempos iguales, de pipeline/paseo.py
const DURACION = 84, RAMPA = 0.07 // segundos; parte del tiempo que toma arrancar y frenar
const PROPIO = { paseo: true, lugar: true } // marca los movimientos del paseo, para distinguirlos de los de la persona
const trazo = (d: string) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">${d}</svg>`
const PAUSA = trazo('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'), SIGUE = trazo('<path d="M6 3.5 20 12 6 20.5z"/>')

/** Avance en la ruta (0 a 1) según el avance en el tiempo: arranca y frena despacio. */
const avance = (t: number) => {
  const v = 1 / (1 - RAMPA), r = (q: number) => v * (q / 2 - RAMPA / (2 * Math.PI) * Math.sin(Math.PI * q / RAMPA))
  return t < RAMPA ? r(t) : t > 1 - RAMPA ? 1 - r(1 - t) : v * (t - RAMPA / 2)
}
/** Curva suave (Catmull-Rom) que pasa por los puntos guardados. */
const entre = (l: Punto[], u: number) => {
  const q = u * (l.length - 1), i = Math.min(Math.floor(q), l.length - 2), t = q - i
  const [a, b, c, d] = [l[Math.max(i - 1, 0)], l[i], l[i + 1], l[Math.min(i + 2, l.length - 1)]]
  return b.map((_, k) => b[k] + t / 2 * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as Punto
}

export function iniciarPaseo(mapa: Mapa, ciudad: Ciudad, datos: string, lista: HTMLElement) {
  const abrir = nodo('button', { type: 'button', id: 'abrir-paseo', title: 'Pasear sobre el canal Santa Lucía' })
  abrir.innerHTML = `${SIGUE} Santa Lucía`
  const barra = nodo('div', { id: 'paseo', hidden: true }), boton = nodo('button', { type: 'button', className: 'marcha' })
  const guia = nodo('input', { type: 'range', min: '0', max: '1000', step: '5', value: '0' })
  const ritmo = nodo('button', { type: 'button' }, '1x'), cerrar = nodo('button', { type: 'button', title: 'Cerrar' }, '×')
  barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Paseo Santa Lucía')
  guia.setAttribute('aria-label', 'Avance del paseo'); cerrar.setAttribute('aria-label', 'Cerrar el paseo')
  barra.append(boton, guia, ritmo, cerrar)

  let ruta: Ruta, estado: 'cerrado' | 'llegando' | 'andando' | 'pausa' = 'cerrado'
  let t = 0, rapidez = 1, cuadro = 0, previo = 0, desfase = 0, pedido = -1, jalando = false, movida = true
  const tope = mapa.getMaxZoom()

  const camara = (extra = 0) => {
    const u = avance(t), [x, y, z] = entre(ruta.camara, u), [a, b, c] = entre(ruta.mira, u)
    return mapa.calculateCameraOptionsFromTo(new LngLat(x, y), z + extra, new LngLat(a, b), c + extra)
  }
  const pintar = () => {
    if (!jalando) guia.value = String(Math.round(t * 1000))
    guia.setAttribute('aria-valuetext', `${Math.round(t * 100)} por ciento`)
  }
  const poner = () => {
    // Durante el paseo la altura viene de la ruta: seguir cada bache del relieve haría temblar la cámara.
    mapa.setCenterClampedToGround(false)
    mapa.jumpTo(camara(desfase), PROPIO); movida = false
    // Pide con tiempo lo que aparecerá más adelante.
    const tramo = Math.floor(t * 12)
    if (tramo !== pedido) { pedido = tramo; const p = entre(ruta.camara, Math.min(1, avance(t) + 0.3)); ciudad.adelantar([p[0], p[1]]) }
    pintar()
  }
  /** Devuelve el mapa a la persona sin mover la cámara. */
  const soltar = () => {
    if (mapa.getCenterClampedToGround()) return
    // El centro del mapa debe quedar sobre el terreno: se busca a lo largo de la misma mirada.
    const u = avance(t), de = entre(ruta.camara, u), a = entre(ruta.mira, u), z = de[2] + desfase, mira = a[2] + desfase
    let k = 1, c = new LngLat(a[0], a[1])
    for (let i = 0; i < 3; i++) {
      const suelo = mapa.queryTerrainElevation(c) ?? mira
      k = Math.min(1.5, Math.max(0.6, (z - suelo) / (z - mira)))
      c = new LngLat(de[0] + (a[0] - de[0]) * k, de[1] + (a[1] - de[1]) * k)
    }
    mapa.setCenterClampedToGround(true)
    mapa.jumpTo(mapa.calculateCameraOptionsFromTo(new LngLat(de[0], de[1]), z, c, z + (mira - z) * k), PROPIO)
  }
  const cambiar = (e: typeof estado) => {
    estado = e
    const sigue = e === 'llegando' || e === 'andando', nombre = sigue ? 'Pausar' : t >= 1 ? 'Repetir' : 'Seguir'
    boton.innerHTML = `${sigue ? PAUSA : SIGUE} ${nombre}`
  }
  const pausar = () => {
    const llegaba = estado === 'llegando'
    cancelAnimationFrame(cuadro); cambiar('pausa') // antes de detener: al detenerse, la llegada arrancaría el paseo
    if (llegaba) mapa.stop()
    soltar()
  }
  const andar = (ahora: number) => {
    const dt = Math.min(ahora - previo, 250) / 1000
    previo = ahora
    if (!jalando) t = Math.min(1, t + dt * rapidez / DURACION)
    desfase *= Math.exp(-dt * 2.5)
    poner()
    if (t >= 1 && !jalando) return pausar()
    cuadro = requestAnimationFrame(andar)
  }
  const seguir = () => {
    if (t >= 1) t = 0
    cambiar('llegando'); pintar(); pedido = -1
    const c = camara(), p = LngLat.convert(c.center!), lejos = p.distanceTo(mapa.getCenter())
    ciudad.adelantar([p.lng, p.lat])
    mapa.once('moveend', (e) => {
      if (estado !== 'llegando' || !('paseo' in e)) return
      desfase = (mapa.queryTerrainElevation(mapa.getCenter()) ?? c.elevation!) - c.elevation!
      cambiar('andando'); previo = performance.now(); cuadro = requestAnimationFrame(andar)
    })
    const { center, zoom, bearing, pitch } = c
    if (lejos > 1500) mapa.flyTo({ center, zoom, bearing, pitch, duration: 3200 }, PROPIO)
    else mapa.easeTo({ center, zoom, bearing, pitch, duration: movida ? 1400 : 1 }, PROPIO)
  }
  const mostrar = (si: boolean) => {
    barra.hidden = !si
    document.documentElement.toggleAttribute('data-paseo', si)
  }
  const terminar = (volver = true) => {
    // Si ya va volando a otro lugar, no hay que detenerlo.
    if (volver) pausar(); else { cancelAnimationFrame(cuadro); mapa.setCenterClampedToGround(true) }
    cambiar('cerrado'); mostrar(false)
    // De tan cerca el mapa no deja acercarse más: se aleja un poco antes de devolver su límite.
    const limite = () => { if (estado === 'cerrado') mapa.setMaxZoom(tope) }
    mapa.once('moveend', limite)
    if (volver) {
      mapa.easeTo({ zoom: Math.min(mapa.getZoom(), 18.2), duration: 900 }, { paseo: true })
      abrir.focus()
    }
  }

  abrir.onclick = () => {
    if (document.documentElement.dataset.recorrido) buscarId('abrir-recorrido').click() // sólo uno lleva la cámara
    mapa.stop(); mapa.setMaxZoom(22); mostrar(true)
    for (const k of lista.children) k.setAttribute('aria-pressed', 'false')
    t = 0; desfase = 0; pedido = -1; movida = true
    // Con movimiento reducido no arranca solo: la persona avanza con la guía.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { poner(); soltar(); cambiar('pausa') } else seguir()
    boton.focus()
  }
  boton.onclick = () => (estado === 'pausa' ? seguir() : pausar())
  ritmo.onclick = () => { rapidez = 3 - rapidez; ritmo.textContent = `${rapidez}x`; nombrar() }
  const nombrar = () => ritmo.setAttribute('aria-label', `Velocidad ${rapidez}x`)
  cerrar.onclick = () => terminar()
  guia.onpointerdown = () => { jalando = true }
  guia.onpointerup = guia.onpointercancel = guia.onchange = () => { jalando = false }
  guia.oninput = () => {
    t = Number(guia.value) / 1000; desfase = 0
    if (estado !== 'andando') { pausar(); poner(); soltar() }
  }
  // Si la persona mueve el mapa, el paseo la espera; si se va a otro lugar, termina.
  mapa.on('movestart', (e) => {
    if (estado === 'cerrado' || 'paseo' in e) return
    movida = true
    if ('lugar' in e) terminar(false)
    else if (estado !== 'pausa') pausar()
  })
  addEventListener('keydown', (e) => {
    if (estado === 'cerrado' || e.defaultPrevented) return
    const en = e.target as HTMLElement
    if (e.key === 'Escape') terminar()
    else if (e.key === ' ' && !e.repeat && !en.closest('button, a, input:not(#paseo input), select, textarea')) { e.preventDefault(); boton.click() }
  })

  nombrar(); cambiar('cerrado')
  document.body.append(barra)
  lista.firstElementChild!.after(abrir)
  const pedida = fetch(`${datos}/paseo.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
  mapa.once('style.load', () => pedida.then((r: Ruta) => {
    ruta = r
    // OpenStreetMap sólo trae el eje del canal; aquí va su contorno aproximado.
    mapa.addSource('canal', { type: 'geojson', data: r.agua })
    mapa.addLayer({ id: 'canal', type: 'fill', source: 'canal', paint: { 'fill-color': '#8db4bf' } }, 'andadores')
  }).catch((e) => { console.warn('paseo', e); abrir.remove() }))
}
