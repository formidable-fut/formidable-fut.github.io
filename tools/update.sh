#!/usr/bin/env bash
# Actualización semanal completa: datos de Wikipedia (en $DATOS) -> data.json comprobado.
# Uso: DATOS=dir_con_wiki.json.gz tools/update.sh data.json
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; PUB="$1"; WORK="$(mktemp -d)"
cp "$PUB" "$WORK/data.json"
python3 "$HERE/clubs_mas.py" quitar "$WORK/data.json"      # clubes añadidos: fuera mientras se empareja con Wikipedia
cp "$WORK/data.json" "$WORK/old.json"; python3 "$HERE/clubs_mas.py" poner "$WORK/old.json"
export OUT="$WORK" BASE="$WORK/data.json"
python3 "$HERE/apply.py" "$WORK/data.json"          # fichajes, retiradas, goles, jugadores nuevos
cp "$WORK/data_new.json" "$WORK/data.json"
python3 "$HERE/fixmap.py" > "$WORK/fixmap.log"                 # clubes mal asignados
python3 "$HERE/extra.py" > "$WORK/extra.log"                  # cesiones y etapas cortas que valen como respuesta
python3 "$HERE/loans.py"                             # un solo club actual
python3 "$HERE/completa.py" "$WORK/data.json"           # goles por país según el club; lo que no se sabe, marcado
python3 "$HERE/fama_apply.py" "$WORK/data.json"          # fama por visitas en Wikipedia (es/en)
if [ -f "$DATOS/rk/index.json" ]; then python3 "$HERE/rankings_build.py" "$DATOS/rk" "$DATOS/map.json" "$WORK/data.json" || echo "Minigol: se quedan los rankings anteriores"; fi
python3 "$HERE/clubs_mas.py" poner "$WORK/data.json"      # y de vuelta (tools/clubs_mas.txt)
python3 "$HERE/check.py" "$WORK/old.json" "$WORK/data.json"
cp "$WORK/data.json" "$PUB"
