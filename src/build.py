# Genera la versión web pública (GitHub Pages) con CSP estricta: sin scripts en línea.
# Uso: python3 src/build.py [SALIDA]   (por defecto, la raíz del repo, que es lo que sirve GitHub Pages)
# data.json NO sale de aquí: lo mantiene el workflow semanal de datos en la carpeta de salida.
import re, shutil, os, sys, json, hashlib
SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(SRC, '..'))
os.chdir(SRC)
sh=open('shell.html').read(); js=open('app.js').read()
os.makedirs(OUT, exist_ok=True)
theme=re.search(r'<script>(\(function\(\)\{var t=null.*?)</script>', sh).group(1)
css=sh[sh.index('<style>')+7:sh.index('</style>')]
body=sh[sh.index('<body>'):sh.index('<script>', sh.index('<body>'))]
open(OUT+'/theme.js','w').write(theme+"\n")
open(OUT+'/style.css','w').write(open('fonts/fonts.css').read()+'\n'+css)
shutil.rmtree(OUT+'/fonts',ignore_errors=True); shutil.copytree('fonts',OUT+'/fonts',ignore=shutil.ignore_patterns('*.css'))
assert '/*ALBUM*/' in js and '/*INSULTOS*/' in js
def insultos(ruta):
    """src/insultos.txt -> JSON en base64 (así la lista no queda en claro en el JS público)."""
    import base64
    S={}; k=None
    for l in open(ruta,encoding='utf8'):
        l=l.strip()
        if not l or l[0]=='#': continue
        if re.fullmatch(r'\[\w+\]',l): k=l[1:-1]; S[k]=[]; continue
        if k=='frases': S[k].append(l)
        else: S[k]+=l.split()
    w=set()
    for x in S['palabras']:
        raiz,_,suf=x.partition(':')
        if ':' not in x: w.add(raiz); continue
        for f in suf.split(','):
            w.update(raiz+e for e in (('o','a','os','as') if f=='oa' else (f,)))
    j=json.dumps({'w':sorted(w),'c':S['contiene'],'x':S['salvo'],'p':S['frases']},ensure_ascii=False,separators=(',',':'))
    return base64.b64encode(j.encode()).decode()
js=js.replace('/*INSULTOS*/',insultos('insultos.txt'),1)
open(OUT+'/app.js','w').write(js.replace('/*ALBUM*/',open('album.js').read(),1))
if not os.path.exists(OUT+'/data.json'): sys.exit('falta data.json en '+OUT)
# ---- álbum: album.txt -> <salida>/album.json (+ dibujos de album/) ----
def album_build():
    teams=[]; cur=None; IMG=('.webp','.png','.jpg','.jpeg','.svg')
    def img(base):
        for e in IMG:
            if os.path.exists(base+e): return base+e
        return None
    for ln,raw in enumerate(open('album.txt',encoding='utf8'),1):
        l=raw.strip()
        if not l or l.startswith('#'): continue
        f=[x.strip() for x in l.lstrip('@').split('|')]
        if l.startswith('@'):
            if len(f)<4: raise SystemExit(f'album.txt línea {ln}: equipo incompleto')
            tid=f[0]
            if not re.fullmatch(r'[a-z0-9-]+',tid): raise SystemExit(f'album.txt línea {ln}: id "{tid}" solo minúsculas, números y guiones')
            cur={'id':tid,'n':f[1],'c1':f[2],'c2':f[3],'crest':img(f'album/{tid}/escudo'),'nocrest':len(f)>4 and 'sin' in f[4].lower(),'cards':[]}; teams.append(cur); continue
        if cur is None or len(f)<4: raise SystemExit(f'album.txt línea {ln}: carta sin equipo o incompleta')
        no=int(f[0]); r=f[3].lower()
        if r not in ('base','rara','ent','ultra','oro','leyenda'): raise SystemExit(f'album.txt línea {ln}: rareza "{f[3]}" (usa base, rara, ent, ultra, oro o leyenda)')
        if any(c['no']==no for c in cur['cards']): raise SystemExit(f'album.txt línea {ln}: número {no} repetido en {cur["id"]}')
        cur['cards'].append({'no':no,'n':f[1],'pos':f[2].upper(),'r':r,'img':img(f'album/{cur["id"]}/{no:02d}')})
    for t in teams: t['cards'].sort(key=lambda c:c['no'])
    json.dump({'teams':teams},open(OUT+'/album.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    if os.path.exists(OUT+'/album'): shutil.rmtree(OUT+'/album')
    shutil.copytree('album',OUT+'/album',ignore=shutil.ignore_patterns('.keep'))
    return sum(len(t['cards'])+(0 if t['nocrest'] else 1) for t in teams)
print('álbum:', album_build(), 'cartas de equipos')
shutil.copy('vendor/mqtt.min.js',OUT+'/mqtt.min.js'); shutil.copy('oro.webp',OUT+'/oro.webp')
if os.path.exists(OUT+'/peerjs.min.js'): os.remove(OUT+'/peerjs.min.js')
csp=("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
     "font-src 'self'; img-src 'self' data:; "
     "connect-src 'self' https://formidablefut.goatcounter.com wss://broker.emqx.io:8084 wss://broker.hivemq.com:8884 wss://test.mosquitto.org:8081; "
     "base-uri 'none'; form-action 'none'; object-src 'none'")
# AdSense: con SITE.adsClient puesto en app.js se abre la CSP a la red de anuncios, se añade la verificación y se genera ads.txt
ADS=re.search(r'adsClient:"([^"]*)"',js).group(1); REF='no-referrer'
SLOTS=bool(re.search(r'adsSlots:\{[^}]*:"[^"]+"',js))   # algún bloque de anuncios puesto
if ADS:
    assert re.fullmatch(r'ca-pub-\d{16}',ADS),'adsClient debe ser ca-pub- y 16 cifras'
    if SLOTS: csp=("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; "
         "font-src 'self' data: https:; img-src 'self' data: https:; frame-src https:; "
         "connect-src 'self' https: wss://broker.emqx.io:8084 wss://broker.hivemq.com:8884 wss://test.mosquitto.org:8081; "
         "base-uri 'none'; form-action https:; object-src 'none'")
    if SLOTS: REF='strict-origin-when-cross-origin'
    open(OUT+'/ads.txt','w').write('google.com, '+ADS[3:]+', DIRECT, f08c47fec0942fa0\n')
elif os.path.exists(OUT+'/ads.txt'): os.remove(OUT+'/ads.txt')
head=sh[:sh.index('<script>')]
head=head.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="'+csp+'">\n<meta name="referrer" content="'+REF+'">'+('\n<meta name="google-adsense-account" content="'+ADS+'">' if ADS else ''),1)
html=head+'<script src="theme.js"></script>\n<link rel="stylesheet" href="style.css">\n</head>\n'+body+'<script src="mqtt.min.js"></script>\n<script src="app.js"></script>\n</body>\n</html>\n'
html=html.replace('</head>\n</head>','</head>')
WEB='https://'+(re.search(r'domain:"([^"]*)"',js).group(1) or 'formidable-fut.github.io')   # dirección pública (SITE.domain en app.js)
html=html.replace('__WEB__',WEB)
h=lambda f: hashlib.sha1(open(OUT+'/'+f,'rb').read()).hexdigest()[:8]
for f in ['app.js','style.css','theme.js','mqtt.min.js']:
    html=html.replace('"'+f+'"','"'+f+'?v='+h(f)+'"')
open(OUT+'/index.html','w').write(html)
import ayuda
ayuda.build(OUT,WEB,re.search(r'bugs:"([^"]*)"',js).group(1),{i:(re.search('"'+re.escape(t)+'":"([^"]*)"',js) or [0,t])[1] for i,t in re.findall(r'\{id:"([^"]+)", c:"[^"]*", s:"[^"]*", ci:"[^"]*", t:"([^"]+)"',js)},csp,{f:'?v='+h(f) for f in ('theme.js','style.css')})
open(OUT+'/.nojekyll','w').write('')
for f in os.listdir('pwa'):
    if f!='sw.js': shutil.copy('pwa/'+f,OUT+'/'+f)
import re as _re; open(OUT+'/version.json','w').write('{"v":"%s"}' % _re.search(r'const APP_V="([^"]+)"', open('app.js',encoding='utf8').read()).group(1))
open(OUT+'/sw.js','w').write(open('pwa/sw.js').read().replace('__V__',hashlib.sha1((h('app.js')+h('style.css')+h('data.json')+h('album.json')).encode()).hexdigest()[:8]))
print('ok →', OUT)
