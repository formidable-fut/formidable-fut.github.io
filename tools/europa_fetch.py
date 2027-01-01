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
os.makedirs("out", exist_ok=True)
B = "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/"
def rows(n): return csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(get(B + n))), encoding="utf8"))
comp = {r["game_id"]: (r["competition_id"], r["season"], r["date"]) for r in rows("games.csv.gz") if r["date"] >= "2025-07-01"}
print(len(comp), collections.Counter(c[0] for c in comp.values()).most_common(60))
ev = [(r["player_id"], r["description"], *comp[r["game_id"]]) for r in rows("game_events.csv.gz") if r["game_id"] in comp and r["type"] == "Cards"]
print(len(ev), collections.Counter(re.sub(r"[^A-Za-z ]", "", e[1]).strip()[:30] for e in ev).most_common(40))
json.dump([e for e in ev if re.search("red|second", e[1], re.I)], open("out/rojas.json", "w"), ensure_ascii=False)
ap = collections.Counter()
for r in rows("appearances.csv.gz"):
    if r["game_id"] in comp and comp[r["game_id"]][0] == "CL": ap[r["player_id"]] += int(r["goals"] or 0)
json.dump(ap, open("out/cl2526.json", "w"))
