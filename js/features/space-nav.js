/* ---------- Space mode: easier navigation ----------
   Level bar, "you are here" breadcrumb, Home and Exit, Back/Escape step out one level, click anything to fly,
   zoom toward what's under the cursor, pinch, + / - / reset, a More menu for advanced controls,
   one-line captions on arrival and a skippable first-time intro. */
{
const api=()=>HOOK.spaceAPI();const {box,$s}=api();
const LV=[['earth','Earth',7.65],['moon','Moon',9.2],['planets','Planets',12.0],['edge','Edge',13.9],['stars','Stars',16.6],['sky','Night sky',17.7],['mw','Milky Way',20.4],['gal','Galaxies',22.6]];
const CAP={earth:'This is Earth, the only world we know with life. Drag to turn it.',moon:'Earth and the Moon in their real positions right now, about 384,000 km apart.',planets:'The planets circle the Sun. The asteroid belt, millions of rocks, lies between Mars and Jupiter.',edge:'The edge of the solar system: the Kuiper Belt and the heliopause, which both Voyagers have crossed.',stars:'Our nearest stars. Light from Proxima Centauri takes more than 4 years to reach us.',sky:'The constellations: star patterns people have named for thousands of years.',mw:'The Milky Way: hundreds of billions of stars in a spiral about 100,000 light-years across.',gal:'The Local Group: the Milky Way, Andromeda and their neighbors.'};
function idxAt(S){const a=S.anchor;if(a){if(a.star)return 4;if(a.gal)return a.gal.id==='mw'?6:7;if(a.kind==='you'||a.id==='earth'||a.id==='iss')return 0;if(a.id==='moon')return 1;if(a.belt)return a.belt==='ast'?2:3;if(a.id==='v1'||a.id==='v2')return 3;return 2}
  const z=S.lz;return z<8.6?0:z<10.2?1:z<13.1?2:z<15.9?3:z<17.2?4:z<18.9?5:z<21.6?6:7}

/* ===== markup ===== */

$s('#s2sub').insertAdjacentHTML('afterend','<nav class="s2crumb" id="s2crumb" aria-label="You are here"></nav>');
$s('#s2back').insertAdjacentHTML('afterend','<button class="s2home" id="s2home" title="Fly back to Earth"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg><span>Home</span></button>');
const btns=$s('.s2btns');btns.insertAdjacentHTML('beforeend','<button class="chip" id="s2help" title="Show the intro again">?</button><button class="chip" id="s2moreb" aria-expanded="false">More</button><button class="ib s2exit" id="s2exit" title="Leave Space" aria-label="Leave Space">×</button>');
const menu=document.createElement('div');menu.className='s2moremenu glass';menu.innerHTML='<div class="s2mm"></div>';box.appendChild(menu);
for(const id of ['#s2scale','#s2time','#s2pulse','#s2layers','#s2photo'])menu.querySelector('.s2mm').appendChild($s(id));
menu.appendChild($s('.s2pow'));
$s('.s2bot').insertAdjacentHTML('afterbegin',`<div class="s2cap" id="s2cap"></div><div class="s2lv" role="tablist">${LV.map((l,i)=>`<button data-lv="${i}" role="tab">${l[1]}</button>`).join('')}</div>`);
box.insertAdjacentHTML('beforeend','<div class="s2zoom"><button class="ib" id="s2zin" title="Zoom in" aria-label="Zoom in">+</button><button class="ib" id="s2zout" title="Zoom out" aria-label="Zoom out">−</button><button class="ib" id="s2zreset" title="Reset view" aria-label="Reset view"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg></button></div><div class="s2intro" id="s2intro"><div class="s2introc glass"><b id="s2it"></b><small id="s2in"></small><div class="ract"><button class="btn" id="s2iskip">Skip</button><button class="btn pri" id="s2inext">Next</button></div></div></div>');

/* ===== moving between levels ===== */
function go(i,ms){const {S}=api();if(!S)return;S.anchor=null;S.playing=false;S.dragT=0;if(LV[i][0]==='sky')S.layers.cons=1;const b=LV[i][2];const d=Math.abs(b-S.lz);S.tw={a:S.lz,b,t0:performance.now(),ms:ms??(window.__set?.rm?1:Math.min(4200,900+d*320)),ox:0,oy:0};tone(520+i*40,.08,'sine',.03)}
function fly(L){const {S}=api();if(!S||!L)return;if(L.kind==='cons'){go(5);return}S.tw=null;HOOK.spaceFly(L,HOOK.spaceFlyLz(L));}
function stepOut(){const {S}=api();if(!S)return false;if(S.anchor){const i=idxAt(S);S.anchor=null;go(i);return true}const i=idxAt(S);if(i<LV.length-1){go(i+1);return true}return false}
HOOK.spaceEsc=()=>{if($s('#s2panel').classList.contains('on')||$s('#s2card').classList.contains('on')||menu.classList.contains('on')){menu.classList.remove('on');return false}if($s('#s2intro').classList.contains('on')){endIntro();return true}return stepOut()};
$s('#s2back').onclick=()=>{if(!stepOut())HOOK.spaceLeave()};$s('#s2back').title='Step out one level';$s('#s2back').setAttribute('aria-label','Step out one level');
$s('#s2exit').onclick=()=>{menu.classList.remove('on');HOOK.spaceLeave()};
$s('#s2home').onclick=()=>go(0);
box.querySelector('.s2lv').onclick=e=>{const b=e.target.closest('[data-lv]');if(b)go(+b.dataset.lv)};
$s('#s2moreb').onclick=e=>{e.stopPropagation();menu.classList.toggle('on');$s('#s2moreb').setAttribute('aria-expanded',menu.classList.contains('on'))};
box.addEventListener('pointerdown',e=>{if(menu.classList.contains('on')&&!e.target.closest('.s2moremenu,#s2moreb'))menu.classList.remove('on')});
$s('#s2zin').onclick=()=>{const {S}=api();S.lzT=Math.max(1,S.lzT-.6)};
$s('#s2zout').onclick=()=>{const {S}=api();S.lzT=Math.min(23.3,S.lzT+.6);if(S.anchor&&S.lzT-S.anchorLz>1.5)S.anchor=null};
$s('#s2zreset').onclick=()=>{const {S}=api();go(idxAt(S),900)};
/* clicking a name or object flies to it and centers it */
{const base=HOOK.spaceCard;HOOK.spaceCard=L=>{base(L);if(L)fly(L)}}
const nearest=(x,y,r)=>{const {S}=api();let best=null;for(const L of S.lab){if(!L.el.classList.contains('on')||L.kind==='cons')continue;const d=Math.hypot(L.sx-x,L.sy-y-12);if(d<r&&(!best||d<best[1]))best=[L,d]}return best?.[0]};
{const c=$s('#s2c');let d=null;const pts=new Map();let pinch=null;
 c.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY};pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),lz:api().S.lzT}}});
 c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&pts.size===2){const [a,b]=[...pts.values()];const r=Math.hypot(a.x-b.x,a.y-b.y)/Math.max(10,pinch.d);api().S.lzT=Math.max(1,Math.min(23.3,pinch.lz-Math.log10(r)*1.6))}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!d)return;const moved=Math.hypot(e.clientX-d.x,e.clientY-d.y);d=null;if(moved>5)return;const L=nearest(e.clientX,e.clientY,40);if(L)HOOK.spaceCard(L)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pinch=null;d=null});
 /* zooming in toward something under the cursor flies toward it */
 c.addEventListener('wheel',e=>{const {S}=api();if(!S||e.deltaY>=0||S.tw)return;const L=nearest(e.clientX,e.clientY,70);if(L&&L!==S.anchor){S.anchor=L;S.anchorT=0;S.anchorLz=S.lzT}},{passive:true})}

/* ===== breadcrumb, level bar highlight, captions ===== */
let lastI=-1,stableT=0,shown=-1,lastA=null;
function crumbs(S){const i=idxAt(S),a=S.anchor,out=[];const add=(t,fn)=>out.push([t,fn]);
  if(i===7)add('Local Group',()=>go(7));else{add('Milky Way',()=>go(6));if(i<=5)add(i<=3?'Solar System':'Sun’s neighborhood',()=>go(i<=3?2:4))}
  if(i<=1&&!(a&&a.obj&&a.obj.b.parent&&a.obj.b.parent!=='earth'))add('Earth',()=>go(0));
  if(a){const p=a.obj?.b.parent;if(p&&p!=='earth'){const pl=S.lab.find(l=>l.id===p);add(pl.name,()=>fly(pl))}if(!(a.id==='earth'))add(a.name,null)}
  else if(i===1)add('Moon',null);return out}
setInterval(()=>{const {S}=api();if(!S||!HOOK.spaceOpen?.())return;const i=idxAt(S);
  box.querySelectorAll('.s2lv [data-lv]').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});
  const c=$s('#s2crumb');const cr=crumbs(S);c.innerHTML=cr.map(([t],k)=>`<button ${cr[k][1]?'':'disabled'} data-cr="${k}">${esc(t)}</button>`).join('<span>›</span>');c.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>cr[+b.dataset.cr][1]?.());
  const now=performance.now();if(i!==lastI){lastI=i;stableT=now}if(S.anchor!==lastA){lastA=S.anchor;if(S.anchor&&S.anchor.kind!=='cons')setTimeout(()=>{const a=S.anchor;if(!a||a!==lastA)return;const f=a.obj?.b.facts?.[0]||a.craft?.facts?.[0]||a.comet?.facts?.[0]||a.star?.fact||a.gal?.facts?.[0];if(f)caption(`${a.name}: ${f}`)},1400)}
  if(!S.anchor&&!S.tw&&now-stableT>700&&shown!==i){shown=i;caption(CAP[LV[i][0]])}},250);
function caption(t){const c=$s('#s2cap');c.textContent=t;c.classList.add('on');clearTimeout(c._t);c._t=setTimeout(()=>c.classList.remove('on'),5200)}
{const base=HOOK.spaceOpened;HOOK.spaceOpened=()=>{base?.();shown=-1;lastI=-1;if(!store.get('spaceIntro',0))setTimeout(()=>{if(HOOK.spaceOpen?.())startIntro()},4600)}}

/* ===== first-time intro (about 20 seconds, skippable) ===== */
const STEPS=[['#s2c','Zoom','Scroll or pinch to zoom in and out. Zoom toward something and you fly to it.'],['#s2c','Turn','Drag to turn the view.'],['.s2lv','Jump between levels','Tap Earth, Moon, Planets, Stars or Galaxies to fly there.'],['#s2lab','Click anything','Click any name or object to fly to it and read its card.'],['#s2home','Home and back','Home flies back to Earth. Back or Escape steps out one level. Advanced controls are in More.']];
let IS=null;
function startIntro(){IS={k:0};$s('#s2intro').classList.add('on');showStep()}
function showStep(){if(!IS)return;const s=STEPS[IS.k];box.querySelectorAll('.s2hl').forEach(x=>x.classList.remove('s2hl'));const el=box.querySelector(s[0]);if(el&&s[0]!=='#s2c'&&s[0]!=='#s2lab')el.classList.add('s2hl');$s('#s2it').textContent=s[1];$s('#s2in').textContent=s[2];$s('#s2inext').textContent=IS.k<STEPS.length-1?'Next':'Done';clearTimeout(IS.t);IS.t=setTimeout(nextStep,4200)}
function nextStep(){if(!IS)return;IS.k++;if(IS.k>=STEPS.length)return endIntro();showStep()}
function endIntro(){if(IS)clearTimeout(IS.t);IS=null;store.set('spaceIntro',1);$s('#s2intro').classList.remove('on');box.querySelectorAll('.s2hl').forEach(x=>x.classList.remove('s2hl'))}
$s('#s2inext').onclick=nextStep;$s('#s2iskip').onclick=endIntro;$s('#s2help').onclick=()=>{menu.classList.remove('on');startIntro()};
}
