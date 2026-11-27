/* Capital quiz */
function capGame(){
  G.paint=paintDone;G.items=G.items.filter(id=>INFO[id].cap?.length);
  const p=$('#prompt');
  G.show=()=>{const i=cur();setCls(i.id,'focus');flyTo(i.id,.22,Math.max(1.5,Math.min(10,FBY[i.id].lk*.8)));
    const pool=quizList(G.reg).filter(x=>x.id!==i.id&&x.cap?.length);const near=pool.filter(x=>x.sub===i.sub);const dis=(window.smartDistractors?smartDistractors(i,pool,3):shuffle(near.length>=3?near:pool).slice(0,3)).map(x=>x.cap[0]);
    const opts=shuffle([i.cap[0],...dis]);
    p.innerHTML=`<div class="p-ask">What is the capital of</div><div class="p-big">${flagImg(i.c2,'') .replace('<img','<img style="height:.8em;border-radius:4px;margin-right:10px;vertical-align:-.05em"')}${esc(i.name)}</div><div class="choices">${opts.map((o,k)=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>${progressHTML()}`;
    let locked=false;
    p.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(locked)return;const ok=b.dataset.o===i.cap[0];
      if(ok){locked=true;b.classList.add('y');const v=G.tries+1;record(i.id,v);setCls(i.id,['','ok1','ok2','ok3'][v]);sOk();showCap(i);setTimeout(next,900)}
      else{G.tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(G.tries>=2){locked=true;p.querySelector(`[data-o="${CSS.escape(i.cap[0])}"]`).classList.add('y');record(i.id,4);setCls(i.id,'fail');showCap(i);setTimeout(next,1500)}}});
    const kh=e=>{const n=+e.key;if(n>=1&&n<=4)p.querySelectorAll('[data-o]')[n-1]?.click()};document.onkeydown=kh;
    swap()};
  const showCap=i=>{if(!i.capLL)return;const c=proj(i.capLL);if(!c)return;const g=gFx.append('g');g.append('circle').attr('cx',c[0]).attr('cy',c[1]).attr('r',5/K).style('fill','#fff').style('stroke','#1d1610').style('stroke-width',2/K);
    g.append('text').attr('x',c[0]+8/K).attr('y',c[1]+4/K).text(i.cap[0]).style('font',`800 ${13/K}px "Public Sans"`).style('fill','#fff').style('paint-order','stroke').style('stroke','#0c2a35').style('stroke-width',3.5/K);setTimeout(()=>g.transition().duration(500).style('opacity',0).remove(),1300)};
  const next=()=>{if(!G)return;G.idx++;G.tries=0;if(G.idx>=G.items.length)return finish();G.show()};
  G.tick=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
  G.cleanup=()=>{document.onkeydown=null};
  later(G.show,450);
}

