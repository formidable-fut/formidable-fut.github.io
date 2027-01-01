"""Completa los goles por país y marca lo que no se sabe (en vez de contarlo como 0).
- El país de cada temporada sale de la división o, si su nombre es antiguo («First Division», «Division 1»), del club:
  se sabe por las demás filas de ese mismo club en todos los artículos.
- gl[PAIS]=0 solo se guarda como ausencia; si falta el dato de un país donde jugó, el jugador lleva inc=1.
- lg[PAIS]: goles de LIGA en primera división (LaLiga, Premier y la First Division anterior a 1992, Serie A, Ligue 1, Bundesliga desde 1963).
  Sale de la columna «League» de cada temporada; si no hay tabla, de la ficha, sabiendo en qué división estaba el club cada año. Si algo no se sabe: incl=1.
- Goles en Champions/Copa de Europa sin nota que los separe de otras copas: ucl=null (salvo que estén en la lista de máximos goleadores).
Uso: BASE=data.json python3 completa.py data.json [carpeta rk]"""
import sys, json, collections, io, contextlib, os
with contextlib.redirect_stdout(io.StringIO()): import sync
from sync import PP, W, WD, M, C as CAND, div_country, RESERVE
from parse import strip_markup
import unicodedata
norm = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum())
F = sys.argv[1]; D = json.load(open(F)); CL = D["clubs"]; B5 = ("ESP", "ENG", "ITA", "FRA", "GER")
# ---- artículo de cada jugador ----
byname = collections.defaultdict(list)
for v in list(CAND):
    w = WD["players"].get(v["qid"])
    if w and w.get("enwiki"): byname[norm(w["enwiki"].split(" (")[0])].append((w["enwiki"], w.get("b")))
def art(o):
    m = M.get(o["n"])
    if m: return m["title"]
    c = [t for t, b in byname.get(norm(o["n"]), []) if b in (None, o.get("b"))]
    return c[0] if len(c) == 1 else None
# ---- clubes mal emparejados: el club de la ficha no aparece en la trayectoria de Wikipedia y en esas mismas fechas hay otro ----
import re
LEG = {"ath": "athletic bilbao", "aug": "fc augsburg", "bor": "fc girondins de bordeaux", "ham": "hamburger sv", "kol": "1. fc köln", "nic": "ogc nice", "ren": "stade rennais", "sal": "red bull salzburg", "stb": "strasbourg", "wob": "vfl wolfsburg", "psg": "paris saint", "dep": "coruña", "scp": "sporting clube de portugal"}
_t = lambda x: {w for w in re.split(r"[^a-z0-9]+", "".join(c for c in unicodedata.normalize("NFD", (x or "").lower()) if not unicodedata.combining(c))) if len(w) > 2 and w not in ("club", "football", "futbol", "calcio", "sporting", "real", "city", "united", "the", "racing", "athletic", "atletico", "deportivo", "sport")}
def legit(k, c):
    if k in LEG and LEG[k] in c["link"].lower(): return True
    n = CL[k]
    return bool((_t(n["n"]) | _t(n.get("en"))) & (_t(c["link"]) | _t(c["name"]))) or any(norm(x) in (norm(c["link"]), norm(c["name"])) for x in (n["n"], n.get("en")) if x)
_id = {norm(x): k for k, c in CL.items() for x in (c["n"], c.get("en")) if x}
_vis = collections.defaultdict(collections.Counter); MAL = []
for o in D["players"]:
    for c in (PP.get(art(o)) or {}).get("clubs") or []:
        for t in o["tr"]:
            if t[0] in CL and c["a"] and abs(t[1] - c["a"]) <= 1 and legit(t[0], c): _vis[norm(c["link"])][t[0]] += 1
_m = json.load(open(os.path.join(os.path.dirname(os.path.abspath(sync.__file__)), "manual.json"))).get("_clubes", {})
for o in D["players"]:
    for t in o["tr"]:
        if t[0] in _m.get(o["n"], {}): MAL.append((o["n"], t[0], _m[o["n"]][t[0]], t[1])); t[0] = MAL[-1][2]; o["c"] = [k for k in dict.fromkeys(x[0] for x in o["tr"]) if k in CL]
    st = [c for c in (PP.get(art(o)) or {}).get("clubs") or [] if c["a"] and not c["res"]]
    for t in o["tr"]:
        if not st or t[0] not in CL or any(legit(t[0], c) for c in st): continue
        z = [c for c in st if c["a"] == t[1] and (c["b"] or 2099) == (t[2] or 2099)]
        if len({c["link"] for c in z}) != 1: continue
        v = _vis.get(norm(z[0]["link"])); nuevo = v.most_common(1)[0][0] if v else _id.get(norm(z[0]["name"])) or _id.get(norm(z[0]["link"])) or z[0]["name"]
        MAL.append((o["n"], t[0], nuevo, t[1])); t[0] = nuevo
        if o.get("cx"): o["cx"] = [k for k in o["cx"] if k not in (MAL[-1][1], nuevo)]
        o["c"] = [k for k in dict.fromkeys(x[0] for x in o["tr"]) if k in CL]
# ---- país de cada club: manda nuestra ficha; si no la tiene, por votos de las divisiones con nombre inequívoco ----
import re
AMBIGUA = re.compile(r"^((First|Second|Third|Fourth|1st|2nd) Division( (North|South|A|B))?|Division (One|Two|1|2)|National Division|Seconde Division|Championship|League (One|Two)|Football League.*|Premier Division|Premier League|Bundesliga|2\. Bundesliga|Serie [ABC].*|Primera División|Segunda División|—|)$", re.I)
CLARA = [(re.compile(r"^(La Liga|Segunda División B|Segunda División \(Spain\))$", re.I), "ESP"), (re.compile(r"^(English )?(FA )?Premier League$|^EFL |^Football League|^Championship$|^Conference (North|South|Premier|National)|^NPL |^Northern Premier|^Isthmian|^Southern League|^Football Conference|^League (One|Two)$", re.I), "ENG"), (re.compile(r"^Ligue [12]$|^Championnat National|^CFA( 2)?$|^(French )?Division [12] \(France|^French Division", re.I), "FRA"), (re.compile(r"^(2\. )?Bundesliga$|^3\. Liga$|^Regionalliga|^Oberliga", re.I), "GER"), (re.compile(r"^Serie ([AB]|C[12]?)$", re.I), "ITA")]
V = collections.defaultdict(collections.Counter)
_s = lambda k: re.sub(r"\s*\((loan|on loan|res\.?)\)\s*$", "", k or "", flags=re.I)
keys = lambda r: [norm(k) for k in dict.fromkeys((_s(r["link"]), _s(r["club"]).split(" (")[0])) if k and len(k) > 2]
for p in PP.values():
    for r in (p or {}).get("rows") or []:
        dv = r["div"] or ""; c = next((c for rx, c in CLARA if rx.search(dv)), None)
        if c is None and AMBIGUA.match(dv): continue
        for k in keys(r): V[k][c or "otro"] += 1
CN = {}
for k, c in V.items():
    x, n = c.most_common(1)[0]
    if n >= .7 * sum(c.values()) and (n >= 2 or x == "otro"): CN[k] = x
LK = collections.defaultdict(collections.Counter)      # enlace de Wikipedia -> nuestro club, aprendido de las trayectorias
for o in D["players"]:
    m = M.get(o["n"]); p = PP.get(m["title"]) if m else None
    for c in (p or {}).get("clubs") or []:
        if c["res"] or not c["a"]: continue
        h = [t[0] for t in o["tr"] if t[0] in CL and abs((t[1] or 0) - c["a"]) <= 1]
        if len(set(h)) == 1: LK[norm(c["link"])][h[0]] += 1
for k, c in LK.items():
    x, n = c.most_common(1)[0]
    if n >= 2 and n >= .7 * sum(c.values()) and not (V[k].get("otro", 0) >= 5 and (CL[x].get("l") in ("ESP","ENG","ITA","GER","FRA")) and not V[k].get(CL[x]["l"])): CN[k] = CL[x].get("l") or "otro"
for k, c in CL.items():
    for n in [c["n"], c.get("en")]:
        if n and c.get("l"): CN[norm(n)] = c["l"]
for k in ("fcbaku", "baku", "svmattersburg", "mattersburg"): CN[k] = "otro"
ENT = lambda r: next((CN[k] for k in keys(r) if k in CN), None)
UEFA = set("ESP ENG ITA FRA GER POR NED BEL SCO TUR RUS UKR GRE AUT SUI CRO SRB POL CZE ROU BUL HUN DEN SWE NOR ISR CYP SVK SVN FIN IRL WAL NIR BLR KAZ AZE".split())
# ---- primera división: por el nombre y el año; si la fila no lo dice, por lo que dicen las demás fichas de ese club y año ----
PRIMERA = {"ESP": re.compile(r"^(Spanish )?(La ?Liga|Primera Divisi[oó]n|First Division|La Liga \(Spain\)|Liga)( de España| \(Spain\))?$", re.I),
  "ITA": re.compile(r"^(Italian )?Serie A(1)?( \(Italy\))?$|^Divisione Nazionale$", re.I),
  "FRA": re.compile(r"^(French )?(Ligue 1|Division 1|Division One|First Division|Championnat de France|D1|Division Nationale)( \(France\))?$", re.I),
  "GER": re.compile(r"^(German |Fußball-|1\. ?)?Bundesliga( \((West )?Germany\))?$", re.I)}
def primera(c, dv, y):
    """True/False si se sabe; None si no."""
    dv = re.sub(r"\s*\[[^\]]*\]|\{\{nowrap\||\}\}", "", (dv or "").strip()).strip(" |")
    if dv in ("", "—", "–", "-") or re.match(r"(19|20)\d\d|access-date", dv): return None
    if c == "GER" and y < 1963: return False
    if c == "ENG":
        if re.search(r"conference|national|northern|southern|isthmian|NPL|FL ", dv, re.I) and not re.search(r"^national division", dv, re.I): return False
        if y < 1992: return bool(re.search(r"^(The )?(English )?(Football )?(League )?(First Division|Division (One|1))", dv, re.I))
        return bool(re.search(r"^(The )?(English )?(FA )?Premier(ship| League| Division)", dv, re.I))
    return bool(PRIMERA[c].search(dv))
pais = lambda r: ENT(r) or next((c for rx, c in CLARA if rx.search(r["div"] or "")), None)
DY = collections.defaultdict(collections.Counter)
for p in PP.values():
    for r in (p or {}).get("rows") or []:
        c = pais(r)
        if c in B5:
            x = primera(c, r["div"], r["y"])
            if x is not None:
                for k in keys(r): DY[k, r["y"]][x] += 1
def nivel(r, y, c):
    if c == "GER" and y < 1963: return False
    for k in keys(r):
        v = DY.get((k, y))
        if v: return v.most_common(1)[0][0]
    a, b = ({x for k in keys(r) for d in range(1, 4) for x in DY.get((k, y + s * d), {})} for s in (-1, 1))      # mismo nivel antes y después
    return a.pop() if len(a) == 1 and a == b else None
def liga(o, p, rows):
    """goles de liga en primera por país, y países donde falta algo"""
    lg, no = collections.Counter(), set(); ib = [c for c in (p or {}).get("clubs") or [] if not c["res"] and c["a"]]
    rows = [r for r in rows if r["apps"] or r["goals"]]
    if rows and not any(r["lg"] is None and r["goals"] for r in rows):
        for r in rows:
            c = pais(r); n = r["lg"] or 0
            if c not in B5 or not n: continue
            t = primera(c, r["div"], r["y"]); t = nivel(r, r["y"], c) if t is None else t
            if t is None: no.add(c)
            elif t: lg[c] += n
        en = {r["y"] for r in rows}
    else: en = set()
    for c in ib:                                    # etapas que no están en la tabla (o no hay tabla)
        r = {"link": c["link"], "club": c["name"], "div": ""}; b = c["b"] or c["a"]
        if en and (en & set(range(c["a"], max(c["a"] + 1, b)))): continue
        q = ENT(r)
        if q not in B5 or c["goals"] == 0: continue
        if c["goals"] is None: no.add(q); continue
        t = {nivel(r, y, q) for y in range(c["a"], max(c["a"] + 1, b))}
        if t == {True}: lg[q] += c["goals"]
        elif t != {False}: no.add(q)
    for l in {c["link"] for c in ib} if rows else ():      # la tabla suma claramente menos que la ficha en un club de estos países: no se da por buena
        st = [c for c in ib if c["link"] == l]; r = {"link": l, "club": st[0]["name"]}; q = ENT(r); k = set(keys(r)); g = sum(c["goals"] or 0 for c in st)
        R = [x for x in rows if k & set(keys(x))]
        if q in B5 and R and g - sum(x["lg"] or 0 for x in R) > max(3, .08 * g): no.add(q)
    return {k: v for k, v in lg.items() if v}, no, bool(rows or ib)
# ---- lista de máximos goleadores en Champions / Copa de Europa ----
TOP = {}
try: TOP = {norm(n): g for G in D.get("golf", []) if G["id"] == "ucl-g" for n, g in G["l"]}
except Exception: pass
TOPL = collections.defaultdict(dict)      # rankings históricos de cada liga: mandan
for G in D.get("golf", []):
    k = {"esp-g": "ESP", "ita-g": "ITA", "fra-g": "FRA", "ger-g": "GER"}.get(G["id"])
    if k:
        for n, g in G["l"]: TOPL[norm(n)][k] = g
# ---- goles en Champions / Copa de Europa, temporada a temporada ----
# tools/tm.json: Transfermarkt (hasta jun. 2026) por jugador; tools/europa.json: clubes que jugaron cada competición europea cada año (Wikipedia)
_d = os.path.dirname(os.path.abspath(sync.__file__)); TMK = json.load(open(_d + "/tm.json")); MANO = json.load(open(_d + "/manual.json"))
for _n, _v in MANO.items():
    if isinstance(_v, dict) and "c" in _v: TMK.setdefault(_n, {}).setdefault("c", {}).update(_v["c"])
_e = json.load(open(_d + "/europa.json"))["S"]
EU = {k: set(v) for k, v in _e.items()}; EVER = set().union(*EU.values()); REV = {k: c.most_common(1)[0][0] for k, c in LK.items() if c.most_common(1)[0][1] >= 2 and c.most_common(1)[0][1] >= .7 * sum(c.values())}
ALIAS = collections.defaultdict(set)
for k, x in REV.items(): ALIAS[x].add(k)
def eqs(r):
    K = set(keys(r))
    for k in list(K):
        if k in REV: K |= ALIAS[REV[k]]
    return K
def champions(o, rows):
    """total, o None si alguna temporada no se puede separar de las otras copas"""
    if norm(o["n"]) in TOP: return TOP[norm(o["n"])]
    tm = TMK.get(o["n"]) or {}; T = {y: (a, b) for y, a, b in tm.get("u", [])}
    if not rows: return sum(a for a, b in T.values()) if tm.get("ok") else None
    col = any(r["ucl"] is not None for r in rows); tot = 0; by = collections.defaultdict(list)
    for r in rows: by[r["y"]].append(r)
    for y in set(by) | set(T):
        R = [r for r in by.get(y, []) if eqs(r) & EVER]
        t = T.get(y); n = sum((x[1] if isinstance(x, tuple) else x) or 0 for x in (r["ucl"] for r in R))
        if t and (t[1] >= n or y >= 1996) and y < 2026: tot += t[0]; continue
        if not n:
            if not col and str(y) in tm.get("c", {}): tot += tm["c"][str(y)]
            elif not col and any(eqs(r) & EU.get(f"{y}ec", set()) and r["goals"] for r in R): DUDA[o["n"]].append((y, "sin columna")); return None
            continue
        for r in R:
            x = r["ucl"]
            if not x: continue
            if isinstance(x, int): tot += x; continue
            if not x[1]: continue
            K = eqs(r); e = K & EU.get(f"{y}ec", set()); ot = K & (EU.get(f"{y}uc", set()) | EU.get(f"{y}cw", set()))
            if y >= 2024 and x[0] == "mix": continue      # desde 2024 nadie cae de la fase liga a la Europa League: lo de Champions era previa
            if str(y) in tm.get("c", {}): tot += tm["c"][str(y)]      # contados partido a partido en los artículos de esa edición
            elif e and (not ot or 1971 <= y < 1992): tot += x[1]      # hasta 1992 nadie jugaba dos competiciones europeas a la vez
            elif not e and (ot or f"{y}ec" in EU): pass
            else: DUDA[o["n"]].append((y, r["club"], x)); return None
    return tot
DUDA = collections.defaultdict(list)
cam = collections.Counter(); log = []; dif = []
ENCAJADOS = {"Oleksandr Shovkovskyi"}      # porteros cuya tabla de Wikipedia cuenta goles encajados
for o in D["players"]:
    if o.get("ap"): continue
    if o["n"] in ENCAJADOS:
        o.update(g=0, nt=0, ucl=0, gl={}, lg={}); o.pop("inc", None); o.pop("incl", None); continue
    t = art(o); p = PP.get(t) if t else None
    rows = [r for r in ((p or {}).get("rows") or []) if not (RESERVE.search(r["club"]) or RESERVE.search(r["link"]))]
    gl, sin = collections.Counter(), not rows or any(r["goals"] is None for r in rows)
    clubes = o["g"] - (o["nt"] or 0); vistos = set()
    jugo = {CL[x[0]]["l"] for x in o["tr"] if x[0] in CL and CL[x[0]].get("l") in B5}
    if not sin:
        for r in rows:
            c = ENT(r) or next((c for rx, c in CLARA if rx.search(r["div"] or "")), None)
            if c == "ENG" and not ENT(r) and "ENG" not in jugo and o.get("src"): c = "otro"      # «Football League» de Japón
            if c is None and r["goals"]: sin = sin or not AMBIGUA.match(r["div"] or "") is None
            if c in B5: gl[c] += r["goals"]; vistos.add(c)
        tot = sum(r["goals"] for r in rows)
        if abs(tot - clubes) > max(6, .06 * clubes): sin = True      # la tabla no cuadra con nuestro total: no se toca
    viejo = dict(o["gl"])
    if not sin:
        nuevo = {k: v for k, v in gl.items() if v}
        if nuevo != viejo: o["gl"] = nuevo; cam["gl"] += 1; log.append((o["g"], o["n"], o.get("src"), viejo, nuevo))
    else: vistos = set()
    if o.get("src") and "ENG" in o["gl"] and "ENG" not in jugo: del o["gl"]["ENG"]      # «Premier League» de otro país
    falta = [k for k in jugo if k not in o["gl"] and k not in vistos]
    if falta or sum(o["gl"].values()) > clubes: o["inc"] = 1; cam["inc"] += 1
    else: o.pop("inc", None)
    lg, no, hay = liga(o, p, rows)
    if not hay: no = set(jugo)
    no |= {k for k in jugo if k not in lg and k not in {pais(r) for r in rows} | {ENT({"link": c["link"], "club": c["name"]}) for c in (p or {}).get("clubs") or []}}
    o["lg"] = lg; RK = TOPL.get(norm(o["n"]), {})
    tm = TMK.get(o["n"]) or {}
    if no and tm.get("ok") and o["tr"][-1][2] is not None:      # retirado con todos sus goles en Transfermarkt: su desglose por liga
        lg = dict(tm["lg"]); o["lg"] = lg; no = set()
    for k in list(no):      # la tabla de Wikipedia y Transfermarkt dicen lo mismo (en activo, TM puede ir una temporada por detrás)
        a, b = lg.get(k, 0), (tm.get("lg") or {}).get(k, 0)
        if tm and (a == b or (o["tr"][-1][2] is None and 0 <= a - b <= 30)): no.discard(k)
    for k, v in RK.items():
        if lg.get(k) != v: dif.append((o["n"], k, lg.get(k), v, k in no)); lg[k] = v
        no.discard(k)
    mano = MANO.get(o["n"]) or {}
    if "lg" in mano: o["lg"] = dict(mano["lg"]); no = set()
    if no: o["incl"] = 1; cam["incl"] += 1
    else: o.pop("incl", None)
    u = mano["ucl"] if "ucl" in mano else champions(o, rows); viejo = o["ucl"]
    if u is None and viejo is not None and not o.get("src"): u = viejo if not rows else None
    if u != viejo: o["ucl"] = u; cam["ucl"] += 1; log.append((o["g"], o["n"], "ucl", viejo, u))
    if u is None: cam["ucl_null"] += 1
    tm = TMK.get(o["n"]) or {}
    if tm.get("r") is not None and (o.get("r") is None or tm["r"] > o["r"]): o["r"] = tm["r"]; cam["r"] += 1
json.dump(D, open(F, "w"), ensure_ascii=False, separators=(",", ":"))
print(dict(cam))
if os.environ.get("VER"):
        print("MAL", len(MAL), MAL)
        print("DUDA", [(o["g"], o["n"], DUDA[o["n"]]) for o in sorted(D["players"], key=lambda o: -o["g"]) if o["n"] in DUDA or (o["ucl"] is None and not o.get("ap"))])
        print("DIF", len(dif), sum(map(len, TOPL.values())), dif)
    
        for x in [x for x in sorted(log, key=lambda x: -x[0]) if len(x) == 5 and x[2] is None][:45]: print(x[:2], x[3:])
