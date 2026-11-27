/* ---------- v7.1: five category bubbles on the hub, each opens its own simple screen ---------- */
const CATV={k:null,step:'modes',m:null};
function hubCats(){const hs=$('#hstage');const mob=isMob();const st=HOOK.homeStats?.()||{};
  const tr=tried();const fresh=c=>c.m.some(k=>!tr.has(k));
  const bub=(c,x,y,i)=>`<button class="cbub" data-cat="${c.k}" style="--c:${c.c};${x!=null?`left:${x}px;top:${y}px;`:''}--d:${i*90}ms;--b:${-(i*1.3)}s"><span class="cbc"><svg viewBox="0 0 24 24">${c.ic}</svg>${c.k==='chal'&&st.dailyOpen?'<i class="cdot3"></i>':''}</span><b>${c.t}</b><small>${c.m.length} games${fresh(c)?' · new to try':''}</small></button>`;
  if(mob)return CATS.map((c,i)=>bub(c,null,null,i)).join('');
  const g=gLayout('sHub'),R=g.r+Math.min(150,innerWidth*.11);const ang={map:-150,flags:150,chal:-30,earth:30,learn:90};
  return CATS.map((c,i)=>{const a=ang[c.k]*Math.PI/180;let x=g.cx+Math.cos(a)*R*(c.k==='learn'?.0:1.25),y=g.cy+Math.sin(a)*R*(c.k==='learn'?1.02:.72);
    x=Math.max(100,Math.min(innerWidth-100,x));y=Math.max(150,Math.min(innerHeight-100,y));return bub(c,Math.round(x),Math.round(y),i)}).join('')}
/* category screen */
{const scr=document.createElement('div');scr.className='scr';scr.id='sCatX';scr.innerHTML=`<div class="shead"><button class="ib back" id="cxBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><div class="lbl2" id="cxSub"></div><h2 id="cxT"></h2></div></div><div id="cxBody"></div>`;document.querySelector('#menu').appendChild(scr)}
function openCat(k){CATV.k=k;CATV.step='modes';CATV.m=null;drawCat();randomSpin();showScr('sCatX')}
function drawCat(){const C=CATS.find(c=>c.k===CATV.k);if(!C)return;const s=$('#sCatX');s.style.setProperty('--c',C.c);s.dataset.step=CATV.step;
  if(CATV.step==='modes'){$('#cxSub').textContent=C.s;$('#cxT').textContent=C.t;const tr=tried();
    $('#cxBody').innerHTML=`<div class="mcards">${C.m.map((k,n)=>{const m=MODES.find(x=>x.k===k),bs=bestOf(k);const dis=k==='weak'&&weakList(MREG).length<3&&weakList('world').length<3;
      return `<button class="mcard ${dis?'dis':''}" data-m="${k}" style="--d:${n*45}ms"><span class="mci"><svg viewBox="0 0 24 24">${m.ic}</svg></span><span class="mct"><b>${esc(m.t)}${tr.has(k)?'':'<i class="newtag">New</i>'}</b><span>${esc(dis?'Unlocks after you miss a few in games.':m.d)}</span></span><span class="mcr">${k==='daily'?(HOOK.dailyBadge?.()||''):bs?`<em>${esc(bs)}</em>`:''}<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></span></button>`}).join('')}</div>`;return}
  const M=MODES.find(x=>x.k===CATV.m);$('#cxSub').textContent=M.t;$('#cxT').textContent='Where to?';
  const card=([k,R],n)=>`<button class="rcard2" data-r="${k}" style="--d:${n*25}ms">${thumb(k)}<b>${esc(R.short&&innerWidth<600?R.short:R.name)}</b><small>${quizList(k).length}</small></button>`;
  $('#cxBody').innerHTML=`<p class="cxhint">Pick a region, or click a continent on the globe.</p><div class="rgrid2">${Object.entries(REGIONS).map(card).join('')}</div>${M.adm?`<h3 class="cxh">States &amp; provinces</h3><div class="rgrid2">${Object.entries(ADMREG).map(card).join('')}</div>`:''}`}
$('#cxBack').onclick=()=>{tone(440,.05);if(CATV.step==='region'){CATV.step='modes';gHi=new Set();drawCat();return}CATV.k=null;drawHub();showScr('sHub',true)};
$('#cxBody').addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(r)return catRegion(r.dataset.r);const b=e.target.closest('[data-m]');if(!b||b.classList.contains('dis'))return;const k=b.dataset.m;markTried(k);tone(520,.08);tone(780,.12,'sine',.04,.06);
  const M=MODES.find(x=>x.k===k);if(k==='roulette')return HOOK.roulette?.(MREG);if(k==='history')return HOOK.history?.();if(k==='packs')return HOOK.packs?.();if(k==='lessons')return HOOK.lessons?.();
  if(M.world)return diveThen('world',()=>startGame(k,'world'));CATV.step='region';CATV.m=k;randomSpin();drawCat();$('#sCatX').scrollTop=0});
$('#cxBody').addEventListener('pointerover',e=>{const r=e.target.closest('[data-r]');if(r&&r.dataset.r!==HUB.hov){HUB.hov=r.dataset.r;spinTo(r.dataset.r)}});
function catRegion(r){tone(620,.07);const m=CATV.m;MREG=r;store.set('reg',r);CATV.step='modes';diveThen(r,()=>{launch(m,r);drawCat()})}
HOOK.catPick=c=>{if(CATV.step==='region'&&$('#menu').dataset.s==='sCatX')catRegion(c)};
