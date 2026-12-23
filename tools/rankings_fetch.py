#!/usr/bin/env python3
"""Descarga de Wikipedia (inglés) las páginas con rankings largos para Minigol. Se ejecuta en GitHub Actions.
Salida: out/<n>.html.gz e out/index.json (título pedido -> fichero, título real)."""
import gzip, json, os, sys, time, urllib.parse, urllib.request
UA = "FormidableFutBot/1.0 (https://formidable-fut.github.io; datos de minijuegos)"
PAGES = [l.strip() for l in open(os.path.join(os.path.dirname(__file__), "rankings_pages.txt"), encoding="utf-8") if l.strip() and not l.startswith("#")]
os.makedirs("out", exist_ok=True); idx = {}
for i, t in enumerate(PAGES):
    q = urllib.parse.urlencode({"action": "parse", "page": t, "prop": "text", "redirects": 1, "format": "json", "formatversion": 2, "disableeditsection": 1})
    for k in range(4):
        try:
            j = json.loads(urllib.request.urlopen(urllib.request.Request("https://en.wikipedia.org/w/api.php?" + q, headers={"User-Agent": UA}), timeout=90).read())
            break
        except Exception as e: print("retry", t, e, file=sys.stderr); j = None; time.sleep(4 * (k + 1))
    if not j or "parse" not in j: idx[t] = None; print("NO", t); continue
    f = f"{i:03d}.html.gz"
    gzip.open("out/" + f, "wt", encoding="utf-8").write(j["parse"]["text"]); idx[t] = [f, j["parse"]["title"]]; print("ok", t, "->", j["parse"]["title"]); time.sleep(.5)
json.dump(idx, open("out/index.json", "w"), ensure_ascii=False, indent=0)
