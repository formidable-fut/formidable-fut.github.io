import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
"""Revisa los clubes de cada trayectoria contra Wikipedia: si un tramo apunta a un club cuyo nombre no
coincide con el de Wikipedia (p. ej. Getafe guardado como Real Madrid), lo corrige."""
import json, sys, re
ex = open(_HERE + "/extra.py", encoding="utf8").read()
pre = ex.split("n = 0; ex = []")[0]   # prepara apply + safe_key
BASE = _os.environ.get("BASE", "data.json"); sys.argv = [sys.argv[0], BASE]
exec(pre)
TITLE = {}
for cd in C:
    w = WDP.get(cd["qid"])
    if w and w.get("enwiki"): TITLE[norm(re.sub(r"\s*\(.*?\)$", "", w["enwiki"]).strip())] = w["enwiki"]
def page(o):
    m = M.get(o["n"])
    if m: return pl(m["title"])
    t = TITLE.get(norm(o["n"]))
    return pl(t) if t else None
# enlaces de confianza: tramos de la base curada cuyos años coinciden exactamente con Wikipedia
import collections
tv = collections.defaultdict(collections.Counter)
for o in P:
    if o.get("src"): continue
    m = M.get(o["n"]); p = pl(m["title"]) if m else None
    if not p: continue
    for t in o["tr"]:
        if t[0] not in CL: continue
        for c in p["clubs"]:
            if not c["res"] and c["a"] == t[1] and c["b"] == t[2] and c["link"]: tv[c["link"]][t[0]] += 1
TRUST = {}
for l, v in tv.items():
    k, n = v.most_common(1)[0]
    if n >= 2 and n / sum(v.values()) >= .8: TRUST[l] = k
_sk = safe_key
def safe_key(c):
    if c["link"] in TRUST: return TRUST[c["link"]]
    return _sk(c)
_no = name_ok
def acr(x): return "".join(w[0] for w in re.split(r"[^A-Za-z]+", x or "") if w).lower()
def name_ok(k, c): return _no(k, c) or TRUST.get(c["link"]) == k or norm(CL[k]["n"]).replace(" ","") in (acr(c["name"]), acr(c["link"]))
print("enlaces de confianza:", len(TRUST))
fixes = []
for o in P:
    p = page(o)
    if not p: continue
    st = [c for c in p["clubs"] if not c["res"] and c["a"] is not None]
    # ¿es de verdad su artículo? al menos la mitad de sus tramos deben cuadrar por nombre con Wikipedia
    kt = [t for t in o["tr"] if t[0] in CL]
    okn = sum(1 for t in kt if any(name_ok(t[0], c) and c["a"] <= (t[2] or 2027) and (c["b"] or 2027) >= t[1] for c in st))
    if kt and okn * 2 < len(kt): continue
    for t in o["tr"]:
        k = t[0]
        if k not in CL: continue
        # tramos de Wikipedia que solapan con este
        ov = [c for c in st if c["a"] <= (t[2] or 2027) and (c["b"] or 2027) >= t[1]]
        if not ov: continue
        if any(name_ok(k, c) or safe_key(c) == k for c in ov): continue
        same_start = [c for c in ov if c["a"] == t[1]] or ov
        c = min(same_start, key=lambda c: (c["b"] or 2027) - c["a"]); nk = safe_key(c) or raw_name(c)
        if nk and nk != k: fixes.append((o["n"], k, nk, t[1], c["name"])); t[0] = nk
    mg = []
    for t in o["tr"]:
        if mg and mg[-1][0] == t[0]: mg[-1][1] = min(mg[-1][1], t[1]); mg[-1][2] = None if (mg[-1][2] is None or t[2] is None) else max(mg[-1][2], t[2])
        else: mg.append(list(t))
    o["tr"] = mg
    newc = [k for k in dict.fromkeys(t[0] for t in o["tr"]) if k in CL]
    if o.get("src"): o["c"] = newc
    else:
        # base curada: solo se quitan clubes que ya no aparecen en la trayectoria corregida
        o["c"] = [k for k in o["c"] if k in newc or not any(f[0] == o["n"] and f[1] == k for f in fixes)]
        for k in newc:
            if k not in o["c"] and any(f[0] == o["n"] and f[2] == k for f in fixes): o["c"].append(k)
json.dump(D, open(BASE, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("correcciones:", len(fixes))
for f in fixes: print(f)
