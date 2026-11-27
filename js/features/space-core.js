/* ---------- Space mode: one continuous zoom from your house to nearby galaxies ----------
   Positions are kept in meters (Astronomy Engine, J2000 equatorial frame) and drawn relative to a moving
   focus point at a scale that follows the camera, so every level stays sharp. three.js and Astronomy Engine
   load only when Space opens. Replaces the earlier Earth–Moon prototype (same no-cut start from the home globe). */
{
const T_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.180.0/three.module.min.js';
const A_URL='https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js';
const {LY,AU,BODIES,SPACECRAFT,HALLEY,STARS,GALAXIES}=window.SPACE;const KM=1e3,C=299792458,FOV=30,RAD=Math.PI/180;
let T=null,A=null,loading=null,S=null,open=false;
const loadLibs=()=>loading||(loading=Promise.all([import(T_URL).then(m=>{T=m}),window.Astronomy?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=A_URL;s.onload=ok;s.onerror=no;document.head.appendChild(s)})]).then(()=>{A=window.Astronomy}).catch(e=>{loading=null;throw e}));
HOOK.spaceLibs=loadLibs;
/* EQJ (x,y,z) -> three (x, z, -y); everything in meters */
const V=(x,y,z)=>new T.Vector3(x,z,-y);
const raDec=(ra,dec,d)=>{const a=ra*RAD,b=dec*RAD;return V(Math.cos(b)*Math.cos(a)*d,Math.cos(b)*Math.sin(a)*d,Math.sin(b)*d)};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const fmtDist=m=>m<1e3?Math.round(m)+' m':m<1e6?+(m/1e3).toPrecision(2)+' km':m<1e9?Math.round(m/1e3).toLocaleString('en-US')+' km':m<.05*AU?+(m/1e9).toPrecision(2)+' million km':m<.5*LY?+(m/AU).toPrecision(2)+' AU':+(m/LY).toPrecision(2)+' light-years';

/* ===== overlay ===== */
const box=document.createElement('div');box.id='space2';box.innerHTML=`<canvas id="s2c"></canvas><div class="sp-shade" id="s2shade"></div><div id="s2lab"></div>
 <div class="s2top"><button class="ib" id="s2back" title="Back to Earth" aria-label="Back to Earth"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><div><b id="s2lvl">Earth</b><small id="s2sub">Space</small></div>
  <div class="s2btns"><button class="chip" id="s2scale" title="Cinematic sizes or true scale">Cinematic</button><button class="chip" id="s2time">Time</button><button class="chip" id="s2pulse" title="Send a pulse of light from the Sun">Light pulse</button><button class="chip" id="s2layers">Layers</button><button class="chip" id="s2photo" title="Hide the controls and save a picture">Photo</button><button class="chip" id="s2list">Objects</button><button class="chip" id="s2sky">Your sky</button><span id="s2more"></span></div></div>
 <div class="s2card glass" id="s2card"></div>
 <div class="s2bot"><div class="s2bar"><i id="s2barl"></i><span id="s2bart"></span></div>
  <div class="s2pow"><button class="chip" id="s2play" title="Play the whole zoom out and back">▶ Powers of Ten</button><input type="range" id="s2z" min="1" max="23.3" step="0.01" aria-label="Zoom from your house to nearby galaxies"><span id="s2zl"></span></div></div>
 <div class="s2panel glass" id="s2panel"></div><div class="s2toast" id="s2toast"></div>`;
document.body.appendChild(box);
const $s=q=>box.querySelector(q),labBox=$s('#s2lab');
const stoast=(t,ms=2600)=>{const e=$s('#s2toast');e.innerHTML=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)};
const panel=h=>{const p=$s('#s2panel');p.innerHTML=h||'';p.classList.toggle('on',!!h)};

/* ===== levels (by log10 of camera distance in meters) ===== */
const LEVELS=[[1,'Your neighborhood','Powers of Ten starts at your house'],[4.2,'Your region',''],[6.6,'Earth',''],[8.3,'Earth and Moon','Real positions right now'],[10.6,'Inner solar system','Mercury to Mars'],[12.2,'Outer solar system','Jupiter to Neptune'],[13.4,'Edge of the solar system','Kuiper Belt, heliopause, the Voyagers'],[15.3,'Oort Cloud','A shell of icy bodies far beyond the planets'],[16.4,'Nearby stars','Our stellar neighbors'],[17.3,'Night sky','Constellations as seen from here'],[19.4,'Milky Way','Our home galaxy'],[21.9,'Nearby galaxies','The Local Group']];
const levelAt=lz=>{let L=LEVELS[0];for(const l of LEVELS)if(lz>=l[0])L=l;return L};
const POW=[[1,'10 m'],[3,'1 km'],[5,'100 km'],[7,'10,000 km'],[9,'1 million km'],[11,'1 AU'],[13,'100 AU'],[16,'1 light-year'],[18,'100 light-years'],[20,'10,000 light-years'],[22,'1 million light-years']];

/* ===== textures ===== */
function earthTexture(){const w=2048,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const GS=HOOK.gsty?.()||{sea:['#2e6f7e','#10303b'],land:'#e9e4d8',edge:'rgba(70,80,88,.45)'};
  const pr=d3.geoEquirectangular().scale(w/(2*Math.PI)).translate([w/2,h/2]),p=d3.geoPath(pr,x);x.fillStyle=GS.sea[1];x.fillRect(0,0,w,h);x.globalAlpha=.55;x.fillStyle=GS.sea[0];x.fillRect(0,0,w,h);x.globalAlpha=1;
  x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1.2;x.beginPath();p(d3.geoGraticule10());x.stroke();x.beginPath();for(const f of gFeats)p(f);x.fillStyle=GS.land;x.fill();x.strokeStyle=GS.edge;x.lineWidth=1.4;x.stroke();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function bandTexture(b){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');if(b.bands){const n=14;for(let k=0;k<n;k++){x.fillStyle=b.bands[k%b.bands.length];x.fillRect(0,k*128/n,256,128/n+1)}}else{x.fillStyle=b.color;x.fillRect(0,0,256,128);for(let k=0;k<60;k++){x.fillStyle=`rgba(0,0,0,${Math.random()*.08})`;x.beginPath();x.arc(Math.random()*256,Math.random()*128,2+Math.random()*10,0,7);x.fill()}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function glowTexture(inner,outer){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,inner);g.addColorStop(.3,outer);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function ringTex(){const c=document.createElement('canvas');c.width=256;c.height=1;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'rgba(230,210,170,0)');g.addColorStop(.15,'rgba(230,210,170,.55)');g.addColorStop(.55,'rgba(210,190,150,.8)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(200,180,140,.6)');g.addColorStop(1,'rgba(200,180,140,0)');x.fillStyle=g;x.fillRect(0,0,256,1);return new T.CanvasTexture(c)}

/* ===== build ===== */
function build(){const ren=new T.WebGLRenderer({canvas:$s('#s2c'),antialias:true,alpha:true,logarithmicDepthBuffer:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<=760?1.25:2));ren.setClearColor(0,0);ren.autoClear=false;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1e-3,1e9),sky=new T.Scene(),skyCam=new T.PerspectiveCamera(FOV,1,.1,5000);
  scene.add(new T.AmbientLight(0xffffff,.08));const sunLight=new T.PointLight(0xfff4e0,3.2,0,0);scene.add(sunLight);
  const objs={};const mk=(b)=>{let mesh;if(b.id==='earth'){mesh=new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshLambertMaterial({map:earthTexture(),emissive:0xffffff,emissiveIntensity:1}));mesh.material.emissiveMap=mesh.material.map}
    else if(b.id==='sun'){mesh=new T.Mesh(new T.SphereGeometry(1,64,48),new T.MeshBasicMaterial({color:0xffe2a0}));const g=new T.Sprite(new T.SpriteMaterial({map:glowTexture('rgba(255,236,190,1)','rgba(255,180,90,.45)'),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));g.scale.setScalar(6);mesh.add(g)}
    else mesh=new T.Mesh(new T.SphereGeometry(1,48,32),new T.MeshLambertMaterial({map:bandTexture(b)}));
    if(b.rings){const r=new T.Mesh(new T.RingGeometry(1.25,2.3,96),new T.MeshBasicMaterial({map:ringTex(),side:T.DoubleSide,transparent:true,depthWrite:false}));const uv=r.geometry.attributes.uv,pos=r.geometry.attributes.position;for(let k=0;k<uv.count;k++){const l=Math.hypot(pos.getX(k),pos.getY(k));uv.setXY(k,(l-1.25)/1.05,.5)}r.rotation.x=-Math.PI/2+.47;mesh.add(r)}
    scene.add(mesh);objs[b.id]={b,mesh,pos:new T.Vector3()};return objs[b.id]};
  BODIES.forEach(mk);
  /* helio group: things drawn straight from meter coordinates (orbits, belts, heliosphere) */
  const helio=new T.Group();scene.add(helio);const orbits={};
  const ptsMat=(c,s=1.5,o=.6)=>new T.PointsMaterial({color:c,size:s,sizeAttenuation:false,transparent:true,opacity:o,depthWrite:false});
  const cloud=(n,f,c,s,o)=>{const p=new Float32Array(n*3);for(let k=0;k<n;k++){const v=f(k);p[k*3]=v.x;p[k*3+1]=v.y;p[k*3+2]=v.z}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));return new T.Points(g,ptsMat(c,s,o))};
  const ecl=new T.Matrix4().makeRotationX(23.44*RAD);/* ecliptic plane tilted inside the equatorial frame */
  const ring=(r1,r2,th)=>()=>{const a=Math.random()*2*Math.PI,r=(r1+Math.random()*(r2-r1))*AU;return new T.Vector3(Math.cos(a)*r,(Math.random()-.5)*th*AU,-Math.sin(a)*r).applyMatrix4(ecl)};
  const belts={ast:cloud(4000,ring(2.15,3.3,.25),0xb8a888,1.2,.55),kuiper:cloud(5000,ring(30,50,4),0x9fb6c8,1.2,.45),oort:cloud(6000,()=>{const u=Math.random()*2-1,a=Math.random()*2*Math.PI,r=(2000+Math.random()*98000)*AU;return new T.Vector3(Math.sqrt(1-u*u)*Math.cos(a)*r,u*r,Math.sqrt(1-u*u)*Math.sin(a)*r)},0x8fa7bf,1,.35)};
  Object.values(belts).forEach(o=>helio.add(o));
  const helioPause=new T.Mesh(new T.SphereGeometry(120*AU,48,32),new T.MeshBasicMaterial({color:0x6fb0d8,wireframe:true,transparent:true,opacity:.06,depthWrite:false}));helio.add(helioPause);
  const pulse=new T.Mesh(new T.SphereGeometry(1,48,32),new T.MeshBasicMaterial({color:0xfff0b0,wireframe:true,transparent:true,opacity:.18,depthWrite:false}));pulse.visible=false;helio.add(pulse);
  /* nearby stars and galaxies */
  const starGlow=glowTexture('rgba(255,255,255,1)','rgba(200,220,255,.35)');
  const stars=STARS.map(s=>{const sp=new T.Sprite(new T.SpriteMaterial({map:starGlow,color:/red|orange/.test(s.type)?0xffc9a0:/white|blue/.test(s.type)?0xcfe0ff:0xfff2d8,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));scene.add(sp);return{s,sp,pos:raDec(s.ra,s.dec,s.ly*LY)}});
  const mwPos=raDec(266.4,-28.94,26700*LY);const ngp=raDec(192.86,27.13,1).normalize();const gx=mwPos.clone().normalize().multiplyScalar(-1);const gy=ngp.clone().cross(gx).normalize();
  const mw=new T.Group();scene.add(mw);{const n=innerWidth<=760?9000:20000,p=new Float32Array(n*3),col=new Float32Array(n*3);for(let k=0;k<n;k++){const arm=k%4,t=Math.random();const r=(Math.pow(Math.random(),.6)*50000+800)*LY;const ang=arm*Math.PI/2+Math.log(r/(800*LY))*1.6+(Math.random()-.5)*.55;const bulge=Math.random()<.18;const rr=bulge?Math.random()*6000*LY:r;
    const v=gx.clone().multiplyScalar(Math.cos(ang)*rr).add(gy.clone().multiplyScalar(Math.sin(ang)*rr)).add(ngp.clone().multiplyScalar((Math.random()-.5)*(bulge?3000:900)*LY));p.set([v.x,v.y,v.z],k*3);const warm=bulge||Math.random()<.3;col.set(warm?[1,.86,.7]:[.75,.85,1],k*3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(col,3));mw.add(new T.Points(g,new T.PointsMaterial({size:1.4,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending})))}
  const galGlow=glowTexture('rgba(255,245,230,.9)','rgba(170,180,230,.35)');const gals=GALAXIES.filter(g=>g.id!=='mw').map(g=>{const sp=new T.Sprite(new T.SpriteMaterial({map:galGlow,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));scene.add(sp);return{g,sp,pos:raDec(g.ra,g.dec,g.ly*LY)}});
  /* spacecraft + comet markers */
  const dotMat=c=>new T.SpriteMaterial({map:glowTexture('rgba(255,255,255,1)','rgba(255,255,255,.2)'),color:c,depthWrite:false,transparent:true});
  const craft=Object.fromEntries(SPACECRAFT.map(c=>{const sp=new T.Sprite(dotMat(0x7fe3ff));scene.add(sp);return[c.id,{c,sp,pos:new T.Vector3()}]}));
  const halley={sp:new T.Sprite(dotMat(0xbfe8ff)),pos:new T.Vector3()};scene.add(halley.sp);
  S={ren,scene,cam,sky,skyCam,sunLight,objs,helio,orbits,belts,helioPause,pulse,stars,mw,mwPos,gals,craft,halley,lz:7.5,lzT:7.5,dir:new T.Vector3(0,0,1),up:new T.Vector3(0,1,0),ox:0,oy:0,
    cine:true,tOff:0,tRate:0,layers:{orbits:1,labels:1,cons:1,belts:1},anchor:null,anchorT:0,home:homeLoc(),lab:[],skyReady:false};
  buildOrbits();buildLabels();loadSky()}
function homeLoc(){const s=store.get('spaceHome',null);if(s)return s;let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}const c=LIST.find(i=>i.quiz&&i.tz===tz)||INFO.USA;return{lat:c.capLL[1],lon:c.capLL[0],name:c.cap[0]+' (approximate)'}}

/* ===== sky background: stars to magnitude 6 and constellation lines (d3-celestial data) ===== */
async function loadSky(){try{const get=n=>fetch(window.SPACE.CEL+n).then(r=>r.json());const [st,cl,cn]=await Promise.all([get('stars.6.json'),get('constellations.lines.json'),get('constellations.json')]);
  const R=1000,n=st.features.length,p=new Float32Array(n*3),col=new Float32Array(n*3),sz=[];st.features.forEach((f,k)=>{const [ra,dec]=f.geometry.coordinates;const v=raDec(ra<0?ra+360:ra,dec,R);p.set([v.x,v.y,v.z],k*3);const bv=+f.properties.bv||.6;const c=bv<0?[.75,.85,1]:bv<.6?[1,1,1]:bv<1.2?[1,.92,.78]:[1,.78,.6];const b=Math.max(.25,Math.min(1,(6.5-f.properties.mag)/6));col.set(c.map(x=>x*b),k*3)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(col,3));S.sky.add(new T.Points(g,new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false})));
  const lp=[];for(const f of cl.features)for(const line of f.geometry.coordinates)for(let k=0;k<line.length-1;k++){const a=line[k],b=line[k+1];lp.push(raDec(a[0]<0?a[0]+360:a[0],a[1],R*.99),raDec(b[0]<0?b[0]+360:b[0],b[1],R*.99))}
  S.consLines=new T.LineSegments(new T.BufferGeometry().setFromPoints(lp),new T.LineBasicMaterial({color:0x7fb2d6,transparent:true,opacity:.35}));S.sky.add(S.consLines);
  S.consData={lines:cl,names:cn};for(const f of cn.features){const c=f.geometry.coordinates;addLabel('cons',f.properties.name,()=>raDec(c[0]<0?c[0]+360:c[0],c[1],R*.98),{id:f.id,sky:1})}S.skyReady=true;HOOK.spaceSkyReady?.()}catch(e){}}

/* ===== positions for the current (simulated) time ===== */
const simDate=()=>new Date(Date.now()+S.tOff*864e5);
function helioM(body,d){const v=A.HelioVector(A.Body[body],d);return V(v.x*AU,v.y*AU,v.z*AU)}
function kepler(el,d){const n=2*Math.PI/(el.P*365.25*864e5);let M=n*(d-el.tp);M=((M%(2*Math.PI))+2*Math.PI)%(2*Math.PI);let E=M;for(let k=0;k<12;k++)E=E-(E-el.e*Math.sin(E)-M)/(1-el.e*Math.cos(E));
  const xv=el.a*(Math.cos(E)-el.e),yv=el.a*Math.sqrt(1-el.e*el.e)*Math.sin(E),v=Math.atan2(yv,xv),r=Math.hypot(xv,yv);const O=el.node*RAD,w=el.peri*RAD,i=el.i*RAD;
  const xe=r*(Math.cos(O)*Math.cos(v+w)-Math.sin(O)*Math.sin(v+w)*Math.cos(i)),ye=r*(Math.sin(O)*Math.cos(v+w)+Math.cos(O)*Math.sin(v+w)*Math.cos(i)),ze=r*Math.sin(v+w)*Math.sin(i);const ep=23.4393*RAD;
  return V(xe*AU,(ye*Math.cos(ep)-ze*Math.sin(ep))*AU,(ye*Math.sin(ep)+ze*Math.cos(ep))*AU)}
function update(){const d=simDate();const O=S.objs;
  for(const k in O){const b=O[k].b;if(b.body)O[k].pos.copy(b.id==='sun'?new T.Vector3():helioM(b.body,d))}
  const gm=A.GeoVector(A.Body.Moon,d,true);O.moon.pos.copy(O.earth.pos).add(V(gm.x*AU,gm.y*AU,gm.z*AU));S.moonRel=V(gm.x*AU,gm.y*AU,gm.z*AU);
  const jm=A.JupiterMoons(d);for(const id of ['io','europa','ganymede','callisto']){const m=jm[id];O[id].rel=V(m.x*AU,m.y*AU,m.z*AU);O[id].pos.copy(O.jupiter.pos).add(O[id].rel)}
  const sN=raDec(40.58,83.54,1).normalize(),sx=new T.Vector3(1,0,0).cross(sN).normalize(),sy=sN.clone().cross(sx);
  for(const id of ['titan','enceladus']){const o=O[id].b.orbit,ang=2*Math.PI*(((d-Date.UTC(2000,0,1))/864e5)/o.P+o.ph);O[id].rel=sx.clone().multiplyScalar(Math.cos(ang)*o.a*KM).add(sy.clone().multiplyScalar(Math.sin(ang)*o.a*KM));O[id].pos.copy(O.saturn.pos).add(O[id].rel)}
  S.gast=A.SiderealTime(d);S.halley.pos.copy(kepler(HALLEY,+d));
  const E=O.earth.pos,yrs=(d-Date.UTC(2025,10,25))/(365.25*864e5);
  S.craft.jwst.pos.copy(E).add(E.clone().normalize().multiplyScalar(1.5e9));
  for(const id of ['v1','v2']){const c=S.craft[id].c;S.craft[id].pos.copy(raDec(c.ra,c.dec,(c.au0+c.rate*yrs)*AU))}
  const iss=S.iss||{lat:0,lon:-S.gast*15+((Date.now()/1000/5560)%1)*360,alt:420};S.craft.iss.pos.copy(E).add(geoToEq(iss.lat,iss.lon,6371e3+iss.alt*1e3))}
function geoToEq(lat,lon,r){const ra=(lon+S.gast*15)*RAD,b=lat*RAD;return V(Math.cos(b)*Math.cos(ra)*r,Math.cos(b)*Math.sin(ra)*r,Math.sin(b)*r)}
async function pollISS(){if(!open)return;try{const j=await (await fetch('https://api.wheretheiss.at/v1/satellites/25544')).json();S.iss={lat:j.latitude,lon:j.longitude,alt:j.altitude};S.issLive=true}catch(e){S.issLive=false}setTimeout(pollISS,10000)}
function buildOrbits(){const d0=Date.now();for(const b of BODIES)if(b.body&&b.id!=='sun'){const P=({mercury:.241,venus:.615,earth:1,mars:1.881,jupiter:11.86,saturn:29.46,uranus:84.01,neptune:164.8,pluto:248})[b.id];const pts=[];for(let k=0;k<=180;k++)pts.push(helioM(b.body,new Date(d0+k/180*P*365.25*864e5)));
  const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:new T.Color(b.color),transparent:true,opacity:.35,depthWrite:false}));S.helio.add(l);S.orbits[b.id]=l}
  const hp=[];for(let k=0;k<=360;k++)hp.push(kepler(HALLEY,Date.UTC(1986,1,9)+k/360*HALLEY.P*365.25*864e5));const hl=new T.Line(new T.BufferGeometry().setFromPoints(hp),new T.LineBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.25}));S.helio.add(hl);S.orbits.halley=hl}

/* ===== labels (click any to open its card) ===== */
function addLabel(kind,name,posFn,o={}){const el=document.createElement('button');el.className='s2l '+kind;el.textContent=name;labBox.appendChild(el);const L={kind,name,posFn,el,...o};el.onclick=e=>{e.stopPropagation();HOOK.spaceCard?.(L)};S.lab.push(L);return L}
function buildLabels(){for(const k in S.objs){const o=S.objs[k];addLabel(o.b.kind==='moon'?'moon':o.b.kind==='star'?'sun':'planet',o.b.name,()=>o.pos,{id:k,obj:o})}
  for(const k in S.craft){const c=S.craft[k];addLabel('craft',c.c.name.replace('International Space Station','ISS').replace('James Webb Space Telescope','James Webb'),()=>c.pos,{id:k,craft:c.c})}
  addLabel('comet',HALLEY.name,()=>S.halley.pos,{id:'halley',comet:HALLEY});
  for(const s of S.stars)addLabel('star',s.s.name,()=>s.pos,{star:s.s});for(const g of S.gals)addLabel('galaxy',g.g.name,()=>g.pos,{gal:g.g});addLabel('galaxy','Milky Way center',()=>S.mwPos,{gal:GALAXIES[0]});
  addLabel('belt','Asteroid Belt',()=>raDec(0,0,2.7*AU).applyMatrix4(new T.Matrix4().makeRotationX(23.44*RAD)),{belt:'ast'});addLabel('belt','Kuiper Belt',()=>raDec(90,23,42*AU),{belt:'kuiper'});addLabel('belt','Oort Cloud',()=>raDec(200,30,30000*AU),{belt:'oort'});addLabel('belt','Heliopause',()=>raDec(255,10,120*AU),{belt:'helio'});
  S.youLab=addLabel('you','You are here',()=>S.objs.earth.pos.clone().add(geoToEq(S.home.lat,S.home.lon,6371e3)),{you:1})}

/* ===== camera: focus point moves smoothly with the zoom level ===== */
function autoFocus(lz){const O=S.objs,E=O.earth.pos,home=E.clone().add(geoToEq(S.home.lat,S.home.lon,6371e3)),sun=new T.Vector3(),lg=S.mwPos.clone().lerp(S.gals.find(g=>g.g.id==='m31').pos,.33);
  let f=home.clone().lerp(E,smooth(5.6,7.2,lz));f.lerp(sun,smooth(9.6,11.4,lz));f.lerp(S.mwPos,smooth(19.2,20.6,lz));f.lerp(lg,smooth(22,23.2,lz));return f}
function focus(){const auto=autoFocus(S.lz);if(!S.anchor)return auto;const p=(S.anchor.obj?.drawPos||S.anchor.posFn()).clone();const k=S.anchorT;return auto.clone().lerp(p,k)}
function frame(t=0){if(!open)return;requestAnimationFrame(frame);const w=innerWidth,h=innerHeight;if(S.wh!==w+'x'+h){S.wh=w+'x'+h;S.ren.setSize(w,h,false);S.cam.aspect=S.skyCam.aspect=w/h;S.skyCam.updateProjectionMatrix()}
  if(S.tRate){S.tOff+=S.tRate/60;HOOK.spaceTime?.()}update();
  if(!S.tw)S.lz+=(S.lzT-S.lz)*(window.__set?.rm?1:.06);else{const u=Math.min(1,(t-S.tw.t0)/S.tw.ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;S.lz=S.tw.a+(S.tw.b-S.tw.a)*e;S.ox=S.tw.ox*(1-smooth(0,.35,u))*(S.tw.back?0:1)+(S.tw.back?S.tw.ox*smooth(.6,1,u):0);S.oy=S.tw.oy*(1-smooth(0,.35,u))*(S.tw.back?0:1)+(S.tw.back?S.tw.oy*smooth(.6,1,u):0);if(u>=1){const d=S.tw.done;S.tw=null;S.lzT=S.lz;d?.()}}
  if(S.anchor&&S.anchorT<1)S.anchorT=Math.min(1,S.anchorT+.025);
  if(S.lz>9.8&&S.lz<16.5&&!S.tw?.back&&performance.now()-(S.dragT||0)>4000){const eN=new T.Vector3(0,Math.cos(23.44*RAD),Math.sin(23.44*RAD)),hz=S.dir.clone().sub(eN.clone().multiplyScalar(S.dir.dot(eN)));if(hz.lengthSq()<1e-6)hz.set(1,0,0);hz.normalize();const tgt=eN.multiplyScalar(Math.sin(52*RAD)).add(hz.multiplyScalar(Math.cos(52*RAD)));S.dir.lerp(tgt,window.__set?.rm?1:.025).normalize()}/* look down on the planets from above their plane */
  const F=focus(),D=Math.pow(10,S.lz),unit=D/10;S.F=F;S.unit=unit;
  const camPos=S.dir.clone().multiplyScalar(10);S.cam.position.copy(camPos);S.cam.up.copy(S.up);S.cam.lookAt(0,0,0);S.cam.near=.01;S.cam.far=1e10;S.cam.aspect=w/h;S.cam.setViewOffset(w,h,S.ox,S.oy,w,h);S.cam.updateProjectionMatrix();
  S.skyCam.quaternion.copy(S.cam.quaternion);
  const rel=p=>p.clone().sub(F).divideScalar(unit),pxPerUnit=h/(2*10*Math.tan(FOV*RAD/2));S.pxPerM=pxPerUnit/unit;
  /* bodies with cinematic size */
  const mag=(R)=>S.cine?Math.max(1,Math.min(3000,D/(R*900))):1;
  for(const k in S.objs){const o=S.objs[k],b=o.b,R=b.r*KM;let p=o.pos;const pm=b.parent&&S.cine?mag(S.objs[b.parent].b.r*KM)*1.4:1;if(b.parent&&pm>1)p=S.objs[b.parent].pos.clone().add((o.rel||S.moonRel).clone().multiplyScalar(pm));o.drawPos=p;
    const r=R*mag(R)*(b.id==='sun'&&S.cine?Math.min(1,Math.max(.03,1/Math.sqrt(mag(R)))):1);o.mesh.position.copy(rel(p));o.mesh.scale.setScalar(r/unit);o.mesh.visible=r/unit*pxPerUnit/10>.15||k==='sun'}
  S.objs.earth.mesh.rotation.y=S.gast*15*RAD;S.objs.saturn.mesh.rotation.y=.3;
  S.sunLight.position.copy(rel(new T.Vector3()));
  S.helio.position.copy(rel(new T.Vector3()));S.helio.scale.setScalar(1/unit);
  for(const k in S.orbits)S.orbits[k].visible=S.layers.orbits&&S.lz>9.4&&S.lz<15.5;S.belts.ast.visible=S.layers.belts&&S.lz>10&&S.lz<14;S.belts.kuiper.visible=S.layers.belts&&S.lz>12&&S.lz<16;S.belts.oort.visible=S.layers.belts&&S.lz>14.5&&S.lz<17.8;S.helioPause.visible=S.lz>12.8&&S.lz<16;
  if(S.pulseT0!=null){const r=C*((performance.now()-S.pulseT0)/1000)*S.pulseK;S.pulse.visible=true;S.pulse.scale.setScalar(r);HOOK.spacePulse?.(r);if(r>60*AU){S.pulseT0=null;S.pulse.visible=false}}
  const spr=(sp,p,px,on=true)=>{sp.visible=on;if(!on)return;sp.position.copy(rel(p));sp.scale.setScalar(px/pxPerUnit*(sp.position.distanceTo(S.cam.position)/10))};
  for(const s of S.stars)spr(s.sp,s.pos,s.s.ly<50?7:5,S.lz>15&&S.lz<20.5);for(const g of S.gals)spr(g.sp,g.pos,g.g.id==='m31'?26:14,S.lz>20.3);
  S.mw.position.copy(rel(S.mwPos));S.mw.scale.setScalar(1/unit);S.mw.visible=S.lz>18.6;
  for(const k in S.craft)spr(S.craft[k].sp,S.craft[k].pos,4,k==='iss'?S.lz<8.2:k==='jwst'?S.lz>8&&S.lz<11:S.lz>12.4&&S.lz<15.8);spr(S.halley.sp,S.halley.pos,4,S.lz>10.5&&S.lz<14.5);
  /* draw: sky first, then the scene on top */
  S.ren.clear();if(S.skyReady){S.consLines.visible=S.layers.cons&&S.lz>15.4&&S.lz<19.5;S.ren.render(S.sky,S.skyCam);S.ren.clearDepth()}S.ren.render(S.scene,S.cam);
  labels(F,unit,pxPerUnit);hud();
  {const sh=$s('#s2shade');const e=S.objs.earth,v=e.mesh.position.clone().project(S.cam),er=e.mesh.scale.x*pxPerUnit*10/e.mesh.position.distanceTo(S.cam.position);const o=S.homeR?Math.max(0,Math.min(1,(er/S.homeR-.55)/.45)):0;sh.style.opacity=o;if(o>0){sh.style.left=((v.x+1)/2*w-er)+'px';sh.style.top=((1-v.y)/2*h-er)+'px';sh.style.width=sh.style.height=2*er+'px'}}}
function labels(F,unit,ppu){const w=innerWidth,h=innerHeight;const lz=S.lz;for(const L of S.lab){let show=S.layers.labels;if(show){
    if(L.kind==='planet'||L.kind==='sun')show=lz>7.6&&lz<16.2;else if(L.kind==='moon')show=L.id==='moon'?lz>7.8&&lz<11:lz>9.2&&lz<12.4&&(S.cine||lz<10.2);else if(L.kind==='craft')show=L.id==='iss'?lz<8.2:L.id==='jwst'?lz>8&&lz<11:lz>12.4&&lz<15.8;
    else if(L.kind==='comet')show=lz>10.5&&lz<14.5;else if(L.kind==='star')show=lz>15&&lz<20.5&&(L.star.ly<50||lz>17.2);else if(L.kind==='galaxy')show=lz>20.3||(L.gal.id==='mw'&&lz>19);else if(L.kind==='cons')show=S.layers.cons&&lz>15.4&&lz<19.5;
    else if(L.kind==='belt')show=S.layers.belts&&(L.belt==='ast'?lz>10.6&&lz<13:L.belt==='kuiper'?lz>12.5&&lz<15.5:L.belt==='oort'?lz>15&&lz<17.5:lz>13&&lz<15.6);else if(L.kind==='you')show=lz<7.4}
    if(show){const p=L.sky?L.posFn().clone().applyQuaternion(new T.Quaternion()).project(S.skyCam):(L.obj?.drawPos?L.obj.drawPos:L.posFn()).clone().sub(F).divideScalar(unit).project(S.cam);if(p.z>1||Math.abs(p.x)>1.05||Math.abs(p.y)>1.05)show=false;else{L.sx=(p.x+1)/2*w;L.sy=(1-p.y)/2*h;L.el.style.transform=`translate(${L.sx}px,${L.sy}px) translate(-50%,${L.sky?'-50%':'10px'})`}}
    L.vis=!!show}
  /* less clutter: only the most important labels at each level; more appear as you get closer */
  const pri=L=>L===S.anchor?100:L.kind==='sun'||L.kind==='planet'?10:L.kind==='galaxy'?9:L.id==='moon'?8:L.kind==='you'?7:L.star?(L.star.ly<12||/Sirius|Polaris|Betelgeuse|Vega|Arcturus|Rigel/.test(L.star.name)?6:3):L.kind==='craft'||L.kind==='comet'?5:L.kind==='belt'?4:L.kind==='moon'?4:2;
  const cap=innerWidth<=760?8:14,vis=S.lab.filter(L=>L.vis&&L.kind!=='cons').sort((a,b)=>pri(b)-pri(a)||Math.hypot(a.sx-w/2,a.sy-h/2)-Math.hypot(b.sx-w/2,b.sy-h/2));const keep=new Set(vis.slice(0,cap));
  const cons=S.lab.filter(L=>L.vis&&L.kind==='cons').sort((a,b)=>Math.hypot(a.sx-w/2,a.sy-h/2)-Math.hypot(b.sx-w/2,b.sy-h/2)).slice(0,innerWidth<=760?10:22);cons.forEach(L=>keep.add(L));
  for(const L of S.lab)L.el.classList.toggle('on',keep.has(L))}
function hud(){const L=levelAt(S.lz);$s('#s2lvl').textContent=S.anchor&&S.anchorT>.8?S.anchor.name:L[1];$s('#s2sub').textContent=(L[2]||'')+(S.tOff?` · ${simDate().toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}`:'');
  const z=$s('#s2z');if(document.activeElement!==z)z.value=S.lz;let p=POW[0];for(const q of POW)if(S.lz>=q[0]-.5)p=q;$s('#s2zl').textContent=p[1];
  const mpp=1/S.pxPerM,target=mpp*120,pw=Math.pow(10,Math.floor(Math.log10(target)));let nice=pw;for(const m of [1,2,5])if(m*pw<=target)nice=m*pw;$s('#s2barl').style.width=nice/mpp+'px';$s('#s2bart').textContent=fmtDist(nice)+(S.cine&&S.lz>7.6&&S.lz<16?' · sizes enlarged':'')}

/* ===== input ===== */
{let d=null;const c=$s('#s2c');c.addEventListener('pointerdown',e=>{if(!open||S.tw)return;d={x:e.clientX,y:e.clientY,m:0};try{c.setPointerCapture(e.pointerId)}catch(_){}});
 c.addEventListener("pointermove",e=>{if(!d)return;S.dragT=performance.now();const dx=e.clientX-d.x,dy=e.clientY-d.y;d.m+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;const q=new T.Quaternion().setFromAxisAngle(S.up,-dx*.005);S.dir.applyQuaternion(q);const right=S.dir.clone().cross(S.up).normalize();const q2=new T.Quaternion().setFromAxisAngle(right,-dy*.005);const nd=S.dir.clone().applyQuaternion(q2);if(Math.abs(nd.dot(S.up))<.985)S.dir.copy(nd);S.dir.normalize()});
 c.addEventListener('pointerup',()=>{d=null});
 c.addEventListener('wheel',e=>{if(!open||S.tw)return;e.preventDefault();S.lzT=Math.max(1,Math.min(23.3,S.lzT+e.deltaY*.0015));if(S.anchor&&Math.abs(S.lzT-S.anchorLz)>1.5)S.anchor=null},{passive:false})}
$s('#s2z').oninput=e=>{S.lzT=+e.target.value;S.anchor=null;S.playing=false};
$s('#s2scale').onclick=e=>{S.cine=!S.cine;e.target.textContent=S.cine?'Cinematic':'True scale';e.target.classList.toggle('on',!S.cine);stoast(S.cine?'Cinematic scale: planets and moons are enlarged so you can see them':'True scale: real sizes and distances. Most things become specks.',3200)};
$s('#s2play').onclick=()=>{if(S.playing){S.playing=false;return}S.playing=true;S.anchor=null;const go=(to,ms,next)=>{S.tw={a:S.lz,b:to,t0:performance.now(),ms,ox:0,oy:0,done:()=>{if(S.playing)next?.();else S.playing=false}}};S.lz=1;go(23.2,48000,()=>setTimeout(()=>go(7.6,22000,()=>{S.playing=false}),1500));stoast('From your house out to the galaxies and back',3000)};
$s('#s2layers').onclick=()=>panel(`<div class="e3h"><b>Layers</b></div><div class="e3layers">${[['orbits','Orbits'],['labels','Labels'],['cons','Constellations'],['belts','Belts and clouds']].map(([k,n])=>`<label><input type="checkbox" data-sl="${k}" ${S.layers[k]?'checked':''}> ${n}</label>`).join('')}</div><div class="ract"><button class="btn" data-x>Close</button></div>`)||bindPanel();
function bindPanel(){box.querySelectorAll('[data-sl]').forEach(c=>c.onchange=()=>{S.layers[c.dataset.sl]=c.checked?1:0});box.querySelectorAll('#s2panel [data-x]').forEach(b=>b.onclick=()=>panel(''))}
const tl=()=>{const s=S.tOff;return Math.abs(s)<.5?'now':(s>0?'+':'−')+(Math.abs(s)>=365?(Math.abs(s)/365.25).toFixed(1)+' years':Math.round(Math.abs(s))+' days')};
$s('#s2time').onclick=()=>{panel(`<div class="e3h"><b>Time dial</b><small id="s2tl">${tl()}</small></div><input type="range" id="s2td" min="-3650" max="3650" step="1" value="${Math.max(-3650,Math.min(3650,S.tOff))}"><div class="ract"><button class="btn" data-r="-30">◀◀</button><button class="btn" data-r="0">Pause</button><button class="btn" data-r="1">▶ 1 day/s</button><button class="btn" data-r="30">▶▶ 30 days/s</button><button class="btn" data-now>Now</button></div><small class="e3s">Drag to scrub planet and Moon positions up to 10 years either way.</small>`);
  $s('#s2td').oninput=e=>{S.tOff=+e.target.value;S.tRate=0;$s('#s2tl').textContent=tl()};box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.tRate=+b.dataset.r});box.querySelector('[data-now]').onclick=()=>{S.tOff=0;S.tRate=0;$s('#s2td').value=0;$s('#s2tl').textContent='now'};
  HOOK.spaceTime=()=>{const l=$s('#s2tl');if(l)l.textContent=tl();const r=$s('#s2td');if(r)r.value=Math.max(-3650,Math.min(3650,S.tOff))}};
$s('#s2pulse').onclick=()=>{S.pulseT0=performance.now();S.pulseK=900;S.pulseHit=new Set();if(S.lz<10.4||S.lz>13.5)S.lzT=11.8;S.anchor=null;tone(880,.3,'sine',.04);stoast('Light leaves the Sun… (shown 900 times faster than real)',3000);
  HOOK.spacePulse=r=>{for(const id of ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']){const dd=S.objs[id].pos.length();if(r>=dd&&!S.pulseHit.has(id)){S.pulseHit.add(id);const s=dd/C;stoast(`Light reaches <b>${S.objs[id].b.name}</b> after ${s<3600?Math.floor(s/60)+' min '+Math.round(s%60)+' s':(s/3600).toFixed(1)+' hours'}`,2600);tone(660+S.pulseHit.size*40,.12,'sine',.03)}}}};
$s('#s2photo').onclick=()=>{box.classList.add('photo');setTimeout(()=>{try{S.ren.render(S.scene,S.cam);const a=document.createElement('a');a.href=$s('#s2c').toDataURL('image/png');a.download=`terra-atlas-space-${Date.now()}.png`;a.click()}catch(e){}stoast('Picture saved. Tap anywhere to bring the controls back.',2600)},120)};
box.addEventListener('click',e=>{if(box.classList.contains('photo')&&e.target.id==='s2c')box.classList.remove('photo')});

/* ===== fly to an object (used by cards, games and search) ===== */
HOOK.spaceFly=(L,lz)=>{S.anchor=L;S.anchorT=0;S.anchorLz=lz;S.lzT=lz};
HOOK.spaceAPI=()=>({S,T,A,levelAt,fmtDist,simDate,raDec,stoast,panel,bindPanel,box,$s});

/* ===== open and close, starting exactly over the home globe ===== */
function homePose(){const w=innerWidth,h=innerHeight,L=gL&&gL.r>0?gL:gLayout('sHub'),tf=Math.tan(FOV*RAD/2),q=(2*L.r/h)*tf,R=6371e3,D=R*Math.sqrt(1+1/(q*q));S.homeR=L.r;
  const lon=-gRot[0],lat=-gRot[1];S.dir.copy(geoToEq(lat,lon,1)).normalize();S.up.set(0,1,0);const lz=Math.log10(D);return{lz:isFinite(lz)?lz:7.7,ox:w/2-L.cx,oy:h/2-L.cy}}
async function enter(){if(open)return;const pill=document.querySelector('.pill.spc');pill?.classList.add('load');
  try{await loadLibs();if(!gFeats)throw 0;if(!S)build()}catch(e){pill?.classList.remove('load');toast('Space needs an internet connection the first time',2400);return}
  pill?.classList.remove('load');open=true;update();S.anchor=null;S.saved=gRot.slice();const hp=homePose();S.lz=S.lzT=hp.lz;S.ox=hp.ox;S.oy=hp.oy;
  box.classList.add('on');requestAnimationFrame(frame);tone(392,.3,'sine',.03);tone(587,.4,'sine',.025,.12);pollISS();
  setTimeout(()=>{box.classList.add('fadein');document.body.classList.add('inspace2');S.tw={a:hp.lz,b:9.2,t0:performance.now(),ms:window.__set?.rm?1:4200,ox:hp.ox,oy:hp.oy}},60);HOOK.spaceOpened?.()}
function leave(){if(!open)return;panel('');HOOK.spaceClosed?.();const hp=homePose();S.anchor=null;S.playing=false;S.tw={a:S.lz,b:hp.lz,t0:performance.now(),ms:window.__set?.rm?1:3200,ox:hp.ox,oy:hp.oy,back:1,done:()=>{gRot=S.saved.slice();gTarget=null;document.body.classList.remove('inspace2');box.classList.remove('fadein');setTimeout(()=>{box.classList.remove('on','photo');open=false},260)}};
  S.dir.copy(geoToEq(-S.saved[1],-S.saved[0],1)).normalize();S.up.set(0,1,0)}
HOOK.space=enter;HOOK.spaceLeave=leave;HOOK.spaceOpen=()=>open;
$s('#s2back').onclick=leave;
document.addEventListener('keydown',e=>{if(!open||e.target.matches?.('input,select'))return;if(e.key==='Escape'){e.stopImmediatePropagation();if(HOOK.spaceEsc?.())return;if($s('#s2panel').classList.contains('on'))panel('');else if($s('#s2card').classList.contains('on'))$s('#s2card').classList.remove('on');else leave()}
  if(e.key==='+'||e.key==='=')S.lzT=Math.max(1,S.lzT-.5);if(e.key==='-')S.lzT=Math.min(23.3,S.lzT+.5)},true);
}
/* entry: the Space pill on the home screen */
{const base=drawHub;drawHub=function(){base();try{const hp=$('#hubPills');if(!hp||hp.querySelector('.spc'))return;
  hp.insertAdjacentHTML('beforeend','<button class="pill spc" title="Zoom out into space"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-20 12 12)"/></svg><span>Space</span></button>');
  const b=hp.querySelector('.spc');b.onpointerenter=()=>HOOK.spaceLibs().catch(()=>{});b.onclick=e=>{e.stopPropagation();HOOK.space()}}catch(e){}}}
