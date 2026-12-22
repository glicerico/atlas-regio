# Atlas Regio

Monterrey en 3D: edificios, árboles, cerros y sombras a cada hora. Es un prototipo; cubre el centro del valle (Valle Oriente, San Pedro y Obispado).

## Verlo en tu computadora

Necesitas [uv](https://docs.astral.sh/uv/) y Node 22 o más reciente.

```sh
cd pipeline && uv run construir.py monterrey   # descarga y prepara los datos
cd ../web && npm install && npm run monumentos # genera los modelos
npm run dev                                    # http://localhost:5180
```

`construir.py monterrey calles` rehace un solo paso: `terreno`, `imagen`, `calles` o `ciudad`.

## Qué es dato y qué es dibujo

- Datos: huella y altura de cada edificio, árboles, calles, relieve y posición del sol.
- Dibujo: colores, ventanas, equipos de azotea y luces de noche. No describen el edificio real.
- Las alturas de edificios son estimaciones satelitales; las de los tres monumentos vienen de una fuente publicada, citada en su `manifest.json`.

## Fuentes

| Dato | Fuente | Licencia |
|---|---|---|
| Edificios | Overture Maps | ODbL |
| Alturas | Google Open Buildings 2.5D Temporal | CC BY 4.0 |
| Calles, parques, cerros | OpenStreetMap, extracto de Geofabrik | ODbL |
| Árboles | Meta y World Resources Institute, altura de copa | CC BY 4.0 |
| Relieve | INEGI, vía Tilezen | [Atribución](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Imagen de los cerros | Contiene datos modificados de Copernicus Sentinel 2026 | Libre con atribución |

## Licencia

Código: GPL-3.0-or-later. Modelos en `monumentos/`: CC BY 4.0. Siguen el [estándar de monumentos de mexico-3d](https://github.com/CoyStan/mexico-3d/blob/main/spec/LANDMARK_SPEC.md).
