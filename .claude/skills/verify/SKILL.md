---
name: verify
description: Cuánto y cómo comprobar un cambio de Formidable.fut antes de publicarlo. Úsala antes de dar por terminado cualquier cambio en la web.
---

Elige la fila que toque y no hagas más:

| Cambio | Comprobación |
|---|---|
| Texto, emoji, color, orden, tamaño | `scripts/publicar.sh "mensaje" <pantalla>`. Nada más: ni capturas ni jugar la partida. |
| Pantalla, minijuego o flujo que cambia de comportamiento | Juega ese flujo una vez con Playwright en 390×844: acierto, fallo y final. Luego `scripts/publicar.sh "mensaje" <pantallas>`. |
| Online | Dos navegadores en la misma sala, una partida corta. |
| Álbum, datos guardados o rachas | Además, abre con un `localStorage` de antes del cambio: nadie puede perder cartas ni racha. |
| Pantalla nueva, vídeo o imagen para compartir | Lo anterior y una pasada del agente `ojo-critico` (dos como mucho). |

- `check.sh` ya mira errores de JS, pantallas vacías, `undefined`/`NaN` y que se lea todo en Día, Noche y Oro. No lo repitas a mano ni modo por modo.
- Las pantallas que necesitan partida en marcha (`online-sala`, `online-duelo`, `fiesta-turno`…) no se abren solas: `--solo` avisa. Pruébalas jugando.
- Si el estado que has tocado no sale al abrir la pantalla (media partida, resultado, sobre abierto), el check no lo ve: míralo tú, en un solo modo.
- Lote de varios cambios: comprueba cada pantalla una vez, al final, no tras cada cambio.
- Al renombrar: que el nombre antiguo no quede en ningún texto visible, en ES ni en EN. No cambies rutas, ids ni claves de `localStorage`: romperías enlaces y partidas guardadas.
- Di qué has probado y qué no. Nunca digas que algo está probado si no lo has probado.
