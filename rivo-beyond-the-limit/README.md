# RIVO NUTRITION — BEYOND THE LIMIT

Video publicitario vertical (1080 × 1920, 30 fps, 35 s) hecho con Remotion + React + TypeScript.

## ⭐ Reel principal: "UN DÍA CON RIVO" (32 s, 9:16)
Muestra que PACHA y KALLPA te acompañan en todo tu día: ciudad → trabajo → aire libre → entrenamiento → descanso.
- `out/rivo-un-dia-con-rivo.mp4` → reel con textos.
- `out/rivo-un-dia-con-rivo-sin-textos.mp4` → versión limpia.
- Código: `src/reel/` · Música: `scripts/generate_audio_reel.py` · Videos 9:16: `scripts/prepare_footage.sh`
- Exportar de nuevo: `npm run render:reel` y `npm run render:reel-clean`
- Cambiar horas, frases o productos de cada momento: `src/reel/timeline.ts`

## Video anterior: "Beyond the Limit"
- `out/rivo-beyond-the-limit.mp4` → versión final con textos.
- `out/rivo-beyond-the-limit-sin-textos.mp4` → versión limpia (solo logo y productos) para adaptar.

## Cómo editar
1. `npm install`
2. `npm run studio` → abre el editor visual en el navegador.
3. `npm run render` y `npm run render:clean` → vuelven a exportar los videos.

## Estructura
| Carpeta / archivo | Qué contiene |
|---|---|
| `src/scenes/` | Una escena por archivo (1 Beginning · 2 Process · 3 Pacha · 4 Kallpa · 5 Hero · 6 Brand) |
| `src/components/` | Producto con iluminación, partículas, rayos de luz, grano, tipografía, cámara |
| `src/timeline.ts` | Tiempos de cada escena |
| `src/theme.ts` | Colores y tipografías de la marca |
| `src/config.ts` | Aquí se colocan clips reales de entrenamiento (escena 2) |
| `public/img/` | Envases y logo recortados de las fotos originales |
| `public/audio/soundtrack.wav` | Música y efectos 100 % originales (sintetizados) |
| `assets/source/` | Fotos originales entregadas por la marca |
| `scripts/prepare_assets.py` | Recorta envases y logo desde las fotos originales |
| `scripts/generate_audio.py` | Genera la banda sonora sincronizada |

## Agregar clips reales de entrenamiento
1. Copia tus videos en `public/footage/` (ej. `running.mp4`).
2. En `src/config.ts` cambia `null` por `'footage/running.mp4'`.
3. Vuelve a renderizar.

## Reglas respetadas
- Los envases y el logo son las fotos originales; solo se quitó el fondo y se añadió luz.
- No se inventaron ingredientes, beneficios ni certificaciones. Los textos de producto salen de las etiquetas y piezas oficiales.
