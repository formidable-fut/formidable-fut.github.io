#!/usr/bin/env python3
"""Formato 2 «ponedla en comentarios»: alguien juega a un modo; acierta 2 rondas y en la 3ª se atasca y pide ayuda.
La solución no sale en el vídeo (va en el comentario fijado). Uso: python3 tools/video/comentarios.py [AAAA-MM-DD] [salida.mp4]"""
import os, sys, json, random, asyncio, tempfile, datetime
sys.path.insert(0, os.path.dirname(__file__))
import make as M
from make import esc, GCOL, pv, P, C, BYN, MOTES, cname, card, gold, LOGO

CSS = M.CSS + """
.inp{width:100%;margin-top:36px;background:#1d1e21;border-radius:30px;padding:30px 34px;font:600 50px I;color:#f3f1eb;box-sizing:border-box;box-shadow:inset 0 0 0 4px var(--b,#28292d);display:flex;align-items:center;gap:16px;min-height:120px}
.inp .ph{color:#6b665c}.inp i{width:4px;height:56px;background:#e2a704;display:inline-block}.inp b{margin-left:auto;font:400 60px A;color:#4fd27a}
"""
def conexion(R, big, lo, hi, minpv):
    while True:
        a, b = R.sample(big, 2)
        com = sorted([p for p in P if a in p["c"] and b in p["c"]], key=lambda p: -pv(p))
        if lo <= len(com) <= hi and pv(com[0]) >= minpv:
            return {"t": "conexion", "titulo": "Conexión", "a": a, "b": b, "sol": com[0]["n"], "todas": [p["n"] for p in com],
                    "voz": f"¿Quién ha jugado en el {cname(a)} y en el {cname(b)}?"}
def trayectoria(R, lo, hi):
    p = R.choice([p for p in P if len(p.get("tr", [])) >= 4 and lo <= pv(p) <= hi])
    return {"t": "trayectoria", "titulo": "Trayectoria", "tr": M.carrera(p), "sol": p["n"], "todas": [p["n"]], "voz": "¿De quién es esta carrera?"}
def mote(R, conocido):
    ms = [m for m in MOTES if m[1] == "p" and any(n in BYN for n in m[2]) and ((m[0] in M.MOTES_VIDEO) == conocido) and (conocido or any(pv(BYN[n]) >= 80 for n in m[2] if n in BYN))]
    m = R.choice(ms); n = next(n for n in m[2] if n in BYN)
    return {"t": "mote", "titulo": "El mote", "mote": m[0], "sol": n, "todas": [n], "voz": f"¿A quién llamaban «{m[0]}»?"}

def partida(fecha):
    R = random.Random("coment-" + fecha); modo = datetime.date.fromisoformat(fecha).toordinal() % 3
    big = sorted(C, key=lambda k: -sum(1 for p in P if k in p["c"]))[:40]
    if modo == 0: return [conexion(R, big[:25], 3, 99, 95), conexion(R, big[:25], 3, 99, 95), conexion(R, big, 1, 3, 75)]
    if modo == 1: return [trayectoria(R, 97, 999), trayectoria(R, 93, 999), trayectoria(R, 76, 86)]
    return [mote(R, True), mote(R, True), mote(R, False)]

def pantalla(i, q, texto="", caret=True, ok=False, dots=0, hk=None):
    inp = f'<div class="inp" style="--b:{"#4fd27a" if ok else "#28292d"}">' + (esc(texto) if texto else ('<span class="ph">' + ("pensando" + "." * dots if dots else "Escribe un jugador…") + "</span>")) + ('<i></i>' if caret and not ok else "") + ('<b>✓</b>' if ok else "") + "</div>"
    top = LOGO + (f'<div class="hk">{gold(hk)}</div>' if hk else "")
    return f'<style>body{{--g:{GCOL[q["t"]]}}}</style><div class="f">{top}<div class="mid"><div class="k">Ronda {i}/3 · {esc(q["titulo"])}</div><div class="card">{card(q)}</div>{inp}</div></div>'

def corto(n): return M.corto(n).split()[-1] if len(n.split()) > 1 and n.split()[0] in ("Luka", "Sergio", "Ousmane", "Sadio", "Gerd", "Hristo", "Paolo") else M.corto(n)

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"comentarios-{fecha}.mp4"
    os.environ.setdefault("RATE", "+4%"); M.SERIE = "¿Me ayudas?"; M.elegir_voz(fecha, 5); Q = partida(fecha)
    R = random.Random("coment-voz-" + fecha)
    sc = []  # (html, voz | @sonido, segundos, pop)
    def pensar(i, q, n=3, hk=None):  # pausa para que el que mira piense su respuesta
        for d in range(1, n + 1): sc.append((pantalla(i, q, dots=d, hk=hk), "@think", .45, 0))
    def teclear(i, q, txt, hk=None):
        for k in range(2, len(txt) + 2, 2): sc.append((pantalla(i, q, txt[:k], hk=hk), "@key", .07, 0))
    HK = R.choice(["Si sacas las 3, *eres mejor que yo*", "La 3ª *no la saco…*", "¿Me ganas? *3 rondas*"])
    q = Q[0]
    sc.append((pantalla(1, q, hk=HK), {"Si sacas las 3, *eres mejor que yo*": "Si sacas las tres, eres mejor que yo. Primera: ", "La 3ª *no la saco…*": "La tercera no la saco, ¿eh? Atento. Primera: ", "¿Me ganas? *3 rondas*": "¿Me ganas? Tres rondas. Primera: "}[HK] + q["voz"], None, .05))
    sc.append((pantalla(1, q, hk=HK).replace('Escribe un jugador…', '¿Tú la sabes?'), "@think", 1.2, 0))
    teclear(1, q, q["sol"], HK)
    sc.append((pantalla(1, q, q["sol"], ok=True, hk=HK), R.choice([f"¡{corto(q['sol'])}! Fácil.", f"{corto(q['sol'])}, de cajón.", f"¡{corto(q['sol'])}! Esta la sabía."]), None, .03))
    q = Q[1]
    sc.append((pantalla(2, q), "Segunda. " + q["voz"], None, .05))
    pensar(2, q)
    teclear(2, q, q["sol"])
    sc.append((pantalla(2, q, q["sol"], ok=True), R.choice([f"¡{corto(q['sol'])}! Dos de dos.", f"¡{corto(q['sol'])}! Voy bien, ¿eh?", f"¡Eso es, {corto(q['sol'])}!"]), None, .03))
    q = Q[2]
    sc.append((pantalla(3, q), "Última... " + q["voz"], None, .05))
    pensar(3, q, 4)
    s0 = q["sol"][:2]
    sc.append((pantalla(3, q, s0[:1]), "@key", .25, 0)); sc.append((pantalla(3, q, s0), "@key", .5, 0))
    sc.append((pantalla(3, q, s0[:1]), "@key", .12, 0)); sc.append((pantalla(3, q), "@key", .3, 0))
    sc.append((pantalla(3, q), R.choice(["Uf... la tengo en la punta de la lengua...", "Espera, espera... no me sale.", "Mmm... esta no la sé, de verdad."]), None, 0))
    fin = pantalla(3, q, hk="¿La sabes? *Ponla en comentarios 👇*")
    sc.append((fin, R.choice(["¿Me ayudáis? Ponedla en los comentarios, que me va a dar algo.", "Va, ayudadme. ¿Quién es? A los comentarios.", "Si la sabes, déjala en comentarios. Yo me rindo."]), None, .06))
    M.CSS = CSS
    work = tempfile.mkdtemp(); pngs = asyncio.run(M.render([h for h, *_ in sc], work))
    M.sh("ffmpeg", "-y", "-f", "lavfi", "-i", "anoisesrc=d=0.05:c=pink:a=0.25", "-af", "highpass=f=1500,afade=t=out:st=0.01:d=0.04,aformat=channel_layouts=stereo:sample_rates=44100", f"{work}/key.wav")
    M.tone(f"{work}/think.wav", 900, .04, .12)
    segs = []
    for n, ((h, a, secs, pop), png) in enumerate(zip(sc, pngs)):
        if a.startswith("@"): audio = f"{work}/{a[1:]}.wav"
        else:
            audio = f"{work}/a{n}.mp3"
            if not M.tts(a, audio): audio = audio[:-4] + ".wav"; M.silence(audio, max(1.0, len(a) * .06))
            if n == 0: audio = M.intro(audio, work)
            secs = M.dur(audio) + (1.4 if n == len(sc) - 1 else .25)
        seg = f"{work}/v{n:02d}.mp4"; M.segment(png, audio, secs, seg, pop); segs.append(seg)
    with open(f"{work}/l.txt", "w") as fh: fh.writelines(f"file '{s}'\n" for s in segs)
    M.sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/l.txt", "-c", "copy", "-movflags", "+faststart", salida)
    json.dump({"preguntas": Q, "todas": Q[2]["todas"]}, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    print("listo:", salida, round(M.dur(salida), 1), "s ·", [q["sol"] for q in Q], "· comentario:", " / ".join(Q[2]["todas"]))

if __name__ == "__main__": main()
