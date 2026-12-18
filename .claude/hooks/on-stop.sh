#!/bin/bash
# Al intentar terminar: si los checks fallan, Claude sigue (exit 2). Máx. 3 intentos para no bloquear la sesión.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0   # los hooks van fuera del sandbox: solo en la nube
cd "$CLAUDE_PROJECT_DIR" || exit 2
# Sin cambios en la web (sin subir o sin commitear) no hace falta comprobar nada
changed="$(git status --porcelain -- . ':!*.md' ':!tools'; git diff --name-only @{u}.. -- . ':!*.md' ':!tools' 2>/dev/null)"
[ -z "$changed" ] && exit 0

TRIES=/tmp/ffut-check.tries
n=$(cat "$TRIES" 2>/dev/null || echo 0)
if timeout 150 bash scripts/check.sh >/tmp/ffut-check.log 2>&1; then rm -f "$TRIES"; exit 0; fi
n=$((n+1)); echo $n > "$TRIES"
if [ $n -ge 3 ]; then
  rm -f "$TRIES"
  echo '{"systemMessage":"check.sh sigue fallando tras 3 intentos: avisa a D del fallo en vez de darlo por bueno."}'
  exit 0
fi
tail -25 /tmp/ffut-check.log >&2
echo "Checks failed"
exit 2
