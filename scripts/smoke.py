#!/usr/bin/env python3
"""Prueba de humo: abre la portada y cada pantalla enlazada desde ella (juegos, reto diario, álbum, online…)
en un móvil simulado y falla si hay errores de JavaScript, alguna pantalla sale vacía o hay textos rotos.
Uso: python3 scripts/smoke.py http://localhost:PUERTO/ [ruta ...]   (con rutas, solo esas)"""
import re, sys
from playwright.sync_api import sync_playwright

def rutas_de(pg):
    return [""] + sorted({h for h in pg.eval_on_selector_all('a[href^="#"]', "as => as.map(a => a.getAttribute('href'))") if len(h) > 1})

def main():
    U = sys.argv[1].rstrip("/") + "/"; pedidas = ["#" + x.lstrip("#") for x in sys.argv[2:]]
    fallos = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for loc in ("es-ES", "en-US"):
            ctx = b.new_context(locale=loc, viewport={"width": 390, "height": 844}); pg = ctx.new_page(); err = []
            pg.on("pageerror", lambda e: err.append(str(e)))
            pg.on("console", lambda m: m.type == "error" and "favicon" not in m.text and err.append(m.text))
            pg.goto(U); pg.wait_for_timeout(1200)
            rutas = pedidas or rutas_de(pg)
            for r in rutas:
                pg.goto(U + "?smoke=1" + r); pg.wait_for_timeout(500)
                t = pg.inner_text("body").strip()
                if len(t) < 20: fallos.append(f"[{loc}] {r or 'portada'}: pantalla vacía")
                if m := re.search(r"\b(undefined|NaN|\[object Object\])", t): fallos.append(f"[{loc}] {r or 'portada'}: texto roto «{m.group(0)}»")
            fallos += [f"[{loc}] JS: {e}" for e in err]
            print(f"{loc}: {len(rutas)} pantallas revisadas")
            ctx.close()
        b.close()
    if fallos:
        print("\n".join(fallos)); sys.exit(1)
    print("OK: sin errores")

if __name__ == "__main__": main()
