/* ---------- explore ---------- */
const LAYERS=[['learn','Learn mode'],['names','Names'],['caps','Capitals'],['cities','Cities'],['rivers','Rivers'],['phys','Landforms'],['seas','Seas'],['mast','Mastery'],['night','Day & night'],['tz','Time zones']];
Object.assign(layerOn,{learn:false,mast:false,night:false,tz:false});
$('#layers').innerHTML=LAYERS.map(([k,n])=>`<button class="chip ${layerOn[k]?'on':''} ${k==='learn'?'lrn':''}" data-l="${k}">${n}</button>`).join('');
$('#layers').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l;layerOn[k]=!layerOn[k];b.classList.toggle('on',layerOn[k]);if(k==='rivers')gRiv.style('display',null);HOOK.layer?.(k,layerOn[k]);updVis()};
let SEL=null;
function selectCountry(id,fly){
  const i=INFO[id];if(!i)return;if(i.adm)return selectAdm(id,fly);
  if(SEL)setCls(SEL,'');gW.selectAll('.sel').classed('sel',false);SEL=id;elsOf(id).classed('sel',true);
  gRiv.selectAll('.hl').classed('hl',false);
  if(fly)flyTo(id,.55,i.quiz?9:6);
  const r=rec[id],x=i.x||{};const dens=i.pop&&i.area?Math.round(i.pop/i.area):null;
  const p=$('#panel');
  p.innerHTML=`<div class="ph">${FLAGS[i.c2]?`<img class="flag" alt="Flag of ${esc(i.name)}" src="${flagURL(i.c2)}">`:''}<button class="x ib" id="px" aria-label="Close"><svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2.4"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  <h2>${esc(i.name)}</h2><div class="off">${esc(i.off||'')}${i.sov&&!i.quiz?' · territory of '+esc(i.sov):''}</div>
  <div class="tags" style="margin-top:10px">${i.reg?`<span class="tag">${esc(i.sub||i.reg)}</span>`:''}${i.ll?'<span class="tag">Landlocked</span>':''}${i.quiz?'':'<span class="tag">Not in quizzes</span>'}</div></div>
  <div class="pb">
   <div class="stats">
    ${i.cap?.length?`<div class="st w"><small>Capital</small><b>${esc(i.cap[0])}${i.cap.length>1&&!/Washington/.test(i.cap[0])?` <span style="color:var(--mute);font-weight:500">· also ${i.cap.slice(1).filter(c=>norm(c)!==norm(i.cap[0])).map(esc).join(', ')}</span>`:''}</b></div>`:''}
    <div class="st"><small>Population</small><b>${fmt(i.pop)}</b></div>
    <div class="st"><small>Area</small><b>${i.area?Math.round(i.area).toLocaleString('en-US')+' km²':'—'}</b></div>
    <div class="st"><small>People per km²</small><b>${dens??'—'}</b></div>
    <div class="st"><small>Demonym</small><b>${esc(i.dem||'—')}</b></div>
    <div class="st w"><small>Languages</small><b>${esc((i.lang||[]).join(', ')||'—')}</b></div>
    <div class="st w"><small>Currency</small><b>${esc((i.cur||[]).join(', ')||'—')}</b></div>
    ${i.gdp?`<div class="st"><small>Economy (GDP)</small><b>$${i.gdp>=1e6?(i.gdp/1e6).toFixed(2)+' trillion':i.gdp>=1e3?Math.round(i.gdp/1e3)+' billion':i.gdp+' million'}</b></div>`:''}
    ${x.hp?`<div class="st"><small>Highest point</small><b>${esc(x.hp[0])} · ${x.hp[1].toLocaleString('en-US')} m</b></div>`:i.peak&&i.peak[1]>0?`<div class="st"><small>Notable peak</small><b>${esc(i.peak[0])} · ${i.peak[1].toLocaleString('en-US')} m</b></div>`:''}
    ${x.lo?`<div class="st"><small>Lowest point</small><b>${esc(x.lo[0])} · ${x.lo[1].toLocaleString('en-US')} m</b></div>`:''}
    ${x.c?`<div class="st w"><small>Climate</small><b>${esc(x.c)}</b></div>`:''}
    ${x.h?`<div class="st"><small>Say hello</small><b>${esc(x.h[0])} <span style="color:var(--mute);font-weight:500">· ${esc(x.h[1])}</span></b></div>`:''}
    ${i.tz?`<div class="st"><small>Local time in ${esc(i.cap?.[0]||'the capital')}</small><b data-tz="${esc(i.tz)}">${esc(localTime(i.tz))}</b></div>`:''}
   </div>
   ${x.s?`<div class="sup">${esc(x.s)}</div>`:''}
   ${x.f?`<div class="sec"><h3>The flag</h3><div class="flagrow">${flagImg(i.c2)}<p>${esc(x.f)}</p></div></div>`:''}
   ${x.l?`<div class="sec"><h3>Landmarks</h3>${x.l.map(([n,d])=>`<div class="lm"><b>${esc(n)}</b><span>${esc(d)}</span></div>`).join('')}</div>`:''}
   ${i.facts?.length?`<div class="sec"><h3>Did you know</h3>${i.facts.map(f=>`<p class="fact">${esc(f)}</p>`).join('')}</div>`:''}
   ${i.rivers?.length?`<div class="sec"><h3>Rivers</h3><div class="tags">${i.rivers.map(n=>`<button class="tag" data-riv="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`:''}
   ${i.phys?.length?`<div class="sec"><h3>Landscapes</h3><div class="tags">${i.phys.map(([n,t])=>`<button class="tag" data-ph="${esc(n)}">${esc(n)} <small style="color:var(--mute)">${esc(t)}</small></button>`).join('')}</div></div>`:''}
   ${i.cities?.length?`<div class="sec"><h3>Major cities</h3>${i.cities.map(c=>`<button class="cl" data-ll="${c[1]},${c[2]}"><b>${esc(c[0])}</b><span>${fmt(c[3])}</span></button>`).join('')}</div>`:''}
   ${i.bord?.length?`<div class="sec"><h3>Neighbors</h3><div class="tags">${i.bord.filter(b=>INFO[b]).map(b=>`<button class="tag" data-go="${b}">${flagImg(INFO[b].c2)}${esc(INFO[b].name)}</button>`).join('')}</div></div>`:''}
   <div class="sec"><h3>Your record</h3><div class="rec">${r?`Answered right on the first try ${r.o} of ${r.o+r.b} times in games.`:'Not quizzed yet. Play a round to start tracking.'}</div></div>
   ${i.quiz?`<button class="btn pri" id="quizReg">Quiz me on ${esc(REGIONS[(i.tags||[])[0]]?.name||'this region')}</button>`:''}
  </div>`;
  p.classList.add('on');p.scrollTop=0;
  $('#px').onclick=closePanel;
  p.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>selectCountry(b.dataset.go,true));
  p.querySelectorAll('[data-riv]').forEach(b=>b.onclick=()=>{gRiv.selectAll('.riv').classed('hl',f=>f.properties.name===b.dataset.riv);if(!layerOn.rivers){layerOn.rivers=true;$('[data-l=rivers]').classList.add('on');updVis()}
    const fs=gRiv.selectAll('.hl').data();if(fs.length){const b2=path.bounds({type:'FeatureCollection',features:fs});const k=Math.min(12,.6/Math.max((b2[1][0]-b2[0][0])/(W>860?W-400:W),(b2[1][1]-b2[0][1])/H));const ox=W>860?(W-400)/2:W/2,oy=W<=860?H*.28:H/2;svg.transition().duration(RMD*900).call(zoom.transform,d3.zoomIdentity.translate(ox,oy).scale(Math.max(1,k)).translate(-(b2[0][0]+b2[1][0])/2,-(b2[0][1]+b2[1][1])/2))}});
  p.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{const L=LAB.phys.find(x=>x.n===b.dataset.ph);if(!L)return;layerOn.phys=true;$('[data-l=phys]').classList.add('on');const kk=Math.max(2.5,75/(Math.sqrt(L.a)*proj.scale())*1.1);flyPt([L.x,L.y],Math.min(30,kk));gLab.selectAll('.lphys text').each(function(){if(this.dataset.n===L.n){this.style.fill='#ff6a45';setTimeout(()=>this.style.fill='',2600)}})});
  p.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{layerOn.cities=true;$('[data-l=cities]').classList.add('on');flyPt(b.dataset.ll.split(',').map(Number),Math.max(10,FBY[id].lk*2.6));});
  const qb=$('#quizReg');if(qb)qb.onclick=()=>startGame('pin',(i.tags||['world'])[0]);
  HOOK.viewed?.(id);
}
function localTime(tz){try{return new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short',hour:'numeric',minute:'2-digit'}).format(new Date())}catch(e){return '—'}}
function selectAdm(id,fly){
  const i=INFO[id];if(SEL)setCls(SEL,'');gW.selectAll('.sel').classed('sel',false);SEL=id;elsOf(id).classed('sel',true);if(fly)flyTo(id,.5,12);
  const r=rec[id],p=$('#panel'),c=INFO[i.adm];
  p.innerHTML=`<div class="ph"><button class="x ib" id="px" aria-label="Close" style="top:16px;right:16px"><svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:#fff;fill:none;stroke-width:2.4"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="tags">${flagImg(c?.c2)}<span class="tag">${esc(i.sub)} of ${esc(c?.name||'')}</span></div><h2>${esc(i.name)}</h2></div>
  <div class="pb"><div class="stats"><div class="st w"><small>Capital</small><b>${esc(i.cap[0]||'—')}</b></div></div>
  <div class="sec"><h3>Your record</h3><div class="rec">${r?`Right on the first try ${r.o} of ${r.o+r.b} times.`:'Not quizzed yet.'}</div></div>
  <button class="btn pri" id="quizReg">Quiz me on ${esc(RG('adm-'+i.adm).name)}</button></div>`;
  p.classList.add('on');$('#px').onclick=closePanel;$('#quizReg').onclick=()=>startGame('pin','adm-'+i.adm);HOOK.viewed?.(id);
}
function closePanel(){$('#panel').classList.remove('on');if(SEL){elsOf(SEL).classed('sel',false);SEL=null}gRiv?.selectAll('.hl').classed('hl',false)}
// search
const q=$('#q'),sg=$('#sugg');let sIdx=0,sRes=[];
q.oninput=()=>{const n=norm(q.value);if(!n){sg.style.display='none';return}
  const out=[];for(const i of (isAdm(REG)?ADM.concat(LIST):LIST)){if(!i.name)continue;let s=0,sub='';const nn=norm(i.name);
    if(nn.startsWith(n))s=3;else if(nn.includes(n))s=2;else if((i.alt||[]).concat(ALIAS[i.id]||[]).some(a=>norm(a).startsWith(n)))s=1.5;
    else if((i.cap||[]).some(c=>norm(c).startsWith(n))){s=1.2;sub='Capital: '+i.cap[0]}
    else{const c=(i.cities||[]).find(c=>norm(c[0]).startsWith(n));if(c&&n.length>2){s=1;sub='City: '+c[0]}}
    if(s)out.push({i,s:s+(i.quiz?.1:0),sub})}
  sRes=out.sort((a,b)=>b.s-a.s).slice(0,8);sIdx=0;
  sg.innerHTML=sRes.length?sRes.map((r,k)=>`<button data-k="${k}" class="${k?'':'on'}">${flagImg(r.i.c2)}${esc(r.i.name)}<small>${esc(r.sub||r.i.sub||'')}</small></button>`).join(''):'<div style="padding:10px;color:var(--mute)">No match</div>';sg.style.display='block'};
q.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sIdx=(sIdx+(e.key==='ArrowDown'?1:-1)+sRes.length)%sRes.length;sg.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===sIdx))}else if(e.key==='Enter'&&sRes[sIdx])pickS(sIdx);else if(e.key==='Escape'){q.value='';sg.style.display='none'}};
sg.onclick=e=>{const b=e.target.closest('[data-k]');if(b)pickS(+b.dataset.k)};
function pickS(k){const r=sRes[k];sg.style.display='none';q.value='';q.blur();if(r.sub.startsWith('City: ')){const c=r.i.cities.find(c=>c[0]===r.sub.slice(6));selectCountry(r.i.id,false);layerOn.cities=true;$('[data-l=cities]').classList.add('on');flyPt([c[1],c[2]],Math.max(10,FBY[r.i.id].lk*2.6))}else selectCountry(r.i.id,true)}
$('#dice').onclick=()=>{const l=quizList(REG);selectCountry(l[Math.random()*l.length|0].id,true)};

