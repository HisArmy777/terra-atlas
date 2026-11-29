/* ---------- polish + new features layer (loads after progress.js) ----------
   settings additions, sound mix, haptics, tips, pause, misclick grace, smarter wrong choices,
   facts after correct answers, difficulty, forgiving spelling, bigger click areas, map momentum,
   mistake replay, streak calendar, photo finish + speed ring, weak-spot mix */
{
const SETG=()=>window.__set||{};
const saveSet=()=>{try{store.set('settings',window.__set)}catch(e){}};
const D0={diff:'normal',facts:true,fxv:.75,mv:1,hap:true};
for(const k in D0)if(SETG()[k]===undefined&&window.__set)window.__set[k]=D0[k];
const todayK=(o=0)=>{const d=new Date(Date.now()+o*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ===== settings rows ===== */
$('#setm .keys')?.insertAdjacentHTML('beforebegin',`
 <label class="srow"><span><b>Difficulty</b><small>Easy: bold borders, names on hover, no micro-states. Hard: no borders at all.</small></span><select data-x="diff"><option value="easy">Easy</option><option value="normal">Normal</option><option value="hard">Hard</option></select></label>
 <label class="srow"><span><b>Facts as you go</b><small>A one-line fact after a first-try answer. Tap it for more.</small></span><input type="checkbox" data-x="facts"></label>
 <label class="srow"><span><b>Effects volume</b><small>Clicks, chimes and streak sounds</small></span><input type="range" min="0" max="1" step="0.05" data-x="fxv"></label>
 <label class="srow"><span><b>Music volume</b><small>The ambient score</small></span><input type="range" min="0" max="1" step="0.05" data-x="mv"></label>
 <label class="srow"><span><b>Vibration</b><small>A small buzz on right and wrong answers (phones that support it)</small></span><input type="checkbox" data-x="hap"></label>`);
const syncX=()=>document.querySelectorAll('#setm [data-x]').forEach(c=>{const v=SETG()[c.dataset.x];if(c.type==='checkbox')c.checked=!!v;else c.value=v});
document.querySelectorAll('#setm [data-x]').forEach(c=>c.addEventListener(c.type==='range'?'input':'change',()=>{const k=c.dataset.x;window.__set[k]=c.type==='checkbox'?c.checked:c.type==='range'?+c.value:c.value;saveSet();
  if(k==='diff')applyDiff();if(k==='mv')HOOK.setVol?.();if(k==='fxv'&&c.type==='range')tone(660,.08)}));
{const po=HOOK.settings;HOOK.settings=()=>{po?.();syncX()}}
{const k=$('#setm .keys span');if(k)k.innerHTML='<kbd>1</kbd>–<kbd>4</kbd> pick an answer · <kbd>Space</kbd> or <kbd>S</kbd> skip · <kbd>R</kbd> hear the name · <kbd>Enter</kbd> submit · <kbd>P</kbd> pause · <kbd>Esc</kbd> back';}

/* ===== sound mix: effects volume on every tone ===== */
{const base=tone;tone=function(f,d=.12,type='sine',v=.07,delay=0){const fx=SETG().fxv??D0.fxv;if(fx<=0)return;return base(f,d,type,v*fx,delay)}}

/* ===== haptics ===== */
HOOK.hap=k=>{if(!SETG().hap||!navigator.vibrate||!navigator.userActivation?.hasBeenActive)return;try{navigator.vibrate(k==='ok'?12:k==='bad'?[20,40,20]:30)}catch(e){}};

/* ===== difficulty ===== */
function applyDiff(){document.documentElement.dataset.diff=SETG().diff||'normal'}applyDiff();
HOOK.diffKeep=i=>SETG().diff!=='easy'||i.adm||!(i.area>0&&i.area<1200);

/* ===== smarter wrong choices ===== */
const FCOL={};
function flagCols(c2){if(FCOL[c2])return FCOL[c2];const s=FLAGS[c2]||'';const m=s.match(/#[0-9a-f]{3,6}\b/gi)||[];
  const n=m.map(h=>{h=h.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
    return r>200&&g>200&&b>200?'w':r<50&&g<50&&b<50?'k':r>g+50&&r>b+50?(g>120?'o':'r'):g>r+30&&g>b?'g':b>r+30&&b>=g?'b':r>180&&g>150&&b<100?'y':'x'});
  return FCOL[c2]=new Set(n)}
const jac=(a,b)=>{if(!a.size||!b.size)return 0;let x=0;for(const v of a)if(b.has(v))x++;return x/(a.size+b.size-x)};
window.smartDistractors=(i,pool,n=3,flagLike=false)=>{const p=pool.filter(x=>x.id!==i.id);if(p.length<=n)return p;const fi=flagLike?flagCols(i.c2):null;const B=new Set(i.bord||[]);
  const sc=p.map(x=>[x,(B.has(x.id)?3:0)+(x.sub&&x.sub===i.sub?2:0)+(x.reg===i.reg?1:0)+(fi?jac(fi,flagCols(x.c2))*4:0)+Math.random()*1.2]);
  sc.sort((a,b)=>b[1]-a[1]);return shuffle(sc.slice(0,Math.max(n,Math.min(n*2,sc.length))).map(x=>x[0])).slice(0,n)};

/* ===== facts after a first-try answer ===== */
const factCard=document.createElement('div');factCard.id='factc';$('#stage').appendChild(factCard);let factT=0,factSeen=new Set();
const FACT_OFF=()=>!SETG().facts||!G||G.variant||['speedq','zen','hotseat'].includes(G.mode)||G.mode==='daily';
function showFact(id){const i=INFO[id];if(!i||i.adm)return;const f=i.x?.s||(i.facts||[])[0];if(!f||factSeen.has(id))return;factSeen.add(id);
  factCard.innerHTML=`<button class="fc1">${flagImg(i.c2)}<span><b>${esc(i.name)}</b> ${esc(f)}</span><i>more</i></button>`;factCard.classList.add('on');factCard.classList.remove('open');
  factCard.querySelector('.fc1').onclick=()=>{const more=(i.facts||[]).filter(x=>x!==f);factCard.classList.add('open');clearTimeout(factT);
    factCard.innerHTML=`<div class="fcm">${flagImg(i.c2)}<b>${esc(i.name)}</b><button class="ib fcx" aria-label="Close">×</button>
      <ul>${[f,...more].map(x=>`<li>${esc(x)}</li>`).join('')}${i.cap?.[0]?`<li>Capital: ${esc(i.cap[0])}</li>`:''}${i.pop?`<li>Population: ${fmt(i.pop)}</li>`:''}${i.lang?.length?`<li>Language: ${esc(i.lang.slice(0,3).join(', '))}</li>`:''}</ul></div>`;
    factCard.querySelector('.fcx').onclick=()=>factCard.classList.remove('on','open')};
  clearTimeout(factT);factT=setTimeout(()=>{if(!factCard.classList.contains('open'))factCard.classList.remove('on')},3600)}
{const base=record;record=function(id,v){base(id,v);try{if(v===1&&!FACT_OFF()&&INFO[id])showFact(id)}catch(e){}}}

/* ===== tips: first time per mode, then from the ? button ===== */
const TIPS={pin:'Click the named country. First try scores best. Hints cost coins.',type:'Just type. Correct names lock in by themselves, and Enter accepts close spellings.',flag:'Find the flag’s country on the map.',cappin:'Click the country that owns this capital.',capquiz:'Pick the capital. Number keys 1 to 4 work too.',nameit:'Type the highlighted place. Close spellings count when you press Enter.',
  speed:'Every country, no reveals. A wrong click costs 5 seconds, but you get a quick Oops undo.',survival:'One try each and three lives.',border:'Click every neighbor of the lit country.',outline:'Pick the country that matches the shape.',speedq:'6 seconds a question. Faster answers score more.',
  borderrun:'Get from the start country to the goal by clicking a chain of neighbors. Fewer steps is better.',oddone:'Three of the four share something. Pick the one that doesn’t.',shapezoom:'The shape zooms out over time. Answer early for more points.',higherlower:'Is the second country higher or lower? Keep your streak going.',
  satellite:'A view from above with no borders. Which country is in the middle?',capconnect:'Click the dot for each capital in turn. Your route is drawn as you go.',blind:'No borders, no outlines. Click where the country is. Closer scores more.',builder:'Shapes appear one at a time. Click where each one belongs and build the map.',
  hotseat:'Pass the device. Players take turns and the scores are kept for you.',zen:'No timer, no score. Just you and the map. Leave whenever you like.',review:'Countries come back just before you would forget them.'};
const tipBtn=document.createElement('button');tipBtn.className='ib tipb';tipBtn.title='How to play';tipBtn.innerHTML='?';
const pauseBtn=document.createElement('button');pauseBtn.className='ib pauseb';pauseBtn.title='Pause (P)';pauseBtn.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>';
$('#hud .tools')?.prepend(pauseBtn);$('#hud .tools')?.prepend(tipBtn);
const tipBox=document.createElement('div');tipBox.id='tipbox';$('#stage').appendChild(tipBox);
function showTip(k){const m=MODES.find(x=>x.k===k);const t=TIPS[k]||m?.d;if(!t)return;tipBox.innerHTML=`<b>${esc(m?.t||'How to play')}</b><span>${esc(t)}</span><button class="btn pri" id="tipok">Got it</button>`;tipBox.classList.add('on');$('#tipok').onclick=()=>tipBox.classList.remove('on')}
tipBtn.onclick=()=>{const k=G?.mode||$('#stage').dataset.mode;if(tipBox.classList.contains('on'))tipBox.classList.remove('on');else showTip(k)};

/* ===== real pause ===== */
const pov=document.createElement('div');pov.id='pauseov';pov.innerHTML='<div class="glass"><b>Paused</b><small>The clock is stopped.</small><div class="ract"><button class="btn pri" id="pRes">Resume</button><button class="btn" id="pQuit">Menu</button></div></div>';$('#stage').appendChild(pov);
let paused=null;
function pause(){if(!G||paused||MODE!=='game'||G.mode==='together')return;paused={at:Date.now(),g:G};clearInterval(G.iv);if(G.type==='speedq'){G.cleanup?.()}pov.classList.add('on');document.documentElement.classList.add('paused')}
function resume(){if(!paused)return;const g=paused.g,d=Date.now()-paused.at;paused=null;pov.classList.remove('on');document.documentElement.classList.remove('paused');if(G!==g)return;
  G.t0+=d;if(G.deadline)G.deadline+=d;G.iv=setInterval(()=>G.tick?.(),250);if(G.type==='speedq')G.show?.()}
HOOK.pause=pause;HOOK.resume=resume;HOOK.isPaused=()=>!!paused;
pauseBtn.onclick=()=>paused?resume():pause();$('#pRes').onclick=resume;$('#pQuit').onclick=()=>{paused=null;pov.classList.remove('on');document.documentElement.classList.remove('paused');goMenu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&MODE==='game'&&!['zen','hotseat','together'].includes(G.mode))pause()});
window.addEventListener('keydown',e=>{if(e.target.matches?.('input,select,textarea'))return;
  if(e.key==='p'||e.key==='P'){if(paused)resume();else pause();e.preventDefault();e.stopImmediatePropagation();return}
  if(paused){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){resume();}e.preventDefault();e.stopImmediatePropagation()}},true);

/* ===== misclick grace ===== */
const oops=document.createElement('button');oops.id='oops';oops.innerHTML='Oops, undo';$('#stage').appendChild(oops);let oopsT=0;
HOOK.oops=undo=>{if(!G||(G.oopsN||0)>=3)return;const g=G;oops.classList.add('on');clearTimeout(oopsT);
  oops.onclick=()=>{if(G!==g)return;g.oopsN=(g.oopsN||0)+1;undo();oops.classList.remove('on');toast(`Undone · ${3-g.oopsN} left this round`,1100)};
  oopsT=setTimeout(()=>oops.classList.remove('on'),1800)};
HOOK.oopsHide=()=>oops.classList.remove('on');

/* ===== forgiving spelling in Name Them All (press Enter) ===== */
function typeForgive(){const tin=$('#tin');if(!tin||!G)return;const ids=G.items;
  tin.addEventListener('keydown',e=>{if(e.key!=='Enter'||!G||!G.found)return;const v=norm(tin.value);if(v.length<4)return;let best=null,bd=9;
    for(const id of ids){if(G.found.has(id))continue;const i=INFO[id];for(const a of [i.name,i.off,...(ALIAS[id]||[])]){if(!a)continue;const n=norm(a),d=(v.length===n.length&&[...v].sort().join('')===[...n].sort().join('')&&[...v].filter((c,x)=>c!==n[x]).length===2)?1:lev(v,n),lim=n.length>=8?2:n.length>=5?1:0;if(d<=lim&&d<bd){bd=d;best=[id,a]}}}
    if(best){tin.value=best[1];tin.dispatchEvent(new Event('input'));toast(`Got it: <b>${esc(INFO[best[0]].name)}</b>`,1400)}else{tin.classList.remove('bad');void tin.offsetWidth;tin.classList.add('bad')}})}

/* ===== bigger click areas around small islands ===== */
{const base=render;render=function(){base();try{const hal=gW.append('g').attr('class','halos');
  const tiny=gDots.selectAll('circle').data();
  hal.selectAll('circle').data(tiny).join('circle').attr('class','halo').attr('data-hid',f=>f.id).attr('cx',f=>f.lp[0]).attr('cy',f=>f.lp[1])
   .on('click',function(e,f){const dot=gDots.select(`circle[data-id="${f.id}"]`).node();if(!dot||dot.classList.contains('out')||(G&&G.clickAny))return;e.stopPropagation();onPick(f.id,e)});
  const land=gLand.node();land.parentNode.insertBefore(hal.node(),land)}catch(e){}}}

/* ===== momentum when panning the map ===== */
{let last=null,vel=[0,0],raf=0,down=false;const node=svg.node(),fingers=new Set();
  node.addEventListener('pointerdown',e=>{if(e.isPrimary)fingers.clear();fingers.add(e.pointerId);down=fingers.size===1;cancelAnimationFrame(raf);last={x:e.clientX,y:e.clientY,t:performance.now()};vel=[0,0]});
  node.addEventListener('pointermove',e=>{if(!down||!last)return;const t=performance.now(),dt=Math.max(8,t-last.t);vel=[(e.clientX-last.x)/dt*16,(e.clientY-last.y)/dt*16];last={x:e.clientX,y:e.clientY,t}});
  const up=e=>{fingers.delete(e.pointerId);if(!down)return;down=false;if(!last||performance.now()-last.t>80||SETG().rm)return;let [vx,vy]=vel;if(Math.hypot(vx,vy)<2)return;
    const step=()=>{vx*=.9;vy*=.9;if(Math.hypot(vx,vy)<.3)return;svg.call(zoom.translateBy,vx/K,vy/K);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
  node.addEventListener('pointerup',up);node.addEventListener('pointercancel',up);node.addEventListener('wheel',()=>cancelAnimationFrame(raf),{passive:true})}

/* ===== mistake replay ===== */
HOOK.replay=(ids,reg)=>{ids=ids.filter(id=>FBY[id]&&INFO[id]);if(!ids.length)return;$('#res').classList.remove('on');let k=0,stop=false;
  const bar=document.createElement('div');bar.id='replaybar';bar.innerHTML='<span>Replaying your mistakes</span><button class="chip" id="rpStop">Done</button>';$('#stage').appendChild(bar);
  const end=()=>{if(stop)return;stop=true;bar.remove();ids.forEach(id=>setCls(id,''));resetZoom(700);setTimeout(()=>$('#res').classList.add('on'),500)};
  $('#rpStop').onclick=end;
  const one=()=>{if(stop)return;if(k>=ids.length)return end();const id=ids[k++],i=INFO[id];setCls(id,'fail');flyTo(id,.35,10,900);
    setTimeout(()=>{if(stop)return;popLabel(id);ringAt(id,'#f2c94c');bar.querySelector('span').innerHTML=`${flagImg(i.c2)} <b>${esc(i.name)}</b> <small>${k} of ${ids.length}</small>`},700);setTimeout(one,2300)};one()};

/* ===== Daily streak calendar on the home screen ===== */
function dayList(){let L=store.get('dailyDays',null);if(!L){L=[];const d=store.get('daily',{});if(d.last&&d.streak){const base=new Date(d.last+'T12:00:00');for(let k=0;k<d.streak;k++){const x=new Date(base-k*864e5);L.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'))}}store.set('dailyDays',L)}return new Set(L)}
{const pf=HOOK.finished;HOOK.finished=(g,c)=>{const out=pf?pf(g,c):[];try{if(g.mode==='daily'&&!g.practice){const s=dayList();s.add(todayK());store.set('dailyDays',[...s].sort().slice(-400))}}catch(e){}return out}}
const streakNow=()=>{const s=dayList();let n=0,o=s.has(todayK())?0:-1;while(s.has(todayK(o-n)))n++;return n};
function calHTML(){const s=dayList(),cells=[];const t=new Date();const start=new Date(t);start.setDate(t.getDate()-34-((t.getDay()+6)%7)+6);
  for(let k=0;k<35;k++){const d=new Date(start);d.setDate(start.getDate()+k);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');cells.push(`<i class="${s.has(key)?'on':''} ${key===todayK()?'td':''} ${d>t?'fu':''}" title="${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}">${d.getDate()}</i>`)}
  return `<div class="calh"><b>Daily streak</b><span>${streakNow()} day${streakNow()===1?'':'s'}</span></div><div class="calw">${['M','T','W','T','F','S','S'].map(x=>`<small>${x}</small>`).join('')}${cells.join('')}</div><button class="btn pri" id="calPlay">${s.has(todayK())?'Played today':'Play today’s Daily'}</button>`}
const calPop=document.createElement('div');calPop.id='calpop';calPop.className='glass';document.body.appendChild(calPop);
document.addEventListener('click',e=>{if(!calPop.classList.contains('on'))return;if(!e.target.closest('#calpop,.pill.streak'))calPop.classList.remove('on')});
{const base=drawHub;drawHub=function(){base();try{const hp=$('#hubPills');if(!hp||hp.querySelector('.streak'))return;const s=dayList();
  const wk=[6,5,4,3,2,1,0].map(o=>`<i class="${s.has(todayK(-o))?'on':''}"></i>`).join('');
  hp.insertAdjacentHTML('beforeend',`<button class="pill streak" title="Daily streak calendar"><span class="wk">${wk}</span>${streakNow()}</button>`);
  hp.querySelector('.streak').onclick=e=>{e.stopPropagation();calPop.innerHTML=calHTML();const r=e.currentTarget.getBoundingClientRect();calPop.style.top=(r.bottom+8)+'px';calPop.style.left=Math.max(8,Math.min(innerWidth-268,r.left))+'px';calPop.classList.toggle('on');
    $('#calPlay').onclick=()=>{calPop.classList.remove('on');tone(620,.08);launch('daily','world')}}}catch(e){}}}

/* ===== Speed Round: timer ring, combo counter, streak shake, photo finish ===== */
const sring=document.createElement('div');sring.id='sring';sring.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44"/></svg><b></b><small></small>';$('#stage').appendChild(sring);
let spIv=0;
function speedOn(){clearInterval(spIv);const g=G;let lastC=0,beat=0,qi=-1;sring.classList.add('on');
  spIv=setInterval(()=>{if(G!==g||!G){sring.classList.remove('on');$('#stage').classList.remove('photo');clearInterval(spIv);return}if(paused)return;
    const el=G.t1?(performance.now()-G.t1)/1000:0,left=Math.max(0,6-el),answered=!!$('#prompt .cres');
    if(G.idx!==qi){qi=G.idx;beat=0}
    sring.querySelector('.fg').style.strokeDashoffset=(1-left/6)*276.5;sring.querySelector('b').textContent=answered?'':Math.ceil(left);
    sring.querySelector('small').textContent=G.combo>=2?`combo ×${G.combo}`:'';sring.classList.toggle('low',left<2&&!answered);
    if(G.combo>lastC&&G.combo>=3&&G.combo%3===0){const p=$('#prompt');p.classList.remove('shake2');void p.offsetWidth;p.classList.add('shake2')}lastC=G.combo;
    const last=G.idx===G.items.length-1,photo=last&&!answered&&left<3.2&&left>0;$('#stage').classList.toggle('photo',photo);
    if(photo&&el>beat){beat=el+.55;tone(64,.16,'sine',.12);tone(56,.2,'sine',.09,.18);HOOK.hap?.('beat')}},100)}

/* ===== Weak Spots: a quick mixed round of the countries missed most ===== */
EXT.weakmix=()=>{let ids=G.items.slice(0,10);if(!ids.length){ids=shuffle(quizList(G.reg).map(i=>i.id)).slice(0,10);setTimeout(()=>toast('No weak spots yet, so here is a warm-up round',2400),700)}
  const ks=['pin','capquiz','flag','outline','pin','cappin','capquiz','flag','outline','pin'];
  HOOK.mix(ids.map((id,k)=>{let kd=ks[k%ks.length];if((kd==='capquiz'||kd==='cappin')&&!INFO[id].cap?.length)kd='pin';if(kd==='outline'&&INFO[id].adm)kd='pin';if(kd==='flag'&&INFO[id].adm)kd='pin';return{id,k:kd}}))};

/* ===== game start: tips, spelling, speed ring ===== */
{const base=HOOK.gameStart;HOOK.gameStart=(g,k)=>{base?.(g,k);const key=k||g?.mode||g?.type;tipBox.classList.remove('on');factCard.classList.remove('on','open');factSeen=new Set();oops.classList.remove('on');
  pauseBtn.style.display=g?'':'none';
  try{const seen=store.get('tipsSeen',{});if(key&&!seen[key]&&(TIPS[key]||MODES.find(m=>m.k===key)?.d)){seen[key]=1;store.set('tipsSeen',seen);setTimeout(()=>{if((G?.mode||$('#stage').dataset.mode)===key)showTip(key)},700)}}catch(e){}
  if(g?.type==='type')setTimeout(typeForgive,50);
  if(g?.type==='speedq')speedOn();else{sring.classList.remove('on');$('#stage').classList.remove('photo')}}}
{const base=HOOK.leave;HOOK.leave=()=>{base?.();tipBox.classList.remove('on');factCard.classList.remove('on','open');sring.classList.remove('on');$('#stage').classList.remove('photo');clearInterval(spIv);oops.classList.remove('on')}}
}
