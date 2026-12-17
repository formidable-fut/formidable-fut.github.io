#!/usr/bin/env python3
"""Vídeo «partida con amigos» (formato 3): 4 personajes fijos, 3 rondas, podio.
Uso: python3 tools/video/multi.py [AAAA-MM-DD] [salida.mp4]"""
import os, sys, json, random, asyncio, tempfile, shutil, datetime
sys.path.insert(0, os.path.dirname(__file__))
import make as M
from make import esc, LOGO, GCOL, pv, BYN, P, C, MOTES, cname, card, gold

# Personajes fijos: (nombre, color avatar, acierto, velocidad s, género)
PJ = [("Marta", "#e2a704", .92, (1.6, 3.2), "a"), ("Rubén", "#2f5fc4", .7, (2.8, 5.5), "o"),
      ("ElBicho_07", "#d0202f", .55, (1.1, 2.4), "o"), ("Paco", "#1f8a4c", .2, (4.5, 8.9), "o")]
CSS = M.CSS + """
.av{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:400 34px A;color:#111214;flex:none}
.rk{width:100%;display:grid;gap:14px}
.rk div{display:flex;align-items:center;gap:20px;background:#1d1e21;border-radius:30px;padding:16px 26px;font:800 42px I;box-shadow:inset 0 0 0 2px #28292d}
.rk .m{width:46px;text-align:center;font:400 46px A;color:#9c998f}.rk .n{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.rk .p{font:400 54px A}.rk .d{font:800 32px I;color:#4fd27a;margin-left:6px}
.an{width:100%;display:grid;gap:12px;margin-top:34px}
.an div{display:flex;align-items:center;gap:18px;background:#1d1e21;border-radius:28px;padding:14px 22px;font:800 38px I;box-shadow:inset 0 0 0 4px var(--b)}
.an .r{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.an small{font:600 30px I;color:#9c998f}.an b{font:400 46px A;color:var(--b)}
.code{font:400 120px/1 A;letter-spacing:.12em;color:#e2a704;margin:10px 0 50px}
.podium{width:100%;padding:50px 40px;border-radius:56px;text-align:center;background:linear-gradient(160deg,rgba(255,255,255,.25),transparent 50%,rgba(0,0,0,.12)),#e2a704;color:#111214;margin-bottom:34px}
.podium small{display:block;font:800 34px I;letter-spacing:.14em;text-transform:uppercase}.podium b{display:block;font:400 150px/1.05 A}
.card .q{font-size:50px}.card{padding:50px 44px}.card .chip{padding:36px 34% 36px 36px;font-size:56px}.card .mote{font-size:130px}.card .tr div{padding:18px 34% 18px 24px;font-size:40px}
"""
def av(i, q=False):
    n, c = PJ[i][0], PJ[i][1]; return f'<span class="av" style="background:{c}">{"?" if q else n[0]}</span>'

TOP = sorted(P, key=lambda p: -pv(p))[:40]
def absurdo(q, R):
    """Paco: una estrella que no pega ni con cola (otra época u otra liga)."""
    ks = {q["a"], q["b"]} if q["t"] == "conexion" else {t[0] for t in q.get("tr", []) if t[0] != "+"}
    c = [p["n"] for p in TOP if p["n"] != q["sol"] and not (ks & set(p["c"]))]
    return R.choice(c)
def wrong(q, R):
    """Fallo creíble y de alguien conocido."""
    if q["t"] == "conexion":
        c = [p for p in P if (q["a"] in p["c"]) != (q["b"] in p["c"]) and pv(p) >= 88]
    elif q["t"] == "mote":
        c = [BYN[n] for m in MOTES if m[0] in M.MOTES_VIDEO and m[0] != q["mote"] for n in m[2] if n in BYN and n != q["sol"]]
    else:
        ks = {t[0] for t in q["tr"]}; c = [p for p in P if ks & set(p["c"]) and pv(p) >= 85 and p["n"] != q["sol"]]
    return R.choice(c)["n"]
def right(q, R):
    if q["t"] != "conexion": return q["sol"]
    c = [p["n"] for p in P if q["a"] in p["c"] and q["b"] in p["c"] and pv(p) >= 86] or [q["sol"]]
    return R.choice(c)

def jugar(fecha):
    R = random.Random("multi-" + fecha)
    _, Q = M.preguntas("multi-" + fecha)
    for q in Q:
        if q["t"] == "trayectoria": q["tr"] = M.carrera(BYN[q["sol"]], 6)
    pts = [0] * 4; rondas = []
    fallos_paco = R.sample(range(3), 2)  # Paco falla al menos 2
    for r, q in enumerate(Q):
        res = []
        for i, (n, _, acc, vel, _) in enumerate(PJ):
            ok = (r not in fallos_paco and R.random() < .5) if i == 3 else R.random() < acc + (0.15 if r == 0 else -0.1 * r)
            t = round(R.uniform(*vel), 1)
            res.append({"i": i, "ok": ok, "t": t, "r": right(q, R) if ok else (absurdo(q, R) if i == 3 else wrong(q, R)), "p": (100 + int((10 - t) * 10)) if ok else 0})
        for x in res: pts[x["i"]] += x["p"]
        rondas.append({"q": q, "res": sorted(res, key=lambda x: x["t"]), "pts": pts[:]})
    if pts[3] != min(pts):  # Paco siempre acaba último
        pts[3] = min(pts) - 10; rondas[-1]["pts"][3] = pts[3]
    return R, rondas

def rank_html(pts, delta=None):
    o = sorted(range(4), key=lambda i: -pts[i])
    return '<div class="rk">' + "".join(f'<div><span class="m">{k+1}</span>{av(i)}<span class="n">{esc(PJ[i][0])}</span><span class="p">{pts[i]}</span>' +
        (f'<span class="d">+{delta[i]}</span>' if delta and delta[i] else "") + "</div>" for k, i in enumerate(o)) + "</div>"
def ans_html(res, k):
    return '<div class="an">' + "".join(f'<div style="--b:{"#4fd27a" if x["ok"] else "#ff6b5b"}">{av(x["i"])}<span class="r">{esc(x["r"])}</span><small>{str(x["t"]).replace(".", ",")} s</small><b>{"✓" if x["ok"] else "✗"}</b></div>' for x in res[:k]) + "</div>"
def f(body, g="#e2a704"): return f'<style>body{{--g:{g}}}</style><div class="f">{LOGO}<div class="mid">{body}</div></div>'

def comentario(R, ro):
    res = ro["res"]; ok = [x for x in res if x["ok"]]; paco = next(x for x in res if x["i"] == 3)
    if not paco["ok"] and R.random() < .75:
        return R.choice([f"¿{paco['r']}? Paco, por favor.", f"¿{paco['r']}? Paco, ¿estás bien?", f"Paco con {paco['r']}. Sin comentarios."])
    s = []
    if ok:
        x = ok[0]; s.append(R.choice([f"¡{PJ[x['i']][0]} en {str(x['t']).replace('.', ',')} segundos!", f"¡Qué velocidad, {PJ[x['i']][0]}!", f"{PJ[x['i']][0]} ni se lo piensa."]))
    if paco["ok"]: s.append("¡Y ojo, que Paco la acierta!")
    return " ".join(s)

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"multi-{fecha}.mp4"
    M.elegir_voz(fecha, 3); R, rondas = jugar(fecha)
    code = "".join(R.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))
    sc = []  # (html, voz | sonido, segundos fijos, pop)
    # Gancho: el fallo más gracioso de Paco, sin logo
    fallo = next((x for ro in rondas[::-1] for x in ro["res"] if x["i"] == 3 and not x["ok"]), None)
    if fallo:
        sc.append((f'<div class="f"><div class="mid"><div class="k" style="font-size:44px">Lo que respondió Paco…</div><div class="an" style="transform:scale(1.5);width:66%;margin:60px 0">'
                   f'<div style="--b:#ff6b5b">{av(3)}<span class="r">{esc(fallo["r"])}</span><b>✗</b></div></div><div class="big" style="font-size:120px">¿A qué <em>pregunta?</em></div></div></div>',
                   "Mira lo que ha respondido Paco...", None, .08))
    for k in range(1, 5):
        sc.append((f(f'<div class="k">Sala</div>' + '<div class="rk">' + "".join(f'<div>{av(i)}<span class="n">{esc(PJ[i][0])}</span></div>' for i in range(k)) + "</div>"),
                   "@pop", .3 if k < 4 else .6, .02))
    prev = [0] * 4
    for r, ro in enumerate(rondas):
        q = ro["q"]; g = GCOL[q["t"]]
        head = f'<div class="k">Ronda {r+1}/3 · {esc(q["titulo"])}</div><div class="card">{card(q)}</div>'
        sc.append((f(head, g), q["voz"].replace("La última. ", "Última. "), None, .05))
        for n in (3, 2, 1): sc.append((f(head + f'<div class="cd" style="margin-top:40px"><b>{n}</b></div>', g), "@tick", 1.0, .012))
        for k in range(1, 5): sc.append((f(head + ans_html(ro["res"], k), g), "@ok" if ro["res"][k-1]["ok"] else "@ko", .5, .01))
        delta = [ro["pts"][i] - prev[i] for i in range(4)]; prev = ro["pts"]
        sc.append((f(f'<div class="k">Clasificación · ronda {r+1}</div>' + rank_html(ro["pts"], delta)), comentario(R, ro), None, .04))
    pts = rondas[-1]["pts"]; w = max(range(4), key=lambda i: pts[i])
    sc.append((f(f'<div class="podium"><small>Gana</small><b>{esc(PJ[w][0])}</b></div>' + rank_html(pts)),
               f"¡Gana {PJ[w][0]}! ¿Y tú? ¿En qué puesto habrías quedado?", None, .08))
    sc.append((f(f'<div class="big">¿Quién de tus amigos<br><em>sería Paco?</em></div><div class="sub">Etiquétalo 👇</div><div class="sub mute" style="margin-top:90px">Juega con tus amigos en<br><span class="gold" style="font-weight:800;font-size:56px">{M.URL}</span></div>'),
               "Etiqueta a tu Paco. Y juega con tus amigos en Formidable.fut.", None, .06))
    work = tempfile.mkdtemp()
    M.CSS = CSS
    pngs = asyncio.run(M.render([h for h, *_ in sc], work))
    snd = {"@tick": (1400, .12, .5), "@pop": (660, .1, .4), "@ok": (1046, .3, .3), "@ko": (150, .35, .5)}
    for k, (fr, d, v) in snd.items(): M.tone(f"{work}/{k[1:]}.wav", fr, d, v)
    M.tone(f"{work}/ding.wav", 1046, .6, .35)
    segs = []
    for n, ((h, a, secs, pop), png) in enumerate(zip(sc, pngs)):
        if a.startswith("@"): audio = f"{work}/{a[1:]}.wav"
        else:
            audio = f"{work}/a{n:02d}.mp3"
            if not M.tts(a, audio): audio = audio[:-4] + ".wav"; M.silence(audio, max(1.4, len(a) * .06))
            secs = M.dur(audio) + (1.2 if n == len(sc) - 1 else .1 if n == 0 else .15)
        seg = f"{work}/v{n:03d}.mp4"; M.segment(png, audio, secs, seg, pop); segs.append(seg)
    with open(f"{work}/l.txt", "w") as fh: fh.writelines(f"file '{s}'\n" for s in segs)
    M.sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/l.txt", "-c", "copy", "-movflags", "+faststart", salida)
    json.dump(rondas, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    print("listo:", salida, round(M.dur(salida), 1), "s")

if __name__ == "__main__": main()
