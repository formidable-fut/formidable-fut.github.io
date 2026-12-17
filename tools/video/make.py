#!/usr/bin/env python3
"""Vídeo vertical «3 preguntas» para TikTok/Reels a partir de la web.
Uso: python3 tools/video/make.py [AAAA-MM-DD] [salida.mp4]
Necesita: playwright (chromium), ffmpeg y, para la voz, edge-tts (en GitHub Actions; en local sale sin voz)."""
import json, os, re, sys, math, random, datetime, subprocess, shutil, asyncio, tempfile, base64, urllib.parse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W, H, FPS = 1080, 1920, 30
VOZ = os.environ.get("VOZ", "es-ES-AlvaroNeural")

def sh(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# ---------- datos ----------
D = json.load(open(f"{ROOT}/data.json"))
APP = open(f"{ROOT}/app.js", encoding="utf8").read()
MOTES = json.loads(re.search(r"const MOTES = (\[.*?\n\]);", APP, re.S).group(1))
COL = {"blanco":"#ffffff","negro":"#111111","rojo":"#d62828","azul":"#1d4ed8","celeste":"#7cc6f2","amarillo":"#ffd60a","verde":"#1f8a4c","granate":"#7a1530","morado":"#6b2fa3","naranja":"#f28c1b","rosa":"#f5a3c7","dorado":"#c9a227"}
BALL = re.search(r"const BALL_SVG = '([^']+)'", APP).group(1)
C, P = D["clubs"], D["players"]
BYN = {p["n"]: p for p in P}
def last(p): return max([(t[2] if t[2] is not None else 2026) for t in p.get("tr", [])] or [p.get("b", 1990) + 33])
def famoso(p, extra=0):
    if p.get("pv") is None: return (p.get("f") or 0) >= 62 + extra
    return p["pv"] >= (60 if last(p) >= 2016 else 74) + extra
def kit(k):
    c = C.get(k, {}); cs = [COL.get(x, "#888") for x in (c.get("col") or ["blanco"])]
    light = (c.get("col") or ["blanco"])[0] in ("blanco", "amarillo", "celeste", "rosa", "dorado")
    bg = cs[0] if len(cs) == 1 else f"linear-gradient(115deg,{cs[0]} 0 68%,{cs[1]} 68%)"
    return bg, ("#111" if light else "#fff")
def cname(k): return C[k]["n"] if k in C else k

def preguntas(fecha):
    R = random.Random("video-" + fecha)
    big = [k for k in C if sum(1 for p in P if k in p["c"]) >= 12]
    # 1) Conexión (fácil): dos clubes grandes con al menos 2 jugadores famosos en común
    for _ in range(4000):
        a, b = R.sample(big, 2)
        com = [p for p in P if a in p["c"] and b in p["c"] and famoso(p, 8)]
        if len(com) >= 2: break
    com.sort(key=lambda p: -(p.get("pv") or 0))
    q1 = {"t": "conexion", "titulo": "Conexión", "a": a, "b": b, "sol": [p["n"] for p in com[:3]],
          "voz": f"Dime un jugador que haya jugado en el {cname(a)} y en el {cname(b)}.", "voz_sol": "Por ejemplo, " + " o ".join(p["n"] for p in com[:2]) + "."}
    # 2) El mote (medio): solo motes de jugadores conocidos
    mp = [m for m in MOTES if m[1] == "p" and any(n in BYN and famoso(BYN[n]) for n in m[2])]
    m = R.choice(mp)
    q2 = {"t": "mote", "titulo": "El mote", "mote": m[0], "sol": m[2][:1], "voz": f"¿A qué jugador le llamaban {m[0]}?", "voz_sol": f"{m[2][0]}."}
    # 3) Trayectoria (difícil): conocido, 4+ clubes
    pool = [p for p in P if len(p.get("tr", [])) >= 4 and famoso(p) and not famoso(p, 22)]
    p = R.choice(pool)
    q3 = {"t": "trayectoria", "titulo": "Trayectoria", "tr": p["tr"][-6:], "sol": [p["n"]], "voz": "¿Quién hizo esta carrera?", "voz_sol": f"{p['n']}."}
    return [q1, q2, q3]

# ---------- dibujo ----------
def fontface(name, file):
    b = base64.b64encode(open(f"{ROOT}/fonts/{file}", "rb").read()).decode()
    return f"@font-face{{font-family:{name};src:url(data:font/woff2;base64,{b})}}"
CSS = (fontface("A", "anton-latin-400-normal.woff2") + fontface("A", "anton-latin-ext-400-normal.woff2") +
       fontface("I", "inter-latin-800-normal.woff2").replace("font-family:I", "font-family:I;font-weight:800") +
       fontface("I", "inter-latin-600-normal.woff2").replace("font-family:I", "font-family:I;font-weight:600") +
       fontface("I", "inter-latin-ext-600-normal.woff2").replace("font-family:I", "font-family:I;font-weight:600") +
       fontface("I", "inter-latin-ext-800-normal.woff2").replace("font-family:I", "font-family:I;font-weight:800") + """
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f3f0e8;font-family:I;color:#111214}
.f{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:150px 70px 330px;box-sizing:border-box}.mid{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
.logo{font:400 64px/1 A;letter-spacing:.01em}.logo i{display:inline-block;width:.22em;height:.22em;margin-left:.04em;background:url("BALL") center/contain no-repeat}.logo small{font:400 30px A;color:#8a857a;margin-left:10px}
.k{font:800 36px I;letter-spacing:.12em;text-transform:uppercase;color:#8a857a}
.card{margin-top:40px;width:100%;background:#111214;color:#f3efe6;border-radius:56px;padding:64px 56px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:26px}
.q{font:800 58px/1.2 I;text-align:center}
.chip{width:100%;border-radius:28px;padding:40px 40px;font:400 76px/1 A;text-align:left;letter-spacing:.02em;box-sizing:border-box}
.x{font:400 54px A;color:#a59f93}
.mote{font:400 150px/1.02 A;color:#e9c46a;text-align:center;padding:10px 0 20px}
.tr{width:100%;display:flex;flex-direction:column;gap:12px}.tr div{display:flex;justify-content:space-between;align-items:center;border-radius:20px;padding:16px 26px;font:400 44px A}.tr span{font:600 30px I;opacity:.8}
.cd{margin-top:60px;width:220px;height:220px;border-radius:50%;background:#e2a704;display:grid;place-items:center;font:400 130px/1 A;color:#111214}
.sol{margin-top:44px;width:100%;background:#3f9e5f;color:#fff;border-radius:40px;padding:40px;box-sizing:border-box;text-align:center}
.sol b{display:block;font:400 92px/1.05 A}.sol small{display:block;font:600 32px I;opacity:.9;margin-top:12px}
.big{font:400 170px/.95 A;text-align:center}.sub{font:800 54px/1.25 I;text-align:center;margin-top:40px;color:#3a362f}
.gold{color:#c9961a}.foot{position:absolute;bottom:130px;font:600 38px I;color:#8a857a}
""").replace("BALL", "data:image/svg+xml," + urllib.parse.quote(BALL))
LOGO = '<div class="logo">FORMIDABLE<i></i><small>FUT</small></div>'

def esc(s): return str(s).replace("&", "&amp;").replace("<", "&lt;")
def card(q):
    if q["t"] == "conexion":
        (b1, c1), (b2, c2) = kit(q["a"]), kit(q["b"])
        return f'<div class="q">Un jugador que haya jugado en…</div><div class="chip" style="background:{b1};color:{c1}">{esc(cname(q["a"]))}</div><div class="x">y</div><div class="chip" style="background:{b2};color:{c2}">{esc(cname(q["b"]))}</div>'
    if q["t"] == "mote":
        return f'<div class="q">¿A quién le llamaban…?</div><div class="mote">{esc(q["mote"])}</div>'
    rows = "".join(f'<div style="background:{kit(k)[0]};color:{kit(k)[1]}">{esc(cname(k))}<span>{a or ""}–{b or "hoy"}</span></div>' for k, a, b in q["tr"])
    return f'<div class="q">¿Quién hizo esta carrera?</div><div class="tr">{rows}</div>'
def scene_q(i, q, cd=None, sol=False):
    s = f'<div class="f">{LOGO}<div class="mid"><div class="k">Pregunta {i}/3 · {esc(q["titulo"])}</div><div class="card">{card(q)}</div>'
    if sol: s += f'<div class="sol"><b>{esc(q["sol"][0])}</b>' + (f'<small>o {esc(", ".join(q["sol"][1:]))}</small>' if len(q["sol"]) > 1 else "") + '</div>'
    if cd: s += f'<div class="cd">{cd}</div>'
    if not sol and not cd: s += '<div class="cd" style="visibility:hidden">5</div>'
    return s + "</div></div>"
def scene_hook(): return f'<div class="f">{LOGO}<div class="mid"><div class="big">3 PREGUNTAS</div><div class="sub">Si fallas una,<br>no eres <span class="gold">tan futbolero</span></div><div class="sub" style="font-weight:600;color:#8a857a;font-size:40px">5 segundos para cada una</div></div></div>'
def scene_out(): return f'<div class="f">{LOGO}<div class="mid"><div class="big">¿CUÁNTAS<br>HAS SACADO?</div><div class="sub">Déjalo en comentarios 👇</div><div class="sub" style="margin-top:110px">El reto de hoy te espera en<br><span class="gold">Formidable.fut</span></div></div></div>'

async def render(htmls, out_dir):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width": W, "height": H})
        files = []
        for n, h in enumerate(htmls):
            await pg.set_content(f"<html><head><meta charset=utf-8><style>{CSS}</style></head><body>{h}</body></html>")
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(80)
            f = f"{out_dir}/s{n:02d}.png"; await pg.screenshot(path=f); files.append(f)
        await b.close()
    return files

# ---------- sonido ----------
def tts(text, f):
    try:
        import edge_tts
        asyncio.run(edge_tts.Communicate(text, VOZ, rate="+8%").save(f))
        if os.path.getsize(f) > 1000: return True
    except Exception as e: print("sin voz:", e)
    return False
def dur(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)
def silence(f, s): sh("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{s:.3f}", f)
def tone(f, freq, s, vol=0.35): sh("ffmpeg", "-y", "-f", "lavfi", "-i", f"sine=frequency={freq}:duration={s}", "-af", f"volume={vol},afade=t=out:st={s*0.4:.3f}:d={s*0.6:.3f},aformat=channel_layouts=stereo:sample_rates=44100", f)

def segment(png, audio, seconds, out):
    """Una escena: imagen fija + su audio, de la duración dada."""
    tmp = out[:-4] + ".tmp.mp4"
    sh("ffmpeg", "-y", "-framerate", str(FPS), "-i", png, "-i", audio, "-filter_complex",
       f"[0:v]format=yuv420p,loop=-1:1,trim=duration={seconds:.3f},setpts=PTS-STARTPTS[v];[1:a]apad,atrim=0:{seconds:.3f},aformat=channel_layouts=stereo:sample_rates=44100[a]",
       "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-r", str(FPS), "-c:a", "aac", "-b:a", "160k", "-shortest", tmp)
    os.replace(tmp, out)

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"video-{fecha}.mp4"
    Q = preguntas(fecha)
    work = tempfile.mkdtemp()
    scenes = [("hook", scene_hook(), "Tres preguntas. Si fallas una, no eres tan futbolero.")]
    for i, q in enumerate(Q, 1):
        scenes.append(("q", scene_q(i, q), q["voz"]))
        for n in (5, 4, 3, 2, 1): scenes.append(("cd", scene_q(i, q, cd=n), None))
        scenes.append(("sol", scene_q(i, q, sol=True), q["voz_sol"]))
    scenes.append(("out", scene_out(), "¿Cuántas has sacado? Déjalo en comentarios. El reto de hoy te espera en Formidable punto fut."))
    pngs = asyncio.run(render([h for _, h, _ in scenes], work))
    tone(f"{work}/tick.wav", 1400, 0.12, 0.5); tone(f"{work}/ding.wav", 1046, 0.6, 0.35)
    segs = []
    for n, ((kind, _, text), png) in enumerate(zip(scenes, pngs)):
        a = f"{work}/a{n:02d}.mp3"
        if kind == "cd": a = f"{work}/tick.wav"; secs = 1.0
        else:
            ok = tts(text, a)
            if not ok: silence(a.replace(".mp3", ".wav"), max(1.6, len(text) * 0.065)); a = a.replace(".mp3", ".wav")
            secs = dur(a) + (0.5 if kind != "out" else 1.2)
            if kind == "sol":  # campanita + voz
                mix = f"{work}/m{n:02d}.wav"
                sh("ffmpeg", "-y", "-i", f"{work}/ding.wav", "-i", a, "-filter_complex", "[1:a]adelay=350|350[v];[0:a][v]amix=inputs=2:duration=longest:normalize=0", mix)
                a = mix; secs = dur(a) + 0.6
        seg = f"{work}/v{n:02d}.mp4"; segment(png, a, secs, seg); segs.append(seg)
    with open(f"{work}/list.txt", "w") as fh: fh.writelines(f"file '{s}'\n" for s in segs)
    sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt", "-c", "copy", "-movflags", "+faststart", salida)
    json.dump({"fecha": fecha, "preguntas": Q}, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    shutil.copy(pngs[7], salida[:-4] + "-portada.png")
    print("listo:", salida, round(dur(salida), 1), "s")

if __name__ == "__main__": main()
