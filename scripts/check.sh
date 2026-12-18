#!/usr/bin/env bash
# Genera la web desde src/ en una carpeta temporal y la prueba (no toca los ficheros publicados).
# Uso: scripts/check.sh            → build + prueba de humo
#      scripts/check.sh --publish  → además, si todo va bien, deja la web generada en la raíz del repo
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=$(mktemp -d); PORT=${PORT:-8799}
trap 'kill $SRV 2>/dev/null || true; rm -rf "$OUT"' EXIT
cp data.json "$OUT/"                         # los datos los mantiene el workflow semanal
python3 src/build.py "$OUT"
python3 -m http.server "$PORT" --directory "$OUT" >/dev/null 2>&1 & SRV=$!
sleep 1
python3 scripts/smoke.py "http://localhost:$PORT/"
if [[ "${1:-}" == "--publish" ]]; then python3 src/build.py . && echo "Web generada en la raíz del repo."; fi
