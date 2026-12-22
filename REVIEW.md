# Instrucciones de revisión

Aquí fallar significa una de estas cosas: la web no carga en el iPhone, un minijuego da por buena una respuesta incorrecta (o por mala una correcta), se filtran nombres o cifras de jugadores en menús o portada, o la sala online deja de funcionar. Cualquiera de ellas es siempre Importante.

- Cualquier afirmación sobre el comportamiento necesita un archivo y una línea como prueba.
- Si un bug forma parte de un patrón (por ejemplo, el mismo error en varios minijuegos), dilo, para que se arreglen todos los casos.
- Si cambian `tools/` o los datos, comprueba los casos que ya fallaron antes: jugadores con 0 goles, retirados frente a activos, cesiones y temas duplicados en el Top5 diario.
- Si cambian textos, comprueba que existen en ES y en EN.
- No revises `data.json`, `album.json`, los ficheros generados de la raíz ni nada que ya compruebe `scripts/check.sh`.
- El estilo y los nombres son Nit. Reporta cinco como mucho.
