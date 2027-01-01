{
{ const ua=navigator.userAgent; if(/Android/i.test(ua) || (/Linux/i.test(ua) && navigator.maxTouchPoints>0) || (navigator.deviceMemory && navigator.deviceMemory<=4)) document.documentElement.classList.add("lite"); }
/* ===== Configuración de fotos / API =====
   Cada jugador tiene el campo "foto" (null por ahora).
   - FOTOS_LOCALES: archivos subidos junto a la web, p.ej. { "Lionel Messi": "fotos/messi.png" }
   - FOTO_API.url(jugador): punto de enganche para una futura API; debe devolver una URL o null.
   Esta web solo carga imágenes que estén dentro de la propia web: los dibujos se suben como archivos.
   Con foto, "Jugador oculto" y "Cuadrícula 3x3" pasan a usar la imagen pixelada. */
/* ===== Configuración del sitio: rellena estos datos al publicar =====
   kofi: tu usuario de Ko-fi (ko-fi.com/USUARIO). Vacío = no se muestra.
   adsClient: tu id de AdSense "ca-pub-XXXXXXXXXXXXXXXX". Vacío = sin anuncios.
   adsSlots: ids de bloque de anuncio de AdSense (opcional; sin ellos solo van los anuncios automáticos).
   owner / nif / email: datos del titular para el aviso legal (obligatorio con publicidad, art. 10 LSSI). */
const SITE = { name:"Formidable.fut", domain:"formidablefut.com", kofi:"formidablefut", adsClient:"ca-pub-4613065671521511", adsSlots:{home:"6054210671", daily:"7221475199", end:"4595311859", game:"9903478857", side:"2650628615"}, adsLive:true, adsReward:false, owner:"", nif:"", addr:"", email:"contact@formidablefut.com", bugs:"bugs@formidablefut.com", goat:"formidablefut" };
const kofiBox = () => SITE.kofi ? `<a class="kofi" href="https://ko-fi.com/${encodeURIComponent(SITE.kofi)}" target="_blank" rel="noopener"><span aria-hidden="true">☕</span><span><b>Invítame a un café</b><small>Ayuda a mantener Formidable gratis</small></span></a>`
  : `<button type="button" class="kofi soon" data-kofi-soon><span aria-hidden="true">☕</span><span><b>Invítame a un café</b><small>Muy pronto · Ayuda a mantener Formidable gratis</small></span></button>`;
document.addEventListener("click", e=>{ if(e.target.closest("[data-kofi-soon]")) onlToast("Las donaciones llegarán muy pronto. ¡Gracias!"); });
/* acceso rápido a Ko-fi en la cabecera, junto al idioma y el modo */
const kofiBtn = () => SITE.kofi ? `<a class="kofi-h" href="https://ko-fi.com/${encodeURIComponent(SITE.kofi)}" target="_blank" rel="noopener" aria-label="Invítame a un café en Ko-fi"><span aria-hidden="true">☕</span><b>Café</b></a>`
  : `<button type="button" class="kofi-h" data-kofi-soon aria-label="Invítame a un café (muy pronto)"><span aria-hidden="true">☕</span><b>Café</b></button>`;
const adPrev = () => false;   /* true: simula los anuncios (solo para diseñar; los de verdad van con SITE.adsClient) */
const AD_SIZES = {home:"320×100 / 300×250", daily:"300×250", end:"300×250", game:"320×50 / 320×100"};
/* con el identificador puesto se verifica la web en AdSense (etiqueta y ads.txt); los anuncios se cargan solo con adsLive:true (cuando Google apruebe la web y el mensaje de consentimiento esté publicado) */
const adsOn = () => !!SITE.adsClient && SITE.adsLive && /^(www\.)?formidablefut\.com$|^localhost$/.test(location.hostname);
/* vista de ejemplo: con ?verads en la dirección, los huecos se rellenan con un recuadro (solo en esa pestaña, sin cargar nada de Google) */
const AD_DEMO = (()=>{ try{ if(new URLSearchParams(location.search).has("verads")) sessionStorage.setItem("ffut-verads","1"); return !!sessionStorage.getItem("ffut-verads"); }catch(e){ return false; } })();
const adSlot = name => AD_DEMO ? `<div class="ad prev ad-${name}"><span class="adl">Publicidad</span><div class="adbox"><b>Anuncio de ejemplo</b><small>${AD_SIZES[name]||""}</small></div></div>` : adsOn() ? `<div class="ad" data-ad="${name}"><span class="adl">Publicidad</span></div>`
  : adPrev() ? `<div class="ad prev ad-${name}"><span class="adl">Publicidad</span><div class="adbox"><b>Anuncio</b><small>${AD_SIZES[name]||""}</small></div></div>` : "";
const adAnchor = () => { let b=document.getElementById("adanc"); if(!adPrev()){ if(b) b.remove(); document.body.classList.remove("hasanc"); return; }
  if(b) return; b=document.createElement("div"); b.id="adanc"; b.className="adanc"; b.innerHTML=`<span class="adl">Publicidad</span><div class="adbox"><b>Anuncio fijo inferior</b><small>320×50 · vuelve en cada pantalla</small></div><button type="button" aria-label="Cerrar anuncio">✕</button>`;
  b.querySelector("button").onclick=()=>{ b.remove(); document.body.classList.remove("hasanc"); };
  document.body.appendChild(b); document.body.classList.add("hasanc"); };
let VIGN_T = 0, VIGN_N = 0;
/* simulación del anuncio a pantalla completa que AdSense muestra al cambiar de página (como mucho cada pocos minutos) */
const adVignette = () => { if(!adPrev() || document.body.classList.contains("pkon")) return; VIGN_N++; if(VIGN_N<4 || Date.now()-VIGN_T<3*60*1000) return; VIGN_T=Date.now(); VIGN_N=0;
  const v=document.createElement("div"); v.className="advig"; v.innerHTML=`<div class="advig-c"><span class="adl">Publicidad</span><div class="adbox"><b>Anuncio a pantalla completa</b><small>AdSense lo enseña al cambiar de página, como mucho cada pocos minutos</small></div><button type="button" class="btn">Cerrar anuncio</button></div>`;
  v.querySelector("button").onclick=()=>v.remove(); document.body.appendChild(v); };
/* ordenador: un anuncio a cada lado, en el margen libre; nunca encima del juego. --side es lo que hay entre el borde de la pantalla
   y la columna: los avisos y las burbujas del chat lo usan para salir siempre dentro de la zona de juego */
let RAIL_T=0, RAIL_K="", RAIL_H=null;
const RAIL_NO=["legal","privacidad","cookies"];
function rails(force){
  const root=document.documentElement, vw=root.clientWidth, desk=vw>=900, col=app.getBoundingClientRect(), side=desk?Math.max(0,Math.round(vw-col.right)):0;
  root.style.setProperty("--side", side+"px");
  const h=location.hash.slice(1), bar=(document.getElementById("obar")||{}).offsetHeight||0, w=Math.min(300,side-40), H=Math.min(600,innerHeight-bar-56);
  const ok=(adsOn()||AD_DEMO) && desk && w>=160 && H>=400 && !RAIL_NO.includes(h) && !(typeof PSLUG!=="undefined"&&PSLUG&&h===PSLUG);
  const old=document.querySelectorAll(".rail"); if(!ok){ old.forEach(x=>x.remove()); RAIL_K=""; return; }
  const k=w+"x"+Math.round(H/40), now=Date.now(), nav=h!==RAIL_H; RAIL_H=h;
  /* se renuevan solo si cambia el hueco o si la persona cambia de pantalla pasado un minuto; nunca en mitad de una partida */
  if(old.length && k===RAIL_K && !(nav && !enPartida() && now-RAIL_T>60000)) return;
  old.forEach(x=>x.remove()); RAIL_K=k; RAIL_T=now;
  for(const s of ["l","r"]){ const a=document.createElement("aside"); a.className="rail rail-"+s; a.dataset.noi18n=""; a.style.cssText=`width:${w}px;top:${Math.max(8,Math.round((innerHeight-bar-H-22)/2))}px;${s==="l"?"left":"right"}:${Math.round((side-w)/2)}px`;
    a.innerHTML=`<span class="adl">${L("Publicidad","Advertisement")}</span>`+(AD_DEMO?`<div class="adbox" style="height:${H}px"><b>${L("Anuncio de ejemplo","Sample ad")}</b><small>${w}×${H}</small></div>`:`<ins class="adsbygoogle" style="display:inline-block;width:${w}px;height:${H}px" data-ad-client="${SITE.adsClient}" data-ad-slot="${SITE.adsSlots.side||SITE.adsSlots.game}"></ins>`);
    document.body.appendChild(a); if(!AD_DEMO) try{ (window.adsbygoogle=window.adsbygoogle||[]).push({}); }catch(e){} }
}
let railTm=0; window.addEventListener("resize",()=>{ clearTimeout(railTm); railTm=setTimeout(()=>{ try{ rails(); }catch(e){} },300); });
let ADS_LOADED=false;
function adsFill(){
  adAnchor(); try{ rails(); }catch(e){}
  if(!adsOn() || AD_DEMO) return;
  if(!ADS_LOADED){ ADS_LOADED=true; const sc=document.createElement("script"); sc.async=true; sc.crossOrigin="anonymous"; sc.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+encodeURIComponent(SITE.adsClient); document.head.appendChild(sc); }
  document.querySelectorAll(".ad[data-ad]:not([data-done])").forEach(el=>{ if(!el.parentElement||!el.parentElement.offsetWidth) return;   /* nunca en un pie oculto */
    const slot=SITE.adsSlots[el.dataset.ad]; el.dataset.done="1"; if(!slot){ el.remove(); return; }
    const ins=document.createElement("ins"); ins.className="adsbygoogle"; ins.style.display="block"; ins.dataset.adClient=SITE.adsClient; ins.dataset.adSlot=slot; ins.dataset.adFormat="auto"; ins.dataset.fullWidthResponsive="true"; el.appendChild(ins);
    try{ (window.adsbygoogle=window.adsbygoogle||[]).push({}); }catch(e){} });
}
const srcTx = () => { const v=/^\d{4}-\d\d-\d\d/.exec((D&&D.version)||""), u=v?fmdDay(v[0]):"";
  return L(`Goles, partidos, selección, Champions y trayectorias: Wikipedia y Wikidata, actualizados cada semana${u?` (última: ${u})`:""}. Rojas: Transfermarkt (jun. 2026). Asistencias: Transfermarkt (oct. 2025), solo retirados; títulos, solo en parte de la base.`,`Goals, appearances, caps, Champions League and careers: Wikipedia and Wikidata, updated weekly${u?` (last: ${u})`:""}. Red cards: Transfermarkt (Jun 2026). Assists: Transfermarkt (Oct 2025), retired players only; titles, part of the database only.`); };
function gFoot(){ let f=document.getElementById("gfoot"); if(!f){ f=document.createElement("footer"); f.id="gfoot"; f.className="sfoot gfoot"; app.after(f); }
  f.innerHTML=`<nav><a href="#legal">Aviso legal</a><a href="#privacidad">Privacidad</a><a href="#cookies">Cookies</a><span class="fbtns">${fmodeBtn()}${langBtn()}</span></nav>${adSlot("game")}${bugLink()}<p>© ${new Date().getFullYear()} ${esc(SITE.name)} · El juego original</p><p class="src">${srcTx()}</p>`; }
/* aviso de errores: abre el correo con la versión y la pantalla ya escritas */
const bugHref = () => `mailto:${SITE.bugs}?subject=${encodeURIComponent(L("Error en Formidable.fut","Bug in Formidable.fut"))}&body=${encodeURIComponent(L("¿Qué ha pasado?","What happened?")+"\n\n\n---\n"+L("Versión","Version")+" "+APP_V+" · "+((location.hash||"#").slice(1).split("/")[0]||L("portada","home")))}`;
const bugLink = () => SITE.bugs?`<p class="bugl"><a href="#" data-bug>${L("¿Has visto un error? Avísanos","Spotted a mistake? Let us know")}</a></p>`:"";
document.addEventListener("click",e=>{ const a=e.target.closest&&e.target.closest("[data-bug]"); if(a) a.href=bugHref(); },true);
const siteFoot = (kofi=true) => `<footer class="sfoot">${kofi?kofiBox():""}<nav><a href="${L("como-se-juega.html","how-to-play.html")}">${L("Cómo se juega","How to play")}</a><a href="#legal">Aviso legal</a><a href="#privacidad">Privacidad</a><a href="#cookies">Cookies</a><span class="fbtns">${fmodeBtn()}${langBtn()}</span></nav>${bugLink()}${SITE.domain?`<p class="fweb" data-noi18n>${esc(SITE.domain)}</p>`:""}<p>© ${new Date().getFullYear()} ${esc(SITE.name)}. El juego original. Web independiente, sin relación con clubes, ligas ni federaciones. Los nombres de futbolistas y clubes se usan solo como datos informativos.</p><p class="src">${srcTx()}</p></footer>`;
const ARRW = '<svg class="arw" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FOTOS_LOCALES = {};
const FOTO_API = { base: "", url: p => null };
const fotoDe = p => p.foto || FOTOS_LOCALES[p.n] || (FOTO_API.base ? FOTO_API.url(p) : null);

const COL = {blanco:"#ffffff",negro:"#111111",rojo:"#d62828",azul:"#1d4ed8",celeste:"#7cc6f2",amarillo:"#ffd60a",verde:"#1f8a4c",granate:"#7a1530",morado:"#6b2fa3",naranja:"#f28c1b",rosa:"#f5a3c7",dorado:"#c9a227"};
const BASE = {celeste:"azul",dorado:"amarillo"};
const POS = {POR:"Portero",DEF:"Defensa",MED:"Centrocampista",DEL:"Delantero"};
const TOP5 = ["ESP","ENG","ITA","GER","FRA"];
const CLUB_AL = {fcb:["barca","barça"],atm:["atleti","atletico"],mun:["man utd","man united","united"],mci:["man city","city"],tot:["spurs"],int:["inter"],mil:["milan"],bay:["bayern"],juv:["juve"],bvb:["dortmund"],b04:["leverkusen"],psg:["paris"],om:["marsella","marseille"],oly:["lyon"],rbl:["leipzig"],bmg:["gladbach"],ath:["athletic bilbao","bilbao"],rso:["la real"],bet:["betis"],ein:["frankfurt"],nfo:["forest"],wol:["wolves"],sev:["sevilla"]};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/ı/g,"i").replace(/ø/g,"o").replace(/ł/g,"l").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const rnd = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const store = {
  get(k,d){ try{ const v=localStorage.getItem("ffut:"+k); return v==null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem("ffut:"+k,JSON.stringify(v)); }catch(e){} }
};
/* ===== Traducción al inglés: textos de la interfaz (español → inglés) ===== */
const I18N_EN = {
// portada y navegación
"Minijuegos de fútbol":"Football minigames","Juegos":"Games","Elige y juega":"Pick one and play","Partida personalizada":"Custom match","1 jugador":"1 player","Multijugador":"Multiplayer","Online o en local":"Online or local","Jugar con amigos":"Play with friends","Continuar partida personalizada":"Continue custom match","Continuar partida":"Continue match","Volver a la sala":"Back to the room","Mezcla":"Mix","Personalizada":"Custom","Elige juegos y rondas · salen al azar":"Pick games and rounds · they come up at random","Online":"Online","Local":"Local","Cada uno en su móvil · sala con código":"Everyone on their phone · room with a code","Un solo móvil · en voz alta, por turnos o en duelo":"One phone · out loud, in turns or head to head","Día":"Day","Noche":"Night","Cambiar modo día/noche":"Toggle day/night mode","Volver":"Back","Ir a un juego":"Go to a game",
"Datos de Wikipedia y Wikidata, revisados y actualizados cada semana. Cifras oficiales (club + selección absoluta); \"?\" donde no hay dato fiable. Si ves un dato mal, dímelo y lo corrijo.":"Data from Wikipedia and Wikidata, reviewed and updated weekly. Official figures (club + senior national team); \"?\" where there is no reliable figure. If you spot a mistake, let me know and I'll fix it.",
"No se pudieron cargar los datos. Recarga la página.":"Couldn't load the data. Reload the page.",
"Aviso legal":"Legal notice","Privacidad":"Privacy","Cookies":"Cookies","Publicidad":"Advertisement","Invítame a un café":"Buy me a coffee","Ayuda a mantener Formidable gratis":"Help keep Formidable free",
". El juego original. Web independiente, sin relación con clubes, ligas ni federaciones. Los nombres de futbolistas y clubes se usan solo como datos informativos.":". The original game. Independent website, not related to any club, league or federation. Player and club names are used only as factual information.",
// reto diario
"Reto diario":"Daily challenge","Reto diario · #":"Daily challenge · #","Juega el reto de hoy":"Play today's challenge","5 minijuegos · los mismos para todos":"5 minigames · the same for everyone","5 minijuegos · Demuestra lo que sabes":"5 minigames · Show what you know","Vuelve mañana a por otro":"Come back tomorrow for another","Continuar ·":"Continue ·","Empezar reto":"Start challenge","Compartir resultado":"Share result","Resultado copiado":"Result copied","No se pudo copiar":"Couldn't copy","Racha":"Streak","Mejor racha":"Best streak","Siguiente reto":"Next challenge","Hoy":"Today","Siguiente":"Next","Ver resultado":"See result",
"Cinco minijuegos, los mismos para todo el mundo. Un intento al día. Comparte tu resultado y mantén la racha.":"Five minigames, the same for everyone. One attempt a day. Share your result and keep your streak going.",
"Reto diario":"Daily challenge",
// nombres y lemas de juegos
"Conexión":"Connection","Un jugador, dos clubes":"One player, two clubs","Dos clubes. Di cualquier jugador que haya jugado en ambos.":"Two clubs. Name any player who played for both.",
"Compatriota":"Compatriot","Mismo país, mismos clubes":"Same country, same clubs","Un jugador y dos de sus clubes. Di otro de su país que pasara por los dos.":"A player and two of his clubs. Name another player from his country who played for both.",
"El mote":"Nickname","¿Quién es «El Bicho»?":"Who is “El Bicho”?","Sale un apodo de un futbolista, un equipo o una selección. ¿De quién es?":"A nickname of a player, club or national team appears. Whose is it?",
"Trayectoria":"Career path","Adivina por su carrera":"Guess from his career","Sus clubes, en orden. ¿Quién es? Cada fallo descubre los años de un club.":"His clubs, in order. Who is he? Each miss reveals the years at one club.","Estos son sus clubes, en orden. ¿Quién es?":"These are his clubs, in order. Who is he?","Cada fallo descubre los años de un club.":"Each miss reveals the years at one club.",
"Compañeros":"Teammates","Compañero de los dos":"Teammate of both","Dos jugadores. Di uno que haya jugado con ambos a la vez, en un club o en la selección.":"Two players. Name one who played with both at the same time, at a club or for the national team.",
"Cuadrícula 3x3":"3x3 Grid","Cuadrícula":"Grid","Clubes × países":"Clubs × countries","Cruza clubes y países: un jugador por casilla.":"Cross clubs and countries: one player per square.",
"Top 5":"Top 5","Los cinco mejores":"The top five","Un ranking: goleadores, títulos, Champions… Di los cinco primeros.":"A ranking: scorers, titles, Champions League… Name the top five.",
"Jugador oculto":"Hidden player","Destapa su nombre":"Reveal his name","Su nombre se destapa con cada fallo.":"His name is revealed with each miss.",
"Adivina por pistas":"Guess from clues","Por pistas":"By clues","Su carrera, pista a pista":"His career, clue by clue","Su carrera, pista a pista. Seis intentos.":"His career, clue by clue. Six attempts.",
"Impostor":"Impostor","Uno no encaja":"One doesn't fit","Seis jugadores, uno no encaja con los demás.":"Six players, one doesn't fit with the rest.",
"Colores":"Colours","Adivina el equipo":"Guess the club","Uno o dos colores: di un equipo que se identifique con ellos.":"One or two colours: name a club identified with them.",
"Comparador":"Compare","Atributo a atributo":"Attribute by attribute","Cada intento revela lo que comparte con el jugador secreto.":"Each guess reveals what it shares with the secret player.",
"Mayor o menor":"Higher or lower","¿Más o menos?":"More or less?","Dos jugadores y una estadística. ¿El primero tiene más o menos que el segundo?":"Two players and a stat. Does the first have more or less than the second?",
"Versus":"Versus","5 cartas, 5 temas":"5 cards, 5 topics","Te tocan 5 futbolistas. En cada tema juegas uno: gana quien tenga más. Cada carta, una sola vez.":"You get 5 players. In each topic you play one: the highest wins. Each card only once.",
"Letra":"Letter","Empiezan por…":"Starting with…","Sale una letra: di jugadores que empiecen por ella (nombre o apellido por el que se le conoce).":"A letter appears: name players starting with it (first name or the surname they're known by).",
"Ping Pong":"Ping Pong","Por turnos, 30 s":"In turns, 30 s","Un equipo histórico o una lista. Por turnos, di un jugador; si se te acaba el tiempo, fuera.":"A historic team or a list. In turns, name a player; if your time runs out, you're out.",
"Mina":"Mine","Cuidado dónde pisas":"Watch your step","Un tema con jugadores prohibidos escondidos. Por turnos; si dices una mina, ¡boom!":"A topic with hidden forbidden players. In turns; say a mine and boom!",
"¿Quién da más?":"Who bids more?","Puja y demuéstralo":"Bid and prove it","Un tema y 30 segundos. ¿Cuántos eres capaz de decir? Apuesta y demuéstralo.":"A topic and 30 seconds. How many can you name? Bid and prove it.",
"Minigol":"Minigoal","Clava el puesto":"Hit the exact rank","3 hoyos":"3 holes","Un ranking y un puesto: di quién crees que es. Cuantos menos puestos te quedes, mejor. Tres hoyos.":"A ranking and a position: say who you think it is. The closer, the better. Three holes.","3 hoyos por ronda; gana quien menos sume":"3 holes per round; lowest score wins","3 hoyos por ronda, los mismos para todos · gana quien menos sume":"3 holes per round, the same for everyone · lowest score wins","3 hoyos por ronda, los mismos para todos · 100 puntos menos 5 por cada puesto de distancia":"3 holes per round, the same for everyone · 100 points minus 5 per place away","Tres hoyos. En cada uno sale un ranking y un puesto: por turnos, y sin que miren los demás, escribís quién creéis que es. Sumas a cuántos puestos te quedas. Gana quien menos sume.":"Three holes. Each gives you a ranking and a position: in turns, with no peeking, type who you think it is. You add how many places away you are. Lowest score wins.",
"Goles exactos":"Exact goals","Llega al número justo":"Hit the exact number","Llega al número justo con el menor número de jugadores.":"Hit the exact number with as few players as possible.",
"Reto 1000":"1000 Challenge","Suma goles: de 1000 a 4000":"Add up goals: 1000 to 4000","Coloca 12 jugadores en sus casillas: liga, Champions, selección… De 1000 a 4000 goles.":"Place 12 players in their slots: league, Champions League, national team… From 1000 to 4000 goals.","Reto de goles":"Goals challenge",
"Conexión (3 equipos)":"Connection (3 clubs)","Conexión · 2 equipos":"Connection · 2 clubs","Conexión · 3 equipos":"Connection · 3 clubs","3 equipos":"3 clubs",
// botones y estados comunes
"Me rindo":"I give up","¿Rendirte? Perderás este reto.":"Give up? You'll lose this challenge.","¿Rendirte? Pierdes esta ronda.":"Give up? You lose this round.","¿Terminar sin puntos?":"End without points?","Terminar ronda":"End round","Terminar partida":"End match","Terminar duelo":"End duel","Terminar reto":"End challenge","Otra":"Another","Otra vez":"Again","Otra partida":"Another match","Otra igual":"Same again","Cambiar juegos":"Change games","Nueva cuadrícula":"New grid","Nuevo número":"New number","Nuevo tema":"New topic","Otro tema":"Another topic","Siguiente tema":"Next topic","Siguiente ronda":"Next round","Empezar":"Start","Empezar partida":"Start match","Revancha":"Rematch","Salir":"Leave","Cancelar":"Cancel","Sí":"Yes","No":"No","Todos":"All","Ninguno":"None","Rondas":"Rounds","Jugadores":"Players","Juegos ":"Games ","Ver clasificación":"See standings","Clasificación":"Standings","Resultado":"Result","Ronda terminada":"Round over","Tema agotado":"Topic exhausted","En pausa":"Paused","Preparando…":"Getting ready…","Repartiendo…":"Dealing…","Conectando…":"Connecting…","Conectando con el servidor…":"Connecting to the server…",
"¡Superado!":"Done!","Fallado":"Missed","¡Correcto!":"Correct!","¡Acertado!":"Got it!","¡Bien visto!":"Well spotted!","¡Clavado!":"Spot on!","¡Conseguido!":"Done it!","¡Copiado!":"Copied!","¡Golazo!":"Golazo!","¡Hecho!":"Done!","¡Lo tienes!":"You got it!","¡Perfecto!":"Perfect!","¡Pillado!":"Caught!","¡Vamos!":"Let's go!","¡Punto para ti!":"Point for you!","¡Ronda para ti!":"Round to you!","¡Reto superado!":"Challenge complete!","¡Top 5 completo!":"Top 5 complete!","¡Cuadrícula completa!":"Grid complete!","¡Cuadrícula completa entre todos!":"Grid completed together!","¡Los has dicho todos!":"You named them all!","¡Ganaste a Formidabot!":"You beat Formidabot!","Gana Formidabot":"Formidabot wins","Ronda para Formidabot":"Round to Formidabot","¡YA!":"DONE!","¡DICHO!":"SAID!","¡Repetido!":"Repeated!","¡Mientes!":"You're lying!","«¡Mientes!»":"“You're lying!”",
"✓ ¡Bien!":"✓ Nice!","✕ Fallo":"✕ Miss","⏱ Se acabó el tiempo":"⏱ Time's up","Se acabó el tiempo":"Time's up","⏱ Sin tiempo":"⏱ Out of time","⏱ Tiempo":"⏱ Time","▲ Más":"▲ More","▼ Menos":"▼ Less","Te rendiste":"You gave up","Te has rendido":"You gave up","Te has retirado":"You gave up","Te quedaste corto":"You fell short","No llegaste":"You didn't make it","Sin intentos":"No attempts left","No cuenta":"Doesn't count","no cuenta":"doesn't count","no vale":"not valid","ya estaba":"already there","ya está":"is already in","ya se ha dicho":"has already been said","no cumple":"doesn't fit","No se puede repetir":"Can't repeat","Es el mismo jugador":"It's the same player","Ese no era":"That wasn't it","No está en la base (aún).":"Not in the database (yet).","sin dato":"no data","Tú":"You","(tú)":"(you)","Tú tienes":"You have","Récord":"Record","· Récord":"· Record","· Mejor":"· Best","Racha de":"Streak of","🔥 Racha de":"🔥 Streak of","racha":"streak","Mejor":"Best","rondas superadas":"rounds passed","Fin del reto…":"Challenge over…","¿Te rindes en este reto?":"Give up this challenge?","¿Terminar la ronda sin puntos?":"End the round with no points?",
"Escribe un jugador…":"Type a player…","Escribe un club…":"Type a club…","Escribe un equipo…":"Type a club…","Escribe una selección…":"Type a national team…","Sigue escribiendo… (":"Keep typing… (","Elige…":"Choose…","Elige un jugador":"Pick a player","Elige casilla":"Pick a slot","elige casilla":"pick a slot","elige uno":"pick one","Fact Checker":"Fact Checker","No lo sé · Fallo":"Don't know · Miss","Responde":"Answer","Pulsa tu nombre antes que nadie y escribe tu respuesta. Si fallas, no puedes volver a pulsar hasta que fallen los demás; si aciertas, sigues pudiendo pulsar. Gana quien más acierte.":"Tap your name before anyone else and type your answer. If you miss, you can't tap again until everyone else misses; if you're right, you can keep tapping. Most correct answers wins.",
// pistas, atributos
"Posición":"Position","Selección":"National team","Títulos":"Titles","Tarjetas rojas":"Red cards","Rojas en clubes":"Club red cards","tarjetas rojas en clubes":"red cards for clubs","asistencias en clubes":"assists for clubs","Todos tienen 6 o más rojas en clubes":"All have 6+ club red cards","Más veterano":"Older","En activo":"Active","en activo":"active","Sigue en activo":"Still active","Sigue en activo (sin equipo ahora mismo)":"Still active (currently without a club)","Retirado en":"Retired in","Nacido en":"Born in","nacido en":", born in",", nacido en":", born in","Debutó como profesional en":"Turned professional in","Jugó en":"Played for","No jugó en":"Didn't play for","Pasó por":"Played for","También jugó en":"Also played for","Clubes en los que ha jugado":"Clubs he played for","Clubes en su carrera":"Clubs in his career","Clubes en común":"Clubs in common","Ligas en común":"Leagues in common","Clubes confirmados:":"Confirmed clubs:","Ligas confirmadas:":"Confirmed leagues:","Nunca en":"Never at","Nunca en la":"Never in the","Volvió":"Came back","Nunca volvió":"Never came back","Volvió a un club":"Returned to a club",", y volvió a uno de ellos":", and returned to one of them","Un solo club en su carrera":"A one-club player","goles en su carrera":"career goals","goles con su selección":"international goals","goles en Champions":"Champions League goals","partidos en su carrera":"career appearances","partidos oficiales":"official appearances","asistencias en su carrera":"career assists","tarjetas rojas":"red cards","títulos":"titles","títulos en su carrera":"career titles","Se desbloquea si fallas":"Unlocks if you miss","Acertado en el intento":"Solved on attempt","Cada fallo desbloquea una pista nueva. Tienes 6 intentos.":"Each miss unlocks a new clue. You have 6 attempts.","Adivina el jugador. Cada fallo destapa más. Tienes 6 intentos.":"Guess the player. Each miss reveals more. You have 6 attempts.","Di un jugador y verás qué comparte con el secreto.":"Name a player and see what he shares with the secret one.","no. ▲ el secreto tiene más (o nació después), ▼ menos.":"no. ▲ the secret one has more (or was born later), ▼ less.","¿Quién es?":"Who is he?","¿Qué jugador es?":"Which player is it?","¿Qué equipo es?":"Which club is it?","¿Qué selección es?":"Which national team is it?","¡Era":"It was","Una solución posible:":"A possible answer:",". Una solución posible era:":". A possible answer was:","Valía, por ejemplo,":"For example,","Valían, por ejemplo:":"Valid answers included:","Por ejemplo, valía":"For example,","Faltaban, por ejemplo:":"Missing, for example:","Minas prohibidas:":"Forbidden mines:","Las casillas vacías muestran una respuesta posible.":"Empty squares show a possible answer.",
"1 intento":"1 attempt","3 intentos":"3 attempts","9 intentos":"9 attempts","12 intentos":"12 attempts","(puedes fallar 3). Ganas si la completas.":"(you can miss 3). You win by completing it.","Reto diario: consigue una racha de":"Daily challenge: get a streak of","o más</b> para superarlo.":"or more</b> to beat it.","Necesitabas":"You needed","3 fallos":"3 misses","6 pistas":"6 clues","9 casillas":"9 squares","12 casillas":"12 slots","Un solo intento.":"Only one attempt.","Tres intentos.":"Three attempts.","Sin límite de fallos.":"No limit on misses.","Sin límite de intentos.":"No limit on attempts.","fallos restantes":"misses left","menos intentos":"fewer attempts","Cuenta el color base: celeste vale como azul. Tres intentos.":"Base colour counts: sky blue counts as blue. Three attempts.","Un solo color: di un equipo que se identifique":"One colour: name a club identified","solo con este color":"with this colour only","estos dos colores":"these two colours","como seña de identidad.":"as its trademark.","(como el Liverpool con el rojo).":"(like Liverpool with red).","Di un equipo que tenga":"Name a club with","Sin color único":"No single colour",
"blanco":"white","negro":"black","rojo":"red","azul":"blue","celeste":"sky blue","amarillo":"yellow","verde":"green","granate":"maroon","morado":"purple","naranja":"orange","rosa":"pink","dorado":"gold",
"Portero":"Goalkeeper","Defensa":"Defender","Centrocampista":"Midfielder","Delantero":"Forward",
"Rellena cada casilla con un jugador que cumpla su fila":"Fill each square with a player who fits its row","su columna. No puedes repetir jugadores. Tienes":"its column. You can't repeat players. You have","para las 9 casillas.":"for the 9 squares.","Toca una casilla para rellenarla.":"Tap a square to fill it.","Esa casilla ya la ha rellenado":"That square was already filled by","Cinco de estos jugadores comparten algo. Toca al que":"Five of these players share something. Tap the one who","encaja. Un solo intento.":"fits. Only one attempt.","Di un jugador que haya jugado en estos":"Name a player who played for these","que haya jugado en estos dos clubes.":"who played for these two clubs.","Di un jugador de la":"Name a player from the","Di un jugador que haya coincidido con":"Name a player who played alongside","en algún club o en su selección (a la vez, no en épocas distintas).":"at a club or for the national team (at the same time, not in different eras).","No coincidió con":"Never played with","No coincidió con ninguno":"Played with neither","Jugó en ambos, pero no es de su misma nacionalidad":"Played for both, but isn't the same nationality","misma nacionalidad":"same nationality","Di los 5.":"Name all 5.","Si hay empate en el 5º puesto, vale cualquiera de ellos.":"If there's a tie for 5th place, any of them counts.","no está en el top 5":"isn't in the top 5","está empatado y ese puesto ya está":"is tied and that spot is already taken","está empatado, pero ese puesto ya lo tienes":"is tied, but you already have that spot","Todos sus goles: clubes + selección":"All his goals: clubs + national team","Goles con su selección":"International goals","Goles en Champions":"Champions League goals","Goles en Champions / Copa de Europa":"Champions League / European Cup goals","Goles en clubes alemanes":"Goals for German clubs","Goles en clubes españoles":"Goals for Spanish clubs","Goles en clubes franceses":"Goals for French clubs","Goles en clubes ingleses":"Goals for English clubs","Goles en clubes italianos":"Goals for Italian clubs","Goles en toda su trayectoria en clubes":"Goals across his whole club career","Goles de liga en LaLiga":"League goals in LaLiga","Goles de liga en la primera división inglesa":"League goals in the English top flight","Goles de liga en la Serie A":"League goals in Serie A","Goles de liga en la primera división francesa":"League goals in the French top flight","Goles de liga en la Bundesliga (desde 1963)":"League goals in the Bundesliga (since 1963)","con su selección":"for his national team","en Champions":"in the Champions League","ligas fuera del top 5":"leagues outside the top 5","Cifra exacta":"Exact figure",
"Pon cada jugador en una casilla (solo cuentan esos goles) y suma":"Put each player in a slot (only those goals count) and reach","Jugadores con 250+ goles. Cada turno eliges entre 2.":"Players with 250+ goals. Each turn you choose between 2.","Jugadores con 300+ goles. Cada turno eliges entre 4.":"Players with 300+ goals. Each turn you choose between 4.","· ¿dónde lo pones?":"· where do you put him?","Jugador":"Player","· jugador":"· player","Final":"Final","Di jugadores y se irán restando sus goles. Llega a":"Name players and their goals will be subtracted. Reach","con el menor número de jugadores. Si uno se pasa, sale en rojo y no cuenta.":"with as few players as possible. If one goes over, it shows in red and doesn't count.","0 goles: no resta nada":"0 goals: subtracts nothing","goles: necesitarás más de uno.":"goals: you'll need more than one.","Nadie en la base tiene exactamente":"Nobody in the database has exactly","con exactamente":"with exactly","Clavado con":"Nailed with","¡Clavado en":"Nailed in","0 exacto":"exactly 0",". Si te pasas, no resta pero cuenta como intento.":". If you go over, it doesn't subtract but counts as an attempt.",". ¡Iguálalo!":". Match it!","Para empatar te quedan":"To tie you have",
"El tema":"The topic","El tema ·":"The topic ·","· llevas":"· you have","· quedan":"· left","Jugadores de":"Players from","Jugadores con":"Players with","Jugadores que empiecen por la":"Players starting with","Jugadores que hayan jugado en":"Players who played in","Jugadores que hayan pasado por":"Players who played for","que hayan jugado en":"who played in","que hayan jugado en la":"who played in the","la selección de":"the national team of","Todos han jugado en la":"All played in the","Todos han pasado por":"All played for","Todos jugaron en":"All played for","Todos son de":"All are from","Todos son":"All are","Todos tienen más de":"All have more than","Todos se han retirado ya":"All have retired","Todos siguen en activo":"All are still active","Todos han pasado por 6 o más clubes":"All played for 6 or more clubs","Todos superan los 800 partidos":"All have over 800 appearances","Todos tienen 100 o más asistencias":"All have 100 or more assists","Todos tienen 20 o más títulos":"All have 20 or more titles","Todos tienen 30 o más goles en Champions":"All have 30 or more Champions League goals","Todos tienen 40 o más goles con su selección":"All have 40 or more international goals","Todos tienen 6 o más tarjetas rojas":"All have 6 or more red cards","Todos volvieron a un club en el que ya habían jugado":"All returned to a club they had already played for","goles o más en su carrera":"or more career goals","20+ títulos":"20+ titles","30+ goles con su selección":"30+ international goals","300 goles o más":"300 goals or more","300+ goles":"300+ goals","6+ clubes":"6+ clubs",
"Máximos goleadores con su selección":"Top international scorers","Máximos goleadores de la Champions":"Champions League top scorers","Máximos goleadores de la historia":"All-time top scorers","Máximos goleadores de la historia de LaLiga":"LaLiga all-time top scorers","Máximos goleadores de la historia de la Bundesliga":"Bundesliga all-time top scorers","Máximos goleadores de la historia de la Serie A":"Serie A all-time top scorers","Máximos goleadores de la historia del Barça":"Barça all-time top scorers","Máximos goleadores de la historia del Real Madrid":"Real Madrid all-time top scorers","Jugadores con más Balones de Oro":"Players with the most Ballon d'Ors","Jugadores con más Champions ganadas":"Players with the most Champions League titles","Jugadores que han ganado el Balón de Oro":"Ballon d'Or winners","Ganadores del Balón de Oro":"Ballon d'Or winners","Jugadores con 40 goles o más con su selección":"Players with 40+ international goals","Jugadores con 40 goles o más en Champions":"Players with 40+ Champions League goals",
"Clubes campeones de Europa (Copa de Europa / Champions)":"European champion clubs (European Cup / Champions League)","Clubes con más Champions / Copas de Europa":"Clubs with the most Champions League / European Cups","Clubes con más Europa League / Copas de la UEFA":"Clubs with the most Europa League / UEFA Cups","Clubes con más Ligas españolas":"Clubs with the most Spanish league titles","Clubes con más Ligas inglesas":"Clubs with the most English league titles","Clubes con más Ligas italianas (Scudettos)":"Clubs with the most Italian league titles (Scudetti)","Clubes con más títulos de campeón de Alemania":"Clubs with the most German league titles","Clubes que han ganado LaLiga":"Clubs that have won LaLiga","Clubes que han ganado la Premier League":"Clubs that have won the Premier League",
"Selecciones campeonas de la Copa América":"Copa América winners","Selecciones campeonas de la Copa África":"Africa Cup of Nations winners","Selecciones campeonas de la Eurocopa":"European Championship winners","Selecciones campeonas del Mundial, la Euro o la Copa América":"World Cup, Euro or Copa América winners","Selecciones campeonas del Mundo":"World Cup winners","Selecciones con más Copas América":"Teams with the most Copa Américas","Selecciones con más Copas África":"Teams with the most Africa Cups","Selecciones con más Eurocopas":"Teams with the most European Championships","Selecciones con más Mundiales":"Teams with the most World Cups","Selecciones que han jugado una final del Mundial":"Teams that have played a World Cup final",
"Alemania campeona del Mundo 2014":"Germany, 2014 world champions","Argentina campeona del Mundo 2022":"Argentina, 2022 world champions","Brasil campeona del Mundo 2002":"Brazil, 2002 world champions","España campeona del Mundo 2010":"Spain, 2010 world champions","Francia campeona del Mundo 2018":"France, 2018 world champions","Italia campeona del Mundo 2006":"Italy, 2006 world champions","de Estambul":"of Istanbul","de Mourinho":"under Mourinho","de la MSN":"of the MSN","del Superdepor":"of Superdepor","del milagro":"of the miracle","del sextete":"of the sextuple","del triplete":"of the treble","de Ronaldinho":"with Ronaldinho","de Maradona":"with Maradona","de Mbappé":"with Mbappé","del doblete":"of the double","España campeona del Mundo 2026":"Spain, 2026 world champions","Francia campeona del Mundo 1998":"France, 1998 world champions","Brasil campeona del Mundo 1994":"Brazil, 1994 world champions","los Invencibles":"the Invincibles",
"españoles":"Spanish","brasileños":"Brazilian","marfileños":"Ivorian","marroquíes":"Moroccan","Arabia Saudí":"Saudi Arabia","Irán":"Iran","Malí":"Mali","Panamá":"Panama","Perú":"Peru","Rumanía":"Romania","Sudáfrica":"South Africa","Sudán":"Sudan","Túnez":"Tunisia","Etiopía":"Ethiopia","Unión Soviética":"Soviet Union","Irlanda del Norte":"Northern Ireland","Estrella Roja":"Red Star Belgrade","Steaua Bucarest":"Steaua Bucharest","Núremberg":"Nuremberg",
// mayor o menor, versus, mina, letra, ping pong, qdm
"¿El segundo tiene más o menos…":"Does the second have more or less…","Le toca a":"Up next:","Turno de":"Turn:","Te toca.":"Your turn.","Te toca,":"Your turn,","Pasa el móvil a":"Pass the phone to","Pasando a":"Passing to","Los demás se han retirado":"Everyone else is out","Todos se han rendido":"Everyone gave up","Te has rendido.":"You gave up.","; que los demás no miren":"; no peeking, everyone else",": ver mis cartas":": see my cards","Tus cartas:":"Your cards:","Elige la carta que juegas en este tema (cada carta solo se usa una vez):":"Pick the card you play for this topic (each card is used only once):","· gana quien tenga más…":"· highest wins…","A cada uno le tocan 5 futbolistas. En cada tema, por turnos y sin que miren los demás, elegís qué carta jugáis; luego se destapan. Gana el tema quien tenga más. Cada carta solo se usa una vez.":"Everyone gets 5 players. For each topic, in turns and without the others looking, you choose which card to play; then they're revealed. The highest wins the topic. Each card is used only once.","Empate: punto para los dos":"Tie: a point each","Empate en cabeza":"Tie at the top","Empate entre todos":"Everyone tied","Punto para":"Point for","Ronda para":"Round to","Nadie puntúa":"Nobody scores","Esta ronda queda desierta":"Nobody wins this round",
"Una mina es":"A mine is","Una mina jugó":"A mine played","Una mina sigue":"A mine is still","Una mina tiene":"A mine has","minas jugaron":"mines played","minas siguen":"mines are still","minas son":"mines are","minas tienen":"mines have","Te lo han pisado":"Someone took it first","dicho en alto":"said out loud","dichos en alto":"said out loud","dichos":"said","dicho":"said","En voz alta":"Out loud","en alto":"out loud","es el último en pie":"is the last one standing","Último en pie":"Last one standing","ha sido":"was","Ha dicho":"Said","Has sido":"You were","se ha rendido":"gave up","se han rendido":"gave up","rendición":"surrender","Letra a letra":"Letter by letter","Cualquier jugador de la base, uno por turno.":"Any player in the database, one per turn.","Solo jugadores con 150+ goles, uno por turno.":"Only players with 150+ goals, one per turn.","Solo cuentan los de nuestra base.":"Only players in our database count.",". Solo cuentan los que estén en nuestra base.":". Only players in our database count.","Si no aparece, no está en nuestra base: decidid vosotros.":"If it doesn't show up, it isn't in our database: you decide.","No quedan más en la base: punto para los que siguen vivos":"No more left in the database: a point for those still standing",
"Por turnos, cada uno escribe un jugador del tema en su tiempo (fallar no penaliza). Si se te acaba el tiempo, quedas eliminado. Gana el último en pie.":"In turns, each person types a player for the topic within their time (misses aren't penalised). If your time runs out, you're out. Last one standing wins.","Por turnos, decid jugadores del tema. Hay minas escondidas: quien pise una queda eliminado y cambia el tema. 30 s por turno. Gana el último en pie.":"In turns, name players for the topic. There are hidden mines: whoever steps on one is out and the topic changes. 30 s per turn. Last one standing wins.","Por turnos, cada uno dice si el primer jugador tiene más o menos. Si fallas, quedas eliminado. Gana el último en pie.":"In turns, each person says whether the first player has more or less. Miss and you're out. Last one standing wins.",
"Sale un tema. Por turnos, cada uno dice cuántos sabría decir en 30 segundos, siempre más que el anterior. A quien le toca puede, en vez de pujar, decirle «¡Mientes!» al anterior: ese tendrá que demostrarlo.":"A topic appears. In turns, each person says how many they could name in 30 seconds, always more than the previous bid. Instead of bidding, the next person can say “You're lying!” to the previous one, who then has to prove it.","¿Cuántos sabrías decir en":"How many could you name in","¿Cuántos eres capaz de decir en":"How many can you name in","¿Cuántos haces,":"How many can you do,","¿Cuántos?":"How many?","Sube la puja de":"Raise the bid of","Sube la puja o dice «¡Mientes!»":"Raises the bid or says “You're lying!”","o dile «¡Mientes!».":"or tell them “You're lying!”.","le ha dicho «¡Mientes!».":"told them “You're lying!”.","dice que miente.":"says they're lying.","al anterior, que tendrá que demostrarlo":"to the previous one, who has to prove it","¿Quién tiene que demostrarlo?":"Who has to prove it?","tiene que decir":"has to name","que decir":"to name","¿Lo ha conseguido":"Did they make it","Nadie ha pujado aún":"No bids yet","diciendo cuántos sabría decir en":"saying how many they could name in","s y seguís en orden. A quien le toca, sube la puja o le dice":"s and continue in order. Whoever's turn it is raises the bid or tells","pujas por turnos; el siguiente sube o dice «¡Mientes!»":"bids in turns; the next one raises or says “You're lying!”","pujas por turnos · el siguiente sube o dice «¡Mientes!» · 30 s para escribirlos":"bids in turns · the next one raises or says “You're lying!” · 30 s to type them",". Contadlo en alto; aquí podéis comprobar los dudosos.":". Count out loud; you can check the doubtful ones here.","s · podéis seguir comprobando arriba":"s · you can keep checking above","¡Quién lo ha dicho primero?":"Who said it first?","¿Quién lo ha dicho primero?":"Who said it first?","¿Quién ha dicho":"Who said","Mirad todos la pantalla. Quien lo sepa, que lo diga y lo escriba. Si es correcto, elegís quién se lleva el punto.":"Everyone look at the screen. Whoever knows it says it and types it. If it's right, you choose who gets the point.","quien lo sepa, que lo diga y lo escriba":"whoever knows it says it and types it","A ver quién es más rápido":"Let's see who's fastest","Al mejor de 5":"Best of 5",
// multijugador local
"El más rápido":"Fastest wins","Experto":"Expert","Por pistas · Experto":"By clues · Expert","Por pistas (Experto)":"By clues (Expert)","Sale cualquier jugador de la base. Cada fallo, una pista nueva. 6 intentos.":"Expert mode: any player in the database can come up, including lesser-known ones. Each miss unlocks a clue. 6 attempts.","Por puntos":"Points","completarlo da 100 · extra por acabar antes y con menos jugadores · los fallos no cuentan":"completing it gives 100 · bonus for finishing first and using fewer players · misses don't count","puntos por casilla rellenada · extra por completarla antes":"points per filled square · bonus for completing it first","punto para el primero que acierte":"one point for the first correct answer","todos pueden acertar · 100 + hasta 100 por rapidez · tras el primer acierto quedan 20 s":"everyone can score · 100 + up to 100 for speed · 20 s left after the first correct answer","Esperando a que respondan los demás…":"Waiting for the others to answer…","Aciertan":"Correct:","Acierta":"Correct:","+ Añadir jugador":"+ Add player","Tu nombre":"Your name","¿Cómo te llamas?":"What's your name?","Duelo por turnos":"Turn-based duel","Duelo sin ganador":"Duel with no winner","Duelo · Goles exactos":"Duel · Exact goals","Por turnos":"In turns","Jugad juntos":"Play together","1 de 6":"1 of 6","Mismo número para todos. Por turnos, cada uno dice un jugador y se restan sus goles. Gana quien clave el 0 con menos jugadores.":"Same number for everyone. In turns, each person names a player and his goals are subtracted. Whoever hits 0 with the fewest players wins.",". Por turnos: di un jugador y se restan sus goles. Si te pasas, no cuenta pero gastas turno.":". In turns: name a player and his goals are subtracted. If you go over, it doesn't count but you lose your turn.",". Todos a la vez: gana quien clave el 0 en":". All at once: whoever hits 0 in","El más cerca del 0":"Closest to 0","ha clavado el 0":"hit 0 exactly","Nadie llega al objetivo":"Nobody reaches the target","Por turnos · gana quien lo supere con más goles":"In turns · whoever beats it with the most goals wins","jugadores al azar para cada uno · gana quien lo supere con más goles":"random players each · whoever beats it with the most goals wins","Cada uno tiene sus propios jugadores y casillas. Por turnos, colocad un jugador cada vez. Gana quien supere el objetivo; si lo superan varios, el que más goles sume.":"Everyone has their own players and slots. In turns, place one player at a time. Whoever beats the target wins; if several do, the one with the most goals.","todos a la vez · gana quien clave el 0 en menos intentos":"all at once · whoever hits 0 in the fewest attempts wins","todos a la vez, en pantalla dividida":"all at once, on a split screen","uno a uno · si se te acaba el tiempo o pisas una mina, fuera · Mayor o menor: gana la mejor racha":"one at a time · run out of time or step on a mine and you're out · Higher or lower: best streak wins","Te has rendido en este duelo":"You gave up this duel","· te has retirado":"· you gave up","· terminado":"· finished","· ha jugado en":"· played for","Ya no puedes igualar los":"You can no longer match the","Esperando a ver si alguien lo iguala…":"Waiting to see if anyone matches it…","¿Abandonar la partida y volver a la sala?":"Leave the match and go back to the room?","¿Terminar la partida para todos y volver a la sala?":"End the match for everyone and go back to the room?","Terminar partida y volver a la sala":"End match and go back to the room","Elige los juegos y cuántas rondas. Te irán saliendo al azar, uno tras otro.":"Pick the games and how many rounds. They'll come up at random, one after another.","Rondas":"Rounds","de 5 entre todos":"of 5 together","un jugador que ya haya dicho alguien.":"a player someone has already said.","cerca o en parte,":"close or in part,","como mucho.":"at most.","y con":"and with","los demás":"the others","los dos":"both","lo ha adivinado":"guessed it","ha completado el Top 5":"completed the Top 5","ha completado la cuadrícula":"completed the grid","ha abandonado la partida":"left the match","se quedó en":"stopped at","Ronda":"Round","ronda":"round","Partida":"Match","llevas":"you have",
// online
"Sala online":"Online room","Crear sala":"Create room","Unirme con código":"Join with a code","Código":"Code","Código de sala":"Room code","Copiar enlace":"Copy link","Únete a mi sala:":"Join my room:","Buscando la sala":"Looking for the room","No encuentro la sala":"Can't find the room",". Comprueba el código y que el anfitrión tenga la sala abierta en pantalla.":". Check the code and that the host has the room open on screen.","Ese código no es válido. Son 6 caracteres, sin I, L, O ni 0/1.":"That code isn't valid. It's 6 characters, without I, L, O or 0/1.","Sala abierta · deja esta pantalla abierta mientras se unen":"Room open · keep this screen open while people join","Esperando a que el anfitrión empiece…":"Waiting for the host to start…","Esperando a los demás…":"Waiting for the others…","Esperando a que acaben los demás…":"Waiting for the others to finish…","Esperando a que terminen los demás…":"Waiting for the others to finish…","Esperando a que termine la partida. Podrás jugar la siguiente.":"Waiting for the match to end. You'll be able to play the next one.","Esperando a":"Waiting for","intentos. Esperando…":"attempts. Waiting…","El anfitrión ha cerrado la sala.":"The host closed the room.","El anfitrión puede empezar otra":"The host can start another","Se ha perdido la conexión con la sala.":"The connection to the room was lost.","Reconectando… vuelve a esta pantalla":"Reconnecting… come back to this screen","No hay conexión con el servidor de salas. Inténtalo en un momento.":"No connection to the room server. Try again in a moment.","La partida ya ha empezado":"The match has already started","La sala está llena":"The room is full","Demasiados mensajes":"Too many messages","Versión distinta: recarga la página":"Different version: reload the page","Error al crear la sala:":"Error creating the room:","Error al unirse:":"Error joining:","¿Salir de la sala?":"Leave the room?","Solo en la web pública":"Public website only","El online funciona en la versión publicada en internet de Formidable.fut.":"Online play works on the published web version of Formidable.fut.","Cada uno en su móvil. Crea una sala y pasa el código (o el enlace) a tus amigos.":"Everyone on their own phone. Create a room and send the code (or the link) to your friends.","Comprobando quién ha sido el primero…":"Checking who was first…","En pausa: el anfitrión pasará de ronda":"Paused: the host will move to the next round","Aún no han jugado.":"They haven't played yet.","Online · Local":"Online · Local","Cada uno su cuadrícula · gana quien la complete antes":"Everyone their own grid · first to complete it wins","La misma cuadrícula entre todos · puntúa quien más casillas rellene":"One shared grid · whoever fills the most squares scores","La misma cuadrícula entre todos · si la completáis, punto para cada uno":"One shared grid · complete it and everyone gets a point","VS: cada uno la suya · Coop: juntos · Coop VS: juntos, puntúa quien más rellene":"VS: everyone their own · Coop: together · Coop VS: together, whoever fills the most scores","Ves en directo la casilla que ha elegido tu compañero (marco naranja con su nombre).":"You see live the square your teammate picked (orange frame with their name).","una partida normal de 1 jugador para resolverla en equipo, sin puntos":"a normal 1-player game to solve as a team, no points","No se completó.":"Not completed.","Cuadrícula · Coop":"Grid · Coop","Cuadrícula · Coop VS":"Grid · Coop VS","Cuadrícula VS":"Grid VS","Cuadrícula Coop":"Grid Coop","Cuadrícula Coop VS":"Grid Coop VS","Juego online":"Online game","Verde: retos con 3 o más aciertos (mantienen la racha). Marcado: el de hoy.":"Green: challenges with 3 or more correct (they keep your streak). Outlined: today's.","· El juego original":"· The original game","Carrera":"Career","Asistencias":"Assists","Atributos":"Attributes","Abandonar":"Leave","Compartir":"Share","Con":"With","Cuenta":"Counts","Duelo":"Duel","ELIMINADO":"OUT","Empate":"Tie","Empieza":"Starts","Era":"It was","Fallos:":"Misses:","Gana":"Wins","Goles":"Goals","Llevabas":"You had","Llevas":"You have","Mina:":"Mine:","Modo":"Mode","Nacimiento":"Born","Nacionalidad":"Nationality","Nacionalidad:":"Nationality:","Objetivo":"Target","Objetivo:":"Target:","Partidos":"Appearances","Pausar":"Pause","Pujar":"Bid","Rendirse":"Give up","Repetido":"Repeated","Retirado":"Retired","Reto":"Challenge","Rivales":"Opponents","Rondas:":"Rounds:","Solo":"Only","Soy":"I'm","Subasta":"Auction","Sumaste":"You scored","Terminar":"End","Unirme":"Join","Ups":"Oops","Verde":"Green","Catar":"Qatar","Checoslovaquia":"Czechoslovakia","Finlandia":"Finland","Grecia":"Greece","Irak":"Iraq","Irlanda":"Ireland","Islandia":"Iceland","días":"days","COLORES":"COLOURS","COMPARADOR":"COMPARE","COMPATRIOTA":"COMPATRIOT","CONEXIÓN":"CONNECTION","CUADRÍCULA":"GRID","EXACTO":"EXACT","OCULTO":"HIDDEN","PISTAS":"CLUES","RETO":"CHALLENGE","Te faltan":"You still need","En la base hay":"The database has","Hoy":"Today","Anteriores":"Previous","Estadísticas":"Stats","Racha mantenida":"Streak kept","Racha perdida: necesitas 3 o más":"Streak lost: you need 3 or more","Cinco minijuegos, los mismos para todo el mundo. Un intento al día. Con 3 aciertos o más mantienes la racha.":"Five minigames, the same for everyone. One attempt a day. Get 3 or more right to keep your streak.","Todavía no hay retos anteriores. Vuelve mañana.":"No previous challenges yet. Come back tomorrow.","Juega los retos que te perdiste. Cuentan para tus estadísticas la primera vez, pero no para la racha.":"Play the challenges you missed. They count towards your stats the first time, but not your streak.","Jugar":"Play","Retos jugados":"Challenges played","Media por reto":"Average per challenge","Juegos ganados":"Games won","Acierto":"Win rate","Retos con 3+":"Challenges with 3+","Racha · mejor":"Streak · best","Aciertos por reto":"Correct answers per challenge","Continuar reto #":"Continue challenge #","Reto #":"Challenge #","Versión":"Version","Jugar":"Play","uno a uno; si fallas o se te acaba el tiempo, fuera":"one at a time; miss or run out of time and you're out","Club":"Club","intentos":"attempts",
// revisión dic. 2026
"2 equipos":"2 clubs","Jugadores con más partidos en Champions":"Most Champions League appearances","Fichajes más caros de la historia":"Most expensive transfers ever","Jugadores con más partidos en LaLiga":"Most LaLiga appearances","Jugadores con más partidos en el Real Madrid":"Most Real Madrid appearances","Jugadores con más partidos con España":"Most caps for Spain","Máximos goleadores de la selección española":"Spain's all-time top scorers","Máximos goleadores de la selección inglesa":"England's all-time top scorers","Máximos goleadores de la selección argentina":"Argentina's all-time top scorers","Máximos goleadores de la selección brasileña":"Brazil's all-time top scorers","Máximos goleadores de la selección francesa":"France's all-time top scorers","Máximos goleadores de la selección alemana":"Germany's all-time top scorers","Máximos goleadores de la selección portuguesa":"Portugal's all-time top scorers","Máximos goleadores de la historia del Napoli":"Napoli all-time top scorers","Jugadores con más partidos en la Serie A":"Most Serie A appearances","Jugadores con más partidos en el Milan":"Most AC Milan appearances","Selecciones con más goles en los Mundiales":"Teams with the most World Cup goals","Selecciones con más partidos en los Mundiales":"Teams with the most World Cup matches","Selecciones con más partidos en la Eurocopa":"Teams with the most Euros matches","Clubes con más puntos en la historia de LaLiga":"Clubs with the most LaLiga points ever","Clubes con más puntos en la historia de la Premier League":"Clubs with the most Premier League points ever","Clubes con más puntos en la historia de la Champions":"Clubs with the most Champions League points ever","Jugadores con más asistencias en la Premier League":"Most Premier League assists","Jugadores con más partidos en la Premier League":"Most Premier League appearances","Porteros con más porterías a cero en la Premier League":"Goalkeepers with the most Premier League clean sheets","Jugadores que han ganado un Mundial":"Players who have won a World Cup","años (por edad)":"years (by age)","clubes en su carrera":"clubs in his career","goles en clubes españoles":"goals for Spanish clubs","goles en clubes ingleses":"goals for English clubs","Más joven":"Younger","Goles por partido":"Goals per match","✕ Rendirse":"✕ Give up","y":"and","Ha jugado en ambos, pero no es de su misma nacionalidad":"Played for both, but isn't the same nationality","Todos los jugadores":"All players","Cambiar modo":"Change mode","Modo noche":"Night mode","Modo oro":"Gold mode","Modo día":"Day mode","Oro":"Gold","Café":"Coffee","Invítame a un café (muy pronto)":"Buy me a coffee (coming soon)","Muy pronto · Ayuda a mantener Formidable gratis":"Coming soon · Help keep Formidable free","Las donaciones llegarán muy pronto. ¡Gracias!":"Donations are coming very soon. Thank you!","Anuncio":"Ad","Cerrar anuncio":"Close ad","Anuncio fijo inferior":"Fixed bottom ad","320×50 · vuelve en cada pantalla":"320×50 · returns on every screen","Anuncio a pantalla completa":"Full-screen ad","AdSense lo enseña al cambiar de página, como mucho cada pocos minutos":"AdSense shows it when changing page, every few minutes at most","para las 9 casillas (puedes fallar 3). Ganas si la completas.":"for the 9 squares (you can miss 3). You win by completing it.","Nombre oculto":"Hidden name","goles: te pasas":"goals: too many","¡FORMIDABLE!":"FORMIDABLE!","¡Formidable!":"Formidable!","Máximos goleadores de los Mundiales":"World Cup top scorers","Máximos goleadores de la Eurocopa":"European Championship top scorers","Máximos goleadores de la historia de la Premier League":"Premier League all-time top scorers","Entrenadores con más Champions":"Managers with the most Champions League titles","Clubes con más Copas del Rey":"Clubs with the most Copa del Rey titles","Clubes con más Ligas francesas":"Clubs with the most French league titles","Clubes con más Ligas portuguesas":"Clubs with the most Portuguese league titles","Clubes con más Ligas neerlandesas":"Clubs with the most Dutch league titles","Clubes con más Copas Libertadores":"Clubs with the most Copa Libertadores titles","Clubes con más Supercopas de Europa":"Clubs with the most UEFA Super Cups","Selecciones con más Copas Asiáticas":"Teams with the most Asian Cups","Máximos goleadores de la historia del Liverpool":"Liverpool all-time top scorers","Máximos goleadores de la historia del Manchester United":"Manchester United all-time top scorers","Máximos goleadores de la historia del Arsenal":"Arsenal all-time top scorers","Máximos goleadores de la historia de la Juventus":"Juventus all-time top scorers","Máximos goleadores de la historia del Milan":"AC Milan all-time top scorers","Máximos goleadores de la historia del PSG":"PSG all-time top scorers"
};
const NAT_EN = {ESP:"Spain",ARG:"Argentina",POR:"Portugal",BRA:"Brazil",FRA:"France",ENG:"England",GER:"Germany",ITA:"Italy",NED:"Netherlands",BEL:"Belgium",CRO:"Croatia",URU:"Uruguay",COL:"Colombia",SWE:"Sweden",POL:"Poland",EGY:"Egypt",SEN:"Senegal",NOR:"Norway",KOR:"South Korea",CIV:"Ivory Coast",CMR:"Cameroon",UKR:"Ukraine",WAL:"Wales",CZE:"Czechia",LBR:"Liberia",ALG:"Algeria",GAB:"Gabon",NGA:"Nigeria",MAR:"Morocco",USA:"United States",CAN:"Canada",SLO:"Slovenia",DEN:"Denmark",SRB:"Serbia",GEO:"Georgia",TUR:"Turkey",CHI:"Chile",MEX:"Mexico",JPN:"Japan",BIH:"Bosnia",SUI:"Switzerland",CRC:"Costa Rica",TOG:"Togo",GHA:"Ghana",BUL:"Bulgaria",AUT:"Austria",HUN:"Hungary",SCO:"Scotland",ECU:"Ecuador",GUI:"Guinea",ARM:"Armenia",SVK:"Slovakia",KOS:"Kosovo",COD:"DR Congo",NZL:"New Zealand",RUS:"Russia",IRL:"Ireland",ROU:"Romania",FIN:"Finland",MLI:"Mali",IRN:"Iran",IND:"India",MAS:"Malaysia",UAE:"United Arab Emirates",NIR:"Northern Ireland",ALB:"Albania",AUS:"Australia",BEN:"Benin",BFA:"Burkina Faso",BLR:"Belarus",CPV:"Cape Verde",DOM:"Dominican Republic",GRE:"Greece",HON:"Honduras",IDN:"Indonesia",ISL:"Iceland",ISR:"Israel",JAM:"Jamaica",JOR:"Jordan",KEN:"Kenya",KSA:"Saudi Arabia",LVA:"Latvia",MKD:"North Macedonia",MNE:"Montenegro",PAR:"Paraguay",PER:"Peru",QAT:"Qatar",RSA:"South Africa",SLV:"El Salvador",TCH:"Czechoslovakia",THA:"Thailand",TRI:"Trinidad and Tobago",TUN:"Tunisia",URS:"Soviet Union",UZB:"Uzbekistan",VEN:"Venezuela",YUG:"Yugoslavia",PAN:"Panama",VIE:"Vietnam",PHI:"Philippines",BOL:"Bolivia"};
const CLUB_EN = {"Atlético de Madrid":"Atlético Madrid","Inter de Milán":"Inter Milan","Bayern de Múnich":"Bayern Munich","Hertha Berlín":"Hertha Berlin","Olympique de Lyon":"Olympique Lyonnais","Olympique de Marsella":"Olympique de Marseille","AS Mónaco":"AS Monaco"};
const LIGA_EN = {"Superliga griega":"Greek Super League","Liga rusa":"Russian Premier League","Liga ucraniana":"Ukrainian Premier League","Bundesliga austriaca":"Austrian Bundesliga","HNL croata":"Croatian HNL","Liga argentina":"Argentine Primera","Liga de Catar":"Qatar Stars League","Liga belga":"Belgian Pro League","Liga serbia":"Serbian SuperLiga","Liga suiza":"Swiss Super League","Liga danesa":"Danish Superliga","Liga sueca":"Allsvenskan","Liga noruega":"Eliteserien","Liga checa":"Czech First League","Liga polaca":"Ekstraklasa","Liga rumana":"Romanian Liga I","Liga húngara":"Hungarian NB I","Liga búlgara":"Bulgarian First League","Liga chipriota":"Cypriot First Division","Liga uruguaya":"Uruguayan Primera","Liga chilena":"Chilean Primera","Liga colombiana":"Colombian Primera A","Liga paraguaya":"Paraguayan Primera","Liga ecuatoriana":"Ecuadorian Serie A","Liga peruana":"Peruvian Liga 1","Liga de Emiratos":"UAE Pro League","Superliga china":"Chinese Super League","Liga egipcia":"Egyptian Premier League","Liga marroquí":"Botola","Liga tunecina":"Tunisian Ligue 1"};
/* ===== Idioma: español por defecto en España; inglés traduce la interfaz al vuelo ===== */
const LANG = (()=>{ const s=store.get("lang",null); if(s==="es"||s==="en") return s; if(/bot|crawl|spider|mediapartners/i.test(navigator.userAgent||"")) return "es"; /* buscadores: la portada en su idioma principal */ const n=(navigator.language||"es").toLowerCase(); return /^(es|ca|gl|eu)/.test(n) ? "es" : "en"; })();
document.documentElement.lang = LANG;
const L = (es, en) => LANG==="en" ? en : es;
const langBtn = () => `<button class="lang" type="button" aria-label="${LANG==="en"?"Cambiar a español":"Switch to English"}">${LANG==="en"?"🇪🇸 ES":"🇬🇧 EN"}</button>`;
document.addEventListener("click", e => { const b=e.target.closest && e.target.closest(".lang:not(.fmode)"); if(!b) return;
  const go=()=>{ store.set("lang", LANG==="en"?"es":"en"); location.reload(); }, h=location.hash.slice(1);
  const safe = !h || ["diario","mezcla","mezcla-fin","fiesta","fiesta-turno","fiesta-fin","online","legal","privacidad","cookies"].includes(h);
  if(safe) go(); else askSheet(L("Cambiar el idioma recarga la página y se perderá la partida en curso.","Changing the language reloads the page and the current game will be lost."), L("Cambiar idioma","Change language"), go); });
if(LANG==="en") Object.assign(POS, {POR:"Goalkeeper", DEF:"Defender", MED:"Midfielder", DEL:"Forward"});
const TR = LANG!=="en" ? null : (()=>{ const all=Object.entries(I18N_EN).filter(([k,v])=>k!==v);
  return { ex:new Map(all), pieces:all.filter(([k])=>/\s/.test(k.trim())).sort((a,b)=>b[0].length-a[0].length) }; })();
const trText = t => { const s=t.trim(); if(!s || !/[a-záéíóúñ]/i.test(s)) return t; const r=TR.ex.get(s); if(r!=null) return t.replace(s, r);
  let out=t; for(const [k,v] of TR.pieces){ if(out.includes(k)) out=out.split(k).join(v); }
  for(const [re,v] of TR_RULES) out=out.replace(re,v); return out; };
const TR_RULES = [
  [/^Fallos: /,"Misses: "],[/^Reto (\d000)\b/,"$1 Challenge"],[/^Comparador\b/,"Compare"],[/^Portero (?=y |&)/,"Goalkeeper "],[/^Defensa (?=y |&)/,"Defender "],[/^Centrocampista (?=y |&)/,"Midfielder "],[/^Delantero (?=y |&)/,"Forward "],[/\bminas\b/g,"mines"],[/^Con (?=[A-ZÀ-Þ])/,"With "],[/ ni en /g," or "],[/\b(in|for) the (?=Serie A|Ligue 1|LaLiga|Liga Portugal|Eredivisie|MLS)/g,"$1 "],
[/^Juega en (.+) desde (\d+)$/,"Plays for $1 since $2"],[/^Ahora juega en (.+) desde (\d+)$/,"Now plays for $1 since $2"],[/^Ha pasado por (\d+) clubes/,"Has played for $1 clubs"],[/^No ha jugado en /,"Never played for "],[/^Ha jugado en ambos, pero no es de su misma nacionalidad$/,"Played for both, but isn't the same nationality"],
  [/\bJugador (\d+) de (\d+)/g,"Player $1 of $2"],[/^Jugador (\d+)$/,"Player $1"],[/\bRonda (\d+) de (\d+)/g,"Round $1 of $2"],[/^(\d+) de (\d+)$/,"$1 of $2"],
  [/^Era (.+)$/,"It was $1"],[/Llevabas (\d+) de (\d+) goles\./,"You had $1 of $2 goals."],[/^Versión /,"Version "],[/\bde (\d{4}) a (\d{4})\b/g,"from $1 to $2"],[/\bde (\d{4}) a hoy\b/g,"from $1 to today"],
  [/\(con /g,"(with "],[/ en (?=the )/g," for "],[/ en $/," at "],[/\bRonda (\d+)/g,"Round $1"],[/ vale$/," is valid"],[/\bpuntos\b/g,"points"],[/\bpunto\b/g,"point"],[/\bSubasta\b/g,"Auction"],[/\bare de /g,"are from "],[/\bis de /g,"is from "],[/ en (?=[A-Z0-9])/g," at "],[/ (el|la|los|las) (?=[A-Z0-9])/g," "],[/(\S) y (?=\S)/g,"$1 & "],
  [/\bdos clubes\b/g,"two clubs"],[/\btres clubes\b/g,"three clubs"],[/\ben la base\b/g,"in the database"],[/^En la base hay\b/,"The database has"],[/^Objetivo\b/,"Target"],
  [/\bgoles\b/g,"goals"],[/\bGoles\b/g,"Goals"],[/\bjugadores\b/g,"players"],[/\bjugador\b/g,"player"],[/\bintentos\b/g,"attempts"],[/\bintento\b/g,"attempt"],[/\bfallos\b/g,"misses"],[/\bfallo\b/g,"miss"],
  [/\bclubes\b/g,"clubs"],[/\bdichos\b/g,"said"],[/\bdicho\b/g,"said"],[/\bpartidos\b/g,"matches"],[/\btítulos\b/g,"titles"],[/\bronda\b/g,"round"],[/\bplayed en\b/g,"played for"]];
const TR_ATTR = ["placeholder","aria-label","title"];
function trTree(root){
  if(!TR || !root) return;
  if(root.nodeType===3){ if(root.parentElement && root.parentElement.closest("[data-noi18n],script,style")) return; const v=trText(root.nodeValue); if(v!==root.nodeValue) root.nodeValue=v; return; }
  if(root.nodeType!==1 || root.closest("[data-noi18n],script,style")) return;
  const w=document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType===1 && (n.hasAttribute("data-noi18n") || n.tagName==="SCRIPT" || n.tagName==="STYLE") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for(let n=root; n; n=w.nextNode()){
    if(n.nodeType===3){ const v=trText(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v; }
    else for(const a of TR_ATTR){ const v=n.getAttribute(a); if(v){ const t=trText(v); if(t!==v) n.setAttribute(a,t); } }
  }
}
if(TR){ const obs=new MutationObserver(recs => { for(const r of recs){ if(r.type==="characterData") trTree(r.target); else r.addedNodes.forEach(trTree); } obs.takeRecords(); });
  const start=()=>{ trTree(document.body); obs.observe(document.body, {childList:true, subtree:true, characterData:true}); };
  if(document.body) start(); else document.addEventListener("DOMContentLoaded", start); }
const SIL = '<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="50" cy="38" r="19" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 110c2-26 17-38 36-38s34 12 36 38" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';

let D = null, P = [], byClub = {}, byClubX = {}, FAM = [], CK = [];
/* ¿jugó en el club k? c = clubes principales (con los que se generan retos); cx = cesiones y etapas cortas
   del primer equipo según Wikipedia, que también valen como respuesta */
const inC = (p,k) => p.c.includes(k) || !!(p.cx && p.cx.includes(k));
const app = document.getElementById("app");
/* URL limpia: solo se aprovechan ?sala= (invitación online) y ?cambio=; cualquier otro parámetro se descarta */
const URL_SALA = (()=>{ try{ return (new URLSearchParams(location.search).get("sala")||"").slice(0,12); }catch(e){ return ""; } })();
/* ?cambio= : enlace de un intercambio de cartas (se abre en Álbum → Intercambio) */
const URL_CAMBIO = (()=>{ try{ return (new URLSearchParams(location.search).get("cambio")||"").slice(0,300); }catch(e){ return ""; } })();
const STAT_Q=location.search;   // campaña (?utm_source=…): se lee antes de limpiar la dirección
if(location.search){ try{ history.replaceState(null, "", location.pathname + location.hash); }catch(e){} }
(()=>{ const d=Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML"); if(!d||!d.set) return;
  Object.defineProperty(app,"innerHTML",{configurable:true,get(){return d.get.call(this);},set(v){ const y=window.scrollY; d.set.call(this,v); if(y) window.scrollTo(0,y); if(typeof onlOnRender==="function") try{ onlOnRender(); }catch(e){} }}); })();

const GAMES = [
  {id:"conexion", c:"#2f5fc4", s:"Un jugador, dos clubes", ci:"#ffffff", t:"Conexión", d:"Dos clubes. Di cualquier jugador que haya jugado en ambos.", ic:"link"},
  {id:"compatriota", c:"#d7362f", s:"Mismo país, mismos clubes", ci:"#ffffff", t:"Compatriota", d:"Un jugador y dos de sus clubes. Di otro de su país que pasara por los dos.", ic:"flag"},
  {id:"mote", c:"#8c2f8c", s:"¿Quién es «El Bicho»?", ci:"#ffffff", t:"El mote", d:"Sale un apodo de un futbolista, un equipo o una selección. ¿De quién es?", ic:"quote"},
  {id:"trayectoria", c:"#8a5a2b", s:"Adivina por su carrera", ci:"#ffffff", t:"Trayectoria", d:"Sus clubes, en orden. ¿Quién es? Cada fallo descubre los años de un club.", ic:"path"},
  {id:"companeros", c:"#2f7d6d", s:"Compañero de los dos", ci:"#ffffff", t:"Compañeros", d:"Dos jugadores. Di uno que haya jugado con ambos a la vez, en un club o en la selección.", ic:"mates"},
  {id:"cuadricula", c:"#e5671a", s:"Clubes × países", ci:"#ffffff", t:"Cuadrícula 3x3", d:"Cruza clubes y países: un jugador por casilla.", ic:"grid"},
  {id:"top5", c:"#b8325f", s:"Los cinco mejores", ci:"#ffffff", t:"Top 5", d:"Un ranking: goleadores, títulos, Champions… Di los cinco primeros.", ic:"top"},
  {id:"oculto", c:"#3d4a66", s:"Destapa su nombre", ci:"#ffffff", t:"Jugador oculto", d:"Su nombre se destapa con cada fallo.", ic:"px"},
  {id:"pistas", c:"#7a45c0", s:"Su carrera, pista a pista", ci:"#ffffff", t:"Adivina por pistas", d:"Su carrera, pista a pista. Seis intentos.", ic:"q"},
  {id:"impostor", c:"#c93b86", s:"Uno no encaja", ci:"#ffffff", t:"Impostor", d:"Seis jugadores, uno no encaja con los demás.", ic:"odd"},
  {id:"colores", c:"#1688c9", s:"Adivina el equipo", ci:"#ffffff", t:"Colores", d:"Uno o dos colores: di un equipo que se identifique con ellos.", ic:"col"},
  {id:"comparador", c:"#0d8f86", s:"Atributo a atributo", ci:"#ffffff", t:"Comparador", d:"Cada intento revela lo que comparte con el jugador secreto.", ic:"cmp"},
  {id:"mm", c:"#1f6f8b", s:"¿Más o menos?", ci:"#ffffff", t:"Mayor o menor", d:"Dos jugadores y una estadística. ¿El primero tiene más o menos que el segundo?", ic:"updown"},
  {id:"cartas", c:"#0e7a6f", s:"5 cartas, 5 temas", ci:"#ffffff", t:"Versus", d:"Te tocan 5 futbolistas. En cada tema juegas uno: gana quien tenga más. Cada carta, una sola vez.", ic:"cards"},
  {id:"letra", c:"#7a5c00", s:"Empiezan por…", ci:"#ffffff", t:"Letra", d:"Sale una letra: di jugadores que empiecen por ella (nombre o apellido por el que se le conoce).", ic:"abc"},
  {id:"pingpong", c:"#1d7a4a", s:"Por turnos, 30 s", ci:"#ffffff", t:"Ping Pong", d:"Un equipo histórico o una lista. Por turnos, di un jugador; si se te acaba el tiempo, fuera.", ic:"pp"},
  {id:"mina", c:"#3b3b3b", s:"Cuidado dónde pisas", ci:"#ffffff", t:"Mina", d:"Un tema con jugadores prohibidos escondidos. Por turnos; si dices una mina, ¡boom!", ic:"mine"},
  {id:"qdm", c:"#6b3fa0", s:"Puja y demuéstralo", ci:"#ffffff", t:"¿Quién da más?", d:"Un tema y 30 segundos. ¿Cuántos eres capaz de decir? Apuesta y demuéstralo.", ic:"bid"},
  {id:"exacto", c:"#1f8f55", s:"Llega al número justo", ci:"#ffffff", t:"Goles exactos", d:"Llega al número justo con el menor número de jugadores.", ic:"target"},
  {id:"reto-1000", c:"#e08a00", s:"Suma goles: de 1000 a 4000", ci:"#ffffff", t:"Reto 1000", d:"Coloca 12 jugadores en sus casillas: liga, Champions, selección… De 1000 a 4000 goles.", ic:"ball"},
  {id:"minigol", c:"#567d14", s:"Clava el puesto", ci:"#ffffff", t:"Minigol", d:"Un ranking y un puesto: di quién crees que es. Cuantos menos puestos te quedes, mejor. Tres hoyos.", ic:"golf"}
];
if(TR) GAMES.forEach(g=>{ for(const k of ["t","s","d"]) g[k]=TR.ex.get(g[k])||g[k]; });   /* los avisos, frases e imágenes no pasan por el traductor */
const ICONS = {
  flag:'<circle cx="18" cy="17" r="7"/><path d="M5 41c1.5-8 6.5-12 13-12s11.5 4 13 12"/><path d="M33 8v20"/><path class="a" d="M33 9h10l-3 4 3 4H33z"/>',
  link:'<circle cx="15" cy="24" r="10"/><circle cx="33" cy="24" r="10"/><path class="a" d="M24 16.5a10 10 0 0 1 0 15a10 10 0 0 1 0-15z"/>',
  ball:'<circle cx="24" cy="24" r="17"/><path class="a" d="M24 16l7 5-2.7 8h-8.6L17 21z"/><path d="M24 16V7M31 21l8-3M28.3 29l5 7M19.7 29l-5 7M17 21l-8-3"/>',
  target:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle class="a" cx="24" cy="24" r="4"/>',
  q:'<rect x="9" y="7" width="30" height="34" rx="3"/><path d="M15 15h18M15 21h18M15 27h10"/><circle class="a" cx="32" cy="33" r="4"/>',
  odd:'<circle cx="11" cy="17" r="4.5"/><circle cx="24" cy="17" r="4.5"/><circle cx="37" cy="17" r="4.5"/><circle cx="11" cy="31" r="4.5"/><circle class="a" cx="24" cy="31" r="4.5"/><circle cx="37" cy="31" r="4.5"/>',
  cmp:'<path d="M8 40V22M18 40V12M28 40V26M38 40V16"/><path class="a" d="M26 26h4v14h-4z"/>',
  px:'<path d="M7 34h7M17 34h7M27 34h7M37 34h4"/><path class="a" d="M17 14h7v14h-7z"/>',
  grid:'<rect x="8" y="8" width="32" height="32" rx="2"/><path d="M18.7 8v32M29.3 8v32M8 18.7h32M8 29.3h32"/><path class="a" d="M18.7 18.7h10.6v10.6H18.7z"/>',
  path:'<circle cx="9" cy="38" r="4"/><circle class="a" cx="39" cy="10" r="4"/><path d="M13 36c8-3 6-12 13-14s8-7 10-9" stroke-dasharray="3 4"/>',
  mates:'<circle cx="11" cy="17" r="4.6"/><circle cx="37" cy="17" r="4.6"/><circle class="a" cx="24" cy="25" r="5.4"/><path d="M3 35c.8-5.2 4-8.2 8-8.2 2.1 0 3.8.7 5.2 1.9M45 35c-.8-5.2-4-8.2-8-8.2-2.1 0-3.8.7-5.2 1.9M14 43c1.5-6 5.4-9.2 10-9.2s8.5 3.2 10 9.2"/>',
  bid:'<path d="M24 40V12M14 22l10-10 10 10"/><path class="a" d="M10 41h28"/>',
  top:'<path d="M10 12h28M10 20h22M10 28h16M10 36h10"/><circle class="a" cx="38" cy="34" r="5"/>',
  updown:'<path d="M16 38V10M8 18l8-8 8 8"/><path d="M32 10v28M24 30l8 8 8-8"/>',
  abc:'<path class="a" fill-rule="evenodd" stroke-width="0.8" d="M12.5 41L22.2 7h3.6L35.5 41h-4.1l-2.5-8.8h-9.8l-2.5 8.8zM20.2 28.6h7.6L24 15.2z"/>',
  pp:'<circle cx="16" cy="18" r="9"/><path d="M22 25l8 8"/><circle class="a" cx="36" cy="14" r="4"/>',
  mine:'<path d="M24 7.5L42.5 39.5h-37z"/><path class="a" d="M24 18.5v11" stroke-width="3.4"/><path class="a" d="M24 34.2v.3" stroke-width="4"/>',
  golf:'<path d="M22 36V7"/><path class="a" d="M22 7.5l16 6-16 6z"/><path d="M14 36.5c0-2.4 3.6-4 8-4s8 1.6 8 4-3.6 4-8 4-8-1.6-8-4z"/><circle cx="38.5" cy="37" r="3.6"/>',
  quote:'<path d="M10 30c0-8 4-13 10-14M26 30c0-8 4-13 10-14"/><path class="a" d="M10 30h8v8h-8zM26 30h8v8h-8z"/>',
  cards:'<mask id="vsc"><rect width="48" height="48" fill="#fff"/><path d="M28 4L19.5 23.5h6L20.5 44 30 22h-6z" fill="#000" stroke="#000" stroke-width="4.5"/></mask><g mask="url(#vsc)"><g transform="rotate(-14 14 26)"><rect x="5.5" y="14" width="17" height="24" rx="3.5"/><path d="M9.5 21l4 10 4-10" stroke-width="2.8"/></g><g transform="rotate(14 34 26)"><rect x="25.5" y="14" width="17" height="24" rx="3.5"/><path d="M37.6 22.9c-.7-1.2-1.9-1.9-3.4-1.9-1.9 0-3.3 1.1-3.3 2.6 0 3.4 7.1 1.9 7.1 5.4 0 1.7-1.5 2.9-3.6 2.9-1.6 0-3-.7-3.8-1.8" stroke-width="2.8"/></g></g><path class="a" stroke-width="1.2" d="M28 4L19.5 23.5h6L20.5 44 30 22h-6z"/>',
  col:'<circle cx="18" cy="24" r="11"/><circle class="a" cx="30" cy="24" r="11"/>',
  cal:'<rect x="0.00" y="19.4" width="8.6" height="8.6" rx="1.6" style="stroke:none;fill:currentColor"/><rect x="9.85" y="19.4" width="8.6" height="8.6" rx="1.6" style="stroke:none;fill:currentColor"/><rect x="19.70" y="19.4" width="8.6" height="8.6" rx="1.6" style="stroke:none;fill:currentColor"/><rect x="29.55" y="19.4" width="8.6" height="8.6" rx="1.6" style="stroke:none;fill:#e5484d"/><rect x="39.40" y="19.4" width="8.6" height="8.6" rx="1.6" style="stroke:none;fill:currentColor"/>'
};

/* Windows no trae dibujos de banderas (salen las letras ES, FR…): fuente propia solo para esos caracteres y solo ahí */
if(/Windows/.test(navigator.userAgent)){ const R="U+1F1E6-1F1FF,U+1F3F4,U+E0062-E0063,U+E0065,U+E0067,U+E006C,U+E006E,U+E0073-E0074,U+E0077,U+E007F", st=document.createElement("style");
  st.textContent=["Inter","Anton","Jockey One","Banderas"].map(f=>["300","400","600","800"].map(w=>`@font-face{font-family:"${f}";font-weight:${w};src:url(fonts/banderas.woff2) format("woff2");unicode-range:${R};font-display:swap}`).join("")).join("")+'.flag{font-family:"Banderas","Segoe UI Emoji",sans-serif!important}';
  document.head.appendChild(st); }
/* ---------- utilidades de datos ---------- */
const leaguesOf = p => [...new Set(p.c.map(c=>D.clubs[c].l))];
const ligaN = l => D.ligas[l] || l;
const enLa = l => L(l==="ESP"||l==="BRA"?`en ${l==="BRA"?"el ":""}${ligaN(l)}`:`en la ${ligaN(l)}`, `in ${/^(ENG|GER|KSA|QAT|SCO)$/.test(l)?"the ":""}${ligaN(l)}`);   /* «en LaLiga», «en la Premier League» */
const clubN = k => D.clubs[k].n;
const clubAl = k => [...(CLUB_AL[k]||[]), ...(D.clubs[k].al||[])];   /* otros nombres con los que se puede buscar */
/* clubes que valen como respuesta pero son poco conocidos para preguntarlos (tools/clubs_mas.txt) */
const raro = k => !!D.clubs[k].x;
const flagOf = p => `<span class="flag">${D.nats[p.nat].f}</span>`;
const baseCols = k => [...new Set(D.clubs[k].col.map(c=>BASE[c]||c))];
/* colores que en el habla común se intercambian para un club concreto (blaugrana, giallorossi…) */
const ALT_EQ = {fcb:{rojo:"granate"}, lev:{granate:"rojo"}, eib:{granate:"rojo"}, rom:{granate:"rojo"}};
const matchCols = k => { const b=baseCols(k), a=ALT_EQ[k]||D.clubs[k].eq||{}; return [...new Set([...b, ...b.map(c=>a[c]).filter(Boolean)])]; };
const colHit = (k, c, cs) => { const a=ALT_EQ[k]||D.clubs[k].eq; return cs.includes(c) || !!(a && a[c] && cs.includes(a[c])); };

/* ---------- utilidades de interfaz ---------- */
const sw = k => "";
const LIGHT_COL = ["blanco","amarillo","celeste","rosa","dorado"];
const kitStyle = k => { const cs=D.clubs[k].col, c=cs.map(x=>COL[x]||"#888"); let bg;
  if(c.length===1) bg=c[0]; else if(c.length===2) bg=`linear-gradient(115deg,${c[0]} 0 68%,${c[1]} 68%)`; else bg=`linear-gradient(115deg,${c[0]} 0 62%,${c[1]} 62% 81%,${c[2]} 81%)`;
  return `background:${bg};color:${LIGHT_COL.includes(cs[0])?"var(--kit-d,#111)":"var(--kit-l,#fff)"}`; };
const clubChip = k => `<div class="club kitc" style="${kitStyle(k)}"><span><span class="kn">${esc(clubN(k))}</span></span></div>`;
const natTxt = code => { const n=D.nats[code]; return `<span class="flag">${n.f}</span> ${esc(n.n)}`; };
const photo = p => { const u=fotoDe(p); return `<div class="photo"><span class="cimg">${u?`<img src="${esc(u)}" alt="">`:SIL}</span><span class="cnum">#${P.indexOf(p)+1}</span></div>`; };
const pn = (p, txt) => { const t = txt||p.n; const len=Math.max(6,...t.split(/\s+/).map(w=>w.length)); return `<div class="pname" style="--len:${len}">${esc(t)}</div>`; };
const tt = t => { const w=String(t).split(' '); return w.length>1 ? `${esc(w.slice(0,-1).join(' '))} <span class="lt">${esc(w[w.length-1])}</span>` : esc(t); };
const top = (title, pill) => { const g=GAMES.find(x=>x.id===location.hash.slice(1)); return `<div class="top"><button class="back" id="back" aria-label="Volver"><svg width="18" height="18" viewBox="0 0 20 20"><path d="M13 3L6 10l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${g?`<span class="ic" aria-hidden="true" style="--cb:${CARD_KIT[g.id][0]};--cf:${CARD_KIT[g.id][1]}"><svg viewBox="0 0 48 48">${ICONS[g.ic]}</svg></span>`:""}<h2 class="fit"><span class="fit-in">${esc(title)}</span></h2>${pill?`<span class="pill">${pill}</span>`:""}</div>`; };
const bindBack = () => document.getElementById("back").onclick = () => { if(typeof onlEnJuego==="function"&&onlEnJuego()) return onlSalir(); location.hash = ""; };
const on = (id, fn, noAsk) => { const el=document.getElementById(id); if(!el) return; el._fn=fn; el.onclick = (id==="give"&&!noAsk) ? ()=>askSheet(/Terminar/.test(el.textContent)?"¿Terminar sin puntos?":"¿Rendirte? Perderás este reto.", /Terminar/.test(el.textContent)?"Terminar":"Me rindo", fn, "liar") : fn; };
const resBox = (win, title, body) => `<div class="res ${win?"ok":"bad"}"><span class="ricon" aria-hidden="true">${win?"✓":"✕"}</span><div><h3>${title}</h3>${body?`<p>${body}</p>`:""}</div></div>`;

let LAST_PICK = "";
function makeSearch(el, items, onPick, placeholder, minLen=2, unique=false){
  el.innerHTML = `<div class="search"><input id="q" type="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${placeholder}" aria-label="${placeholder}"><ul class="sugs" id="sugs"></ul></div>`;
  const q=el.querySelector("#q"), ul=el.querySelector("#sugs");
  q.addEventListener("input", () => {
    const t=norm(q.value); if(t.length<minLen){ul.innerHTML="";return;}
    const hits=[];
    for(const it of items){ if(hits.length>=(unique?400:6)) break; if(it.k.some(k=>k.includes(t))) hits.push(it); }
    if(unique && hits.length>1){ const ex=hits.filter(h=>h.k.some(k=>k===t)); if(ex.length===1) hits.splice(0,hits.length,ex[0]); else { ul.innerHTML=`<li class="none">Sigue escribiendo… (${hits.length} coinciden)</li>`; return; } }
    ul.innerHTML = hits.length ? hits.map(h=>`<li><button data-v="${esc(h.v)}">${esc(h.label)}<span>${h.side||""}</span></button></li>`).join("")
      : `<li class="none">No está en la base (aún).</li>`;
  });
  ul.addEventListener("click", e => { const b=e.target.closest("button"); if(!b) return; const it=items.find(x=>String(x.v)===b.dataset.v); LAST_PICK=it?it.label:""; q.value=""; ul.innerHTML=""; onPick(b.dataset.v); });
  q._items=x=>{ items=x; if(q.value) q.dispatchEvent(new Event("input")); };
  return q;
}
const plItems = (used, noFlag) => P.map((p,i)=>({v:String(i),k:p._k,label:p.n,side:noFlag?"":flagOf(p)})).filter(x=>!(used&&used.has(+x.v)));
const playerSearch = (el, onPick, used, noFlag) => makeSearch(el, plItems(used,noFlag), v=>onPick(+v), "Escribe un jugador…");
const clubSearch = (el, onPick, used) => makeSearch(el, CK.filter(k=>!(used&&used.has(k))).map(k=>({v:k,k:[norm(clubN(k)),...clubAl(k).map(norm)],label:clubN(k),side:esc(ligaN(D.clubs[k].l))})), onPick, "Escribe un equipo…");

const streakPill = id => `Racha <em>${store.get("streak:"+id,0)}</em> · Mejor ${store.get("best:"+id,0)}`;
const bumpStreak = (id, win) => { if(typeof albOnResult==="function") try{ albOnResult(id,win); }catch(e){} if(typeof dailyResult==="function") dailyResult(id,win); if(typeof mixResult==="function") mixResult(id,win); if(typeof partyResult==="function" && partyResult(id,win)) return; if(typeof onlineResult==="function" && onlineResult(id,win)) return; let s=store.get("streak:"+id,0); s = win ? s+1 : 0; store.set("streak:"+id,s); if(s>store.get("best:"+id,0)) store.set("best:"+id,s); };
let GAME = {};
const TO_TXT = "⏱ Se acabó el tiempo";
const triesList = (tries, why, max, done) => `<ul class="tries">${tries.map(t=>t.i<0?`<li class="to">${TO_TXT}</li>`:`<li class="${t.ok?"ok":""}">${esc(P[t.i].n)}${why&&t.why?` <small>${esc(t.why)}</small>`:""}</li>`).join("")}</ul>`;

/* ---------- portada ---------- */
const PITCH = '<svg class="pitch" viewBox="0 0 400 260" aria-hidden="true" preserveAspectRatio="xMaxYMid slice"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="10" y="10" width="380" height="240"/><path d="M200 10v240"/><circle cx="200" cy="130" r="44"/><circle cx="200" cy="130" r="2.5" fill="currentColor"/><rect x="10" y="62" width="62" height="136"/><rect x="10" y="98" width="22" height="64"/><rect x="328" y="62" width="62" height="136"/><rect x="368" y="98" width="22" height="64"/><path d="M72 104a32 32 0 0 1 0 52M328 104a32 32 0 0 0 0 52"/></g></svg>';
/* Rondas de la clasificación final: cuadrados con el icono de cada minijuego, como en el reto diario */
const roundSq = (h, order) => `<span class="hsq">${(h||[]).map((x,k)=>{ const id=order&&order[k], kit=(typeof OG!=="undefined"&&OG[id]&&OG[id].kit)||id||"",
  g=GAMES.find(z=>z.id===kit)||GAMES.find(z=>kit&&kit.startsWith(z.id)); return `<i class="${x?"ok":"ko"}">${g&&ICONS[g.ic]?`<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]}</svg>`:""}</i>`; }).join("")}</span>`;
/* Tras un cambio de pantalla provocado por otro jugador, los toques se ignoran un momento para no pulsar algo sin querer */
let tapT=0; const tapGuard = (ms=700) => { document.body.classList.add("tapg"); clearTimeout(tapT); tapT=setTimeout(()=>document.body.classList.remove("tapg"), ms); };
const gIcon = g => `<span class="gi" style="--gc:${g.c};--gci:${g.ci}"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]}</svg></span>`;
/* camisetas: cada juego es una equipación vista por la espalda */
const KITS = {
  "compatriota":{p:"stripes",a:"#d7262e",b:"#ffffff",n:"#111",name:"COMPATRIOTA",num:1},
  "conexion":{p:"halves",a:"#1d4fb8",b:"#7cc4f0",n:"#fff",name:"CONEXIÓN",num:2},
  "reto-1000":{p:"plain",a:"#f2c230",b:"#14213d",n:"#14213d",name:"RETO",num:1000},
  "exacto":{p:"hoops",a:"#13854a",b:"#ffffff",n:"#111",name:"EXACTO",num:4},
  "pistas":{p:"sash",a:"#5b2a86",b:"#ffffff",n:"#fff",name:"PISTAS",num:5},
  "impostor":{p:"pins",a:"#151515",b:"#f06fa0",n:"#f06fa0",name:"IMPOSTOR",num:6},
  "comparador":{p:"chevron",a:"#0f8c84",b:"#e9f7f5",n:"#fff",name:"COMPARADOR",num:7},
  "oculto":{p:"plain",a:"#1b1d21",b:"#3a3e46",n:"#8a909b",name:"OCULTO",num:8},
  "cuadricula":{p:"checks",a:"#d22630",b:"#ffffff",n:"#111",name:"CUADRÍCULA",num:9},
  "colores":{p:"quarters",a:"#f07d1a",b:"#1d3a8a",n:"#fff",name:"COLORES",num:10}
};
let KN=0;
function kitSVG(id, cls){
  const k=KITS[id], u="k"+(++KN);
  const body="M62 14 Q100 30 138 14 L182 34 L170 82 L150 74 L150 212 Q100 220 50 212 L50 74 L30 82 L18 34 Z";
  const pat = {
    plain:``,
    stripes:[0,1,2,3,4].map(i=>`<rect x="${36+i*32}" y="0" width="16" height="230" fill="${k.b}"/>`).join(""),
    halves:`<rect x="100" y="0" width="100" height="230" fill="${k.b}"/>`,
    hoops:[0,1,2,3,4,5].map(i=>`<rect x="0" y="${40+i*34}" width="200" height="17" fill="${k.b}"/>`).join(""),
    sash:`<path d="M30 40 L60 20 L190 200 L160 225 Z" fill="${k.b}"/>`,
    pins:[...Array(12)].map((_,i)=>`<rect x="${26+i*13}" y="0" width="2" height="230" fill="${k.b}" opacity=".7"/>`).join(""),
    chevron:`<path d="M20 60 L100 110 L180 60 L180 90 L100 140 L20 90 Z" fill="${k.b}" opacity=".9"/>`,
    checks:[...Array(8)].flatMap((_,r)=>[...Array(8)].map((_,c)=>(r+c)%2?`<rect x="${c*25}" y="${r*29}" width="25" height="29" fill="${k.b}"/>`:"")).join(""),
    quarters:`<rect x="100" y="0" width="100" height="115" fill="${k.b}"/><rect x="0" y="115" width="100" height="115" fill="${k.b}"/>`
  }[k.p];
  const numStr=String(k.num), nsize = numStr.length>2 ? 52 : 84;
  return `<svg class="${cls||"kitsvg"}" viewBox="0 0 200 230" aria-hidden="true"><defs><clipPath id="${u}"><path d="${body}"/></clipPath>
    <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>
    <g clip-path="url(#${u})"><rect width="200" height="230" fill="${k.a}"/>${pat}<rect width="200" height="230" fill="url(#${u}s)"/></g>
    <path d="M62 14 Q100 30 138 14 Q100 40 62 14Z" fill="rgba(0,0,0,.28)"/>
    <path d="${body}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>
    <text x="100" y="78" text-anchor="middle" class="kname" fill="${k.n}" ${k.name.length>8?`textLength="96" lengthAdjust="spacingAndGlyphs"`:""}>${k.name}</text>
    <text x="100" y="${nsize>60?160:148}" text-anchor="middle" class="knum" font-size="${nsize}" fill="${k.n}">${numStr}</text></svg>`;
}
const CARD_KIT = {"pistas-nicho": ["#e0457b", "#fff", "Todos los jugadores"], "cartas": ["#0b6a60", "#fff", "Al mejor de 5"], "mote": ["#7a2479", "#fff", "1 intento"], "mm": ["#155a72", "#fff", "Racha"], "letra": ["#6b5100", "#fff", "Por turnos"], "pingpong": ["#176b40", "#fff", "Por turnos"], "mina": ["#2b2b2b", "#fff", "Por turnos"], "top5": ["#a3284f", "#fff", "3 fallos"], "qdm": ["#5a2f8f", "#fff", "30 s"], "trayectoria": ["#8a5a2b", "#fff", "3 fallos"], "companeros": ["#2f7d6d", "#fff", "3 intentos"], "conexion3": ["#13306b", "#fff", "3 equipos"], "compatriota": ["#c8322b", "#fff", "3 intentos"], "conexion": ["#13306b", "#fff", "3 intentos"], "reto-1000": ["#0e8c80", "#fff", "12 casillas"], "exacto": ["#0d6206", "#fff", "Cifra exacta"], "pistas": ["#e0457b", "#fff", "6 pistas"], "impostor": ["#141414", "#fff", "1 de 6"], "comparador": ["#2e83cf", "#fff", "Atributos"], "oculto": ["#4b2a7b", "#fff", "Letra a letra"], "minigol": ["#567d14", "#fff", "3 hoyos"], "cuadricula": ["#e8661c", "#fff", "3 fallos"], "colores": ["#7a1630", "#fff", "3 intentos"]};
const SUN='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.5v2.2M10 16.3v2.2M1.5 10h2.2M16.3 10h2.2M4 4l1.6 1.6M14.4 14.4 16 16M4 16l1.6-1.6M14.4 5.6 16 4"/></svg>';
const MOON='<svg viewBox="0 0 20 20" fill="currentColor"><path d="M16.5 12.6A7 7 0 0 1 7.4 3.5a7 7 0 1 0 9.1 9.1z"/></svg>';
const theme = () => document.documentElement.dataset.theme;
/* modo dorado: se desbloquea al completar el álbum */
const goldOK = () => !!store.get("oroOK",false);
const nextTheme = t => t==="light" ? "dark" : t==="dark" ? (goldOK()?"oro":"light") : "light";
const BALLI = '<i class="fball" aria-hidden="true"></i>';
const fmodeBtn = () => { const n=nextTheme(theme()); return `<button class="lang fmode" type="button" aria-label="${n==="dark"?"Modo noche":n==="oro"?"Modo oro":"Modo día"}" title="${n==="dark"?"Modo noche":n==="oro"?"Modo oro":"Modo día"}">${n==="dark"?MOON:n==="oro"?BALLI:SUN}</button>`; };
const modeBtn = () => { const n=nextTheme(theme()); return `<button class="mode" id="mode" aria-label="Cambiar modo">${n==="dark"?MOON+"Noche":n==="oro"?BALLI+"Oro":SUN+"Día"}</button>`; };
if(theme()==="oro" && !goldOK()){ document.documentElement.dataset.theme="light"; store.set("theme","light"); }
document.addEventListener("click", e => { const m=e.target.closest&&e.target.closest("#tomp,#tomix"); if(m){ const t=document.getElementById(m.id==="tomix"?"mixta":"amigos"); if(t) t.scrollIntoView({behavior:"smooth",block:"start"}); return; } const b=e.target.closest&&e.target.closest("#mode,.fmode"); if(!b) return; const t=nextTheme(theme()); document.documentElement.dataset.theme=t; store.set("theme",t); document.querySelectorAll("#mode").forEach(x=>x.outerHTML=modeBtn()); document.querySelectorAll(".fmode").forEach(x=>x.outerHTML=fmodeBtn()); });
function home(){
  const arr='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const card=(g,k)=>{ const [cb,cf,tg]=CARD_KIT[g.id], st=store.get("streak:"+g.id,0);
    return `<a class="gc" href="#${g.id}" style="--cb:${cb};--cf:${cf}"><span class="ic"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]}</svg></span><span class="hd"><span class="no">${String(k+1).padStart(2,"0")}</span><span class="tg">${tg}</span></span><b>${esc(g.t)}</b><small>${esc(g.s)}</small><span class="go"><i>${arr}</i>Jugar</span>${st?`<span class="stk">Racha ${st}</span>`:""}</a>`; };
  app.innerHTML = `
  <header class="hero">
    <div class="row"><span>Minijuegos de fútbol</span><span class="hbtns">${kofiBtn()}${langBtn()}${modeBtn()}</span></div>
    <h1 class="fit fill"><span class="fit-in">Formidable<i></i></span></h1>
    <nav class="dots" aria-label="Ir a un juego">${GAMES.map(g=>`<a href="#${g.id}" aria-label="${esc(g.t)}" style="--cb:${CARD_KIT[g.id][0]};--cf:${CARD_KIT[g.id][1]}"><svg viewBox="0 0 48 48">${ICONS[g.ic]}</svg></a>`).join("")}</nav>
    ${(()=>{ const D=dailyToday(), ok=D.res.filter(Boolean).length, sn=dailyStreakNow(), fl=`<span class="dyfl${sn>=3?" on":""}">${FLAME}${sn}</span>`;
      if(D.done) return `<a class="dyhome done${ok>=D.order.length?" perf":""}" href="#diario"><span class="dyk"><span>Reto diario · #${dayNum(D.date)}</span>${fl}</span><span class="dymini">${D.order.map((id,k)=>{ const g=GAMES.find(x=>x.id===id); return `<i class="${D.res[k]?"ok":"ko"}"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]||""}</svg></i>`; }).join("")}<b>${ok>=D.order.length?"¡Formidable!":`${ok}/${D.order.length}`}</b></span><span class="dyc">Vuelve mañana a por otro</span></a>`;
      return `<a class="dyhome" href="#diario"><span class="dyk"><span>Reto diario · #${dayNum(D.date)}</span>${sn?fl:""}</span><b>${D.r>0?`Continuar · ${D.r+1}/${D.order.length}`:"Juega el reto de hoy"}</b><span class="dyc">5 minijuegos · Demuestra lo que sabes</span></a>`; })()}
    <button class="mpbtn" id="tomix"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8c1.1 1.6 2.3 2.6 4.3 2.6H21M3 17h3.5c2 0 3.2-1 4.3-2.6M13.2 9.6C14.3 8 15.5 7 17.5 7H21M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"/></svg><b class="mpt">Partida personalizada</b><span>1 jugador</span><svg class="dn2" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M5 11l5 5 5-5"/></svg></button>
    <button class="mpbtn" id="tomp"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5M14.5 14.6c.8-.4 1.6-.6 2.5-.6 2.4 0 4.1 1.4 4.6 4"/></svg><b class="mpt">Jugar con amigos</b><span>Online · Local</span><svg class="dn2" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M5 11l5 5 5-5"/></svg></button>
  </header>
  ${typeof albHome==="function"?albHome():""}
  ${adSlot("home")}<div class="sec"><h2>Juegos</h2><span>Elige y juega</span></div>
  <section class="cards">${GAMES.map(card).join("")}</section>
  <div class="sec" id="mixta"><h2>Partida personalizada</h2><span>1 jugador</span></div>
  ${mixOn()&&MIX.r<MIX.rounds?`<a class="mp cont" href="#mezcla"><span class="mp-ic">${ARRW}</span><span><b>Continuar partida personalizada</b><small>Ronda ${MIX.r+1}/${MIX.rounds} · ${esc(partyGame(mixCur()).t)}</small></span></a>`:""}
  <a class="mp" href="#mezcla"><span class="mp-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8c1.1 1.6 2.3 2.6 4.3 2.6H21M3 17h3.5c2 0 3.2-1 4.3-2.6M13.2 9.6C14.3 8 15.5 7 17.5 7H21M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"/></svg></span><span><b>Personalizada</b><small>Elige juegos y rondas · salen al azar</small></span><svg class="mp-ar" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  <div class="sec" id="amigos"><h2>Multijugador</h2><span>Online o en local</span></div>
  ${partyOn()&&PARTY.r<PARTY.rounds?`<a class="mp cont" href="#fiesta-turno"><span class="mp-ic">${ARRW}</span><span><b>Continuar partida</b><small>Ronda ${PARTY.r+1}/${PARTY.rounds} · ${esc(curGame().t)}</small></span></a>`:""}
  ${ONL?`<a class="mp cont" href="#online-sala"><span class="mp-ic">${ARRW}</span><span><b>Volver a la sala</b><small>Código ${esc(ONL.code)}</small></span></a>`:""}
  <a class="mp onl" href="#online"><span class="mp-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3z"/></svg></span><span><b>Online</b><small>Cada uno en su móvil · sala con código</small></span><svg class="mp-ar" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  <a class="mp" href="#fiesta"><span class="mp-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5M14.5 14.6c.8-.4 1.6-.6 2.5-.6 2.4 0 4.1 1.4 4.6 4"/></svg></span><span><b>Local</b><small>Un solo móvil · en voz alta, por turnos o en duelo</small></span><svg class="mp-ar" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
  <p class="foot">Datos de Wikipedia y Wikidata, revisados y actualizados cada semana. Cifras oficiales (club + selección absoluta); "?" donde no hay dato fiable. Si ves un dato mal, dímelo y lo corrijo.</p>
  <div class="kofi-top">${kofiBox()}</div>${siteFoot(false)}`;
}

/* ajusta un título al ancho disponible, sea cual sea la fuente cargada */
function fitAll(){
  document.querySelectorAll(".logo").forEach(l=>{ const h=l.querySelector("h1"); if(h) l.style.setProperty("--fs", getComputedStyle(h).fontSize); });
  document.querySelectorAll(".fit").forEach(el=>{
    const inner=el.querySelector(".fit-in")||el; el.style.fontSize="";
    const base=parseFloat(getComputedStyle(el).fontSize), w=el.clientWidth; if(!w) return;
    const sw=inner.scrollWidth; if(!sw) return;
    let size = el.classList.contains("fill") ? Math.min(base*1.6, base*w/sw*0.9) : (sw>w ? base*w/sw*0.92 : base);
    inner.style.whiteSpace="";
    if(!el.classList.contains("fill") && size<22){ size=22; inner.style.whiteSpace="normal"; }
    el.style.fontSize=Math.max(18,Math.floor(size))+"px";
    if(!el.classList.contains("fill")){ for(let k=0;k<4 && inner.scrollWidth>el.clientWidth+1;k++){ const cur=parseFloat(el.style.fontSize); if(cur<=22){ inner.style.whiteSpace="normal"; el.style.fontSize="22px"; break; } el.style.fontSize=Math.max(22,Math.floor(cur*el.clientWidth/inner.scrollWidth*0.97))+"px"; } }
  });
  document.querySelectorAll(".logo").forEach(l=>{ const h=l.querySelector("h1"); if(h) l.style.setProperty("--fs", h.style.fontSize||getComputedStyle(h).fontSize); });
}
if(window.ResizeObserver){ const fitObs = new ResizeObserver(()=>fitAll()); fitObs.observe(document.body); } else window.addEventListener("resize", fitAll);
const fitMut = new MutationObserver(()=>requestAnimationFrame(fitAll)); fitMut.observe(app,{childList:true});
setTimeout(fitAll,400); setTimeout(fitAll,1500);
if(document.fonts){ document.fonts.ready.then(fitAll); document.fonts.addEventListener&&document.fonts.addEventListener("loadingdone", fitAll); }

/* ---------- 1 y 2: dos clubes ---------- */
/* pantalla de juego dentro de una partida (online, local, personalizada o diario): sin selectores que cambien de ronda */
const enPartida = () => document.body.classList.contains("inparty") || document.body.classList.contains("inmix");
const partyNoLimit = id => typeof PARTY!=="undefined" && partyOn() && PARTY.playing && PARTY.order[PARTY.r]===id;
/* ---------- Sin repetidos: en la misma partida no se repite pregunta hasta agotar (se reinicia al volver al menú) ---------- */
const NOREP = {}; let NOREP_OFF = false;
const repSig = s => { if(!s) return null;
  if(s.m) return "m:"+s.m[0]; if(s.cs) return "c:"+s.cs.slice().sort().join("|"); if(s.S&&s.S.t) return "s:"+s.S.t; if(s.T&&s.T.t) return "t:"+s.T.t;
  if(s.c&&s.c.label) return "l:"+s.c.label+"|"+s.odd; if(s.target!=null) return "n:"+s.target; if(s.a!=null&&s.b!=null) return "ab:"+[s.a,s.b].sort().join("|");
  if(s.pi!=null) return "p:"+s.pi; if(s.ti!=null) return "p:"+s.ti; if(s.cols&&s.rows) return "g:"+JSON.stringify([s.cols.map(c=>c.key),s.rows.map(r=>r.key)]); return null; };
function uniq(gen){
  if(NOREP_OFF) return gen();
  const k=location.hash.slice(1)||"_", seen=(NOREP[k]=NOREP[k]||new Set()); let s;
  for(let t=0;t<60;t++){ s=gen(); const g=repSig(s); if(g==null) return s; if(!seen.has(g)){ seen.add(g); return s; } }
  seen.clear(); const g=repSig(s); if(g) seen.add(g); return s;
}
const deckIdx = (key, n) => { if(NOREP_OFF) return Math.floor(Math.random()*n); let d=NOREP["deck:"+key]; if(!d||d.n!==n||!d.left.length) d=NOREP["deck:"+key]={n, left:shuffle([...Array(n).keys()])}; return d.left.pop(); };
/* clubes conocidos: los retos de clubes salen casi siempre de aquí */
const CLUB_T1 = new Set("rma fcb atm mun mci che ars liv tot juv mil int rom nap bay bvb psg".split(" "));
const CLUB_T2 = new Set("sev val vil bet ath rso eve new avl whu lei laz fio ata b04 rbl s04 wob oly om mon lil aja psv ben por scp gal fen boc riv cel esp dep mal".split(" "));
const clubPop = k => CLUB_T1.has(k) ? 2 : CLUB_T2.has(k) ? 1 : 0;
/* combinación aceptable: casi siempre todos conocidos y al menos uno grande */
const clubsOk = cs => { const r=Math.random(); const t=cs.map(clubPop); return r<.9 ? t.every(x=>x>=1)&&t.some(x=>x===2) : t.some(x=>x===2); };
function pairGame(mode){
  const id = mode; let st; const n = mode==="conexion3"?3:2;
  const lim = () => partyNoLimit(id) ? 999 : 3;
  const gen = () => {
    for(let t=0;t<4000;t++){
      const pi = FAM.length&&t<3000 ? FAM[Math.floor(Math.random()*FAM.length)] : Math.floor(Math.random()*P.length), p=P[pi];
      const pop = p.c.filter(k=>clubPop(k)>0);
      if(pop.length<n && t<3000) continue;
      if(p.c.length<n) continue;
      const cs = shuffle(t<3000?pop:p.c).slice(0,n);
      if(t<3000 && !clubsOk(cs)) continue;
      const all = [...byClub[cs[0]]].filter(i=>cs.every(k=>byClub[k].has(i)));
      const ans = mode==="compatriota" ? all.filter(i=>i!==pi && P[i].nat===p.nat) : all;
      const allX = [...byClubX[cs[0]]].filter(i=>cs.every(k=>byClubX[k].has(i)));
      const ansX = mode==="compatriota" ? allX.filter(i=>i!==pi && P[i].nat===p.nat) : allX;
      if(mode==="compatriota" ? ans.length>=(t<3000?2:1) : ans.length>=(n===3?1:2)) return {pi, cs, a:cs[0], b:cs[1], ans:new Set(ansX), tries:[], done:false};
    }
  };
  const render = () => {
    const p = P[st.pi];
    app.innerHTML = top(mode==="compatriota"?"Compatriota":"Conexión", streakPill(id)) +
      `${mode!=="compatriota"&&!enPartida()?`<div class="seg modeseg" style="margin-top:10px">${[2,3].map(k=>`<button class="${k===n?"on":""}" data-n="${k}">${k} equipos</button>`).join("")}</div>`:""}
      <p class="rule">${mode==="compatriota"?"Di un jugador de la <b>misma nacionalidad</b> que haya jugado en estos dos clubes.":`Di un jugador que haya jugado en estos ${n===3?"tres":"dos"} clubes.`} ${lim()>3?"Sin límite de intentos.":"Tres intentos."}</p>
      <div class="board">${mode==="compatriota"?`<div class="player">${photo(p)}${pn(p)}${st.done?`<div class="nat">${natTxt(p.nat)}</div>`:""}</div>`:""}
      <div class="clubs${n===3?" c3":""}">${st.cs.map(clubChip).join('<span class="amp">+</span>')}</div></div>
      <div id="res"></div><div id="srch"></div>${triesList(st.tries,true,3,st.done)}
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done){
      const others=[...st.ans].filter(i=>!st.tries.some(t=>t.i===i)).map(i=>P[i].n);
      document.getElementById("res").innerHTML = resBox(st.win, st.win?"¡Golazo!":"Fallado", st.win?"":(others.length?`Valía, por ejemplo, <b>${esc(others[Math.floor(Math.random()*others.length)])}</b>.`:""));
    } else playerSearch(document.getElementById("srch"), pick, new Set(st.tries.map(t=>t.i)), mode==="compatriota");
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
    app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ location.hash = b.dataset.n==="3"?"conexion3":"conexion"; });
    GAME = {id, timeout(){ if(st.done) return; st.tries.push({i:-1, ok:false}); if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); } render(); }};
  };
  const pick = i => {
    const q=P[i], p=P[st.pi]; const ok = st.ans.has(i); let why="¡Correcto!";
    if(!ok){
      const miss=st.cs.filter(k=>!inC(q,k)).map(clubN);
      if(mode==="compatriota" && i===st.pi) why="Es el mismo jugador";
      else if(miss.length) why="No ha jugado en "+miss.join(" ni en ");
      else why="Ha jugado en ambos, pero no es de su misma nacionalidad";
    }
    st.tries.push({i,ok,why});
    if(ok){ st.done=true; st.win=true; bumpStreak(id,true); }
    else if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); }
    render();
  };
  st=uniq(gen); render();
}

/* ---------- trayectorias: utilidades ---------- */
const trClub = c => c.startsWith("sel:") ? "la selección de "+((D.nats[c.slice(4)]||{}).n||c.slice(4)) : D.clubs[c] ? clubN(c) : c;
const trYears = s => s[1]===s[2] ? String(s[1]) : `${s[1]}–${s[2]==null?"hoy":s[2]}`;
const TRP = () => P.map((p,i)=>i).filter(i=>P[i].tr&&P[i].tr.length);
const overlap = (x,y) => { const xe=x[2]==null?2026:x[2], ye=y[2]==null?2026:y[2]; const lo=Math.max(x[1],y[1]), hi=Math.min(xe,ye); return lo<hi || (lo===hi && (x[1]===xe || y[1]===ye)); };
/* selección: misma nacionalidad y etapas internacionales que se solapen (aprox.: de los 20 a los 33 años o hasta que se retiró) */
const lastYr = p => (p.fa||p.tr.some(s=>s[2]==null)) ? 2026 : Math.max(...p.tr.map(s=>s[2]));
const selWin = p => [p.b+20, Math.min(p.b+33, lastYr(p))];
const selMates = (p,q) => { if(p.nat!==q.nat) return false; const a=selWin(p), b=selWin(q); return Math.min(a[1],b[1]) - Math.max(a[0],b[0]) >= 2; };
const teamMates = (i,j) => { if(i===j) return null; for(const a of P[i].tr) for(const b of P[j].tr) if(a[0]===b[0] && overlap(a,b)) return a[0]; if(selMates(P[i],P[j])) return "sel:"+P[i].nat; return null; };
const trSearch = (el, onPick, used) => makeSearch(el, TRP().map(i=>({v:String(i),k:P[i]._k,label:P[i].n,side:flagOf(P[i])})).filter(x=>!(used&&used.has(+x.v))), v=>onPick(+v), "Escribe un jugador…");

/* ---------- Trayectoria: adivina el jugador por su carrera ---------- */
/* ¿lo conoce la gente? Con visitas en Wikipedia (pv): los que jugaron hasta 2016 o después con 55+, los anteriores con 70+. Sin pv, la fama antigua. */
const lastYear = p => Math.max(...(p.tr||[]).map(t=>t[2]??2026), 0) || ((p.b||1990)+33);
const FAM_SI = new Set(["Frédéric Kanouté","Jean-Pierre Papin"]), FAM_NO = new Set(["Nikola Kalinić","Vedad Ibišević","Jonathan dos Santos","Bruno Martins Indi"]); /* ajustes a mano de D */
const famoso = i => { const p=P[i]; if(FAM_SI.has(p.n)) return true; if(FAM_NO.has(p.n)) return false; if(p.pv!=null) return p.pv >= (lastYear(p)>=2016 ? 55 : 70); return (p.f||0) >= ((p.b||2000)<1985 ? 58 : 40); };
function trayectoria(){
  const id="trayectoria"; let st;
  const lim = () => partyNoLimit(id) ? 999 : 3;
  const gen = () => { const pool=TRP().filter(i=>P[i].tr.length>=3 && famoso(i)); /* conocidos: nada de carreras «por media Europa» de nicho */ const pi=rnd(pool); return {pi, shown:new Set(), tries:[], done:false}; };
  const render = () => {
    const p=P[st.pi], fails=st.tries.filter(t=>!t.ok).length;
    app.innerHTML = top("Trayectoria", streakPill(id)) + `
      <p class="rule">Estos son sus clubes, en orden. ¿Quién es? ${lim()>3?"Sin límite de fallos.":"<b>3 fallos</b> como mucho."} Cada fallo descubre los años de un club.</p>
      <div class="board"><ol class="trl">${p.tr.map((s,j)=>`<li class="${st.shown.has(j)||st.done?"y":""}${st.last===j?" new":""}"><span class="tn">${j+1}</span><b>${esc(trClub(s[0]))}</b><span class="ty">${st.shown.has(j)||st.done?trYears(s):"····"}</span></li>`).join("")}</ol>
      ${st.done?`<div class="trans">${esc(p.n)}</div>`:""}</div>
      <div id="res"></div><div id="srch"></div>${triesList(st.tries,false,0,st.done)}
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done) document.getElementById("res").innerHTML = resBox(st.win, st.win?"¡Lo tienes!":"Era "+esc(p.n), st.win?`Con ${fails} fallo${fails===1?"":"s"}.`:"");
    else playerSearch(document.getElementById("srch"), pick, new Set(st.tries.map(t=>t.i)));
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
    GAME = {id, timeout(){ if(st.done) return; st.tries.push({i:-1, ok:false}); fail(); render(); }};
  };
  const fail = () => {
    const hid=P[st.pi].tr.map((s,j)=>j).filter(j=>!st.shown.has(j));
    if(hid.length){ const j=rnd(hid); st.shown.add(j); st.last=j; }
    if(st.tries.filter(t=>!t.ok).length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); }
  };
  const pick = i => {
    const ok = i===st.pi; st.tries.push({i, ok}); st.last=null;
    if(ok){ st.done=true; st.win=true; bumpStreak(id,true); } else fail();
    render();
  };
  st=uniq(gen); render();
}

/* ---------- Compañeros: di uno que haya jugado con los dos ---------- */
/* los dos que se enseñan tienen que ser conocidos; si son de hace décadas, todavía más */
const clubsOf = i => new Set([...(P[i].c||[]), ...(P[i].cx||[]), ...((P[i].tr||[]).map(t=>t[0]))]);
const sameClub = (a,b) => { const A=clubsOf(a); for(const k of clubsOf(b)) if(A.has(k)) return true; return false; };
const dlyYear = () => { const S=typeof dailyOnFor==="function"&&dailyOnFor(location.hash.slice(1))?curSess():null; return Number((S?S.date:madridDate()).slice(0,4)); };
const dlyLegacy15 = () => typeof dailyOnFor==="function" && dailyOnFor(location.hash.slice(1)) && curSess().date==="2026-12-15"; /* el reto de ese día ya se jugó con la regla anterior */
const recentBig = (a,b) => { const Y=dlyYear(); for(const x of P[a].tr||[]) for(const y of P[b].tr||[]) if(x[0]===y[0] && CLUB_T1.has(x[0]) && (x[2]??Y)>=Y-3 && (y[2]??Y)>=Y-3) return true; return false; };
const matesFam = i => (P[i].f||0) >= ((P[i].b||2000) < 1985 ? 65 : 58);
function companeros(){
  const id="companeros"; let st;
  const lim = () => partyNoLimit(id) ? 999 : 3;
  const gen = () => {
    const pool=TRP();
    for(let t=0;t<3000;t++){
      const c=rnd(pool), mates=pool.filter(j=>matesFam(j)&&teamMates(c,j)); if(mates.length<2) continue;
      const [a,b]=shuffle(mates); if(teamMates(a,b)) continue; if(dlyLegacy15() ? sameClub(a,b) : recentBig(a,b)) continue; /* los dos en el mismo grande hace poco: demasiado fácil */ if(P[a].nat===P[b].nat && Math.random()<.75) continue;
      const ans=pool.filter(j=>j!==a&&j!==b&&teamMates(j,a)&&teamMates(j,b));
      if(ans.length) return {a, b, ans:new Set(ans), tries:[], done:false};
    }
  };
  const card = i => `<div class="mate">${photo(P[i])}<div class="mn">${esc(P[i].n)}</div><div class="nat">${natTxt(P[i].nat)}</div></div>`;
  const render = () => {
    app.innerHTML = top("Compañeros", streakPill(id)) + `
      <p class="rule">Di un jugador que haya coincidido con <b>los dos</b> en algún club o en su selección (a la vez, no en épocas distintas). ${lim()>3?"Sin límite de intentos.":"Tres intentos."}</p>
      <div class="board"><div class="mates">${card(st.a)}<span class="amp">+</span>${card(st.b)}</div></div>
      <div id="res"></div><div id="srch"></div>${triesList(st.tries,true,0,st.done)}
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done){ const o=[...st.ans].filter(i=>!st.tries.some(t=>t.i===i)); const x=o.length?o[Math.floor(Math.random()*o.length)]:null;
      document.getElementById("res").innerHTML = resBox(st.win, st.win?"¡Golazo!":"Fallado", st.win?"":(x!=null?`Valía, por ejemplo, <b>${esc(P[x].n)}</b> (con ${esc(P[st.a].n.split(" ").slice(-1)[0])} en ${esc(trClub(teamMates(x,st.a)))} y con ${esc(P[st.b].n.split(" ").slice(-1)[0])} en ${esc(trClub(teamMates(x,st.b)))}).`:"")); }
    else trSearch(document.getElementById("srch"), pick, new Set([st.a, st.b, ...st.tries.map(t=>t.i)]));
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
    GAME = {id, timeout(){ if(st.done) return; st.tries.push({i:-1, ok:false}); if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); } render(); }};
  };
  const pick = i => {
    const ma=teamMates(i,st.a), mb=teamMates(i,st.b), ok=!!(ma&&mb);
    const why = ok ? `Con ${P[st.a].n.split(" ").slice(-1)[0]} en ${trClub(ma)} y con ${P[st.b].n.split(" ").slice(-1)[0]} en ${trClub(mb)}` : (!ma&&!mb ? "No coincidió con ninguno" : `No coincidió con ${P[!ma?st.a:st.b].n}`);
    st.tries.push({i, ok, why});
    if(ok){ st.done=true; st.win=true; bumpStreak(id,true); }
    else if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); }
    render();
  };
  st=uniq(gen); render();
}

/* ---------- ¿Quién da más? ---------- */
const QDM_S = window.FFUT_QDM || 30;
const DEMO_EN = {ESP:"Spanish",ARG:"Argentine",BRA:"Brazilian",FRA:"French",ITA:"Italian",GER:"German",ENG:"English",POR:"Portuguese",NED:"Dutch",BEL:"Belgian",URU:"Uruguayan",CRO:"Croatian",COL:"Colombian",MEX:"Mexican",SEN:"Senegalese",CIV:"Ivorian",CMR:"Cameroonian",NGA:"Nigerian",GHA:"Ghanaian",MAR:"Moroccan",ALG:"Algerian",EGY:"Egyptian",CHI:"Chilean",SWE:"Swedish",DEN:"Danish",NOR:"Norwegian",POL:"Polish",SRB:"Serbian",SUI:"Swiss",AUT:"Austrian",TUR:"Turkish",USA:"American",JPN:"Japanese",KOR:"South Korean",WAL:"Welsh",SCO:"Scottish",CZE:"Czech",UKR:"Ukrainian",RUS:"Russian",ECU:"Ecuadorian"};
const DEMO = {ESP:"españoles",ARG:"argentinos",BRA:"brasileños",FRA:"franceses",ITA:"italianos",GER:"alemanes",ENG:"ingleses",POR:"portugueses",NED:"neerlandeses",BEL:"belgas",URU:"uruguayos",CRO:"croatas",COL:"colombianos",MEX:"mexicanos",SEN:"senegaleses",CIV:"marfileños",CMR:"cameruneses",NGA:"nigerianos",GHA:"ghaneses",MAR:"marroquíes",ALG:"argelinos",EGY:"egipcios",CHI:"chilenos",SWE:"suecos",DEN:"daneses",NOR:"noruegos",POL:"polacos",SRB:"serbios",SUI:"suizos",AUT:"austriacos",TUR:"turcos",USA:"estadounidenses",JPN:"japoneses",KOR:"surcoreanos",WAL:"galeses",SCO:"escoceses",CZE:"checos",UKR:"ucranianos",RUS:"rusos",ECU:"ecuatorianos"};
if(LANG==="en") for(const k in DEMO) DEMO[k]=(DEMO_EN[k]||DEMO[k])+" players";
const NAT_EX = {URS:["Unión Soviética",""],TCH:["Checoslovaquia",""],GRE:["Grecia","🇬🇷"],PAR:["Paraguay","🇵🇾"],PER:["Perú","🇵🇪"],BOL:["Bolivia","🇧🇴"],ZAM:["Zambia","🇿🇲"],TUN:["Túnez","🇹🇳"],SUD:["Sudán","🇸🇩"],ETH:["Etiopía","🇪🇹"],CGO:["Congo","🇨🇬"],RSA:["Sudáfrica","🇿🇦"],IRL:["Irlanda","🇮🇪"],NIR:["Irlanda del Norte",""],ISL:["Islandia","🇮🇸"],ROU:["Rumanía","🇷🇴"],QAT:["Catar","🇶🇦"],KSA:["Arabia Saudí","🇸🇦"],IRN:["Irán","🇮🇷"],AUS:["Australia","🇦🇺"],PAN:["Panamá","🇵🇦"],JAM:["Jamaica","🇯🇲"],VEN:["Venezuela","🇻🇪"],CHN:["China","🇨🇳"],FIN:["Finlandia","🇫🇮"],ISR:["Israel","🇮🇱"],IRQ:["Irak","🇮🇶"],HON:["Honduras","🇭🇳"],MLI:["Malí","🇲🇱"],BFA:["Burkina Faso","🇧🇫"]};
const QX_CLUBS = ["Steaua Bucarest","Estrella Roja","Pro Vercelli"];
const BALLON = ["Stanley Matthews","Alfredo Di Stéfano","Raymond Kopa","Luis Suárez Miramontes","Omar Sívori","Josef Masopust","Lev Yashin","Denis Law","Eusébio","Bobby Charlton","Flórián Albert","George Best","Gianni Rivera","Gerd Müller","Johan Cruyff","Franz Beckenbauer","Oleg Blokhin","Allan Simonsen","Kevin Keegan","Karl-Heinz Rummenigge","Paolo Rossi","Michel Platini","Igor Belanov","Ruud Gullit","Marco van Basten","Jean-Pierre Papin","Roberto Baggio","Hristo Stoichkov","George Weah","Matthias Sammer","Ronaldo Nazário","Zinedine Zidane","Rivaldo","Luís Figo","Michael Owen","Pavel Nedvěd","Andriy Shevchenko","Ronaldinho","Fabio Cannavaro","Kaká","Cristiano Ronaldo","Lionel Messi","Luka Modrić","Karim Benzema","Rodri","Ousmane Dembélé","Harry Kane"];
const QL = {
  wc:{t:"Selecciones campeonas del Mundo", ty:"n", l:["BRA","GER","ITA","ARG","FRA","URU","ENG","ESP"]},
  euro:{t:"Selecciones campeonas de la Eurocopa", ty:"n", l:["GER","ESP","ITA","FRA","URS","TCH","NED","DEN","GRE","POR"]},
  ca:{t:"Selecciones campeonas de la Copa América", ty:"n", l:["URU","ARG","BRA","PAR","PER","COL","CHI","BOL"]},
  afr:{t:"Selecciones campeonas de la Copa África", ty:"n", l:["EGY","CMR","GHA","NGA","CIV","ALG","SEN","COD","ZAM","TUN","MAR","SUD","ETH","CGO","RSA"]},
  fin:{t:"Selecciones que han jugado una final del Mundial", ty:"n", l:["BRA","GER","ITA","ARG","FRA","URU","ENG","ESP","NED","HUN","TCH","SWE","CRO"]},
  big:{t:"Selecciones campeonas del Mundial, la Euro o la Copa América", ty:"n", l:["BRA","GER","ITA","ARG","FRA","URU","ENG","ESP","URS","TCH","NED","DEN","GRE","POR","PAR","PER","COL","CHI","BOL"]},
  ucl:{t:"Clubes campeones de Europa (Copa de Europa / Champions)", ty:"c", l:["rma","mil","bay","liv","fcb","aja","int","mun","juv","ben","che","nfo","por","clt","ham","Steaua Bucarest","om","bvb","fey","avl","psv","Estrella Roja","mci","psg"]},
  liga:{t:"Clubes que han ganado LaLiga", ty:"c", l:["rma","fcb","atm","ath","val","rso","sev","dep","bet"]},
  prem:{t:"Clubes que han ganado la Premier League", ty:"c", l:["mun","bla","ars","che","mci","lei","liv"]},
  bdo:{t:"Jugadores que han ganado el Balón de Oro", ty:"p", l:BALLON}
};
const qn = s => norm(s);
/* nacionalidad de los futbolistas que solo aparecen en listas (no tienen ficha completa en la base) */
const XNAT = {"Stanley Matthews":"ENG","Alfredo Di Stéfano":"ARG","Raymond Kopa":"FRA","Luis Suárez Miramontes":"ESP","Omar Sívori":"ARG","Josef Masopust":"CZE","Lev Yashin":"RUS","Denis Law":"SCO","Bobby Charlton":"ENG","Flórián Albert":"HUN","George Best":"NIR","Gianni Rivera":"ITA","Franz Beckenbauer":"GER","Oleg Blokhin":"UKR","Allan Simonsen":"DEN","Kevin Keegan":"ENG","Karl-Heinz Rummenigge":"GER","Igor Belanov":"UKR","Matthias Sammer":"GER","Josef Bican":"AUT","Ferenc Puskás":"HUN","Ali Daei":"IRN","Sunil Chhetri":"IND","Mokhtar Dahari":"MAS","Ali Mabkhout":"UAE","Santillana":"ESP","César Rodríguez":"ESP","László Kubala":"ESP","Josep Samitier":"ESP","Telmo Zarra":"ESP","Silvio Piola":"ITA","Gunnar Nordahl":"SWE","Giuseppe Meazza":"ITA","José Altafini":"BRA","Klaus Fischer":"GER","Jupp Heynckes":"GER","Manfred Burgsmüller":"GER","Paco Gento":"ESP","Víctor Valdés":"ESP","Joan Capdevila":"ESP","Carlos Marchena":"ESP","Alphonse Areola":"FRA","Presnel Kimpembe":"FRA","Benjamin Mendy":"FRA","Djibril Sidibé":"FRA","Adil Rami":"FRA","Steven Nzonzi":"FRA","Thomas Lemar":"FRA","Franco Armani":"ARG","Gerónimo Rulli":"ARG","Nahuel Molina":"ARG","Gonzalo Montiel":"ARG","Germán Pezzella":"ARG","Nicolás Tagliafico":"ARG","Marcos Acuña":"ARG","Juan Foyth":"ARG","Leandro Paredes":"ARG","Guido Rodríguez":"ARG","Thiago Almada":"ARG","Roman Weidenfeller":"GER","Ron-Robert Zieler":"GER","Benedikt Höwedes":"GER","Erik Durm":"GER","Matthias Ginter":"GER","Kevin Großkreutz":"GER","Shkodran Mustafi":"GER","Christoph Kramer":"GER","Julian Draxler":"GER","André Schürrle":"GER","Marcos":"BRA","Dida":"BRA","Rogério Ceni":"BRA","Roque Júnior":"BRA","Edmílson":"BRA","Belletti":"BRA","Anderson Polga":"BRA","Júnior":"BRA","Gilberto Silva":"BRA","Kléberson":"BRA","Juninho Paulista":"BRA","Vampeta":"BRA","Ricardinho":"BRA","Denílson":"BRA","Edílson":"BRA","Luizão":"BRA","Angelo Peruzzi":"ITA","Marco Amelia":"ITA","Gianluca Zambrotta":"ITA","Fabio Grosso":"ITA","Massimo Oddo":"ITA","Andrea Barzagli":"ITA","Cristian Zaccardo":"ITA","Simone Perrotta":"ITA","Simone Barone":"ITA","Vincenzo Iaquinta":"ITA","Asier Villalibre":"ESP","Garrincha":"BRA","Claudio Caniggia":"ARG"};
const xFlag = n => { const c=XNAT[n], o=c&&D.nats[c]; return o&&o.f?`<span class="flag">${o.f}</span>`:""; };
const FEM = new Set(["fio","juv","laz","rom","sam","rso","ata"]);
const clubDe = k => LANG==="en" ? clubN(k) : (FEM.has(k)?"la ":"el ")+clubN(k);
let QU = null;  // universos de búsqueda por tipo (se construyen al cargar)
const qdmUniverse = () => {
  if(QU) return QU;
  const pl = P.map((p,i)=>({v:"p:"+i, k:p._k, label:p.n, side:flagOf(p)}));
  const have = new Set(P.flatMap(p=>p._k));
  [...new Set([...BALLON, ...T5.filter(x=>x.ty==="p").flatMap(x=>x.l.map(y=>y[0])), ...CH_PEOPLE, ...MOTE_PEOPLE])].forEach(n=>{ if(!have.has(qn(n))) { have.add(qn(n)); pl.push({v:"x:"+n, k:[qn(n)], label:n, side:xFlag(n)}); } });
  const nats = {}; Object.entries(D.nats).forEach(([c,o])=>nats[c]=[o.n,o.f]); Object.entries(NAT_EX).forEach(([c,o])=>{ if(!nats[c]) nats[c]=o; });
  const na = Object.entries(nats).map(([c,o])=>({v:"n:"+c, k:[qn(o[0]), c.toLowerCase()], label:o[0], side:o[1]?`<span class="flag">${o[1]}</span>`:""}));
  const lits = new Set(QX_CLUBS); P.forEach(p=>(p.tr||[]).forEach(s=>{ if(!D.clubs[s[0]]) lits.add(s[0]); }));
  const cl = [...CK.map(k=>({v:"c:"+k, k:[qn(clubN(k)),...clubAl(k).map(qn)], label:clubN(k), side:esc(ligaN(D.clubs[k].l))})), ...[...lits].map(n=>({v:"c:"+n, k:[qn(n)], label:n, side:""}))];
  return QU = {p:pl, n:na, c:cl};
};
const qLabel = v => { const U=qdmUniverse(); for(const t of ["p","n","c"]){ const x=U[v[0]]&&U[v[0]].find(e=>e.v===v); if(x) return x.label; } return v.slice(2); };
/* tema determinista a partir de un rng (online: misma semilla => mismo tema en todos) */
function qdmTopic(rng){
  const pick = a => a[Math.floor(rng()*a.length)];
  const U = qdmUniverse();
  const fromList = id => { const L=QL[id]; const set=new Set(L.l.map(x=>L.ty==="p"?qn(x):x));
    const ok = L.ty==="p" ? v => { if(v.startsWith("x:")) return set.has(qn(v.slice(2))); const p=P[+v.slice(2)]; return !!p && p._k.some(k=>set.has(k)); } : v => set.has(v.slice(2));
    return {t:L.t, ty:L.ty, ok, ans:U[L.ty].filter(e=>ok(e.v)).map(e=>e.v), full:true}; };
  const pT = (t, f) => { const ok=v=>{ if(!v.startsWith("p:")) return false; const p=P[+v.slice(2)]; return !!p&&f(p); }; return {t, ty:"p", ok, ans:U.p.filter(e=>ok(e.v)).map(e=>e.v), full:false}; };
  const big = CK.filter(k=>!raro(k) && byClub[k] && byClub[k].size>=12).sort();
  const gens = [
    [3, ()=>{ for(let n=0;n<60;n++){ const k=wpick(big, c=>POP_C.has(c)?4:.4, rng), cnt={}; byClub[k].forEach(i=>{ const c=P[i].nat; if(DEMO[c]) cnt[c]=(cnt[c]||0)+1; }); const ns=Object.keys(cnt).sort().filter(c=>cnt[c]>=4); if(!ns.length) continue; const c=pick(ns);
        const T=pT(`${DEMO[c][0].toUpperCase()+DEMO[c].slice(1)} ${L("que hayan jugado en","who played for")} ${clubDe(k)}`, p=>p.nat===c&&inC(p,k)); return T; } }],
    [3, ()=>{ for(let n=0;n<80;n++){ const a=wpick(big, c=>POP_C.has(c)?4:.4, rng), b=wpick(big, c=>POP_C.has(c)?4:.4, rng); if(a===b) continue; const both=[...byClub[a]].filter(i=>byClub[b].has(i)); if(both.length<4) continue;
        return pT(L(`Jugadores que hayan jugado en ${clubDe(a)} y en ${clubDe(b)}`,`Players who played for ${clubN(a)} and ${clubN(b)}`), p=>inC(p,a)&&inC(p,b)); } }],
    [2, ()=>{ const ls=["ESP","ENG","ITA","GER","FRA"]; for(let n=0;n<60;n++){ const l=pick(ls), cnt={}; P.forEach(p=>{ if(DEMO[p.nat]&&p.nat!==l&&p.c.some(c=>D.clubs[c].l===l)) cnt[p.nat]=(cnt[p.nat]||0)+1; }); const ns=Object.keys(cnt).sort().filter(c=>cnt[c]>=6); if(!ns.length) continue; const c=pick(ns);
        return pT(`${DEMO[c][0].toUpperCase()+DEMO[c].slice(1)} ${L("que hayan jugado","who played")} ${enLa(l)}`, p=>p.nat===c&&p.c.concat(p.cx||[]).some(x=>D.clubs[x]&&D.clubs[x].l===l)); } }],
    [1, ()=>{ const g=pick([400,500]); return pT(`Jugadores con ${g} goles o más en su carrera`, p=>p.g>=g); }],
    [1, ()=>pT("Jugadores con 40 goles o más con su selección", p=>(p.nt||0)>=40)],
    [1, ()=>pT("Jugadores con 40 goles o más en Champions", p=>(p.ucl||0)>=40)],
    [2, ()=>{ const ps=P.map((p,i)=>i).filter(i=>P[i].tr&&new Set(P[i].tr.map(s=>s[0])).size>=6); const i=pick(ps), set=new Set(P[i].tr.map(s=>s[0]).concat(P[i].cx||[]));
        const ok=v=>v.startsWith("c:")&&set.has(v.slice(2)); return {t:L(`Clubes en los que ha jugado ${P[i].n}`,`Clubs ${P[i].n} has played for`), ty:"c", ok, ans:U.c.filter(e=>ok(e.v)).map(e=>e.v), full:true}; }],
    [1, ()=>fromList("wc")],[1, ()=>fromList("euro")],[1, ()=>fromList("ca")],[1, ()=>fromList("afr")],[1, ()=>fromList("fin")],[1, ()=>fromList("big")],
    [1, ()=>fromList("ucl")],[1, ()=>fromList("liga")],[1, ()=>fromList("prem")],[2, ()=>fromList("bdo")],
    [5, ()=>{ const id=wpick(xtIds(12), x=>XT[x].w, rng), X=xtGet(id); return pT(X.t, X.f); }],
    [2, ()=>{ const s=pick(CH_SQ), T=chTopic({k:"sq",c:s[0],y:s[1]}); return T.ans.length>=8?{t:T.t, ty:"p", ok:T.ok, ans:T.ans, full:false}:null; }],
    [2, ()=>{ const id=pick(Object.keys(CH_ST).filter(k=>k!=="bdo")), T=chTopic({k:"st",id}); return {t:T.t, ty:"p", ok:T.ok, ans:T.ans, full:true}; }]
  ];
  const tot=gens.reduce((s,g)=>s+g[0],0);
  for(let n=0;n<40;n++){ let x=rng()*tot, g=gens[0]; for(const G of gens){ if((x-=G[0])<0){ g=G; break; } } const T=g[1](); if(T&&T.ans.length>=4) return T; }
  return fromList("wc");
}
const qdmSearch = (el, T, onPick, used, ph) => makeSearch(el, qdmUniverse()[T.ty].filter(e=>!(used&&used.has(e.v))), onPick, ph || (T.ty==="p"?"Escribe un jugador…":T.ty==="n"?"Escribe una selección…":"Escribe un club…"));
const qdmClock = (el, end, onEnd, total=QDM_S) => { clearInterval(window.QDMT); const tick=()=>{ const raw=end-Date.now(), left=Math.max(0,Math.min(total*1000, raw)); const e=document.getElementById(el); if(!e){ clearInterval(window.QDMT); return; } e.querySelector("b").textContent=Math.ceil(left/1000); e.querySelector("i").style.width=(left/(total*10))+"%"; e.classList.toggle("hurry", left<10000); if(raw<=0){ clearInterval(window.QDMT); onEnd&&onEnd(); } }; tick(); window.QDMT=setInterval(tick,200); };
const qdmTopicBox = T => `<div class="board qtop"><p class="qk">El tema</p><h2 class="qt">${esc(T.t)}</h2></div>`;
const qdmFound = (list, n) => `<div class="qfound"><p class="qc"><b>${list.length}</b>${n?` / ${n}`:""}</p><ul class="qf">${list.map(v=>`<li>${esc(qLabel(v))}</li>`).join("")}</ul></div>`;
const QCLK = id => `<div class="qclk" id="${id}"><b>${QDM_S}</b><span><i></i></span></div>`;

function qdm(){
  const local = partyOn() && PARTY.playing && PARTY.order[PARTY.r]==="qdm";
  return local ? qdmLocal() : qdmSolo();
}
function qdmSolo(){
  const id="qdm"; let st;
  const gen = () => { const T=qdmTopic(Math.random); return {T, n:Math.min(5,T.ans.length), phase:"pick", found:[], miss:null}; };
  const render = () => {
    const T=st.T, max=T.ans.length;
    app.innerHTML = top("¿Quién da más?", streakPill(id)) + qdmTopicBox(T) + (st.phase==="pick" ? `
      <p class="rule">¿Cuántos eres capaz de decir en <b>${QDM_S} segundos</b>?</p>
      <div class="qbid"><button class="btn ghost" id="mn">−</button><b id="qn">${st.n}</b><button class="btn ghost" id="pl">+</button></div>
      <div class="row" style="margin-top:14px"><button class="btn" id="go">Empezar</button><button class="btn ghost" id="skip">Otro tema</button></div>` : `
      ${st.phase==="go"?QCLK("qclk"):""}
      <p class="rule">Objetivo: <b>${st.n}</b>${T.full?"":". Solo cuentan los que estén en nuestra base."}</p>
      <div id="res"></div>${st.phase==="go"?`<div id="srch"></div>${st.miss?`<p class="qmiss">✕ ${esc(st.miss)} no cuenta</p>`:""}<div class="row" style="margin-top:12px"><button class="btn surr" id="give">✕ Me rindo</button></div>`:""}${qdmFound(st.found, st.n)}
      ${st.phase==="done"?`<div class="row" style="margin-top:14px"><button class="btn" id="next">Siguiente</button></div>`:""}`);
    bindBack();
    on("mn",()=>{ st.n=Math.max(1,st.n-1); document.getElementById("qn").textContent=st.n; });
    on("pl",()=>{ st.n=Math.min(max,st.n+1); document.getElementById("qn").textContent=st.n; });
    on("skip",()=>{ st=uniq(gen); render(); });
    on("go",()=>{ st.phase="go"; st.end=Date.now()+QDM_S*1000; render(); });
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>finish(false));
    if(st.phase==="go"){ qdmClock("qclk", st.end, ()=>finish(false)); const q=qdmSearch(document.getElementById("srch"), T, pick, new Set(st.found)); q.focus({preventScroll:true}); }
    if(st.phase==="done"){ const rest=T.ans.filter(v=>!st.found.includes(v)); document.getElementById("res").innerHTML=resBox(st.win, st.win?"¡Conseguido!":"No llegaste", st.win?"":(rest.length?`Valían, por ejemplo: ${rest.slice(0,40).sort(()=>Math.random()-.5).slice(0,5).map(v=>esc(qLabel(v))).join(", ")}.`:"")); }
  };
  const finish = win => { if(st.phase!=="go") return; clearInterval(window.QDMT); st.phase="done"; st.win=win; bumpStreak(id,win); render(); };
  const pick = v => { if(st.T.ok(v)){ st.found.push(v); st.miss=null; if(st.found.length>=st.n) return finish(true); } else st.miss=qLabel(v); render(); };
  GAME = {id, timeout(){}};
  st=uniq(gen); render();
}
function qdmLocal(){
  const T=qdmTopic(Math.random), pls=PARTY.players, first=Math.floor(Math.random()*pls.length);
  const st={phase:"bid", who:first, n:"", checked:[]};
  const render = () => {
    app.innerHTML = top("¿Quién da más?", `Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`) + qdmTopicBox(T) + (st.phase==="bid" ? `
      <div class="qstart">¿Cuántos haces, <b>${esc(pls[first].n)}</b>?</div>
      <p class="rule">Empieza <b>${esc(pls[first].n)}</b> diciendo cuántos sabría decir en ${QDM_S} s y seguís en orden. A quien le toca, sube la puja o le dice <b>«¡Mientes!»</b> al anterior, que tendrá que demostrarlo</p>
      <h3 class="ph">¿Quién tiene que demostrarlo?</h3><div class="gpick qwho">${pls.map((p,i)=>`<button data-w="${i}" class="${st.who===i?"on":""}">${esc(p.n)}</button>`).join("")}</div>
      <h3 class="ph">¿Cuántos?</h3><input class="qnum" id="qn" type="number" inputmode="numeric" min="1" max="99" placeholder="0" value="${esc(st.n)}">
      <div class="row" style="margin-top:14px"><button class="btn" id="go" ${+st.n>0?"":"disabled"}>Empezar</button><button class="btn surr" id="qend2">Terminar ronda</button></div>` : `
      <p class="rule">${esc(pls[(st.who+1)%pls.length].n)} le ha dicho «¡Mientes!». <b>${esc(pls[st.who].n)}</b> tiene que decir <b>${st.n}</b>${st.phase==="go"?` en ${QDM_S} segundos`:""}. Contadlo en alto; aquí podéis comprobar los dudosos.</p>
      ${st.phase==="go"?QCLK("qclk"):`<div class="qend">⏱ Tiempo</div>`}
      <div id="srch"></div>${T.full?"":`<p class="cap">Si no aparece, no está en nuestra base: decidid vosotros.</p>`}
      <ul class="tries qchk">${st.checked.slice().reverse().map(c=>`<li class="${c.ok?"ok":""}">${esc(qLabel(c.v))} <small>${c.ok?"Cuenta":"No cuenta"}</small></li>`).join("")}</ul>
      ${st.phase==="go"?`<div class="row" style="margin-top:14px"><button class="btn qya" id="qya">¡YA!</button><button class="btn surr" id="qend2">Terminar ronda</button></div>`:""}
      ${st.phase==="end"?`<div class="qask"><b>¿Lo ha conseguido ${esc(pls[st.who].n)}?</b><small>${st.n} en ${QDM_S} s · podéis seguir comprobando arriba</small><div class="row"><button class="btn" id="qy">Sí</button><button class="btn liar" id="qno">No</button></div></div>`:""}`);
    bindBack();
    app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ st.who=+b.dataset.w; app.querySelectorAll("[data-w]").forEach(x=>x.classList.toggle("on", x===b)); });
    const qi=document.getElementById("qn"); if(qi) qi.oninput=()=>{ st.n=qi.value.replace(/\D/g,"").slice(0,2); document.getElementById("go").disabled=!(+st.n>0); };
    on("go",()=>{ st.n=+st.n; st.phase="go"; st.end=Date.now()+QDM_S*1000; render(); });
    if(st.phase!=="bid") qdmSearch(document.getElementById("srch"), T, v=>{ st.checked.push({v, ok:T.ok(v)}); render(); }, null, "Fact Checker");
    if(st.phase==="go") qdmClock("qclk", st.end, ()=>{ st.phase="end"; render(); });
    on("qya",()=>{ clearInterval(window.QDMT); st.phase="end"; render(); });
    if(st.phase==="end"){ on("qy",()=>ask(true)); on("qno",()=>ask(false)); }
    on("qend2",()=>askEnd(()=>{ clearInterval(window.QDMT); st.phase="over"; PARTY.playing=false; award([]); const last=PARTY.r===PARTY.rounds-1;
      showSheet("bad", `<span class="sh-ic">✕</span><div class="sh-tx"><b>Nadie puntúa</b><small>Ronda terminada</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`); document.getElementById("shgo").onclick=nextRound; armNext(); }));
  };
  const ask = yes => {
    const p=pls[st.who], last=PARTY.r===PARTY.rounds-1, nxt=last?"Ver clasificación":"Siguiente ronda";
    const done = (w, txt) => { PARTY.playing=false; award(w); showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${txt}</b></div><button class="btn" id="shgo">${nxt}</button>`); document.getElementById("shgo").onclick=nextRound; armNext(); };
    if(st.phase==="over") return; st.phase="over";
    if(yes) done([st.who], `Punto para ${esc(p.n)}`); else { const c=(st.who+1)%pls.length; done([c], `Punto para ${esc(pls[c].n)}`); }
  };
  GAME={id:"qdm", timeout(){}};
  render();
}

/* ---------- Top 5 ---------- */
// valores aproximados; solo importan para ordenar y para los empates del 5º puesto
const T5_ROT_FROM = "2026-12-11";
/* temas ya usados en el diario antes de la rotación, del que salió hace más tiempo al más reciente */
const T5_SEEN = ["jugadores con más champions ganadas","selecciones con más mundiales","máximos goleadores de la historia del real madrid","máximos goleadores de la historia de laliga","máximos goleadores de la champions","selecciones con más eurocopas","clubes con más champions / copas de europa","clubes con más ligas italianas (scudettos)","máximos goleadores de la historia","clubes con más ligas inglesas"];
let T5Q = null;
const t5Queue = () => { if(T5Q) return T5Q; const low=t=>t.t.toLowerCase();
  const fresh=T5.filter(t=>!T5_SEEN.includes(low(t))&&!t.nu), nu=T5.filter(t=>t.nu&&t.l.length>=5); let h=20261211;
  for(let j=fresh.length-1;j>0;j--){ h=(h*1103515245+12345)>>>0; const x=h%(j+1); [fresh[j],fresh[x]]=[fresh[x],fresh[j]]; }
  /* el tema del primer día de la rotación (11/12/2026) se queda fijo aunque se añadan temas */
  const fi=fresh.findIndex(t=>low(t)==="máximos goleadores con su selección"); if(fi>0) fresh.unshift(fresh.splice(fi,1)[0]);
  /* los temas nuevos se intercalan a partir de lo ya jugado, sin mover los días anteriores */
  let k=0; for(let d=T5_ROT_FROM; d<"2026-12-28"; d=dayShift(d,1)) if(makeDay(d).order.includes("top5")) k++;
  for(let j=nu.length-1;j>0;j--){ h=(h*1103515245+12345)>>>0; const x=h%(j+1); [nu[j],nu[x]]=[nu[x],nu[j]]; }
  nu.forEach((t,j)=>fresh.splice(Math.min(fresh.length,k+j*2),0,t));
  return T5Q = fresh.concat(T5_SEEN.map(s=>T5.find(t=>low(t)===s)).filter(Boolean)); };
const T5 = [
  {t:"Máximos goleadores de la historia", ty:"p", l:[["Cristiano Ronaldo",988],["Lionel Messi",930],["Josef Bican",805],["Romário",772],["Pelé",767],["Ferenc Puskás",746],["Gerd Müller",735]]},
  {t:"Máximos goleadores de la Champions", ty:"p", g:"ucl-g", l:[["Cristiano Ronaldo",140],["Lionel Messi",129],["Robert Lewandowski",109],["Karim Benzema",90],["Kylian Mbappé",76],["Raúl González",71],["Ruud van Nistelrooy",56]]},
  {t:"Jugadores con más Balones de Oro", ty:"p", l:[["Lionel Messi",8],["Cristiano Ronaldo",5],["Michel Platini",3],["Johan Cruyff",3],["Marco van Basten",3],["Alfredo Di Stéfano",2],["Franz Beckenbauer",2],["Kevin Keegan",2],["Karl-Heinz Rummenigge",2],["Ronaldo Nazário",2]]},
  {t:"Máximos goleadores con su selección", ty:"p", g:"sel-g", l:[["Cristiano Ronaldo",146],["Lionel Messi",126],["Ali Daei",108],["Sunil Chhetri",95],["Mokhtar Dahari",89],["Ali Mabkhout",85]]},
  {t:"Máximos goleadores de la historia del Real Madrid", ty:"p", g:"rma-g", l:[["Cristiano Ronaldo",450],["Karim Benzema",354],["Raúl González",323],["Alfredo Di Stéfano",308],["Santillana",290],["Ferenc Puskás",242]]},
  {t:"Máximos goleadores de la historia del Barça", ty:"p", g:"fcb-g", l:[["Lionel Messi",672],["César Rodríguez",232],["Luis Suárez",198],["László Kubala",194],["Josep Samitier",184],["Rivaldo",130]]},
  {t:"Máximos goleadores de la historia de LaLiga", ty:"p", g:"esp-g", l:[["Lionel Messi",474],["Cristiano Ronaldo",311],["Telmo Zarra",251],["Karim Benzema",238],["Hugo Sánchez",234],["Raúl González",228]]},
  {t:"Máximos goleadores de la historia de la Serie A", ty:"p", g:"ita-g", l:[["Silvio Piola",274],["Francesco Totti",250],["Gunnar Nordahl",225],["Giuseppe Meazza",216],["José Altafini",216],["Antonio Di Natale",209]]},
  {t:"Máximos goleadores de la historia de la Bundesliga", ty:"p", g:"ger-g", l:[["Gerd Müller",365],["Robert Lewandowski",312],["Klaus Fischer",268],["Jupp Heynckes",220],["Manfred Burgsmüller",213]]},
  {t:"Jugadores con más Champions ganadas", ty:"p", l:[["Paco Gento",6],["Luka Modrić",6],["Toni Kroos",6],["Dani Carvajal",6],["Nacho Fernández",6],["Paolo Maldini",5],["Cristiano Ronaldo",5]]},
  {t:"Clubes con más Champions / Copas de Europa", ty:"c", l:[["rma",15],["mil",7],["bay",6],["liv",6],["fcb",5],["aja",4],["int",3],["mun",3]]},
  {t:"Clubes con más Europa League / Copas de la UEFA", ty:"c", l:[["sev",7],["int",3],["liv",3],["juv",3],["atm",3],["tot",3],["por",2],["che",2]]},
  {t:"Clubes con más Ligas españolas", ty:"c", l:[["rma",36],["fcb",29],["atm",11],["ath",8],["val",6],["rso",2]]},
  {t:"Clubes con más Ligas inglesas", ty:"c", l:[["mun",20],["liv",20],["ars",14],["mci",10],["eve",9],["avl",7]]},
  {t:"Clubes con más Ligas italianas (Scudettos)", ty:"c", l:[["juv",36],["int",21],["mil",19],["gen",9],["tor",7],["bol",7],["Pro Vercelli",7],["nap",4]]},
  {t:"Clubes con más títulos de campeón de Alemania", ty:"c", l:[["bay",35],["Núremberg",9],["bvb",8],["s04",7],["ham",6],["bmg",5]]},
  {t:"Selecciones con más Mundiales", ty:"n", l:[["BRA",5],["GER",4],["ITA",4],["ARG",3],["FRA",2],["URU",2],["ESP",2],["ENG",1]]},
  {t:"Selecciones con más Eurocopas", ty:"n", l:[["ESP",4],["GER",3],["ITA",2],["FRA",2],["URS",1],["TCH",1],["NED",1],["DEN",1],["GRE",1],["POR",1]]},
  {t:"Selecciones con más Copas América", ty:"n", l:[["ARG",16],["URU",15],["BRA",9],["PAR",2],["CHI",2],["PER",2],["COL",1],["BOL",1]]},
  {t:"Máximos goleadores de los Mundiales", ty:"p", g:"wc-g", l:[["Kylian Mbappé",22],["Lionel Messi",21],["Miroslav Klose",16],["Ronaldo Nazário",15],["Gerd Müller",14],["Harry Kane",14],["Just Fontaine",13]]},
  {t:"Máximos goleadores de la Eurocopa", ty:"p", g:"euro-g", l:[["Cristiano Ronaldo",14],["Michel Platini",9],["Antoine Griezmann",7],["Alan Shearer",7],["Harry Kane",7]]},
  {t:"Máximos goleadores de la historia de la Premier League", ty:"p", g:"eng-g", l:[["Alan Shearer",260],["Harry Kane",213],["Wayne Rooney",208],["Mohamed Salah",193],["Andy Cole",187],["Sergio Agüero",184]]},
  {t:"Máximos goleadores de la historia del Liverpool", ty:"p", g:"liv-g", l:[["Ian Rush",346],["Roger Hunt",285],["Mohamed Salah",257],["Gordon Hodgson",241],["Billy Liddell",228]]},
  {t:"Máximos goleadores de la historia del Manchester United", ty:"p", g:"mun-g", l:[["Wayne Rooney",253],["Bobby Charlton",249],["Denis Law",237],["Jack Rowley",211],["George Best",179],["Dennis Viollet",179]]},
  {t:"Máximos goleadores de la historia del Arsenal", ty:"p", g:"ars-g", l:[["Thierry Henry",228],["Ian Wright",185],["Cliff Bastin",178],["John Radford",149],["Ted Drake",139],["Jimmy Brain",139]]},
  {t:"Máximos goleadores de la historia de la Juventus", ty:"p", g:"juv-g", l:[["Alessandro Del Piero",290],["Giampiero Boniperti",182],["David Trezeguet",171],["Omar Sívori",167],["Felice Borel",157]]},
  {t:"Máximos goleadores de la historia del Milan", ty:"p", g:"mil-g", l:[["Gunnar Nordahl",221],["Andriy Shevchenko",175],["Gianni Rivera",164],["José Altafini",161],["Filippo Inzaghi",126],["Marco van Basten",125]]},
  {t:"Máximos goleadores de la historia del PSG", ty:"p", g:"psg-g", l:[["Kylian Mbappé",256],["Edinson Cavani",200],["Zlatan Ibrahimović",156],["Neymar",118],["Pauleta",109]]},
  {t:"Entrenadores con más Champions", ty:"p", l:[["Carlo Ancelotti",5],["Pep Guardiola",3],["Zinedine Zidane",3],["Bob Paisley",3],["Luis Enrique",3]]},
  {t:"Clubes con más Copas del Rey", ty:"c", l:[["fcb",32],["ath",24],["rma",20],["atm",10],["val",8],["zar",6],["sev",5]]},
  {t:"Clubes con más Ligas francesas", ty:"c", l:[["psg",14],["sai",10],["om",9],["nan",8],["mon",8],["oly",7]]},
  {t:"Clubes con más Ligas portuguesas", ty:"c", l:[["ben",38],["por",31],["scp",21],["Belenenses",1],["Boavista",1]]},
  {t:"Clubes con más Ligas neerlandesas", ty:"c", l:[["aja",36],["psv",27],["fey",16],["HVV",10],["Sparta Rotterdam",6]]},
  {t:"Clubes con más Copas Libertadores", ty:"c", l:[["Independiente",7],["boc",6],["Peñarol",5],["riv",4],["Estudiantes",4],["fla",4],["pal_br",4]]},
  {t:"Clubes con más Supercopas de Europa", ty:"c", l:[["rma",6],["fcb",5],["mil",5],["liv",4],["atm",3]]},
  {t:"Selecciones con más Copas Asiáticas", ty:"n", l:[["JPN",4],["KSA",3],["IRN",3],["QAT",2],["KOR",2]]},
  {t:"Selecciones con más Copas África", ty:"n", l:[["EGY",7],["CMR",5],["GHA",4],["NGA",3],["CIV",3],["ALG",2],["COD",2],["MAR",2]]},
  /* añadidos el 27/12/2026; con g, la lista sale de los rankings semanales (data.json) */
  {nu:1, t:"Jugadores con más partidos en Champions", ty:"p", g:"ucl-p", l:[]},
  {nu:1, t:"Fichajes más caros de la historia", ty:"p", g:"fich", l:[]},
  {nu:1, t:"Jugadores con más partidos en LaLiga", ty:"p", g:"esp-p", l:[]},
  {nu:1, t:"Jugadores con más partidos en el Real Madrid", ty:"p", g:"rma-p", l:[]},
  {nu:1, t:"Jugadores con más partidos con España", ty:"p", g:"ESP-p", l:[]},
  {nu:1, t:"Máximos goleadores de la selección inglesa", ty:"p", g:"ENG-g", l:[]},
  {nu:1, t:"Máximos goleadores de la selección argentina", ty:"p", g:"ARG-g", l:[]},
  {nu:1, t:"Máximos goleadores de la selección brasileña", ty:"p", g:"BRA-g", l:[]},
  {nu:1, t:"Máximos goleadores de la selección francesa", ty:"p", g:"FRA-g", l:[]},
  {nu:1, t:"Máximos goleadores de la selección alemana", ty:"p", g:"GER-g", l:[]},
  {nu:1, t:"Máximos goleadores de la selección portuguesa", ty:"p", g:"POR-g", l:[]},
  {nu:1, t:"Máximos goleadores de la historia del Napoli", ty:"p", g:"nap-g", l:[]},
  {nu:1, t:"Jugadores con más partidos en la Serie A", ty:"p", g:"ita-p", l:[]},
  {nu:1, t:"Jugadores con más partidos en el Milan", ty:"p", g:"mil-p", l:[]},
  {nu:1, t:"Selecciones con más goles en los Mundiales", ty:"n", g:"wc-gn", l:[]},
  {nu:1, t:"Selecciones con más partidos en los Mundiales", ty:"n", g:"wc-n", l:[]},
  {nu:1, t:"Selecciones con más partidos en la Eurocopa", ty:"n", g:"euro-n", l:[]},
  {nu:1, t:"Clubes con más puntos en la historia de LaLiga", ty:"c", g:"esp-c", l:[]},
  {nu:1, t:"Clubes con más puntos en la historia de la Premier League", ty:"c", g:"eng-c", l:[]},
  {nu:1, t:"Clubes con más puntos en la historia de la Champions", ty:"c", g:"ucl-c", l:[]},
  {nu:1, t:"Jugadores con más asistencias en la Premier League", ty:"p", l:[["Ryan Giggs",162],["Kevin De Bruyne",119],["Cesc Fàbregas",111],["Wayne Rooney",103],["Frank Lampard",102]]},
  {nu:1, t:"Jugadores con más partidos en la Premier League", ty:"p", l:[["James Milner",658],["Gareth Barry",653],["Ryan Giggs",632],["Frank Lampard",609],["David James",572]]},
  {nu:1, t:"Porteros con más porterías a cero en la Premier League", ty:"p", l:[["Petr Čech",202],["David James",169],["Mark Schwarzer",152],["David de Gea",147],["David Seaman",141]]}
];
/* tema listo para jugar: ok(v) dice si v está en el top (con empates) y a qué fila de la lista corresponde */
function t5Topic(T){
  const U=qdmUniverse(), L=T.l.slice().sort((a,b)=>b[1]-a[1]), cut=L[Math.min(4,L.length-1)][1];
  const top=L.filter(x=>x[1]>=cut);
  const keyOf = v => { if(T.ty!=="p") return v.slice(2); if(v.startsWith("x:")) return qn(v.slice(2)); const p=P[+v.slice(2)]; return p?p._k:[]; };
  const idx = v => { const k=keyOf(v); return top.findIndex(x=>T.ty==="p" ? (Array.isArray(k)?k.includes(qn(x[0])):k===qn(x[0])) : x[0]===k); };
  return {t:T.t, ty:T.ty, L, top, idx, label:x=>T.ty==="p"?x[0]:qLabel((T.ty==="n"?"n:":"c:")+x[0])};
}
/* coloca un acierto en su puesto (los empatados comparten los puestos libres de su grupo) */
const t5Place = (S, slots, j) => { const v=S.top[j][1]; for(let k=0;k<5;k++){ if(slots[k]==null && S.L[k] && S.L[k][1]===v) return k; } return -1; };
function top5(){
  const id="top5", local=partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]===id;
  const onl=typeof ONL!=="undefined"&&ONL&&ONL.kind==="t5"&&(ONL.playing||!ONL.over);
  let st;
  const dly = !local && !onl && typeof dailyOnFor==="function" && dailyOnFor(id);
  /* reto diario: los temas rotan sin repetirse; primero los que aún no han salido nunca y después
     los ya vistos, del más antiguo al más reciente. Solo avanza los días en que hay Top 5. */
  const t5Pick = () => { const ss=dly&&curSess(), ds=ss&&ss.date;
    if(!ds || ds<T5_ROT_FROM) return T5[Math.floor(Math.random()*T5.length)];
    let k=0; for(let d=T5_ROT_FROM; d<ds; d=dayShift(d,1)) if(makeDay(d).order.includes("top5")) k++;
    const q=t5Queue(); return q[k%q.length]; };
  const gen = () => { const S=t5Topic(t5Pick()); return {S, slots:Array(5).fill(null), tries:[], fails:0, done:false, tally:{}, ask:null, buzz:null, lock:[]}; };
  const lim = () => local ? 999 : 3;
  const filled = () => st.slots.filter(x=>x!=null).length;
  const prog = () => { if(onl && typeof onlSendProg==="function") onlSendProg({filled:filled(), left:Math.max(0,3-st.fails), done:!!st.done}); };
  const render = () => {
    const S=st.S, pls=local?PARTY.players:null;
    const rows=[0,1,2,3,4].map(k=>{ const j=st.slots[k];
      if(j!=null) return `<li class="ok"><span class="tn">${k+1}</span><b>${esc(S.label(S.top[j]))}</b>${local&&st.who&&st.who[k]!=null?`<small>${esc(pls[st.who[k]].n)}</small>`:""}</li>`;
      if(st.done){ const v=S.L[k]&&S.L[k][1]; const opts=S.top.map((x,jj)=>jj).filter(jj=>S.top[jj][1]===v && !st.slots.includes(jj)); return `<li class="rv"><span class="tn">${k+1}</span><b>${opts.map(jj=>esc(S.label(S.top[jj]))).join(" / ")}</b></li>`; }
      return `<li><span class="tn">${k+1}</span><b>····</b></li>`; }).join("");
    app.innerHTML = top("Top 5", local?`Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`:streakPill(id)) + `
      <div class="board qtop"><p class="qk">Top 5</p><h2 class="qt">${esc(S.t)}</h2></div>
      <p class="rule">${local?"Pulsa tu nombre antes que nadie y escribe tu respuesta. Si fallas, no puedes volver a pulsar hasta que fallen los demás; si aciertas, sigues pudiendo pulsar. Gana quien más acierte.":`Di los 5. ${lim()>3?"":"<b>3 fallos</b> como mucho. "}Si hay empate en el 5º puesto, vale cualquiera de ellos.`}</p>
      <ol class="trl t5l">${rows}</ol>
      <div id="res"></div>
      ${st.ask!=null?`<div class="qask"><b>¿Quién ha dicho ${esc(S.label(S.top[st.ask.j]))}?</b><div class="who">${pls.map((p,i)=>`<button data-w="${i}">${esc(p.n)}</button>`).join("")}</div></div>`:""}
      ${local&&!st.done&&st.buzz==null?`<div class="t5bz">${pls.map((p,i)=>`<button data-bz="${i}" ${st.lock.includes(i)?"disabled":""}>${esc(p.n)}</button>`).join("")}</div>`:""}
      ${local&&!st.done&&st.buzz!=null?`<div class="qstart">Responde <b>${esc(pls[st.buzz].n)}</b></div>`:""}
      ${!st.done&&st.ask==null&&(!local||st.buzz!=null)?`<div id="srch"></div>`:""}
      ${local&&!st.done&&st.buzz!=null?`<div class="row" style="margin-top:10px"><button class="btn liar" id="bzno">No lo sé · Fallo</button></div>`:""}${st.miss?`<p class="qmiss">✕ ${esc(st.miss)}</p>`:""}
      ${!local&&!st.done?`<p class="cap">Fallos: ${st.fails}/3</p>`:""}
      ${local&&Object.keys(st.tally).length?`<ol class="mini-rank">${pls.map((p,i)=>`<li><span>${esc(p.n)}</span><b>${st.tally[i]||0}</b></li>`).join("")}</ol>`:""}
      <div class="row" style="margin-top:14px">${st.done?(local||onl?"":`<button class="btn" id="next">Siguiente</button>`):`<button class="btn surr" id="give">${local?"Terminar ronda":"Me rindo"}</button>`}</div>`;
    bindBack();
    if(st.done&&!local) document.getElementById("res").innerHTML=resBox(st.win, st.win?"¡Top 5 completo!":`${filled()} de 5`, "");
    if(!st.done&&st.ask==null&&(!local||st.buzz!=null)){ const used=new Set(); const q=qdmSearch(document.getElementById("srch"), {ty:S.ty}, pick, used); if(local) q.focus({preventScroll:true}); }
    app.querySelectorAll("[data-bz]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.bz; if(st.lock.includes(i)) return; st.buzz=i; st.miss=null; render(); });
    on("bzno",()=>bzFail(null));
    app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const w=+b.dataset.w; st.tally[w]=(st.tally[w]||0)+1; st.who=st.who||{}; st.who[st.ask.k]=w; st.ask=null; if(filled()>=5) return finish(true); render(); });
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>finish(false));
    GAME={id, timeout(){ if(st.done) return; st.fails++; st.miss="Se acabó el tiempo"; if(st.fails>=lim()) return finish(false); prog(); render(); }};
  };
  const finish = win => {
    if(st.done) return; st.done=true; st.win=win||filled()>=5; st.ask=null; prog(); if(!local) bumpStreak(id, st.win); render();
    if(local){ const pls=PARTY.players, mx=Math.max(0,...Object.values(st.tally)); const w=mx>0?Object.keys(st.tally).map(Number).filter(i=>st.tally[i]===mx):[];
      PARTY.playing=false; award(w); const last=PARTY.r===PARTY.rounds-1;
      showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${w.length?`Punto para ${w.map(i=>esc(pls[i].n)).join(" y ")}`:"Nadie puntúa"}</b><small>${filled()} de 5 entre todos</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
      document.getElementById("shgo").onclick=nextRound; armNext(); return; }
  };
  const bzFail = msg => { const i=st.buzz; st.buzz=null; st.miss=msg?`${PARTY.players[i].n}: ${msg}`:`${PARTY.players[i].n} falla`; if(!st.lock.includes(i)) st.lock.push(i); if(st.lock.length>=PARTY.players.length) st.lock=[]; render(); };
  const pick = v => {
    const S=st.S, j=S.idx(v), lab=qLabel(v);
    if(local){ if(st.buzz==null) return; const i=st.buzz;
      if(j>=0 && st.slots.includes(j)) return bzFail(`${lab} ya estaba`);
      const k = j>=0 ? t5Place(S, st.slots, j) : -1;
      if(k<0) return bzFail(j>=0?`${lab} está empatado y ese puesto ya está`:`${lab} no está en el top 5`);
      st.slots[k]=j; st.tally[i]=(st.tally[i]||0)+1; st.who=st.who||{}; st.who[k]=i; st.buzz=null; st.miss=null;
      if(filled()>=5) return finish(true); return render(); }
    if(j>=0 && st.slots.includes(j)){ st.miss=`${lab} ya está`; return render(); }
    const k = j>=0 ? t5Place(S, st.slots, j) : -1;
    if(j>=0 && k<0){ st.miss=`${lab} está empatado, pero ese puesto ya lo tienes`; return render(); }
    if(k>=0){ st.slots[k]=j; st.miss=null; st.tries.push({v, ok:true}); if(local){ st.ask={j,k}; return render(); } prog(); if(filled()>=5) return finish(true); return render(); }
    st.tries.push({v, ok:false}); st.fails++; st.miss=`${lab} no está en el top 5`;
    if(st.fails>=lim()) return finish(false); prog(); render();
  };
  st=uniq(gen); render();
}
/* ---------- Minigol: 3 hoyos; sumas a cuántos puestos te quedas del que se pide ----------
   Los rankings (D.golf) salen de Wikipedia con tools/rankings_build.py y se refrescan cada semana. */
const GOLF_H = 3, GOLF_LIM = 12, GOLF_MAX = 14, GOLF_WIN = 14;   /* a más de 12 puestos, +14; ganas con +14 o menos, o con un hoyo en uno */
const GOLF_W = {"ucl-g":3,"wc-g":3,"esp-g":3,"rma-g":3,"fcb-g":3,"sel-g":3,fich:3,"eng-g":2.5,"ucl-p":2,"ESP-p":2,"ARG-g":1.5,"BRA-g":1.5,"FRA-g":1.5,"wc-n":1.5,"esp-c":1.5,"ucl-c":1.5,"rma-p":1.5,"atm-g":1.2,"fra-g":.4,"ger-c":.3,"ger-g":.6,"tot-g":.5,"nap-g":.5,"rom-g":.5,"bvb-g":.5,"ars-p":.4,"liv-p":.4,"che-p":.5,"psg-p":.5,"sel-p":.6,"euro-n":.6,"ENG-g":1.5,"hist-p":1.5,"bay-g":.8,"bay-p":.4,"NED-g":.6,"ENG-p":.6};
const GOLF_IDS = () => (D.golf||[]);
let GOLFU = null;
const golfVal = (T, k) => T.ty==="p" ? (golfIdx.has(k) ? "p:"+golfIdx.get(k) : "x:"+k) : T.ty+":"+k;
const golfIdx = new Map();
const golfUni = ty => { if(!GOLFU){ P.forEach((p,i)=>golfIdx.set(p.n,i)); const U=qdmUniverse(); GOLFU={};
    ["p","n","c"].forEach(t=>{ const a=U[t].slice(), v=new Set(a.map(e=>e.v)), k=new Set(a.filter(e=>e.v[0]==="x").map(e=>e.k[0]));
      GOLF_IDS().filter(T=>T.ty===t).forEach(T=>T.l.forEach(([key])=>{ const val=golfVal(T,key); if(v.has(val)||(val[0]==="x"&&k.has(norm(key)))) return; v.add(val);
        a.push({v:val, k:[norm(key)], label:t==="n"&&D.nats[key]?D.nats[key].n:key, side:t==="n"&&D.nats[key]?`<span class="flag">${D.nats[key].f}</span>`:""}); }));
      GOLFU[t]=a; }); }
  return GOLFU[ty]; };
const golfLab = (T, v) => { const e=golfUni(T.ty).find(x=>x.v===v); return e?e.label:v.slice(2); };
/* prepara un ranking: filas con su puesto (los empatados comparten puesto) */
const golfRank = T => { golfUni(T.ty); if(T.rk) return T; T.rk=T.l.map(([k,x])=>({v:golfVal(T,k), x})); T.rk.forEach((r,i)=>{ r.r = i&&T.rk[i-1].x===r.x ? T.rk[i-1].r : i+1; }); T.rk.forEach(r=>{ r.n=T.rk.filter(z=>z.r===r.r).length; }); return T; };
const golfFind = (T, v) => { const nv=v[0]==="x"?norm(v.slice(2)):null; return T.rk.find(r=>r.v===v||(nv&&r.v[0]==="x"&&norm(r.v.slice(2))===nv)); };
/* a cuántos puestos se queda la respuesta (null: ni aparece en la lista) */
function golfPts(T, t, v){ const r=v&&golfFind(T,v); if(!r) return {r:null, d:null, p:GOLF_MAX}; const e=r.r+r.n-1, d=t<r.r?r.r-t:t>e?t-e:0; return {r, d, p:d>GOLF_LIM?GOLF_MAX:d}; }
let GOLF_SEEN = [];
function golfHoles(fresh){
  const out=[], fam=new Set();
  for(let n=0;n<400&&out.length<GOLF_H;n++){
    const T=golfRank(wpick(GOLF_IDS(), g=>GOLF_W[g.id]||1, Math.random)), f=T.id.split("-")[0]; if(fam.has(f)) continue;
    const c=[...new Set(T.rk.filter(r=>r.r>1&&r.r<=Math.min(12,T.rk.length-GOLF_LIM)&&r.n<=3).map(r=>r.r))].filter(t=>T.ty!=="p"||T.rk.some(r=>r.r===t&&(r.v[0]==="p"||XNAT[r.v.slice(2)])));
    if(!c.length) continue; const t=c[Math.floor(Math.random()*c.length)], key=T.id+":"+t;
    if(fresh&&n<200&&GOLF_SEEN.some(k=>k===key||k.split(":")[0]===T.id&&GOLF_SEEN.indexOf(k)>=GOLF_SEEN.length-9)) continue;
    fam.add(f); out.push({T, t}); if(fresh){ GOLF_SEEN.push(key); if(GOLF_SEEN.length>60) GOLF_SEEN.shift(); }
  }
  return out;
}
const golfOrd = (T, n, bef) => LANG==="en" ? `No. ${n}` : `${n}${T.ty==="n"?"ª":bef&&n===3?"er":"º"}`;   /* «3er máximo goleador», pero «es 3º» */
const golfNum = x => String(x).replace(".", LANG==="en"?".":",");
const golfUnit = (T, x) => `${golfNum(x)} ${L(T.u, T.ue)}`;
const golfQ = H => `<div class="board qtop gq"><p class="qk">${L("Di quién es","Who is")}</p><h2 class="qt"><b class="gqn">${golfOrd(H.T,H.t,true)}</b> <span>${esc(L(H.T.t, H.T.e))}</span></h2></div>`;
const golfCls = p => p===0?"g0":p<=3?"g1":p<=7?"g2":"g3";
const golfCard = (pts, k) => `<ol class="gcard" aria-label="${L("Tarjeta","Scorecard")}">${Array.from({length:GOLF_H},(_,i)=>`<li class="${i===k?"now ":""}${pts[i]!=null?golfCls(pts[i]):""}"><small>${L("Hoyo","Hole")} ${i+1}</small><b>${pts[i]!=null?"+"+pts[i]:"·"}</b></li>`).join("")}<li class="tot"><small>Total</small><b>+${pts.reduce((a,b)=>a+(b||0),0)}</b></li></ol>`;
/* el green: cada bola rueda hasta quedarse a la distancia de su respuesta (corta si va por delante, larga si se pasa) */
const GOLF_COL = ["#ffffff","#ffd23f","#ff8a5c","#8fd3ff","#ffb3d9","#c6b6ff","#b8f08a","#e8e2d2"];
function golfGreen(H, res){
  const n=res.length, balls=res.map((q,k)=>{ const far=q.d==null||q.d>GOLF_LIM, long=!q.r||q.r.r>H.t, m=far?1:(q.d||0)/(GOLF_LIM+1);
    const x = q.p===0 ? 62 : long ? 66+m*28 : 58-m*42;
    return `<i class="gball${q.p===0?" in":""}" style="--x:${x.toFixed(1)}%;--y:${n>1?Math.round(26+k*(52/(n-1))):58}%;--b:${GOLF_COL[k%8]};--dl:${k*120}ms">${n>1?esc((q.n||"")[0]||""):""}</i>`; }).join("");
  return `<div class="green"><span class="ghole"></span><svg class="gflag" viewBox="0 0 24 40" aria-hidden="true"><path d="M5 39V2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M6 3l15 6-15 6z" fill="#e5484d"/></svg>${balls}</div>`;
}
/* trozo del ranking alrededor del puesto pedido, más las respuestas dadas */
function golfList(H, marks){
  const T=H.T, mk=v=>marks.filter(m=>m.r&&m.r.v===v), rows=T.rk.filter(r=>Math.abs(r.r-H.t)<=4||mk(r.v).length); let prev=0, h="";
  T.rk.forEach((r,i)=>{ if(!rows.includes(r)) return; if(prev&&i>prev) h+=`<li class="gap">···</li>`; prev=i+1; const m=mk(r.v), hit=r.r===H.t;
    h+=`<li class="${hit?"hit":""}${m.length?" mine":""}"><span class="tn">${r.r}</span><b>${esc(golfLab(T,r.v))}${m.length?`<small>${m.map(z=>esc(z.n||L("tú","you"))).join(", ")}</small>`:""}</b><span class="gv">${golfUnit(T,r.x)}</span></li>`; });
  return `<ol class="glist">${h}</ol>${T.id==="wc-n"||T.id==="wc-gn"||T.id==="euro-n"?`<p class="cap">${L("Cada selección suma lo de sus antecesoras (URSS, Checoslovaquia, Yugoslavia…), como en las estadísticas oficiales.","Teams include their predecessors (USSR, Czechoslovakia, Yugoslavia…), as in official records.")}</p>`:""}`;
}
const golfTitle = q => q.p===0 ? L("¡Hoyo en uno!","Hole in one!") : q.d===1 ? L("¡La bola besa el hoyo!","Lipped out!") : q.d==null||q.d>GOLF_LIM ? L("Bola fuera del campo","Out of bounds") : L(`A ${q.d} puestos`,`${q.d} places away`);
const golfSay = (H, q) => { const T=H.T, a=golfLab(T,q.v||""); if(!q.v) return L("Sin respuesta.","No answer.");
  return q.r ? L(`${a} es ${golfOrd(T,q.r.r)}, con ${golfUnit(T,q.r.x)}.`, `${a} is ${golfOrd(T,q.r.r)}, with ${golfUnit(T,q.r.x)}.`) : L(`${a} no está entre ${T.ty==="n"?"las":"los"} ${T.rk.length} ${T.ty==="n"?"primeras":"primeros"}.`, `${a} isn't in the top ${T.rk.length}.`); };
const golfRule = () => `<p class="rule">${L(`Cada puesto de distancia suma <b>+1</b>; clavarlo, <b>+0</b>. A más de ${GOLF_LIM} puestos, <b>+${GOLF_MAX}</b>. Como en el golf: cuanto menos, mejor.`,`Each place away adds <b>+1</b>; spot on is <b>+0</b>. More than ${GOLF_LIM} places away, <b>+${GOLF_MAX}</b>. As in golf, lower is better.`)}</p>`;
const golfSearch = (T, onPick) => makeSearch(document.getElementById("srch"), golfUni(T.ty), onPick, T.ty==="p"?"Escribe un jugador…":T.ty==="n"?"Escribe una selección…":"Escribe un club…");
function minigol(){
  if(partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]==="minigol") return golfLocal();
  const id="minigol", onl=!!(ONL&&ONL.kind==="golf"&&(ONL.playing||!ONL.over)), dly=!onl&&dailyOnFor(id), mix=!onl&&!dly&&typeof mixOn==="function"&&mixOn()&&MIX.playing;
  let st; const best=()=>store.get("golf:best",null);
  const gen = () => ({H:golfHoles(!onl&&!dly), k:0, res:[], show:false, done:false});
  const pts = () => st.res.map(q=>q.p), tot = () => pts().reduce((a,b)=>a+b,0);
  const prog = done => { if(onl) onlSendProg({filled:st.res.length, tot:tot(), done:!!done}); };
  /* diario: a la vista en todos los hoyos, qué hace falta para superarlo */
  const save = () => { const ace=pts().includes(0), over=tot()>GOLF_WIN;
    return `<p class="gsave${ace?" ok":over?" warn":""}"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS.golf}</svg><span>${ace ? L("<b>¡Hoyo en uno!</b> Reto superado, pase lo que pase.","<b>Hole in one!</b> Challenge cleared, whatever happens next.")
      : over ? (st.res.length>=GOLF_H ? L("Te has pasado de +14 y sin hoyo en uno.","Over +14 and no hole in one.") : L("Te has pasado de +14: <b>solo te salva un hoyo en uno</b>.","You're over +14: <b>only a hole in one saves you</b>."))
      : L(`<b>Un hoyo en uno te salva el reto.</b> Si no, acaba con +${GOLF_WIN} o menos.`,`<b>A hole in one clears the challenge.</b> Otherwise, finish on +${GOLF_WIN} or less.`)}</span></p>`; };
  const render = () => {
    const H=st.H[st.k], q=st.res[st.k], end=st.k>=GOLF_H-1, rec=best();
    const pill = onl?`${L("Ronda","Round")} <em>${ONL.r+1}</em>/${ONL.rounds}` : rec!=null?`${L("Récord","Best")} <em>+${rec}</em>`:"";
    app.innerHTML = top("Minigol", pill) + golfCard(pts(), st.done?-1:st.k) + (dly&&!st.done?save():"") + (st.done ? `<div id="res"></div>
      <ol class="glist gsum">${st.H.map((h,i)=>`<li class="${st.res[i].p===0?"hit":""}"><span class="tn">${i+1}</span><b>${golfOrd(h.T,h.t,true)} ${esc(L(h.T.t,h.T.e))}<small>${st.res[i].v?esc(golfLab(h.T,st.res[i].v)):"—"}${st.res[i].p===0?"":` · ${L("era","it was")} ${esc(h.T.rk.filter(r=>r.r===h.t).map(r=>golfLab(h.T,r.v)).join(" / "))}`}</small></b><span class="gv">+${st.res[i].p}</span></li>`).join("")}</ol>
      ${onl||dly||mix?"":`<div class="row" style="margin-top:16px"><button class="btn" id="next">${L("Otra partida","Play again")}</button></div>`}`
    : golfQ(H) + (st.show ? golfGreen(H,[q]) + `<div class="res ${q.p<=3?"ok":"bad"}"><span class="ricon gp">+${q.p}</span><div><h3>${golfTitle(q)}</h3><p>${esc(golfSay(H,q))}${q.p?` ${L("Era","It was")} <b>${esc(H.T.rk.filter(r=>r.r===H.t).map(r=>golfLab(H.T,r.v)).join(" / "))}</b>.`:""}</p></div></div>
        <div class="row"><button class="btn" id="gnx">${end?L("Ver resultado","See result"):L("Siguiente hoyo","Next hole")} ${ARRW}</button></div>${golfList(H,[q])}`
      : `${st.k===0?golfRule():""}<div id="srch"></div><div class="row" style="margin-top:14px"><button class="btn surr" id="gpass">${L(`No lo sé · +${GOLF_MAX}`,`No idea · +${GOLF_MAX}`)}</button></div>`));
    bindBack();
    if(st.done){ const ace=pts().includes(0); document.getElementById("res").innerHTML=resBox(st.win, `+${tot()}`, st.rec?L("¡Nuevo récord personal!","New personal best!"):ace?L("Hoyo en uno: partida ganada.","Hole in one: you win."):st.win?L("Buena vuelta.","Good round."):L(`Para ganar: +${GOLF_WIN} o menos, o un hoyo en uno.`,`To win: +${GOLF_WIN} or less, or a hole in one.`)); }
    else if(!st.show) golfSearch(H.T, v=>play(v));
    on("gpass",()=>play(null)); on("gnx",next);
    on("next",()=>{ st=gen(); render(); });
    GAME={id, timeout(){ if(st.done) return; if(st.show) next(); else play(null); }, surr(){ if(st.done) return; while(st.res.length<GOLF_H) st.res.push({v:null,...golfPts(st.H[st.res.length].T,st.H[st.res.length].t,null)}); finish(); }};
  };
  const play = v => { if(st.show||st.done) return; const H=st.H[st.k]; st.res.push({v, ...golfPts(H.T,H.t,v)}); st.show=true; prog(false); render(); window.scrollTo(0,0); };
  const next = () => { if(!st.show||st.done) return; if(st.k>=GOLF_H-1) return finish(); st.k++; st.show=false; render(); window.scrollTo(0,0); };
  const finish = () => { if(st.done) return; st.done=true; st.show=false; const t=tot(); st.win=t<=GOLF_WIN||pts().includes(0);
    if(!onl&&(best()==null||t<best())){ st.rec=best()!=null; store.set("golf:best", t); }
    prog(true); bumpStreak(id, st.win); render(); };
  st=gen(); render();
}
/* mismo móvil: en cada hoyo todos escriben su respuesta sin que la vean los demás y luego se tira a la vez */
function golfLocal(){
  const pls=PARTY.players, n=pls.length, H3=golfHoles(true), sc=pls.map(()=>[]); let k=0, ans=[], show=false;
  const sum=i=>sc[i].reduce((a,b)=>a+b,0), ord=()=>pls.map((_,i)=>(i+k)%n);
  const render=()=>{ const H=H3[k], turn=ord()[ans.length], end=k>=GOLF_H-1;
    const res=show?ans.map(a=>({...golfPts(H.T,H.t,a.v), v:a.v, i:a.i, n:pls[a.i].n})).sort((a,b)=>a.p-b.p):null;
    app.innerHTML=top("Minigol", `${L("Ronda","Round")} <em>${PARTY.r+1}</em>/${PARTY.rounds}`) + `<p class="ghl">${L("Hoyo","Hole")} <b>${k+1}</b>/${GOLF_H}</p>` + golfQ(H) + (show ? golfGreen(H,res) + `
      <ol class="glist gsum">${res.map((q,j)=>`<li class="${q.p===0?"hit":""}"><span class="gdot" style="--b:${GOLF_COL[j%8]}"></span><b>${esc(q.n)}<small>${q.v?esc(golfSay(H,q)):L("Sin respuesta.","No answer.")}</small></b><span class="gv">+${q.p}</span></li>`).join("")}</ol>
      <div class="row" style="margin-top:14px"><button class="btn" id="gnx">${end?L("Ver resultado","See result"):L("Siguiente hoyo","Next hole")} ${ARRW}</button></div>${golfList(H,res)}`
      : `<div class="qstart">${L("Responde","Up next:")} <b>${esc(pls[turn].n)}</b></div>${k===0&&!ans.length?golfRule():""}<p class="rule">${L("Que los demás no miren. Las respuestas se destapan todas a la vez.","No peeking, everyone else. All answers are revealed at once.")}</p>
        <div id="srch"></div><div class="row" style="margin-top:14px"><button class="btn surr" id="gpass">${L(`No lo sé · +${GOLF_MAX}`,`No idea · +${GOLF_MAX}`)}</button></div>`) + `
      <ol class="mini-rank">${pls.map((p,i)=>`<li class="${!show&&i===turn?"me":""}"><span>${!show&&ans.some(a=>a.i===i)?"✓ ":""}${esc(p.n)}</span><b>+${sum(i)}</b></li>`).join("")}</ol>`;
    bindBack();
    const say=v=>{ ans.push({i:turn, v}); if(ans.length>=n){ show=true; ans.forEach(a=>sc[a.i].push(golfPts(H.T,H.t,a.v).p)); } render(); window.scrollTo(0,0); };
    if(!show) golfSearch(H.T, say); on("gpass",()=>say(null));
    on("gnx",()=>{ if(!end){ k++; ans=[]; show=false; render(); window.scrollTo(0,0); return; }
      if(!PARTY.playing) return; const mn=Math.min(...pls.map((_,i)=>sum(i))), w=pls.map((_,i)=>i).filter(i=>sum(i)===mn); PARTY.playing=false; award(w); const last=PARTY.r===PARTY.rounds-1;
      showSheet("ok", `<span class="sh-ic">✓</span><div class="sh-tx"><b>${L("Punto para","Point for")} ${w.map(i=>esc(pls[i].n)).join(L(" y "," and "))}</b><small>${pls.map((p,i)=>`${esc(p.n)} +${sum(i)}`).join(" · ")}</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
      document.getElementById("shgo").onclick=nextRound; armNext(); });
  };
  GAME={id:"minigol", timeout(){}}; render();
}
/* ---------- juegos por turnos: Ping Pong, Letra y Mina (motor común) ---------- */
const CH = {pingpong:{t:"Ping Pong", sec:30}, letra:{t:"Letra", sec:20, min:3}, mina:{t:"Mina", sec:30}};
const CH_SEC = k => (window.FFUT_CH || CH[k].sec);
const CH_SQ = [["rma",2017,""],["rma",2014,"La Décima"],["rma",2002,"Galácticos"],["fcb",2009,"del triplete"],["fcb",2011,""],["fcb",2015,"de la MSN"],["ars",2004,"los Invencibles"],["mun",1999,"del triplete"],["mun",2008,""],["mil",2007,""],["mil",2003,""],["int",2010,"del triplete"],["bay",2013,"del triplete"],["bay",2020,"del sextete"],["liv",2019,""],["liv",2005,"de Estambul"],["mci",2023,"del triplete"],["che",2012,""],["che",2005,"de Mourinho"],["juv",2015,""],["juv",1996,""],["atm",2014,""],["psg",2020,""],["bvb",2013,""],["val",2004,""],["por",2004,"de Mourinho"],["aja",1995,""],["lei",2016,"del milagro"],["nap",2023,""],["sev",2006,""],["dep",2000,"del Superdepor"],["rma",2024,""],["psg",2025,""],["b04",2024,"invicto"],["fcb",2006,"de Ronaldinho"],["bay",2001,""],["nap",1990,"de Maradona"],["mil",1994,""],["mil",1990,""],["mon",2017,"de Mbappé"],["mon",2004,""],["liv",2020,""],["che",2021,""],["bvb",1997,""],["rma",1998,""],["rma",2022,""],["atm",1996,"del doblete"],["atm",2021,""],["fcb",2025,""],["psg",2026,""],["ars",2026,""],["mci",2019,""],["int",2021,""],["laz",2000,""],["rom",2001,""],["tot",2019,""],["vil",2006,""],["val",2001,""],["sev",2020,""],["mun",2013,""]].filter((x,i,a)=>a.findIndex(z=>z[0]===x[0]&&z[1]===x[1])===i);
const CH_ST = {
  esp2010:{t:"España campeona del Mundo 2010", l:["Iker Casillas","Víctor Valdés","Pepe Reina","Sergio Ramos","Gerard Piqué","Carles Puyol","Joan Capdevila","Álvaro Arbeloa","Raúl Albiol","Carlos Marchena","Sergio Busquets","Xabi Alonso","Xavi Hernández","Andrés Iniesta","Cesc Fàbregas","David Silva","Javi Martínez","Jesús Navas","Pedro Rodríguez","Juan Mata","David Villa","Fernando Torres","Fernando Llorente"]},
  fra2018:{t:"Francia campeona del Mundo 2018", l:["Hugo Lloris","Steve Mandanda","Alphonse Areola","Benjamin Pavard","Raphaël Varane","Samuel Umtiti","Lucas Hernández","Presnel Kimpembe","Benjamin Mendy","Djibril Sidibé","Adil Rami","N'Golo Kanté","Paul Pogba","Blaise Matuidi","Corentin Tolisso","Steven Nzonzi","Thomas Lemar","Antoine Griezmann","Kylian Mbappé","Olivier Giroud","Ousmane Dembélé","Nabil Fekir","Florian Thauvin"]},
  arg2022:{t:"Argentina campeona del Mundo 2022", l:["Emiliano Martínez","Franco Armani","Gerónimo Rulli","Nahuel Molina","Gonzalo Montiel","Nicolás Otamendi","Cristian Romero","Lisandro Martínez","Germán Pezzella","Nicolás Tagliafico","Marcos Acuña","Juan Foyth","Rodrigo De Paul","Enzo Fernández","Alexis Mac Allister","Leandro Paredes","Guido Rodríguez","Exequiel Palacios","Alejandro Gómez","Ángel Di María","Lionel Messi","Julián Álvarez","Lautaro Martínez","Ángel Correa","Thiago Almada","Paulo Dybala"]},
  ger2014:{t:"Alemania campeona del Mundo 2014", l:["Manuel Neuer","Roman Weidenfeller","Ron-Robert Zieler","Philipp Lahm","Jérôme Boateng","Mats Hummels","Per Mertesacker","Benedikt Höwedes","Erik Durm","Matthias Ginter","Kevin Großkreutz","Shkodran Mustafi","Bastian Schweinsteiger","Sami Khedira","Toni Kroos","Christoph Kramer","Mesut Özil","Mario Götze","Julian Draxler","André Schürrle","Lukas Podolski","Thomas Müller","Miroslav Klose"]},
  bra2002:{t:"Brasil campeona del Mundo 2002", l:["Marcos","Dida","Rogério Ceni","Cafu","Lúcio","Roque Júnior","Edmílson","Roberto Carlos","Belletti","Anderson Polga","Júnior","Gilberto Silva","Kléberson","Juninho Paulista","Vampeta","Ricardinho","Denílson","Ronaldinho","Rivaldo","Ronaldo Nazário","Edílson","Luizão","Kaká"]},
  ita2006:{t:"Italia campeona del Mundo 2006", l:["Gianluigi Buffon","Angelo Peruzzi","Marco Amelia","Fabio Cannavaro","Alessandro Nesta","Marco Materazzi","Gianluca Zambrotta","Fabio Grosso","Massimo Oddo","Andrea Barzagli","Cristian Zaccardo","Andrea Pirlo","Gennaro Gattuso","Daniele De Rossi","Simone Perrotta","Mauro Camoranesi","Simone Barone","Francesco Totti","Alessandro Del Piero","Luca Toni","Alberto Gilardino","Vincenzo Iaquinta","Filippo Inzaghi"]},
  esp2026:{t:"España campeona del Mundo 2026", l:["David Raya","Marc Pubill","Álex Grimaldo","Eric García","Marcos Llorente","Mikel Merino","Ferran Torres","Fabián Ruiz","Gavi","Dani Olmo","Yéremy Pino","Pedro Porro","Joan García","Aymeric Laporte","Álex Baena","Rodri","Nico Williams","Martín Zubimendi","Lamine Yamal","Pedri","Mikel Oyarzabal","Pau Cubarsí","Unai Simón","Marc Cucurella","Víctor Muñoz","Borja Iglesias"]},
  fra1998:{t:"Francia campeona del Mundo 1998", l:["Bernard Lama","Vincent Candela","Bixente Lizarazu","Patrick Vieira","Laurent Blanc","Youri Djorkaeff","Didier Deschamps","Marcel Desailly","Stéphane Guivarc'h","Zinedine Zidane","Robert Pirès","Thierry Henry","Bernard Diomède","Alain Boghossian","Lilian Thuram","Fabien Barthez","Emmanuel Petit","Frank Leboeuf","Christian Karembeu","David Trezeguet","Christophe Dugarry","Lionel Charbonnier"]},
  bra1994:{t:"Brasil campeona del Mundo 1994", l:["Cláudio Taffarel","Jorginho","Ricardo Rocha","Ronaldão","Mauro Silva","Branco","Bebeto","Dunga","Zinho","Raí","Romário","Zetti","Aldair","Cafu","Márcio Santos","Leonardo","Mazinho","Paulo Sérgio","Müller","Ronaldo Nazário","Viola","Gilmar Rinaldi"]},
  bdo:{t:"Ganadores del Balón de Oro", l:BALLON}
};
/* otros campeones del mundo: no son tema propio, pero cuentan como tales en pistas, impostor y cuadrícula */
const WC_OLD = {GER1990:["Bodo Illgner","Raimond Aumann","Andreas Köpke","Stefan Reuter","Andreas Brehme","Jürgen Kohler","Klaus Augenthaler","Guido Buchwald","Thomas Berthold","Hans Pflügler","Paul Steiner","Pierre Littbarski","Thomas Häßler","Uwe Bein","Lothar Matthäus","Andreas Möller","Olaf Thon","Frank Mill","Rudi Völler","Jürgen Klinsmann","Karl-Heinz Riedle","Günter Hermann"],
  ARG1986:["Diego Maradona","Nery Pumpido","Luis Islas","Sergio Almirón","Sergio Batista","Ricardo Bochini","Claudio Borghi","José Luis Brown","Jorge Burruchaga","Néstor Clausen","José Luis Cuciuffo","Héctor Enrique","Oscar Garré","Ricardo Giusti","Julio Olarticoechea","Daniel Passarella","Pedro Pasculli","Oscar Ruggeri","Carlos Tapia","Marcelo Trobbiani","Jorge Valdano","Héctor Zelada"],
  ITA1982:["Dino Zoff","Franco Baresi","Giuseppe Bergomi","Antonio Cabrini","Fulvio Collovati","Claudio Gentile","Gaetano Scirea","Pietro Vierchowod","Giancarlo Antognoni","Giuseppe Dossena","Gianpiero Marini","Gabriele Oriali","Marco Tardelli","Ivano Bordon","Giovanni Galli","Alessandro Altobelli","Franco Causio","Bruno Conti","Francesco Graziani","Daniele Massaro","Paolo Rossi","Franco Selvaggi"],
  ARG1978:["Mario Kempes","Daniel Passarella","Ubaldo Fillol","Osvaldo Ardiles","Leopoldo Luque","Daniel Bertoni","René Houseman","Alberto Tarantini","Jorge Olguín","Luis Galván","Américo Gallego","Ricardo Villa","Oscar Ortiz","Omar Larrosa","Norberto Alonso"], GER1974:["Franz Beckenbauer","Gerd Müller","Sepp Maier","Paul Breitner","Wolfgang Overath","Berti Vogts","Uli Hoeneß","Günter Netzer","Jupp Heynckes","Jürgen Grabowski","Bernd Hölzenbein","Rainer Bonhof","Georg Schwarzenbeck","Heinz Flohe","Bernd Cullmann"], BRA1970:["Pelé","Jairzinho","Tostão","Rivellino","Gérson","Carlos Alberto Torres","Carlos Alberto","Clodoaldo","Félix","Everaldo","Piazza","Brito","Paulo Cézar Caju"], ENG1966:["Bobby Charlton","Jack Charlton","Bobby Moore","Gordon Banks","Geoff Hurst","Martin Peters","Nobby Stiles","Alan Ball","Roger Hunt","George Cohen","Ray Wilson","Jimmy Greaves","Ian Callaghan"], BRA1962:["Pelé","Garrincha","Didi","Vavá","Nílton Santos","Djalma Santos","Gilmar","Zito","Zagallo","Mário Zagallo","Amarildo","Coutinho","Pepe","Mauro Ramos","Bellini"], BRA1958:["Pelé","Garrincha","Didi","Vavá","Nílton Santos","Djalma Santos","Gilmar","Zito","Zagallo","Mário Zagallo","Bellini","José Altafini","Joel","Pepe","Orlando"], ITA1938:["Giuseppe Meazza","Silvio Piola","Giovanni Ferrari","Gino Colaussi"]};
let WCM = null;   /* nombre normalizado -> [selección, año] de cada Mundial ganado */
const wcOf = p => { if(!WCM){ WCM=new Map(); const add=(n,c,y)=>{ const k=qn(n); if(!WCM.has(k)) WCM.set(k,[]); WCM.get(k).push([c,y]); };
    for(const k in CH_ST) if(k!=="bdo") CH_ST[k].l.forEach(n=>add(n,k.slice(0,3).toUpperCase(),+k.slice(3))); for(const k in WC_OLD) WC_OLD[k].forEach(n=>add(n,k.slice(0,3),+k.slice(3))); }
  const out=[]; p._k.forEach(k=>(WCM.get(k)||[]).forEach(x=>{ if(x[0]===p.nat&&!out.some(z=>z[1]===x[1])) out.push(x); })); return out; };
let BDM = null; const esBdo = p => { if(!BDM) BDM=new Set(BALLON.map(qn)); return p._k.some(k=>BDM.has(k)); };
/* rivales de toda la vida */
const RIV = [["rma","fcb"],["rma","atm"],["fcb","atm"],["int","mil"],["juv","int"],["juv","mil"],["mun","liv"],["mun","mci"],["ars","tot"],["ars","che"],["che","tot"],["bay","bvb"],["rom","laz"],["sev","bet"],["gal","fen"],["boc","riv"],["liv","eve"],["por","ben"],["ben","scp"],["psg","om"],["val","vil"]];
const ligas5 = p => TOP5.filter(l=>p.c.concat(p.cx||[]).some(c=>D.clubs[c]&&D.clubs[c].l===l)).length;
const enLiga = l => p => p.c.concat(p.cx||[]).some(c=>D.clubs[c]&&D.clubs[c].l===l);
/* temas que valen para varios juegos (¿Quién da más?, Ping Pong, Mina, Impostor): salen de los datos, así que se actualizan solos.
   t: título del tema · i: frase de Impostor · v: lo que se enseña de cada uno en Impostor · o: a quién se deja fuera (por defecto, a quien no cumple) */
const XT = {
  bdo:  {w:.4, t:["Ganadores del Balón de Oro","Ballon d'Or winners"], i:["Todos han ganado el Balón de Oro","All have won the Ballon d'Or"], f:p=>esBdo(p), v:p=>esBdo(p)?["Balón de Oro","Ballon d'Or"]:["Nunca lo ganó","Never won it"]},
  mundo:{w:2, t:["Jugadores que han ganado un Mundial","Players who have won a World Cup"], i:["Todos han ganado un Mundial","All have won a World Cup"], f:p=>wcOf(p).length>0, v:p=>{ const w=wcOf(p); return w.length?[`Campeón en ${w.map(x=>x[1]).sort().join(" y ")}`,`Champion in ${w.map(x=>x[1]).sort().join(" and ")}`]:["Sin Mundial","No World Cup"]; }},
  liga4:{w:2, t:["Jugadores que han pasado por 4 o más de las 5 grandes ligas","Players who have played in 4+ of the big five leagues"], i:["Todos han pasado por 4 o más de las 5 grandes ligas","All have played in 4+ of the big five leagues"], f:p=>ligas5(p)>=4, o:p=>ligas5(p)<=2, v:p=>[`${ligas5(p)} grandes ligas`,`${ligas5(p)} big leagues`]},
  uno:  {w:2, t:["Jugadores de un solo club en toda su carrera","One-club men"], i:["Todos son jugadores de un solo club","All are one-club men"], f:p=>trOf(p).length>0&&nClubs(p)===1, o:p=>nClubs(p)>=3, v:p=>nClubs(p)===1?[clubN(p.c[0]||"")||"1 club",clubN(p.c[0]||"")||"1 club"]:[`${nClubs(p)} clubes`,`${nClubs(p)} clubs`]},
  def50:{w:1, t:["Defensas con 50 goles o más en su carrera","Defenders with 50+ career goals"], i:["Todos son defensas con 50 goles o más","All are defenders with 50+ goals"], f:p=>p.pos==="DEF"&&p.g>=50, o:p=>p.pos==="DEF"&&p.g<25, v:p=>[`${p.g} goles`,`${p.g} goals`]},
  med150:{w:1, t:["Centrocampistas con 150 goles o más","Midfielders with 150+ goals"], i:["Todos son centrocampistas con 150 goles o más","All are midfielders with 150+ goals"], f:p=>p.pos==="MED"&&p.g>=150, o:p=>p.pos==="MED"&&p.g<80, v:p=>[`${p.g} goles`,`${p.g} goals`]},
  porE: {w:1, t:["Porteros que hayan jugado en España","Goalkeepers who have played in Spain"], i:["Todos son porteros que han jugado en España","All are goalkeepers who have played in Spain"], f:p=>p.pos==="POR"&&enLiga("ESP")(p), o:p=>p.pos==="POR", v:p=>enLiga("ESP")(p)?["En España","In Spain"]:["Nunca en España","Never in Spain"]},
  porI: {w:1, t:["Porteros que hayan jugado en Inglaterra","Goalkeepers who have played in England"], i:["Todos son porteros que han jugado en Inglaterra","All are goalkeepers who have played in England"], f:p=>p.pos==="POR"&&enLiga("ENG")(p), o:p=>p.pos==="POR", v:p=>enLiga("ENG")(p)?["En Inglaterra","In England"]:["Nunca en Inglaterra","Never in England"]},
  glE:  {w:1, t:["Jugadores con 100 goles o más en clubes españoles","Players with 100+ goals for Spanish clubs"], i:["Todos tienen 100 goles o más en clubes españoles","All have 100+ goals for Spanish clubs"], f:p=>((p.gl||{}).ESP||0)>=100, o:p=>!p.inc&&enLiga("ESP")(p)&&((p.gl||{}).ESP||0)<50, v:p=>[`${(p.gl||{}).ESP||0} en España`,`${(p.gl||{}).ESP||0} in Spain`]},
  glI:  {w:1, t:["Jugadores con 100 goles o más en clubes ingleses","Players with 100+ goals for English clubs"], i:["Todos tienen 100 goles o más en clubes ingleses","All have 100+ goals for English clubs"], f:p=>((p.gl||{}).ENG||0)>=100, o:p=>!p.inc&&enLiga("ENG")(p)&&((p.gl||{}).ENG||0)<50, v:p=>[`${(p.gl||{}).ENG||0} en Inglaterra`,`${(p.gl||{}).ENG||0} in England`]},
  glIt: {w:1, t:["Jugadores con 100 goles o más en clubes italianos","Players with 100+ goals for Italian clubs"], i:["Todos tienen 100 goles o más en clubes italianos","All have 100+ goals for Italian clubs"], f:p=>((p.gl||{}).ITA||0)>=100, o:p=>!p.inc&&enLiga("ITA")(p)&&((p.gl||{}).ITA||0)<50, v:p=>[`${(p.gl||{}).ITA||0} en Italia`,`${(p.gl||{}).ITA||0} in Italy`]},
  t25:  {w:1, t:["Jugadores con 25 títulos o más","Players with 25+ titles"], i:["Todos tienen 25 títulos o más","All have 25+ titles"], f:p=>p.t!=null&&p.t>=25, o:p=>p.t!=null&&p.t<=10, v:p=>p.t==null?["sin dato","no data"]:[`${p.t} títulos`,`${p.t} titles`]},
  y2k:  {w:2, t:["Jugadores nacidos en 2000 o después","Players born in 2000 or later"], i:["Todos nacieron en 2000 o después","All were born in 2000 or later"], f:p=>p.b>=2000, o:p=>p.b<=1996&&isActive(p), v:p=>[`Nacido en ${p.b}`,`Born in ${p.b}`]},
  vet:  {w:2, t:["Nacidos en 1990 o antes que siguen en activo","Still active and born in 1990 or earlier"], i:["Todos nacieron en 1990 o antes y siguen en activo","All were born in 1990 or earlier and are still active"], f:p=>p.b<=1990&&trOf(p).length>0&&isActive(p), o:p=>p.b<=1990&&p.b>=1980&&trOf(p).length>0&&!isActive(p), v:p=>isActive(p)?["En activo","Active"]:[`Retirado en ${lastY(p)}`,`Retired in ${lastY(p)}`]},
  saudi:{w:2, t:["Jugadores que hayan jugado en la liga saudí","Players who have played in the Saudi league"], i:["Todos han jugado en la liga saudí","All have played in the Saudi league"], f:enLiga("KSA"), o:p=>!enLiga("KSA")(p)&&!trOf(p).some(s=>/^Al[- ]/.test(s[0])), v:p=>enLiga("KSA")(p)?["En Arabia","In Saudi Arabia"]:["Nunca en Arabia","Never in Saudi Arabia"]},
  mls:  {w:2, t:["Jugadores que hayan jugado en la MLS","Players who have played in MLS"], i:["Todos han jugado en la MLS","All have played in MLS"], f:enLiga("USA"), v:p=>enLiga("USA")(p)?["En la MLS","In MLS"]:["Nunca en la MLS","Never in MLS"]},
  tur:  {w:1, t:["Jugadores que hayan jugado en Turquía","Players who have played in Turkey"], i:["Todos han jugado en Turquía","All have played in Turkey"], f:enLiga("TUR"), o:p=>!enLiga("TUR")(p)&&nClubs(p)>=4, v:p=>enLiga("TUR")(p)?["En Turquía","In Turkey"]:["Nunca en Turquía","Never in Turkey"]},
  g500: {w:1, t:["Jugadores con 500 goles o más","Players with 500+ goals"], i:["Todos tienen 500 goles o más","All have 500+ goals"], f:p=>p.g>=500, o:p=>p.pos==="DEL"&&p.g>=200&&p.g<380, v:p=>[`${p.g} goles`,`${p.g} goals`]}
};
const xtT = d => L(...d);
RIV.forEach(([a,b])=>{ XT["r_"+a+"_"+b]={riv:[a,b], w:.35}; });
/* {t, f} de un tema por su id (los de rivales se montan con los nombres de los clubes) */
const xtGet = id => { const X=XT[id]; if(!X) return null; if(!X.riv) return {t:xtT(X.t), f:X.f}; const [a,b]=X.riv;
  return {t:L(`Jugadores que hayan jugado en ${clubDe(a)} y en ${clubDe(b)}`,`Players who played for ${clubN(a)} and ${clubN(b)}`), f:p=>inC(p,a)&&inC(p,b)}; };
let XTOK = null; const xtIds = (min=10) => { if(!XTOK){ XTOK={}; for(const id in XT){ const f=xtGet(id).f; XTOK[id]=P.filter(f).length; } } return Object.keys(XT).filter(id=>XTOK[id]>=min); };
const CH_PEOPLE = [...new Set(Object.values(CH_ST).flatMap(x=>x.l))];
const chSeason = y => `${y-1}-${String(y).slice(2)}`;
const chInSeason = (p, c, y) => (p.tr||[]).some(s=>s[0]===c && (s[1]===s[2] ? (s[1]===y||s[1]===y-1) : (s[1]<=y-1 && (s[2]==null||s[2]>=y))));
const chInitials = label => label.split(/[\s-]+/).filter(Boolean).map(w=>qn(w)[0]).filter(Boolean);
/* descripción serializable del tema -> tema jugable */
function chTopic(d){
  const U=qdmUniverse().p, P_ = v => v.startsWith("p:") ? P[+v.slice(2)] : null;
  let t, ok;
  if(d.k==="sq"){ const s=CH_SQ.find(x=>x[0]===d.c&&x[1]===d.y)||[d.c,d.y,""]; t=`${clubN(d.c)} ${chSeason(d.y)}${s[2]?` (${s[2]})`:""}`; ok=v=>{ const p=P_(v); return !!p && chInSeason(p,d.c,d.y); }; }
  else if(d.k==="st"){ const L=CH_ST[d.id], set=new Set(L.l.map(qn)); t=L.t; ok=v=>{ if(v.startsWith("x:")) return set.has(qn(v.slice(2))); const p=P_(v); return !!p && p._k.some(k=>set.has(k)); }; }
  else if(d.k==="let"){ t=`Jugadores que empiecen por la ${d.l}`; const l=d.l.toLowerCase(); ok=v=>{ const p=P_(v); return !!p && chInitials(p.n).includes(l); }; }
  else if(d.k==="x"){ const X=xtGet(d.id)||xtGet("bdo"); t=X.t; ok=v=>{ const p=P_(v); return !!p && X.f(p); }; }
  else if(d.k==="nat"){ t=`Jugadores de ${(D.nats[d.n]||{}).n||d.n}`; ok=v=>{ const p=P_(v); return !!p && p.nat===d.n; }; }
  else if(d.k==="club"){ t=`Jugadores que hayan pasado por ${clubDe(d.c)}`; ok=v=>{ const p=P_(v); return !!p && inC(p,d.c); }; }
  else if(d.k==="ql"){ /* listas cerradas: campeones de Europa, del Mundial, de la Euro… (equipos o selecciones) */
    const L=QL[d.id], set=new Set(L.l), UU=qdmUniverse()[L.ty]; const okq=v=>set.has(v.slice(2));
    return {t:L.t, ty:L.ty, ok:okq, ans:UU.filter(e=>okq(e.v)).map(e=>e.v), mines:new Set(), nm:0, hint:""}; }
  else if(d.k==="qd"){ /* temas de «¿Quién da más?», reproducibles con su semilla */
    const T=qdmTopic(mulberry(d.s)); return {...T, mines:new Set(), nm:0, hint:""}; }
  const pool = d.k==="let" ? U.filter(e=>e.v.startsWith("p:")) : U;
  return {t, ty:"p", ok, ans:pool.filter(e=>ok(e.v)).map(e=>e.v), mines:new Set(d.mines||[]), nm:(d.mines||[]).length, hint:d.hint||""};
}
const POP_C = new Set(["rma","fcb","atm","mun","mci","liv","ars","che","tot","bay","bvb","juv","int","mil","psg","rom","nap","ben","por","aja","sev","val","new","lev"]);
const POP_N = new Set(["ESP","ARG","BRA","FRA","ITA","GER","ENG","POR","NED","BEL","URU","CRO"]);
const wpick = (arr, w, rng) => { const ws=arr.map(w), tot=ws.reduce((a,b)=>a+b,0); let x=rng()*tot; for(let i=0;i<arr.length;i++){ if((x-=ws[i])<0) return arr[i]; } return arr[arr.length-1]; };
const CH_LET = () => "ABCDEFGHIJKLMNOPRSTVWZ".split("").filter(l=>chTopic({k:"let",l}).ans.length>=15);
function chDesc(kind, rng){
  const pick=a=>a[Math.floor(rng()*a.length)];
  if(kind==="letra") return {k:"let", l:pick(CH_LET())};
  if(kind==="pingpong"){
    const sq=CH_SQ.filter(s=>chTopic({k:"sq",c:s[0],y:s[1]}).ans.length>=8).map(s=>({k:"sq",c:s[0],y:s[1]})), st=Object.keys(CH_ST).map(id=>({k:"st",id}));
    const ql=["wc","euro","ca","afr","fin","big","ucl","liga","prem"].map(id=>({k:"ql",id}));
    const x=rng();
    if(x<.27) return pick(sq);            /* plantillas históricas */
    if(x<.42) return pick(st);            /* campeones del Mundo y Balón de Oro */
    if(x<.65) return {k:"x", id:wpick(xtIds(15), y=>XT[y].w, rng)};   /* un solo club, 4 grandes ligas, rivales, veteranos… */
    if(x<.78) return pick(ql);            /* campeones: clubes y selecciones */
    for(let n=0;n<20;n++){ const d={k:"qd", s:Math.floor(rng()*1e9)}; if(chTopic(d).ans.length>=8) return d; }  /* temas variados: nacionalidad en un club, dos clubes, goleadores… */
    return pick(sq);
  }
  // mina: tema sencillo + minas ocultas
  const opts=[...CH_LET().map(l=>({k:"let",l})), ...Object.keys(D.nats).filter(n=>P.filter(p=>p.nat===n).length>=12).map(n=>({k:"nat",n})), ...CK.filter(c=>!raro(c)&&byClub[c]&&byClub[c].size>=14).map(c=>({k:"club",c})), ...xtIds(15).map(id=>({k:"x",id})), ...CH_SQ.filter(q=>chTopic({k:"sq",c:q[0],y:q[1]}).ans.length>=12).map(q=>({k:"sq",c:q[0],y:q[1]})), ...Object.keys(CH_ST).filter(k=>k!=="bdo").map(id=>({k:"st",id}))];
  const d=wpick(opts, o=>o.k==="x"?XT[o.id].w*2.2:o.k==="sq"?.5:o.k==="st"?.9:o.k==="let"?1.2:o.k==="nat"?(POP_N.has(o.n)?3:.35):(POP_C.has(o.c)?2.5:.25), rng), T=chTopic(d), k=Math.max(2, Math.round(T.ans.length*(0.18+rng()*0.04))), sh=T.ans.slice(); /* ~20 % del tema son minas */
  for(let j=sh.length-1;j>0;j--){ const x=Math.floor(rng()*(j+1)); [sh[j],sh[x]]=[sh[x],sh[j]]; }
  d.mines=sh.slice(0,Math.min(k, Math.max(1,sh.length-3)));
  /* pista sobre las minas: un rasgo que comparten algunas (nunca el propio tema) */
  const mp=d.mines.map(v=>P[+v.slice(2)]).filter(Boolean), cands=[];
  const add=(f,txt)=>{ const n=mp.filter(f).length; if(n>=1 && n<mp.length) cands.push({n,txt}); else if(n===mp.length&&n>=2) cands.push({n,txt,all:1}); };
  if(d.k!=="nat") new Set(mp.map(p=>p.nat)).forEach(n=>add(p=>p.nat===n, c=>`${c===1?"Una mina es":c+" minas son"} de ${D.nats[n].n}`));
  new Set(mp.flatMap(p=>p.c)).forEach(c=>{ if(raro(c) || d.k==="club"&&c===d.c) return; add(p=>p.c.includes(c), n=>`${n===1?"Una mina jugó":n+" minas jugaron"} en ${clubDe(c)}`); });
  ["POR","DEF","MED","DEL"].forEach(x=>add(p=>p.pos===x, n=>`${n===1?"Una mina es":n+" minas son"} ${POS[x].toLowerCase()}${n===1?"":"s"}`));
  add(p=>isActive(p), n=>`${n===1?"Una mina sigue":n+" minas siguen"} en activo`);
  add(p=>p.g>=300, n=>`${n===1?"Una mina tiene":n+" minas tienen"} 300 goles o más`);
  const good=cands.filter(c=>c.n>=2&&!c.all), pool=good.length?good:cands.filter(c=>!c.all);
  if(pool.length){ const h=pool[Math.floor(rng()*pool.length)]; d.hint=h.txt(h.n); }
  return d;
}
const chSearch = (el, kind, onPick, used, desc, ty="p") => { const u = kind==="letra" || !!(desc&&desc.k==="let");
  return makeSearch(el, qdmUniverse()[ty].filter(e=>!(u&&e.v.startsWith("x:")) && !(used&&used.has(e.v))), onPick, ty==="p"?"Escribe un jugador…":ty==="n"?"Escribe una selección…":"Escribe un club…", u?3:2, u); };
const boomFx = html => { let b=document.getElementById("boom"); if(b) b.remove(); b=document.createElement("div"); b.id="boom"; b.innerHTML=`<div class="bm-in">${html}</div>`; document.body.appendChild(b); setTimeout(()=>{ if(b.parentNode) b.remove(); }, 2600); };
const onlToastLike = html => { let t=document.getElementById("otoast"); if(t) t.remove(); t=document.createElement("div"); t.id="otoast"; t.innerHTML=`<span>${html}</span>`; document.body.appendChild(t); setTimeout(()=>{ if(t.parentNode) t.remove(); }, 3000); };
/* aviso a pantalla completa: eliminación (rojo, parpadeo) y/o tema nuevo en grande con cuenta atrás de 3 s */
const CH_HOLD = 3000, CH_FLASH = 1600;
const outH = name => `<b class="bm-n">${esc(name)}</b> ha sido <em>ELIMINADO</em>`;
function chFx(o){
  let b=document.getElementById("boom"); if(b) b.remove(); clearInterval(window.CHFX);
  b=document.createElement("div"); b.id="boom"; b.className="info"+(o.bad?" out":"")+(o.topic?" wt":"");
  b.innerHTML=`<div class="bm-in">${o.head?`<span class="bm-h">${o.head}</span>`:""}${o.sub?`<small>${o.sub}</small>`:""}${o.topic?`<p class="bm-k">${o.newT?"Nuevo tema":"El tema"}</p><b class="bm-t">${esc(o.topic)}</b><span class="bm-c">3</span>`:""}</div>`;
  document.body.appendChild(b);
  const ms=o.topic?CH_HOLD:CH_FLASH, t0=Date.now();
  if(o.topic) window.CHFX=setInterval(()=>{ const c=b.querySelector(".bm-c"); const l=Math.ceil((ms-(Date.now()-t0))/1000); if(c) c.textContent=Math.max(1,l); }, 200);
  setTimeout(()=>{ clearInterval(window.CHFX); if(b.parentNode) b.remove(); }, ms);
  return ms;
}
/* pantalla común */
function chView(o){
  return top(CH[o.kind].t, o.pill) + `
    <div class="board qtop"><p class="qk">${o.kind==="mina"?`El tema · <span class="mn">💣 ${o.T.nm} mina${o.T.nm===1?"":"s"}</span>`:"El tema"}</p><h2 class="qt">${esc(o.T.t)}</h2>${o.T.hint?`<p class="mhint">💡 ${esc(o.T.hint)}</p>`:""}</div>
    ${o.alive?`<div class="chal">${o.alive.map(a=>`<span class="${a.on?"":"out"} ${a.turn?"now":""} ${a.dead?"dead":""}">${esc(a.n)}</span>`).join("")}</div>`:""}
    ${o.turnName!=null?`<div class="qstart${o.mine?" me":""}">${o.mine?"Te toca, ":"Turno de "}<b>${esc(o.turnName)}</b></div>`:""}
    ${o.over?"":QCLK("qclk")}
    ${o.voice&&!o.over?`<div class="row chv"><button class="btn chya" id="chya">¡DICHO!</button><button class="btn chrep" id="chrep">¡Repetido!</button></div>`:""}
    ${o.canType?`<div id="srch"></div>`:""}
    ${o.miss?`<p class="qmiss">✕ ${esc(o.miss)}</p>`:""}${o.chk?`<p class="qmiss${o.chk.ok?" okc":""}">${o.chk.ok?"✓":"✕"} ${esc(qLabel(o.chk.v))} ${o.chk.ok?"vale":"no vale"}</p>`:""}
    ${o.canGive||o.canEnd?`<div class="row surrow">${o.canGive?`<button class="btn surr" id="chgive">✕ Me rindo</button>`:""}${o.canEnd?`<button class="btn surr" id="chend">Terminar ronda</button>`:""}</div>`:""}
    ${o.voice?`<div class="qfound"><p class="qc"><b>${o.said}</b> dicho${o.said===1?"":"s"} en alto</p></div>`:`<div class="qfound"><p class="qc"><b>${o.used.length}</b> ${L("dichos","said")}${o.kind==="mina"?"":L(` · quedan ${Math.max(0,o.T.ans.length-o.used.length-o.T.nm)} en la base`,` · ${Math.max(0,o.T.ans.length-o.used.length-o.T.nm)} left in the database`)}</p><ul class="qf">${o.used.slice().reverse().map(v=>`<li>${esc(qLabel(v))}</li>`).join("")}</ul></div>`}`;
}
function chainGame(kind){
  const id=kind, local=partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]===id;
  const pls=local?PARTY.players:null, voice=local&&(kind==="letra"||kind==="pingpong");
  let st;
  const newTopic = () => { st.desc=chDesc(kind, Math.random); st.T=chTopic(st.desc); st.used=[]; st.miss=null; };
  const left = () => st.T.ans.filter(v=>!st.used.includes(v)&&!st.T.mines.has(v)).length;
  const arm = hold => { st.hold=Date.now()+hold; st.end=st.hold+CH_SEC(kind)*1000; };
  const start = () => { st={alive:local?pls.map(()=>true):null, turn:local?Math.floor(Math.random()*pls.length):0, score:0, said:0, chk:null, over:false, dead:-1}; newTopic(); arm(chFx({topic:st.T.t})); };
  const rec = () => store.get("rec:"+id,0);
  const render = () => {
    const alive = local ? pls.map((p,i)=>({n:p.n, on:st.alive[i], turn:i===st.turn&&!st.over, dead:i===st.dead})) : null;
    app.innerHTML = chView({kind, T:st.T, used:st.used, miss:st.miss, over:st.over, canType:!st.over, alive, turnName:local&&!st.over?pls[st.turn].n:null, canGive:!st.over, canEnd:local&&!st.over, voice, said:st.said, chk:voice?st.chk:null,
      pill: local?`Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`:`Llevas <em>${st.score}</em> · Récord ${rec()}`}) +
      (st.over&&!local?`<div id="res"></div><div class="row" style="margin-top:14px"><button class="btn" id="next">Otra</button></div>`:"");
    bindBack();
    if(!st.over&&voice){ makeSearch(document.getElementById("srch"), qdmUniverse()[st.T.ty].filter(e=>!e.v.startsWith("x:")), v=>{ st.chk={v, ok:st.T.ok(v)}; render(); }, "Fact Checker", kind==="letra"||st.desc&&st.desc.k==="let"?3:2, kind==="letra"||!!(st.desc&&st.desc.k==="let")); qdmClock("qclk", st.end, timeUp, CH_SEC(kind)); }
    else if(!st.over){ const q=chSearch(document.getElementById("srch"), kind, pick, new Set(st.used), st.desc, st.T.ty); setTimeout(()=>q.focus({preventScroll:true}), Math.max(0,st.hold-Date.now())); qdmClock("qclk", st.end, timeUp, CH_SEC(kind)); }
    else clearInterval(window.QDMT);
    if(st.over&&!local){ const rest=st.T.ans.filter(v=>!st.used.includes(v)&&!st.T.mines.has(v)); document.getElementById("res").innerHTML=resBox(st.win, st.win?"¡Los has dicho todos!":st.why, `${st.score} dicho${st.score===1?"":"s"}.${kind==="mina"&&st.T.mines.size?` Minas prohibidas: ${[...st.T.mines].map(v=>esc(qLabel(v))).join(", ")}.`:rest.length?` Faltaban, por ejemplo: ${rest.sort(()=>Math.random()-.5).slice(0,4).map(v=>esc(qLabel(v))).join(", ")}.`:""}`); }
    on("next",()=>{ start(); render(); });
    on("chya",()=>{ if(st.over||Date.now()<st.hold) return; st.said++; st.chk=null; st.dead=-1; nextTurn(); arm(0); render(); });
    on("chrep",()=>{ if(st.over||Date.now()<st.hold) return; st.chk=null; kill("Repetido"); });
    on("chgive",()=>{ if(st.over) return; askSheet("¿Rendirte? Pierdes esta ronda.", "Me rindo", ()=>{ if(st.over) return; if(!local){ clearInterval(window.QDMT); return soloEnd(false, "Te has rendido"); } if(Date.now()<st.hold) return; kill(); }, "liar"); });
    on("chend",()=>{ if(!st.over) askEnd(()=>{ if(!st.over) endLocal([], "Ronda terminada"); }); });
    GAME={id, timeout(){}};
  };
  const nextTurn = () => { const n=pls.length; for(let k=1;k<=n;k++){ const j=(st.turn+k)%n; if(st.alive[j]){ st.turn=j; break; } } };
  const endLocal = (w, why) => { st.over=true; clearInterval(window.QDMT); render(); PARTY.playing=false; award(w); const last=PARTY.r===PARTY.rounds-1;
    setTimeout(()=>{ showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${w.length?`Punto para ${w.map(i=>esc(pls[i].n)).join(" y ")}`:"Nadie puntúa"}</b><small>${esc(why)}</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
    document.getElementById("shgo").onclick=nextRound; armNext(); }, CH_FLASH); };
  const aliveIdx = () => pls.map((p,i)=>i).filter(i=>st.alive[i]);
  /* alguien cae: en Mina cambia el tema para los que quedan */
  const kill = why => {
    const i=st.turn, head=outH(pls[i].n), sub=typeof why==="string"?why:""; st.alive[i]=false; st.dead=i; const a=aliveIdx();
    if(a.length<=1){ chFx({bad:true, head, sub}); return endLocal(a, a.length?`${pls[a[0]].n} es el último en pie`:sub); }
    nextTurn();
    if(kind==="mina"){ newTopic(); arm(chFx({bad:true, head, sub, topic:st.T.t, newT:true})); }
    else arm(chFx({bad:true, head, sub}));
    render();
  };
  const soloEnd = (win, why) => { st.over=true; st.win=win; st.why=why; if(st.score>rec()) store.set("rec:"+id, st.score); bumpStreak(id, win); render(); };
  const timeUp = () => {
    if(st.over) return;
    if(!local){ chFx({bad:true, head:"Has sido <em>ELIMINADO</em>"}); return soloEnd(false, "Se acabó el tiempo"); }
    kill();
  };
  const pick = v => {
    if(st.over || Date.now()<st.hold) return;
    if(st.used.includes(v)){ st.miss=`${qLabel(v)} ya se ha dicho`; return render(); }
    if(!st.T.ok(v)){ st.miss=`${qLabel(v)} no vale`; return render(); }
    if(st.T.mines.has(v)){
      if(!local){ chFx({bad:true, head:"Has sido <em>ELIMINADO</em>"}); return soloEnd(false, `Mina: ${qLabel(v)}`); }
      return kill();
    }
    st.used.push(v); st.miss=null; st.score++; st.dead=-1;
    if(left()===0){
      if(!local) return soloEnd(true, "");
      if(kind==="mina"){ newTopic(); nextTurn(); arm(chFx({head:"Tema agotado", topic:st.T.t, newT:true})); return render(); }
      return endLocal(aliveIdx(), "No quedan más en la base: punto para los que siguen vivos");
    }
    if(local) nextTurn(); arm(0);
    render();
  };
  start(); render();
}
/* ---------- Mayor o menor ---------- */
const MMC = [{k:"g",t:"goles en su carrera"},{k:"a",t:"asistencias en clubes"},{k:"t",t:"títulos"},{k:"pj",t:"partidos en su carrera"},{k:"nt",t:"goles con su selección"},{k:"ucl",t:"goles en Champions"},{k:"r",t:"tarjetas rojas en clubes"}];
const MMC2 = MMC.concat([{k:"cl",t:"clubes en su carrera"},{k:"gE",t:"goles en clubes españoles"},{k:"gI",t:"goles en clubes ingleses"},{k:"b",t:"años (por edad)"}]);
const mmCats = () => { const S=typeof dailyOnFor==="function"&&dailyOnFor("mm")?curSess():null; return S&&S.date<"2026-12-28"?MMC:MMC2; };   /* los retos anteriores se quedan como se jugaron */
const mmVal = (p,k) => k==="cl" ? (nClubs(p)||null) : k==="gE" ? (((p.gl||{}).ESP||0)>=15?p.gl.ESP:null) : k==="gI" ? (((p.gl||{}).ENG||0)>=15?p.gl.ENG:null) : k==="b" ? (isActive(p)&&p.b?dlyYear()-p.b:null) : p[k]==null ? null : p[k];
function mmSeq(n){
  const pool=FAM.length?FAM:P.map((p,i)=>i), out=[]; let a=pool[Math.floor(Math.random()*pool.length)];
  while(out.length<n){ const C=mmCats(), c=C[Math.floor(Math.random()*C.length)]; if(mmVal(P[a],c.k)==null){ a=pool[Math.floor(Math.random()*pool.length)]; continue; }
    let b, t=0; do{ b=pool[Math.floor(Math.random()*pool.length)]; t++; }while((b===a||mmVal(P[b],c.k)==null||mmVal(P[b],c.k)===mmVal(P[a],c.k)) && t<200);
    out.push({a, b, k:c.k, t:c.t}); a=b; }
  return out;
}
function mm(){
  const id="mm", local=partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]===id;
  const onl=typeof ONL!=="undefined"&&ONL&&ONL.kind==="mmr"&&(ONL.playing||!ONL.over);
  const pls=local?PARTY.players:null, CAP=15, dly=!local&&!onl&&typeof dailyOnFor==="function"&&dailyOnFor(id), GOAL=5;
  let st;
  const start = () => { st={seq:mmSeq(onl?CAP:60), k:0, score:0, over:false, rev:null, alive:local?pls.map(()=>true):null, turn:local?Math.floor(Math.random()*pls.length):0}; };
  const rec = () => store.get("rec:mm",0);
  const card = (i, k, show) => `<div class="mmc"><div class="mn">${esc(P[i].n)}</div><div class="nat">${natTxt(P[i].nat)}</div><div class="mv">${show?mmVal(P[i],k):"?"}</div></div>`;
  const render = () => {
    const q=st.seq[st.k], rv=st.rev;
    app.innerHTML = top("Mayor o menor", local?`Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`:dly?`Racha <em>${st.score}</em>/${GOAL}`:`Racha <em>${st.score}</em> · Récord ${rec()}`) + `
      ${dly?`<p class="rule">Reto diario: consigue una racha de <b>${GOAL} o más</b> para superarlo.</p>`:""}
      ${local?`<div class="chal">${pls.map((p,i)=>`<span class="${st.alive[i]?"":"out"} ${i===st.turn&&!st.over?"now":""}">${esc(p.n)}</span>`).join("")}</div>${st.over?"":`<div class="qstart">Turno de <b>${esc(pls[st.turn].n)}</b></div>`}`:""}
      <div class="mmq"><small>${L(`¿${esc(P[q.b].n)} tiene más o menos…`,`Does ${esc(P[q.b].n)} have more or fewer…`)}</small><b>${esc(q.t)}</b></div>
      <div class="mm">${card(q.b,q.k,!!rv||st.over)}<span class="amp">vs</span>${card(q.a,q.k,true)}</div>
      ${rv?`<p class="mmr ${rv.ok?"ok":"ko"}">${rv.ok?"✓ ¡Bien!":"✕ Fallo"}</p>`:""}
      ${!st.over&&!rv?`<div class="row mmb"><button class="btn" id="mas">▲ Más</button><button class="btn" id="menos">▼ Menos</button></div>`:""}
      <div id="res"></div>${st.over&&!local&&!onl?`<div class="row" style="margin-top:14px"><button class="btn" id="next">Otra</button></div>`:""}${local&&!st.over?`<div class="row" style="margin-top:14px"><button class="btn surr" id="mmend">Terminar ronda</button></div>`:""}`;
    bindBack();
    on("mas",()=>guess(1)); on("menos",()=>guess(-1)); on("next",()=>{ start(); render(); });
    on("mmend",()=>{ if(st.over) return; askEnd(()=>{ if(st.over) return; st.over=true; render(); PARTY.playing=false; award([]); const last=PARTY.r===PARTY.rounds-1;
      showSheet("bad", `<span class="sh-ic">✕</span><div class="sh-tx"><b>Nadie puntúa</b><small>Ronda terminada</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`); document.getElementById("shgo").onclick=nextRound; armNext(); }); });
    if(st.over&&!local) document.getElementById("res").innerHTML=dly?resBox(st.score>=GOAL, `Racha de ${st.score}`, st.score>=GOAL?"":`Necesitabas ${GOAL}.`):resBox(st.score>0&&(st.cap||st.score>=rec()), st.cap?"¡Perfecto!":`Racha de ${st.score}`, "");
    GAME={id, timeout(){ if(!st.over&&!st.rev) guess(0); }, surr(){ if(st.over) return; st.over=true; st.rev=null; if(onl) onlSendProg({filled:st.score, left:0, done:true}); render(); bumpStreak(id,false); }};
  };
  const guess = dir => {
    const q=st.seq[st.k], va=mmVal(P[q.a],q.k), vb=mmVal(P[q.b],q.k), ok = dir!==0 && (vb===va || (dir>0 ? vb>va : vb<va));
    st.rev={ok}; render();
    setTimeout(()=>{
      if(st.over) return;
      st.rev=null; st.k++;
      if(local){ if(!ok){ st.alive[st.turn]=false; const a=pls.map((p,i)=>i).filter(i=>st.alive[i]); if(a.length<=1){ st.over=true; render(); PARTY.playing=false; award(a); const last=PARTY.r===PARTY.rounds-1;
            showSheet(a.length?"ok":"bad", `<span class="sh-ic">✓</span><div class="sh-tx"><b>Punto para ${a.map(i=>esc(pls[i].n)).join(" y ")}</b><small>Último en pie</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`); document.getElementById("shgo").onclick=nextRound; armNext(); return; } }
        const n=pls.length; for(let j=1;j<=n;j++){ const x=(st.turn+j)%n; if(st.alive[x]){ st.turn=x; break; } }
        if(st.k>=st.seq.length){ st.seq=st.seq.concat(mmSeq(30)); }
        return render(); }
      if(ok){ st.score++; if(st.score>rec()&&!onl) store.set("rec:mm", st.score); }
      const fin = !ok || st.k>=st.seq.length;
      if(fin) st.k--; /* al terminar se queda a la vista la pregunta fallada (o la última), no la siguiente */
      if(onl && typeof onlSendProg==="function") onlSendProg({filled:st.score, left:0, done:fin});
      if(fin){ st.over=true; st.cap=ok; render(); bumpStreak(id, dly ? st.score>=GOAL : ok); return; }
      render();
    }, 1300);
  };
  start(); render();
}
/* ---------- El mote ---------- */
const MOTES = [
 ["El Bicho","p",["Cristiano Ronaldo"]],["La Pulga","p",["Lionel Messi"]],["El Fenómeno","p",["Ronaldo Nazário"]],["La Pantera Negra","p",["Eusébio"]],["La Araña","p",["Julián Álvarez"]],
 ["El Búfalo","p",["Asier Villalibre"]],["El Niño","p",["Fernando Torres"]],["El Guaje","p",["David Villa"]],["El Pipita","p",["Gonzalo Higuaín"]],["El Kun","p",["Sergio Agüero"]],
 ["El Apache","p",["Carlos Tevez"]],["El Matador","p",["Edinson Cavani","Marcelo Salas"]],["El Pistolero","p",["Luis Suárez"]],["El Príncipe","p",["Enzo Francescoli","Diego Milito","Fernando Redondo"]],["El Fideo","p",["Ángel Di María"]],
 ["El Jefecito","p",["Javier Mascherano"]],["El Cholo","p",["Diego Simeone"]],["El Pibe de Oro","p",["Diego Maradona"]],["Batigol","p",["Gabriel Batistuta"]],["La Brujita","p",["Juan Sebastián Verón"]],
 ["El Burrito","p",["Ariel Ortega"]],["El Mago","p",["David Silva"]],["El Káiser","p",["Franz Beckenbauer"]],["Der Bomber","p",["Gerd Müller"]],["Il Divin Codino","p",["Roberto Baggio"]],
 ["Er Pupone","p",["Francesco Totti"]],["Pinturicchio","p",["Alessandro Del Piero"]],["Superpippo","p",["Filippo Inzaghi"]],["L'Imperatore","p",["Adriano"]],["Ibracadabra","p",["Zlatan Ibrahimović"]],
 ["King Kenny","p",["Kenny Dalglish"]],["El Niño Maravilla","p",["Alexis Sánchez"]],["El Tigre","p",["Radamel Falcao"]],["Chicharito","p",["Javier Hernández"]],["La Saeta Rubia","p",["Alfredo Di Stéfano"]],
 ["El Buitre","p",["Emilio Butragueño"]],["O Rei","p",["Pelé"]],["San Iker","p",["Iker Casillas"]],["Tarzán","p",["Carles Puyol"]],["Zizou","p",["Zinedine Zidane"]],
 ["Titi","p",["Thierry Henry"]],["El Faraón","p",["Mohamed Salah","Diego Godín"]],["El Arquitecto","p",["Andrea Pirlo"]],["Gigi","p",["Gianluigi Buffon"]],["El Tulipán Negro","p",["Ruud Gullit"]],
 ["El Cisne de Utrecht","p",["Marco van Basten"]],["El Flaco","p",["Johan Cruyff","Javier Pastore"]],["El Holandés No Volador","p",["Dennis Bergkamp"]],["Wazza","p",["Wayne Rooney"]],["Super Frank","p",["Frank Lampard"]],
 ["Becks","p",["David Beckham"]],["Hugol","p",["Hugo Sánchez"]],["Don Andrés","p",["Andrés Iniesta"]],["Lewy","p",["Robert Lewandowski"]],["El Principito","p",["Antoine Griezmann"]],
 ["La Furia Checa","p",["Pavel Nedvěd"]],["Sheva","p",["Andriy Shevchenko"]],["El Maradona de los Cárpatos","p",["Gheorghe Hagi"]],["El Káiser de Michoacán","p",["Rafael Márquez"]],["El Cuau","p",["Cuauhtémoc Blanco"]],
 ["Pablito","p",["Paolo Rossi"]],["King Eric","p",["Eric Cantona"]],["O Baixinho","p",["Romário"]],["Dinho","p",["Ronaldinho"]],["Cañoncito Pum","p",["Ferenc Puskás"]],
 ["El Rey León","p",["Gabriel Batistuta"]],["El Cruyff de los Balcanes","p",["Luka Modrić"]],["Bobby","p",["Roberto Firmino"]],["El Príncipe de las Bateas","p",["Iago Aspas"]],
 ["El Hombre Bala","p",["Roberto Carlos"]],["Stevie G","p",["Steven Gerrard"]],["La Alegría del Pueblo","p",["Garrincha"]],["El Pájaro","p",["Claudio Caniggia"]],["Bam Bam","p",["Iván Zamorano"]],
 ["El Santo","p",["Iker Casillas"]],["El Topo","p",["Iker Casillas"]],["Ter Statuen","p",["Marc-André ter Stegen"]],["Pelopo","p",["Xavi Hernández"]],["El Cerebro","p",["Andrés Iniesta"]],
 ["Bart Simpson","p",["Iker Muniain"]],["Tarzán de Camas","p",["Sergio Ramos"]],["Ringhio","p",["Gennaro Gattuso"]],["La Momia","p",["Jaap Stam"]],
 ["Karate Kid","p",["Steve McManaman"]],["El Gladiador","p",["Roberto Carlos"]],["Barrilete Cósmico","p",["Diego Maradona"]],["El Mosquito","p",["Ousmane Dembélé"]],["El Androide","p",["Erling Haaland"]],
 ["El Comandante","p",["Cristiano Ronaldo"]],["The Gold Pearl","p",["Henrik Larsson"]],
 ["La Xavineta","c",["fcb"]],["Blaugranas","c",["fcb"]],["Vikingos","c",["rma"]],["Los Indios","c",["atm"]],
 ["La Scaloneta","n",["ARG"]],
 ["O Gordo","p",["Ronaldo Nazário"]],["El Hijo de la Paqui","p",["Sergio Ramos"]],["Pelo Cenicero","p",["Xavi Hernández"]],["Ronalpinho","p",["Ronaldinho"]],["Penaldo","p",["Cristiano Ronaldo"]],["Pessi","p",["Lionel Messi"]],["Pelusa","p",["Diego Maradona"]],["Sukerman","p",["Davor Šuker"]],["Tonigol","p",["Luca Toni"]],["Le Président","p",["Laurent Blanc"]],["Le Roi","p",["Michel Platini"]],["El Elefante","p",["Didier Drogba"]],["La Serpiente de Lomé","p",["Emmanuel Adebayor"]],["El Conejo","p",["Javier Saviola"]],["La Pantera","p",["Patrick Kluivert"]],["D'Artagnan","p",["Robert Pirès"]],["Torpedo","p",["Gerd Müller"]],["Big Rom","p",["Romelu Lukaku"]],["El Toro","p",["Lautaro Martínez"]],["La Joya","p",["Paulo Dybala"]],["El Dibu","p",["Emiliano Martínez"]],["El Cuti","p",["Cristian Romero"]],["El Papu","p",["Alejandro Gómez"]],["El Motorcito","p",["Rodrigo De Paul"]],["El Pocho","p",["Ezequiel Lavezzi"]],["El Expreso de Cardiff","p",["Gareth Bale"]],["Pedri Potter","p",["Pedri"]],["Goldenballs","p",["David Beckham"]],["Shrek","p",["Wayne Rooney"]],["El Hombre de Cristal","p",["Arjen Robben"]],["The Flying Dutchman","p",["Robin van Persie"]],["Superman","p",["Gianluigi Buffon"]],["Il Muro di Berlino","p",["Fabio Cannavaro"]],["Il Pendolino","p",["Cafu"]],["El Caníbal","p",["Luis Suárez"]],["El Duende de los Palacios","p",["Jesús Navas"]],["Hurrikane","p",["Harry Kane"]],["Il Faraone","p",["Stephan El Shaarawy"]],["Pateti","c",["atm"]],["Ciervos","c",["rma"]],["Los Blancos","c",["rma"]],["Rojiblancos","c",["atm","ath"]],["Azulones","c",["get"]],["Boquerones","c",["mal"]],["Pericos","c",["esp"]],["The Eagles","c",["cry"]],["The Seagulls","c",["bri"]],["The Bees","c",["bre"]],["The Cherries","c",["bou"]],["The Saints","c",["sou"]],["Wolves","c",["wol"]],["The Cottagers","c",["ful"]],
 ["El Tiburón","p",["Carles Puyol"]],["Raumdeuter","p",["Thomas Müller"]],["El Pelé Blanco","p",["Zico"]],["The Welsh Wizard","p",["Ryan Giggs"]],["Pedrito","p",["Pedro Rodríguez"]],["Piquenbauer","p",["Gerard Piqué"]],["O Monstro","p",["Thiago Silva"]],["El Diamante de Bosnia","p",["Edin Džeko"]],["Kaiser Franck","p",["Franck Ribéry"]],["El Búlgaro","p",["Hristo Stoichkov"]],["El Rey Arturo","p",["Arturo Vidal"]],["Ginger Prince","p",["Paul Scholes"]],["El Titán","p",["Martín Palermo"]],["Schweini","p",["Bastian Schweinsteiger"]],["Valdanito","p",["Hernán Crespo"]],["King Kahn","p",["Oliver Kahn"]],["Van the Man","p",["Ruud van Nistelrooy"]],["Trezegol","p",["David Trezeguet"]],["Prinz Poldi","p",["Lukas Podolski"]],["Le Sulk","p",["Nicolas Anelka"]],["The Great Dane","p",["Peter Schmeichel"]],["Cachavacha","p",["Diego Forlán"]],["Pupi","p",["Javier Zanetti"]],["Cuchu","p",["Esteban Cambiasso"]],["El Moro","p",["Fernando Morientes"]],["Sonny","p",["Son Heung-min"]],["Bobo","p",["Christian Vieri"]],["King George","p",["George Weah"]],
 ["Scarface","p",["Franck Ribéry"]],["9️⃣ Hermanito 🔥⚔️","p",["Karim Benzema"]],["El Gato","p",["Karim Benzema"]],["Monsieur","p",["Karim Benzema"]],["El Ángel de Madrid","p",["Raúl González"]],["El Eterno Capitán","p",["Raúl González"]],["Il Capitano","p",["Paolo Maldini"]],["El Hijo de Dios","p",["Kaká"]],["Il Bambino d'Oro","p",["Kaká"]],["The Prince","p",["Kevin De Bruyne"]],["KDB","p",["Kevin De Bruyne"]],["Judas","p",["Luís Figo"]],["Iceman","p",["Toni Kroos"]],["El Profesor","p",["Xabi Alonso"]],["El Pulpo","p",["Sergio Busquets"]],["Big Al","p",["Alan Shearer"]],
 ["La Tortuga","p",["Kylian Mbappé"]],["Kyky","p",["Kylian Mbappé"]],["O Príncipe","p",["Neymar"]],
 ["El Pajarito","p",["Federico Valverde"]],["El Halcón","p",["Federico Valverde"]],
 ["Colchoneros","c",["atm"]],["Merengues","c",["rma"]],["Culés","c",["fcb"]],["Red Devils","c",["mun"]],["Citizens","c",["mci"]],
 ["Gunners","c",["ars"]],["Reds","c",["liv"]],["Blues","c",["che"]],["Spurs","c",["tot"]],["Toffees","c",["eve"]],
 ["Magpies","c",["new"]],["Hammers","c",["whu"]],["Foxes","c",["lei"]],["Villans","c",["avl"]],["Rossoneri","c",["mil"]],
 ["Nerazzurri","c",["int"]],["La Vecchia Signora","c",["juv"]],["Giallorossi","c",["rom"]],["Biancocelesti","c",["laz"]],["La Viola","c",["fio"]],
 ["Partenopei","c",["nap"]],["Los Leones","c",["ath"]],["Txuri-urdin","c",["rso"]],["Los Che","c",["val"]],["El Submarino Amarillo","c",["vil"]],
 ["Verdiblancos","c",["bet"]],["Pucela","c",["vll"]],["Los Bávaros","c",["bay"]],["Die Schwarzgelben","c",["bvb"]],
 ["Les Phocéens","c",["om"]],["Les Gones","c",["oly"]],["Les Canaris","c",["nan"]],["Los Dragones","c",["por"]],["Os Encarnados","c",["ben"]],
 ["Os Leões","c",["scp"]],["Xeneizes","c",["boc"]],["Millonarios","c",["riv"]],["The Bhoys","c",["clt"]],["Die Königsblauen","c",["s04"]],
 ["Die Werkself","c",["b04"]],["Die Fohlen","c",["bmg"]],["Cimbom","c",["gal"]],["Los Canarios Amarillos","c",["fen"]],
 ["La Academia","c",["Racing Club"]],["Los Pincharratas","c",["Estudiantes"]],["El Ciclón","c",["San Lorenzo"]],["The Gers","c",["Rangers"]],["Les Verts","c",["sai"]],["La Dea","c",["ata"]],["Il Toro","c",["tor"]],
 ["The Cottagers","c",["ful"]],["The Saints","c",["sou"]],["The Seagulls","c",["bri"]],["The Eagles","c",["cry"]],["Los Armeros","c",["eib"]],["Los Pepineros","c",["leg"]],["Los Babazorros","c",["alv"]],["Los Franjirrojos","c",["ray"]],["Los Rojillos","c",["osa"]],["Los Bermellones","c",["mll"]],
 ["Selecção das Quinas","n",["POR"]],["Los Cafeteros","n",["COL"]],["La Blanquirroja","n",["PER"]],["La Vinotinto","n",["VEN"]],["Socceroos","n",["AUS"]],["Black Stars","n",["GHA"]],["Los Ticos","n",["CRC"]],["Danish Dynamite","n",["DEN"]],["Stars and Stripes","n",["USA"]],["Guerreros Taeguk","n",["KOR"]],
 ["La Roja","n",["ESP","CHI"]],["La Albiceleste","n",["ARG"]],["La Canarinha","n",["BRA"]],["Les Bleus","n",["FRA"]],["Gli Azzurri","n",["ITA"]],
 ["La Oranje","n",["NED"]],["Die Mannschaft","n",["GER"]],["Three Lions","n",["ENG"]],["Los Diablos Rojos","n",["BEL"]],["La Celeste","n",["URU"]],
 ["El Tri","n",["MEX"]],["Leones Indomables","n",["CMR"]],["Los Elefantes","n",["CIV"]],["Los Faraones","n",["EGY"]],["Leones de la Teranga","n",["SEN"]],
 ["Super Eagles","n",["NGA"]],["Vatreni","n",["CRO"]],["Samurai Blue","n",["JPN"]],["Leones del Atlas","n",["MAR"]],["La Tricolor","n",["COL"]]
];
const MOTE_PEOPLE = [...new Set(MOTES.filter(m=>m[1]==="p").flatMap(m=>m[2]))];
const moteOk = (m, v) => { if(m[1]==="p"){ const set=new Set(m[2].map(qn)); if(v.startsWith("x:")) return set.has(qn(v.slice(2))); const p=P[+v.slice(2)]; return !!p && p._k.some(k=>set.has(k)); } return m[2].includes(v.slice(2)); };
const moteAns = m => m[2].map(x=>m[1]==="p"?x:qLabel((m[1]==="n"?"n:":"c:")+x)).join(" / ");
function mote(){
  const id="mote", lim=()=>partyNoLimit(id)?999:1; let st;
  const gen = () => ({m:MOTES[deckIdx("mote", MOTES.length)], tries:[], done:false});
  const Q = {p:"¿Qué jugador es?", c:"¿Qué equipo es?", n:"¿Qué selección es?"};
  const render = () => {
    const m=st.m;
    app.innerHTML = top("El mote", streakPill(id)) + `
      <div class="board qtop"><p class="qk">${Q[m[1]]}</p><h2 class="qt mote" data-noi18n>${L("«","“")}${esc(m[0])}${L("»","”")}</h2>${st.done?`<p class="mans">${esc(moteAns(m))}</p>`:""}</div>
      <p class="rule">${lim()>1?"Sin límite de intentos.":"Un solo intento."}</p>
      <div id="res"></div><div id="srch"></div>
      <ul class="tries">${st.tries.map(t=>t.v==null?`<li class="to">${TO_TXT}</li>`:`<li class="${t.ok?"ok":""}">${esc(qLabel(t.v))}</li>`).join("")}</ul>
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done) document.getElementById("res").innerHTML=resBox(st.win, st.win?"¡Correcto!":"Era "+esc(moteAns(m)), "");
    else qdmSearch(document.getElementById("srch"), {ty:m[1]}, pick, new Set(st.tries.map(t=>t.v)));
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
    GAME={id, timeout(){ if(st.done) return; st.tries.push({v:null, ok:false}); if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); } render(); }, reveal(){ if(!st.done){ st.done=true; st.win=false; render(); } }};
  };
  const pick = v => { const ok=moteOk(st.m, v); st.tries.push({v, ok});
    if(ok){ st.done=true; st.win=true; bumpStreak(id,true); } else if(st.tries.length>=lim()){ st.done=true; st.win=false; bumpStreak(id,false); }
    render(); };
  st=uniq(gen); render();
}
/* ---------- Cartas: 5 cartas de un solo uso; en cada tema eliges cuál juegas ---------- */
const CD_CATS = [
  {k:"g",   t:"Goles",                  v:p=>p.g},
  {k:"t",   t:"Títulos",                v:p=>p.t},
  {k:"pj",  t:"Partidos",               v:p=>p.pj},
  {k:"nt",  t:"Goles con su selección", v:p=>p.nt||0},
  {k:"ucl", t:"Goles en Champions",     v:p=>p.ucl||0},
  {k:"cl",  t:"Clubes en su carrera",   v:p=>nClubs(p)||p.c.length},
  {k:"r",   t:"Rojas en clubes",        v:p=>p.r},
  {k:"old", t:"Más veterano",           v:p=>-p.b, s:p=>`nacido en ${p.b}`},
  {k:"yng", t:"Más joven",              v:p=>p.b, s:p=>`nacido en ${p.b}`},
  {k:"gpp", t:"Goles por partido",      v:p=>p.pj?Math.round(p.g/p.pj*100)/100:0, s:p=>String(p.pj?(p.g/p.pj).toFixed(2):0).replace(".",LANG==="en"?".":",")}
];
const CD_N = 5, CD_SEC = 30;
const cdCat = k => CD_CATS.find(c=>c.k===k);
const cdShow = (k,i) => { const c=cdCat(k), p=P[i]; return c.s ? c.s(p) : `${c.v(p)}`; };
/* reparte 5 cartas distintas a cada uno y elige los 5 temas de la partida */
function cdDeal(n, rng=Math.random){
  const pool=FAM.filter(i=>P[i].t!=null&&P[i].r!=null); for(let j=pool.length-1;j>0;j--){ const x=Math.floor(rng()*(j+1)); [pool[j],pool[x]]=[pool[x],pool[j]]; }
  const cats=CD_CATS.map(c=>c.k); for(let j=cats.length-1;j>0;j--){ const x=Math.floor(rng()*(j+1)); [cats[j],cats[x]]=[cats[x],cats[j]]; }
  { const a=cats.indexOf("old"), b=cats.indexOf("yng"); cats.splice(Math.max(a,b),1); }   /* veterano y joven, nunca en la misma partida */
  return {hands:Array.from({length:n},(_,h)=>pool.slice(h*CD_N,(h+1)*CD_N)), cats:cats.slice(0,CD_N)};
}
/* gana la ronda quien tenga el valor más alto (empate: puntúan todos los empatados) */
const cdWinners = (k, plays) => { const vs=plays.map(i=>i==null?-Infinity:cdCat(k).v(P[i])), mx=Math.max(...vs); return mx===-Infinity?[]:vs.map((v,j)=>v===mx?j:-1).filter(j=>j>=0); };
/* Formidabot: casi siempre juega su carta más fuerte para el tema, a veces se la guarda */
const cdCpuPick = (hand, used, k, rng=Math.random) => { const av=hand.filter(i=>!used.includes(i)).sort((a,b)=>cdCat(k).v(P[b])-cdCat(k).v(P[a])); return rng()<.7||av.length<2?av[0]:av[1+Math.floor(rng()*(av.length-1))]; };
function cdView(o){
  const cur=o.cats[o.round];
  return top("Versus", o.pill) + `
    <div class="cdcats">${o.cats.map((k,j)=>`<span class="${j<o.round?"done":j===o.round?"on":""}">${esc(cdCat(k).t)}</span>`).join("")}</div>
    ${o.score?`<div class="chal">${o.score.map(x=>`<span class="${x.me?"now":""}">${esc(x.n)} <b>${x.s}</b></span>`).join("")}</div>`:""}
    ${cur&&!o.over?`<div class="mmq"><small>Ronda ${o.round+1} de ${CD_N} · gana quien tenga más…</small><b>${esc(cdCat(cur).t)}</b></div>`:""}
    ${o.msg?`<div class="qstart">${o.msg}</div>`:""}
    ${o.reveal?`<div class="cdrev">${o.reveal.map(x=>`<div class="cdc ${x.win?"win":""}"><small>${esc(x.n)}</small><b>${x.i==null?"—":esc(P[x.i].n)}</b><span class="cdv">${x.i==null?"—":esc(cdShow(o.reveal.k||cur,x.i))}</span></div>`).join("")}</div>`:""}
    ${o.btn?`<div class="row" style="margin-top:12px">${o.btn}</div>`:""}
    ${o.hand?`<p class="cap">${o.canPick?"Elige la carta que juegas en este tema (cada carta solo se usa una vez):":"Tus cartas:"}</p>
      <div class="cdhand">${o.hand.map(i=>{ const u=o.used.includes(i); return `<button class="cdcard ${u?"used":""}" data-c="${i}" ${u||!o.canPick?"disabled":""}><span class="flag">${(D.nats[P[i].nat]||{}).f||""}</span><b>${esc(P[i].n)}</b><small>${POS[P[i].pos]}</small></button>`; }).join("")}</div>`:""}
    ${o.over?`<div id="res"></div>`:""}`;
}
/* cuenta atrás de 7 s en el botón de «Siguiente tema» */
const cdAuto = () => { clearInterval(window.CDT); const b=document.getElementById("go"); if(!b) return; const base=b.textContent; let n=7; b.textContent=`${base} (${n})`;
  window.CDT=setInterval(()=>{ const x=document.getElementById("go"); if(!x){ clearInterval(window.CDT); return; } n--; if(n<=0){ clearInterval(window.CDT); x.click(); } else x.textContent=`${base} (${n})`; }, 1000); };
function cartas(){
  const id="cartas", local=partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]===id;
  return local ? cartasLocal() : cartasSolo();
}
function cartasSolo(){
  const id="cartas"; let st;
  const start = () => { const d=cdDeal(2); st={hands:d.hands, cats:d.cats, used:[[],[]], round:0, sc:[0,0], rev:null, over:false}; };
  const render = () => {
    const k=st.cats[st.round];
    const reveal = st.rev ? Object.assign(st.rev.plays.map((i,j)=>({n:j?"Formidabot":"Tú", i, win:st.rev.w.includes(j)})), {k:st.rev.k}) : null;
    app.innerHTML = cdView({cats:st.cats, round:st.over?CD_N:st.round, over:st.over, pill:streakPill(id), score:[{n:"Tú",s:st.sc[0],me:1},{n:"Formidabot",s:st.sc[1]}],
      reveal, msg:st.rev?(st.rev.w.length===2?"Empate: punto para los dos":st.rev.w[0]===0?"¡Ronda para ti!":"Ronda para Formidabot"):null,
      hand:st.over?null:st.hands[0], used:st.used[0], canPick:!st.rev&&!st.over,
      btn: st.over?`<button class="btn" id="next">Otra partida</button>`:st.rev?`<button class="btn" id="go">${st.round>=CD_N-1?"Ver resultado":"Siguiente tema"}</button>`:""});
    bindBack();
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.c, cpu=cdCpuPick(st.hands[1], st.used[1], k);
      st.used[0].push(i); st.used[1].push(cpu); const w=cdWinners(k,[i,cpu]); w.forEach(j=>st.sc[j]++); st.rev={plays:[i,cpu], w, k}; render(); });
    on("go",()=>{ clearInterval(window.CDT); st.rev=null; st.round++; if(st.round>=CD_N){ st.over=true; bumpStreak(id, st.sc[0]>st.sc[1]); } render(); });
    if(st.rev) cdAuto();
    on("next",()=>{ start(); render(); });
    if(st.over) document.getElementById("res").innerHTML=resBox(st.sc[0]>st.sc[1], st.sc[0]>st.sc[1]?"¡Ganaste a Formidabot!":st.sc[0]===st.sc[1]?"Empate":"Gana Formidabot", `${st.sc[0]} – ${st.sc[1]}`);
    GAME={id, timeout(){}};
  };
  start(); render();
}
/* local: cada uno elige a escondidas pasándose el móvil; luego se destapan todas a la vez */
function cartasLocal(){
  const pls=PARTY.players, n=pls.length, d=cdDeal(n);
  const st={hands:d.hands, cats:d.cats, used:pls.map(()=>[]), round:0, sc:pls.map(()=>0), who:0, show:false, plays:[], rev:null, over:false};
  const render = () => {
    const k=st.cats[st.round], score=pls.map((p,j)=>({n:p.n, s:st.sc[j], me:!st.rev&&!st.over&&j===st.who}));
    let o={cats:st.cats, round:st.over?CD_N:st.round, over:false, score, pill:`Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`};
    if(st.rev) o={...o, reveal:Object.assign(st.rev.plays.map((i,j)=>({n:pls[j].n, i, win:st.rev.w.includes(j)})),{k:st.rev.k}),
      msg:st.rev.w.length===n?"Empate entre todos":`Ronda para ${st.rev.w.map(j=>`<b>${esc(pls[j].n)}</b>`).join(" y ")}`,
      btn:`<button class="btn" id="go">${st.round>=CD_N-1?"Ver resultado":"Siguiente tema"}</button>`};
    else if(!st.show) o={...o, msg:`Pasa el móvil a <b>${esc(pls[st.who].n)}</b>; que los demás no miren`, btn:`<button class="btn" id="see">Soy ${esc(pls[st.who].n)}: ver mis cartas</button>`};
    else o={...o, msg:`Turno de <b>${esc(pls[st.who].n)}</b>`, hand:st.hands[st.who], used:st.used[st.who], canPick:true};
    app.innerHTML = cdView(o) + `<div class="row" style="margin-top:8px"><button class="btn surr" id="cdend">Terminar ronda</button></div>`;
    bindBack();
    on("see",()=>{ st.show=true; render(); });
    app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.c; st.plays[st.who]=i; st.used[st.who].push(i); st.show=false;
      if(st.who<n-1){ st.who++; return render(); }
      const w=cdWinners(k, st.plays); w.forEach(j=>st.sc[j]++); st.rev={plays:st.plays.slice(), w, k}; render(); });
    on("go",()=>{ clearInterval(window.CDT); st.rev=null; st.plays=[]; st.who=0; st.round++; if(st.round>=CD_N) return finish(); render(); });
    if(st.rev) cdAuto();
    on("cdend",()=>askEnd(()=>finish(true)));
    GAME={id:"cartas", timeout(){}};
  };
  const finish = (abort) => {
    st.over=true; const mx=Math.max(...st.sc), w=abort?[]:st.sc.map((s,j)=>s===mx?j:-1).filter(j=>j>=0);
    PARTY.playing=false; award(w); const last=PARTY.r===PARTY.rounds-1;
    app.innerHTML = cdView({cats:st.cats, round:CD_N, over:false, score:pls.map((p,j)=>({n:p.n, s:st.sc[j]})), pill:`Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`}); bindBack();
    showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${w.length?`Punto para ${w.map(j=>esc(pls[j].n)).join(" y ")}`:"Nadie puntúa"}</b><small>${pls.map((p,j)=>`${esc(p.n)} ${st.sc[j]}`).join(" · ")}</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
    document.getElementById("shgo").onclick=nextRound; armNext();
  };
  render();
}
/* ---------- 3: reto 1000 ---------- */
const SLOTS = [
  {k:"ESP", t:"LaLiga", d:"Goles de liga en LaLiga"},
  {k:"ENG", t:"Premier", d:"Goles de liga en la primera división inglesa"},
  {k:"ITA", t:"Serie A", d:"Goles de liga en la Serie A"},
  {k:"FRA", t:"Ligue 1", d:"Goles de liga en la primera división francesa"},
  {k:"GER", t:"Bundesliga", d:"Goles de liga en la Bundesliga (desde 1963)"},
  {k:"UCL", t:"Champions", d:"Goles en Champions / Copa de Europa"},
  {k:"CLUB", t:"Club", d:"Goles en toda su trayectoria en clubes"},
  {k:"CLUB", t:"Club", d:"Goles en toda su trayectoria en clubes"},
  {k:"CLUB", t:"Club", d:"Goles en toda su trayectoria en clubes"},
  {k:"NT", t:"Selección", d:"Goles con su selección"},
  {k:"NT", t:"Selección", d:"Goles con su selección"},
  {k:"TOT", t:"Carrera", d:"Todos sus goles: clubes + selección"}
];
const SLOT_SYM = {ESP:"🇪🇸",ENG:"🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",ITA:"🇮🇹",FRA:"🇫🇷",GER:"🇩🇪"};
const SLOT_SVG = {
  UCL:'<path d="M24 6l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L24 24.6l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z"/><path d="M10 34l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5zM38 34l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z"/>',
  CLUB:'<path d="M16 7l5-2c1 3 5 3 6 0l5 2 9 7-4 7-4-2v22H15V19l-4 2-4-7z"/>',
  NT:'<path d="M12 6v38"/><path d="M12 8c8-4 14 4 24 0v18c-10 4-16-4-24 0"/>',
  TOT:'<circle cx="24" cy="24" r="17"/><path d="M24 16l7 5-2.7 8h-8.6L17 21z"/><path d="M24 16V7M31 21l8-3M28.3 29l5 7M19.7 29l-5 7M17 21l-8-3"/>'
};
const slotSym = k => SLOT_SYM[k] ? `<span class="sy flag" aria-hidden="true">${SLOT_SYM[k]}</span>` : `<svg class="sy" viewBox="0 0 48 48" aria-hidden="true">${SLOT_SVG[k]}</svg>`;
const slotVal = (p,k) => k==="UCL"?p.ucl : k==="NT"?p.nt : k==="CLUB"?p.g-p.nt : k==="TOT"?p.g : ((p.lg||{})[k]||0);
/* sin dato no es cero: quien tenga algún país o la Champions sin dato (inc / ucl null) no sale en este juego */
const retoBase = L => P.map((p,i)=>i).filter(i=>P[i].g>=L.min&&!P[i].ap&&!P[i].incl&&P[i].ucl!=null);
const LEVELS_1000 = [
  {t:1000, m:1.1, min:0, k:1, d:"Cualquier jugador de la base, uno por turno."},
  {t:2000, m:1.2, min:150, k:1, d:"Solo jugadores con 150+ goles, uno por turno."},
  {t:3000, m:1.18, min:250, k:2, d:"Jugadores con 250+ goles. Cada turno eliges entre 2."},
  {t:4000, m:1.13, min:300, k:4, d:"Jugadores con 300+ goles. Cada turno eliges entre 4."}
];
/* máximo de goles posible con estos turnos: asignación óptima (húngaro) turno→casilla,
   donde cada turno aporta el mejor de sus candidatos para esa casilla */
function retoBest(pool, k){
  const n=SLOTS.length, w=[];
  for(let g=0;g<n;g++){ const cs=pool.slice(g*k, g*k+k); w.push(SLOTS.map(s=>Math.max(0,...cs.map(i=>slotVal(P[i],s.k))))); }
  const INF=1e9, u=Array(n+1).fill(0), v=Array(n+1).fill(0), p=Array(n+1).fill(0), way=Array(n+1).fill(0);
  for(let i=1;i<=n;i++){ p[0]=i; let j0=0; const minv=Array(n+1).fill(INF), used=Array(n+1).fill(false);
    do{ used[j0]=true; const i0=p[j0]; let d=INF, j1=0;
      for(let j=1;j<=n;j++) if(!used[j]){ const c=-w[i0-1][j-1]-u[i0]-v[j]; if(c<minv[j]){ minv[j]=c; way[j]=j0; } if(minv[j]<d){ d=minv[j]; j1=j; } }
      for(let j=0;j<=n;j++){ if(used[j]){ u[p[j]]+=d; v[j]-=d; } else minv[j]-=d; } j0=j1; } while(p[j0]!==0);
    do{ const j1=way[j0]; p[j0]=p[j1]; j0=j1; } while(j0); }
  let s=0; for(let j=1;j<=n;j++) s+=w[p[j]-1][j-1]; return s;
}
function reto(){
  const onl = typeof ONL!=="undefined" && !!ONL && ONL.kind==="reto" && ONL.game==="reto-1000" && (ONL.playing||!ONL.over);
  const dly = !onl && typeof dailyOnFor==="function" && dailyOnFor("reto-1000");
  let st, lv = onl ? ONL.retoLv : dly ? Math.floor(Math.random()*LEVELS_1000.length) : store.get("reto:lv", 0);
  const fresh = () => { const L=LEVELS_1000[lv], base=retoBase(L); let pool;
    let mx=-1; for(let t=0;t<800;t++){ const q=shuffle(base), v=retoBest(q, L.k); if(v>mx){ mx=v; pool=q; } if(v>=L.t*L.m) break; }
    return {L, pool, k:0, fill:SLOTS.map(()=>null), total:0, cand:null, sel:null}; };
  const deal = () => { st.cand = st.pool.splice(0, st.L.k); st.sel = st.L.k===1 ? st.cand[0] : null; };
  const render = anim => {
    const L=st.L, id=dly?"reto-1000":"reto-"+L.t, done = st.k>=SLOTS.length||st.gave||(onl&&onlPuntos()&&st.total>=L.t), win = !st.gave&&st.total>=L.t;
    if(!done && !st.cand) deal();
    const started = st.k>0;
    app.innerHTML = top("Reto "+L.t, streakPill(id)) +
      `${onl||dly?"":`<div class="seg modeseg" role="group" aria-label="Objetivo">${LEVELS_1000.map((x,j)=>`<button class="${j===lv?"on":""}" data-lv="${j}">${x.t}</button>`).join("")}</div>`}
      <p class="rule">${L.d} Pon cada jugador en una casilla (solo cuentan esos goles) y suma <b>${L.t}+</b>.</p>
      <div class="board rb"><div class="rtop">${!done&&L.k===1?(()=>{const c=P[st.sel];return `<div class="rp fresh"><div class="pname one" style="--full:${c.n.length}">${esc(c.n)}</div><div class="nat">${natTxt(c.nat)} · ${POS[c.pos]}</div></div>`;})():`<div class="rp"><p class="cap">${done?"Final":`Jugador ${st.k+1}/${SLOTS.length}: ${st.sel==null?"elige uno":"elige casilla"}`}</p></div>`}
        <div class="score"><span class="big" id="tot">${anim?anim.from:st.total}</span><span class="of">/${L.t}</span></div></div>
      <div class="bar"><i style="width:${Math.min(100,st.total/L.t*100)}%"></i></div>
      ${!done&&L.k>1?`<div class="opts" id="cand">${st.cand.map(i=>`<button class="opt ${st.sel===i?"ok":""}" data-i="${i}">${esc(P[i].n)}<small>${natTxt(P[i].nat)} · ${POS[P[i].pos]}</small></button>`).join("")}</div>`:""}
      ${!done&&L.k===1?`<p class="cap rk">Jugador ${st.k+1} de ${SLOTS.length} · ¿dónde lo pones?</p>`:""}</div>
      ${done?resBox(win, win?"¡Reto superado!":st.gave?"Te rendiste":"Te quedaste corto", win?`Sumaste ${st.total} goles.`:`Llevabas ${st.total} de ${L.t} goles.`):""}
      <div class="opts" id="slots">${SLOTS.map((s,j)=>{ const f=st.fill[j];
        return f ? `<div class="opt sl sl-${s.k} filled${f.v>0?"":" zero"}${f.n?" new":""}">${slotSym(s.k)}<span class="st">${s.t}</span><b>${f.v}</b><small>${esc(P[f.i].n.split(" ").slice(-1)[0])}</small></div>`
          : `<button class="opt sl sl-${s.k}" data-j="${j}" ${done||st.sel==null?"disabled":""} title="${s.d}">${slotSym(s.k)}<span class="st">${s.t}</span></button>`; }).join("")}</div>
      ${done&&!onl&&!dly?`<div class="row" style="margin-top:14px"><button class="btn" id="again">Otra vez</button></div>`:""}${!done&&!onl?`<div class="row" style="margin-top:14px"><button class="btn surr" id="give">✕ Me rindo</button></div>`:""}`;
    bindBack();
    app.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{ lv=+b.dataset.lv; store.set("reto:lv",lv); st=fresh(); render(); });
    app.querySelectorAll("#cand button").forEach(b=>b.onclick=()=>{ st.sel=+b.dataset.i; render(); });
    app.querySelectorAll("#slots button").forEach(b=>b.onclick=()=>{
      if(st.sel==null) return;
      const j=+b.dataset.j, i=st.sel, v=slotVal(P[i],SLOTS[j].k), from=st.total;
      st.fill.forEach(f=>f&&(f.n=false)); st.fill[j]={i,v,n:true}; st.total+=v; st.k++; st.cand=null; st.sel=null;
      if(onl && typeof onlRetoProg==="function") onlRetoProg(st);
      if(st.k>=SLOTS.length||(onl&&onlPuntos()&&st.total>=L.t)) bumpStreak(id, st.total>=L.t);
      render({from});
    });
    on("again",()=>{ st=fresh(); render(); });
    on("give",()=>askSheet("¿Te rindes en este reto?","Me rindo",()=>{ st.gave=true; st.cand=null; st.sel=null; bumpStreak(id,false); render(); }),true);
    if(onl) GAME={id, timeout(){}, surr(){ if(done) return; st.gave=true; st.cand=null; st.sel=null; bumpStreak(id,false); render(); }};
    if(anim) countUp(document.getElementById("tot"), anim.from, st.total);
  };
  st=fresh(); render();
}
function countUp(el, from, to){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ el.textContent=to; return; }
  const t0=performance.now(), dur=700;
  const step = t => { const k=Math.min(1,(t-t0)/dur); el.textContent=Math.round(from+(to-from)*(1-(1-k)**3)); if(k<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- 4: goles exactos ---------- */
function exacto(){
  const id="exacto"; let st;
  const scorers = P.map((p,i)=>i).filter(i=>P[i].g>0);
  const gen = () => {
    for(;;){
      const k=3+Math.floor(Math.random()*3), sol=shuffle(scorers).slice(0,k), tot=sol.reduce((s,i)=>s+P[i].g,0);
      if(tot>=300 && tot<=1200) return {target:tot, left:tot, sol, tries:[], done:false};
    }
  };
  const render = () => {
    const best = store.get("best:exacto",null), used=st.tries.filter(t=>t.ok).length, fails=st.tries.length-used;
    const exactN = scorers.filter(i=>P[i].g===st.left && !st.tries.some(t=>t.i===i)).length;
    app.innerHTML = top("Goles exactos", best?`Récord <em>${best}</em> jug.`:"") +
      `<p class="rule">Di jugadores y se irán restando sus goles. Llega a <b>0 exacto</b> con el menor número de jugadores. Si uno se pasa, sale en rojo y no cuenta.</p>
      <div class="board"><p class="cap">${st.done?"¡Clavado!":"Te faltan"}</p><div class="big-n" id="left">${st.left}</div>
      <p class="cap">Objetivo ${st.target} · ${used} jugador${used===1?"":"es"} · ${fails} fallo${fails===1?"":"s"}</p>
      ${!st.done&&st.left>0?`<p class="hint">${exactN?`En la base hay ${exactN} jugador${exactN===1?"":"es"} con exactamente ${st.left} goles.`:`Nadie en la base tiene exactamente ${st.left} goles: necesitarás más de uno.`}</p>`:""}
      <div class="bar" style="margin-top:12px"><i style="width:${100-st.left/st.target*100}%"></i></div></div>
      <div id="res"></div><div id="srch"></div>
      <ul class="tries">${st.tries.slice().reverse().map(t=>`<li class="${t.ok?"ok":""}">${esc(P[t.i].n)} <small>${t.ok?`−${P[t.i].g} goles`:(P[t.i].g===0?"0 goles: no resta nada":`<b class="ov"><span>${P[t.i].g} goles: te pasas</span><i>no cuenta</i></b>`)}</small></li>`).join("")}</ul>
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Nuevo número</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done){
      document.getElementById("res").innerHTML = st.win ? resBox(true,`En ${used} jugadores`, `Con ${fails} fallo${fails===1?"":"s"}. Una solución posible era: ${st.sol.map(i=>`${esc(P[i].n)} (${P[i].g})`).join(" + ")}.`)
        : resBox(false,"Te rendiste", `Una solución posible: ${st.sol.map(i=>`${esc(P[i].n)} (${P[i].g})`).join(" + ")}.`);
    } else playerSearch(document.getElementById("srch"), pick, new Set(st.tries.map(t=>t.i)));
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak("exacto",false); render(); });
  };
  const pick = i => {
    const g=P[i].g, ok = g<=st.left && g>0;
    st.tries.push({i, ok});
    if(ok){ st.left-=g; if(st.left===0){ st.done=true; st.win=true; const n=st.tries.filter(t=>t.ok).length; const b=store.get("best:exacto",null); if(!b||n<b) store.set("best:exacto",n); bumpStreak("exacto",true); } }
    render();
  };
  st=uniq(gen); render();
}

/* ---------- datos derivados de las trayectorias ---------- */
const trOf = p => p.tr||[];
const isActive = p => { const t=trOf(p); return !!t.length && (!!p.fa || t.some(s=>s[2]==null)); };
const nClubs = p => new Set(trOf(p).map(s=>s[0])).size;
const cameBack = p => { const t=trOf(p).map(s=>s[0]); return t.some((c,i)=>t.indexOf(c)<i-1 || (t.indexOf(c)<i && t[i-1]!==c)); };
const debutY = p => { const t=trOf(p); return t.length?Math.min(...t.map(s=>s[1])):null; };
const lastY = p => { const t=trOf(p); return !t.length||isActive(p)?null:Math.max(...t.map(s=>s[2])); };
/* ---------- motor común para adivinar un jugador secreto ---------- */
function guessGame(cfg){
  let st;
  const fresh = () => ({ti: cfg.pickTarget(), tries:[], done:false, win:false, ...(cfg.init?cfg.init():{})});
  const render = () => {
    const tp = P[st.ti];
    app.innerHTML = top(cfg.title, streakPill(cfg.id)) + `<p class="rule">${cfg.rule}</p>${cfg.head?cfg.head():""}
      <div class="board" id="clue">${cfg.clues(st)}</div>
      <div id="res"></div><div id="srch"></div>${triesList(st.tries,false,cfg.id.startsWith("pistas")?0:cfg.max,st.done)}
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(cfg.after) cfg.after(st);
    if(st.done) document.getElementById("res").innerHTML = resBox(st.win, st.win?`¡Era ${esc(tp.n)}!`:`Era ${esc(tp.n)}`, st.win?`Acertado en el intento ${st.tries.length}.`:"");
    else playerSearch(document.getElementById("srch"), pick, new Set(st.tries.map(t=>t.i)));
    on("next",()=>{ st=uniq(fresh); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(cfg.id,false); render(); });
    GAME = {id:cfg.id, timeout(){ if(st.done) return; st.tries.push({i:-1, ok:false}); if(typeof onlAttempt==="function") onlAttempt(cfg.id, st.tries.length, false); if(st.tries.length>=cfg.max){ st.done=true; st.win=false; bumpStreak(cfg.id,false); } render(); }};
  };
  const pick = i => {
    const ok = i===st.ti; st.tries.push({i, ok}); if(typeof onlAttempt==="function") onlAttempt(cfg.id, st.tries.length, ok);
    if(ok){ st.done=true; st.win=true; bumpStreak(cfg.id,true); }
    else if(st.tries.length>=cfg.max){ st.done=true; st.win=false; bumpStreak(cfg.id,false); }
    render();
  };
  st=uniq(fresh); render();
}
const fails = st => st.tries.filter(t=>!t.ok).length;
const famous = minClubs => rnd(FAM.filter(i=>P[i].c.length>=(minClubs||1)));

/* ---------- 5: adivina por pistas ---------- */
/* submodo Nicho: cualquiera de la base, solo si lo eliges tú (nunca en el diario ni por defecto en salas) */
const NICHE = ["pistas-nicho"];
function pistas(niche){
  const id = niche ? "pistas-nicho" : "pistas";
  const solo = !enPartida();
  guessGame({ id, title:"Por pistas", max:6,
    rule: niche ? "Sale cualquier jugador de la base. Cada fallo, una pista nueva. 6 intentos." : "Cada fallo desbloquea una pista nueva. Tienes 6 intentos.",
    head: () => solo ? `<div class="seg modeseg" style="margin-top:10px"><button class="${niche?"":"on"}" data-pm="pistas">Normal</button><button class="${niche?"on":""}" data-pm="pistas-nicho">Experto</button></div>` : "",
    after: () => app.querySelectorAll("[data-pm]").forEach(b=>b.onclick=()=>{ location.hash=b.dataset.pm; }),
    pickTarget: () => niche ? rnd(P.map((p,i)=>i).filter(i=>P[i].c.length>=1&&trOf(P[i]).length>=2)) : famous(2),
    init: () => ({list:null}),
    clues: st => {
      const p=P[st.ti];
      if(!st.list){
        const t=trOf(p), stints=shuffle(t.filter(s=>D.clubs[s[0]])), ls=leaguesOf(p).map(ligaN);
        const yrs = s => s[1]===s[2]?`${L("en","in")} ${s[1]}`:s[2]==null?`desde ${s[1]}`:`de ${s[1]} a ${s[2]}`;
        /* pistas de la más vaga a la más clara; varias versiones para que no se repitan siempre igual */
        const vague = shuffle([
          `${p.g} goles en su carrera`,
          p.t!=null?`${p.t} títulos en su carrera`:`${p.pj} partidos oficiales`,
          p.nt?`${p.nt} goles con su selección`:`${p.pj} partidos oficiales`,
          t.length?(isActive(p)?(p.fa?`Sigue en activo (sin equipo ahora mismo)`:`Sigue en activo`):`Retirado en ${lastY(p)}`):`${p.pj} partidos oficiales`,
          t.length?`Debutó como profesional en ${debutY(p)}`:`Nacido en ${p.b}`,
          nClubs(p)>=2?`${isActive(p)?"Ha pasado":"Pasó"} por ${nClubs(p)} clubes${cameBack(p)?", y volvió a uno de ellos":""}`:`Un solo club en su carrera`
        ]);
        if((p.ucl||0)>=10) vague.push(L(`${p.ucl} goles en Champions`,`${p.ucl} Champions League goals`));
        { const gl=Object.entries(p.gl||{}).filter(x=>x[1]>=40).sort((a,b)=>b[1]-a[1])[0], N={ESP:["clubes españoles","Spanish clubs"],ENG:["clubes ingleses","English clubs"],ITA:["clubes italianos","Italian clubs"],GER:["clubes alemanes","German clubs"],FRA:["clubes franceses","French clubs"]};
          if(gl&&N[gl[0]]) vague.push(L(`${gl[1]} goles en ${N[gl[0]][0]}`,`${gl[1]} goals for ${N[gl[0]][1]}`)); }
        /* pistas con gracia: un compañero famoso, un título grande o el apodo */
        const fuerte=[], wc=wcOf(p);
        if(wc.length) fuerte.push(L(`Ganó el Mundial de ${wc[0][1]}`,`Won the ${wc[0][1]} World Cup`));
        if(esBdo(p)) fuerte.push(L("Ha ganado el Balón de Oro","Has won the Ballon d'Or"));
        { const mo=MOTES.filter(m=>m[1]==="p"&&m[2].length===1&&p._k.includes(qn(m[2][0]))&&!qn(p.n).split(" ").some(w=>w.length>3&&qn(m[0]).includes(w))); if(mo.length) fuerte.push(L(`Le llaman «${rnd(mo)[0]}»`,`Nicknamed “${rnd(mo)[0]}”`)); }
        { const ms=P.map((q,j)=>j).filter(j=>j!==st.ti&&famoso(j)&&teamMates(st.ti,j)).sort((a,b)=>(P[b].pv||0)-(P[a].pv||0)).slice(0,10); if(ms.length){ const j=rnd(ms), k=teamMates(st.ti,j); fuerte.push(k.startsWith("sel:")?L(`Compañero de ${esc(P[j].n)} en la selección`,`Played with ${esc(P[j].n)} for the national team`):L(`Compañero de ${esc(P[j].n)} en ${esc(trClub(k))}`,`Played with ${esc(P[j].n)} at ${esc(trClub(k))}`)); } }
        const vg=shuffle(vague).slice(0,2);
        const cur = s => s[2]==null;
        const club1 = stints[0]?(cur(stints[0])?`Juega en ${esc(clubN(stints[0][0]))} desde ${stints[0][1]}`:`Jugó en ${esc(clubN(stints[0][0]))} ${yrs(stints[0])}`):`Jugó en ${esc(clubN(p.c[0]))}`;
        const club2 = stints[1]?(cur(stints[1])?`Ahora juega en ${esc(clubN(stints[1][0]))} desde ${stints[1][1]}`:`También jugó en ${esc(clubN(stints[1][0]))} ${yrs(stints[1])}`):(p.c[1]?`También jugó en ${esc(clubN(p.c[1]))}`:`${POS[p.pos]}, nacido en ${p.b}`);
        st.list=[vg[0], club1, vg[1], `${POS[p.pos]}, nacido en ${p.b}`, fuerte.length&&Math.random()<.65?rnd(fuerte):club2, `Nacionalidad: ${natTxt(p.nat)} · ${L("ha jugado en","leagues:")} ${ls.map(esc).join(", ")||L("ligas fuera del top 5","outside the top 5")}`];
      }
      const list=st.list;
      const shown = st.done ? list.length : Math.min(list.length, fails(st)+1);
      return `<ul class="clues cl6">${list.map((c,k)=>k<shown?`<li class="${k===shown-1&&!st.done?"new":""}"><i>${k+1}</i><span>${c}</span></li>`:`<li class="hid"><i>${k+1}</i><span>Se desbloquea si fallas</span></li>`).join("")}</ul>`;
    }
  });
}

/* ---------- 6: impostor ---------- */
function impostor(){
  const id="impostor"; let st;
  const fam = new Set(FAM), ALL = P.map((p,i)=>i);
  const plays = (p,l) => leaguesOf(p).includes(l);
  /* criterios futboleros, con peso: clubes y ligas salen más */
  const NUMS = [
    {w:1, mk:()=>{ const x=rnd([200,250,300,400]); return {label:`Todos tienen más de ${x} goles`, t:p=>p.g>x, out:p=>p.g<x*0.6, v:p=>`${p.g} goles`}; }},
    {w:1, mk:()=>({label:"Todos tienen 100 o más asistencias", t:p=>p.a!=null&&p.a>=100, out:p=>p.a!=null&&p.a<50, v:p=>p.a==null?"sin dato":`${p.a} ${L("asist.","assists")}`})},
    {w:1, mk:()=>({label:"Todos tienen 20 o más títulos", t:p=>p.t!=null&&p.t>=20, out:p=>p.t!=null&&p.t<=8, v:p=>p.t==null?"sin dato":`${p.t} títulos`})},
    {w:1, mk:()=>({label:"Todos tienen 6 o más rojas en clubes", t:p=>p.r!=null&&p.r>=6, out:p=>p.r!=null&&p.r<=1, v:p=>p.r==null?"sin dato":`${p.r} rojas`})},
    {w:1, mk:()=>({label:"Todos superan los 800 partidos", t:p=>p.pj>=800, out:p=>p.pj<500, v:p=>`${p.pj} partidos`})},
    {w:1, mk:()=>({label:"Todos siguen en activo", t:p=>trOf(p).length&&isActive(p), out:p=>trOf(p).length&&!isActive(p), v:p=>isActive(p)?"En activo":`Retirado en ${lastY(p)}`})},
    {w:1, mk:()=>({label:"Todos se han retirado ya", t:p=>trOf(p).length&&!isActive(p), out:p=>isActive(p), v:p=>isActive(p)?"Sigue en activo":`Retirado en ${lastY(p)}`})},
    {w:1, mk:()=>({label:"Todos han pasado por 6 o más clubes", t:p=>nClubs(p)>=6, out:p=>trOf(p).length&&nClubs(p)<=3, v:p=>`${nClubs(p)} clubes`})},
    {w:1, mk:()=>({label:"Todos volvieron a un club en el que ya habían jugado", t:p=>cameBack(p), out:p=>trOf(p).length>=3&&!cameBack(p), v:p=>cameBack(p)?"Volvió":"Nunca volvió"})},
    {w:1, mk:()=>({label:"Todos tienen 40 o más goles con su selección", t:p=>(p.nt||0)>=40, out:p=>(p.nt||0)<15, v:p=>`${p.nt||0} con su selección`})},
    {w:1, mk:()=>({label:"Todos tienen 30 o más goles en Champions", t:p=>(p.ucl||0)>=30, out:p=>p.ucl!=null&&p.ucl<8, v:p=>p.ucl==null?"sin dato":`${p.ucl} en Champions`})},
    {w:2, mk:()=>{ /* compañeros de una misma temporada; el impostor también pasó por el club, pero en otra época */
      for(let n=0;n<40;n++){ const sq=rnd(CH_SQ), c=sq[0], y=sq[1]; const inn=P.filter(p=>chInSeason(p,c,y)).length, outs=P.filter(p=>p.c.includes(c)&&!chInSeason(p,c,y)&&!trOf(p).some(s=>s[0]===c&&s[1]<=y+1&&(s[2]==null||s[2]>=y-2))).length; if(inn<5||outs<1) continue;
        return {label:`Todos jugaron en ${clubDe(c)} ${chSeason(y)}`, t:p=>chInSeason(p,c,y), out:p=>p.c.includes(c)&&!trOf(p).some(s=>s[0]===c&&s[1]<=y+1&&(s[2]==null||s[2]>=y-2)),
          v:p=>{ const st=trOf(p).filter(s=>s[0]===c).map(s=>s[1]===s[2]?s[1]:`${s[1]}–${s[2]==null?L("hoy","now"):s[2]}`); return st.length?`${esc(clubN(c))} ${st.join(", ")}`:"—"; }}; }
      return {label:"Todos superan los 800 partidos", t:p=>p.pj>=800, out:p=>p.pj<500, v:p=>`${p.pj} partidos`}; }}
  ];
  const XK = {w:6, mk:()=>{ const ids=xtIds(8), id=wpick(ids, x=>XT[x].w, Math.random), X=XT[id];
    if(X.riv){ const [a,b]=X.riv, f=xtGet(id).f; return {label:L(`Todos han jugado en ${clubDe(a)} y en ${clubDe(b)}`,`All played for both ${clubN(a)} and ${clubN(b)}`), t:f, out:p=>inC(p,a)!==inC(p,b), v:p=>esc(f(p)?L("En los dos","Both"):inC(p,a)?L(`Solo en ${clubDe(a)}`,`Only ${clubN(a)}`):inC(p,b)?L(`Solo en ${clubDe(b)}`,`Only ${clubN(b)}`):L("En ninguno","Neither"))}; }
    return {label:xtT(X.i), t:X.f, out:X.o, v:p=>esc(xtT(X.v(p)))}; }};
  const KINDS = [
    XK, {w:4, mk:()=>{ const k=rnd(Object.keys(byClub).filter(k=>!raro(k) && byClub[k].size>=8 && TOP5.includes(D.clubs[k].l)));
      return {label:`Todos han pasado por ${clubN(k)}`, t:p=>p.c.includes(k), out:p=>plays(p,D.clubs[k].l)&&!inC(p,k), v:p=>esc(inC(p,k)?clubN(k):`Nunca en ${clubN(k)}`)}; }},
    {w:3, mk:()=>{ const l=rnd(TOP5); return {label:`${L("Todos han jugado","All have played")} ${enLa(l)}`, t:p=>plays(p,l), v:p=>esc(plays(p,l)?"Sí":`${L("Nunca","Never")} ${enLa(l)}`)}; }},
    {w:3, mk:()=>{ const n=rnd(Object.keys(D.nats).filter(n=>P.filter(p=>p.nat===n).length>=10));
      return {label:`Todos son de ${D.nats[n].n}`, t:p=>p.nat===n, v:p=>natTxt(p.nat)}; }},
    {w:2, mk:()=>{ const x=rnd(["DEF","MED","DEL"]); return {label:L(`Todos son ${POS[x].toLowerCase()}${/r$/.test(POS[x])?"es":"s"}`,`All are ${POS[x].toLowerCase()}s`), t:p=>p.pos===x, v:p=>POS[p.pos]}; }},
    ...NUMS
  ];
  const pickKind = () => { const tot=KINDS.reduce((s,k)=>s+k.w,0); let r=Math.random()*tot; for(const k of KINDS){ if((r-=k.w)<0) return k.mk(); } return KINDS[0].mk(); };
  /* otro criterio que también deje a uno solo fuera haría el reto ambiguo */
  const ambiguous = (six, odd) => {
    const tests = [];
    new Set(six.flatMap(i=>P[i].c)).forEach(k=>tests.push(p=>p.c.includes(k)));
    TOP5.forEach(l=>tests.push(p=>plays(p,l)));
    new Set(six.map(i=>P[i].nat)).forEach(n=>tests.push(p=>p.nat===n));
    ["POR","DEF","MED","DEL"].forEach(x=>tests.push(p=>p.pos===x));
    return tests.some(t=>{ const outs=six.filter(i=>!t(P[i])); return outs.length===1 && outs[0]!==odd; });
  };
  const gen = () => {
    for(let t=0;t<400;t++){
      const c = pickKind();
      const inn = shuffle(ALL.filter(i=>c.t(P[i])&&fam.has(i)));
      const outs = ALL.filter(i=>!c.t(P[i]) && (c.out?c.out(P[i]):true) && fam.has(i));
      if(inn.length<5 || !outs.length) continue;
      const five = inn.slice(0,5), odd = rnd(outs), six=[...five, odd];
      if(ambiguous(six, odd)) continue;
      return {c, odd, opts:shuffle(six), pick:null};
    }
  };
  const render = () => {
    const done = st.pick!=null, win = st.pick===st.odd;
    app.innerHTML = top("Impostor", streakPill(id)) +
      `<p class="rule">Cinco de estos jugadores comparten algo. Toca al que <b>no</b> encaja. Un solo intento.</p>
      <div class="opts" id="imp">${st.opts.map(i=>{ const p=P[i]; const cls = done ? (i===st.odd?"ok":(i===st.pick?"bad":"")) : "";
        return `<button class="opt ${cls}" data-i="${i}" ${done?"disabled":""}>${esc(p.n)}<small>${done?st.c.v(p):flagOf(p)}</small></button>`; }).join("")}</div>
      <div style="margin-top:14px">${done?resBox(win, win?"¡Pillado!":(st.rev?"Te lo han pisado":"Ese no era"), `${esc(st.c.label)}… ${L("menos","except")} ${esc(P[st.odd].n)}.`):""}</div>
      <div class="row">${done?`<button class="btn" id="next">Siguiente</button>`:""}</div>`;
    bindBack();
    app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ st.pick=+b.dataset.i; LAST_PICK=(b.childNodes[0]&&b.childNodes[0].textContent||b.textContent||"").trim(); bumpStreak(id, st.pick===st.odd); render(); });
    on("next",()=>{ st=uniq(gen); render(); });
    GAME = {id, reveal(){ if(st.pick==null){ st.pick=-1; st.rev=true; render(); } }};
  };
  st=uniq(gen); render();
}

/* ---------- 7: comparador ---------- */
function comparador(){
  const id="comparador"; let st;
  const fresh = () => ({ti:rnd(FAM), tries:[], done:false, win:false});
  const num = (label, gv, tv, unit) => {
    if(gv==null||tv==null) return `<div class="cell n"><small>${label}</small>${gv==null?"?":gv} ${unit}</div>`;
    const cls = gv===tv ? "g" : (Math.abs(gv-tv) <= Math.max(2, tv*0.1) ? "o" : "");
    const arr = gv===tv ? "" : (tv>gv ? " ▲" : " ▼");
    return `<div class="cell ${cls}"><small>${label}</small>${gv} ${unit}${arr}</div>`;
  };
  const setCell = (label, gs, ts, nameFn) => {
    const inter = gs.filter(x=>ts.includes(x));
    const same = inter.length===gs.length && gs.length===ts.length;
    const cls = same ? "g" : (inter.length ? "o" : "");
    return `<div class="cell ${cls}"><small>${label}</small>${inter.length?inter.map(x=>esc(nameFn(x))).join(", "):"Ninguno"}</div>`;
  };
  const row = gi => {
    const g=P[gi], t=P[st.ti];
    const by = g.b===t.b ? "g" : (Math.abs(g.b-t.b)<=2 ? "o" : "");
    return `<li><b>${esc(g.n)} ${flagOf(g)}</b><div class="cells">
      <div class="cell ${g.nat===t.nat?"g":""}"><small>Nacionalidad</small>${esc(D.nats[g.nat].n)}</div>
      <div class="cell ${g.pos===t.pos?"g":""}"><small>Posición</small>${POS[g.pos]}</div>
      <div class="cell ${by}"><small>Nacimiento</small>${g.b}${g.b===t.b?"":(t.b>g.b?" ▲":" ▼")}</div>
      ${setCell("Ligas en común", leaguesOf(g), leaguesOf(t), ligaN)}
      ${setCell("Clubes en común", g.c, t.c, clubN)}
      ${num("Títulos", g.t, t.t, "")}
      ${num("Goles", g.g, t.g, "")}
      ${num("Asistencias", g.a, t.a, "")}
      ${num("Partidos", g.pj, t.pj, "")}
    </div></li>`;
  };
  const render = () => {
    const t=P[st.ti];
    const kc=[...new Set(st.tries.flatMap(i=>P[i].c.filter(c=>t.c.includes(c))))], kl=[...new Set(st.tries.flatMap(i=>leaguesOf(P[i]).filter(l=>leaguesOf(t).includes(l))))];
    app.innerHTML = top("Comparador", streakPill(id)) +
      `<p class="rule">Di un jugador y verás qué comparte con el secreto. <b>Verde</b> igual, <b>naranja</b> cerca o en parte, <b>rojo</b> no. ▲ el secreto tiene más (o nació después), ▼ menos.</p>
      <div class="board"><div class="player">${st.done?photo(t):`<div class="photo hueco"><span>?</span></div>`}${st.done?pn(t):pn(null,"¿Quién es?")}</div>
      <p class="known">Clubes confirmados: <b>${kc.length?kc.map(c=>esc(clubN(c))).join(", "):"—"}</b><br>Ligas confirmadas: <b>${kl.length?kl.map(l=>esc(ligaN(l))).join(", "):"—"}</b></p></div>
      <div id="res">${st.done?resBox(st.win, st.win?`¡Era ${esc(t.n)}!`:`Era ${esc(t.n)}`, st.win?`En ${st.tries.length} intento${st.tries.length===1?"":"s"}.`:""):""}</div>
      <div id="srch"></div><ul class="cmp">${st.tries.slice().reverse().map(row).join("")}</ul>
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(!st.done) playerSearch(document.getElementById("srch"), i=>{ st.tries.push(i); if(i===st.ti){ st.done=true; st.win=true; bumpStreak(id,true);} render(); }, new Set(st.tries));
    on("next",()=>{ st=uniq(fresh); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
  };
  st=uniq(fresh); render();
}

/* ---------- imagen pixelada (cuando haya foto) ---------- */
function drawPixel(cv, url, cells, tiles){
  const img=new Image(); img.onload=()=>{
    const W=cv.width, H=cv.height, x=cv.getContext("2d");
    const sw2=Math.max(1,Math.round(cells)), sh=Math.max(1,Math.round(cells*H/W));
    const tmp=document.createElement("canvas"); tmp.width=sw2; tmp.height=sh;
    tmp.getContext("2d").drawImage(img,0,0,sw2,sh);
    x.imageSmoothingEnabled=false; x.drawImage(tmp,0,0,W,H);
    if(tiles){ tiles.forEach(k=>{ const tx=(k%3)*W/3, ty=Math.floor(k/3)*H/3; x.drawImage(img, img.width*(k%3)/3, img.height*Math.floor(k/3)/3, img.width/3, img.height/3, tx, ty, W/3, H/3); }); }
  }; img.src=url;
}

/* ---------- 8: jugador oculto ---------- */
function oculto(){
  const LEVELS=[5,8,12,18,28,44];
  guessGame({ id:"oculto", title:"Jugador oculto", max:6,
    rule:"Adivina el jugador. Cada fallo destapa más. Tienes 6 intentos.",
    pickTarget: () => famous(1),
    init: () => ({ord:null}),
    clues: st => {
      const p=P[st.ti], f=fails(st);
      if(fotoDe(p)) return `<canvas class="cv" id="cv" width="200" height="240"></canvas>`;
      if(!st.ord) st.ord=shuffle([...p.n].map((ch,k)=>k).filter(k=>/[\p{L}\p{N}]/u.test(p.n[k])));
      const show = st.done ? st.ord.length : Math.round(st.ord.length*[0,.15,.3,.45,.6,.72][Math.min(f,5)]);
      const vis=new Set(st.ord.slice(0,show));
      const mask=[...p.n].map((ch,k)=>/[\p{L}\p{N}]/u.test(ch)?(vis.has(k)?esc(ch.toUpperCase()):"_"):(ch===" "?" ":esc(ch))).join("");
      const facts=[POS[p.pos]]; if(f>=1||st.done) facts.push(natTxt(p.nat)); if(!st.club) st.club=rnd(p.c); if(f>=3||st.done) facts.push(esc(clubN(st.club))); if(f>=4||st.done) facts.push(`Nacido en ${p.b}`);
      return `<div class="mask" aria-label="Nombre oculto">${mask}</div><div class="facts">${facts.map(x=>`<span>${x}</span>`).join("")}</div>`;
    },
    after: st => { const p=P[st.ti], cv=document.getElementById("cv"); if(cv&&fotoDe(p)) drawPixel(cv, fotoDe(p), st.done?200:LEVELS[Math.min(fails(st),5)]); }
  });
}

/* ---------- 9: cuadrícula 3x3 (cruces de club / nacionalidad) ---------- */
function cuadKit(){
  const bigClubs = Object.keys(byClub).filter(k=>!raro(k) && byClub[k].size>=12);
  const bigNats = Object.keys(D.nats).filter(n=>P.filter(p=>p.nat===n).length>=15);
  const mkClub = k => ({key:"c:"+k, t:p=>p.c.includes(k), v:p=>inC(p,k), h:`<span class="kitc" style="${kitStyle(k)}">${esc(clubN(k))}</span>`, txt:clubN(k)});
  const mkNat = n => ({key:"n:"+n, t:p=>p.nat===n, h:`<span class="fl flag">${D.nats[n].f}</span><span>${esc(D.nats[n].n)}</span>`, txt:D.nats[n].n});
  const STATS = [
    {key:"s:g300", ic:"⚽", txt:"300+ goles", t:p=>p.g>=300},
    {key:"s:t20", ic:"🏆", txt:"20+ títulos", t:p=>p.t!=null&&p.t>=20},
    {key:"s:nt30", ic:"🎯", txt:"30+ goles con su selección", t:p=>(p.nt||0)>=30},
    {key:"s:act", ic:"🟢", txt:"En activo", t:p=>trOf(p).length&&isActive(p)},
    {key:"s:ret", ic:"🏁", txt:"Retirado", t:p=>trOf(p).length&&!isActive(p)},
    {key:"s:6cl", ic:"🧳", txt:"6+ clubes", t:p=>nClubs(p)>=6},
    {key:"s:back", ic:"🔁", txt:"Volvió a un club", t:p=>cameBack(p)},
    {key:"s:def", ic:"🛡️", txt:"Defensa", t:p=>p.pos==="DEF"},
    {key:"s:del", ic:"🥅", txt:"Delantero", t:p=>p.pos==="DEL"},
    {key:"s:med", ic:"🧠", txt:"Centrocampista", t:p=>p.pos==="MED"},
    {key:"s:bdo", ic:"🌟", txt:L("Balón de Oro","Ballon d'Or"), t:p=>esBdo(p)},
    {key:"s:wc", ic:"🌍", txt:L("Ganó un Mundial","World Cup winner"), t:p=>wcOf(p).length>0},
    {key:"s:l4", ic:"✈️", txt:L("4+ grandes ligas","4+ big leagues"), t:p=>ligas5(p)>=4},
    {key:"s:y2k", ic:"🐣", txt:L("Nacido en 2000 o después","Born 2000 or later"), t:p=>p.b>=2000}
  ].map(x=>({...x, h:`<span class="fl">${x.ic}</span><span>${esc(x.txt)}</span>`}));
  const answers = (r,c) => P.map((p,i)=>i).filter(i=>r.t(P[i])&&c.t(P[i]));
  const gen = () => {
    for(let t=0;t<3000;t++){
      /* clubes grandes y, como mucho, uno de nicho; nunca un nicho cruzado con un dato (6+ clubes, 300+ goles…) */
      const big1 = shuffle(bigClubs.filter(k=>CLUB_T1.has(k))), nich = shuffle(bigClubs.filter(k=>!CLUB_T1.has(k)));
      const nNat = Math.floor(Math.random()*3); /* 0-2 filas de nacionalidad */
      const nStat = nNat<2 && Math.random()<.45 ? 1 : 0; /* a veces, una fila de dato (goles, títulos, en activo…) */
      const colK = big1.slice(0,3), rowK = big1.slice(3, 3+(3-nNat-nStat));
      if(nich.length && Math.random()<.6){ const onCol = nStat ? false : (rowK.length ? Math.random()<.5 : true); if(onCol) colK[Math.floor(Math.random()*3)]=nich[0]; else if(rowK.length) rowK[Math.floor(Math.random()*rowK.length)]=nich[0]; }
      const cols = colK.map(mkClub), rowClubs = rowK.map(mkClub);
      const rows = shuffle([...rowClubs, ...shuffle(bigNats).slice(0,nNat).map(mkNat), ...shuffle(STATS).slice(0,nStat)]);
      const ans = rows.map(r=>cols.map(c=>answers(r,c)));
      if(ans.every(row=>row.every(a=>a.length>=2))) return {rows, cols, ans, cell:Array(9).fill(null), left:12, sel:null, done:false};
    }
  };
  return {gen};
}
const cuadGenSeeded = seed => { const o=Math.random; Math.random=mulberry(seed); try{ return cuadKit().gen(); } finally { Math.random=o; } };
function cuadricula(){
  const id="cuadricula"; let st;
  const {gen} = cuadKit();
  const render = () => {
    const filled = st.cell.filter(x=>x!=null).length;
    app.innerHTML = top("Cuadrícula 3x3", streakPill(id)) +
      `<p class="rule">Rellena cada casilla con un jugador que cumpla su fila <b>y</b> su columna. No puedes repetir jugadores. Tienes <b>12 intentos</b> para las 9 casillas (puedes fallar 3). Ganas si la completas.</p>
      <div class="xg">
        <div class="xh xc"><b>${st.done?filled+"/9":st.left}</b><small>${st.done?"aciertos":"intentos"}</small></div>
        ${st.cols.map(c=>`<div class="xh">${c.h}</div>`).join("")}
        ${st.rows.map((r,ri)=>`<div class="xh">${r.h}</div>`+st.cols.map((c,ci)=>{ const k=ri*3+ci, v=st.cell[k];
          if(v!=null) return `<div class="xcell ok${k===st.last?" new":""}">${esc(P[v].n)}</div>`;
          if(st.done) return `<div class="xcell miss"><small>p.ej.</small>${esc(P[st.ans[ri][ci][0]].n)}</div>`;
          return `<button class="xcell ${st.sel===k?"sel":""}" data-k="${k}" aria-label="${esc(r.txt)} y ${esc(c.txt)}">${st.sel===k?"Elige…":"+"}</button>`; }).join("")).join("")}
      </div>
      <div id="res">${st.done?resBox(filled===9, filled===9?"¡Cuadrícula completa!":`${filled} de 9`, filled===9?"":"Las casillas vacías muestran una respuesta posible."):""}</div>
      <div id="srch">${!st.done&&st.sel==null?`<p class="cap">Toca una casilla para rellenarla.</p>`:""}</div>
      <p class="hint" id="msg"></p>
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Nueva cuadrícula</button>`:`<button class="btn surr" id="give">Terminar</button>`}</div>`;
    bindBack();
    app.querySelectorAll(".xcell[data-k]").forEach(b=>b.onclick=()=>{ st.sel=+b.dataset.k; render(); });
    if(!st.done && st.sel!=null){
      const used=new Set(st.cell.filter(x=>x!=null));
      playerSearch(document.getElementById("srch"), i=>{
        const k=st.sel, r=st.rows[Math.floor(k/3)], c=st.cols[k%3], ok=(r.v||r.t)(P[i])&&(c.v||c.t)(P[i]);
        st.left--; let msg="";
        if(ok){ st.cell[k]=i; st.last=k; st.sel=null; } else { st.last=null; msg=`${P[i].n} no cumple ${!(r.v||r.t)(P[i])?r.txt:c.txt}.`; }
        if(st.left<=0 || st.cell.every(x=>x!=null)) st.done=true;
        if(typeof onlCuadProg==="function") onlCuadProg(st);
        if(st.done) bumpStreak(id, st.cell.every(x=>x!=null));
        render(); if(msg) document.getElementById("msg").textContent=msg;
      }, used).focus({preventScroll:true});
    }
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; if(typeof onlCuadProg==="function") onlCuadProg(st); bumpStreak(id,false); render(); });
    GAME = {id, timeout(){ if(st.done) return; st.left--; st.sel=null; if(st.left<=0) st.done=true; if(typeof onlCuadProg==="function") onlCuadProg(st); if(st.done) bumpStreak(id, false); render(); }};
  };
  st=uniq(gen); render();
}

/* ---------- 10: colores ---------- */
let SHN=0;
const shield = (k, cls) => { const cs=D.clubs[k].col, id="sh"+(++SHN), w=100/cs.length;
  return `<svg class="${cls||"shd"}" viewBox="0 0 100 118" aria-hidden="true"><defs><clipPath id="${id}"><path d="M50 3 92 14v40c0 30-18 50-42 61C26 104 8 84 8 54V14z"/></clipPath></defs><g clip-path="url(#${id})">${cs.map((c,j)=>`<rect x="${j*w}" y="0" width="${w+.5}" height="118" fill="${COL[c]||"#888"}"/>`).join("")}</g><path d="M50 3 92 14v40c0 30-18 50-42 61C26 104 8 84 8 54V14z" fill="none" stroke="#17140f" stroke-width="4"/></svg>`; };

function colores(){
  const id="colores"; let st;
  const pool = CK.filter(k=>!raro(k) && TOP5.includes(D.clubs[k].l) && baseCols(k).length>=2);
  const soloCol = k => D.clubs[k].solo ? (BASE[D.clubs[k].solo]||D.clubs[k].solo) : null;
  const soloPool = CK.filter(k=>!raro(k) && TOP5.includes(D.clubs[k].l) && D.clubs[k].solo);
  const gen = () => {
    if(Math.random()<0.3){
      const c = soloCol(rnd(soloPool));
      return {cs:[c], one:true, ans:new Set(CK.filter(k=>soloCol(k)===c)), tries:[], done:false};
    }
    const k=rnd(pool), cs=shuffle(baseCols(k)).slice(0,2);
    const ans = CK.filter(c=>{ const b=matchCols(c); return cs.every(x=>b.includes(x)); });
    return {cs, one:false, ans:new Set(ans), tries:[], done:false};
  };
  const render = () => {
    app.innerHTML = top("Colores", streakPill(id)) +
      `<p class="rule">${st.one?"Un solo color: di un equipo que se identifique <b>solo con este color</b> (como el Liverpool con el rojo).":"Di un equipo que tenga <b>estos dos colores</b> como seña de identidad."} Cuenta el color base: celeste vale como azul. Tres intentos.</p>
      <div class="board"><div class="colors" style="${st.one?"grid-template-columns:minmax(0,1fr)":""}">${st.cs.map(c=>`<div style="background:${COL[c]};color:${["blanco","amarillo","rosa"].includes(c)?"#111":"#fff"}">${c[0].toUpperCase()+c.slice(1)}</div>`).join("")}</div></div>
      <div id="res"></div><div id="srch"></div>
      <ul class="ctries">${st.tries.map((t,j)=>{ if(t.k==null) return `<li class="bad to"><span></span><div><b>${TO_TXT}</b></div><span class="cmark">✗</span></li>`; const cols=baseCols(t.k), solo=soloCol(t.k);
        const light=c=>["blanco","amarillo","rosa","celeste","dorado"].includes(c);
        const seg=(c,hit,label)=>`<i class="${hit?"hit":"miss"}" style="background:${COL[c]||"#888"};color:${light(c)?"#111":"#fff"}"><em>${label}</em><u>${hit?"✓":"✕"}</u></i>`;
        const chips = `<span class="scarf">${st.one ? (solo?seg(solo,solo===st.cs[0],"Solo "+solo):cols.map(c=>seg(c,false,c)).join("")) : cols.map(c=>seg(c,colHit(t.k,c,st.cs),c)).join("")}</span>${st.one&&!solo?`<span class="scnote">Sin color único</span>`:""}`;
        return `<li class="${t.ok?"ok":"bad"}${j===st.tries.length-1?" new":""}">${shield(t.k)}<div><b>${esc(clubN(t.k))}</b>${chips}</div><span class="cmark">${t.ok?"✓":"✗"}</span></li>`; }).join("")}</ul>
      <div class="row" style="margin-top:14px">${st.done?`<button class="btn" id="next">Siguiente</button>`:`<button class="btn surr" id="give">✕ Me rindo</button>`}</div>`;
    bindBack();
    if(st.done){ const o=shuffle([...st.ans].filter(k=>!st.tries.some(t=>t.k===k))); document.getElementById("res").innerHTML = resBox(st.win, st.win?"¡Bien visto!":"Fallado", st.win?"":(o.length?`Por ejemplo, valía ${esc(clubN(o[0]))}.`:"")); }
    else clubSearch(document.getElementById("srch"), k=>{ const ok=st.ans.has(k); st.tries.push({k,ok}); if(ok){st.done=true;st.win=true;bumpStreak(id,true);} else if(st.tries.length>=3){st.done=true;st.win=false;bumpStreak(id,false);} render(); }, new Set(st.tries.map(t=>t.k).filter(Boolean)));
    on("next",()=>{ st=uniq(gen); render(); });
    on("give",()=>{ st.done=true; st.win=false; bumpStreak(id,false); render(); });
    GAME = {id, timeout(){ if(st.done) return; st.tries.push({k:null, ok:false}); if(st.tries.length>=3){ st.done=true; st.win=false; bumpStreak(id,false); } render(); }};
  };
  st=uniq(gen); render();
}

/* ---------- router ---------- */
/* ---------- multijugador local ----------
   · "En voz alta": todos ven la misma pantalla, quien lo sabe lo dice y lo escribe; si el juego lo da por bueno, se elige quién se lleva el punto.
   · "Duelo por turnos" (Goles exactos): todas las partidas a la vez, una junto a otra, y turnos alternos. Gana quien clave el 0 en menos jugadores. */
const SHOUT = ["conexion","conexion3","compatriota","companeros","trayectoria","oculto","pistas","pistas-nicho","colores","impostor","comparador","top5","mote"];
const SHOUT_DEF = SHOUT.filter(x=>!NICHE.includes(x));
const DUEL = ["exacto"];
let PARTY = store.get("party", null);
if(PARTY && !PARTY.v2) PARTY = null;
const saveParty = () => store.set("party", PARTY);
const partyOn = () => PARTY && PARTY.active;
const famOf = id => /^reto-/.test(id)?"reto":/^cuad-/.test(id)?"cuad":id;
const MODE_GAP = 15;
function mkOrder(pool, rounds){
  const fams={}; pool.forEach(id=>(fams[famOf(id)]=fams[famOf(id)]||[]).push(id));
  const F=Object.keys(fams), multi=f=>fams[f].length>1, last={}, lastId={}, order=[]; let bag=[];
  const ok=(f,r)=>!multi(f)||last[f]==null||r-last[f]>=MODE_GAP;
  for(let r=0;r<rounds;r++){
    if(!bag.length) bag=shuffle(F.slice());
    let i=bag.findIndex(f=>ok(f,r));
    if(i<0){ bag=shuffle(F.slice()); i=bag.findIndex(f=>ok(f,r)); }
    if(i<0){ i=0; bag.forEach((f,k)=>{ if((last[f]??-1)<(last[bag[i]]??-1)) i=k; }); }
    const f=bag.splice(i,1)[0], ms=fams[f].filter(x=>x!==lastId[f]), id=(ms.length?ms:fams[f])[Math.floor(Math.random()*(ms.length||fams[f].length))];
    if(multi(f)) bag=bag.filter(x=>x!==f);
    last[f]=r; lastId[f]=id; order.push(id);
  }
  return order;
}
const LRETO = ["reto-1000","reto-2000","reto-3000","reto-4000"], BIDG = ["qdm"], GOLFG = ["minigol"], TURNG = ["pingpong","letra","mina","mm","cartas"];
const SHOUT_G = () => SHOUT.map(id=>{ const c=GAMES.find(x=>x.id==="conexion"); return id==="conexion"?{...c,t:"Conexión · 2 equipos"}:id==="conexion3"?{...c,id,t:"Conexión · 3 equipos"}:id==="pistas-nicho"?{...GAMES.find(x=>x.id==="pistas"),id,t:"Por pistas · Experto"}:GAMES.find(x=>x.id===id); }).filter(Boolean);
const partyGame = id => { if(id==="conexion3") return {...GAMES.find(x=>x.id==="conexion"), id, kit:id, t:"Conexión · 3 equipos"}; if(id==="pistas-nicho") return {...GAMES.find(x=>x.id==="pistas"), id, kit:id, t:"Por pistas · Experto"}; if(LRETO.includes(id)){ const g=GAMES.find(x=>x.id==="reto-1000"); const t=LEVELS_1000[LRETO.indexOf(id)].t; return {...g, id, kit:"reto-1000", t:"Reto "+t, s:"Por turnos · gana quien lo supere con más goles"}; } const g=GAMES.find(x=>x.id===id); return g?{...g, kit:id}:null; };
const curGame = () => partyGame(PARTY.order[PARTY.r]);
const sheetOff = () => { const s=document.getElementById("sheet"); if(s) s.remove(); document.body.classList.remove("pdone"); };
const PZ_ICON = '<svg class="pzi" viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" rx="1.6"/><rect x="11.5" y="3.5" width="4" height="13" rx="1.6"/></svg>';
const armNext = () => {
  const b=document.getElementById("shgo"); if(!b) return; clearInterval(window.LNX); let left=5;
  b.insertAdjacentHTML("beforeend", ` <span class="cdn">${left}</span>`);
  const wrap=document.createElement("div"); wrap.className="nx"; b.parentNode.insertBefore(wrap,b); wrap.appendChild(b);
  const pz=document.createElement("button"); pz.className="btn ghost pz"; pz.innerHTML=PZ_ICON; pz.setAttribute("aria-label","Pausar"); wrap.appendChild(pz);
  window.LNX=setInterval(()=>{ left--; const c=b.querySelector(".cdn"); if(c) c.textContent=left; if(left<=0){ clearInterval(window.LNX); b.click(); } }, 1000);
  pz.onclick=()=>{ clearInterval(window.LNX); const c=b.querySelector(".cdn"); if(c) c.remove(); pz.disabled=true; pz.classList.add("on"); pz.innerHTML=PZ_ICON+"En pausa"; };
};
const nextRound = () => { clearInterval(window.LNX); sheetOff(); PARTY.r++; PARTY.playing=false; saveParty(); location.hash = PARTY.r>=PARTY.rounds ? "fiesta-fin" : "fiesta-turno"; };
const showSheet = (cls, html) => { sheetOff(); document.body.classList.add("pdone"); const d=document.createElement("div"); d.id="sheet"; d.className="sheet "+cls; d.innerHTML=`<div class="sh-bg"></div><div class="sh-in">${html}</div>`; document.body.appendChild(d); return d; };
/* confirmación dentro de la web (no el aviso del sistema del móvil) */
const askSheet = (msg, ok, onOk, okCls="") => { let d=document.getElementById("ask"); if(d) d.remove(); d=document.createElement("div"); d.id="ask";
  d.innerHTML=`<div class="ask-bg"></div><div class="ask-in"><p>${msg}</p><div class="row"><button class="btn ghost" data-a="no">Cancelar</button><button class="btn ${okCls}" data-a="ok">${ok}</button></div></div>`;
  document.body.appendChild(d); const close=()=>d.remove();
  d.querySelector('[data-a="no"]').onclick=close; d.querySelector(".ask-bg").onclick=close;
  d.querySelector('[data-a="ok"]').onclick=()=>{ close(); onOk(); }; };
const askEnd = fn => askSheet("¿Terminar la ronda sin puntos?", "Terminar ronda", fn, "liar");
const award = (idxs) => { idxs.forEach(i=>{ PARTY.players[i].s++; }); PARTY.players.forEach((p,i)=>p.h.push(idxs.includes(i)?1:0)); saveParty(); };
const partyResult = (id, win) => {
  if(!partyOn() || !PARTY.playing || id!==PARTY.order[PARTY.r] || LRETO.includes(id)) return false;
  PARTY.playing=false; saveParty();
  const last = PARTY.r===PARTY.rounds-1, nxt = last?"Ver clasificación":"Siguiente ronda";
  setTimeout(()=>{
    if(win){
      const d=showSheet("ok", `<span class="sh-ic">✓</span><div class="sh-tx"><b>¡Correcto!</b><small>¿Quién lo ha dicho primero?</small></div>
        <div class="who">${PARTY.players.map((p,i)=>`<button data-w="${i}">${esc(p.n)}</button>`).join("")}</div>`);
      d.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ award([+b.dataset.w]); const p=PARTY.players[+b.dataset.w];
        showSheet("ok", `<span class="sh-ic">✓</span><div class="sh-tx"><b>Punto para ${esc(p.n)}</b><small>${p.s} punto${p.s===1?"":"s"}</small></div><button class="btn" id="shgo">${nxt}</button>`);
        document.getElementById("shgo").onclick=nextRound; armNext(); });
    } else {
      award([]);
      showSheet("bad", `<span class="sh-ic">✕</span><div class="sh-tx"><b>Nadie puntúa</b><small>Esta ronda queda desierta</small></div><button class="btn" id="shgo">${nxt}</button>`);
      document.getElementById("shgo").onclick=nextRound; armNext();
    }
  }, 250);
  return true;
};
/* ---------- Partida mixta (1 jugador): X rondas de juegos elegidos al azar ---------- */
let MIX = store.get("mix", null);
const saveMix = () => store.set("mix", MIX);
const mixOn = () => !!(MIX && MIX.active);
const MIXG = () => [...GAMES.filter(g=>g.id!=="reto-1000").flatMap(g=>g.id==="pistas"?["pistas","pistas-nicho"]:[g.id]), ...LRETO];
const mixHash = id => LRETO.includes(id) ? "reto-1000" : id;
const mixCur = () => MIX.order[MIX.r];
/* ---------- Contador de visitas (GoatCounter, sin cookies ni identificadores) ----------
   «visita» = una persona que entra; las pantallas y los avisos (reto completado, sala…) cuentan una vez por visita.
   Nunca se mandan nombres, códigos de sala ni respuestas. Quien tiene puesta la clave de lectura no se cuenta. */
const GOAT = SITE.goat ? `https://${SITE.goat}.goatcounter.com` : "";
const gKey = { get(){ try{ return localStorage.getItem("ffut-gc")||""; }catch(e){ return ""; } }, set(v){ try{ v?localStorage.setItem("ffut-gc",v):localStorage.removeItem("ffut-gc"); }catch(e){} } };
const statOn = () => !!GOAT && (window.FFUT_STAT || (/^(www\.)?formidablefut\.com$|^formidable-fut\.github\.io$/.test(location.hostname) && !navigator.webdriver)) && !gKey.get();
function stat(p, o={}){
  if(!statOn()) return;
  const q=new URLSearchParams({p, rnd:Math.random().toString(36).slice(2,8)}); if(o.t) q.set("t",o.t); if(!o.page) q.set("e","true"); if(o.r) q.set("r",o.r); if(o.q) q.set("q",o.q);
  try{ fetch(GOAT+"/count?"+q, {mode:"no-cors", credentials:"omit", keepalive:true}).catch(()=>{}); }catch(e){}
}
let statLast=null;
function statPage(h, daily){
  if(statLast===null){ let r=""; try{ const u=new URL(document.referrer); if(u.hostname!==location.hostname && !/github\.io$/.test(u.hostname)) r=document.referrer; }catch(e){}
    const c=new URLSearchParams(); new URLSearchParams(STAT_Q).forEach((v,k)=>{ if(/^(utm_\w+|ref|src|source|campaign)$/.test(k)) c.set(k,v.slice(0,60)); });
    stat("visita",{t:"Visita", r, q:c.toString()}); }
  if(h===statLast) return; statLast=h;
  if(daily || h===PSLUG || (h && !ROUTES[h])) return;
  stat("/"+h,{page:true, t:h?((GAMES.find(g=>g.id===h)||{}).t||h):"Portada"});
}
document.addEventListener("click",e=>{ if(!e.target.closest) return; if(e.target.closest('a[href*="ko-fi.com"],[data-kofi-soon]')) stat("cafe"); else if(e.target.closest("[data-bug]")) stat("aviso-error"); },true);
{ const seen=new Set(); window.addEventListener("error",e=>{ const m=String(e&&e.message||"").slice(0,90); if(!m || /^Script error/.test(m) || seen.size>2 || seen.has(m)) return; seen.add(m); stat("fallo: "+m); }); }
/* ---- página privada: su dirección no está en el código (solo su huella) y no enseña nada sin la clave ---- */
let PRNG="7", PSLUG=null;
const pCheck = async h => { if(PSLUG || !/^[a-z]+-[a-z0-9]{5}$/.test(h) || !(window.crypto&&crypto.subtle)) return; try{
  const b=await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ffut:"+h)), x=[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,"0")).join("");
  if(x==="ecbb06e5a5348e732628ce9d5325953a2d2c1c7c6f2a08e698ec1f15c4e23e55"){ PSLUG=h; ROUTES[h]=panelPage; if(location.hash.slice(1)===h) route(); } }catch(e){} };
function panelPage(){
  const has=!!gKey.get();
  app.innerHTML = top(has?"Estadísticas":"Acceso","") + `<div class="pan" data-noi18n>${has?`
    <div class="seg pseg">${[["1","Hoy"],["7","7 días"],["30","30 días"],["90","90 días"]].map(([k,t])=>`<button data-r="${k}" class="${PRNG===k?"on":""}">${t}</button>`).join("")}</div>
    <div id="pbody"><p class="rule">Cargando…</p></div>
    <p class="foot">Tus visitas desde este dispositivo no se cuentan mientras tengas la clave puesta. <a href="${GOAT}" target="_blank" rel="noopener">Ver el detalle completo</a></p>
    <div class="row"><button class="btn ghost" id="pout">Quitar la clave</button></div>`:`
    <div class="bk"><input id="pkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Clave" aria-label="Clave">
      <div class="row"><button class="btn" id="pin">Entrar</button></div></div>`}</div>`;
  bindBack();
  on("pin",()=>{ const v=document.getElementById("pkey").value.trim(); if(!v) return; gKey.set(v); panelPage(); });
  on("pout",()=>askSheet("¿Quitar la clave de este dispositivo?","Quitar",()=>{ gKey.set(""); panelPage(); }));
  app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ PRNG=b.dataset.r; panelPage(); });
  if(has) panelLoad(PRNG);
  requestAnimationFrame(fitAll);
}
const pName = (k,x) => { try{ if(x.id && (k==="locations"||k==="languages")) return new Intl.DisplayNames(["es"],{type:k==="locations"?"region":"language"}).of(x.id); }catch(e){} return x.name; };
const pWait = ms => new Promise(r=>setTimeout(r,ms));
async function pGet(path, q){
  const u=new URLSearchParams(q); for(let i=0;i<4;i++){
    const r=await fetch(`${GOAT}/api/v0/stats/${path}?${u}`,{headers:{Authorization:"Bearer "+gKey.get()}, credentials:"omit", cache:"no-store"});
    if(r.status===429){ await pWait(1200); continue; }
    if(r.status===401||r.status===403) throw new Error("clave"); if(!r.ok) throw new Error("http "+r.status);
    await pWait(550); return r.json(); }
  throw new Error("limite");
}
/* medianoche de Madrid de un día, en UTC */
const madMid = ds => { const t=Date.parse(ds+"T00:00:00Z"); for(const h of [1,2]){ const d=new Date(t-h*36e5); if(madridDate(d)===ds && new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"2-digit",hour12:false}).format(d).slice(0,2)%24===0) return d; } return new Date(t); };
async function panelLoad(R){
  const n=+R, today=madridDate(), a=madMid(dayShift(today,1-n)), b=new Date(), iso=d=>d.toISOString().slice(0,19)+"Z", box=()=>PRNG===R&&location.hash==="#"+PSLUG&&document.getElementById("pbody");
  const rng={start:iso(a), end:iso(b)}, vis={...rng, path_by_name:"true", include_paths:"visita", limit:8};
  const list=(t,l,none)=>`<h3 class="ph">${t}</h3>${l.length?`<div class="plist">${l.map(([k,v])=>`<div><i style="width:${Math.max(2,v/l[0][1]*100)}%"></i><span>${esc(k)}</span><b>${v}</b></div>`).join("")}</div>`:`<p class="rule">${none||"Todavía no hay datos."}</p>`}`;
  try{
    const hits=[]; for(let i=0;i<4;i++){ const q=[["start",rng.start],["end",rng.end],["limit","100"],["group","day"],...(hits.length?[["exclude_paths",hits.map(x=>x.path_id).join(",")]]:[])], H=await pGet("hits",q); hits.push(...(H.hits||[])); if(!H.more) break; }
    const g=p=>{ const x=hits.find(h=>h.path===p); return x?x.count:0; };
    /* mismo tramo del periodo anterior, hasta la misma hora */
    const P0=await pGet("hits",{start:iso(new Date(a-n*864e5)), end:iso(new Date(b-n*864e5)), limit:5, group:"day", path_by_name:"true", include_paths:"visita"}), g0=p=>{ const x=(P0.hits||[]).find(h=>h.path===p); return x?x.count:0; };
    const V=g("visita"), V0=g0("visita"), dif=V0?Math.round((V-V0)/V0*100):null, pc=(x,y)=>y?Math.min(100,Math.round(x/y*100)):0;
    const vs=(hits.find(h=>h.path==="visita")||{stats:[]}).stats||[], bars=n===1?((vs[vs.length-1]||{}).hourly||[]).map((v,i)=>[i+" h",v]):vs.map(d=>[d.day.slice(8)+"/"+d.day.slice(5,7), d.daily!=null?d.daily:(d.hourly||[]).reduce((x,y)=>x+y,0)]), mx=Math.max(1,...bars.map(x=>x[1]));
    const card=(v,t,s="")=>`<div><b>${v}</b><small>${t}${s?`<br>${s}`:""}</small></div>`;
    const games=hits.filter(h=>!h.event && GAMES.some(x=>"/"+x.id===h.path)).map(h=>[GAMES.find(x=>"/"+x.id===h.path).t, h.count]).sort((x,y)=>y[1]-x[1]);
    /* reto: de los que empiezan, cuántos llegan al final de cada juego; acierto por juego (el más difícil primero); si vuelven */
    const ini=Math.max(g("diario-empezado"),g("paso:1")), pasos=[1,2,3,4,5].map(i=>[`Terminan el ${i}.º juego`, g("paso:"+i), pc(g("paso:"+i),ini)]);
    const dif2=GAMES.map(x=>{ const si=g(`juego:${x.id}:si`), no=g(`juego:${x.id}:no`); return [x.t, si+no, pc(si,si+no)]; }).filter(x=>x[1]).sort((x,y)=>x[2]-y[2]);
    const pl=(t,l,none,sub)=>`<h3 class="ph">${t}</h3>${l.length?`<div class="plist">${l.map(([k,v,p])=>`<div><i style="width:${p}%"></i><span>${esc(k)}</span><b>${p} %<small>${sub(v)}</small></b></div>`).join("")}</div>`:`<p class="rule">${none}</p>`}`;
    const nue=g("jugador:nuevo"), rep=g("jugador:repite"), RA=[["0","Sin racha"],["1","1 día"],["2-6","2 a 6 días"],["7-29","7 a 29 días"],["30+","30 días o más"]].map(([k,t])=>[t,g("racha:"+k)]), rt=RA.reduce((x,y)=>x+y[1],0);
    const reto=(ini?pl("Dónde dejan el reto",pasos,"",v=>v):"")+pl("Acierto por juego del reto",dif2,"Aún no hay retos jugados.",v=>v+(v===1?" vez":" veces"))+(nue+rep?pl("¿Vuelven?",[["Repiten",rep,pc(rep,nue+rep)],["Primer reto",nue,pc(nue,nue+rep)]],"",v=>v)+pl("Racha al completar el reto",RA.map(([k,v])=>[k,v,pc(v,rt)]),"",v=>v):"");
    const err=hits.filter(h=>h.path.startsWith("fallo: ")).map(h=>[h.path.slice(7),h.count]).sort((x,y)=>y[1]-x[1]).slice(0,8);
    if(!box()) return;
    box().innerHTML=`<div class="dygrid pgrid">
      ${card(V,"Visitas",dif==null?"":dif===0?"Igual que antes":`${dif>0?"+":""}${dif} % que antes`)}
      ${card(g("diario-completado"),"Retos completados",`${pc(g("diario-completado"),g("diario-empezado"))} % de quien empieza`)}
      ${card(g("formidable"),"Hicieron un formidable",`${pc(g("formidable"),g("diario-completado"))} % de los completados`)}
      ${card(g("diario-compartido"),"Compartieron el reto",`${pc(g("diario-compartido"),g("diario-completado"))} % de los completados`)}
      ${card(g("sala-creada"),"Salas online",`${g("sala-unida")} se unieron`)}
      ${card(g("partida-online"),"Partidas online")}
      ${card(g("sobre-abierto"),"Abrieron sobres",`${g("album-completo")} álbumes completos`)}
      ${card(g("cafe"),"Pulsaron «Café»")}</div>
      <h3 class="ph">Visitas por ${n===1?"hora":"día"}</h3>
      ${V?`<div class="pbars" role="img" aria-label="Visitas por ${n===1?"hora":"día"}, máximo ${mx}">${bars.map(([k,v])=>`<i title="${k}: ${v}" style="height:${v?Math.max(4,v/mx*100):1}%"></i>`).join("")}</div><div class="pax"><span>${bars.length?bars[0][0]:""}</span><span>máx. ${mx}</span><span>${bars.length?bars[bars.length-1][0]:""}</span></div>`:`<p class="rule">Todavía no hay visitas en este periodo.</p>`}
      ${list("Juegos que eligen",games,"Todavía nadie ha elegido un juego suelto.")}${reto}<div id="pmore"><p class="rule">Cargando el resto…</p></div>`;
    let more="";
    if(V) for(const [k,t] of [["toprefs","De dónde vienen"],["campaigns","Campañas"],["locations","Países"],["systems","Dispositivos"],["languages","Idiomas"]]){
      const s=((await pGet(k,vis)).stats||[]).filter(x=>x.count).map(x=>[pName(k,x)||(k==="toprefs"?"Directo o desconocido":"Desconocido"),x.count]); if(k!=="campaigns"||s.length) more+=list(t,s); if(!box()) return; }
    const m=document.getElementById("pmore"); if(m) m.innerHTML=more+list("Fallos de la web",err,"Ninguno. Bien.");
  }catch(e){ const x=box(); if(!x) return; const k=e&&e.message==="clave";
    x.innerHTML=`<p class="rule">${k?"Clave incorrecta.":"No se han podido cargar los datos. Prueba otra vez en un momento; si usas un bloqueador de anuncios, puede estar parándolo."}</p>`; }
}
/* volver a abrir el mensaje de consentimiento de Google */
document.addEventListener("click",e=>{ if(!e.target.closest||!e.target.closest("[data-ckset]")) return;
  const no=()=>onlToast(L("Ahora mismo no hay nada que elegir: aún no se muestran anuncios personalizados.","There is nothing to choose right now: no personalised ads are being shown."));
  const f=window.googlefc; if(!f||typeof f.showRevocationMessage!=="function"){ no(); return; }
  try{ f.callbackQueue=f.callbackQueue||[]; f.callbackQueue.push(f.showRevocationMessage); }catch(x){ no(); } });
/* ---------- Páginas legales ---------- */
function legalPage(kind){
  const en=LANG==="en", who=esc(SITE.owner||SITE.name), mail=esc(SITE.email||""), dom=esc(SITE.domain||location.host), ads=!!SITE.adsClient, don=!!SITE.kofi, mailLi=mail?`<li>${en?"Contact":"Contacto"}: <a href="mailto:${mail}">${mail}</a></li>`:"";
  const T={
    legal: en ? ["Legal notice", `<p>${who} is an independent personal project.</p><ul><li>Website: ${dom}</li>${mailLi}</ul>
      <h3>Purpose</h3><p>${esc(SITE.name)} is an original, free and independent football trivia game.${adsOn()||don?` It is funded by ${[adsOn()&&"advertising",don&&"voluntary donations"].filter(Boolean).join(" and ")}.`:""}</p>
      <h3>Intellectual property</h3><p>The code, design and texts of this website belong to its owner. Player and club names are used only as factual information. This site has no relationship with any club, league, federation or player, and uses no crests, logos or photos.</p>
      <h3>Card album</h3><p>The album cards and packs are free and are earned only through the website itself. They cannot be bought, sold or exchanged for money and have no economic value. Players appear with invented names that parody real ones.</p>
      <h3>Data sources</h3><p>Figures and careers come from Wikipedia (CC BY-SA 4.0 licence) and Wikidata (CC0), reviewed and updated weekly.</p>
      <h3>Liability</h3><p>Data may contain errors. The owner is not responsible for decisions taken based on it, nor for the content of external sites linked from here.</p>`]
    : ["Aviso legal", `<p>${who} es un proyecto personal independiente.</p><ul><li>Web: ${dom}</li>${mailLi}</ul>
      <h3>Objeto</h3><p>${esc(SITE.name)} es un juego original, gratuito e independiente de preguntas de fútbol.${adsOn()||don?` Se financia con ${[adsOn()&&"publicidad",don&&"donaciones voluntarias"].filter(Boolean).join(" y ")}.`:""}</p>
      <h3>Propiedad intelectual</h3><p>El código, el diseño y los textos de esta web pertenecen a su titular. Los nombres de futbolistas y clubes se usan solo como datos informativos. Esta web no tiene relación con ningún club, liga, federación ni jugador, y no usa escudos, logotipos ni fotos.</p>
      <h3>Álbum de cartas</h3><p>Las cartas y los sobres del álbum son gratuitos y solo se consiguen en la propia web. No se pueden comprar, vender ni cambiar por dinero, y no tienen valor económico. Los jugadores aparecen con nombres inventados que parodian a los reales.</p>
      <h3>Fuentes de los datos</h3><p>Las cifras y trayectorias proceden de Wikipedia (licencia CC BY-SA 4.0) y Wikidata (CC0), revisadas y actualizadas cada semana.</p>
      <h3>Responsabilidad</h3><p>Los datos pueden contener errores. El titular no se hace responsable de decisiones tomadas a partir de ellos ni del contenido de webs externas enlazadas.</p>`],
    privacidad: en ? ["Privacy policy", `<p><b>Controller:</b> ${who}${mail?` (${mail})`:""}.</p>
      <h3>What we store</h3><p>This website has no user accounts and does not ask for your personal data. Your progress, streaks, settings and language are saved only on your device (local storage) and are never sent to us.</p>
      <h3>Online games</h3><p>To play online, the nickname you type and your moves are sent, encrypted with the room code, through public messaging servers (EMQX, HiveMQ, Eclipse Mosquitto). Only people with the code can read them, and we keep nothing.</p>
      ${SITE.goat?`<h3>Visitor statistics</h3><p>We count visits with GoatCounter to know what is used and what fails: which screens are opened, which website people come from, country, language, browser and actions such as completing the daily challenge, whether each game was solved, and whether it is your first challenge or you have a streak (only in groups, such as "2 to 6 days"). It uses no cookies, does not store your IP address and cannot tell who you are.</p>`:""}
      <h3>Hosting</h3><p>The hosting provider may record technical data such as your IP address to serve the site and protect it from attacks.</p>
      ${ads?`<h3>Advertising</h3><p>We show ads through Google AdSense. With your consent, Google may use cookies or identifiers to personalise ads; without it, ads are not personalised. You can change your choice at any time from the consent message. More information: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses data</a>.</p>`:""}
      ${don?`<h3>Donations</h3><p>Donations are handled by Ko-fi and its payment providers under their own policies; we only receive what they show to creators.</p>`:""}
      ${mail?`<h3>If you email us</h3><p>We use your address and message only to reply and fix the problem, and delete them when they are no longer needed.</p>`:""}
      <h3>Your rights</h3><p>${mail?`You can request access, rectification or deletion of any data at ${mail}, and complain`:"You can delete everything from your browser settings, and complain"} to the Spanish Data Protection Agency (aepd.es).</p>`]
    : ["Política de privacidad", `<p><b>Responsable:</b> ${who}${mail?` (${mail})`:""}.</p>
      <h3>Qué guardamos</h3><p>Esta web no tiene cuentas de usuario ni te pide datos personales. Tu progreso, rachas, ajustes e idioma se guardan solo en tu dispositivo (almacenamiento local) y nunca se nos envían.</p>
      <h3>Juego online</h3><p>Para jugar online, el apodo que escribes y tus jugadas se envían cifrados con el código de sala a través de servidores públicos de mensajería (EMQX, HiveMQ, Eclipse Mosquitto). Solo quien tiene el código puede leerlos, y nosotros no guardamos nada.</p>
      ${SITE.goat?`<h3>Estadísticas de visitas</h3><p>Contamos las visitas con GoatCounter para saber qué se usa y qué falla: qué pantallas se abren, desde qué web se llega, el país, el idioma, el navegador y acciones como completar el reto, si aciertas cada juego y si es tu primer reto o llevas racha (solo por grupos, como «2 a 6 días»). No usa cookies, no guarda tu dirección IP y no permite saber quién eres.</p>`:""}
      <h3>Alojamiento</h3><p>El proveedor de alojamiento puede registrar datos técnicos como tu dirección IP para servir la web y protegerla de ataques.</p>
      ${ads?`<h3>Publicidad</h3><p>Mostramos anuncios mediante Google AdSense. Con tu consentimiento, Google puede usar cookies o identificadores para personalizar los anuncios; sin él, los anuncios no se personalizan. Puedes cambiar tu elección cuando quieras desde el mensaje de consentimiento. Más información: <a href="https://policies.google.com/technologies/partner-sites?hl=es" target="_blank" rel="noopener">cómo usa Google los datos</a>.</p>`:""}
      ${don?`<h3>Donaciones</h3><p>Las donaciones las gestionan Ko-fi y sus proveedores de pago con sus propias políticas; solo recibimos lo que muestran a los creadores.</p>`:""}
      ${mail?`<h3>Si nos escribes</h3><p>Usamos tu correo y tu mensaje solo para contestarte y arreglar el problema, y los borramos cuando ya no hacen falta.</p>`:""}
      <h3>Tus derechos</h3><p>${mail?`Puedes pedir acceso, rectificación o supresión de tus datos en ${mail}, y reclamar`:"Puedes borrarlo todo desde los ajustes de tu navegador, y reclamar"} ante la Agencia Española de Protección de Datos (aepd.es).</p>`],
    cookies: en ? ["Cookie policy", `<h3>Our own storage</h3><p>We use your browser's local storage only for things you ask for: progress, streaks, dark mode and language. This is technically necessary and needs no consent.</p>
      ${ads?`<h3>Advertising cookies</h3><p>Google AdSense may set cookies to show, measure and, with your consent, personalise ads. Before any of them are used, a consent message managed by Google (a certified consent platform) lets you accept, reject or choose.</p>
      <h3>How to change your choice</h3><p>At any time, with the “Change my choice” button in this section of the website, or by deleting this site's data from your browser settings.</p>${adsOn()?`<p><button type="button" class="btn ghost" data-ckset>Change my choice</button></p>`:""}`:`<p>This site uses no advertising or tracking cookies.</p>`}`]
    : ["Política de cookies", `<h3>Almacenamiento propio</h3><p>Usamos el almacenamiento local del navegador solo para lo que tú pides: progreso, rachas, modo noche e idioma. Es técnicamente necesario y no requiere consentimiento.</p>
      ${ads?`<h3>Cookies de publicidad</h3><p>Google AdSense puede usar cookies para mostrar, medir y, si lo aceptas, personalizar anuncios. Antes de usarlas, un mensaje de consentimiento gestionado por Google (plataforma de consentimiento certificada) te deja aceptar, rechazar o elegir.</p>
      <h3>Cómo cambiar tu elección</h3><p>Cuando quieras, con el botón «Cambiar mi elección» de esta sección en la web, o borrando los datos de esta web desde los ajustes de tu navegador.</p>${adsOn()?`<p><button type="button" class="btn ghost" data-ckset>Cambiar mi elección</button></p>`:""}`:`<p>Esta web no usa cookies de publicidad ni de seguimiento.</p>`}`]
  }[kind];
  app.innerHTML = top(T[0], "") + `<article class="legal" data-noi18n>${T[1]}</article>${siteFoot()}`;
  bindBack();
}
/* ---------- Reto diario: 5 minijuegos iguales para todos cada día ---------- */
const DAILY_POOL = ["conexion","compatriota","mote","trayectoria","companeros","oculto","pistas","impostor","colores","comparador","top5","exacto"];
const DAILY_POOL2 = DAILY_POOL.concat(["cuadricula","mm","reto-1000"]), DAILY_POOL2_FROM = "2026-12-10";
const DAILY_POOL3 = DAILY_POOL2.concat(["minigol"]), DAILY_POOL3_FROM = "2026-12-24";
const DAILY_START = "2026-12-02";   // primer reto diario (los días anteriores no existían)
const DAILY_KEEP = 3; // aciertos mínimos para mantener la racha
const madridDate = (d=new Date()) => new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid"}).format(d);
const dayShift = (ds, n) => madridDate(new Date(Date.parse(ds+"T12:00:00Z")+n*864e5));
const dayNum = ds => Math.round((Date.parse(ds+"T12:00:00Z")-Date.parse(DAILY_START+"T12:00:00Z"))/864e5)+1;
const strHash = str => { let h=2166136261; for(const ch of str){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; };
const DAILY_REV = {"2026-12-15":3}; /* si se rehace el reto de un día, sube aquí su número */
const makeDay = d => { const r=mulberry(strHash("ffut-dia-"+d)), pool=(d>=DAILY_POOL3_FROM?DAILY_POOL3:d>=DAILY_POOL2_FROM?DAILY_POOL2:DAILY_POOL).slice();
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
  return {date:d, order:pool.slice(0,5), r:0, res:[], playing:false, done:false, rev:DAILY_REV[d]||1}; };
let DAILY = store.get("daily", null), ARC = store.get("daily-arc", null), DTAB = "hoy", DLAST = null;
if(DAILY && (DAILY.rev||1)!==(DAILY_REV[DAILY.date]||1)){ try{
  const st=store.get("daily-streak", null), score=(DAILY.res||[]).filter(Boolean).length;
  if(DAILY.done && st && st.last===DAILY.date){ const prev = score>=DAILY_KEEP ? Math.max(0,(st.n||0)-1) : (st.lost||0);
    st.n=prev; st.lost=0; st.last = prev>0 ? dayShift(DAILY.date,-1) : null; store.set("daily-streak", st); }
  const h=store.get("daily-hist", {}); delete h[DAILY.date]; store.set("daily-hist", h);
  DAILY=null; store.set("daily", null);
}catch(e){ DAILY=null; } }
/* reparación: un fallo ya corregido podía apuntar más resultados que minijuegos (valen los primeros) */
for(const S of [DAILY, ARC]) if(S && Array.isArray(S.res) && Array.isArray(S.order) && S.res.length>S.order.length){ S.res=S.res.slice(0,S.order.length); S.r=Math.min(S.r,S.order.length);
  if(S.done) try{ S.ph=null; const h=store.get("daily-hist",{}); h[S.date]=S.res.filter(Boolean).length; store.set("daily-hist",h); const a=store.get("daily-arcres",{}); if(a[S.date]){ a[S.date]=S.res; store.set("daily-arcres",a); } }catch(e){} store.set("daily",DAILY); store.set("daily-arc",ARC); }
const saveDaily = () => { store.set("daily", DAILY); store.set("daily-arc", ARC); };
const dailyToday = () => { const d=madridDate(); if(!DAILY||DAILY.date!==d){ DAILY=makeDay(d); saveDaily(); } return DAILY; };
const curSess = () => (ARC && ARC.playing && !ARC.done) ? ARC : DAILY;
const dailyOnFor = h => { const S=curSess(); return !!(S && S.playing && !S.done && h===S.order[S.r] && (S!==DAILY || S.date===madridDate())); };
const enReto = () => { const S=curSess(); return !!(S && S.playing && !S.done && app.dataset.game===S.order[S.r]); };   /* hay un minijuego del reto a medias en pantalla */
/* si se sale de un minijuego ya resuelto sin pulsar «Siguiente», ese minijuego queda hecho: no se puede repetir */
const alDia = h => {
  for(const S of [DAILY, ARC]){ if(!S || S.done || !S.res || S.res.length<=S.r) continue;
    const prev=S.order[S.r]; S.playing=false; S.r=S.res.length;
    if(S.r>=S.order.length && (S===ARC || S.date===madridDate())){ dailyFinish(S); return true; }
    saveDaily(); if(h===prev){ history.replaceState(null,"","#diario"); route(); return true; } }
  if(typeof MIX!=="undefined" && mixOn() && MIX.res && MIX.res.length>MIX.r && MIX.r<MIX.rounds){ const prev=mixHash(mixCur()); MIX.playing=false; MIX.r=MIX.res.length; saveMix();
    if(MIX.r>=MIX.rounds){ location.hash="mezcla-fin"; return true; } if(h===prev){ history.replaceState(null,"","#mezcla"); route(); return true; } }
  if(partyOn() && !PARTY.playing && PARTY.players[0] && (PARTY.players[0].h||[]).length>PARTY.r && PARTY.r<PARTY.rounds){ clearInterval(window.LNX); const prev=PARTY.order[PARTY.r]; PARTY.r=PARTY.players[0].h.length; saveParty();
    if(PARTY.r>=PARTY.rounds){ location.hash="fiesta-fin"; return true; } if(h===prev){ history.replaceState(null,"","#fiesta-turno"); route(); return true; } }
  return false; };
/* salir con un minijuego a medias: se pregunta y la partida sigue intacta debajo */
const retoSalir = dest => askSheet(L("¿Salir del reto? Este minijuego contará como fallado.","Leave the challenge? This minigame will count as failed."), L("Salir","Leave"), () => {
  const S=curSess(); if(!enReto()) return; if(S===DAILY){ stat("paso:"+(S.r+1)); stat("juego:"+S.order[S.r]+":no"); }
  S.playing=false; S.res.push(false); S.r=S.res.length; sheetOff();
  if(S.r>=S.order.length) dailyFinish(S); else { saveDaily(); location.hash=dest; } }, "liar");
const dailySeed = () => { const S=curSess(); return strHash(`ffut-dia-${S.date}-${S.r}-${S.order[S.r]}`); };
const emojiOf = res => res.map(x=>x?"🟩":"🟥").join("");
const dailyHist = () => store.get("daily-hist", {});
const dailyStreak = () => store.get("daily-streak", {last:null, n:0, best:0});
const dailyStreakNow = () => { const s=dailyStreak(), t=madridDate(); return (s.last===t||s.last===dayShift(t,-1)) ? s.n : 0; };
function dailyGo(S){
  if(partyOn()&&PARTY.playing){ PARTY.playing=false; saveParty(); }
  if(typeof MIX!=="undefined"&&MIX&&MIX.playing){ MIX.playing=false; saveMix(); }
  if(S===DAILY && ARC) ARC.playing=false;
  if(S!==DAILY && DAILY) DAILY.playing=false;
  if(S===DAILY && !S.r) stat("diario-empezado");
  S.playing=true; saveDaily(); const h=S.order[S.r];
  if(location.hash.slice(1)===h) route(); else location.hash=h;
}
function dailyFinish(S){
  const score=S.res.filter(Boolean).length, h=dailyHist();
  if(S===DAILY){ stat("diario-completado"); if(score===5) stat("formidable"); const st=dailyStreak();
    if(st.last!==S.date){ const prevN=(st.last===dayShift(S.date,-1)&&st.n>0)?st.n:0; st.n = score>=DAILY_KEEP ? (prevN ? prevN+1 : 1) : 0; st.lost = score>=DAILY_KEEP ? 0 : prevN; st.best=Math.max(st.best||0, st.n); st.last=S.date; store.set("daily-streak", st);
      stat(Object.keys(h).length?"jugador:repite":"jugador:nuevo"); stat("racha:"+(!st.n?"0":st.n===1?"1":st.n<7?"2-6":st.n<30?"7-29":"30+")); }
    if(h[S.date]==null){ h[S.date]=score; store.set("daily-hist", h); }
    if(typeof albOnDaily==="function") try{ albOnDaily(S.date); }catch(e){}
    DTAB="hoy";
  } else {
    if(h[S.date]==null){ h[S.date]=score; store.set("daily-hist", h); const a=store.get("daily-arcres",{}); a[S.date]=S.res; store.set("daily-arcres", a); }
    DTAB="arc"; DLAST={date:S.date, res:S.res.slice()};
  }
  if(S===DAILY && S.ph==null) S.ph=dyPhrase(S); /* la misma frase en pantalla y al compartir */
  S.done=true; S.playing=false; saveDaily();
  if(location.hash.slice(1)==="diario") route(); else location.hash="diario";
}
const dailyResult = (id, win) => {
  const S=curSess(); if(!dailyOnFor(location.hash.slice(1)) || id!==S.order[S.r]) return false;
  if(S===DAILY){ stat("paso:"+(S.r+1)); stat("juego:"+S.order[S.r]+(win?":si":":no")); }
  S.playing=false; S.res.push(!!win); saveDaily();
  const last=S.r>=S.order.length-1, tag=S===DAILY?L("Reto diario","Daily challenge"):`#${dayNum(S.date)}`;
  const ronda=S.r;
  setTimeout(()=>{ if(S.r!==ronda||S.done) return; showSheet(win?"ok":"bad", `<span class="sh-ic">${win?"✓":"✕"}</span><div class="sh-tx"><b>${win?"¡Superado!":"Fallado"}</b><small>${tag} ${S.r+1}/${S.order.length} · ${emojiOf(S.res)}</small></div><button class="btn" id="shgo">${last?"Ver resultado":"Siguiente"}</button>`);
    document.getElementById("shgo").onclick=()=>{ sheetOff(); if(S.done) return; S.r=S.res.length; if(S.r>=S.order.length) dailyFinish(S); else { saveDaily(); dailyGo(S); } }; }, 600);
  return true;
};
const untilMidnight = () => { const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(new Date()).split(":").map(Number);
  const left=86400-(p[0]*3600+p[1]*60+p[2]), hh=Math.floor(left/3600), mm=Math.floor(left%3600/60), ss=left%60; return `${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")}`; };
const dailyShareText = () => `Formidable.fut · ${L("Reto diario","Daily challenge")} #${dayNum(DAILY.date)}\n${emojiOf(DAILY.res)} ${DAILY.res.filter(Boolean).length}/${DAILY.order.length}${(()=>{ const n=dailyStreakNow(); return `\n🔥 ${L(`Racha de ${n} ${n===1?"día":"días"}`,`${n}-day streak`)}`; })()}\n${location.origin}${location.pathname}`;
/* imagen para compartir el resultado del diario (1080×1350, se dibuja en el móvil) */
const DY_PHRASES = {
  4:["{g} me ha hecho la cobra.","Al palo en {g}, por poco.","{g}, anulado por el VAR.","Casi pleno. {g}, mañana.","Todo perfecto menos {g}.","{g} se me ha atragantado.","Fuera de juego en {g} por un pelo.","Me ha faltado {g} para el pleno.","Póker, pero {g} se resiste.","Ha faltado {g} para la foto perfecta.","Al larguero en {g}. Mañana entra.","{g} me ha pillado a contrapié.","{g} me ha amargado la fiesta.","Una mancha en {g} y adiós al pleno.","Matrícula de honor… salvo en {g}.","{g} ha sido mi talón de Aquiles.","Rozando la perfección. Culpa de {g}.","{g} me ha dejado sin vuelta de honor.","Cuatro de cinco. {g} me debe una.","Fallo en {g} en el último minuto."],
  3:["Victoria sufrida, pero victoria.","Tres puntos y a casa.","Partido de barro, pero cuenta.","Se gana como se puede.","Sin brillo, pero con los tres puntos.","Aprobado raspado, que cuenta igual.","Gol en el descuento y a casa.","Lo justo para seguir vivo.","Ganar sin jugar bien también es de grandes.","Con lo puesto, pero dentro.","Sufriendo, como a la afición le gusta.","El resultado es lo que cuenta.","Hoy tocaba competir, no brillar.","Tres de cinco y la racha intacta.","Ni para Europa, ni para el descenso."],
  2:["Empate con sabor a poco.","Hoy tocaba rotaciones.","Ni frío ni calor.","Hoy el balón no quería entrar.","Mal día en la oficina.","Se me ha hecho largo el partido.","A medio gas.","Jugamos como nunca, perdimos como siempre.","Hoy me ha faltado pegada.","Buenas sensaciones, mal resultado.","El árbitro no estaba de mi lado.","Hoy he jugado con el freno de mano.","Dos goles y a esperar el milagro.","Partido de trámite.","Hoy ha faltado el último pase.","Dos de cinco. Toca vídeo y autocrítica.","Me he quedado en tierra de nadie.","Más posesión que ocasiones."],
  1:["Hoy me quedo en el banquillo.","El gol del honor y gracias.","Me han pintado la cara.","Hoy he jugado en chanclas.","Mejor no ver el resumen.","Partido para olvidar.","El míster me cambia en el descanso.","Al menos he marcado uno.","Hoy ha sido un partido de pretemporada.","Me han pasado por encima.","El de hoy lo borro del currículum.","Uno de cinco. Habrá que hablar con el míster.","Lo mejor del partido ha sido el himno.","He tocado un balón y gracias.","Me han hecho un rondo.","Esto no sale ni en el resumen.","Hoy se me ha olvidado jugar.","Silbidos de la grada y para casa."],
  0:["Goleada en contra. Mañana más.","Hoy ni el utillero.","Me voy a la ducha antes de tiempo.","Hoy ni he salido del vestuario.","Me he quedado en el autobús.","Cero. Ni un córner a favor.","Esto lo arreglamos mañana.","Me he equivocado de estadio.","Hoy he venido a ver el partido.","Mañana pido el traspaso.","Hoy he jugado con los ojos cerrados.","Lo importante es participar.","Me he dejado las botas en casa.","Ni con el VAR a favor.","Hoy era día de descanso, ¿no?"]};
const DY_PHRASES_EN = {
  4:["The {g} gave me the slip.","Hit the post on the {g}.","VAR ruled out my {g}.","So close. I'll get the {g} tomorrow.","Perfect apart from the {g}.","Choked on the {g}.","Offside by a hair on the {g}.","The {g} cost me the perfect score.","Four-goal haul, but the {g} held out.","The {g} photobombed my perfect day.","Crossbar on the {g}. Tomorrow it goes in.","The {g} wrong-footed me.","The {g} spoiled the party.","One slip on the {g} and no perfect score.","Top marks… except the {g}.","The {g} was my Achilles' heel.","So close to perfect. Blame the {g}.","The {g} cost me the lap of honour.","Four of five. The {g} owes me one.","Last-minute miss on the {g}."],
  3:["Ugly win, but a win.","Three points and home.","Muddy game, still counts.","You win however you can.","No shine, but three points.","Scraped through. Still counts.","Late winner and off home.","Just enough to stay alive.","Winning ugly is what big teams do.","Barely, but we're through.","Suffering, just how the fans like it.","The result is all that matters.","A day to compete, not to shine.","Three of five, streak intact.","Mid-table: no Europe, no relegation."],
  2:["A draw that feels like a loss.","Rotation day.","Neither here nor there.","The ball wouldn't go in today.","Bad day at the office.","That match felt long.","Running at half speed.","Played better than ever, lost as usual.","Lacked a cutting edge today.","Good feelings, bad result.","The ref wasn't on my side.","Played with the handbrake on.","Two goals and hoping for a miracle.","Just going through the motions.","Missing the final pass today.","Two of five. Time for video analysis.","Stuck in no man's land.","More possession than chances."],
  1:["Stuck on the bench today.","One consolation goal and that's it.","They ran rings round me.","Played in flip-flops today.","Better skip the highlights.","One to forget.","Subbed off at half-time.","At least I scored one.","Felt like a pre-season friendly.","They ran right over me.","Deleting today from my CV.","One of five. Time to talk to the manager.","The anthem was the highlight.","Touched the ball once, and that's it.","I was piggy in the middle all day.","Won't even make the highlights.","Forgot how to play today.","Booed off by my own fans."],
  0:["Thrashed. Tomorrow's another day.","Even the kit man did better.","Early bath for me.","Never left the dressing room.","Stayed on the team bus.","Zero. Not even a corner.","We'll sort this out tomorrow.","Went to the wrong stadium.","Came to watch the game today.","Asking for a transfer tomorrow.","Played with my eyes closed today.","It's the taking part that counts.","Left my boots at home.","Not even with VAR on my side.","Today was a rest day, right?"]};
const dyPhrase = S => { if(S.ph!=null) return S.ph; const ok=S.res.filter(Boolean).length; if(ok>=5) return ""; const set=(LANG==="en"?DY_PHRASES_EN:DY_PHRASES)[ok], k=Math.floor(Math.random()*set.length);
  const miss=S.order.find((m,i)=>!S.res[i]), g=(GAMES.find(x=>x.id===miss)||{}).t||"";
  return set[k].replace("{g}", g); };
const svgImg = (svg) => new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej; im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); });
const BALL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="b"><circle cx="50" cy="50" r="50"/></clipPath><circle cx="50" cy="50" r="50" fill="#e2a704"/><g clip-path="url(#b)"><g transform="translate(50 50) scale(1.16) translate(-50 -50)" stroke="#db9d00" stroke-width="4.5" stroke-linejoin="round"><polygon points="34.00,44.80 40.11,63.61 59.89,63.61 66.00,44.80 50.00,33.18" fill="#db9d00"/><polygon points="30.23,77.22 14.23,72.02 14.23,82.41 30.23,94.04 40.11,90.82" fill="#db9d00"/><polygon points="18.01,22.78 8.12,26.00 2.01,44.80 8.12,53.21 18.01,39.60" fill="#db9d00"/><polygon points="85.77,72.02 69.77,77.22 59.89,90.82 69.77,94.04 85.77,82.41" fill="#db9d00"/><polygon points="50.00,16.36 66.00,11.16 59.89,2.75 40.11,2.75 34.00,11.16" fill="#db9d00"/><polygon points="91.88,26.00 81.99,22.78 81.99,39.60 91.88,53.21 97.99,44.80" fill="#db9d00"/><path d="M50 16.36V33.18M66 44.8L82 39.6M59.9 63.6L69.8 77.2M40.1 63.6L30.2 77.2M34 44.8L18 39.6M82 22.8V39.6M85.8 72L91.9 53.2M59.9 90.8H40.1M14.2 72L8.1 53.2M18 22.8L34 11.2M66 11.2L82 22.8" fill="none"/></g></g></svg>';
const BALL_OSC = BALL_SVG.replace(/#e2a704/g,"#5a3d0c").replace(/#db9d00/g,"#2a1a03");   /* punto del logo sobre oro */
/* fondo de las imágenes en modo Oro: la misma chapa de oro que la web (si no carga, un degradado) */
async function oroFondo(x, W, H){ const g0=x.createRadialGradient(W/2,-H*.1,0,W/2,-H*.1,H*3); g0.addColorStop(0,"#fdf0c2"); g0.addColorStop(.3,"#f0cf73"); g0.addColorStop(.62,"#dcae4a"); g0.addColorStop(1,"#b98a2e"); x.fillStyle=g0; x.fillRect(0,0,W,H);
  try{ const im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src="oro.webp"; }); const s=Math.max(W/im.width,H/im.height), w=W/s, h=H/s; x.drawImage(im,(im.width-w)/2,0,w,h,0,0,W,H); }catch(e){} }
const webAddr = () => SITE.domain || (location.host+location.pathname).replace(/\/(index\.html)?$/,"");
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
async function dailyImage(S, stOv, stTop=true, lostOv, oroOv){
  /* formato de la vista previa aprobada (tarjeta ancha ~2:1), escala ×2 */
  try{ await Promise.all(['400 60px "Anton"','600 60px "Inter"','400 60px "Inter"','800 60px "Inter"'].map(f=>document.fonts.load(f))); }catch(e){}
  const k=2, W=728*k, H=(stTop?316:396)*k, dy=stTop?12*k:0, P=26*k, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  const ok=S.res.filter(Boolean).length, n=S.order.length, perfect=ok===n, gold="#d9a83a";
  const oro = oroOv!=null ? oroOv : (document.documentElement.dataset.theme==="oro" && goldOK());
  const T = oro ? {tx:"#2a1a03", mu:"#6b4c12", dim:"#9a7630", ph:"#4a3208", fut:"#6b4c12", on:"#7a4a00", sq:"#6b480f", sqi:"#fbe6a6", big:"#5a3a06"} : {tx:"#f3efe6", mu:"#a59f93", dim:"#6b665e", ph:"#d6d0c4", fut:"#a59f93", on:"#e2a704", sq:gold, sqi:"#3a2604", big:"#e9c46a"};
  if(oro) await oroFondo(x,W,H); else { x.fillStyle="#111214"; x.fillRect(0,0,W,H); }
  const failed=ok<DAILY_KEEP;
  if(oro){ x.strokeStyle="rgba(74,48,6,.28)"; x.lineWidth=1.5*k; x.beginPath(); x.roundRect(9*k,9*k,W-18*k,H-18*k,17*k); x.stroke(); }
  else if(perfect){ x.strokeStyle=gold; x.lineWidth=2*k; x.beginPath(); x.roundRect(k,k,W-2*k,H-2*k,22*k); x.stroke(); }
  x.textBaseline="alphabetic";
  /* logo: FORMIDABLE con el balón como punto, y «fut» pequeño */
  x.textAlign="left"; x.font=`400 ${26*k}px "Anton"`; x.fillStyle=T.tx;
  const lw=x.measureText("FORMIDABLE").width, by=54*k; x.fillText("FORMIDABLE",P,by);
  const bs=Math.round(26*k*.24); try{ const ball=await svgImg(oro?BALL_OSC:BALL_SVG); x.drawImage(ball,P+lw+2*k,by-bs,bs,bs); }catch(e){ x.fillStyle=oro?"#2a1a03":gold; x.beginPath(); x.arc(P+lw+2*k+bs/2,by-bs/2,bs/2,0,7); x.fill(); }
  x.fillStyle=T.fut; x.font=`400 ${14*k}px "Anton"`; x.fillText("FUT",P+lw+bs+5*k,by);
  x.fillStyle=T.mu; x.font=`400 ${19*k}px "Inter"`; x.textAlign="right"; x.fillText(`#${dayNum(S.date)} · ${fmtDay(S.date)}`,W-P,by);
  /* cuadrados */
  const sz=60*k, gap=10*k, tw=n*sz+(n-1)*gap, x0=(W-tw)/2, y0=82*k+dy;
  for(let i=0;i<n;i++){ const g=GAMES.find(z=>z.id===S.order[i]), c=perfect?T.sq:S.res[i]?"#3f9e5f":"#c9483a", ic=perfect?T.sqi:S.res[i]?"#e4f6ea":"#fde4de";
    const px=x0+i*(sz+gap); x.fillStyle=c; x.beginPath(); x.roundRect(px,y0,sz,sz,10*k); x.fill();
    const isz=Math.round(sz*.55);
    if(g&&ICONS[g.ic]){ try{ const im=await svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${isz}" height="${isz}"><style>.a{fill:${ic}}</style><g fill="none" stroke="${ic}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" color="${ic}">${ICONS[g.ic].replace(/currentColor/g,ic)}</g></svg>`); x.drawImage(im,px+(sz-isz)/2,y0+(sz-isz)/2,isz,isz); }catch(e){} } }
  /* resultado y frase */
  x.textAlign="center";
  if(perfect){ x.fillStyle=T.big; x.font=`600 ${39*k}px "Inter"`; if("letterSpacing" in x) x.letterSpacing=`${1.6*k}px`; x.fillText(L("¡FORMIDABLE!","FORMIDABLE!"),W/2,199*k+dy); if("letterSpacing" in x) x.letterSpacing="0px";
    x.fillStyle=T.mu; x.font=`400 ${23*k}px "Inter"`; x.fillText(`${ok}/${n}`,W/2,239*k+dy); }
  else { x.fillStyle=T.tx; x.font=`600 ${40*k}px "Inter"`; x.fillText(`${ok}/${n}`,W/2,207*k+dy);
    x.fillStyle=T.ph; x.font=`italic 400 ${19*k}px "Inter"`; x.fillText(dyPhrase(S),W/2,243*k+dy); }
  /* racha: llama + número (abajo, o arriba bajo la fecha) */
  const isD=stOv!=null||S===DAILY, st=stOv!=null?stOv:S===DAILY?dailyStreakNow():0;
  const fl=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64"><path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.621 -2.333 5.588c0 3.704 3.134 6.706 7 6.706s7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const drawSt=async(cx,cy,fs,ns,align)=>{ const on=st>=3, col=on?T.on:T.dim, txt=String(st);   /* la llama se enciende al 3er día seguido */
    x.font=`600 ${ns}px "Inter"`; const nw=x.measureText(txt).width, tot=fs+6*k+nw; let sx=align==="right"?cx-tot:cx-tot/2;
    try{ const f=await svgImg(fl(col)); x.drawImage(f,sx,cy-fs*.62,fs,fs); }catch(e){}
    x.textAlign="left"; x.fillStyle=on?T.tx:st>0?T.mu:T.dim; x.fillText(txt,sx+fs+6*k,cy+ns*.32); };
  /* racha perdida (de más de 3 días) */
  const lost=lostOv!=null?lostOv:(S===DAILY&&failed?(dailyStreak().lost||0):0);
  if(isD && stTop && st===0 && lost>3){ const cy=54*k-26*k*.32, fs=20*k;
    const txt=LANG==="en"?`${lost}-day streak broken`:`Racha de ${lost} rota`;
    x.font=`500 ${17*k}px "Inter"`; const tw2=x.measureText(txt).width, tot=fs+7*k+tw2; let sx=W/2-tot/2;
    try{ const f=await svgImg(fl("#e0574a")); x.drawImage(f,sx,cy-fs*.62,fs,fs); }catch(e){}
    x.textAlign="left"; x.fillStyle="#e8877b"; x.fillText(txt,sx+fs+7*k,cy+6*k); }
  else if(isD && stTop && !(st===0 && lost>3)){ await drawSt(W/2, 54*k-26*k*.32, 24*k, 24*k, "center"); }
  else if(isD){ x.strokeStyle="#2c2d31"; x.lineWidth=1*k; x.beginPath(); x.moveTo(P,262*k); x.lineTo(W-P,262*k); x.stroke(); await drawSt(W/2, 312*k, 30*k, 33*k, "center"); }
  /* dirección de la web: en iPhone hay apps que solo envían la foto y descartan el texto con el enlace */
  x.textAlign="center"; x.fillStyle=T.mu; x.font=`500 ${15*k}px "Inter"`; x.fillText(webAddr(),W/2,H-(stTop?24:20)*k);
  return new Promise(r=>cv.toBlob(r,"image/png"));
}
window.dailyImage = dailyImage;
const fmtDay = ds => new Intl.DateTimeFormat(LANG==="en"?"en-GB":"es-ES",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(ds+"T12:00:00Z"));
const FLAME = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.621 -2.333 5.588c0 3.704 3.134 6.706 7 6.706s7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235"/></svg>';
const fmdDay = ds => new Intl.DateTimeFormat(LANG==="en"?"en-GB":"es-ES",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(ds+"T12:00:00Z")).replace(" de "," ").replace(/ de /," ");
function dailyTabHoy(){
  const ok=DAILY.res.filter(Boolean).length, n=DAILY.order.length, perf=DAILY.done&&ok>=n;
  if(DAILY.done && DAILY.ph==null){ DAILY.ph=dyPhrase(DAILY); saveDaily(); }
  const list=DAILY.order.map((id,k)=>{ const g=GAMES.find(x=>x.id===id), r=DAILY.res[k], now=k===DAILY.r&&!DAILY.done;
    return `<li class="${r===true?"ok":r===false?"ko":now?"now":""}"><svg class="gwm" viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]||""}</svg><span class="m">${k+1}</span><span class="n">${esc(g.t)}</span><b>${r===true?"✓":r===false?"✕":now?ARRW:""}</b></li>`; }).join("");
  const sq=DAILY.order.map((id,k)=>{ const g=GAMES.find(x=>x.id===id); return `<span class="${DAILY.res[k]?"ok":"ko"}" style="--d:${k*90}ms"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]||""}</svg></span>`; }).join("");
  const stN=dailyStreakNow(), lost=DAILY.done&&ok<DAILY_KEEP&&stN===0?(dailyStreak().lost||0):0;
  const res = !DAILY.done ? `<p class="rule">Cinco minijuegos, los mismos para todo el mundo. Un intento al día. Con 3 aciertos o más mantienes la racha.</p>`
    : `<div class="dyact"><button class="btn start dyshb" id="dyshare"><svg class="lnk" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>Compartir resultado</button>${SITE.kofi?`<a class="dykf" href="https://ko-fi.com/${encodeURIComponent(SITE.kofi)}" target="_blank" rel="noopener" aria-label="Invítame a un café en Ko-fi"><span aria-hidden="true">☕</span></a>`:`<button type="button" class="dykf" data-kofi-soon aria-label="Invítame a un café (muy pronto)"><span aria-hidden="true">☕</span></button>`}</div><div class="dyres${perf?" perf":""}"><div class="dyhd"><span class="dylogo">FORMIDABLE<i class="fball"></i><small>FUT</small></span><span class="dyk">#${dayNum(DAILY.date)} · ${fmdDay(DAILY.date)}</span></div><div class="dysq">${sq}</div>${perf
      ? `<h2 class="dyform"><span>¡FORMIDABLE!</span></h2><p class="dysc">${ok}/${n}</p>`
      : `<p class="dysc big">${ok}/${n}</p><p class="dyph">${esc(DAILY.ph||"")}</p>`}</div>`;
  return `${res}
    <div class="dystats"><div class="dyrk${stN>=3?" on":""}${lost>3?" lost":""}"><b>${FLAME}${stN}</b><small>${lost>3?(LANG==="en"?`${lost}-day streak broken`:`Racha de ${lost} rota`):"Racha"}</small></div><div><b>${dailyStreak().best||0}</b><small>Mejor racha</small></div><div><b id="dycd">${untilMidnight()}</b><small>Siguiente reto</small></div></div>
    <ol class="rank dylist">${list}</ol>
    ${DAILY.done?"":`<div class="row" style="margin-top:16px"><button class="btn start" id="dygo">${DAILY.r>0?`Continuar · ${DAILY.r+1}/${DAILY.order.length}`:"Empezar reto"} ${ARRW}</button></div>`}`;
}
function dailyTabArc(){
  const h=dailyHist(), today=madridDate(), days=[]; for(let d=dayShift(today,-1); d>=DAILY_START && days.length<90; d=dayShift(d,-1)) days.push(d);
  const pend = ARC && !ARC.done && ARC.r>0 ? `<a class="mp cont" href="javascript:void 0" id="arccont"><span class="mp-ic">${ARRW}</span><span><b>Continuar reto #${dayNum(ARC.date)}</b><small>${ARC.r+1}/${ARC.order.length} · ${fmtDay(ARC.date)}</small></span></a>` : "";
  const last = DLAST ? `<div class="podium dyarc"><p class="t-k">Reto #${dayNum(DLAST.date)} · ${fmtDay(DLAST.date)}</p><h2 class="fit"><span class="fit-in">${DLAST.res.filter(Boolean).length} de ${DLAST.res.length}</span></h2><p class="dyem">${emojiOf(DLAST.res)}</p></div>` : "";
  if(!days.length) return `${last}<p class="rule">Todavía no hay retos anteriores. Vuelve mañana.</p>`;
  return `${last}${pend}<p class="rule">Juega los retos que te perdiste. Cuentan para tus estadísticas la primera vez, pero no para la racha.</p>
    <div class="arcgrid">${days.map(d=>{ const sc=h[d]; return `<button class="arcd ${sc==null?"new":sc>=DAILY_KEEP?"win":"lose"}" data-day="${d}"><span class="an">#${dayNum(d)}</span><span class="ad2">${fmtDay(d)}</span><b>${sc==null?"Jugar":`${sc}/5`}</b></button>`; }).join("")}</div>`;
}
function dailyTabStats(){
  const h=dailyHist(), vals=Object.values(h), n=vals.length, won=vals.reduce((a,b)=>a+b,0), dist=[0,0,0,0,0,0]; vals.forEach(v=>dist[Math.max(0,Math.min(5,v))]++);
  const mx=Math.max(1,...dist), keep=vals.filter(v=>v>=DAILY_KEEP).length, todayS=h[madridDate()];
  return `<div class="dygrid">
      <div><b>${n}</b><small>Retos jugados</small></div>
      <div><b>${n?(won/n).toFixed(1).replace(".",LANG==="en"?".":","):"0"}<i>/5</i></b><small>Media por reto</small></div>
      <div><b>${won}<i>/${n*5}</i></b><small>Juegos ganados</small></div>
      <div><b>${n?Math.round(won/(n*5)*100):0}<i>%</i></b><small>Acierto</small></div>
      <div><b>${keep}</b><small>Retos con 3+</small></div>
      <div><b>${dailyStreakNow()}<i> · ${dailyStreak().best||0}</i></b><small>Racha · mejor</small></div>
    </div>
    <h3 class="ph">Aciertos por reto</h3>
    <div class="dist">${[5,4,3,2,1,0].map(k=>`<div class="dr${k>=DAILY_KEEP?" win":" lose"}${todayS===k?" today":""}"><span class="dk">${k}</span><div class="db"><i class="${dist[k]?"":"z"}" style="width:${dist[k]?Math.max(8,dist[k]/mx*90):0}%"></i><b>${dist[k]}</b></div></div>`).join("")}</div>
    <p class="foot">Verde: retos con ${DAILY_KEEP} o más aciertos (mantienen la racha). Marcado: el de hoy.</p>
    <h3 class="ph">${L("Copia de seguridad","Backup")}</h3>
    <div class="bk"><p>${L("Pasa tu racha e historial a otro móvil u ordenador: copia el código aquí y pégalo en el otro dispositivo.","Move your streak and history to another phone or computer: copy the code here and paste it on the other device.")}</p>
      <div class="row"><button class="btn ghost" id="bkcopy">${L("Copiar mi código","Copy my code")}</button></div>
      <textarea id="bkin" rows="3" spellcheck="false" autocomplete="off" placeholder="${L("Pega aquí un código para restaurar","Paste a code here to restore")}"></textarea>
      <div class="row"><button class="btn ghost" id="bkrestore">${L("Restaurar","Restore")}</button></div></div>`;
}
/* ---- copia de seguridad del progreso (racha, historial, récords) ---- */
const BK_SKIP = /^(party|mix|onl)/;
function bkExport(){
  const o={}; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf("ffut:")!==0) continue; const s=k.slice(5); if(BK_SKIP.test(s)) continue; o[s]=localStorage.getItem(k); } }catch(e){}
  const u=new TextEncoder().encode(JSON.stringify(o)); let b=""; u.forEach(c=>b+=String.fromCharCode(c));
  return "FFUT1."+btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function bkParse(t){
  t=String(t||"").replace(/\s+/g,""); if(t.indexOf("FFUT1.")!==0) return null;
  try{ let b=t.slice(6).replace(/-/g,"+").replace(/_/g,"/"); while(b.length%4) b+="=";
    const bin=atob(b), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    const o=JSON.parse(new TextDecoder().decode(u)), r={};
    for(const k in o){ if(!/^[a-zA-Z0-9:_-]{1,40}$/.test(k)||BK_SKIP.test(k)||typeof o[k]!=="string"||o[k].length>300000) continue; JSON.parse(o[k]); r[k]=o[k]; }
    return Object.keys(r).length?r:null;
  }catch(e){ return null; }
}
function bkBind(){
  on("bkcopy",async()=>{ const c=bkExport();
    try{ await navigator.clipboard.writeText(c); onlToast(L("Código copiado","Code copied")); }
    catch(e){ const t=document.getElementById("bkin"); if(t){ t.value=c; t.select(); } onlToast(L("Copia el código del cuadro","Copy the code from the box")); } },true);
  on("bkrestore",()=>{ const t=document.getElementById("bkin"), r=bkParse(t&&t.value);
    if(!r){ onlToast(L("Código no válido","Invalid code")); return; }
    askSheet(L("¿Restaurar? Se sustituirá el progreso de este dispositivo.","Restore? This will replace the progress on this device."), L("Restaurar","Restore"), ()=>{
      try{ for(const k in r) localStorage.setItem("ffut:"+k, r[k]); }catch(e){}
      location.reload(); }, "liar"); },true);
}
/* copia foto + texto. Safari exige llamar a write() dentro del toque, con la foto como promesa. Devuelve "img", "txt" o "" */
async function copyShare(img, t){
  if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){
    try{ await navigator.clipboard.write([new ClipboardItem({"image/png":img, "text/plain":new Blob([t],{type:"text/plain"})})]); return "img"; }catch(e){} }
  try{ await navigator.clipboard.writeText(t); return "txt"; }catch(e){ return ""; }
}
function dailyPage(){
  dailyToday(); clearInterval(window.DTMR);
  const tabs=[["hoy","Hoy"],["arc","Anteriores"],["stats","Estadísticas"]];
  app.innerHTML = top("Reto diario", `#${dayNum(DAILY.date)}`) + `
    <div class="seg dytabs">${tabs.map(([k,t])=>`<button data-tab="${k}" class="${DTAB===k?"on":""}">${t}</button>`).join("")}</div>
    ${DTAB==="arc"?dailyTabArc():DTAB==="stats"?dailyTabStats():dailyTabHoy()}
    <div class="kofi-top">${kofiBox()}</div>${adSlot("daily")}`;
  bindBack();
  app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ DTAB=b.dataset.tab; if(DTAB!=="arc") DLAST=null; dailyPage(); });
  on("dygo",()=>dailyGo(DAILY)); bkBind();
  on("arccont",()=>dailyGo(ARC));
  app.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{ DLAST=null; ARC=makeDay(b.dataset.day); dailyGo(ARC); });
  on("dyshare",async()=>{ stat("diario-compartido"); const t=dailyShareText(), img=dailyImage(DAILY);
    /* la foto y el texto van también al portapapeles, para quien prefiere pegarlo chat por chat */
    const cop=await Promise.race([copyShare(img,t), new Promise(r=>setTimeout(()=>r(""),2000))]);
    if(cop) onlToast(cop==="img"?L("Foto copiada: también puedes pegarla en tus chats","Picture copied: you can also paste it in your chats"):L("Resultado copiado","Result copied"));
    if(navigator.share) try{
      let files=null; try{ const b=await img; const f=new File([b],`formidable-${DAILY.date}.png`,{type:"image/png"}); if(navigator.canShare&&navigator.canShare({files:[f]})) files=[f]; }catch(e){}
      await navigator.share(files?{files, text:t}:{text:t}); return; }catch(e){ if(e&&e.name==="AbortError") return; }
    if(!cop) onlToast(L("No se pudo copiar","Couldn't copy")); });
  if(DTAB==="hoy") window.DTMR=setInterval(()=>{ const el=document.getElementById("dycd"); if(!el){ clearInterval(window.DTMR); return; } el.textContent=untilMidnight(); if(madridDate()!==DAILY.date){ clearInterval(window.DTMR); dailyPage(); } }, 1000);
  requestAnimationFrame(fitAll);
}
function mixGo(){
  const id=mixCur(); if(LRETO.includes(id)) store.set("reto:lv", LRETO.indexOf(id));
  if(partyOn()&&PARTY.playing){ PARTY.playing=false; saveParty(); }
  MIX.playing=true; saveMix(); const h=mixHash(id);
  if(location.hash.slice(1)===h) route(); else location.hash=h;
}
const mixResult = (id, win) => {
  if(!mixOn() || !MIX.playing || location.hash.slice(1)!==mixHash(mixCur())) return;
  if(partyOn()&&PARTY.playing&&PARTY.order[PARTY.r]===id) return;
  if(typeof ONL!=="undefined"&&ONL&&ONL.game===id&&(ONL.playing||!ONL.over)) return;
  const cur=mixCur(); if(id!==cur && !(LRETO.includes(cur) && /^reto-/.test(id))) return;
  MIX.playing=false; MIX.res.push(!!win); saveMix();
  const last=MIX.r>=MIX.rounds-1, ok=MIX.res.filter(Boolean).length;
  const ronda=MIX.r;
  setTimeout(()=>{ if(!mixOn()||MIX.r!==ronda) return; showSheet(win?"ok":"bad", `<span class="sh-ic">${win?"✓":"✕"}</span><div class="sh-tx"><b>${win?"¡Superado!":"Fallado"}</b><small>Ronda ${MIX.r+1}/${MIX.rounds} · llevas ${ok}</small></div><button class="btn" id="shgo">${last?"Ver resultado":"Siguiente ronda"}</button>`);
    document.getElementById("shgo").onclick=()=>{ sheetOff(); MIX.r=MIX.res.length; saveMix(); if(MIX.r>=MIX.rounds) location.hash="mezcla-fin"; else mixGo(); }; }, 600);
};
function mixSetup(){
  const prev = store.get("mix-cfg", {games:MIXG(), rounds:10});
  let games = new Set(prev.games.filter(id=>MIXG().includes(id))), rounds = prev.rounds;
  const chip = id => { const g=partyGame(id); return `<button data-g="${id}" class="${games.has(id)?"on":""}" style="--cb:${CARD_KIT[g.kit][0]};--cf:${CARD_KIT[g.kit][1]}">${esc(g.t)}</button>`; };
  const render = () => {
    app.innerHTML = top("Partida personalizada", "") + `
      ${mixOn()&&MIX.r<MIX.rounds?`<a class="mp cont" id="mcont" href="javascript:void 0"><span class="mp-ic">${ARRW}</span><span><b>Continuar partida</b><small>Ronda ${MIX.r+1}/${MIX.rounds} · ${esc(partyGame(mixCur()).t)}</small></span></a>`:""}
      <p class="rule">Elige los juegos y cuántas rondas. Te irán saliendo al azar, uno tras otro.</p>
      <h3 class="ph">Rondas</h3>
      <div class="seg">${[5,10,20].map(r=>`<button data-r="${r}" class="${r===rounds?"on":""}">${r}</button>`).join("")}<input class="rcust ${[5,10,20].includes(rounds)?"":"on"}" id="rcust" type="number" inputmode="numeric" min="1" max="99" placeholder="XX" value="${[5,10,20].includes(rounds)?"":rounds}"></div>
      <div class="allnone"><span>Juegos</span><button id="gall">Todos</button><button id="gnone">Ninguno</button></div>
      <div class="gpick">${MIXG().map(chip).join("")}</div>
      <div class="row" style="margin-top:18px"><button class="btn start" id="go" ${games.size?"":"disabled"}>Empezar partida ${ARRW}</button></div>`;
    bindBack();
    on("mcont",()=>mixGo());
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ rounds=+b.dataset.r; render(); });
    { const rc=document.getElementById("rcust"); rc.oninput=()=>{ const v=Math.max(1,Math.min(99,parseInt(rc.value,10)||0)); if(!rc.value) return; rounds=v; rc.classList.add("on"); app.querySelectorAll("[data-r]").forEach(b=>b.classList.remove("on")); }; rc.onchange=()=>{ if(rc.value) render(); }; }
    app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ const id=b.dataset.g; games.has(id)?games.delete(id):games.add(id); render(); });
    on("gall",()=>{ MIXG().forEach(id=>games.add(id)); render(); });
    on("gnone",()=>{ games.clear(); render(); });
    on("go",()=>{ if(!games.size) return; store.set("mix-cfg",{games:[...games], rounds});
      MIX={active:true, rounds, order:mkOrder([...games], rounds), r:0, res:[], playing:false, lv:store.get("reto:lv",0)}; saveMix(); mixGo(); });
  };
  render();
}
function mixEnd(){
  sheetOff();
  if(!MIX){ location.hash=""; return; }
  const ok=MIX.res.filter(Boolean).length, n=MIX.res.length;
  app.innerHTML = top("Partida personalizada", "") + `
    <div class="podium"><p class="t-k">Resultado</p><h2 class="fit"><span class="fit-in">${ok} de ${n}</span></h2><p class="t-k">rondas superadas</p></div>
    <ol class="rank">${MIX.order.slice(0,n).map((id,k)=>`<li><span class="m">${k+1}</span><span class="n">${esc(partyGame(id).t)}</span><b>${MIX.res[k]?"✓":"✕"}</b></li>`).join("")}</ol>
    <div class="row" style="margin-top:16px"><button class="btn" id="again">Otra igual</button><button class="btn ghost" id="cfg">Cambiar juegos</button></div>${adSlot("end")}`;
  bindBack();
  if(MIX.active){ store.set("reto:lv", MIX.lv||0); MIX.active=false; saveMix(); }
  on("again",()=>{ const g=[...new Set(MIX.order)]; MIX={active:true, rounds:MIX.rounds, order:mkOrder(g, MIX.rounds), r:0, res:[], playing:false, lv:store.get("reto:lv",0)}; saveMix(); mixGo(); });
  on("cfg",()=>{ location.hash="mezcla"; });
}
function partySetup(){
  const prev = store.get("party-cfg2", {names:["",""], games:[...SHOUT_DEF,...DUEL], rounds:5});
  let names = prev.names.slice(), games = new Set(prev.games), rounds = prev.rounds;
  const chip = g => `<button data-g="${g.id}" class="${games.has(g.id)?"on":""}" style="--cb:${CARD_KIT[g.id][0]};--cf:${CARD_KIT[g.id][1]}">${esc(g.t)}</button>`;
  const render = () => {
    app.innerHTML = top("Multijugador", "") + `
      <h3 class="ph">Jugadores</h3>
      <div class="plist">${names.map((n,i)=>`<div class="pl"><span class="pn-no">${i+1}</span><input data-i="${i}" maxlength="14" placeholder="Jugador ${i+1}" value="${esc(n)}" autocomplete="off">${names.length>2?`<button class="x" data-x="${i}" aria-label="Quitar">✕</button>`:""}</div>`).join("")}</div>
      ${names.length<8?`<button class="btn ghost addp" id="addp">+ Añadir jugador</button>`:""}
      <h3 class="ph">Rondas</h3>
      <div class="seg">${[3,5,10].map(r=>`<button data-r="${r}" class="${r===rounds?"on":""}">${r}</button>`).join("")}<input class="rcust ${[3,5,10].includes(rounds)?"":"on"}" id="rcust" type="number" inputmode="numeric" min="1" max="99" placeholder="XX" value="${[3,5,10].includes(rounds)?"":rounds}"></div>
      <div class="allnone"><span>Juegos</span><button id="gall">Todos</button><button id="gnone">Ninguno</button></div>
      <h3 class="ph">En voz alta <small>quien lo sepa, que lo diga y lo escriba</small></h3>
      <div class="gpick">${SHOUT_G().map(chip).join("")}</div>
      <h3 class="ph">Por turnos <small>uno a uno; si fallas o se te acaba el tiempo, fuera</small></h3>
      <div class="gpick">${GAMES.filter(g=>TURNG.includes(g.id)).map(chip).join("")}</div>
      <h3 class="ph">¿Quién da más? <small>pujas por turnos; el siguiente sube o dice «¡Mientes!»</small></h3>
      <div class="gpick">${GAMES.filter(g=>BIDG.includes(g.id)).map(chip).join("")}</div>
      <h3 class="ph">Minigol <small>3 hoyos por ronda; gana quien menos sume</small></h3>
      <div class="gpick">${GAMES.filter(g=>GOLFG.includes(g.id)).map(chip).join("")}</div>
      <h3 class="ph">Duelo por turnos <small>todos a la vez, en pantalla dividida</small></h3>
      <div class="gpick">${GAMES.filter(g=>DUEL.includes(g.id)).map(chip).join("")}${LRETO.map(id=>{ const g=partyGame(id); return `<button data-g="${id}" class="${games.has(id)?"on":""}" style="--cb:${CARD_KIT["reto-1000"][0]};--cf:${CARD_KIT["reto-1000"][1]}">${esc(g.t)}</button>`; }).join("")}</div>
      <div class="row" style="margin-top:18px"><button class="btn start" id="go" ${games.size?"":"disabled"}>Empezar partida ${ARRW}</button></div>
      <h3 class="ph">Jugad juntos <small>una partida normal de 1 jugador para resolverla en equipo, sin puntos</small></h3>
      <div class="gpick">${["cuadricula","reto-1000","exacto","comparador"].map(id=>{ const g=GAMES.find(x=>x.id===id); return `<a class="gtog" href="#${id}" style="--cb:${CARD_KIT[id][0]};--cf:${CARD_KIT[id][1]}">${esc(g.t)} →</a>`; }).join("")}</div>`;
    bindBack();
    app.querySelectorAll(".pl input").forEach(el=>el.oninput=()=>{ names[+el.dataset.i]=el.value; });
    app.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{ names.splice(+b.dataset.x,1); render(); });
    on("addp",()=>{ names.push(""); render(); const ins=app.querySelectorAll(".pl input"); ins[ins.length-1].focus({preventScroll:true}); });
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ rounds=+b.dataset.r; render(); });
    { const rc=document.getElementById("rcust"); rc.oninput=()=>{ const v=Math.max(1,Math.min(99,parseInt(rc.value,10)||0)); if(!rc.value) return; rounds=v; rc.classList.add("on"); app.querySelectorAll("[data-r]").forEach(b=>b.classList.remove("on")); }; rc.onchange=()=>{ if(rc.value) render(); }; }
    app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ const id=b.dataset.g; games.has(id)?games.delete(id):games.add(id); render(); });
    on("gall",()=>{ app.querySelectorAll("[data-g]").forEach(b=>games.add(b.dataset.g)); render(); });
    on("gnone",()=>{ games.clear(); render(); });
    on("go",()=>{
      const pls = names.map((n,i)=>({n:(n.trim()||`Jugador ${i+1}`), s:0, h:[]}));
      store.set("party-cfg2",{names, games:[...games], rounds});
      const order=mkOrder([...games], rounds);
      PARTY={v2:true, active:true, players:pls, rounds, order, r:0, playing:false}; saveParty();
      location.hash="fiesta-turno";
    });
  };
  render();
}
function partyTurn(){
  sheetOff();
  if(!partyOn()){ location.hash="fiesta"; return; }
  if(PARTY.r>=PARTY.rounds){ location.hash="fiesta-fin"; return; }
  const g=curGame(), [cb,cf]=CARD_KIT[g.kit], isReto=LRETO.includes(g.id), duel=DUEL.includes(g.id)||isReto;
  app.innerHTML = top("Multijugador", `Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`) + `
    <div class="turn" style="--cb:${cb};--cf:${cf}">
      <p class="t-k">Ronda ${PARTY.r+1} · ${TURNG.includes(g.id)||g.id==="minigol"?"Por turnos":g.id==="qdm"?"Subasta":duel?"Duelo por turnos":"En voz alta"}</p>
      <div class="t-g big"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.ic]}</svg><div><b>${esc(g.t)}</b><small>${esc(g.s)}</small></div></div>
      <p class="t-r">${g.id==="minigol"?"Tres hoyos. En cada uno sale un ranking y un puesto: por turnos, y sin que miren los demás, escribís quién creéis que es. Sumas a cuántos puestos te quedas. Gana quien menos sume.":g.id==="cartas"?"A cada uno le tocan 5 futbolistas. En cada tema, por turnos y sin que miren los demás, elegís qué carta jugáis; luego se destapan. Gana el tema quien tenga más. Cada carta solo se usa una vez.":g.id==="mm"?"Por turnos, cada uno dice si el primer jugador tiene más o menos. Si fallas, quedas eliminado. Gana el último en pie.":g.id==="mina"?"Por turnos, decid jugadores del tema. Hay minas escondidas: quien pise una queda eliminado y cambia el tema. 30 s por turno. Gana el último en pie.":TURNG.includes(g.id)?"Por turnos, cada uno escribe un jugador del tema en su tiempo (fallar no penaliza). Si se te acaba el tiempo, quedas eliminado. Gana el último en pie.":g.id==="qdm"?"Sale un tema. Por turnos, cada uno dice cuántos sabría decir en 30 segundos, siempre más que el anterior. A quien le toca puede, en vez de pujar, decirle «¡Mientes!» al anterior: ese tendrá que demostrarlo.":isReto?"Cada uno tiene sus propios jugadores y casillas. Por turnos, colocad un jugador cada vez. Gana quien supere el objetivo; si lo superan varios, el que más goles sume.":duel?"Mismo número para todos. Por turnos, cada uno dice un jugador y se restan sus goles. Gana quien clave el 0 con menos jugadores.":"Mirad todos la pantalla. Quien lo sepa, que lo diga y lo escriba. Si es correcto, elegís quién se lleva el punto."}</p>
      <button class="btn t-go" id="go">¡Vamos!</button>
    </div>
    <ol class="mini-rank">${PARTY.players.map(p=>`<li><span>${esc(p.n)}</span><b>${p.s}</b></li>`).join("")}</ol>
    <div class="row" style="margin-top:14px"><button class="btn surr" id="quit">Terminar partida</button></div>`;
  bindBack();
  on("go",()=>{ PARTY.playing=true; saveParty(); location.hash = isReto ? "fiesta-reto" : duel ? "fiesta-duelo" : g.id; });
  on("quit",()=>{ location.hash="fiesta-fin"; });
}
function partyDuel(){
  sheetOff();
  if(!partyOn() || PARTY.order[PARTY.r]!=="exacto"){ location.hash = partyOn()?"fiesta-turno":"fiesta"; return; }
  const scorers = P.map((p,i)=>i).filter(i=>P[i].g>0);
  let tgt; for(;;){ const k=3+Math.floor(Math.random()*3), sol=shuffle(scorers).slice(0,k); tgt=sol.reduce((s,i)=>s+P[i].g,0); if(tgt>=300&&tgt<=1200) break; }
  const n=PARTY.players.length, st={tgt, left:Array(n).fill(tgt), tries:PARTY.players.map(()=>[]), turn:0, over:false};
  const used = new Set();
  const steps = i => st.tries[i].length;
  const render = () => {
    const [cb,cf]=CARD_KIT.exacto;
    app.innerHTML = top("Duelo · Goles exactos", `Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`) + `
      <p class="rule">Objetivo <b>${st.tgt}</b>. Por turnos: di un jugador y se restan sus goles. Si te pasas, no cuenta pero gastas turno.</p>
      <div class="duel d${Math.min(n,4)}" style="--cb:${cb};--cf:${cf}">${PARTY.players.map((p,i)=>`
        <section class="dp ${i===st.turn&&!st.over?"on":""} ${st.left[i]===0?"win":""}">
          <header><span class="dn">${esc(p.n)}</span><span class="ds">${steps(i)} jug.</span></header>
          <div class="dl">${st.left[i]}</div>
          <div class="dbar"><i style="width:${100-st.left[i]/st.tgt*100}%"></i></div>
          <ol class="dt">${st.tries[i].slice().reverse().map(t=>`<li class="${t.ok?"":"x"}"><span>${esc(P[t.i].n)}</span>${t.ok?`<b>−${P[t.i].g}</b>`:`<b class="ov"><span>${P[t.i].g}</span><i>✕</i></b>`}</li>`).join("")}</ol>
        </section>`).join("")}</div>
      ${st.over?"":`<p class="dturn">Turno de <b>${esc(PARTY.players[st.turn].n)}</b></p><div id="srch"></div>
      <div class="row" style="margin-top:12px"><button class="btn surr" id="give">Terminar duelo</button></div>`}`;
    bindBack();
    if(!st.over) playerSearch(document.getElementById("srch"), pick, used);
    on("give",()=>finish(true));
  };
  const finish = (forced) => {
    st.over=true; render();
    let winners = PARTY.players.map((_,i)=>i).filter(i=>st.left[i]===0);
    if(forced && !winners.length){ const m=Math.min(...st.left); winners=PARTY.players.map((_,i)=>i).filter(i=>st.left[i]===m && m<st.tgt); }
    PARTY.playing=false; award(winners); const last=PARTY.r===PARTY.rounds-1;
    const names=winners.map(i=>esc(PARTY.players[i].n)).join(" y ");
    showSheet(winners.length?"ok":"bad", `<span class="sh-ic">${winners.length?"✓":"✕"}</span><div class="sh-tx"><b>${winners.length?`Punto para ${names}`:"Nadie puntúa"}</b><small>${winners.length&&!forced?`Clavado con ${steps(winners[0])} jugador${steps(winners[0])===1?"":"es"}`:winners.length?"El más cerca del 0":"Duelo sin ganador"}</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
    document.getElementById("shgo").onclick=nextRound; armNext();
  };
  const pick = i => {
    const t=st.turn, g=P[i].g, ok=g<=st.left[t];
    used.add(i); st.tries[t].push({i,ok}); if(ok) st.left[t]-=g;
    // siguiente jugador que no haya terminado; al cerrar la vuelta, si alguien clavó el 0 se acaba
    const roundDone = PARTY.players.every((_,j)=>st.left[j]===0 || steps(j)>=steps(t));
    if(roundDone && st.left.some(x=>x===0)) return finish(false);
    let nx=t; for(let k=0;k<n;k++){ nx=(nx+1)%n; if(st.left[nx]>0) break; }
    st.turn=nx; render();
  };
  render();
}
function partyReto(){
  sheetOff();
  const id=partyOn()&&PARTY.order[PARTY.r]; if(!id||!LRETO.includes(id)){ location.hash=partyOn()?"fiesta-turno":"fiesta"; return; }
  const L=LEVELS_1000[LRETO.indexOf(id)], n=PARTY.players.length, [cb,cf]=CARD_KIT["reto-1000"];
  const ps=PARTY.players.map(()=>({pool:shuffle(retoBase(L)), fill:SLOTS.map(()=>null), total:0, k:0, cand:null, sel:null}));
  let turn=0, over=false, lock="";
  const deal = p => { if(!p.cand){ p.cand=p.pool.splice(0,L.k); p.sel=L.k===1?p.cand[0]:null; } };
  const finish = () => {
    over=true; render(); PARTY.playing=false;
    const ok=ps.map((p,i)=>i).filter(i=>ps[i].total>=L.t); let w=[]; if(ok.length){ const mx=Math.max(...ok.map(i=>ps[i].total)); w=ok.filter(i=>ps[i].total===mx); }
    award(w); const last=PARTY.r===PARTY.rounds-1;
    showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${w.length?`Punto para ${w.map(i=>esc(PARTY.players[i].n)).join(" y ")}`:"Nadie llega al objetivo"}</b><small>${ps.map((p,i)=>`${esc(PARTY.players[i].n)} ${p.total}`).join(" · ")} (objetivo ${L.t})</small></div><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"}</button>`);
    document.getElementById("shgo").onclick=nextRound; armNext();
  };
  const render = anim => {
    const p=ps[turn]; if(!over&&!lock) deal(p);
    app.innerHTML = top(`Reto ${L.t} · VS`, `Ronda <em>${PARTY.r+1}</em>/${PARTY.rounds}`) + `
      <div class="rvs">${ps.map((q,i)=>`<div class="rvc ${i===turn&&!over?"on":""}"><b>${esc(PARTY.players[i].n)}</b><span>${q.total}<small>/${L.t}</small></span><div class="dbar"><i style="width:${Math.min(100,q.total/L.t*100)}%"></i></div><small>${q.k}/${SLOTS.length}</small></div>`).join("")}</div>
      ${over?"":lock?`<p class="dturn"><b>${esc(lock)}</b></p>`:`<p class="dturn">Turno de <b>${esc(PARTY.players[turn].n)}</b> · jugador ${p.k+1} de ${SLOTS.length}</p>`}
      <div class="board rb" style="--cb:${cb};--cf:${cf}"><div class="rtop">${!over&&!lock&&L.k===1?`<div class="rp fresh"><div class="pname one" style="--full:${P[p.sel].n.length}">${esc(P[p.sel].n)}</div><div class="nat">${natTxt(P[p.sel].nat)} · ${POS[P[p.sel].pos]}</div></div>`:`<div class="rp"><p class="cap">${over?"Final":lock?esc(PARTY.players[turn].n):(p.sel==null?"Elige un jugador":"Elige casilla")}</p></div>`}
        <div class="score"><span class="big" id="tot">${anim?anim.from:p.total}</span><span class="of">/${L.t}</span></div></div>
        <div class="bar"><i style="width:${Math.min(100,p.total/L.t*100)}%"></i></div>
        ${!over&&!lock&&L.k>1?`<div class="opts" id="cand">${p.cand.map(i=>`<button class="opt ${p.sel===i?"ok":""}" data-i="${i}">${esc(P[i].n)}<small>${natTxt(P[i].nat)} · ${POS[P[i].pos]}</small></button>`).join("")}</div>`:""}</div>
      <div class="opts" id="slots">${SLOTS.map((sl,j)=>{ const f=p.fill[j];
        return f ? `<div class="opt sl sl-${sl.k} filled${f.v>0?"":" zero"}${f.n?" new":""}">${slotSym(sl.k)}<span class="st">${sl.t}</span><b>${f.v}</b><small>${esc(P[f.i].n.split(" ").slice(-1)[0])}</small></div>`
          : `<button class="opt sl sl-${sl.k}" data-j="${j}" ${over||lock||p.sel==null?"disabled":""}>${slotSym(sl.k)}<span class="st">${sl.t}</span></button>`; }).join("")}</div>
      ${over?"":`<div class="row" style="margin-top:14px"><button class="btn surr" id="give">Terminar reto</button></div>`}`;
    bindBack();
    app.querySelectorAll("#cand button").forEach(b=>b.onclick=()=>{ p.sel=+b.dataset.i; render(); });
    app.querySelectorAll("#slots button").forEach(b=>b.onclick=()=>{
      if(p.sel==null||over||lock) return; const j=+b.dataset.j, i=p.sel, v=slotVal(P[i],SLOTS[j].k), from=p.total;
      p.fill.forEach(f=>f&&(f.n=false)); p.fill[j]={i,v,n:true}; p.total+=v; p.k++; p.cand=null; p.sel=null;
      const all=ps.every(q=>q.k>=SLOTS.length);
      let nx=turn; if(!all) for(let k=0;k<n;k++){ nx=(nx+1)%n; if(ps[nx].k<SLOTS.length) break; }
      lock = all ? "Fin del reto…" : (nx===turn ? "" : `Pasando a ${PARTY.players[nx].n}…`);
      render({from}); countUp(document.getElementById("tot"), from, p.total);
      setTimeout(()=>{ lock=""; if(all) return finish(); turn=nx; render(); }, 2000);
    });
    on("give", finish);
  };
  render();
}
function partyEnd(){
  sheetOff();
  if(!PARTY){ location.hash=""; return; }
  const rk = PARTY.players.map((p,i)=>({...p,i})).sort((a,b)=>b.s-a.s);
  const medal=["🥇","🥈","🥉"];
  let place=0; rk.forEach((p,k)=>{ if(k===0||p.s<rk[k-1].s) place=k; p.pl=place; });
  app.innerHTML = top("Clasificación", "") + `
    <div class="podium"><p class="t-k">${rk.filter(p=>p.pl===0).length>1?"Empate en cabeza":"Gana"}</p>
      <h2 class="fit"><span class="fit-in">${rk.filter(p=>p.pl===0).map(p=>esc(p.n)).join(" y ")}</span></h2><p class="t-k">${rk[0].s} punto${rk[0].s===1?"":"s"}</p></div>
    <ol class="rank">${rk.map(p=>`<li><span class="m">${p.pl<3?`<span class="flag">${medal[p.pl]}</span>`:p.pl+1}</span><span class="n">${esc(p.n)}</span>${roundSq(p.h, PARTY.order)}<b>${p.s}</b></li>`).join("")}</ol>
    <div class="row" style="margin-top:16px"><button class="btn" id="again">Revancha</button><button class="btn ghost" id="out">Salir</button></div>${adSlot("end")}`;
  bindBack();
  on("again",()=>{ PARTY.players.forEach(p=>{p.s=0;p.h=[];}); PARTY.order=mkOrder([...new Set(PARTY.order)], PARTY.order.length); PARTY.r=0; PARTY.active=true; PARTY.playing=false; saveParty(); location.hash="fiesta-turno"; });
  on("out",()=>{ PARTY=null; store.set("party",null); location.hash=""; });
  PARTY.active=false; saveParty();
}
/* ---------- multijugador ONLINE (P2P cifrado con PeerJS, sala por código) ----------
   Seguridad: el anfitrión es la autoridad (lleva puntos, turnos y rondas); los invitados solo envían intenciones,
   que el anfitrión valida (tipo, tamaño, ritmo, turno, ronda). Todo texto ajeno se escapa. WebRTC va cifrado (DTLS). */
const ONL_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", ONL_PREFIX = "formidablefut-v1-";
let ONL = null, ONL_SEED = null;
const mkCode = () => { const a=new Uint32Array(6); crypto.getRandomValues(a); return [...a].map(x=>ONL_ALPHA[x%ONL_ALPHA.length]).join(""); };
const mkSeed = () => { const a=new Uint32Array(1); crypto.getRandomValues(a); return a[0]; };
const mulberry = a => () => { a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const cleanAns = a => String(a||"").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().slice(0,48);
const cleanName = n => String(n||"").replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g,"").trim().slice(0,14);
const DATA_SIG = () => APP_V+"-"+(D.golf||[]).length+"-"+P.length+"-"+CK.length+"-"+P.reduce((s,p)=>s+(p.g||0),0);
/* ---- transporte: relé MQTT por WebSocket seguro (funciona en cualquier red, sin cuentas) + cifrado AES-GCM extremo a extremo ----
   El tema de la sala es un hash del código y cada mensaje va cifrado con una clave derivada del código (PBKDF2), así que el
   servidor público solo ve datos ilegibles. El anfitrión sigue siendo la autoridad. */
const APP_V="05.29-f";
/* todos con la misma versión: el reto diario depende del código y de los datos, así que una pestaña o app de inicio
   que lleva días abierta generaría otro reto. Si hay versión nueva, se recarga en un momento tranquilo
   (portada, lobby del diario o álbum); en mitad de una partida espera a que vuelvas a uno de esos sitios. */
let verNew=false;
const verQuiet = () => { const h=(location.hash||"#").slice(1); return h===""||h==="diario"||h==="album"; };
const verGo = () => { if(!verNew || !verQuiet()) return; try{ if(sessionStorage.getItem("ffut-rl")===verNew) return; sessionStorage.setItem("ffut-rl",verNew); }catch(e){} location.reload(); };
let DATA_TAG=null;
const verCheck = () => fetch("version.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{ if(j&&j.v&&j.v!==APP_V){ verNew=j.v; verGo(); return; }
  if(DATA_TAG) return fetch("data.json",{method:"HEAD",cache:"no-store"}).then(r=>{ const t=r.ok&&(r.headers.get("etag")||r.headers.get("last-modified")); if(t&&t!==DATA_TAG){ verNew="d:"+t; verGo(); } }); }).catch(()=>{});
function verWatch(){ verCheck(); let hid=0;
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) hid=Date.now(); else if(Date.now()-hid>60000) verCheck(); });
  window.addEventListener("hashchange",()=>{ if(typeof enReto==="function"&&enReto()) return; if(verNew) verGo(); else if((location.hash||"#").slice(1)==="diario") verCheck(); });
  setInterval(verCheck, 30*60000); }
if("serviceWorker" in navigator && /\.github\.io$|^(www\.)?formidablefut\.com$/.test(location.hostname)) addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
const BROKERS = window.FFUT_BROKERS || ["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://test.mosquitto.org:8081"];
const brokerOf = code => BROKERS[ONL_ALPHA.indexOf(code[0]) % BROKERS.length];
const onlAvail = () => typeof window.mqtt === "object" && !!(window.crypto && crypto.subtle);
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function roomCrypto(code){
  const enc=new TextEncoder(), base=await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey","deriveBits"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2", salt:enc.encode("formidablefut/sala/v1"), iterations:150000, hash:"SHA-256"}, base, {name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);
  const tb=new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("formidablefut/tema/"+code)));
  const topic="formidablefut/v1/"+[...tb.slice(0,12)].map(x=>x.toString(16).padStart(2,"0")).join("");
  return {topic,
    seal: async obj => { const iv=crypto.getRandomValues(new Uint8Array(12)); const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM", iv}, key, enc.encode(JSON.stringify(obj)))); const out=new Uint8Array(12+ct.length); out.set(iv); out.set(ct,12); return b64(out); },
    open: async txt => { try{ const s=String(txt); if(s.length>40000) return null; const u=unb64(s); const pt=await crypto.subtle.decrypt({name:"AES-GCM", iv:u.slice(0,12)}, key, u.slice(12)); return JSON.parse(new TextDecoder().decode(pt)); }catch(e){ return null; } }};
}
function mqttConnect(url){
  return new Promise((res, rej)=>{
    const id="ff"+Math.random().toString(36).slice(2,12);
    const c=window.mqtt.connect(url, {clientId:id, clean:true, connectTimeout:7000, reconnectPeriod:2000, keepalive:20, protocolVersion:4});
    const t=setTimeout(()=>{ try{c.end(true);}catch(e){} rej(new Error("timeout")); }, 8000);
    c.once("connect", ()=>{ clearTimeout(t); res(c); });
    c.once("error", ()=>{});
  });
}
const onlStatus = t => { const el=document.getElementById("ostat"); if(el) el.textContent=t; };
const rid = n => { const a=crypto.getRandomValues(new Uint8Array(n)); return [...a].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join(""); };
const onlSend = (conn, m) => { try{ if(conn && conn.open) conn.send(m); }catch(e){} };
const onlBroadcast = m => { if(!ONL||ONL.role!=="host") return; ONL.pub("/all", m); onlHandle(m, true); };
const onlPublic = () => ONL.players.map(p=>({n:p.n, s:p.s, on:p.on, h:p.h, ret:!!p.ret}));
const ATT = ["oculto"];
const RETO_OG = ["reto-1000","reto-2000","reto-3000","reto-4000"], CUAD_OG = ["cuad-vs","cuad-coop","cuad-coopvs"];
const OG = (()=>{ const m={};
  SHOUT.forEach(id=>m[id]={route:id, kind:ATT.includes(id)?"att":"race", t:id==="conexion3"?"Conexión (3 equipos)":id==="pistas-nicho"?"Por pistas (Experto)":(GAMES.find(g=>g.id===id)||{}).t, kit:id});
  m.exacto={route:"online-duelo", kind:"duel", t:"Goles exactos", kit:"exacto"};
  m.qdm={route:"online-qdm", kind:"bid", t:"¿Quién da más?", kit:"qdm"};
  m.minigol={route:"minigol", kind:"golf", t:"Minigol", kit:"minigol"};
  m.top5={route:"top5", kind:"t5", t:"Top 5", kit:"top5"};
  ["pingpong","letra","mina"].forEach(id=>m[id]={route:"online-chain", kind:"chain", sub:id, t:CH[id].t, kit:id});
  m.mm={route:"mm", kind:"mmr", t:"Mayor o menor", kit:"mm"};
  m.cartas={route:"online-cartas", kind:"cards", t:"Versus", kit:"cartas"};
  RETO_OG.forEach((id,lv)=>m[id]={route:"reto-1000", kind:"reto", lv, t:"Reto "+LEVELS_1000[lv].t, chip:String(LEVELS_1000[lv].t), kit:"reto-1000"});
  m["cuad-vs"]={route:"cuadricula", kind:"cvs", t:"Cuadrícula VS", chip:"VS", kit:"cuadricula"};
  m["cuad-coop"]={route:"online-coop", kind:"coop", t:"Cuadrícula Coop", chip:"Coop", kit:"cuadricula"};
  m["cuad-coopvs"]={route:"online-coop", kind:"coopvs", t:"Cuadrícula Coop VS", chip:"Coop VS", kit:"cuadricula"};
  return m; })();
const onlActive = i => { const p=ONL.players[i]; return p && p.on && !p.ret; };
function onlLeave(msg){
  if(ONL){ try{ if(ONL.role==="host") ONL.pub("/all",{t:"closed"}); else if(ONL.conn) ONL.conn.send({t:"bye"}); }catch(e){}
    const c=ONL.client, tm=ONL.timer; clearInterval(tm); setTimeout(()=>{ try{ c&&c.end(true); }catch(e){} }, 300); }
  ONL=null; chatSync(); document.body.classList.remove("inparty"); sheetOff(); const gb=document.getElementById("ogave"); if(gb) gb.remove();
  if(msg) store.set("onl-msg", msg);
  if(location.hash==="#online") route(); else location.hash="online";
}
/* ---- anfitrión ---- */
async function onlHost(name){ try{ await onlHost2(name); }catch(e){ onlLeave("Error al crear la sala: "+(e&&e.message||e)); } }
async function onlHost2(name){
  onlStatus("Conectando con el servidor…");
  let client=null, url=null;
  for(const u of BROKERS){ try{ client=await mqttConnect(u); url=u; break; }catch(e){} }
  if(!client) return onlLeave("No hay conexión con el servidor de salas. Inténtalo en un momento.");
  let code; do{ code=mkCode(); }while(brokerOf(code)!==url);
  const cr=await roomCrypto(code);
  stat("sala-creada");
  ONL={role:"host", code, me:0, players:[{n:name, s:0, on:true, h:[]}], conns:new Map(), byGid:new Map(), cfg:store.get("onl-cfg2",null)||{rounds:5, games:Object.keys(OG).filter(id=>!NICHE.includes(id))}, r:-1, started:false, rate:new Map(), client, sig:true};
  ONL.pub = async (sub, m) => { try{ client.publish(cr.topic+sub, await cr.seal(m)); }catch(e){} };
  client.subscribe(cr.topic+"/h");
  client.on("message", async (topic, payload)=>{
    if(!ONL||ONL.client!==client||topic!==cr.topic+"/h") return;
    const o=await cr.open(payload.toString()); if(!o||typeof o.g!=="string"||!/^[a-z0-9]{8,24}$/.test(o.g)||!o.m) return;
    let conn=ONL.byGid.get(o.g);
    if(!conn){ if(o.m.t!=="hello") return; conn={gid:o.g, open:true, seen:Date.now(), send:m=>ONL.pub("/g/"+o.g, m), close(){ if(!this.open) return; this.open=false; onlGone(this); }}; ONL.byGid.set(o.g, conn); }
    if(!conn.open) return;
    conn.seen=Date.now(); if(o.m.t==="ping") return;
    onlHostRecv(conn, o.m);
  });
  client.on("offline", ()=>{ if(ONL&&ONL.client===client){ ONL.sig=false; if(location.hash==="#online-sala") onlineLobby(); } });
  client.on("connect", ()=>{ if(ONL&&ONL.client===client&&ONL.sig===false){ ONL.sig=true; if(location.hash==="#online-sala") onlineLobby(); } });
  ONL.timer=setInterval(()=>{ if(!ONL) return; ONL.pub("/all",{t:"ping"}); const now=Date.now(); ONL.byGid.forEach(c=>{ if(c.open&&now-c.seen>30000) c.close(); }); }, 4000);
  onlKeepAwake(); location.hash="online-sala";
}
function onlGone(conn){
  if(!ONL) return; const i=conn._pidx;
  if(i!=null && ONL.players[i]){ ONL.players[i].on=false; ONL.conns.delete(i); onlBroadcast({t:"lobby", players:onlPublic(), cfg:ONL.cfg}); onlCheckRaceEnd(); onlDuelSkip(); }
}
function onlHostRecv(conn, m){
  if(!ONL || typeof m!=="object" || !m || typeof m.t!=="string") return;
  const now=Date.now(), b=ONL.rate.get(conn)||[]; const recent=b.filter(x=>now-x<10000); recent.push(now); ONL.rate.set(conn,recent);
  if(recent.length>40) { onlSend(conn,{t:"closed", why:"Demasiados mensajes"}); return conn.close(); }
  if(m.t==="hello"){
    if(conn._pidx!=null) return;
    if(ONL.started) { onlSend(conn,{t:"closed", why:"La partida ya ha empezado"}); return setTimeout(()=>conn.close(),300); }
    if(m.sig!==DATA_SIG()) { onlSend(conn,{t:"closed", why:"Versión distinta: recarga la página"}); return setTimeout(()=>conn.close(),300); }
    if(ONL.players.filter(p=>p.on).length>=8) { onlSend(conn,{t:"closed", why:"La sala está llena"}); return setTimeout(()=>conn.close(),300); }
    let n=cleanName(m.name)||"Jugador"; const taken=new Set(ONL.players.map(p=>p.n.toLowerCase())); let k=2, base=n; while(taken.has(n.toLowerCase())) n=(base.slice(0,11)+" "+k++);
    const idx=ONL.players.push({n, s:0, on:true, h:[]})-1; conn._pidx=idx; ONL.conns.set(idx, conn);
    onlSend(conn,{t:"welcome", you:idx, code:ONL.code});
    onlSend(conn,{t:"lobby", players:onlPublic(), cfg:ONL.cfg});
    onlBroadcast({t:"lobby", players:onlPublic(), cfg:ONL.cfg});
    return;
  }
  const i=conn._pidx; if(i==null) return;
  if(m.t==="chat") return onlChatIn(i, m);
  if(m.t==="win"||m.t==="out") return onlRaceEvent(i, m.t, m.r, cleanAns(m.a));
  if(m.t==="pick") return onlDuelPick(i, m.r, m.i);
  if(m.t==="qbid"||m.t==="qliar"||m.t==="qpk"||m.t==="qgive") return onlQdmEvent(i, m);
  if(m.t==="chk"||m.t==="chgive") return onlChEvent(i, m);
  if(m.t==="cdp"||m.t==="cdgive") return onlCdEvent(i, m);
  if(m.t==="try") return onlAttemptEvent(i, m.r, m.n, !!m.ok, cleanAns(m.a));
  if(m.t==="prog") return onlProgEvent(i, m.r, m.d);
  if(m.t==="csel") return onlCoopSel(i, m.r, m.k);
  if(m.t==="cpick") return onlCoopPick(i, m.r, m.k, m.i);
  if(m.t==="surr") return onlDuelSurrender(i, m.r);
  if(m.t==="quit") return onlRetire(i);
  if(m.t==="flag"){ if(ONL.round&&m.r===ONL.round.r&&!ONL.round.over){ onlGv(i); onlBroadcast({t:"gaveup", r:m.r, by:i, quit:!!m.quit}); } return; }
  if(m.t==="bye") return conn.close();
}
function onlStart(){
  if(!ONL||ONL.role!=="host") return;
  const pool=ONL.cfg.games.slice(); if(!pool.length) return;
  stat("partida-online"); ONL.order=mkOrder(pool, ONL.cfg.rounds);
  ONL.started=true; ONL.players.forEach(p=>{p.s=0;p.h=[];});
  onlNextRound(0);
}
function onlNextRound(r){
  if(r>=ONL.cfg.rounds) return onlBroadcast({t:"final", players:onlPublic()});
  const game=ONL.order[r], seed=mkSeed(), M=OG[game]||{kind:"race"};
  ONL.round={r, game, kind:M.kind, t0:Date.now(), prog:{}, out:new Set(ONL.players.map((p,i)=>p.ret?i:-1).filter(i=>i>=0)), over:false, att:{}};
  if(M.kind==="coop"||M.kind==="coopvs"){
    const n=ONL.players.filter((p,i)=>onlActive(i)).length;
    ONL.coop={r, seed, grid:cuadGenSeeded(seed), cells:Array(9).fill(null), left:12+3*Math.max(0,n-1), sel:{}, msg:"", over:false};
    onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
    onlBroadcast({t:"coop", c:onlCoopPub()});
    return;
  }
  if(M.kind==="cards"){
    clearTimeout(ONL.cd&&ONL.cd.to);
    const d=cdDeal(ONL.players.length);
    ONL.cd={r, hands:d.hands, cats:d.cats, round:0, plays:ONL.players.map(()=>null), used:ONL.players.map(()=>[]), sc:ONL.players.map(()=>0), gave:ONL.players.map(()=>false), n0:ONL.players.filter((p,j)=>onlActive(j)).length, rev:null, over:false};
    onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
    cdArm(); return cdBroadcast();
  }
  if(M.kind==="chain"){
    clearTimeout(ONL.ch&&ONL.ch.to);
    const desc=chDesc(M.sub, Math.random), act=ONL.players.map((p,i)=>i).filter(onlActive);
    ONL.ch={r, sub:M.sub, desc, T:chTopic(desc), used:[], alive:ONL.players.map((p,i)=>onlActive(i)), turn:act[Math.floor(Math.random()*act.length)], miss:null, ev:{k:"start", n:Date.now(), nt:1}, over:false};
    onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
    chArm(CH_HOLD); return chBroadcast();
  }
  if(M.kind==="bid"){
    const T=qdmTopic(mulberry(seed)); clearTimeout(ONL.qdm&&ONL.qdm.to);
    const act=ONL.players.map((p,i)=>i).filter(onlActive); const t0=act[Math.floor(Math.random()*act.length)];
    ONL.qdm={r, seed, T, max:T.ans.length, phase:"bid", turn:t0, bids:[], out:[], bidder:null, caller:null, need:0, found:[], miss:null};
    onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
    return qBroadcast();
  }
  if(DUEL.includes(game)){
    const rng=mulberry(seed), sc=P.map((p,i)=>i).filter(i=>P[i].g>0); let tgt;
    const sh=a=>{ a=a.slice(); for(let j=a.length-1;j>0;j--){ const k=Math.floor(rng()*(j+1)); [a[j],a[k]]=[a[k],a[j]]; } return a; };
    for(;;){ const k=3+Math.floor(rng()*3); tgt=sh(sc).slice(0,k).reduce((s,i)=>s+P[i].g,0); if(tgt>=300&&tgt<=1200) break; }
    const on=ONL.players.map(p=>p.on);
    const act0=ONL.players.map((p,i)=>onlActive(i));
    ONL.duel={r, tgt, left:ONL.players.map(()=>tgt), tries:ONL.players.map(()=>[]), used:[], turn:-1, over:false, win:[], gave:ONL.players.map(p=>!!p.ret)};
    onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
    onlBroadcast({t:"duel", d:ONL.duel});
  } else onlBroadcast({t:"round", r, rounds:ONL.cfg.rounds, game, seed, players:onlPublic()});
}
function onlRaceEvent(i, kind, r, a){
  const R=ONL.round; if(!R || R.over || r!==R.r || DUEL.includes(R.game)) return;
  if(R.kind!=="race"&&R.kind!=="att"){ if(kind!=="win"){ R.out.add(i); onlCheckRaceEnd(); } return; }
  if(onlPuntos() && R.kind==="race" && !ATT.includes(R.game)){
    if(kind==="win" && !(R.pts&&R.pts[i]!=null)){ R.pts=R.pts||{}; R.ans=R.ans||{}; R.pts[i]=100+Math.max(0,Math.round(100-5*(Date.now()-(R.t0||Date.now()))/1000)); R.ans[i]=a||"";
      if(!R.pto) R.pto=setTimeout(onlPtsEnd, 20000); }
    R.out.add(i); return onlCheckRaceEnd();
  }
  if(kind==="win" && !ATT.includes(R.game)){ R.over=true; onlAward([i]); onlBroadcast({t:"end", r, win:[i], ans:a||"", players:onlPublic()}); }
  else if(kind!=="win"){ R.out.add(i); onlCheckRaceEnd(); }
}
function onlAttemptEvent(i, r, n, ok, a){
  const R=ONL.round; if(!R || R.over || r!==R.r || !ATT.includes(R.game) || !Number.isInteger(n) || n<1 || n>12) return;
  const t=R.att[i]||(R.att[i]={n:0, solved:null, a:""}); if(t.solved!=null) return;
  t.n=Math.max(t.n,n);
  if(ok){ t.solved=n; t.a=a; const best=Math.min(...Object.values(R.att).filter(x=>x.solved!=null).map(x=>x.solved));
    if(best===n) onlBroadcast({t:"solved", r, by:i, n}); }
  onlCheckRaceEnd();
}
function onlProgEvent(i, r, d){
  const R=ONL.round; if(!R||R.over||r!==R.r||!d||typeof d!=="object") return;
  if(R.kind==="reto"){
    const picks=Array.isArray(d.picks)?d.picks.slice(0,12).map(x=>Array.isArray(x)?[cleanAns(x[0]).slice(0,30), cleanAns(x[1]).slice(0,16), +x[2]||0]:null).filter(Boolean):[];
    R.prog[i]={total:Math.max(0,Math.min(99999,+d.total||0)), picks, done:!!d.done};
  } else if(R.kind==="mmr"){
    R.prog[i]={filled:Math.max(0,Math.min(15,+d.filled||0)), left:0, done:!!d.done};
  } else if(R.kind==="golf"){
    const f=Math.max(0,Math.min(GOLF_H,Math.floor(+d.filled||0))); R.prog[i]={filled:f, tot:Math.max(0,Math.min(GOLF_H*GOLF_MAX,Math.floor(+d.tot||0))), left:0, done:!!d.done&&f>=GOLF_H};
  } else if(R.kind==="t5"){
    R.prog[i]={filled:Math.max(0,Math.min(5,+d.filled||0)), left:Math.max(0,Math.min(3,+d.left||0)), done:!!d.done};
    if(R.prog[i].filled===5 && !onlPuntos()){ R.over=true; onlAward([i]); onlBroadcast({t:"prog", r, p:R.prog}); return onlBroadcast({t:"end", r, win:[i], note:`${ONL.players[i].n} ha completado el Top 5`, players:onlPublic()}); }
  } else if(R.kind==="cvs"){
    R.prog[i]={filled:Math.max(0,Math.min(9,+d.filled||0)), left:Math.max(0,Math.min(9,+d.left||0)), done:!!d.done};
    if(R.prog[i].filled===9 && !onlPuntos()){ R.over=true; onlAward([i]); onlBroadcast({t:"prog", r, p:R.prog}); return onlBroadcast({t:"end", r, win:[i], note:`${ONL.players[i].n} ha completado la cuadrícula`, players:onlPublic()}); }
  } else return;
  if(R.prog[i].done && !(R.dord||(R.dord=[])).includes(i)){ R.dord.push(i); if(onlPuntos() && !R.pto) R.pto=setTimeout(onlProgPts, 60000); }
  onlBroadcast({t:"prog", r, p:R.prog});
  onlCheckRaceEnd();
}
function onlCheckRaceEnd(){
  const R=ONL&&ONL.round; if(!R||R.over||DUEL.includes(R.game)) return;
  if(R.kind==="coop"||R.kind==="coopvs") return onlCoopCheck();
  if(R.kind==="bid") return onlQdmCheck();
  if(R.kind==="chain") return onlChCheck();
  if(R.kind==="cards") return onlCdCheck();
  if(R.kind==="reto"||R.kind==="cvs"||R.kind==="t5"||R.kind==="mmr"||R.kind==="golf"){
    const done=ONL.players.every((p,i)=>!onlActive(i)||R.out.has(i)||(R.prog[i]&&R.prog[i].done)); if(!done) return;
    if(onlPuntos()) return onlProgPts();
    R.over=true; let w=[], note="";
    const ids=Object.keys(R.prog).map(Number);
    if(R.kind==="reto"){ const L=LEVELS_1000[OG[R.game].lv]; const ok=ids.filter(i=>R.prog[i].done&&R.prog[i].total>=L.t);
      if(ok.length){ const mx=Math.max(...ok.map(i=>R.prog[i].total)); w=ok.filter(i=>R.prog[i].total===mx); }
      note=ids.map(i=>`${ONL.players[i].n} ${R.prog[i].total}`).join(" · ")+` (objetivo ${L.t})`; }
    else if(R.kind==="golf"){ const ok=ids.filter(i=>R.prog[i].done&&!(R.gv&&R.gv.has(i))); if(ok.length){ const mn=Math.min(...ok.map(i=>R.prog[i].tot)); w=ok.filter(i=>R.prog[i].tot===mn); note=ok.sort((a,b)=>R.prog[a].tot-R.prog[b].tot).map(i=>`${ONL.players[i].n} +${R.prog[i].tot}`).join(" · "); } }
    else { const mx=ids.length?Math.max(...ids.map(i=>R.prog[i].filled)):0; if(mx>0) w=ids.filter(i=>R.prog[i].filled===mx);
      note=ids.map(i=>`${ONL.players[i].n} ${R.prog[i].filled}${R.kind==="mmr"?"":"/"+(R.kind==="t5"?5:9)}`).join(" · ")+(R.kind==="mmr"?" (racha)":""); }
    onlAward(w); return onlBroadcast({t:"end", r:R.r, win:w, note, players:onlPublic()});
  }
  if(ATT.includes(R.game)){
    const sol=Object.entries(R.att).filter(([,x])=>x.solved!=null), best=sol.length?Math.min(...sol.map(([,x])=>x.solved)):null;
    const done=ONL.players.every((p,i)=>{ if(!onlActive(i)||R.out.has(i)) return true; const t=R.att[i]; return t && (t.solved!=null || (best!=null && t.n>=best)); });
    if(!done) return;
    R.over=true; const w=sol.filter(([,x])=>x.solved===best).map(([k])=>+k); const first=w.length?R.att[w[0]]:null;
    onlAward(w); onlBroadcast({t:"end", r:R.r, win:w, ans:first?first.a:"", tries:best, players:onlPublic()});
    return;
  }
  if(ONL.players.every((p,i)=>!onlActive(i)||R.out.has(i))){ if(R.pts) return onlPtsEnd(); R.over=true; onlAward([]); onlBroadcast({t:"end", r:R.r, win:[], players:onlPublic()}); }
}
const onlCoopPub = () => { const c=ONL.coop; return {r:c.r, seed:c.seed, cells:c.cells, left:c.left, sel:c.sel, msg:c.msg, over:c.over}; };
function onlCoopSel(i, r, k){ const c=ONL.coop; if(!c||c.over||r!==c.r||!onlActive(i)) return; if(k===-1||k==null) delete c.sel[i]; else if(Number.isInteger(k)&&k>=0&&k<9&&!c.cells[k]) c.sel[i]=k; else return; c.msg=""; onlBroadcast({t:"coop", c:onlCoopPub()}); }
function onlCoopPick(i, r, k, pi){
  const c=ONL.coop; if(!c||c.over||r!==c.r||!onlActive(i)) return;
  if(!Number.isInteger(k)||k<0||k>8||!Number.isInteger(pi)||pi<0||pi>=P.length) return;
  if(c.cells[k]){ c.msg=`Esa casilla ya la ha rellenado ${ONL.players[c.cells[k].by].n}`; return onlBroadcast({t:"coop", c:onlCoopPub()}); }
  if(c.cells.some(x=>x&&x.p===pi)) return;
  const row=c.grid.rows[Math.floor(k/3)], col=c.grid.cols[k%3], ok=row.t(P[pi])&&col.t(P[pi]);
  c.left--;
  if(ok){ c.cells[k]={p:pi, by:i}; Object.keys(c.sel).forEach(j=>{ if(c.sel[j]===k) delete c.sel[j]; }); c.msg=`${ONL.players[i].n}: ${P[pi].n} ✓`; }
  else c.msg=`${ONL.players[i].n}: ${P[pi].n} no cumple ${!row.t(P[pi])?row.txt:col.txt}`;
  onlBroadcast({t:"coop", c:onlCoopPub()}); onlCoopCheck();
}
function onlCoopCheck(){
  const c=ONL.coop, R=ONL.round; if(!c||c.over||!R||R.over) return;
  const full=c.cells.every(Boolean), allOut=ONL.players.every((p,i)=>!onlActive(i)||R.out.has(i));
  if(!full && c.left>0 && !allOut) return;
  c.over=true; R.over=true;
  const cnt={}; c.cells.forEach(x=>{ if(x) cnt[x.by]=(cnt[x.by]||0)+1; });
  let w=[], note=ONL.players.map((p,i)=>`${p.n} ${cnt[i]||0}`).join(" · ")+` · ${c.cells.filter(Boolean).length}/9`;
  if(R.kind==="coop"){ if(full) w=ONL.players.map((p,i)=>i).filter(onlActive); }
  else { const mx=Math.max(0,...Object.values(cnt)); if(mx>0) w=Object.keys(cnt).map(Number).filter(i=>cnt[i]===mx); }
  onlAward(w); onlBroadcast({t:"coop", c:onlCoopPub()}); onlBroadcast({t:"end", r:R.r, win:w, note:(R.kind==="coop"?(full?"¡Cuadrícula completa entre todos! ":"No se completó. "):"")+note, players:onlPublic(), duel:true});
}
function onlRetire(i){
  const p=ONL.players[i]; if(!p||p.ret) return; p.ret=true;
  if(ONL.round&&!ONL.round.over){ ONL.round.out.add(i); }
  onlBroadcast({t:"lobby", players:onlPublic(), cfg:ONL.cfg});
  if(ONL.duel&&!ONL.duel.over&&ONL.round&&ONL.round.kind==="duel") onlDuelSurrender(i, ONL.duel.r); else onlCheckRaceEnd();
}
function onlAbort(){
  if(!ONL||ONL.role!=="host") return;
  ONL.started=false; ONL.round=null; ONL.duel=null; ONL.r=-1; ONL.players.forEach(p=>{p.s=0;p.h=[];p.ret=false;});
  onlBroadcast({t:"abort", players:onlPublic(), cfg:ONL.cfg});
}
const onlPuntos = () => !!(ONL&&ONL.cfg&&ONL.cfg.score==="puntos");
const onlAward = (w, pts) => ONL.players.forEach((p,i)=>{ if(w.includes(i)) p.s += pts&&pts[i]!=null ? pts[i] : (onlPuntos()?100:1); p.h.push(w.includes(i)?1:0); });
/* «Por puntos» en Reto de goles, Cuadrícula VS, Top 5 y Mayor o menor:
   Reto: completarlo 100 + extra por acabar antes (50/30/15/5) + 10 por cada jugador que te sobre; los fallos no cuentan.
   Cuadrícula: casillas/9·100 (+ extra por orden si la completas). Top 5: 20 por acierto (+ extra si lo completas). Mayor o menor: 10 por racha. */
function onlProgPts(){
  const R=ONL&&ONL.round; if(!R||R.over) return; R.over=true; clearTimeout(R.pto);
  const BON=[50,30,15,5], ord=R.dord||[], pts={}, ids=Object.keys(R.prog).map(Number);
  const rankBon = (i, ok) => { const k=ord.filter(ok).indexOf(i); return k<0?0:(BON[k]||5); };
  if(R.kind==="reto"){ const L=LEVELS_1000[OG[R.game].lv], ok=j=>R.prog[j]&&R.prog[j].done&&R.prog[j].total>=L.t;
    ids.filter(ok).forEach(i=>{ pts[i]=100+rankBon(i,ok)+10*Math.max(0,SLOTS.length-(R.prog[i].picks||[]).length); }); }
  else if(R.kind==="cvs"||R.kind==="t5"){ const N=R.kind==="cvs"?9:5, full=j=>R.prog[j]&&R.prog[j].filled===N;
    ids.forEach(i=>{ const f=R.prog[i].filled; if(f>0) pts[i]=Math.round(f/N*100)+(f===N?rankBon(i,full):0); }); }
  else if(R.kind==="golf") ids.filter(i=>!(R.gv&&R.gv.has(i))).forEach(i=>{ const x=100-5*(R.prog[i].tot+GOLF_MAX*(GOLF_H-R.prog[i].filled)); if(x>0) pts[i]=x; });
  else ids.forEach(i=>{ if(R.prog[i].filled>0) pts[i]=10*R.prog[i].filled; });
  const w=Object.keys(pts).map(Number).sort((a,b)=>pts[b]-pts[a]);
  onlAward(w, pts); onlBroadcast({t:"end", r:R.r, win:w, pts, note:w.map(i=>`${ONL.players[i].n} +${pts[i]}`).join(" · "), players:onlPublic()});
}
/* modo «Por puntos»: todos pueden acertar; 100 + bonus por rapidez (hasta 100, baja 5/s); tras el primer acierto quedan 20 s */
function onlPtsEnd(){ const R=ONL.round; if(!R||R.over) return; R.over=true; clearTimeout(R.pto); const w=Object.keys(R.pts||{}).map(Number).sort((a,b)=>R.pts[b]-R.pts[a]);
  onlAward(w, R.pts); onlBroadcast({t:"end", r:R.r, win:w, pts:R.pts||{}, ans:w.length?R.ans[w[0]]:"", note:w.map(i=>`${ONL.players[i].n} +${R.pts[i]}`).join(" · "), players:onlPublic()}); }
function onlDuelPick(i, r, pi){
  const d=ONL.duel; if(!d||d.over||r!==d.r||!onlActive(i)||d.gave[i]||d.left[i]===0) return;
  const best=onlDuelBest(d); if(best!=null && d.tries[i].length>=best) return;
  if(pi===-1){ d.tries[i].push({i:-1, ok:false}); return onlDuelAdvance(); }
  if(!Number.isInteger(pi)||pi<0||pi>=P.length||d.used.includes(pi)) return;
  const g=P[pi].g, ok=g<=d.left[i]; d.used.push(pi); d.tries[i].push({i:pi, ok}); if(ok) d.left[i]-=g;
  if(ok && d.left[i]===0 && best==null) onlBroadcast({t:"solved", r:d.r, by:i, n:d.tries[i].length, kind:"exacto"});
  onlDuelAdvance();
}
function onlDuelSurrender(i, r){
  const d=ONL.duel; if(!d||d.over||r!==d.r||d.gave[i]) return;
  d.gave[i]=true;
  const alive=ONL.players.map((p,j)=>j).filter(j=>onlActive(j)&&!d.gave[j]);
  if(alive.length===1 && ONL.players.filter((p,j)=>p.on).length>1){ d.over=true; d.win=alive; onlAward(alive); onlBroadcast({t:"duel", d}); return onlBroadcast({t:"end", r:d.r, win:alive, players:onlPublic(), duel:true, why:"rendición"}); }
  if(!alive.length) return onlDuelFinish(true);
  onlDuelAdvance();
}
/* duelo online simultáneo: gana quien clave el 0 en menos intentos; los demás siguen mientras puedan igualarlo */
const onlDuelBest = d => { const z=d.left.map((x,j)=>x===0?d.tries[j].length:null).filter(x=>x!=null); return z.length?Math.min(...z):null; };
function onlDuelAdvance(){
  const d=ONL.duel, best=onlDuelBest(d);
  const done = ONL.players.every((p,j)=>!onlActive(j) || d.gave[j] || d.left[j]===0 || (best!=null && d.tries[j].length>=best));
  if(done) return onlDuelFinish(best==null);
  onlBroadcast({t:"duel", d});
}
function onlDuelSkip(){ const d=ONL&&ONL.duel; if(d&&!d.over) onlDuelAdvance(); }
function onlDuelFinish(forced){
  const d=ONL.duel; d.over=true;
  const best=onlDuelBest(d);
  let w=best==null?[]:d.left.map((x,j)=>x===0&&d.tries[j].length===best?j:-1).filter(j=>j>=0);
  if(forced&&!w.length){ const m=Math.min(...d.left); if(m<d.tgt) w=d.left.map((x,j)=>x===m?j:-1).filter(j=>j>=0); }
  d.win=w; onlAward(w); onlBroadcast({t:"duel", d}); onlBroadcast({t:"end", r:d.r, win:w, players:onlPublic(), duel:true});
}
/* ---- ¿Quién da más? online: pujas por turnos, «¡Mientes!» y 30 s para demostrarlo ---- */
const qPub = () => { const q=ONL.qdm; return {r:q.r, seed:q.seed, phase:q.phase, turn:q.turn, bids:q.bids, out:q.out, bidder:q.bidder, caller:q.caller, need:q.need, max:q.max, found:q.found, miss:q.miss, left:q.phase==="prove"?Math.max(0,q.end-Date.now()):0}; };
const qNext = from => { const q=ONL.qdm, n=ONL.players.length; for(let k=1;k<=n;k++){ const j=(from+k)%n; if(onlActive(j)&&!q.out.includes(j)) return j; } return -1; };
function qBroadcast(){ onlBroadcast({t:"qdm", q:qPub()}); }
function qProve(caller){
  const q=ONL.qdm, last=q.bids[q.bids.length-1]; if(!last) return;
  q.phase="prove"; q.bidder=last.i; q.caller=caller; q.need=last.n; q.found=[]; q.miss=null; q.end=Date.now()+QDM_S*1000;
  clearTimeout(q.to); q.to=setTimeout(()=>qFinish(false), QDM_S*1000+900); qBroadcast();
}
function qFinish(ok){
  const q=ONL.qdm, R=ONL.round; if(!q||q.phase==="over"||!R||R.over) return;
  clearTimeout(q.to); q.phase="over"; R.over=true;
  const w = ok ? [q.bidder] : (q.caller!=null&&ONL.players[q.caller] ? [q.caller] : []);
  const b=ONL.players[q.bidder]; onlAward(w); qBroadcast();
  onlBroadcast({t:"end", r:q.r, win:w, note: b?`${b.n} ${ok?"dijo":"se quedó en"} ${q.found.length} de ${q.need}`:"", players:onlPublic(), duel:true});
}
function onlQdmEvent(i, m){
  const q=ONL.qdm; if(!q||q.phase==="over"||m.r!==q.r||!onlActive(i)) return;
  const last=q.bids[q.bids.length-1];
  if(m.t==="qbid"){ if(q.phase!=="bid"||q.turn!==i||!Number.isInteger(m.n)) return; const lo=last?last.n+1:1; if(m.n<lo||m.n>q.max) return;
    q.bids.push({i, n:m.n}); const nx=qNext(i); if(nx===i||nx<0) return qProve(null); q.turn=nx; return qBroadcast(); }
  if(m.t==="qliar"){ if(q.phase!=="bid"||q.turn!==i||!last||last.i===i) return; return qProve(i); }
  if(m.t==="qpk"){ if(q.phase!=="prove"||q.bidder!==i||typeof m.v!=="string"||m.v.length>64||q.found.includes(m.v)) return;
    if(Date.now()>q.end+600) return;
    if(q.T.ok(m.v)){ q.found.push(m.v); q.miss=null; if(q.found.length>=q.need) return qFinish(true); } else q.miss=m.v;
    return qBroadcast(); }
  if(m.t==="qgive"){ if(q.phase==="prove"&&q.bidder===i) return qFinish(false);
    if(q.phase==="bid"&&!q.out.includes(i)){ q.out.push(i); return onlQdmCheck(); } }
}
function onlQdmCheck(){
  const q=ONL.qdm; if(!q||q.phase==="over") return;
  if(q.phase==="prove"){ if(!onlActive(q.bidder)) qFinish(false); return; }
  const alive=ONL.players.map((p,j)=>j).filter(j=>onlActive(j)&&!q.out.includes(j)), last=q.bids[q.bids.length-1];
  if(!alive.length || (alive.length===1 && (!last || last.i===alive[0]))){ if(last) return qProve(null); const R=ONL.round, w=q.out.length?alive:[]; R.over=true; q.phase="over"; onlAward(w); qBroadcast(); return onlBroadcast({t:"end", r:q.r, win:w, players:onlPublic(), duel:true}); }
  if(!alive.includes(q.turn)) q.turn=qNext(q.turn);
  qBroadcast();
}
function onlineQdm(){
  if(!ONL||ONL.kind!=="bid"){ location.hash=ONL?"online-sala":"online"; return; }
  const q=ONL.qdmState, T=ONL.qdmTopic; if(!q||!T){ app.innerHTML=top("¿Quién da más?","")+`<p class="wait">Preparando…</p>`; return; }
  const me=ONL.me, N=i=>esc((ONL.players[i]||{n:"?"}).n), last=q.bids[q.bids.length-1], over=q.phase==="over";
  const qi=document.getElementById("q"), keep=qi?{v:qi.value, f:document.activeElement===qi}:null;
  const lo=last?last.n+1:1, myTurn=q.phase==="bid"&&q.turn===me&&!q.out.includes(me), canLie=myTurn&&!!last&&last.i!==me;
  app.innerHTML = top("¿Quién da más?", `Ronda <em>${ONL.r+1}</em>/${ONL.rounds}`) + qdmTopicBox(T) + `
    <ol class="qbids">${q.bids.map((b,k)=>`<li class="${k===q.bids.length-1?"top":""}"><span>${N(b.i)}</span><b>${b.n}</b></li>`).join("")||`<li class="none">Nadie ha pujado aún</li>`}</ol>
    ${q.phase==="bid"?`
      ${myTurn?`<div class="qstart me">${q.bids.length?"Te toca, ":"¿Cuántos haces, "}<b>${N(me)}</b>?</div><p class="rule">Te toca. ${last?`Sube la puja de ${N(last.i)} o dile «¡Mientes!».`:`¿Cuántos sabrías decir en ${QDM_S} s?`}${T.full?"":" Solo cuentan los de nuestra base."}</p>
        <div class="qbid"><button class="btn ghost" id="mn">−</button><b id="qn">${Math.min(lo,ONL.qN&&ONL.qN>=lo?ONL.qN:lo, q.max||lo)}</b><button class="btn ghost" id="pl">+</button></div>
        <div class="row" style="margin-top:10px">${lo<=q.max?`<button class="btn" id="bid">Pujar</button>`:""}${canLie?`<button class="btn liar" id="liar">¡Mientes!</button>`:""}</div>`
      :`<div class="qstart">${q.bids.length?"Le toca a ":"¿Cuántos haces, "}<b>${N(q.turn)}</b>${q.bids.length?"":"?"}</div><p class="dturn">Sube la puja o dice «¡Mientes!»${q.out.includes(me)?" · te has retirado":""}</p>`}`
    : `<p class="rule">${q.caller!=null?`${N(q.caller)} dice que miente. `:""}<b>${q.bidder===me?"Tú tienes":N(q.bidder)+" tiene"}</b> que decir <b>${q.need}</b> en ${QDM_S} s.</p>
      ${over?"":QCLK("qclk")}
      ${q.bidder===me&&!over?`<div id="srch"></div>${q.miss?`<p class="qmiss">✕ ${esc(qLabel(q.miss))} no cuenta</p>`:""}`:(q.miss&&!over?`<p class="qmiss">✕ ${esc(qLabel(q.miss))} no cuenta</p>`:"")}
      ${qdmFound(q.found, q.need)}`}`;
  document.getElementById("back").onclick=()=>askSheet("¿Salir de la sala?", "Salir", onlLeave, "liar");
  const send=m=>{ m.r=q.r; if(ONL.role==="host") onlQdmEvent(0,m); else onlSend(ONL.conn,m); };
  const nEl=document.getElementById("qn"); let n=nEl?+nEl.textContent:0;
  on("mn",()=>{ n=Math.max(lo,n-1); ONL.qN=n; nEl.textContent=n; });
  on("pl",()=>{ n=Math.min(q.max,n+1); ONL.qN=n; nEl.textContent=n; });
  on("bid",()=>{ document.getElementById("bid").disabled=true; send({t:"qbid", n}); });
  on("liar",()=>{ document.getElementById("liar").disabled=true; send({t:"qliar"}); });
  if(q.phase==="prove"&&!over){
    if(ONL.qEndKey!==q.r+":"+q.bidder){ ONL.qEndKey=q.r+":"+q.bidder; ONL.qEnd=Date.now()+q.left; }
    qdmClock("qclk", ONL.qEnd, null);
    if(q.bidder===me){ const s=qdmSearch(document.getElementById("srch"), T, v=>send({t:"qpk", v}), new Set(q.found)); if(keep){ s.value=keep.v; if(keep.v) s.dispatchEvent(new Event("input")); } if(!chatOpen()) s.focus({preventScroll:true}); }
  } else clearInterval(window.QDMT);
  if(over) onlBarOff(); else onlBarOn(false, q.phase==="prove"?q.bidder!==me:q.out.includes(me));
}
/* ---- juegos por turnos online (Ping Pong, Letra, Mina): el anfitrión lleva el turno y el reloj ---- */
const chPub = () => { const c=ONL.ch; return {r:c.r, sub:c.sub, desc:c.desc, used:c.used, alive:c.alive, turn:c.turn, miss:c.miss, ev:c.ev, over:c.over, left:Math.max(0,c.end-Date.now()), hold:Math.max(0,(c.hold||0)-Date.now())}; };
function chBroadcast(){ onlBroadcast({t:"ch", c:chPub()}); }
const chAlive = () => ONL.players.map((p,i)=>i).filter(i=>ONL.ch.alive[i]&&onlActive(i));
function chArm(hold=0){ const c=ONL.ch; clearTimeout(c.to); c.hold=Date.now()+hold; c.end=c.hold+CH_SEC(c.sub)*1000; c.to=setTimeout(()=>chTimeUp(), hold+CH_SEC(c.sub)*1000+900); }
function chNext(hold=0){ const c=ONL.ch, n=ONL.players.length; for(let k=1;k<=n;k++){ const j=(c.turn+k)%n; if(c.alive[j]&&onlActive(j)){ c.turn=j; break; } } chArm(hold); }
function chEnd(w, note){ const c=ONL.ch, R=ONL.round; if(!c||c.over||!R||R.over) return; clearTimeout(c.to); c.over=true; R.over=true; onlAward(w); chBroadcast(); onlBroadcast({t:"end", r:c.r, win:w, note, players:onlPublic(), duel:true}); }
function chElim(i, ev){ const c=ONL.ch; c.alive[i]=false; c.ev=ev; const a=chAlive(); if(a.length<=1){ c.ending=true; clearTimeout(c.to); chBroadcast(); return setTimeout(()=>chEnd(a, a.length?`${ONL.players[a[0]].n} es el último en pie`:""), CH_FLASH); }
  if(c.sub==="mina"){ c.desc=chDesc(c.sub, Math.random); c.T=chTopic(c.desc); c.used=[]; ev.nt=1; }
  const hold=ev.nt?CH_HOLD:CH_FLASH;
  if(c.turn===i) chNext(hold); else if(ev.nt) chArm(hold); chBroadcast(); }   /* quien se rinde fuera de su turno no le quita tiempo al que juega */
function chTimeUp(){ const c=ONL.ch; if(!c||c.over||c.ending) return; chElim(c.turn, {k:"time", by:c.turn, n:Date.now()}); }
function onlChEvent(i, m){
  const c=ONL.ch; if(!c||c.over||c.ending||m.r!==c.r||!onlActive(i)) return;
  if(m.t==="chgive"){ if(c.alive[i]) chElim(i, {k:"give", by:i, n:Date.now()}); return; }
  if(m.t!=="chk"||c.turn!==i||typeof m.v!=="string"||m.v.length>64) return;
  if(Date.now()>c.end+600||Date.now()<(c.hold||0)-300) return;
  const v=m.v;
  if(c.used.includes(v)){ c.miss={by:i, v, why:"ya se ha dicho"}; return chBroadcast(); }
  if(!c.T.ok(v)){ c.miss={by:i, v, why:"no vale"}; return chBroadcast(); }
  if(c.T.mines.has(v)) return chElim(i, {k:"boom", by:i, v, n:Date.now()});
  c.used.push(v); c.miss=null; c.ev=null;
  if(!c.T.ans.some(x=>!c.used.includes(x)&&!c.T.mines.has(x))){
    if(c.sub==="mina"){ c.desc=chDesc(c.sub, Math.random); c.T=chTopic(c.desc); c.used=[]; c.ev={k:"new", n:Date.now(), nt:1}; chNext(CH_HOLD); return chBroadcast(); }
    else return chEnd(chAlive(), "No quedan más en la base: punto para los que siguen vivos");
  }
  chNext(); chBroadcast();
}
function onlChCheck(){ const c=ONL.ch; if(!c||c.over) return; const a=chAlive(); if(a.length<=1) return chEnd(a, a.length?`${ONL.players[a[0]].n} es el último en pie`:""); if(!onlActive(c.turn)) chNext(); chBroadcast(); }
const chAlive2 = c => c.alive.filter((a,i)=>a&&ONL.players[i]&&ONL.players[i].on&&!ONL.players[i].ret).length;
function onlineChain(){
  if(!ONL||ONL.kind!=="chain"){ location.hash=ONL?"online-sala":"online"; return; }
  const c=ONL.chState; if(!c){ app.innerHTML=top("…","")+`<p class="wait">Preparando…</p>`; return; }
  const dk=JSON.stringify(c.desc); if(ONL.chKey!==dk){ ONL.chKey=dk; ONL.chT=chTopic(c.desc); }
  const T=ONL.chT, me=ONL.me, mine=c.turn===me&&!c.over&&c.alive[me];
  const qi=document.getElementById("q"), keep=qi?{v:qi.value}:null;
  const [cb,cf]=CARD_KIT[c.sub]; app.style.setProperty("--cb",cb); app.style.setProperty("--cf",cf);
  document.body.classList.add("chainon");
  app.innerHTML = chView({kind:c.sub, T, used:c.used, over:c.over, canType:mine, mine, canGive:false, turnName:c.over?null:ONL.players[c.turn].n,
    miss:c.miss&&c.miss.by===me?`${qLabel(c.miss.v)} ${c.miss.why}`:null,
    alive:ONL.players.map((p,i)=>({n:p.n, on:!!c.alive[i]&&p.on&&!p.ret, turn:i===c.turn&&!c.over, dead:!!(c.ev&&c.ev.by===i&&(c.ev.k==="boom"||c.ev.k==="time"))})), pill:`Ronda <em>${ONL.r+1}</em>/${ONL.rounds}`});
  document.getElementById("back").onclick=()=>askSheet("¿Salir de la sala?", "Salir", onlLeave, "liar");
  const send=m=>{ m.r=c.r; if(ONL.role==="host") onlChEvent(0,m); else onlSend(ONL.conn,m); };
  if(!c.over){ const k=c.r+":"+c.turn+":"+c.used.length+":"+dk.length; if(ONL.chClk!==k){ ONL.chClk=k; ONL.chEnd=Date.now()+c.left; } qdmClock("qclk", ONL.chEnd, null, CH_SEC(c.sub)); } else clearInterval(window.QDMT);
  if(mine){ const s=chSearch(document.getElementById("srch"), c.sub, v=>send({t:"chk", v}), new Set(c.used), c.desc, T.ty); if(keep&&keep.v){ s.value=keep.v; s.dispatchEvent(new Event("input")); } if(!chatOpen()) s.focus({preventScroll:true}); }
  if(c.ev && c.ev.n!==ONL.chEv){ ONL.chEv=c.ev.n; const who=ONL.players[c.ev.by]?esc(ONL.players[c.ev.by].n):"", tp=c.ev.nt&&!c.over&&chAlive2(c)>1?T.t:null;
    if(c.ev.k==="boom"||c.ev.k==="time"||c.ev.k==="give") chFx({bad:true, head:c.ev.by===me?"Has sido <em>ELIMINADO</em>":outH(ONL.players[c.ev.by]?ONL.players[c.ev.by].n:""), topic:tp, newT:true});
    else if(c.ev.k==="new") chFx({head:"Tema agotado", topic:T.t, newT:true});
    else if(c.ev.k==="start") chFx({topic:T.t}); }
  if(c.over) onlBarOff(); else onlBarOn(false, !c.alive[me]);
}
/* ---- Cartas online: todos eligen a la vez; el anfitrión destapa cuando han elegido todos (o se acaba el tiempo) ---- */
/* sigue jugando: conectado, sin abandonar y sin rendirse */
const cdIn = j => onlActive(j) && !(ONL.cd.gave&&ONL.cd.gave[j]);
const cdPub = () => { const c=ONL.cd; return {gave:c.gave, r:c.r, hands:c.hands, cats:c.cats, round:c.round, picked:c.plays.map(x=>x!=null), used:c.used, sc:c.sc, rev:c.rev, over:c.over, left:Math.max(0,c.end-Date.now())}; };
function cdBroadcast(){ onlBroadcast({t:"cd", c:cdPub()}); }
function cdArm(){ const c=ONL.cd; clearTimeout(c.to); c.end=Date.now()+CD_SEC*1000; c.to=setTimeout(cdResolve, CD_SEC*1000+900); }
function cdResolve(){
  const c=ONL.cd; if(!c||c.over||c.rev) return; clearTimeout(c.to);
  ONL.players.forEach((p,j)=>{ if(c.plays[j]==null && cdIn(j)){ const av=c.hands[j].filter(i=>!c.used[j].includes(i)); c.plays[j]=av[Math.floor(Math.random()*av.length)]; c.used[j].push(c.plays[j]); } });
  const k=c.cats[c.round], w=cdWinners(k, c.plays.map((x,j)=>cdIn(j)?x:null)); w.forEach(j=>c.sc[j]++);
  c.rev={plays:c.plays.slice(), w, k}; cdBroadcast();
  c.to=setTimeout(()=>{ c.round++; c.rev=null; c.plays=ONL.players.map(()=>null);
    if(c.round>=CD_N){ c.over=true; const R=ONL.round; if(R) R.over=true; const act=ONL.players.map((p,j)=>j).filter(cdIn), mx=Math.max(...act.map(j=>c.sc[j])), win=act.filter(j=>c.sc[j]===mx&&mx>0);
      onlAward(win); cdBroadcast(); return onlBroadcast({t:"end", r:c.r, win, note:act.map(j=>`${ONL.players[j].n} ${c.sc[j]}`).join(" · "), players:onlPublic(), duel:true}); }
    cdArm(); cdBroadcast(); }, 4500);
}
function onlCdEvent(i, m){
  const c=ONL.cd; if(!c||c.over||m.r!==c.r) return;
  if(m.t==="cdgive"){ if(cdIn(i)){ c.gave[i]=true; onlCdCheck(); } return; }
  if(c.rev||m.round!==c.round||!cdIn(i)) return;
  if(c.plays[i]!=null || !c.hands[i] || !c.hands[i].includes(m.c) || c.used[i].includes(m.c)) return;
  c.plays[i]=m.c; c.used[i].push(m.c);
  if(ONL.players.every((p,j)=>!cdIn(j)||c.plays[j]!=null)) return cdResolve();
  cdBroadcast();
}
function onlCdCheck(){ const c=ONL.cd; if(!c||c.over) return; const inn=ONL.players.map((p,j)=>j).filter(cdIn), R=ONL.round;
  /* si solo queda uno (o nadie), la ronda termina ya */
  if(!inn.length||(inn.length===1&&c.n0>1)){ clearTimeout(c.to); c.over=true; c.rev=null; if(R) R.over=true; onlAward(inn); cdBroadcast(); return onlBroadcast({t:"end", r:c.r, win:inn, note:inn.length?"Los demás se han retirado":"Todos se han rendido", players:onlPublic(), duel:true}); }
  if(!c.rev && inn.every(j=>c.plays[j]!=null)) return cdResolve(); cdBroadcast(); }
function onlineCartas(){
  if(!ONL||ONL.kind!=="cards"){ location.hash=ONL?"online-sala":"online"; return; }
  const c=ONL.cdState; if(!c){ app.innerHTML=top("Versus","")+`<p class="wait">Repartiendo…</p>`; return; }
  const me=ONL.me, k=c.cats[c.round], N=j=>(ONL.players[j]||{n:"?"}).n;
  const [cb,cf]=CARD_KIT.cartas; app.style.setProperty("--cb",cb); app.style.setProperty("--cf",cf);
  const out=j=>!!(c.gave&&c.gave[j]), mine=!c.rev&&!c.over&&!c.picked[me]&&!out(me);
  const waiting=ONL.players.map((p,j)=>j).filter(j=>ONL.players[j].on&&!ONL.players[j].ret&&!c.picked[j]&&!out(j)&&j!==me).map(N);
  app.innerHTML = cdView({cats:c.cats, round:c.over?CD_N:c.round, over:false, pill:`Ronda <em>${ONL.r+1}</em>/${ONL.rounds}`,
    score:ONL.players.map((p,j)=>({n:p.n, s:c.sc[j]||0, me:j===me})).filter((x,j)=>ONL.players[j].on||c.sc[j]),
    reveal:c.rev?Object.assign(c.rev.plays.map((i,j)=>({n:N(j), i, win:c.rev.w.includes(j)})).filter((x,j)=>x.i!=null),{k:c.rev.k}):null,
    msg:c.rev?(c.rev.w.length?`Ronda para ${c.rev.w.map(j=>`<b>${esc(N(j))}</b>`).join(" y ")}`:"Nadie puntúa"):(!mine&&!c.over?`${out(me)?"Te has rendido. ":""}Esperando a ${waiting.length?waiting.map(esc).join(", "):"los demás"}…`:null),
    hand:c.over||out(me)?null:c.hands[me], used:c.used[me]||[], canPick:mine}) + (mine||(!c.rev&&!c.over)?QCLK("qclk"):"");
  document.getElementById("back").onclick=()=>askSheet("¿Salir de la sala?", "Salir", onlLeave, "liar");
  if(!c.rev&&!c.over){ const key=c.r+":"+c.round; if(ONL.cdClk!==key){ ONL.cdClk=key; ONL.cdEnd=Date.now()+c.left; } qdmClock("qclk", ONL.cdEnd, null, CD_SEC); } else clearInterval(window.QDMT);
  app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ app.querySelectorAll("[data-c]").forEach(x=>x.disabled=true); const m={t:"cdp", r:c.r, round:c.round, c:+b.dataset.c}; if(ONL.role==="host") onlCdEvent(0,m); else onlSend(ONL.conn,m); });
  if(c.over) onlBarOff(); else onlBarOn(false, out(me));
}
/* ---- invitado ---- */
async function onlJoin(name, code){ try{ await onlJoin2(name, code); }catch(e){ onlLeave("Error al unirse: "+(e&&e.message||e)); } }
async function onlJoin2(name, code){
  onlStatus("Conectando con el servidor…");
  code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);
  if(code.length!==6 || [...code].some(c=>!ONL_ALPHA.includes(c))) return onlLeave("Ese código no es válido. Son 6 caracteres, sin I, L, O ni 0/1.");
  let client; try{ client=await mqttConnect(brokerOf(code)); }catch(e){ return onlLeave("No hay conexión con el servidor de salas. Inténtalo en un momento."); }
  const cr=await roomCrypto(code), gid=rid(12);
  stat("sala-unida");
  ONL={role:"guest", code, me:null, players:[], cfg:null, r:-1, client, last:Date.now()};
  const send = async m => { try{ client.publish(cr.topic+"/h", await cr.seal({g:gid, m})); }catch(e){} };
  ONL.conn={open:true, send};
  client.subscribe([cr.topic+"/all", cr.topic+"/g/"+gid]);
  client.on("message", async (topic, payload)=>{
    if(!ONL||ONL.client!==client) return;
    const m=await cr.open(payload.toString()); if(!m||typeof m.t!=="string") return;
    ONL.last=Date.now();
    if(m.t==="ping") return;
    if(m.t==="lobby"&&ONL.me==null) return;
    onlHandle(m,false);
  });
  let tries=0;
  const hello=()=>{ if(!ONL||ONL.client!==client||ONL.me!=null) return; onlStatus("Buscando la sala "+code+"… ("+(tries+1)+"/15)"); if(++tries>15) return onlLeave("No encuentro la sala "+code+". Comprueba el código y que el anfitrión tenga la sala abierta en pantalla."); send({t:"hello", name, sig:DATA_SIG()}); setTimeout(hello, 2000); };
  client.on("connect", ()=>{ if(ONL&&ONL.client===client&&ONL.me==null) send({t:"hello", name, sig:DATA_SIG()}); });
  hello();
  ONL.timer=setInterval(()=>{ if(!ONL||ONL.client!==client) return; send({t:"ping"}); if(ONL.me!=null && Date.now()-ONL.last>30000) onlLeave("Se ha perdido la conexión con la sala."); }, 4000);
  onlKeepAwake();
}
let WAKE=null;
const onlKeepAwake = async () => { try{ if(navigator.wakeLock&&!WAKE){ WAKE=await navigator.wakeLock.request("screen"); WAKE.addEventListener("release",()=>{ WAKE=null; }); } }catch(e){} };
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState!=="visible"||!ONL) return; onlKeepAwake(); if(ONL.role==="guest") ONL.last=Date.now(); else ONL.byGid.forEach(c=>{ c.seen=Date.now(); }); try{ if(ONL.client&&!ONL.client.connected) ONL.client.reconnect(); }catch(e){} });
const alertMsg = t => { store.set("onl-msg", t); route(); };
/* ---- lo que ven todos (también el anfitrión, en local) ---- */
function onlHandle(m, local){
  if(!ONL || !m || typeof m!=="object") return;
  const okPlayers = a => Array.isArray(a) && a.length<=16 && a.every(p=>p&&typeof p.n==="string"&&Number.isInteger(p.s));
  switch(m.t){
    case "welcome": if(Number.isInteger(m.you)) ONL.me=m.you; location.hash="online-sala"; break;
    case "lobby": if(okPlayers(m.players)) ONL.players=m.players.map(p=>({n:cleanName(p.n),s:p.s,on:!!p.on,ret:!!p.ret,h:Array.isArray(p.h)?p.h:[]})); if(m.cfg&&ONL.role==="guest"&&Array.isArray(m.cfg.games)) ONL.cfg={rounds:Math.max(1,Math.min(99,+m.cfg.rounds||5)), games:m.cfg.games.filter(g=>OG[g]), score:m.cfg.score==="puntos"?"puntos":"rapido"};
      if(ONL.role==="guest"&&location.hash==="#online-fin"){ ONL.r=-1; ONL.game=null; location.hash="online-sala"; } else if(location.hash==="#online-sala") onlineLobby(); break;
    case "round": {
      if(!Number.isInteger(m.r)||!OG[m.game]) return;
      if(okPlayers(m.players)) ONL.players=m.players.map(p=>({n:cleanName(p.n),s:p.s,on:!!p.on,ret:!!p.ret,h:p.h||[]}));
      if(m.r===0||!ONL.hist) ONL.hist=[]; ONL.hist[m.r]=m.game; if(m.r>0) tapGuard();
      const M=OG[m.game]; ONL.gave=[]; onlGaveBadge(); clearInterval(ONL.nxT); ONL.r=m.r; ONL.rounds=m.rounds; ONL.og=m.game; ONL.kind=M.kind; ONL.game=M.route; ONL.retoLv=M.lv; ONL.myDone=false; ONL.prog={}; ONL.mySel=null; ONL.over=false; ONL.surr=false; document.body.classList.remove("onlw"); sheetOff(); { const q=document.getElementById("ask"); if(q) q.remove(); }
      if(ONL.retired){ ONL.playing=false; if(location.hash==="#online-sala") onlineLobby(); break; }
      ONL.playing=true;
      if(M.kind==="cards"){ ONL.cdState=null; if(location.hash==="#online-cartas") route(); else location.hash="online-cartas"; }
      else if(M.kind==="chain"){ ONL.chState=null; ONL.chKey=null; if(location.hash==="#online-chain") route(); else location.hash="online-chain"; }
      else if(M.kind==="bid"){ ONL.qdmTopic=qdmTopic(mulberry(m.seed>>>0)); ONL.qdmState=null; ONL.qN=0; if(location.hash==="#online-qdm") route(); else location.hash="online-qdm"; }
      else if(M.kind==="duel"){ location.hash="online-duelo"; if(location.hash==="#online-duelo") route(); }
      else if(M.kind==="coop"||M.kind==="coopvs"){ ONL.coopGrid=cuadGenSeeded(m.seed>>>0); ONL.coopState=null; if(location.hash==="#online-coop") route(); else location.hash="online-coop"; }
      else { ONL_SEED=(M.kind==="reto"? (m.seed+Math.imul((ONL.me||0)+1,2654435761)) : m.seed)>>>0; if(location.hash.slice(1)===M.route) route(); else location.hash=M.route; }
      break; }
    case "cd": if(m.c&&m.c.r===ONL.r&&Array.isArray(m.c.hands)&&Array.isArray(m.c.cats)){ ONL.cdState=m.c; if(location.hash==="#online-cartas") onlineCartas(); } break;
    case "ch": if(m.c&&m.c.r===ONL.r&&Array.isArray(m.c.used)&&m.c.desc&&CH[m.c.sub]){ ONL.chState=m.c; if(location.hash==="#online-chain") onlineChain(); } break;
    case "qdm": if(m.q&&m.q.r===ONL.r&&Array.isArray(m.q.bids)){ if(!Number.isInteger(m.q.max)) m.q.max=999; ONL.qdmState=m.q; if(location.hash==="#online-qdm") onlineQdm(); } break;
    case "duel": if(m.d&&Array.isArray(m.d.left)){ ONL.duelState=m.d; if(location.hash==="#online-duelo") onlineDuel(); } break;
    case "end": {
      if(m.r!==ONL.r) return; ONL.playing=false; ONL.over=true; onlBarOff(); tapGuard(); chatClose();
      if(GAME.reveal && location.hash.slice(1)===ONL.game) GAME.reveal();
      if(okPlayers(m.players)) ONL.players=m.players.map(p=>({n:cleanName(p.n),s:p.s,on:!!p.on,ret:!!p.ret,h:p.h||[]}));
      const w=(Array.isArray(m.win)?m.win:[]).filter(i=>ONL.players[i]), names=w.map(i=>esc(ONL.players[i].n)).join(" y ");
      const mine=w.includes(ONL.me), last=ONL.r>=ONL.rounds-1;
      setTimeout(()=>{ const d=showSheet(w.length?"ok":"bad", `<span class="sh-ic">${w.length?"✓":"✕"}</span><div class="sh-tx"><b>${w.length?(m.pts?(mine?`¡+${+m.pts[ONL.me]||0} puntos!`:`Acierta${w.length>1?"n":""} ${names}`):(mine&&w.length===1?"¡Punto para ti!":`Punto para ${names}`)):"Nadie puntúa"}</b>${m.ans&&!mine?`<span class="ans">Ha dicho <strong>${esc(cleanAns(m.ans))}</strong></span>`:""}${m.note?`<span class="ans">${esc(String(m.note).slice(0,160))}</span>`:""}<small>${ONL.players.map(p=>`${esc(p.n)} ${p.s}`).join(" · ")}</small></div>
        ${ONL.role==="host"?`<div class="nx"><button class="btn" id="shgo">${last?"Ver clasificación":"Siguiente ronda"} <span id="cdn">5</span></button><button class="btn ghost pz" id="pz" aria-label="Pausar"><svg class="pzi" viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" rx="1.6"/><rect x="11.5" y="3.5" width="4" height="13" rx="1.6"/></svg></button></div><button class="lnk" id="abort">Terminar partida y volver a la sala</button>`:`<p class="wait" id="gcd">${last?"Clasificación":"Siguiente ronda"} en 5…</p>`}`);
        clearInterval(ONL.nxT); let left=5;
        const b=document.getElementById("shgo"), go=()=>{ clearInterval(ONL.nxT); if(b) b.disabled=true; onlNextRound(ONL.r+1); };
        ONL.nxT=setInterval(()=>{ left--; const c=document.getElementById("cdn"), g=document.getElementById("gcd"); if(c) c.textContent=left; if(g) g.textContent=`${last?"Clasificación":"Siguiente ronda"} en ${Math.max(0,left)}…`; if(left<=0){ clearInterval(ONL.nxT); if(ONL.role==="host") go(); } }, 1000);
        if(b) b.onclick=go;
        const ab=document.getElementById("abort"); if(ab) ab.onclick=()=>{ clearInterval(ONL.nxT); askSheet("¿Terminar la partida para todos y volver a la sala?", "Terminar", onlAbort, "liar"); };
        const pz=document.getElementById("pz"); if(pz) pz.onclick=()=>{ clearInterval(ONL.nxT); const c=document.getElementById("cdn"); if(c) c.textContent=""; pz.disabled=true; pz.classList.add("on"); pz.innerHTML=PZ_ICON+"En pausa"; onlBroadcast({t:"pause"}); };
      }, m.duel?600:250);
      break; }
    case "final": clearInterval(ONL.nxT); ONL.retired=false; ONL.kind=null; onlBarOff(); if(okPlayers(m.players)) ONL.players=m.players.map(p=>({n:cleanName(p.n),s:p.s,on:!!p.on,ret:!!p.ret,h:p.h||[]})); ONL.playing=false; sheetOff(); location.hash="online-fin"; route(); break;
    case "chat": onlChatGot(m); break;
    case "muted": if(!local){ ONL.imMuted=!!m.on; chatMuted(); } break;
    case "prog": if(m.r===ONL.r&&m.p&&typeof m.p==="object"){ ONL.prog=m.p; onlRivals(); } break;
    case "coop": if(m.c&&Array.isArray(m.c.cells)&&m.c.r===ONL.r){ ONL.coopState=m.c; if(location.hash==="#online-coop") onlineCoop(); } break;
    case "gaveup": if(m.r===ONL.r && m.by!==ONL.me && ONL.players[m.by]){ ONL.gave=ONL.gave||[]; if(!ONL.gave.includes(m.by)) ONL.gave.push(m.by); onlGaveBadge(); } if(m.r===ONL.r && m.by!==ONL.me && ONL.players[m.by]) onlToast(`${FLAG_SVG}<span>${esc(ONL.players[m.by].n)} ${m.quit?"ha abandonado la partida":"se ha rendido"}</span>`, "flagt"); break;
    case "solved": if(m.r===ONL.r && m.by!==ONL.me && ONL.players[m.by]) onlToast(`${esc(ONL.players[m.by].n)} ${m.kind==="exacto"?"ha clavado el 0":"lo ha adivinado"} en ${+m.n} intento${+m.n===1?"":"s"}. ¡Iguálalo!`); break;
    case "pause": { const g=document.getElementById("gcd"); if(g){ clearInterval(ONL.nxT); g.textContent="En pausa: el anfitrión pasará de ronda"; } break; }
    case "abort": if(okPlayers(m.players)) ONL.players=m.players.map(p=>({n:cleanName(p.n),s:p.s,on:!!p.on,ret:!!p.ret,h:p.h||[]})); clearInterval(ONL.nxT); ONL.r=-1; ONL.game=null; ONL.kind=null; ONL.playing=false; ONL.retired=false; ONL.duelState=null; onlBarOff(); sheetOff(); if(location.hash==="#online-sala") onlineLobby(); else location.hash="online-sala"; break;
    case "closed": if(!local) onlLeave(typeof m.why==="string"?m.why.slice(0,80):"El anfitrión ha cerrado la sala."); break;
  }
}
/* intento en un juego por intentos (Jugador oculto online) */
const onlAttempt = (id, n, ok) => {
  if(!ONL || !ONL.playing || id!==ONL.game || !ATT.includes(id)) return;
  const a=ok?cleanAns(LAST_PICK):"";
  if(ONL.role==="host") onlAttemptEvent(0, ONL.r, n, ok, a); else onlSend(ONL.conn,{t:"try", r:ONL.r, n, ok, a});
};
/* resultado de un juego "en voz alta" en una ronda online */
const onlineResult = (id, win) => {
  if(id && id.startsWith("reto-")) id="reto-1000";
  if(!ONL || !ONL.playing || id!==ONL.game) return false;
  ONL.playing=false; onlBarOff(); const sr=!!ONL.surr, W=(ms,...x)=>{ document.body.classList.add("onlw"); const k=ONL.r; setTimeout(()=>{ if(ONL&&!ONL.over&&ONL.r===k) onlWait(...x); }, ms); };
  if(ONL.kind==="reto"||ONL.kind==="cvs"||ONL.kind==="t5"||ONL.kind==="mmr"||ONL.kind==="golf"){
    if(!ONL.myDone){ if(ONL.role==="host") onlRaceEvent(0,"out",ONL.r); else onlSend(ONL.conn,{t:"out", r:ONL.r}); }
    W(600, sr?"bad":"ok", sr?"✕":"⏳", sr?"Te has rendido":"¡Hecho!", "Esperando a que terminen los demás…");
    return true;
  }
  const a=win?cleanAns(LAST_PICK):""; if(ONL.role==="host") onlRaceEvent(0, win?"win":"out", ONL.r, a); else onlSend(ONL.conn,{t:win?"win":"out", r:ONL.r, a});
  if(win && ATT.includes(id)){ W(100, "ok", "✓", "¡Acertado!", "Esperando a ver si alguien lo iguala…"); return true; }
  if(!win) W(250, "bad", "✕", sr?"Te has rendido":"Sin intentos", "Esperando a que acaben los demás…");
  else W(100, "ok", "✓", "¡Correcto!", onlPuntos()?"Esperando a que respondan los demás…":"Comprobando quién ha sido el primero…");
  return true;
};

/* ---- progreso propio en Reto y Cuadrícula VS ---- */
function onlSendProg(d){ if(!ONL||ONL.r<0) return; if(d.done) ONL.myDone=true; if(ONL.role==="host") onlProgEvent(0, ONL.r, d); else onlSend(ONL.conn,{t:"prog", r:ONL.r, d}); }
const onlRetoProg = st => { if(!ONL||ONL.kind!=="reto") return; onlSendProg({total:st.total, done:st.k>=SLOTS.length||(onlPuntos()&&st.total>=st.L.t), picks:st.fill.map((f,j)=>f?[P[f.i].n, SLOTS[j].t, f.v]:null).filter(Boolean)}); };
const onlCuadProg = st => { if(!ONL||ONL.kind!=="cvs"||location.hash!=="#cuadricula") return; onlSendProg({filled:st.cell.filter(x=>x!=null).length, left:st.left, done:!!st.done}); };
function onlRivals(){
  if(!ONL||(ONL.kind!=="reto"&&ONL.kind!=="cvs"&&ONL.kind!=="t5"&&ONL.kind!=="mmr"&&ONL.kind!=="golf")||location.hash.slice(1)!==ONL.game) return;
  let box=document.getElementById("rivals"); if(!box){ box=document.createElement("div"); box.id="rivals"; app.appendChild(box); }
  const others=Object.keys(ONL.prog||{}).map(Number).filter(i=>i!==ONL.me&&ONL.players[i]);
  const L=ONL.kind==="reto"?LEVELS_1000[ONL.retoLv]:null;
  const ae=document.activeElement, keep=ae&&ae.tagName==="INPUT"?{el:ae, s:ae.selectionStart, e:ae.selectionEnd}:null;  // no cerrar el teclado propio cuando juega un rival
  box.innerHTML = `<h3 class="ph">Rivales</h3>` + (others.length? others.map(i=>{ const p=ONL.prog[i], n=esc(ONL.players[i].n)+`<i class="rxs" data-rx="${i}" data-noi18n></i>`;
    if(ONL.kind==="golf") return `<div class="rv"><div class="rvh"><b>${n}</b><span>${LANG==="en"?(p.done?"Finished":`Hole ${Math.min(GOLF_H,p.filled+1)}`):(p.done?"Terminado":`Hoyo ${Math.min(GOLF_H,p.filled+1)}`)} · +${+p.tot||0}</span></div><div class="dbar"><i style="width:${p.filled/GOLF_H*100}%"></i></div></div>`;
    if(ONL.kind==="mmr") return `<div class="rv"><div class="rvh"><b>${n}</b><span>Racha ${p.filled}${p.done?" · terminado":""}</span></div><div class="dbar"><i style="width:${p.filled/15*100}%"></i></div></div>`;
    if(ONL.kind==="t5") return `<div class="rv"><div class="rvh"><b>${n}</b><span>${p.filled}/5 · ${p.left} fallos restantes${p.done?" · terminado":""}</span></div><div class="dbar"><i style="width:${p.filled/5*100}%"></i></div></div>`;
    if(ONL.kind==="cvs") return `<div class="rv"><div class="rvh"><b>${n}</b><span>${p.filled}/9 · ${p.left} intentos${p.done?" · terminado":""}</span></div><div class="dbar"><i style="width:${p.filled/9*100}%"></i></div></div>`;
    return `<div class="rv"><div class="rvh"><b>${n}</b><span>${p.total}/${L.t}${p.done?" · terminado":""}</span></div><div class="dbar"><i style="width:${Math.min(100,p.total/L.t*100)}%"></i></div>
      <ol class="rvl">${(p.picks||[]).map(x=>{ const sl=SLOTS.find(z=>z.t===x[1]); return `<li class="${sl?"sl-"+sl.k:""}">${sl?slotSym(sl.k):""}<span class="rc">${esc(x[1])}</span><span>${esc(x[0])}</span><b>${+x[2]}</b></li>`; }).join("")}</ol></div>`; }).join("") : `<p class="wait">Aún no han jugado.</p>`);
  rxPaint();
  if(keep&&keep.el.isConnected&&document.activeElement!==keep.el){ try{ keep.el.focus({preventScroll:true}); keep.el.setSelectionRange(keep.s,keep.e); }catch(e){} }
}
/* ---- modo de cuadrícula online: cartel arriba y reborde propio ---- */
const CMODE = {
  cvs:{cls:"m-vs", t:"VS", d:"Cada uno su cuadrícula · gana quien la complete antes", ic:'<path d="M4 4l7 7M20 4l-7 7M8 14l-4 4 2 2 4-4M16 14l4 4-2 2-4-4M9 13l2-2M15 13l-2-2"/>'},
  coop:{cls:"m-coop", t:"COOP", d:"La misma cuadrícula entre todos · si la completáis, punto para cada uno", ic:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c.5-3.5 3-5.5 6-5.5s4 1 4 1 1-1 4-1 5.5 2 6 5.5"/>'},
  coopvs:{cls:"m-coopvs", t:"COOP VS", d:"La misma cuadrícula entre todos · puntúa quien más casillas rellene", ic:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c.5-3.5 3-5.5 6-5.5M22 20c-.5-3.5-3-5.5-6-5.5M10 17l4 4M14 17l-4 4"/>'}};
const cmodeBanner = k => { const m=CMODE[k]; return m?`<div class="modeb ${m.cls}"><svg viewBox="0 0 24 24" aria-hidden="true">${m.ic}</svg><div><b>Modo ${m.t}</b><small>${m.d}</small></div></div>`:""; };
/* ---- Cuadrícula cooperativa (Coop y Coop VS) ---- */
function onlineCoop(){
  if(!ONL){ location.hash="online"; return; }
  const c=ONL.coopState, g=ONL.coopGrid; if(!c||!g){ app.innerHTML=top("Cuadrícula","")+`<p class="wait">Conectando…</p>`; return; }
  const vs=ONL.kind==="coopvs", over=c.over||!ONL.playing;
  if(ONL.mySel!=null && c.cells[ONL.mySel]) ONL.mySel=null;
  const selBy={}; Object.entries(c.sel||{}).forEach(([i,k])=>{ if(+i!==ONL.me) (selBy[k]=selBy[k]||[]).push(+i); });
  const cnt={}; c.cells.forEach(x=>{ if(x) cnt[x.by]=(cnt[x.by]||0)+1; });
  const live=softRender(top(vs?"Cuadrícula · Coop VS":"Cuadrícula · Coop", `Ronda <em>${ONL.r+1}</em>/${ONL.rounds}`) + `
    ${cmodeBanner(ONL.kind)}
    <p class="rule">Ves en directo la casilla que ha elegido tu compañero (marco naranja con su nombre).</p>
    <div class="xg coop ${CMODE[ONL.kind].cls}">
      <div class="xh xc"><b>${c.left}</b><small>intentos</small></div>
      ${g.cols.map(x=>`<div class="xh">${x.h}</div>`).join("")}
      ${g.rows.map((r,ri)=>`<div class="xh">${r.h}</div>`+g.cols.map((cc,ci)=>{ const k=ri*3+ci, v=c.cells[k];
        if(v) return `<div class="xcell ok ${v.by===ONL.me?"mine":""}">${esc(P[v.p].n)}<small>${esc((ONL.players[v.by]||{}).n||"")}</small></div>`;
        const others=(selBy[k]||[]).map(i=>esc(ONL.players[i].n)).join(", ");
        return `<button class="xcell ${ONL.mySel===k?"sel":""} ${others?"psel":""}" data-k="${k}" ${over?"disabled":""}>${ONL.mySel===k?"Elige…":"+"}${others?`<span class="ptag">${others}</span>`:""}</button>`; }).join("")).join("")}
    </div>
    <p class="hint">${esc(c.msg||"")}</p>
    <div class="coopsc">${ONL.players.map((p,i)=>p.on?`<span class="${i===ONL.me?"me":""}">${esc(p.n)} <b>${cnt[i]||0}</b></span>`:"").join("")}</div>
    <div id="srch">${!over&&ONL.mySel==null?`<p class="cap">Toca una casilla para rellenarla.</p>`:""}</div>`, !over&&ONL.mySel!=null?"coop:"+c.r+":"+ONL.mySel:null);
  document.getElementById("back").onclick=()=>askSheet("¿Salir de la sala?", "Salir", onlLeave, "liar");
  const send=m=>{ if(ONL.role==="host"){ if(m.t==="csel") onlCoopSel(0,m.r,m.k); else onlCoopPick(0,m.r,m.k,m.i); } else onlSend(ONL.conn,m); };
  app.querySelectorAll(".xcell[data-k]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.k; ONL.mySel = ONL.mySel===k?null:k; send({t:"csel", r:c.r, k:ONL.mySel==null?-1:ONL.mySel}); onlineCoop(); });
  if(!over && ONL.mySel!=null){ const used=new Set(c.cells.filter(Boolean).map(x=>x.p)); const k=ONL.mySel;
    if(live) live._items(plItems(used)); else { const q=playerSearch(document.getElementById("srch"), i=>{ send({t:"cpick", r:c.r, k, i}); }, used);
    if(!chatOpen()) q.focus({preventScroll:true}); } }
  if(over) onlBarOff(); else onlBarOn(false);
}
/* ---- barra de ronda online: tiempo por intento, rendirse, abandonar ---- */
const TURN_S = window.FFUT_TURN || 45;
const FLAG_SVG = '<svg class="wflag" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M5 4.5c3-1.6 5.5 1.6 8.5 0s4.5-.8 5.5-.3v8.6c-1 -.5-2.5-1.3-5.5.3s-5.5-1.6-8.5 0z" fill="currentColor"/></svg>';
const onlGv = i => { const R=ONL.round; if(R) (R.gv=R.gv||new Set()).add(i); };   /* quién se ha rendido en la ronda */
const onlFlag = quit => { if(!ONL||ONL.r<0) return; if(ONL.role==="host"){ onlGv(0); onlBroadcast({t:"gaveup", r:ONL.r, by:0, quit:!!quit}); } else onlSend(ONL.conn,{t:"flag", r:ONL.r, quit:!!quit}); };
let OT = {end:0, iv:null};
function onlBarOn(showTimer=true, noGive=false){
  let b=document.getElementById("obar");
  if(!b){ b=document.createElement("div"); b.id="obar"; b.innerHTML=`<span class="ot"><i></i><b>${TURN_S}</b></span><button id="ogive">✕ Rendirse</button><button id="oquit">Abandonar</button>`; document.body.appendChild(b);
    b.querySelector("#ogive").onclick=onlGiveUp; b.querySelector("#oquit").onclick=onlQuit; }
  b.classList.toggle("nt", !showTimer); b.classList.toggle("ng", !!noGive);
}
function onlBarOff(){ const b=document.getElementById("obar"); if(b) b.remove(); clearInterval(OT.iv); OT.iv=null; }
function onlTimerReset(){
  clearInterval(OT.iv); OT.end=Date.now()+TURN_S*1000;
  const tick=()=>{ const b=document.getElementById("obar"); if(!b){ clearInterval(OT.iv); return; } const left=Math.max(0,OT.end-Date.now());
    b.querySelector(".ot b").textContent=Math.ceil(left/1000); b.querySelector(".ot i").style.width=(left/(TURN_S*10))+"%"; b.classList.toggle("hurry", left<10000);
    if(left<=0){ clearInterval(OT.iv); onlTimeout(); } };
  tick(); OT.iv=setInterval(tick, 250);
}
function onlTimeout(){
  if(!ONL) return;
  if(location.hash==="#online-duelo"){ const d=ONL.duelState; if(d&&!d.over){ if(ONL.role==="host") onlDuelPick(0, d.r, -1); else onlSend(ONL.conn,{t:"pick", r:d.r, i:-1}); } return; }
  if(!ONL.playing) return;
  if(GAME.timeout) GAME.timeout(); else onlGiveUp();
}
/* ¿puede rendirse ahora mismo? (en su turno o fuera de él, pero solo si sigue jugando la ronda) */
function onlCanGive(){
  const h=location.hash, me=ONL&&ONL.me; if(!ONL||ONL.r<0||ONL.over) return false;
  if(h==="#online-chain"){ const c=ONL.chState; return !!c&&!c.over&&!!c.alive[me]; }
  if(h==="#online-qdm"){ const q=ONL.qdmState; return !!q&&q.phase!=="over"&&(q.phase==="prove"?q.bidder===me:!q.out.includes(me)); }
  if(h==="#online-duelo"){ const d=ONL.duelState; return !!d&&!d.over&&!(d.gave&&d.gave[me])&&d.left[me]!==0; }
  if(h==="#online-cartas"){ const c=ONL.cdState; return !!c&&!c.over&&!(c.gave&&c.gave[me]); }
  return !!ONL.playing;
}
function onlGiveUp(){
  if(!onlCanGive()) return; const r=ONL.r;
  askSheet("¿Rendirte? Pierdes esta ronda.", "Me rindo", ()=>{ if(ONL&&ONL.r===r&&onlCanGive()) onlRendirse(); }, "liar");
}
function onlRendirse(){
  const h=location.hash, r=ONL.r, send=(m,f)=>{ m.r=r; if(ONL.role==="host") f(0,m); else onlSend(ONL.conn,m); };
  onlFlag(false);
  if(h==="#online-chain") return send({t:"chgive"}, onlChEvent);
  if(h==="#online-qdm") return send({t:"qgive"}, onlQdmEvent);
  if(h==="#online-cartas") return send({t:"cdgive"}, onlCdEvent);
  if(h==="#online-duelo") return send({t:"surr"}, (i,m)=>onlDuelSurrender(i,m.r));
  ONL.surr=true;
  if(h==="#online-coop"){ ONL.playing=false; onlBarOff(); onlineCoop(); send({t:"out"}, (i,m)=>onlRaceEvent(i,"out",m.r)); if(ONL&&!ONL.over) onlWait("bad","✕","Te has rendido","Esperando a los demás…"); return; }
  if(GAME.surr) return GAME.surr();
  const g=document.getElementById("give"); if(g&&g._fn) g._fn(); else bumpStreak(ONL.game,false);
}
/* espera a que acaben los demás: el juego deja de responder y se puede abandonar */
function onlWait(cls, ic, t, sub){
  document.body.classList.add("onlw"); const ae=document.activeElement; if(ae&&ae.blur&&app.contains(ae)) ae.blur();
  showSheet(cls, `<span class="sh-ic">${ic}</span><div class="sh-tx"><b>${t}</b><small>${sub}</small></div><button class="lnk" id="wquit">${ONL.role==="host"?"Terminar partida y volver a la sala":"Abandonar"}</button>`);
  on("wquit", onlQuit);
}
/* en plena partida online: ningún enlace, selector ni «atrás» saca al jugador sin preguntarle */
const onlEnJuego = () => !!(ONL && ONL.r>=0 && ONL.game && !ONL.retired && (ONL.playing||ONL.over||ONL.kind) && location.hash.slice(1)===ONL.game);
const onlSalir = () => askSheet("¿Salir de la sala?", "Salir", ()=>onlLeave(), "liar");
const onHash = () => {
  const h=location.hash.slice(1);
  if(ONL && ONL.r>=0 && ONL.game && ONL.kind && !ONL.retired && app.dataset.game===ONL.game && h!==ONL.game && !/^online-fin$/.test(h)){ history.pushState(null,"","#"+ONL.game); return onlSalir(); }
  if(enReto() && h!==app.dataset.game){ history.pushState(null,"","#"+app.dataset.game); return retoSalir(h); }
  route();
};
function onlQuit(){
  if(!ONL) return;
  askSheet(ONL.role==="host"?"¿Terminar la partida para todos y volver a la sala?":"¿Abandonar la partida y volver a la sala?", ONL.role==="host"?"Terminar":"Abandonar", ()=>{
    if(ONL.role==="host") return onlAbort();
    onlFlag(true); onlSend(ONL.conn,{t:"quit"}); ONL.retired=true; ONL.playing=false; onlBarOff(); sheetOff(); location.hash="online-sala"; }, "liar");
}
function onlGaveBadge(){
  let b=document.getElementById("ogave");
  const h=location.hash.slice(1), inRound=ONL&&ONL.r>=0&&(h===ONL.game||h==="online-duelo"||h==="online-coop"||h==="online-chain"||h==="online-cartas");
  const list=(ONL&&ONL.gave||[]).filter(i=>ONL.players[i]);
  if(!inRound||!list.length){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement("div"); b.id="ogave"; document.body.appendChild(b); }
  b.innerHTML=FLAG_SVG+`<span>${list.map(i=>esc(ONL.players[i].n)).join(", ")} ${list.length>1?"se han rendido":"se ha rendido"}</span>`;
}
function onlToast(html, cls){ let t=document.getElementById("otoast"); if(t) t.remove(); t=document.createElement("div"); t.id="otoast"; if(cls) t.className=cls; t.innerHTML=html; document.body.appendChild(t); setTimeout(()=>{ if(t.parentNode) t.remove(); }, 4500); }
/* ---- Filtro del chat: insultos y palabrotas (es/en) -> «formidable». La lista vive en src/insultos.txt y el build la mete aquí codificada. ---- */
const BADW = (()=>{ try{ const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob("eyJ3IjpbImFub3JtYWwiLCJhbm9ybWFsZXMiLCJhcnNlaG9sZSIsImFyc2Vob2xlcyIsImFzcXVlcm9zYSIsImFzcXVlcm9zYXMiLCJhc3F1ZXJvc28iLCJhc3F1ZXJvc29zIiwiYXNzIiwiYXNzZXMiLCJhc3Nob2xlIiwiYXNzaG9sZXMiLCJiYXN0YXJkIiwiYmFzdGFyZGEiLCJiYXN0YXJkYXMiLCJiYXN0YXJkbyIsImJhc3RhcmRvcyIsImJhc3RhcmRzIiwiYmFzdXJhIiwiYmFzdXJhcyIsImJlYW5lciIsImJlYW5lcnMiLCJiZWxsZW5kIiwiYmVsbGVuZHMiLCJiaWF0Y2giLCJiaXRjaCIsImJpdGNoZXMiLCJiaXRjaGluZyIsImJpdGNoeSIsImJsb3dqb2IiLCJibG93am9icyIsImJvbGxlcmEiLCJib2xsZXJhcyIsImJvbGxvY2tzIiwiYm9sdWRhIiwiYm9sdWRhcyIsImJvbHVkbyIsImJvbHVkb3MiLCJib29icyIsImJ1bGxzaGl0IiwiY2Ficm9uIiwiY2Ficm9uYSIsImNhYnJvbmFzIiwiY2Ficm9uYXpvIiwiY2Ficm9uYXpvcyIsImNhYnJvbmNldGUiLCJjYWJyb25lcyIsImNhcHVsbGEiLCJjYXB1bGxhcyIsImNhcHVsbG8iLCJjYXB1bGxvcyIsImNhcmFjdWxvIiwiY2FyYWpvIiwiY2FyYWpvcyIsImNhcmFwb2xsYSIsImNhdGV0YSIsImNhdGV0YXMiLCJjYXRldG8iLCJjYXRldG9zIiwiY2VyZGEiLCJjZXJkYXMiLCJjZXJkbyIsImNlcmRvcyIsImNoaW5nYSIsImNoaW5nYWRhIiwiY2hpbmdhZG8iLCJjaGluZ2FyIiwiY2hpbmdhcyIsImNoaW5nYXRlIiwiY2hpbmsiLCJjaGlua3MiLCJjaG9jaG8iLCJjaG9jaG9zIiwiY2h1cGFwb2xsYSIsImNodXBhcG9sbGFzIiwiY2lwb3RlIiwiY2lwb3RlcyIsImNsb3duIiwiY2xvd25zIiwiY29jayIsImNvY2toZWFkIiwiY29ja3MiLCJjb2Nrc3Vja2VyIiwiY29ja3N1Y2tlcnMiLCJjb2pvbiIsImNvam9uYXpvIiwiY29qb25hem9zIiwiY29qb25lcyIsImNvam9udWRhIiwiY29qb251ZGFzIiwiY29qb251ZG8iLCJjb2pvbnVkb3MiLCJjb21lcG9sbGFzIiwiY29uY2hhdHVtYWRyZSIsImNvbmNoZXR1bWFkcmUiLCJjb25jaHVkbyIsImNvb24iLCJjb29ucyIsImNvw7Fhem8iLCJjb8OxbyIsImNvw7FvcyIsImNyYXAiLCJjcmFwcHkiLCJjcmV0aW5hIiwiY3JldGluYXMiLCJjcmV0aW5vIiwiY3JldGlub3MiLCJjdG0iLCJjdWxhem8iLCJjdWxlcmEiLCJjdWxlcmFzIiwiY3VsZXJvIiwiY3VsZXJvcyIsImN1bGl0byIsImN1bG8iLCJjdWxvcyIsImN1bSIsImN1bW1pbmciLCJjdW50IiwiY3VudHMiLCJjdW50eSIsImRlc2dyYWNpYWRhIiwiZGVzZ3JhY2lhZGFzIiwiZGVzZ3JhY2lhZG8iLCJkZXNncmFjaWFkb3MiLCJkaWNrIiwiZGlja2ZhY2UiLCJkaWNraGVhZCIsImRpY2toZWFkcyIsImRpY2tzIiwiZGlsZG8iLCJkaWxkb3MiLCJkb3VjaGUiLCJkb3VjaGViYWciLCJkb3VjaGViYWdzIiwiZG91Y2hlcyIsImR1bWIiLCJkdW1iYXNzIiwiZHVtYmFzc2VzIiwiZHVtYmVyIiwiZHVtYmVzdCIsImR1bWJvIiwiZHVtYm9zIiwiZHlrZSIsImR5a2VzIiwiZXNjb3JpYSIsImVzdHVwaWRhIiwiZXN0dXBpZGFzIiwiZXN0dXBpZGV6IiwiZXN0dXBpZG8iLCJlc3R1cGlkb3MiLCJmYWciLCJmYWdnb3QiLCJmYWdnb3RzIiwiZmFncyIsImZjayIsImZja2VkIiwiZmNraW4iLCJmY2tpbmciLCJmY2tzIiwiZmtpbmciLCJma24iLCJmb2xsYSIsImZvbGxhZGEiLCJmb2xsYWRhcyIsImZvbGxhZG8iLCJmb2xsYWRvciIsImZvbGxhZG9yYSIsImZvbGxhbW9zIiwiZm9sbGFuIiwiZm9sbGFuZG8iLCJmb2xsYXIiLCJmb2xsYXJsYSIsImZvbGxhcmxvIiwiZm9sbGFybWUiLCJmb2xsYXJvcyIsImZvbGxhcnNlIiwiZm9sbGFydGUiLCJmb2xsYXMiLCJmb2xsYXRlIiwiZm9sbGUiLCJmb2xsZW4iLCJmb2xsZXMiLCJmb2xsZXRlbyIsImZvbGxvIiwiZnVjayIsImZ1Y2tib3kiLCJmdWNrZWQiLCJmdWNrZXIiLCJmdWNrZXJzIiwiZnVja2ZhY2UiLCJmdWNraGVhZCIsImZ1Y2tpbiIsImZ1Y2tpbmciLCJmdWNraW5ncyIsImZ1Y2tvZmYiLCJmdWNrcyIsImZ1Y2t1IiwiZnVja3dpdCIsImZ1Y2t5b3UiLCJmdWsiLCJmdWtlciIsImZ1a2luIiwiZnVraW5nIiwiZnVrcyIsImZ1bGFuYSIsImZ1bGFuYXMiLCJmdXJjaWEiLCJmdXJjaWFzIiwiZ2lsaSIsImdpbGlwb2xsYSIsImdpbGlwb2xsYXMiLCJnaWxpcG95YXMiLCJnaWxpcHVlcnRhcyIsImdpbGlzIiwiZ29sZmEiLCJnb2xmYXMiLCJnb29rIiwiZ29va3MiLCJndGZvIiwiZ3VhcnJhIiwiZ3VhcnJhcyIsImd1YXJybyIsImd1YXJyb3MiLCJoZGxncCIsImhkcCIsImhpamFwdXRhIiwiaGlqb2RlcHV0YSIsImhpam9wdXRhIiwiaGlqb3B1dGFzIiwiaGlqb3NkZXB1dGEiLCJoaWp1ZXB1dGEiLCJoaWp1ZXB1dGFzIiwiaG9lIiwiaG9lcyIsImhvcnNlc2hpdCIsImhvc3RpYSIsImhvc3RpYXMiLCJodWV2b24iLCJodWV2b25hIiwiaHVldm9uYXMiLCJodWV2b25lcyIsImlkaW90IiwiaWRpb3RhIiwiaWRpb3RhcyIsImlkaW90aWMiLCJpZGlvdHMiLCJpam9wdXRhIiwiaW1iZWNpbCIsImltYmVjaWxlIiwiaW1iZWNpbGVzIiwiaW5iZWNpbCIsImluYmVjaWxlcyIsImludXRpbCIsImludXRpbGVzIiwiamFja2FzcyIsImphY2thc3NlcyIsImplcmsiLCJqZXJrb2ZmIiwiamVya3MiLCJqaWxpcG9sbGFzIiwiamlsaXBveWFzIiwiaml6eiIsImpvZGFuIiwiam9kYXMiLCJqb2RlIiwiam9kZWlzIiwiam9kZW9zIiwiam9kZXIiLCJqb2RldGUiLCJqb2RpZGEiLCJqb2RpZGFzIiwiam9kaWRvIiwiam9kaWRvcyIsImpvcHV0YSIsImpvcHV0YXMiLCJrYWJyb24iLCJrYWJyb25hIiwia2Ficm9uYXMiLCJrYWJyb25lcyIsImtpa2UiLCJraWtlcyIsImt5cyIsImxhbWVjdWxvcyIsImxlcmRhIiwibGVyZGFzIiwibGVyZG8iLCJsZXJkb3MiLCJscG0iLCJtYWxuYWNpZGEiLCJtYWxuYWNpZGFzIiwibWFsbmFjaWRvIiwibWFsbmFjaWRvcyIsIm1hbHBhcmlkYSIsIm1hbHBhcmlkYXMiLCJtYWxwYXJpZG8iLCJtYWxwYXJpZG9zIiwibWFtYWRhIiwibWFtYWRhcyIsIm1hbWFndWV2byIsIm1hbWFndWV2b3MiLCJtYW1haHVldm8iLCJtYW1haHVldm9zIiwibWFtYXJyYWNoYSIsIm1hbWFycmFjaGFzIiwibWFtYXJyYWNobyIsIm1hbWFycmFjaG9zIiwibWFtb24iLCJtYW1vbmEiLCJtYW1vbmFzIiwibWFtb25hem8iLCJtYW1vbmVzIiwibWFyaWNhIiwibWFyaWNhcyIsIm1hcmljb24iLCJtYXJpY29uYSIsIm1hcmljb25hcyIsIm1hcmljb25hem8iLCJtYXJpY29uYXpvcyIsIm1hcmljb25lcyIsIm1hcmlrb24iLCJtYXJpa29uZXMiLCJtYXJpcG9zb24iLCJtYXRhdGUiLCJtZW1leiIsIm1pZXJkYSIsIm1pZXJkYWNhIiwibWllcmRhcyIsIm1pZXJkZXJhIiwibWllcmRlcmFzIiwibWllcmRlcm8iLCJtaWVyZGVyb3MiLCJtaWVyZG9zYSIsIm1pZXJkb3NhcyIsIm1pZXJkb3NvIiwibWllcmRvc29zIiwibW9mbyIsIm1vZm9zIiwibW9uZ29sYSIsIm1vbmdvbGFzIiwibW9uZ29saXRhIiwibW9uZ29saXRvIiwibW9uZ29sbyIsIm1vbmdvbG9zIiwibW9yb24iLCJtb3JvbmljIiwibW9yb25zIiwibW90aGVyZnVjayIsIm1vdGhlcmZ1Y2tlciIsIm1vdGhlcmZ1Y2tlcnMiLCJtb3RoZXJmdWNraW4iLCJtb3RoZXJmdWNraW5nIiwibXJkYSIsIm5hemkiLCJuYXppcyIsIm5lZ3JhdGEiLCJuZWdyYXRhcyIsIm5lZ3JvaWQiLCJuaWciLCJuaWdnYSIsIm5pZ2dhaCIsIm5pZ2dhcyIsIm5pZ2dheiIsIm5pZ2dlciIsIm5pZ2dlcnMiLCJuaWdndWgiLCJuaWdzIiwibm9uY2UiLCJub25jZXMiLCJvc3RpYSIsIm9zdGlhcyIsInBhZWRvIiwicGFlZG9zIiwicGFqZXJhIiwicGFqZXJhcyIsInBhamVybyIsInBhamVyb3MiLCJwYWppbGxlcmEiLCJwYWppbGxlcmFzIiwicGFqaWxsZXJvIiwicGFqaWxsZXJvcyIsInBha2kiLCJwYWtpcyIsInBhbHVyZGEiLCJwYWx1cmRhcyIsInBhbHVyZG8iLCJwYWx1cmRvcyIsInBhcmRpbGxhIiwicGFyZGlsbGFzIiwicGFyZGlsbG8iLCJwYXJkaWxsb3MiLCJwYXRldGljYSIsInBhdGV0aWNhcyIsInBhdGV0aWNvIiwicGF0ZXRpY29zIiwicGF5YXNhIiwicGF5YXNhZGEiLCJwYXlhc2FzIiwicGF5YXNvIiwicGF5YXNvcyIsInBlZGVyYXN0YSIsInBlZGVyYXN0YXMiLCJwZWRvIiwicGVkb2ZpbGEiLCJwZWRvZmlsYXMiLCJwZWRvZmlsbyIsInBlZG9maWxvcyIsInBlZG9zIiwicGVsb3R1ZGEiLCJwZWxvdHVkYXMiLCJwZWxvdHVkbyIsInBlbG90dWRvcyIsInBlbmRlamEiLCJwZW5kZWphcyIsInBlbmRlam8iLCJwZW5kZWpvcyIsInBlbmUiLCJwZW5lcyIsInBlcnJhIiwicGVycmFzIiwicGh1Y2siLCJwaWNoYSIsInBpY2hhcyIsInBpbmNoZSIsInBpbmNoZXMiLCJwaXNzIiwicGlzc2VkIiwicGlzc2VzIiwicGlzc2luZyIsInBvbGxhIiwicG9sbGFzIiwicG9sbGF6byIsInBvbGxhem9zIiwicG9sbG9uIiwicG9sbG9uZXMiLCJwb3lhIiwicG95YXMiLCJwcmljayIsInByaWNrcyIsInByaW5nYWRhIiwicHJpbmdhZGFzIiwicHJpbmdhZG8iLCJwcmluZ2Fkb3MiLCJwcm9zdGl0dXRhIiwicHJvc3RpdHV0YXMiLCJwdG0iLCJwdXNzaWVzIiwicHVzc3kiLCJwdXRhIiwicHV0YWRhIiwicHV0YWRhcyIsInB1dGFtYWRyZSIsInB1dGFzIiwicHV0YXpvIiwicHV0ZXJpbyIsInB1dGVybyIsInB1dGVyb3MiLCJwdXRpbGxhIiwicHV0aWxsYXMiLCJwdXRpc2ltYSIsInB1dGlzaW1hcyIsInB1dGlzaW1vIiwicHV0aXNpbW9zIiwicHV0byIsInB1dG9uIiwicHV0b25lcyIsInB1dG9zIiwicHXDsWV0YSIsInB1w7FldGFzIiwicHXDsWV0ZXJhIiwicHXDsWV0ZXJhcyIsInB1w7FldGVybyIsInB1w7FldGVyb3MiLCJwdnRhIiwicHZ0byIsInJhbWVyYSIsInJhbWVyYXMiLCJyYXBpc3QiLCJyYXBpc3RzIiwicmV0YXJkIiwicmV0YXJkZWQiLCJyZXRhcmRzIiwicmV0cmFzYWRhIiwicmV0cmFzYWRhcyIsInJldHJhc2FkbyIsInJldHJhc2Fkb3MiLCJzY3VtIiwic2N1bWJhZyIsInNjdW1iYWdzIiwic2VtZW4iLCJzaGl0Iiwic2hpdGJhZyIsInNoaXRlIiwic2hpdGZhY2UiLCJzaGl0aGVhZCIsInNoaXRoZWFkcyIsInNoaXRob2xlIiwic2hpdGhvbGVzIiwic2hpdHMiLCJzaGl0c2hvdyIsInNoaXR0aW5nIiwic2hpdHR5Iiwic2ludmVyZ3VlbnphIiwic2ludmVyZ3VlbnphcyIsInNrYW5rIiwic2thbmtzIiwic2thbmt5Iiwic2x1dCIsInNsdXRzIiwic2x1dHR5Iiwic29wbGFwb2xsYXMiLCJzcGljIiwic3BpY3MiLCJzdGZ1Iiwic3R1cGlkIiwic3R1cGlkaXR5Iiwic3Vibm9ybWFsIiwic3Vibm9ybWFsZXMiLCJzdWRhY2EiLCJzdWRhY2FzIiwic3VpY2lkYXRlIiwidGV0YSIsInRldGFzIiwidGV0YXphcyIsInRpdHMiLCJ0aXR0aWVzIiwidG9jYXBlbG90YXMiLCJ0b2NhcG9sbGFzIiwidG9udGEiLCJ0b250YWNhIiwidG9udGFjbyIsInRvbnRhcyIsInRvbnRldGUiLCJ0b250aXRhIiwidG9udGl0YXMiLCJ0b250aXRvIiwidG9udGl0b3MiLCJ0b250byIsInRvbnRvbGFiYSIsInRvbnRvcyIsInRvc3NlciIsInRvc3NlcnMiLCJ0cmFubmllcyIsInRyYW5ueSIsInRyYXZlbG8iLCJ0cmF2ZWxvcyIsInR1cHV0YW1hZHJlIiwidHdhdCIsInR3YXRzIiwidmVyZ2EiLCJ2ZXJnYXMiLCJ2aW9sYWRvciIsInZpb2xhZG9yZXMiLCJ3YW5rIiwid2Fua2VyIiwid2Fua2VycyIsIndhbmtpbmciLCJ3ZW9uIiwid2VvbmEiLCJ3ZW9uYXMiLCJ3ZW9uZXMiLCJ3ZXRiYWNrIiwid2V0YmFja3MiLCJ3aG9yZSIsIndob3JlcyIsInpvcXVldGUiLCJ6b3F1ZXRlcyIsInpvcnJhIiwiem9ycmFzIiwiem9ycm9uIl0sImMiOlsiZ2lsaXBvbGwiLCJnaWxpcG95YSIsImhpam9kZXB1dCIsImhpam9wdXQiLCJoaWpvZGVsYWdyYW5wdXQiLCJzdWJub3JtYWwiLCJtYWxwYXJpZCIsIm1hcmljb24iLCJtb3RoZXJmdWNrIiwiZnVjayIsIm5pZ2dlciIsIm5pZ2dhIiwiZmFnZ290IiwiYXNzaG9sZSIsInNvcGxhcG9sbCIsImNvbWVwb2xsIiwiY2h1cGFwb2xsIiwiY29uY2hldHVtYWRyZSIsImNvbmNoYXR1bWFkcmUiLCJwdXRhbWFkcmUiLCJidWxsc2hpdCJdLCJ4IjpbInNuaWdnZXIiLCJzbmlnZ2VycyIsInNuaWdnZXJlZCIsInNuaWdnZXJpbmciLCJkaWNrX2Fkdm9jYWF0Il0sInAiOlsiZGUgcHV0YSBtYWRyZSIsImg/aWpbb2Fdcz8gKGRlICk/KGxhIHx0dSB8dW5hICk/KGdyYW4gfGdyYW5kaXNpbWEgfG1pbCB8cmVwdXRhIHxyZSkqKHB1dGF8cHV0b3xmcnV0YXxwZXJyYXx6b3JyYSlzPyIsIm1lIGNhZ28gZW4gKGxhfGVsfGxvfHR1fHR1c3xzdXxzdXN8dG9kb3x0b2Rvc3xkaW9zfHJvc3xzYXRhbmFzKSggKHB1dGF8cHV0b3xncmFuKSkqKCAobWFkcmV8cGFkcmV8bXVlcnRvc3xsZWNoZXxtYXJ8aG9zdGlhfG9zdGlhfHB1dGF8dmlkYXxkaW9zfHJhemF8dnVlc3Ryb3N8cXVlfG1hc3xiYXJyYWRvKSkqIiwibWUgY2FnbyBlbiIsIihsYSApPyhjb25jaGF8Y2/DsW8pIChkZSApPyh0dXxzdSkgKHB1dGEgKT8obWFkcmV8aGVybWFuYSkiLCIoY2h1cGF8Y29tZXxtYW1hfGNvbWVzfGNodXBhcykobWV8bWVsYXxsYXxub3N8c2VsYSk/KCAobGF8bG9zfGVsfHVufG1pfHVuYSkpPyAocG9sbGF8cG9sbGFzfGh1ZXZvc3x2ZXJnYXxwaWphfHJhYm98bmFib3xjdWxvfGNvam9uZXN8cGVuZXM/fGNvbGEpIiwiKHB1dG9zP3xwdXRhcz8pIChuZWdyfG1vcnxnaXRhbnxjaGlufGp1ZGl8cnVtYW58cGFuY2hpdHxnYWJhY2h8aW5kaXxwb2xhYylbb2Fdcz8iLCIobmVncnxtb3J8Z2l0YW58Y2hpbnxqdWRpfHJ1bWFufHBhbmNoaXR8Z2FiYWNofGluZGl8cG9sYWMpW29hXXM/IChkZSBtaWVyZGF8YXNxdWVyb3Nbb2Fdcz8pIiwic29ucz8gb2YgKGEgKT9iaXRjaChlcyk/Iiwic3VjayAobXl8YSkgKGRpY2t8Y29ja3xiYWxscykiLCJraWxsICh5b3Vyc2VsZnx1cnNlbGZ8eW91ciBzZWxmKSIsImdvIHRvIGhlbGwiLCJmdWNrKGluZyk/IChvZmZ8eW91fHV8aGVsbCkiLCJwaWVjZSBvZiBzaGl0Il19"),c=>c.charCodeAt(0))));
  return {w:new Set(j.w), c:j.c, x:new Set(j.x.map(x=>x.replace(/_/g," "))), p:j.p.map(f=>new RegExp("(^|[^a-zñ0-9])(?:"+f.replace(/ /g,"[\\s.,_\\-]+")+")(?![a-zñ0-9])","g"))}; }catch(e){ return {w:new Set(),c:[],x:new Set(),p:[]}; } })();
const LEET = {"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s","!":"i","|":"i"}, CYR = {"а":"a","е":"e","о":"o","р":"p","с":"c","у":"y","х":"x","і":"i","к":"k","т":"t","м":"m","в":"b","н":"h"};
/* minúsculas y sin tildes, carácter a carácter: misma longitud que el original para poder sustituir por posición */
const badNorm = s => [...s].map(c=>{ let n=c.toLowerCase(); if(n==="ñ") return c.length===1?n:"ñ"; n=n.normalize("NFD").replace(/[\u0300-\u036f]/g,""); n=CYR[n]||n; return n.length===c.length?n:c; }).join("");
function badWord(t){
  const W=BADW.w; if(!/[a-zñ]/.test(t)||BADW.x.has(t)) return false;
  const base=[t, t.replace(/[\d*]+$/,"")]; if(/[0-9@$!|]/.test(t)){ const l=t.replace(/[0-9@$!|]/g,c=>LEET[c]||c); base.push(l, t.replace(/1/g,"l").replace(/[0-9@$!|]/g,c=>LEET[c]||c)); }
  for(const b of base){ if(!b) continue;
    const v=[b, b.replace(/(.)\1{2,}/g,"$1"), b.replace(/(.)\1{2,}/g,"$1$1"), b.replace(/([^lrsg])\1+/g,"$1"), b.replace(/([^lrsg])\1+/g,"$1").replace(/(.)\1{2,}/g,"$1$1"), b.replace(/([^lrsg])\1+/g,"$1").replace(/(.)\1{2,}/g,"$1")];
    for(const z of v){ if(W.has(z)) return z; if(z.length>5&&BADW.c.some(k=>z.includes(k))) return /^hijos/.test(z)?"hijosdeputa":"x"; } }
  if(t.includes("*")&&t.length>=4&&t.replace(/\*/g,"").length>=2){ const r=new RegExp("^"+t.replace(/[^a-zñ*]/g,"").replace(/\*/g,"[a-zñ]")+"$"); for(const w of W) if(w.length===t.length&&r.test(w)) return w; }
  return false;
}
/* ¿plural? Las que no cambian (gilipollas, cojones…) lo son si lo dice la palabra de delante: «sois gilipollas» */
const BAD_INV = /^([gj]ilipo(ll|y)as|gilipuertas|cojones|h?ostias|foll[ae]s|chingas|fucks|shits|pisses|jerks|.+(pollas|pelotas|culos))$/, BAD_PL = /^(hijosdeputa|tits|titties|boobs|niggaz|.*[^aeiou]ies)$/;
const badPl = (w, before) => BAD_INV.test(w) ? /(^|[^a-zñ])(unos|unas|los|las|sois|son|somos|sean|seais|estos|estas|esos|esas|vosotros|vosotras|ustedes|todos|todas|vaya par de|panda de|are|these|those)[^a-zñ]+(todos |todas |muy |unos |unas |mas )?$/.test(before)
  : BAD_PL.test(w) || (/s$/.test(w) && (BADW.w.has(w.slice(0,-1)) || (/es$/.test(w) && BADW.w.has(w.slice(0,-2)))));
function cleanBad(s){
  s=String(s).normalize("NFC"); const n=badNorm(s), hit=[]; let m;
  const nl=n.replace(/[\p{L}\d@$!|]+/gu, t=>/[a-zñ]/.test(t)?t.replace(/[0-9@$!|]/g,(c,i)=>i===t.length-1&&(c==="!"||c==="|")?c:LEET[c]||c):t);
  for(const r of BADW.p){ r.lastIndex=0; while((m=r.exec(nl))){ const w=m[0].slice(m[1].length); hit.push([m.index+m[1].length, m.index+m[0].length, /^(sons|(?!chup)[a-zñ]+[oa]s)[^a-zñ]/.test(w)]); } }
  const re=/[\p{L}\d@$](?:[\p{L}\d@$*!|]*[\p{L}\d@$*])?/gu; while((m=re.exec(n))){ const w=badWord(m[0]); if(w&&![...BADW.x].some(x=>x.includes(" ")&&n.startsWith(x,m.index))) hit.push([m.index, m.index+m[0].length, badPl(w, n.slice(0,m.index))]); }
  const sp=/(^|[^\p{L}\d])([\p{L}\d@$](?:[\s.\-_*]{1,2}[\p{L}\d@$](?![\p{L}\d])){2,})/gu; while((m=sp.exec(n))){ const w=badWord(m[2].replace(/[\s.\-_*]/g,"")); if(w) hit.push([m.index+m[1].length, m.index+m[0].length, badPl(w, n.slice(0,m.index))]); }
  if(!hit.length) return s;
  /* seguidas (o unidas por «de», «del», «de los»…) cuentan como una sola */
  hit.sort((a,b)=>a[0]-b[0]||b[1]-a[1]); const out=[]; for(const h of hit){ const l=out[out.length-1], g=l?n.slice(l[1],h[0]):"";
    if(l&&h[0]<l[1]){ l[1]=Math.max(l[1],h[1]); } else if(l&&/^[^\p{L}\d]*$/u.test(g)){ l[1]=h[1]; l[2]=l[2]||h[2]; } else if(l&&/^\s+(de|del|de l[oa]s?)\s+$/.test(g)) l[1]=h[1]; else out.push(h.slice()); }
  let r="", p=0; for(const [a,b,pl] of out){ const o=s.slice(a,b).replace(/[^\p{L}]/gu,""), up=o.length>1&&o===o.toUpperCase(), cap=o[0]&&o[0]!==o[0].toLowerCase(); r+=s.slice(p,a)+(up?"FORMIDABLE":cap?"Formidable":"formidable")+(pl?up?"S":"s":""); p=b; }
  return (r+s.slice(p)).replace(/\b(a)n (?=formidable)/gi,"$1 ");
}
/* ---- Chat de la sala: botón en la barra de ronda (o flotante en sala y resultados) + panel. No se guarda nada; el anfitrión reenvía y puede silenciar. ---- */
const CHAT_MAX = 120, CHAT_GAP = 1000;
/* Reacciones: id fijo, texto es/en y nivel g: 0 = básica (la tiene todo el mundo), 1 = plata, 2 = oro (salen en los sobres).
   Por la red viaja la posición: las nuevas se añaden SIEMPRE al final. */
const RX = [
  {id:"fmd",  es:"¡FORMIDABLE!", en:"FORMIDABLE!", g:2},
  {id:"gol",  es:"⚽ ¡Golazo!", en:"⚽ Golazo!", g:1},
  {id:"risa", es:"😂", en:"😂", g:0}, {id:"fuego", es:"🔥", en:"🔥", g:0}, {id:"susto", es:"😱", en:"😱", g:0}, {id:"gg", es:"GG", en:"GG", g:1},
  {id:"tortuga", es:"🐢 Venga, tortuga", en:"🐢 Any day now...", g:1},
  {id:"callar",  es:"🤫 Shhhh", en:"🤫 Shhhh", g:2},
  {id:"campeon", es:"🏆 Campeón", en:"🏆 Champion", g:1},
  {id:"empate",  es:"🤝 ¿Empate?", en:"🤝 Draw?", g:0},
  {id:"rindete", es:"🏳️ Ríndete", en:"🏳️ Give up", g:0},
  {id:"roja",    es:"🟥 ¡Roja!", en:"🟥 Red card!", g:1},
  {id:"buena",    es:"Buena partida", en:"Good game", g:0},
  {id:"frio",     es:"🥶", en:"🥶", g:1},
  {id:"amarilla", es:"🟨 Amarilla", en:"🟨 Yellow card", g:1},
  {id:"calma",    es:"✋ Calma, calma", en:"✋ Calma, calma", g:1},
  {id:"miedo",    es:"🐔 ¿Tienes miedo?", en:"🐔 Scared?", g:1},
  {id:"goat",     es:"🐐 GOAT", en:"🐐 GOAT", g:2},
  {id:"rey",      es:"👑 El rey ha llegado", en:"👑 The king is here", g:2},
  {id:"bof",      es:"BOF!", en:"BOF!", g:1},
  {id:"hola",     es:"👋 ¡Hola!", en:"👋 Hi!", g:0},
  {id:"aplauso",  es:"👏", en:"👏", g:0},
  {id:"vamos",    es:"🙌 ¡Vamos!", en:"🙌 Let's go!", g:0},
  {id:"robado",   es:"🥷 Vaya robo...", en:"🥷 Daylight robbery...", g:1},
  {id:"derretido",es:"🫠", en:"🫠", g:1},
  {id:"bueno",    es:"💎 Soy muy bueno...", en:"💎 I'm too good...", g:1},
  {id:"honor",    es:"Honor", en:"Honour", g:2},
  {id:"master",   es:"📋 Masterclass", en:"📋 Masterclass", g:2},
  {id:"lloro",    es:"😭😭😭", en:"😭😭😭", g:2},
  {id:"jaja",     es:"🫵 JAJA", en:"🫵 HAHA", g:2}];
const RXG = ["","silver","gold"];
const rxOwn = k => !RX[k].g || !!((typeof albS==="function"&&albS().rx||{})[RX[k].id]);
const rxTxt = k => RX[k][LANG==="en"?"en":"es"];
const rxHtml = k => RX[k].g===2 ? `<em class="fmd">${rxTxt(k)}${RX[k].id==="fmd"?`<i>${BALL_SVG}</i>`:""}</em>` : rxTxt(k);
/* de las conseguidas en sobres, 3 favoritas van a mano en el chat: huecos del escaparate del álbum (store album.rxs = [id|null ×3]); sin elegir, las primeras, oro delante */
const RX_MAX = 3;
const RX_BAS = ["hola","buena","vamos","risa","fuego","susto","aplauso","empate","rindete"].map(id=>RX.findIndex(x=>x.id===id));  // orden de las básicas en el chat
const rxPrem = () => RX.map((x,k)=>k).filter(k=>RX[k].g&&rxOwn(k)).sort((a,b)=>RX[b].g-RX[a].g||a-b);
const rxFavs = () => { const o=rxPrem(), l=typeof albS==="function"?albS().rxs:null, f=Array.isArray(l)?l.slice(0,RX_MAX).map(id=>{ const k=RX.findIndex(x=>x.id===id); return o.includes(k)?k:null; }):o.slice(0,RX_MAX); while(f.length<RX_MAX) f.push(null); return f; };
const rxFavSave = f => { const s=albS(); s.rxs=f.map(k=>k==null?null:RX[k].id); albSave(s); };
const rxSel = () => rxFavs().filter(k=>k!=null);
/* en dos filas de ancho parecido; delante del todo, «•••» si tienes más de las que llevas */
function rxRows(){ const more=rxPrem().length>rxSel().length, ks=[...(more?[-1]:[]), ...rxSel(), ...RX_BAS], R=[[],[]];
  /* se leen seguidas: se llena la fila de arriba y luego la de abajo, con anchos parecidos */
  const w=k=>k<0?39:23+[...rxTxt(k)].reduce((a,c)=>a+(c.codePointAt(0)>0x2000?17:7.4),0), half=ks.reduce((a,k)=>a+w(k),0)/2; let x=0;
  ks.forEach(k=>{ R[x+w(k)/2<=half+10?0:1].push(k); x+=w(k); });
  const ed=`<button type="button" class="edt" data-rxe="1" aria-label="${L("Todas tus reacciones","All your reactions")}">•••</button>`;
  return R.map(r=>`<div>${r.map(k=>k<0?ed:`<button type="button" class="${RXG[RX[k].g]}" data-rk="${k}">${rxTxt(k)}</button>`).join("")}</div>`).join(""); }
/* zona de reacciones del panel: la fila normal o, con «•••», todas las conseguidas para enviar una (el top 3 solo se cambia en el álbum) */
function chatRx(pick){ if(!chatOpen()) return; const b=CHT.querySelector(".cht-r"); b.classList.toggle("pick",!!pick);
  b.innerHTML = pick ? `<p><b>${L("Tus reacciones","Your reactions")}</b><button type="button" data-rxe="0">${L("Volver","Back")}</button></p><div>${rxPrem().map(k=>`<button type="button" class="rxc on ${RXG[RX[k].g]}" data-rk="${k}">${rxHtml(k)}</button>`).join("")}</div>` : rxRows(); }
const cleanMsg = (t, max=CHAT_MAX) => String(t||"").replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g," ").replace(/\s+/g," ").trim().slice(0,max);
const CHAT_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h14a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-7.5L7 20.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9h8M8 12.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const MUTE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let CHB=null, CHT=null, chVH=0, chLast=0, rxT={};
const chatOpen = () => !!(CHT&&CHT.isConnected);
/* anfitrión: valida y reenvía a todos */
function onlChatIn(i, m){
  const p=ONL.players[i]; if(!p||!p.on) return;
  ONL.muted=ONL.muted||new Set(); if(ONL.muted.has(i)) return;
  ONL.chT=ONL.chT||{}; const now=Date.now(); if(now-(ONL.chT[i]||0)<CHAT_GAP*.7) return; ONL.chT[i]=now;
  if(m.k!=null){ if(Number.isInteger(m.k)&&RX[m.k]) onlBroadcast({t:"chat", by:i, k:m.k}); return; }
  const x=cleanBad(cleanMsg(m.x)); if(x) onlBroadcast({t:"chat", by:i, x});
}
function chatSend(m){
  if(!ONL||ONL.me==null||ONL.imMuted||Date.now()-chLast<CHAT_GAP) return false; chLast=Date.now();
  if(ONL.role==="host") onlChatIn(0, m); else onlSend(ONL.conn, {t:"chat", ...m});
  if(chatOpen()){ CHT.classList.add("wait"); setTimeout(()=>CHT&&CHT.classList.remove("wait"), CHAT_GAP); }
  return true;
}
/* todos: llega un mensaje */
function onlChatGot(m){
  if(ONL.me==null||!Number.isInteger(m.by)||!ONL.players[m.by]) return;
  const rx=m.k!=null; if(rx&&!(Number.isInteger(m.k)&&RX[m.k])) return; const x=rx?"":cleanBad(cleanMsg(m.x, 600)); if(!rx&&!x) return;
  ONL.chat=ONL.chat||[]; ONL.chat.push({i:m.by, n:ONL.players[m.by].n, x, k:rx?m.k:null}); if(ONL.chat.length>100) ONL.chat.shift();
  if(m.by===ONL.me) chatPop(m.by, rx?rxHtml(m.k):esc(x), rx?2000:3500+x.length*35, rx?RXG[RX[m.k].g]:"");
  if(chatOpen()) return chatList();
  if(m.by===ONL.me) return;
  if(rx) rxShow(m.by, m.k); else { chatPop(m.by, esc(x), 3500+x.length*35); ONL.unread=(ONL.unread||0)+1; chatSync(); }
}
/* reacción: 2 s junto al nombre en «Rivales» si se ve; si no, un aviso pequeño que no recoge toques */
function rxShow(i, k){
  clearTimeout(rxT.t); document.querySelectorAll(".rxs").forEach(e=>e.textContent="");
  rxT={i, k, t:setTimeout(()=>{ rxT={}; document.querySelectorAll(".rxs").forEach(e=>e.textContent=""); }, 2000)};
  if(RX[k].g){ rxT.pop=true; return chatPop(i, rxHtml(k), 2000, RXG[RX[k].g]); }
  const s=app.querySelector(`.rxs[data-rx="${i}"]`), r=s&&s.closest(".rv").getBoundingClientRect();
  if(r&&r.top>=0&&r.bottom<innerHeight-60) return rxPaint();
  rxT.pop=true; chatPop(i, rxTxt(k), 2000);
}
/* mensajes recién llegados: burbujas translúcidas arriba a la derecha (abajo las taparía el teclado); no recogen toques, máximo 3 a la vez */
function chatPop(i, html, ms, cls=""){
  let b=document.getElementById("chpop"); if(!b){ b=document.createElement("div"); b.id="chpop"; b.dataset.noi18n=""; document.body.appendChild(b); }
  const d=document.createElement("div"); d.innerHTML=`<b>${i===ONL.me?L("Tú","You"):esc(ONL.players[i].n)}</b><span>${html}</span>`; d.className=cls; b.appendChild(d); while(b.children.length>(chatOpen()?1:3)) b.firstChild.remove();
  chatVV(); setTimeout(()=>{ d.classList.add("out"); setTimeout(()=>{ d.remove(); if(!b.children.length) b.remove(); }, 250); }, ms);
}
const popOff = () => { const b=document.getElementById("chpop"); if(b) b.remove(); };
const rxPaint = () => { if(rxT.i==null||rxT.pop) return; const s=app.querySelector(`.rxs[data-rx="${rxT.i}"]`); if(s) s.textContent=rxTxt(rxT.k); };
/* el botón: dentro de la barra de ronda cuando la hay (así no tapa el juego), encima del resultado o flotando abajo a la derecha */
function chatSync(){
  if(!ONL||ONL.me==null){ if(CHB) CHB.remove(); if(CHT) CHT.remove(); CHT=null; clearTimeout(rxT.t); rxT={}; popOff(); document.body.classList.remove("chatf"); return; }
  if(!CHB){ CHB=document.createElement("button"); CHB.id="chatb"; CHB.type="button"; CHB.dataset.noi18n=""; CHB.innerHTML=CHAT_IC+"<i></i>"; CHB.onclick=()=>chatOpen()?chatClose():chatShow(); }
  const bar=document.getElementById("obar"), sh=document.getElementById("sheet"), home=bar&&!sh?bar:document.body;
  if(CHB.parentNode!==home) home.appendChild(CHB);
  const n=ONL.unread||0, b=CHB.querySelector("i"), t=n?(n>9?"9+":String(n)):""; if(b.textContent!==t) b.textContent=t;
  CHB.setAttribute("aria-label", L("Chat de la sala","Room chat")+(n?` (${n})`:""));
  const fl=home===document.body; CHB.style.bottom=fl&&sh?(sh.offsetHeight+4)+"px":""; document.body.classList.toggle("chatf", fl);
}
new MutationObserver(chatSync).observe(document.body,{childList:true});
function chatList(){
  const ol=CHT.querySelector(".cht-l"), low=ol.scrollHeight-ol.scrollTop-ol.clientHeight<60, a=ONL.chat||[], host=ONL.role==="host", mu=ONL.muted||new Set();
  ol.innerHTML = a.length ? a.map((m,j)=>{ const me=m.i===ONL.me, first=!j||a[j-1].i!==m.i;
    return `<li class="${me?"me":""}${m.k!=null?" rx":""}${m.k!=null?" "+RXG[RX[m.k].g]:""}">${first&&!me?`<span class="nm">${esc(m.n)}${host?`<button type="button" data-mu="${m.i}" class="${mu.has(m.i)?"on":""}" aria-label="${mu.has(m.i)?L("Quitar silencio a","Unmute"):L("Silenciar a","Mute")} ${esc(m.n)}">${MUTE_IC}</button>`:""}</span>`:""}<span class="tx">${m.k!=null?rxHtml(m.k):esc(m.x)}</span></li>`; }).join("")
    : `<li class="none">${L("Aún no hay mensajes","No messages yet")}</li>`;
  if(low||(a.length&&a[a.length-1].i===ONL.me)) ol.scrollTop=ol.scrollHeight;
}
function chatShow(){
  if(!ONL||chatOpen()) return; ONL.unread=0; popOff();
  CHT=document.createElement("div"); CHT.id="chat"; CHT.dataset.noi18n="";
  CHT.innerHTML=`<div class="cht-bg"></div><section class="cht-in" role="dialog" aria-label="${L("Chat de la sala","Room chat")}"><header><i></i><b>Chat</b><button type="button" class="cht-x" aria-label="${L("Cerrar","Close")}">✕</button></header>
    <ol class="cht-l" aria-live="polite"></ol><div class="cht-r">${rxRows()}</div>
    <form><input type="text" maxlength="${CHAT_MAX}" autocomplete="off" enterkeyhint="send"><button type="submit" aria-label="${L("Enviar","Send")}">${ARRW}</button></form></section>`;
  document.body.appendChild(CHT); const inp=CHT.querySelector("input"), hd=CHT.querySelector("header"), box=CHT.querySelector(".cht-in");
  inp.value=ONL.draft||""; inp.oninput=()=>{ if(ONL) ONL.draft=inp.value; };
  CHT.querySelector(".cht-bg").onclick=chatClose; CHT.querySelector(".cht-x").onclick=chatClose;
  CHT.querySelector("form").onsubmit=e=>{ e.preventDefault(); const x=cleanMsg(inp.value); if(x&&chatSend({x})){ inp.value=""; ONL.draft=""; } };
  /* sin quitar el foco del campo: el teclado no se cierra al reaccionar o enviar */
  CHT.querySelectorAll(".cht-r,form button").forEach(b=>b.addEventListener("pointerdown",e=>{ if(document.activeElement===inp&&e.target.closest("button")) e.preventDefault(); }));
  CHT.querySelector(".cht-r").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const d=b.dataset;
    if(d.rk!=null){ if(chatSend({k:+d.rk})&&b.closest(".pick")) chatRx(false); } else if(d.rxe!=null) chatRx(d.rxe==="1"); };
  /* tocar la zona de mensajes equivale a tocar el campo de texto */
  CHT.querySelector(".cht-l").onmousedown=e=>{ if(document.activeElement===inp) e.preventDefault(); };
  CHT.querySelector(".cht-l").onclick=e=>{ const b=e.target.closest("[data-mu]"); if(!b) return inp.focus({preventScroll:true}); if(!ONL||ONL.role!=="host") return; const i=+b.dataset.mu, mu=ONL.muted=ONL.muted||new Set(), p=ONL.players[i]; if(!p) return;
    const set=on=>{ if(!ONL) return; on?mu.add(i):mu.delete(i); onlSend(ONL.conns.get(i),{t:"muted", on}); if(chatOpen()) chatList(); };
    if(mu.has(i)) set(false); else askSheet(L(`¿Silenciar a ${esc(p.n)} en el chat?`,`Mute ${esc(p.n)} in the chat?`), L("Silenciar","Mute"), ()=>set(true), "liar"); };
  let y0=null; hd.onpointerdown=e=>{ if(e.target.closest("button")) return; y0=e.clientY; hd.setPointerCapture(e.pointerId); };
  hd.onpointermove=e=>{ if(y0!=null) box.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`; };
  hd.onpointerup=hd.onpointercancel=e=>{ if(y0==null) return; const d=e.clientY-y0; y0=null; if(d>60) chatClose(); else box.style.transform=""; };
  chatMuted(); chatVV(); chatList(); const ol=CHT.querySelector(".cht-l"); ol.scrollTop=ol.scrollHeight; chatSync();
}
function chatClose(){ if(CHT){ CHT.remove(); CHT=null; } chatSync(); }
function chatMuted(){ if(!chatOpen()) return; const m=!!ONL.imMuted, i=CHT.querySelector("input"); CHT.classList.toggle("muted",m); i.disabled=m; i.placeholder=m?L("El anfitrión te ha silenciado","The host has muted you"):L("Escribe un mensaje…","Type a message…"); }
/* con el teclado abierto, el panel se apoya justo encima */
function chatVV(){ const v=window.visualViewport; if(!v) return; const pb=document.getElementById("chpop"); if(pb) pb.style.setProperty("--vt", Math.max(0,v.offsetTop)+"px"); if(!chatOpen()) return; const kb=Math.max(0, innerHeight-v.height-v.offsetTop); CHT.style.setProperty("--kb", kb+"px"); CHT.style.setProperty("--ch", Math.round(Math.min(innerHeight*.45, Math.max(220, v.height-96)))+"px"); const ol=CHT.querySelector(".cht-l"); if(ol&&chVH!==v.height){ chVH=v.height; ol.scrollTop=ol.scrollHeight; } }
if(window.visualViewport) ["resize","scroll"].forEach(k=>visualViewport.addEventListener(k, chatVV));
/* repinta la pantalla sin tocar el buscador en uso, para que no se cierre el teclado cuando juega otro */
function softRender(html, key){
  const old=document.getElementById("srch"), t=document.createElement("div"); t.innerHTML=html; const nw=t.querySelector("#srch");
  if(!key||!old||old.parentNode!==app||old.dataset.key!==key||!old.querySelector("#q")||!nw||nw.parentNode!==t){ app.innerHTML=html; const s=document.getElementById("srch"); if(s&&key) s.dataset.key=key; return null; }
  const y=scrollY; [...app.childNodes].forEach(n=>{ if(n!==old) n.remove(); }); let after=false;
  [...t.childNodes].forEach(n=>{ if(n===nw) after=true; else if(after) app.appendChild(n); else app.insertBefore(n, old); });
  if(scrollY!==y) scrollTo(0,y); return old.querySelector("#q");
}
function onlOnRender(){ const h=location.hash.slice(1); if(ONL && ONL.kind==="cvs" && h==="cuadricula" && ONL.r>=0){ const xg=app.querySelector(".xg"); if(xg&&!app.querySelector(".modeb")){ xg.classList.add("m-vs"); const t=app.querySelector(".top"); if(t) t.insertAdjacentHTML("afterend", cmodeBanner("cvs")); } } if(ONL && ["duel","coop","coopvs","bid","chain","cards"].includes(ONL.kind)) return; if(ONL && ONL.playing && h===ONL.game){ const tm=ONL.kind!=="reto"; onlBarOn(tm); if(tm) onlTimerReset(); else clearInterval(OT.iv); } if(ONL && h===ONL.game && (ONL.kind==="reto"||ONL.kind==="cvs"||ONL.kind==="t5"||ONL.kind==="mmr"||ONL.kind==="golf")) setTimeout(onlRivals,0); }
/* ---- pantallas ---- */
function onlineHome(){
  sheetOff();
  if(ONL){ location.hash="online-sala"; return; }
  const msg=store.get("onl-msg",null); store.set("onl-msg",null);
  const name=store.get("onl-name",""), q=URL_SALA;
  app.innerHTML = top("Online", "") + (onlAvail()?`
    ${msg?`<div class="res bad"><span class="ricon">!</span><div><h3>Ups</h3><p>${esc(msg)}</p></div></div>`:""}
    <p class="rule">Cada uno en su móvil. Crea una sala y pasa el código (o el enlace) a tus amigos.</p>
    <h3 class="ph">Tu nombre</h3>
    <div class="pl"><input id="nm" maxlength="14" placeholder="¿Cómo te llamas?" value="${esc(name)}" autocomplete="off"></div>
    <div class="row" style="margin-top:14px"><button class="btn" id="host">Crear sala</button></div>
    <h3 class="ph">Unirme con código</h3>
    <div class="pl"><input id="cd" maxlength="6" placeholder="ABC123" value="${esc(q.toUpperCase().slice(0,6))}" autocomplete="off" autocapitalize="characters" style="letter-spacing:.2em;font-family:var(--meta);font-size:22px;text-transform:uppercase"></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="join">Unirme</button></div>
    <p class="wait" id="ostat" aria-live="polite"></p><p class="ver">Versión ${APP_V}</p>`
    : `<div class="res bad"><span class="ricon">!</span><div><h3>Solo en la web pública</h3><p>El online funciona en la versión publicada en internet de Formidable.fut.</p></div></div>`);
  bindBack();
  const nm=()=>{ const n=cleanName(document.getElementById("nm").value); if(!n){ document.getElementById("nm").focus({preventScroll:true}); return null; } store.set("onl-name", n); return n; };
  on("host",()=>{ const n=nm(); if(n){ app.querySelector("#host").disabled=true; onlHost(n); } });
  on("join",()=>{ const n=nm(); if(n){ app.querySelector("#join").disabled=true; onlJoin(n, document.getElementById("cd").value); } });
}
function onlineLobby(){
  sheetOff();
  if(!ONL){ location.hash="online"; return; }
  const host=ONL.role==="host", link=location.origin+location.pathname+"?sala="+ONL.code+"#online";
  const cfg=ONL.cfg||{rounds:5,games:[]};
  const chip=g=>`<button data-g="${g.id}" class="${cfg.games.includes(g.id)?"on":""}" ${host?"":"disabled"} style="--cb:${CARD_KIT[g.id][0]};--cf:${CARD_KIT[g.id][1]}">${esc(g.t)}</button>`;
  const ochip=id=>{ const M=OG[id]; return `<button data-g="${id}" class="${cfg.games.includes(id)?"on":""}" ${host?"":"disabled"} style="--cb:${CARD_KIT[M.kit][0]};--cf:${CARD_KIT[M.kit][1]}">${esc(M.chip)}</button>`; };
  app.innerHTML = top("Sala online", "") + `
    <div class="code"><p class="t-k">Código de sala</p><div class="cv2">${esc(ONL.code)}</div>
      ${host?`<p class="sig ${ONL.sig===false?"off":""}">${ONL.sig===false?"Reconectando… vuelve a esta pantalla":"Sala abierta · deja esta pantalla abierta mientras se unen"}</p>`:""}
      <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn ghost" id="copy">Copiar enlace</button>${navigator.share?`<button class="btn ghost" id="share">Compartir</button>`:""}</div></div>
    ${ONL.retired?`<div class="res bad"><span class="ricon">!</span><div><h3>Te has retirado</h3><p>Esperando a que termine la partida. Podrás jugar la siguiente.</p></div></div>`:""}
    <h3 class="ph">Jugadores <small>${ONL.players.filter(p=>p.on).length}/8</small></h3>
    <ol class="mini-rank">${ONL.players.map((p,i)=>`<li class="${i===ONL.me?"me":""} ${p.on&&!p.ret?"":"off"}"><span>${esc(p.n)}${i===0?" ★":""}${p.ret?" (retirado)":""}</span><b>${p.on?"●":"○"}</b></li>`).join("")}</ol>
    ${host?`<h3 class="ph">Rondas</h3><div class="seg">${[3,5,10].map(r=>`<button data-r="${r}" class="${r===cfg.rounds?"on":""}">${r}</button>`).join("")}<input class="rcust ${[3,5,10].includes(cfg.rounds)?"":"on"}" id="rcust" type="number" inputmode="numeric" min="1" max="99" placeholder="XX" value="${[3,5,10].includes(cfg.rounds)?"":cfg.rounds}"></div><div class="allnone"><span>Juegos</span><button id="gall">Todos</button><button id="gnone">Ninguno</button></div>`:`<p class="rule">Rondas: <b>${cfg.rounds}</b></p>`}
    <h3 class="ph">A ver quién es más rápido <small>${cfg.score==="puntos"?"todos pueden acertar · 100 + hasta 100 por rapidez · tras el primer acierto quedan 20 s":"punto para el primero que acierte"}</small></h3>${host?`<div class="seg sm">${[["rapido","El más rápido"],["puntos","Por puntos"]].map(([k,t])=>`<button data-sm="${k}" class="${(cfg.score||"rapido")===k?"on":""}">${t}</button>`).join("")}</div>`:""}<div class="gpick">${SHOUT_G().map(chip).join("")}</div>
    <h3 class="ph">Por turnos <small>uno a uno · si se te acaba el tiempo o pisas una mina, fuera · Mayor o menor: gana la mejor racha</small></h3><div class="gpick">${GAMES.filter(g=>TURNG.includes(g.id)).map(chip).join("")}</div>
    <h3 class="ph">¿Quién da más? <small>pujas por turnos · el siguiente sube o dice «¡Mientes!» · 30 s para escribirlos</small></h3><div class="gpick">${GAMES.filter(g=>BIDG.includes(g.id)).map(chip).join("")}</div>
    <h3 class="ph">Minigol <small>${cfg.score==="puntos"?"3 hoyos por ronda, los mismos para todos · 100 puntos menos 5 por cada puesto de distancia":"3 hoyos por ronda, los mismos para todos · gana quien menos sume"}</small></h3><div class="gpick">${GAMES.filter(g=>GOLFG.includes(g.id)).map(chip).join("")}</div>
    <h3 class="ph">Duelo <small>todos a la vez · gana quien clave el 0 en menos intentos</small></h3><div class="gpick">${GAMES.filter(g=>DUEL.includes(g.id)).map(chip).join("")}</div>
    <h3 class="ph">Reto de goles <small>${cfg.score==="puntos"?"completarlo da 100 · extra por acabar antes y con menos jugadores · los fallos no cuentan":"jugadores al azar para cada uno · gana quien lo supere con más goles"}</small></h3><div class="gpick">${RETO_OG.map(ochip).join("")}</div>
    <h3 class="ph">Cuadrícula <small>${cfg.score==="puntos"?"puntos por casilla rellenada · extra por completarla antes":"VS: cada uno la suya · Coop: juntos · Coop VS: juntos, puntúa quien más rellene"}</small></h3><div class="gpick">${CUAD_OG.filter(id=>cfg.score!=="puntos"||id==="cuad-vs").map(ochip).join("")}</div>
    <div class="row" style="margin-top:18px">${host?`<button class="btn start" id="go" ${ONL.players.filter(p=>p.on).length>=2&&cfg.games.length?"":"disabled"}>Empezar partida ${ARRW}</button>`:`<p class="wait">Esperando a que el anfitrión empiece…</p>`}<button class="btn ghost" id="leave">Salir</button></div>`;
  document.getElementById("back").onclick=()=>onlLeave();
  on("leave",()=>onlLeave());
  on("copy",()=>{ try{ navigator.clipboard.writeText(link); app.querySelector("#copy").textContent="¡Copiado!"; }catch(e){} });
  on("share",()=>{ navigator.share({title:"Formidable.fut", text:L("Únete a mi sala: ","Join my room: ")+ONL.code, url:link}).catch(()=>{}); });
  if(host){
    const push=()=>{ store.set("onl-cfg2", ONL.cfg); onlBroadcast({t:"lobby", players:onlPublic(), cfg:ONL.cfg}); };
    app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ ONL.cfg.rounds=+b.dataset.r; push(); });
    app.querySelectorAll("[data-sm]").forEach(b=>b.onclick=()=>{ ONL.cfg.score=b.dataset.sm; if(b.dataset.sm==="puntos") ONL.cfg.games=ONL.cfg.games.filter(g=>g!=="cuad-coop"&&g!=="cuad-coopvs"); push(); });
    { const rc=document.getElementById("rcust"); if(rc) rc.onchange=()=>{ const v=Math.max(1,Math.min(99,parseInt(rc.value,10)||0)); if(v){ ONL.cfg.rounds=v; push(); } }; }
    app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ const id=b.dataset.g, s=new Set(ONL.cfg.games); s.has(id)?s.delete(id):s.add(id); ONL.cfg.games=[...s]; push(); });
    on("gall",()=>{ ONL.cfg.games=[...app.querySelectorAll("[data-g]")].map(b=>b.dataset.g); push(); });
    on("gnone",()=>{ ONL.cfg.games=[]; push(); });
    on("go", onlStart);
  }
}
function onlineDuel(){
  if(!ONL){ location.hash="online"; return; }
  const d=ONL.duelState; if(!d){ app.innerHTML=top("Duelo","")+`<p class="wait">Conectando…</p>`; return; }
  const [cb,cf]=CARD_KIT.exacto, me=ONL.me, best=(()=>{ const z=d.left.map((x,j)=>x===0?(d.tries[j]||[]).length:null).filter(x=>x!=null); return z.length?Math.min(...z):null; })();
  const myT=(d.tries[me]||[]).length, gave=d.gave&&d.gave[me], mine=!d.over && !gave && d.left[me]>0 && !(best!=null&&myT>=best);
  const live=softRender(top("Duelo · Goles exactos", `Ronda <em>${ONL.r+1}</em>/${ONL.rounds}`) + `
    <p class="rule">Objetivo <b>${d.tgt}</b>. Todos a la vez: gana quien clave el 0 en <b>menos intentos</b>. Si te pasas, no resta pero cuenta como intento. <b>No se puede repetir</b> un jugador que ya haya dicho alguien.</p>
    <div class="duel d${Math.min(ONL.players.length,4)}" style="--cb:${cb};--cf:${cf}">${ONL.players.map((p,i)=>{ const tr=d.tries[i]||[]; return `
      <section class="dp ${i===me?"on":""} ${d.left[i]===0?"win":""} ${p.on&&!(d.gave&&d.gave[i])?"":"off"}">
        <header><span class="dn">${d.gave&&d.gave[i]?FLAG_SVG:""}${esc(p.n)}${i===me?" (tú)":""}</span><span class="ds">${d.gave&&d.gave[i]?"rendido":tr.length+" int."}</span></header>
        <div class="dl">${d.left[i]}</div><div class="dbar"><i style="width:${100-d.left[i]/d.tgt*100}%"></i></div>
        <ol class="dt">${tr.slice().reverse().map(t=>t.i<0?`<li class="x"><span>⏱ Sin tiempo</span><b>✕</b></li>`:P[t.i]?`<li class="${t.ok?"":"x"}"><span>${esc(P[t.i].n)}</span>${t.ok?`<b>−${P[t.i].g}</b>`:`<b class="ov"><span>${P[t.i].g}</span><i>✕</i></b>`}</li>`:"").join("")}</ol>
      </section>`; }).join("")}</div>
    ${d.over?"":gave?`<p class="dturn">Te has rendido en este duelo</p>`:d.left[me]===0?`<p class="dturn"><b>¡Clavado en ${myT}!</b> Esperando a los demás…</p>`:!mine?`<p class="dturn">Ya no puedes igualar los ${best} intentos. Esperando…</p>`:`<p class="dturn">${best!=null?`Para empatar te quedan <b>${best-myT}</b> intento${best-myT===1?"":"s"}`:`Llevas <b>${myT}</b> intento${myT===1?"":"s"}`}</p><div id="srch"></div>`}`, mine?"duel:"+d.r:null);
  document.getElementById("back").onclick=()=>askSheet("¿Salir de la sala?", "Salir", onlLeave, "liar");
  const used=new Set((d.used||[]).flat());
  if(live) live._items(plItems(used));
  else if(mine) playerSearch(document.getElementById("srch"), i=>{ if(ONL.role==="host") onlDuelPick(0, d.r, i); else onlSend(ONL.conn,{t:"pick", r:d.r, i}); }, used);
  if(d.over || !mine) { if(d.over) onlBarOff(); else onlBarOn(false, gave||d.left[me]===0); clearInterval(OT.iv); }
  else { onlBarOn(true); const key=d.r+":"+myT; if(OT.key!==key){ OT.key=key; onlTimerReset(); } }
}
function onlineEnd(){
  sheetOff();
  if(!ONL){ location.hash="online"; return; }
  const rk=ONL.players.map((p,i)=>({...p,i})).sort((a,b)=>b.s-a.s), medal=["🥇","🥈","🥉"];
  let place=0; rk.forEach((p,k)=>{ if(k===0||p.s<rk[k-1].s) place=k; p.pl=place; });
  app.innerHTML = top("Clasificación", "") + `
    <div class="podium"><p class="t-k">${rk.filter(p=>p.pl===0).length>1?"Empate en cabeza":"Gana"}</p>
      <h2 class="fit"><span class="fit-in">${rk.filter(p=>p.pl===0).map(p=>esc(p.n)).join(" y ")}</span></h2><p class="t-k">${rk[0].s} punto${rk[0].s===1?"":"s"}</p></div>
    <ol class="rank">${rk.map(p=>`<li><span class="m">${p.pl<3?`<span class="flag">${medal[p.pl]}</span>`:p.pl+1}</span><span class="n">${esc(p.n)}${p.i===ONL.me?" (tú)":""}</span>${roundSq(p.h, ONL.hist)}<b>${p.s}</b></li>`).join("")}</ol>
    <div class="row" style="margin-top:16px">${ONL.role==="host"?`<button class="btn" id="again">Otra partida</button>`:`<p class="wait">El anfitrión puede empezar otra</p>`}<button class="btn ghost" id="out">Salir</button></div>${adSlot("end")}`;
  document.getElementById("back").onclick=()=>onlLeave();
  on("out",()=>onlLeave());
  on("again",()=>{ ONL.started=false; ONL.r=-1; ONL.round=null; ONL.duel=null; ONL.players.forEach(p=>{p.s=0;p.h=[];}); onlBroadcast({t:"lobby", players:onlPublic(), cfg:ONL.cfg}); location.hash="online-sala"; });
}

/* =====================================================================
   ÁLBUM DE CROMOS
   Datos: album.txt (equipos y jugadores) -> album.json al publicar.
   Las cartas de Formidable (modos de juego, logo, balón) salen de GAMES.
   Todo el progreso vive en este dispositivo (store "album").
   ===================================================================== */
let ALB = null, ATAB = URL_CAMBIO ? "cambio" : "album", ALB_VIEW = null, ALB_TR = URL_CAMBIO ? {link:URL_CAMBIO, hint:true} : {};
const BIG = r => RAR[r].o>=4;
const RAR = {
  base:   {es:"Base",   en:"Base",   o:0},
  rara:   {es:"Rara",   en:"Rare",   o:1},
  escudo: {es:"Escudo", en:"Crest",  o:2},
  modo:   {es:"Modo",   en:"Mode",   o:3},
  ent:    {es:"Míster", en:"Manager",o:4},
  ultra:  {es:"Ultra",  en:"Ultra",  o:5},
  oro:    {es:"Estrella",en:"Star",  o:6},
  leyenda:{es:"Leyenda",en:"Legend", o:7}
};
const rarName = r => L(RAR[r].es, RAR[r].en);
const CHAIN_GAMES = ["letra","pingpong","mina"];
const hap = ms => { try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} };
const albDay = () => { const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const albInk = hex => { const h=String(hex||"#000").replace("#",""); const v=h.length===3?h.split("").map(x=>x+x).join(""):h; const r=parseInt(v.slice(0,2),16)/255,g=parseInt(v.slice(2,4),16)/255,b=parseInt(v.slice(4,6),16)/255; const lum=.2126*r+.7152*g+.0722*b; return lum>.6?"#16130e":"#fbf8f1"; };
const albInit = n => { const w=String(n).trim().split(/\s+/).filter(w=>w.length>2||/^[A-Z]/.test(w)); const fc=w.filter(x=>!/^(CF|FC)$/.test(x));
  return (fc.length>=2 ? fc.slice(0,2).map(x=>x[0]).join("") : w.map(x=>/^(CF|FC)$/.test(x)?x:x[0]).join("").slice(0,3)).toUpperCase(); };

/* ---------- datos ---------- */
function albBuild(j){
  const secs=[], cards={};
  const fs={id:"formidable", n:"Formidable", c1:"#141518", c2:"#e2a704", cards:[]};
  GAMES.forEach((g,i)=>{ const id="f-"+g.id, k=CARD_KIT[g.id]||[g.c,"#fff"]; cards[id]={id, sec:"formidable", no:i+1, n:g.t, sub:g.s, r:"modo", kind:"game", ic:g.ic, c1:k[0], c2:k[1]}; fs.cards.push(id); });
  let no=GAMES.length;
  cards["f-diario"]={id:"f-diario", sec:"formidable", no:++no, n:L("Reto diario","Daily challenge"), sub:L("5 minijuegos al día","5 minigames a day"), r:"modo", kind:"game", ic:"cal", c1:"#14532d", c2:"#e2a704"}; fs.cards.push("f-diario");
  [["album",L("Álbum","Album"),L("Colecciona, cambia, completa","Collect, swap, complete"),"modo"],["logo",L("El sello","The seal"),L("Minijuegos de fútbol","Football minigames"),"ultra"],["balon",L("El balón","The ball"),L("Edición dorada","Gold edition"),"oro"]].forEach(([k,n,sub,r])=>{
    const id="f-"+k; cards[id]={id, sec:"formidable", no:++no, n, sub, r, kind:k, c1:k==="album"?"#1d1e21":"#141518", c2:"#e2a704"}; fs.cards.push(id); });
  secs.push(fs);
  ((j&&j.teams)||[]).forEach(t=>{
    const s={id:t.id, n:t.n, c1:t.c1, c2:t.c2, crest:t.crest, cards:[]};
    if(!t.nocrest){ const cid=t.id+"-00"; cards[cid]={id:cid, sec:t.id, no:0, n:t.n, r:"escudo", kind:"crest", img:t.crest, c1:t.c1, c2:t.c2, tn:t.n}; s.cards.push(cid); }
    t.cards.forEach(c=>{ const id=t.id+"-"+String(c.no).padStart(2,"0"); cards[id]={id, sec:t.id, no:c.no, n:c.n, pos:c.pos, r:c.r, kind:"player", img:c.img, c1:t.c1, c2:t.c2, tn:t.n}; s.cards.push(id); });
    secs.push(s);
  });
  ALB={secs, cards, ids:secs.flatMap(s=>s.cards)};
}

/* ---------- estado ---------- */
function albS(){
  let s=store.get("album",null);
  if(!s||typeof s!=="object"){ s={own:{}, neu:{}, packs:2, first:{}, daily:{}, sub:null, kofi:false, trade:{}, redeem:[], v:1}; store.set("album",s); }
  s.own=s.own||{}; s.neu=s.neu||{}; s.first=s.first||{}; s.daily=s.daily||{}; s.trade=s.trade||{}; s.redeem=s.redeem||[];
  /* regalo único: la carta nueva «Reto diario» para quien ya tenía álbum empezado */
  if(!s.g1){ s.g1=1; if(Object.keys(s.own).length&&!s.own["f-diario"]){ s.own["f-diario"]=1; s.neu["f-diario"]=1; } store.set("album",s); }
  return s;
}
const albSave = s => store.set("album", s);
const albIlim = () => false;   /* true: sobres ilimitados y botones de prueba (apagado en la web pública) */
const albN = s => albIlim() ? 99 : s.packs;
const albOwned = s => ALB ? ALB.ids.filter(id=>s.own[id]>0).length : 0;
const albDupes = s => ALB ? ALB.ids.filter(id=>s.own[id]>1) : [];

const PACK_MINI = '<svg class="pkmini" viewBox="0 0 24 32" aria-hidden="true"><rect x="2" y="1" width="20" height="30" rx="2.5"/><path d="M2 6.5h20M2 25.5h20" /><circle cx="12" cy="16" r="4.2"/></svg>';
function albGrant(n, why){
  const s=albS(); s.packs+=n; albSave(s);
  if(location.hash.slice(1)==="album"||(typeof onlEnJuego==="function"&&onlEnJuego())){ if(location.hash.slice(1)==="album"&&!document.getElementById("pko")) albumPage(); onlToast(`<span class="altoast">${PACK_MINI}<span><b>+${n} ${n>1?L("sobres","packs"):L("sobre","pack")}</b><small>${esc(why)}</small></span></span>`); return; }
  onlToast(`<a class="altoast" href="#album">${PACK_MINI}<span><b>+${n} ${n>1?L("sobres","packs"):L("sobre","pack")}</b><small>${esc(why)}</small></span><em>${L("Abrir","Open")}</em></a>`);
}

/* ---------- recompensas ---------- */
const SUB_KINDS = {
  play:     (x)=>L(`Juega ${x.n} partidas`,`Play ${x.n} games`),
  win:      (x)=>L(`Gana ${x.n} partidas`,`Win ${x.n} games`),
  distinct: (x)=>L(`Juega a ${x.n} minijuegos distintos`,`Play ${x.n} different minigames`),
  wingame:  (x)=>L(`Gana una partida de ${gameT(x.g)}`,`Win a game of ${gameT(x.g)}`),
  playgame: (x)=>L(`Juega una partida de ${gameT(x.g)}`,`Play a game of ${gameT(x.g)}`)
};
const gameT = id => { const g=GAMES.find(x=>x.id===id); return g?g.t:id; };
function albSubs(){
  const s=albS(), d=albDay();
  if(!s.sub||s.sub.d!==d){
    let h=0; for(const c of "sub"+d) h=(h*31+c.charCodeAt(0))>>>0;
    const rnd=()=>{ h=(h*1664525+1013904223)>>>0; return h/4294967296; };
    const pick=a=>a[Math.floor(rnd()*a.length)];
    const solo=GAMES.map(g=>g.id).filter(id=>!CHAIN_GAMES.includes(id));
    const a=pick([{k:"play",n:3},{k:"win",n:2}]);
    const b=pick([{k:"distinct",n:3},{k:"play",n:5}]); if(b.k===a.k) b.n=5;
    const c=pick([{k:"wingame"},{k:"playgame"}]); c.n=1; c.g=pick(solo);
    s.sub={d, list:[a,b,c].map(x=>Object.assign({p:0, ok:false}, x)), games:[], bonus:false};
    albSave(s);
  }
  return s.sub;
}
function albOnResult(id, win){
  if(!ALB||!GAMES.some(g=>g.id===id)) return;
  albSubs(); const s=albS(), S=s.sub; let got=[];
  if(!S.games.includes(id)) S.games.push(id);
  S.list.forEach(x=>{ if(x.ok) return;
    if(x.k==="play") x.p++;
    else if(x.k==="win"&&win) x.p++;
    else if(x.k==="distinct") x.p=S.games.length;
    else if(x.k==="wingame"&&id===x.g&&win) x.p=1;
    else if(x.k==="playgame"&&id===x.g) x.p=1;
    if(x.p>=x.n){ x.p=x.n; x.ok=true; got.push(SUB_KINDS[x.k](x)); } });
  const bonus=!S.bonus&&S.list.every(x=>x.ok); if(bonus) S.bonus=true;
  albSave(s);
  const done=S.list.filter(x=>x.ok).length;
  if(bonus) setTimeout(()=>albGrant(1, L("¡Diarias completadas!","Dailies complete!")), 600);
  else got.forEach((t,i)=>setTimeout(()=>onlToast(L(`Diaria ${done-got.length+i+1}/3: `,`Daily ${done-got.length+i+1}/3: `)+t), 600+i*1800));
}
function albOnVisit(h){
  if(!ALB) return; const g=GAMES.find(x=>x.id===h); if(!g) return;
  const s=albS(); if(s.first[h]) return; s.first[h]=1; albSave(s);
  setTimeout(()=>albGrant(1, L("Primera partida: ","First game: ")+g.t), 900);
}
function albOnDaily(date){
  if(!ALB) return; const s=albS(); if(s.daily[date]) return; s.daily[date]=1;
  const ks=Object.keys(s.daily).sort(); if(ks.length>60) ks.slice(0,ks.length-60).forEach(k=>delete s.daily[k]);
  albSave(s); setTimeout(()=>albGrant(1, L("Reto diario completado","Daily challenge done")), 400);
}
document.addEventListener("click", e=>{ if(e.target.closest&&e.target.closest("a.kofi,a.kofi-go,a.kofi-h")&&ALB){ const s=albS(); if(!s.kofi){ s.kofi=true; albSave(s); setTimeout(()=>{ albGrant(2, L("¡Gracias por pasarte por Ko-fi!","Thanks for visiting Ko-fi!")); if(location.hash.slice(1)==="album") albumPage(); }, 300); } } });

/* ---------- tiradas ---------- */
const SLOT_W = [
  {base:76, rara:14, escudo:4,  modo:4,  ent:1.2, ultra:.6, oro:.15, leyenda:.06},
  {base:76, rara:14, escudo:4,  modo:4,  ent:1.2, ultra:.6, oro:.15, leyenda:.06},
  {base:76, rara:14, escudo:4,  modo:4,  ent:1.2, ultra:.6, oro:.15, leyenda:.06},
  {base:40, rara:28, escudo:12, modo:10, ent:5,   ultra:3.5,oro:1,   leyenda:.5},
  {base:0,  rara:50, escudo:16, modo:12, ent:9,   ultra:8,  oro:3.5, leyenda:1.5}
];
/* balón dorado: 1 de cada 1000 (1 de cada 8 con ILIM). Solo míster, ultra, estrella y leyenda; la última siempre leyenda. */
const GOD_P = () => albIlim() ? 1/8 : 1/1000;
const GOD_W = [
  {ent:30, ultra:42, oro:20, leyenda:8},
  {ent:30, ultra:42, oro:20, leyenda:8},
  {ent:25, ultra:42, oro:23, leyenda:10},
  {ent:18, ultra:42, oro:28, leyenda:12},
  {leyenda:1}
];
function albRoll(){
  const pools={}; ALB.ids.forEach(id=>{ const r=ALB.cards[id].r; (pools[r]=pools[r]||[]).push(id); });
  const out=[]; let god=Math.random()<GOD_P();
  /* ILIM (pruebas): ninguna repetida hasta completar el álbum; el último sobre trae solo las que falten */
  if(albIlim()){ const ow=albS().own, left=ALB.ids.filter(id=>!(ow[id]>0)), big=left.filter(id=>GOD_W[0][ALB.cards[id].r]);
    if(left.length){ if(big.length<5) god=false;
      (god?GOD_W:SLOT_W).forEach(w=>{ const f=(god?big:left).filter(id=>!out.includes(id)); if(!f.length) return; const ks=[...new Set(f.map(id=>ALB.cards[id].r))], wt=k=>w[k]||.01; let x=Math.random()*ks.reduce((a,k)=>a+wt(k),0), r=ks[ks.length-1];
        for(const k of ks){ x-=wt(k); if(x<=0){ r=k; break; } } const c=f.filter(id=>ALB.cards[id].r===r); out.push(c[Math.floor(Math.random()*c.length)]); });
      out.sort((a,b)=>RAR[ALB.cards[a].r].o-RAR[ALB.cards[b].r].o); out.god=god; return out; } }
  out.god=god;
  const own=god?albS().own:null;
  (god?GOD_W:SLOT_W).forEach(w=>{
    let ks=Object.keys(w).filter(k=>w[k]>0&&pools[k]); if(!ks.length) ks=Object.keys(pools);
    let id;
    if(god){
      /* balón dorado: como mucho 1 míster y ninguna repetida mientras queden cartas de esas rarezas por conseguir */
      if(out.some(x=>ALB.cards[x].r==="ent")) ks=ks.filter(k=>k!=="ent");
      const free=k=>pools[k].filter(x=>!out.includes(x)&&!(own[x]>0)), anyNew=ks.filter(k=>free(k).length);
      const use=anyNew.length?anyNew:ks, pl=k=>anyNew.length?free(k):pools[k].filter(x=>!out.includes(x));
      const tot=use.reduce((a,k)=>a+w[k],0); let x=Math.random()*tot, r=use[use.length-1];
      for(const k of use){ x-=w[k]; if(x<=0){ r=k; break; } }
      const c=pl(r); out.push(c.length?c[Math.floor(Math.random()*c.length)]:pools[r][Math.floor(Math.random()*pools[r].length)]); return;
    }
    for(let t=0;t<6;t++){
      let tot=ks.reduce((a,k)=>a+(w[k]||1),0), x=Math.random()*tot, r=ks[ks.length-1];
      for(const k of ks){ x-=(w[k]||1); if(x<=0){ r=k; break; } }
      const pl=pools[r]; id=pl[Math.floor(Math.random()*pl.length)];
      if(!out.includes(id)) break;
    }
    out.push(id);
  });
  return out.sort((a,b)=>RAR[ALB.cards[a].r].o-RAR[ALB.cards[b].r].o);
}

/* reacción para el chat: premio extra (no ocupa carta). 1 de cada 7 sobres plata y 1 de cada 20 oro, solo entre las que faltan; con ILIM, 1 de cada 2 */
const RX_DRY = 10;
const RX_P = () => albIlim() ? {1:.4, 2:.1} : {1:1/7, 2:1/20};
function albRollRx(s, god){
  if(typeof RX==="undefined") return null; s.rx=s.rx||{}; const p=RX_P(), miss=g=>RX.map((x,k)=>k).filter(k=>RX[k].g===g&&!s.rx[RX[k].id]);
  if(!miss(1).length&&!miss(2).length) return null;
  const x=Math.random(); let g=x<p[2]?2:x<p[2]+p[1]?1:0;
  /* tope de mala suerte: tras RX_DRY sobres seguidos sin reacción, el siguiente trae una (misma proporción plata/oro) */
  if((s.rxd||0)>=RX_DRY&&!(g&&miss(g).length)){ g=Math.random()<p[2]/(p[1]+p[2])?2:1; if(!miss(g).length) g=3-g; }
  /* balón dorado: siempre una de oro; si ya están todas, una de plata */
  if(god) g=miss(2).length?2:1;
  const l=g?miss(g):[]; if(!l.length){ s.rxd=(s.rxd||0)+1; return null; } s.rxd=0;
  const k=l[Math.floor(Math.random()*l.length)];
  /* si queda un hueco en el escaparate, entra sola */
  const f=(Array.isArray(s.rxs)?s.rxs.slice(0,3):rxFavs().map(x=>x==null?null:RX[x].id)); while(f.length<3) f.push(null); const h=f.indexOf(null); if(h>=0){ f[h]=RX[k].id; s.rxs=f; }
  s.rx[RX[k].id]=1; return k;
}
const rxChip = k => `<span class="rxc ${RXG[RX[k].g]}">${rxHtml(k)}</span>`;
const rxHas = (s,k) => !!((s.rx||{})[RX[k].id]);
const rxAll = () => RX.map((x,k)=>k).filter(k=>RX[k].g).sort((a,b)=>RX[b].g-RX[a].g||a-b);
/* apartado «Chat» del álbum: las que faltan salen desenfocadas, con su marco */
function albRxSec(s){
  const ks=rxAll(), n=ks.filter(k=>rxHas(s,k)).length, cl=albCol().includes("chat"), f=rxFavs();
  return `<section class="alsec${cl?" cl":""}" id="al-chat"><button type="button" class="alsh" data-col="chat" aria-expanded="${!cl}"><span class="dot" style="--c1:#c3cad4;--c2:#e2a704"></span><h3>Chat</h3><span class="ct">${n}/${ks.length}</span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="rxset"><small>${L("Reacciones para el chat de las partidas online. Salen en los sobres.","Reactions for the online match chat. Found in packs.")}</small><div class="l">${ks.map(k=>rxHas(s,k)?`<button type="button" class="rxc ${RXG[RX[k].g]}" data-rxv="${k}">${rxHtml(k)}${f.includes(k)?`<em class="st" aria-label="${L("Favorita","Favourite")}">★</em>`:""}</button>`:`<span class="rxc ${RXG[RX[k].g]} lock" role="img" aria-label="${L("Sin conseguir","Not collected")}"><span>${rxTxt(k)}</span></span>`).join("")}</div></div></section>`;
}
/* visor en grande, como el de las cartas */
function albRxView(k0){
  const list=rxAll().filter(k=>rxHas(albS(),k)); let i=list.indexOf(k0); if(i<0) return;
  const o=document.createElement("div"); o.className="pko alv rxv"; document.body.appendChild(o); document.body.classList.add("pkon");
  const close=()=>{ o.classList.add("out"); document.body.classList.remove("pkon"); setTimeout(()=>{ o.remove(); if(location.hash.slice(1)==="album") albumPage(); },220); };
  let seen=-1; const draw=()=>{ const k=list[i], g=RXG[RX[k].g], on=rxFavs().includes(k); o.dataset.r=g==="gold"?"oro":"escudo";
    o.innerHTML=`<i class="pko-tint"></i><button class="pko-x" aria-label="${L("Cerrar","Close")}">✕</button><div class="pko-st"><div class="rxbig open ${g}" style="--fs:${rxFs(k)}px"><span class="tx">${rxHtml(k)}</span></div></div>
      <div class="alv-tx"><b>Chat</b><span><em class="rx-${g}">${g==="gold"?L("Oro","Gold"):L("Plata","Silver")}</em></span><small>${on?L("La tienes a mano en el chat","Quick access in the chat"):L("★ para tenerla a mano en el chat","★ for quick access in the chat")}</small></div>
      <div class="alv-nav"><button class="btn ghost" data-a="p" aria-label="${L("Anterior","Previous")}" ${i?"":"disabled"}>←</button><span>${i+1}/${list.length}</span><button class="btn ghost avf${on?" on":""}" data-a="f" aria-label="${L("Favorita","Favourite")}">★</button><button class="btn ghost" data-a="n" aria-label="${L("Siguiente","Next")}" ${i<list.length-1?"":"disabled"}>→</button></div>`;
    rxShape(o.querySelector(".rxbig"), k!==seen); seen=k;
    o.querySelector(".pko-x").onclick=close;
    o.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const a=b.dataset.a; if(a==="p") i--; else if(a==="n") i++; else if(!rxFavSet(k,!on)) return; else hap(10); draw(); }); };
  draw();
}
function rxFavSet(k, on){ const f=rxFavs();
  if(on){ if(f.includes(k)) return true; const h=f.indexOf(null); if(h<0){ onlToast(L("Ya tienes 3 reacciones favoritas: quita una primero","You already have 3 favourite reactions: remove one first")); return false; } f[h]=k; }
  else { const h=f.indexOf(k); if(h>=0) f[h]=null; }
  rxFavSave(f); return true; }
/* fila de reacciones del escaparate y selector de hueco */
const rxFavRow = () => `<div class="alfav-h rx"><b>${L("Mis reacciones","My reactions")}</b><small>${L("A mano en el chat","Quick access in chat")}</small></div><div class="rxfav">${rxFavs().map((k,h)=>k==null?`<button type="button" class="alfav-e" data-rxp="${h}"><span>+</span><small>${L("Elegir","Choose")}</small></button>`:`<button type="button" class="rxc ${RXG[RX[k].g]}" data-rxp="${h}">${rxHtml(k)}</button>`).join("")}</div>`;
function albRxPick(slot){
  const f=rxFavs(), cur=f[slot], list=rxPrem().filter(k=>!f.includes(k));
  if(cur==null&&!list.length){ onlToast(rxPrem().length?L("Ya tienes todas las tuyas puestas","All of yours are already in"):L("Aún no tienes reacciones: salen en los sobres","No reactions yet: they come in packs")); return; }
  const o=document.createElement("div"); o.className="alpick"; document.body.classList.add("pkon");
  o.innerHTML=`<div class="alpick-bg"></div><div class="alpick-s"><div class="alpick-h"><b>${cur==null?L("Elige una reacción","Pick a reaction"):L("Cambiar reacción","Change reaction")}</b><button class="pko-x" aria-label="${L("Cerrar","Close")}">✕</button></div>${list.length?`<div class="rxpk">${list.map(k=>`<button type="button" class="rxc ${RXG[RX[k].g]}" data-pk="${k}">${rxHtml(k)}</button>`).join("")}</div>`:""}${cur!=null?`<div class="row"><button type="button" class="btn ghost" data-pk="">${L("Quitar","Remove")} ${rxTxt(cur)}</button></div>`:""}</div>`;
  document.body.appendChild(o);
  const close=()=>{ o.remove(); document.body.classList.remove("pkon"); };
  o.querySelector(".alpick-bg").onclick=close; o.querySelector(".pko-x").onclick=close;
  o.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{ const g=rxFavs(); g[slot]=b.dataset.pk===""?null:+b.dataset.pk; rxFavSave(g); hap(10); close(); albumPage(); });
}
/* ---------- dibujo de cartas ---------- */
const PH_BUST = '<svg class="ac-ph" viewBox="0 0 100 125" aria-hidden="true"><path d="M50.5 24.5c-11.8-.4-19.6 8.6-19.2 20.4.4 12.3 8.3 22.6 19 22.4 10.9-.2 18.4-10.6 18.1-22.9-.3-11.3-7.4-19.5-17.9-19.9z"/><path d="M36 41c5-1.6 9.6-5.4 12.2-10.4 3.4 5.6 10.4 9.4 19.4 9.2"/><path d="M42.6 66.4 41.7 76c-12.6 2.6-22.9 9.8-26.8 24.5M57.9 66l1.2 9.8c12.4 2.4 22.2 9.4 26.3 24.7"/><path d="M41.7 76c2.9 5.2 13.6 5.6 17.4-.2"/></svg>';
const crestSvg = c => { const ink=albInk(c.c1); return `<svg class="ac-crs" viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 90 15v38c0 27-17.6 46.4-40 58C27.6 99.4 10 80 10 53V15z" fill="${esc(c.c1)}" stroke="${esc(c.c2)}" stroke-width="5" stroke-linejoin="round"/><path d="M50 13.5 81 22v31c0 21.6-13.4 37.6-31 47.4C32.4 90.6 19 74.6 19 53V22z" fill="none" stroke="${esc(c.c2)}" stroke-width="2" opacity=".7"/><text x="50" y="66" text-anchor="middle" fill="${ink}" stroke="${esc(c.c1)}" stroke-width="5" paint-order="stroke" font-family="Anton,Impact,sans-serif" font-size="34">${esc(albInit(c.tn||c.n))}</text></svg>`; };
const imgTag = src => `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" draggable="false">`;
function albFace(c){
  const rt=`<span class="ac-rt">${rarName(c.r)}</span>`;
  if(c.kind==="player"){
    return `<div class="ac-art" style="--ai:${albInk(c.c1)}">${c.img?imgTag(c.img):`<span class="ac-bn">${String(c.no).padStart(2,"0")}</span>${PH_BUST}`}<i class="ac-holo"></i></div>
      <div class="ac-hd"><span>${String(c.no).padStart(2,"0")}</span><span>${esc(c.pos||"")}</span></div>
      ${albNm(c.n)}<div class="ac-tm"><span>${esc(c.tn)}</span>${rt}</div>`;
  }
  if(c.kind==="crest"){
    return `<div class="ac-hd"><span>00</span><span>${L("Club","Club")}</span></div><div class="ac-cr">${c.img?imgTag(c.img):crestSvg(c)}</div>
      ${albNm(c.n)}<div class="ac-tm"><span>${L("Escudo del club","Club crest")}</span>${rt}</div>`;
  }
  const hd=`<div class="ac-hd"><span>${String(c.no).padStart(2,"0")}</span><span class="hdlg">Formidable<i class="fball"></i></span></div>`;
  let mid="";
  if(c.kind==="game") mid=`<div class="ac-ic"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[c.ic]||""}</svg></div>`;
  else if(c.kind==="album") mid=`<div class="ac-ic ac-alb"><i></i><i></i><i></i></div>`;
  else if(c.kind==="logo") mid=`<div class="ac-logo"><b>Formidable<i class="fball"></i></b><span>fut</span></div>`;
  else if(c.kind==="balon") mid=`<div class="ac-ball"><i class="fball"></i></div>`;
  return `${hd}${mid}${albNm(c.n)}<div class="ac-tm"><span>${esc(c.sub||"")}</span>${rt}</div>`;
}
const ACK = '<div class="ac-b"><i class="fball"></i><b>Formidable<i class="fdot fball"></i></b><small>Álbum 25/26</small><i class="ac-gl"></i><i class="ac-rim"><b></b></i></div>';
function albCard(id, o={}){
  const c=ALB.cards[id]; if(!c) return "";
  return `<div class="ac r-${c.r} k-${c.kind}${o.cls?" "+o.cls:""}" data-id="${esc(id)}" style="--c1:${esc(c.c1)};--c2:${esc(c.c2)}"><div class="ac-in"><div class="ac-f">${albFace(c)}<i class="ac-fo"></i><i class="ac-fo2"></i><i class="ac-gl"></i><i class="ac-sd"></i><i class="ac-rim"><b></b></i></div>${o.back?ACK:""}</div></div>`;
}

/* ---------- inclinación al tacto (suave, con inercia y vaivén en reposo) ---------- */
const RM = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const LITE = () => document.documentElement.classList.contains("lite");
function albTilt(el, o={}){
  const max=o.max||14; let cur={x:.5,y:.5,o:0}, tgt={x:.5,y:.5,o:0}, raf=0, down=null, hover=false, t0=performance.now(), idle=!!o.idle&&!RM(), off=false;
  const last={};
  const set=(k,v)=>{ if(last[k]!==v){ last[k]=v; el.style.setProperty(k,v); } };
  const apply=()=>{ const nx=(cur.x-.5)*2, ny=(cur.y-.5)*2;
    set("--nx",nx.toFixed(3)); set("--ny",ny.toFixed(3));
    set("--ry",(nx*max).toFixed(1)+"deg"); set("--rx",(-ny*max).toFixed(1)+"deg");
    set("--a",(Math.atan2(ny,nx)*180/Math.PI+90).toFixed(0)+"deg"); set("--d",Math.min(1,Math.hypot(nx,ny)).toFixed(2));
    set("--o",cur.o.toFixed(2)); };
  const loop=now=>{
    if(off||!el.isConnected){ raf=0; return; }
    if(document.body.classList.contains("pkon")&&!el.closest(".pko")){ raf=0; setTimeout(kick,500); return; }
    if(idle&&!down&&!hover){ const t=(now-t0)/1000; tgt={x:.5+.2*Math.sin(t*.9), y:.5+.14*Math.cos(t*.7), o:.55}; }
    const k=down||hover?.22:idle?.06:.09; let mv=0;
    for(const p of ["x","y","o"]){ const d=tgt[p]-cur[p]; cur[p]+=d*k; mv+=Math.abs(d); }
    apply(); raf = (mv>.0015||(idle&&!down&&!hover)) ? requestAnimationFrame(loop) : 0; if(!raf){ cur={...tgt}; apply(); } };
  const kick=()=>{ if(!raf) raf=requestAnimationFrame(loop); };
  const pos=e=>{ const r=el.getBoundingClientRect(); return {x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)), y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)), w:r.width, h:r.height}; };
  const rest=()=>{ tgt={x:.5,y:.5,o:0}; kick(); };
  el.addEventListener("pointerdown", e=>{ if(e.button>0||off) return; const p=pos(e); down={x0:e.clientX, y0:e.clientY, t:Date.now(), p0:p, moved:false}; try{ el.setPointerCapture(e.pointerId); }catch(_){} tgt={x:p.x,y:p.y,o:1}; kick(); if(o.onDown) o.onDown(p,e); });
  el.addEventListener("pointermove", e=>{ if(off) return; const p=pos(e);
    if(down){ const dx=e.clientX-down.x0, dy=e.clientY-down.y0; if(Math.hypot(dx,dy)>7) down.moved=true; if(o.onDrag&&o.onDrag(p,dx,dy,down)===true) return; tgt={x:p.x,y:p.y,o:1}; kick(); }
    else if(e.pointerType==="mouse"){ hover=true; tgt={x:p.x,y:p.y,o:.9}; kick(); } });
  const up=e=>{ if(!down) return; const d=down; down=null; const dx=e.clientX-d.x0, dy=e.clientY-d.y0;
    if(o.onUp&&o.onUp(d,dx,dy)===true){ rest(); return; }
    if(!d.moved&&Date.now()-d.t<450){ if(o.onTap) o.onTap(); }
    else if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)&&o.onSwipe){ o.onSwipe(dx<0?-1:1); }
    if(e.pointerType==="mouse"&&e.type!=="pointercancel"){ const p=pos(e); tgt={x:p.x,y:p.y,o:.9}; kick(); } else rest(); };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("pointerleave", e=>{ if(e.pointerType==="mouse"&&!down){ hover=false; rest(); } });
  el.addEventListener("keydown", e=>{ if((e.key==="Enter"||e.key===" ")&&o.onTap){ e.preventDefault(); o.onTap(); } });
  kick();
  return {rest, stop:()=>{ off=true; }, idle:v=>{ idle=v&&!RM(); kick(); }};
}

/* ---------- control de cartas (v2): todo el movimiento lo calcula JS en un solo bucle.
   Sin transiciones CSS en el giro: nada se pisa, no hay saltos. ---------- */
const easeOut = t => 1-Math.pow(1-t,3);
function albCtl(el, o={}){
  const inn=el.querySelector(".ac-in"), red=RM();
  const S={flip:o.down?180:0, tx:0, ty:0, rz:0, sc:1, op:1, rx:0, ry:0, lx:.5, ly:.5, lo:0};
  const T={rx:0, ry:0, lx:.5, ly:.5, lo:0};           /* objetivos suavizados (inclinación y luz) */
  const tw={};                                          /* animaciones con duración: flip, tx, rz, sc, op */
  let raf=0, off=false, g=null, idle=!!o.idle&&!red, t0=performance.now(), lastSet={};
  el.classList.add("ctl");
  const set=(k,v)=>{ if(lastSet[k]!==v){ lastSet[k]=v; el.style.setProperty(k,v); } };
  const tween=(k,to,ms,ease=easeOut,cb)=>{ if(red) ms=Math.min(ms,1); tw[k]={from:S[k], to, t0:performance.now(), ms, ease, cb}; kick(); };
  
  const paint=(now)=>{
    inn.style.transform=`translate3d(${S.tx.toFixed(1)}px,${S.ty.toFixed(1)}px,0) rotateZ(${S.rz.toFixed(2)}deg) scale(${S.sc.toFixed(3)}) rotateX(${S.rx.toFixed(2)}deg) rotateY(${(S.flip+S.ry).toFixed(2)}deg)`;
    if(S.op!==1||lastSet.op!==1){ inn.style.opacity=S.op.toFixed(3); lastSet.op=S.op; }
    /* la luz solo mueve capas ya pintadas (transform/opacity), así que se actualiza en cada fotograma */
    const nx=(S.lx-.5)*2, ny=(S.ly-.5)*2;
    set("--nx",nx.toFixed(2)); set("--ny",ny.toFixed(2)); set("--o",S.lo.toFixed(2));
    set("--a",(Math.atan2(ny,nx)*180/Math.PI+90).toFixed(0)+"deg"); set("--d",Math.min(1,Math.hypot(nx,ny)).toFixed(2)); };
  const loop=now=>{
    raf=0; if(off||!el.isConnected) return;
    let busy=false;
    for(const k in tw){ const a=tw[k], p=Math.min(1,(now-a.t0)/a.ms); S[k]=a.from+(a.to-a.from)*a.ease(p); if(p>=1){ delete tw[k]; if(a.cb) a.cb(); } else busy=true; }
    if(idle&&!g){ const t=(now-t0)/1000; T.lx=.5+.28*Math.sin(t*.8); T.ly=.5+.2*Math.cos(t*.62); T.lo=.55; T.ry=Math.sin(t*.8)*4; T.rx=-Math.cos(t*.62)*3; }
    const k=g?.35:.1;
    for(const p of ["rx","ry","lx","ly","lo"]){ const d=T[p]-S[p]; if(Math.abs(d)>.0005){ S[p]+=d*k; busy=true; } else S[p]=T[p]; }
    paint(now);
    if(busy||(idle&&!g)) raf=requestAnimationFrame(loop); else paint(); };
  const kick=()=>{ if(!raf&&!off) raf=requestAnimationFrame(loop); };
  const rest=()=>{ T.rx=0; T.ry=0; T.lx=.5; T.ly=.5; T.lo=0; kick(); };
  /* posición relativa a un rectángulo fijo (el de la carta en reposo), nunca al de la carta girada */
  const rel=e=>({x:Math.min(1,Math.max(0,(e.clientX-g.r.left)/g.r.width)), y:Math.min(1,Math.max(0,(e.clientY-g.r.top)/g.r.height))});
  const tiltTo=p=>{ const m=o.max||10; T.ry=(p.x-.5)*2*m; T.rx=-(p.y-.5)*2*m; T.lx=p.x; T.ly=p.y; T.lo=1; kick(); };
  el.addEventListener("pointerdown", e=>{
    if(off||e.button>0||(o.locked&&o.locked())) return;
    const r=el.getBoundingClientRect();
    g={x0:e.clientX, y0:e.clientY, t:performance.now(), r, w:r.width, axis:null, hist:[[performance.now(),e.clientX]]};
    try{ el.setPointerCapture(e.pointerId); }catch(_){}
    tiltTo(rel(e)); });
  el.addEventListener("pointermove", e=>{
    if(!g||off) return; const dx=e.clientX-g.x0, dy=e.clientY-g.y0;
    g.hist.push([performance.now(),e.clientX]); if(g.hist.length>6) g.hist.shift();
    if(!g.axis&&Math.hypot(dx,dy)>8) g.axis=Math.abs(dx)>Math.abs(dy)*1.15?"x":"y";
    if(g.axis==="x"&&o.canFlip&&o.canFlip()){            /* girar arrastrando */
      g.mode="flip"; delete tw.flip; const pr=Math.min(1,Math.abs(dx)/(g.w*.8));
      S.flip = dx<0 ? 180-pr*180 : 180+pr*180; T.rx=0; T.ry=0; T.lo=.6+pr*.4; T.lx=.5-Math.sign(dx)*pr*.4; kick(); return; }
    if(g.axis==="x"&&o.canSwipe&&o.canSwipe()){          /* arrastrar para pasar */
      g.mode="swipe"; delete tw.tx; delete tw.rz; S.tx=dx; S.rz=dx/g.w*9; T.rx=0; T.ry=0; kick(); return; }
    tiltTo(rel(e)); });
  const up=e=>{
    if(!g) return; const d=g; g=null; const dx=e.clientX-d.x0, dy=e.clientY-d.y0, dt=performance.now()-d.t;
    const h=d.hist, vx=h.length>1?(h[h.length-1][1]-h[0][1])/Math.max(1,h[h.length-1][0]-h[0][0]):0; /* px/ms */
    rest();
    if(e.type==="pointercancel"){ if(d.mode==="flip") flipTo(180); if(d.mode==="swipe") back(); return; }
    if(d.mode==="flip"){ const pr=Math.abs(S.flip-180)/180, fling=Math.abs(vx)>.5&&Math.sign(vx)===Math.sign(dx);
      if(pr>.35||fling){ const to=S.flip<180?0:360; if(o.onReveal) o.onReveal(); flipTo(to); } else flipTo(180); return; }
    if(d.mode==="swipe"){ if(Math.abs(dx)>d.w*.28||(Math.abs(vx)>.6&&Math.sign(vx)===Math.sign(dx))) { if(o.onSwipe) o.onSwipe(dx<0?-1:1); else back(); } else back(); return; }
    if(Math.hypot(dx,dy)<10&&dt<500){ if(o.onTap) o.onTap(); return; }
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)&&o.onSwipe) o.onSwipe(dx<0?-1:1); };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("pointerleave", e=>{ if(e.pointerType==="mouse"&&!g) rest(); });
  el.addEventListener("pointermove", e=>{ if(!g&&e.pointerType==="mouse"&&!off){ const r=el.getBoundingClientRect(); const m=o.max||10; T.ry=((e.clientX-r.left)/r.width-.5)*2*m*.6; T.rx=-((e.clientY-r.top)/r.height-.5)*2*m*.6; T.lx=(e.clientX-r.left)/r.width; T.ly=(e.clientY-r.top)/r.height; T.lo=.9; kick(); } });
  el.addEventListener("keydown", e=>{ if((e.key==="Enter"||e.key===" ")&&o.onTap){ e.preventDefault(); o.onTap(); } });
  const flipTo=(to,ms)=>{ const dist=Math.abs(to-S.flip); tween("flip", to, ms||Math.max(260, dist/180*560), easeOut, ()=>{ if(S.flip>=359.9){ S.flip=0; paint(); } }); };
  const back=()=>{ tween("tx",0,320); tween("rz",0,320); };
  const fly=(dir,cb)=>{ const w=el.getBoundingClientRect().width; tween("tx", dir*w*1.35, 340, t=>t*t*(3-2*t)); tween("rz", dir*16, 340); tween("op", 0, 340, t=>t, cb); };
  const charge=cb=>{ if(red) return cb(); const t1=performance.now(); delete tw.sc;
    const sh=now=>{ const p=(now-t1)/600; if(off) return; if(p>=1){ S.rz=0; tween("sc",1,180); cb(); return; } S.rz=Math.sin(p*40)*(1.2+p*1.8); S.sc=1+p*.08; kick(); requestAnimationFrame(sh); };
    requestAnimationFrame(sh); };
  paint(); kick();
  return {flipTo, fly, back, charge, rest, get flip(){ return S.flip; }, idle:v=>{ idle=v&&!red; if(!idle) rest(); kick(); }, stop:()=>{ off=true; }};
}

/* ---------- sobre ---------- */
/* ---------- sobre 3D ---------- */
/* ---------- balón (sustituye al sobre) ---------- */
const BALL_SKIN = () => `<div class="bl-mv"><i class="bl-tex"></i>
  <svg class="bl-band" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="blbg" x1="0" x2="1"><stop offset="0" stop-color="#030304"/><stop offset=".5" stop-color="#1c1d21"/><stop offset="1" stop-color="#030304"/></linearGradient></defs>
  <path d="M-20 41 Q50 49 120 41 L120 59 Q50 67 -20 59 Z" fill="url(#blbg)"/><path d="M-20 41 Q50 49 120 41" fill="none" stroke="#e2a704" stroke-width=".9" opacity=".85"/><path d="M-20 59 Q50 67 120 59" fill="none" stroke="#e2a704" stroke-width=".9" opacity=".85"/>
  <path id="blmid" d="M6 56.9 Q50 60.1 94 56.9" fill="none"/><text font-family="Anton,Impact,sans-serif" font-size="11.2" fill="#fff" letter-spacing=".2"><textPath href="#blmid" startOffset="15.98">FORMIDABLE</textPath></text><circle cx="76.88" cy="56.78" r="1.12" fill="#e2a704"/></svg></div>
  <i class="bl-shade"></i><i class="bl-spec"></i><i class="bl-rim"></i>`;
const packHtml = (cls="") => `<div class="pk bl ${cls}" tabindex="0" role="button" aria-label="${L("Abrir balón","Open ball")}"><div class="pk-in"><i class="bl-core"></i><div class="bl-h bl-top"><div class="bl-sk">${BALL_SKIN()}</div></div><div class="bl-h bl-bot"><div class="bl-sk">${BALL_SKIN()}</div></div><i class="bl-seam"></i></div><i class="bl-shadow"></i></div>`;

function albSparks(host, r){
  if(RM()||LITE()) return; const n={god:26,leyenda:20,oro:18,ultra:16,ent:14}[r]||10, f=document.createDocumentFragment();
  for(let k=0;k<n;k++){ const s=document.createElement("i"), a=Math.random()*Math.PI*2, d=120+Math.random()*190;
    s.className="sp sp-"+r; s.style.setProperty("--dx",(Math.cos(a)*d).toFixed(0)+"px"); s.style.setProperty("--dy",(Math.sin(a)*d).toFixed(0)+"px");
    s.style.setProperty("--s",(.5+Math.random()*1.1).toFixed(2)); s.style.animationDelay=(Math.random()*120)+"ms"; f.appendChild(s); }
  host.appendChild(f); setTimeout(()=>host.querySelectorAll(".sp").forEach(x=>x.remove()), 1600);
}
/* destello al abrir: color, tamaño y duración según la mejor carta */
function albBloom(o, top){
  o.querySelectorAll(".pko-bloom").forEach(x=>x.remove());
  const b=document.createElement("div"); b.className="pko-bloom bm-"+top;
  b.innerHTML='<i class="bm-wash"></i><i class="bm-glow"></i><i class="bm-rays"></i><i class="bm-core"></i><i class="bm-ring"></i><i class="bm-ring r2"></i><i class="bm-ring r3"></i>';
  o.appendChild(b); void b.offsetWidth; b.classList.add("go");
  setTimeout(()=>b.remove(), top==="god"?4200:3000);
}
function cutSparks(host, x, y, n, dir){
  if(RM()) return; const f=document.createDocumentFragment(), made=[];
  for(let k=0;k<n;k++){ const s=document.createElement("i"); s.className="cs";
    s.style.left=x+"px"; s.style.top=y+"px";
    s.style.setProperty("--vx",((Math.random()*60+10)*(dir||((Math.random()<.5)?-1:1))).toFixed(0)+"px");
    s.style.setProperty("--vy",(-(Math.random()*50+20)).toFixed(0)+"px"); f.appendChild(s); made.push(s); }
  host.appendChild(f); setTimeout(()=>made.forEach(s=>s.remove()), 900);
}

function albOpen(){
  const s0=albS(); if(albN(s0)<=0||!ALB) return;
  const src=document.querySelector(".alpk .pk"), sr=src&&src.getBoundingClientRect();
  document.body.classList.add("pkon");
  const o=document.createElement("div"); o.id="pko"; o.className="pko pko4";
  o.innerHTML=`<i class="pko-tint"></i><button class="pko-x" aria-label="${L("Cerrar","Close")}">✕</button><div class="pko-st"><i class="pko-rays"></i><div class="pko-burst"></div><div class="stk"></div>${packHtml("intro")}<div class="pko-fx"></div></div><p class="pko-cap">${L("Desliza por la franja para abrirlo","Swipe along the band to open it")}</p><div class="pko-ct"></div><i class="pko-flash"></i>`;
  document.body.appendChild(o);
  const close=()=>{ o.classList.add("out"); document.body.classList.remove("pkon"); setTimeout(()=>{ o.remove(); if(location.hash.slice(1)==="album") albumPage(); else route(); },260); };
  o.querySelector(".pko-x").onclick=close;
  const pk=o.querySelector(".pk"), cap=o.querySelector(".pko-cap"), stk=o.querySelector(".stk"), fx=o.querySelector(".pko-fx"), st=o.querySelector(".pko-st");
  let t=0, slicing=false, done=false, lastTick=0, dir=0, lastSp=0;
  const setT=v=>{ t=v; pk.style.setProperty("--t",v.toFixed(3)); const tick=Math.floor(v*14); if(tick>lastTick){ hap(4); lastTick=tick; } };
  const finish=()=>{ if(done) return; done=true; stat("sobre-abierto"); setT(1); tilt.stop(); pk.classList.remove("slicing","press"); hap([24,30,50]);
    const ids=albRoll(), s=albS(); if(!albIlim()) s.packs=Math.max(0,s.packs-1);
    const isNew=ids.map(id=>{ const n=!s.own[id]; s.own[id]=(s.own[id]||0)+1; if(n) s.neu[id]=1; return n; });
    ids.rx=albRollRx(s, ids.god); albSave(s);
    stk.innerHTML=ids.map((id,i)=>albCard(id,{back:true, cls:"flip"+(isNew[i]?" nw":"")})).join("");
    [...stk.children].forEach((el,k)=>{ el.style.setProperty("--k",k); el.style.zIndex=10-k; });
    ["--rx","--ry"].forEach(k=>pk.style.setProperty(k,"0deg")); ["--nx","--ny"].forEach(k=>pk.style.setProperty(k,"0"));
    cap.innerHTML="";
    const top=ids.reduce((m,id)=>RAR[ALB.cards[id].r].o>RAR[m].o?ALB.cards[id].r:m,"base"); o.dataset.top=top;
    if(ids.god){ o.classList.add("god"); s.gods=(s.gods||0)+1; albSave(s); }
    pk.classList.add("crack");
    /* aviso: del balón sale volando un globo de chat (plata u oro) y se queda junto al contador */
    if(ids.rx!=null){ const h=document.createElement("div"); h.className="rxfly "+RXG[RX[ids.rx].g]; h.innerHTML=`<i>${CHAT_IC}</i><i>${CHAT_IC}</i><i>${CHAT_IC}</i>`; st.appendChild(h); setTimeout(()=>h.remove(), 2600); setTimeout(()=>hap([8,60,8]),500); }
    setTimeout(()=>{ albBloom(o, ids.god?"god":top); if(RAR[top].o>=1) albSparks(fx, ids.god?"god":top); if(ids.god) setTimeout(()=>albSparks(fx,"leyenda"),500); if(ids.god||BIG(top)) hap(ids.god?[50,40,70,40,90,40,120]:top==="leyenda"?[40,40,60,40,90]:[30,40,60]); }, 70);
    setTimeout(()=>{ pk.classList.add("pop"); o.classList.add("popped"); }, 70);
    setTimeout(()=>{ o.classList.add("staged"); }, ids.god?1200:190);
    setTimeout(()=>{ pk.remove(); albReveal(o, ids, isNew, close); }, ids.god?2200:1300);
  };
  const tilt=albTilt(pk, {max:0, idle:true,
    onDown:(p)=>{ if(done) return; slicing = p.y>.3&&p.y<.7; dir=0; pk.classList.add("press"); hap(6); if(slicing) pk.classList.add("slicing"); },
    onDrag:(p,dx)=>{ if(!slicing||done) return false;
      if(!dir&&Math.abs(dx)>6){ dir=dx<0?-1:1; pk.dataset.dir=dir; }
      if(dir){ setT(Math.max(t, Math.min(1, dx*dir/(p.w*.75))));
        const now=performance.now(); if(now-lastSp>50){ lastSp=now; const r=st.getBoundingClientRect(), pr=pk.getBoundingClientRect(); const cx=dir>0?pr.left+pr.width*t:pr.right-pr.width*t; cutSparks(fx, cx-r.left, pr.top-r.top+pr.height/2, 3, -dir); }
        if(t>=1) finish(); }
      return false; },
    onUp:()=>{ pk.classList.remove("press"); if(done) return true; pk.classList.remove("slicing"); if(slicing&&t>.6){ finish(); return true; }
      if(slicing&&t>0){ pk.classList.add("snap"); setT(0); lastTick=0; setTimeout(()=>pk.classList.remove("snap"),400); } slicing=false; return false; },
    onTap:()=>{ if(done) return; pk.classList.remove("nudge"); void pk.offsetWidth; pk.classList.add("nudge"); hap(8); cap.classList.add("hl"); setTimeout(()=>cap.classList.remove("hl"),700); }
  });
  pk.addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); finish(); } });
  if(sr&&sr.width&&!RM()){ const r=pk.getBoundingClientRect(), sc=sr.width/r.width;
    pk.style.transition="none"; pk.style.transform=`translate(${(sr.left+sr.width/2)-(r.left+r.width/2)}px,${(sr.top+sr.height/2)-(r.top+r.height/2)}px) scale(${sc})`;
    o.classList.add("fromtab"); src.style.visibility="hidden";
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ pk.style.transition="transform .8s cubic-bezier(.2,.9,.25,1.04)"; pk.style.transform=""; }));
    setTimeout(()=>{ pk.style.transition=""; pk.classList.remove("intro"); }, 850);
  } else { setTimeout(()=>pk.classList.remove("intro"), 900); }
}

function albReveal(o, ids, isNew, close){
  const stk=o.querySelector(".stk"), ct=o.querySelector(".pko-ct"), cap=o.querySelector(".pko-cap"), burst=o.querySelector(".pko-burst"), fx=o.querySelector(".pko-fx");
  const els=[...stk.children], shown=els.map(()=>false), ctl=[]; let i=0, busy=false;
  const label=k=>{ const c=ALB.cards[ids[k]]; cap.innerHTML=`<b>${esc(c.n)}</b><span class="rt-${c.r}">${rarName(c.r)}${isNew[k]?` · ${L("¡Nueva!","New!")}`:` · ×${albS().own[ids[k]]}`}</span>`; };
  const setMood=r=>{ o.dataset.r=r||""; };
  const hold=ms=>{ busy=true; setTimeout(()=>{ busy=false; }, ms); };
  const prime=()=>{ els.forEach((el,k)=>el.classList.toggle("topc",k===i)); const el=els[i]; if(!el) return; const r=ALB.cards[ids[i]].r;
    el.classList.add("pre-"+r); ct.innerHTML=`${i+1}/${ids.length}${ids.rx!=null?`<span class="rxd ${RXG[RX[ids.rx].g]}" aria-label="${L("Trae una reacción","Includes a reaction")}">+${CHAT_IC}</span>`:""}`; setMood("");
    cap.innerHTML=`<span class="dim">${BIG(r)?L("Algo brilla… toca o desliza para descubrirla","Something's shining… tap or swipe to reveal"):L("Toca o desliza para darle la vuelta","Tap or swipe to flip it")}</span>`; };
  /* efectos de revelar (el giro lo hace el control) */
  const fxOn=k=>{ const el=els[k], r=ALB.cards[ids[k]].r;
    el.classList.add("shown"); el.classList.remove("pre-"+r);
    hap(r==="leyenda"?[30,50,30,50,60]:r==="oro"?[26,44,30,44]:r==="ultra"?[24,40,30]:r==="ent"?[18,34,18]:r==="base"?8:14);
    setTimeout(()=>{ if(!o.isConnected) return; if(i===k) label(k);
      if(RAR[r].o>=1){ burst.className="pko-burst b-"+r; void burst.offsetWidth; burst.classList.add("go"); }
      if(BIG(r)){ setMood(r); albSparks(fx, r); }
      ctl[k].idle(!LITE()); }, 300); };
  const reveal=byDrag=>{ const k=i; if(shown[k]||busy) return; shown[k]=true;
    if(byDrag){ fxOn(k); hold(260); return; }
    busy=true; const go=()=>{ ctl[k].flipTo(0); fxOn(k); hold(320); };
    if(BIG(ALB.cards[ids[k]].r)) ctl[k].charge(go); else go(); };
  const next=dir=>{ if(busy) return; const k=i, el=els[k]; busy=true; hap(5);
    ctl[k].fly(dir,()=>{ ctl[k].stop(); el.remove(); }); i++; setMood("");
    setTimeout(()=>{ busy=false; if(i>=els.length){ const end=()=>albSummary(o, ids, isNew, close); return ids.rx!=null?albRxStage(o, ids.rx, end):end(); } prime(); }, 170); };
  els.forEach((el,k)=>{ ctl[k]=albCtl(el,{down:true, max:9,
    locked:()=>k!==i,
    canFlip:()=>k===i&&!shown[k]&&!busy,
    canSwipe:()=>k===i&&shown[k]&&!busy,
    onReveal:()=>reveal(true),
    onTap:()=>{ if(k!==i||busy) return; if(shown[k]) next(-1); else reveal(false); },
    onSwipe:d=>{ if(k===i&&shown[k]&&!busy) next(d); else ctl[k].back(); } }); });
  /* tocar fuera de la carta: revela, o pasa a la siguiente si ya está revelada */
  o.addEventListener("click", e=>{ if(o.classList.contains("sum")||e.target.closest(".ac,button,a,.pko-bt")) return;
    if(!els[i]||busy) return; if(shown[i]) next(-1); else reveal(false); });
  prime();
}

/* la reacción en grande, tras la última carta: globo «escribiendo…» que se descubre al tocar (o solo) */
const rxFs = k => { const t=rxTxt(k), len=[...t].length; return /[a-zà-ÿ0-9]/i.test(t)?Math.max(30,Math.min(56,Math.round(430/len))):len>1?64:104; };
/* silueta única del bocadillo (globo + pico) a la medida del texto: fondo y borde detrás, brillo recortado a la misma forma por delante */
let rxShN=0;
function rxShape(el, shine){
  el.querySelectorAll(".rxs-b,.rxs-f").forEach(x=>x.remove());
  const w=el.offsetWidth, h=el.offsetHeight, r=Math.min(34,h/2), id="rxs"+(++rxShN);
  const d=`M${r} 0H${w-r}A${r} ${r} 0 0 1 ${w} ${r}V${h-r}A${r} ${r} 0 0 1 ${w-r} ${h}H${r+32}Q${r+18} ${h+14} ${r-6} ${h+18}Q${r+6} ${h+9} ${r+5} ${h}H${r}A${r} ${r} 0 0 1 0 ${h-r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  const svg=(cls,inner)=>`<svg class="${cls}" width="${w}" height="${h+20}" viewBox="0 0 ${w} ${h+20}" aria-hidden="true">${inner}</svg>`;
  el.insertAdjacentHTML("afterbegin", svg("rxs-b",`<path d="${d}"/>`));
  if(shine) el.insertAdjacentHTML("beforeend", svg("rxs-f",`<defs><clipPath id="${id}"><path d="${d}"/></clipPath><linearGradient id="${id}g"><stop offset="0" stop-color="#fffae1" stop-opacity="0"/><stop offset=".5" stop-color="#fffae1" stop-opacity=".55"/><stop offset="1" stop-color="#fffae1" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${id})"><g class="sw" style="--w:${w+110}px"><path d="M-90 ${h+20}L-50 0H10L-30 ${h+20}Z" fill="url(#${id}g)"/></g></g>`));
}
function albRxStage(o, k, done){
  const g=RXG[RX[k].g], st=o.querySelector(".pko-st"), cap=o.querySelector(".pko-cap"), fx=o.querySelector(".pko-fx");
  const el=document.createElement("div"); el.className="rxbig "+g; el.innerHTML='<span class="dots"><i></i><i></i><i></i></span>'; st.insertBefore(el, fx); rxShape(el);
  o.querySelector(".pko-ct").innerHTML=`<span class="rxd ${g}">+1 ${CHAT_IC}</span>`; o.dataset.r="";
  cap.innerHTML=`<span class="dim">${L("Alguien está escribiendo…","Someone is typing…")}</span>`; hap([6,120,6,120,6]);
  let open=false, end=false, t0=0;
  const show=()=>{ if(open||!o.isConnected) return; open=true; t0=Date.now(); el.style.setProperty("--fs", rxFs(k)+"px");
    el.classList.add("open"); el.innerHTML=`<span class="tx">${rxHtml(k)}</span>`; rxShape(el, true); o.dataset.r=g==="gold"?"oro":"escudo"; albSparks(fx, g==="gold"?"oro":"escudo"); hap(g==="gold"?[26,44,30,44]:[18,34,18]);
    cap.innerHTML=`<b>${L("¡Reacción nueva!","New reaction!")}</b><span class="rx-${g}">${g==="gold"?L("Oro","Gold"):L("Plata","Silver")} · ${L("para el chat online","for the online chat")}</span>`; };
  const auto=setTimeout(show, 1500);
  const tap=e=>{ if(e.target.closest("button,a")) return; if(!open) return show(); if(end||Date.now()-t0<450) return; end=true; clearTimeout(auto); o.removeEventListener("click",tap); el.classList.add("bye"); setTimeout(done, 200); };
  setTimeout(()=>o.addEventListener("click", tap), 60);
}
function albSummary(o, ids, isNew, close){
  const s=albS(); o.dataset.r=""; o.classList.add("sum");
  o.querySelector(".pko-st").innerHTML=`<div class="pko-sum">${ids.map((id,k)=>`<div class="sumc" style="--k:${k}">${albCard(id,{cls:"sm"})}${isNew[k]?`<em class="tg nw">${L("Nueva","New")}</em>`:`<em class="tg">×${s.own[id]}</em>`}</div>`).join("")}</div>`;
  o.querySelector(".pko-ct").textContent="";
  const nNew=isNew.filter(Boolean).length;
  o.querySelector(".pko-cap").innerHTML=`<b>${nNew?L(`${nNew} ${nNew>1?"cartas nuevas":"carta nueva"}`,`${nNew} new card${nNew>1?"s":""}`):L("Todas repetidas","All duplicates")}</b><span class="dim">${albOwned(s)}/${ALB.ids.length} ${L("en tu álbum","in your album")}</span>`;
  if(ids.rx!=null){ const w=document.createElement("div"); w.className="rxwin"; w.innerHTML=`<small>${L("¡Y una reacción nueva para el chat!","Plus a new chat reaction!")}</small>${rxChip(ids.rx)}`; o.appendChild(w); setTimeout(()=>hap([20,40,30]),900); }
  const bt=document.createElement("div"); bt.className="pko-bt";
  const fin=albFull(s)&&!store.get("finOK",false);
  bt.innerHTML=fin?`<button class="btn finb" id="pkfin">${L("¡Álbum completo!","Album complete!")} ${ARRW}</button>`:`${albN(s)>0?`<button class="btn" id="pkmore">${L("Abrir otro","Open another")} <span>${albIlim()?"∞":albN(s)}</span></button>`:""}<button class="btn ghost" id="pkdone">${L("Ver álbum","See album")}</button>`;
  o.appendChild(bt);
  if(fin) bt.querySelector("#pkfin").onclick=()=>{ ATAB="album"; o.classList.add("out"); setTimeout(()=>{ o.remove(); albFinale(); },240); };
  else bt.querySelector("#pkdone").onclick=()=>{ ATAB="album"; close(); };
  const m=bt.querySelector("#pkmore"); if(m) m.onclick=()=>{ o.remove(); document.body.classList.remove("pkon"); albOpen(); };
  /* ampliar una carta del resumen */
  o.querySelectorAll(".sumc").forEach((sc,k)=>{ sc.setAttribute("role","button"); sc.tabIndex=0; sc.setAttribute("aria-label",ALB.cards[ids[k]].n);
    const zoom=()=>{ const z=document.createElement("div"); z.className="sumz"; z.innerHTML=`<div class="sumz-c">${albCard(ids[k],{cls:"big"})}</div><p class="sumz-tx"><b>${esc(ALB.cards[ids[k]].n)}</b><span class="rt-${ALB.cards[ids[k]].r}">${rarName(ALB.cards[ids[k]].r)}</span></p>`;
      o.appendChild(z); hap(6); const el=z.querySelector(".ac"); let t;
      const shut=()=>{ if(z.classList.contains("out")) return; z.classList.add("out"); if(t) t.stop(); setTimeout(()=>z.remove(),220); };
      t=albCtl(el,{max:14, idle:true, onTap:shut, onSwipe:shut}); z.addEventListener("click",e=>{ if(!e.target.closest(".ac")) shut(); }); };
    sc.addEventListener("click", zoom); sc.addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); zoom(); } }); });
}

/* ---------- visor de carta ---------- */
function albView(id, only){
  const list=only||ALB.ids.filter(x=>albS().own[x]>0); let i=list.indexOf(id); if(i<0) return;
  const o=document.createElement("div"); o.id="alv"; o.className="pko alv";
  document.body.appendChild(o); document.body.classList.add("pkon");
  const close=()=>{ o.classList.add("out"); document.body.classList.remove("pkon"); setTimeout(()=>{ o.remove(); if(location.hash.slice(1)==="album") albumPage(); },220); };
  let first=true;
  const draw=()=>{ const cid=list[i], c=ALB.cards[cid], s=albS(); if(s.neu[cid]){ delete s.neu[cid]; albSave(s); }
    const sec=ALB.secs.find(x=>x.id===c.sec);
    o.innerHTML=`<button class="pko-x" aria-label="${L("Cerrar","Close")}">✕</button>
      <div class="pko-st">${albCard(cid,{back:true, cls:"big"})}</div>
      <div class="alv-tx"><b>${esc(c.n)}</b><span><em class="rt-${c.r}">${rarName(c.r)}</em> · ${esc(sec?sec.n:"")} · ${String(c.no).padStart(2,"0")}${s.own[cid]>1?` · ${L("Tienes","You have")} ×${s.own[cid]}`:""}</span><small>${L("Toca para darle la vuelta","Tap to flip it")}</small></div>
      <div class="alv-nav"><button class="btn ghost" id="avp" aria-label="${L("Anterior","Previous")}" ${i?"":"disabled"}>←</button><span>${i+1}/${list.length}</span><button class="btn ghost avf${albFavs(s).includes(cid)?" on":""}" id="avf" aria-label="${L("Favorita","Favourite")}">★</button><button class="btn ghost" id="avn" aria-label="${L("Siguiente","Next")}" ${i<list.length-1?"":"disabled"}>→</button></div>`;
    o.querySelector(".pko-x").onclick=close;
    const el=o.querySelector(".ac"); el.tabIndex=0;
    el.classList.remove("flip"); const cc=albCtl(el,{max:14, idle:true, onTap:()=>{ cc.flipTo(cc.flip<90?180:360); hap(6); }, onSwipe:d=>{ const j=i-d; if(j>=0&&j<list.length){ i=j; draw(); } }}); first=false;
    o.querySelector("#avp").onclick=()=>{ if(i>0){ i--; draw(); } };
    o.querySelector("#avn").onclick=()=>{ if(i<list.length-1){ i++; draw(); } };
    o.querySelector("#avf").onclick=()=>{ const on=!albFavs(albS()).includes(cid); if(albFavSet(cid,on)){ hap(10); onlToast(on?L("Añadida a favoritas","Added to favourites"):L("Quitada de favoritas","Removed from favourites")); draw(); } };
  };
  draw();
}

/* ---------- intercambio diario por código ---------- */
const TR_PRE="FFUT-C1.";
const b64e = o => { const u=new TextEncoder().encode(JSON.stringify(o)); let b=""; u.forEach(c=>b+=String.fromCharCode(c)); return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); };
const b64d = t => { let b=t.replace(/-/g,"+").replace(/_/g,"/"); while(b.length%4) b+="="; const bin=atob(b), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return JSON.parse(new TextDecoder().decode(u)); };
const trSum = s => { let h=7; for(const c of s) h=(h*33+c.charCodeAt(0))%9973; return h.toString(36); };
const trMake = o => { const body=b64e(o); return TR_PRE+body+"."+trSum(body); };
/* saca el código de cualquier texto: el mensaje entero de WhatsApp, el enlace o el código suelto */
function trRead(t){ t=String(t||"");
  for(const x of [t, t.replace(/\s+/g,"")]) for(const m of x.matchAll(/FFUT-C1\.([A-Za-z0-9_-]{8,})\.([a-z0-9]{1,3})/g)) for(let n=m[2].length;n>0;n--){
    if(trSum(m[1])!==m[2].slice(0,n)) continue;
    try{ const o=b64d(m[1]); if(o&&/^[or]$/.test(o.k)&&typeof o.n==="string"&&ALB.cards[o.c]) return o; }catch(e){} }
  return null; }
const trLink = code => location.origin+location.pathname+"?cambio="+code+"#album";
/* código recibido (pegado o por enlace): oferta, respuesta, o la oferta de un amigo cuando tú también tienes una pendiente */
function trIn(text, re){
  const s=albS(), p=s.trade.pend, o=trRead(text), say=(a,b)=>onlToast(L(a,b)), nm=c=>esc(ALB.cards[c].n);
  if(!o) return say("No encuentro ningún código. Pega el mensaje entero de tu amigo","No code found. Paste your friend's whole message");
  const get=(c,s2)=>{ const nw=!s2.own[c]; s2.own[c]=(s2.own[c]||0)+1; if(nw) s2.neu[c]=1; };
  const used=(s2,n)=>{ s2.redeem.push(n); if(s2.redeem.length>50) s2.redeem=s2.redeem.slice(-50); };
  if(p){
    if(o.n===p.n&&o.k==="o") return say("Ese es tu código: envíaselo a tu amigo y pega el suyo","That's your own code: send it to your friend and paste theirs");
    if(o.k==="r"){ if(o.n!==p.n) return say("Esa respuesta es de otro intercambio","That reply belongs to another swap");
      const s2=albS(); get(o.c,s2); delete s2.trade.pend; used(s2,p.n); albSave(s2); hap([12,30,12]); onlToast(`${L("Recibido","Received")}: ${nm(o.c)}`); return re(); }
    if(s.redeem.includes(o.n)) return say("Ese código ya se usó en este dispositivo","That code was already used on this device");
    /* los dos habéis creado oferta: se cruzan, y cada uno recibe la del otro al pegar su código */
    return askSheet(L(`Tu amigo también te ofrece una carta. Das ${nm(p.c)} y recibes ${nm(o.c)}.`,`Your friend is offering you a card too. You give ${nm(p.c)} and get ${nm(o.c)}.`), L("Cambiar","Swap"), ()=>{
      const s2=albS(), q=s2.trade.pend; if(!q||s2.redeem.includes(o.n)) return re();
      get(o.c,s2); used(s2,o.n); used(s2,q.n); s2.trade={day:s2.trade.day, last:q.code}; albSave(s2); hap([12,30,12]); onlToast(`${L("Recibido","Received")}: ${nm(o.c)}`); re(); });
  }
  if(o.k==="r") return say("Es una respuesta, pero no tienes ninguna oferta pendiente","That's a reply, but you have no pending offer");
  if(trUsed(s)) return say("Ya has hecho tu intercambio de hoy","You've already swapped today");
  if(s.redeem.includes(o.n)) return say("Ese código ya se usó en este dispositivo","That code was already used on this device");
  ALB_TR.offer=o; ALB_TR.sel=null; re();
}
const trUsed = s => s.trade.day===albDay();
async function albShare(code, title){
  const txt=`${title}\n${L("Abre el enlace o pégalo en Intercambio:","Open the link or paste it in Swap:")}\n${trLink(code)}`;
  if(navigator.share){ try{ await navigator.share({text:txt}); return true; }catch(e){ if(e&&e.name==="AbortError") return false; } }
  try{ await navigator.clipboard.writeText(txt); onlToast(L("Mensaje copiado","Message copied")); return true; }catch(e){ onlToast(L("No se pudo copiar","Couldn't copy")); return false; }
}

/* ---------- favoritas (solo escaparate) ---------- */
const albFavs = s => { const f=Array.isArray(s.fav)?s.fav.slice(0,3):[]; while(f.length<3) f.push(null); return f.map(id=>id&&ALB.cards[id]&&s.own[id]>0?id:null); };
function albFavRow(s){
  if(!albOwned(s)) return "";
  const f=albFavs(s);
  return `<section class="alfav"><div class="alfav-h"><b>${L("Mis favoritas","My favourites")}</b><small>${L("Tu escaparate","Your showcase")}</small></div><div class="alfav-g">${f.map((id,k)=>id
    ?`<button class="alfav-c" data-favv="${esc(id)}" aria-label="${esc(ALB.cards[id].n)}">${albCard(id,{cls:"sm"})}</button>`
    :`<button class="alfav-e" data-favp="${k}"><span>+</span><small>${L("Elegir","Choose")}</small></button>`).join("")}</div>${rxFavRow()}</section>`;
}
function albFavSet(id, on){
  const s=albS(), f=albFavs(s);
  if(on){ if(f.includes(id)) return true; const k=f.indexOf(null); if(k<0){ onlToast(L("Ya tienes 3 favoritas: quita una primero","You already have 3 favourites: remove one first")); return false; } f[k]=id; }
  else { const k=f.indexOf(id); if(k>=0) f[k]=null; }
  s.fav=f; albSave(s); return true;
}
function albPick(slot){
  const s=albS(), f=albFavs(s), list=ALB.ids.filter(id=>s.own[id]>0&&!f.includes(id));
  const o=document.createElement("div"); o.className="alpick"; document.body.classList.add("pkon");
  o.innerHTML=`<div class="alpick-bg"></div><div class="alpick-s"><div class="alpick-h"><b>${L("Elige una favorita","Pick a favourite")}</b><button class="pko-x" aria-label="${L("Cerrar","Close")}">✕</button></div><div class="algrid">${list.map(id=>`<button class="alown" data-pick="${esc(id)}" aria-label="${esc(ALB.cards[id].n)}">${lzCard(id)}</button>`).join("")}</div></div>`;
  document.body.appendChild(o); albLazy(o, o.querySelector(".alpick-s"));
  const close=()=>{ o.remove(); document.body.classList.remove("pkon"); };
  o.querySelector(".alpick-bg").onclick=close; o.querySelector(".pko-x").onclick=close;
  o.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{ const s2=albS(), f2=albFavs(s2); f2[slot]=b.dataset.pick; s2.fav=f2; albSave(s2); hap(10); close(); albumPage(); });
}

/* cuadrículas de cartas: solo existen las que se ven (y un poco más arriba y abajo); el resto es un hueco del mismo tamaño.
   Con las 295 dibujadas a la vez, Safari se quedaba sin memoria y cerraba la página. */
const lzCard = id => `<span class="lz" data-lz="${esc(id)}"></span>`;
let LZ_IO=[];
function albLazy(root, scroller){
  LZ_IO=LZ_IO.filter(x=>{ if(x.root.isConnected&&x.root!==root) return true; x.io.disconnect(); return false; });
  const els=root.querySelectorAll(".lz"); if(!els.length) return;
  const io=new IntersectionObserver(l=>l.forEach(e=>{ const t=e.target; if(e.isIntersecting){ if(!t.firstChild) t.innerHTML=albCard(t.dataset.lz,{cls:"sm"}); } else if(t.firstChild) t.textContent=""; }), {root:scroller||null, rootMargin:"500px 0px"});
  els.forEach(e=>io.observe(e)); LZ_IO.push({root,io});
}
/* nombre en la carta: se reduce si es largo para que quepa entero */
const albNm = n => { const l=[...String(n)].length; return `<div class="ac-nm"${l>12?` style="font-size:${Math.max(6.4,10.4*12/l).toFixed(2)}cqw"`:""}>${esc(n)}</div>`; };
/* ---------- página ---------- */
const albCol = () => { const v=store.get("alcol",[]); return Array.isArray(v)?v:[]; };
const albColSet = (id,on) => { const v=albCol().filter(x=>x!==id); if(on) v.push(id); store.set("alcol",v); };
function albTabAlbum(s){
  const own=albOwned(s), tot=ALB.ids.length, pct=tot?Math.round(own*100/tot):0, dup=albDupes(s).reduce((a,id)=>a+s.own[id]-1,0);
  return `${albFavRow(s)}<div class="alpro"><div><b>${own}<span>/${tot}</span></b><small>${pct}% ${L("completado","complete")}${dup?` · ${dup} ${L(dup>1?"repetidas":"repetida",dup>1?"duplicates":"duplicate")}`:""}</small></div><div class="bar"><i style="width:${pct}%"></i></div><p class="algold"><i class="fball" aria-hidden="true"></i>${(store.get("oroOK",false)||own>=tot)?L("Modo dorado desbloqueado: cámbialo con el botón de Día/Noche","Gold mode unlocked: switch it with the Day/Night button"):L("Complétalo y desbloquea el modo dorado","Complete it to unlock gold mode")}</p>${own>=tot?`<button class="btn ghost sm" id="finrep" style="margin-top:10px">${L("Ver otra vez el final","Watch the ending again")}</button>`:""}</div>
  <nav class="alchips" aria-label="${L("Secciones","Sections")}">${ALB.secs.map(sec=>{ const o=sec.cards.filter(id=>s.own[id]>0).length; return `<a href="#album" data-sec="${esc(sec.id)}" class="alchip${o===sec.cards.length?" full":""}"><span class="dot" style="--c1:${esc(sec.c1)};--c2:${esc(sec.c2)}"></span>${esc(sec.n)}<em>${o}/${sec.cards.length}</em></a>${sec.id==="formidable"?`<a href="#album" data-sec="chat" class="alchip"><span class="dot" style="--c1:#c3cad4;--c2:#e2a704"></span>Chat<em>${rxPrem().length}/${rxAll().length}</em></a>`:""}`; }).join("")}</nav>
  ${ALB.secs.map(sec=>{ const o=sec.cards.filter(id=>s.own[id]>0).length;
    const cl=albCol().includes(sec.id);
    return `<section class="alsec${cl?" cl":""}" id="al-${esc(sec.id)}"><button type="button" class="alsh" data-col="${esc(sec.id)}" aria-expanded="${!cl}"><span class="dot" style="--c1:${esc(sec.c1)};--c2:${esc(sec.c2)}"></span><h3>${esc(sec.n)}</h3><span class="ct">${o}/${sec.cards.length}</span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
      <div class="algrid">${sec.cards.map(id=>{ const c=ALB.cards[id], n=s.own[id]||0;
        return n ? `<button class="alown" data-view="${esc(id)}" aria-label="${esc(c.n)}">${lzCard(id)}${n>1?`<em class="tg">×${n}</em>`:""}${s.neu[id]?`<em class="tg nw">${L("Nueva","New")}</em>`:""}</button>`
                 : `<div class="alslot r-${c.r}"><span class="no">${String(c.no).padStart(2,"0")}</span><small>${esc(c.n)}</small></div>`; }).join("")}</div></section>${sec.id==="formidable"?albRxSec(s):""}`; }).join("")}`;
}
/* anuncio con recompensa (vista previa hasta activar AdSense): 1 sobre por anuncio, máximo 2 al día */
const RW_MAX = 2;
const rwLeft = s => RW_MAX - ((s.rw && s.rw.d===albDay()) ? s.rw.n : 0);
function albRewardBox(s){
  if(!adPrev() && !SITE.adsReward) return "";   /* se enciende cuando Google dé acceso a anuncios con recompensa */
  const left=rwLeft(s);
  return `<div class="alrwd"><span class="alrwd-ic" aria-hidden="true">▶</span><span class="tx"><b>${L("Mira un anuncio · +1 sobre","Watch an ad · +1 pack")}</b><small>${left>0?L(`Te quedan ${left} hoy`,`${left} left today`):L("Vuelve mañana","Come back tomorrow")}</small></span><button class="btn sm" id="alrwbtn" ${left>0?"":"disabled"}>${L("Ver","Watch")}</button></div>`;
}
function albRewardPlay(){
  const s=albS(); if(rwLeft(s)<=0) return;
  if(SITE.adsReward){ rwReal(); return; }
  const o=document.createElement("div"); o.className="advig rw"; let t=5;
  o.innerHTML=`<div class="advig-c"><span class="adl">${L("Publicidad","Ad")}</span><div class="adbox"><b>${L("Anuncio con recompensa","Rewarded ad")}</b><small>${L("Vista previa: así se verá el vídeo de 15–30 s","Preview: this is where the 15–30 s video goes")}</small></div><button type="button" class="btn" disabled>${t}</button></div>`;
  document.body.appendChild(o); const btn=o.querySelector("button");
  const iv=setInterval(()=>{ t--; if(t>0){ btn.textContent=t; return; } clearInterval(iv); btn.disabled=false; btn.textContent=L("Recoger 1 sobre","Collect 1 pack"); }, 1000);
  btn.onclick=()=>{ o.remove(); rwGive(); };
}
const rwGive = () => { const s=albS(); s.rw = (s.rw&&s.rw.d===albDay()) ? {d:s.rw.d, n:s.rw.n+1} : {d:albDay(), n:1}; albSave(s); albGrant(1, L("Anuncio visto","Ad watched")); stat("anuncio-sobre"); if(location.hash.slice(1)==="album") albumPage(); };
/* anuncio de verdad (H5 Games Ads, adBreak de tipo reward): el sobre se da solo si se ve entero */
let rwBusy=false;
function rwReal(){
  if(rwBusy) return; rwBusy=true; let seen=false, end=false, shown=false; const btn=document.getElementById("alrwbtn"); if(btn) btn.disabled=true;
  const none=L("Ahora mismo no hay anuncios. Prueba más tarde.","No ads available right now. Try again later.");
  const fin=msg=>{ if(end) return; end=true; rwBusy=false; clearTimeout(tm); const b=document.getElementById("alrwbtn"); if(b) b.disabled=rwLeft(albS())<=0; if(seen) rwGive(); else if(msg) onlToast(msg); };
  const tm=setTimeout(()=>{ if(!shown) fin(none); }, 8000);
  (window.adsbygoogle=window.adsbygoogle||[]).push({type:"reward", name:"sobre", beforeAd:()=>{}, afterAd:()=>{},
    beforeReward:show=>{ if(end) return; shown=true; show(); },
    adDismissed:()=>{}, adViewed:()=>{ seen=true; },
    adBreakDone:i=>fin(i&&i.breakStatus==="dismissed" ? L("Para llevarte el sobre hay que ver el anuncio entero.","Watch the whole ad to get the pack.") : none)});
}
document.addEventListener("click", e=>{ if(e.target.closest&&e.target.closest("#alrwbtn")) albRewardPlay(); });
function albTabPacks(s){
  const S=albSubs(), firsts=GAMES.filter(g=>s.first[g.id]).length, today=!!s.daily[albDay()];
  const row=(ok,t,sub,extra="")=>`<li class="${ok?"ok":""}"><span class="ck">${ok?"✓":""}</span><span class="tx"><b>${t}</b>${sub?`<small>${sub}</small>`:""}</span>${extra}</li>`;
  return `<div class="alpk">
    <div class="alpk-pk">${packHtml("idle")}${albN(s)?`<em class="alpk-n">${albN(s)}</em>`:""}</div>
    <div class="alpk-tx"><b>${albN(s)?L(`Tienes ${albN(s)} ${albN(s)>1?"sobres":"sobre"}`,`You have ${albN(s)} pack${albN(s)>1?"s":""}`):L("No tienes sobres","No packs left")}</b><small>${L("Cada sobre trae 5 cartas. La última siempre es rara o mejor. A veces, también una reacción para el chat.","Each pack holds 5 cards. The last one is always rare or better. Sometimes, a chat reaction too.")}</small>
    <button class="btn" id="alopen" ${albN(s)?"":"disabled"}>${L("Abrir sobre","Open pack")}</button></div></div>
    ${albRewardBox(s)}
    <h3 class="ph">${L("Consigue sobres","Earn packs")}</h3>
    <ul class="alrw">
      ${row(today, L("Reto diario","Daily challenge"), L("1 sobre al completarlo, cada día","1 pack for finishing it, every day"), today?"":`<a class="btn ghost sm" href="#diario">${L("Jugar","Play")}</a>`)}
      <li class="grp${S.bonus?" ok":""}"><div class="gh"><span class="ck">${S.bonus?"✓":""}</span><span class="tx"><b>${L("Diarias","Dailies")}</b><small>${L("Completa las 3 · 1 sobre · cambian cada día","Finish all 3 · 1 pack · new every day")}</small></span><span class="pg">${S.list.filter(x=>x.ok).length}/3</span></div>
        <ol class="gl">${S.list.map(x=>`<li class="${x.ok?"ok":""}"><span class="dt">${x.ok?"✓":""}</span><span>${SUB_KINDS[x.k](x)}</span>${x.ok?"":`<span class="pg">${x.p}/${x.n}</span>`}</li>`).join("")}</ol></li>
      <li class="grp dd${firsts>=GAMES.length?" ok":""}"><details><summary class="gh"><span class="ck">${firsts>=GAMES.length?"✓":""}</span><span class="tx"><b>${L("Primera partida en cada minijuego","First game in each minigame")}</b><small>${L("1 sobre por cada uno","1 pack each")}</small></span><span class="pg">${firsts}/${GAMES.length}</span><span class="chev" aria-hidden="true"></span></summary>
        <ol class="gl">${[...GAMES].sort((x,y)=>!!s.first[x.id]-!!s.first[y.id]).map(g=>`<li class="${s.first[g.id]?"ok":""}"><span class="dt">${s.first[g.id]?"✓":""}</span><span>${esc(g.t)}</span>${s.first[g.id]?"":`<a class="btn ghost sm" href="#${g.id}">${L("Jugar","Play")}</a>`}</li>`).join("")}</ol></details></li>
      ${row(s.kofi, L("¡Invítame a un café!","Buy me a coffee!"), L("Visita mi página de Ko-fi · 2 sobres","Visit my Ko-fi page · 2 packs"), s.kofi?"":SITE.kofi?`<a class="btn ghost sm kofi-go" href="https://ko-fi.com/${encodeURIComponent(SITE.kofi)}" target="_blank" rel="noopener">Ko-fi</a>`:`<button class="btn ghost sm" data-kofi-soon>${L("Pronto","Soon")}</button>`)}
    </ul>
    <p class="foot">${L("Las diarias cambian cada día. Tu colección se guarda en este dispositivo: pásala a otro con la copia de seguridad (Reto diario → Estadísticas).","Dailies change every day. Your collection is saved on this device: move it with the backup (Daily challenge → Stats).")}</p>`;
}
const trSel = st => st.sel&&ALB.cards[st.sel] ? `${L("Elegida","Picked")}: <b>${esc(ALB.cards[st.sel].n)}</b>` : L("Elige una carta repetida","Pick a duplicate");
function albTabTrade(s){
  const used=trUsed(s), pend=s.trade.pend, dup=albDupes(s), st=ALB_TR;
  const grid=(ids,attr)=>`<div class="algrid tr">${ids.map(id=>`<button class="alown${st.sel===id?" sel":""}" ${attr}="${esc(id)}" aria-label="${esc(ALB.cards[id].n)}">${lzCard(id)}<em class="tg">×${s.own[id]}</em></button>`).join("")}</div>`;
  /* barra con el botón, siempre a la vista abajo mientras se elige: la lista puede ser larguísima */
  const bar=btns=>`<div class="trbar"><p id="trsel">${trSel(st)}</p><div class="row">${btns}</div></div>`;
  let h=`<p class="rule">${L("Cambia <b>una carta repetida al día</b> con un amigo. Uno ofrece una carta y le manda el mensaje; el otro abre el enlace, elige la suya y contesta igual.","Swap <b>one duplicate card a day</b> with a friend. One offers a card and sends the message; the other opens the link, picks theirs and replies the same way.")}</p>`;
  /* enlace abierto donde no hay cartas: seguramente juega desde el icono de inicio, que guarda su álbum aparte */
  if(st.hint&&!albOwned(s)) h+=`<div class="altr none"><b>${L("Aquí no tienes cartas","You have no cards here")}</b><small>${L("Si juegas desde el icono de la pantalla de inicio, copia el mensaje de tu amigo, abre Formidable desde el icono y pégalo en Álbum → Intercambio.","If you play from the Home Screen icon, copy your friend's message, open Formidable from the icon and paste it in Album → Swap.")}</small></div>`;
  if(pend){
    h+=`<div class="altr"><h3 class="ph">${L("Esperando a tu amigo","Waiting for your friend")}</h3><div class="altr-c">${albCard(pend.c,{cls:"sm"})}<div><p>${L("Has ofrecido esta carta. Mándasela a tu amigo.","You offered this card. Send it to your friend.")}</p>
      <div class="row"><button class="btn ghost" id="trshare">${L("Enviar a tu amigo","Send to your friend")}</button></div></div></div>
      <div><p class="lbl">${L("Pega su mensaje para recibir tu carta","Paste their message to get your card")}</p><p>${L("Aunque tu amigo ya tenga la tuya, la suya no llega sola: te la tiene que mandar.","Even if your friend already has yours, theirs won't arrive on its own: they have to send it.")}</p></div>
      <textarea id="trin" rows="3" spellcheck="false" autocomplete="off" placeholder="${L("Abre el enlace de tu amigo o pégalo aquí si estás por acceso directo","Open your friend's link, or paste it here if you're using the Home Screen icon")}"></textarea>
      <div class="row"><button class="btn" id="trpaste">${L("Pegar mensaje","Paste message")}</button><button class="btn ghost" id="trcancel">${L("Cancelar","Cancel")}</button></div></div>`;
    return h;
  }
  /* cambio hecho en este móvil, pero el amigo no recibe la suya hasta que se le manda */
  if(s.trade.last&&!s.trade.sent){ const g=trRead(s.trade.last);
    h+=`<div class="altr"><h3 class="ph">${L("Falta un paso: mándale tu carta","One step left: send your card")}</h3><div class="altr-c">${g?albCard(g.c,{cls:"sm"}):"<i></i>"}<div><p>${L("Tú ya tienes la tuya. <b>Tu amigo no recibe esta hasta que le mandes el mensaje</b> y lo abra o lo pegue.","You\'ve got yours. <b>Your friend won\'t get this one until you send the message</b> and they open or paste it.")}</p></div></div>
      <div class="row"><button class="btn" id="trlast">${L("Enviar mi carta","Send my card")}</button></div></div>`;
    if(used) return h;
  }
  if(used){ return h+`<div class="altr none"><b>${L("Ya has hecho tu intercambio de hoy","You've already swapped today")}</b><small>${L("Vuelve mañana para cambiar otra.","Come back tomorrow for another.")}</small>${s.trade.last?`<small>${L("¿Tu amigo aún no tiene tu carta? Mándale otra vez el mensaje.","Your friend hasn't got your card yet? Send the message again.")}</small><div class="row"><button class="btn ghost" id="trlast">${L("Volver a enviar","Send again")}</button></div>`:""}</div>`; }
  if(st.offer){
    const c=ALB.cards[st.offer.c];
    h+=`<div class="altr"><h3 class="ph">${L("Te ofrecen","They offer")}</h3><div class="altr-c">${albCard(st.offer.c,{cls:"sm"})}<div><p><b>${esc(c.n)}</b> · ${rarName(c.r)}${s.own[st.offer.c]?` · ${L("ya la tienes","you have it")}`:` · <span class="nwt">${L("no la tienes","you don't have it")}</span>`}</p></div></div>
      ${dup.length?`<p class="lbl">${L("Elige qué repetida das a cambio","Pick which duplicate you give back")}</p>${grid(dup,"data-give")}${bar(`<button class="btn" id="tracc" ${st.sel?"":"disabled"}>${L("Aceptar intercambio","Accept swap")}</button><button class="btn ghost" id="trback">${L("Cancelar","Cancel")}</button>`)}`
                 :`<p class="lbl">${L("No tienes repetidas para dar a cambio. Abre más sobres y vuelve.","You have no duplicates to give back. Open more packs and come back.")}</p><div class="row"><button class="btn ghost" id="trback">${L("Volver","Back")}</button></div>`}</div>`;
    return h;
  }
  h+=`<div class="altr"><h3 class="ph">${L("Me han ofrecido una carta","I've been offered a card")}</h3><textarea id="trin" rows="3" spellcheck="false" autocomplete="off" placeholder="${L("Abre el enlace de tu amigo o pégalo aquí si estás por acceso directo","Open your friend's link, or paste it here if you're using the Home Screen icon")}"></textarea><div class="row"><button class="btn" id="trpaste">${L("Pegar mensaje","Paste message")}</button></div></div>
    <div class="altr"><h3 class="ph">${L("Ofrecer una repetida","Offer a duplicate")}</h3>${dup.length?`${grid(dup,"data-offer")}${bar(`<button class="btn" id="trmake" ${st.sel?"":"disabled"}>${L("Ofrecer carta","Offer card")}</button>`)}`:`<p class="lbl">${L("Aún no tienes repetidas.","You have no duplicates yet.")}</p>`}</div>`;
  return h;
}
function albBindTrade(){
  const s=albS(), st=ALB_TR, re=()=>albumPage();
  app.querySelectorAll("[data-offer],[data-give]").forEach(b=>b.onclick=()=>{ st.sel=b.dataset.offer||b.dataset.give; hap(6); app.querySelectorAll(".alown.sel").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
    const t=document.getElementById("trsel"), k=document.getElementById("trmake")||document.getElementById("tracc"); if(t) t.innerHTML=trSel(st); if(k) k.disabled=false; });
  on("trmake",()=>{ if(!st.sel) return; const c=ALB.cards[st.sel];
    askSheet(L(`¿Ofrecer ${c.n}? Hoy ya no podrás hacer otro intercambio.`,`Offer ${c.n}? You won't be able to swap again today.`), L("Ofrecer carta","Offer card"), ()=>{
      const s2=albS(); if(trUsed(s2)||!(s2.own[st.sel]>1)) return re();
      const n=Math.random().toString(36).slice(2,10); const code=trMake({k:"o",n,c:st.sel});
      s2.own[st.sel]--; s2.trade={day:albDay(), pend:{n, c:st.sel, code}}; albSave(s2); st.sel=null; re(); }); },true);
  { const t=document.getElementById("trin");
    if(t) t.addEventListener("input",()=>{ if(trRead(t.value)) trIn(t.value, re); });   /* al pegar en el cuadro se lee solo */
    on("trpaste",async()=>{ let v=t?t.value:""; if(!v.trim()) try{ v=await navigator.clipboard.readText(); }catch(e){ onlToast(L("Mantén pulsado el cuadro y elige Pegar","Press and hold the box and choose Paste")); if(t) t.focus(); return; } if(t) t.value=v.slice(0,600); trIn(v, re); },true); }
  /* enlace de un amigo: se abre directamente su oferta o su respuesta */
  if(st.link){ const v=st.link; st.link=null; setTimeout(()=>trIn(v, re), 50); }
  on("trback",()=>{ st.offer=null; st.sel=null; re(); },true);
  on("tracc",()=>{ if(!st.sel||!st.offer) return; const give=ALB.cards[st.sel], get=ALB.cards[st.offer.c];
    askSheet(L(`Das ${give.n} y recibes ${get.n}.`,`You give ${give.n} and get ${get.n}.`), L("Cambiar","Swap"), ()=>{
      const s2=albS(); if(trUsed(s2)||!(s2.own[st.sel]>1)||s2.redeem.includes(st.offer.n)) return re();
      s2.own[st.sel]--; const nw=!s2.own[st.offer.c]; s2.own[st.offer.c]=(s2.own[st.offer.c]||0)+1; if(nw) s2.neu[st.offer.c]=1;
      s2.redeem.push(st.offer.n); if(s2.redeem.length>50) s2.redeem=s2.redeem.slice(-50);
      s2.trade={day:albDay(), last:trMake({k:"r", n:st.offer.n, c:st.sel})}; albSave(s2); st.offer=null; st.sel=null; hap([12,30,12]); re(); }); },true);
  on("trshare",()=>{ const p=albS().trade.pend; if(p) albShare(p.code, L(`Te cambio una carta en Formidable: ${ALB.cards[p.c].n}.`,`I'll swap you a Formidable card: ${ALB.cards[p.c].n}.`)); },true);
  on("trlast",async()=>{ const c=albS().trade.last; if(!c||!await albShare(c, L("¡Trato hecho! Aquí tienes mi carta.","Deal! Here's my card."))) return;
    const s2=albS(); if(s2.trade.last===c&&!s2.trade.sent){ s2.trade.sent=1; albSave(s2); re(); } },true);
  on("trcancel",()=>askSheet(L("¿Cancelar? Recuperas tu carta, pero hoy ya no podrás intercambiar.","Cancel? You get your card back, but you can't swap again today."), L("Cancelar intercambio","Cancel swap"), ()=>{
    const s2=albS(), p=s2.trade.pend; if(p){ s2.own[p.c]=(s2.own[p.c]||0)+1; s2.redeem.push(p.n); delete s2.trade.pend; albSave(s2); } re(); }, "liar"),true);
}
function albumPage(){
  if(!ALB){ app.innerHTML=top(L("Álbum","Album"))+`<p class="load">${L("Cargando…","Loading…")}</p>`; bindBack(); return; }
  const s=albS(), own=albOwned(s); setTimeout(()=>albGoldCheck(s), 0);
  const tabs=[["album",L("Álbum","Album")],["sobres",L("Sobres","Packs")+(albN(s)?` <em class="tn">${albN(s)}</em>`:"")],["cambio",L("Intercambio","Swap")]];
  app.innerHTML = top(L("Álbum","Album"), `<em>${own}</em>/${ALB.ids.length}`) + `
    <div class="seg altabs">${tabs.map(([k,t])=>`<button data-tab="${k}" class="${ATAB===k?"on":""}">${t}</button>`).join("")}</div>
    <div class="alw">${ATAB==="sobres"?albTabPacks(s):ATAB==="cambio"?albTabTrade(s):albTabAlbum(s)}</div>${albIlim()?`<div class="surrow row"><button class="btn surr" id="albreset">${L("Reiniciar álbum (pruebas)","Reset album (testing)")}</button></div>${albFull(s)?`<div class="surrow row"><button class="btn surr" id="albtest">${L("Probar final por intercambio","Test ending by swap")}</button></div>`:""}`:""}`;
  bindBack(); albLazy(app);
  app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ ATAB=b.dataset.tab; if(ATAB!=="cambio") ALB_TR={}; albumPage(); window.scrollTo(0,0); });
  app.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>albView(b.dataset.view));
  app.querySelectorAll("[data-favv]").forEach(b=>b.onclick=()=>albView(b.dataset.favv, albFavs(albS()).filter(x=>x&&albS().own[x]>0)));
  app.querySelectorAll("[data-rxv]").forEach(b=>b.onclick=()=>albRxView(+b.dataset.rxv));
  app.querySelectorAll("[data-rxp]").forEach(b=>b.onclick=()=>albRxPick(+b.dataset.rxp));
  app.querySelectorAll("[data-favp]").forEach(b=>b.onclick=()=>albPick(+b.dataset.favp));
  app.querySelectorAll("[data-sec]").forEach(a=>a.onclick=e=>{ e.preventDefault(); const t=document.getElementById("al-"+a.dataset.sec); if(!t) return;
    if(t.classList.contains("cl")){ t.classList.remove("cl"); t.querySelector(".alsh").setAttribute("aria-expanded","true"); albColSet(a.dataset.sec,false); }
    t.scrollIntoView({behavior:"smooth", block:"start"}); });
  app.querySelectorAll("[data-col]").forEach(b=>b.onclick=()=>{ const sec=b.closest(".alsec"), on=!sec.classList.contains("cl");
    sec.classList.toggle("cl",on); b.setAttribute("aria-expanded",String(!on)); albColSet(b.dataset.col,on); hap(6); });
  const pk=app.querySelector(".alpk .pk"); if(pk){ albTilt(pk,{max:10, idle:true, onTap:()=>{ if(albN(albS())) albOpen(); }}); }
  on("alopen", albOpen, true); on("finrep", albFinale, true);
  /* solo con ILIM: borra cartas, reacciones, favoritas y sobres de este dispositivo y empieza de cero */
  /* pruebas (ILIM): quita una carta y copia el enlace de un amigo ficticio que la ofrece; libera el intercambio de hoy */
  on("albtest",()=>{ const s0=albS(); if(s0.trade.pend||(s0.trade.last&&!s0.trade.sent)) return onlToast(L("Termina antes el intercambio que tienes a medias","Finish your swap in progress first"));
    const fav=albFavs(s0), c=ALB.ids.filter(id=>!fav.includes(id)).sort((a,b)=>s0.own[a]-s0.own[b])[0]; if(!c) return;
    if(!albDupes(s0).some(id=>id!==c)) return onlToast(L("Necesitas alguna repetida para dar a cambio","You need a duplicate to give back"));
    askSheet(L(`Se quita ${ALB.cards[c].n} de tu álbum y se copia un enlace para recuperarla.`,`${ALB.cards[c].n} will be removed from your album and a link to get it back will be copied.`), L("Quitar y copiar","Remove and copy"), async()=>{
      const s2=albS(); delete s2.own[c]; s2.trade={day:""}; albSave(s2); store.set("finOK",false); ALB_TR={}; ATAB="cambio";
      const code=trMake({k:"o", n:"t"+Math.random().toString(36).slice(2,9), c}); let ok=true;
      try{ await navigator.clipboard.writeText(trLink(code)); }catch(e){ ok=false; }
      albumPage(); window.scrollTo(0,0); if(ok) onlToast(L("Enlace copiado: dale a Pegar mensaje","Link copied: tap Paste message")); else { const t=document.getElementById("trin"); if(t) t.value=trLink(code); onlToast(L("Dale a Pegar mensaje","Tap Paste message")); } }, "liar"); },true);
  on("albreset",()=>askSheet(L("¿Borrar todas tus cartas, reacciones y sobres de este dispositivo? No se puede deshacer.","Delete all your cards, reactions and packs on this device? This can't be undone."), L("Borrar todo","Delete all"), ()=>{ store.set("album",null); store.set("finOK",false); store.set("oroOK",false); ALB_TR={}; albS(); albumPage(); window.scrollTo(0,0); onlToast(L("Álbum a cero","Album reset")); }, "liar"),true);
  if(ATAB==="cambio") albBindTrade();
}

/* ---------- final del álbum: las cartas forman el balón, se vuelve de oro y la web pasa a modo Oro ----------
   Sale solo una vez (finOK); luego se repite desde el álbum. */
const albFull = s => !!ALB && ALB.ids.length>0 && albOwned(s)>=ALB.ids.length;
const FIN_RB = {base:"#d9d5cb",rara:"#c3cad4",modo:"#7fd6b0",escudo:"#e2a704",ent:"#8fb4ff",ultra:"#c9a6ff",oro:"#f0c33c",leyenda:"#fff2c0"};
/* sitio de cada carta: filas de un balón, y si cae en un parche oscuro */
function finSpots(n, R){
  const out=[]; let a=Math.sqrt(Math.PI*R*R/n/1.3), pts;   /* a: ancho de celda; alto 1.3a */
  for(let t=0;t<40;t++){ pts=[]; const h=a*1.3; for(let y=-Math.floor(R/h);y<=Math.floor(R/h);y++){ const m=Math.abs(y)%2?a/2:0; for(let x=-Math.ceil(R/a);x<=Math.ceil(R/a);x++){ const px=x*a+m, py=y*h; if(Math.hypot(px,py)<=R-a*.35) pts.push([px,py]); } } if(pts.length>=n) break; a*=.985; }
  pts.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q)); pts=pts.slice(0,n);
  const pent=[[0,0],...Array.from({length:5},(_,k)=>{ const g=-Math.PI/2+Math.PI/5+k*Math.PI*2/5; return [Math.cos(g)*R*.86,Math.sin(g)*R*.86]; })];
  pts.forEach(([x,y])=>out.push({x,y,w:a*.86,h:a*1.3*.9,dk:pent.some(([u,v],i)=>Math.hypot(x-u,y-v)<R*(i?.25:.3))})); return out;
}
function finCard(x, c, w, h, dk, gold){
  const r=w*.16; x.beginPath(); if(x.roundRect) x.roundRect(-w/2,-h/2,w,h,r); else x.rect(-w/2,-h/2,w,h);
  x.fillStyle=c.c1||"#444"; x.fill(); if(dk){ x.fillStyle="rgba(10,10,12,.62)"; x.fill(); } if(gold>0){ x.globalAlpha=gold; x.fillStyle=dk?"#6b480f":"#f0c33c"; x.fill(); x.globalAlpha=1; }
  x.lineWidth=Math.max(.8,w*.09); x.strokeStyle=FIN_RB[c.r]||"#ddd"; x.stroke();
}
async function finImage(){
  try{ await document.fonts.load('400 60px "Anton"'); await document.fonts.load('600 40px "Inter"'); }catch(e){}
  const W=1080, H=1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  await oroFondo(x,W,H);
  x.strokeStyle="rgba(74,48,6,.28)"; x.lineWidth=3; x.beginPath(); if(x.roundRect) x.roundRect(26,26,W-52,H-52,40); else x.rect(26,26,W-52,H-52); x.stroke();
  let ball=null; try{ ball=await svgImg(BALL_OSC); }catch(e){}
  x.textAlign="left"; x.fillStyle="#2a1a03"; x.font='400 64px "Anton"'; const lw=x.measureText("FORMIDABLE").width, x0=(W-lw-22)/2; x.fillText("FORMIDABLE",x0,142); if(ball) x.drawImage(ball,x0+lw+6,126,16,16);
  const R=350, sp=finSpots(ALB.ids.length,R), ids=ALB.ids; x.save(); x.translate(W/2,585);
  x.beginPath(); x.arc(0,0,R+16,0,7); x.fillStyle="#2a1a03"; x.fill();
  sp.forEach((p,k)=>{ x.save(); x.translate(p.x,p.y); finCard(x,ALB.cards[ids[k]],p.w,p.h,p.dk,0); x.restore(); }); x.restore();
  x.textAlign="center"; x.fillStyle="#5a3a06"; x.font='400 118px "Anton"'; x.fillText(L("¡ÁLBUM COMPLETO!","ALBUM COMPLETE!"),W/2,1118,W-130);
  x.fillStyle="#6b4c12"; x.font='600 46px "Inter"'; x.fillText(`${ids.length}/${ids.length} ${L("cartas","cards")} · ${fmdDay(madridDate())}`,W/2,1206);
  x.font='600 34px "Inter"'; x.fillText(L("Modo Oro desbloqueado","Gold mode unlocked"),W/2,1268);
  return new Promise(r=>cv.toBlob(r,"image/png"));
}
function albFinale(){
  if(document.getElementById("fin")||!ALB) return; store.set("oroOK",true); store.set("finOK",true);
  const prev=theme(), ids=ALB.ids, N=ids.length, lite=LITE(), still=RM();
  { const im=new Image(); im.src="oro.webp"; }
  stat("album-completo"); const o=document.createElement("div"); o.id="fin"; o.className="pko fin"; o.setAttribute("role","dialog"); o.setAttribute("aria-label",L("Álbum completo","Album complete"));
  o.innerHTML=`<i class="fin-wave"></i><canvas></canvas><div class="fin-lg" aria-label="Formidable.fut">FORMIDABLE<i></i></div><i class="fin-glow"></i><i class="fball fin-ball" aria-hidden="true"></i><i class="fin-ring"></i>
    <div class="fin-ct"><b>0</b><span>/${N}</span></div>
    <div class="fin-tx"><h2>${L("¡Álbum completo!","Album complete!")}</h2><p class="fin-n">${N}/${N} ${L("cartas","cards")}</p>
      <div class="fin-un"><i class="fball" aria-hidden="true"></i><span><b>${L("Has desbloqueado el modo Oro","You've unlocked Gold mode")}</b><small>${L("Cámbialo cuando quieras con el botón Día / Noche / Oro","Switch any time with the Day / Night / Gold button")}</small></span></div>
      <div class="fin-bt"><button class="btn" id="finoro">${L("Quedarme en Oro","Stay in Gold")}</button><div class="row">${prev!=="oro"?`<button class="btn ghost" id="finold">${L("Volver a mi modo","Back to my mode")}</button>`:""}<button class="btn ghost" id="finsh">${L("Compartir","Share")}</button></div></div></div><i class="fin-flash"></i>`;
  document.body.appendChild(o); document.body.classList.add("pkon");
  const setTh=t=>{ document.documentElement.dataset.theme=t; store.set("theme",t); };
  const cv=o.querySelector("canvas"), x=cv.getContext("2d"), num=o.querySelector(".fin-ct b"), W=innerWidth, H=innerHeight, D=Math.min(2,window.devicePixelRatio||1);
  const lb=Math.round(o.querySelector(".fin-lg").getBoundingClientRect().bottom)+8, av=H-348-lb, R=Math.max(56,Math.min(W*.36,av*.42,170)), cx=W/2, cy=Math.round(lb+Math.max(R,av/2)); cv.width=W*D; cv.height=H*D; o.style.setProperty("--cx",cx+"px"); o.style.setProperty("--cy",cy+"px"); o.style.setProperty("--d",R*2+"px");
  let img=null, raf=0, stage=0, tm=[]; const later=(f,ms)=>tm.push(setTimeout(f,ms));
  finImage().then(b=>{ img=b; }).catch(()=>{});
  /* cartas: salen de todos los lados, en orden, y van cayendo en su sitio */
  const sp=finSpots(N,R), ord=sp.map((_,k)=>k).sort((a,b)=>Math.hypot(sp[a].x,sp[a].y)-Math.hypot(sp[b].x,sp[b].y)), FLY=950, SPAN=2700, T0=450, far=Math.hypot(W,H)/2+60;
  const cs=ord.map((k,i)=>{ const a=Math.random()*Math.PI*2; return {p:sp[k], c:ALB.cards[ids[k]], t:T0+SPAN*Math.pow(i/N,.8), sx:Math.cos(a)*far, sy:Math.sin(a)*far, r:(Math.random()-.5)*9, b:(Math.random()-.5)*140}; });
  const END=T0+SPAN+FLY, ease=u=>1-Math.pow(1-u,3); let t0=0, last=0, conf=[];
  const draw=now=>{ if(!o.isConnected) return; if(!t0) t0=now; const t=now-t0; x.setTransform(D,0,0,D,0,0); x.clearRect(0,0,W,H);
    if(stage===0){ let n=0; const ch=t>END?Math.min(1,(t-END)/650):0, sh=ch?Math.sin(t*.09)*2.5*ch:0; x.translate(cx+sh,cy); const sc=1-.07*ch; x.scale(sc,sc);
      for(const q of cs){ const u=Math.min(1,(t-q.t)/FLY); if(u<=0) continue; if(u>=1) n++; const e=ease(u), z=1+(1-e)*2.6, m=Math.sin(e*Math.PI)*q.b;
        x.save(); x.translate(q.sx+(q.p.x-q.sx)*e+m*.5, q.sy+(q.p.y-q.sy)*e+m); if(u<1){ x.rotate(q.r*(1-e)); x.scale(z,z); } finCard(x,q.c,q.p.w,q.p.h,q.p.dk,Math.max(0,ch)); x.restore(); }
      if(n!==last){ num.textContent=n; if(Math.floor(n/24)!==Math.floor(last/24)) hap(5); last=n; }
      if(t>END+650) boom(); }
    else if(conf.length){ x.setTransform(D,0,0,D,0,0); conf=conf.filter(p=>p.y<H+20); for(const p of conf){ p.x+=p.vx; p.y+=p.vy; p.vy=Math.min(p.vy+.16,3.2+p.s*.12); p.vx*=.985; p.a+=p.va; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.scale(1,Math.cos(p.a*1.7)); x.fillStyle=p.c; x.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6); x.restore(); } }
    if(stage===0||conf.length) raf=requestAnimationFrame(draw); };
  const boom=()=>{ if(stage) return; stage=1; num.textContent=N; hap([40,40,60,40,120]); o.classList.add("boom"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,cv.width,cv.height);
    if(!lite&&!still){ const col=["#ffe9a3","#e2a704","#fff8e1","#c98d00","#8a5a00"]; for(let k=0;k<110;k++){ const a=Math.random()*Math.PI*2, v=3+Math.random()*9; conf.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,a:Math.random()*6,va:(Math.random()-.5)*.25,s:6+Math.random()*7,c:col[k%5]}); } }
    later(gold, still?300:2300); };
  const gold=()=>{ if(stage>1) return; stage=2; hap([20,60,30]); o.classList.add("boom","gold"); setTh("oro"); later(()=>{ if(stage<3){ stage=3; o.classList.add("end"); } }, still?0:700); };
  const close=t=>{ cancelAnimationFrame(raf); tm.forEach(clearTimeout); if(t) setTh(t); o.classList.add("out"); document.body.classList.remove("pkon"); setTimeout(()=>{ o.remove(); if(location.hash.slice(1)==="album") albumPage(); else route(); },260); };
  o.querySelector("#finoro").onclick=()=>close("oro"); { const b=o.querySelector("#finold"); if(b) b.onclick=()=>close(prev); }
  o.querySelector("#finsh").onclick=async()=>{ const t=L(`¡He completado el álbum de Formidable! ${N}/${N} cartas`,`I've completed the Formidable album! ${N}/${N} cards`);
    try{ if(navigator.share){ let f=null; if(img){ const F=new File([img],"formidable-album.png",{type:"image/png"}); if(navigator.canShare&&navigator.canShare({files:[F]})) f=[F]; } await navigator.share(f?{files:f,text:t}:{text:t}); return; } }catch(e){ if(e&&e.name==="AbortError") return; }
    try{ await navigator.clipboard.writeText(t); onlToast(L("Texto copiado","Text copied")); }catch(e){ onlToast(L("No se pudo copiar","Couldn't copy")); } };
  /* tocar adelanta a la siguiente parte */
  o.addEventListener("click",e=>{ if(e.target.closest("button")||!t0||performance.now()-t0<900) return; if(stage===0) boom(); else if(stage===1) gold(); });
  if(still){ t0=1; boom(); } else raf=requestAnimationFrame(draw);
}
const albGoldCheck = s => { if(!albFull(s)||store.get("finOK",false)) return;
  /* si la última llegó aceptando un intercambio, antes hay que mandarle la respuesta al amigo: el final espera */
  if(location.hash.slice(1)==="album"&&ATAB==="cambio"&&s.trade&&s.trade.last&&!s.trade.sent) return; store.set("oroOK",true); setTimeout(()=>{ if(!document.querySelector(".pko")&&albFull(albS())) albFinale(); }, 350); };

/* ---------- portada ---------- */
function albHome(){
  if(!ALB) return "";
  const s=albS(), own=albOwned(s), tot=ALB.ids.length; setTimeout(()=>albGoldCheck(s), 0);
  const full=albFull(s);
  return `<a class="alhome${full?" full":""}" href="#album"><span class="tx"><span class="k"><span>${L("Álbum","Album")}</span><i class="albar"><i style="width:${tot?Math.max(own?3:0,Math.round(own/tot*100)):0}%"></i></i><span>${own}/${tot}</span></span><b>${full?L("Álbum completo","Album complete"):L("Colecciona cartas","Collect cards")}</b><small>${albN(s)?`<em class="pkc">${PACK_MINI}${albN(s)} ${albN(s)>1?L("sobres por abrir","packs to open"):L("sobre por abrir","pack to open")}</em>`:full?L("Tienes todas las cartas","You have every card"):L("Gana sobres jugando cada día","Earn packs by playing every day")}</small></span>
    <span class="alslots" aria-hidden="true">${Array.from({length:8},(_,k)=>(k<Math.max(own?1:0,Math.round(own/tot*8))?`<i class="on"><i class="fball"></i></i>`:`<i></i>`)).join("")}</span></a>`;
}

const ROUTES = {"pistas-nicho":()=>pistas(true), cartas, "online-cartas":onlineCartas, mote, "online-chain":onlineChain, pingpong:()=>chainGame("pingpong"), letra:()=>chainGame("letra"), mina:()=>chainGame("mina"), mm, "online-qdm":onlineQdm, qdm, minigol, top5, "online-coop":onlineCoop, online:onlineHome, "online-sala":onlineLobby, "online-duelo":onlineDuel, "online-fin":onlineEnd, fiesta:partySetup, mezcla:mixSetup, diario:dailyPage, album:()=>albumPage(), legal:()=>legalPage("legal"), privacidad:()=>legalPage("privacidad"), cookies:()=>legalPage("cookies"), "mezcla-fin":mixEnd, "fiesta-turno":partyTurn, "fiesta-duelo":partyDuel, "fiesta-reto":partyReto, "fiesta-fin":partyEnd, compatriota:()=>pairGame("compatriota"), conexion:()=>pairGame("conexion"), conexion3:()=>pairGame("conexion3"), trayectoria, companeros, "reto-1000":reto, exacto, pistas, impostor, comparador, oculto, cuadricula, colores};
const route = () => { const h=location.hash.slice(1); if(typeof alDia==="function"&&alDia(h)) return; GAME={}; document.body.classList.remove("onlw"); if(typeof adVignette==="function") adVignette(); if(typeof albOnVisit==="function") try{ albOnVisit(h); }catch(e){}
  if(typeof curSess==="function"){ const S=curSess(); if(S&&S.playing&&!S.done&&h!==S.order[S.r]){ S.playing=false; saveDaily(); } }
  if(typeof mixOn==="function"&&mixOn()&&MIX.playing&&h!==mixHash(mixCur())){ MIX.playing=false; saveMix(); }
  if(!h) for(const k in NOREP) delete NOREP[k]; document.body.classList.remove("chainon"); const inP=(partyOn()&&PARTY.playing&&h===PARTY.order[PARTY.r]) || (ONL&&ONL.game===h&&(ONL.playing||ONL.over)); if(!inP) sheetOff(); document.body.classList.toggle("inparty", !!inP); const inD=typeof dailyOnFor==="function"&&dailyOnFor(h)&&!inP; document.body.classList.toggle("inmix", inD || (typeof mixOn==="function"&&mixOn()&&MIX.playing&&MIX.r<MIX.rounds&&h===mixHash(mixCur())&&!inP)); const inO=!!(ONL&&((h===ONL.game&&(ONL.playing||ONL.over))||h==="online-duelo"||h==="online-coop")); document.body.classList.toggle("inonl", inO); if(!inO&&typeof onlBarOff==="function") onlBarOff(); if(typeof onlGaveBadge==="function") setTimeout(onlGaveBadge,0); window.scrollTo(0,0); app.className = ROUTES[h] ? "wrap game" : "wrap home"; const g=GAMES.find(x=>x.id===(h==="pistas-nicho"?"pistas":h));  app.dataset.game = h||"home"; { /* color del juego; en salas, menús y demás se quita para que no se quede el del último juego visto */
    const kit=CARD_KIT[h]||(ONL&&/^online-(qdm|chain|cartas|coop|duelo)$/.test(h)&&OG[ONL.og]&&CARD_KIT[OG[ONL.og].kit]);
    if(kit){ app.style.setProperty("--cb",kit[0]); app.style.setProperty("--cf",kit[1]); } else { app.style.removeProperty("--cb"); app.style.removeProperty("--cf"); } } app.style.setProperty("--gc", g?g.c:"#3e63dd"); app.style.setProperty("--gcd", g?g.ci:"#46a302"); if(ONL_SEED!=null && ONL && h===ONL.game){ const orig=Math.random; Math.random=mulberry(ONL_SEED); ONL_SEED=null; try{ ROUTES[h](); } finally { Math.random=orig; } } else if(inD){ const orig=Math.random; Math.random=mulberry(dailySeed()); NOREP_OFF=true; try{ ROUTES[h](); } finally { Math.random=orig; NOREP_OFF=false; } } else (ROUTES[h]||home)(); requestAnimationFrame(fitAll); if(typeof adsFill==="function") setTimeout(adsFill,0); if(typeof gFoot==="function") gFoot(); if(typeof chatSync==="function") chatSync(); statPage(h, inD); if(h && !ROUTES[h]) pCheck(h); };

Promise.all([fetch("data.json",{cache:"no-cache"}).then(r=>{ try{ DATA_TAG=r.headers.get("etag")||r.headers.get("last-modified")||null; }catch(e){} return r.json(); }), fetch("album.json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null)]).then(([d,aj])=>{
  try{ albBuild(aj); }catch(e){ console.error(e); }
  D=d; P=d.players; CK=Object.keys(d.clubs);
  /* listas cerradas (rankings, campeones…) que citan un club por su nombre: si tiene ficha, se usa su clave */
  { const N={}; CK.forEach(k=>{ const c=D.clubs[k]; for(const n of [c.n,c.en,...(c.al||[])]) if(n) N[norm(n)]=k; if(c.en) (c.al=c.al||[]).push(c.en); }); const key=x=>D.clubs[x]?x:(N[norm(x)]||x);
    for(const id in QL) if(QL[id].ty==="c") QL[id].l=QL[id].l.map(key);
    /* Top 5 con los mismos datos que Minigol: los cinco primeros, los empatados con el quinto y dos más */
    { const G={}; (D.golf||[]).forEach(g=>G[g.id]=g); T5.forEach(T=>{ const g=T.g&&G[T.g]; if(!g||g.l.length<8) return; const c=g.l[4][1]; let n=g.l.findIndex(x=>x[1]<c); T.l=g.l.slice(0,(n<0?g.l.length:n)+2); });
      for(let i=T5.length;i--;) if(T5[i].l.length<5) T5.splice(i,1); }
    MOTES.forEach(m=>{ if(m[1]==="c") m[2]=m[2].map(key); });
    [...T5, ...(D.golf||[])].forEach(T=>{ if(T.ty==="c") T.l=T.l.map(x=>[key(x[0]),...x.slice(1)]); });
    for(let i=QX_CLUBS.length;i--;) if(!D.clubs[QX_CLUBS[i]] && key(QX_CLUBS[i])!==QX_CLUBS[i]) QX_CLUBS.splice(i,1); }
  if(LANG==="en"){ for(const k in D.nats) if(NAT_EN[k]) D.nats[k].n=NAT_EN[k]; for(const k in D.clubs) { const c=D.clubs[k], e=CLUB_EN[c.n]||c.en; if(e){ (c.al=c.al||[]).push(c.n); c.n=e; } } for(const k in D.ligas) if(LIGA_EN[D.ligas[k]]) D.ligas[k]=LIGA_EN[D.ligas[k]]; }
  P.forEach((p,i)=>{ p._k=[norm(p.n), ...(p.al||[]).map(norm)]; p.c.forEach(c=>(byClub[c]=byClub[c]||new Set()).add(i)); p.c.concat(p.cx||[]).forEach(c=>(byClubX[c]=byClubX[c]||new Set()).add(i)); });
  /* famosos: la base curada original + los añadidos desde Wikipedia solo si son muy conocidos
     (muchas Wikipedias, o años en un club grande). El resto sirve de relleno y respuesta válida. */
  const bigYears = p => p.tr.reduce((s,t)=>s+(CLUB_T1.has(t[0])&&t[1]?((t[2]||2026)-t[1]):0),0);
  FAM = P.map((p,i)=>i).filter(i=>{ const p=P[i];
    if(p.src) return !p.ap && p.f!=null && (p.f>=100 || (p.f>=70 && bigYears(p)>=5));
    return p.g>=80 || p.t>=10 || p.pj>=550; });
  window.addEventListener("hashchange", onHash);
  route();
  verWatch();
}).catch(e=>{ app.innerHTML='<p class="load">No se pudieron cargar los datos. Recarga la página.</p>'; console.error(e); });
}
