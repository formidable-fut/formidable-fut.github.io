#!/usr/bin/env python3
"""Formato 2 «ponlo en comentarios»: una pregunta difícil, sin solución en el vídeo (va en el comentario fijado).
Corto (~12 s) para que se repita en bucle. Uso: python3 tools/video/comentarios.py [AAAA-MM-DD] [salida.mp4]"""
import os, sys, json, random, asyncio, tempfile, datetime
sys.path.insert(0, os.path.dirname(__file__))
import make as M
from make import esc, GCOL, pv, P, C, BYN, cname, card, gold, scene_q, LOGO

def pregunta(fecha):
    R = random.Random("coment-" + fecha); dia = datetime.date.fromisoformat(fecha).toordinal()
    big = sorted(C, key=lambda k: -sum(1 for p in P if k in p["c"]))[:40]
    if dia % 2 == 0:  # Conexión con pocas respuestas: genera debate en comentarios
        while True:
            a, b = R.sample(big, 2)
            com = sorted([p for p in P if a in p["c"] and b in p["c"]], key=lambda p: -pv(p))
            if 1 <= len(com) <= 4 and pv(com[0]) >= 80: break
        return {"t": "conexion", "titulo": "Conexión", "a": a, "b": b, "sol": com[0]["n"], "todas": [p["n"] for p in com],
                "voz": f"Te reto. Un jugador que haya jugado en el {cname(a)} y en el {cname(b)}."}
    p = R.choice([p for p in P if len(p.get("tr", [])) >= 5 and 78 <= pv(p) <= 92])
    return {"t": "trayectoria", "titulo": "Trayectoria", "tr": M.carrera(p), "sol": p["n"], "todas": [p["n"]],
            "voz": "Te reto. ¿De quién es esta carrera?"}

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"comentarios-{fecha}.mp4"
    M.elegir_voz(fecha, 5); q = pregunta(fecha)
    base = scene_q(1, q).replace(LOGO, '<div class="hk">Casi nadie <em>la sabe</em></div>', 1).replace("1/3 · ", "")
    sc = [(base, q["voz"], None, .06)]
    for n in (3, 2, 1): sc.append((base.replace('visibility:hidden"><b>3</b>', f'"><b>{n}</b>'), "@tick", 1.0, .012))
    fin = base.replace('<div class="hk">Casi nadie <em>la sabe</em></div>', '<div class="hk">¿Lo sabes? <em>Comenta 👇</em></div>')
    sc.append((fin, "Ponlo en comentarios. La solución, en el comentario fijado.", None, .05))
    work = tempfile.mkdtemp(); pngs = asyncio.run(M.render([h for h, *_ in sc], work))
    M.tone(f"{work}/tick.wav", 1400, .12, .5)
    segs = []
    for n, ((h, a, secs, pop), png) in enumerate(zip(sc, pngs)):
        if a.startswith("@"): audio = f"{work}/{a[1:]}.wav"
        else:
            audio = f"{work}/a{n}.mp3"
            if not M.tts(a, audio): audio = audio[:-4] + ".wav"; M.silence(audio, max(1.4, len(a) * .06))
            secs = M.dur(audio) + (.9 if n else .1)
        seg = f"{work}/v{n:02d}.mp4"; M.segment(png, audio, secs, seg, pop); segs.append(seg)
    with open(f"{work}/l.txt", "w") as fh: fh.writelines(f"file '{s}'\n" for s in segs)
    M.sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/l.txt", "-c", "copy", "-movflags", "+faststart", salida)
    json.dump(q, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    print("listo:", salida, round(M.dur(salida), 1), "s · solución:", " / ".join(q["todas"]))

if __name__ == "__main__": main()
