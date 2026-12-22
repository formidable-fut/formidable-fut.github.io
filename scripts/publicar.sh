#!/usr/bin/env bash
# Publica en un paso: trae main, sube la versión, comprueba, genera la web, hace commit y push.
# Uso: scripts/publicar.sh "Mensaje en español" [pantalla …]   (con pantallas, comprueba solo esas; sin ellas, todas)
set -euo pipefail
cd "$(dirname "$0")/.."
MSG=${1:?Falta el mensaje}; shift
[ "$(git branch --show-current)" = main ] || { echo "Solo se publica desde main"; exit 2; }
git pull -q --rebase --autostash
if [ "$(git show origin/main:src/app.js | grep -o 'const APP_V="[^"]*"')" = "$(grep -o 'const APP_V="[^"]*"' src/app.js)" ]; then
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
git -c push.negotiate=true push -q
echo "Publicado: $(cat version.json)"
