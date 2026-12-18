#!/bin/bash
# Todo lo que tiene que pasar antes de subir a main. Rápido (<1 min). Sale con !=0 si algo falla.
cd "$(dirname "$0")/.." || exit 1
fail=0
step(){ echo "== $1"; }

step "Sintaxis JS"
for f in app.js sw.js theme.js; do node --check "$f" || { echo "FALLO sintaxis: $f"; fail=1; }; done

step "JSON válidos"
for f in data.json album.json version.json manifest.webmanifest; do
  python3 -c "import json,sys;json.load(open(sys.argv[1],encoding='utf8'))" "$f" || { echo "FALLO JSON: $f"; fail=1; }
done

step "Pantallas (smoke en iPhone)"
python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright >/dev/null 2>&1
python3 tests/smoke.py || fail=1

[ $fail -eq 0 ] && echo "OK: todo pasa" || echo "HAY FALLOS"
exit $fail
