import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
import json, re, sys, collections, unicodedata
sys.path.insert(0, _HERE)
from parse import load, player, RESERVE, strip_markup
from sync import calc, div_country
W, WD, M, C = load()
D = json.load(open(sys.argv[1] if len(sys.argv)>1 else _os.environ.get("BASE", "data.json"))); P = D["players"]; CL = D["clubs"]; NATS = D["nats"]
WDP = WD["players"]; REFS = WD["refs"]
PP = {}
def pl(title):
    if title not in PP: PP[title] = player(W.get(title)) if title in W else None
    return PP[title]
def res(x): return bool(RESERVE.search(x or ""))
def norm(s): return unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower().strip()
# ---------- 1) aprender: enlace del club -> clave; selección -> código; Qid país -> código ----------
votes = collections.defaultdict(collections.Counter); ntv = collections.defaultdict(collections.Counter); qv = collections.defaultdict(collections.Counter)
for o in P:
    m = M.get(o["n"]); p = pl(m["title"]) if m else None
    if not p: continue
    ib = [c for c in p["clubs"] if not c["res"]]
    used = set()
    for c in ib:
        for j, t in enumerate(o["tr"]):
            if j in used or c["a"] is None: continue
            if abs((t[1] or 0) - c["a"]) <= 1: votes[c["link"]][t[0]] += 1; used.add(j); break
    if p["nt"]: ntv[p["nt"]["link"]][o["nat"]] += 1
    w = WDP.get(m["qid"]) if m else None
    if w:
        for q in (w["natsport"] or w["nat"])[:1]: qv[q][o["nat"]] += 1
CLUBMAP = {k: v.most_common(1)[0][0] for k, v in votes.items() if v.most_common(1)[0][0] in CL}
NTMAP = {k: v.most_common(1)[0][0] for k, v in ntv.items()}
EXTRA = {"Australia":("AUS","Australia","🇦🇺"),"Paraguay":("PAR","Paraguay","🇵🇾"),"Greece":("GRE","Grecia","🇬🇷"),"Iceland":("ISL","Islandia","🇮🇸"),"Peru":("PER","Perú","🇵🇪"),
 "Soviet Union":("URS","URSS","🟥"),"USSR":("URS","URSS","🟥"),"Yugoslavia":("YUG","Yugoslavia","🏳️"),"FR Yugoslavia":("YUG","Yugoslavia","🏳️"),"Czechoslovakia":("TCH","Checoslovaquia","🏳️"),
 "Albania":("ALB","Albania","🇦🇱"),"North Macedonia":("MKD","Macedonia del Norte","🇲🇰"),"Macedonia":("MKD","Macedonia del Norte","🇲🇰"),"Montenegro":("MNE","Montenegro","🇲🇪"),
 "Honduras":("HON","Honduras","🇭🇳"),"South Africa":("RSA","Sudáfrica","🇿🇦"),"Uzbekistan":("UZB","Uzbekistán","🇺🇿"),"Tunisia":("TUN","Túnez","🇹🇳"),"Israel":("ISR","Israel","🇮🇱"),
 "Trinidad and Tobago":("TRI","Trinidad y Tobago","🇹🇹"),"Qatar":("QAT","Catar","🇶🇦"),"Vietnam":("VIE","Vietnam","🇻🇳"),"Indonesia":("IDN","Indonesia","🇮🇩"),"Saudi Arabia":("KSA","Arabia Saudí","🇸🇦"),
 "Bolivia":("BOL","Bolivia","🇧🇴"),"Burkina Faso":("BFA","Burkina Faso","🇧🇫"),"Thailand":("THA","Tailandia","🇹🇭"),"Cape Verde":("CPV","Cabo Verde","🇨🇻"),"Belarus":("BLR","Bielorrusia","🇧🇾"),
 "Venezuela":("VEN","Venezuela","🇻🇪"),"El Salvador":("SLV","El Salvador","🇸🇻"),"Panama":("PAN","Panamá","🇵🇦"),"Jamaica":("JAM","Jamaica","🇯🇲"),"Latvia":("LVA","Letonia","🇱🇻"),"Jordan":("JOR","Jordania","🇯🇴"),
 "Kenya":("KEN","Kenia","🇰🇪"),"Benin":("BEN","Benín","🇧🇯"),"Philippines":("PHI","Filipinas","🇵🇭"),"Dominican Republic":("DOM","República Dominicana","🇩🇴"),
 "Iran":("IRN",None,None),"Northern Ireland":("NIR",None,None),"India":("IND",None,None),"West Germany":("GER",None,None),"Brazilian":("BRA",None,None),"Brazil":("BRA",None,None),"Italian":("ITA",None,None),
 "Czech":("CZE",None,None),"Ukrainian":("UKR",None,None),"Scotland":("SCO",None,None),"Denmark":("DEN",None,None),"England":("ENG",None,None),"Wales":("WAL",None,None)}
def nt_code(link):
    if not link: return None
    if link in NTMAP: return NTMAP[link]
    m = re.match(r"^(.*?)\s+(?:men's\s+)?national\s+(?:football|soccer)\s+team", link, re.I)
    k = m.group(1).strip() if m else None
    if k in EXTRA:
        code, n, f = EXTRA[k]
        if code not in NATS and n: NATS[code] = {"n": n, "f": f}
        return code if code in NATS else None
    return None
QNAT = {k: v.most_common(1)[0][0] for k, v in qv.items()}
print("clubes aprendidos", len(CLUBMAP), "selecciones", len(NTMAP), "países", len(QNAT))
def club_key(c):
    if c["link"] in CLUBMAP: return CLUBMAP[c["link"]]
    for k, v in CL.items():
        if norm(v["n"]) in (norm(c["name"]), norm(c["link"])): return k
    return None
def raw_name(c):
    n = re.sub(r"\s*\([^)]*\)", "", c["name"] or c["link"])
    n = re.sub(r"^(F\.C\.|FC|CF|AFC|A\.F\.C\.)\s+|\s+(F\.C\.|FC|CF|C\.F\.|AFC|A\.F\.C\.)$", "", n).strip(" .")
    return n or None
def trajectory(p):
    tr = []
    for c in p["clubs"]:
        if c["res"] or c["a"] is None: continue
        k = club_key(c) or raw_name(c)
        if not k: continue
        if tr and tr[-1][0] == k: tr[-1][2] = c["b"]; continue
        tr.append([k, c["a"], c["b"]])
    return tr
def retired(p):
    cl = [c for c in p["clubs"] if not c["res"]]
    return bool(cl) and all(c["b"] is not None for c in cl)
POS = [(r"goalkeeper", "POR"), (r"back|defender|sweeper|libero|stopper", "DEF"), (r"midfield|playmaker|regista", "MED"), (r"forward|striker|winger|centre-forward|attacker|inside", "DEL")]
def pos_of(t):
    t = (t or "").lower()
    for rx, c in POS:
        if re.search(rx, t): return c
    return None
# ---------- 2) actualizar jugadores existentes ----------
today = 2026; log = []; cnt = collections.Counter()
for o in P:
    m = M.get(o["n"]); p = pl(m["title"]) if m else None
    if not p: cnt["sin_articulo"] += 1; continue
    c = calc(p)
    was_active = any(t[2] is None for t in o["tr"])
    now_ret = retired(p)
    fresh_tr = trajectory(p)
    is_active = not now_ret
    if not (was_active or is_active): cnt["retirado_sin_cambios"] += 1; continue
    ch = {}
    # trayectoria: fichajes y retiradas recientes
    same = lambda x, y: x == y or (x not in CL and y not in CL and (norm(x) in norm(y) or norm(y) in norm(x)))
    if fresh_tr and len(fresh_tr) >= max(1, len(o["tr"]) - 1):
        moved = not same(o["tr"][-1][0], fresh_tr[-1][0]); status = (o["tr"][-1][2] is None) != (fresh_tr[-1][2] is None)
        if moved or status:
            # conservar los nombres de clubes ya existentes para tramos que coinciden
            for t in fresh_tr:
                for u in o["tr"]:
                    if same(u[0], t[0]) and u[0] not in CL: t[0] = u[0]
            if not moved:  # solo cambia el estado (retirada / vuelta): se toca el último tramo
                fresh_tr = [list(u) for u in o["tr"]]; fresh_tr[-1][2] = None if is_active else (fresh_tr[-1][2] or p["clubs"][-1]["b"])
            ch["tr"] = (o["tr"], fresh_tr); o["tr"] = fresh_tr
            o["c"] = [k for k in dict.fromkeys(t[0] for t in fresh_tr) if k in CL]
            if fresh_tr[-1][2] is None: o.pop("fa", None)
    if c and c["last"] >= 2025:
        ntok = p["nt"] is not None or o["nt"] == 0
        for k in ("g", "pj", "nt"):
            if not ntok and k != "nt": ch[k + "?"] = (o[k], c[k]); continue
            if k == "nt" and not ntok: continue
            lim = 0 if k == "nt" else .75
            if c[k] >= o[k] * lim and c[k] != o[k]: ch[k] = (o[k], c[k]); o[k] = c[k]
            elif c[k] < o[k] * lim: ch[k + "?"] = (o[k], c[k])
        nu = c["ucl"] if c["ucl_ok"] else None if o["ucl"] is None else max(o["ucl"], c["ucl"])
        if nu is not None and nu >= (o["ucl"] or 0) - 1 and nu != o["ucl"]: ch["ucl"] = (o["ucl"], nu); o["ucl"] = nu
        for k, v in c["gl"].items():
            if v and v >= o["gl"].get(k, 0) * 0.9 and v != o["gl"].get(k, 0): ch.setdefault("gl", {})[k] = (o["gl"].get(k, 0), v); o["gl"][k] = v
        if is_active and o.get("a") is not None and "g" in ch: o["a"] = None; ch["a"] = "sin dato (desactualizado)"
        cnt["actualizado"] += 1
    else: cnt["sin_tabla_reciente"] += 1
    if ch: log.append((o["n"], m["title"], p["ts"][:10], ch))
print(cnt)
# ---------- 3) ampliar ----------
have_q = {v["qid"] for v in M.values() if v}; have_n = {norm(o["n"]) for o in P} | {norm(a) for o in P for a in o.get("al", [])}
cand = sorted(C, key=lambda x: -x["sl"]); added = []; skip = collections.Counter()
for cd in cand:
    q = cd["qid"]
    if q in have_q: continue
    w = WDP.get(q)
    if not w or not w["enwiki"]: skip["sin_wiki"] += 1; continue
    p = pl(w["enwiki"]); c = calc(p) if p else None
    if not c and p and cd["sl"] >= 55 and retired(p):
        cl = [x for x in p["clubs"] if not x["res"]]
        if cl and all(x["caps"] is not None and x["goals"] is not None for x in cl):
            ntg = (p["nt"] or {}).get("goals") or 0; ntc = (p["nt"] or {}).get("caps") or 0
            c = {"g": sum(x["goals"] for x in cl) + ntg, "pj": sum(x["caps"] for x in cl) + ntc, "nt": ntg, "ucl": 0, "ucl_ok": False, "gl": {}, "last": max(x["b"] for x in cl), "approx": True}
    if not c: skip["sin_tabla"] += 1; continue
    name = re.sub(r"\s*\(.*?\)$", "", w["enwiki"]).strip()
    if norm(name) in have_n: skip["dup"] += 1; continue
    tr = trajectory(p)
    if not tr: skip["sin_tray"] += 1; continue
    nat = nt_code((p["nt"] or {}).get("link")) or next((QNAT[x] for x in (w["natsport"] or w["nat"]) if x in QNAT), None)
    pos = pos_of(p["pos"]); b = w["b"]
    if not (nat and nat in NATS and pos and b): skip["sin_nat_pos"] += 1; continue
    if c["pj"] < 60: skip["pocos_partidos"] += 1; continue
    ret = retired(p)
    if not ret and c["last"] < 2025: skip["activo_sin_actualizar"] += 1; continue
    if ret and tr[-1][2] is None: tr[-1][2] = c["last"] + 1
    if not ret and tr[-1][2] is not None: tr[-1][2] = None
    e = {"n": name, "nat": nat, "pos": pos, "b": b, "c": [k for k in dict.fromkeys(t[0] for t in tr) if k in CL], "g": c["g"], "a": None, "pj": c["pj"], "t": None, "r": None,
         "foto": None, "nt": c["nt"], "ucl": c["ucl"], "gl": {k: v for k, v in c["gl"].items() if v}, "tr": tr, "src": "wp:" + p["ts"][:10], "f": cd["sl"]}
    if c.get("approx"): e["ucl"] = None; e["ap"] = 1
    P.append(e); have_n.add(norm(name)); added.append((name, cd["sl"], nat, pos, b, c["g"], c["pj"]))
print("añadidos", len(added), dict(skip))
for o in P:
    if "f" not in o:
        m = M.get(o["n"]); o["f"] = WDP[m["qid"]]["sl"] if m and m["qid"] in WDP else None
import datetime as _dt; D["version"] = _dt.date.today().isoformat() + "a"
json.dump(D, open(_os.environ.get("OUT", "/tmp") + "/data_new.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump({"log": log, "added": added, "clubmap": CLUBMAP}, open(_os.environ.get("OUT", "/tmp") + "/sync_report.json", "w"), ensure_ascii=False, indent=0)
