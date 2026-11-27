/* Pin family */
function pinGame(){
  G.paint=paintDone;
  G.tick=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000+(G.pen||0))}</b>`};
  G.show=()=>{const i=cur();const p=$('#prompt');
    const ask=G.type==='flag'?`<div class="p-ask">Which country flies this flag?</div>${flagImg(i.c2,'p-flag')}`:G.type==='cappin'?`<div class="p-ask">Click the ${isAdm(G.reg)?"region":"country"} whose capital is</div><div class="p-big">${esc(i.cap[0])}</div>`:`<div class="p-ask">Click on</div><div class="p-big">${esc(i.name)}</div>`;
    p.innerHTML=ask+progressHTML()+`<div class="legend"><span><i style="background:var(--ok)"></i>1st</span><span><i style="background:var(--ok2)"></i>2nd</span><span><i style="background:var(--ok3)"></i>3rd</span><span><i style="background:var(--bad)"></i>missed</span><button class="chip" id="skip" style="min-height:28px">Skip</button></div>${HOOK.hintBar?.()||''}`;HOOK.hintBind?.();G.hinted=false;HOOK.hintClear?.();
    $('#skip').onclick=()=>{if(G.reveal)return;G.tries=3;if(G.variant==='survival'){G.lives--;}reveal()};if(G.variant)$('.legend').style.display='none';if(G.variant==='speed')$('#skip')?.remove();swap()};
  const reveal=()=>{const i=cur();G.reveal=true;elsOf(i.id).classed('blink',true);ringAt(i.id);const f=FBY[i.id];if(f&&f.lk*.7>K)flyTo(i.id,.35,Math.min(8,f.lk*.9),700);
    $('#prompt .p-ask').textContent='Here it is. Click the flashing country to continue';if(G.type!=='pin')$('#prompt .p-ask').insertAdjacentHTML('afterend',`<div class="p-big" style="font-size:22px">${esc(i.name)}</div>`)};
  G.click=(id,e)=>{const i=cur();if(!i)return;
    if(G.reveal){if(id===i.id){G.reveal=false;record(id,4);setCls(id,'fail');popLabel(id);next()}else{ringAt(i.id)}return}
    if(G.done.has(id)){toast(`${flagImg(INFO[id].c2)} ${esc(INFO[id].name)} <span style="color:var(--mute)">· already found</span>`);return}
    if(id===i.id){const v=Math.min(3,G.tries+1+(G.hinted&&G.tries===0?1:0));record(id,v);setCls(id,['','ok1','ok2','ok3'][v]);ripple(e,v===1?'#59d3c0':'#f2c94c');sOk();popLabel(id);if(v===1){G.pts+=100*(1+Math.floor(G.combo/5));if(G.combo>=3&&window.burst)burst(e,G.combo)}next()}
    else{const snap={tries:G.tries,combo:G.combo,pen:G.pen,idx:G.idx},g=G;G.tries++;flash(id);sBad();shake();G.combo=0;toast(`That's ${esc(INFO[id]?.name||'not it')}`,1100,'rgba(229,72,77,.92)');
      if(G.variant!=='survival'&&G.tries<3)HOOK.oops?.(()=>{if(G!==g||G.idx!==snap.idx||G.reveal)return;G.tries=snap.tries;G.combo=snap.combo;G.pen=snap.pen;G.tick?.()});
      if(G.variant==='speed'){G.pen=(G.pen||0)+5;G.tick();return}
      if(G.variant==='survival'){G.lives--;G.tries=3;const lv=$('#prompt .lives');if(lv)lv.innerHTML='<i class="hp"></i>'.repeat(Math.max(0,G.lives))+'<i class="hp x"></i>'.repeat(3-Math.max(0,G.lives));reveal();return}
      if(G.tries>=3)reveal()}};
  const next=()=>{if(!G)return;G.idx++;G.tries=0;if(G.variant==='survival'&&G.lives<=0)return finish();if(G.idx>=G.items.length)return finish();later(G.show,G.idx?120:0)};
  G.show();
}

