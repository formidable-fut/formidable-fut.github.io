from playwright.sync_api import sync_playwright
import subprocess,time,re
S='/home/claude/formidable-fut.github.io';s=subprocess.Popen(['python3','-m','http.server','8125'],cwd=S,stdout=-3,stderr=-3);bk=subprocess.Popen(['node','broker.js']);time.sleep(1.5)
js=open(S+'/app.js').read();a="const pi=rnd(pool); return {pi, shown:new Set(), tries:[], done:false}; };";assert js.count(a)==1
js=js.replace(a,"const F=['David Beckham','Andrés Iniesta','Cristiano Ronaldo'],n=(typeof ONL!=='undefined'&&ONL)?F[ONL.r]:null,k=n?P.findIndex(p=>p.n===n):-1; if(n&&!pool.includes(k)) console.log('NO ESTÁ EN EL SORTEO',n); const pi=k>=0?k:rnd(pool); return {pi, shown:new Set(), tries:[], done:false}; };")
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def mk(tema):
        c=b.new_context(locale='es-ES',viewport={'width':390,'height':844},device_scale_factor=2,bypass_csp=True,service_workers='block')
        c.add_init_script("window.FFUT_BROKERS=['ws://localhost:8899'];localStorage.setItem('ffut:theme','\"light\"')")
        c.route('**/app.js*',lambda r:r.fulfill(body=js,content_type='text/javascript'));c.route(re.compile('googlesyndication|goatcounter'),lambda r:r.fulfill(body=''))
        g=c.new_page();g.on('console',lambda m:'SORTEO' in m.text and print(m.text));g.goto('http://localhost:8125/#online');g.add_style_tag(content='#otoast,.ptoast{display:none!important}');g.wait_for_selector('#nm');return g
    A,R=mk(0),mk(0);A.fill('#nm','Abuela');A.click('#host');A.wait_for_selector('.cv2',timeout=20000);cod=A.inner_text('.cv2').strip();print('sala',cod)
    R.fill('#nm','Paco');R.fill('#cd',cod);R.click('#join');A.wait_for_function("document.querySelectorAll('.mini-rank li').length==2",timeout=20000)
    A.click('#gnone');A.wait_for_timeout(200);A.click('[data-r="3"]');A.click('[data-g="trayectoria"]');A.wait_for_timeout(500);A.screenshot(path='ab_sala.png');A.click('#go')
    def di(g,q,f):
        g.wait_for_selector('#srch input');g.click('#srch input');g.type('#srch input',q,delay=20);g.wait_for_timeout(300);g.screenshot(path=f+'_a.png');g.wait_for_timeout(50)
        g.mouse.click(90,g.locator('#srch input').bounding_box()['y']+85)
        g.wait_for_timeout(700);g.screenshot(path=f+'_b.png')
    for i,(m,ok) in enumerate([('Cristiano Ronaldo','Beckham'),('Cristiano Ronaldo','Iniesta'),('Lionel Messi','Cristiano Ronaldo')]):
        A.wait_for_function(f"/{['Manchester United','Vissel Kobe','Al-Nassr'][i]}/.test(document.querySelector('.trl')?.innerText||'')&&document.querySelector('#srch input')",timeout=20000);R.wait_for_selector('#srch input');A.wait_for_timeout(1200 if i==0 else 900)
        A.screenshot(path=f'ab_{i}q.png');di(R,m,f'ab_{i}r');di(A,ok,f'ab_{i}g');A.wait_for_timeout(500);A.screenshot(path=f'ab_{i}z.png');print(i,A.inner_text('body')[:500].replace('\n',' | '))
        n=A.query_selector('#onext,#next');
        bt=[x.inner_text() for x in A.query_selector_all('button') if x.is_visible()];print(bt)
        for t in ('Siguiente','Ver clasificación','Clasificación','Continuar'):
            q=A.locator('button:visible',has_text=t)
            if q.count(): q.last.click();break
        A.wait_for_timeout(600)
    A.wait_for_function("/Clasificaci/i.test(document.body.innerText)",timeout=20000);A.wait_for_timeout(1500);A.screenshot(path='ab_fin.png');print(A.inner_text('body')[:300])
finally: s.kill();bk.kill()
