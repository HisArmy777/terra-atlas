/* ---------- around the game (loads after modes-new.js) ----------
   installable app + offline (service worker), Daily share card, challenge links,
   feedback box, seasonal events, stats page, backup and restore */
{
const todayK=(o=0)=>{const d=new Date(Date.now()+o*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const copyText=(t,ok='Copied')=>{try{navigator.clipboard.writeText(t).then(()=>toast(ok,1600),()=>toast('Copy failed. Select and copy it by hand.',2200))}catch(e){toast('Copy failed',1600)}};
const shareText=(t,title='Terra Atlas')=>{if(navigator.share){navigator.share({title,text:t}).catch(()=>{})}else copyText(t,'Copied. Paste it anywhere.')};
function modal(id,html){let m=$('#'+id);if(!m){m=document.createElement('div');m.id=id;m.className='amodal';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('on')})}
  m.innerHTML=`<div class="rbox glass">${html}</div>`;m.classList.add('on');m.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>m.classList.remove('on'));return m}

/* ===== installable app + offline ===== */
if('serviceWorker' in navigator&&(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname))){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
let installEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('#instBtn')?.classList.add('on')});

/* ===== Daily share card (emoji grid) + challenge links ===== */
const EMO=['⬜','🟩','🟨','🟧','🟥'];
{const pr=HOOK.recap;HOOK.recap=g=>{pr?.(g);try{const act=$('#rcard .ract');if(!act)return;
  if(g.mode==='daily'){const grid=g.items.map(id=>EMO[g.res[id]||4]).join('');const ok=g.items.filter(id=>g.res[id]===1).length;
    const txt=`Terra Atlas Daily ${todayK()}\n${ok}/${g.items.length} first try${g.bestCombo>=3?` · streak ×${g.bestCombo}`:''}\n${grid.slice(0,6)}\n${grid.slice(6)}`;
    act.insertAdjacentHTML('afterbegin','<button class="btn" id="rShare">Share result</button>');$('#rShare').onclick=()=>shareText(txt,'Terra Atlas Daily')}
  const cc=$('#cc');if(cc&&!$('#cLink')){cc.parentElement.insertAdjacentHTML('beforeend','<button class="btn" id="cLink">Copy link</button>');$('#cLink').onclick=()=>copyText(location.origin+location.pathname+'?c='+encodeURIComponent(cc.textContent),'Link copied. Anyone who opens it plays this exact round.')}}catch(e){}}}
{const pb=HOOK.boot;HOOK.boot=()=>{pb?.();try{const q=new URLSearchParams(location.search),c=q.get('c');if(c){history.replaceState(null,'',location.pathname);setTimeout(()=>{$('#title')?.classList.remove('on');playCode(c)},900)}}catch(e){}}}

/* ===== seasonal events ===== */
const EVENTS=[
 {id:'gaw',t:'Geography Awareness Week',from:'11-10',to:'11-30',goal:5,why:'Finish 5 rounds of any mode',ok:g=>true,badge:'Map Week'},
 {id:'winter',t:'Winter Explorer',from:'12-01',to:'01-06',goal:5,why:'Finish 5 rounds in Europe, Asia or North America',ok:g=>['europe','asia','namerica'].includes(g.reg),badge:'Winter Explorer'},
 {id:'equinox',t:'Equinox Voyage',from:'03-15',to:'03-31',goal:5,why:'Finish 5 rounds in Africa, Oceania or South America',ok:g=>['africa','oceania','samerica','pacific'].includes(g.reg),badge:'Equinox Voyager'},
 {id:'earth',t:'Earth Week',from:'04-16',to:'04-30',goal:3,why:'Finish 3 rounds of Rivers & Peaks, Satellite Guess or Blind Mode',ok:g=>['nature','satellite','blind'].includes(g.mode),badge:'Earth Keeper'},
 {id:'solstice',t:'Midsummer Marathon',from:'06-15',to:'07-15',goal:8,why:'Finish 8 rounds of any mode',ok:g=>true,badge:'Midsummer'}];
const md=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const evNow=()=>{const m=md(new Date());return EVENTS.find(e=>e.from<=e.to?(m>=e.from&&m<=e.to):(m>=e.from||m<=e.to))};
const evKey=e=>e.id+'-'+(new Date().getMonth()<1&&e.from>e.to?new Date().getFullYear()-1:new Date().getFullYear());
{const pf=HOOK.finished;HOOK.finished=(g,c)=>{const out=pf?pf(g,c):[];try{const e=evNow();if(e&&!g.practice&&e.ok(g)){const S=store.get('season',{}),k=evKey(e);S[k]=(S[k]||0)+1;store.set('season',S);
  if(S[k]===e.goal){const B=store.get('seasonBadges',[]);if(!B.includes(k)){B.push(k);store.set('seasonBadges',B);setTimeout(()=>toast(`Event badge earned: <b>${esc(e.badge)}</b>`,3200),1600)}}}}catch(x){}return out}}
{const base=drawHub;drawHub=function(){base();try{const hp=$('#hubPills'),e=evNow();if(!hp||!e||hp.querySelector('.evt'))return;const n=Math.min(e.goal,store.get('season',{})[evKey(e)]||0);
  hp.insertAdjacentHTML('beforeend',`<button class="pill evt ${n>=e.goal?'done':''}" title="${esc(e.why)}"><i class="evd"></i><span class="evn">${esc(e.t)}</span> <b>${n}/${e.goal}</b></button>`);
  hp.querySelector('.evt').onclick=ev=>{ev.stopPropagation();modal('evm',`<div class="shead"><h2>${esc(e.t)}</h2></div><p class="rec">${esc(e.why)} before ${new Date(new Date().getFullYear()+(e.from>e.to&&new Date().getMonth()>6?1:0)+'-'+e.to+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric'})}.</p>
    <div class="evbar"><i style="width:${n/e.goal*100}%"></i></div><p>${n>=e.goal?`Done! You earned the <b>${esc(e.badge)}</b> badge.`:`${e.goal-n} to go for the <b>${esc(e.badge)}</b> badge.`}</p><div class="ract"><button class="btn pri" data-close>Close</button></div>`)}}catch(x){}}}

/* ===== stats page ===== */
function stats(){const R=store.get('rec',{}),H=store.get('hist',[]),L=quizList('world');const cont={};
  for(const i of L){const c=(i.reg==='Americas'?(i.sub==='South America'?'South America':'North America'):i.reg)||'Other';const r=R[i.id];(cont[c]=cont[c]||{n:0,ok:0,seen:0});cont[c].n++;if(r){cont[c].seen++;cont[c].ok+=r.o/(r.o+r.b||1)}}
  const best=Object.entries(cont).filter(([k,v])=>v.seen>=3).map(([k,v])=>[k,v.ok/v.seen]).sort((a,b)=>b[1]-a[1])[0];
  const miss=Object.entries(R).filter(([id])=>INFO[id]).sort((a,b)=>b[1].b-a[1].b)[0];const secs=H.reduce((a,h)=>a+(h.t||0),0);
  const mastered=L.filter(i=>{const r=R[i.id];return r&&r.o>=2&&r.o/(r.o+r.b)>=.85}).length;const byMode={};H.forEach(h=>byMode[h.m]=(byMode[h.m]||0)+1);const fav=Object.entries(byMode).sort((a,b)=>b[1]-a[1])[0];
  return{best,miss,secs,rounds:H.length,mastered,fav,streak:(()=>{const s=new Set(store.get('dailyDays',[]));let n=0,o=s.has(todayK())?0:-1;while(s.has(todayK(o-n)))n++;return n})(),badges:store.get('seasonBadges',[]).length}}
const hm=s=>s>=3600?Math.floor(s/3600)+'h '+Math.round(s%3600/60)+'m':Math.round(s/60)+' min';
HOOK.stats=()=>{const S=stats(),LV=HOOK.level?.()||{l:1,rank:''};const rows=[['Strongest continent',S.best?`${S.best[0]} (${Math.round(S.best[1]*100)}%)`:'Play a few more rounds'],['Most-missed country',S.miss&&S.miss[1].b?`${INFO[S.miss[0]].name} (${S.miss[1].b}×)`:'None yet'],['Play time',hm(S.secs)],['Rounds played',S.rounds],['Countries mastered',S.mastered],['Favorite mode',S.fav?MN(S.fav[0]):'—'],['Daily streak',S.streak+' days'],['Level',`${LV.l} · ${LV.rank}`],['Event badges',S.badges]];
  const txt=`My Terra Atlas stats\n`+rows.map(r=>`${r[0]}: ${r[1]}`).join('\n');
  modal('statm',`<div class="shead"><h2>My stats</h2></div><div class="stg">${rows.map(r=>`<div><small>${esc(r[0])}</small><b>${esc(String(r[1]))}</b></div>`).join('')}</div><div class="ract"><button class="btn pri" id="stShare">Share</button><button class="btn" data-close>Close</button></div>`);
  $('#stShare').onclick=()=>shareText(txt,'My Terra Atlas stats')};
$('#goPass')?.insertAdjacentHTML('afterend','<button class="mini" id="goStats"><svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span>Stats</span></button>');
$('#goStats')&&($('#goStats').onclick=()=>{tone(560,.06);HOOK.stats()});

/* ===== feedback, backup and restore, install (in Settings) ===== */
$('#setm .keys')?.insertAdjacentHTML('afterend',`<div class="sx"><b>Your data</b><div class="ract" style="justify-content:flex-start;margin:6px 0 0"><button class="btn" id="bkSave">Back up progress</button><button class="btn" id="bkLoad">Restore from file</button><input type="file" id="bkFile" accept="application/json,.json" hidden><button class="btn" id="stOpen">My stats</button><button class="btn" id="fbOpen">Send feedback</button><button class="btn" id="instBtn">Install app</button></div></div>`);
$('#bkSave').onclick=()=>{const d={};for(const k of Object.keys(localStorage))if(k.startsWith('terra:'))d[k]=localStorage.getItem(k);const blob=new Blob([JSON.stringify({app:'terra-atlas',v:1,at:new Date().toISOString(),data:d},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`terra-atlas-backup-${todayK()}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Backup saved',1600)};
$('#bkLoad').onclick=()=>$('#bkFile').click();
$('#bkFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='terra-atlas'||!j.data)throw 0;
  modal('bkm',`<div class="shead"><h2>Restore progress?</h2></div><p class="rec">This replaces the progress in this browser with the backup from ${esc(new Date(j.at).toLocaleString())}. It can’t be undone, so back up first if you’re unsure.</p><div class="ract"><button class="btn pri" id="bkGo">Restore</button><button class="btn" data-close>Cancel</button></div>`);
  $('#bkGo').onclick=()=>{for(const k of Object.keys(localStorage))if(k.startsWith('terra:'))localStorage.removeItem(k);for(const [k,v] of Object.entries(j.data))if(k.startsWith('terra:'))localStorage.setItem(k,v);location.reload()}}catch(x){toast('That file isn’t a Terra Atlas backup',2200)}};
$('#stOpen').onclick=()=>{$('#setm').classList.remove('on');HOOK.stats()};
$('#instBtn').onclick=()=>{if(installEvt){installEvt.prompt();installEvt=null;$('#instBtn').classList.remove('on')}else toast('Use your browser menu: Install app or Add to Home Screen',2600)};
$('#fbOpen').onclick=()=>{const F=store.get('feedback',[]);modal('fbm',`<div class="shead"><h2>Feedback</h2></div><p class="rec">What worked, what broke, what you wish it did. Notes stay on this device; copy or download them to send.</p>
  <select id="fbK"><option>Idea</option><option>Bug</option><option>Too hard / too easy</option><option>Other</option></select><textarea id="fbT" rows="4" placeholder="Type here…"></textarea>
  <div class="ract"><button class="btn pri" id="fbAdd">Save note</button><button class="btn" id="fbCopy">Copy all (${F.length})</button><button class="btn" id="fbDl">Download</button><button class="btn" data-close>Close</button></div>`);
  const all=()=>store.get('feedback',[]).map(x=>`[${x.d}] ${x.k} (${x.where}): ${x.t}`).join('\n\n');
  $('#fbAdd').onclick=()=>{const t=$('#fbT').value.trim();if(!t)return;const L=store.get('feedback',[]);L.push({d:new Date().toISOString().slice(0,16).replace('T',' '),k:$('#fbK').value,t,where:G?.mode||$('#menu').dataset.s||''});store.set('feedback',L);$('#fbT').value='';$('#fbCopy').textContent=`Copy all (${L.length})`;toast('Saved. Thank you!',1400)};
  $('#fbCopy').onclick=()=>copyText(all()||'No notes yet');
  $('#fbDl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([all()],{type:'text/plain'}));a.download=`terra-atlas-feedback-${todayK()}.txt`;a.click()}};
}
