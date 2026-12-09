#!/usr/bin/env python3
"""Descarga datos frescos de Wikipedia (inglés) y Wikidata para Formidable.fut.
Se ejecuta en GitHub Actions (tiene internet). Solo descarga y recorta: el análisis se hace aparte.
Salida en out/: map.json, wiki.json.gz, wd.json.gz, candidates.json, meta.json
"""
import json, gzip, re, sys, time, os, urllib.parse, urllib.request
UA = "FormidableFutBot/1.0 (https://formidable-fut.github.io; datos de minijuegos)"
WP = "https://en.wikipedia.org/w/api.php"; WD = "https://www.wikidata.org/w/api.php"; SQ = "https://query.wikidata.org/sparql"
OUT = "out"; os.makedirs(OUT, exist_ok=True)
MIN_SITELINKS = int(os.environ.get("MIN_SITELINKS", "40")); MAX_CAND = int(os.environ.get("MAX_CAND", "3000"))

def get(url, params, tries=5):
    q = urllib.parse.urlencode(params)
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url + "?" + q, headers={"User-Agent": UA, "Accept": "application/json"}), timeout=90)
            return json.loads(r.read().decode())
        except Exception as e:
            print("retry", k, url, str(e)[:120], file=sys.stderr); time.sleep(3 * (k + 1))
    return None

def chunks(a, n):
    for i in range(0, len(a), n): yield a[i:i + n]

def year(claims, p="P569"):
    try: return int(claims[p][0]["mainsnak"]["datavalue"]["value"]["time"][1:5])
    except Exception: return None

def entities(qids, props="claims|sitelinks|labels"):
    res = {}
    for ch in chunks(list(qids), 50):
        j = get(WD, {"action": "wbgetentities", "ids": "|".join(ch), "props": props, "languages": "es|en", "format": "json"})
        if j: res.update(j.get("entities", {}))
        time.sleep(.2)
    return res

FOOTBALLER = {"Q937857", "Q628099", "Q19204627"}  # futbolista, entrenador, futbolista (variante)
def is_footballer(e):
    occ = {c["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for c in e.get("claims", {}).get("P106", [])}
    return bool(occ & FOOTBALLER) or "P54" in e.get("claims", {})

# ---------- 1) jugadores actuales -> artículo + Qid ----------
def resolve(players, cache):
    todo = [(n, b) for n, b in players if n not in cache]
    print("resolver", len(todo), "de", len(players))
    for n, b in todo:
        j = get(WP, {"action": "query", "list": "search", "srsearch": f'{n} footballer', "srlimit": 5, "format": "json"})
        titles = [x["title"] for x in (j or {}).get("query", {}).get("search", [])]
        if not titles: cache[n] = None; continue
        pp = get(WP, {"action": "query", "prop": "pageprops", "ppprop": "wikibase_item", "titles": "|".join(titles), "redirects": 1, "format": "json"})
        tq = {p["title"]: p.get("pageprops", {}).get("wikibase_item") for p in (pp or {}).get("query", {}).get("pages", {}).values()}
        ents = entities([q for q in tq.values() if q], props="claims")
        pick = None
        for t in titles:
            q = tq.get(t)
            if not q or q not in ents: continue
            e = ents[q]; y = year(e.get("claims", {}))
            if is_footballer(e) and y and abs(y - int(b)) <= 1: pick = {"title": t, "qid": q}; break
        cache[n] = pick
        time.sleep(.1)
    return cache

# ---------- 2) recorte de wikitext ----------
def cut_sections(txt):
    out = {}
    m = re.search(r"\{\{\s*Infobox (?:football|soccer) biography", txt, re.I)
    if m:
        i, depth, k = m.start(), 0, m.start()
        while k < len(txt) - 1:
            two = txt[k:k + 2]
            if two == "{{": depth += 1; k += 2; continue
            if two == "}}":
                depth -= 1; k += 2
                if depth == 0: out["infobox"] = txt[i:k]; break
                continue
            k += 1
    secs = re.split(r"(?m)^(==[^=].*?==)\s*$", txt)
    for h, body in zip(secs[1::2], secs[2::2]):
        hl = h.lower()
        if "statistic" in hl: out["stats"] = (out.get("stats", "") + h + "\n" + body)[:120000]
        elif "honour" in hl or "honor" in hl: out["honours"] = (h + "\n" + body)[:40000]
    return out

def fetch_pages(titles):
    res = {}
    for ch in chunks(list(titles), 20):
        j = get(WP, {"action": "query", "prop": "revisions", "rvprop": "content|timestamp", "rvslots": "main", "titles": "|".join(ch), "redirects": 1, "format": "json", "formatversion": 2})
        if not j: continue
        red = {r["from"]: r["to"] for r in j.get("query", {}).get("redirects", [])}
        for p in j.get("query", {}).get("pages", []):
            if "revisions" not in p: continue
            rv = p["revisions"][0]; d = cut_sections(rv["slots"]["main"]["content"]); d["ts"] = rv["timestamp"]
            res[p["title"]] = d
        for a, b in red.items():
            if b in res: res[a] = res[b]
        time.sleep(.3)
    return res

def wd_slim(e):
    c = e.get("claims", {})
    def ids(p): return [x["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for x in c.get(p, [])]
    teams = []
    for x in c.get("P54", []):
        v = x["mainsnak"].get("datavalue", {}).get("value", {}).get("id"); q = x.get("qualifiers", {})
        def qv(p):
            try:
                dv = q[p][0]["datavalue"]["value"]; return dv.get("time", dv.get("amount"))
            except Exception: return None
        teams.append([v, qv("P580"), qv("P582"), qv("P1350"), qv("P1351")])
    return {"label": {k: v["value"] for k, v in e.get("labels", {}).items()}, "b": year(c), "nat": ids("P27"), "natsport": ids("P1532"),
            "pos": ids("P413"), "teams": teams, "sl": len(e.get("sitelinks", {})), "enwiki": e.get("sitelinks", {}).get("enwiki", {}).get("title")}

# ---------- 3) candidatos para ampliar ----------
def candidates():
    q = f"""SELECT ?p ?sl ?b WHERE {{ ?p wdt:P106 wd:Q937857; wikibase:sitelinks ?sl. FILTER(?sl >= {MIN_SITELINKS})
      ?p wdt:P569 ?bd. BIND(YEAR(?bd) AS ?b) FILTER(?b >= 1925) ?p wdt:P21 wd:Q6581097. }} ORDER BY DESC(?sl) LIMIT {MAX_CAND}"""
    j = get(SQ, {"query": q, "format": "json"})
    if not j: return []
    return [{"qid": r["p"]["value"].rsplit("/", 1)[1], "sl": int(r["sl"]["value"]), "b": int(r["b"]["value"])} for r in j["results"]["bindings"]]

def main():
    players = [l.rstrip("\n").split("\t") for l in open("tools/players.tsv", encoding="utf8") if l.strip()]
    cache = json.load(open(f"{OUT}/map.json")) if os.path.exists(f"{OUT}/map.json") else {}
    resolve(players, cache); json.dump(cache, open(f"{OUT}/map.json", "w"), ensure_ascii=False, indent=0)
    cand = candidates(); print("candidatos", len(cand))
    known = {v["qid"] for v in cache.values() if v}
    cq = [c["qid"] for c in cand if c["qid"] not in known]
    qids = sorted(known | set(cq))
    ents = entities(qids)
    wd = {q: wd_slim(e) for q, e in ents.items() if "claims" in e}
    # nombres de clubes/selecciones/posiciones mencionados
    refs = {t[0] for v in wd.values() for t in v["teams"] if t[0]} | {x for v in wd.values() for x in v["pos"] + v["nat"] + v["natsport"] if x}
    lab = entities(sorted(refs), props="labels|claims")
    names = {q: {"es": e.get("labels", {}).get("es", {}).get("value"), "en": e.get("labels", {}).get("en", {}).get("value"),
                 "country": [x["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for x in e.get("claims", {}).get("P17", [])],
                 "league": [x["mainsnak"].get("datavalue", {}).get("value", {}).get("id") for x in e.get("claims", {}).get("P118", [])]} for q, e in lab.items()}
    titles = sorted({v["title"] for v in cache.values() if v} | {wd[q]["enwiki"] for q in cq if q in wd and wd[q]["enwiki"]})
    print("artículos", len(titles))
    wiki = fetch_pages(titles)
    json.dump(cand, open(f"{OUT}/candidates.json", "w"))
    with gzip.open(f"{OUT}/wiki.json.gz", "wt", encoding="utf8") as f: json.dump(wiki, f, ensure_ascii=False)
    with gzip.open(f"{OUT}/wd.json.gz", "wt", encoding="utf8") as f: json.dump({"players": wd, "refs": names}, f, ensure_ascii=False)
    json.dump({"when": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "players": len(players), "mapped": len(known), "candidates": len(cand), "pages": len(wiki)}, open(f"{OUT}/meta.json", "w"), indent=1)

if __name__ == "__main__": main()
