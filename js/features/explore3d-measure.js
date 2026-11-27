/* ---------- Explore 3D: measure tool drawn in screen space ----------
   Two small end dots (11 px, thin white outline) and a 2 px line that follows the terrain along the great circle,
   with the distance in a small pill at the middle. They stay the same size on screen at any zoom, like map pins.
   Each dot has a 44 px invisible grab area so it can be dragged with a finger. */
{
const NS='http://www.w3.org/2000/svg',N=72;
let svg=null,path=null,halo=null,dots=[],hits=[],pill=null,grab=-1;
const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
function mBuild(box){svg=mk('svg',{class:'e3meas'},box);halo=mk('path',{class:'e3mhalo'},svg);path=mk('path',{class:'e3mline'},svg);
  for(let i=0;i<2;i++){dots.push(mk('circle',{class:'e3mdot',r:5.5},svg));const h=mk('circle',{class:'e3mhit',r:22},svg);hits.push(h);
    h.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();grab=i;try{h.setPointerCapture(e.pointerId)}catch(_){}});
    h.addEventListener('pointermove',e=>{if(grab!==i)return;const ll=HOOK.e3dPick?.(e);if(!ll)return;const S=cur;if(!S)return;HOOK.e3dMeasureSet(i?S.mA:ll,i?ll:S.mB)});
    h.addEventListener('pointerup',()=>{grab=-1});h.addEventListener('pointercancel',()=>{grab=-1})}
  pill=document.createElement('div');pill.className='e3mpill';box.appendChild(pill)}
let cur=null;
const kmBetweenLL=(a,b)=>d3.geoDistance(a,b)*6371;
HOOK.e3dMeasureDraw=(S,ground,dirF)=>{cur=S;const box=S.ren.domElement.parentNode;if(!box)return;if(!svg||!svg.isConnected){svg=null;dots=[];hits=[];mBuild(box)}
  const on=S.tool==='measure'&&S.mA&&S.mB;svg.style.display=pill.style.display=on?'':'none';if(!on)return;
  const w=innerWidth,h=innerHeight,cam=S.cam.position,camN=cam.clone().normalize(),cosH=1/Math.max(1.0000001,cam.length())-.0005;
  const scr=ll=>{const v=dirF(ll[0],ll[1],1+ground(ll[0],ll[1])+1e-6);if(v.clone().normalize().dot(camN)<cosH)return null;const p=v.project(S.cam);return p.z>1?null:[(p.x+1)/2*w,(1-p.y)/2*h]};
  /* the line: sample the great circle on the ground, break it where it dips behind the horizon */
  const ip=d3.geoInterpolate(S.mA,S.mB);let d='',pen=false;
  for(let k=0;k<=N;k++){const p=scr(ip(k/N));if(!p){pen=false;continue}d+=(pen?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);pen=true}
  path.setAttribute('d',d);halo.setAttribute('d',d);
  [S.mA,S.mB].forEach((ll,i)=>{const p=scr(ll);dots[i].style.display=hits[i].style.display=p?'':'none';if(p){dots[i].setAttribute('cx',p[0]);dots[i].setAttribute('cy',p[1]);hits[i].setAttribute('cx',p[0]);hits[i].setAttribute('cy',p[1])}});
  const km=kmBetweenLL(S.mA,S.mB),mi=km*.621371,units=store.get('e3units','mi'),fmt=v=>v<10?v.toFixed(2):v<100?v.toFixed(1):Math.round(v).toLocaleString('en-US');
  const small=units==='mi'?mi<.2:km<.5,txt=units==='mi'?(small?Math.round(mi*5280).toLocaleString('en-US')+' ft':fmt(mi)+' mi'):(small?Math.round(km*1000)+' m':fmt(km)+' km');
  if(pill.textContent!==txt)pill.textContent=txt;const m=scr(ip(.5));pill.style.display=m&&km>0?'':'none';if(m)pill.style.transform=`translate(${m[0]}px,${m[1]-16}px) translate(-50%,-50%)`};
}
