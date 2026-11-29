/* Name them all */
function typeGame(){
  const ids=G.items,n=ids.length,mult=+$('#optTime').value;
  G.limit=mult?Math.max(3,Math.round(n*4.6/60))*60*mult:0;G.found=new Set();G.done=G.found;
  const map=new Map();for(const id of ids){const i=INFO[id];for(const a of [i.name,i.off,...(ALIAS[id]||[]),...(i.alt||[]).filter(a=>a.length>2)]){const k=norm(a);if(k&&!map.has(k))map.set(k,id)}}
  G.paint=()=>{for(const id of G.found)setCls(id,'found');applyLayerMode()};
  const groups={};for(const id of ids){const i=INFO[id];const g=G.reg==='world'?(i.reg==='Americas'?(i.sub==='South America'?'South America':'North America'):i.reg):(i.sub||i.reg);(groups[g]||(groups[g]=[])).push(id)}
  const order=Object.keys(groups).sort();
  const drawList=(miss)=>{$('#tlist').innerHTML=order.map(g=>{const gs=groups[g].slice().sort((a,b)=>INFO[a].name.localeCompare(INFO[b].name));const f=gs.filter(x=>G.found.has(x)).length;
    return `<h4>${esc(g)}<span>${f}/${gs.length}</span></h4><div class="sl">${gs.filter(x=>G.found.has(x)||miss).map(x=>`<div class="s ${G.found.has(x)?'f':'m'}">${esc(INFO[x].name)}</div>`).join('')}${miss?'':Array(gs.length-f).fill('<div class="s"></div>').join('')}</div>`}).join('')};
  $('#tlist').style.display='block';drawList();
  const p=$('#prompt');
  p.innerHTML=`<div class="p-ask">${G.reg==='adm-USA'?'Type all 50 states':`Type ${isAdm(G.reg)?'names':'countries'} in ${esc(RG(G.reg).name)}`}. Correct answers lock in by themselves.</div><div class="ans"><input id="tin" placeholder="Start typing…" autocomplete="off" spellcheck="false"><button class="btn" id="gup">Give up</button></div><div class="p-row" style="margin-top:8px"><span><b id="tcnt">0</b> / ${n}</span><span id="ttime"><b>${G.limit?clock(G.limit):'0:00'}</b> ${G.limit?'left':''}</span></div><div class="bar"><i id="tbar"></i></div>`;
  const tin=$('#tin');setTimeout(()=>tin.focus(),900);
  let wait=0;tin.oninput=e=>{clearTimeout(wait);const k=norm(tin.value),id=map.get(k);if(id&&!G.found.has(id)){if(e&&mayGrow(map,k,G.found)){const g=G;wait=setTimeout(()=>{if(G===g&&norm(tin.value)===k)tin.oninput()},900);return}G.found.add(id);bumpRec(id,true);G.res[id]=1;setCls(id,'found');popLabel(id);const t=gLab.select(`.lc text[data-id="${id}"]`).node();if(t)t.style.visibility='visible';sOk();tin.value='';$('#tcnt').textContent=G.found.size;$('#tbar').style.width=G.found.size/n*100+'%';drawList();
    const f=FBY[id];if(f){const[x,y]=f.lp;gFx.append('circle').attr('cx',x).attr('cy',y).attr('r',4/K).style('stroke','#7fd8a6').style('stroke-width',3/K).transition().duration(700).attr('r',34/K).style('opacity',0).remove()}
    if(G.found.size===n)end(false)}};
  const end=(gave)=>{if(G.over)return;G.over=true;tin.disabled=true;for(const id of ids)if(!G.found.has(id)){G.res[id]=0;bumpRec(id,false);setCls(id,'missed')}drawList(true);
    gLab.selectAll('.lc text').each(function(){if(ids.includes(this.dataset.id))this.style.visibility='visible'});
    setTimeout(()=>finish(),gave?1600:900)};
  $('#gup').onclick=()=>end(true);
  G.tick=()=>{const el=(Date.now()-G.t0)/1000;$('#ttime').innerHTML=G.limit?`<b>${clock(G.limit-el)}</b> left`:`<b>${clock(el)}</b>`;if(G.limit&&el>=G.limit)end(false)};
  G.cleanup=()=>{};
}

