/* ---------- new modes (loads after polish.js) ----------
   Border Run, Odd One Out, Shape Zoom, Higher or Lower, Satellite Guess, Connect the Capitals,
   Blind Mode, Country Builder, Hot Seat, Zen, Smart Review, Compare, Border Stories, Memory Tricks,
   Mini-docs, boss-round twists, career flight path, explore camera keys */
{
const P=$('#prompt');
const tick=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
const mk=(q,v)=>{G.res[q]=v;G.done.add(q);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0};
const fcol=ids=>({type:'FeatureCollection',features:ids.map(id=>FBY[id]).filter(Boolean)});
function flyIds(ids,frac=.7,maxK=10,ms=900){const b=path.bounds(fcol(ids));if(!isFinite(b[0][0]))return;const ptop=W<600?210:250,avH=H-ptop;
  const k=Math.max(1,Math.min(maxK,frac/Math.max((b[1][0]-b[0][0])/W,(b[1][1]-b[0][1])/avH)));
  svg.transition().duration(RMD*ms).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+ptop)/2).scale(k).translate(-(b[0][0]+b[1][0])/2,-(b[0][1]+b[1][1])/2))}
const nextQ=(fn,ms)=>{const g=G;setTimeout(()=>{if(G===g)fn()},ms)};
function silSVG(id,w=240,h=150,cls='sil'){const f=FBY[id];if(!f)return'';const m=mainPart(f),c=d3.geoCentroid(m);const pr=d3.geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).fitExtent([[8,8],[w-8,h-8]],m);
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${d3.geoPath(pr)(f)||''}"/></svg>`}
const choiceHTML=opts=>`<div class="choices">${opts.map(o=>`<button data-o="${o.id}">${flagImg(o.c2,'cfl')}${esc(o.name)}</button>`).join('')}</div>`;
const smart=(i,pool,n=3)=>window.smartDistractors?smartDistractors(i,pool,n):shuffle(pool.filter(x=>x.id!==i.id)).slice(0,n);
/* a 4-choice round on any country; onDone(ok,tries) */
function bindChoices(i,onDone){let tries=0,lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;
  if(b.dataset.o===i.id){lock=true;b.classList.add('y');sOk();onDone(true,tries)}else{tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(tries>=2){lock=true;P.querySelector(`[data-o="${i.id}"]`)?.classList.add('y');onDone(false,tries)}}})}
const reg=(k,o)=>{if(!MODES.find(m=>m.k===k))MODES.splice(MODES.findIndex(m=>m.g==='_'),0,{k,...o});const c=CATS.find(c=>c.k===o.cat);if(c&&!c.m.includes(k))c.m.push(k);SHORT[k]=o.t};

/* ================= Border Run ================= */
reg('borderrun',{g:'Skills',cat:'map',t:'Border Run',d:'Get from one country to another by crossing borders. Fewest steps wins.',ic:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 17c4-1 3-6 6-7s3-2 4-3"/>'});
EXT.borderrun=()=>{G.type='borderrun';G.noMissList=true;G.tick=tick;const pool=new Set(quizList(G.reg).map(i=>i.id));const nb=id=>(INFO[id]?.bord||[]).filter(b=>pool.has(b));
  const bfs=(s)=>{const d={[s]:0},prev={},q=[s];while(q.length){const x=q.shift();for(const y of nb(x))if(d[y]==null){d[y]=d[x]+1;prev[y]=x;q.push(y)}}return{d,prev}};
  const runs=[];const starts=shuffle([...pool].filter(id=>nb(id).length));for(const s of starts){if(runs.length>=5)break;const {d}=bfs(s);const far=Object.keys(d).filter(k=>d[k]>=3&&d[k]<=6);if(far.length){const t=far[Math.floor(RNG()*far.length)];if(!runs.some(r=>r.s===s||r.t===t))runs.push({s,t,opt:d[t]})}}
  if(!runs.length){setTimeout(()=>{toast('Not enough land borders here. Try a continent.',2600);goMenu()},500);G.items=[];return}
  G.items=runs.map((_,k)=>'run'+k);let chain,miss;G.steps=0;G.optSum=0;
  G.custom=()=>{const sc=Math.round(G.optSum/Math.max(1,G.steps)*100);return{pct:sc,big:sc+'%',label:`${G.steps} steps · best possible ${G.optSum}`,score:sc}};
  G.paint=()=>{const r=runs[G.idx];if(!r)return;chain?.forEach(id=>setCls(id,'ok1'));setCls(r.s,'focus');setCls(r.t,'ok2')};
  const draw=()=>{const r=runs[G.idx],end=chain[chain.length-1];P.innerHTML=`<div class="p-ask">Cross borders from <b>${esc(INFO[r.s].name)}</b> to</div><div class="p-big">${flagImg(INFO[r.t].c2,'pflag')}${esc(INFO[r.t].name)}</div>
    <div class="p-row"><span>Steps <b>${chain.length-1}</b></span><span>Best possible <b>${r.opt}</b></span><span>Now at <b>${esc(INFO[end].name)}</b></span></div>${progressHTML()}<div class="legend"><button class="chip" id="brUndo">Undo step</button><button class="chip" id="brShow">Show a route</button></div>`;
    $('#brUndo').onclick=()=>{if(chain.length>1){setCls(chain.pop(),'');draw()}};
    $('#brShow').onclick=()=>{const {prev}=bfs(r.s);let x=r.t;const p=[];while(x&&x!==r.s){p.push(x);x=prev[x]}p.forEach(id=>{setCls(id,'fail');popLabel(id)});G.steps+=r.opt*2;G.optSum+=r.opt;mk(G.items[G.idx],4);nextQ(next,2400)}};
  G.show=()=>{const r=runs[G.idx];chain=[r.s];miss=0;gW.selectAll('.c').classed('ok1 ok2 fail focus',false);setCls(r.s,'focus');setCls(r.t,'ok2');popLabel(r.s);popLabel(r.t);flyIds([r.s,r.t],.75,8);draw();swap()};
  G.click=(id,e)=>{const r=runs[G.idx];if(!chain)return;const end=chain[chain.length-1];if(id===end)return;
    if(chain.includes(id)){while(chain[chain.length-1]!==id)setCls(chain.pop(),'');draw();return}
    if(!nb(end).includes(id)){sBad();flash(id);toast(`${esc(INFO[id]?.name||'That')} doesn't border ${esc(INFO[end].name)}`,1300,'rgba(229,72,77,.92)');return}
    chain.push(id);setCls(id,id===r.t?'ok2':'ok1');popLabel(id);ripple(e,'#59d3c0');tone(520+chain.length*40,.08);
    if(id===r.t){const st=chain.length-1;G.steps+=st;G.optSum+=r.opt;mk(G.items[G.idx],st===r.opt?1:st<=r.opt+2?2:3);sOk();toast(st===r.opt?'Perfect route!':`Made it in ${st} steps (best ${r.opt})`,1600);nextQ(next,1500)}else draw()};
  const next=()=>{G.idx++;if(G.idx>=G.items.length)return finish();G.show()};later(G.show,450)};

/* ================= Odd One Out ================= */
reg('oddone',{g:'Skills',cat:'earth',world:1,t:'Odd One Out',d:'Three of these share something. Which one doesn’t belong?',ic:'<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><rect x="14" y="14" width="6" height="6" rx="1"/>'});
function oddQs(n){const L=quizList('world');const groups=[];const add=(why,f)=>{const m={};for(const i of L){const v=f(i);if(v)(m[v]=m[v]||[]).push(i)}for(const [v,a] of Object.entries(m))if(a.length>=4&&a.length<L.length*.5)groups.push({why:why(v),a})};
  add(v=>`The others are all in ${v}`,i=>i.sub);add(v=>`The others all speak ${v}`,i=>i.lang?.[0]);add(v=>`The others all use the ${v}`,i=>(i.cur?.[0]||'').replace(/\s*\(.*$/,''));
  add(()=>'The others are all island countries with no land borders',i=>!(i.bord||[]).length?'island':null);add(()=>'The others are all in the Southern Hemisphere',i=>(i.lab||i.pt)?.[1]<-5?'south':null);
  add(()=>'The others all have more than 100 million people',i=>i.pop>1e8?'big':null);
  const out=[];let guard=0;while(out.length<n&&guard++<200){const g=groups[Math.floor(RNG()*groups.length)];const three=shuffle(g.a).slice(0,3);const ins=new Set(g.a.map(x=>x.id));
    const near=L.filter(i=>!ins.has(i.id)&&(i.reg===three[0].reg));const cand=near.length?near:L.filter(i=>!ins.has(i.id));const odd=cand[Math.floor(RNG()*cand.length)];if(!odd||out.some(q=>q.odd.id===odd.id))continue;out.push({three,odd,why:g.why})}return out}
EXT.oddone=()=>{G.type='oddone';G.noMissList=true;G.tick=tick;const Q=oddQs(10);G.items=Q.map((_,k)=>'o'+k);
  G.custom=()=>{const ok=G.items.filter(q=>G.res[q]===1).length,pct=Math.round(ok/G.items.length*100);return{pct,big:pct+'%',label:`${ok} of ${G.items.length} spotted`,score:pct}};
  G.show=()=>{const q=Q[G.idx],opts=shuffle([...q.three,q.odd]);gW.selectAll('.c').classed('ok1 ok2 fail focus',false);
    P.innerHTML=`<div class="p-ask">Which one is the odd one out?</div>${choiceHTML(opts)}${progressHTML()}`;swap();
    P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(P.querySelector('.cres'))return;const ok=b.dataset.o===q.odd.id;b.classList.add(ok?'y':'n');P.querySelector(`[data-o="${q.odd.id}"]`).classList.add('y');ok?sOk():sBad();mk(G.items[G.idx],ok?1:4);
      q.three.forEach(i=>setCls(i.id,'ok1'));setCls(q.odd.id,'fail');flyIds([...q.three,q.odd].map(i=>i.id),.8,5);
      P.insertAdjacentHTML('beforeend',`<div class="cres ${ok?'good':''}">${ok?'Yes!':'Not quite.'} ${esc(q.odd.name)} is the odd one. ${esc(q.why)}.</div>`);nextQ(next,2600)})};
  const next=()=>{G.idx++;resetZoom(500);if(G.idx>=G.items.length)return finish();G.show()};later(G.show,450)};

/* ================= Shape Zoom ================= */
reg('shapezoom',{g:'Skills',cat:'map',t:'Shape Zoom',d:'A close-up of a border that slowly zooms out. Name it early for more points.',ic:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M9 11h4M11 9v4"/>'});
EXT.shapezoom=()=>{G.type='shapezoom';G.noMissList=true;G.tick=tick;G.items=G.items.filter(id=>FBY[id]).slice(0,10);G.pts=0;const pool=quizList(G.reg);let raf=0;
  G.custom=()=>{const ok=G.items.filter(q=>G.res[q]===1).length;return{pct:Math.round(ok/G.items.length*100),big:G.pts,label:`${ok} of ${G.items.length} right · ${G.pts} points`,score:G.pts}};
  G.cleanup=()=>cancelAnimationFrame(raf);
  G.show=()=>{const i=cur(),opts=shuffle([i,...smart(i,pool)]);const w=260,h=170;P.innerHTML=`<div class="p-ask">Whose border is this?</div><div class="szbox">${silSVG(i.id,w,h,'sil sz')}</div>${choiceHTML(opts)}<div class="p-row"><span>Points <b id="szp">${G.pts}</b></span></div>${progressHTML()}`;swap();
    const s=P.querySelector('.sz');const pth=s.querySelector('path');let bb;try{bb=pth.getBBox()}catch(e){bb={x:0,y:0,width:w,height:h}}
    /* start on the border itself, so the first close-up always shows some outline */const r1=RNG();RNG();let px=bb.x+bb.width/2,py=bb.y+bb.height/2;try{const q=pth.getPointAtLength(r1*pth.getTotalLength());px=q.x;py=q.y}catch(e){}const t0=performance.now(),dur=9000;let frac=1;
    const step=t=>{const u=Math.min(1,(t-t0)/dur),e=d3.easeCubicIn(u);frac=1-u;const vw=w*(.08+.92*e),vh=h*(.08+.92*e);const cx=px+(w/2-px)*e,cy=py+(h/2-py)*e;s.setAttribute('viewBox',`${cx-vw/2} ${cy-vh/2} ${vw} ${vh}`);if(u<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
    bindChoices(i,(ok,tries)=>{cancelAnimationFrame(raf);s.setAttribute('viewBox',`0 0 ${w} ${h}`);const gain=ok&&!tries?100+Math.round(150*frac):ok?40:0;G.pts+=gain;$('#szp').textContent=G.pts;
      record(i.id,ok?Math.min(3,tries+1):4);setCls(i.id,ok?'ok1':'fail');flyTo(i.id,.35,8,800);popLabel(i.id);if(gain)P.insertAdjacentHTML('beforeend',`<div class="cres good">+${gain}</div>`);nextQ(next,1600)})};
  const next=()=>{G.idx++;resetZoom(500);if(G.idx>=G.items.length)return finish();G.show()};later(G.show,450)};

/* ================= Higher or Lower ================= */
reg('higherlower',{g:'Challenges',cat:'chal',world:1,t:'Higher or Lower',d:'More people? Bigger area? Richer? Keep the streak alive.',ic:'<path d="M7 14l5-5 5 5M7 19l5-5 5 5" opacity=".5"/><path d="M7 9l5-5 5 5"/>'});
EXT.higherlower=()=>{G.type='higherlower';G.noMissList=true;G.tick=tick;const L=quizList('world').filter(i=>i.pop&&i.area&&i.gdp);const STATS=[['pop','population',v=>fmt(v)],['area','area',v=>Math.round(v).toLocaleString('en-US')+' km²'],['gdp','economy (GDP)',v=>'$'+fmt(v*1e6)]];
  let a=L[Math.floor(RNG()*L.length)],b,st;G.items=['h0'];G.streak=0;
  G.custom=()=>({pct:Math.min(100,G.streak*10),big:G.streak,label:`${G.streak} in a row`,score:G.streak});
  const pickB=()=>{st=STATS[Math.floor(RNG()*STATS.length)];let c;do c=L[Math.floor(RNG()*L.length)];while(c.id===a.id||c[st[0]]===a[st[0]]);b=c};
  G.show=()=>{pickB();gW.selectAll('.c').classed('ok1 ok2 fail focus',false);setCls(a.id,'ok2');setCls(b.id,'focus');flyIds([a.id,b.id],.8,6);
    P.innerHTML=`<div class="p-ask">Compare their <b>${st[1]}</b></div><div class="hl"><div>${flagImg(a.c2,'pflag')}<b>${esc(a.name)}</b><span>${st[2](a[st[0]])}</span></div><div>${flagImg(b.c2,'pflag')}<b>${esc(b.name)}</b><span id="hlv">?</span></div></div>
      <div class="choices"><button data-h="1">Higher</button><button data-h="0">Lower</button></div><div class="p-row"><span>Streak <b>${G.streak}</b></span></div>`;swap();
    P.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{if(P.querySelector('.cres'))return;const hi=b[st[0]]>a[st[0]],ok=(x.dataset.h==='1')===hi;$('#hlv').textContent=st[2](b[st[0]]);x.classList.add(ok?'y':'n');
      if(ok){sOk();G.streak++;mk('h'+G.idx,1);G.items.push('h'+(G.idx+1));P.insertAdjacentHTML('beforeend',`<div class="cres good">Right! ${G.streak} in a row</div>`);nextQ(()=>{G.idx++;a=b;G.show()},1300)}
      else{sBad();mk('h'+G.idx,4);P.insertAdjacentHTML('beforeend',`<div class="cres">${esc(b.name)} is ${hi?'higher':'lower'}. Streak over at ${G.streak}.</div>`);nextQ(finish,2200)}})};
  later(G.show,450)};

/* ================= Satellite Guess ================= */
reg('satellite',{g:'Skills',cat:'earth',t:'Satellite Guess',d:'A borderless view from above. Which country is under the crosshair?',ic:'<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M4 4l5 5M15 15l5 5M14 6l4-4 4 4-4 4M2 18l4-4 4 4-4 4"/>'});
const DESERT=['Northern Africa','Western Asia','Central Asia','Australia and New Zealand'];
const biome=i=>{const lat=Math.abs((i?.lab||i?.pt||[0,0])[1]);if(lat>60)return'#dfe6e4';if(i&&DESERT.includes(i.sub)&&lat<40)return'#c4a067';if(lat<15)return'#2e5e33';if(lat<30)return'#5b7a3e';return'#4f6e45'};
function satSVG(id,w=280,h=180){const f=FBY[id],m=mainPart(f),c=d3.geoCentroid(m);const pr=d3.geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).clipAngle(35).fitExtent([[w*.27,h*.27],[w*.73,h*.73]],m);const p=d3.geoPath(pr);
  const shapes=FEATS.map(x=>{const d=p(x);return d?`<path d="${d}" fill="${biome(INFO[x.id])}" stroke="${biome(INFO[x.id])}" stroke-width="1"/>`:''}).join('');
  return `<svg class="sat" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><filter id="satn"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="${id.length*7}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter></defs><rect width="${w}" height="${h}" fill="#0d2f4a"/><g filter="url(#satn)">${shapes}</g><g class="xh"><circle cx="${w/2}" cy="${h/2}" r="10"/><path d="M${w/2-18} ${h/2}h8M${w/2+10} ${h/2}h8M${w/2} ${h/2-18}v8M${w/2} ${h/2+10}v8"/></g></svg>`}
EXT.satellite=()=>{G.type='satellite';G.noMissList=true;G.tick=tick;G.items=G.items.filter(id=>FBY[id]&&!INFO[id].adm).slice(0,10);const pool=quizList(G.reg);
  G.custom=()=>{const ok=G.items.filter(q=>G.res[q]===1).length,pct=Math.round(ok/G.items.length*100);return{pct,big:pct+'%',label:`${ok} of ${G.items.length} on the first try`,score:pct}};
  G.show=()=>{const i=cur();P.innerHTML=`<div class="p-ask">Which country is under the crosshair?</div><div class="szbox">${satSVG(i.id)}</div>${choiceHTML(shuffle([i,...smart(i,pool)]))}${progressHTML()}`;swap();
    bindChoices(i,(ok,tries)=>{record(i.id,ok?tries+1:4);setCls(i.id,ok?'ok1':'fail');flyTo(i.id,.35,8,800);popLabel(i.id);nextQ(next,1500)})};
  const next=()=>{G.idx++;resetZoom(500);if(G.idx>=G.items.length)return finish();G.show()};later(G.show,450)};

/* ================= Connect the Capitals ================= */
reg('capconnect',{g:'Classic',cat:'flags',t:'Connect the Capitals',d:'Unlabelled capital dots. Click each named capital and draw the route.',ic:'<circle cx="5" cy="6" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="9" cy="18" r="2"/><path d="M7 6.5l9 2M17 11l-6.5 5.5"/>'});
EXT.capconnect=()=>{G.type='capconnect';G.noMissList=true;G.tick=tick;const ids=G.items.filter(id=>INFO[id].capLL&&INFO[id].cap?.length).slice(0,8);G.items=ids;let dots,line,tries=0,prev=null;
  G.custom=()=>{const ok=ids.filter(q=>G.res[q]===1).length,pct=Math.round(ok/ids.length*100);return{pct,big:pct+'%',label:`${ok} of ${ids.length} on the first try`,score:pct}};
  const setup=()=>{gFx.selectAll('.ccg').remove();const g=gFx.append('g').attr('class','ccg');line=g.append('path').attr('class','ccline');
    dots=g.selectAll('circle').data(shuffle(ids)).join('circle').attr('class','ccdot').attr('cx',id=>proj(INFO[id].capLL)?.[0]).attr('cy',id=>proj(INFO[id].capLL)?.[1])
      .on('click',function(e,id){e.stopPropagation();pickDot(id,this,e)});flyIds(ids,.8,8)};
  const route=[];const drawLine=()=>line.attr('d',route.length>1?'M'+route.map(id=>proj(INFO[id].capLL)).join('L'):null);
  const pickDot=(id,el,e)=>{const want=cur();if(!want||el.classList.contains('done'))return;
    if(id===want.id){el.classList.add('done');route.push(id);drawLine();record(id,Math.min(3,tries+1));sOk();ripple(e,'#59d3c0');setCls(id,['','ok1','ok2','ok3'][Math.min(3,tries+1)]);
      gFx.select('.ccg').append('text').attr('class','cclab').attr('x',proj(want.capLL)[0]).attr('y',proj(want.capLL)[1]).attr('dy','-0.8em').text(want.cap[0]);tries=0;nextQ(next,600)}
    else{tries++;sBad();el.classList.remove('bad');void el.getBBox();el.classList.add('bad');toast(`That's ${esc(INFO[id].cap[0])}`,1100,'rgba(229,72,77,.92)');
      if(tries>=3){const d=dots.filter(x=>x===want.id).node();d?.classList.add('done','miss');route.push(want.id);drawLine();record(want.id,4);setCls(want.id,'fail');tries=0;nextQ(next,900)}}};
  G.show=()=>{const i=cur();P.innerHTML=`<div class="p-ask">Click the capital dot for</div><div class="p-big">${esc(i.cap[0])}</div><div class="qsub">${flagImg(i.c2,'cfl')} ${esc(i.name)}</div>${progressHTML()}`;swap()};
  const next=()=>{G.idx++;if(G.idx>=G.items.length){nextQ(finish,900);return}G.show()};
  G.cleanup=()=>gFx?.selectAll('.ccg').remove();
  later(()=>{setup();G.show()},500);
  {const pp=G.paint;G.paint=()=>{pp?.();if(G&&G.idx<ids.length&&!gFx.select('.ccg').size())setup()}}};

/* ================= Blind Mode ================= */
reg('blind',{g:'Classic',cat:'map',t:'Blind Mode',d:'No borders, no outlines. Click where the country is. Closer scores more.',ic:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><path d="M4 20 20 4"/>'});
EXT.blind=()=>{G.type='blind';G.noMissList=true;G.tick=tick;G.items=G.items.filter(id=>FBY[id]).slice(0,10);G.pts=0;$('#stage').classList.add('blindmap');let lock=false;
  G.custom=()=>{const n=G.items.length;return{pct:Math.round(G.pts/(n*100)*100),big:G.pts,label:`${G.pts} of ${n*100} points`,score:G.pts}};
  G.cleanup=()=>{$('#stage').classList.remove('blindmap');gFx?.selectAll('.bl').remove()};
  G.clickAny=e=>{if(lock||!G)return;const i=cur();if(!i)return;const pt=d3.pointer(e,gW.node()),ll=proj.invert?proj.invert(pt):null;if(!ll)return;lock=true;const f=FBY[i.id];
    const inside=d3.geoContains(f,ll),km=inside?0:d3.geoDistance(ll,d3.geoCentroid(mainPart(f)))*6371,r=Math.sqrt((i.area||1e4)/Math.PI);const gain=inside?100:Math.max(0,Math.round(100*(1-(km-r)/1500)));
    G.pts+=gain;record(i.id,gain>=90?1:gain>=50?2:gain>0?3:4);gain>=50?sOk():sBad();
    const tp=f.lp;const g=gFx.append('g').attr('class','bl');g.append('line').attr('x1',pt[0]).attr('y1',pt[1]).attr('x2',tp[0]).attr('y2',tp[1]);g.append('circle').attr('cx',pt[0]).attr('cy',pt[1]).attr('r',4/K);
    setCls(i.id,gain>=90?'ok1':gain>=50?'ok2':gain>0?'ok3':'fail');popLabel(i.id);$('#stage').classList.add('blindreveal');
    P.insertAdjacentHTML('beforeend',`<div class="cres ${gain>=50?'good':''}">${inside?'Bullseye!':`${Math.round(km).toLocaleString('en-US')} km away`} · +${gain}</div>`);
    nextQ(()=>{$('#stage').classList.remove('blindreveal');gFx.selectAll('.bl').remove();setCls(i.id,'');lock=false;G.idx++;if(G.idx>=G.items.length)return finish();G.show()},2000)};
  G.show=()=>{const i=cur();P.innerHTML=`<div class="p-ask">No borders. Click where this is</div><div class="p-big">${flagImg(i.c2,'pflag')}${esc(i.name)}</div><div class="p-row"><span>Points <b>${G.pts}</b></span></div>${progressHTML()}`;swap()};
  later(G.show,450)};

/* ================= Country Builder ================= */
reg('builder',{g:'Classic',cat:'map',t:'Country Builder',d:'The map starts empty. Place each shape where it belongs and build the region.',ic:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M13 7h5v4M11 17H6v-4"/>'});
EXT.builder=()=>{G.type='builder';G.tick=tick;G.items=G.items.filter(id=>FBY[id]).slice(0,G.practice?99:15);$('#stage').classList.add('buildmap');
  G.paint=paintDone;G.cleanup=()=>$('#stage').classList.remove('buildmap');
  G.show=()=>{const i=cur();G.tries=0;P.innerHTML=`<div class="p-ask">Where does this piece go?</div><div class="szbox">${silSVG(i.id,200,120)}</div>${progressHTML()}<div class="legend"><button class="chip" id="skip">Skip</button></div>`;$('#skip').onclick=()=>{G.tries=3;miss()};swap()};
  const miss=()=>{const i=cur();elsOf(i.id).classed('blink',true);ringAt(i.id);flyTo(i.id,.35,8,700);nextQ(()=>{record(i.id,4);setCls(i.id,'fail');popLabel(i.id);next()},1600)};
  G.click=(id,e)=>{const i=cur();if(!i||G.done.has(id))return;if(id===i.id){const v=Math.min(3,G.tries+1);record(id,v);setCls(id,['','ok1','ok2','ok3'][v]);ripple(e,'#59d3c0');sOk();popLabel(id);next()}
    else{G.tries++;flash(id);sBad();shake();toast('Not there',900,'rgba(229,72,77,.92)');if(G.tries>=3)miss()}};
  const next=()=>{G.idx++;if(G.idx>=G.items.length)return finish();later(G.show,150)};later(G.show,450)};

/* ================= Hot Seat (pass and play) ================= */
reg('hotseat',{g:'Challenges',cat:'chal',t:'Hot Seat',d:'2 to 4 players on one device. Take turns pinning countries and keep score.',ic:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5"/>'});
EXT.hotseat=()=>{G.type='hotseat';G.noMissList=true;G.practice=true;const pool=G.items.slice();let pl=[],turn=0,rounds=5,tries=0,lock=true;
  G.custom=()=>{const s=pl.slice().sort((a,b)=>b.s-a.s);const tie=s.length>1&&s[0].s===s[1].s;return{pct:100,big:s[0]?.s??0,label:tie?'It’s a tie':`${s[0]?.n||''} wins`,score:s[0]?.s||0}};
  const board=()=>`<div class="hsb">${pl.map((p,k)=>`<span class="${k===turn%pl.length?'on':''}"><b>${esc(p.n)}</b>${p.s}</span>`).join('')}</div>`;
  const setup=()=>{P.innerHTML=`<div class="p-ask">Who’s playing?</div><div class="hsin">${[1,2,3,4].map(k=>`<input data-p="${k}" placeholder="Player ${k}${k>2?' (optional)':''}" value="${k<=2?'Player '+k:''}" maxlength="14">`).join('')}</div>
    <div class="p-row"><span>Rounds each</span><select id="hsr"><option>3</option><option selected>5</option><option>8</option></select></div><div class="ract"><button class="btn pri" id="hsgo">Start</button></div>`;
    $('#hsgo').onclick=()=>{pl=[...P.querySelectorAll('[data-p]')].map(x=>x.value.trim()).filter(Boolean).map(n=>({n,s:0}));if(pl.length<2)return toast('Add at least two players',1600);rounds=+$('#hsr').value;G.items=pool.slice(0,pl.length*rounds);while(G.items.length<pl.length*rounds)G.items.push(...shuffle(pool));G.items.length=pl.length*rounds;G.extraHTML='';handoff()}};
  const handoff=()=>{lock=true;P.innerHTML=`${board()}<div class="p-ask">Pass the device to</div><div class="p-big">${esc(pl[turn%pl.length].n)}</div><div class="ract"><button class="btn pri" id="hsready">I’m ready</button></div>`;$('#hsready').onclick=ask;swap()};
  const ask=()=>{const i=cur();tries=0;lock=false;P.innerHTML=`${board()}<div class="p-ask">${esc(pl[turn%pl.length].n)}, click on</div><div class="p-big">${esc(i.name)}</div><div class="p-row"><span>Turn <b>${G.idx+1}</b> / ${G.items.length}</span><span>3 · 2 · 1 points by try</span></div>`;swap()};
  G.click=(id,e)=>{if(lock)return;const i=cur();if(!i)return;if(id===i.id){lock=true;const pts=3-tries;pl[turn%pl.length].s+=pts;record(id,tries+1);setCls(id,['','ok1','ok2','ok3'][tries+1]);ripple(e,'#59d3c0');sOk();popLabel(id);toast(`+${pts} for ${esc(pl[turn%pl.length].n)}`,1100);adv()}
    else{tries++;flash(id);sBad();toast(`That's ${esc(INFO[id]?.name||'not it')}`,1000,'rgba(229,72,77,.92)');if(tries>=3){lock=true;record(i.id,4);setCls(i.id,'fail');ringAt(i.id);popLabel(i.id);adv()}}};
  const adv=()=>nextQ(()=>{G.idx++;turn++;gW.selectAll('.c').classed('ok1 ok2 ok3 fail',false);if(G.idx>=G.items.length){G.extraHTML=`<div class="hsb fin">${pl.slice().sort((a,b)=>b.s-a.s).map(p=>`<span><b>${esc(p.n)}</b>${p.s}</span>`).join('')}</div>`;return finish()}handoff()},1300);
  G.tick=()=>{};later(setup,300)};

/* ================= Zen ================= */
reg('zen',{g:'Learn',cat:'learn',t:'Zen Mode',d:'No timer, no score, no pressure. Just you and the map.',ic:'<path d="M12 4c3 3 3 7 0 10-3-3-3-7 0-10z"/><path d="M4 14c4 0 6 2 8 6 2-4 4-6 8-6"/>'});
EXT.zen=()=>{G.type='zen';G.practice=true;G.noMissList=true;G.tick=()=>{};$('#stage').classList.add('zenmode');let tries=0;G.cleanup=()=>$('#stage').classList.remove('zenmode');G.paint=paintDone;
  G.show=()=>{const i=cur();tries=0;P.innerHTML=`<div class="p-ask">Find</div><div class="p-big">${esc(i.name)}</div><div class="p-row"><span>${G.done.size} found</span><button class="chip" id="skip">Show me</button></div>`;$('#skip').onclick=()=>{ringAt(i.id,'#c9a2e0');elsOf(i.id).classed('blink',true)};swap()};
  G.click=(id,e)=>{const i=cur();if(!i)return;if(id===i.id){record(id,1);setCls(id,'ok1');ripple(e,'#c9a2e0');tone(523,.3,'sine',.04);tone(784,.4,'sine',.03,.12);popLabel(id);G.idx++;
      if(G.idx>=G.items.length){G.items=shuffle(G.pool);G.idx=0;G.res={};G.done=new Set();gW.selectAll('.c').classed('ok1',false)}later(G.show,500)}
    else{tries++;toast(esc(INFO[id]?.name||''),900);if(tries>=3){ringAt(i.id,'#c9a2e0')}}};
  later(G.show,450)};

/* ================= Smart Review (spaced repetition) ================= */
reg('review',{g:'Learn',cat:'learn',world:1,t:'Smart Review',d:'Places come back just before you would forget them. A few minutes a day.',ic:'<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4M12 8v4l3 2"/>'});
const dayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);const GAPS=[0,1,2,4,8,16,32,64];
HOOK.reviewDue=()=>{const S=store.get('srs',{}),d=dayN();return Object.keys(S).filter(id=>INFO[id]&&S[id].due<=d).length};
EXT.review=()=>{const S=store.get('srs',{}),d=dayN();let due=Object.keys(S).filter(id=>INFO[id]&&S[id].due<=d).sort((a,b)=>S[a].due-S[b].due);
  const R=store.get('rec',{});const fresh=shuffle(quizList('world').filter(i=>!S[i.id]).map(i=>i.id)).sort((a,b)=>((R[b]?.b||0)-(R[a]?.b||0)));
  const ids=due.slice(0,12).concat(fresh.slice(0,Math.max(3,12-due.length))).slice(0,12);setTimeout(()=>toast(due.length?`${Math.min(due.length,12)} due for review, plus some new ones`:'Nothing due yet, so here are some new places',2400),700);
  const ks=['pin','capquiz','flag','pin','outline','cappin'];HOOK.mix(ids.map((id,k)=>{let kd=ks[k%ks.length];if((kd==='capquiz'||kd==='cappin')&&!INFO[id].cap?.length)kd='pin';return{id,k:kd}}))};
{const base=record;record=function(id,v){base(id,v);try{if(G&&G.mode==='review'&&INFO[id]){const S=store.get('srs',{}),e=S[id]||{b:0};e.b=v===1?Math.min(7,e.b+1):v===2?e.b:0;e.due=dayN()+(v===1?GAPS[e.b]:v===4?0:1);S[id]=e;store.set('srs',S)}}catch(e){}}}

/* ================= Compare tool ================= */
reg('compare',{g:'Learn',cat:'learn',world:1,t:'Compare',d:'Put any two countries side by side: size, people, money and shape.',ic:'<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/>'});
EXT.compare=()=>{G.type='compare';G.practice=true;G.noMissList=true;G.items=[];G.tick=()=>{};const L=quizList('world').slice().sort((a,b)=>a.name.localeCompare(b.name));let A=INFO['FRA']||L[0],B=INFO['JPN']||L[1];
  const opt=sel=>L.map(i=>`<option value="${i.id}" ${i.id===sel.id?'selected':''}>${esc(i.name)}</option>`).join('');
  const row=(lab,fa,fb,num)=>{const va=fa(A),vb=fb?fb(B):fa(B);return `<tr><td>${va.t??va}</td><th>${lab}</th><td>${vb.t??vb}</td></tr>`};
  const sameScale=()=>{const w=150,h=120;const fa=mainPart(FBY[A.id]),fb=mainPart(FBY[B.id]);
    const one=f=>{const c=d3.geoCentroid(f);return d3.geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).fitExtent([[6,6],[w-6,h-6]],f)};const pa=one(fa),pb=one(fb),s=Math.min(pa.scale(),pb.scale());
    const sh=(p,f)=>{p.scale(s).translate([0,0]);const b=d3.geoPath(p).bounds(f);p.translate([w/2-(b[0][0]+b[1][0])/2,h/2-(b[0][1]+b[1][1])/2]);return `<svg class="sil" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${d3.geoPath(p)(f)}"/></svg>`};
    return `<div class="cmps">${sh(pa,fa)}${sh(pb,fb)}</div><div class="qsub" style="text-align:center">Main landmass of each, drawn at the same scale</div>`};
  const draw=()=>{gW.selectAll('.c').classed('ok1 ok2',false);setCls(A.id,'ok1');setCls(B.id,'ok2');flyIds([A.id,B.id],.85,6);
    const n=v=>v?fmt(v):'—';P.innerHTML=`<div class="p-ask">Compare two countries</div><div class="cmpsel"><select id="cA">${opt(A)}</select><button class="ib" id="cSw" title="Swap">⇄</button><select id="cB">${opt(B)}</select></div>
    <table class="cmpt"><tr><td>${flagImg(A.c2,'pflag')}</td><th></th><td>${flagImg(B.c2,'pflag')}</td></tr>
    ${row('Capital',i=>esc(i.cap?.[0]||'—'))}${row('People',i=>n(i.pop))}${row('Area',i=>i.area?Math.round(i.area).toLocaleString('en-US')+' km²':'—')}${row('Economy',i=>i.gdp?'$'+fmt(i.gdp*1e6):'—')}
    ${row('Per person',i=>i.gdp&&i.pop?'$'+Math.round(i.gdp*1e6/i.pop).toLocaleString('en-US'):'—')}${row('Language',i=>esc((i.lang||[]).slice(0,2).join(', ')||'—'))}${row('Currency',i=>esc((i.cur||[])[0]||'—'))}${row('Neighbors',i=>(i.bord||[]).length)}</table>${FBY[A.id]&&FBY[B.id]?sameScale():''}`;
    $('#cA').onchange=e=>{A=INFO[e.target.value];draw()};$('#cB').onchange=e=>{B=INFO[e.target.value];draw()};$('#cSw').onclick=()=>{[A,B]=[B,A];draw()}};
  G.click=(id)=>{if(INFO[id]?.quiz){B=A;A=INFO[id];draw()}};later(draw,400)};

/* ================= Border stories + memory tricks ================= */
const STORIES=[
 ['CHL','Why is Chile so long and thin?','Chile is squeezed between the Andes and the Pacific. Its border with Argentina mostly follows the high peaks of the Andes, agreed in an 1881 treaty, and it gained the Atacama desert in the north from Bolivia and Peru in the War of the Pacific (1879 to 1884).',['ARG','BOL','PER']],
 ['GMB','Why is The Gambia a thin strip inside Senegal?','The Gambia follows the Gambia River. Britain controlled trade on the river, France held the land around it, and an 1889 agreement drew the border roughly along both banks.',['SEN']],
 ['EGY','Why are Egypt’s borders so straight?','Most of Egypt’s borders run across empty desert, so colonial-era agreements simply used lines of latitude and longitude, like the 22nd parallel in the south and the 25th meridian in the west.',['LBY','SDN']],
 ['CAN','Why is so much of the US–Canada border a straight line?','From Lake of the Woods to the Rockies the border follows the 49th parallel, agreed in 1818. The Oregon Treaty of 1846 carried the same line to the Pacific.',['USA']],
 ['NAM','What is Namibia’s Caprivi Strip?','That thin finger in the north-east was handed to Germany in 1890 so its colony could reach the Zambezi river. The river turned out not to be navigable there.',['BWA','ZMB','AGO']],
 ['AFG','What is Afghanistan’s long thin tail?','The Wakhan Corridor was set in the 1890s as a buffer, so that British India and the Russian Empire would not share a border.',['TJK','PAK','CHN']],
 ['COD','Why does DR Congo have such a tiny coast?','At the Berlin Conference of 1884 to 1885 the Congo Free State was given a narrow strip along the mouth of the Congo River so it could reach the Atlantic.',['AGO','COG']],
 ['LSO','Why is Lesotho completely surrounded by South Africa?','The mountain kingdom of the Basotho became a British protectorate in 1868, which kept it separate when the rest of the region was joined into South Africa.',['ZAF']],
 ['PAN','Why is Panama its own country?','Panama broke away from Colombia in 1903 with backing from the United States, which then built the Panama Canal across it.',['COL','CRI']],
 ['PAK','Where did the India–Pakistan border come from?','It was drawn in a hurry in 1947 by the Radcliffe Line, when British India was partitioned into India and Pakistan.',['IND']],
 ['TZA','Why does the Kenya–Tanzania border bend?','The straight line kinks around Mount Kilimanjaro so the mountain fell in German East Africa, today Tanzania, under an 1886 Anglo-German agreement.',['KEN']],
 ['NOR','Why do Norway and Sweden split Scandinavia lengthwise?','Their long border mostly follows the mountains that run down the peninsula, with Norway on the Atlantic side.',['SWE']],
 ['BRA','Why is Brazil so big?','A 1494 treaty gave Portugal only the eastern tip of South America, but Portuguese settlers pushed far inland. The Treaty of Madrid in 1750 recognised most of that land as Portuguese.',['ARG','BOL','PER','COL']],
 ['RUS','Why does Russia have a piece between Poland and Lithuania?','Kaliningrad was the German city of Königsberg in East Prussia. It went to the Soviet Union after World War II and stayed with Russia when the USSR broke up.',['POL','LTU']],
 ['ITA','Why is Italy shaped like a boot?','Italy follows the long Apennine peninsula into the Mediterranean, and its northern border runs along the Alps.',['FRA','CHE','AUT','SVN']]];
const TRICKS=[
 ['ITA','Italy','A boot about to kick Sicily like a football.'],['CHL','Chile','Long and thin like a chili pepper.'],['CUB','Cuba','A crocodile lying in the Caribbean.'],['VNM','Vietnam','A long S-shape hugging the coast.'],
 ['SVN','Slovenia vs Slovakia','SlovENia touches the sEa (a short Adriatic coast). SlovAKia is lAndlocKed.'],['AUT','Austria vs Australia','Austria is the small one in the Alps with Vienna. Australia is the big one with kangaroos.'],
 ['NER','Niger vs Nigeria','Nigeria is the coastal one with the most people in Africa. Niger is the big landlocked one to its north.'],['AUS','Australia’s capital','Not Sydney: Canberra was built as a compromise between Sydney and Melbourne.'],
 ['CAN','Canada’s capital','Not Toronto: Ottawa sits on the border of English- and French-speaking Canada.'],['BRA','Brazil’s capital','Not Rio: Brasília was built in the 1950s to pull people inland.'],['TUR','Turkey’s capital','Not Istanbul: Ankara, chosen by Atatürk in 1923.'],
 ['CHE','Switzerland’s capital','Bern. The Swiss call it the federal city, but it’s the one to remember.'],['BFA','Burkina Faso’s capital','Ouagadougou: say it “wah-gah-DOO-goo”.'],['LKA','Sri Lanka','A teardrop falling from the tip of India.'],
 ['LIE','Double landlocked','Liechtenstein and Uzbekistan are the only two countries whose neighbors are all landlocked too.']];
const learnList=(type)=>{const isS=type==='stories',L=(isS?STORIES:TRICKS).filter(x=>INFO[x[0]]);
  P.innerHTML=`<div class="p-ask">${isS?'Why is it shaped like that?':'Memory tricks'}</div><div class="lst">${L.map((x,k)=>`<button class="chip" data-k="${k}">${esc(isS?INFO[x[0]].name:x[1])}</button>`).join('')}</div><div id="lsbody" class="lsbody"><p class="qsub">Pick one to see it on the map.</p></div>`;swap();
  P.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.k];P.querySelectorAll('[data-k]').forEach(c=>c.classList.toggle('on',c===b));gW.selectAll('.c').classed('ok1 ok2 focus',false);setCls(x[0],'focus');
    if(isS){(x[3]||[]).forEach(n=>setCls(n,'ok2'));flyIds([x[0],...(x[3]||[])],.8,8);$('#lsbody').innerHTML=`<h3>${esc(x[1])}</h3><p>${esc(x[2])}</p>`}
    else{flyTo(x[0],.4,8,900);$('#lsbody').innerHTML=`<h3>${flagImg(INFO[x[0]].c2,'cfl')} ${esc(x[1])}</h3><p>${esc(x[2])}</p>`}tone(600,.06)})};
reg('stories',{g:'Learn',cat:'learn',world:1,t:'Border Stories',d:'Why is Chile so thin? Why is Lesotho inside South Africa? The stories behind the shapes.',ic:'<path d="M5 4h10l4 4v12H5z"/><path d="M8 11h8M8 15h6"/>'});
reg('tricks',{g:'Learn',cat:'learn',world:1,t:'Memory Tricks',d:'Little hooks that make shapes and capitals stick.',ic:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'});
EXT.stories=()=>{G.type='stories';G.practice=true;G.noMissList=true;G.items=[];G.tick=()=>{};later(()=>learnList('stories'),400)};
EXT.tricks=()=>{G.type='tricks';G.practice=true;G.noMissList=true;G.items=[];G.tick=()=>{};later(()=>learnList('tricks'),400)};

/* ================= Mini-documentaries (narrated region tours) ================= */
reg('docs',{g:'Learn',cat:'learn',t:'Mini-Docs',d:'A short narrated tour of a region, country by country.',ic:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'});
EXT.docs=()=>{G.type='docs';G.practice=true;G.noMissList=true;G.tick=()=>{};$('#stage').classList.add('docmode');const ids=quizList(G.reg).filter(i=>FBY[i.id]&&(i.x?.s||i.facts?.length)).sort((a,b)=>(b.pop||0)-(a.pop||0)).slice(0,8).map(i=>i.id);G.items=ids;let k=-1,t=0,stop=false;
  G.cleanup=()=>{stop=true;clearTimeout(t);$('#stage').classList.remove('docmode');try{speechSynthesis.cancel()}catch(e){}};
  const line=i=>[i.x?.s,...(i.facts||[])].filter(Boolean).slice(0,2).join(' ');
  const play=()=>{if(stop||!G)return;k++;gW.selectAll('.c').classed('focus',false);if(k>=ids.length){P.innerHTML=`<div class="p-ask">That was ${esc(RG(G.reg).name)}</div><div class="ract"><button class="btn pri" id="dAgain">Watch again</button><button class="btn" id="dMenu">Menu</button></div>`;resetZoom(900);$('#dAgain').onclick=()=>{k=-1;play()};$('#dMenu').onclick=goMenu;return}
    const i=INFO[ids[k]],txt=`${i.name}. ${line(i)}`;setCls(i.id,'focus');flyTo(i.id,.45,8,1400);
    P.innerHTML=`<div class="docc"><small>${esc(RG(G.reg).name)} · ${k+1} of ${ids.length}</small><h2>${flagImg(i.c2,'cfl')} ${esc(i.name)}</h2><p>${esc(line(i))}</p></div><div class="legend"><button class="chip" id="dNext">Next</button><button class="chip" id="dStop">Stop</button></div>`;
    $('#dNext').onclick=()=>{clearTimeout(t);try{speechSynthesis.cancel()}catch(e){}play()};$('#dStop').onclick=goMenu;HOOK.say?.(txt);t=setTimeout(play,Math.max(6000,txt.length*75))};
  later(()=>{P.innerHTML=`<div class="docc"><small>A Terra Atlas mini-doc</small><h2>${esc(RG(G.reg).name)}</h2><p>${ids.length} countries, about a minute. Sound on.</p></div>`;t=setTimeout(play,2500)},400)};

/* ================= boss-round twists ================= */
const TW={eu4:'blank',am5:'mirror',as5:'timed',af5:'blank timed',oc5:'mirror',wo6:'blank'};
const TWN={blank:'No borders',mirror:'Mirror world',timed:'Beat the clock'};
HOOK.boss=n=>{if(!G)return;const tw=(TW[n.id]||'blank').split(' ');const st=$('#stage');tw.forEach(t=>st.classList.add('boss-'+t));G.twist=tw;
  setTimeout(()=>toast(`Boss round: <b>${tw.map(t=>TWN[t]).join(' + ')}</b>`,2600),600);
  if(tw.includes('timed')){if(G.type==='type'&&G.limit)G.limit=Math.round(G.limit*.7);else{const lim=Math.max(60,G.items.length*6);const bt=G.tick;G.tick=()=>{bt?.();const left=lim-(Date.now()-G.t0)/1000;const c=$('#clk');if(c)c.innerHTML=`<b>${clock(Math.max(0,left))}</b> left`;if(left<=0&&!G.over){G.over=true;finish()}}}}};
{const base=HOOK.leave;HOOK.leave=()=>{base?.();$('#stage').classList.remove('boss-blank','boss-mirror','boss-timed','blindmap','buildmap','zenmode','docmode','blindreveal')}}

/* ================= career flight path ================= */
{const base=HOOK.career;HOOK.career=()=>{base?.();try{const el=$('#carList');if(!el||!FEATS.length)return;const w=320,h=150;const pr=d3.geoNaturalEarth1().fitExtent([[4,4],[w-4,h-4]],{type:'Sphere'});const p=d3.geoPath(pr);
  const stops=[[10,50],[-85,25],[100,30],[20,2],[140,-28],[0,-50]];const CS=HOOK.careerSummary?.()||{idx:1};const done=Math.max(0,CS.idx-1);
  const land=FEATS.map(f=>p(f)).join('');let arcs='';for(let k=0;k<stops.length-1;k++){arcs+=`<path class="leg ${k<done?'done':''}" d="${p({type:'LineString',coordinates:[stops[k],stops[k+1]]})}"/>`}
  const dots=stops.map((s,k)=>{const q=pr(s);return `<circle class="stop ${k<=done?'on':''} ${k===done?'cur':''}" cx="${q[0]}" cy="${q[1]}" r="${k===done?5:3.5}"/>`}).join('');
  const plane=pr(stops[Math.min(done,stops.length-1)]);
  el.insertAdjacentHTML('afterbegin',`<div class="flight"><svg viewBox="0 0 ${w} ${h}"><path class="land" d="${land}"/>${arcs}${dots}<text x="${plane[0]}" y="${plane[1]-9}" class="pl">✈</text></svg><small>Your route: each chapter is one leg of the trip</small></div>`)}catch(e){}}}

/* ================= explore: free camera keys ================= */
document.addEventListener('keydown',e=>{if(MODE!=='explore'||e.target.matches?.('input,select,textarea'))return;const d=60/K,m={ArrowLeft:[d,0],ArrowRight:[-d,0],ArrowUp:[0,d],ArrowDown:[0,-d],a:[d,0],d:[-d,0],w:[0,d],s:[0,-d]}[e.key];
  if(m){e.preventDefault();svg.transition().duration(160).call(zoom.translateBy,m[0],m[1]);return}if(e.key==='+'||e.key==='=')svg.transition().duration(250).call(zoom.scaleBy,1.5);if(e.key==='-')svg.transition().duration(250).call(zoom.scaleBy,1/1.5)});
}
