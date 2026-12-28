from playwright.sync_api import sync_playwright
import subprocess,time,re
S='/home/claude/formidable-fut.github.io';s=subprocess.Popen(['python3','-m','http.server','8126'],cwd=S,stdout=-3,stderr=-3);time.sleep(1)
js=open(S+'/app.js').read();a="  st=uniq(gen); render();\n}\n\n/* ---------- 7";assert js.count(a)==1
js=js.replace(a,"  const N=['Kaká','Michael Owen','Thierry Henry','Luka Modrić','Pavel Nedvěd','Fabio Cannavaro'].map(n=>P.findIndex(p=>p.n===n)); if(N.includes(-1)) console.log('FALTA',N); st={opts:N,odd:N[2],pick:null,c:{label:xtT(XT.bdo.i),v:p=>esc(xtT(XT.bdo.v(p)))}}; render();\n}\n\n/* ---------- 7")
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(locale='es-ES',viewport={'width':390,'height':844},device_scale_factor=2,service_workers='block');c.add_init_script("localStorage.setItem('ffut:theme','\"light\"')")
    c.route('**/app.js*',lambda r:r.fulfill(body=js,content_type='text/javascript'));c.route(re.compile('googlesyndication|goatcounter'),lambda r:r.fulfill(body=''))
    g=c.new_page();g.on('console',lambda m:print(m.text) if 'FALTA' in m.text else None);g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8126/#impostor');g.wait_for_timeout(7000);g.screenshot(path='ab_v0.png');g.locator('.opt',has_text='Thierry Henry').click();g.wait_for_timeout(5500);g.screenshot(path='ab_v1.png');print(g.inner_text('#app')[:400])
s.kill()
