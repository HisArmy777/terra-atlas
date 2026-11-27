/* ---------- logo: the Pin globe, with a little globe in the pin that really spins ----------
   Used on the in-game Terra button and next to the name on the home screen.
   Hover spins it faster; drag sideways to spin it yourself. Settings > "Spinning logo" turns it off. */
{
const SETG=()=>window.__set||{};
if(window.__set&&window.__set.spinlogo===undefined)window.__set.spinlogo=true;
const PIN='M50 96S20 64 20 42a30 30 0 0 1 60 0c0 22-30 54-30 54z';
const marks=[];let rot=-10,vel=0,boost=0,last=0;
function makeMark(host,size,before){if(!host)return;const el=document.createElement('span');el.className='pinmark';el.style.setProperty('--s',size+'px');
  el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><path class="pm-pin" d="${PIN}"/><circle class="pm-sea" cx="50" cy="42" r="21"/><path class="pm-land"/><circle class="pm-rim" cx="50" cy="42" r="21"/></svg>`;
  const old=host.querySelector(':scope > svg');if(old)old.replaceWith(el);else host.insertBefore(el,before?host.firstChild:null);
  /* drag to spin; a real drag doesn't count as a click */
  let dx0=null,moved=false;el.addEventListener('pointerdown',e=>{dx0=e.clientX;moved=false;el.setPointerCapture?.(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(dx0==null)return;const d=e.clientX-dx0;if(Math.abs(d)>3)moved=true;rot+=d*2.2;vel=d*1.4;dx0=e.clientX;if(moved)HOOK.wind?.(Math.min(.06,Math.abs(d)/400))});
  const up=()=>{dx0=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  host.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault();moved=false}},true);
  host.addEventListener('pointerenter',()=>boost=1);host.addEventListener('pointerleave',()=>boost=0);
  marks.push(el.querySelector('.pm-land'))}
makeMark($('#home'),24,true);
makeMark($('#toTitle'),26,true);
const proj=d3.geoOrthographic().scale(21).translate([50,42]).clipAngle(90).precision(.5),gp=d3.geoPath(proj);let fc=null;
function frame(t){requestAnimationFrame(frame);if(t-last<50||document.hidden)return;last=t;if(!fc){if(!window.gFeats&&typeof gFeats==='undefined')return;try{if(!gFeats)return;fc={type:'FeatureCollection',features:gFeats}}catch(e){return}}
  const spin=SETG().spinlogo!==false&&!SETG().rm;rot+=(spin?.9:0)+boost*3+vel;vel*=.9;if(Math.abs(vel)<.05)vel=0;
  proj.rotate([rot,-18]);const d=gp(fc)||'';for(const m of marks)m.setAttribute('d',d)}
requestAnimationFrame(frame);
/* setting */
$('#setm .keys')?.insertAdjacentHTML('beforebegin',`<label class="srow"><span><b>Spinning logo</b><small>The little globe in the pin turns. Hover to speed it up, drag to spin it.</small></span><input type="checkbox" id="optSpin"></label>`);
{const c=$('#optSpin');if(c){c.checked=SETG().spinlogo!==false;c.onchange=()=>{window.__set.spinlogo=c.checked;try{store.set('settings',window.__set)}catch(e){}}}
 const po=HOOK.settings;HOOK.settings=()=>{po?.();if(c)c.checked=SETG().spinlogo!==false}}
}
