#!/bin/bash
# Al intentar terminar: si la web ha cambiado y no ha pasado el check, Claude sigue (exit 2). Máx. 3 intentos.
# Si ese mismo código ya pasó check.sh, no lo repite.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0   # los hooks van fuera del sandbox: solo en la nube
cd "$CLAUDE_PROJECT_DIR" || exit 2
[ -z "$(git status --porcelain -- src data.json; git diff --name-only @{u}.. -- src data.json 2>/dev/null)" ] && exit 0
G=$(git rev-parse --git-dir)
[ "$(scripts/huella.sh)" = "$(cat "$G/ffut-ok" 2>/dev/null)" ] && exit 0

n=$(cat "$G/ffut-tries" 2>/dev/null || echo 0)
if timeout 170 bash scripts/check.sh >"$G/ffut-check.log" 2>&1; then rm -f "$G/ffut-tries"; exit 0; fi
n=$((n+1)); echo $n > "$G/ffut-tries"
if [ $n -ge 3 ]; then
  rm -f "$G/ffut-tries"
  echo '{"systemMessage":"check.sh sigue fallando tras 3 intentos: avisa a D del fallo en vez de darlo por bueno."}'
  exit 0
fi
tail -25 "$G/ffut-check.log" >&2
exit 2
