"""Clubes de más (tools/clubs_mas.txt): les da ficha en data.json y cambia su nombre en las trayectorias por la clave,
para que valgan en todos los juegos. La actualización semanal los quita antes de trabajar y los vuelve a poner al acabar,
así las herramientas que emparejan clubes con Wikipedia siguen funcionando igual.
Uso: clubs_mas.py poner|quitar data.json"""
import json, os, re, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
LIGAS = {"BEL": "Liga belga", "SRB": "Liga serbia", "SUI": "Liga suiza", "DEN": "Liga danesa", "SWE": "Liga sueca", "NOR": "Liga noruega", "CZE": "Liga checa",
 "POL": "Liga polaca", "ROU": "Liga rumana", "HUN": "Liga húngara", "BUL": "Liga búlgara", "CYP": "Liga chipriota", "URU": "Liga uruguaya", "CHI": "Liga chilena",
 "COL": "Liga colombiana", "PAR": "Liga paraguaya", "ECU": "Liga ecuatoriana", "PER": "Liga peruana", "UAE": "Liga de Emiratos", "KOR": "K League",
 "CHN": "Superliga china", "AUS": "A-League", "EGY": "Liga egipcia", "MAR": "Liga marroquí", "TUN": "Liga tunecina"}
COL = set("blanco negro rojo azul celeste amarillo verde granate morado naranja rosa dorado".split())
# clubes de la base cuyo uniforme habitual es de un solo color
SOLO = {"wer": "verde", "wob": "verde", "bay": "rojo", "com": "azul", "hof": "azul", "dzg": "azul", "zen": "azul"}
# el mismo club con otro nombre en alguna trayectoria
IGUAL = {"Strasbourg": "stb", "Augsburg": "aug", "Al Nassr": "ana", "Tottenham Hotspur": "tot", "Wolverhampton Wanderers": "wol", "Zenit St. Petersburg": "zen", "Zenit Saint Petersburg": "zen", "Al-Ahli Jeddah": "aah"}
# nombres que comparten varios clubes: solo se asignan a jugadores de esos países
PAIS = {"Nacional": {"URU", "ARG", "CHI"}, "Olimpia": {"PAR", "ARG", "URU"}}
def norm(s): return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
def leer():
    R = []
    for ln, l in enumerate(open(HERE + "/clubs_mas.txt", encoding="utf8"), 1):
        l = l.strip()
        if not l or l[0] == "#": continue
        f = [x.strip() for x in l.split("|")]; assert len(f) == 5, f"línea {ln}"
        n = f[0].lstrip("+"); col = f[2].split("/"); al = f[4].split(";")
        assert all(c.rstrip("*") in COL for c in col) and (not f[3] or f[3] in COL), f"línea {ln}: color"
        c = {"n": n, "l": f[1], "col": [x.rstrip("*") for x in col]}
        if f[3]: c["solo"] = f[3]
        if any(x.endswith("*") for x in col): c["eq"] = {"granate": "rojo"}
        if al[0] != n: c["en"] = al[0]
        a2 = [a for a in al[1:] if a != n]
        if a2: c["al"] = a2
        if f[0][0] != "+": c["x"] = 1
        R.append(("n_" + re.sub(r"[^a-z0-9]", "", norm(n)), c, al))
    ks = [r[0] for r in R]; assert len(set(ks)) == len(ks), [k for k in ks if ks.count(k) > 1]
    nom = [a for r in R for a in r[2]]; assert len(set(nom)) == len(nom), [a for a in nom if nom.count(a) > 1]
    return R
def quitar(D):
    R = {k: al[0] for k, _, al in leer()}
    lit = D.pop("lit", {})   # nombre original de cada tramo, si no era el primero de la lista
    for p in D["players"]:
        for t in p["tr"]:
            if t[0].startswith("n_"): t[0] = lit.get(p["n"], {}).get(t[0]) or R.get(t[0], D["clubs"].get(t[0], {}).get("n", t[0]))
        p["c"] = [k for k in p["c"] if not k.startswith("n_")]
    for k in [k for k in D["clubs"] if k.startswith("n_")]: del D["clubs"][k]
def poner(D):
    quitar(D); R = leer(); CL = D["clubs"]; L = dict(IGUAL)
    base = {norm(c["n"]): k for k, c in CL.items()}
    for k, c, al in R:
        assert norm(c["n"]) not in base, c["n"]
        CL[k] = c; D["ligas"].setdefault(c["l"], LIGAS.get(c["l"], c["l"]))
        for a in al: L[a] = k
    for k, s in SOLO.items(): CL[k]["solo"] = s
    n = 0; first = {k: al[0] for k, _, al in R}; lit = {}
    for p in D["players"]:
        tr = []; ch = False
        for t in p["tr"]:
            if t[0] in L and p["nat"] in PAIS.get(t[0], {p["nat"]}):
                k = L[t[0]]; ch = True
                if k in first and first[k] != t[0]: lit.setdefault(p["n"], {}).setdefault(k, t[0])
                t[0] = k
            if tr and tr[-1][0] == t[0] and t[0].startswith("n_") and tr[-1][2] is not None and t[1] is not None and t[1] <= tr[-1][2] + 1: tr[-1][2] = t[2]
            else: tr.append(t)
        if not ch: continue
        n += 1; p["tr"] = tr
        for k in dict.fromkeys(t[0] for t in tr):
            if (k.startswith("n_") or k in IGUAL.values()) and k not in p["c"]: p["c"].append(k)
        if "cx" in p:
            p["cx"] = [k for k in p["cx"] if k not in p["c"]]
            if not p["cx"]: del p["cx"]
    if lit: D["lit"] = lit
    print(f"clubes de más: {len(R)} · jugadores a los que afecta: {n}")
if __name__ == "__main__":
    D = json.load(open(sys.argv[2], encoding="utf8")); {"poner": poner, "quitar": quitar}[sys.argv[1]](D)
    json.dump(D, open(sys.argv[2], "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
