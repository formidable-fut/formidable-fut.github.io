import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
import json, re, sys, collections
sys.path.insert(0, _HERE)
from parse import load, player, DIV, RESERVE, strip_markup
W, WD, M, C = load()
D = json.load(open(_os.environ.get("BASE", "data.json")))
P = D["players"]; CL = D["clubs"]
PP = {t: player(r) for t, r in W.items()}
def div_country(dv):
    for rx, c in DIV:
        if rx.search(dv or ""): return c
    return None
def calc(p):
    """cifras frescas a partir del artículo"""
    if not p or not p["rows"]: return None
    rows = [r for r in p["rows"] if not (RESERVE.search(r["club"]) or RESERVE.search(r["link"]))]
    if not rows or any(r["goals"] is None or r["apps"] is None for r in rows): return None
    cg = sum(r["goals"] for r in rows); ca = sum(r["apps"] for r in rows)
    ntg = (p["nt"] or {}).get("goals") or 0; ntc = (p["nt"] or {}).get("caps") or 0
    gl = collections.Counter()
    for r in rows:
        c = div_country(r["div"])
        if c: gl[c] += r["goals"]
    u = [r["ucl"] for r in rows if r["ucl"] is not None]
    known = sum(x for x in u if isinstance(x, int)); unk = [x for x in u if not isinstance(x, int)]
    return {"g": cg + ntg, "pj": ca + ntc, "nt": ntg, "ucl": known, "ucl_ok": not unk, "gl": dict(gl), "last": max(r["y"] for r in rows), "first": min(r["y"] for r in rows)}
old_active = lambda o: any(t[2] is None for t in o["tr"])
rep = []; stats = collections.Counter()
for o in P:
    m = M.get(o["n"]); p = PP.get(m["title"]) if m else None; c = calc(p)
    if not c: stats["sin_tabla"] += 1; rep.append((o["n"], "sin tabla", "")); continue
    act = old_active(o)
    stats["activo" if act else "retirado"] += 1
    d = {k: (o[k], c[k]) for k in ("g", "pj", "nt", "ucl") if o[k] != c[k]}
    rep.append((o["n"], "activo" if act else "retirado", d, o["gl"], c["gl"], p["current"], c["last"]))
print(stats)
for r in rep[:60]: print(r)
json.dump([list(map(str, r)) for r in rep], open(_os.environ.get("OUT", "/tmp") + "/rep.json", "w"), ensure_ascii=False)
