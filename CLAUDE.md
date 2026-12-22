# Formidable.fut

Web estática de minijuegos de fútbol, ES/EN. GitHub Pages sirve `main`: hacer push es publicar. D juega desde el iPhone y no tiene entorno local; todo se hace desde el entorno de Claude.

## Flujo
- El código está en `src/`. Los ficheros de la raíz los genera `src/build.py`: no los edites a mano.
- Publica con `scripts/publicar.sh "mensaje en español" [pantallas]`. Sube la versión, comprueba, genera, hace commit y push. No hace falta preguntar: D lo mira en la web real y git lo deshace.
- No le mandes capturas; él entra a verlo. Excepción: algo pequeño y aislado, como un icono.
- El artefacto de la web, si se usa en ese chat, se actualiza una vez al cerrar el lote, no en cada cambio.
- Datos de jugadores: se actualizan solos (`.github/workflows/datos.yml`, `tools/`). Un dato mal se arregla en `tools/`, no en `data.json`, o vuelve a romperse. El arreglo no llega a la web hasta el domingo: lanza `datos.yml` con `aplicar=true` y comprueba que `data.json` ha cambiado.

## Lotes
- Si D manda varios cambios juntos, hazlos todos y publica una vez.
- Si pide «más opciones» de algo (textos, reacciones, frases), dale una lista numerada y completa de una vez: todos los niveles o categorías, ES y EN, con tu selección ya marcada. Que pueda contestar «1, 4 y 7».
- Si un cambio pequeño afecta a otros sitios iguales (mismo botón, mismo icono, mismo modo), arréglalos todos y dilo en una línea.
- Si una petición es una función nueva, piensa antes de empezar en sus casos: sin nada conseguido, todo conseguido, en inglés, en Noche, teclado abierto, dentro de una partida online. Resuélvelos en la primera entrega y cuenta en dos líneas qué has decidido.

## Cuánto comprobar
- Prueba lo que has cambiado, una vez. El check completo, una vez al final del lote. Detalle en `.claude/skills/verify/SKILL.md`.
- No midas, no compares lo viejo con lo nuevo ni repitas pruebas que ya pasan, salvo que D lo pida.
- Haz lo que se ha pedido. Si ves otra cosa que arreglar, apúntala al final y no la toques.
- En un fallo difícil de reproducir o un cambio con riesgo (datos guardados, álbum, online), comprueba todo lo que haga falta.

## Segunda ronda
- Lo que verá la gente por primera vez (pantalla nueva, vídeo, imagen para compartir) pasa por el agente `ojo-critico` antes de publicarse. Arregla lo peor y, si dudas entre dos versiones, que elija sin saber cuál es la nueva. Dos rondas como mucho.
- Los retoques no pasan por el crítico.
- Piensa por tu cuenta: la opinión de otro agente es una pista, no una orden. Lo que ha dicho D manda.

## Diseño
- Diseño aprobado = se implementa tal cual, con el mismo formato y proporciones.
- Todo lo nuevo encaja con lo que hay: premium y sobrio, carta coleccionable, referencias Nike y Adidas. D rechaza lo que huele a IA (plano, pastel, degradados, neobrutalismo, infantil) y el efecto 3D en botones.
- Tiene que verse bien en Día (`light`), Noche (`dark`) y Oro (`oro`). Usa las variables de color de `src/shell.html`, no colores fijos.
- Renombrar algo es cambiarlo en todas partes: títulos, menú, pantallas y textos, en ES y en EN.

## Producto
- Nunca muestres nombres de jugadores ni sus cifras en menús o portada: la gracia es saberlo sin chuletas.
- Nada de apuestas, ni en anuncios ni en afiliados.
- Todo dato real se verifica con una fuente actual.
- En retos y vídeos, preguntas difíciles pero de gente conocida.
- En el multijugador la gente «dice en alto» la respuesta, no «grita».
