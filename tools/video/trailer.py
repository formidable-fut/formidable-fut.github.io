#!/usr/bin/env python3
"""Tráiler en 3D «Este es Paco». Uso: python3 trailer.py guion.json voces salida.mp4 [--fotos 0,1,2]   (necesita three.module.min.js: npm i three)"""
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

def monta_paco(guion, voces):
    G = json.load(open(guion, encoding="utf8")); T = json.load(open(f"{voces}/tiempos.json")); V, M = {}, {}
    for k, _, _ in G["lineas"]: V[k], M[k] = A.limpia(A.carga(f"{voces}/{k}.mp3"), .2)
    D = {k: len(v) / SR for k, v in V.items()}; voz, son, txt, tag, E = [], [], [], [], {}
    def di(k, t): voz.append((t, k)); return t + D[k]
    def s(t, *q): [son.append((max(0, t), x)) for x in q]
    def w(k, i, t): return t + M[k](T[k][i][1] + .11)
    def rot(k, t, fin, lineas, **o):
        """lineas: listas de (texto, índice de palabra en la voz, dorado)"""
        txt.append(dict(t=t - .02, fin=fin, l=[[(x, w(k, i, t) - .04, g) for x, i, g in l] for l in lineas], **o))
    t = .12; h = t + D["a1"] + .22; rot("a1", t, w("a1", 3, t) - .03, [[("Este", 0, 0), ("es", 1, 0)], [("Paco", 2, 1)]]); rot("a1", t, h, [[("Dice", 3, 0), ("que", 4, 0), ("lo sabe", 5, 0)], [("todo", 7, 1), ("de", 8, 1), ("fútbol", 9, 1)]]); txt[-1]["t"] = w("a1", 3, t) - .03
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
    E["g1"] = t; E["pa"] = w("g1", 4, t); s(E["pa"], "pop"); rot("g1", t, t + D["g1"] + .22, [[("Todos tenemos", 0, 0)], [("un", 2, 0), ("Paco", 3, 1)], [("Pásaselo", 4, 1)]]); t = di("g1", t) + .24
    E["g2"] = t; rot("g2", t, t + D["g2"] + .1, [[("¡Que yo", 1, 0)], [("sí que sé!", 3, 1)]]); t = di("g2", t); E["hit3"] = t + .06; s(t - .3, "vuela"); s(t + .06, "pam"); s(t + .12, "pam"); s(t + .2, "pam"); s(t + .25, "publico"); t += .72
    E["h1x"] = t; s(t, "caida", "gana"); r = t + .16; E["gra"] = w("h1", 3, r); t = di("h1", r) + .75; dur = round(t * FPS) / FPS
    hits = [E["h1"], E["hit2"], E["hr"], E["hit3"], E["h1x"]]; n = int(dur * SR); v = np.zeros(n + SR); e = np.zeros(n + SR)
    for t0, k in voz: i = int(t0 * SR); v[i:i+len(V[k])] += V[k]
    for t0, q in son: x = SON[q](); i = int(t0 * SR); x = x[:len(e) - i]; e[i:i+len(x)] += x
    b = np.concatenate([musica(dur, [(E["h1"], E["b1"] + .32), (E["pp"], E["mb"]), (E["g2"] - .05, E["h1x"])], 0), np.zeros(SR)])
    k = SR // 5; ea = np.convolve(np.abs(v), np.ones(k) / k, "same"); b *= 1 - .62 * np.clip(ea / .04, 0, 1)
    y = np.tanh((v * 1.55 + e * .75 + b * .42)[:n] * 1.05)
    return dict(g='paco', ui=['home','diario','con0','pele_a','pele_b','mba_a','mba_b','online'], shake=[E['b1'] + .32], dur=dur, ev=E, hits=hits, txt=txt, tag=tag), y

class Pista:
    """Lo común de un episodio: voz, sonidos y textos que salen palabra a palabra."""
    def __init__(s, guion, voces):
        G = json.load(open(guion, encoding="utf8")); s.T = json.load(open(f"{voces}/tiempos.json")); s.V, s.M, s.voz, s.son, s.txt = {}, {}, [], [], []
        for k, _, _ in G["lineas"]: s.V[k], s.M[k] = A.limpia(A.carga(f"{voces}/{k}.mp3"), .2)
        s.D = {k: len(v) / SR for k, v in s.V.items()}
    def di(s, k, t): s.voz.append((t, k)); return t + s.D[k]
    def f(s, t, *q): [s.son.append((max(0, t), x)) for x in q]
    def w(s, k, i, t): return t + s.M[k](s.T[k][i][1] + .11)
    def cap(s, k, t, fin, texto, desde=0, n=None, **o):
        """texto con | para saltar de línea, *dorado* y _ para unir palabras; cada trozo se ata a una palabra de la voz, en orden"""
        i, L = desde, []
        for l in texto.split("|"):
            F = []
            for x in l.split():
                j = min(i, len(s.T[k]) - 1); F.append((x.replace("*", "").replace("_", " "), s.w(k, j, t) - .04, int("*" in x))); i += 1 + x.count("_")
            L.append(F)
        s.txt.append(dict(t=(t if desde == 0 else s.w(k, desde, t)) - .03, fin=fin, l=L, **o))
    def mezcla(s, dur, cortes):
        n = int(dur * SR); v = np.zeros(n + 2 * SR); e = np.zeros(n + 2 * SR)
        for t0, k in s.voz: i = int(t0 * SR); v[i:i+len(s.V[k])] += s.V[k]
        for t0, q in s.son: x = SON[q](); i = int(t0 * SR); x = x[:len(e) - i]; e[i:i+len(x)] += x
        b = np.concatenate([musica(dur, cortes, 0), np.zeros(2 * SR)]); k = SR // 5; ea = np.convolve(np.abs(v), np.ones(k) / k, "same"); m = min(len(b), len(v)); b = b[:m] * (1 - .62 * np.clip(ea[:m] / .04, 0, 1))
        return np.tanh((v[:m] * 1.55 + e[:m] * .75 + b * .42)[:n] * 1.05)
    def cierre(s, t, E):
        E["h1x"] = t; s.f(t, "caida", "gana"); r = t + .16; E["gra"] = s.w("h1", 2, r); return s.di("h1", r) + .75

SON["silbato"] = lambda: (lambda n: .16 * np.sin(2 * np.pi * (2350 * np.arange(n) / SR) + 5 * np.sin(2 * np.pi * 32 * np.arange(n) / SR)) * np.minimum(np.arange(n) / (SR * .01), 1) * np.minimum((n - np.arange(n)) / (SR * .04), 1))(int(SR * .42))
for i in range(6): SON[f"tic{i}"] = (lambda i: lambda: tono(700 + 90 * i, 700 + 90 * i, .07, 42, .16))(i)
SON["patada"] = lambda: suma((0, tono(140, 60, .16, 18, .6, .3)), (0, ruido(.05, 50, .2)))
SON["uuh"] = lambda: (lambda x: x * np.sin(np.linspace(0, np.pi, len(x))))(ruido(.9, .5, .05, False) + tono(260, 170, .9, .6, .05, .5))
SON["lejos"] = lambda: tono(1300, 260, .95, 1.6, .10, .2)
SON["brilla"] = lambda: suma((0, tono(2100, 2100, .35, 9, .10)), (.07, tono(2800, 2800, .4, 8, .09)))

def monta_abuela(guion, voces):
    p = Pista(guion, voces); E, hits, sh, cor = {}, [], [], []; t = .1
    p.cap("a1", t, t + p.w("a1", 4, 0), "Paco contra|*mi* *abuela*"); p.txt[0]["t"] = 0; p.txt[0]["l"][0] = [(x, -1, g) for x, _, g in p.txt[0]["l"][0]]
    p.cap("a1", t, t + p.D["a1"] + .12, "A tres|*rondas*", 4); t = p.di("a1", t) + .16; E["a2"] = t; p.cap("a2", t, t + p.D["a2"] + .1, "¡Esto está|*chupado!*"); t = p.di("a2", t) + .2; E["b1"] = t
    E["R"] = []; E["dur_g"] = []; T_ = [("b1", "b2", "b3", "Primera|¿De_quién_es?", .75), ("c1", "c2", "c3", "Segunda|*¿Quién_es?*", 1.35), ("d1", "d2", "d3", "La última|*todos_la_saben*", .95)]
    for i, (a, b, c, x, piensa) in enumerate(T_):
        e = {"q0": t}; p.f(t, "sale"); f = p.di(a, t + .08); ti = f + piensa
        if i == 0: p.cap(a, t + .08, ti, "Primera", 0, up=1); p.txt[-1]["fin"] = p.w(a, 1, t + .08) - .03; p.cap(a, t + .08, ti, "¿De quién es|*esta* *carrera?*", 1, up=1)
        if i == 1: p.cap(a, t + .08, p.w(a, 1, t + .08) - .03, "Segunda", 0, up=1); p.cap(a, t + .08, ti, "Esta|es *tuya*", 1, up=1)
        if i == 2: p.cap(a, t + .08, ti, "La última la sabe|*todo_el_mundo*", 0, up=1, sm=1)
        n = int(piensa / .4); [p.f(ti - .4 * (j + 1), "tecla") for j in range(n)]
        t = ti; e["p0"] = t; p.f(t, "pop"); f = p.di(b, t + .06); e["duda"] = t
        if i < 2: p.cap(b, t + .06, f + .25, "*¡Cristiano!*", 0, low=1, big2=1)
        else: m = p.w(b, 5, t + .06); e["duda"] = m; p.cap(b, t + .06, m, "No, no|esta es *trampa*", 0, low=1); p.cap(b, t + .06, f + .25, "*¡Messi!*", 5, low=1, big=1); p.f(m, "pop")
        t = f + .22; e["x0"] = t; p.f(t, "mal"); t += .72; e["g0"] = t; f = p.di(c, t + .06); E["dur_g"].append(f - t + .75)
        cap = [("*Beckham*", "Qué guapo|*era*", 1), ("*Iniesta*", "Alma de|*cántaro*", 1), ("*Cristiano*|hijo", "*Cristiano*", 2)][i]
        p.cap(c, t + .06, p.w(c, cap[2], t + .06) - .03, cap[0], 0); p.cap(c, t + .06, f + .1, cap[1], cap[2]); p.f(f + .13, "gana"); t = f + .75
        e["k0"] = t; p.f(t + .42, "patada"); p.f(t + .66, "publico", *(["pam"] if i else [])); p.f(t + .62, "bien2") if 0 else None
        if i: hits.append(t + .66); p.f(t + 1.1, "mareo")
        else: sh.append(t + .66)
        t += [1.3, 1.35, 1.6][i]; e["fin"] = t; E["R"].append(e)
    E["e1"] = t; p.f(t, "publico"); p.cap("e1", t + .08, t + 1.6, "*Tres* a *cero*", 0, up=1); t = p.di("e1", t + .08) + .55
    E["e2"] = t; cor.append((t, t + p.D["e2"] + .3)); p.cap("e2", t + .1, t + p.D["e2"] + .35, "¿Te hago un|*bocadillo?*"); t = p.di("e2", t + .1) + .4; p.f(t - .32, "risa")
    E["f1"] = t; m = p.w("f1", 2, t + .05); p.cap("f1", t + .05, m - .03, "¿Y *tú?*"); p.cap("f1", t + .05, t + p.D["f1"] + .3, "¿Le ganarías|a *mi* *abuela?*", 2); t = p.di("f1", t + .05) + .32
    hits.append(t); dur = round(p.cierre(t, E) * FPS) / FPS
    ui = [f"ab_{i}{k}" for i in range(3) for k in ("q", "r_b", "g_b")] + ["ab_fin"]
    return dict(g="abuela", ui=ui, shake=sh, dur=dur, ev=E, hits=hits, txt=p.txt, tag=[]), p.mezcla(dur, cor)

def monta_var(guion, voces):
    p = Pista(guion, voces); E = {}; t = .06
    p.cap("a1", t, t + p.D["a1"] + .15, "¡Henry ganó|el *Balón*|*de* *Oro!*"); p.txt[0]["t"] = 0; p.txt[0]["l"][0] = [(x, -1, g) for x, _, g in p.txt[0]["l"][0]]; t = p.di("a1", t) + .2
    E["a2"] = t; p.f(t, "uuh"); p.cap("a2", t + .12, t + p.D["a2"] + .25, "Uy|Esto hay que|*mirarlo*"); t = p.di("a2", t + .12) + .18
    E["b1"] = t; p.f(t, "silbato"); p.cap("b1", t + .3, t + p.D["b1"] + .62, "*¡Al* *VAR!*", 0, big=1); t = p.di("b1", t + .3) + .32
    E["c1"] = t; p.f(t, "sale"); f = p.di("c1", t + .1); r = f + 2.1; [p.f(r - .5 * (j + 1), f"tic{4 - j}") for j in range(4)]
    E["r"] = r; p.f(r, "gana", "publico"); t = p.di("c2", r + .08) + .4
    E["d1"] = t; p.cap("d1", t + .04, t + p.D["d1"] + .18, "¡Pero si quedó|*segundo!*"); t = p.di("d1", t + .04) + .2
    E["d2"] = t; p.cap("d2", t + .05, t + p.D["d2"] + .2, "Segundo|no es *primero*|Paco"); t = p.di("d2", t + .05) + .24
    E["e1"] = t; p.f(t, "silbato"); p.cap("e1", t + .4, t + p.D["e1"] + .6, "A la *calle*"); t = p.di("e1", t + .4) + .2; E["pat"] = t; p.f(t, "pam", "lejos", "publico"); p.f(t + 1.0, "brilla"); t += 1.32
    E["f1"] = t; m = p.w("f1", 6, t + .05); E["pa"] = m; p.cap("f1", t + .05, m - .03, "¿Tu amigo|también se|*inventa* *cosas?*"); p.cap("f1", t + .05, t + p.D["f1"] + .3, "Mándale|*el* *VAR*", 6); p.f(m, "pop"); t = p.di("f1", t + .05) + .32
    dur = round(p.cierre(t, E) * FPS) / FPS
    return dict(g="var", ui=["ab_v0", "ab_v1"], shake=[E["b1"]], dur=dur, ev=E, hits=[E["pat"], E["h1x"]], txt=p.txt, tag=[]), p.mezcla(dur, [(E["b1"], E["c1"]), (E["r"] - .1, E["r"]), (E["pat"], E["f1"])])

def monta(guion, voces): return (monta_abuela if "abuela" in guion else monta_var if "var" in guion else monta_paco)(guion, voces)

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
    guion, voces, sal = sys.argv[1:4]; d, y = monta(guion, voces); base = sal[:-4]; print("duración", d["dur"], json.dumps(d["ev"], default=lambda v: round(float(v), 2)) if 0 else {k: (round(float(v), 2) if not isinstance(v, list) else [{a: round(float(b), 1) for a, b in x.items()} if isinstance(x, dict) else round(float(x), 2) for x in v]) for k, v in d["ev"].items()})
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
