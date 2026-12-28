#!/usr/bin/env python3
"""Tráiler en 3D «Este es Rubén». Uso: python3 trailer.py guion.json voces salida.mp4 [--fotos 0,1,2]   (necesita three.module.min.js: npm i three)"""
import json, os, sys, subprocess, time, numpy as np, amigo as A
from amigo import SR, FPS, SON, tono, ruido, suma
from concurrent.futures import ProcessPoolExecutor
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(AQUI + "/../.."); THREE = os.environ.get("THREE", "/home/claude/trailer/node_modules/three/build/three.module.min.js")
SON["pam"] = lambda: suma((0, tono(170, 48, .34, 9, .75, .4)), (0, ruido(.10, 30, .30)), (.0, ruido(.2, 16, .22, False)), (.05, tono(900, 380, .25, 12, .10)))
SON["vuela"] = lambda: (lambda x: x * np.linspace(0, 1, len(x)) ** 2)(ruido(.36, 1.5, .16, False) + tono(300, 900, .36, 1.5, .05))
SON["mareo"] = lambda: suma(*[(i * .11, tono(1500 + 260 * (i % 3), 1650 + 260 * (i % 3), .16, 14, .07)) for i in range(7)])
SON["caida"] = lambda: suma((0, tono(120, 36, .55, 7, .85, .3)), (0, ruido(.22, 16, .22, False)))
SON["mal"] = lambda: suma((0, tono(196, 185, .22, 5, .20, .7)), (.20, tono(147, 138, .34, 6, .22, .7)))
SON["cubos"] = lambda: suma(*[(.03 * i + .02 * (i % 3), tono(240 + 70 * (i % 5), 160 + 40 * (i % 4), .09, 26, .15, .4)) for i in range(18)])
SON["publico"] = lambda: (lambda n: .10 * np.convolve(A.RNG.standard_normal(n), np.ones(28) / 28, "same") * 5 * np.minimum(np.arange(n) / (SR * .15), 1) * np.exp(-np.arange(n) / SR * 1.7))(int(SR * 1.9))
SON["risa"] = lambda: suma(*[(i * .13, tono(330 - i * 14, 262 - i * 12, .11, 16, .14, .6)) for i in range(5)])
SON["pop"] = lambda: tono(480, 960, .10, 26, .20)

def musica(dur, cortes, fuerte):
    """Charanga electrónica a 128: bombo, palmas, bajo que salta y metales cortos. Calla en los `cortes`."""
    b = 60 / 128; y = np.zeros(int((dur + 2) * SR)); r = [55, 55, 73.42, 82.41]
    def pon(t, x): i = int(t * SR); y[i:i+len(x)] += x[:max(0, len(y) - i)]
    def metal(f, s, g): n = int(s * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * k * t + .2 * k) / k for k in (1, 2, 3, 4, 5)); return g * x * np.minimum(t / .012, 1) * np.exp(-t * 7)
    bombo, palma, hh = tono(150, 42, .26, 12, .85), ruido(.13, 26, .13), ruido(.035, 95, .05)
    for k in range(int(dur / (b / 2)) + 1):
        t = k * b / 2; c = (k // 8) % 4; q = k % 8; f = r[c]
        if q % 2 == 0: pon(t, bombo)
        else: pon(t, hh)
        if q in (2, 6): pon(t, palma)
        pon(t, tono(f * (2 if q % 2 else 1), f * (2 if q % 2 else 1), .19, 9, .40, .5))
        if q in (0, 3, 6): [pon(t, metal(f * m, .24, .036)) for m in (4, 5.04 if c < 2 else 5.0, 6)]
        mel = [8, 0, 10, 8, 12, 0, 10, 0][q]
        if mel and c % 2: pon(t, tono(f * mel, f * mel, .14, 14, .055, .35))
    y = y[:int(dur * SR)]; g = np.ones(len(y)); f = int(.03 * SR)
    for a, z in cortes: i, j = int(a * SR), int(z * SR); g[i:j] = 0; g[max(0, i-f):i] *= np.linspace(1, 0, i - max(0, i-f))
    return y * g

def monta(guion, voces):
    G = json.load(open(guion, encoding="utf8")); T = json.load(open(f"{voces}/tiempos.json")); V, M = {}, {}
    for k, _, _ in G["lineas"]: V[k], M[k] = A.limpia(A.carga(f"{voces}/{k}.mp3"), .2)
    D = {k: len(v) / SR for k, v in V.items()}; voz, son, txt, tag, E = [], [], [], [], {}
    def di(k, t): voz.append((t, k)); return t + D[k]
    def s(t, *q): [son.append((max(0, t), x)) for x in q]
    def w(k, i, t): return t + M[k](T[k][i][1] + .11)
    def rot(k, t, fin, lineas, **o):
        """lineas: listas de (texto, índice de palabra en la voz, dorado)"""
        txt.append(dict(t=t - .02, fin=fin, l=[[(x, w(k, i, t) - .04, g) for x, i, g in l] for l in lineas], **o))
    t = .12; h = t + D["a1"] + .22; rot("a1", t, w("a1", 3, t) - .03, [[("Este", 0, 0), ("es", 1, 0)], [("Rubén", 2, 1)]]); rot("a1", t, h, [[("Dice", 3, 0), ("que", 4, 0), ("lo sabe", 5, 0)], [("todo", 7, 1), ("de", 8, 1), ("fútbol", 9, 1)]]); txt[-1]["t"] = w("a1", 3, t) - .03
    txt[0]["t"] = 0; txt[0]["l"][0] = [(x, -1, g) for x, _, g in txt[0]["l"][0]]
    di("a1", t); E["h1"] = h; s(h - .36, "vuela"); s(h, "pam"); s(h + .55, "mareo"); t = h + .42; rot("a2", t, t + D["a2"] + .2, [[("No", 0, 0), ("sabe", 1, 0)], [("nada", 2, 1)]]); t = di("a2", t) + .20
    E["b1"] = t; s(t, "vuela"); s(t + .32, "caida"); t += .16; rot("b1", t, t + D["b1"] + .06, [[("Con", 1, 0), ("esto", 2, 1)], [("lo vas a", 3, 0), ("demostrar", 6, 0)]], up=1, sm=1); t = di("b1", t) + .14
    E["b2"] = t; s(t, "sale"); m = w("b2", 6, t); rot("b2", t, m, [[("5", 0, 1), ("retos", 1, 0)], [("al", 4, 0), ("día", 5, 0)]], up=1); rot("b2", t, t + D["b2"] + .1, [[("Los", 6, 0), ("mismos", 7, 1)], [("para", 8, 0), ("todos", 9, 0)]], up=1); txt[-1]["t"] = m; t = di("b2", t) + .14
    E["c1"] = t; s(t, "sale"); rot("c1", t, t + D["c1"] + .55, [[("¿Uno", 0, 0), ("del", 2, 0), ("PSG", 6, 1)], [("y", 9, 0), ("del", 10, 0), ("Madrid?", 12, 1)]], up=1); t = di("c1", t) + .62
    E["pe"] = t; s(t, "pop"); rot("c3", t + .08, t + .62, [[("¡Pelé!", 0, 1)]], low=1, big=1); di("c3", t + .08); t += .66
    E["pp"] = t; s(t + .16, "mal"); t += .95; E["hp"] = t; E["hit2"] = t + .28; s(t - .05, "vuela"); s(t + .28, "pam"); s(t + .8, "mareo"); t += 1.12
    E["mb"] = t; E["go"] = w("c2", 1, t + .05) - .22; s(E["go"], "gana", "publico"); rot("c2", t + .05, t + 1.9, [[("Mbappé", 0, 1)], [("Fácil", 1, 0)]], up=1); di("c2", t + .05); t = E["go"] + 1.55
    E["d1"] = t; s(t, "cubos"); r = t + .12; E["hr"] = w("d1", 5, r) + .12; s(E["hr"] - .36, "vuela"); s(E["hr"], "pam", "cubos"); rot("d1", r, r + D["d1"] + .5, [[("Si", 0, 0), ("fallas", 1, 0)], [("adiós", 2, 1), ("racha", 5, 1)]]); t = di("d1", r) + .52
    E["e1"] = t; s(t, "sale"); m = w("e1", 2, t); E["gr"] = w("e1", 11, t); rot("e1", t, m, [[("¿Con", 0, 0), ("amigos?", 1, 1)]], up=1); rot("e1", t, t + D["e1"] + .1, [[("Creas", 2, 0), ("una", 3, 0), ("sala", 4, 1)], [("y pasas", 6, 0), ("el", 7, 0), ("enlace", 8, 1)]], up=1); txt[-1]["t"] = m; s(E["gr"] - .75, "entra"); t = di("e1", t) + .14
    E["e2"] = t; [s(t + i * .09, "pop") for i in range(5)]; rot("e2", t, t + D["e2"] + .14, [[("Cada uno", 1, 0)], [("desde", 3, 0), ("su", 4, 0), ("móvil", 5, 1)]]); t = di("e2", t) + .16
    E["f1"] = t; s(t + .5, "elige"); s(t + .66, "elige"); s(t + .82, "elige"); s(t + .98, "elige"); s(t + 1.6, "mal"); s(t + .9, "publico"); s(t + 2.1, "risa"); rot("f1", t, w("f1", 5, t), [[("Y al final", 0, 0)], [("clasificación", 4, 1)]], low=1); rot("f1", t, t + D["f1"] + .2, [[("Para que", 5, 0), ("la vea", 7, 0)], [("todo", 9, 1), ("el mundo", 10, 1)]], low=1); txt[-1]["t"] = w("f1", 5, t); t = di("f1", t) + .24
    E["g1"] = t; E["pa"] = w("g1", 4, t); s(E["pa"], "pop"); rot("g1", t, t + D["g1"] + .22, [[("Todos tenemos", 0, 0)], [("un", 2, 0), ("Rubén", 3, 1)], [("Pásaselo", 4, 1)]]); t = di("g1", t) + .24
    E["g2"] = t; rot("g2", t, t + D["g2"] + .1, [[("¡Que yo", 1, 0)], [("sí que sé!", 3, 1)]]); t = di("g2", t); E["hit3"] = t + .06; s(t - .3, "vuela"); s(t + .06, "pam"); s(t + .12, "pam"); s(t + .2, "pam"); s(t + .25, "publico"); t += .72
    E["h1x"] = t; s(t, "caida", "gana"); r = t + .16; E["gra"] = w("h1", 3, r); t = di("h1", r) + .75; dur = round(t * FPS) / FPS
    hits = [E["h1"], E["hit2"], E["hr"], E["hit3"], E["h1x"]]; n = int(dur * SR); v = np.zeros(n + SR); e = np.zeros(n + SR)
    for t0, k in voz: i = int(t0 * SR); v[i:i+len(V[k])] += V[k]
    for t0, q in son: x = SON[q](); i = int(t0 * SR); x = x[:len(e) - i]; e[i:i+len(x)] += x
    b = np.concatenate([musica(dur, [(E["h1"], E["b1"] + .32), (E["pp"], E["mb"]), (E["g2"] - .05, E["h1x"])], 0), np.zeros(SR)])
    k = SR // 5; ea = np.convolve(np.abs(v), np.ones(k) / k, "same"); b *= 1 - .62 * np.clip(ea / .04, 0, 1)
    y = np.tanh((v * 1.55 + e * .75 + b * .42)[:n] * 1.05)
    return dict(dur=dur, ev=E, hits=hits, txt=txt, tag=tag), y

def graba(a):
    d, i0, i1, out, fotos, puerto = a
    from playwright.sync_api import sync_playwright
    ex = json.loads(json.dumps(d, default=float))
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = b.new_page(viewport={"width": 1080, "height": 1920}); g.set_default_timeout(120000)
        g.on("console", lambda m: m.type == "error" and print("JS", m.text)); g.on("pageerror", lambda e: print("ERR", e))
        g.goto(f"http://localhost:{puerto}/index.html"); g.wait_for_function("window.listo"); g.evaluate("d=>inicia(d)", ex)
        if fotos:
            for t in fotos: g.evaluate("t=>{pon(t)}", t); g.screenshot(path=f"{out}_{t:05.2f}.png")
        else:
            tmp = out[:-4] + ".tmp.mp4"; ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-threads", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", tmp], stdin=subprocess.PIPE)
            for i in range(i0, i1): g.evaluate("t=>{pon(t)}", i / FPS); ff.stdin.write(g.screenshot(type="jpeg", quality=92))
            ff.stdin.close(); assert ff.wait() == 0; os.replace(tmp, out)
        b.close()
    return out

if __name__ == "__main__":
    guion, voces, sal = sys.argv[1:4]; d, y = monta(guion, voces); base = sal[:-4]; print("duración", d["dur"], {k: round(float(v), 2) for k, v in d["ev"].items()})
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=9", "-ar", "48000", base + ".wav"], input=y.astype(np.float32).tobytes(), check=True)
    web = "/tmp/trailer_web"; subprocess.run(f"rm -rf {web}; cp -r {AQUI}/trailer {web}; cp -r {RAIZ}/fonts {web}/fonts; cp {THREE} {web}/", shell=True, check=True)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", "8131"], cwd=web, stdout=-3, stderr=-3); time.sleep(1)
    try:
        if "--fotos" in sys.argv: t0 = time.time(); F = [float(x) for x in sys.argv[sys.argv.index("--fotos") + 1].split(",")]; graba((d, 0, 0, base, F, 8131)); print("s/foto", (time.time() - t0) / len(F))
        else:
            n = round(d["dur"] * FPS); m = 90; tr = [(d, i, min(n, i + m), f"{base}_{i // m:02d}.mp4", None, 8131) for i in range(0, n, m)]
            tr = [x for x in tr if not os.path.exists(x[3])]
            with ProcessPoolExecutor(2) as ex: [print(x, flush=True) for x in ex.map(graba, tr)]
            open(base + ".txt", "w").write("".join(f"file '{base}_{i // m:02d}.mp4'\n" for i in range(0, n, m)))
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", base + ".txt", "-i", base + ".wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sal], check=True); print(sal)
    finally: srv.kill()
