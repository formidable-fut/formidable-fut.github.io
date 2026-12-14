"""Comprueba que los datos nuevos son sensatos comparándolos con los publicados.
Sale con error (y no se publica nada) si algo pinta mal. Escribe un resumen legible."""
import json, os, sys
old = json.load(open(sys.argv[1], encoding="utf8")); new = json.load(open(sys.argv[2], encoding="utf8"))
O = {p["n"]: p for p in old["players"]}; N = {p["n"]: p for p in new["players"]}
err = []; CL = new["clubs"]
lost = [n for n in O if n not in N]
if lost: err.append(f"desaparecen {len(lost)} jugadores: {lost[:10]}")
if len(N) > len(O) * 1.15 + 20: err.append(f"demasiados jugadores nuevos: {len(N) - len(O)}")
need = ("n", "nat", "pos", "b", "c", "g", "pj", "tr")
for p in new["players"]:
    if any(k not in p for k in need) or not p["tr"]: err.append(f"ficha incompleta: {p.get('n')}"); break
    if any(k not in CL for k in p["c"]): err.append(f"club desconocido en {p['n']}"); break
    if sum(1 for t in p["tr"] if t[2] is None) > 1: err.append(f"dos clubes actuales: {p['n']}"); break
ch = {"fichajes": [], "retiradas": [], "goles": 0, "nuevos": [n for n in N if n not in O]}
for n, p in N.items():
    o = O.get(n)
    if not o: continue
    if o["tr"][-1][0] != p["tr"][-1][0] and p["tr"][-1][2] is None: ch["fichajes"].append(f"{n} → {p['tr'][-1][0] if p['tr'][-1][0] not in CL else CL[p['tr'][-1][0]]['n']}")
    if o["tr"][-1][2] is None and p["tr"][-1][2] is not None: ch["retiradas"].append(n)
    if p["g"] != o["g"]: ch["goles"] += 1
changed = sum(1 for n in N if n in O and N[n] != O[n])
if changed > len(O) * .4: err.append(f"cambian demasiadas fichas: {changed} de {len(O)}")
txt = [f"## Datos semanales {new.get('version')}", f"- Fichas que cambian: {changed}", f"- Jugadores con goles actualizados: {ch['goles']}",
       f"- Nuevos ({len(ch['nuevos'])}): " + ", ".join(ch["nuevos"][:30]), f"- Fichajes ({len(ch['fichajes'])}): " + "; ".join(ch["fichajes"][:40]),
       f"- Retiradas ({len(ch['retiradas'])}): " + ", ".join(ch["retiradas"][:30])]
if err: txt += ["", "### ❌ No se publica", *[f"- {e}" for e in err]]
else: txt += ["", "### ✅ Todo en orden: se publica"]
s = "\n".join(txt); print(s)
if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8").write(s + "\n")
sys.exit(1 if err else 0)
