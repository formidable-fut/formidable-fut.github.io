"""Descarga puntual (rama aparte): clubes que jugaron cada Copa de Europa / UEFA / Recopa / Ferias, y rojas y goles de Champions 25/26."""
import json, re, urllib.request, urllib.parse, time, gzip, csv, io, collections, os
UA = {"User-Agent": "formidablefut-datos/1.0 (contact@formidablefut.com)"}
def get(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
        except Exception as e: err = e; time.sleep(3 * (i + 1))
    print("fallo", u, err); return None
def wiki(t):
    d = get("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"action": "parse", "page": t, "prop": "links|wikitext", "redirects": 1, "format": "json", "formatversion": 2}))
    d = json.loads(d or b"{}").get("parse")
    return d and {"links": [l["title"] for l in d["links"] if l["ns"] == 0], "wt": d["wikitext"]}
os.makedirs("out", exist_ok=True); R = {}
for y in range(1991, 2018):
    s = f"{y}–{'2000' if y == 1999 else str(y + 1)[2:]}"
    for t in ("second group stage", "knockout stage", "knockout phase", "group stage", "first group stage"):
        w = wiki(f"{s} UEFA Champions League {t}")
        if w: R.setdefault(y, {})[t] = w["wt"]
    w = wiki(f"{y+1} UEFA Champions League {'f' if 0 else 'F'}inal" if 0 else f"{y+1} UEFA Champions League final")
    if w: R.setdefault(y, {})["final"] = w["wt"][:60000]
    print(y, {k: (len(v), v.count("{{goal")) for k, v in R.get(y, {}).items()}, flush=True)
json.dump(R, gzip.open("out/cajas.json.gz", "wt"), ensure_ascii=False)
