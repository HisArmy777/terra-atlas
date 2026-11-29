/* ---------- v7 shared game frame: same game, each mode with its own accent, signature and sound ---------- */
const CATC=k=>{const c=CATS.find(c=>c.m.includes(k));return c?c.c:k==='hist'?'#d9a066':k==='lquiz'?'#c9a2e0':'#59d3c0'};
const MOTIF={map:[523,659,784],flags:[587,740,880],chal:[440,554,659,880],earth:[392,494,587],learn:[659,784,988]};
const catOf=k=>CATS.find(c=>c.m.includes(k))?.k||(k==='hist'?'earth':k==='lquiz'?'learn':'map');
const mchip=document.createElement('div');mchip.id='mchip';$('#stage').appendChild(mchip);
const vig=document.createElement('div');vig.id='vig';$('#stage').appendChild(vig);
let frameIv=null,lastLives=null;
function frameOn(k){const c=CATC(k),cat=catOf(k),m=MODES.find(x=>x.k===k);const st=$('#stage');st.style.setProperty('--acc',c);st.dataset.mode=k;st.dataset.cat=cat;
  mchip.innerHTML=m?.ic?`<svg viewBox="0 0 24 24">${m.ic}</svg><span>${esc(modeIn(k,G?.reg||MREG)||SHORT?.[k]||m.t)}</span>`:`<span>${esc(m?.t||'')}</span>`;mchip.classList.add('on');
  document.documentElement.dataset.mm=(k==='history'||k==='hist')?'sepia':'';
  (MOTIF[cat]||MOTIF.map).forEach((f,i)=>tone(f,.16,'sine',.035,i*.09));
  lastLives=null;clearInterval(frameIv);frameIv=setInterval(()=>{if(!G)return;
    if(G.lives!=null){if(lastLives!=null&&G.lives<lastLives){tone(70,.18,'sine',.09);tone(62,.22,'sine',.07,.22);vig.classList.remove('hit');void vig.offsetWidth;vig.classList.add('hit')}lastLives=G.lives}
    if(G.combo>=5&&G.combo%5===0&&G._cs!==G.combo){G._cs=G.combo;$('#prompt').classList.remove('streak');void $('#prompt').offsetWidth;$('#prompt').classList.add('streak')}},200);
  if(k==='daily')postcard();
  if(k==='flag'||k==='fbuild')FG.on();else FG.off()}
function frameOff(){clearInterval(frameIv);mchip.classList.remove('on');document.documentElement.dataset.mm='';const st=$('#stage');delete st.dataset.mode;FG.off()}
function postcard(){const d=new Date();const pc=document.createElement('div');pc.className='postcard';pc.innerHTML=`<div><small>Daily Challenge</small><b>${d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</b><span>12 rounds: pins, flags, capitals and shapes. Same for everyone today.</span></div>`;$('#stage').appendChild(pc);setTimeout(()=>pc.classList.add('out'),2300);setTimeout(()=>pc.remove(),3000)}
HOOK.gameStart=(g,k)=>frameOn(k||g?.mode||g?.type);
{const pl=HOOK.leave;HOOK.leave=()=>{pl?.();frameOff()}}
