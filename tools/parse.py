import os as _os
_HERE = _os.path.dirname(_os.path.abspath(__file__))
"""Analiza la rama datos (Wikipedia + Wikidata) y produce cifras por jugador."""
import json, gzip, re, sys
sys.path.insert(0, _HERE)
from wikitable import parse_tables, strip_markup, num

RESERVE = re.compile(r"(\s(2|B|II|III|C)$)|U-?\d\d|Under-?\d\d|Reserves|Youth|Juvenil|Castilla|Atlètic|Primavera|Jong |Academy|Amateure|Sub-?\d\d|\bU\d\d\b|Promesas|Bilbao Athletic|Sevilla Atlético|Deportivo Fabril|Milan Futuro|Next Gen\b|Real Madrid C$|Real Madrid C \(", re.I)
DIV = [  # división -> país (solo las 5 grandes; orden importa)
 (re.compile(r"Austrian|Swiss", re.I), None),
 (re.compile(r"^(La Liga|Segunda División|Primera División \(Spain\)|Liga Adelante|Segunda División B)$", re.I), "ESP"),
 (re.compile(r"Premier League$|^(EFL )?Championship$|^First Division \(England\)|^Football League", re.I), "ENG"),
 (re.compile(r"^Serie [AB]$", re.I), "ITA"),
 (re.compile(r"^(Ligue [12]|Division 1 \(France\)|French Division 1)$", re.I), "FRA"),
 (re.compile(r"^(2\. )?Bundesliga$", re.I), "GER"),
]
def link_target(raw):
    m = re.search(r"\[\[([^|\]]+)", raw or ""); return m.group(1).strip() if m else strip_markup(raw or "")

def split_inline(ib):
    """pone cada '| clave =' en su propia línea (fichas escritas en una sola línea)"""
    out=[]; d=0; i=0
    while i < len(ib):
        two=ib[i:i+2]
        if two in ("{{","[["): d+=1; out.append(two); i+=2; continue
        if two in ("}}","]]"): d-=1; out.append(two); i+=2; continue
        if ib[i]=="|" and d==1 and re.match(r"\|\s*[A-Za-z_0-9\-]+\s*=", ib[i:i+40]) and (not out or not "".join(out[-3:]).endswith("\n")):
            out.append("\n")
        out.append(ib[i]); i+=1
    return "".join(out)
def infobox_fields(ib):
    ib = split_inline(ib)
    f = {}; key = None; depth = 0
    for ln in ib.split("\n")[1:]:
        m = re.match(r"^\s*\|\s*([A-Za-z_0-9\-]+)\s*=\s*(.*)$", ln) if depth <= 0 else None
        if m: key = m.group(1).lower().replace("-", "_"); f[key] = m.group(2).strip(); depth = f[key].count("{{") - f[key].count("}}")
        elif key: f[key] += "\n" + ln; depth += ln.count("{{") - ln.count("}}")
    if key and f[key].endswith("}}"): f[key] = f[key][:-2].strip()
    return f

def ib_clubs(f):
    out = []
    for k in range(1, 40):
        c = f.get(f"clubs{k}"); y = f.get(f"years{k}")
        if not c: continue
        loan = "→" in c or "loan" in c.lower()
        name = strip_markup(re.sub(r"\(loan\)|→|&rarr;", "", c)).strip()
        tgt = link_target(c)
        ys = re.findall(r"\d{4}", y or ""); a = int(ys[0]) if ys else None
        b = int(ys[1]) if len(ys) > 1 else (None if (y or "").strip().endswith(("–", "-")) else a)
        out.append({"name": name, "link": tgt, "a": a, "b": b, "loan": loan, "caps": num(f.get(f"caps{k}", "")), "goals": num(f.get(f"goals{k}", "")), "res": bool(RESERVE.search(name) or RESERVE.search(tgt))})
    return out

REGIONAL = re.compile(r"Catalonia|Basque|Galicia|Andalusia|Canary|Asturias|Aragon|Valencian|Corsica|Brittany|Occitania|Padania|Sardinia|Sicily|Wales amateur|Kurdistan|Flanders|Wallonia|Bavaria|Euskadi|Castile|Navarre|Balearic|Cantabria|Murcia|Extremadura|Madrid autonomous", re.I)
def ib_nt(f):
    best = None
    for k in range(1, 15):
        t = f.get(f"nationalteam{k}") or f.get(f"national_team{k}")
        if not t: continue
        nm = strip_markup(t); tg = link_target(t)
        if re.search(r"U-?\d\d|under-?\d\d|Olympic|youth|\bB\b|amateur|futsal|beach", nm + " " + tg, re.I) or REGIONAL.search(nm + " " + tg): continue
        cand = {"team": nm, "link": tg, "caps": num(f.get(f"nationalcaps{k}") or f.get(f"national_caps{k}") or ""), "goals": num(f.get(f"nationalgoals{k}") or f.get(f"national_goals{k}") or "")}
        if not best or (cand["caps"] or 0) > (best["caps"] or 0): best = cand
    return best

def efn_map(txt):
    m = {}
    for e in re.finditer(r"\{\{efn\s*\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}", txt, re.I):
        body = e.group(1); n = re.search(r"(?:^|\|)\s*name\s*=\s*\"?([^|}\"]+)\"?", body)
        if n:
            rest = re.sub(r"(?:^|\|)\s*name\s*=\s*\"?[^|}\"]+\"?", "", body).strip("| ")
            if rest: m[n.group(1).strip()] = rest
    return m

def note_text(cell, nm):
    t = " ".join(re.findall(r"\{\{(?:efn|refn)(?:[^{}]|\{\{[^{}]*\}\})*\}\}", cell, re.I))
    for n in re.findall(r"name\s*=\s*\"?([^|}\"]+)", t): t += " " + nm.get(n.strip(), "")
    return t

def club_table(stats):
    nm = efn_map(stats)
    for T in parse_tables(stats):
        if len(T) < 3: continue
        hdr = [strip_markup(c["t"]).lower() for c in T[0]]
        if not any("club" in h or "team" in h for h in hdr[:2]) or not any("season" in h for h in hdr[:3]): continue
        if not any("total" in h for h in hdr): continue
        sub = [strip_markup(c["t"]).lower() for c in T[1]] if len(T) > 1 else []
        W = max(len(r) for r in T)
        groups = [hdr[i] if i < len(hdr) else "" for i in range(W)]; subs = [sub[i] if i < len(sub) else "" for i in range(W)]
        def col(group, kind):
            for i in range(W):
                if group in groups[i] and kind in subs[i]: return i
            return None
        tA, tG = col("total", "app"), col("total", "goal")
        eA, eG = col("europe", "app") or col("continental", "app"), col("europe", "goal") or col("continental", "goal")
        dI = col("league", "division"); lG = next((i for i in range(W) if "league" in groups[i] and "cup" not in groups[i] and "goal" in subs[i]), None)
        if tA is None or tG is None: continue
        rows = []
        for r in T[2:]:
            if len(r) <= tG: continue
            c0 = r[0]["t"]; c1 = r[1]["t"] if len(r) > 1 else ""
            s0, s1 = strip_markup(c0), strip_markup(c1)
            if re.search(r"career total|total$", s0, re.I) or re.search(r"^total", s1, re.I) or r[1].get("h"): continue
            ys = re.findall(r"(\d{4})", s1)
            if not ys: continue
            # filas con una celda de más (la temporada repetida donde iría la división): se quita para que las cifras cuadren con su columna
            if dI is not None and dI < len(r) and len(r) > 2 and re.match(r"(19|20)\d\d[–-]\d\d", strip_markup(r[dI]["t"])) and len(r) > W - 1 and dI > 1: r = r[:dI] + r[dI+1:] + [{"t": ""}]
            ucl = None; eg = num(r[eG]["t"]) if eG is not None and eG < len(r) else None
            if eg is not None:
                nt = note_text(r[eG]["t"] + " " + r[eA]["t"], nm) if eA is not None else note_text(r[eG]["t"], nm)
                if re.search(r"Champions League|European Cup", nt, re.I) and not re.search(r"Europa League|UEFA Cup|Conference|Cup Winners|Intertoto", nt, re.I): ucl = eg
                elif re.search(r"Champions League|European Cup", nt, re.I): ucl = ("mix", eg)
                elif re.search(r"Europa League|UEFA Cup|Conference League|Cup Winners|Intertoto|Fairs Cup", nt, re.I): ucl = 0
                elif eg == 0: ucl = 0
                else: ucl = ("?", eg)
            rows.append({"club": s0, "link": link_target(c0), "y": int(ys[0]), "div": strip_markup(r[dI]["t"]) if dI is not None and dI < len(r) else "",
                         "apps": num(r[tA]["t"]), "goals": num(r[tG]["t"]), "ucl": ucl,
                         "lg": num(r[lG]["t"]) if lG is not None and lG < len(r) else None})
        if rows: return rows
    return None

def honours_count(h):
    if not h: return None
    n = 0; skip = False
    for ln in h.split("\n"):
        s = ln.strip()
        if re.match(r"^(={2,}|''')", s):
            low = strip_markup(s).lower(); skip = any(k in low for k in ("individual", "order", "record", "manager", "decoration"))
            continue
        if skip or not s.startswith("*"): continue
        if re.search(r"runner|second place|third place|finalist|bronze|silver", s, re.I): continue
        body = s.split(":", 1)[1] if ":" in s else ""
        body = re.sub(r"<ref[^>]*/>|<ref[^>]*>.*?</ref>", "", body)
        yrs = re.findall(r"\b(1[89]\d\d|20\d\d)(?:[–\-/]\d{2,4})?\b", strip_markup(body))
        n += len(yrs)
    return n

def player(rec):
    if not rec: return None
    f = infobox_fields(rec.get("infobox", ""))
    out = {"ts": rec.get("ts"), "clubs": ib_clubs(f), "nt": ib_nt(f), "pos": strip_markup(f.get("position", "")), "name": strip_markup(f.get("name", "")),
           "current": strip_markup(f.get("current_club", f.get("currentclub", ""))), "upd": strip_markup(f.get("club_update", f.get("club_update_date", ""))),
           "rows": club_table(rec.get("stats", "")), "tit": honours_count(rec.get("honours")), "bd": f.get("birth_date", "")}
    return out

def load(path=None):
    path = path or _os.environ.get("DATOS", "/tmp/datos/repo")
    W = json.load(gzip.open(f"{path}/wiki.json.gz", "rt")); WD = json.load(gzip.open(f"{path}/wd.json.gz", "rt"))
    M = json.load(open(f"{path}/map.json")); C = json.load(open(f"{path}/candidates.json"))
    return W, WD, M, C
