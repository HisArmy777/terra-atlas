/* results */
function finish(){
  if(!G)return;clearInterval(G.iv);const g=G;g.cleanup?.();resetZoom(900);
  const ids=g.items,n=ids.length,secs=(Date.now()-g.t0)/1000;
  let pct,label,big;
  let score;
  if(g.custom){({pct,big,label,score}=g.custom(secs))}
  else if(g.type==='type'){const f=g.found.size;pct=Math.round(f/n*100);big=f;label=`${f} of ${n} named`;score=f}
  else if(g.variant==='speed'){const ok=ids.filter(id=>g.res[id]===1).length;pct=Math.round(ok/n*100);score=Math.round(secs+(g.pen||0));big=clock(score);label=`${n} found · ${g.pen||0}s penalties`}
  else if(g.variant==='survival'){const ok=g.idx;pct=Math.round(ok/n*100);score=g.pts;big=ok;label=`${ok} places · ${g.pts} points`}
  else{const ok=ids.filter(id=>g.res[id]===1).length;pct=Math.round(ok/n*100);big=pct+'%';label=`${ok} of ${n} on the first try`;score=pct}
  const lower=g.variant==='speed';
  const key=g.mode+'|'+g.reg,best=store.get('best',{}),prev=best[key];let nb=false;
  if(!g.practice){const s=score;if(!prev||(lower?s<prev.s:s>prev.s)||(s===prev.s&&secs<prev.t)){best[key]={s,n,t:Math.round(secs)};store.set('best',best);nb=true}}
  const newB=HOOK.finished?.(g,{pct,score,secs,n})||[];
  const done=g.variant==='survival'?ids.slice(0,g.idx):ids;
  const missed=g.noMissList?[]:done.filter(id=>g.type==='type'?!g.found.has(id):g.res[id]!==1).sort((a,b)=>INFO[a].name.localeCompare(INFO[b].name));
  const title=pct===100?'Flawless':pct>=90?'Superb':pct>=70?'Strong run':pct>=40?'Getting there':'Every map starts blank';
  $('#rcard').innerHTML=`<svg class="ring" viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" stroke="rgba(31,42,68,.14)"/><circle class="fg" cx="75" cy="75" r="62" stroke-dasharray="${2*Math.PI*62}" stroke-dashoffset="${2*Math.PI*62}"/><text x="75" y="87">${big}</text></svg>
  <h2>${title}</h2><div style="color:var(--mute)">${esc(modeIn(g.mode,g.reg)||MODES.find(m=>m.k===g.mode)?.t||'')} · ${esc(RG(g.reg).name)}${g.practice?' · practice':''}</div>
  <div class="rstats"><div><b>${label.split(' ')[0]}</b>${esc(label.split(' ').slice(1).join(' '))}</div><div><b>${clock(secs)}</b>time</div>${!g.practice&&(prev||nb)?`<div><b>${nb?clock(secs):clock(prev.t)}</b>${nb?'your new best run':'time on your best run'}</div>`:''}${!g.practice&&prev?`<div><b>${bestLabel(g.mode,prev)}</b>previous best</div>`:''}${g.bestCombo>=3?`<div><b>×${g.bestCombo}</b>best streak</div>`:''}</div>${g.extraHTML||''}
  ${nb&&!g.practice?'<div style="color:var(--ok);font-weight:800;margin-bottom:8px">New personal best</div>':''}
  ${g.beat!=null?`<div class="beat">${(lower?score<g.beat:score>g.beat)?'You beat your friend':score===g.beat?'Dead heat with your friend':'Your friend wins this one'}: you ${bestLabel(g.mode,{s:score,n})} vs friend ${bestLabel(g.mode,{s:g.beat,n})}</div>`:''}

  ${missed.length?`<div class="lbl2">${g.type==='type'?'Missed':'Not first try'} (${missed.length}) · tap to study</div><div class="rmiss">${missed.slice(0,80).map(id=>`<button class="tag" data-study="${id}">${flagImg(INFO[id].c2)}${esc(INFO[id].name)}</button>`).join('')}</div>`:''}
  ${g.seed&&!g.practice&&!CODEBAN.includes(g.mode)?`<div class="lbl2" style="margin-top:4px">Challenge a friend to this exact game</div><div class="ccode" style="margin-bottom:14px"><code id="cc">${g.mode}.${g.reg.toLowerCase()}.${g.seed.toString(36)}.${score}</code><button class="btn" id="cCopy">Copy</button></div>`:''}
  <div class="ract"><button class="btn pri" id="rAgain">Play again</button>${missed.length&&HOOK.replay&&missed.some(id=>FBY[id])?'<button class="btn" id="rReplay">Replay mistakes</button>':''}${missed.length?'<button class="btn" id="rMiss">Practice these</button>':''}<button class="btn" id="rEx">Explore region</button><button class="btn" id="rProg">Progress</button><button class="btn" id="rMenu">Menu</button></div>`;
  $('#res').classList.add('on');sEnd();HOOK.recap?.(g);
  requestAnimationFrame(()=>setTimeout(()=>$('#rcard .fg').style.strokeDashoffset=2*Math.PI*62*(1-pct/100),60));
  $('#rAgain').onclick=()=>startGame(g.mode==='weak'?'weak':g.mode,g.reg,g.practice?g.pool:null);
  const rr=$('#rReplay');if(rr)rr.onclick=()=>HOOK.replay(missed,g.reg);
  const rm=$('#rMiss');if(rm)rm.onclick=()=>startGame(['type','speed','survival','daily','weak','border','outline','nature','city','fbuild'].includes(g.mode)?'pin':g.type,isAdm(g.reg)||REGIONS[g.reg]?g.reg:'world',missed.filter(id=>INFO[id]));
  $('#rEx').onclick=()=>{$('#res').classList.remove('on');startExplore(g.reg)};
  $('#rcard').querySelector('#rProg')?.addEventListener('click',()=>{$('#res').classList.remove('on');goMenu();HOOK.progress?.()});
  $('#rMenu').onclick=goMenu;
  const cb=$('#cCopy');if(cb)cb.onclick=()=>{const t=$('#cc').textContent;try{navigator.clipboard.writeText(t).then(()=>toast('Code copied. Send it to a friend!'),()=>toast('Select the code and copy it'))}catch(e){toast('Select the code and copy it')}};
  $('#rcard').querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{$('#res').classList.remove('on');startExplore(g.reg);setTimeout(()=>selectCountry(b.dataset.study,true),500)});
  G=null;
}

