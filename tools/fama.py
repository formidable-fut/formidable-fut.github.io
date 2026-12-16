#!/usr/bin/env python3
"""Fama de cada jugador = visitas del último año a su artículo de Wikipedia en español (y en inglés).
Refleja lo conocido que es hoy para el público de aquí mejor que el nº de idiomas en Wikidata.
Lee out/map.json (nombre -> qid) y escribe out/fama.json {nombre: {"es": visitas, "en": visitas}}."""
import json, os, sys, time, datetime, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from fetch_wiki import get, chunks, resolve, UA, WD, OUT
PV = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/{p}/all-access/user/{t}/monthly/{a}/{b}"

def views(project, title, a, b):
    url = PV.format(p=project, t=urllib.parse.quote(title.replace(" ", "_"), safe=""), a=a, b=b)
    for k in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30)
            return sum(x.get("views", 0) for x in json.loads(r.read().decode()).get("items", []))
        except urllib.error.HTTPError as e:
            if e.code == 404: return 0
            time.sleep(2 * (k + 1))
        except Exception:
            time.sleep(2 * (k + 1))
    return None

def main():
    m = json.load(open(f"{OUT}/map.json")) if os.path.exists(f"{OUT}/map.json") else {}
    # todos los jugadores de la web, no solo los que se siguen semana a semana (caché en map_all.json)
    allc = json.load(open(f"{OUT}/map_all.json")) if os.path.exists(f"{OUT}/map_all.json") and os.path.getsize(f"{OUT}/map_all.json") else {}
    for n, v in m.items():
        if v and n not in allc: allc[n] = v
    # solo los que aún no tienen fama (jugadores nuevos): la de los demás se calcula una vez y no se toca
    players = [(p["n"], str(p.get("b") or "")) for p in json.load(open("data.json"))["players"] if p.get("b") and p.get("pv") is None]
    resolve(players, allc); json.dump(allc, open(f"{OUT}/map_all.json", "w"), ensure_ascii=False, indent=0)
    m = allc
    want = {n for n, _ in players}
    q2n = {v["qid"]: n for n, v in m.items() if v and v.get("qid") and n in want}
    links = {}
    for ch in chunks(list(q2n), 50):
        j = get(WD, {"action": "wbgetentities", "ids": "|".join(ch), "props": "sitelinks", "sitefilter": "eswiki|enwiki", "format": "json"})
        for q, e in ((j or {}).get("entities") or {}).items():
            sl = e.get("sitelinks", {}) or {}
            links[q] = {"es": (sl.get("eswiki") or {}).get("title"), "en": (sl.get("enwiki") or {}).get("title")}
    hoy = datetime.date.today().replace(day=1); fin = hoy - datetime.timedelta(days=1); ini = (fin.replace(day=1) - datetime.timedelta(days=330)).replace(day=1)
    a, b = ini.strftime("%Y%m%d00"), fin.strftime("%Y%m%d00")
    out = {}
    for i, (q, n) in enumerate(q2n.items()):
        L = links.get(q, {})
        out[n] = {"es": views("es.wikipedia", L["es"], a, b) if L.get("es") else 0,
                  "en": views("en.wikipedia", L["en"], a, b) if L.get("en") else 0}
        if i % 200 == 0: print("fama", i, len(q2n), n, out[n], flush=True)
        time.sleep(0.03)
    json.dump({"desde": a, "hasta": b, "fama": out}, open(f"{OUT}/fama.json", "w"), ensure_ascii=False)
    print("fama: listo", len(out))

if __name__ == "__main__": main()
