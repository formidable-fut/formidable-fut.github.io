"""Cedidos: si un jugador tiene dos tramos abiertos (club propietario y club donde juega cedido),
el del propietario se cierra en el año de la cesión, para que solo haya un club actual."""
import json, os
BASE = os.environ.get("BASE", "data.json")
D = json.load(open(BASE, encoding="utf8")); n = 0
for o in D["players"]:
    op = [i for i, t in enumerate(o["tr"]) if t[2] is None]
    if len(op) > 1:
        last = max(op, key=lambda i: o["tr"][i][1])
        for i in op:
            if i != last: o["tr"][i][2] = o["tr"][last][1]
        n += 1
json.dump(D, open(BASE, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("cesiones abiertas corregidas:", n)
