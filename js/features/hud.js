/* ---------- in-game strip: collapse to a pill, fade while dragging/zooming, keep the map below it ---------- */
{
const hud=$('#hud'),stage=$('#stage');
const pc=document.createElement('button');pc.id='pcol';pc.title='Collapse or expand the question bar';pc.setAttribute('aria-label','Collapse question bar');pc.textContent='–';
$('#prompt').after(pc);
const setCol=c=>{hud.classList.toggle('collapsed',c);pc.textContent=c?'+':'–';pc.setAttribute('aria-label',c?'Expand question bar':'Collapse question bar');try{store.set('hudCollapsed',c)}catch(e){}};
pc.onclick=e=>{e.stopPropagation();setCol(!hud.classList.contains('collapsed'))};
hud.addEventListener('click',e=>{if(hud.classList.contains('collapsed')&&!e.target.closest('button,input,select'))setCol(false)});
setCol(!!store.get('hudCollapsed',false));
/* fade to 40% while the map is dragged or zoomed */
let ft=0;zoom.on('zoom.hud',e=>{if(!e.sourceEvent)return;stage.classList.add('hudfade');clearTimeout(ft);ft=setTimeout(()=>stage.classList.remove('hudfade'),500)});
/* the map is fitted below the strip; if the strip grows (choices, shapes), refit once */
HOOK.mapTop=()=>{if(!stage.classList.contains('on')||MODE==='explore')return null;const b=hud.getBoundingClientRect().bottom;return Math.max(56,Math.round(b+(hud.classList.contains('collapsed')?4:10)))};
/* phones: the Pin-mode hint buttons fold into one small "?" so the strip stays one line */
const phone=()=>innerWidth<=600;
new MutationObserver(()=>{const h=$("#prompt .hints");if(!h||!phone()||h.previousElementSibling?.classList.contains("hintq"))return;const b=document.createElement("button");b.className="hintq";b.textContent="?";b.title="Hints";b.onclick=e=>{e.stopPropagation();h.classList.toggle("open")};h.before(b)}).observe($("#prompt"),{childList:true});
document.addEventListener("click",e=>{const h=$("#prompt .hints.open");if(h&&!e.target.closest(".hints,.hintq"))h.classList.remove("open")});
let fitTop=0;HOOK.noteFit=t=>{fitTop=t};
new ResizeObserver(()=>{if(!G||MODE!=='game'||stage.classList.contains('tg')||hud.classList.contains('collapsed'))return;const t=HOOK.mapTop();if(t&&t>fitTop+12&&K<1.05){fitTop=t;setProjection(REG);render();regionClasses();G.paint?.()}}).observe(hud);
}
