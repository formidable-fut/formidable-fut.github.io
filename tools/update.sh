#!/usr/bin/env bash
# Actualización semanal completa: datos de Wikipedia (en $DATOS) -> data.json comprobado.
# Uso: DATOS=dir_con_wiki.json.gz tools/update.sh data.json
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; PUB="$1"; WORK="$(mktemp -d)"
cp "$PUB" "$WORK/old.json"; cp "$PUB" "$WORK/data.json"
export OUT="$WORK" BASE="$WORK/data.json"
python3 "$HERE/apply.py" "$WORK/data.json"          # fichajes, retiradas, goles, jugadores nuevos
cp "$WORK/data_new.json" "$WORK/data.json"
python3 "$HERE/fixmap.py" > "$WORK/fixmap.log"                 # clubes mal asignados
python3 "$HERE/extra.py" > "$WORK/extra.log"                  # cesiones y etapas cortas que valen como respuesta
python3 "$HERE/loans.py"                             # un solo club actual
python3 "$HERE/fama_apply.py" "$WORK/data.json"          # fama por visitas en Wikipedia (es/en)
python3 "$HERE/check.py" "$WORK/old.json" "$WORK/data.json"
cp "$WORK/data.json" "$PUB"
