/* Name it (typed) */
function nameGame(){
  G.paint=paintDone;
  const p=$('#prompt');
  G.show=()=>{const i=cur();setCls(i.id,'focus');flyTo(i.id,.22,Math.max(1.5,Math.min(10,FBY[i.id].lk*.8)));
    p.innerHTML=`<div class="p-ask">Name the highlighted ${placeWord(G.reg)}</div><div class="ans"><input id="nin" placeholder="${placeWord(G.reg)==='state'?'State':isAdm(G.reg)?'Region':'Country'} name" autocomplete="off" spellcheck="false"><button class="btn pri" id="nok">Check</button><button class="btn" id="nhint">Hint</button></div>${progressHTML()}`;
    const inp=$('#nin');setTimeout(()=>inp.focus({preventScroll:true}),400);G.hints=0;
    const names=[i.name,i.off,...(ALIAS[i.id]||[]),...(i.alt||[]).filter(a=>a.length>2)].map(norm);
    const check=(force)=>{const v=norm(inp.value);if(!v)return;const exact=names.includes(v);const close=names.some(n=>lev(v,n)<=(n.length>=8?2:n.length>=5?1:0));
      if(exact||(force&&close)){const val=Math.min(3,G.tries+1+(G.hints?1:0));record(i.id,val);setCls(i.id,['','ok1','ok2','ok3'][val]);sOk();popLabel(i.id);if(!exact)toast('Close enough: '+esc(i.name),1200);next()}
      else if(force){G.tries++;sBad();inp.classList.remove('bad');void inp.offsetWidth;inp.classList.add('bad');if(G.tries>=3){record(i.id,4);setCls(i.id,'fail');toast(`It was ${flagImg(i.c2)} <b>${esc(i.name)}</b>`,1800,'rgba(229,72,77,.92)');popLabel(i.id);setTimeout(next,1300);inp.disabled=true}}};
    inp.oninput=()=>check(false);inp.onkeydown=e=>{if(e.key==='Enter')check(true)};$('#nok').onclick=()=>check(true);
    $('#nhint').onclick=()=>{G.hints++;inp.value=i.name.slice(0,G.hints+1);inp.focus()};
    swap()};
  const next=()=>{if(!G)return;G.idx++;G.tries=0;if(G.idx>=G.items.length)return finish();G.show()};
  G.tick=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
  later(G.show,450);
}

