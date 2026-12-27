#!/usr/bin/env python3
"""Vídeo «El amigo que lo sabe todo»: un chat de grupo con una pregunta de cuatro opciones que caen una a una.
Uso: python3 amigo.py guion.json carpeta_voces salida.mp4 [--fotos 0,1.2,3]   (las voces salen de hablar.py)"""
import json, sys, os, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
AQUI = os.path.dirname(os.path.abspath(__file__)); W, H, FPS, SR = 1080, 1920, 30, 48000
RNG = np.random.default_rng(7)

# ---------- voz: sin silencios de sobra, con respiración entre frases ----------
def carga(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
def limpia(x, pausa):
    """Recorta principio y final y deja las pausas internas en `pausa` s. Devuelve audio y función tiempo original → nuevo."""
    n = SR // 100; e = np.array([np.abs(x[i:i+n]).max() for i in range(0, len(x) - n, n)]); on = np.where(e > .012)[0]
    tr, a = [], on[0]
    for p, q in zip(on, on[1:]):
        if q - p > 30: tr.append((a, p)); a = q
    tr.append((a, on[-1])); out, mapa, t = [], [], 0.
    for k, (a, b) in enumerate(tr):
        i, j = max(0, a - 3) * n, min(len(x), (b + 7) * n); s = x[i:j].copy(); f = SR // 200
        s[:f] *= np.linspace(0, 1, f); s[-4*f:] *= np.linspace(1, 0, 4*f)
        if k: out.append(np.zeros(int(pausa * SR))); t += pausa
        mapa.append((i / SR, j / SR, t)); out.append(s); t += len(s) / SR
    y = np.concatenate(out); y *= .11 / max(1e-6, np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)))
    def m(q):
        for a, b, z in mapa:
            if q < a: return z
            if q <= b: return z + q - a
        return t
    return np.clip(y, -.9, .9), m

# ---------- sonidos propios ----------
def env(n, a=.004, d=8.): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t * d)
def tono(f0, f1, s, d=9., g=.3, arm=0.):
    n = int(s * SR); f = np.geomspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return g * (np.sin(ph) + arm * np.sin(2 * ph)) * env(n, d=d)
def ruido(s, d, g, hp=True):
    x = RNG.standard_normal(int(s * SR)); x = np.diff(x, prepend=0) if hp else np.convolve(x, np.ones(60) / 60, "same") * 6
    return g * x * env(len(x), a=.001, d=d)
def suma(*c):
    n = max(int(o * SR) + len(x) for o, x in c); y = np.zeros(n)
    for o, x in c: i = int(o * SR); y[i:i+len(x)] += x
    return y
SON = {
    "entra": lambda: suma((0, tono(520, 880, .14, 22, .20)), (.05, tono(1050, 1180, .16, 24, .10))),
    "sale": lambda: suma((0, tono(330, 700, .12, 20, .18)), (0, ruido(.05, 60, .02))),
    "tecla": lambda: ruido(.03, 160, .035),
    "elige": lambda: suma((0, tono(740, 740, .10, 30, .14)), (.08, tono(990, 990, .18, 18, .14))),
    "fuera": lambda: suma((0, tono(210, 120, .32, 9, .30, .5)), (0, ruido(.12, 30, .10, False)), (.10, tono(160, 92, .34, 9, .24, .5))),
    "carta": lambda: suma((0, ruido(.09, 40, .05)), (.01, tono(300, 420, .09, 30, .10))),
    "gana": lambda: suma(*[(i * .075, tono(f, f, .9, 4.5, .13, .25)) for i, f in enumerate((523.25, 659.25, 783.99, 1046.5))]),
    "fin": lambda: suma(*[(i * .16, tono(f, f * .985, .5, 6, .17, .3)) for i, f in enumerate((392, 349.23, 293.66))]),
}
def base(dur, cortes):
    """Ritmo suave de fondo (palmas flojas, bajo y platillo); calla en los `cortes`."""
    bpm = 96; b = 60 / bpm; y = np.zeros(int((dur + 2) * SR))
    def pon(t, x): i = int(t * SR); y[i:i+len(x)] += x[:max(0, len(y) - i)]
    bajo = [55, 55, 65.41, 49]; k = 0
    while k * b / 2 < dur:
        t = k * b / 2; c = k // 8; q = k % 8
        if q in (0, 5): pon(t, tono(120, 46, .22, 14, .50))
        if q in (2, 6): pon(t, ruido(.10, 38, .05))
        pon(t + (.02 if k % 2 else 0), ruido(.03, 110, .022 if k % 2 else .012))
        if q in (0, 3, 6): pon(t, tono(bajo[c % 4], bajo[c % 4], .34, 6, .34, .35))
        if q in (1, 4, 7): [pon(t, tono(f * bajo[c % 4] / 55, f * bajo[c % 4] / 55, .22, 13, .030, .3)) for f in (440, 523.25, 659.25)]
        k += 1
    y = y[:int(dur * SR)]; g = np.ones(len(y)); f = int(.12 * SR)
    for a, z in cortes:
        i, j = int(a * SR), min(len(g), int(z * SR)); g[i:j] = 0; g[max(0, i-f):i] = np.minimum(g[max(0, i-f):i], np.linspace(1, 0, i - max(0, i-f)))
    return y * g

# ---------- tiempos: cada cosa que pasa en pantalla cuelga de la voz ----------
def monta(guion, voces):
    G = json.load(open(guion, encoding="utf8")); txt = {k: t for k, _, t in G["lineas"]}; T = json.load(open(f"{voces}/tiempos.json"))
    V, M = {}, {}
    pausas = {"n4": 1.55, "r1": .24, "r2": .26, "n5": .22, "n6": .34, "n7a": .30, "n9": .30, "r3": .24, "r5": .30}
    for k in txt: V[k], M[k] = limpia(carga(f"{voces}/{k}.mp3"), pausas.get(k, .3))
    D = {k: len(v) / SR for k, v in V.items()}
    voz, son, chat, tit, tab = [], [], [], [], []
    def di(k, t): voz.append((t, k)); return t + D[k]
    def pal(k, n=None): return [M[k](a + .11) for _, a, _ in T[k]]
    def s(t, q): son.append((max(0, t), q))
    def msg(t, de, x, **o): chat.append(dict(t=t, de=de, x=x, **o)); s(t, "sale" if de == "yo" else "entra") if de != "sis" else None
    def escribe(a, b, quien="Rubén"):
        chat.append(dict(t=a, fin=b, de=quien, x="", dots=1)); q = a + .08
        while q < b - .05: s(q, "tecla"); q += .085 + .075 * RNG.random()
    J = G.get("juego", {}); t = .05
    chat.append(dict(t=-1, de="Marta", x="¿Quién se viene a ver la final?")); chat.append(dict(t=-1, de="Rubén", x="Yo. Y os la explico 😎"))
    chat.append(dict(t=-1, de="Rubén", x="De fútbol no me gana nadie", clave=1))
    # gancho
    tit.append(dict(t=0, id="gancho", w=[t + q for q in pal("n1")])); t = di("n1", t) + .28
    a = t; t = di("n2", t); tablero = t + .10; tit.append(dict(t=tablero, id="preg")); s(a, "sale")
    for i in range(4): s(tablero + .10 + i * .13, "carta")
    t = tablero + .30; t = di("n3", t) + .30
    n4 = t; t = di("n4", t); dos = n4 + M["n4"](T["n4"][3][1] + .11)
    tit.append(dict(t=n4, id="tu")); escribe(n4 + 1.0, t + .30)
    crono = [n4 + .9, t + .3]
    # fallo 1
    t += .34; msg(t, "Rubén", "¡Buah, facilísimo! <b>Ronaldo</b> 😂"); r = t + .10; p = M["r1"](T["r1"][2][1] + .11)
    tab.append(dict(t=r + p, i=0, q="elige")); s(r + p, "elige"); tit.append(dict(t=t, id="preg2"))
    q = r + M["r1"](T["r1"][3][1] + .11); msg(q - .05, "Rubén", "¡Si jugó en el Madrid!"); t = di("r1", r) + .42
    msg(t, "yo", "Ya. Pero llegó <b>justo después</b> de que la ganaran"); r = t + .06; f = di("n5", r)
    tab.append(dict(t=f - .10, i=0, q="fuera")); s(f - .10, "fuera"); t = f + .45
    # fallo 2
    escribe(t - .15, t + .55); t += .58; msg(t, "Rubén", "Vale, vale. Pues <b>Buffon</b>. Seguro"); r = t + .08; p = M["r2"](T["r2"][3][1] + .11)
    tab.append(dict(t=r + p, i=1, q="elige")); s(r + p, "elige"); t = di("r2", r) + .38
    msg(t, "yo", "Buffon jugó <b>3 finales</b>"); r = t + .06; q = r + M["n6"](T["n6"][4][1] + .11); msg(q - .04, "yo", "Y perdió las tres 💀"); f = di("n6", r)
    tab.append(dict(t=f - .12, i=1, q="fuera")); s(f - .12, "fuera"); msg(f + .30, "Marta", "😂😂😂"); t = f + .75
    # fallo 3
    escribe(t - .1, t + .5); t += .53; msg(t, "Rubén", "¡Venga ya! Entonces <b>Ibra</b>. Fijo"); r = t + .08; p = M["r3"](T["r3"][3][1] + .11)
    tab.append(dict(t=r + p, i=2, q="elige")); s(r + p, "elige"); t = di("r3", r) + .42
    r = t; tit.append(dict(t=r, id="mejor")); q = r + M["n7a"](T["n7a"][4][1] + .11); msg(q - .04, "yo", "Se fue del Inter… y <b>la ganó el Inter</b>"); f = di("n7a", r) + .28
    msg(f - .04, "yo", "Se fue del Barça… y <b>la ganó el Barça</b>"); f = di("n7b", f)
    tab.append(dict(t=f - .10, i=2, q="fuera")); s(f - .10, "fuera"); msg(f + .35, "Marta", "NOOO 😭😂"); t = f + .95
    # desenlace
    calla = t - .1; tit.append(dict(t=t, id="uno")); tab.append(dict(t=t, i=3, q="foco")); t = di("n8", t) + .25
    escribe(t, t + .75); escribe(t + 1.15, t + 1.75); t += 1.78; msg(t, "Rubén", "¿Anelka?"); t = di("r4", t + .08) + .42
    tit.append(dict(t=t, id="sol")); tab.append(dict(t=t + .02, i=3, q="gana")); s(t, "gana"); r = t + .08; vuelve = t
    q = r + M["n9"](T["n9"][1][1] + .11); msg(q, "yo", "Con el Madrid, en el <b>2000</b>"); q = r + M["n9"](T["n9"][8][1] + .11); msg(q, "yo", "Y titular en la final 🏆"); t = di("n9", r) + .70
    msg(t, "sis", "Rubén ha salido del grupo"); s(t, "fin"); c2 = (t - .15, t + 1.25); msg(t + .80, "Marta", "💀💀💀"); t += 1.45
    tit.append(dict(t=t, id="manda", w=[t + q for q in pal("n11")])); t = di("n11", t) + .30
    msg(t, "yo", "", web=1); t = di("n12", t + .05) + .40
    msg(t, "sis", "Rubén ha vuelto a entrar"); s(t, "entra"); t += .55; msg(t, "Rubén", "Venga, otra 🙄"); r = t + .06
    q = r + M["r5"](T["r5"][2][1] + .11); msg(q, "Rubén", "Que estaba despistado"); t = di("r5", r) + .55
    dur = round(t * FPS) / FPS
    datos = dict(dur=dur, chat=chat, tit=tit, tab=tab, tablero=tablero, crono=crono, vuelve=vuelve, **J)
    # mezcla
    n = int(dur * SR); v = np.zeros(n + SR); e = np.zeros(n + SR)
    for t0, k in voz: i = int(t0 * SR); v[i:i+len(V[k])] += V[k]
    for t0, q in son:
        x = SON[q](); i = int(t0 * SR); x = x[:len(e) - i]; e[i:i+len(x)] += x
    b = np.concatenate([base(dur, [(calla, vuelve), c2]), np.zeros(SR)])
    k = SR // 20; ea = np.convolve(np.abs(v), np.ones(k * 4) / (k * 4), "same"); b *= 1 - .55 * np.clip(ea / .04, 0, 1)
    y = (v * 1.5 + e * .8 + b * .42)[:n]; y = np.tanh(y * 1.05)
    return datos, y

def graba(a):
    datos, i0, i1, out, fotos = a
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={"width": W, "height": H}); g.goto("file://" + AQUI + "/amigo.html")
        g.evaluate("d=>inicia(d)", datos); g.evaluate("()=>document.fonts.ready")
        if fotos:
            for t in fotos: g.evaluate("t=>pon(t)", t); g.screenshot(path=f"{out}_{t:05.2f}.png")
        else:
            tmp = out[:-4] + ".tmp.mp4"
            ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-threads", "1", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", tmp], stdin=subprocess.PIPE)
            for i in range(i0, i1): g.evaluate("t=>pon(t)", i / FPS); ff.stdin.write(g.screenshot(type="jpeg", quality=92))
            ff.stdin.close(); assert ff.wait() == 0; os.replace(tmp, out)
        b.close()
    return out

if __name__ == "__main__":
    guion, voces, sal = sys.argv[1:4]; datos, y = monta(guion, voces); base_ = sal[:-4]
    print("duración", datos["dur"]); json.dump(datos, open(base_ + ".json", "w"), ensure_ascii=False)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", base_ + ".wav"], input=y.astype(np.float32).tobytes(), check=True)
    if "--fotos" in sys.argv: graba((datos, 0, 0, base_, [float(x) for x in sys.argv[sys.argv.index("--fotos") + 1].split(",")])); sys.exit()
    if "--audio" in sys.argv: sys.exit()
    n = round(datos["dur"] * FPS); m = n // 2
    with ProcessPoolExecutor(2) as ex: L = list(ex.map(graba, [(datos, 0, m, base_ + "_1.mp4", None), (datos, m, n, base_ + "_2.mp4", None)]))
    open(base_ + ".txt", "w").write("".join(f"file '{os.path.abspath(x)}'\n" for x in L))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", base_ + ".txt", "-i", base_ + ".wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sal], check=True)
    print(sal)
