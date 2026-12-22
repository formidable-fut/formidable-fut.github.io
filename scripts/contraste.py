#!/usr/bin/env python3
"""Busca textos que no se leen y botones que se funden con el fondo, en Día, Noche y Oro. No hace capturas.
Uso: python3 scripts/contraste.py http://localhost:PUERTO/ [ruta ...]   (sin rutas: todas las de smoke.py)
Mira solo fondos calculables (color liso o degradado); lo que va sobre una imagen se salta."""
import sys
from playwright.sync_api import sync_playwright
from smoke import rutas_de
MIN = 2.0   # por debajo de esto no se lee; no es una auditoría de accesibilidad (eso sería 4,5)
JS = r"""(min)=>{
 const cv=document.createElement('canvas'); cv.width=cv.height=1; const cx=cv.getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
 const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
 const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const fondos=e=>{ // posibles colores de fondo (varios si hay degradado); null si hay imagen
   const capas=[];
   for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);
     for(const ps of ['::before','::after']){const q=getComputedStyle(n,ps);
       if(q.content!=='none'&&q.position==='absolute'&&(q.backgroundImage!=='none'||rgba(q.backgroundColor)[3]>.3)&&parseFloat(q.width)>=n.clientWidth*.6&&parseFloat(q.height)>=n.clientHeight*.6&&parseFloat(q.opacity)>.3) return null;}
     if(s.backgroundImage!=='none'){ if(/url\(/.test(s.backgroundImage)) return null;
       const st=(s.backgroundImage.match(/(?:rgba?|color|oklch|oklab|hsla?)\([^()]*\)/g)||[]).map(rgba); if(st.length){capas.push(st); if(st.every(c=>c[3]>.95)) break;} }
     const b=rgba(s.backgroundColor); if(b[3]>0){capas.push([b]); if(b[3]>.98) break;} }
   let base=[[255,255,255,1]];
   for(const c of capas.reverse()) base=c.flatMap(a=>base.slice(0,6).map(b=>over(a,b))).slice(0,24);
   return base; };
 const out={}, w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){const t=w.currentNode.data.trim(); if(!/[\p{L}\p{N}]/u.test(t)) continue;
   const e=w.currentNode.parentElement; if(!e||e.closest('script,style,svg,[disabled],[aria-hidden=true]')) continue;
   const r=e.getBoundingClientRect(); if(r.width<4||r.height<4||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
   const s=getComputedStyle(e); if(s.webkitBackgroundClip==='text'||s.filter!=='none') continue;
   const fg=rgba(s.webkitTextFillColor||s.color); if(fg[3]<.15) continue;
   const f=fondos(e); if(!f) continue;
   const m=Math.max(...f.map(b=>cr(over(fg,b),b))); // con degradado, el mejor punto: solo avisa si no se lee en ninguno
   if(m<min){const k=(e.id?'#'+e.id:e.tagName.toLowerCase()+[...e.classList].map(c=>'.'+c).join('')); out[k]??=[t.slice(0,30),m.toFixed(1)];}}
 // botones con fondo propio que se funden con lo que tienen detrás (sin borde que los marque)
 for(const e of document.querySelectorAll('button,.btn,[role=button]')){ if(e.matches('[disabled]')||e.closest('[aria-hidden=true]')||!e.innerText?.trim()||!e.parentElement) continue;
   const r=e.getBoundingClientRect(); if(r.width<60||r.height<28||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
   const s=getComputedStyle(e); if(s.backgroundImage!=='none'||rgba(s.backgroundColor)[3]<.6) continue;
   if(['Top','Bottom'].some(l=>parseFloat(s['border'+l+'Width'])>0&&rgba(s['border'+l+'Color'])[3]>.1)||/inset/.test(s.boxShadow)||/ 0px 0px 0px [1-9]/.test(s.boxShadow)) continue;
   const a=fondos(e), b=fondos(e.parentElement); if(!a||!b) continue;
   const m=Math.max(...a.flatMap(x=>b.map(y=>cr(x,y)))); if(m<1.12) out['botón '+(e.id?'#'+e.id:'.'+[...e.classList].join('.'))]??=[e.innerText.trim().slice(0,30),m.toFixed(2)]; }
 return out}"""

def main():
    url = sys.argv[1].rstrip("/") + "/"; pedidas = sys.argv[2:]; malos = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for tema, nombre in (("light", "Día"), ("dark", "Noche"), ("oro", "Oro")):
            ctx = b.new_context(locale="es-ES", viewport={"width": 390, "height": 844}, reduced_motion="reduce")
            ctx.add_init_script("localStorage.setItem('ffut:theme', JSON.stringify('%s'))" % tema)
            pg = ctx.new_page(); pg.goto(url); pg.wait_for_timeout(800)
            for r in ["#" + x.lstrip("#") if x else "" for x in pedidas] or rutas_de(pg):
                pg.goto(url + "?c=1" + r); pg.wait_for_timeout(350)
                for sel, (txt, c) in pg.evaluate(JS, MIN).items():
                    malos.setdefault((nombre, sel), (txt, c, r or "portada"))
            ctx.close()
        b.close()
    for (tema, sel), (txt, c, r) in malos.items(): print(f"[{tema}] {r}: «{txt}» {'se funde con el fondo' if sel.startswith('botón') else 'casi no se lee'} ({c}:1) · {sel}")
    print("OK: contraste en los 3 modos" if not malos else f"{len(malos)} elementos ilegibles")
    sys.exit(1 if malos else 0)

if __name__ == "__main__": main()
