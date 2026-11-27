/* ---------- Explore 3D: streamed, ever-sharper terrain and imagery (level of detail) ----------
   Imagery: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0). Elevation: AWS Terrain Tiles (terrarium encoding).
   A quadtree picks only the tiles on screen; each splits into four sharper ones as you get closer, and a parent
   stays until all its children are ready, so there are no holes. The original globe stays underneath while tiles
   load and whenever the tile servers can't be reached (offline). */
{
const IMG=(z,x,y)=>`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${y}/${x}.jpg`;
const DEM=(z,x,y)=>`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
const R=6371e3,DEG=Math.PI/180;
const MOB=()=>innerWidth<=760||matchMedia('(pointer:coarse)').matches;
/* imagery as deep as EOX serves it (z16; Sentinel-2 itself is about 10 m a pixel, near z14), terrain to z14 (z12 on phones).
   A tile splits when one of its pixels would cover more than SSE screen pixels (screen-space error). */
const MAXZ=()=>MOB()?14:16,DEMZ=()=>MOB()?12:14,GRID=()=>MOB()?32:64,CACHE=()=>MOB()?160:420,DEMCACHE=()=>MOB()?150:340,CONC=8,SSE=()=>MOB()?2:1.5;
let boost=1,T=null,S=null,group=null,base=null,frameNo=0,loading=0,fails=0,okCount=0,curE=1.5,shownCount=0,maxAniso=4,fps=0,fpsN=0,fpsT=0;
const tiles=new Map(),dems=new Map(),queue=[];
let hMin=Math.max(1,Math.min(3,+store.get('e3dHeight',1.5)||1.5));
HOOK.e3dHeight=()=>hMin;HOOK.e3dSetHeight=v=>{hMin=v;store.set('e3dHeight',v)};
const lonOf=(x,z)=>x/2**z*360-180,latOf=(y,z)=>Math.atan(Math.sinh(Math.PI*(1-2*y/2**z)))/DEG;
const vdir=(lon,lat)=>{const a=lon*DEG,b=lat*DEG;return[Math.cos(b)*Math.cos(a),Math.sin(b),-Math.cos(b)*Math.sin(a)]};
/* near the ground a gentle minimum (Terrain height slider, 1.5x by default) so mountains never look flat; up to 6x from high up.
   Height is applied in the vertex shader, so it changes smoothly without rebuilding tiles. */
const exagFor=alt=>{const t=Math.max(0,Math.min(1,(Math.log10(alt)-Math.log10(.003))/(Math.log10(.5)-Math.log10(.003))));return hMin+(Math.max(6,hMin)-hMin)*t};
HOOK.e3dExag=()=>curE;
HOOK.e3dDebug=()=>({S,map:tiles,drawn:drawn.slice(),tiles:tiles.size,shown:shownCount,loading,fails,ok:okCount,e:curE,queue:queue.length});

function meta(z,x,y){const k=z+'/'+x+'/'+y;let t=tiles.get(k);if(t)return t;const lon=lonOf(x+.5,z),lat=latOf(y+.5,z);const c=vdir(lon,lat);
  const ar=Math.max(...[[x,y],[x+1,y],[x,y+1],[x+1,y+1]].map(([a,b])=>d3.geoDistance([lon,lat],[lonOf(a,z),latOf(b,z)])));
  t={k,z,x,y,c,ar,state:0,used:0};tiles.set(k,t);return t}
const kids=t=>[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>meta(t.z+1,t.x*2+a,t.y*2+b));

/* ===== loading ===== */
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src});
/* elevation tile -> heights in meters, plus a slope texture (height change per pixel, east and north) so lighting
   follows the real 3D shape at full elevation detail, finer than the mesh itself */
function decodeDEM(img){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,256,256).data,h=new Float32Array(65536);let hmax=0;
  for(let i=0;i<65536;i++){h[i]=d[i*4]*256+d[i*4+1]+d[i*4+2]/256-32768;if(h[i]>hmax)hmax=h[i]}
  const g=new Uint16Array(131072),H=(i,j)=>Math.max(0,h[Math.max(0,Math.min(255,j))*256+Math.max(0,Math.min(255,i))]),hf=T.DataUtils.toHalfFloat;
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){const o=(j*256+i)*2;g[o]=hf((H(i+1,j)-H(i-1,j))/2);g[o+1]=hf((H(i,j-1)-H(i,j+1))/2)}
  const tex=new T.DataTexture(g,256,256,T.RGFormat,T.HalfFloatType);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return{h,tex,hmax}}
/* tiles deeper than the terrain's max zoom share their ancestor's elevation tile */
function demFor(t){const dz=Math.min(t.z,DEMZ()),s=2**(t.z-dz),x=Math.floor(t.x/s),y=Math.floor(t.y/s),k=dz+'/'+x+'/'+y;let d=dems.get(k);
  if(!d){d={k,z:dz,used:frameNo};dems.set(k,d);d.p=loadImg(DEM(dz,x,y)).then(img=>Object.assign(d,decodeDEM(img)),()=>{d.h=null})}
  return{d,s,ox:t.x-x*s,oy:t.y-y*s}}
function request(t){if(t.state||!navigator.onLine||fails>40&&okCount===0)return;t.state=1;queue.push(t)}
/* load what is nearest the middle of the screen first */
const fwdV={x:0,y:0,z:-1};
function pri(t){const dx=t.c[0]-camP.x,dy=t.c[1]-camP.y,dz=t.c[2]-camP.z,l=Math.hypot(dx,dy,dz)||1;return 1-(dx*fwdV.x+dy*fwdV.y+dz*fwdV.z)/l}
function pump(){if(!queue.length)return;for(const t of queue)t.pri=pri(t);queue.sort((a,b)=>a.pri-b.pri);while(loading<CONC&&queue.length){const t=queue.shift();if(frameNo-t.used>60&&t.z>3){t.state=0;continue}loading++;t.dm=demFor(t);
  Promise.all([loadImg(IMG(t.z,t.x,t.y)),t.dm.d.p]).then(([img])=>{t.img=img;t.state=2;okCount++}).catch(()=>{t.state=3;t.failAt=performance.now();t.tries=(t.tries||0)+1;fails++}).finally(()=>{loading--})}}
const hAt=(t,u,v)=>{const m=t.dm,H=m&&m.d.h;if(!H)return 0;const px=Math.min(255,Math.max(0,(m.ox+u)/m.s*256-.5)),py=Math.min(255,Math.max(0,(m.oy+v)/m.s*256-.5)),i=Math.min(254,Math.floor(px)),j=Math.min(254,Math.floor(py)),fx=px-i,fy=py-j;
  const a=H[j*256+i],b=H[j*256+i+1],c=H[(j+1)*256+i],d=H[(j+1)*256+i+1];return(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy};

/* ===== geometry: a grid on the sphere with skirts that hide cracks between tiles of different detail ===== */
function build(t){if(t.dm.d.dead){t.state=0;return}const n=Math.max(16,(t.z<=10?GRID()>>1:GRID())>>Math.max(0,t.z-DEMZ())),z=t.z,c=t.c,cnt=(n+1)*(n+1)+4*(n+1);const pos=new Float32Array(cnt*3),uv=new Float32Array(cnt*2),ll=new Float32Array(cnt*2),hd=new Float32Array(cnt*2);let k=0;
  let skirt=0;t.hmax=t.dm.d.hmax||0;
  /* sea-level position (relative to the tile center for precision) plus the height and skirt drop; the shader lifts it */
  const put=(u,v,drop)=>{const lon=lonOf(t.x+u,z),lat=latOf(t.y+v,z),d=vdir(lon,lat);pos[k*3]=d[0]-c[0];pos[k*3+1]=d[1]-c[1];pos[k*3+2]=d[2]-c[2];uv[k*2]=u;uv[k*2+1]=1-v;ll[k*2]=lon;ll[k*2+1]=lat;hd[k*2]=hAt(t,u,v);hd[k*2+1]=drop;return k++};
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)put(i/n,j/n,0);
  /* skirts hang below the tile edges to hide cracks next to coarser tiles; deep enough for the tile's own relief */
  let lo=1e9,hi=-1e9;for(let q=0;q<k;q++){const h=Math.max(0,hd[q*2]);if(h<lo)lo=h;if(h>hi)hi=h}skirt=Math.min(25000,Math.max(2*Math.PI*R/2**z*.03,(hi-lo)*.6))+40;
  const idx=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,cc=a+n+1,d=cc+1;idx.push(a,cc,b,b,cc,d)}
  const edge=(list)=>{const s=list.map(g=>{const i=g%(n+1),j=Math.floor(g/(n+1));return put(i/n,j/n,skirt)});for(let q=0;q<list.length-1;q++){const a=list[q],b=list[q+1],sa=s[q],sb=s[q+1];idx.push(a,sa,b,b,sa,sb,a,b,sa,b,sb,sa)}};
  const row=j=>Array.from({length:n+1},(_,i)=>j*(n+1)+i),col=i=>Array.from({length:n+1},(_,j)=>j*(n+1)+i);if(t.y>0)edge(row(0));if(t.y<2**z-1)edge(row(n));edge(col(0));edge(col(n));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('ll',new T.BufferAttribute(ll,2));g.setAttribute('hd',new T.BufferAttribute(hd,2));g.setIndex(idx);
  /* crisp at an angle: mipmaps (default for these 256 px tiles) plus the GPU's full anisotropic filtering */
  const tex=new T.Texture(t.img);tex.needsUpdate=true;tex.anisotropy=maxAniso;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;const D=t.dm.d,m=t.dm;
  const mat=new T.ShaderMaterial({uniforms:{...shared(),map:{value:tex},dem:{value:D.tex||ZERO},demUV:{value:new T.Vector3(m.ox/m.s,m.oy/m.s,1/m.s)},pixM:{value:D.tex?2*Math.PI*R/(256*2**D.z):1},tsz:{value:40075016.686/2**t.z},org:{value:new T.Vector2(t.x*40075016.686/2**t.z%12288,t.y*40075016.686/2**t.z%12288)},center:{value:new T.Vector3(...c)}},vertexShader:VS,fragmentShader:FS});
  t.mesh=new T.Mesh(g,mat);t.mesh.position.set(...c);t.mesh.frustumCulled=false;group.add(t.mesh);t.img=null}
function dispose(t){if(t.mesh){group.remove(t.mesh);t.mesh.geometry.dispose();t.mesh.material.uniforms.map.value.dispose();t.mesh.material.dispose();t.mesh=null}t.img=null;t.dm=null;t.state=0}
let ZERO=null;

/* ===== look: sun, snow on high peaks, ocean glint, haze toward the horizon, city lights, the map layers on top ===== */
let SH=null;const shared=()=>SH;
const VS=`#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec2 ll;attribute vec2 hd;uniform vec3 center;uniform float exag;varying vec2 vUv;varying vec3 vUp;varying float vH;varying vec2 vLL;varying vec3 vW;
void main(){vUv=uv;vec3 up=normalize(position+center);vUp=up;vH=hd.x;vLL=ll;vec3 p=position+up*((max(hd.x,0.0)-hd.y)*exag/6371000.0);vec4 w=modelMatrix*vec4(p,1.0);vW=w.xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
#include <logdepthbuf_vertex>
}`;
const FS=`#include <logdepthbuf_pars_fragment>
uniform sampler2D map,night,overlay,hl,dem;uniform vec3 sun,camPos,demUV;uniform float lights,haze,exag,pixM,tsz;uniform vec2 org;varying vec2 vUv;varying vec3 vUp;varying float vH;varying vec2 vLL;varying vec3 vW;
float hash(vec2 p){vec3 q=fract(vec3(mod(p,1024.0).xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
#include <logdepthbuf_fragment>
vec3 col=texture2D(map,vUv).rgb;vec3 up=normalize(vUp);
/* the imagery is 10 m a pixel; within a few km a faint fine grain (about 3 m and 12 m) keeps close slopes from looking smeared */
float camDist=length(camPos-vW)*6371000.0,fade=1.0-smoothstep(900.0,4500.0,camDist);
if(fade>0.0){vec2 m=org+vec2(vUv.x,1.0-vUv.y)*tsz;col*=1.0+(vnoise(m/3.0)-0.5)*0.16*fade+(vnoise(m/12.0)-0.5)*0.12*fade;}
vec2 gr=texture2D(dem,demUV.xy+vec2(vUv.x,1.0-vUv.y)*demUV.z).rg/(pixM*max(cos(radians(vLL.y)),0.05));
vec3 east=normalize(cross(vec3(0.0,1.0,0.0),up)),north=cross(up,east);vec3 n=normalize(up-exag*(gr.x*east+gr.y*north));float dn=dot(up,sun),dayAmt=smoothstep(-0.10,0.16,dn);float d=max(dot(n,sun),0.0);
float snowLine=mix(5000.0,900.0,smoothstep(25.0,68.0,abs(vLL.y)));float slope=1.0-max(dot(n,up),0.0);float snow=smoothstep(snowLine,snowLine+900.0,vH)*(1.0-smoothstep(0.18,0.45,slope));float lum0=dot(col,vec3(0.3,0.59,0.11));col=mix(col,vec3(0.93,0.95,0.98),snow*0.3*smoothstep(0.28,0.55,lum0));
vec3 lit=col*(0.17+0.13*dayAmt+0.72*d*dayAmt);lit=lit/(1.0+0.35*max(lit-0.75,0.0));vec3 V=normalize(camPos-vW);
/* sea: a touch of deep blue, and the sky reflected more strongly toward the horizon (Fresnel) */
if(vH<=0.5){float fr=pow(1.0-max(dot(V,up),0.0),3.0);lit=mix(lit,vec3(0.05,0.14,0.23)*(0.3+0.7*dayAmt),0.55);lit=mix(lit,mix(vec3(0.02,0.05,0.08),vec3(0.50,0.64,0.80),dayAmt),fr*0.7);col.b=max(col.b,col.r+0.01);}
if(vH<=1.0&&col.b>col.r){vec3 Rf=reflect(-sun,up);lit+=vec3(1.0,0.95,0.85)*pow(max(dot(Rf,V),0.0),120.0)*dayAmt*0.85;}
vec2 g=vec2((vLL.x+180.0)/360.0,(vLL.y+90.0)/180.0);vec3 nl=texture2D(night,g).rgb;float lum=max(nl.r,max(nl.g,nl.b));lit+=vec3(1.0,0.8,0.5)*lum*smoothstep(0.22,0.55,lum)*lights*(1.0-dayAmt)*1.4;
/* the map layers are one 4096 px world image (about 10 km a pixel): fade them out up close, where a border line would smear into a wide brown band */
float tx=fwidth(g.x);vec4 ov=texture2D(overlay,g);lit=mix(lit,ov.rgb*(0.45+0.55*dayAmt),ov.a*smoothstep(0.06,0.25,tx*4096.0));vec4 h=texture2D(hl,g);lit+=h.rgb*h.a*0.55*smoothstep(0.015,0.08,tx*1024.0);
float hz=clamp(1.0-exp(-length(camPos-vW)*haze),0.0,0.82);vec3 sky=mix(vec3(0.02,0.05,0.08),vec3(0.58,0.72,0.86),dayAmt);lit=mix(lit,sky,hz*mix(0.35,1.0,dayAmt));
gl_FragColor=vec4(lit,1.0);}`;

/* ===== each frame: pick tiles, show them, hide the rest ===== */
const fr=()=>new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(S.cam.projectionMatrix,S.cam.matrixWorldInverse));
let FR=null,camP=null,camD=0,horizon=0,pxk=1;const drawn=[];
/* tight culling: the tile's own bounds plus its tallest peak, not a fixed 12 km margin (that drew ~500 tiles, many off screen) */
let sph=null;
function visible(t){const cd=camP.clone().divideScalar(camD),dot=cd.x*t.c[0]+cd.y*t.c[1]+cd.z*t.c[2];if(Math.acos(Math.max(-1,Math.min(1,dot)))>horizon+t.ar+.02)return false;
  sph.center.set(...t.c);sph.radius=t.ar*1.05+((t.hmax??9000)*Math.max(1,curE)+300)/R;return FR.intersectsSphere(sph)}
/* screen-space error: split while one image pixel of this tile would cover more than SSE screen pixels at its nearest point */
function split(t){const dx=camP.x-t.c[0],dy=camP.y-t.c[1],dz=camP.z-t.c[2],dist=Math.max(1e-7,Math.sqrt(dx*dx+dy*dy+dz*dz)-t.ar);return t.ar*1.414/256/dist*pxk>SSE()*boost}
const retry=k=>{if(k.state===3&&k.tries<3&&performance.now()-k.failAt>15000)k.state=0};
/* returns true when the tile's area is fully covered. All the levels needed are requested at once (not one after another);
   meanwhile the sharpest ready level is drawn, never two levels on top of each other. */
function visit(t){if(!visible(t))return true;t.used=frameNo;if(t.dm)t.dm.d.used=frameNo;retry(t);
  if(t.z<MAXZ()&&split(t)){const mark=drawn.length;let all=true;for(const k of kids(t))if(!visit(k))all=false;if(all){t.covered=frameNo;return true}
    if(t.state===2){drawn.length=mark;drawn.push(t);return true}request(t);return false}
  if(t.state===2){drawn.push(t);return true}request(t);return false}
let clear0=null,alpha0=0,hiGeo=null,lowGeo=null;const skyC=[0,0,0];
HOOK.e3dTiles=(s,t3)=>{S=s;if(!T){T=t3;group=new T.Group();S.scene.add(group);base=S.globe;sph=new T.Sphere();maxAniso=S.ren.capabilities.getMaxAnisotropy();clear0=S.ren.getClearColor(new T.Color()).clone();alpha0=S.ren.getClearAlpha();
    ZERO=new T.DataTexture(new Uint16Array(2),1,1,T.RGFormat,T.HalfFloatType);ZERO.needsUpdate=true;
    SH={sun:S.U.sun,night:S.U.night,overlay:S.U.overlay,hl:S.U.hl,lights:S.U.lights,camPos:{value:new T.Vector3()},haze:{value:.1},exag:{value:curE}}}
  const now=performance.now();fpsN++;if(now-fpsT>1000){fps=fpsN*1000/(now-fpsT);fpsN=0;fpsT=now;/* keep it smooth: ease detail down when fps sags, back up when there is headroom */if(!document.hidden&&loading===0&&queue.length<4){if(fps<45&&boost<1.6)boost*=1.1;else if(fps>54&&boost>1)boost=Math.max(1,boost/1.1)}}
  frameNo++;camP=S.cam.position.clone();camD=camP.length();horizon=Math.acos(Math.min(1,1/camD));FR=fr();pxk=S.ren.domElement.height/(2*Math.tan(S.cam.fov*DEG/2));
  const fw=S.cam.getWorldDirection(new T.Vector3());fwdV.x=fw.x;fwdV.y=fw.y;fwdV.z=fw.z;
  const e=S.layers.terrain?exagFor(S.alt):1;curE+=(e-curE)*.15;if(Math.abs(e-curE)<.01)curE=e;SH.exag.value=curE;
  SH.camPos.value.copy(camP);SH.haze.value=Math.max(.05,Math.min(30,.02/Math.max(1e-5,S.alt)));
  drawn.length=0;for(let x=0;x<4;x++)for(let y=0;y<4;y++)visit(meta(2,x,y));pump();
  let builds=0;const want=new Set(drawn);for(const t of drawn){if(!t.mesh&&builds<8){build(t);builds++}if(t.mesh)t.mesh.visible=true;if(t.dm)t.dm.d.used=frameNo}
  for(const t of tiles.values())if(t.mesh&&!want.has(t))t.mesh.visible=false;
  shownCount=drawn.filter(t=>t.mesh).length;
  /* hide the stylized globe's own relief under real tiles so the two never fight; keep it as the fallback */
  /* under the tiles the base globe only fills the poles and gaps, so it swaps its million-triangle mesh for a light one */
  if(shownCount){S.U.exag.value=0;base.scale.setScalar(.9993);if(!lowGeo){hiGeo=base.geometry;lowGeo=new T.SphereGeometry(1,160,80)}base.geometry=lowGeo}else{base.scale.setScalar(1);if(hiGeo)base.geometry=hiGeo}
  /* near the ground in daylight the sky behind the horizon turns blue, matching the haze */
  const day=Math.max(0,Math.min(1,(camP.clone().normalize().dot(S.U.sun.value)+.1)/.26)),low=Math.max(0,Math.min(1,(Math.log10(.02)-Math.log10(S.alt))/(Math.log10(.02)-Math.log10(.002))));
  if(low>0&&shownCount){skyC[0]=.02+.56*day;skyC[1]=.05+.67*day;skyC[2]=.08+.78*day;S.ren.setClearColor(new T.Color(...skyC),Math.max(alpha0,low))}else S.ren.setClearColor(clear0,alpha0);
  /* memory limit: drop the least recently used tiles, then elevation tiles nothing on screen needs */
  const live=[...tiles.values()].filter(t=>t.state===2);if(live.length>CACHE()){live.filter(t=>t.z>4&&(t.used<frameNo-2||t.covered===frameNo)).sort((a,b)=>a.used-b.used).slice(0,live.length-CACHE()).forEach(dispose)}
  if(dems.size>DEMCACHE()){const old=[...dems.values()].filter(d=>d.used<frameNo-2&&(d.h!==undefined)).sort((a,b)=>a.used-b.used).slice(0,dems.size-DEMCACHE());
    for(const d of old){d.dead=true;dems.delete(d.k);d.tex?.dispose();for(const t of tiles.values())if(t.dm&&t.dm.d===d)dispose(t)}}
  if(dbg&&!dbg.hidden&&now-dbgT>250)debugText(now)};
/* ground height for the camera and pins: the sharpest loaded tile under the point, in meters */
const tileAt=(lon,lat,z)=>{const n=2**z,fx=(lon+180)/360*n,fy=(1-Math.log(Math.tan(Math.PI/4+lat*DEG/2))/Math.PI)/2*n,x=Math.floor(fx),y=Math.floor(fy);return{t:tiles.get(z+'/'+x+'/'+y),u:fx-x,v:fy-y}};
HOOK.e3dGround=(lon,lat)=>{if(!shownCount)return null;for(let z=MAXZ();z>=2;z--){const{t,u,v}=tileAt(lon,lat,z);if(t&&t.state===2&&t.dm&&t.dm.d.h)return hAt(t,u,v)}return null};
/* hidden debug overlay: press D in Explore 3D */
let dbg=null,dbgT=0;
function debugText(now){dbgT=now;let img='-',dem='-';for(let z=MAXZ();z>=2;z--){const{t}=tileAt(S.lon,S.lat,z);if(t&&t.mesh&&t.mesh.visible){img=z;dem=t.dm?t.dm.d.z:'-';break}}
  dbg.textContent=`imagery zoom  ${img}\nterrain zoom  ${dem}\ntiles drawn   ${shownCount}\nin memory     ${[...tiles.values()].filter(t=>t.state===2).length} (+${dems.size} terrain)\nloading       ${loading} · queued ${queue.length}\nheight        ${curE.toFixed(2)}x\naltitude      ${(S.alt*6371).toFixed(2)} km\ntriangles     ${(S.ren.info.render.triangles/1e3|0)}k\nfps           ${fps.toFixed(0)}${boost>1.01?`  (detail eased ${boost.toFixed(2)}x)`:''}`}
document.addEventListener('keydown',e=>{if((e.key!=='d'&&e.key!=='D')||e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,textarea,select')||!S)return;const c=document.getElementById('e3c');if(!c||!c.offsetParent)return;
  if(!dbg){dbg=document.createElement('div');dbg.className='e3dbg';dbg.hidden=true}if(!dbg.isConnected)c.parentNode.appendChild(dbg);dbg.hidden=!dbg.hidden;if(!dbg.hidden)debugText(performance.now())});
}
