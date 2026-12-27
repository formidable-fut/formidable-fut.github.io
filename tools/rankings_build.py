#!/usr/bin/env python3
"""Rankings de Minigol: páginas de Wikipedia descargadas (rankings_fetch.py) -> data.json["golf"].
Uso: python3 tools/rankings_build.py DIR_RANKINGS MAP_JSON data.json [--ver]
Cada tema: {id, t (español), e (inglés), ty: p|c|n, u, ue (unidades), l: [[clave, valor], …]} ordenado de mayor a menor.
Si un tema sale raro (pocas filas o cambia demasiado respecto al publicado) se conserva el que había."""
import gzip, json, re, sys, unicodedata, urllib.parse
from lxml import html as H
RK, MAPF, DATA = sys.argv[1:4]; VER = "--ver" in sys.argv
IDX = json.load(open(RK + "/index.json", encoding="utf8")); D = json.load(open(DATA, encoding="utf8"))
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFD", s.lower().replace("ø", "o").replace("ł", "l").replace("đ", "d").replace("ß", "ss").replace("æ", "ae")).encode("ascii", "ignore").decode()).strip()
WT = {v["title"]: n for n, v in json.load(open(MAPF, encoding="utf8")).items() if v}
PN = {p["n"] for p in D["players"]}; KEY = {}
for p in D["players"]:
    for a in [p["n"], *p.get("al", [])]: KEY.setdefault(norm(a), []).append(p["n"])
DEPTH = 34            # puestos que se guardan (el objetivo está como mucho en el 12.º)

# nombre de Wikipedia -> nombre que mostramos (grafía española o la que ya usa la web en otras listas)
ALIAS = {}
for l in open(__file__.replace("rankings_build.py", "rankings_alias.txt"), encoding="utf8"):
    l = l.strip()
    if l and l[0] != "#": a, b = l.split("="); ALIAS[a.strip()] = b.strip()

CACHE = {}
def tables(page):
    if page in CACHE: return CACHE[page]
    t = H.fromstring(gzip.open(f"{RK}/{IDX[page][0]}", "rt", encoding="utf8").read())
    for b in t.xpath('//sup|//style|//*[contains(@class,"sortkey")]|//*[contains(translate(@style," ",""),"display:none")]'):
        if b.getparent() is not None: b.drop_tree()
    out = []
    for tb in t.xpath("//table"):
        if tb.xpath(".//table"): continue
        rows, carry = [], {}
        for tr in tb.xpath("./tbody/tr|./thead/tr|./tr"):
            row, c, k, cells = [], 0, 0, tr.xpath("./td|./th")
            while k < len(cells) or c in carry:
                if c in carry:
                    n, v = carry[c]; row.append(v)
                    if n <= 1: del carry[c]
                    else: carry[c] = (n - 1, v)
                    c += 1; continue
                e = cells[k]; k += 1
                txt = re.sub(r"\s+", " ", e.text_content()).strip()
                ln = [(a.text_content().strip(), urllib.parse.unquote(a.get("href", "")).split("/wiki/")[-1].replace("_", " ")) for a in e.xpath(".//a[@href]") if a.text_content().strip() and "/wiki/" in a.get("href", "") and "File:" not in a.get("href", "")]
                rs = int(re.sub(r"\D", "", e.get("rowspan") or "1") or 1); cs = int(re.sub(r"\D", "", e.get("colspan") or "1") or 1)
                for _ in range(cs):
                    row.append((txt, ln))
                    if rs > 1: carry[c] = (rs - 1, (txt, ln))
                    c += 1
            rows.append(row)
        out.append(rows)
    CACHE[page] = out; return out

def num(s):
    m = re.search(r"-?\d[\d.,\u00a0 ]*", s)
    if not m: return None
    s = m[0].strip().replace(",", "") if re.search(r",\d{3}", m[0]) else m[0].strip()
    m = re.match(r"\d+(\.\d+)?", s); return float(m[0]) if m else None

NOCLUB = {}
def club(name):
    n = ALIAS.get(name, name); 
    for k, c in D["clubs"].items():
        if c["n"] == n: return k
    x = re.sub(r"\b(fc|cf|ac|afc|as|ssc|sc|rc|ca|cd|ud|sd|sv|tsv|vfb|vfl|c\.? ?f\.?)\b", "", norm(n)).strip(); x = re.sub(r" +", " ", x)
    for k, c in D["clubs"].items():
        y = re.sub(r" +", " ", re.sub(r"\b(fc|cf|ac|as|sc|sv)\b", "", norm(c["n"])).strip())
        if x == y: return k
    NOCLUB[n] = 1; return n
NONAT = {}
def nat(name):
    n = ALIAS.get(name, name)
    for k, c in D["nats"].items():
        if c["n"] == n or k == n: return k
    if re.fullmatch("[A-Z]{3}", n): return n
    NONAT[n] = 1; return n
EXTRA = {}; CONF = {}
TW = {v: k for k, v in WT.items()}
def player(cell, es=False):
    txt, ln = cell; lab, title = ln[0] if ln else (txt, "")
    if ln and len(norm(lab)) < 3: lab = txt
    if not es and title in WT and WT[title] in PN: return WT[title]
    lab = re.sub(r"\s*\(.*?\)|[*†‡^#§♦♠]+|\[.*?\]", "", lab).strip()
    if title in ALIAS: return ALIAS[title]
    if lab in ALIAS: return ALIAS[lab]
    k = KEY.get(norm(lab), [])
    if len(k) == 1:
        # el enlace lleva a otro artículo: es un tocayo, no el nuestro
        if not es and title and TW.get(k[0]) and TW[k[0]] != title: CONF[(lab, title)] = TW[k[0]]
        elif norm(k[0]) == norm(lab) or es or not title:
            if title and title != k[0]: CONF[(lab, title)] = "?" + k[0] + (" (es)" if es else "")
            return k[0]
        else: CONF[(lab, title)] = "~" + k[0]
    EXTRA.setdefault(lab, set()).add(title); return lab

def pick(page, cols, no=None):
    """filas de la(s) tabla(s) con todas esas cabeceras (la de más filas)"""
    best = None
    for i, T in enumerate(tables(page)):
        for h in range(min(3, len(T))):
            hd = [norm(c[0]) for c in T[h]]; ix = []
            if no and norm(no) in hd: continue
            for c in cols:
                j = [q for q, x in enumerate(hd) if x == norm(c)] or [q for q, x in enumerate(hd) if x.startswith(norm(c))]
                if not j: break
                ix.append(j[-1] if c in ("Total",) else j[0])
            else:
                if best is None or len(T) > len(best[0]): best = (T[h + 1:], ix)
                break
    if best is None: raise ValueError("sin tabla")
    return best

def topic(id, t, e, ty, u, ue, page, cols, minv=0, alls=False, no=None):
    T, ix = pick(page, cols, no) if not alls else (None, (0, 0)); a, b = ix[:2]
    if alls:
        rows = []
        for tb in tables(page):
            hd = [norm(c[0]) for c in tb[0]] if tb else []
            if all(norm(c) in hd for c in cols): i, j = hd.index(norm(cols[0])), hd.index(norm(cols[1])); rows += [(r[i], r[j]) for r in tb[1:] if len(r) > max(i, j)]
    else: rows = [(r[a], r[b]) for r in T if len(r) > max(a, b)]
    f = {"p": lambda c: player(c, page.startswith("es:")), "c": lambda c: club(c[1][0][0] if c[1] and len(c[1][0][0]) > 2 else re.sub(r"\s*\(.*?\)", "", c[0])), "n": lambda c: nat((c[1][0][0] if c[1] else c[0]).strip())}[ty]
    l, seen = [], set()
    vals = sorted(((num(v[0]), i) for i, (n, v) in enumerate(rows) if num(v[0]) is not None and num(v[0]) > minv), key=lambda x: (-x[0], x[1]))
    for v, i in vals:
        if len(l) >= DEPTH and v != l[-1][1]: break
        if not rows[i][0][0].strip(): continue
        k = f(rows[i][0])
        if k in seen: continue
        seen.add(k); l.append([k, int(v) if v == int(v) else v])
    return {"id": id, "t": t, "e": e, "ty": ty, "u": u, "ue": ue, "l": l}

G, A, PT, PTS = ("goles", "goals"), ("partidos", "apps"), ("partidos", "matches"), ("puntos", "points")
EN = "List of {} players".format
S = []  # (id, español «el Nº …», inglés «No. N: …», tipo, unidades, página, columnas)
def add(id, t, e, ty, u, page, cols, **k): S.append(((id, t, e, ty, *u, page, cols), k))
add("sel-g", "máximo goleador con su selección", "International goals", "p", G, "List of men's footballers with 50 or more international goals", ["Player", "Goals"])
add("sel-p", "jugador con más partidos con su selección", "International caps", "p", A, "List of men's footballers with 100 or more international caps", ["Player", "Caps"])
add("ucl-g", "máximo goleador de la Champions", "Champions League goals", "p", G, "List of UEFA Champions League top scorers", ["Player", "Goals", "Rank"])
add("ucl-p", "jugador con más partidos de Champions", "Champions League appearances", "p", A, "List of footballers with 100 or more UEFA Champions League appearances", ["Player", "Apps"])
add("wc-g", "máximo goleador de los Mundiales", "World Cup goals", "p", G, "List of FIFA World Cup top goalscorers", ["Player", "Goalsscored"])
add("euro-g", "máximo goleador de la Eurocopa", "Euros goals", "p", G, "UEFA European Championship top goalscorers", ["Player", "Goalsscored"])
add("esp-g", "máximo goleador de la historia de LaLiga", "LaLiga goals", "p", G, "List of La Liga top scorers", ["Player", "Goals", "Rank"])
add("esp-p", "jugador con más partidos en LaLiga", "LaLiga appearances", "p", A, "La Liga records and statistics", ["Player", "Apps"], no="Ratio")
add("eng-g", "máximo goleador de la historia de la Premier League", "Premier League goals", "p", G, "List of Premier League players with 100 or more goals", ["Player", "Goals"])
add("ita-g", "máximo goleador de la historia de la Serie A", "Serie A goals", "p", G, "List of Serie A players with 100 or more goals", ["Player", "Goals"])
add("ita-p", "jugador con más partidos en la Serie A", "Serie A appearances", "p", A, "Serie A records and statistics", ["Player", "Apps"], no="Ratio")
add("ger-g", "máximo goleador de la historia de la Bundesliga", "Bundesliga goals", "p", G, "List of Bundesliga top scorers", ["Player", "Goals"])
add("fra-g", "máximo goleador de la historia de la Ligue 1", "Ligue 1 goals", "p", G, "List of Ligue 1 top scorers", ["Player", "Goals", "Rank"])
add("fich", "fichaje más caro de la historia", "Most expensive transfers", "p", ("M€", "M€"), "List of most expensive association football transfers", ["Player", "Fee(€ million)"])
for id, de, en, pg, n, g, p in [
    ("rma", "del Real Madrid", "Real Madrid", "Real Madrid CF", "Player", "G", "M"),
    ("atm", "del Atlético de Madrid", "Atlético Madrid", "Atlético Madrid", "Player", "Goals", "Appearances"),
    ("mun", "del Manchester United", "Manchester United", "Manchester United F.C.", "Name", "Goals", None),
    ("liv", "del Liverpool", "Liverpool", "Liverpool F.C.", "Player", "Goals", "Total"),
    ("ars", "del Arsenal", "Arsenal", "Arsenal F.C.", "Player", "Goals", "Total"),
    ("che", "del Chelsea", "Chelsea", "Chelsea F.C.", "Player", "Goals", "Total"),
    ("tot", "del Tottenham", "Tottenham", "Tottenham Hotspur F.C.", "Name", "Goals", None),
    ("mil", "del Milan", "AC Milan", "AC Milan", "Player", "Goals", "Appearances"),
    ("int", "del Inter", "Inter Milan", "Inter Milan", "Player", "Goals", "Appearances"),
    ("juv", "de la Juventus", "Juventus", "Juventus FC", "Player", "Goals", "Appearances"),
    ("rom", "de la Roma", "Roma", "AS Roma", "Name", "Goals", None),
    ("nap", "del Napoli", "Napoli", "SSC Napoli", "Player", "Goals", None),
    ("bvb", "del Borussia Dortmund", "Borussia Dortmund", "Borussia Dortmund", "Player", "Goals", None)]:
    add(id + "-g", f"máximo goleador de la historia {de}", f"{en} all-time goals", "p", G, EN(pg), [n, g])
    if p: add(id + "-p", f"jugador con más partidos {'en el' if de.startswith('del') else 'en la'} {de.split(' ', 1)[1] if de.startswith('del') else de[6:]}", f"{en} all-time appearances", "p", A, EN(pg), [n, p])
add("fcb-g", "máximo goleador de la historia del Barça", "Barcelona all-time goals", "p", G, "es:Anexo:Máximos goleadores del Fútbol Club Barcelona", ["Jugador", "Goles"])
add("psg-g", "máximo goleador de la historia del PSG", "Paris Saint-Germain all-time goals", "p", G, EN("Paris Saint-Germain FC"), ["Player", "Goals"], alls=True)
add("psg-p", "jugador con más partidos en el PSG", "Paris Saint-Germain all-time appearances", "p", A, EN("Paris Saint-Germain FC"), ["Player", "Appearances"], alls=True)
add("ESP-p", "jugador con más partidos con España", "Spain caps", "p", A, "Spain national football team records and statistics", ["Player", "Caps"])
for c, es, en, n in [("ARG", "Argentina", "Argentina", "Players"), ("BRA", "Brasil", "Brazil", "Player"), ("FRA", "Francia", "France", "Name"), ("GER", "Alemania", "Germany", "Player"), ("ITA", "Italia", "Italy", "Player"), ("POR", "Portugal", "Portugal", "Player")]:
    add(c + "-g", f"máximo goleador de la selección de {es}", f"{en} goals", "p", G, f"List of {en} international footballers", [n, "Goals"])
    add(c + "-p", f"jugador con más partidos con {es}", f"{en} caps", "p", A, f"List of {en} international footballers", [n, "Caps"])
add("ENG-g", "máximo goleador de la selección de Inglaterra", "England goals", "p", G, "List of England international footballers", ["Player", "Goals"])
add("ENG-p", "jugador con más partidos con Inglaterra", "England caps", "p", A, "List of England international footballers", ["Player", "Caps"])
add("NED-g", "máximo goleador de la selección de Países Bajos", "Netherlands goals", "p", G, "List of Netherlands international footballers", ["name", "number ofgoals"], alls=True)
add("hist-p", "jugador con más partidos oficiales de la historia", "Most official appearances ever", "p", A, "List of men's footballers with the most official appearances", ["Player", "Total"])
add("bay-g", "máximo goleador del Bayern de Múnich en la Bundesliga", "Bayern Munich league goals", "p", G, "List of FC Bayern Munich players", ["Player", "League goals"])
add("bay-p", "jugador con más partidos del Bayern de Múnich en la Bundesliga", "Bayern Munich league appearances", "p", A, "List of FC Bayern Munich players", ["Player", "League apps"])
add("ucl-c", "club con más puntos en la historia de la Champions", "Clubs by all-time Champions League points", "c", PTS, "European Cup and UEFA Champions League records and statistics", ["Club", "Pts"])
add("esp-c", "club con más puntos en la historia de LaLiga", "Clubs by all-time LaLiga points", "c", PTS, "es:Anexo:Clasificación histórica de la Primera División de España", ["Equipo", "Puntos"])
add("eng-c", "club con más puntos en la historia de la Premier League", "Clubs by all-time Premier League points", "c", PTS, "Premier League records and statistics", ["Club", "Pts"])
add("ger-c", "club con más partidos en la historia de la Bundesliga", "Clubs by all-time Bundesliga matches", "c", PT, "All-time Bundesliga table", ["Club", "Pld"])
add("wc-n", "selección con más partidos en los Mundiales", "Teams by World Cup matches played", "n", PT, "FIFA World Cup records and statistics", ["Team", "Pld"])
add("wc-gn", "selección con más goles en los Mundiales", "Teams by World Cup goals", "n", G, "FIFA World Cup records and statistics", ["Team", "GF"])
add("euro-n", "selección con más partidos en la Eurocopa", "Teams by Euros matches played", "n", PT, "UEFA European Championship records and statistics", ["Team", "Pld"])

def ranks(l):
    out = []
    for i, (k, v) in enumerate(l): out.append(out[-1] if i and l[i - 1][1] == v else i + 1)
    return out
old = {g["id"]: g for g in D.get("golf", [])}; new = []; log = []
for a, k in S:
    try: g = topic(*a, **k); why = ""
    except Exception as ex: g, why = None, f"{type(ex).__name__}: {ex}"
    if g and len(g["l"]) < 24: why = f"solo {len(g['l'])} filas"
    o = old.get(a[0])
    if g and not why and o:
        top = lambda x: {q[0] for q in x["l"][:15]}
        if len(top(g) & top(o)) < 12: why = "cambia demasiado respecto al publicado"
        elif sum(q[1] for q in g["l"][:15]) < .97 * sum(q[1] for q in o["l"][:15]): why = "las cifras bajan"
    if why: log.append(f"{a[0]}: {why}{' → se queda el anterior' if o else ' → fuera'}"); g = {**o, "t": a[1], "e": a[2]} if o else None
    if g: new.append(g)
print(len(new), "temas;", "; ".join(log) or "sin incidencias")
if VER:
    for g in new:
        r = ranks(g["l"]); show = lambda k: (D["clubs"].get(k, {}).get("n") or k) if g["ty"] == "c" else k
        print(f"\n[{g['id']}] {g['t']} ({len(g['l'])})\n  " + ", ".join(f"{q}{'' if g['ty']!='p' or k in PN else '~'}{show(k)} {v}" for q, (k, v) in zip(r, g["l"])))
    print("\nMISMO NOMBRE", {k: v for k, v in EXTRA.items() if len(v) > 1}); print("\nEXTRA", len(EXTRA), sorted(EXTRA)); print("CONF"); [print("  ", *k, "|", v) for k, v in CONF.items()]; print("CLUB?", list(NOCLUB)); print("NAT?", list(NONAT))
D["golf"] = new
json.dump(D, open(DATA, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
