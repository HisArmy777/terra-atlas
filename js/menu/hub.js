/* ---------- v7 hub: globe in the centre, every mode a bubble around it ---------- */
const HUB={st:'modes',m:null,hov:null,laid:0};
const tried=()=>new Set(store.get('tried',[]));
const markTried=k=>{const t=tried();if(!t.has(k)){t.add(k);store.set('tried',[...t])}};
const SHORT={pin:'Pin the Country',type:'Name Them All',nameit:'Name It',outline:'Outline',border:'Borders',flag:'Flag Finder',fbuild:'Flag Builder',cappin:'Capital Hunt',capquiz:'Capital Quiz',hotcap:'Hot & Cold Capitals',daily:'Daily',speedq:'Speed Round',roulette:'Roulette',hotcold:'Hot & Cold',speed:'Speedrun',survival:'Survival',trivia:'Geo Trivia',nature:'Rivers & Peaks',city:'City Pins',history:'Time Machine',lessons:'Lessons',explore:'Explore',packs:'Study Packs',weak:'Weak Spots'};
const CONT=['europe','africa','asia','samerica','namerica','oceania'];
function contOf(i){if(!i)return null;const t=i.tags||[];return CONT.find(c=>t.includes(c))||null}
function bestOf(k,r){const best=store.get('best',{});const bk=Object.keys(best).filter(x=>r?x===k+'|'+r:x.startsWith(k+'|'));if(!bk.length)return null;const b=best[bk.sort((a,b2)=>best[b2].t-best[a].t)[0]];return bestLabel(k,b)}
/* phones: narrow, or turned sideways (wide but very short) */
const shortLand=()=>innerHeight<=500&&innerWidth>innerHeight;
const isMob=()=>innerWidth<=760||shortLand();
function bubHTML(k,c,x,y,i){const m=MODES.find(z=>z.k===k);const t=tried();const dis=k==='weak'&&weakList(MREG).length<3&&weakList('world').length<3;
  return `<button class="bub ${t.has(k)?'':'new'} ${dis?'dis':''}" data-m="${k}" style="--c:${c};${x!=null?`left:${x}px;top:${y}px;`:''}--d:${(i*37)%600}ms;--b:${-(i*0.71)%6}s"><span class="bc"><svg viewBox="0 0 24 24">${m.ic}</svg></span><span class="bl">${esc(SHORT[k]||m.t)}</span></button>`}
function regBubHTML(k,R,c,x,y,i){const n=quizList(k).length;return `<button class="bub reg" data-r="${k}" style="--c:${c};${x!=null?`left:${x}px;top:${y}px;`:''}--d:${(i*37)%600}ms;--b:${-(i*0.71)%6}s"><span class="bc rc2">${thumb(k)}</span><span class="bl">${esc(R.short||R.name)}<small>${n}</small></span></button>`}
/* cluster: lay items along the globe's curve inside a zone */
function cluster(items,zone,side,g,cellW,cellH){const out=[];const zw=zone[2]-zone[0],zh=zone[3]-zone[1];
  let cols=Math.max(1,Math.floor(zw/cellW)),rows=Math.ceil(items.length/cols);
  while(rows*cellH>zh&&cellH>70){cellH-=4;cellW=Math.max(84,cellW-3);cols=Math.max(1,Math.floor(zw/cellW));rows=Math.ceil(items.length/cols)}
  rows=Math.ceil(items.length/cols);const per=Math.ceil(items.length/rows);
  const totalH=rows*cellH;let y0=side.v==='top'?zone[3]-totalH:side.v==='bot'?zone[1]:zone[1]+(zh-totalH)/2;
  for(let rI=0;rI<rows;rI++){const row=items.slice(rI*per,rI*per+per);const yc=y0+rI*cellH+cellH/2;
    const ring=g.r+64,dy=yc-g.cy,inner=Math.abs(dy)<ring?Math.sqrt(ring*ring-dy*dy):0;
    let edge;if(side.h==='left'){edge=Math.min(zone[2],g.cx-inner)}else if(side.h==='right'){edge=Math.max(zone[0],g.cx+inner)}
    row.forEach((it,j)=>{let x;if(side.h==='left')x=edge-cellW/2-(row.length-1-j)*cellW;else if(side.h==='right')x=edge+cellW/2+j*cellW;else x=(zone[0]+zone[2])/2+(j-(row.length-1)/2)*cellW;
      const jit=((it.length*7+j*13+rI*5)%9)-4;out.push([it,Math.round(Math.max(zone[0]+cellW/2,Math.min(zone[2]-cellW/2,x))+jit),Math.round(yc+(((j*11+rI*3)%7)-3))])})}
  return {pos:out,top:y0}}
function hubZones(){const W=innerWidth,H=innerHeight,g=gLayout('sHub'),gap=30,top=78;
  return{g,TL:[16,top+26,g.cx-g.r-gap,g.cy-14],BL:[16,g.cy+30,g.cx-g.r-gap,H-12],TR:[g.cx+g.r+gap,top+26,W-16,g.cy-14],BR:[g.cx+g.r+gap,g.cy+30,W-16,H-12],B:[g.cx-g.r*1.15,g.cy+g.r+18,g.cx+g.r*1.15,H-8],T:[g.cx-g.r*1.3,top-6,g.cx+g.r*1.3,g.cy-g.r-12]}}
function drawHub(){const hs=$('#hstage');if(!hs)return;HOOK.beacon?.();try{gMedal=HOOK.medals?.()||null;if(!gCaps)gCaps=LIST.filter(i=>i.capLL&&i.quiz).map(i=>i.capLL)}catch(e){}const mob=isMob();$('#sHub').classList.toggle('mob',mob);if(mob){const g=gLayout('sHub');const tp=shortLand()?98:Math.round(g.cy+g.r+12);hs.style.top=(HUB.st==='regions'?tp+62:tp)+'px';$('#rgHead').style.top=(tp-4)+'px'}else{hs.style.top='';$('#rgHead').style.top=''}$('#sHub').dataset.st=HUB.st;
  const LV=HOOK.level?.()||{l:1,rank:'Tourist',xp:0,from:0,to:80,coins:0},CS=HOOK.careerSummary?.()||{tot:0,ch:'Europe',idx:1},sy=HOOK.sync?.(),st=HOOK.homeStats?.()||{};
  $('#hubPills').innerHTML=`<span class="pill lv" title="${LV.xp} XP"><b>${LV.l}</b>${esc(LV.rank)}<i style="--p:${Math.round((LV.xp-LV.from)/(LV.to-LV.from)*100)}%"></i></span><span class="pill"><i class="coin"></i>${LV.coins}</span><span class="pill sync ${sy==='cloud'?'on':''}" title="${sy==='cloud'?'Your progress is saved to your claude.ai account and syncs across devices':'Progress is saved in this browser'}">${sy==='cloud'?'Cloud saved':'Saved here'}</span>`;
  const last=store.get('last',{m:'pin',r:'world'});
  const career=`<button class="hero car" data-m="career"><span class="hk">Career</span><b>Chapter ${['I','II','III','IV','V','VI'][CS.idx-1]||'I'} · ${esc(CS.ch)}</b><small>${CS.tot} stars</small></button>`;
  const wk=HOOK.weeklyHero?.()||'';const cont=`<button class="hero cont" data-m="continue"><span class="hk">Continue</span><b>${esc(modeIn(last.m,last.r)||MN(last.m))}</b><small>${esc((RG(last.r)||REGIONS.world).name)}</small></button>`;
  if(HUB.st==='modes'){
    $('#rgHead').classList.remove('on');
    if(mob){hs.innerHTML=`<div class="mheroes">${career}${cont}${wk}</div><div class="mcats">${hubCats()}</div>`;return}
    const Z=hubZones(),g=Z.g;hs.innerHTML=`<div class="heroes" style="left:${Math.round(g.cx)}px;top:${Math.round(Math.max(78,Z.T[1]))}px">${career}${cont}${wk}</div>`+hubCats();return}
  /* region picking */
  const M=MODES.find(x=>x.k===HUB.m),C=CATS.find(c=>c.m.includes(HUB.m))||CATS[0];
  $('#rgMode').textContent=M.t;$('#rgHead').classList.add('on');$('#rgHead').style.setProperty('--c',C.c);
  const cl=Object.entries(REGIONS),al=M.adm?Object.entries(ADMREG):[];
  if(mob){hs.innerHTML=`<div class="mcat"><div class="clab" style="--c:${C.c}">Countries</div><div class="brow">${cl.map(([k,R],i)=>regBubHTML(k,R,C.c,null,null,i)).join('')}</div></div>`+(al.length?`<div class="mcat"><div class="clab" style="--c:${C.c}">States &amp; provinces</div><div class="brow">${al.map(([k,R],i)=>regBubHTML(k,R,'#1f2a44',null,null,i)).join('')}</div></div>`:'');return}
  const Z=hubZones(),g=Z.g;let html='',i=0;
  const put=(list,zone,side,col)=>{const r=cluster(list.map(x=>x[0]),zone,side,g,112,100);r.pos.forEach(([k,x,y])=>{html+=regBubHTML(k,list.find(z=>z[0]===k)[1],col,x,y,i++)});return r};
  const half=Math.ceil(cl.length/2);
  if(al.length){put(cl.slice(0,half),Z.TL,{h:'left',v:'top'},C.c);put(cl.slice(half),Z.BL,{h:'left',v:'bot'},C.c);const ah=Math.ceil(al.length/2);put(al.slice(0,ah),Z.TR,{h:'right',v:'top'},'#1f2a44');put(al.slice(ah),Z.BR,{h:'right',v:'bot'},'#1f2a44');
    html+=`<div class="clab mid" style="--c:#1f2a44;left:${Math.round((Z.TR[0]+Z.TR[2])/2)}px;top:${Z.TR[1]+8}px">States &amp; provinces</div>`}
  else{put(cl.slice(0,half),[Z.TL[0],Z.TL[1],Z.TL[2],Z.BL[3]],{h:'left',v:'mid'},C.c);put(cl.slice(half),[Z.TR[0],Z.TR[1],Z.TR[2],Z.BR[3]],{h:'right',v:'mid'},C.c)}
  hs.innerHTML=html}
function drawMenu(){drawHub();if(typeof CATV!=='undefined'&&CATV.k)drawCat()}
function hubLeave(cb,ms=560){$('#hstage').classList.add('leaving');setTimeout(()=>{$('#hstage').classList.remove('leaving');cb()},ms)}
function randomSpin(){const a=gRot.slice();const lon=Math.random()*360-180,lat=Math.random()*70-35;let dl=((-lon-a[0]+540)%360)-180;if(Math.abs(dl)<60)dl+=dl<0?-120:120;gTarget={a,b:[a[0]+dl,-lat],t0:performance.now()};gHi=new Set();gSpin=0}
function globePulse(f=1.12,ms=520){const a={...gL},b={...gL,r:gL.r*f};gLT={a,b,t0:performance.now(),ms};setTimeout(()=>{if(!gLT||gLT.b===b)gMove($('#menu').dataset.s,ms)},ms)}
function pickMode(k,el){
  if(k==='career'){tone(560,.08);HOOK.career?.();return}
  if(k==='passport'){tone(560,.08);HOOK.passport?.();return}
  if(k==='continue'){tone(620,.08);const l=store.get('last',{m:'pin',r:'world'});return diveThen(l.r,()=>l.m==='explore'?startExplore(l.r):startGame(l.m,RG(l.r)?l.r:'world'))}
  markTried(k);tone(520,.08);tone(780,.12,'sine',.04,.06);el?.classList.add('chosen');randomSpin();globePulse(1.1,500);
  const M=MODES.find(x=>x.k===k);
  hubLeave(()=>{
    if(k==='roulette')return HOOK.roulette?.(MREG);if(k==='history')return HOOK.history?.();if(k==='packs')return HOOK.packs?.();if(k==='lessons')return HOOK.lessons?.();
    if(M.world)return diveThen('world',()=>startGame(k,'world'));
    HUB.st='regions';HUB.m=k;drawHub()},620)}
function diveThen(r,fn){spinTo(r);setTimeout(()=>{const a={...gL};gLT={a,b:{...gL,r:gL.r*1.35},t0:performance.now(),ms:520};setTimeout(fn,380)},420)}
function pickRegion(r){tone(620,.07);const m=HUB.m;HUB.st='modes';HUB.m=null;MREG=r;store.set('reg',r);$('#rgHead').classList.remove('on');$('#hstage').classList.add('leaving');diveThen(r,()=>{$('#hstage').classList.remove('leaving');launch(m,r);drawHub()})}
function hubBack(){tone(440,.05);HUB.st='modes';HUB.m=null;gHi=new Set();hubLeave(drawHub,300)}
/* globe picking */
let N3MAP=null;const n3info=n=>{if(!N3MAP){N3MAP={};for(const i of LIST)if(i.n3)N3MAP[i.n3]=i}return N3MAP[n]};
function globeHit(e){if(!gFeats||!gProj)return null;const rc=cv.getBoundingClientRect(),d=cv.width/rc.width,p=[(e.clientX-rc.left)*d,(e.clientY-rc.top)*d],c=[cv.width/2,cv.height/2];
  if(Math.hypot(p[0]-c[0],p[1]-c[1])>gL.r*GDPR())return null;const ll=gProj.invert(p);if(!ll)return null;const f=gFeats.find(f=>d3.geoContains(f,ll));return f?n3info(f.id):null}
/* bubble events */
$('#hstage').addEventListener('click',e=>{const cb=e.target.closest('[data-cat]');if(cb){tone(560,.08);tone(840,.1,'sine',.04,.07);cb.classList.add('chosen');$('#btip').classList.remove('on');return openCat(cb.dataset.cat)}const b=e.target.closest('[data-m],[data-r]');if(!b||b.classList.contains('dis'))return;if(b.dataset.r)return pickRegion(b.dataset.r);pickMode(b.dataset.m,b)});
$('#hstage').addEventListener('pointerover',e=>{const b=e.target.closest('.bub,.hero');const tip=$('#btip');if(!b||isMob()){tip.classList.remove('on');return}
  if(b.dataset.r){if(HUB.hov!==b.dataset.r){HUB.hov=b.dataset.r;spinTo(b.dataset.r)}tip.classList.remove('on');return}
  const k=b.dataset.m;const m=MODES.find(x=>x.k===k);if(!m){tip.classList.remove('on');return}
  const bs=bestOf(k);tip.innerHTML=`<b>${esc(m.t)}</b><span>${esc(b.classList.contains('dis')?'Unlocks after you miss a few in games.':m.d)}</span>${k==='daily'?(HOOK.dailyBadge?.()||''):bs?`<em>Best ${esc(bs)}</em>`:''}`;
  const r=b.getBoundingClientRect();tip.classList.add('on');const tw=tip.offsetWidth;let x=r.left+r.width/2-tw/2;x=Math.max(10,Math.min(innerWidth-tw-10,x));let y=r.bottom+6;if(y+tip.offsetHeight>innerHeight-8)y=r.top-tip.offsetHeight-6;tip.style.left=x+'px';tip.style.top=y+'px';gSpin=Math.max(gSpin,.35)});
$('#hstage').addEventListener('pointerout',e=>{if(!e.relatedTarget||!e.relatedTarget.closest?.('.bub'))$('#btip').classList.remove('on')});
$('#rgBack').onclick=hubBack;$('#goPass').onclick=()=>HOOK.passport?.();
$('#goCode').onclick=()=>{$('#codePop').classList.toggle('on');if($('#codePop').classList.contains('on'))$('#codeIn').focus()};
let hubRz;addEventListener('resize',()=>{clearTimeout(hubRz);hubRz=setTimeout(()=>{if(!MODE)drawHub()},160)});
/* daily beacon on the globe */
let gBeacon=null;HOOK.beacon=()=>{const st=HOOK.homeStats?.()||{};if(!st.dailyOpen){gBeacon=null;return}const d=new Date(),s=d.getFullYear()*372+d.getMonth()*31+d.getDate();const L=LIST.filter(i=>i.quiz&&i.capLL);gBeacon=L[(s*2654435761>>>0)%L.length]?.capLL||null};
