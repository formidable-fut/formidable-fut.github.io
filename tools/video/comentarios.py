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

def pantalla(i, q, texto="", caret=True, ok=False):
    inp = f'<div class="inp" style="--b:{"#4fd27a" if ok else "#28292d"}">' + (esc(texto) if texto else '<span class="ph">Escribe un jugador…</span>') + ('<i></i>' if caret and not ok else "") + ('<b>✓</b>' if ok else "") + "</div>"
    return f'<style>body{{--g:{GCOL[q["t"]]}}}</style><div class="f">{LOGO}<div class="mid"><div class="k">Ronda {i}/3 · {esc(q["titulo"])}</div><div class="card">{card(q)}</div>{inp}</div></div>'

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"comentarios-{fecha}.mp4"
    M.elegir_voz(fecha, 5); Q = partida(fecha)
    R = random.Random("coment-voz-" + fecha)
    sc = []  # (html, voz | @sonido, segundos, pop)
    for i, q in enumerate(Q[:2], 1):
        sc.append((pantalla(i, q), q["voz"], None, .05))
        n = q["sol"]
        for k in (len(n) // 3, 2 * len(n) // 3, len(n)): sc.append((pantalla(i, q, n[:k]), "@tick", .22, 0))
        sc.append((pantalla(i, q, n, ok=True), R.choice(["¡Fácil!", "¡Esta sí!", "¡Venga, otra!"]) if i == 1 else R.choice(["¡Dentro!", "¡Esa también!", "¡Bien!"]), None, .03))
    sc[0] = (sc[0][0].replace(LOGO, '<div class="hk">3 rondas. <em>La 3ª no la saco…</em></div>', 1),) + sc[0][1:]  # gancho
    q = Q[2]
    sc.append((pantalla(3, q), q["voz"], None, .05))
    sc.append((pantalla(3, q, "Mmm…"), "Uf... Esta no la sé.", None, 0))
    fin = pantalla(3, q).replace(LOGO, '<div class="hk">¿La sabes? <em>Ponla en comentarios 👇</em></div>', 1)
    sc.append((fin, "¿Me ayudáis? Ponedla en los comentarios.", None, .06))
    M.CSS = CSS
    work = tempfile.mkdtemp(); pngs = asyncio.run(M.render([h for h, *_ in sc], work))
    M.tone(f"{work}/tick.wav", 1800, .05, .25)
    segs = []
    for n, ((h, a, secs, pop), png) in enumerate(zip(sc, pngs)):
        if a.startswith("@"): audio = f"{work}/{a[1:]}.wav"
        else:
            audio = f"{work}/a{n}.mp3"
            if not M.tts(a, audio): audio = audio[:-4] + ".wav"; M.silence(audio, max(1.0, len(a) * .06))
            secs = M.dur(audio) + (1.2 if n == len(sc) - 1 else .2)
        seg = f"{work}/v{n:02d}.mp4"; M.segment(png, audio, secs, seg, pop); segs.append(seg)
    with open(f"{work}/l.txt", "w") as fh: fh.writelines(f"file '{s}'\n" for s in segs)
    M.sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/l.txt", "-c", "copy", "-movflags", "+faststart", salida)
    json.dump({"preguntas": Q, "todas": Q[2]["todas"]}, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    print("listo:", salida, round(M.dur(salida), 1), "s ·", [q["sol"] for q in Q], "· comentario:", " / ".join(Q[2]["todas"]))

if __name__ == "__main__": main()
