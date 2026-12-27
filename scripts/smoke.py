#!/usr/bin/env python3
"""Prueba de humo: abre la portada y cada pantalla enlazada desde ella (juegos, reto diario, álbum, online…)
en un móvil simulado y falla si hay errores de JavaScript o alguna pantalla sale vacía.
Uso: python3 scripts/smoke.py http://localhost:PUERTO/"""
import sys
from playwright.sync_api import sync_playwright
U = sys.argv[1].rstrip("/") + "/"
fallos = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for loc in ("es-ES", "en-US"):
        ctx = b.new_context(locale=loc, viewport={"width": 390, "height": 844}); ctx.route("**/*googlesyndication.com/**", lambda r: r.fulfill(content_type="text/javascript", body="")); pg = ctx.new_page(); err = []
        pg.on("pageerror", lambda e: err.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and "favicon" not in m.text and err.append(m.text))
        pg.goto(U); pg.wait_for_timeout(1200)
        rutas = sorted({h for h in pg.eval_on_selector_all('a[href^="#"]', "as => as.map(a => a.getAttribute('href'))") if len(h) > 1})
        for r in [""] + rutas:
            pg.goto(U + "?smoke=1" + r); pg.wait_for_timeout(500)
            if len(pg.inner_text("body").strip()) < 20: fallos.append(f"[{loc}] {r or 'portada'}: pantalla vacía")
        fallos += [f"[{loc}] JS: {e}" for e in err]
        print(f"{loc}: {len(rutas) + 1} pantallas revisadas")
        ctx.close()
    b.close()
if fallos:
    print("\n".join(fallos)); sys.exit(1)
print("OK: sin errores")
