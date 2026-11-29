/* Together mode: friends join with a 4-letter code and play the same rounds live, with rivals shown as locator globes.
   Solo play never touches this file's network: Firebase loads only when a room is hosted or joined.
   The host's device runs the game (questions, timer, scores); players write only their name, answers and finds.
   Database paths live under ta/ (rules in the shared party games rules file). Local testing: ?mock=1&seat=N on localhost. */
(()=>{
const MAX=10,ROUND=20000,REVEAL=4500,LEAD=3500,DAY=864e5;
const LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ';
const MODES_T={pin:'Pin the Country',flag:'Flag Finder',cappin:'Capital Hunt',race:'Name Them All'};
const COLORS=['#ff7a59','#ffd166','#3fae9a','#c9a7e8','#7fb0f0','#f4a3c0','#c4b59a','#ff9f43','#9ad0c2'];
const ZOOM={world:1,africa:1.3,americas:1,namerica:1.3,samerica:1.4,europe:2.15,asia:1.15,oceania:1.5,mideast:2.6,caribbean:4.5,pacific:1.6};
const q0=new URLSearchParams(location.search);
const MOCK=['localhost','127.0.0.1'].includes(location.hostname)&&q0.has('mock'),SEAT=MOCK?q0.get('seat')||'':'';
const SKEY='terra:tg'+SEAT;
/* the room is remembered for 20 minutes, so a closed or reloaded tab gets back in */
const sess={get(){try{const a=JSON.parse(sessionStorage.getItem(SKEY));if(a)return a;const b=JSON.parse(localStorage.getItem(SKEY));return b&&Date.now()-b.ts<12e5?b:null}catch(e){return null}},
  set(v){try{if(v){const s=JSON.stringify({...v,ts:Date.now()});sessionStorage.setItem(SKEY,s);localStorage.setItem(SKEY,s)}else{sessionStorage.removeItem(SKEY);localStorage.removeItem(SKEY)}}catch(e){}}};
const US='adm-USA';
const modeName=(m,r)=>(r===US&&{pin:'Pin the States',race:'Name the States'}[m])||MODES_T[m];
const regionList=()=>[[US,'US states'],...Object.entries(REGIONS).map(([k,r])=>[k,r.name])];
const waiting=r=>isAdm(r)&&!HOOK.admReady?.();
/* state ids are longer than the database rules allow, so rooms store a short number for them */
const ordered=r=>quizList(r).map(i=>i.id).sort();
const enc=id=>isAdm(meta().region)?'s'+ordered(meta().region).indexOf(id):id;
const dec=k=>k&&isAdm(meta().region)?ordered(meta().region)[+String(k).slice(1)]||'':k||'';
const T={net:null,code:'',host:false,name:'',room:null,off:null,iv:0,screen:'',stageKey:'',internal:false,busy:false,streak:0,lastFind:0,zoom:''};

/* ================= network ================= */
const SDK='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const loadJS=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{s.remove();rej(new Error('offline'))};document.head.appendChild(s)});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('offline')),ms))]);
async function firebaseNet(){
  await timeout((async()=>{if(!window.PARTY_FIREBASE_CONFIG)await loadJS('js/firebase-config.js');if(!window.firebase?.database)for(const f of ['app-compat.js','auth-compat.js','database-compat.js'])await loadJS(SDK+f)})(),15000);
  const app=firebase.apps.find(a=>a.name==='terra-atlas')||firebase.initializeApp(window.PARTY_FIREBASE_CONFIG,'terra-atlas'),auth=app.auth();
  await new Promise(res=>{const off=auth.onAuthStateChanged(()=>{off();res()})});
  if(!auth.currentUser)await timeout(auth.signInAnonymously(),15000);
  const db=app.database();let offset=0;db.ref('.info/serverTimeOffset').on('value',s=>{offset=s.val()||0});
  return{uid:auth.currentUser.uid,TIME:firebase.database.ServerValue.TIMESTAMP,now:()=>Date.now()+offset,
    set:(p,v)=>timeout(db.ref(p).set(v),12000),remove:p=>timeout(db.ref(p).remove(),8000),
    watch(p,cb,err){const r=db.ref(p),fn=s=>cb(s.val());r.on('value',fn,err);return()=>r.off('value',fn)}};
}
let netP=null;
const connect=()=>netP||(netP=(async()=>{if(MOCK){if(!window.PartyMock)await loadJS('.claude/mock-backend.js');return window.PartyMock('terra')}return firebaseNet()})().catch(e=>{netP=null;throw e}));
const explain=e=>{const m=String(e?.code||e?.message||e);
  if(/operation-not-allowed|admin-restricted|configuration-not-found/i.test(m))return 'Live play is not switched on yet (anonymous sign-in is off).';
  if(/permission.?denied/i.test(m))return 'The server refused that. Check the code, or the database rules are not published yet.';
  return "Can't reach the live server. Check your internet connection and try again."};
const path=(p='')=>`ta/rooms/${T.code}${p}`;

/* ================= shared helpers ================= */
const stage=$('#stage'),scr=$('#sTogether');
const view=()=>T.room?.view||{};
const roster=()=>Object.entries(T.room?.players||{}).filter(([,p])=>p?.name).sort((a,b)=>(a[1].at||0)-(b[1].at||0)||a[0].localeCompare(b[0])).map(([id,p],k)=>({id,name:p.name,k}));
const colorOf=id=>{if(id===T.net?.uid)return '#b5d99c';const others=roster().filter(p=>p.id!==T.net.uid);return COLORS[Math.max(0,others.findIndex(p=>p.id===id))%COLORS.length]};
const meta=()=>T.room?.meta||{};
const poolFor=(mode,reg)=>{let ids=quizList(reg).map(i=>i.id);if(mode==='cappin'){const n={};ids.forEach(id=>{const c=norm(INFO[id].cap?.[0]||'');n[c]=(n[c]||0)+1});ids=ids.filter(id=>INFO[id].cap?.length&&n[norm(INFO[id].cap[0])]===1)}return ids};
const foundOf=uid=>{const v=view(),m=meta();return m.mode==='race'?Object.keys(T.room?.found?.[v.key]?.[uid]||{}).map(dec).filter(Boolean):Object.keys(v.hits?.[uid]||{})};
const scoreOf=uid=>meta().mode==='race'?foundOf(uid).length:view().scores?.[uid]||0;
const ranked=()=>roster().map(p=>({...p,score:scoreOf(p.id)})).sort((a,b)=>b.score-a.score||a.k-b.k);
const copy=t=>{try{navigator.clipboard.writeText(t).then(()=>toast('Link copied',1600),()=>toast('Select the link and copy it',2000))}catch(e){toast('Select the link and copy it',2000)}};
const joinURL=()=>location.origin+location.pathname+'?room='+T.code+(MOCK?'&mock=1':'');

/* ================= locator globes ================= */
const gcache={};let gid=0;
function globePaths(reg){return gcache[reg]||(gcache[reg]=(()=>{if(isAdm(reg)){const fs=ADMF.filter(f=>'adm-'+f.c===reg),p=d3.geoPath(d3.geoAlbersUsa().fitExtent([[24,34],[176,166]],{type:'FeatureCollection',features:fs}));return{land:fs.map(f=>[f.id,p(f)]).filter(x=>x[1]),grat:''}}const rot=REGC[reg]||REGC.world,pr=d3.geoOrthographic().rotate(rot).translate([100,100]).scale(86*(ZOOM[reg]||1)).clipAngle(90).precision(.8),p=d3.geoPath(pr);
  return{land:(gFeats||[]).map(f=>[f.id,p(f)]).filter(x=>x[1]),grat:p(d3.geoGraticule().step([15,15])())}})())}
/* an empty porthole; paintGlobe fills it */
function globeSVG(reg,caption){const P=globePaths(reg),id='tgg'+gid++;
  return `<svg class="tg-globe" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="100" cy="100" r="84"/></clipPath><path id="${id}a" d="M7 100A93 93 0 0 1 193 100"/></defs><circle class="sea" cx="100" cy="100" r="84"/><g clip-path="url(#${id})"><path class="grat" d="${P.grat}"/>${P.land.map(([n,d])=>`<path class="land" data-n="${n}" d="${d}"/>`).join('')}</g><circle class="rimbg" cx="100" cy="100" r="90"/><circle class="rim" cx="100" cy="100" r="90" transform="rotate(-90 100 100)"/><circle class="edge" cx="100" cy="100" r="84"/><circle class="edge out" cx="100" cy="100" r="96"/>${caption?`<text class="cap" dy="-4"><textPath href="#${id}a" startOffset="50%" text-anchor="middle"></textPath></text>`:''}</svg>`}
function paintGlobe(box,ids,frac,color,caption){const on=new Set(isAdm(meta().region)?ids:ids.map(id=>INFO[id]?.n3));
  box.style.setProperty('--pc',color);box.querySelectorAll('.land').forEach(e=>e.classList.toggle('on',on.has(e.dataset.n)));
  const C=2*Math.PI*90;box.querySelector('.rim').style.strokeDasharray=`${C*Math.max(0,Math.min(1,frac))} ${C}`;
  const t=box.querySelector('textPath');if(t&&t.textContent!==caption)t.textContent=caption||''}

/* ================= menu screens ================= */
function show(name,title,body){
  T.screen=name;
  scr.innerHTML=`<div class="shead"><button class="ib back" id="tgBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><div class="lbl2">Together</div><h2>${title}</h2></div></div>${body}`;
  $('#tgBack').onclick=()=>{tone(440,.05);leave()};
  if($('#menu').dataset.s!=='sTogether')showScr('sTogether');
}
const nameField=()=>`<label class="tg-f"><span>Your name</span><input type="text" id="tgName" maxlength="20" autocomplete="nickname" value="${esc(store.get('tgname',''))}" placeholder="Maya"></label>`;
function takeName(){const n=$('#tgName').value.trim().slice(0,20);if(!n){err('Enter your name first.');$('#tgName').focus();return null}store.set('tgname',n);return n}
const err=t=>{const e=$('#tgErr');if(e)e.textContent=t||''};
const sel=(id,label,opts,val)=>`<label class="tg-f"><span>${label}</span><select id="${id}">${opts.map(([k,t])=>`<option value="${k}" ${String(k)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
function hostScreen(){
  const c=store.get('tgcfg',{mode:'pin',region:'europe',rounds:10,minutes:5,maps:1});
  show('host','Host a game',`<div class="pcard">${nameField()}${sel('tgMode','Game',Object.entries(MODES_T),c.mode)}${sel('tgReg','Map',regionList(),c.region)}<div id="tgR">${sel('tgRounds','Rounds',[[5,'5 rounds'],[10,'10 rounds'],[20,'20 rounds']],c.rounds)}</div><div id="tgT">${sel('tgMin','Time limit',[[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes']],c.minutes)}<label class="tg-check"><input type="checkbox" id="tgMaps" ${c.maps?'checked':''}> Show rival maps filling in</label></div><p class="tg-err" id="tgErr" role="alert"></p><div class="ract"><button class="btn pri" id="tgGo">Create room</button></div></div>`);
  gameForm();
  $('#tgGo').onclick=async()=>{const name=takeName();if(!name)return;
    const cfg={mode:$('#tgMode').value,region:$('#tgReg').value,rounds:+$('#tgRounds').value,minutes:+$('#tgMin').value,maps:$('#tgMaps').checked?1:0};store.set('tgcfg',cfg);
    busy('#tgGo','Creating…');
    try{const net=await connect();if(T.screen!=='host')return;T.net=net;await createRoom(name,cfg)}catch(e){console.warn('Together:',e?.message||e);busy('#tgGo','Create room',false);err(explain(e))}};
}
/* the states have no flags, and their games are named for states */
function gameForm(){const m=$('#tgMode'),r=$('#tgReg');
  const kind=()=>{const us=r.value===US,race=m.value==='race';for(const o of m.options){o.textContent=modeName(o.value,r.value);if(o.value==='flag')o.hidden=o.disabled=us}if(us&&m.value==='flag')m.value='pin';$('#tgR').hidden=m.value==='race';$('#tgT').hidden=m.value!=='race'};
  m.onchange=r.onchange=()=>{kind();if(r.value===US)HOOK.loadAdmin().catch(()=>{})};kind()}
const busy=(s,t,on=true)=>{const b=$(s);if(b){b.disabled=on;b.textContent=t}};
async function createRoom(name,cfg){
  let error;
  for(let k=0;k<5;k++){
    const code=Array.from({length:4},()=>LETTERS[Math.random()*LETTERS.length|0]).join('');
    try{await T.net.set(`ta/rooms/${code}`,{meta:{host:T.net.uid,created:T.net.TIME,...cfg},view:{phase:'lobby',g:0},players:{[T.net.uid]:{name,at:T.net.TIME}}});
      T.code=code;T.name=name;T.host=true;sess.set({code,name,host:1});cleanOld(code);listen();return}catch(e){error=e}}
  throw error;
}
/* this device remembers the rooms it made and removes any that are a day old */
function cleanOld(code){const keep=[];for(const r of store.get('tgrooms',[])){if(Date.now()-r.at<DAY)keep.push(r);else T.net.remove(`ta/rooms/${r.code}`).catch(()=>{})}keep.push({code,at:Date.now()});store.set('tgrooms',keep)}
function joinScreen(code='',msg=''){
  show('join','Join a game',`<div class="pcard"><label class="tg-f"><span>Room code</span><input type="text" id="tgCode" class="tg-codein" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}" placeholder="ABCD"></label>${nameField()}<p class="tg-err" id="tgErr" role="alert">${esc(msg)}</p><div class="ract"><button class="btn pri" id="tgGo">Join room</button></div></div>`);
  const go=async()=>{const c=$('#tgCode').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c))return err('The code is 4 letters.');const name=takeName();if(!name)return;
    busy('#tgGo','Joining…');
    try{T.net=await connect();if(T.screen!=='join')return;await join(c,name)}catch(e){console.warn('Together:',e?.message||e);busy('#tgGo','Join room',false);err(/permission.?denied/i.test(String(e?.code||e?.message))?'No room with that code.':explain(e))}};
  $('#tgGo').onclick=go;$('#tgName').onkeydown=$('#tgCode').onkeydown=e=>{if(e.key==='Enter')go()};
}
async function join(code,name){
  T.code=code;T.name=name;T.host=false;
  await T.net.set(path('/players/'+T.net.uid),{name,at:T.net.TIME});
  sess.set({code,name});listen(true);
}
function listen(fresh){
  T.off?.();let first=true;
  const gone=why=>{const was=T.code,host=T.host;drop();exitStage();if(host){if(T.screen){T.screen='';HOOK.party?.();toast('That game has ended.',2600)}return}joinScreen(first?was:'',why)};
  T.off=T.net.watch(path(),room=>{
    if(!room?.meta){const why=first?'No room with that code.':'The host left, so the game ended.';if(first&&!T.host)T.net.remove(path('/players/'+T.net.uid)).catch(()=>{});return gone(why)}
    T.room=room;T.host=room.meta.host===T.net.uid;
    if(first&&fresh&&!T.host){const k=roster().findIndex(p=>p.id===T.net.uid);if(k>=MAX){T.net.remove(path('/players/'+T.net.uid)).catch(()=>{});return gone('That room is full (10 players).')}}
    first=false;render();
  },()=>gone(first?'No room with that code.':'The host left, so the game ended.'));
  clearInterval(T.iv);T.iv=setInterval(beat,250);awake();
  if(!history.state?.tg)history.pushState({tg:1},'');
}
/* a locked screen stops the host's game, so keep it on while in a room */
let lock=null;
async function awake(){try{if(T.code&&!lock&&!document.hidden){lock=await navigator.wakeLock?.request('screen')||null;lock?.addEventListener('release',()=>{lock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!T.code)return;awake();if(T.room){if(T.host&&!T.busy)hostStep();render()}});
/* the back swipe must not throw a player out of the game */
addEventListener('popstate',()=>{if(!T.code)return;history.pushState({tg:1},'');toast('To leave the game, use the Leave button.',2200)});
const sure=(b,fn)=>{if(b.dataset.sure)return fn();b.dataset.sure=1;const old=b.innerHTML;if(b.classList.contains('back'))toast('Tap back again to leave the room.',2200);else b.textContent='Tap again to leave';setTimeout(()=>{delete b.dataset.sure;b.innerHTML=old},2500)};
/* forget the room on this device, without writing anything */
function drop(){T.off?.();T.off=null;lock?.release().catch(()=>{});lock=null;clearInterval(T.iv);T.room=null;T.code='';T.host=false;T.busy=false;sess.set(null)}
function leave(){
  T.off?.();T.off=null;
  if(T.net&&T.code)T.net.remove(T.host?path():path('/players/'+T.net.uid)).catch(()=>{});
  const was=T.screen;drop();exitStage();T.screen='';
  if(was)HOOK.party?.();
}
function render(){
  const v=view(),reg=meta().region;
  if(waiting(reg))return void HOOK.loadAdmin().then(()=>{if(T.room)render()}).catch(()=>toast('Could not load the states map. Check your connection.',2600));
  if(v.phase==='lobby'){if(T.screen==='change')return;exitStage();lobby()}
  else if(v.phase==='results'){exitStage();results()}
  else if(v.phase==='play'||v.phase==='reveal'){enterRound();update()}
}
const summary=()=>{const m=meta();return `${modeName(m.mode,m.region)} · ${RG(m.region)?.name||''} · ${m.mode==='race'?m.minutes+' minutes':m.rounds+' rounds'}`};
function lobby(){
  const list=roster();
  if(T.screen!=='lobby'){
    show('lobby','Room '+esc(T.code),`<div class="pcard tg-lobby"><div class="tg-share"><div><span class="it">Room code</span><b class="tg-code">${esc(T.code)}</b><button class="btn" id="tgCopy">Copy join link</button></div><div class="tg-qr" id="tgQR" aria-label="QR code that opens the join page"></div></div><p class="tg-sum" id="tgSum"></p></div><div class="pcard"><h3 id="tgCount"></h3><div id="tgList"></div><p class="tg-err" id="tgErr" role="alert"></p><div class="ract">${T.host?'<button class="btn pri" id="tgStart">Start game</button><button class="btn" id="tgChange">Change game</button>':'<p class="rec">Waiting for the host to start.</p>'}<button class="btn" id="tgLeave">Leave</button></div>${T.host?'<p class="tg-sum">Keep this screen open while you play. The game runs on your device.</p>':''}</div>`);
    $('#tgCopy').onclick=()=>copy(joinURL());$('#tgLeave').onclick=$('#tgBack').onclick=e=>sure(e.currentTarget,leave);
    if(T.host){$('#tgStart').onclick=start;$('#tgChange').onclick=changeGame}
    (window.qrcode?Promise.resolve():loadJS('js/vendor/qrcode.js')).then(()=>{const box=$('#tgQR');if(!box)return;const c=qrcode(0,'M');c.addData(joinURL());c.make();box.innerHTML=c.createSvgTag({cellSize:4,margin:2,scalable:true})}).catch(()=>{});
  }
  $('#tgSum').textContent=summary();$('#tgCount').textContent=`${list.length} ${list.length===1?'player':'players'}`;
  $('#tgList').innerHTML=list.map(p=>`<div class="tg-row"><i style="background:${colorOf(p.id)}">${esc(p.name[0].toUpperCase())}</i><b>${esc(p.name)}</b><small>${p.id===meta().host?'host':p.id===T.net.uid?'you':''}</small></div>`).join('');
}
function changeGame(){
  const m=meta();
  show('change','Change game',`<div class="pcard">${sel('tgMode','Game',Object.entries(MODES_T),m.mode)}${sel('tgReg','Map',regionList(),m.region)}<div id="tgR">${sel('tgRounds','Rounds',[[5,'5 rounds'],[10,'10 rounds'],[20,'20 rounds']],m.rounds)}</div><div id="tgT">${sel('tgMin','Time limit',[[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes']],m.minutes)}<label class="tg-check"><input type="checkbox" id="tgMaps" ${m.maps?'checked':''}> Show rival maps filling in</label></div><div class="ract"><button class="btn pri" id="tgSave">Save</button></div></div>`);
  $('#tgBack').onclick=()=>{T.screen='';render()};
  gameForm();
  $('#tgSave').onclick=()=>{const cfg={mode:$('#tgMode').value,region:$('#tgReg').value,rounds:+$('#tgRounds').value,minutes:+$('#tgMin').value,maps:$('#tgMaps').checked?1:0};store.set('tgcfg',{...cfg});T.screen='';T.net.set(path('/meta'),{host:T.net.uid,created:meta().created,...cfg}).catch(e=>toast(explain(e),2600));render()};
}
function results(){
  const v=view(),m=meta(),list=ranked(),top=list[0]?.score,race=m.mode==='race',key=v.key+'|'+list.map(p=>p.id+p.score).join();
  if(T.screen==='results'&&T.resKey===key)return;T.resKey=key;
  const winners=list.filter(p=>p.score===top);
  const title=winners.length>1?'A tie':winners[0]?.id===T.net.uid?'You win':esc(winners[0]?.name||'')+' wins';
  show('results',title,`<div class="pcard"><p class="tg-sum">${esc(summary())}</p><div class="tg-results">${list.map(p=>`<div class="tg-res${p.id===T.net.uid?' me':''}" data-p="${esc(p.id)}">${globeSVG(m.region)}<div><b>${list.filter(o=>o.score>p.score).length+1}. ${esc(p.name)}</b><span>${race?`${p.score} of ${v.total}`:`${p.score} points, ${foundOf(p.id).length} right`}</span></div></div>`).join('')}</div><div class="ract">${T.host?'<button class="btn pri" id="tgAgain">Play again</button>':'<p class="rec">The host can start another game.</p>'}<button class="btn" id="tgLeave">Leave</button></div></div>`);
  $('#tgBack').onclick=$('#tgLeave').onclick=e=>sure(e.currentTarget,leave);
  if(T.host)$('#tgAgain').onclick=()=>T.net.set(path('/view'),{phase:'lobby',g:view().g||0}).catch(e=>toast(explain(e),2600));
  scr.querySelectorAll('.tg-res').forEach(el=>{const id=el.dataset.p,ids=foundOf(id);paintGlobe(el,ids,ids.length/Math.max(1,race?v.total:v.n),colorOf(id))});
}

/* ================= host: run the game ================= */
const itemsKey=()=>'tgitems:'+T.code;
async function start(){
  const list=roster();if(list.length<2)return err('Wait for at least one friend to join.');
  busy('#tgStart','Starting…');
  try{
    if(waiting(meta().region))await HOOK.loadAdmin();
    const m=meta(),g=(view().g||0)+1,pool=poolFor(m.mode,m.region);
    for(const p of ['/answers','/found'])await T.net.remove(path(p));
    const now=T.net.now();
    if(m.mode==='race')await T.net.set(path('/view'),{phase:'play',g,key:`g${g}`,start:now+LEAD,end:now+LEAD+m.minutes*60000,total:pool.length});
    else{const items=pool.slice().sort(()=>Math.random()-.5);for(let i=items.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[items[i],items[j]]=[items[j],items[i]]}
      const picked=items.slice(0,m.rounds);store.set(itemsKey(),picked);
      await T.net.set(path('/view'),{phase:'play',g,key:`g${g}r0`,i:0,n:picked.length,id:picked[0],start:now+LEAD,end:now+LEAD+ROUND})}
  }catch(e){busy('#tgStart','Start game',false);err(explain(e))}
}
function hostStep(){
  const v=view(),m=meta(),now=T.net.now(),list=roster();let next=null;
  if(waiting(m.region))return;
  if(m.mode==='race'){
    if(v.phase==='play'&&(now>v.end+600||list.some(p=>foundOf(p.id).length>=v.total)))next={...v,phase:'results'};
  }else if(v.phase==='play'){
    const a=T.room.answers?.[v.key]||{};
    if(now>v.end+700||(now>v.start&&list.every(p=>a[p.id]))){
      const scores={...v.scores},hits={...v.hits},res={};
      for(const p of list){const r=a[p.id],got=dec(r?.id),ok=!!r&&got===v.id,left=ok?Math.max(0,Math.min(1,(v.end-(r.t||v.end))/(v.end-v.start))):0,gain=ok?100+Math.round(50*left):0;
        scores[p.id]=(scores[p.id]||0)+gain;if(ok)hits[p.id]={...hits[p.id],[v.id]:true};res[p.id]={id:got,ok,gain}}
      next={...v,phase:'reveal',until:now+REVEAL,scores,hits,res}}
  }else if(v.phase==='reveal'&&now>v.until){
    const items=store.get(itemsKey(),[]),i=v.i+1;
    if(i>=v.n||!items[i])next={...v,phase:'results'};
    else next={phase:'play',g:v.g,key:`g${v.g}r${i}`,i,n:v.n,id:items[i],start:now+800,end:now+800+ROUND,scores:v.scores||{},hits:v.hits||{}};
  }
  if(!next)return;T.busy=true;
  T.net.set(path('/view'),next).catch(e=>console.warn('Together:',e?.message||e)).finally(()=>{T.busy=false});
}
function beat(){if(!T.room)return;if(Date.now()-(T.kept||0)>3e4){T.kept=Date.now();const s=sess.get();if(s)sess.set(s)}if(T.host&&!T.busy)hostStep();if(T.stageKey)tick()}

/* ================= the live screen ================= */
const layer=document.createElement('div');layer.id='tg';stage.appendChild(layer);
{const base=HOOK.mapTop;HOOK.mapTop=()=>{if(!stage.classList.contains('tg'))return base?.()??null;const c=$('#tgCard'),r=$('#tgRivals');if(!c)return 120;
  return Math.round((isMob()&&!shortLand()&&r?.children.length?r:c).getBoundingClientRect().bottom+8)}}
function exitStage(){
  if(!T.stageKey)return;T.stageKey='';T.zoom='';
  stage.classList.remove('tg','tg-race');layer.innerHTML='';
  T.internal=true;goMenu();T.internal=false;T.screen='';
}
function enterRound(){
  const v=view(),m=meta(),key=T.code+'g'+v.g;
  if(T.stageKey!==key){
    T.internal=true;stopGame();closePanel();T.internal=false;
    T.stageKey=key;T.screen='';T.streak=0;T.round='';MODE='game';enterStage();document.activeElement?.blur?.();
    for(const s of ['#xbar','#dice','#tlist','#prompt'])$(s).style.display='none';
    const race=m.mode==='race',pool=poolFor(m.mode,m.region),mine=new Set(race?foundOf(T.net.uid):[]);
    G={type:race?'type':'tg',mode:'together',reg:m.region,pool,items:pool.slice(),idx:0,tries:0,res:{},done:mine,found:mine,t0:Date.now(),click:null,combo:0,pts:0,cls:'together',cleanup:()=>{}};
    G.paint=()=>{G.ready=true;paint()};if(!race)G.click=pick;
    stage.classList.add('tg');stage.classList.toggle('tg-race',race);
    const noun=isAdm(m.region)?'state':'country';
    const input=race?`<input type="text" id="tgType" placeholder="Type a ${noun}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Type a ${noun}">`:'';
    const mob=isMob()&&!shortLand(),leaveBtn='<button class="btn tg-leave" id="tgOut">Leave</button>';
    layer.innerHTML=`<div class="tg-brand">Terra <em>Atlas</em></div><div id="tgCard" class="tg-card"><div class="tg-ring" id="tgRing"><b></b></div><div class="tg-mid"><div class="tg-ask" id="tgAsk"></div><div id="tgQ">${mob?'':input}</div><div class="tg-streak" id="tgStreak"></div></div><div class="tg-score"><b id="tgNum">0</b><small id="tgOf"></small></div>${mob?leaveBtn:''}</div>${mob?'':leaveBtn}<div id="tgRivals" class="tg-rivals"></div><div class="tg-gap" id="tgGap"></div><div class="tg-stall" id="tgStall" role="status"></div>${mob&&race?`<div class="tg-typebar">${input}</div>`:''}<div class="tg-zoom" id="tgZoom" hidden></div>`;
    $('#tgOut').onclick=e=>sure(e.currentTarget,leave);
    const t=$('#tgType');
    if(t){const names=new Map();for(const id of pool){const i=INFO[id];for(const a of [i.name,i.off,...(ALIAS[id]||[]),...(i.alt||[]).filter(a=>a.length>2)].filter(Boolean)){const k=norm(a);if(k&&!names.has(k))names.set(k,id)}}
      let wait=0;const take=()=>find(names.get(norm(t.value)));
      t.oninput=()=>{clearTimeout(wait);const k=norm(t.value),id=names.get(k);if(id&&mayGrow(names,k,G.found))wait=setTimeout(()=>{if(norm(t.value)===k)take()},900);else take()};
      t.onkeydown=e=>{if(e.key==='Enter')take()};T.take=take}
    update();
    setRegionView(m.region,true);
  }
}
function paint(){
  if(!G?.ready)return;const v=view();gW.selectAll('.tgpick').classed('tgpick',false);
  if(meta().mode==='race'){for(const id of G.found)setCls(id,'found');applyLayerMode();return}
  for(const id of G.pool)setCls(id,'');
  for(const id of foundOf(T.net.uid))setCls(id,'ok1');
  const a=dec(T.room?.answers?.[v.key]?.[T.net.uid]?.id)||(T.picked?.key===v.key?T.picked.id:'');
  if(v.phase==='reveal'){const r=v.res?.[T.net.uid];if(r&&!r.ok){if(r.id)setCls(r.id,'fail');setCls(v.id,'blink')}}
  else if(a)setCls(a,'focus tgpick');
}
/* phones show only part of the region: bring a country into view when it is off screen */
function reveal(id){const f=FBY[id];if(!f?.lp||!G?.ready)return;const z=d3.zoomTransform(svg.node()),[x,y]=z.apply(f.lp),top=HOOK.mapTop?.()??120,vv=window.visualViewport,bottom=(vv?vv.height+vv.offsetTop:innerHeight)-80;
  if(x<24||x>innerWidth-24||y<top+12||y>bottom)svg.transition().duration(RMD*600).call(zoom.transform,d3.zoomIdentity.translate(innerWidth/2-z.k*f.lp[0],(top+bottom)/2-z.k*f.lp[1]).scale(z.k))}
function pick(id){
  const v=view();if(!G?.ready||v.phase!=='play'||T.net.now()<v.start||T.net.now()>v.end||!G?.pool.includes(id))return;
  if(T.room.answers?.[v.key]?.[T.net.uid]||T.picked?.key===v.key)return;
  T.picked={key:v.key,id};tone(620,.08);paint();update();
  T.net.set(path(`/answers/${v.key}/${T.net.uid}`),{id:enc(id),t:T.net.TIME}).catch(e=>{T.picked=null;toast(explain(e),2400);paint();update()});
}
function find(id){
  const v=view(),t=$('#tgType');if(!id||!G?.ready||G.found.has(id)||v.phase!=='play'||T.net.now()<v.start||T.net.now()>v.end)return;
  G.found.add(id);t.value='';setCls(id,'found');popLabel(id);sOk();
  const lab=gLab.select(`.lc text[data-id="${id}"]`).node();if(lab)lab.style.visibility='visible';
  const f=FBY[id];if(f){const[x,y]=f.lp;gFx.append('circle').attr('cx',x).attr('cy',y).attr('r',4/K).style('stroke','#ff7a59').style('stroke-width',3/K).transition().duration(700).attr('r',34/K).style('opacity',0).remove()}
  const now=Date.now();T.streak=now-T.lastFind<12000?T.streak+1:1;T.lastFind=now;
  T.net.set(path(`/found/${v.key}/${T.net.uid}/${enc(id)}`),T.net.TIME).catch(e=>console.warn('Together:',e?.message||e));
  reveal(id);update();
}
function update(){
  const v=view(),m=meta();if(!T.stageKey||!$('#tgCard'))return;
  const race=m.mode==='race',me=T.net.uid,list=ranked(),mine=list.find(p=>p.id===me);
  const round=v.key+v.phase;
  if(T.round!==round){
    T.round=round;const i=INFO[v.id];
    if(race){$('#tgAsk').textContent=isAdm(m.region)?'Name all 50 states':`Name every country in ${RG(m.region).name}`}
    else{
      if(v.phase==='play'){T.zoom&&closeZoom();
        $('#tgAsk').textContent=m.mode==='flag'?'Which country flies this flag?':m.mode==='cappin'?`Click the ${isAdm(m.region)?'state':'country'} whose capital is`:'Click on';
        $('#tgQ').innerHTML=m.mode==='flag'?flagImg(i.c2,'tg-bigflag'):`<div class="tg-big">${esc(m.mode==='cappin'?i.cap[0]:i.name)}${m.mode==='pin'?flagImg(i.c2,'tg-flag'):''}</div>`;
      }else{const r=v.res?.[me];
        $('#tgAsk').textContent=r?.ok?`Right, +${r.gain}`:r?.id?`That was ${INFO[r.id]?.name||'somewhere else'}. It was`:'Time ran out. It was';
        $('#tgQ').innerHTML=`<div class="tg-big">${esc(i.name)}${flagImg(i.c2,'tg-flag')}</div>`;
        T.streak=r?.ok?T.streak+1:0;r?.ok?sOk():sBad();if(!r?.ok&&G.ready)ringAt(v.id);reveal(v.id)}
    }
    paint();
  }
  if(!race&&v.phase==='play'&&(T.room.answers?.[v.key]?.[me]||T.picked?.key===v.key))$('#tgAsk').textContent='Locked in. Waiting for the others';
  $('#tgNum').textContent=mine?.score||0;$('#tgOf').textContent=race?`of ${v.total}`:`round ${v.i+1} of ${v.n}`;
  $('#tgStreak').innerHTML=`<span>Streak x${T.streak}</span>${Array.from({length:8},(_,k)=>`<i${k<T.streak?' class="on"':''}></i>`).join('')}`;
  if(T.seen!==$('#tgCard')){T.seen=$('#tgCard');T.ro?.disconnect();T.ro=new ResizeObserver(()=>{const c=$('#tgCard');if(c)layer.style.setProperty('--rtop',c.offsetTop+c.offsetHeight+6+'px')});T.ro.observe(T.seen)}
  rivals(list);
  const k=list.findIndex(p=>p.id===me),up=list[k-1],down=list[k+1],gap=[];
  if(up)gap.push(up.score===mine.score?`Level with ${up.name}`:`${up.score-mine.score} behind ${up.name}`);
  if(down)gap.push(down.score===mine.score?`level with ${down.name}`:`${mine.score-down.score} ahead of ${down.name}`);
  const g=gap.join(', ');$('#tgGap').textContent=g.charAt(0).toUpperCase()+g.slice(1);
}
function rivals(list){
  const box=$('#tgRivals'),m=meta(),v=view(),others=list.filter(p=>p.id!==T.net.uid),total=Math.max(1,m.mode==='race'?v.total:v.n*150);
  const ids=others.map(p=>p.id).sort().join();
  if(box.dataset.ids!==ids){box.dataset.ids=ids;box.dataset.n=others.length>5?'many':others.length>3?'some':'few';
    box.innerHTML=others.map(p=>`<button class="tg-rival" data-p="${esc(p.id)}">${globeSVG(m.region,true)}<span class="tg-tag"></span><span class="tg-lead">Leading</span></button>`).join('');
    box.querySelectorAll('.tg-rival').forEach(b=>b.onclick=()=>openZoom(b.dataset.p))}
  const hide=m.mode==='race'&&!m.maps;
  for(const p of others){const el=box.querySelector(`[data-p="${CSS.escape(p.id)}"]`);if(!el)continue;
    el.style.order=list.indexOf(p);
    paintGlobe(el,hide?[]:foundOf(p.id),p.score/total,colorOf(p.id),`${p.name} ${p.score}`);
    el.querySelector('.tg-tag').innerHTML=`<em>${esc(p.name)}</em> <b>${p.score}</b>`;el.setAttribute('aria-label',`${p.name}, ${p.score}. Show larger`);
    el.classList.toggle('lead',p===list[0]&&p.score>(list[1]?.score??0));
    el.classList.toggle('done',m.mode!=='race'&&v.phase==='play'&&!!T.room.answers?.[v.key]?.[p.id])}
  if(T.zoom)paintZoom();
}
function openZoom(id){T.zoom=id;const z=$('#tgZoom');z.hidden=false;z.innerHTML=`<div class="tg-zbox">${globeSVG(meta().region)}<b></b><button class="btn" id="tgZClose">Close</button></div>`;
  z.onclick=e=>{if(e.target===z||e.target.id==='tgZClose')closeZoom()};paintZoom()}
function closeZoom(){T.zoom='';const z=$('#tgZoom');if(z){z.hidden=true;z.innerHTML=''}}
function paintZoom(){const z=$('#tgZoom .tg-zbox'),p=ranked().find(p=>p.id===T.zoom);if(!z||!p)return closeZoom();
  const m=meta(),v=view();paintGlobe(z,m.mode==='race'&&!m.maps?[]:foundOf(p.id),p.score/Math.max(1,m.mode==='race'?v.total:v.n*150),colorOf(p.id));
  z.querySelector('b').textContent=`${p.name}: ${p.score}${m.mode==='race'?` of ${v.total}`:' points'}`}
function tick(){
  const v=view(),ring=$('#tgRing');if(!ring||!T.net)return;
  const now=T.net.now(),race=meta().mode==='race';
  const wait=v.start-now,left=v.phase==='play'?Math.max(0,v.end-Math.max(now,v.start)):0,span=v.end-v.start;
  const text=v.phase!=='play'?'':wait>0?String(Math.ceil(wait/1000)):race?clock(left/1000):String(Math.ceil(left/1000));
  ring.firstChild.textContent=text;ring.style.setProperty('--p',(v.phase==='play'?left/span*100:0)+'%');
  /* the box stays editable: a read-only box stops the phone keyboard from opening */
  const t=$('#tgType');if(t){const ready=v.phase==='play'&&wait<=0&&left>0;if(t.dataset.ready!==String(ready)){t.dataset.ready=ready;t.placeholder=ready?`Type a ${isAdm(meta().region)?'state':'country'}`:'Get ready';if(ready){if(!isMob())t.focus();T.take?.()}}}
  const s=$('#tgStall');if(s){const late=!T.host&&(v.phase==='play'?now>v.end+4000:v.phase==='reveal'&&now>v.until+4000),msg=navigator.onLine===false?'You are offline. The game catches up when your signal is back.':late?"Waiting for the host. Their phone needs Terra Atlas open on screen.":'';if(s.textContent!==msg)s.textContent=msg}
}
/* keep the phone type box above the on-screen keyboard, and the map in the part still showing */
if(window.visualViewport){const vv=visualViewport;let was=0;const fit=()=>{const kb=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)),up=kb>120?kb:0;
  layer.style.setProperty('--kb',kb+'px');layer.style.setProperty('--vvt',Math.round(vv.offsetTop)+'px');layer.classList.toggle('kb',up>0);
  if(!T.stageKey)was=0;else if(G?.ready&&up!==was){svg.call(zoom.translateBy,0,(was-up)/2/d3.zoomTransform(svg.node()).k);was=up}};
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
/* turning the phone rebuilds the screen so the type box moves with it; the keyboard only changes the height, so it is ignored */
{let mob=isMob()&&!shortLand(),wide=innerWidth;addEventListener('resize',()=>{if(innerWidth===wide)return;wide=innerWidth;const m=isMob()&&!shortLand();if(m===mob)return;mob=m;if(T.stageKey&&T.room){const keep=T.stageKey;T.stageKey='';T.round='';enterRound();T.stageKey=keep;update()}})}

/* ================= entry points and ways out ================= */
{const base=HOOK.leave;HOOK.leave=(...a)=>{base?.(...a);if(!T.internal&&T.stageKey){const code=T.code,host=T.host,net=T.net;T.off?.();T.off=null;T.stageKey='';stage.classList.remove('tg','tg-race');layer.innerHTML='';if(net&&code)net.remove(host?path():path('/players/'+net.uid)).catch(()=>{});drop()}}}
$('#tgHost').onclick=()=>{tone(620,.07);hostScreen()};
$('#tgJoin').onclick=()=>{tone(620,.07);joinScreen()};
/* opening a join link, or reloading during a game */
{const base=HOOK.boot;HOOK.boot=()=>{base?.();const q=new URLSearchParams(location.search),code=(q.get('room')||'').toUpperCase(),s=sess.get();
  if(q.has('room')){q.delete('room');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}
  const party=q.has('party');if(party){q.delete('party');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}
  if(!code&&!s){if(party)setTimeout(()=>HOOK.party?.(),900);return}
  setTimeout(async()=>{$('#title').classList.remove('go');showScr('sParty');
    if(s&&(!code||code===s.code)){show('join','Rejoining…','<div class="pcard"><p class="rec">Getting you back into your room.</p></div>');
      try{T.net=await connect();if(s.host){T.code=s.code;T.name=s.name;T.host=true;listen()}else await join(s.code,s.name)}catch(e){sess.set(null);joinScreen(s.code,/permission.?denied/i.test(String(e?.code||e?.message))?'That game has ended.':explain(e))}}
    else joinScreen(code)},900)}}
HOOK.together={state:()=>T,start,leave,
  /* the US States screen opens hosting with the states map already chosen */
  host:cfg=>{store.set('tgcfg',{mode:'pin',rounds:10,minutes:5,maps:1,...store.get('tgcfg',{}),...cfg});hostScreen()}};
})();
