/* ---------- part 4: XP, achievements, recap, career, lessons, trivia, speed, hints, ambience, cloud save ---------- */
{
const P=$('#prompt');
const pick=(a,n,r=RNG)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
const QL=()=>quizList('world');
const tickClock=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
const markQ=(q,v)=>{G.res[q]=v;G.done.add(q);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0};
const near3=(i,pool,n=3)=>{const p=pool.filter(x=>x.id!==i.id);const nb=p.filter(x=>x.sub===i.sub);return pick(nb.length>=n?nb:p,n)};
const mkC=id=>{const r=rec[id];if(!r||r.o+r.b===0)return 0;const q=r.o/(r.o+r.b);return q>=.85&&r.o>=2?4:q>=.6?3:q>=.35?2:1};

/* ===== XP & levels ===== */
const cum=n=>{let s=0;for(let k=1;k<n;k++)s+=Math.round(80*Math.pow(k,1.3));return s};
const lvlOf=xp=>{let n=1;while(cum(n+1)<=xp)n++;return n};
const RANKS=[[1,'Tourist'],[3,'Backpacker'],[6,'Explorer'],[10,'Navigator'],[15,'Surveyor'],[21,'Cartographer'],[28,'Geographer'],[36,'Atlas Master']];
const rankOf=l=>RANKS.filter(r=>r[0]<=l).pop()[1];
const ST=()=>store.get('stats',{});
HOOK.level=()=>{const xp=ST().xp||0,l=lvlOf(xp);return{xp,l,rank:rankOf(l),from:cum(l),to:cum(l+1),coins:store.get('coins',0)}};

/* ===== achievements (rarity) ===== */
const R4={common:'Common',rare:'Rare',epic:'Epic',legendary:'Legendary'};
const val=k=>{const s=ST();if(k==='mastered')return QL().filter(i=>mkC(i.id)===4).length;if(k==='level')return lvlOf(s.xp||0);if(k==='daily')return store.get('daily',{}).streak||0;
  if(k==='lessons')return Object.keys(store.get('lessons',{})).length;if(k==='cstars')return Object.values(store.get('career',{})).reduce((a,b)=>a+b,0);if(k==='adm')return(s.adm||[]).length;return s[k]||0};
const ACH=[
 ['g1','First Footprints','Finish 10 games','common','games',10],['g2','Seasoned Traveler','Finish 50 games','rare','games',50],['g3','Life on the Road','Finish 250 games','epic','games',250],
 ['f1','Sharp Eye','100 first-try answers','common','firstTry',100],['f2','Eagle Eye','1,000 first-try answers','rare','firstTry',1000],['f3','Never Lost','5,000 first-try answers','epic','firstTry',5000],
 ['m1','Familiar Ground','Master 25 countries','common','mastered',25],['m2','Well Travelled','Master 100 countries','rare','mastered',100],['m3','The Whole Atlas','Master all 197 countries','legendary','mastered',197],
 ['fl1','Flag Spotter','50 flags right first try','common','flags',50],['fl2','Vexillologist','300 flags right first try','rare','flags',300],
 ['c1','Capital Clerk','50 capitals right first try','common','caps',50],['c2','Capital Scholar','300 capitals right first try','rare','caps',300],
 ['s1','On Fire','A 10× first-try streak','rare','bestStreak',10],['s2','Unstoppable','A 25× streak','epic','bestStreak',25],['s3','Untouchable','A 50× streak','legendary','bestStreak',50],
 ['p1','Flawless','A perfect round of 10 or more','rare','perfect',1],['p2','Perfectionist','10 perfect rounds','epic','perfect',10],
 ['d1','Habit','3-day daily streak','common','daily',3],['d2','Dedicated','7-day daily streak','rare','daily',7],['d3','Devotee','30-day daily streak','legendary','daily',30],
 ['sv1','Survivor','30 right in one Survival run','rare','survBest',30],['sv2','Last One Standing','75 in one Survival run','epic','survBest',75],
 ['l1','Student','Finish 3 lessons','common','lessons',3],['l2','Scholar','Finish 10 lessons','rare','lessons',10],['l3','Professor','Finish every lesson','epic','lessons',24],
 ['k1','Journeyman','Earn 25 career stars','rare','cstars',25],['k2','Legend of the Map','Earn 90 career stars','legendary','cstars',90],
 ['a1','Provincial','Play 3 states & provinces maps','common','adm',3],['a2','Federalist','Play all 12 states & provinces maps','epic','adm',12],
 ['h1','Hot Streak','Solve 10 Hot & Cold mysteries','common','hotcold',10],['h2','Bloodhound','Solve 50 mysteries','rare','hotcold',50],
 ['t1','Time Traveler','25 Time Machine answers right','rare','hist',25],['q1','Quiz Night','50 trivia answers right','common','trivia',50],
 ['sp1','Quick Draw','Score 2,000 in a Speed Round','rare','speedBest',2000],['sp2','Lightning','Score 2,600 in a Speed Round','epic','speedBest',2600],
 ['n1','Century','Name 100 countries in Name Them All (World)','rare','typeWorld',100],['n2','All 197','Name every country in Name Them All','legendary','typeWorld',197],
 ['lv1','Navigator','Reach level 10','rare','level',10],['lv2','Cartographer','Reach level 21','epic','level',21],['lv3','Atlas Master','Reach level 36','legendary','level',36]];
const achState=()=>Object.fromEntries(ACH.map(a=>[a[0],Math.min(val(a[4]),a[5])]));
let STN=0;const GLY={bestStreak:'M30 17c4 6 8 9 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-4 0-8 1-12z',flags:'M23 16v28M23 17h15l-3 5 3 5H23',caps:'M30 15l3.5 9.5 10 .3-7.9 6.1 2.9 9.6-8.5-5.7-8.5 5.7 2.9-9.6-7.9-6.1 10-.3z',cstars:'M30 15l3.5 9.5 10 .3-7.9 6.1 2.9 9.6-8.5-5.7-8.5 5.7 2.9-9.6-7.9-6.1 10-.3z',games:'M30 14v32M14 30h32M30 14l3 13 13 3-13 3-3 13-3-13-13-3 13-3z',mastered:'M30 14a16 16 0 1 0 .1 0M14 30h32M30 14c-6 5-6 27 0 32M30 14c6 5 6 27 0 32',typeWorld:'M30 14a16 16 0 1 0 .1 0M14 30h32M30 14c-6 5-6 27 0 32M30 14c6 5 6 27 0 32',lessons:'M16 20c5-2 10-2 14 1 4-3 9-3 14-1v21c-5-2-10-2-14 1-4-3-9-3-14-1zM30 21v21',level:'M17 39l-2-17 8 7 7-11 7 11 8-7-2 17z',daily:'M30 22a8 8 0 1 0 .1 0M30 14v4M30 42v4M14 30h4M42 30h4M19 19l3 3M38 38l3 3M19 41l3-3M38 22l3-3',firstTry:'M30 16a14 14 0 1 0 .1 0M30 22a8 8 0 1 0 .1 0M30 28a2 2 0 1 0 .1 0',perfect:'M20 31l7 7 14-15',speedBest:'M33 14l-12 18h9l-3 14 12-18h-9z',survBest:'M30 15l13 5v9c0 8-6 14-13 17-7-3-13-9-13-17v-9z',hotcold:'M30 16a14 14 0 1 0 .1 0M30 30l8-8M30 30a2 2 0 1 0 .1 0',hist:'M22 15h16M22 45h16M24 15c0 9 12 9 12 15s-12 6-12 15M36 15c0 9-12 9-12 15s12 6 12 15',trivia:'M24 24a6 6 0 1 1 9 5c-2 1-3 2-3 5M30 40v1',adm:'M16 18l9-3 10 3 9-3v27l-9 3-10-3-9 3zM25 15v27M35 18v27'};
const STAMP=(a,on)=>{const id='sp'+(STN++),t=a[1].toUpperCase(),r=a[3],g=GLY[a[4]]||GLY.games;
  const frame=r==='legendary'?`<path class="fr" d="${Array.from({length:24},(_,k)=>{const an=k/24*Math.PI*2,rr=k%2?25.5:28.5;return(k?'L':'M')+(30+Math.cos(an)*rr).toFixed(1)+' '+(30+Math.sin(an)*rr).toFixed(1)}).join('')}z"/>`:r==='epic'?`<path class="fr" d="M30 2.5l7.6 3.3 8.3.2 5.7 6 7 4.4-.6 8.3 2.5 7.9-4.7 6.8-1.9 8.1-7.6 3.3-5.5 6.2-8.3-.4-7.5 3.5-7.6-3.3-8.3-.2-5.7-6-7-4.4.6-8.3-2.5-7.9 4.7-6.8 1.9-8.1 7.6-3.3 5.5-6.2 8.3.4z" transform="scale(.93) translate(2.3 2.3)"/>`:`<circle class="fr" cx="30" cy="30" r="27.5"/>`;
  return `<svg viewBox="0 0 60 60" class="stamp r-${r} ${on?'on':''}"><defs><path id="${id}" d="M30 30m-19.5 0a19.5 19.5 0 1 1 39 0a19.5 19.5 0 1 1-39 0"/></defs>${frame}<circle class="in" cx="30" cy="30" r="24"/><circle class="in2" cx="30" cy="30" r="14.5"/><text class="ct"><textPath href="#${id}" startOffset="${r==='common'?'2%':'0%'}" textLength="118" lengthAdjust="spacingAndGlyphs">${esc(t.length>16?t.slice(0,16):t)} ✦ ${esc(t.length>16?'':R4[r].toUpperCase())}</textPath></text><g transform="translate(30 30) scale(.62) translate(-30 -30)"><path class="gl" d="${g}"/></g></svg>`};
HOOK.ach=()=>({ACH,val,STAMP,R4});

/* ===== stats + recap ===== */
let LAST=null;const prevFin=HOOK.finished;
HOOK.finished=(g,c)=>{const before=achState(),lv0=HOOK.level();const out=prevFin?prevFin(g,c):[];
  const s=ST();const ft=g.type==='type'?g.found.size:Object.values(g.res).filter(v=>v===1).length;
  s.games=(s.games||0)+1;s.time=(s.time||0)+Math.round(c.secs);s.firstTry=(s.firstTry||0)+ft;
  if(['flag','fbuild'].includes(g.mode))s.flags=(s.flags||0)+ft;if(['capquiz','cappin','hotcap'].includes(g.mode))s.caps=(s.caps||0)+ft;
  if(g.mode==='trivia')s.trivia=(s.trivia||0)+ft;if(g.mode==='hist')s.hist=(s.hist||0)+ft;if(['hotcold','hotcap'].includes(g.mode))s.hotcold=(s.hotcold||0)+(g.scores||[]).filter(x=>x>0).length;
  if(g.mode==='survival')s.survBest=Math.max(s.survBest||0,ft);if(g.mode==='speedq')s.speedBest=Math.max(s.speedBest||0,c.score);
  if(c.pct===100&&c.n>=10)s.perfect=(s.perfect||0)+1;s.bestStreak=Math.max(s.bestStreak||0,g.bestCombo||0);
  if(isAdm(g.reg)){s.adm=[...new Set([...(s.adm||[]),g.reg])]}if(g.mode==='type'&&g.reg==='world')s.typeWorld=Math.max(s.typeWorld||0,ft);
  let xp=ft*10+(c.pct===100&&c.n>=10?50:0)+Math.floor((g.bestCombo||0)/5)*10+(g.career?25:0);if(g.practice&&!g.career&&g.mode!=='lquiz')xp=Math.round(xp/2);
  s.xp=(s.xp||0)+xp;store.set('stats',s);const coins=Math.floor(xp/8);store.set('coins',store.get('coins',0)+coins);
  let car=null;if(g.career){const C=store.get('career',{}),st=c.pct>=95?3:c.pct>=80?2:c.pct>=60?1:0,old=C[g.career]||0;if(st>old){C[g.career]=st;store.set('career',C)}car={node:g.career,stars:st,old}}
  if(g.mode==='lquiz'&&g.lesson){const L=store.get('lessons',{}),st=c.pct>=95?3:c.pct>=80?2:c.pct>=50?1:0;if(st>(L[g.lesson]||0)){L[g.lesson]=st;store.set('lessons',L)}}
  LAST={before,after:achState(),lv0,lv1:HOOK.level(),xp,coins,car,newB:out};return out};
HOOK.recap=(g)=>{const L=LAST;if(!L)return;LAST=null;const box=document.createElement('div');box.className='recap';
  const ups=ACH.filter(a=>L.after[a[0]]>=a[5]&&L.before[a[0]]<a[5]);
  const prog=ACH.filter(a=>L.after[a[0]]<a[5]&&L.after[a[0]]>L.before[a[0]]).sort((a,b)=>L.after[b[0]]/b[5]-L.after[a[0]]/a[5]);
  const near=prog.length?[]:ACH.filter(a=>L.after[a[0]]<a[5]).sort((a,b)=>L.after[b[0]]/b[5]-L.after[a[0]]/a[5]).slice(0,2);
  const rows=[...ups,...prog,...near].slice(0,4);
  const {lv0,lv1}=L,f0=(L.lv0.xp-lv0.from)/(lv0.to-lv0.from),lvUp=lv1.l>lv0.l;
  box.innerHTML=`<div class="xpline"><div class="xpl"><span class="lvl">${lv0.l}</span><span><b>${esc(lv0.rank)}</b><small>Level ${lv0.l}</small></span></div><div class="xpbar"><i style="width:${f0*100}%"></i></div><div class="xpr">+${L.xp} XP${L.coins?` · +${L.coins} <span class="coin"></span>`:''}</div></div>
  ${L.car?`<div class="carline">${[1,2,3].map(k=>`<span class="cstar ${k<=L.car.stars?'on':''}" style="--d:${k*180}ms"></span>`).join('')}<span>${L.car.stars>L.car.old?(L.car.stars?'New career best':''):'Career stage'}${L.car.stars===0?' · score 60% for a star':''}</span></div>`:''}
  ${rows.length?`<div class="achs">${rows.map(a=>{const b=L.before[a[0]],n=L.after[a[0]],up=n>=a[5];return `<div class="arow r-${a[3]} ${up?'up':''}" data-id="${a[0]}">${STAMP(a,up)}<div class="am"><div><b>${esc(a[1])}</b><span class="rar">${R4[a[3]]}</span></div><small>${esc(a[2])}</small><div class="abar"><i style="width:${b/a[5]*100}%" data-to="${n/a[5]*100}"></i></div></div><span class="anum">${n.toLocaleString('en-US')}/${a[5].toLocaleString('en-US')}</span></div>`}).join('')}</div>`:''}`;
  const card=$('#rcard'),rs=card.querySelector('.rstats');if(rs)rs.after(box);else card.appendChild(box);
  setTimeout(()=>{const xb=box.querySelector('.xpbar i');if(lvUp){xb.style.width='100%';setTimeout(()=>{box.querySelector('.lvl').textContent=lv1.l;box.querySelector('.xpl b').textContent=lv1.rank;box.querySelector('.xpl small').textContent='Level '+lv1.l;box.querySelector('.xpline').classList.add('lup');xb.style.transition='none';xb.style.width='0';void xb.offsetWidth;xb.style.transition='';xb.style.width=((lv1.xp-lv1.from)/(lv1.to-lv1.from)*100)+'%';tone(523,.15);tone(659,.15,'sine',.06,.12);tone(1046,.3,'sine',.05,.24);toast(`Level up! You're now a <b>${esc(lv1.rank)}</b> (level ${lv1.l})`,2600)},900)}else xb.style.width=((lv1.xp-lv1.from)/(lv1.to-lv1.from)*100)+'%'},500);
  box.querySelectorAll('.abar i').forEach((el,k)=>setTimeout(()=>{el.style.width=el.dataset.to+'%';const row=el.closest('.arow');if(row.classList.contains('up'))setTimeout(()=>{row.classList.add('pop');tone(784,.12);tone(1175,.2,'sine',.05,.08)},1100)},800+k*350))};

/* ===== question generator (trivia + speed rounds) ===== */
function uniq(get){const m={};for(const i of QL()){for(const v of [].concat(get(i)||[])){(m[v]=m[v]||[]).push(i)}}return Object.entries(m).filter(([k,v])=>v.length===1&&k).map(([k,v])=>[k,v[0]])}
let U=null;const prepU=()=>U||(U={cur:uniq(i=>(i.cur||[]).map(c=>c.replace(/\s*\(.*\)$/,''))),lang:uniq(i=>(i.lang||[]).filter(l=>!/^(English|French|Spanish|Arabic|Portuguese|Russian|German)$/.test(l))),hello:uniq(i=>i.x?.h?.[0]),peak:uniq(i=>i.x?.hp&&!/^(Unnamed|Near )/.test(i.x.hp[0])?i.x.hp[0]:null)});
const O4=(i,pool=QL())=>pick([i,...near3(i,pool)],4).map(o=>({id:o.id,l:o.name,f:o.c2}));
const QG={
 pop:()=>{const [a,b]=pick(QL().filter(i=>i.pop>2e5),2);const w=a.pop>b.pop?a:b;return{t:'Bigger?',q:'Which country has more people?',duel:1,opts:[a,b].map(o=>({id:o.id,l:o.name,f:o.c2})),ans:w.id,ex:`${a.name} ${fmt(a.pop)} · ${b.name} ${fmt(b.pop)}`}},
 area:()=>{const [a,b]=pick(QL().filter(i=>i.area>500),2);const w=a.area>b.area?a:b;return{t:'Bigger?',q:'Which country is larger by area?',duel:1,opts:[a,b].map(o=>({id:o.id,l:o.name,f:o.c2})),ans:w.id,ex:`${a.name} ${Math.round(a.area).toLocaleString('en-US')} km² · ${b.name} ${Math.round(b.area).toLocaleString('en-US')} km²`}},
 landmark:()=>{const i=pick(QL().filter(x=>x.x?.l),1)[0],lm=i.x.l[RNG()<.5?0:1];return{t:'Landmark',q:`Which country is home to ${lm[0]}?`,sub:lm[1],opts:O4(i),ans:i.id,ex:`${lm[0]}: ${lm[1]}`}},
 cur:()=>{const [c,i]=pick(prepU().cur,1)[0];return{t:'Currency',q:`Which country uses the ${c}?`,opts:O4(i),ans:i.id,ex:`${i.name} pays in the ${c}`}},
 lang:()=>{const [l,i]=pick(prepU().lang,1)[0];return{t:'Language',q:`Where is ${l} an official language?`,opts:O4(i),ans:i.id,ex:`${l} is spoken in ${i.name}`}},
 hello:()=>{const [h,i]=pick(prepU().hello,1)[0];return{t:'Say hello',q:`Where might someone greet you with "${h}"?`,opts:O4(i),ans:i.id,ex:`"${h}" is ${i.x.h[1]} for hello`}},
 peak:()=>{const [p,i]=pick(prepU().peak,1)[0];return{t:'Highest point',q:`Whose highest point is ${p}?`,opts:O4(i),ans:i.id,ex:`${p}, ${i.x.hp[1].toLocaleString('en-US')} m`}},
 capital:()=>{const i=pick(QL().filter(x=>x.cap?.length),1)[0];return{t:'Capital',q:`${i.cap[0]} is the capital of…`,opts:O4(i),ans:i.id,ex:`${i.cap[0]}, ${i.name}`}},
 capof:()=>{const i=pick(QL().filter(x=>x.cap?.length),1)[0];const os=pick([i,...near3(i,QL().filter(x=>x.cap?.length))],4);return{t:'Capital',q:`What is the capital of ${i.name}?`,opts:os.map(o=>({id:o.id,l:o.cap[0]})),ans:i.id,ex:`${i.cap[0]}, ${i.name}`}},
 flag:()=>{const i=pick(QL().filter(x=>FLAGS[x.c2]),1)[0];return{t:'Flag',q:'Whose flag is this?',img:i.c2,opts:O4(i).map(o=>({...o,f:null})),ans:i.id,ex:i.x?.f||i.name}}};
function genQs(n,kinds){const out=[],seen=new Set();let guard=0;while(out.length<n&&guard++<n*12){const k=kinds[out.length%kinds.length];let q;try{q=QG[k]()}catch(e){continue}if(!q||seen.has(q.ans+q.t))continue;seen.add(q.ans+q.t);out.push(q)}return pick(out,out.length)}
function qHTML(q){return `<span class="ktag">${esc(q.t)}</span><div class="p-ask">${esc(q.q)}</div>${q.sub?`<div class="qsub">${esc(q.sub)}</div>`:''}${q.img?flagImg(q.img,'p-flag'):''}
  <div class="choices ${q.duel?'duel':''}">${q.opts.map((o,k)=>`<button data-o="${o.id}"><kbd>${k+1}</kbd>${o.f?flagImg(o.f,'qf'):''}<span>${esc(o.l)}</span></button>`).join('')}</div>`}
function qGame(cfg){G.type=cfg.type;G.noMissList=true;G.tick=tickClock;G.pool=QL().map(i=>i.id);const Q=genQs(cfg.n,cfg.kinds);G.items=Q.map((_,k)=>'q'+k);G.pts=0;
  G.custom=()=>{const n=G.items.length,ok=G.items.filter(q=>G.res[q]===1).length,pct=Math.round(ok/n*100);return cfg.timed?{pct,big:G.pts.toLocaleString('en-US'),label:`${ok} of ${n} right · ${G.pts.toLocaleString('en-US')} points`,score:G.pts}:{pct,big:pct+'%',label:`${ok} of ${n} right`,score:pct}};
  let timer=null;const me=G;const done=()=>{clearTimeout(timer)};G.cleanup=done;
  G.show=()=>{if(G!==me)return;done();const q=Q[G.idx];G.t1=performance.now();P.innerHTML=qHTML(q)+(cfg.timed?`<div class="tbar"><i style="animation-duration:${cfg.timed}s"></i></div><div class="p-row"><span>Score <b>${G.pts.toLocaleString('en-US')}</b></span></div>`:'')+progressHTML();swap();
    let lock=false;const finishQ=(ok,b)=>{lock=true;done();P.querySelectorAll('[data-o]').forEach(x=>{if(x.dataset.o===q.ans)x.classList.add('y')});if(b&&!ok)b.classList.add('n');
      const t=(performance.now()-G.t1)/1000;let gain=0;if(ok){gain=cfg.timed?100+Math.round(100*Math.max(0,(cfg.timed-t)/cfg.timed)):0;G.pts+=gain;sOk()}else sBad();
      markQ('q'+G.idx,ok?1:4);if(q.ans&&INFO[q.ans]){bumpRec(q.ans,ok);setCls(q.ans,ok?'ok1':'fail');popLabel(q.ans);if(!cfg.timed)flyTo(q.ans,.3,6,700)}
      P.insertAdjacentHTML('beforeend',`<div class="cres ${ok?'good':''}">${ok?(cfg.timed?`+${gain} · ${t.toFixed(1)}s`:'Correct'):cfg.timed&&!b?'Out of time':'Not quite'} · ${esc(q.ex)}</div>`);
      setTimeout(()=>{if(q.ans)setCls(q.ans,'');next()},cfg.timed?1300:2300)};
    P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;finishQ(b.dataset.o===q.ans,b)});
    if(cfg.timed)timer=setTimeout(()=>{if(!lock)finishQ(false,null)},cfg.timed*1000)};
  const next=()=>{if(!G||G!==me)return;G.idx++;if(!cfg.timed)resetZoom(500);if(G.idx>=G.items.length)return finish();G.show()};
  later(G.show,450)}
EXT.trivia=()=>qGame({type:'trivia',n:12,kinds:['pop','landmark','cur','area','lang','hello','peak','capital']});
EXT.speedq=()=>qGame({type:'speedq',n:15,timed:6,kinds:['flag','capof','capital','pop','flag','landmark','area','capof']});

/* ===== hints (Pin the Country only) ===== */
const HINTS=[['glow','Region glow',10,'Lights up the part of the world it is in'],['nb','Neighbors',15,'Flashes the countries around it'],['near','Narrow down',25,'Fades out most wrong answers']];
HOOK.hintBar=()=>G&&(G.mode==='pin'||(G.career&&G.type==='pin'&&!G.variant))?`<div class="hints">${HINTS.map(h=>`<button class="hint" data-h="${h[0]}" title="${h[3]}"><span>${h[1]}</span><b>${h[2]}<i class="coin"></i></b></button>`).join('')}<span class="wallet">${store.get('coins',0)}<i class="coin"></i></span></div>`:'';
HOOK.hintBind=()=>{P.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const h=HINTS.find(x=>x[0]===b.dataset.h),c=store.get('coins',0);if(c<h[2])return toast(`You need ${h[2]} coins. You earn coins by playing any mode.`,2200);
  const i=cur();if(!i)return;store.set('coins',c-h[2]);G.hinted=true;b.disabled=true;P.querySelector('.wallet').innerHTML=`${c-h[2]}<i class="coin"></i>`;tone(880,.06);
  const S=new Set(G.pool);
  if(h[0]==='glow'){const sub=quizList('world').filter(x=>x.sub===i.sub&&S.has(x.id));sub.forEach(x=>elsOf(x.id).classed('hglow',true));setTimeout(()=>sub.forEach(x=>elsOf(x.id).classed('hglow',false)),4000)}
  if(h[0]==='nb'){const nb=(i.bord||[]).filter(x=>FBY[x]);if(!nb.length){toast('An island with no land neighbors. The region glow lights up instead.');quizList('world').filter(x=>x.sub===i.sub).forEach(x=>elsOf(x.id).classed('hglow',true));return}nb.forEach(x=>{elsOf(x).classed('hglow',true);popLabel(x)});setTimeout(()=>nb.forEach(x=>elsOf(x).classed('hglow',false)),4000)}
  if(h[0]==='near'){const c0=d3.geoCentroid(mainPart(FBY[i.id]));G.pool.filter(x=>x!==i.id&&!G.done.has(x)&&FBY[x]).forEach(x=>{if(d3.geoDistance(d3.geoCentroid(mainPart(FBY[x])),c0)>.25)elsOf(x).classed('hfade',true)});G.faded=true}})};
HOOK.hintClear=()=>{gW&&gW.selectAll('.hfade').classed('hfade',false)};

/* ===== lessons ===== */
const SUBN={'Southeast Europe':'Southeast Europe & the Balkans','Australia and New Zealand':'Australia & New Zealand','North America':'Northern America'};
const subList=()=>{const m={};for(const i of QL())if(i.sub)(m[i.sub]=m[i.sub]||[]).push(i);return m};
const SUBREG={};HOOK.subreg=SUBREG;
function ensureSub(sub){const k='sub-'+sub.replace(/[^A-Za-z]/g,'');if(SUBREG[k])return k;const ids=subList()[sub]||[];
  const fs=ids.map(i=>mainPart(FBY[i.id])).filter(Boolean);let b=d3.geoBounds({type:'FeatureCollection',features:fs});let[[x0,y0],[x1,y1]]=b;if(x1<x0)x1+=360;
  const pad=Math.max(4,(x1-x0)*.12),py=Math.max(3,(y1-y0)*.12);SUBREG[k]={name:SUBN[sub]||sub,rot:-(x0+x1)/2,box:[[x0-pad,Math.max(-80,y0-py)],[x1+pad,Math.min(84,y1+py)]],sub};
  for(const i of ids)if(!i.tags.includes(k))i.tags.push(k);return k}
HOOK.ensureSub=ensureSub;
let LES=null;const lc=document.createElement('div');lc.id='lcard';lc.className='glass paper';$('#stage').appendChild(lc);
function startLesson(sub){const ids=(subList()[sub]||[]).slice().sort((a,b)=>(a.lab?.[0]??0)-(b.lab?.[0]??0)).map(i=>i.id);const r=ensureSub(sub);
  stopGame();closePanel();MODE='explore';G=null;LES={sub,ids,i:-1,seen:new Set(),r};enterStage();HOOK.gameStart?.(null,'lessons');$('#prompt').style.display='none';$('#xbar').style.display='none';$('#dice').style.display='none';
  setRegionView(r,true);setTimeout(()=>lessonSlide(-1),500);lc.classList.add('on')}
HOOK.lcap=k=>{if(!gFx)return;const g=gFx.select('.lcap');if(g.empty())return;const p=g.datum();g.selectAll('circle.pulse').attr('r',4/k);g.selectAll('circle:not(.pulse)').attr('r',5/k).style('stroke-width',2/k);g.select('text').attr('x',p[0]+8/k).attr('y',p[1]+4/k).style('font-size',13/k+'px')};function capMark(i){gFx&&gFx.selectAll('.lcap').remove();if(!i.capLL)return;const p=proj(i.capLL);if(!p)return;const g=gFx.append('g').attr('class','lcap').datum(p);[0,1].forEach(n=>g.append('circle').attr('cx',p[0]).attr('cy',p[1]).attr('r',4/K).attr('class','pulse').style('animation-delay',n*.7+'s'));
  g.append('circle').attr('cx',p[0]).attr('cy',p[1]).attr('r',5/K).style('fill','#fff').style('stroke','#2a2218').style('stroke-width',2/K);g.append('text').attr('x',p[0]+8/K).attr('y',p[1]+4/K).text(i.cap[0]).attr('class','lcapt').style('font-size',13/K+'px')}
function lessonSlide(n){if(!LES)return;LES.i=n;const L=LES,ids=L.ids,dots=`<div class="ldots">${['intro',...ids,'quiz'].map((x,k)=>`<i class="${k-1===n?'on':k-1<n?'done':''}"></i>`).join('')}</div>`;
  gW.selectAll('.sel').classed('sel',false);gW.selectAll('.lseen').classed('lseen',false);L.seen.forEach(id=>elsOf(id).classed('lseen',true));
  const nav=(prev,next,nl='Next')=>`<div class="lnav">${prev?'<button class="btn" id="lprev">Back</button>':'<span></span>'}<button class="btn pri" id="lnext">${nl}</button></div>`;
  if(n===-1){resetZoom(600);gFx&&gFx.selectAll('.lcap').remove();
    lc.innerHTML=`<div class="lkick">Lesson</div><h2>${esc(SUBN[L.sub]||L.sub)}</h2><p>${ids.length} countries, about ${Math.max(2,Math.round(ids.length*.6))} minutes. We'll visit each one, then finish with a short quiz.</p><div class="lflags">${ids.map(id=>flagImg(INFO[id].c2)).join('')}</div>${dots}${nav(0,1,'Start the tour')}`}
  else if(n<ids.length){const i=INFO[ids[n]],x=i.x||{};L.seen.add(i.id);elsOf(i.id).classed('sel',true).classed('lseen',true);flyTo(i.id,.42,9);capMark(i);popLabel(i.id);if(window.__set?.speak)HOOK.say?.(i.name+'. Capital: '+(i.cap[0]||''));
    lc.innerHTML=`<div class="lhead">${flagImg(i.c2,'lflag')}<div><div class="lkick">${n+1} of ${ids.length}</div><h2>${esc(i.name)}</h2><div class="lcapl">Capital <b>${esc(i.cap[0]||'—')}</b></div></div></div>
     <div class="lfacts"><span><small>People</small><b>${fmt(i.pop)}</b></span><span><small>Area</small><b>${i.area?Math.round(i.area).toLocaleString('en-US')+' km²':'—'}</b></span><span><small>Speaks</small><b>${esc((i.lang||[]).slice(0,2).join(', ')||'—')}</b></span></div>
     ${i.facts?.[0]?`<p class="lfact">${esc(i.facts[0])}</p>`:''}
     ${x.l?`<div class="llm"><small>Don't miss</small><b>${esc(x.l[0][0])}</b> <span>${esc(x.l[0][1])}</span></div>`:''}
     <div class="lmini">${x.h?`<span>Hello: <b>${esc(x.h[0])}</b></span>`:''}${x.hp?`<span>Highest: <b>${esc(x.hp[0])}</b> ${x.hp[1].toLocaleString('en-US')} m</span>`:''}</div>
     ${dots}${nav(1,1,n===ids.length-1?'Finish tour':'Next')}`;
    if(n>0&&n%4===3)L.check=true}
  else{resetZoom(600);gFx&&gFx.selectAll('.lcap').remove();const st=store.get('lessons',{})[L.sub]||0;
    lc.innerHTML=`<div class="lkick">Tour complete</div><h2>${esc(SUBN[L.sub]||L.sub)}</h2><p>Now see what stuck. ${Math.min(8,ids.length+2)} quick questions on the map, flags and capitals.</p>${st?`<div class="lmini"><span>Best: ${'★'.repeat(st)}${'☆'.repeat(3-st)}</span></div>`:''}${dots}<div class="lnav"><button class="btn" id="lprev">Back</button><button class="btn pri" id="lquiz">Take the quiz</button></div>`;
    $('#lquiz').onclick=()=>{const sub=L.sub,ids2=L.ids.slice(),r=L.r;HOOK.leave();startGame('lquiz',r,ids2);G.lesson=sub}}
  const pv=$('#lprev'),nx=$('#lnext');if(pv)pv.onclick=()=>lessonSlide(n-1);
  if(nx)nx.onclick=()=>{if(L.check&&n>=0&&n<ids.length){L.check=false;return lessonCheck(n)}lessonSlide(n+1)}}
function lessonCheck(n){const L=LES,pool=[...L.seen],t=pick(pool,1)[0],i=INFO[t];L.want=t;resetZoom(500);gW.selectAll('.sel').classed('sel',false);gFx&&gFx.selectAll('.lcap').remove();
  lc.innerHTML=`<div class="lkick">Quick check</div><h2>Where is ${esc(i.name)}?</h2><p>Click it on the map.</p><div class="lnav"><span></span><button class="btn" id="lskip">Skip</button></div>`;$('#lskip').onclick=()=>{L.want=null;lessonSlide(n+1)}}
const prevPick=HOOK.pick;HOOK.pick=(id,e)=>{if(LES){if(LES.want){if(id===LES.want){setCls(id,'ok1');setTimeout(()=>setCls(id,''),900);ripple(e,'#2f6f6a');sOk();const n=LES.i;LES.want=null;lc.insertAdjacentHTML('beforeend','<div class="cres good">Nice. Moving on.</div>');setTimeout(()=>lessonSlide(n+1),900)}else{flash(id);sBad();ringAt(LES.want);toast(`That's ${esc(INFO[id]?.name||'')}`,1000)}}else toast(esc(INFO[id]?.name||''),900);return true}return prevPick?prevPick(id,e):false};
HOOK.leave=()=>{if(LES){LES=null;lc.classList.remove('on');gFx&&gFx.selectAll('.lcap').remove();gW&&gW.selectAll('.lseen').classed('lseen',false)}};
document.addEventListener('keydown',e=>{if(!LES||e.target.matches('input'))return;if(e.key==='ArrowRight')$('#lnext')?.click();if(e.key==='ArrowLeft')$('#lprev')?.click()});
EXT.lquiz=()=>{const ids=G.items.slice(),kinds=['pin','flag','capquiz','pin','outline','cappin','pin','flag'];const n=Math.min(8,ids.length+2);const rs=[];for(let k=0;k<n;k++){const id=ids[k%ids.length];let kd=kinds[k];if((kd==='capquiz'||kd==='cappin')&&!INFO[id].cap?.length)kd='pin';rs.push({id,k:kd})}
  const seen=new Set(),rounds=rs.filter(r=>{const key=r.id+r.k;if(seen.has(key))return false;seen.add(key);return true});G.lessonIds=ids;HOOK.mix(rounds);G.pool=ids;G.items=rounds.map(r=>r.id)};
function drawLessons(){const L=store.get('lessons',{}),m=subList(),subs=Object.keys(m).sort((a,b)=>{const ra=m[a][0].reg,rb=m[b][0].reg;return ra===rb?a.localeCompare(b):ra.localeCompare(rb)});let lastR='';
  $('#lesList').innerHTML=subs.map((s,n)=>{const r=m[s][0].reg,head=r!==lastR?`<div class="lgrp">${esc(r)}</div>`:'';lastR=r;const k=ensureSub(s),st=L[s]||0;return head+`<button class="lsn" data-sub="${esc(s)}" style="--d:${n*20}ms">${thumbSub(k)}<span><b>${esc(SUBN[s]||s)}</b><small>${m[s].length} countries</small></span><span class="lst">${st?'★'.repeat(st)+'☆'.repeat(3-st):'New'}</span></button>`}).join('')}
const TH2={};function thumbSub(k){if(TH2[k])return TH2[k];const R=SUBREG[k],fs=quizList('world').filter(i=>i.tags.includes(k)).map(i=>FBY[i.id]);const pr=d3.geoNaturalEarth1().rotate([R.rot,0]).fitExtent([[3,3],[77,51]],{type:'FeatureCollection',features:fs.map(mainPart)});const p=d3.geoPath(pr);return TH2[k]=`<svg viewBox="0 0 80 54">${fs.map(f=>`<path d="${p(f)}"/>`).join('')}</svg>`}
HOOK.lessons=()=>{drawLessons();showScr('sLes')};
$('#lesList')?.addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(b){tone(560,.06);startLesson(b.dataset.sub)}});
HOOK.startLesson=startLesson;

/* ===== career ===== */
const N=(id,m,r,t,o={})=>({id,m,r,t,...o}),LS=(sub)=>({id:'les-'+sub.replace(/[^A-Za-z]/g,''),lesson:sub,t:'Lesson: '+(SUBN[sub]||sub)});
const CH=[
 {k:'eu',t:'Europe',c:'#3d6a8a',need:0,nodes:[LS('Western Europe'),LS('Northern Europe'),LS('Southern Europe'),LS('Central Europe'),LS('Southeast Europe'),LS('Eastern Europe'),N('eu1','pin','europe','Pin Europe'),N('eu2','flag','europe','Flags of Europe'),N('eu3','capquiz','europe','Capitals of Europe'),N('eu4','type','europe','Name all of Europe',{boss:1})]},
 {k:'am',t:'The Americas',c:'#8a4b2f',need:10,nodes:[LS('North America'),LS('Central America'),LS('Caribbean'),LS('South America'),N('am1','pin','namerica','Pin North & Central America'),N('am2','pin','samerica','Pin South America'),N('am3','flag','americas','Flags of the Americas'),N('am4','capquiz','americas','Capitals of the Americas'),N('am5','type','americas','Name all of the Americas',{boss:1})]},
 {k:'as',t:'Asia',c:'#7a5a1f',need:22,nodes:[LS('Western Asia'),LS('Central Asia'),LS('Southern Asia'),LS('Eastern Asia'),LS('South-Eastern Asia'),N('as1','pin','asia','Pin Asia'),N('as2','flag','asia','Flags of Asia'),N('as3','capquiz','asia','Capitals of Asia'),N('as4','outline','asia','Shapes of Asia'),N('as5','type','asia','Name all of Asia',{boss:1})]},
 {k:'af',t:'Africa',c:'#9b5a24',need:36,nodes:[LS('Northern Africa'),LS('Western Africa'),LS('Middle Africa'),LS('Eastern Africa'),LS('Southern Africa'),N('af1','pin','africa','Pin Africa'),N('af2','flag','africa','Flags of Africa'),N('af3','capquiz','africa','Capitals of Africa'),N('af4','border','africa','Borders of Africa'),N('af5','type','africa','Name all of Africa',{boss:1})]},
 {k:'oc',t:'Oceania & the Islands',c:'#2f6f6a',need:52,nodes:[LS('Australia and New Zealand'),LS('Melanesia'),LS('Micronesia'),LS('Polynesia'),N('oc1','pin','oceania','Pin Oceania'),N('oc2','pin','caribbean','Pin the Caribbean'),N('oc3','pin','pacific','Pin the Pacific islands'),N('oc4','flag','oceania','Flags of Oceania'),N('oc5','survival','oceania','Island survival',{boss:1})]},
 {k:'wo',t:'The Whole World',c:'#6a2f3f',need:68,nodes:[N('wo1','pin','world','Pin the World'),N('wo2','flag','world','Flags of the World'),N('wo3','capquiz','world','Capitals of the World'),N('wo4','hotcold','world','Hot & Cold'),N('wo5','speed','europe','Speedrun Europe'),N('wo6','type','world','Name all 197',{boss:1})]}];
const PATHS=[
 {k:'sh',t:'Shapes',c:'#5a6a2f',why:'Master 30 countries',ok:()=>val('mastered')>=30,prog:()=>`${val('mastered')}/30`,nodes:[N('sh1','outline','europe','Shapes of Europe'),N('sh2','outline','africa','Shapes of Africa'),N('sh3','outline','americas','Shapes of the Americas'),N('sh4','outline','world','Shapes of the World')]},
 {k:'tm',t:'Time Traveler',c:'#6b4a7a',why:'Earn 15 career stars',ok:()=>val('cstars')>=15,prog:()=>`${val('cstars')}/15`,nodes:[N('tm1','hist','world','The world in 1914',{year:1914}),N('tm2','hist','world','The world in 1945',{year:1945}),N('tm3','hist','world','The world in 1960',{year:1960}),N('tm4','hist','world','The world in 1880',{year:1880})]},
 {k:'st',t:'States & Provinces',c:'#3f5a7a',why:'Get a star on any boss stage',ok:()=>CH.some(c=>c.nodes.some(n=>n.boss&&(store.get('career',{})[n.id]||0)>0)),prog:()=>'boss stars',nodes:[N('st1','pin','adm-USA','US states'),N('st2','capquiz','adm-USA','US state capitals'),N('st3','pin','adm-CAN','Canadian provinces'),N('st4','pin','adm-MEX','Mexican states'),N('st5','pin','adm-AUS','Australian states'),N('st6','pin','adm-BRA','Brazilian states'),N('st7','pin','adm-IND','Indian states'),N('st8','pin','adm-DEU','German states'),N('st9','pin','adm-JPN','Japanese prefectures')]},
 {k:'ea',t:'Earth Science',c:'#2f5a4a',why:'Reach level 6',ok:()=>val('level')>=6,prog:()=>`level ${val('level')}/6`,nodes:[N('ea1','nature','europe','Rivers & peaks of Europe'),N('ea2','nature','asia','Rivers & peaks of Asia'),N('ea3','city','europe','City pins: Europe'),N('ea4','trivia','world','Geo trivia'),N('ea5','nature','world','Rivers & peaks of the World'),N('ea6','city','world','City pins: World')]},
 {k:'ex',t:'Expert',c:'#7a2f2f',why:'Master 100 countries',ok:()=>val('mastered')>=100,prog:()=>`${val('mastered')}/100`,nodes:[N('ex1','border','world','Borders of the World'),N('ex2','speedq','world','Speed Round'),N('ex3','survival','world','World survival'),N('ex4','fbuild','world','Flag builder'),N('ex5','hotcap','world','Hot & Cold: Capitals')]}];
const nodeStars=n=>n.lesson?(store.get('lessons',{})[n.lesson]||0):(store.get('career',{})[n.id]||0);
const chStars=c=>c.nodes.reduce((a,n)=>a+nodeStars(n),0);const totStars=()=>CH.concat(PATHS).reduce((a,c)=>a+chStars(c),0);
const IC={pin:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',capquiz:'<path d="m12 3 2.6 5.6 6 .6-4.5 4 1.3 6L12 16l-5.4 3.2 1.3-6-4.5-4 6-.6z"/>',type:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',lesson:'<path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>'};
const nIc=n=>IC[n.lesson?'lesson':n.m]||MODES.find(m=>m.k===n.m)?.ic||IC.pin;
function drawCareer(){const tot=totStars(),C=store.get('career',{});let html=`<div class="ctop"><div><b>${tot}</b><small>stars</small></div><div><b>${HOOK.level().l}</b><small>${esc(HOOK.level().rank)}</small></div><div><b>${val('lessons')}</b><small>lessons</small></div></div>`;
  html+=CH.map((c,ci)=>{const open=tot>=c.need,st=chStars(c),mx=c.nodes.length*3;return `<section class="chap ${open?'':'lock'}" style="--c:${c.c}"><header><span class="cnum">${['I','II','III','IV','V','VI'][ci]}</span><div><h3>${esc(c.t)}</h3><small>${open?`${st} of ${mx} stars`:`Unlocks at ${c.need} stars · you have ${tot}`}</small></div></header>
   <div class="route">${c.nodes.map((n,k)=>{const s=nodeStars(n),pq=c.nodes.slice(0,k).filter(x=>!x.lesson).pop(),prevOk=n.lesson||!pq||nodeStars(pq)>0;const av=open&&(prevOk||s>0);
     return `<button class="stop ${s?'done':''} ${av?'':'dis'} ${n.boss?'boss':''}" data-node="${n.id}" ${av?'':'disabled'} title="${esc(n.t)}"><span class="sic"><svg viewBox="0 0 24 24">${nIc(n)}</svg></span><span class="sst">${[1,2,3].map(x=>`<i class="${x<=s?'on':''}"></i>`).join('')}</span><span class="snm">${esc(n.t.replace(/^Lesson: /,''))}</span></button>`}).join('')}</div></section>`}).join('');
  html+=`<h3 class="paths-h">Side paths</h3><p class="rec" style="margin:-6px 0 8px">These open up as your knowledge grows.</p>`+PATHS.map(c=>{const open=c.ok();return `<section class="chap side ${open?'':'lock'}" style="--c:${c.c}"><header><span class="cnum">✦</span><div><h3>${esc(c.t)}</h3><small>${open?`${chStars(c)} of ${c.nodes.length*3} stars`:`${esc(c.why)} · ${esc(c.prog())}`}</small></div></header>
   <div class="route">${c.nodes.map((n,k)=>{const s=nodeStars(n),av=open&&(k===0||nodeStars(c.nodes[k-1])>0||s>0);return `<button class="stop ${s?'done':''} ${av?'':'dis'}" data-node="${n.id}" ${av?'':'disabled'}><span class="sic"><svg viewBox="0 0 24 24">${nIc(n)}</svg></span><span class="sst">${[1,2,3].map(x=>`<i class="${x<=s?'on':''}"></i>`).join('')}</span><span class="snm">${esc(n.t)}</span></button>`}).join('')}</div></section>`}).join('');
  $('#carList').innerHTML=html}
const findNode=id=>CH.concat(PATHS).flatMap(c=>c.nodes).find(n=>n.id===id);
HOOK.career=()=>{drawCareer();showScr('sCareer')};
HOOK.careerSummary=()=>{const tot=totStars(),cur=CH.filter(c=>tot>=c.need).pop();return{tot,ch:cur?cur.t:'Europe',idx:CH.indexOf(cur)+1}};
$('#carList')?.addEventListener('click',e=>{const b=e.target.closest('[data-node]');if(!b||b.disabled)return;const n=findNode(b.dataset.node);tone(600,.07);
  if(n.lesson)return startLesson(n.lesson);if(n.year)HOOK.setYear?.(n.year);startGame(n.m,n.r);if(G){G.career=n.id;G.practice=false;if(n.boss)HOOK.boss?.(n)}});

/* ===== map styles ===== */
const applyStyle=()=>{const s=(window.__set&&window.__set.style)||'classic';document.documentElement.dataset.ms=s};applyStyle();HOOK.applyStyle=applyStyle;

/* ===== cloud save (claude.ai db, per person, private) ===== */
let CL=null,dirty=false,pushT=null,syncState='local';
const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith('terra:')&&k!=='terra:__at');
const snap=()=>{const d={};try{for(const k of keys())d[k.slice(6)]=localStorage.getItem(k)}catch(e){}return d};
const _set=store.set;store.set=(k,v)=>{_set(k,v);try{localStorage.setItem('terra:__at',String(Date.now()))}catch(e){}if(CL&&k!=='views'){dirty=true;clearTimeout(pushT);pushT=setTimeout(push,3000)}};
async function push(){if(!CL||!dirty)return;dirty=false;try{const d=snap();if(d.hist){try{d.hist=JSON.stringify(JSON.parse(d.hist).slice(-200))}catch(e){}}await CL.set({v:1,at:Date.now(),data:d});syncState='cloud';HOOK.syncPill?.()}catch(e){syncState='error';HOOK.syncPill?.()}}
HOOK.sync=()=>syncState;
(async()=>{try{if(!window.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const uid=await user.id();if(!uid)return;
  CL=db.doc(`data/users/${uid}/save`);const s=await CL.get();const localAt=+(localStorage.getItem('terra:__at')||0);
  if(s.exists){const body=s.data();if(body&&body.at>localAt&&body.data){for(const[k,v]of Object.entries(body.data)){try{localStorage.setItem('terra:'+k,v)}catch(e){}}try{localStorage.setItem('terra:__at',String(body.at))}catch(e){}
      const R=store.get('rec',{});for(const k of Object.keys(rec))delete rec[k];Object.assign(rec,R);HOOK.reloadSettings?.();toast('Progress synced from your other device',2400)}
    else if(localAt>(body?.at||0)){dirty=true;push()}}
  else{dirty=true;push()}
  syncState='cloud';HOOK.syncPill?.();if(!MODE)drawMenu()}catch(e){syncState='local'}})();

/* ===== v7 progression: medals, passport, visas, weekly goals, rank unlocks ===== */
/* medals on the menu globe */
HOOK.medals=()=>{const m={g:new Set(),s:new Set(),b:new Set()};for(const i of QL()){const t=mkC(i.id);if(!i.n3)continue;if(t===4)m.g.add(i.n3);else if(t===3)m.s.add(i.n3);else if(t===2)m.b.add(i.n3)}return m};
const MEDC={g:'#e9c46a',s:'#c4d0d6',b:'#cf9466'};HOOK.medc=MEDC;
/* globe styles, map style and sound unlocks by level */
const UNL=[[2,'globe','sand','Desert globe'],[3,'map','parchment','Parchment map style'],[4,'sound','chimes','Chime sounds'],[5,'globe','night','Day & night globe'],[6,'map','night','Night lights map style'],[8,'globe','ice','Polar globe'],[10,'map','satellite','Satellite map style'],[12,'sound','marimba','Marimba sounds'],[15,'map','blueprint','Blueprint map style'],[18,'globe','gold','Gilded globe']];
const unlocked=(kind,key)=>{const u=UNL.find(x=>x[1]===kind&&x[2]===key);return !u||HOOK.level().l>=u[0]};
const GSTY={classic:{sea:['#a9e0f0','#4fa9cc'],land:'#fff3e0',edge:'rgba(31,42,68,.55)'},sand:{sea:['#2f7f8c','#123844'],land:'#e9d3a3',edge:'rgba(110,80,40,.45)'},night:{sea:['#173a52','#050e18'],land:'#d9d4c4',edge:'rgba(40,50,60,.5)',dn:1},ice:{sea:['#5a8ca6','#16384b'],land:'#f3f7fa',edge:'rgba(70,100,120,.45)'},gold:{sea:['#1d3a45','#081418'],land:'#e6c76f',edge:'rgba(90,60,10,.5)'}};
HOOK.gsty=()=>{const k=window.__set?.globe||'classic';return GSTY[unlocked('globe',k)?k:'classic']||GSTY.classic};
/* settings: globe style + sound set selects, lock map styles */
{const sel=document.querySelector('#setm [data-s="style"]');if(sel){const row=sel.closest('.srow');
  row.insertAdjacentHTML('afterend',`<label class="srow"><span><b>Globe style</b><small>Unlock more as you level up</small></span><select data-s="globe">${Object.keys(GSTY).map(k=>`<option value="${k}">${{classic:'Classic',sand:'Desert',night:'Day & night',ice:'Polar',gold:'Gilded'}[k]}</option>`).join('')}</select></label><label class="srow"><span><b>Sound set</b><small>How taps and chimes sound</small></span><select data-s="sset"><option value="soft">Soft</option><option value="chimes">Chimes</option><option value="marimba">Marimba</option></select></label>`);
  const lockOpts=()=>{document.querySelectorAll('#setm select').forEach(s=>{const kind={style:'map',globe:'globe',sset:'sound'}[s.dataset.s];if(!kind)return;[...s.options].forEach(o=>{const u=UNL.find(x=>x[1]===kind&&x[2]===o.value);const ok=!u||HOOK.level().l>=u[0];o.disabled=!ok;o.textContent=o.textContent.replace(/ · Level \d+$/,'')+(ok?'':` · Level ${u[0]}`)})})};
  const pOpen=HOOK.settings;HOOK.settings=()=>{lockOpts();pOpen?.()};$('#gear').onclick=$('#gear2').onclick=()=>HOOK.settings();
  ['globe','sset'].forEach(k=>{const s=document.querySelector(`#setm [data-s="${k}"]`);s.value=window.__set?.[k]||(k==='globe'?'classic':'soft');s.onchange=()=>{window.__set[k]=s.value;const st=store.get('settings',{});st[k]=s.value;store.set('settings',st);tone(660,.1)}})}}
{const S=store.get('settings',{});if(window.__set){window.__set.globe=S.globe||'classic';window.__set.sset=S.sset||'soft'}}
{const base=tone;tone=function(f,d=.12,type='sine',v=.07,delay=0){const ss=window.__set?.sset;if(ss==='chimes'&&unlocked('sound','chimes'))return base(f*2,d*1.6,'triangle',v*.8,delay);if(ss==='marimba'&&unlocked('sound','marimba'))return base(f,d*.7,'square',v*.35,delay);return base(f,d,type,v,delay)}}
/* weekly goals */
const WKPOOL=[['games',5,'Play 5 rounds'],['games',12,'Play 12 rounds'],['firstTry',40,'Get 40 answers right on the first try'],['firstTry',120,'Get 120 answers right on the first try'],['flags',20,'Get 20 flags right'],['caps',20,'Get 20 capitals right'],['trivia',15,'Answer 15 trivia questions right'],['lessons',1,'Finish a lesson'],['cstars',3,'Earn 3 career stars'],['perfect',1,'Play a perfect round'],['fseen',10,'Add 10 flags to your flag globe'],['speedq',1,'Play a Speed Round']];
const wkNo=()=>Math.floor((Date.now()/864e5+3)/7);
const wval=k=>k==='fseen'?store.get('flagsSeen',[]).length:k==='speedq'?store.get('hist',[]).filter(h=>h.m==='speedq').length:val(k);
function weekly(){let w=store.get('weekly',null);const n=wkNo();if(!w||w.n!==n){const r=mkRng(n*7919);const pool=WKPOOL.slice();const pick=[];const used=new Set();while(pick.length<3&&pool.length){const g=pool.splice(Math.floor(r()*pool.length),1)[0];if(used.has(g[0]))continue;used.add(g[0]);pick.push(g)}
  w={n,goals:pick.map(g=>({k:g[0],goal:g[1],t:g[2],base:wval(g[0]),done:0}))};store.set('weekly',w)}return w}
function weeklyCheck(){const w=weekly();let ch=0;for(const g of w.goals){if(g.done)continue;if(wval(g.k)-g.base>=g.goal){g.done=1;ch=1;store.set('coins',store.get('coins',0)+40);setTimeout(()=>toast(`Weekly goal done: <b>${esc(g.t)}</b> · +40 coins`,3200),1400)}}if(ch)store.set('weekly',w);return w}
const wkProg=g=>Math.min(g.goal,Math.max(0,wval(g.k)-g.base));
HOOK.weeklyHero=()=>{const w=weekly();const d=w.goals.filter(g=>g.done).length;return `<button class="hero wk" data-m="passport"><span class="hk">This week</span><b>${d} of 3 goals</b><small>${esc((w.goals.find(g=>!g.done)||w.goals[0]).t)}</small></button>`};
/* visas = continents you have unlocked in career */
const VISA=[['eu','Europe','#59d3c0'],['am','The Americas','#ff9a62'],['as','Asia','#f2c94c'],['af','Africa','#e5734a'],['oc','Oceania','#6fb6ff'],['wd','The World','#c79bff']];
const visas=()=>{const t=totStars();return CH.map((c,i)=>({c,ok:t>=c.need,v:VISA[i]||VISA[0]}))};
/* recap additions: unlocks, visas, weekly */
{const pf=HOOK.finished;HOOK.finished=(g,c)=>{const l0=HOOK.level().l,v0=visas().filter(v=>v.ok).length;const out=pf?pf(g,c):[];const l1=HOOK.level().l,v1=visas().filter(v=>v.ok).length;
  HOOK._news={unl:UNL.filter(u=>u[0]>l0&&u[0]<=l1),visa:v1>v0?visas().filter(v=>v.ok)[v1-1]:null};weeklyCheck();return out}}
{const pr=HOOK.recap;HOOK.recap=g=>{pr?.(g);const N=HOOK._news;HOOK._news=null;if(!N)return;const box=document.querySelector('#rcard .recap');if(!box)return;
  let h='';if(N.visa)h+=`<div class="newsrow visa" style="--c:${N.visa.v[2]}"><span class="vstamp"><b>VISA</b>${esc(N.visa.c.t)}</span><span><b>New visa granted</b><small>Chapter ${esc(N.visa.c.t)} is open in Career</small></span></div>`;
  for(const u of N.unl)h+=`<div class="newsrow"><span class="nic">${u[1]==='map'?'🗺':u[1]==='globe'?'🌐':'♪'}</span><span><b>Unlocked: ${esc(u[3])}</b><small>Turn it on in Settings</small></span></div>`;
  if(h)box.insertAdjacentHTML('beforeend',`<div class="news">${h}</div>`)}}
/* passport screen */
{const scr=document.createElement('div');scr.className='scr';scr.id='sPass';scr.innerHTML=`<div class="shead"><button class="ib back" data-back aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><div class="lbl2">Your travels</div><h2>Passport</h2></div></div><div id="passBody"></div>`;
  document.querySelector('#menu').appendChild(scr);scr.querySelector('[data-back]').onclick=()=>{tone(440,.05);HUB.st='modes';drawHub();showScr('sHub',true)}}
function drawPassport(){const M=HOOK.medals(),w=weekly(),V=visas();const cnt={g:M.g.size,s:M.s.size,b:M.b.size};
  const cont=[['europe','Europe'],['asia','Asia'],['africa','Africa'],['namerica','North & Central America'],['samerica','South America'],['oceania','Oceania']];
  let h=`<div class="ctop"><div><b style="color:${MEDC.g}">${cnt.g}</b><small>gold</small></div><div><b style="color:${MEDC.s}">${cnt.s}</b><small>silver</small></div><div><b style="color:${MEDC.b}">${cnt.b}</b><small>bronze</small></div><div><b>${V.filter(v=>v.ok).length}/6</b><small>visas</small></div></div>`;
  h+=`<section class="pwk"><h3>This week <small>new goals every Monday · 40 coins each</small></h3>${w.goals.map(g=>`<div class="wkg ${g.done?'done':''}"><span class="wkc">${g.done?'✓':''}</span><span class="wkt">${esc(g.t)}<i style="--p:${wkProg(g)/g.goal*100}%"></i></span><small>${wkProg(g)}/${g.goal}</small></div>`).join('')}</section>`;
  h+=`<section><h3 class="ph3">Visas</h3><div class="visas">${V.map(v=>`<div class="visa ${v.ok?'ok':''}" style="--c:${v.v[2]}"><span class="vstamp"><b>VISA</b>${esc(v.v[1])}</span><small>${v.ok?'Granted':`${v.c.need} career stars`}</small></div>`).join('')}</div></section>`;
  h+=`<p class="pnote">Each country earns a stamp: bronze when you start getting it, silver when it's good, gold when it's mastered. Your stamps also color in the globe on the home screen.</p>`;
  for(const [k,t] of cont){const L=quizList(k).filter(i=>k!=='namerica'||!i.tags.includes('samerica'));const got=L.filter(i=>mkC(i.id)>=2).length;
    h+=`<section class="ppage"><h3 class="ph3">${t} <small>${got} of ${L.length} stamped</small></h3><div class="pstamps">${L.sort((a,b)=>a.name.localeCompare(b.name)).map(i=>{const tt=mkC(i.id),tier=tt===4?'g':tt===3?'s':tt===2?'b':'';return `<div class="pst ${tier}" title="${esc(i.name)}">${tier?flagImg(i.c2,'pfl'):''}<span>${esc(i.name)}</span></div>`}).join('')}</div></section>`}
  $('#passBody').innerHTML=h}
HOOK.passport=()=>{drawPassport();showScr('sPass')};

}
