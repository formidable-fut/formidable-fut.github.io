import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
"""Clubes extra por jugador (cx): equipos del primer equipo en los que jugó según Wikipedia
(cesiones y etapas cortas incluidas, sin filiales ni juveniles) que no están en su lista principal c.
Sirven para dar por buenas respuestas; los juegos siguen generando retos con c."""
import json, sys
src = open(_HERE + "/apply.py", encoding="utf8").read()
src = src.split("# ---------- 2)")[0]
BASE = _os.environ.get("BASE", "data.json"); sys.argv = [sys.argv[0], BASE]
exec(src)
def toks(x): return set(w for w in re.split(r"[^a-z0-9]+", norm(x)) if len(w)>2 and w not in ("club","real","city","united","sporting","atletico","athletic","football","calcio","olympique","de","del","fc","cf","deportivo","sport","sociedad","union","racing","inter","dynamo","dinamo","olympic","rovers","town","county","al","ac","as","sc","cd","ud","rcd","sd"))
def name_ok(k, c):
    a = norm(CL[k]["n"]); b = norm(c["name"]) + " " + norm(c["link"])
    return bool(toks(CL[k]["n"]) & toks(b)) or a[:5] in b
def strong(link):
    v = votes.get(link)
    if not v: return False
    k, n = v.most_common(1)[0]; return n >= 3 and n / sum(v.values()) >= .75
def safe_key(c):
    k = _safe_key(c)
    if k == "aah" and not re.search(r"Saudi|Jeddah", c["link"] or ""): return None  # hay varios Al-Ahli
    return k
def _safe_key(c):
    if c["link"] in CLUBMAP and (strong(c["link"]) or name_ok(CLUBMAP[c["link"]], c)): return CLUBMAP[c["link"]]
    for k, v in CL.items():
        if norm(v["n"]) in (norm(c["name"]), norm(c["link"])): return k
    t = toks(c["name"]) | toks(re.sub(r"\(.*?\)", "", c["link"] or ""))
    hit = [k for k, v in CL.items() if toks(v["n"]) and (toks(v["n"]) == toks(c["name"]) or toks(v["n"]) == toks(re.sub(r"\\(.*?\\)", "", c["link"] or "")))]
    if len(hit) == 1: return hit[0]
    sub = [k for k, v in CL.items() if toks(v["n"]) and toks(v["n"]) <= t]
    return sub[0] if len(sub) == 1 else None
n = 0; ex = []
for o in P:
    m = M.get(o["n"]); p = pl(m["title"]) if m else None
    keys = set(t[0] for t in (o.get("tr") or []) if t[0] in CL)  # lo ya conocido en la trayectoria
    wk = set()
    if p:
        for c in p["clubs"]:
            if c["res"] or (c["caps"] is not None and c["caps"] <= 0): continue
            k = safe_key(c)
            if k: wk.add(k)
    # de la trayectoria solo se fían las etapas que Wikipedia confirma como primer equipo (evita filiales mal mapeadas)
    cx = sorted(k for k in (wk | (keys if not p else set())) if k not in o["c"])
    if o.get("src"): cx = sorted(k for k in keys if k not in o["c"])
    if cx: o["cx"] = cx; n += 1; ex.append((o["n"], cx))
    elif "cx" in o: del o["cx"]
json.dump(D, open(BASE, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("jugadores con clubes extra:", n)
for e in ex[:30]: print(e)
