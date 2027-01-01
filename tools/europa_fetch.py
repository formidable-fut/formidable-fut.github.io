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
for y in range(1955, 2026):
    s = f"{y}–{'2000' if y == 1999 else str(y + 1)[2:]}"
    T = {"ec": [f"{s} European Cup"] if y < 1992 else [f"{s} UEFA Champions League", f"{s} UEFA Champions League qualifying", f"{s} UEFA Champions League qualifying rounds", f"{s} UEFA Champions League qualifying phase and play-off round", f"{s} UEFA Champions League group stage", f"{s} UEFA Champions League first group stage"],
         "uc": [f"{s} Inter-Cities Fairs Cup"] if y < 1971 else [f"{s} UEFA Cup"] if y < 2009 else [f"{s} UEFA Europa League"], "cw": [f"{s} European Cup Winners' Cup", f"{s} UEFA Cup Winners' Cup"] if 1960 <= y < 1999 else []}
    if y < 1960: T["uc"] = [["1955–1958 Inter-Cities Fairs Cup"], ["1955–1958 Inter-Cities Fairs Cup"], ["1955–1958 Inter-Cities Fairs Cup"], ["1958–1960 Inter-Cities Fairs Cup"], ["1958–1960 Inter-Cities Fairs Cup"]][y - 1955]
    R[y] = {k: {t: w for t in v if (w := wiki(t))} for k, v in T.items()}
    print(y, {k: [(t, len(w["links"])) for t, w in v.items()] for k, v in R[y].items()}, flush=True)
json.dump(R, gzip.open("out/europa.json.gz", "wt"), ensure_ascii=False)
B = "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/"
raw = get(B + "appearances.csv.gz"); A = collections.defaultdict(lambda: [0, 0, 0, ""])
if raw:
    for r in csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=io.BytesIO(raw)), encoding="utf8")):
        if r["date"] >= "2025-07-01":
            a = A[r["player_id"]]; a[0] += int(r["red_cards"] or 0); a[1] += 1; a[2] += int(r["goals"] or 0) if r["competition_id"] == "CL" else 0; a[3] = max(a[3], r["date"])
json.dump(A, open("out/tm2526.json", "w")); print("2526", len(A), max((a[3] for a in A.values()), default=None))
Q = json.load(open("tools/qids.json")); ids = sorted(set(Q.values())); T = {}
for i in range(0, len(ids), 50):
    d = json.loads(get("https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode({"action": "wbgetentities", "ids": "|".join(ids[i:i+50]), "props": "claims", "format": "json"})) or b"{}")
    for k, e in d.get("entities", {}).items():
        c = [x["mainsnak"]["datavalue"]["value"] for x in e.get("claims", {}).get("P2446", []) if x["mainsnak"].get("datavalue")]
        if c: T[k] = c
json.dump({n: T.get(q) for n, q in Q.items()}, open("out/tmid.json", "w"), ensure_ascii=False); print("tm", len(T), len(ids))
