// SPDX-License-Identifier: GPL-3.0-or-later
import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'

const letra = { 'text-font': ['Archivo Variable', 'system-ui', 'sans-serif'] }
const halo = { 'text-halo-color': 'rgba(255,253,248,.92)', 'text-halo-width': 1.6 }
const PX = 1.4174e-5 // metros a píxeles en la latitud de Monterrey
const metros = (m: any) => ['interpolate', ['exponential', 2], ['zoom'], 10, ['*', m, PX * 2 ** 10], 22, ['*', m, PX * 2 ** 22]] as any
const redondo = { 'line-cap': 'round', 'line-join': 'round' } as const
const via = ['all', ['>', ['get', 'rango'], 0], ['!=', ['get', 'nivel'], -1]] as any
const c = { source: 'base' } as const

export function estilo(datos: string): StyleSpecification {
  const seguido = innerWidth <= 760 ? ['step', ['pitch'], 2, 40, 1] : 0 // en pantallas chicas cabe menos calle: los rótulos van más seguido
  const url = (a: string) => `pmtiles://${datos}/${a}.pmtiles`
  const relieve = { type: 'raster-dem', url: url('terreno'), encoding: 'terrarium', tileSize: 256,
    attribution: 'Relieve INEGI vía <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Tilezen</a>' } as const
  return {
    version: 8,
    sources: {
      terreno: relieve, relieve: { ...relieve },
      imagen: { type: 'raster', url: url('imagen'), tileSize: 256, attribution: 'Contiene datos modificados de Copernicus Sentinel 2026' },
      // La mitad del tamaño real: pide un nivel más fino, que con la vista inclinada se nota.
      monte: { type: 'raster', url: url('monte'), tileSize: 128 },
      base: { type: 'vector', url: url('base'), attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
      cerros: { type: 'geojson', data: `${datos}/cerros.json`,
        attribution: 'Edificios <a href="https://overturemaps.org">Overture</a>, alturas <a href="https://sites.research.google/gr/open-buildings/temporal">Google Open Buildings</a>, árboles Meta y WRI' },
    },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': '#e2dcd0' } },
      { id: 'imagen', type: 'raster', source: 'imagen', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
      { ...c, id: 'verdes', 'source-layer': 'verdes', type: 'fill', paint: { 'fill-color': '#9dbd78' } },
      // Sobre los parques: el Obispado y otros cerros son las dos cosas.
      { id: 'monte', type: 'raster', source: 'monte', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
      { id: 'laderas', type: 'hillshade', source: 'relieve', paint: { 'hillshade-exaggeration': 0.62, 'hillshade-shadow-color': '#1d2b49', 'hillshade-highlight-color': '#ffe9c4', 'hillshade-accent-color': '#33435c' } },
      { ...c, id: 'agua', 'source-layer': 'agua', type: 'fill', paint: { 'fill-color': '#8db4bf' } },
      { ...c, id: 'canchas', 'source-layer': 'canchas', type: 'fill', paint: { 'fill-color': ['match', ['get', 'tipo'], 'swimming_pool', '#5fb9d3', 'track', '#c98a6a', '#8fb37a'] } },
      { ...c, id: 'andadores', 'source-layer': 'calles', type: 'line', minzoom: 14.5, filter: ['==', ['get', 'rango'], 0], layout: redondo,
        paint: { 'line-color': ['match', ['get', 'clase'], 'service', '#c9c7c2', '#f1ebdf'], 'line-width': metros(['get', 'ancho']) } },
      { ...c, id: 'bordes', 'source-layer': 'calles', type: 'line', filter: via, layout: redondo,
        paint: { 'line-color': '#f3eee4', 'line-width': metros(['+', ['get', 'ancho'], 3.2]) } },
      { ...c, id: 'calles', 'source-layer': 'calles', type: 'line', filter: via, layout: { ...redondo, 'line-sort-key': ['get', 'rango'] },
        paint: { 'line-color': ['step', ['get', 'rango'], '#bfc0c0', 2, '#adb0b3', 4, '#9da2a7'], 'line-width': metros(['get', 'ancho']) } },
      { ...c, id: 'rayas', 'source-layer': 'calles', type: 'line', minzoom: 15.6, filter: ['all', via, ['>=', ['get', 'ancho'], 7]] as any,
        paint: { 'line-color': ['case', ['has', 'doble'], '#f1c75b', '#ffffff'], 'line-opacity': 0.85, 'line-width': metros(0.24), 'line-dasharray': [14, 18] } },
      // Cada trazo de `nombres` trae un solo rótulo al centro. Con el mapa inclinado, lo lejano queda sin nombre: primero las calles chicas.
      { ...c, id: 'nombres-calles', 'source-layer': 'nombres', type: 'symbol', minzoom: 14.2,
        filter: ['all', ['<=', ['-', ['get', 'z'], seguido], ['min', ['zoom'], 18]], ['>=', ['get', 'rango'], ['step', ['zoom'], 4, 15, 3, 16, 2, 17, 1]],
          ['<=', ['distance-from-camera'], ['match', ['get', 'rango'], 1, 1.5, 2, 1.9, 3, 2.4, 3.2]]] as any,
        layout: { ...letra, 'symbol-placement': 'line-center', 'symbol-sort-key': ['-', ['get', 'z'], ['get', 'rango']], 'text-pitch-alignment': 'viewport', 'text-field': ['get', 'nombre'], 'text-size': 12, 'text-padding': 6 },
        paint: { 'text-color': '#33424f', ...halo } },
      { ...c, id: 'colonias', 'source-layer': 'lugares', type: 'symbol', minzoom: 13.2, maxzoom: 17,
        filter: ['all', ['!=', ['get', 'tipo'], 'municipio'], ['<=', ['distance-from-camera'], ['step', ['get', 'km2'], 3, 0.3, 4.5, 1, 8]]] as any,
        layout: { ...letra, 'text-field': ['get', 'nombre'], 'text-size': ['interpolate', ['linear'], ['zoom'], 13, 12, 16, 14], 'text-max-width': 8, 'text-padding': 14, 'symbol-sort-key': ['-', ['get', 'km2']] },
        paint: { 'text-color': ['match', ['get', 'tipo'], 'parque', '#2f5d33', '#6a4a3a'], ...halo } },
      { ...c, id: 'municipios', 'source-layer': 'lugares', type: 'symbol', maxzoom: 14, filter: ['==', ['get', 'tipo'], 'municipio'],
        layout: { 'text-font': ['Archivo Variable', 'system-ui', 'sans-serif'], 'text-field': ['get', 'nombre'], 'text-size': ['interpolate', ['linear'], ['zoom'], 10, 16, 13, 22], 'text-max-width': 8, 'text-letter-spacing': 0.04 },
        paint: { 'text-color': '#1c2b45', ...halo } },
      { id: 'cerros', source: 'cerros', type: 'symbol', filter: ['in', ['get', 'nombre'], ['literal', ['Pico Antena', 'Copete del Águila', 'La "M"', 'Pico Perico', 'Cerro del Topo Chico']]],
        layout: { ...letra, 'text-field': ['match', ['get', 'nombre'], 'Pico Antena', 'Cerro de la Silla', 'Pico Perico', 'Cerro de las Mitras', ['get', 'nombre']],
          'text-size': 21, 'text-offset': [0, -1.1], 'text-anchor': 'bottom' },
        paint: { 'text-color': '#1c2b45', 'text-halo-color': 'rgba(255,253,248,.7)', 'text-halo-width': 1.4 } },
    ] as LayerSpecification[],
  }
}
