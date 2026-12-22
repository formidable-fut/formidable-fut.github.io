#!/usr/bin/env bash
# Publica en un paso: trae main, sube la versión, comprueba, genera la web, hace commit y push.
# Uso: scripts/publicar.sh "Mensaje en español" [pantalla …]   (las pantallas que has tocado; sin ellas, revisión completa)
# Si otro chat publica a la vez, lo reintenta una vez. Si hay conflicto, para y no publica nada.
set -euo pipefail
cd "$(dirname "$0")/.."
MSG=${1:?Falta el mensaje}; shift
[ "$(git branch --show-current)" = main ] || { echo "Solo se publica desde main"; exit 2; }
version(){ grep -o 'const APP_V="[^"]*"'; }
generados(){ # los ficheros de la raíz salen de src/: se descartan antes de traer main para que no choquen
  local t f; t=$(mktemp -d); cp data.json "$t/"; python3 src/build.py "$t" >/dev/null
  (cd "$t" && find . -type f ! -name data.json | sed 's|^\./||') | while read -r f; do
    if git ls-files --error-unmatch "$f" >/dev/null 2>&1; then git checkout -q HEAD -- "$f"; fi; done
  rm -rf "$t"; }
for intento in 1 2; do
  generados
  git pull -q --rebase --autostash || { git rebase --abort 2>/dev/null || true; echo "CONFLICTO con main: no se publica nada. Resuélvelo a mano."; exit 1; }
  if [ -n "$(git diff --name-only --diff-filter=U)" ]; then
    echo "CONFLICTO con main en: $(git diff --name-only --diff-filter=U | tr '\n' ' ')"
    echo "No se publica nada. Resuélvelo en src/; tus cambios siguen también en git stash."; exit 1; fi
  if [ "$(git show origin/main:src/app.js | version)" = "$(version < src/app.js)" ]; then
    python3 - <<'PY'   # 05.26-r → 05.26-s; 05.26-z → 05.27-a
import re
p = 'src/app.js'; s = open(p, encoding='utf8').read()
a, b, l = re.search(r'const APP_V="(\d+)\.(\d+)-([a-z])"', s).groups()
v = f'{a}.{int(b)+1:02d}-a' if l == 'z' else f'{a}.{b}-{chr(ord(l)+1)}'
open(p, 'w', encoding='utf8').write(re.sub(r'const APP_V="[^"]+"', f'const APP_V="{v}"', s, count=1))
PY
  fi
  if [ $# -gt 0 ]; then scripts/check.sh --publish --solo "$@"; else scripts/check.sh --publish; fi
  git add -A
  git commit -qm "$MSG" ${COAUTOR:+-m "$COAUTOR"}
  if git -c push.negotiate=true push -q; then echo "Publicado: $(cat version.json)"; exit 0; fi
  git reset -q --soft HEAD~1; git reset -q      # deshace el commit y conserva los cambios
  [ $intento -eq 1 ] && echo "No ha entrado el push. Vuelvo a traer main y lo intento otra vez…"
done
echo "NO PUBLICADO: el push ha fallado dos veces. Tus cambios siguen sin commit; repite cuando haya conexión."; exit 1
