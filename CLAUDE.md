# Formidable.fut

Web estática de minijuegos de fútbol, ES/EN. GitHub Pages sirve la rama `main`, así que hacer push a main es publicar. D juega desde el iPhone y no tiene entorno local, así que todo se hace desde el entorno de Claude.

## Flujo
- Terminado = `bash scripts/check.sh` pasa y has seguido `.claude/skills/verify/SKILL.md`. Si cambias algo que el smoke no cubre (un minijuego nuevo, un flujo online), añade el test en `tests/` en vez de comprobarlo solo a ojo.
- Puedes subir a main sin preguntar: D prefiere ver los cambios en la web real y git lo deshace. Haz commits pequeños con mensajes en español.
- No le enseñes capturas, porque él entra a verlo en la web. La excepción son las cosas pequeñas, como un icono, que sí puedes enseñarle antes.
- Si dos chats trabajan a la vez en el repo, haz `git pull --rebase` antes de cada push; no fuerces el push.
- Los datos de jugadores se actualizan solos con `.github/workflows/datos.yml`, que usa la rama `datos` y `tools/update.sh`. Ese workflow existe porque el entorno de Claude no llega a Wikipedia ni a Wikidata. Un dato mal se arregla en la causa, en `tools/`, no tocando `data.json` a mano, porque si no la siguiente actualización lo vuelve a romper.
- Sube `version.json` cuando cambies el código de la web: así los móviles con la web abierta recargan.

## Diseño
- Si D aprueba un diseño, se implementa tal cual, con el mismo formato y las mismas proporciones, sin rediseñarlo por tu cuenta.
- Todo lo nuevo debe encajar con lo que ya hay: estética premium y sobria de carta coleccionable, con referencias tipo Nike o Adidas. D rechaza lo que "huele a IA" (plano o pastel, degradados, neobrutalismo, lo infantil) y no quiere efecto 3D en los botones.
- Tiene que verse bien en los tres temas (`light` Día, `dark` Noche, `oro` Oro) y en sus estados. Comprueba solo el tema o los temas que afecte el cambio.
- Si D pide renombrar algo, cámbialo en todos los sitios donde aparece: títulos, menú, pantallas y textos, tanto en ES como en EN.
- Los cambios de UI deben ser mínimos; nada de sobreingeniería.

## Producto
- Nunca muestres nombres de jugadores ni sus cifras en menús o en la portada: la gracia es que la gente lo sepa sin chuletas.
- Nada de apuestas, ni en anuncios ni en afiliados: D está en contra.
- Todo dato real tiene que estar verificado con una fuente actual, no basta con lo que hay en caché.
- En el multijugador la gente "dice en alto" la respuesta, no "grita".
