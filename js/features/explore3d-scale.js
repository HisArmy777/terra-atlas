/* ---------- Explore 3D: scale bar near the top ----------
   Measured at the middle of the screen (distance changes across a tilted view): two points 100 px apart are
   cast onto the globe and the ground distance between them gives metres per pixel. The label is always a round
   number (1, 2, 5, 10, 25, 50, 100, 250, 500...) and the bar's length adjusts to match. Tap to switch mi/km. */
{
const NICE=[1,2,5,10,25,50,100,250,500,1000,2500,5000,10000,25000];
let el=null,bar=null,txt=null,units=store.get('e3units','mi'),lastTop=0,lastW=-1,lastT='';
function sbMake(box){el=document.createElement('button');el.className='e3scale';el.type='button';el.title='Tap to switch miles / kilometers';
  el.innerHTML='<span class="e3sbar"></span><span class="e3stxt"></span>';bar=el.firstChild;txt=el.lastChild;box.appendChild(el);
  el.onclick=e=>{e.stopPropagation();units=units==='mi'?'km':'mi';store.set('e3units',units);lastT=''}}
/* where a screen point hits the globe (radius r), or null if it misses */
function sbHit(S,V,x,y,r){const w=innerWidth,h=innerHeight,o=S.cam.position,d=new V((x/w)*2-1,-(y/h)*2+1,.5).unproject(S.cam).sub(o).normalize();
  const b=o.dot(d),c=o.lengthSq()-r*r,disc=b*b-c;if(disc<0)return null;const t=-b-Math.sqrt(disc);return t>0?o.clone().addScaledVector(d,t):null}
function sbNice(mpp){/* metres per CSS pixel -> [label, bar px] */
  const big=units==='mi'?1609.344:1000,small=units==='mi'?.3048:1,bigU=units==='mi'?'mi':'km',smallU=units==='mi'?'ft':'m';
  /* the round number whose bar comes closest to 100 px (so the bar stays about an inch long) */
  const maxM=mpp*100,useSmall=maxM<big*.7;const unit=useSmall?small:big;
  let n=NICE[0],bestE=1e9;for(const v of NICE){const e=Math.abs(Math.log(v*unit/maxM));if(e<bestE){bestE=e;n=v}}return[(n>=1000?n.toLocaleString('en-US'):n)+' '+(useSmall?smallU:bigU),n*unit/mpp]}
HOOK.e3dScale=S=>{const box=S.ren.domElement.parentNode;if(!box)return;if(!el||!el.isConnected)sbMake(box);
  const V=S.cam.position.constructor,cx=innerWidth/2,cy=innerHeight/2,g=HOOK.e3dGround?.(S.lon,S.lat),r=1+(g!=null?Math.max(0,g)*(HOOK.e3dExag?.()||1)/6371e3:0);
  const a=sbHit(S,V,cx-50,cy,r),b=sbHit(S,V,cx+50,cy,r);if(!a||!b){el.style.visibility='hidden';return}el.style.visibility='';
  const mpp=a.angleTo(b)*6371e3/100;if(!(mpp>0))return;const [t,px]=sbNice(mpp);
  if(t!==lastT){txt.textContent=t;lastT=t}const w=Math.round(px);if(w!==lastW){bar.style.width=w+'px';lastW=w}
  /* sit just under the toolbar, whatever its height (it wraps on phones) */
  const now=performance.now();if(now-lastTop>800){lastTop=now;const tb=box.querySelector('.e3tools'),top=tb?tb.getBoundingClientRect().bottom-box.getBoundingClientRect().top+8:56;el.style.top=Math.max(8,top)+'px'}};
}
