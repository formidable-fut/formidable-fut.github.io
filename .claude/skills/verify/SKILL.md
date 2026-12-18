---
name: verify
description: Comprobar un cambio de Formidable.fut como lo usaría D en su iPhone, antes de darlo por terminado.
---

1. Ejecuta `bash scripts/check.sh`. Tiene que acabar en `OK`. Si no tienes Playwright, lo instala él solo.
2. Sirve la web con `python3 -m http.server 8765` desde la raíz y abre con Playwright, en el dispositivo "iPhone 13", la pantalla que has cambiado (`#ruta`, mira `ROUTES` en `app.js`).
3. Juega la parte que has cambiado de punta a punta como un usuario: entra, responde bien, responde mal y llega al final o a la puntuación.
4. Prueba también algo que debería fallar: una respuesta incorrecta, un campo vacío o un nombre parecido pero erróneo. Tiene que rechazarse.
5. Comprueba solo los temas que afecte el cambio, poniendo `localStorage['ffut:theme']` a `"light"`, `"dark"` u `"oro"` y recargando.
6. Si has renombrado algo, busca el nombre antiguo con `grep -rniI "<antiguo>" --exclude-dir=.git --exclude=data.json .`. No tiene que quedar ninguno, ni en ES ni en EN.
7. En el resumen final pon la salida de `check.sh` y qué has jugado. No mandes capturas a D salvo que algo pequeño, como un icono, lo merezca.
