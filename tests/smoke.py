"""Smoke test: abre cada pantalla de ROUTES en un iPhone y falla si hay errores JS
o texto roto (undefined / NaN / null) a la vista. Uso: python3 tests/smoke.py [puerto]"""
import re, sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
SKIP_PREFIX = ("online-",)  # necesitan sala y broker MQTT
BAD = re.compile(r"\b(undefined|NaN|null)\b")

src = (ROOT / "app.js").read_text(encoding="utf8")
m = re.search(r"const ROUTES = \{(.*?)\};", src)
if not m:
    sys.exit("No encuentro ROUTES en app.js")
keys = re.findall(r'(?:^|,)\s*"?([a-z0-9-]+)"?\s*(?::|,|$)', m.group(1))
routes = [""] + [k for k in dict.fromkeys(keys) if not k.startswith(SKIP_PREFIX)]

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
fails = []
try:
    time.sleep(0.8)
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(**p.devices["iPhone 13"])
        ctx.route(re.compile(r"^(?!http://localhost).*"), lambda r: r.abort())  # sin red externa
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://localhost:{PORT}/", wait_until="networkidle")
        pg.wait_for_function("document.querySelector('#app') && document.querySelector('#app').innerText.length > 20", timeout=15000)
        for r in routes:
            errs.clear()
            pg.evaluate("h => { location.hash = h }", r)
            pg.wait_for_timeout(350)
            txt = pg.inner_text("#app")
            bad = BAD.search(txt)
            if errs: fails.append(f"#{r}: error JS: {errs[0][:160]}")
            elif bad: fails.append(f"#{r}: texto roto '{bad.group(0)}' cerca de: {txt[max(0,bad.start()-40):bad.end()+40]!r}")
            elif len(txt.strip()) < 5: fails.append(f"#{r}: pantalla vacía")
        b.close()
finally:
    srv.terminate()

print(f"smoke: {len(routes)} pantallas, {len(fails)} fallos")
for f in fails: print("  FALLO", f)
sys.exit(1 if fails else 0)
