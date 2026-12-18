#!/usr/bin/env python3
"""Formato 4 «¿Hasta qué nivel llegas?»: 5 niveles, cada uno más difícil y con MENOS tiempo (3·3·2·2·1 s).
Gancho: se enseña primero el nivel 5 («1 segundo»). Cierre: «¿En qué nivel caíste?» + invitación a la web.
Uso: python3 tools/video/niveles.py [AAAA-MM-DD] [salida.mp4]"""
import os, sys, json, random, asyncio, tempfile, datetime
sys.path.insert(0, os.path.dirname(__file__))
import make as M
from make import esc, GCOL, pv, P, C, BYN, MOTES, cname, card, gold, LOGO

NIV = [("Fácil", "#4fd27a", 4), ("Normal", "#3b82f6", 4), ("Difícil", "#e2a704", 4), ("Experto", "#f28c1b", 5), ("Leyenda", "#ff4d4d", 5)]  # sube la dificultad, no la prisa
NUM = ["uno", "dos", "tres", "cuatro", "cinco"]
CSS = M.CSS + """
.steps{display:flex;gap:12px;width:100%;margin-bottom:34px}
.steps div{flex:1;border-radius:18px;padding:14px 0 12px;text-align:center;font:400 34px/1 A;background:#1d1e21;color:#6b665c;box-shadow:inset 0 0 0 2px #28292d}
.steps div small{display:block;font:800 18px I;letter-spacing:.08em;text-transform:uppercase;margin-top:6px}
.steps .on{background:var(--c);color:#111214;box-shadow:none}.steps .ok{color:var(--c);box-shadow:inset 0 0 0 3px var(--c)}
.lv{font:400 230px/.9 A;text-align:center;color:var(--c);text-transform:uppercase}.lv small{display:block;font:400 90px/1 A;color:#f3f1eb;margin-top:20px}
.sec{font:800 56px I;color:#f3f1eb;margin-top:40px;text-align:center}.sec b{color:var(--c)}
.cd i.r{background:conic-gradient(var(--c) calc(var(--p)*1turn),rgba(255,255,255,.12) 0)!important}
"""
def preguntas(fecha):
    R = random.Random("niveles-" + fecha)
    big = sorted(C, key=lambda k: -sum(1 for p in P if k in p["c"]))
    def con(pool, lo, hi, mp):
        while True:
            a, b = R.sample(pool, 2); com = sorted([p for p in P if a in p["c"] and b in p["c"]], key=lambda p: -pv(p))
            if lo <= len(com) <= hi and pv(com[0]) >= mp:
                return {"t": "conexion", "titulo": "Conexión", "a": a, "b": b, "sol": com[0]["n"], "voz": f"{cname(a)} y {cname(b)}."}
    def tra(lo, hi):
        p = R.choice([p for p in P if len(p.get("tr", [])) >= 4 and lo <= pv(p) <= hi])
        return {"t": "trayectoria", "titulo": "Trayectoria", "tr": M.carrera(p, 6), "sol": p["n"], "voz": "¿De quién es esta carrera?"}
    m = R.choice([m for m in MOTES if m[0] in M.MOTES_VIDEO and any(n in BYN for n in m[2])]); n = next(n for n in m[2] if n in BYN)
    return [con(big[:20], 3, 99, 97), {"t": "mote", "titulo": "El mote", "mote": m[0], "sol": n, "voz": f"¿Quién era «{m[0]}»?"},
            tra(93, 999), con(big[:45], 1, 3, 82), tra(80, 90)]

def steps(k, done=None):
    done = k if done is None else done
    return '<div class="steps">' + "".join(f'<div class="{"on" if i == k else "ok" if i < done else ""}" style="--c:{c}">{i+1}<small>{n}</small></div>' for i, (n, c, _) in enumerate(NIV)) + "</div>"
def esc_q(k, q, rest=None, total=None, sol=False, blur=False):
    n, c, s = NIV[k]
    body = steps(k) + f'<div class="card" style="--g:{GCOL[q["t"]]};{"filter:blur(30px);opacity:.7" if blur else ""}">{card(q)}</div>'
    if sol: body += f'<div class="sol"><small>Era</small><b>{esc(q["sol"])}</b></div>'
    elif rest is not None: body += f'<div class="cd" style="--p:{rest/total:.3f};--c:{c}"><i class="r"></i><b>{max(1, -(-rest // 1)):.0f}</b></div>'
    return f'<style>body{{--g:{c}}}</style><div class="f" style="--c:{c}">{LOGO}<div class="mid">{body}</div></div>'
def esc_nivel(k):
    n, c, s = NIV[k]
    return f'<style>body{{--g:{c}}}</style><div class="f" style="--c:{c}">{LOGO}<div class="mid">{steps(k)}<div class="lv">Nivel {k+1}<small>{esc(n)}</small></div><div class="sec"><b>{s}</b> segundos</div></div></div>'

def main():
    fecha = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
    salida = sys.argv[2] if len(sys.argv) > 2 else f"niveles-{fecha}.mp4"
    M.SERIE = "¿Hasta qué nivel llegas?"; M.elegir_voz(fecha, 2); Q = preguntas(fecha)
    os.environ.setdefault("RATE", "+4%")
    R = random.Random("niveles-voz-" + fecha)
    sc = []  # (html, voz | @sonido, segundos, pop)
    # 0) Gancho: el nivel 5 primero (pregunta tapada) → curiosidad por llegar hasta ahí
    sc.append((esc_q(4, Q[4], blur=True).replace('<div class="mid">', '<div class="mid"><div class="lv" style="font-size:120px;margin-bottom:30px">El nivel 5<br><span style="color:#f3f1eb">es para leyendas</span></div>', 1),
               R.choice(["Cinco niveles. El último, solo para leyendas. ¿Hasta dónde llegas?", "Cinco niveles. Cada uno más difícil. ¿Hasta dónde llegas tú?"]), None, .06))
    reacc = [["¿La tenías?", "Fácil, ¿no?"], ["¿Bien?", "Vamos, que seguimos."], ["¿Cuántos la habéis sacado?", "Esta ya cuesta."], ["Esta era durilla.", "Si la sacaste, chapó."], ["Si la sacaste, eres una leyenda.", "Leyenda total si la tenías."]]
    for k, q in enumerate(Q):
        n, c, s = NIV[k]
        intro = R.choice([["Nivel uno, para calentar.", "Empezamos suave. Nivel uno."], ["Nivel dos. Esta la sabe todo el mundo... ¿o no?", "Nivel dos."],
                           ["Nivel tres. Aquí empieza lo bueno.", "Nivel tres. Ojo con esta."], ["Nivel cuatro. Solo para expertos.", "Nivel cuatro. Ya no es tan fácil, ¿eh?"],
                           ["Nivel cinco. El de las leyendas.", "Último nivel. Si sacas esta, eres una leyenda."]][k])
        sc.append((esc_nivel(k), intro, None, .1))
        sc.append((esc_q(k, q, s, s), q["voz"] if q["t"] != "conexion" else f"¿Quién ha jugado en el {q['voz'][:-1].replace(' y ', ' y en el ', 1)}?", None, .04))
        tot = s * 4
        for f in range(tot, 0, -1):
            sc.append((esc_q(k, q, f / 4, s), f"@t{k}" if f % 4 == 0 else "@sil", .25, 0))
        sc.append((esc_q(k, q, 0, s), "@sil4", .45, 0))  # un instante de suspense antes de la respuesta
        sc.append((esc_q(k, q, sol=True), f"¡{M.corto(q['sol'])}! " + R.choice(reacc[k]), None, .06))
    fin = (f'<div class="f">{LOGO}<div class="mid">{steps(5, 5)}<div class="big">¿En qué nivel<br><em>caíste?</em></div><div class="sub">Comenta tu nivel 👇</div>'
           f'<div class="sub mute" style="margin-top:80px">Más de 20 juegos y un reto cada día<br><span class="gold" style="font-weight:800;font-size:56px">{M.URL}</span><br>Juega solo o reta a tus amigos</div></div></div>')
    sc.append((fin, "¿Hasta qué nivel has llegado? Dímelo en comentarios. Y si quieres picar a tus amigos, retadles en Formidable.fut.", None, .06))
    M.CSS = CSS
    work = tempfile.mkdtemp(); pngs = asyncio.run(M.render([h for h, *_ in sc], work))
    for k in range(5): M.tone(f"{work}/t{k}.wav", 900 + 180 * k, .09, .45)  # el tic sube de tono con cada nivel
    M.silence(f"{work}/sil.wav", .1); M.silence(f"{work}/sil4.wav", .45); M.tone(f"{work}/ding.wav", 1046, .5, .35); M.tone(f"{work}/wh.wav", 300, .3, .3)
    items = []
    for n, ((h, a, secs, pop), png) in enumerate(zip(sc, pngs)):
        if a.startswith("@"): audio = f"{work}/{a[1:]}.wav"
        else:
            audio = f"{work}/a{n:03d}.mp3"
            if not M.tts(a, audio): audio = audio[:-4] + ".wav"; M.silence(audio, max(.8, len(a) * .055))
            if n == 0: audio = M.intro(audio, work)
            elif "ivel" in a and not a.startswith("¡"): m = f"{work}/m{n:03d}.wav"; M.mix(f"{work}/wh.wav", audio, m, 80); audio = m
            elif a.startswith("¡") and "Ya" not in a: m = f"{work}/m{n:03d}.wav"; M.mix(f"{work}/ding.wav", audio, m, 150); audio = m
            secs = M.dur(audio) + (1.8 if n == len(sc) - 1 else 1.0 if "¡" in a and "Nivel" not in a else .45)
        items.append((png, audio, secs, pop))
    M.build(items, salida, work)
    json.dump(Q, open(salida[:-4] + ".json", "w"), ensure_ascii=False, indent=1)
    print("listo:", salida, round(M.dur(salida), 1), "s ·", [q["sol"] for q in Q])

if __name__ == "__main__": main()
