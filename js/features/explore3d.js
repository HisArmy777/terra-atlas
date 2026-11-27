/* ---------- Explore 3D: a real 3D globe with terrain, day/night, clouds, tools, tours and quizzes ----------
   Loads three.js and the NASA-derived Earth images (three-globe@2.31.0 example images, public domain NASA data)
   only when opened. Our own palette is baked on top so it keeps the game's dark look. */
{
const T_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.180.0/three.module.min.js';
const IMG='https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/';
const RAD=Math.PI/180,EXAG=.018;
const MOB=()=>innerWidth<=760||matchMedia('(pointer:coarse)').matches;/* phones: lower detail */
const RM=()=>!!window.__set?.rm;/* reduced motion */
let T=null,S=null,open=false;
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src});
const dir=(lon,lat,r=1)=>{const a=lon*RAD,b=lat*RAD;return new T.Vector3(Math.cos(b)*Math.cos(a)*r,Math.sin(b)*r,-Math.cos(b)*Math.sin(a)*r)};
const toLL=v=>{const n=v.clone().normalize();return[Math.atan2(-n.z,n.x)/RAD,Math.asin(n.y)/RAD]};
const kmBetween=(a,b)=>d3.geoDistance(a,b)*6371;

/* ===== overlay markup ===== */
const box=document.createElement('div');box.id='e3d';box.innerHTML=`<canvas id="e3c"></canvas><div id="e3lab"></div>
 <div class="e3top"><button class="ib" id="e3back" title="Back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
  <div class="e3search"><input id="e3q" placeholder="Fly to a country, city, river, range…" autocomplete="off"><div id="e3sug" class="glass"></div></div>
  <div class="e3tools"><button class="chip" data-t="tours">Tours</button><button class="chip" data-t="pin">Pin</button><button class="chip" data-t="measure">Measure</button><button class="chip" data-t="size">True size</button><button class="chip" data-t="quiz">Quiz</button><button class="chip" data-t="layers">Layers</button><button class="chip" id="e3tilt" title="Tilt the view (or right-drag / Shift-drag)">Tilt</button></div></div>
 <div class="e3panel glass" id="e3p"></div><div class="e3hint" id="e3h"></div><div class="e3load" id="e3load">Loading the 3D globe…</div><div class="e3cred" id="e3cred">Imagery: <a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless 2016 by EOX</a> (CC BY 4.0, contains modified Copernicus Sentinel data) · Elevation: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a> (Mapzen: SRTM, GMTED2010, USGS 3DEP and others) · Places: <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0), Natural Earth, US Census · Base globe: NASA</div>`;
document.body.appendChild(box);
const P=box.querySelector('#e3p'),hint=box.querySelector('#e3h'),labBox=box.querySelector('#e3lab');
const showP=h=>{P.innerHTML=h;P.classList.toggle('on',!!h)};const say=(t,ms=2600)=>{hint.textContent=t;hint.classList.add('on');clearTimeout(hint._t);hint._t=setTimeout(()=>hint.classList.remove('on'),ms)};

/* ===== textures ===== */
function bakeDay(bm,wm,tp){const w=2048,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
  const read=img=>{x.drawImage(img,0,0,w,h);return x.getImageData(0,0,w,h).data};const B=read(bm),Wt=read(wm),H=read(tp);const out=x.createImageData(w,h),o=out.data;
  const deep=[8,30,39],shelf=[47,111,126],land=[232,220,193],high=[214,198,166];
  for(let i=0;i<o.length;i+=4){const water=Wt[i]>200&&B[i+2]>B[i]+12;if(water){const l=(B[i]*.3+B[i+1]*.59+B[i+2]*.11)/255,t=Math.min(1,Math.max(0,(l-.04)/.32))**.85;for(let k=0;k<3;k++)o[i+k]=deep[k]+(shelf[k]-deep[k])*t}
    else{const e=Math.min(1,H[i]/170);for(let k=0;k<3;k++)o[i+k]=land[k]+(high[k]-land[k])*e}o[i+3]=255}
  x.putImageData(out,0,0);return c}
function heightSampler(tp){const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(tp,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
  return(lon,lat)=>{const u=Math.min(w-1,Math.max(0,Math.floor((lon+180)/360*w))),v=Math.min(h-1,Math.max(0,Math.floor((90-lat)/180*h)));return d[(v*w+u)*4]/255}}
function cloudCanvas(){const w=MOB()?512:1024,h=MOB()?256:512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const img=x.createImageData(w,h),d=img.data;
  const G=[];const rnd=mkRng(7);for(let o=0;o<5;o++){const gw=8<<o,gh=4<<o;G.push({gw,gh,v:Array.from({length:gw*gh},()=>rnd())})}
  const sm=t=>t*t*(3-2*t);const val=(g,x,y)=>{const fx=x*g.gw,fy=y*g.gh,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0);const at=(i,j)=>g.v[((j%g.gh+g.gh)%g.gh)*g.gw+((i%g.gw)+g.gw)%g.gw];
    return(at(x0,y0)*(1-tx)+at(x0+1,y0)*tx)*(1-ty)+(at(x0,y0+1)*(1-tx)+at(x0+1,y0+1)*tx)*ty};
  for(let j=0;j<h;j++){const lat=Math.abs(j/h-.5)*2;for(let i=0;i<w;i++){let n=0,a=.5;for(const g of G){n+=val(g,i/w,j/h)*a;a*=.5}const band=.85-.25*Math.cos(lat*Math.PI*1.5);const al=Math.max(0,Math.min(1,(n*band-.42)/.25));const p=(j*w+i)*4;d[p]=d[p+1]=d[p+2]=255;d[p+3]=al*200}}
  x.putImageData(img,0,0);return c}

/* ===== build ===== */
async function build(){const [m,bm,wm,tp,nt]=await Promise.all([import(T_URL),loadImg(IMG+'earth-blue-marble.jpg'),loadImg(IMG+'earth-water.png'),loadImg(IMG+'earth-topology.png'),loadImg(IMG+'earth-night.jpg')]);T=m;
  const cvs=box.querySelector('#e3c'),ren=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,logarithmicDepthBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,MOB()?1.25:2));ren.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.001,100);
  const tex=c=>{const t=c instanceof HTMLCanvasElement?new T.CanvasTexture(c):new T.Texture(c);t.needsUpdate=true;t.anisotropy=8;return t};
  const dayC=bakeDay(bm,wm,tp),ovC=document.createElement("canvas");ovC.width=MOB()?2048:4096;ovC.height=MOB()?1024:2048;const hlC=document.createElement('canvas');hlC.width=1024;hlC.height=512;
  const U={day:{value:tex(dayC)},topo:{value:tex(tp)},night:{value:tex(nt)},overlay:{value:tex(ovC)},hl:{value:tex(hlC)},sun:{value:new T.Vector3(1,0,0)},exag:{value:EXAG},relief:{value:1},lights:{value:1},texel:{value:new T.Vector2(1/2048,1/1024)}};
  const mat=new T.ShaderMaterial({uniforms:U,vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform sampler2D topo;uniform float exag;varying vec2 vUv;varying vec3 vN;
    void main(){vUv=uv;float h=texture2D(topo,uv).r;vec3 p=position*(1.0+h*exag);vN=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
#include <logdepthbuf_vertex>
}`,
   fragmentShader:`#include <logdepthbuf_pars_fragment>
uniform sampler2D day,night,overlay,hl,topo;uniform vec3 sun;uniform float relief,lights;uniform vec2 texel;varying vec2 vUv;varying vec3 vN;
    void main(){
#include <logdepthbuf_fragment>
vec3 col=texture2D(day,vUv).rgb;vec3 n=normalize(vN);vec3 e=normalize(cross(vec3(0.0,1.0,0.0),n)+vec3(1e-5));vec3 no=cross(n,e);
     float hL=texture2D(topo,vUv-vec2(texel.x,0.0)).r,hR=texture2D(topo,vUv+vec2(texel.x,0.0)).r,hD=texture2D(topo,vUv-vec2(0.0,texel.y)).r,hU=texture2D(topo,vUv+vec2(0.0,texel.y)).r;
     float k=relief*26.0;vec3 nn=normalize(n-e*(hR-hL)*k-no*(hU-hD)*k);float dn=dot(n,sun),d=max(dot(nn,sun),0.0);float dayAmt=smoothstep(-0.10,0.16,dn);
     vec3 lit=col*(0.17+0.30*dayAmt+0.72*d*dayAmt);vec4 ov=texture2D(overlay,vUv);lit=mix(lit,ov.rgb*(0.45+0.55*dayAmt),ov.a);
     vec3 nl=texture2D(night,vUv).rgb;float lum=max(nl.r,max(nl.g,nl.b));lit+=vec3(1.0,0.8,0.5)*lum*smoothstep(0.22,0.55,lum)*lights*(1.0-dayAmt)*1.4;vec4 h=texture2D(hl,vUv);lit+=h.rgb*h.a*0.55;gl_FragColor=vec4(lit,1.0);}`});
  const globe=new T.Mesh(new T.SphereGeometry(1,MOB()?384:1024,MOB()?192:512),mat);scene.add(globe);
  /* clouds */
  const sunL=new T.DirectionalLight(0xffffff,2.2);scene.add(sunL);scene.add(new T.AmbientLight(0xffffff,.12));
  const clouds=new T.Mesh(new T.SphereGeometry(1.05,96,64),new T.MeshLambertMaterial({map:tex(cloudCanvas()),transparent:true,depthWrite:false,opacity:.75}));scene.add(clouds);
  /* atmosphere */
  const atm=new T.Mesh(new T.SphereGeometry(1.11,64,48),new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`,
    fragmentShader:`#include <logdepthbuf_pars_fragment>
varying vec3 vN;varying vec3 vV;void main(){
#include <logdepthbuf_fragment>
float f=pow(1.0-abs(dot(vN,vV)),3.0);gl_FragColor=vec4(0.45,0.75,0.95,1.0)*f*0.9;}`}));scene.add(atm);
  const lines=new T.Group();scene.add(lines);
  S={ren,scene,cam,globe,U,clouds,lines,ovC,hlC,hAt:heightSampler(tp),lat:20,lon:10,alt:2.2,tilt:0,head:0,fly:null,tool:null,layers:{borders:1,labels:1,states:1,counties:1,capitals:0,cities:1,rivers:0,mountains:0,terrain:1,tz:0,pop:0,hist:0,clouds:1,lights:1},hover:null};
  drawOverlay();buildLabels();frame()}

/* ===== overlay layers (borders, rivers, time zones) baked into one texture ===== */
function drawOverlay(){const c=S.ovC,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const pr=d3.geoEquirectangular().scale(c.width/(2*Math.PI)).translate([c.width/2,c.height/2]),p=d3.geoPath(pr,x);const L=S.layers;
  if(L.tz&&TZT){const fs=topojson.feature(TZT,TZT.objects.tz).features;for(const f of fs){x.beginPath();p(f);x.fillStyle=Math.abs(f.properties.z)%2?'rgba(165,139,230,.16)':'rgba(255,255,255,.04)';x.fill();x.strokeStyle='rgba(165,139,230,.45)';x.lineWidth=1.5;x.stroke()}}
  if(L.borders){x.beginPath();for(const f of FEATS)p(f);x.strokeStyle='rgba(70,52,32,.75)';x.lineWidth=2;x.stroke()}
  if(L.pop){const sc=c.width/4096;for(const i of quizList('world')){const cs=[...(i.capLL?[[i.capLL,i.capPop||0]]:[]),...(i.cities||[]).map(z=>[[z[1],z[2]],z[3]||0])];for(const [ll,pop] of cs){if(pop<3e5)continue;const p=pr(ll);if(!p)continue;const r=Math.max(2.5,Math.sqrt(pop)/110)*sc*1.6;
    const g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,'rgba(255,200,120,.55)');g.addColorStop(.35,'rgba(255,150,80,.22)');g.addColorStop(1,'rgba(255,120,60,0)');x.fillStyle=g;x.fillRect(p[0]-r,p[1]-r,r*2,r*2)}}}
  if(L.hist&&S.histT){x.beginPath();for(const f of S.histT)p(f);x.strokeStyle='rgba(176,122,60,.95)';x.lineWidth=2.6*c.width/4096;x.setLineDash([10,5]);x.stroke();x.setLineDash([])}
  if(L.rivers){const rs=topojson.feature(TOPO,TOPO.objects.rivers).features.filter(f=>(f.properties.r??9)<=5);x.beginPath();for(const f of rs)p(f);x.strokeStyle='rgba(46,150,210,.9)';x.lineWidth=2.2;x.stroke()}
  S.U.overlay.value.needsUpdate=true}
function drawHover(id){const c=S.hlC,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(id&&FBY[id]){const pr=d3.geoEquirectangular().scale(c.width/(2*Math.PI)).translate([c.width/2,c.height/2]),p=d3.geoPath(pr,x);
  x.shadowColor='rgba(255,140,100,.9)';x.shadowBlur=10;x.beginPath();p(FBY[id]);x.fillStyle='rgba(255,120,80,.55)';x.fill();x.strokeStyle='rgba(255,200,170,.9)';x.lineWidth=1.2;x.stroke()}S.U.hl.value.needsUpdate=true}

/* ===== labels ===== */
let LBL=[];
function buildLabels(){LBL=[];const add=(kind,name,ll,rank)=>{const el=document.createElement('span');el.className='e3l '+kind;el.textContent=name;labBox.appendChild(el);LBL.push({kind,ll,rank,el})};labBox.innerHTML='';
  for(const i of quizList('world')){const ll=i.lab||(FBY[i.id]&&d3.geoCentroid(mainPart(FBY[i.id])));if(ll)add('country',i.name,ll,Math.sqrt(i.area||1e4));if(i.capLL&&i.cap?.[0])add('capital',i.cap[0],i.capLL,Math.sqrt(i.capPop||1e5)/30);
    for(const c of i.cities||[])if(c[3]>1e6)add('city',c[0],[c[1],c[2]],Math.sqrt(c[3])/30)}
  const seen=new Set();for(const p of LAB.phys)if(p.t==='Mountains'&&!seen.has(p.n)){seen.add(p.n);add('mountain',p.n,[p.x,p.y],60)}}
function placeLabels(){if(HOOK.e3dLabels)return HOOK.e3dLabels(S,LBL,groundAt,dir,toLL);const L=S.layers,camDir=S.cam.position.clone().normalize(),cos=1/Math.max(1.01,S.cam.position.length()),w=innerWidth,h=innerHeight;let shown=0;
  const minRank=S.alt>1.6?900:S.alt>.8?420:S.alt>.4?160:0;
  for(const l of LBL){const on=L.labels&&(l.kind==='country'||(l.kind==='capital'&&L.capitals)||(l.kind==='city'&&L.cities)||(l.kind==='mountain'&&L.mountains));
    let vis=false;if(on&&(l.kind!=='country'||l.rank>minRank)&&(l.kind!=='city'||S.alt<.9)&&shown<(MOB()?60:140)){const v=dir(l.ll[0],l.ll[1],1+groundAt(l.ll[0],l.ll[1]));if(v.clone().normalize().dot(camDir)>cos+.05){const p=v.project(S.cam);if(p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1){vis=true;shown++;l.el.style.transform=`translate(${(p.x+1)/2*w}px,${(1-p.y)/2*h}px) translate(-50%,-50%)`}}}
    l.el.classList.toggle('on',vis)}}

/* ===== camera rig: target point, altitude, tilt, heading ===== */
/* ground height under a point, in globe units (Earth radius = 1), from detailed tiles when loaded */
const groundAt=(lon,lat)=>{const m=HOOK.e3dGround?.(lon,lat);return m!=null?Math.max(0,m)*(HOOK.e3dExag?.()||1)/6371e3:S.hAt(lon,lat)*S.U.exag.value};
/* the camera looks straight down up high and tilts toward the horizon near the ground (S.tilt is the user's own adjustment) */
const autoTilt=alt=>Math.max(0,Math.min(1.22,(Math.log10(.25)-Math.log10(Math.max(alt,1e-6)))/(Math.log10(.25)-Math.log10(.0007))*1.22));
function camUpdate(){const t=dir(S.lon,S.lat,1+groundAt(S.lon,S.lat)),n=t.clone().normalize();let e=new T.Vector3(0,1,0).cross(n);if(e.lengthSq()<1e-6)e.set(1,0,0);e.normalize();const no=n.clone().cross(e);
  const fwd=no.clone().multiplyScalar(Math.cos(S.head)).add(e.clone().multiplyScalar(Math.sin(S.head)));const tilt=Math.max(0,Math.min(1.38,autoTilt(S.alt)+S.tilt));S.tiltNow=tilt;
  const pos=t.clone().add(n.clone().multiplyScalar(Math.cos(tilt)*S.alt)).add(fwd.clone().multiplyScalar(-Math.sin(tilt)*S.alt));
  /* never below the ground */const cl=toLL(pos),minR=1+groundAt(cl[0],cl[1])+Math.max(3e-6,S.alt*.06);if(pos.length()<minR)pos.setLength(minR);
  S.cam.position.copy(pos);S.cam.up.copy(tilt>.05?n:fwd);S.cam.lookAt(t);S.cam.near=Math.max(1e-7,S.alt*.008);S.cam.far=Math.max(4,S.alt*3+2);S.cam.updateProjectionMatrix()}
function fly3d(lon,lat,alt=.5,ms=2200){const a={lon:S.lon,lat:S.lat,alt:S.alt},peak=Math.max(alt,a.alt,Math.min(2.4,kmBetween([a.lon,a.lat],[lon,lat])/4000));S.fly={a,b:{lon,lat,alt},peak,t0:performance.now(),ms:window.__set?.rm?1:ms}}
function stepFly(t){const f=S.fly;if(!f)return;const u=Math.min(1,(t-f.t0)/f.ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;const ip=d3.geoInterpolate([f.a.lon,f.a.lat],[f.b.lon,f.b.lat])(e);S.lon=ip[0];S.lat=ip[1];
  const lin=f.a.alt+(f.b.alt-f.a.alt)*e;S.alt=lin+Math.sin(Math.PI*e)*Math.max(0,f.peak-Math.max(f.a.alt,f.b.alt))*.8;if(u>=1)S.fly=null}

/* ===== frame ===== */
function frame(t=0){if(!open)return;requestAnimationFrame(frame);const w=innerWidth,h=innerHeight;if(S.wh!==w+'x'+h){S.wh=w+'x'+h;S.ren.setSize(w,h,false);S.cam.aspect=w/h}
  stepFly(t);camUpdate();const sl=(window.sunLL||(()=>[0,0]))(Date.now()),sd=dir(sl[0],sl[1]).normalize();S.U.sun.value.copy(sd);S.sunLight=S.sunLight||S.scene.children.find(o=>o.isDirectionalLight);S.sunLight.position.copy(sd.clone().multiplyScalar(5));
  S.clouds.visible=!!S.layers.clouds&&S.alt>.12;S.clouds.material.opacity=Math.min(.75,Math.max(0,(S.alt-.12)/.5)*.75);S.clouds.rotation.y+=RM()?0:.00006;S.U.lights.value=S.layers.lights?1:0;S.U.exag.value+=((S.layers.terrain?EXAG:0)-S.U.exag.value)*.1;S.U.relief.value=S.layers.terrain?1:.25;
  HOOK.e3dTiles?.(S,T);S.ren.render(S.scene,S.cam);placeLabels();HOOK.e3dMeasureDraw?.(S,groundAt,dir);HOOK.e3dScale?.(S)}

/* ===== input: drag to pan, wheel/pinch to zoom, right-drag or Shift-drag to tilt and turn ===== */
const cvs=()=>box.querySelector('#e3c');
function pick(e){const r=new T.Raycaster(),m=new T.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);r.setFromCamera(m,S.cam);const s=new T.Sphere(new T.Vector3(),1.003),p=new T.Vector3();return r.ray.intersectSphere(s,p)?toLL(p):null}
let BB=null;const countryAt=ll=>{if(!BB)BB=FEATS.filter(f=>INFO[f.id]).map(f=>[f,d3.geoBounds(f)]);for(const [f,b] of BB){const inLon=b[0][0]<=b[1][0]?ll[0]>=b[0][0]&&ll[0]<=b[1][0]:ll[0]>=b[0][0]||ll[0]<=b[1][0];if(inLon&&ll[1]>=b[0][1]&&ll[1]<=b[1][1]&&d3.geoContains(f,ll))return f.id}return null};
let drag=null,pinch=null;const pts=new Map();
box.addEventListener('pointerdown',e=>{if(!open||e.target!==cvs())return;try{cvs().setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),alt:S.alt};drag=null;return}
  drag={x:e.clientX,y:e.clientY,moved:0,rot:e.button===2||e.shiftKey,start:e};S.fly=null;if(S.tool==='measure'){const ll=pick(e);if(ll){S.mA=ll;S.mB=ll;drawMeasure()}}
  if(S.tool==='size'&&S.sizeId){const ll=pick(e);if(ll){S.sizeAt=ll;drawSize()}}});
box.addEventListener('pointermove',e=>{if(!open)return;if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size===2){const [a,b]=[...pts.values()];S.alt=Math.max(.00015,Math.min(4,pinch.alt*pinch.d/Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))));const my=(a.y+b.y)/2;if(pinch.y!=null)S.tilt=Math.max(-1.3,Math.min(1.3,S.tilt+(my-pinch.y)*.005));pinch.y=my;return}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
    if(S.tool==='measure'&&S.mA){const ll=pick(e);if(ll){S.mB=ll;drawMeasure()}return}
    if(S.tool==='size'&&S.sizeId){const ll=pick(e);if(ll){S.sizeAt=ll;drawSize()}return}
    if(drag.rot){S.head-=dx*.006;S.tilt=Math.max(-1.3,Math.min(1.3,S.tilt+dy*.006));return}
    const k=Math.min(1.2,S.alt)*.25;const ch=Math.cos(S.head),sh=Math.sin(S.head);S.lon-=(dx*ch+dy*sh)*k/Math.max(.2,Math.cos(S.lat*RAD));S.lat=Math.max(-85,Math.min(85,S.lat+(dy*ch-dx*sh)*k));if(drag.moved>4)HOOK.wind?.(.02);return}
  if(!e.target.closest?.('#e3c'))return;const now=performance.now();if(now-(S.ht||0)<70)return;S.ht=now;const ll=pick(e),id=ll&&countryAt(ll);if(id!==S.hover){S.hover=id;drawHover(id);cvs().style.cursor=id?'pointer':'grab'}});
box.addEventListener('pointerup',e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;const d=drag;drag=null;if(!d||d.moved>5)return;const ll=pick(e);if(!ll)return;
  if(S.tool==='pin')return dropPin(ll);if(S.tool==='quiz')return quizAnswer(ll);if(S.tool==='measure'||S.tool==='size')return;
  const id=countryAt(ll);if(id)focusCountry(id)});
box.addEventListener('contextmenu',e=>{if(open)e.preventDefault()});
box.addEventListener('wheel',e=>{if(!open||e.target!==cvs())return;e.preventDefault();S.fly=null;S.alt=Math.max(.00015,Math.min(4,S.alt*Math.pow(1.0016,e.deltaY)))},{passive:false});
box.querySelector('#e3tilt').onclick=()=>{const to=S.tilt>.3?0:1.0;if(RM()){S.tilt=to;return}const a=S.tilt,t0=performance.now();const st=()=>{const u=Math.min(1,(performance.now()-t0)/900);S.tilt=a+(to-a)*(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2);if(u<1)requestAnimationFrame(st)};st();say(to?'Tilted: mountains rise from the surface. Right-drag or Shift-drag to look around.':'Straight down')};

/* ===== country info + fly-in ===== */
function focusCountry(id){const i=INFO[id],f=FBY[id];if(!i||!f)return;const ll=i.lab||d3.geoCentroid(mainPart(f)),b=d3.geoBounds(mainPart(f)),span=Math.max(b[1][0]-b[0][0],b[1][1]-b[0][1]);
  fly3d(ll[0],ll[1],Math.max(.08,Math.min(1.6,span*.035)));tone(620,.08);
  if(!S.tool)showP(`<div class="e3h">${flagImg(i.c2,'cfl')}<b>${esc(i.name)}</b></div><ul class="e3kv"><li><span>Capital</span>${esc(i.cap?.[0]||'—')}</li><li><span>People</span>${fmt(i.pop)}</li><li><span>Area</span>${i.area?Math.round(i.area).toLocaleString('en-US')+' km²':'—'}</li><li><span>Language</span>${esc((i.lang||[]).slice(0,2).join(', ')||'—')}</li></ul>${(i.x?.s||i.facts?.[0])?`<p class="e3f">${esc(i.x?.s||i.facts[0])}</p>`:''}`)}

/* ===== fly-to search ===== */
let IDX=null;function index(){if(IDX)return IDX;IDX=[];const add=(n,ll,kind,alt)=>{if(n&&ll&&isFinite(ll[0]))IDX.push({n,nn:norm(n),ll,kind,alt})};
  for(const i of quizList('world')){add(i.name,i.lab||(FBY[i.id]&&d3.geoCentroid(mainPart(FBY[i.id]))),'country',.5);if(i.capLL)add(i.cap?.[0],i.capLL,'capital · '+i.name,.08);for(const c of i.cities||[])add(c[0],[c[1],c[2]],'city · '+i.name,.08)}
  const seen=new Set();for(const p of LAB.phys)if(!seen.has(p.n)){seen.add(p.n);add(p.n,[p.x,p.y],p.t.toLowerCase(),.35)}for(const m of LAB.marine)add(m.n,[m.x,m.y],m.t,.6);
  for(const f of topojson.feature(TOPO,TOPO.objects.lakes).features)add(f.properties.name,d3.geoCentroid(f),'lake',.25);
  const rv=new Map();for(const f of topojson.feature(TOPO,TOPO.objects.rivers).features)if(f.properties.name&&(f.properties.r??9)<=5){(rv.get(f.properties.name)||rv.set(f.properties.name,[]).get(f.properties.name)).push(f)}for(const [n,fs] of rv)add(n,d3.geoCentroid({type:'FeatureCollection',features:fs}),'river',.5);return IDX}
const q=box.querySelector('#e3q'),sug=box.querySelector('#e3sug');let opts=[],oi=0;
q.oninput=()=>{const v=norm(q.value);if(v.length<2){sug.style.display='none';return}opts=index().filter(x=>x.nn.startsWith(v)||x.nn.includes(' '+v)).sort((a,b)=>(a.nn.startsWith(v)?0:1)-(b.nn.startsWith(v)?0:1)||a.n.length-b.n.length).slice(0,7);oi=0;
  sug.innerHTML=opts.map((o,k)=>`<button data-k="${k}" class="${k?'':'on'}"><b>${esc(o.n)}</b><small>${esc(o.kind)}</small></button>`).join('');sug.style.display=opts.length?'block':'none'};
const go=o=>{if(!o)return;sug.style.display='none';q.value='';q.blur();fly3d(o.ll[0],o.ll[1],o.alt);say(`Flying to ${o.n}`);const id=o.kind==='country'&&countryAt(o.ll);if(id)setTimeout(()=>focusCountry(id),300)};
q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go(opts[oi])}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();oi=(oi+(e.key==='ArrowDown'?1:-1)+opts.length)%Math.max(1,opts.length);sug.querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===oi))}else if(e.key==='Escape'){sug.style.display='none'}};
sug.onclick=e=>{const b=e.target.closest('[data-k]');if(b)go(opts[+b.dataset.k])};

/* ===== tours ===== */
const TOURS={
 'Rivers of Africa':[[31.0,30.8,'The Nile fans out into its delta here before reaching the Mediterranean. Cairo sits at the delta’s tip.'],[33.2,.45,'The White Nile leaves Lake Victoria at Jinja, Uganda, starting its long run north.'],[15.3,-4.3,'The Congo is the deepest river in the world. Kinshasa and Brazzaville face each other across it.'],[-4.2,14.5,'The Niger spreads into a huge inland delta in Mali before bending south to the Atlantic.'],[25.86,-17.92,'The Zambezi plunges over Victoria Falls on the border of Zambia and Zimbabwe.']],
 'The Andes':[[-72.55,-13.16,'Machu Picchu, the Inca citadel, sits on a ridge at about 2,430 m.'],[-69.3,-15.9,'Lake Titicaca, about 3,800 m up, is one of the highest navigable lakes in the world.'],[-68.15,-16.5,'La Paz, Bolivia’s seat of government, is the highest capital city of its kind, at about 3,600 m.'],[-70.01,-32.65,'Aconcagua, 6,961 m, is the highest mountain outside Asia.'],[-78.82,-1.47,'Chimborazo’s summit is the farthest point from Earth’s center, thanks to the bulge at the equator.'],[-73.0,-51.0,'The granite towers of Torres del Paine rise in the far south of the Andes, in Patagonia.']],
 'Islands of the Pacific':[[-155.5,19.6,'Measured from its base on the sea floor, Mauna Kea on Hawaii is taller than Everest.'],[-149.4,-17.65,'Tahiti is the largest island of French Polynesia.'],[-109.35,-27.12,'Easter Island, home of the moai statues, is one of the most remote inhabited islands on Earth.'],[-90.5,-.6,'The Galápagos Islands, whose wildlife helped inspire Darwin.'],[178.0,-17.8,'Fiji is made up of more than 330 islands.'],[179.2,-8.52,'Tuvalu’s highest point is only about 4.6 m above sea level.']]};
function tours(){showP(`<div class="e3h"><b>Guided tours</b></div><div class="e3list">${Object.keys(TOURS).map(k=>`<button class="btn" data-tour="${esc(k)}">${esc(k)}</button>`).join('')}</div>`);
  P.querySelectorAll('[data-tour]').forEach(b=>b.onclick=()=>runTour(b.dataset.tour,0))}
function runTour(name,k){const st=TOURS[name],s=st[k];if(!s)return tours();fly3d(s[0],s[1],.22,2600);S.tilt=.85;
  showP(`<div class="e3h"><b>${esc(name)}</b><small>${k+1} of ${st.length}</small></div><p class="e3f">${esc(s[2])}</p><div class="ract"><button class="btn" id="e3tb" ${k?'':'disabled'}>Back</button><button class="btn pri" id="e3tn">${k<st.length-1?'Next':'Finish'}</button></div>`);
  $('#e3tb').onclick=()=>runTour(name,k-1);$('#e3tn').onclick=()=>k<st.length-1?runTour(name,k+1):(S.tilt=0,tours());HOOK.say?.(s[2])}

/* ===== pin drop ===== */
function marker(ll,color=0xff6a45){const g=new T.Mesh(new T.SphereGeometry(.006,12,8),new T.MeshBasicMaterial({color}));g.position.copy(dir(ll[0],ll[1],1+groundAt(ll[0],ll[1])+.004));S.lines.add(g);return g}
const offH=tz=>{try{const v=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value;const m=v.match(/GMT([+-])(\d+)(?::(\d+))?/);return m?(m[1]==='-'?-1:1)*(+m[2]+(+(m[3]||0))/60):0}catch(e){return null}};
const timeAt=h=>{const d=new Date(Date.now()+h*36e5);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')};
async function dropPin(ll){S.lines.clear();marker(ll);const id=countryAt(ll),i=id&&INFO[id];
  let best=null;for(const c of quizList('world')){const cs=[...(c.capLL?[[c.cap[0],c.capLL]]:[]),...(c.cities||[]).map(x=>[x[0],[x[1],x[2]]])];for(const [n,p] of cs){const d=kmBetween(ll,p);if(!best||d<best.d)best={n,d,c}}}
  let off=i?.tz?offH(i.tz):null;if(off==null){const z=TZT&&topojson.feature(TZT,TZT.objects.tz).features.find(f=>d3.geoContains(f,ll));off=z?z.properties.z:Math.round(ll[0]/15)}
  const sea=!i&&LAB.marine.map(m=>[m,kmBetween(ll,[m.x,m.y])]).sort((a,b)=>a[1]-b[1])[0];
  const est=Math.round(S.hAt(ll[0],ll[1])*6400/0.85);
  showP(`<div class="e3h"><b>${i?`${flagImg(i.c2,'cfl')}${esc(i.name)}`:esc(sea&&sea[1]<1500?sea[0].n:'Open ocean')}</b><small>${ll[1].toFixed(2)}°, ${ll[0].toFixed(2)}°</small></div><ul class="e3kv">
    <li><span>Nearest city</span>${best?`${esc(best.n)} (${esc(best.c.name)}), ${Math.round(best.d).toLocaleString('en-US')} km`:'—'}</li><li><span>Elevation</span><b id="e3el">${i?`about ${est.toLocaleString('en-US')} m`:'sea level or below'}</b></li><li><span>Local time</span>${timeAt(off)} (UTC${off>=0?'+':'−'}${Math.abs(off)})</li></ul><small class="e3s">Click anywhere to drop another pin.</small>`);
  if(i)try{const r=await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${ll[1].toFixed(4)}&longitude=${ll[0].toFixed(4)}`);const j=await r.json();if(j.elevation&&$('#e3el'))$('#e3el').textContent=Math.round(j.elevation[0]).toLocaleString('en-US')+' m'}catch(e){}}

/* ===== measure ===== (end dots, line and pill are drawn in screen space by explore3d-measure.js) */
HOOK.e3dPick=e=>pick(e);HOOK.e3dMeasureSet=(a,b)=>{S.mA=a;S.mB=b;drawMeasure()};
function arc(a,b,lift=.01,color=0xff6a45){const ip=d3.geoInterpolate(a,b),n=64,pts=[];for(let k=0;k<=n;k++){const ll=ip(k/n);pts.push(dir(ll[0],ll[1],1+S.U.exag.value*.9+lift+Math.sin(Math.PI*k/n)*Math.min(.08,kmBetween(a,b)/60000)))}return new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity:.95}))}
function drawMeasure(){S.lines.clear();if(!S.mA)return;if(!HOOK.e3dMeasureDraw){marker(S.mA);marker(S.mB);S.lines.add(arc(S.mA,S.mB))}const km=kmBetween(S.mA,S.mB),hrs=km/830+(km>200?.5:0);
  showP(`<div class="e3h"><b>Measure</b></div><ul class="e3kv"><li><span>Distance</span>${Math.round(km).toLocaleString('en-US')} km · ${Math.round(km*.621371).toLocaleString('en-US')} mi</li><li><span>Flight time</span>about ${Math.floor(hrs)} h ${String(Math.round((hrs%1)*60)).padStart(2,'0')} min</li></ul><small class="e3s">Drag from one place to another. Distances follow the curve of the Earth.</small>`)}

/* ===== true-size compare ===== */
function drawSize(){S.lines.clear();const f=FBY[S.sizeId];if(!f)return;const c=d3.geoCentroid(mainPart(f)),to=S.sizeAt||c;const rot=new T.Quaternion().setFromUnitVectors(dir(c[0],c[1]).normalize(),dir(to[0],to[1]).normalize());
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const poly of polys){const ring=poly[0];if(d3.geoArea({type:'Polygon',coordinates:[ring]})<1e-6)continue;const pts=ring.map(p=>dir(p[0],p[1],1+EXAG+.006).applyQuaternion(rot));
    S.lines.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xf2c94c})))}}
function sizeTool(){showP(`<div class="e3h"><b>True size</b></div><p class="e3f">Pick a country, then drag its outline anywhere. It keeps its real size, so you can see how big it really is somewhere else.</p><select id="e3sz">${[...(INFO.GRL&&FBY.GRL?[INFO.GRL]:[]),...quizList("world").slice().sort((a,b)=>a.name.localeCompare(b.name))].map(i=>`<option value="${i.id}" ${i.id===(S.sizeId||'GRL')?'selected':''}>${esc(i.name)}</option>`).join('')}</select>`);
  const s=$('#e3sz');S.sizeId=s.value;S.sizeAt=null;drawSize();s.onchange=()=>{S.sizeId=s.value;S.sizeAt=null;drawSize();const c=d3.geoCentroid(mainPart(FBY[S.sizeId]));fly3d(c[0],c[1],1.4)}}

/* ===== 3D quizzes ===== */
function quiz(){showP(`<div class="e3h"><b>3D quiz</b></div><div class="e3list"><button class="btn" data-q="country">Fly to the country</button><button class="btn" data-q="mountain">Find the mountain range</button><button class="btn" data-q="river">Find the river</button></div>`);
  P.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>startQuiz(b.dataset.q))}
function startQuiz(kind){let pool;if(kind==='country')pool=shuffle(quizList('world').filter(i=>FBY[i.id]&&(i.area||0)>20000)).slice(0,10).map(i=>({n:i.name,id:i.id}));
  else if(kind==='mountain'){const m=new Map();for(const p of LAB.phys)if(p.t==='Mountains')(m.get(p.n)||m.set(p.n,[]).get(p.n)).push([p.x,p.y]);pool=shuffle([...m].map(([n,pts])=>({n,pts}))).slice(0,10)}
  else{const m=new Map();for(const f of topojson.feature(TOPO,TOPO.objects.rivers).features)if(f.properties.name&&(f.properties.r??9)<=4){const pts=[];const w=a=>typeof a[0]==='number'?pts.push(a):a.forEach(w);w(f.geometry.coordinates);(m.get(f.properties.name)||m.set(f.properties.name,[]).get(f.properties.name)).push(...pts)}pool=shuffle([...m].map(([n,pts])=>({n,pts}))).slice(0,10)}
  S.Q={kind,pool,i:0,score:0,tries:0};S.tool='quiz';fly3d(S.lon,S.lat,2.2,900);askQ()}
function askQ(){const Q=S.Q,q=Q.pool[Q.i];if(!q){showP(`<div class="e3h"><b>Quiz done</b></div><p class="e3f">${Q.score} of ${Q.pool.length} found on the first try.</p><div class="ract"><button class="btn pri" id="e3qa">Play again</button></div>`);$('#e3qa').onclick=()=>startQuiz(Q.kind);S.tool=null;return}
  S.lines.clear();showP(`<div class="e3h"><b>${Q.kind==='country'?'Fly to and click':Q.kind==='mountain'?'Find the mountain range':'Find the river'}</b><small>${Q.i+1} of ${Q.pool.length}</small></div><div class="e3big">${esc(q.n)}</div><small class="e3s">Turn the globe and click it. ${Q.score} right so far.</small><div class="ract"><button class="btn" id="e3qs">Show me</button></div>`);
  $('#e3qs').onclick=()=>reveal(q,false)}
function reveal(q,ok){const Q=S.Q;const ll=q.id?(INFO[q.id].lab||d3.geoCentroid(mainPart(FBY[q.id]))):q.pts[Math.floor(q.pts.length/2)];fly3d(ll[0],ll[1],q.id?.6:.45,1500);
  if(q.id){S.hover=q.id;drawHover(q.id)}else{for(const p of q.pts.filter((_,k)=>k%Math.max(1,Math.floor(q.pts.length/40))===0))marker(p,0x5fbf9a)}
  ok?sOk():sBad();if(ok&&!Q.tries)Q.score++;say(ok?`Yes, that’s ${q.n}!`:`Here is ${q.n}`);setTimeout(()=>{Q.i++;Q.tries=0;S.hover=null;drawHover(null);askQ()},2200)}
function quizAnswer(ll){const Q=S.Q,q=Q?.pool[Q.i];if(!q)return;let ok;if(q.id)ok=countryAt(ll)===q.id;else{const d=Math.min(...q.pts.map(p=>kmBetween(ll,p)));ok=d<(Q.kind==='river'?260:420)}
  if(ok)return reveal(q,true);Q.tries++;sBad();const id=countryAt(ll);say(q.id&&id?`That’s ${INFO[id].name}`:'Not quite. Try again.',1400);if(Q.tries>=3)reveal(q,false)}

/* ===== layers ===== */
const LN={labels:'Labels',states:'States & provinces',counties:'Counties & districts',cities:'Cities & towns',capitals:'Capitals',borders:'Borders',rivers:'Rivers',mountains:'Mountains',terrain:'Terrain',tz:'Time zones',pop:'Population glow',hist:'History borders',clouds:'Clouds',lights:'City lights'};
function layersP(){showP(`<div class="e3h"><b>Layers</b></div><div class="e3layers">${Object.keys(LN).map(k=>`<label class="${['states','counties','cities','capitals'].includes(k)?'e3sub':k==='labels'?'e3main':''}"><input type="checkbox" data-l="${k}" ${S.layers[k]?'checked':''}> ${LN[k]}</label>`).join('')}</div><label class="e3yr">History year <select id="e3yr">${[1880,1914,1938,1945,1960,1994].map(y=>`<option ${y===(S.histY||1914)?'selected':''}>${y}</option>`).join('')}</select></label><label class="e3yr">Terrain height <input type="range" id="e3th" min="1" max="3" step="0.25" value="${HOOK.e3dHeight?.()||1.5}"><span id="e3thv">${(HOOK.e3dHeight?.()||1.5)}x</span></label>`);
  const loadHist=async()=>{const y=S.histY||1914;try{const t=await (await fetch(`data/h${y}.json`)).json();S.histT=topojson.feature(t,t.objects[Object.keys(t.objects)[0]]).features}catch(e){S.histT=null;say('Couldn’t load the history map')}drawOverlay()};
  $('#e3th').oninput=e=>{HOOK.e3dSetHeight?.(+e.target.value);$('#e3thv').textContent=(+e.target.value)+'x'};
  $('#e3yr').onchange=e=>{S.histY=+e.target.value;if(!S.layers.hist){S.layers.hist=1;P.querySelector('[data-l="hist"]').checked=true}loadHist()};
  P.querySelectorAll('[data-l]').forEach(c=>c.onchange=async()=>{S.layers[c.dataset.l]=c.checked?1:0;if(c.dataset.l==='tz'&&c.checked&&!TZT)await HOOK.loadTZ().catch(()=>{});if(c.dataset.l==='hist'&&c.checked&&!S.histT)return loadHist();if(['borders','rivers','tz','pop','hist'].includes(c.dataset.l))drawOverlay()})}

/* ===== tool bar ===== */
box.querySelector('.e3tools').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;const same=b.classList.contains('on');
  box.querySelectorAll('.e3tools [data-t]').forEach(x=>x.classList.toggle('on',x===b&&!same));S.tool=null;S.lines.clear();showP('');if(same)return;tone(560,.06);
  if(t==='tours')tours();else if(t==='pin'){S.tool='pin';showP('<div class="e3h"><b>Pin drop</b></div><p class="e3f">Click anywhere on the globe to see the country, nearest city, elevation and local time.</p>')}
  else if(t==='measure'){S.tool='measure';S.mA=null;showP('<div class="e3h"><b>Measure</b></div><p class="e3f">Drag from one place to another.</p>')}
  else if(t==='size'){S.tool='size';sizeTool()}else if(t==='quiz')quiz();else if(t==='layers')layersP()});

/* ===== open / close ===== */
async function openE3D(){if(open)return;open=true;box.classList.add('on');document.body.classList.add('in3d');
  if(!S){box.querySelector('#e3load').classList.add('on');try{await build()}catch(e){open=false;box.classList.remove('on');document.body.classList.remove('in3d');box.querySelector('#e3load').classList.remove('on');toast('The 3D globe needs WebGL and an internet connection the first time.',3000);goMenu();return}box.querySelector('#e3load').classList.remove('on')}
  else frame();S.alt=4;fly3d(S.lon,S.lat,2.2,1800);say('Drag to move · scroll or pinch to zoom · right-drag or Shift-drag to tilt',4200)}
function closeE3D(noMenu){if(!open)return;open=false;box.classList.remove("on");document.body.classList.remove("in3d");showP("");if(MODE&&!noMenu)goMenu()}
{const base=HOOK.leave;HOOK.leave=()=>{base?.();if(open)closeE3D(true)}}
box.querySelector("#e3back").onclick=()=>closeE3D();
document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'&&!e.target.matches?.('input')){e.stopImmediatePropagation();if(P.classList.contains('on')){showP('');box.querySelectorAll('.e3tools .on').forEach(x=>x.classList.remove('on'));S.tool=null;S.lines.clear()}else closeE3D()}},true);
HOOK.explore3d=openE3D;

/* entry points: a mode in Learn, and a 3D button in the flat Explore */
if(!MODES.find(m=>m.k==='explore3d'))MODES.splice(MODES.findIndex(m=>m.g==='_'),0,{k:'explore3d',g:'Learn',world:1,t:'Explore 3D',d:'A real 3D globe: terrain, day and night, clouds, tours, measuring and quizzes.',ic:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18"/><path d="m7 15 3-4 2 2 2-3 3 5"/>'});
{const c=CATS.find(c=>c.k==='learn');if(c&&!c.m.includes('explore3d'))c.m.splice(1,0,'explore3d');SHORT.explore3d='Explore 3D'}
EXT.explore3d=()=>{G.type='explore3d';G.practice=true;G.noMissList=true;G.items=[];G.tick=()=>{};setTimeout(()=>{if(G&&G.type==='explore3d')openE3D()},200)};
$('#xbar')?.insertAdjacentHTML('beforeend','<button class="chip" id="go3d" title="Open the 3D globe">3D globe</button>');$('#go3d')&&($('#go3d').onclick=()=>openE3D());
}
