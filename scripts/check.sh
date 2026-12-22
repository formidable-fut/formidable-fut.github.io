#!/usr/bin/env bash
# Genera la web desde src/ en una carpeta temporal y la prueba (no toca los ficheros publicados).
# Uso: scripts/check.sh                       → build + todas las pantallas + contraste en Día, Noche y Oro (~45 s)
#      scripts/check.sh --solo album online   → esas pantallas a fondo y las demás solo que abran sin errores
#      scripts/check.sh --publish [--solo …]  → además, si todo va bien, deja la web generada en la raíz del repo
set -euo pipefail
cd "$(dirname "$0")/.."
PUB=0; RUTAS=(); SOLO=0
for a in "$@"; do case "$a" in --publish) PUB=1;; --solo) SOLO=1;; -*) echo "Opción desconocida: $a"; exit 2;; *) RUTAS+=("${a#\#}");; esac; done
if { [ $SOLO -eq 0 ] && [ ${#RUTAS[@]} -gt 0 ]; } || { [ $SOLO -eq 1 ] && [ ${#RUTAS[@]} -eq 0 ]; }; then echo "Uso: --solo pantalla [pantalla…]"; exit 2; fi
for r in "${RUTAS[@]}"; do [ "$r" = portada ] || grep -m1 '^const ROUTES' src/app.js | grep -qE "[{, \"]$r[\",:}]" || { echo "No existe la pantalla «$r» (mira ROUTES en src/app.js)"; exit 2; }; done
OUT=$(mktemp -d); LOG=$(mktemp); PORT=${PORT:-$((20000 + RANDOM % 20000))}
trap 'kill $SRV 2>/dev/null || true; rm -rf "$OUT" "$LOG"' EXIT
cp data.json "$OUT/"                         # los datos los mantiene el workflow semanal
python3 src/build.py "$OUT"
for f in app.js sw.js theme.js; do node --check "$OUT/$f"; done
python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright >/dev/null 2>&1
python3 -m http.server "$PORT" --directory "$OUT" >/dev/null 2>&1 & SRV=$!
sleep 1
R=("${RUTAS[@]/#portada/}")
[ $SOLO -eq 1 ] || R=()
mal=0
python3 scripts/contraste.py "http://localhost:$PORT/" "${R[@]}" >"$LOG" 2>&1 & C=$!
python3 scripts/smoke.py "http://localhost:$PORT/" "${R[@]}" || mal=1
wait $C || mal=1
cat "$LOG"
[ $mal -eq 0 ] || { echo "HAY FALLOS: no se publica nada"; exit 1; }
if [ $PUB -eq 1 ]; then python3 src/build.py . && echo "Web generada en la raíz del repo."; fi
# deja constancia de qué código ha pasado la revisión completa, para no repetir la misma prueba al terminar
[ $SOLO -eq 1 ] || scripts/huella.sh > "$(git rev-parse --git-dir)/ffut-ok"
echo "OK: todo pasa"
