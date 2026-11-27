/* ---------- Explore 3D: labels that appear as you zoom in ----------
   Countries far out, then states/provinces, counties/districts, then cities and towns (bigger first).
   Data in data/labels3d/ (see SOURCE.md there), loaded lazily: states and big cities once when needed,
   counties (10-degree tiles) and towns (5-degree tiles) only around where the camera is.
   Each label has a distance from the camera within which it may show; then the most important ones are
   placed first and anything overlapping is hidden. Labels sit on the terrain, face the camera and fade. */
{
const BASE='data/labels3d/',DEG=Math.PI/180;
const MOB=()=>innerWidth<=760||matchMedia('(pointer:coarse)').matches;
let S=null,box=null,states=null,cities=null,lastPick=0,lastKey='';
const towns=new Map(),counties=new Map(),pool=new Map();let shown=[];
const getJ=u=>fetch(u).then(r=>r.ok?r.json():[]).catch(()=>[]);
function lOnce(name,set){let st='new';return()=>{if(st==='new'){st='loading';getJ(BASE+name).then(a=>{set(a);st='done'})}}}
const needStates=lOnce('states.json',a=>states=a),needCities=lOnce('cities.json',a=>cities=a);
function lCell(map,dir,ix,iy){const k=ix+'_'+iy;let c=map.get(k);if(!c){c={a:null};map.set(k,c);getJ(BASE+dir+'/'+k+'.json').then(a=>c.a=a)}return c.a}
/* how far (in Earth radii) from the camera a label may show */
const placeD=(pop,cap)=>.002*Math.pow(Math.max(pop,1000)/1000,.6)*(cap===1?1.8:cap===2?1.2:1)*(MOB()?.75:1);
const stateD=ml=>.6*Math.pow(.62,Math.max(0,ml-2))*(MOB()?.75:1);
const countyD=w=>(.012+.012*Math.min(1,Math.log10(w+1)/6))*(MOB()?.75:1);
const KW={country:1000,state:800,county:500,mountain:520};
/* gather what could show from here, then place the most important first without overlaps */
function lPick(L,old,camP,toLL){const cam=toLL(camP),camAlt=camP.length()-1,dist=(lon,lat)=>{const a=lon*DEG,b=lat*DEG,x=Math.cos(b)*Math.cos(a)-camP.x,y=Math.sin(b)-camP.y,z=-Math.cos(b)*Math.sin(a)-camP.z;return Math.sqrt(x*x+y*y+z*z)};
  const hzD=Math.sqrt(Math.max(0,camP.lengthSq()-1))+.02,cand=[],add=(kind,name,lon,lat,score,cls)=>dist(lon,lat)<hzD&&cand.push({k:kind+'|'+name+'|'+lon,kind,name,lon,lat,score,cls:cls||kind});
  if(L.labels){
    const minRank=S.alt>1.6?900:S.alt>.8?420:S.alt>.4?160:0;
    for(const l of old){if(l.kind==='country'&&l.rank>minRank&&S.alt>.02)add('country',l.el.textContent,l.ll[0],l.ll[1],KW.country+l.rank/10);
      else if(l.kind==='mountain'&&L.mountains&&dist(l.ll[0],l.ll[1])<.3)add('mountain',l.el.textContent,l.ll[0],l.ll[1],KW.mountain)}
    if(L.states&&camAlt<.7){needStates();if(states)for(const s of states){const d=dist(s[1],s[2]);if(d<stateD(s[3])&&d>.0025)add('state',s[0],s[1],s[2],KW.state-s[3]*20)}}
    const wantCity=L.cities||L.capitals;
    if(wantCity&&camAlt<1.2){needCities();if(cities)for(const c of cities){if(!L.cities&&c[4]!==1)continue;const d=dist(c[1],c[2]);if(d<placeD(c[3],c[4]))add('city',c[0],c[1],c[2],300+Math.log10(c[3]+1)*60+(c[4]===1?150:c[4]===2?40:0),c[4]===1?'city cap':'city')}}
    /* nearby tiles only: towns need the camera within about 100 km, counties within about 80 km */
    const around=(size,rad,fn)=>{const r=rad/DEG,lr=r/Math.max(.2,Math.cos(cam[1]*DEG));for(let x=Math.floor((cam[0]-lr+180)/size);x<=Math.floor((cam[0]+lr+180)/size);x++)for(let y=Math.max(0,Math.floor((cam[1]-r+90)/size));y<=Math.min(180/size-1,Math.floor((cam[1]+r+90)/size));y++)fn(((x%(360/size))+360/size)%(360/size),y)};
    if(L.cities&&camAlt<.02)around(5,.02,(x,y)=>{const a=lCell(towns,'towns',x,y);if(a)for(const c of a){const d=dist(c[1],c[2]);if(d<placeD(c[3],c[4]))add('city',c[0],c[1],c[2],300+Math.log10(c[3]+1)*60+(c[4]===2?40:0),'city town')}});
    if(L.counties&&camAlt<.03)around(10,.03,(x,y)=>{const a=lCell(counties,'counties',x,y);if(a)for(const c of a){const d=dist(c[1],c[2]);if(d<countyD(c[3])&&d>.0006)add('county',c[0],c[1],c[2],KW.county+Math.log10(c[3]+1)*10)}})}
  for(const c of cand)if(pool.get(c.k)?.on)c.score+=40;   /* a little stickiness so labels don't flicker */
  cand.sort((a,b)=>b.score-a.score);lastInfo={cand:cand.length,kinds:cand.reduce((o,c)=>(o[c.kind]=(o[c.kind]||0)+1,o),{}),camAlt:+camAlt.toFixed(4),cam:cam.map(v=>+v.toFixed(2))};return cand}
let lastInfo={};HOOK.e3dLabelsDebug=()=>({...lastInfo,states:!!states,cities:!!cities,towns:towns.size,counties:counties.size,shown:shown.length,pool:pool.size});
const FONT={country:13,state:11,county:10.5,city:11.5,mountain:12};
function lBox(c,x,y){const f=FONT[c.kind]||11,w=c.name.length*f*(c.kind==='country'?.82:c.kind==='state'?.78:.56)+(c.kind==='city'?10:4),h=f*1.5;return c.kind==='city'?[x-5,y-h/2,x-5+w,y+h/2]:[x-w/2,y-h/2,x+w/2,y+h/2]}
function lProj(c,ground,dirF,camDir,cosH,w,h){const v=dirF(c.lon,c.lat,1+ground(c.lon,c.lat)+2e-6);if(v.clone().normalize().dot(camDir)<cosH)return null;const p=v.project(S.cam);if(p.z>1||Math.abs(p.x)>1.05||Math.abs(p.y)>1.05)return null;return[(p.x+1)/2*w,(1-p.y)/2*h]}
/* labels never sit under the toolbar, search, scale bar or open panels */
const uiBoxes=()=>{const out=[],root=box?.parentNode;if(!root)return out;root.querySelectorAll('.e3tools,.e3search,.e3scale,.e3panel,.e3dbg,.e3mpill').forEach(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;const r=e.getBoundingClientRect();if(r.width&&r.height)out.push([r.left-4,r.top-4,r.right+4,r.bottom+4])});return out};
HOOK.e3dLabels=(s,old,ground,dirF,toLL)=>{S=s;if(!box)box=old[0]?.el.parentNode||document.getElementById('e3lab');if(!box)return;
  for(const l of old)l.el.classList.remove('on');
  const w=innerWidth,h=innerHeight,camP=S.cam.position,camDir=camP.clone().normalize(),cosH=1/Math.max(1.0000001,camP.length())-.0005,now=performance.now();
  const key=[S.lon.toFixed(3),S.lat.toFixed(3),S.alt.toPrecision(3),(S.tiltNow||0).toFixed(2),(S.head||0).toFixed(2),JSON.stringify(S.layers)].join();
  /* re-choose which labels show a few times a second (or right away after a big move); move the shown ones every frame */
  if(now-lastPick>140&&(key!==lastKey||now-lastPick>600)){lastPick=now;lastKey=key;const cand=lPick(S.layers,old,camP,toLL||(v=>[Math.atan2(-v.z,v.x)/DEG,Math.asin(v.y/v.length())/DEG])),boxes=uiBoxes(),next=[],max=MOB()?35:80;
    for(const c of cand){if(next.length>=max)break;const p=lProj(c,ground,dirF,camDir,cosH,w,h);if(!p)continue;const b=lBox(c,p[0],p[1]);if(b[0]<4||b[2]>w-4||b[1]<4||b[3]>h-4)continue;if(boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;boxes.push(b);next.push(c)}
    const keep=new Set(next.map(c=>c.k));for(const [k,e] of pool)if(!keep.has(k)&&e.on){e.on=false;e.el.classList.remove('on');e.off=now}
    for(const c of next){let e=pool.get(c.k);if(!e){const el=document.createElement('span');el.className='e3x '+c.cls;el.textContent=c.name;box.appendChild(el);e={el,c};pool.set(c.k,e)}if(!e.on){e.on=true;requestAnimationFrame(()=>e.on&&e.el.classList.add('on'))}}
    shown=next}
  for(const [k,e] of pool){if(!e.on&&now-e.off>450){e.el.remove();pool.delete(k);continue}const p=lProj(e.c,ground,dirF,camDir,cosH,w,h);
    if(!p){e.el.style.visibility='hidden';continue}e.el.style.visibility='';e.el.style.transform=e.c.kind==='city'?`translate(${p[0]-4}px,${p[1]}px) translate(0,-50%)`:`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`}};
/* leaving Explore 3D or turning labels off clears them */
HOOK.e3dLabelsClear=()=>{for(const e of pool.values())e.el.remove();pool.clear();shown=[]};
}
