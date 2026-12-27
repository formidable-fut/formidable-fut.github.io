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
