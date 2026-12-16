#!/usr/bin/env python3
"""Pone en data.json el campo pv (fama de 0 a 100 según las visitas en Wikipedia del último año).
Uso: DATOS=dir python3 tools/fama_apply.py data.json   (si no hay fama.json, no toca nada)"""
import json, math, os, sys
pub = sys.argv[1]; src = os.path.join(os.environ.get("DATOS", "out"), "fama.json")
if not os.path.exists(src): print("fama: sin fama.json, se deja igual"); sys.exit(0)
F = json.load(open(src))["fama"]; d = json.load(open(pub)); n = 0
for p in d["players"]:
    if p.get("pv") is not None: continue                     # ya tenía fama: no se recalcula
    v = F.get(p["n"])
    if not v or v.get("es") is None: continue
    x = (v.get("es") or 0) + 0.35 * (v.get("en") or 0)   # pesa más lo que se busca en español
    p["pv"] = max(0, min(100, round((math.log10(x + 1) - 2) * 25)))  # 10.000 visitas/año = 50, 100.000 = 75, 1.000.000 = 100
    n += 1
json.dump(d, open(pub, "w"), ensure_ascii=False, separators=(",", ":"))
print("fama aplicada a", n, "jugadores")
