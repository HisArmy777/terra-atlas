/* ---------- part 3: settings, voice, keyboard, study packs, time machine, hot & cold variants ---------- */
{
const SET=Object.assign({cb:false,rm:false,speak:false,hard:false,big:false,style:'classic',music:true,ambient:true},store.get('settings',{}));
const applySet=()=>{const r=document.documentElement;r.classList.toggle('cb',SET.cb);r.classList.toggle('rm',SET.rm);r.classList.toggle('big',SET.big);store.set('settings',SET)};applySet();
window.__set=SET;HOOK.reloadSettings=()=>{Object.assign(SET,store.get('settings',{}));applySet();HOOK.applyStyle?.()};
/* voice */
let TTS=null,DIC=null;
try{window.claude?.use?.('tts').then(t=>{TTS=t}).catch(()=>{});window.claude?.use?.('dictation').then(d=>{DIC=d;document.documentElement.classList.toggle('hasmic',!!d)}).catch(()=>{})}catch(e){}
function say(text){if(!text)return;try{if(TTS){TTS.speak(text,{rate:.95}).catch(()=>sayWeb(text));return}}catch(e){}sayWeb(text)}
function sayWeb(text){try{const u=new SpeechSynthesisUtterance(text);u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
HOOK.say=say;
const SPK='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
/* add speak buttons wherever .p-big or panel h2 appears */
new MutationObserver(()=>{
  const pb=$('#prompt .p-big');if(pb&&!pb.dataset.spk&&!/^\s*$/.test(pb.textContent)){pb.dataset.spk=1;const b=document.createElement('button');b.className='spk';b.title='Say it';b.innerHTML=SPK;b.onclick=e=>{e.stopPropagation();say(pb.textContent.trim())};pb.appendChild(b);if(SET.speak)say(pb.textContent.trim())}
  const h=$('#panel .ph h2');if(h&&!h.dataset.spk){h.dataset.spk=1;const b=document.createElement('button');b.className='spk';b.title='Say it';b.innerHTML=SPK;b.onclick=()=>{const cap=$('#panel .st b')?.firstChild?.textContent||'';say(h.firstChild.textContent+(cap?'. Capital: '+cap:''))};h.appendChild(b)}
  for(const inp of document.querySelectorAll('#nin,#tin,#hcin')){if(inp.dataset.mic||!DIC)continue;inp.dataset.mic=1;const b=document.createElement('button');b.className='btn mic';b.title='Answer by voice';b.innerHTML=MIC;inp.after(b);
    b.onclick=()=>{let p;try{p=DIC.start()}catch(e){return}b.classList.add('on');DIC.onFinal(({text})=>{inp.value=text.replace(/[.?!]$/,'');inp.dispatchEvent(new Event('input'));inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))});DIC.onState(({state})=>{if(state==='idle')b.classList.remove('on')});p&&p.catch?.(()=>b.classList.remove('on'))}}
}).observe(document.body,{childList:true,subtree:true});
/* keyboard */
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;
  const opts=[...document.querySelectorAll('#prompt [data-o]:not([disabled]),#lq.on [data-o]:not([disabled])')];
  if(/^[1-4]$/.test(e.key)&&opts.length){opts[+e.key-1]?.click();e.preventDefault();return}
  if(e.key==='Escape'){if($('#setm.on')){closeSet();return}if($('#prog.on')){$('#prog').classList.remove('on');return}if($('#panel.on')){closePanel();return}if($('#tipbox.on')){$('#tipbox').classList.remove('on');return}
    if(MODE==='game'&&G){HOOK.pause?.();return}if(!MODE){const s=$('#menu').dataset.s;const b=document.querySelector(`#${s} [data-back]`)||(s==='sHub'?null:document.querySelector(`#${s} .back,#${s} [id$="Back"]`));if(b){b.click();return}}}
  if((e.key==='s'||e.key==='S'||e.key===' ')&&$('#skip')){e.preventDefault();$('#skip').click();return}
  if((e.key==='r'||e.key==='R')&&$('#prompt .p-big')){e.preventDefault();say($('#prompt .p-big').textContent.trim());return}
  if(e.key==='Enter'){const b=$('#fbnext')||$('#nok')||$('#tipok');if(b){e.preventDefault();b.click()}}});
/* settings modal */
const sm=document.createElement('div');sm.id='setm';sm.innerHTML=`<div class="rbox glass" style="text-align:left"><div class="shead"><h2 style="font-size:30px">Settings</h2></div>
 <label class="srow"><span><b>Map style</b><small>How the land and sea are drawn</small></span><select data-s="style"><option value="classic">Classic atlas</option><option value="parchment">Antique parchment</option><option value="satellite">Satellite</option><option value="night">Night lights</option><option value="blueprint">Blueprint</option></select></label>
 <label class="srow"><span><b>Sound effects</b><small>Clicks, chimes and streak sounds</small></span><input type="checkbox" data-s="sound"></label>
 <label class="srow"><span><b>Music</b><small>A slow, quiet ambient score</small></span><input type="checkbox" data-s="music"></label>
 <label class="srow"><span><b>Wind</b><small>A soft breeze when you spin the globe or pan the map</small></span><input type="checkbox" data-s="ambient"></label>
 <label class="srow"><span><b>Read names aloud</b><small>Says each question as it appears. Press Space to hear it again.</small></span><input type="checkbox" data-s="speak"></label>
 <label class="srow"><span><b>Color-blind friendly</b><small>Blue and orange instead of green and red</small></span><input type="checkbox" data-s="cb"></label>
 <label class="srow"><span><b>Reduce motion</b><small>Turns off animations and fly-overs</small></span><input type="checkbox" data-s="rm"></label>
 <label class="srow"><span><b>Larger text</b><small>Bigger labels and buttons</small></span><input type="checkbox" data-s="big"></label>
 <label class="srow"><span><b>Hot &amp; Cold hard mode</b><small>Colors only: no distances or arrows</small></span><input type="checkbox" data-s="hard"></label>
 <label class="srow"><span><b>Show territory names</b><small>Hovering territories like Greenland shows their name in games</small></span><input type="checkbox" id="optTerr"></label>
 <label class="srow"><span><b>Name Them All timer</b><small>How long you get to type every country</small></span><select id="optTime"><option value="1">Standard</option><option value="2">Relaxed (2×)</option><option value="0">No limit</option></select></label>
 <div class="keys"><b>Keyboard</b><span><kbd>1</kbd>–<kbd>4</kbd> pick an answer · <kbd>S</kbd> skip · <kbd>Space</kbd> hear the name · <kbd>Enter</kbd> submit · <kbd>Esc</kbd> close</span></div>
 <div class="ract" style="margin-top:14px"><button class="btn pri" id="setx">Done</button></div></div>`;document.body.appendChild(sm);
function openSet(){sm.querySelectorAll('[data-s]').forEach(c=>{if(c.tagName==='SELECT')c.value=SET[c.dataset.s];else c.checked=c.dataset.s==='sound'?sound:!!SET[c.dataset.s]});sm.classList.add('on')}
function closeSet(){sm.classList.remove('on')}
sm.onclick=e=>{if(e.target===sm)closeSet()};$('#setx').onclick=closeSet;
sm.querySelectorAll('[data-s]').forEach(c=>c.onchange=()=>{const k=c.dataset.s;if(c.tagName==='SELECT'){SET[k]=c.value;applySet();HOOK.applyStyle?.();return}if(k==='music'||k==='ambient'){SET[k]=c.checked;applySet();HOOK.audioStart?.();HOOK.setVol?.();return}if(k==='sound'){sound=c.checked;store.set('sound',sound);$('#snd').style.opacity=sound?1:.45}else{SET[k]=c.checked;applySet();if(k==='speak'&&c.checked)say('Names will be read aloud')}});
HOOK.settings=openSet;

/* ---------- study packs ---------- */
const packs=()=>store.get('packs',[]);
const smart=()=>{const ids=quizList('world');const R=store.get('rec',{});
  const miss=ids.filter(i=>R[i.id]?.b).sort((a,b)=>(R[b.id].b/(R[b.id].o+R[b.id].b))-(R[a.id].b/(R[a.id].o+R[a.id].b))).slice(0,20);
  const never=ids.filter(i=>!R[i.id]).sort(()=>Math.random()-.5).slice(0,20);
  const shaky=ids.filter(i=>{const r=R[i.id];if(!r)return false;const q=r.o/(r.o+r.b);return q>=.35&&q<.85}).slice(0,25);
  const tiny=ids.filter(i=>i.area&&i.area<30000).slice(0,40);
  return[{n:'Most missed',d:'The 20 places you get wrong most',ids:miss.map(i=>i.id)},{n:'Never played',d:'20 countries you have not been quizzed on',ids:never.map(i=>i.id)},{n:'Shaky',d:'Ones you sometimes get right',ids:shaky.map(i=>i.id)},{n:'Tiny countries',d:'Microstates and small islands',ids:tiny.map(i=>i.id)}]};
const PMODES=[['pin','Pin'],['flag','Flags'],['capquiz','Capitals'],['nameit','Name it'],['outline','Shapes']];
let draft=null;
function drawPacks(){const el=$('#packList');const row=(p,k,own)=>`<div class="pack"><div><b>${esc(p.n)}</b><span>${esc(p.d||(p.ids.length+' places'))} · ${p.ids.length}</span></div><div class="pk">${p.ids.length>=4?PMODES.map(([m,l])=>`<button class="chip" data-play="${m}" data-k="${own?'u':'s'}${k}">${l}</button>`).join(''):'<span class="rec">Not enough yet</span>'}${own?`<button class="chip" data-edit="${k}">Edit</button><button class="chip" data-del="${k}">Delete</button>`:''}</div></div>`;
  el.innerHTML=`<div class="lbl2">Smart packs</div>${smart().map((p,k)=>row(p,k,0)).join('')}<div class="lbl2" style="margin-top:12px">Your packs</div>${packs().map((p,k)=>row(p,k,1)).join('')||'<p class="rec">Make your own list: pick any countries, or add a whole subregion at once.</p>'}`;}
function drawDraft(){const d=$('#draft');if(!draft){d.innerHTML='<button class="btn pri" id="newPack">New pack</button>';$('#newPack').onclick=()=>{draft={n:'',ids:[]};drawDraft()};return}
  const subs=[...new Set(quizList('world').map(i=>i.sub).filter(Boolean))].sort();
  d.innerHTML=`<div class="pcard"><div class="pmk"><input id="pkn" placeholder="Pack name, e.g. Middle East + Caucasus" value="${esc(draft.n)}"><select id="pksub"><option value="">Add a whole subregion…</option>${subs.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div>
   <div class="search" style="margin-top:8px"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pkq" placeholder="Search to add a country"><div id="pksg" class="glass"></div></div>
   <div class="tags" style="margin-top:8px">${draft.ids.map(id=>`<button class="tag" data-rm="${id}">${flagImg(INFO[id].c2)}${esc(INFO[id].name)} ×</button>`).join('')||'<span class="rec">No countries yet</span>'}</div>
   <div class="ract" style="margin-top:10px;justify-content:flex-start"><button class="btn pri" id="pks">Save pack (${draft.ids.length})</button><button class="btn" id="pkc">Cancel</button></div></div>`;
  $('#pkn').oninput=e=>draft.n=e.target.value;
  $('#pksub').onchange=e=>{const s=e.target.value;if(!s)return;for(const i of quizList('world'))if(i.sub===s&&!draft.ids.includes(i.id))draft.ids.push(i.id);drawDraft()};
  const q=$('#pkq'),sg=$('#pksg');q.oninput=()=>{const n=norm(q.value);if(!n){sg.style.display='none';return}const r=quizList('world').filter(i=>norm(i.name).startsWith(n)&&!draft.ids.includes(i.id)).slice(0,6);sg.innerHTML=r.map(i=>`<button data-add="${i.id}">${flagImg(i.c2)} ${esc(i.name)}</button>`).join('');sg.style.display=r.length?'block':'none'};
  sg.onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;draft.ids.push(b.dataset.add);drawDraft();setTimeout(()=>$('#pkq').focus(),0)};
  d.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{draft.ids=draft.ids.filter(x=>x!==b.dataset.rm);drawDraft()});
  $('#pkc').onclick=()=>{draft=null;drawDraft()};
  $('#pks').onclick=()=>{if(draft.ids.length<4)return toast('Add at least 4 countries');const P=packs();const p={n:draft.n.trim()||'My pack',ids:draft.ids};if(draft.k!=null)P[draft.k]=p;else P.push(p);store.set('packs',P);draft=null;drawDraft();drawPacks();toast('Pack saved')}}
HOOK.packs=()=>{draft=null;drawPacks();drawDraft();showScr('sPack')};
$('#packList')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play){const k=b.dataset.k,p=k[0]==='u'?packs()[+k.slice(1)]:smart()[+k.slice(1)];startGame(b.dataset.play,'world',p.ids.slice())}
  else if(b.dataset.del!=null){const P=packs();P.splice(+b.dataset.del,1);store.set('packs',P);drawPacks()}
  else if(b.dataset.edit!=null){const p=packs()[+b.dataset.edit];draft={n:p.n,ids:p.ids.slice(),k:+b.dataset.edit};drawDraft()}});

/* ---------- time machine (history) ---------- */
const YEARS=[[1880,'Most of Africa is still independent, just before the Scramble for Africa.'],[1914,'The eve of World War I. Empires cover much of the planet.'],[1938,'The year before World War II begins in Europe.'],[1945,'World War II has just ended. Decolonisation is about to begin.'],[1960,'The Year of Africa: 17 African countries gain independence.'],[1994,'Three years after the Soviet Union broke apart.']];
const HC={};const hcache={};
const EMP={'United Kingdom':'#e88aa6','United Kingdom of Great Britain and Ireland':'#e88aa6','British Raj':'#e88aa6','France':'#7aa7e0','Russia':'#9fd08c','Russian Empire':'#9fd08c','USSR':'#c4524a','Ottoman Empire':'#e3b25c','German Empire':'#9a9a9a','Germany':'#9a9a9a','Spain':'#f2d36b','Portugal':'#6fbf8f','Netherlands':'#f29b4c','Belgium':'#c9a2e0','Italy':'#8fd3c7','Empire of Japan':'#f07f6c','Japan':'#f07f6c','United States':'#7f9fd6','USA':'#7f9fd6','Qing Empire':'#e6c69a','China':'#e6c69a','Austro-Hungarian Empire':'#d4a373'};
const hcol=s=>EMP[s]||d3.hsl(hashStr(s)%360,.42,.66).formatHex();
let HY=null,hG=null,HQ=null;
async function loadYear(y){if(hcache[y])return hcache[y];const t=await (await fetch(`data/h${y}.json`)).json();const k=Object.keys(t.objects)[0];const NM={'United Kingdom of Great Britain and Ireland':'United Kingdom','USA':'United States','Russian Empire':'Russia'};return hcache[y]=topojson.feature(t,t.objects[k]).features.filter(f=>f.geometry&&f.properties.NAME).map(f=>{const P=f.properties;if(NM[P.S])P.S=NM[P.S];if(NM[P.NAME])P.NAME=NM[P.NAME];return f})}
async function drawHist(){if(hG){hG.remove();hG=null}if(!HY||!(MODE==='history'||(G&&G.type==='hist')))return;
  const fs=await loadYear(HY);if(hG)hG.remove();hG=gW.insert('g','.lbl').attr('class','histg');
  hG.selectAll('path').data(fs).join('path').attr('d',path).attr('class','hp').attr('data-h',(f,k)=>k).style('fill',f=>hcol(f.properties.S||f.properties.NAME))
   .on('mousemove',function(e,f){if(G)return;const tip=$('#tip'),p=f.properties;tip.innerHTML=`<b>${esc(p.NAME)}</b>${p.S&&p.S!==p.NAME?` <small style="color:var(--mute)">· ${esc(p.S)}</small>`:''}`;tip.style.left=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=e.clientY+16+'px';tip.style.opacity=1})
   .on('mouseleave',()=>$('#tip').style.opacity=0)
   .on('click',function(e,f){if(G)return;hG.selectAll('.hsel').classed('hsel',false);this.classList.add('hsel');histPanel(f)});
  gLand.style('opacity',.15);
  if(!G){const area={};fs.forEach(f=>{const s=f.properties.S||f.properties.NAME;area[s]=(area[s]||0)+d3.geoArea(f)});
    $('#hleg').innerHTML=Object.entries(area).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([s])=>`<span><i style="background:${hcol(s)}"></i>${esc(s)}</span>`).join('')}
  if(G&&G.type==='hist')G.paint?.()}
function histPanel(f){const p=f.properties,today=FEATS.filter(c=>INFO[c.id]?.quiz&&d3.geoContains(f,d3.geoCentroid(mainPart(c)))).map(c=>INFO[c.id]);const P=$('#panel');
  P.innerHTML=`<div class="ph"><button class="x ib" id="px" aria-label="Close" style="top:16px;right:16px"><svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2.4"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="tags"><span class="tag">${HY}</span></div><h2>${esc(p.NAME)}</h2><div class="off">${p.S&&p.S!==p.NAME?'Controlled by '+esc(p.S):'Independent or self-governing'}</div></div>
  <div class="pb">${today.length?`<div class="sec"><h3>Today this area includes</h3><div class="tags">${today.map(i=>`<span class="tag">${flagImg(i.c2)}${esc(i.name)}</span>`).join('')}</div></div>`:''}<p class="rec">Historical borders are approximate and come from the open historical-basemaps project.</p></div>`;
  P.classList.add('on');$('#px').onclick=closePanel}
const hb=document.createElement('div');hb.id='hbar';hb.className='glass';$('#hud').insertBefore(hb,$('#hud .tools'));
function drawHbar(){hb.innerHTML=`<div class="chips">${YEARS.map(([y])=>`<button class="chip ${y===HY?'on':''}" data-y="${y}">${y}</button>`).join('')}<button class="chip" data-y="now">Today</button><button class="chip lrn on" id="hquiz">Quiz ${HY}</button></div><div class="hcap">${esc(YEARS.find(x=>x[0]===HY)?.[1]||'')}</div><div class="hleg" id="hleg"></div>`;
  hb.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{if(b.dataset.y==='now'){startExplore('world');return}HY=+b.dataset.y;closePanel();drawHbar();drawHist()});$('#hquiz').onclick=()=>startGame('hist','world')}
HOOK.setYear=y=>{HY=y};
HOOK.history=(y=1914)=>{stopGame();closePanel();MODE='history';G=null;HY=y;enterStage();HOOK.gameStart?.(null,'history');$('#prompt').style.display='none';$('#xbar').style.display='none';$('#dice').style.display='none';hb.style.display='flex';drawHbar();setRegionView('world',true)};
const prevLayers=HOOK.layers;HOOK.layers=()=>{prevLayers?.();if(MODE!=='history'&&!(G&&G.type==='hist')){hb.style.display='none';if(hG){hG.remove();hG=null}gLand&&gLand.style('opacity',null);return}drawHist()};
EXT.hist=async()=>{G.type='hist';G.noMissList=true;G.tick=tickClock;G.pool=[];hb.style.display='none';if(!HY)HY=1914;const yr=HY;
  const fs=await loadYear(yr);const big=fs.filter(f=>d3.geoArea(f)>.0008&&f.properties.NAME);
  const isCol=f=>f.properties.S&&f.properties.S!==f.properties.NAME;const owners=[...new Set(fs.filter(isCol).map(f=>f.properties.S))];const names=[...new Set(big.map(f=>f.properties.NAME))];
  const Q=pick(big,10);G.items=Q.map((_,k)=>'h'+k);
  G.custom=()=>{const n=G.items.length,ok=G.items.filter(q=>G.res[q]===1).length,pct=Math.round(ok/n*100);return{pct,big:pct+'%',label:`${ok} of ${n} on the first try (${yr})`,score:pct}};
  G.paint=()=>{const f=Q[G.idx];if(!f||!hG)return;hG.selectAll('.hp').classed('hfocus',d=>d===f)};
  G.show=()=>{const f=Q[G.idx],col=isCol(f)&&owners.length>=4,ans=col?f.properties.S:f.properties.NAME;G.tries=0;G.paint();flyBounds({type:'FeatureCollection',features:[f]},.45,6);
    const opts=pick([ans,...pick((col?owners:names).filter(o=>o!==ans),3)],4);
    P.innerHTML=`<span class="ktag">Time machine · ${yr}</span><div class="p-ask">${col?`In ${yr}, which power controlled the glowing area?`:`In ${yr}, what was the glowing area called?`}</div><div class="choices">${opts.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>${progressHTML()}`;swap();
    let lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;if(b.dataset.o===ans){lock=true;b.classList.add('y');mark('h'+G.idx,G.tries+1);sOk();toast(esc(f.properties.NAME)+(f.properties.S&&f.properties.S!==f.properties.NAME?' · part of '+esc(f.properties.S):''),1400);setTimeout(next,1300)}
      else{G.tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(G.tries>=2){lock=true;[...P.querySelectorAll('[data-o]')].find(x=>x.dataset.o===ans)?.classList.add('y');mark('h'+G.idx,4);toast(esc(f.properties.NAME),1400);setTimeout(next,1800)}}})};
  const next=()=>{if(!G)return;G.idx++;if(G.idx>=G.items.length)return finish();G.show()};
  G.cleanup=()=>{gLand&&gLand.style('opacity',null)};
  await drawHist();later(G.show,300)};
const P=$('#prompt');
const tickClock=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
function mark(q,v){G.res[q]=v;G.done.add(q);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0}
const hashStr=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const pick=(a,n,r=RNG)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
function flyBounds(fc,frac=.6,maxK=12){const b=path.bounds(fc);if(!isFinite(b[0][0]))return;const ptop=W<600?200:260,avH=H-ptop;
  const k=Math.max(1,Math.min(maxK,frac/Math.max((b[1][0]-b[0][0])/W,(b[1][1]-b[0][1])/avH)));
  svg.transition().duration(RMD*SET.rm?0:900).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+ptop)/2).scale(k).translate(-(b[0][0]+b[1][0])/2,-(b[0][1]+b[1][1])/2))}
}
