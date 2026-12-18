#!/usr/bin/env python3
"""Vídeo vertical «3 preguntas» para TikTok/Reels a partir de la web.
Uso: python3 tools/video/make.py [AAAA-MM-DD] [salida.mp4]
Necesita: playwright (chromium), ffmpeg y, para la voz, edge-tts (en GitHub Actions; en local sale sin voz)."""
import json, os, re, sys, math, random, datetime, subprocess, shutil, asyncio, tempfile, base64, urllib.parse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W, H, FPS = 1080, 1920, 30
VOCES = ["es-ES-AlvaroNeural", "es-ES-XimenaNeural", "es-MX-DaliaNeural", "en-US-BrianMultilingualNeural", "en-US-AvaMultilingualNeural"]  # rotan entre vídeos
VOZ = os.environ.get("VOZ", "")
URL = os.environ.get("WEB_URL", "formidable-fut.github.io")  # en pantalla; en voz se dice «Formidable punto fut»
def elegir_voz(fecha, k=0):
    global VOZ
    if not os.environ.get("VOZ"): VOZ = VOCES[(datetime.date.fromisoformat(fecha).toordinal() + k) % len(VOCES)]
    return VOZ

def sh(*a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# ---------- datos ----------
D = json.load(open(f"{ROOT}/data.json"))
APP = open(f"{ROOT}/app.js", encoding="utf8").read()
MOTES = json.loads(re.search(r"const MOTES = (\[.*?\n\]);", APP, re.S).group(1))
COL = {"blanco":"#ffffff","negro":"#111111","rojo":"#d62828","azul":"#1d4ed8","celeste":"#7cc6f2","amarillo":"#ffd60a","verde":"#1f8a4c","granate":"#7a1530","morado":"#6b2fa3","naranja":"#f28c1b","rosa":"#f5a3c7","dorado":"#c9a227"}
LIGHT = ("blanco", "amarillo", "celeste", "rosa", "dorado")
BALL = re.search(r"const BALL_SVG = '([^']+)'", APP).group(1)
GCOL = {"conexion": "#2f5fc4", "mote": "#8c2f8c", "trayectoria": "#8a5a2b"}  # colores de las tarjetas de la web
C, P = D["clubs"], D["players"]
BYN = {p["n"]: p for p in P}
# Famosos sobre todo como entrenadores: sus visitas en Wikipedia no reflejan que se les conozca como jugadores
ENTRENADORES = {"Roberto Martínez", "Enzo Maresca", "Julen Lopetegui", "Unai Emery", "Thomas Tuchel", "Jürgen Klopp", "Igor Tudor", "Slaven Bilić",
                "Niko Kovač", "Scott Parker", "Nuno Espírito Santo", "Massimiliano Allegri", "Andoni Iraola"}
pv = lambda p: 0 if p["n"] in ENTRENADORES else (p.get("pv") or 0)
def activo(p): return any(t[2] is None for t in p.get("tr", []))
def kit(k):
    cs = (C.get(k, {}).get("col") or ["blanco"]); c = [COL.get(x, "#888") for x in cs]
    bg = c[0] if len(c) == 1 else (f"linear-gradient(115deg,{c[0]} 0 68%,{c[1]} 68%)" if len(c) == 2 else f"linear-gradient(115deg,{c[0]} 0 62%,{c[1]} 62% 81%,{c[2]} 81%)")
    return bg, ("#111" if cs[0] in LIGHT else "#fff")
def cname(k): return C[k]["n"] if k in C else k
def corto(n):  # nombre que se dice en voz alta
    return {"Cristiano Ronaldo": "Cristiano", "Ferenc Puskás": "Puskás"}.get(n, n)

GANCHOS = [  # (rótulo sobre la pregunta 1 con *oro*, voz) · se empieza ya jugando
    ("3 preguntas · *la 3ª casi nadie la acierta*", "La tercera casi nadie la acierta. Primera:"),
    ("Si fallas esta, *deja el fútbol*", "Si fallas esta, deja el fútbol."),
    ("Aciertas las 3 = *futbolero de verdad*", "Si aciertas las tres, eres futbolero de verdad. Primera:"),
    ("La 1ª es fácil. *La 3ª…*", "La primera es fácil. La tercera, ya veremos."),
    ("3 segundos por pregunta. *¿Puedes?*", "Tres segundos por pregunta. Vamos."),
]

def carrera(p, maxn=7):
    """Carrera completa; si no cabe, quita primero las etapas más cortas y deja una marca («+N») donde iban."""
    tr = [t for k, t in enumerate(p["tr"]) if k == 0 or t[0] != p["tr"][k-1][0]]
    keep = list(range(len(tr)))
    while len(keep) > maxn:
        keep.remove(min(keep, key=lambda k: ((tr[k][2] or 2026) - (tr[k][1] or 0), k)))
    out, prev = [], -1
    for k in keep:
        if k - prev > 1: out.append(["+", k - prev - 1, None])
        out.append(tr[k]); prev = k
    if prev < len(tr) - 1: out.append(["+", len(tr) - 1 - prev, None])
    return out

def preguntas(fecha):
    R = random.Random("video-" + fecha)
    big = sorted(C, key=lambda k: -sum(1 for p in P if k in p["c"]))[:30]
    # 1) Conexión (fácil): la respuesta estrella es muy conocida
    while True:
        a, b = R.sample(big, 2)
        com = sorted([p for p in P if a in p["c"] and b in p["c"]], key=lambda p: -pv(p))
        if com and pv(com[0]) >= 95: break
    q1 = {"t": "conexion", "titulo": "Conexión", "a": a, "b": b, "sol": com[0]["n"], "varios": len([p for p in com if pv(p) >= 80]) > 1,
          "voz": f"¿Quién ha jugado en el {cname(a)} y en el {cname(b)}?"}
    q1["voz_sol"] = ("¡Podía ser " if q1["varios"] else "¡Era ") + corto(q1["sol"]) + "!"
    # 2) El mote (medio)
    m = R.choice([m for m in MOTES if m[0] in MOTES_VIDEO and any(n in BYN for n in m[2])])
    n = next(n for n in m[2] if n in BYN)
    q2 = {"t": "mote", "titulo": "El mote", "mote": m[0], "sol": n, "voz": f"¿A quién llamaban «{m[0]}»?", "voz_sol": f"¡Era {corto(n)}!"}
    # 3) Trayectoria (difícil, pero de alguien conocido)
    p = R.choice([p for p in P if 4 <= len(p.get("tr", [])) and 90 <= pv(p)])
    q3 = {"t": "trayectoria", "titulo": "Trayectoria", "tr": carrera(p), "sol": p["n"], "voz": "La última. ¿De quién es esta carrera?",
          "voz_sol": ("¡Es " if activo(p) else "¡Era ") + corto(p["n"]) + "!"}
    return R.choice(GANCHOS), [q1, q2, q3]

# Motes que conoce cualquier futbolero (los vídeos solo usan estos)
MOTES_VIDEO = set("""El Bicho|La Pulga|El Fenómeno|La Pantera Negra|El Niño|El Guaje|El Pipita|El Kun|El Apache|El Matador|El Pistolero|El Fideo|El Cholo|El Pibe de Oro|Batigol|La Brujita|Der Bomber|Il Divin Codino|Ibracadabra|El Niño Maravilla|El Tigre|Chicharito|La Saeta Rubia|O Rei|San Iker|Tarzán|Zizou|Titi|El Faraón|El Arquitecto|Gigi|El Tulipán Negro|Wazza|Super Frank|Becks|Hugol|Don Andrés|Lewy|El Principito|Sheva|King Eric|O Baixinho|Dinho|Cañoncito Pum|El Cruyff de los Balcanes|El Hombre Bala|Stevie G|El Mosquito|El Androide|O Gordo|Le Roi|El Elefante|Big Rom|La Joya|El Dibu|El Expreso de Cardiff|Goldenballs|Il Pendolino|Il Muro di Berlino|Hurrikane|Kaiser Franck|King Kahn|Trezegol|Valdanito|Ringhio|Il Capitano|Judas|El Pulpo|El Halcón|Schweini|Pedri Potter|El Motorcito|Er Pupone""".split("|"))

# pronunciación para la voz (solo audio)
PRON = {"Aston Villa": "Áston Vila", "Newcastle": "Niucásel", "Tottenham": "Tótenam", "Chelsea": "Chélsi", "Everton": "Éverton",
        "Juventus": "Yuventus", "Leicester": "Léster", "Southampton": "Sauzámpton", "West Ham": "Güest Jam", "Crystal Palace": "Cristal Pálas",
        "Wolverhampton": "Gúlverjampton", "Fulham": "Fúlam", "Brighton": "Bráiton", "Leeds": "Lids", "Manchester": "Mánchester",
        "Paris Saint-Germain": "París Saint Yermán", "PSG": "Pe Ese Ge", "Bayern": "Báyern", "Bournemouth": "Bórnmuz", "Nottingham": "Nótingam",
        "Sheffield": "Shéfild", "Middlesbrough": "Mídelsbro", "Blackburn": "Blákburn", "Sunderland": "Sánderland", "Watford": "Guátford",
        "Norwich": "Nórich", "Burnley": "Búrnli", "Ipswich": "Ípsuich", "Formidable.fut": "Formidable punto fut"}
def pron(t):
    for a, b in PRON.items():
        if VOZ.startswith("es-") or a == "Formidable.fut": t = t.replace(a, b)
    return t

# ---------- dibujo (estilo modo Noche de la web) ----------
def fontface(name, file, w=400):
    b = base64.b64encode(open(f"{ROOT}/fonts/{file}", "rb").read()).decode()
    return f"@font-face{{font-family:{name};font-weight:{w};src:url(data:font/woff2;base64,{b})}}"
CSS = "".join([fontface("A", "anton-latin-400-normal.woff2"), fontface("A", "anton-latin-ext-400-normal.woff2"),
       fontface("I", "inter-latin-600-normal.woff2", 600), fontface("I", "inter-latin-ext-600-normal.woff2", 600),
       fontface("I", "inter-latin-800-normal.woff2", 800), fontface("I", "inter-latin-ext-800-normal.woff2", 800)]) + """
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:transparent;font-family:I;color:#f3f1eb}
body{background:radial-gradient(120% 55% at 50% 42%,color-mix(in srgb,var(--g,#e2a704) 30%,transparent),transparent 70%)}
.f{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:140px 70px 300px;box-sizing:border-box}
.mid{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
.logo{font:400 60px/1 A;letter-spacing:.01em}.logo i{display:inline-block;width:.24em;height:.24em;margin-left:.05em;background:url("BALL") center/contain no-repeat}.logo small{font:400 28px A;color:#9c998f;margin-left:10px}
.k{font:800 34px I;letter-spacing:.14em;text-transform:uppercase;color:#9c998f;margin-bottom:34px}
.card{width:100%;background:var(--g);border-radius:56px;padding:70px 50px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:24px;
 box-shadow:inset 0 0 0 5px color-mix(in srgb,var(--g) 55%,#fff),0 30px 60px -30px rgba(0,0,0,.9)}
.q{font:800 58px/1.2 I;text-align:center;color:#fff}
.chip{width:100%;border-radius:36px;padding:48px 34% 48px 40px;font:800 64px/1.05 I;text-align:center;box-sizing:border-box;box-shadow:inset 0 0 0 2px rgba(0,0,0,.1),0 14px 30px -18px rgba(0,0,0,.7)}
.x{font:400 54px A;color:rgba(255,255,255,.7)}
.mote{font:400 150px/1.02 A;color:#fff;text-align:center;padding:10px 0 20px}
.tr{width:100%;display:flex;flex-direction:column;gap:14px}.tr .gap{padding:8px!important;font:800 30px I!important;color:rgba(255,255,255,.85);background:transparent;box-shadow:none!important;border:3px dashed rgba(255,255,255,.45);border-radius:22px}.tr div{display:flex;justify-content:center;align-items:center;border-radius:30px;padding:26px 34% 26px 28px;font:800 46px I;box-shadow:inset 0 0 0 2px rgba(0,0,0,.1)}
.cd{margin-top:70px;width:250px;height:250px;position:relative;display:grid;place-items:center}.cd i.r{position:absolute;inset:-26px;border-radius:50%;background:conic-gradient(#e2a704 calc(var(--p)*1turn),rgba(255,255,255,.12) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 12px),#000 calc(100% - 11px))}.blr{filter:blur(26px)}
.cd:before{content:"";position:absolute;inset:0;background:url("BALL") center/contain no-repeat}
.cd b{position:relative;font:400 130px/1 A;color:#111214;text-shadow:0 0 18px rgba(255,214,10,.95),0 0 6px rgba(255,214,10,.95)}
.sol{margin-top:50px;width:100%;background:#1d1e21;border-radius:48px;padding:44px 40px;box-sizing:border-box;text-align:center;box-shadow:inset 0 0 0 5px #4fd27a}
.sol small{display:block;font:800 34px I;letter-spacing:.14em;text-transform:uppercase;color:#4fd27a;margin-bottom:12px}.sol b{display:block;font:400 100px/1.05 A}
.big{font:400 168px/.98 A;text-align:center;text-transform:uppercase}.big em{font-style:normal;color:#e2a704}
.sub{font:800 52px/1.3 I;text-align:center;margin-top:50px;color:#f3f1eb}.mute{color:#9c998f;font-weight:600;font-size:40px}
.gold{color:#e2a704}.lg{flex:none;margin-top:30px}.lg .logo{font-size:72px}.f>.tag{flex:none;margin-bottom:24px}.tag{font:400 38px/1 A;letter-spacing:.04em;text-transform:uppercase;background:#e2a704;color:#111214;padding:12px 22px 10px;border-radius:999px}.brand{display:flex;align-items:center;gap:22px;margin-bottom:26px}.brand .logo{font-size:72px}.brand .tag{font:400 38px/1 A;letter-spacing:.04em;text-transform:uppercase;background:#e2a704;color:#111214;padding:12px 22px 10px;border-radius:999px}.hk{font:400 86px/1.02 A;text-transform:uppercase;text-align:center;padding:0 20px;min-height:140px}.hk em{font-style:normal;color:#e2a704}
""".replace("BALL", "data:image/svg+xml," + urllib.parse.quote(BALL))
LOGO = '<div class="logo">FORMIDABLE<i></i><small>FUT</small></div>'
SERIE = "3 preguntas"  # etiqueta de la serie junto al logo: se reconoce el formato desde el primer fotograma
def BRAND(): return f'<div class="brand"><div class="logo">FORMIDABLE<i></i><small>FUT</small></div><span class="tag">{esc(SERIE)}</span></div>'

def esc(s): return str(s).replace("&", "&amp;").replace("<", "&lt;")
def chip(k, cls="chip"):
    bg, fg = kit(k); return f'<div class="{cls}" style="background:{bg};color:{fg}">{esc(cname(k))}</div>'
def card(q):
    if q["t"] == "conexion": return f'<div class="q">¿Quién ha jugado en…?</div>{chip(q["a"])}<div class="x">y</div>{chip(q["b"]).replace('class="chip"', 'class="chip blr"') if q.get("oculto") else chip(q["b"])}'
    if q["t"] == "mote": return f'<div class="q">¿A quién llamaban…?</div><div class="mote">{esc(q["mote"])}</div>'
    return '<div class="q">¿De quién es esta carrera?</div><div class="tr">' + "".join((f'<div class="gap">+{a} club{"es" if a > 1 else ""}</div>' if k == "+" else chip(k, "")) for k, a, b in q["tr"]) + "</div>"
def scene_q(i, q, cd=None, sol=False):
    s = f'<div class="f" style="--g:{GCOL[q["t"]]}">{LOGO}<div class="mid"><div class="k">{i}/3 · {esc(q["titulo"])}</div><div class="card">{card(q)}</div>'
    if sol: s += f'<div class="sol"><small>{"Podía ser" if q.get("varios") else ("Es" if q["voz_sol"].startswith("¡Es") else "Era")}</small><b>{esc(q["sol"])}</b></div>'
    else: s += f'<div class="cd" style="--p:{(cd or 3)/3:.3f};{"" if cd else "visibility:hidden"}"><i class="r"></i><b>{cd or 3}</b></div>'
    return f'<style>body{{--g:{GCOL[q["t"]]}}}</style>' + s + "</div></div>"
def gold(t): return re.sub(r"\*(.+?)\*", r"<em>\1</em>", esc(t))
def scene_hook(g, q1):
    """Gancho: se empieza ya con la pregunta 1 en pantalla y el reto encima. Sin logo."""
    return scene_q(1, q1).replace(LOGO, LOGO + f'<div class="hk">{gold(g[0])}</div>', 1)
def scene_out(): return f'<div class="f">{LOGO}<div class="mid"><div class="big">¿Cuántas<br><em>has sacado?</em></div><div class="sub">Dímelo en comentarios 👇</div><div class="sub mute" style="margin-top:90px">Más retos cada día en<br><span class="gold" style="font-weight:800;font-size:56px">{URL}</span></div></div></div>'

async def render(htmls, out_dir):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={"width": W, "height": H})
        files = []
        for n, h in enumerate(htmls):
            # píldora de la serie arriba y logo abajo, ambos dentro del flujo (nunca encima del contenido)
            h = h.replace(LOGO, f'<span class="tag">{esc(SERIE)}</span>' if SERIE else "", 1)
            k = h.rindex("</div>"); h = h[:k] + f'<div class="lg">{LOGO}</div>' + h[k:]
            await pg.set_content(f"<html><head><meta charset=utf-8><style>{CSS}</style></head><body>{h}</body></html>")
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(80)
            f = f"{out_dir}/s{n:02d}.png"; await pg.screenshot(path=f, omit_background=True); files.append(f)
        await b.close()
    return files

# ---------- sonido ----------
def tts(text, f):
    try:
        import edge_tts
        asyncio.run(edge_tts.Communicate(pron(text), VOZ, rate=os.environ.get("RATE", "+14%"), pitch=os.environ.get("PITCH", "+0Hz")).save(f))
        if os.path.getsize(f) > 1000:
            t = f[:-4] + ".trim.mp3"
            sh("ffmpeg", "-y", "-i", f, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.12", t); os.replace(t, f)
            return True
    except Exception as e: print("sin voz:", e)
    return False
def dur(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)
def silence(f, s): sh("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{s:.3f}", f)
def tone(f, freq, s, vol=0.35): sh("ffmpeg", "-y", "-f", "lavfi", "-i", f"sine=frequency={freq}:duration={s}", "-af", f"volume={vol},afade=t=out:st={s*0.4:.3f}:d={s*0.6:.3f},aformat=channel_layouts=stereo:sample_rates=44100", f)
def intro(audio, work):
    """Sello sonoro de la marca al segundo 0 (dos notas) y la voz encima, sin silencio inicial."""
    st = f"{work}/sting.wav"
    if not os.path.exists(st):
        tone(f"{work}/n1.wav", 1318, .16, .35); tone(f"{work}/n2.wav", 1976, .32, .35)
        sh("ffmpeg", "-y", "-i", f"{work}/n1.wav", "-i", f"{work}/n2.wav", "-filter_complex", "[0:a][1:a]concat=n=2:v=0:a=1", st)
    out = f"{work}/intro.wav"; mix(st, audio, out, 220); return out
def mix(a, b, out, delay=0):
    sh("ffmpeg", "-y", "-i", a, "-i", b, "-filter_complex", f"[1:a]adelay={delay}|{delay}[v];[0:a][v]amix=inputs=2:duration=longest:normalize=0,aformat=channel_layouts=stereo:sample_rates=44100", out)

def segment(png, audio, seconds, out, pop=0.06):
    """Una escena: imagen con «pop» de entrada (zoom que se asienta) + su audio."""
    n = max(1, round(seconds * FPS)); tmp = out[:-4] + ".tmp.mp4"
    z = f"if(lte(on,7),{1+pop}-{pop}*on/7,1)"
    sh("ffmpeg", "-y", "-i", png, "-i", audio, "-filter_complex",
       f"[0:v]scale=1188:2112,zoompan=z='{z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s={W}x{H}:fps={FPS},format=yuv420p[v];[1:a]apad,atrim=0:{n/FPS:.3f},aformat=channel_layouts=stereo:sample_rates=44100[a]",
       "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-r", str(FPS), "-c:a", "aac", "-b:a", "160k", "-t", f"{n/FPS:.3f}", tmp)
    os.replace(tmp, out)

def build(items, salida, work):
    """items: (png transparente, audio, segundos, pop). Cada escena va sobre el fondo animado (continuo entre escenas)
    con una barra de progreso dorada arriba; luego se unen con concat -c copy."""
    bg = f"{work}/fondo.mp4"
    if not os.path.exists(bg): subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "fondo.py"), bg], check=True)
    frames = [max(1, round(s * FPS)) for _, _, s, _ in items]; total = sum(frames) / FPS; T = 0; segs = []
    for n, ((png, audio, _, pop), fr) in enumerate(zip(items, frames)):
        d = fr / FPS; out = f"{work}/seg{n:03d}.mp4"; tmp = out[:-4] + ".tmp.mp4"
        z = f"(1+{pop}*max(0,1-t/0.25))"
        sh("ffmpeg", "-y", "-ss", f"{T % 6:.3f}", "-stream_loop", "-1", "-i", bg, "-loop", "1", "-framerate", str(FPS), "-i", png, "-i", audio,
           "-f", "lavfi", "-i", f"color=c=0xe2a704:s={W}x12:r={FPS}", "-filter_complex",
           f"[1:v]format=rgba,scale=w='trunc({W}*{z}/2)*2':h=-2:eval=frame[s];[0:v][s]overlay=x='(W-w)/2':y='(H-h)/2':eval=frame[a];"
           f"[a][3:v]overlay=x='-W+W*({T:.4f}+t)/{total:.4f}':y=0:eval=frame,format=yuv420p[v];"
           f"[2:a]apad,atrim=0:{d:.3f},aformat=channel_layouts=stereo:sample_rates=44100[au]",
           "-map", "[v]", "-map", "[au]", "-t", f"{d:.3f}", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-r", str(FPS), "-c:a", "aac", "-b:a", "160k", tmp)
        os.replace(tmp, out); segs.append(out); T += d
    with open(f"{work}/list.txt", "w") as fh: fh.writelines(f"file '{x}'\n" for x in segs)
    sh("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/list.txt", "-c", "copy", "-movflags", "+faststart", salida)

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"video-{fecha}.mp4"
    elegir_voz(fecha); G, Q = preguntas(fecha)
    work = tempfile.mkdtemp()
    sc = [("hook", scene_hook(G, dict(Q[0], oculto=True)), G[1], 0.06), ("q", scene_hook(G, Q[0]), Q[0]["voz"], 0)]  # el 2º equipo se descubre al leer la pregunta
    for i, q in enumerate(Q, 1):
        if i > 1: sc.append(("q", scene_q(i, q), q["voz"], 0.05))
        for n in (3, 2, 1): sc.append(("cd", scene_q(i, q, cd=n), None, 0.012))
        sc.append(("sol", scene_q(i, q, sol=True), q["voz_sol"], 0.05))
    sc.append(("out", scene_out(), "¿Cuántas has sacado? Comenta. Y mañana, más en Formidable.fut.", 0.06))
    pngs = asyncio.run(render([h for _, h, _, _ in sc], work))
    tone(f"{work}/tick.wav", 1400, 0.12, 0.5); tone(f"{work}/ding.wav", 1046, 0.6, 0.35); tone(f"{work}/whoosh.wav", 220, 0.25, 0.25)
    segs = []
    for n, ((kind, _, text, pop), png) in enumerate(zip(sc, pngs)):
        if kind == "cd": a, secs = f"{work}/tick.wav", 1.0
        else:
            a = f"{work}/a{n:02d}.mp3"
            if not tts(text, a): a = a[:-4] + ".wav"; silence(a, max(1.4, len(text) * 0.06))
            if n == 0: a = intro(a, work)
            if kind == "sol": m = f"{work}/m{n:02d}.wav"; mix(f"{work}/ding.wav", a, m, 250); a = m
            elif kind == "q": m = f"{work}/m{n:02d}.wav"; mix(f"{work}/whoosh.wav", a, m, 120); a = m
            secs = dur(a) + {"hook": 0.1, "q": 0.25, "sol": 0.5, "out": .6}[kind]
        segs.append((png, a, secs, pop))
    build(segs, salida, work)
    json.dump({"fecha": fecha, "gancho": G, "preguntas": Q}, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    shutil.copy(pngs[0], salida[:-4] + "-portada.png")
    print("listo:", salida, round(dur(salida), 1), "s")

if __name__ == "__main__": main()
