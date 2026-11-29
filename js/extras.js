/* ---------- part 2: extra modes, layers, progress ---------- */
/* Terra Atlas: extra modes, learning layers, progress and badges */
{
const today=(o=0)=>{const d=new Date(Date.now()+o*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hashStr=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const pick=(a,n,r=RNG)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
const ALLQ=()=>quizList('world').map(i=>i.id);
const P=$('#prompt');
const tickClock=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
function mark(q,v){G.res[q]=v;G.done.add(q);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0}
function flyBounds(fc,frac=.6,maxK=12){const b=path.bounds(fc);if(!isFinite(b[0][0]))return;const ptop=W<600?200:260,avH=H-ptop;
  const k=Math.max(1,Math.min(maxK,frac/Math.max((b[1][0]-b[0][0])/W,(b[1][1]-b[0][1])/avH)));
  svg.transition().duration(RMD*900).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+ptop)/2).scale(k).translate(-(b[0][0]+b[1][0])/2,-(b[0][1]+b[1][1])/2))}
const fc=fs=>({type:'FeatureCollection',features:fs.filter(Boolean)});

/* combo burst */
window.burst=function(e,combo){const p=d3.pointer(e,gW.node());const cols=['#ff6a45','#f2c94c','#59d3c0','#fff'];
  for(let n=0;n<14;n++){const a=Math.random()*Math.PI*2,d=(26+Math.random()*34)/K;gFx.append('circle').attr('cx',p[0]).attr('cy',p[1]).attr('r',(2+Math.random()*2.5)/K).style('fill',cols[n%4]).style('stroke','none')
    .transition().duration(650+Math.random()*300).ease(d3.easeCubicOut).attr('cx',p[0]+Math.cos(a)*d).attr('cy',p[1]+Math.sin(a)*d).style('opacity',0).remove()}
  if(combo%5===0){toast(`<span style="color:#f2c94c">Streak ×${combo}</span> · bonus points ×${1+Math.floor(combo/5)}`,1200);tone(880,.08);tone(1320,.14,'sine',.05,.06)}};

/* ---------- challenges ---------- */
EXT.speed=()=>{G.type='pin';G.variant='speed';G.pen=0;pinGame()};
EXT.survival=()=>{G.type='pin';G.variant='survival';G.lives=3;pinGame()};
EXT.daily=()=>{const d=store.get('daily',{});const r=rng(hashStr('terra'+today()));RNG=r;
  const ids=pick(ALLQ(),12,r),kinds=pick(['pin','pin','pin','flag','flag','cappin','cappin','capquiz','capquiz','outline','outline','pin'],12,r);
  const rounds=ids.map((id,k)=>({id,k:(kinds[k]==='cappin'||kinds[k]==='capquiz')&&!INFO[id].cap?.length?'pin':kinds[k]}));
  G.practice=d.last===today();if(G.practice)setTimeout(()=>toast('Already played today. This one is practice.',2200),900);mixGame(rounds)};
HOOK.mix=(r)=>mixGame(r);
function mixGame(rounds){
  G.type='mix';G.items=rounds.map(r=>r.id);G.kinds=rounds.map(r=>r.k);G.pool=ALLQ();G.tick=tickClock;
  G.paint=()=>{for(const[id,v]of Object.entries(G.res))setCls(id,['','ok1','ok2','ok3','fail'][v])};
  const KL={pin:'Click on',flag:'Which country flies this flag? Click it.',cappin:'Click the country whose capital is',outline:'Which country has this shape?',capquiz:'What is the capital of'};
  const TG={pin:'Map',flag:'Flag',cappin:'Capital hunt',outline:'Shape',capquiz:'Capital'};
  G.show=()=>{const i=cur(),k=G.kinds[G.idx];G.tries=0;G.reveal=false;G.click=null;
    if(['pin','flag','cappin'].includes(k)){
      const body=k==='flag'?flagImg(i.c2,'p-flag'):`<div class="p-big">${esc(k==='cappin'?i.cap[0]:i.name)}</div>`;
      P.innerHTML=`<span class="ktag">${TG[k]}</span><div class="p-ask">${KL[k]}</div>${body}${progressHTML()}`;
      G.click=(id,e)=>{if(G.reveal){if(id===i.id){G.reveal=false;record(id,4);setCls(id,'fail');popLabel(id);next()}else ringAt(i.id);return}
        if(G.done.has(id)&&id!==i.id){toast(esc(INFO[id].name));return}
        if(id===i.id){const v=Math.min(3,G.tries+1);record(id,v);setCls(id,['','ok1','ok2','ok3'][v]);ripple(e,'#59d3c0');sOk();popLabel(id);if(v===1&&G.combo>=3)burst(e,G.combo);next()}
        else{G.tries++;flash(id);sBad();shake();toast(`That's ${esc(INFO[id]?.name||'not it')}`,1000,'rgba(229,72,77,.92)');if(G.tries>=3){G.reveal=true;elsOf(i.id).classed('blink',true);ringAt(i.id);$('#prompt .p-ask').textContent='Here it is. Click the flashing country to continue'}}}}
    else{const pool=quizList('world').filter(x=>k!=='capquiz'||x.cap?.length),opts=pick([i,...distractors(i,pool)],4),lab=o=>k==='capquiz'?o.cap[0]:o.name;
      P.innerHTML=`<span class="ktag">${TG[k]}</span><div class="p-ask">${KL[k]}</div>${k==='outline'?silhouette(i.id,220,140):`<div class="p-big">${flagImg(i.c2,'pflag')}${esc(i.name)}</div>`}<div class="choices">${opts.map(o=>`<button data-o="${o.id}">${esc(lab(o))}</button>`).join('')}</div>${progressHTML()}`;
      let lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;
        if(b.dataset.o===i.id){lock=true;b.classList.add('y');const v=G.tries+1;record(i.id,v);setCls(i.id,['','ok1','ok2','ok3'][v]);sOk();popLabel(i.id);setTimeout(next,900)}
        else{G.tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(G.tries>=2){lock=true;P.querySelector(`[data-o="${i.id}"]`).classList.add('y');record(i.id,4);setCls(i.id,'fail');popLabel(i.id);setTimeout(next,1500)}}})}
    swap()};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length)return finish();later(G.show,200)};
  later(G.show,450)}

/* ---------- roulette ---------- */
const rl=document.createElement('div');rl.id='roul';rl.innerHTML='<div class="rbox glass"><div class="lbl2">Spinning…</div><div class="reel" id="rlm"><div>…</div></div><div class="reel small" id="rlr"><div>…</div></div><div class="lbl2" id="rlx">&nbsp;</div></div>';document.body.appendChild(rl);
HOOK.roulette=()=>{const MS=['pin','type','flag','cappin','capquiz','nameit','border','outline','nature','city','fbuild','hotcold','survival','speed'];
  const WR=Object.keys(REGIONS),m=MS[Math.random()*MS.length|0],ad=MODES.find(x=>x.k===m).adm&&Math.random()<.25;
  let r=ad?Object.keys(ADMREG)[Math.random()*8|0]:WR[Math.random()*WR.length|0];if((m==='type'||m==='speed')&&r==='world')r=WR[1+(Math.random()*(WR.length-1)|0)];
  rl.classList.add('on');let n=0;const tot=22;
  const spin=()=>{n++;const fin=n>=tot;$('#rlm').innerHTML=`<div>${esc(MN(fin?m:MS[Math.random()*MS.length|0]))}</div>`;$('#rlr').innerHTML=`<div>${esc(RG(fin?r:WR[Math.random()*WR.length|0]).name)}</div>`;$('#rlm div').animate([{transform:'translateY(-60%)',opacity:0},{transform:'none',opacity:1}],{duration:fin?380:110});
    tone(300+n*25,.04,'square',.025);if(!fin)setTimeout(spin,40+n*n*.55);else{sOk();$('#rlx').textContent='Good luck!';setTimeout(()=>{rl.classList.remove('on');$('#rlx').innerHTML='&nbsp;';startGame(m,r)},1100)}};spin()};

/* ---------- hot & cold ---------- */
EXT.hotcold=()=>{const CAPV=G.mode==='hotcap',AD=isAdm(G.reg),HARD=!!(window.__set&&window.__set.hard);G.type='hotcold';G.noMissList=true;G.tick=tickClock;
  const universe=AD?quizList(G.reg):quizList('world');G.pool=universe.map(i=>i.id);
  const targets=pick(quizList(G.reg).filter(i=>!CAPV||i.capLL),3);G.items=targets.map(t=>t.id);G.scores=[];
  G.custom=()=>{const n=G.items.length,tot=G.scores.reduce((a,b)=>a+b,0),pct=Math.round(tot/n);return{pct,big:pct+'%',label:`${G.scores.map(x=>x+'%').join(' · ')} across ${n} mysteries`,score:pct}};
  const samp={};const S=id=>samp[id]||(samp[id]=(()=>{const pts=[];const w=a=>typeof a[0]==='number'?pts.push(a):a.forEach(w);w(FBY[id].geometry.coordinates);const st=Math.max(1,Math.floor(pts.length/140));return pts.filter((_,k)=>k%st===0)})());
  const dist=(a,b)=>{if(a===b)return 0;if(CAPV)return d3.geoDistance(INFO[a].capLL,INFO[b].capLL)*6371;const A=S(a),B=S(b);let m=9;for(const p of A)for(const q of B){const d=d3.geoDistance(p,q);if(d<m)m=d}return m*6371<(AD?15:60)?0:m*6371};
  const SC=AD?900:2500;const col=d=>d===0&&!CAPV?'#8b0000':d3.interpolateYlOrRd(.92-.88*Math.min(1,Math.pow(d/SC,.6)));
  const ctr=id=>CAPV?INFO[id].capLL:d3.geoCentroid(mainPart(FBY[id]));
  const brg=(a,b)=>{const p=ctr(a),q=ctr(b),r=Math.PI/180,y=Math.sin((q[0]-p[0])*r)*Math.cos(q[1]*r),x=Math.cos(p[1]*r)*Math.sin(q[1]*r)-Math.sin(p[1]*r)*Math.cos(q[1]*r)*Math.cos((q[0]-p[0])*r);return Math.atan2(y,x)/r};
  const label=id=>CAPV?INFO[id].cap[0]:INFO[id].name;
  let gs=[];const names=new Map();for(const i of universe){names.set(norm(i.name),i.id);for(const a of ALIAS[i.id]||[])names.set(norm(a),i.id);if(CAPV)for(const c of i.cap||[])names.set(norm(c),i.id)}
  const paint=()=>{gs.forEach(g=>elsOf(g.id).style('fill',g.id===cur()?.id?'#59d3c0':col(g.d)));if(CAPV){gFx.selectAll('.hcm').remove();const m=gFx.append('g').attr('class','hcm');gs.forEach(g=>{const p=proj(INFO[g.id].capLL);if(!p)return;m.append('circle').attr('cx',p[0]).attr('cy',p[1]).attr('r',6/K).style('fill',g.id===cur()?.id?'#59d3c0':col(g.d)).style('stroke','#fff').style('stroke-width',2/K);m.append('text').attr('x',p[0]+9/K).attr('y',p[1]+4/K).text(label(g.id)).style('font',`800 ${12/K}px "Public Sans"`).style('fill','#fff').style('paint-order','stroke').style('stroke','#0c2a35').style('stroke-width',3/K)})}};G.paint=paint;
  const list=()=>{const l=$('#hcl');if(!l)return;l.innerHTML=gs.slice().sort((a,b)=>a.d-b.d).map(g=>{const win=g.id===cur().id;return `<div class="hcr"><i style="background:${win?'#59d3c0':col(g.d)}"></i><b>${esc(label(g.id))}</b><span>${win?'found it':HARD?'':g.d===0?'touching':Math.round(g.d).toLocaleString('en-US')+' km'}</span>${win||g.d===0||HARD?'':`<svg viewBox="0 0 24 24" style="transform:rotate(${g.b}deg)"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`}</div>`}).join('');$('#hcn').textContent=gs.length};
  const guess=(id,e)=>{const t=cur();if(!t||G.lock||!$('#hcin'))return;if(!G.pool.includes(id))return;if(CAPV&&!INFO[id].capLL)return;if(gs.some(g=>g.id===id))return toast(`Already guessed ${esc(label(id))}`);
    const d=dist(id,t.id);gs.push({id,d,b:id===t.id?0:brg(id,t.id)});paint();list();
    if(id===t.id){G.lock=true;const n=gs.length,sc=Math.max(10,100-(n-1)*6);G.scores.push(sc);mark(t.id,n===1?1:n<=5?2:n<=10?3:4);bumpRec(t.id,n<=3);sOk();if(e)burst(e,5);popLabel(t.id);
      $('#hcmsg').innerHTML=`Found ${esc(label(t.id))} in <b>${n}</b> ${n===1?'guess':'guesses'} · +${sc}%`;setTimeout(next,2400)}
    else{d<SC/5?tone(700,.08):sBad();$('#hcmsg').innerHTML=HARD?`<b>${esc(label(id))}</b>: check its color`:d===0?`<b>${esc(label(id))}</b> is touching the mystery ${AD?'place':'country'}!`:`<b>${esc(label(id))}</b> is ${Math.round(d).toLocaleString('en-US')} km away`}};
  G.click=(id,e)=>guess(id,e);
  G.show=()=>{gs=[];G.lock=false;gW.selectAll('path.c,circle.dot').style('fill',null);gFx&&gFx.selectAll('.hcm').remove();resetZoom(500);
    const what=CAPV?'capital city':AD?'place':'country';
    P.innerHTML=`<span class="ktag">Mystery ${G.idx+1} of ${G.items.length}${HARD?' · hard mode':''}</span><div class="p-ask">Find the mystery ${what}${G.reg!=='world'?' (in '+esc(RG(G.reg).name)+')':''}. ${CAPV?'Type a capital, or click a country to guess its capital.':'Click a '+(AD?'place':'country')+' or type a guess.'}</div>
    <div class="ans search" style="position:relative"><input id="hcin" placeholder="Type a ${CAPV?'capital':AD?'name':'country'}" autocomplete="off" spellcheck="false"><button class="btn pri" id="hcgo">Guess</button><button class="btn" id="hcgu">Give up</button><div id="hcsug" class="glass"></div></div>
    <div class="cres"><span id="hcmsg">${HARD?'Colors only: redder is closer.':'Each guess shows its distance and the direction to go.'}</span> · Guesses <b id="hcn">0</b></div><div class="hcbar"></div><div class="hcbl"><span>Far</span><span>Close</span><span>${CAPV?'Very close':'Touching'}</span></div><div class="hcl" id="hcl"></div>`;
    const inp=$('#hcin'),sg2=$('#hcsug');let opts=[],oi=0;
    const go=()=>{const id=opts[oi]?.id||names.get(norm(inp.value));if(!id)return toast('Nothing by that name');inp.value='';sg2.style.display='none';guess(id)};
    inp.oninput=()=>{const n=norm(inp.value);if(!n){sg2.style.display='none';opts=[];return}opts=universe.filter(i=>(CAPV?(i.cap||[]):[i.name,...(ALIAS[i.id]||[])]).some(a=>norm(a).startsWith(n))).slice(0,6);oi=0;
      sg2.innerHTML=opts.map((o,k)=>`<button data-k="${k}" class="${k?'':'on'}">${esc(label(o.id))}</button>`).join('');sg2.style.display=opts.length?'block':'none'};
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();oi=(oi+(e.key==='ArrowDown'?1:-1)+opts.length)%Math.max(1,opts.length);sg2.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===oi))}};
    sg2.onclick=e=>{const b=e.target.closest('[data-k]');if(b){oi=+b.dataset.k;go()}};$('#hcgo').onclick=go;
    $('#hcgu').onclick=()=>{if(G.lock)return;G.lock=true;const t=cur();G.scores.push(0);mark(t.id,4);bumpRec(t.id,false);setCls(t.id,'fail blink');flyTo(t.id,.3,6,800);popLabel(t.id);$('#hcmsg').innerHTML=`It was <b>${esc(label(t.id))}</b>`;sBad();setTimeout(()=>{setCls(t.id,'');next()},2400)};
    setTimeout(()=>inp.focus({preventScroll:true}),500);swap()};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length){gW.selectAll('path.c,circle.dot').style('fill',null);gFx.selectAll('.hcm').remove();return finish()}G.show()};
  G.cleanup=()=>{gW.selectAll('path.c,circle.dot').style('fill',null);gFx&&gFx.selectAll('.hcm').remove()};
  later(G.show,450)};
EXT.hotcap=()=>EXT.hotcold();

/* ---------- home stats + party screen ---------- */
HOOK.homeStats=()=>{const ids=ALLQ(),d=store.get('daily',{});const played=d.last===today();
  return{mastered:ids.filter(id=>mk(id)===4).length,total:ids.length,badges:(()=>{const A=HOOK.ach?.();return A?A.ACH.filter(a=>A.val(a[4])>=a[5]).length:0})(),nb:42,dailyOpen:!played,daily:played?`Daily done · ${d.streak||1}-day streak`:d.last===today(-1)?`Keep your ${d.streak}-day streak alive`:'Today\'s daily is ready'}};
HOOK.party=()=>{const ms=MODES.filter(m=>!['explore','progress','roulette','weak','daily'].includes(m.k));
  $('#pMode').innerHTML=ms.map(m=>`<option value="${m.k}">${esc(m.t)}</option>`).join('');
  $('#pReg').innerHTML=Object.entries(REGIONS).concat(Object.entries(ADMREG)).map(([k,r])=>`<option value="${k}" ${k===MREG?'selected':''}>${esc(r.name)}</option>`).join('');
  $('#pMake').onclick=()=>{const m=$('#pMode').value,r=$('#pReg').value;const mm=MODES.find(x=>x.k===m);
    if(isAdm(r)&&!mm.adm){$('#pOut').innerHTML='<p class="rec">That mode is for countries only. Pick a world region.</p>';return}
    const code=`${m}.${r.toLowerCase()}.${((Math.random()*4294967295)>>>0).toString(36)}`;
    $('#pOut').innerHTML=`<div class="ccode"><code id="pc">${code}</code><button class="btn" id="pcc">Copy</button><button class="btn pri" id="pcp">Play it now</button></div><p class="rec" style="text-align:center;margin-top:8px">Send the code to a friend. You both get identical questions. After you play, the results screen gives a new code with your score attached, so they can see what to beat.</p>`;
    $('#pcc').onclick=()=>{try{navigator.clipboard.writeText(code).then(()=>toast('Code copied'),()=>toast('Select the code and copy it'))}catch(e){toast('Select the code and copy it')}};$('#pcp').onclick=()=>playCode(code)};
  showScr('sParty')};

HOOK.dailyBadge=()=>{const d=store.get('daily',{});const live=d.last===today()||d.last===today(-1);return live&&d.streak?`<span class="best" style="color:#f2c94c">${d.last===today()?'Done · ':''}${d.streak}-day streak</span>`:''};

/* ---------- borders ---------- */
EXT.border=()=>{
  const all=ALLQ(),S=new Set(all);G.type='border';G.pool=all;
  G.items=G.items.filter(id=>(INFO[id].bord||[]).some(b=>S.has(b))).slice(0,G.practice?99:15);
  let need,got,miss,last=[];
  const clear=()=>last.forEach(id=>setCls(id,''));
  G.paint=()=>{if(!G.items[G.idx])return;setCls(cur().id,'focus');got&&got.forEach(id=>setCls(id,'ok1'))};
  G.tick=tickClock;
  G.show=()=>{clear();const i=cur();need=new Set(i.bord.filter(b=>S.has(b)));got=new Set();miss=0;last=[i.id,...need];
    setCls(i.id,'focus');{const tb=path.bounds(mainPart(FBY[i.id])),cx=(tb[0][0]+tb[1][0])/2,cy=(tb[0][1]+tb[1][1])/2,r=Math.max(tb[1][0]-tb[0][0],tb[1][1]-tb[0][1])*1.6+12;let u=[[cx-r/3,cy-r/3],[cx+r/3,cy+r/3]];for(const b of need){if(!FBY[b])continue;const nb=path.bounds(FBY[b]);u=[[Math.min(u[0][0],Math.max(nb[0][0],cx-r)),Math.min(u[0][1],Math.max(nb[0][1],cy-r))],[Math.max(u[1][0],Math.min(nb[1][0],cx+r)),Math.max(u[1][1],Math.min(nb[1][1],cy+r))]]}
      const ptop=W<600?200:260,k=Math.max(1,Math.min(10,.8/Math.max((u[1][0]-u[0][0])/W,(u[1][1]-u[0][1])/(H-ptop))));svg.transition().duration(RMD*900).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+ptop)/2).scale(k).translate(-(u[0][0]+u[1][0])/2,-(u[0][1]+u[1][1])/2))}
    P.innerHTML=`<div class="p-ask">Click every country that borders</div><div class="p-big">${flagImg(i.c2,'pflag')}${esc(i.name)}</div><div class="p-row"><span>Found <b id="bgot">0</b> / ${need.size}</span><span>Misses <b id="bmiss">0</b></span></div>${progressHTML()}<div class="legend"><button class="chip" id="bgu" style="min-height:28px">Show me</button></div>`;
    $('#bgu').onclick=()=>{const left=[...need].filter(b=>!got.has(b));left.forEach(b=>{setCls(b,'fail blink');popLabel(b)});mark(i.id,4);bumpRec(i.id,false);setTimeout(next,2200)};swap()};
  G.click=(id,e)=>{const i=cur();if(!i||!need)return;
    if(id===i.id){toast(`That's ${esc(i.name)} itself`);return}
    if(got.has(id))return;
    if(need.has(id)){got.add(id);setCls(id,'ok1');ripple(e,'#59d3c0');sOk();popLabel(id);$('#bgot').textContent=got.size;
      if(got.size===need.size){const v=Math.min(4,miss+1);mark(i.id,v);bumpRec(i.id,v===1);if(v===1&&G.combo>=3)burst(e,G.combo);setTimeout(next,900)}}
    else{miss++;$('#bmiss').textContent=miss;flash(id);sBad();shake();toast(`${esc(INFO[id]?.name||'That')} doesn't border ${esc(i.name)}`,1300,'rgba(229,72,77,.92)')}};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length){clear();return finish()}G.show()};
  later(G.show,450);
};

/* ---------- outline ---------- */
function shapeOf(id){const f=FBY[id];if(f.geometry.type!=='MultiPolygon')return f;const m=mainPart(f),c=d3.geoCentroid(m),am=d3.geoArea(m);
  const parts=f.geometry.coordinates.filter(p=>{const g={type:'Polygon',coordinates:p};return d3.geoArea(g)>=am*.015&&d3.geoDistance(d3.geoCentroid(g),c)<.33});return{type:'Feature',geometry:{type:'MultiPolygon',coordinates:parts}}}
function silhouette(id,w=240,h=160){const f=shapeOf(id),c=d3.geoCentroid(mainPart(FBY[id]));const pr=d3.geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).fitExtent([[10,10],[w-10,h-10]],f);
  return `<svg class="sil" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="${d3.geoPath(pr)(f)}"/></svg>`}
function distractors(i,pool,n=3){if(window.smartDistractors)return smartDistractors(i,pool,n);const p=pool.filter(x=>x.id!==i.id);const near=p.filter(x=>x.sub===i.sub);return pick(near.length>=n?near:p,n)}
EXT.outline=()=>{G.type='outline';G.items=G.items.slice(0,G.practice?99:12);G.tick=tickClock;
  const pool=quizList(G.reg);
  G.paint=()=>{for(const[id,v]of Object.entries(G.res))setCls(id,['','ok1','ok2','ok3','fail'][v])};
  G.show=()=>{const i=cur();G.tries=0;const opts=pick([i,...distractors(i,pool)],4);
    P.innerHTML=`<div class="p-ask">Which ${placeWord(G.reg)} has this shape?</div>${silhouette(i.id)}<div class="choices">${opts.map(o=>`<button data-o="${o.id}">${esc(o.name)}</button>`).join('')}</div>${progressHTML()}`;
    let lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;
      if(b.dataset.o===i.id){lock=true;b.classList.add('y');const v=G.tries+1;record(i.id,v);setCls(i.id,['','ok1','ok2','ok3'][v]);sOk();flyTo(i.id,.35,8,800);popLabel(i.id);setTimeout(next,1500)}
      else{G.tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(G.tries>=2){lock=true;P.querySelector(`[data-o="${i.id}"]`).classList.add('y');record(i.id,4);setCls(i.id,'fail');flyTo(i.id,.35,8,800);popLabel(i.id);setTimeout(next,2000)}}});
    swap()};
  const next=()=>{if(!G)return;G.idx++;resetZoom(600);if(G.idx>=G.items.length)return finish();later(G.show,350)};
  later(G.show,450)};

/* ---------- rivers & peaks ---------- */
let RIVS=null;
EXT.nature=()=>{
  G.type='nature';G.noMissList=true;G.tick=tickClock;
  if(!RIVS)RIVS=topojson.feature(TOPO,TOPO.objects.rivers).features.map(f=>(f.len=d3.geoLength(f),f)).sort((a,b)=>b.len-a.len);
  const ids=quizList(G.reg),inRiv=new Set(ids.flatMap(i=>i.rivers||[])),inPh=new Set(ids.flatMap(i=>(i.phys||[]).map(p=>p[0])));
  const top=RIVS.slice(0,90).filter(f=>!/[()]/.test(f.properties.name));
  const rivC=top.filter(f=>inRiv.has(f.properties.name));
  const phC=LAB.phys.filter(p=>['Mountains','Desert','Plateau'].includes(p.t)&&p.r<=4&&inPh.has(p.n));
  const pkC=ids.filter(i=>i.x?.hp&&!/^(Unnamed|Near )/.test(i.x.hp[0]));
  const qs=[...pick(rivC,5).map(f=>({t:'riv',f})),...pick(phC,5).map(p=>({t:'ph',p})),...pick(pkC,5).map(i=>({t:'pk',i}))];
  const Q=pick(qs,qs.length);G.items=Q.map((_,k)=>'q'+k);G.qs=Q;
  if(!Q.length){toast('Not enough features in this region');return setTimeout(goMenu,1500)}
  G.custom=()=>{const n=G.items.length,ok=G.items.filter(q=>G.res[q]===1).length;const pct=Math.round(ok/n*100);return{pct,big:pct+'%',label:`${ok} of ${n} on the first try`,score:pct}};
  let marker=null;
  const cleanup=()=>{gW.classed('nmode',false);gRiv&&gRiv.style('display','none').selectAll('.riv').classed('hl',false);marker&&marker.remove();marker=null};
  G.cleanup=cleanup;
  G.show=()=>{cleanup();const q=Q[G.idx];G.tries=0;G.click=null;
    if(q.t==='riv'){gW.classed('nmode',true);gRiv.style('display',null).selectAll('.riv').classed('hl',f=>f.properties.name===q.f.properties.name);
      flyBounds(fc(gRiv.selectAll('.hl').data()),.7,8);
      const opts=pick([q.f.properties.name,...pick(top.map(f=>f.properties.name).filter(n=>n!==q.f.properties.name),3)],4);choice('Which river is glowing on the map?',opts,q.f.properties.name)}
    else if(q.t==='ph'){const pt=proj([q.p.x,q.p.y]);marker=gFx.append('g');[0,1].forEach(n=>marker.append('circle').attr('cx',pt[0]).attr('cy',pt[1]).attr('r',4/K).attr('class','pulse').style('animation-delay',n*.7+'s'));
      marker.append('circle').attr('cx',pt[0]).attr('cy',pt[1]).attr('r',5).style('fill','#ff6a45').style('stroke','#fff').attr('class','pdot');
      const k=Math.min(12,Math.max(1.6,70/(Math.sqrt(q.p.a)*proj.scale())));svg.transition().duration(RMD*900).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+260)/2).scale(k).translate(-pt[0],-pt[1]));
      setTimeout(()=>marker&&marker.selectAll('circle').attr('r',function(){return this.classList.contains('pdot')?5/K:4/K}).style('stroke-width',2/K),950);
      const same=LAB.phys.filter(p=>p.t===q.p.t&&p.n!==q.p.n&&p.r<=5).map(p=>p.n);const opts=pick([q.p.n,...pick([...new Set(same)],3)],4);
      choice(`Name this ${q.p.t==='Mountains'?'mountain range':q.p.t.toLowerCase()}`,opts,q.p.n)}
    else{const hp=q.i.x.hp,ok=new Set(ids.filter(i=>i.x?.hp?.[0]===hp[0]).map(i=>i.id));resetZoom(700);
      P.innerHTML=`<div class="p-ask">Click the country whose highest point is</div><div class="p-big">${esc(hp[0])}</div><div class="p-row"><span>${hp[1].toLocaleString('en-US')} m above sea level</span></div>${progressHTML()}`;swap();
      G.click=(id,e)=>{if(G.lock)return;if(ok.has(id)){G.lock=true;const v=G.tries+1;mark('q'+G.idx,v);setCls(id,'ok1');ripple(e,'#59d3c0');sOk();popLabel(id);setTimeout(()=>{setCls(id,'');G.lock=false;next()},1100)}
        else{G.tries++;flash(id);sBad();shake();toast(`That's ${esc(INFO[id]?.name||'not it')}`,1000,'rgba(229,72,77,.92)');if(G.tries>=3){G.lock=true;mark('q'+G.idx,4);[...ok].forEach(x=>{setCls(x,'fail blink');popLabel(x)});setTimeout(()=>{[...ok].forEach(x=>setCls(x,''));G.lock=false;next()},2200)}}}}};
  function choice(ask,opts,ans){P.innerHTML=`<div class="p-ask">${esc(ask)}</div><div class="choices">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>${progressHTML()}`;swap();
    let lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;
      if(b.dataset.o===ans){lock=true;b.classList.add('y');mark('q'+G.idx,G.tries+1);sOk();setTimeout(next,1100)}
      else{G.tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(G.tries>=2){lock=true;[...P.querySelectorAll('[data-o]')].find(x=>x.dataset.o===ans)?.classList.add('y');mark('q'+G.idx,4);setTimeout(next,1800)}}})}
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length){cleanup();return finish()}G.show()};
  later(G.show,450)};

/* ---------- city pins ---------- */
EXT.city=()=>{G.type='city';G.noMissList=true;G.tick=tickClock;
  const ids=quizList(G.reg),C=[];
  for(const i of ids){if(i.capLL)C.push({n:i.cap[0],cc:i,ll:i.capLL,cap:1});(i.cities||[]).filter(c=>c[3]>=1.5e6).slice(0,2).forEach(c=>C.push({n:c[0],cc:i,ll:[c[1],c[2]]}))}
  const seen=new Set(),Q=[];for(const c of pick(C,C.length)){if(seen.has(c.cc.id)&&Q.length<C.length/2)continue;seen.add(c.cc.id);Q.push(c);if(Q.length>=10)break}
  G.items=Q.map((_,k)=>'c'+k);G.total=0;G.dist=[];const scale=G.reg==='world'?1500:500;
  G.custom=()=>{const n=G.items.length,pct=Math.round(G.total/(n*1000)*100);G.extraHTML=`<div class="rstats" style="margin-top:-6px"><div><b>${Math.round(d3.median(G.dist)||0).toLocaleString('en-US')} km</b>median miss</div></div>`;return{pct,big:G.total.toLocaleString('en-US'),label:`${G.total.toLocaleString('en-US')} of ${(n*1000).toLocaleString('en-US')} points`,score:pct}};
  G.show=()=>{gFx.selectAll('.cg').remove();const c=Q[G.idx];G.lock=false;
    P.innerHTML=`<div class="p-ask">Drop a pin on</div><div class="p-big">${esc(c.n)}</div><div class="p-row"><span>${flagImg(c.cc.c2,'mini')} ${esc(c.cc.name)}${c.cap?' · capital':''}</span><span>Score <b>${G.total.toLocaleString('en-US')}</b></span></div>${progressHTML()}`;swap()};
  G.clickAny=e=>{if(G.lock)return;const c=Q[G.idx];const ll=proj.invert(d3.pointer(e,gW.node()));if(!ll)return;G.lock=true;
    const km=d3.geoDistance(ll,c.ll)*6371,pts=Math.round(1000*Math.exp(-km/scale));G.total+=pts;G.dist.push(km);mark('c'+G.idx,pts>=850?1:pts>=500?2:pts>=150?3:4);
    pts>=500?sOk():sBad();const g=gFx.append('g').attr('class','cg'),tp=proj(c.ll),gp=proj(ll);
    const ln=g.append('path').attr('d',path({type:'LineString',coordinates:[ll,c.ll]})).style('fill','none').style('stroke','#ff6a45').style('stroke-width',2.5/K).style('stroke-dasharray',`${6/K} ${4/K}`).style('opacity',0);
    ln.transition().duration(500).style('opacity',1);
    g.append('circle').attr('cx',gp[0]).attr('cy',gp[1]).attr('r',5/K).style('fill','#fff').style('stroke','#0c2a35').style('stroke-width',2/K);
    g.append('circle').attr('cx',tp[0]).attr('cy',tp[1]).attr('r',0).style('fill','#59d3c0').style('stroke','#fff').style('stroke-width',2/K).transition().delay(300).duration(400).attr('r',7/K);
    g.append('text').attr('x',tp[0]+10/K).attr('y',tp[1]+4/K).text(c.n).style('font',`800 ${13/K}px "Public Sans"`).style('fill','#fff').style('paint-order','stroke').style('stroke','#0c2a35').style('stroke-width',3.5/K);
    $('#prompt .p-row').insertAdjacentHTML('afterend',`<div class="cres ${pts>=500?'good':''}"><b>${Math.round(km).toLocaleString('en-US')} km</b> away · <b>+${pts}</b></div>`);
    if(pts>=850&&G.combo>=3)burst(e,G.combo);setTimeout(next,1900)};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length){gFx.selectAll('.cg').remove();return finish()}G.show()};
  G.cleanup=()=>{gFx&&gFx.selectAll('.cg').remove()};
  later(G.show,450)};

/* ---------- flag builder ---------- */
const PAL={red:'#D21034',white:'#FFFFFF',blue:'#1F3D99',sky:'#6CACE4',green:'#10893E',yellow:'#FCD116',orange:'#F77F00',black:'#111111'};
const FB={FRA:['v3','blue white red'],ITA:['v3','green white red'],IRL:['v3','green white orange'],BEL:['v3','black yellow red'],ROU:['v3','blue yellow red'],TCD:['v3','blue yellow red'],MLI:['v3','green yellow red'],GIN:['v3','red yellow green'],NGA:['v3','green white green'],CIV:['v3','orange white green'],PER:['v3','red white red'],
 DEU:['h3','black red yellow'],RUS:['h3','white blue red'],NLD:['h3','red white blue'],AUT:['h3','red white red'],HUN:['h3','red white green'],BGR:['h3','white green red'],EST:['h3','blue black white'],LTU:['h3','yellow green red'],LUX:['h3','red white sky'],YEM:['h3','red white black'],SLE:['h3','green white sky'],GAB:['h3','green yellow blue'],ARM:['h3','red blue orange'],
 POL:['h2','white red'],IDN:['h2','red white'],MCO:['h2','red white'],UKR:['h2','blue yellow'],SWE:['nordic','blue yellow'],DNK:['nordic','red white'],FIN:['nordic','white blue'],NOR:['nordic3','red white blue'],ISL:['nordic3','blue white red'],JPN:['disc','white red'],BGD:['disc','green red'],PLW:['disc','sky yellow'],MUS:['h4','red blue yellow green']};
const SLOTS={v3:3,h3:3,h2:2,nordic:2,nordic3:3,disc:2,h4:4};
const SLOTN={v3:['Left','Middle','Right'],h3:['Top','Middle','Bottom'],h2:['Top','Bottom'],nordic:['Field','Cross'],nordic3:['Field','Border','Cross'],disc:['Field','Disc'],h4:['1st','2nd','3rd','4th']};
function drawFlag(p,c,sel=-1){const col=k=>PAL[c[k]]||'#3a5560',S=(k,el)=>el.replace('<rect','<rect data-s="'+k+'"').replace('<circle','<circle data-s="'+k+'"')+(k===sel?'':'');let o='';
  if(p==='v3')for(let k=0;k<3;k++)o+=S(k,`<rect x="${k*100}" y="0" width="100" height="200" fill="${col(k)}"/>`);
  if(p==='h3')for(let k=0;k<3;k++)o+=S(k,`<rect x="0" y="${k*66.67}" width="300" height="66.67" fill="${col(k)}"/>`);
  if(p==='h2')for(let k=0;k<2;k++)o+=S(k,`<rect x="0" y="${k*100}" width="300" height="100" fill="${col(k)}"/>`);
  if(p==='h4')for(let k=0;k<4;k++)o+=S(k,`<rect x="0" y="${k*50}" width="300" height="50" fill="${col(k)}"/>`);
  if(p==='nordic')o+=S(0,`<rect width="300" height="200" fill="${col(0)}"/>`)+`<g data-s="1" fill="${col(1)}"><rect data-s="1" x="84" y="0" width="34" height="200"/><rect data-s="1" x="0" y="83" width="300" height="34"/></g>`;
  if(p==='nordic3')o+=S(0,`<rect width="300" height="200" fill="${col(0)}"/>`)+`<g fill="${col(1)}"><rect data-s="1" x="76" y="0" width="50" height="200"/><rect data-s="1" x="0" y="75" width="300" height="50"/></g><g fill="${col(2)}"><rect data-s="2" x="89" y="0" width="24" height="200"/><rect data-s="2" x="0" y="88" width="300" height="24"/></g>`;
  if(p==='disc')o+=S(0,`<rect width="300" height="200" fill="${col(0)}"/>`)+S(1,`<circle cx="${c[0]==='green'||c[0]==='sky'?138:150}" cy="100" r="60" fill="${col(1)}"/>`);
  return `<svg class="fbflag" viewBox="0 0 300 200">${o}${sel>=0&&p?'':''}</svg>`}
const pIcon=p=>`<svg viewBox="0 0 300 200" class="fbi">${drawFlag(p,['sky','white','sky','white']).replace(/<svg[^>]*>|<\/svg>/g,'')}</svg>`;
EXT.fbuild=()=>{G.type='fbuild';G.tick=tickClock;
  let ids=Object.keys(FB).filter(id=>INFO[id]&&inReg(INFO[id],G.reg));if(ids.length<6)ids=Object.keys(FB).filter(id=>INFO[id]);
  G.items=pick(ids,Math.min(12,ids.length));G.pool=ALLQ();
  G.paint=()=>{for(const[id,v]of Object.entries(G.res))setCls(id,['','ok1','ok2','ok3','fail'][v])};
  let pat=null,cols=[],sel=0;
  const draw=()=>{const box=$('#fbw');if(!box)return;box.innerHTML=pat?drawFlag(pat,cols):'<div class="fbempty">Pick a layout first</div>';
    box.querySelectorAll('[data-s]').forEach(el=>{if(+el.dataset.s===sel)el.classList.add('fsel');el.onclick=ev=>{ev.stopPropagation();sel=+el.dataset.s;draw();lab()}});};
  const lab=()=>{const l=$('#fbslot');if(l)l.textContent=pat?`Painting: ${SLOTN[pat][sel]}`:''};
  G.show=()=>{const i=cur(),[tp,tc]=FB[i.id];pat=null;cols=[];sel=0;G.tries=0;resetZoom(500);
    P.innerHTML=`<div class="p-ask">Build the flag of</div><div class="p-big">${esc(i.name)}</div>
    <div class="fbpats">${Object.keys(SLOTS).map(p=>`<button data-p="${p}" title="${p}">${pIcon(p)}</button>`).join('')}</div>
    <div class="fbmain"><div id="fbw"></div><div><div id="fbslot" class="fbslot"></div><div class="fbpal">${Object.entries(PAL).map(([k,v])=>`<button data-c="${k}" style="background:${v}" aria-label="${k}"></button>`).join('')}</div></div></div>
    <div class="ans" style="justify-content:center"><button class="btn pri" id="fbok">Check</button><button class="btn" id="fbgu">Show me</button></div><div id="fbmsg" class="cres"></div>${progressHTML()}`;
    P.classList.add('wide');draw();swap();
    P.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pat=b.dataset.p;cols=Array(SLOTS[pat]).fill(null);sel=0;P.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b));draw();lab();tone(500,.05)});
    P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(!pat)return toast('Pick a layout first');cols[sel]=b.dataset.c;if(sel<cols.length-1&&cols[sel+1]==null)sel++;draw();lab();tone(620,.04)});
    const reveal=(ok)=>{$('#fbmsg').innerHTML=`<div class="fbcmp"><div>${drawFlag(tp,tc.split(' '))}<small>Correct</small></div>${flagImg(i.c2)?`<div>${flagImg(i.c2,'real')}<small>Real flag</small></div>`:''}</div>${esc(i.x?.f||'')}`;
      P.querySelectorAll('button').forEach(b=>b.disabled=true);setCls(i.id,ok?['','ok1','ok2','ok3'][Math.min(3,G.tries+1)]:'fail');flyTo(i.id,.3,6,900);popLabel(i.id);
      $('.ans').innerHTML='<button class="btn pri" id="fbnext">Next</button>';$('#fbnext').disabled=false;$('#fbnext').onclick=next};
    $('#fbok').onclick=()=>{if(!pat||cols.some(c=>!c))return toast('Fill every part of the flag');const want=tc.split(' ');
      if(pat===tp&&want.every((c,k)=>c===cols[k])){const v=G.tries+1;record(i.id,v);sOk();reveal(true)}
      else{G.tries++;sBad();shake();$('#fbmsg').textContent=pat!==tp?'The layout is different. Try another one.':'Layout is right, some colors are off.';if(G.tries>=3){record(i.id,4);reveal(false)}}};
    $('#fbgu').onclick=()=>{record(i.id,4);sBad();reveal(false)}};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length){P.classList.remove('wide');return finish()}G.show()};
  G.cleanup=()=>P.classList.remove('wide');
  later(G.show,450)};

/* ---------- learn mode (spaced checks in Explore) ---------- */
const LQ=store.get('lq',{box:{},n:0,ok:0});let LQq=null;
const lqEl=document.createElement('div');lqEl.id='lq';lqEl.className='glass';document.getElementById('stage').appendChild(lqEl);
function lqHide(){lqEl.classList.remove('on');LQq=null}
function lqAsk(id){const i=INFO[id];const type=!i.adm&&i.cap?.length&&Math.random()<.4?'cap':'pin';LQq={id,type};
  if(type==='pin')lqEl.innerHTML=`<div class="p-ask">Quick check</div><b class="lqb">Where is ${esc(i.name)}?</b><div class="lqs">Click it on the map</div><button class="chip" id="lqs">Skip</button>`;
  else{const opts=pick([i.cap[0],...distractors(i,quizList('world').filter(x=>x.cap?.length)).map(x=>x.cap[0])],4);
    lqEl.innerHTML=`<div class="p-ask">Quick check</div><b class="lqb">Capital of ${esc(i.name)}?</b><div class="choices">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><button class="chip" id="lqs">Skip</button>`;
    lqEl.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const ok=b.dataset.o===i.cap[0];b.classList.add(ok?'y':'n');if(!ok)[...lqEl.querySelectorAll('[data-o]')].find(x=>x.dataset.o===i.cap[0])?.classList.add('y');lqDone(ok)})}
  lqEl.classList.add('on');$('#lqs').onclick=()=>{LQ.box[id].due=LQ.n+2;store.set('lq',LQ);lqHide()};tone(740,.07)}
function lqDone(ok,e){const it=LQ.box[LQq.id];if(ok){it.iv=Math.min(64,it.iv*2);it.st++;LQ.ok++;sOk();if(e)ripple(e,'#59d3c0')}else{it.iv=2;sBad()}
  it.due=LQ.n+it.iv;bumpRec(LQq.id,ok);store.set('lq',LQ);
  lqEl.insertAdjacentHTML('beforeend',`<div class="cres ${ok?'good':''}">${ok?`Nice. Next check in ${it.iv} views.`:`Here it is. You'll see it again soon.`}</div>`);
  if(LQ.ok>=25)grant('learner');setTimeout(lqHide,ok?1300:2200)}
HOOK.pick=(id,e)=>{if(!LQq||LQq.type!=='pin')return false;const want=LQq.id;
  if(id===want){setCls(id,'ok1');setTimeout(()=>setCls(id,''),1400);lqDone(true,e)}else{flash(id);ringAt(want);flyTo(want,.4,8,800);setCls(want,'blink');setTimeout(()=>setCls(want,''),2200);lqDone(false)}return true};
HOOK.viewed=id=>{const v=store.get('views',0)+1;store.set('views',v);if(v>=50)grant('explorer');
  if(!layerOn.learn||LQq)return;LQ.n++;if(!LQ.box[id])LQ.box[id]={iv:2,due:LQ.n+2,st:0};
  const due=Object.entries(LQ.box).filter(([k,b])=>k!==id&&b.due<=LQ.n&&INFO[k]).sort((a,b)=>a[1].due-b[1].due)[0];store.set('lq',LQ);
  if(due)setTimeout(()=>{if(MODE==='explore'&&layerOn.learn&&!LQq)lqAsk(due[0])},1400)};

/* ---------- layers: mastery, day/night, time zones ---------- */
const mk=id=>{const r=rec[id];if(!r||r.o+r.b===0)return 0;const q=r.o/(r.o+r.b);return q>=.85&&r.o>=2?4:q>=.6?3:q>=.35?2:1};
function paintMast(){const on=MODE==='explore'&&layerOn.mast;gW.selectAll('path.c,circle.dot').each(function(f){for(let k=0;k<5;k++)this.classList.remove('mk'+k);if(on)this.classList.add('mk'+mk(f.id))});gW.classed('mast',on);
  let lg=$('#mlg');if(on&&!lg){lg=document.createElement('div');lg.id='mlg';lg.className='glass';lg.innerHTML='<b>Mastery</b><span><i class="m4"></i>Mastered</span><span><i class="m3"></i>Good</span><span><i class="m2"></i>Shaky</span><span><i class="m1"></i>Needs work</span><span><i class="m0"></i>Not played</span>';$('#stage').appendChild(lg)}if(lg)lg.style.display=on?'':'none'}
function sunLL(t){const rad=Math.PI/180,n=(t-Date.UTC(2000,0,1,12))/864e5,L=(280.46+.9856474*n)%360,g=((357.528+.9856003*n)%360)*rad,lam=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,eps=(23.439-4e-7*n)*rad;
  const dec=Math.asin(Math.sin(eps)*Math.sin(lam)),ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam))/rad,gmst=((18.697374558+24.06570982441908*n)%24+24)%24;return[((ra-gmst*15)%360+540)%360-180,dec/rad]}
let nightG=null,tzG=null,layerIv=null;
function paintNight(){if(nightG){nightG.remove();nightG=null}if(MODE!=='explore'||!layerOn.night||isAdm(REG)&&RG(REG).usa)return;
  const s=sunLL(Date.now()),anti=[s[0]+180,-s[1]];nightG=gW.insert('g','.lbl').attr('class','night');
  [90,87,84].forEach(r=>nightG.append('path').attr('d',path(d3.geoCircle().center(anti).radius(r)())));
  const sp=proj(s);if(sp)nightG.append('circle').attr('class','sun').attr('cx',sp[0]).attr('cy',sp[1])}
function paintTZ(){if(tzG){tzG.remove();tzG=null}if(MODE!=='explore'||!layerOn.tz||!TZT)return;
  const fs=topojson.feature(TZT,TZT.objects.tz).features;tzG=gW.insert('g','.lbl').attr('class','tzg');
  tzG.selectAll('path').data(fs).join('path').attr('d',path).attr('class',f=>'tz '+(Math.round(f.properties.z)%2?'odd':'even'));
  const now=new Date(),utc=now.getUTCHours()*60+now.getUTCMinutes();
  const seen=new Set();for(const f of fs.sort((a,b)=>d3.geoArea(b)-d3.geoArea(a))){const z=f.properties.z;if(seen.has(z)||z%1)continue;seen.add(z);
    const c=proj([((z*15)+540)%360-180,58]);if(!c||!isFinite(c[0]))continue;const m=((utc+z*60)%1440+1440)%1440;
    tzG.append('text').attr('x',c[0]).attr('y',c[1]).text(`${z>=0?'+':''}${z}`).attr('class','tzl');tzG.append('text').attr('x',c[0]).attr('y',c[1]).attr('dy','1.2em').attr('class','tzt').text(`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`)}}
HOOK.layers=()=>{paintMast();paintNight();paintTZ();if(MODE!=='explore')lqHide()};
HOOK.layer=(k,on)=>{if(k==='mast')paintMast();if(k==='night')paintNight();if(k==='tz')paintTZ();if(k==='learn'){toast(on?'Learn mode on. Open countries and I will quiz you on them as you go.':'Learn mode off',2400);if(!on)lqHide()}
  clearInterval(layerIv);if(layerOn.night||layerOn.tz)layerIv=setInterval(()=>{paintNight();paintTZ();document.querySelectorAll('[data-tz]').forEach(el=>el.textContent=localTime(el.dataset.tz))},60000)};

/* ---------- badges ---------- */
const BADGES=[
 ['first','First Steps','Finish any game',c=>true],
 ['perfect','Flawless','100% first try in Pin the Country (10 or more)',c=>c.g.mode==='pin'&&c.pct===100&&c.n>=10],
 ['africa','All of Africa','Pin all of Africa with 100% first try',c=>c.g.mode==='pin'&&c.g.reg==='africa'&&c.pct===100&&c.n>=50],
 ['world90','Globetrotter','90% or better on World Pin the Country',c=>c.g.mode==='pin'&&c.g.reg==='world'&&c.pct>=90&&c.n>=190],
 ['euro5','Euro Express','Pin all of Europe in under 5 minutes',c=>['pin','speed'].includes(c.g.mode)&&c.g.reg==='europe'&&c.n>=45&&c.secs+(c.g.pen||0)<300],
 ['name100','Century','Name 100+ countries in Name Them All',c=>c.g.mode==='type'&&c.g.reg==='world'&&c.score>=100],
 ['nameall','Completionist','Name every place in any Name Them All',c=>c.g.mode==='type'&&c.pct===100&&c.n>=10],
 ['flags','Vexillologist','90%+ in Flag Finder with 30+ flags',c=>c.g.mode==='flag'&&c.pct>=90&&c.n>=30],
 ['caps','Capital Scholar','90%+ in Capital Quiz with 30+ questions',c=>c.g.mode==='capquiz'&&c.pct>=90&&c.n>=30],
 ['streak10','On Fire','Hit a 10× first-try streak',c=>c.g.bestCombo>=10],
 ['streak25','Unstoppable','Hit a 25× first-try streak',c=>c.g.bestCombo>=25],
 ['surv30','Survivor','Get 30 right in Survival',c=>c.g.mode==='survival'&&Object.values(c.g.res).filter(v=>v===1).length>=30],
 ['speed','Speed Demon','Finish a Speedrun of 40 or more',c=>c.g.mode==='speed'&&c.n>=40],
 ['daily3','Habit','3-day Daily Challenge streak',c=>(store.get('daily',{}).streak||0)>=3],
 ['daily7','Dedicated','7-day Daily Challenge streak',c=>(store.get('daily',{}).streak||0)>=7],
 ['border','Border Patrol','90%+ in Borders',c=>c.g.mode==='border'&&c.pct>=90&&c.n>=10],
 ['outline','Shape Shifter','90%+ in Outline',c=>c.g.mode==='outline'&&c.pct>=90&&c.n>=10],
 ['nature','Field Geographer','90%+ in Rivers & Peaks',c=>c.g.mode==='nature'&&c.pct>=90&&c.n>=10],
 ['city','Sharpshooter','Score 80%+ in City Pins',c=>c.g.mode==='city'&&c.pct>=80],
 ['flagart','Flag Artist','90%+ in Flag Builder',c=>c.g.mode==='fbuild'&&c.pct>=90&&c.n>=10],
 ['states','State Expert','90%+ on a States & Provinces quiz',c=>isAdm(c.g.reg)&&c.pct>=90&&c.n>=10],
 ['mastered50','Cartographer','Master 50 countries',c=>ALLQ().filter(id=>mk(id)===4).length>=50],
 ['mastered150','Atlas Mind','Master 150 countries',c=>ALLQ().filter(id=>mk(id)===4).length>=150],
 ['explorer','Explorer','Open 50 places in Explore',null],
 ['learner','Quick Learner','Get 25 Learn mode checks right',null]];
const BI=t=>{const w=t.split(' ').map(x=>x[0]).join('').slice(0,2);return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><text x="20" y="25">${esc(w)}</text></svg>`};
function grant(id){const got=store.get('badges',{});if(got[id])return null;got[id]=Date.now();store.set('badges',got);const b=BADGES.find(x=>x[0]===id);if(MODE==='explore')toast(`Badge unlocked: <b>${esc(b[1])}</b>`,2600);return{t:b[1],ic:BI(b[1])}}
HOOK.finished=(g,c)=>{
  const h=store.get('hist',[]);h.push({m:g.mode,r:g.reg,p:c.pct,s:c.score,t:Math.round(c.secs),d:Date.now(),n:c.n,c:g.bestCombo||0,pr:g.practice?1:0});store.set('hist',h.slice(-400));
  if(g.mode==='daily'&&!g.practice){const d=store.get('daily',{});d.streak=d.last===today(-1)?(d.streak||0)+1:d.last===today()?d.streak:1;d.last=today();(d.scores=d.scores||{})[today()]=c.pct;store.set('daily',d)}
  if(g.practice&&g.mode!=='daily')return[];
  const ctx={g,...c},out=[];for(const b of BADGES)if(b[3]&&b[3](ctx)){const r=grant(b[0]);if(r)out.push(r)}return out};

/* ---------- progress page ---------- */
const pg=document.createElement('section');pg.id='prog';document.body.appendChild(pg);
const MN=k=>MODES.find(m=>m.k===k)?.t||k;
HOOK.progress=()=>{
  const h=store.get('hist',[]),got=store.get('badges',{}),best=store.get('best',{}),d=store.get('daily',{});
  const ids=ALLQ(),lv=ids.map(id=>mk(id));const mastered=lv.filter(x=>x===4).length,seen=lv.filter(x=>x>0).length;
  const time=h.reduce((a,x)=>a+x.t,0);
  const conts=[['africa','Africa'],['americas','Americas'],['asia','Asia'],['europe','Europe'],['oceania','Oceania']].map(([k,n])=>{const l=quizList(k);const m=l.filter(i=>mk(i.id)===4).length,s=l.filter(i=>mk(i.id)>0).length;return{n,m,s,t:l.length}});
  const bests=Object.entries(best).map(([k,v])=>{const[m,r]=k.split('|');return{m,r,v}}).filter(x=>RG(x.r)).sort((a,b)=>MN(a.m).localeCompare(MN(b.m)));
  pg.innerHTML=`<div class="pgin"><div class="pghead"><h2>Your progress</h2><button class="btn" id="pgx">Back</button></div>
  <div class="tiles"><div><b>${h.length}</b>games played</div><div><b>${Math.floor(time/3600)}h ${Math.round(time%3600/60)}m</b>time played</div><div><b>${mastered}</b>of ${ids.length} countries mastered</div><div><b>${d.streak||0}</b>day daily streak</div><div><b>${(()=>{const A=HOOK.ach();return A.ACH.filter(a=>A.val(a[4])>=a[5]).length+'/'+A.ACH.length})()}</b>achievements</div><div><b>${HOOK.level().l}</b>${esc(HOOK.level().rank)}</div></div>
  <div class="pgrid"><div class="card"><h3>Mastery map</h3><div class="fig" id="pgmap"></div><div class="mlg2"><span><i class="m4"></i>Mastered</span><span><i class="m3"></i>Good</span><span><i class="m2"></i>Shaky</span><span><i class="m1"></i>Needs work</span><span><i class="m0"></i>Not played</span></div></div>
  <div class="card"><h3>By continent</h3>${conts.map(c=>`<div class="crow"><span>${c.n}</span><div class="cbar"><i class="s" style="width:${c.s/c.t*100}%"></i><i class="m" style="width:${c.m/c.t*100}%"></i></div><b>${c.m}/${c.t}</b></div>`).join('')}<p class="rec">Dark bar: mastered. Light bar: played at least once. Seen ${seen} of ${ids.length}.</p></div></div>
  <div class="card"><h3>Score history</h3>${h.length?'<div class="fig" id="pghist" style="min-height:220px"></div><p class="rec">Your last 60 games, by score. Hover a dot for details.</p>':'<p class="rec">Play a game and your scores will show up here.</p>'}</div>
  <div class="card"><h3>Achievements</h3>${(()=>{const A=HOOK.ach();return ['legendary','epic','rare','common'].map(r=>`<div class="rhead r-${r}">${A.R4[r]}</div><div class="bgrid">${A.ACH.filter(a=>a[3]===r).map(a=>{const v=Math.min(A.val(a[4]),a[5]),on=v>=a[5];return `<div class="ach r-${a[3]} ${on?'on':''}">${A.STAMP(a,on)}<b>${esc(a[1])}</b><span>${esc(a[2])}</span>${on?'':`<div class="abar"><i style="width:${v/a[5]*100}%"></i></div><small>${v.toLocaleString('en-US')} / ${a[5].toLocaleString('en-US')}</small>`}</div>`}).join('')}</div>`).join('')})()}</div>
  <div class="card"><h3>Personal bests</h3>${bests.length?`<div class="btab">${bests.map(x=>`<div><span>${esc(MN(x.m))}</span><span>${esc(RG(x.r).name)}</span><b>${bestLabel(x.m,x.v)}</b></div>`).join('')}</div>`:'<p class="rec">No records yet.</p>'}</div></div>`;
  pg.classList.add('on');$('#pgx').onclick=()=>pg.classList.remove('on');
  // mastery map
  const mm=$('#pgmap'),mw=mm.clientWidth||600,mh=Math.round(mw*.5);mm.style.minHeight=mh+'px';const pr=d3.geoNaturalEarth1().fitExtent([[4,4],[mw-4,mh-4]],{type:'Sphere'}),pp=d3.geoPath(pr);
  mm.innerHTML=`<svg viewBox="0 0 ${mw} ${mh}"><path d="${pp({type:'Sphere'})}" fill="#123a47"/>${FEATS.map(f=>`<path class="pm mk${INFO[f.id]?.quiz?mk(f.id):'x'}" d="${pp(f)}"><title>${esc(INFO[f.id]?.name||'')}</title></path>`).join('')}</svg>`;
  // history chart
  const hc=$('#pghist');if(hc){const draw=()=>{const w=hc.clientWidth,hh=220,L=h.slice(-60),x=d3.scaleLinear().domain([0,Math.max(1,L.length-1)]).range([50,w-12]),y=d3.scaleLinear().domain([0,100]).range([hh-24,10]);
    const cols={pin:'#59d3c0',type:'#f2c94c',flag:'#ff6a45',cappin:'#a78bfa',capquiz:'#c4b5fd',nameit:'#7dd3fc',daily:'#f2994a',speed:'#fb7185',survival:'#fda4af',border:'#86efac',outline:'#bef264',nature:'#5eead4',city:'#fcd34d',fbuild:'#f9a8d4',weak:'#94a3b8'};
    hc.innerHTML=`<svg viewBox="0 0 ${w} ${hh}">${[0,50,100].map(v=>`<line x1="50" x2="${w-12}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(31,42,68,.14)"/><text x="42" y="${y(v)+4}" text-anchor="end" fill="#4d587a" font-size="12">${v}%</text>`).join('')}
    <path d="${d3.line().x((d,k)=>x(k)).y(d=>y(d.p)).curve(d3.curveMonotoneX)(L)}" fill="none" stroke="rgba(31,42,68,.4)" stroke-width="1.5"/>
    ${L.map((d,k)=>`<circle cx="${x(k)}" cy="${y(d.p)}" r="5" fill="${cols[d.m]||'#fff'}" stroke="#1f2a44" stroke-width="1.5"><title>${esc(MN(d.m))} · ${esc(RG(d.r)?.name||'')} · ${d.p}% · ${new Date(d.d).toLocaleDateString()}</title></circle>`).join('')}</svg>`};
    draw();const ro=new ResizeObserver(draw);ro.observe(hc)}
};
HOOK.boot=()=>{};
}
