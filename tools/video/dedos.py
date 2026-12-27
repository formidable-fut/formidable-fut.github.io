#!/usr/bin/env python3
"""Vídeo «Cinco dedos»: la voz le habla a quien mira. Cinco minijuegos de la web; cada fallo, baja un dedo.
Uso: python3 dedos.py guion.json carpeta_voces salida.mp4 [--fotos 0,1.2,3]"""
import json, numpy as np, amigo as A
from amigo import SR, FPS, SON, tono, ruido, suma
SON["pasa"] = lambda: suma((0, ruido(.22, 14, .06)), (.02, tono(260, 620, .16, 16, .10)))
SON["bien"] = lambda: suma((0, tono(659.25, 659.25, .5, 8, .16, .25)), (.09, tono(987.77, 987.77, .7, 6, .16, .25)))
SON["dedo"] = lambda: suma((0, tono(420, 170, .22, 13, .26, .3)), (0, ruido(.05, 60, .05, False)))
SON["letra"] = lambda: tono(880, 880, .06, 45, .07)
for i in range(6): SON[f"tic{i}"] = (lambda i: lambda: tono(700 + 90 * i, 700 + 90 * i, .07, 42, .16))(i)

def monta(guion, voces):
    G = json.load(open(guion, encoding="utf8")); T = json.load(open(f"{voces}/tiempos.json")); V, M = {}, {}
    pausas = {"h2": .22, "a2": .24, "b2": .24, "c2": .24, "f4": .30, "f1": .22, "f3": .24}
    for k, _, _ in G["lineas"]: V[k], M[k] = A.limpia(A.carga(f"{voces}/{k}.mp3"), pausas.get(k, .24))
    D = {k: len(v) / SR for k, v in V.items()}; voz, son, ev, ron = [], [], {}, []
    def di(k, t): voz.append((t, k)); return t + D[k]
    def s(t, q): son.append((max(0, t), q))
    def w(k, i, t): return t + M[k](T[k][i][1] + .11)     # momento en que se oye la palabra i de la línea k
    def busca(k, p): return next(i for i, x in enumerate(T[k]) if x[0].lower().startswith(p))
    t = .05; ev["h1"] = t; s(0, "bien"); t = di("h1", t) + .22; ev["h2"] = t; ev["demo"] = w("h2", busca("h2", "cada"), t) + .25; s(ev["demo"], "dedo"); t = di("h2", t) + .22
    def ronda(id, q, tiempo, a, baja=None, antes=0.):
        nonlocal t
        R = dict(id=id, t=t); s(t, "pasa"); f = di(q, t + .10)
        R["c0"] = f - antes; R["c1"] = f + tiempo
        n = int(np.ceil(tiempo - .05))
        for i in range(n): s(R["c1"] - (n - i), f"tic{5 - (n - 1 - i) if n - 1 - i < 6 else 0}")
        r = R["c1"] + .12; R["r"] = r; return R, r
    def cierra(R, a, r, baja, son_="bien"):
        nonlocal t
        s(r, son_); f = di(a, r + .06); R["baja"] = baja; s(baja, "dedo"); t = f + .24; ron.append(R)
    R, r = ronda("mm", "a1", 1.9, "a2"); cierra(R, "a2", r, w("a2", busca("a2", "baja"), r + .06))
    R, r = ronda("conexion", "b1", 2.9, "b2"); R["sol"] = [w("b2", i, r + .06) for i in range(3)]; cierra(R, "b2", r, w("b2", busca("b2", "otro"), r + .06))
    R, r = ronda("impostor", "c1", 3.4, "c2"); z = r + .06; R["trampa"] = w("c2", busca("c2", "owen"), z); R["gano"] = w("c2", busca("c2", "pues"), z); R["r2"] = w("c2", busca("c2", "henry"), z)
    s(R["gano"] + .15, "fuera"); s(R["r2"], "bien"); cierra(R, "c2", r, R["r2"] + .45, "elige")
    R, r = ronda("trayectoria", "d1", 3.5, "d2"); cierra(R, "d2", r, w("d2", busca("d2", "la"), r + .06) + .25)
    R, r = ronda("oculto", "e1", 3.6, "e2"); L = 17; orden = [3, 12, 8, 1, 15, 6, 10, 4, 14, 0, 9, 16, 2, 11, 5, 13, 7]; ini = R["c0"] - 1.3
    R["let"] = [0.] * L
    for k, i in enumerate(orden): R["let"][i] = ini + (r - ini) * ((k + 1) / L) ** .9; s(R["let"][i], "letra")
    cierra(R, "e2", r, w("e2", busca("e2", "te"), r + .06) + .25)
    ev["f"] = t; s(t, "pasa"); t = di("f1", t + .08) + .30; ev["f2"] = t; s(t, "gana"); t = di("f2", t + .04) + .30
    ev["f3"] = t; ev["web"] = w("f3", busca("f3", "te"), t); t = di("f3", t) + .30
    ev["f4"] = t; s(t, "entra"); t = di("f4", t) + .55; dur = round(t * FPS) / FPS
    n = int(dur * SR); v = np.zeros(n + SR); e = np.zeros(n + SR)
    for t0, k in voz: i = int(t0 * SR); v[i:i+len(V[k])] += V[k]
    for t0, q in son: x = SON[q](); i = int(t0 * SR); x = x[:len(e) - i]; e[i:i+len(x)] += x
    b = np.concatenate([A.base(dur, [(R["r"] - .14, R["r"] + .02) for R in ron]), np.zeros(SR)])
    k = SR // 5; ea = np.convolve(np.abs(v), np.ones(k) / k, "same"); b *= 1 - .55 * np.clip(ea / .04, 0, 1)
    y = np.tanh((v * 1.5 + e * .8 + b * .42)[:n] * 1.05)
    return dict(html="dedos.html", dur=dur, ev=ev, ron=ron), y
if __name__ == "__main__": A.corre(monta)
