/* ---------- globe ---------- */
const cv=$('#globe'),ctx=cv.getContext('2d');let gMedal=null,gCaps=null,gbLand,gMesh,gRot=[-10,-18],gTarget=null,gFeats,gHi=new Set(),gPath,gProj,gL={cx:0,cy:0,r:0},gLT=null,gSpin=0,rings=[];
const stars=Array.from({length:200},(_,k)=>({x:Math.random(),y:Math.random(),r:Math.random()*1.2+.25,p:Math.random()*6.28,tw:k<18}));
function gLayout(s){const w=innerWidth,h=innerHeight,mob=w<=860;if(s==='sTitle')return{cx:w/2,cy:h*.54,r:Math.min(w*.42,h*.32)};if(s==='sHub'&&h<=500&&w>h)return{cx:w*.22,cy:h*.62,r:Math.min(w*.17,h*.3)};if(s==='sHub')return w<=760?{cx:w/2,cy:98+Math.min(w*.31,h*.15),r:Math.min(w*.31,h*.15)}:{cx:w/2,cy:h*.49,r:Math.min(h*.28,w*.18)};return mob?{cx:w/2,cy:Math.min(h*.17,w*.36),r:Math.min(w*.3,h*.135)}:{cx:w*.25,cy:h*.53,r:Math.min(w*.215,h*.38)}}
function gMove(s,ms=1300){const to=gLayout(s);if(!gL.r||RMD===0){gL=to;gLT=null;return}gLT={a:{...gL},b:to,t0:performance.now(),ms}}
function gBurst(){const t=performance.now();gSpin=9;for(let k=0;k<4;k++)rings.push({t0:t+k*140})}
const GDPR=()=>Math.min(devicePixelRatio||1,1.5),GRAT=d3.geoGraticule10(),scv=$('#gstars'),sctx=scv.getContext('2d');let GSIDE=0;
function gStars(){const d=GDPR();scv.width=Math.round(innerWidth*d);scv.height=Math.round(innerHeight*d);for(const st of stars){sctx.fillStyle=`rgba(220,236,240,${(.18+.4*Math.abs(Math.sin(st.p))).toFixed(2)})`;sctx.beginPath();sctx.arc(st.x*scv.width,st.y*scv.height,st.r*d,0,7);sctx.fill()}}
function gResize(){const d=GDPR();gL=gLayout($('#menu').dataset.s||'sTitle');gLT=null;const R=Math.max(gLayout('sTitle').r,gLayout('sHub').r,gLayout('sCatX').r);GSIDE=Math.ceil(R*3.1);cv.width=cv.height=Math.round(GSIDE*d);cv.style.setProperty('--gw',GSIDE+'px');gProj=d3.geoOrthographic().clipAngle(90).precision(0);gPath=d3.geoPath(gProj,ctx);gStars();gPos=''}
let gPos='';
const REGC={mideast:[-44,-28],caribbean:[72,-18],pacific:[180,10],world:[-10,-18],africa:[-18,-4],americas:[85,-12],namerica:[95,-30],samerica:[60,18],europe:[-15,-50],asia:[-90,-30],oceania:[-150,18]};
function spinTo(r){const a=gRot.slice(),A=ADMREG[r],b=REGC[r]||(A?(A.usa?[98,-38]:[-(A.box[0][0]+A.box[1][0])/2,-(A.box[0][1]+A.box[1][1])/2]):REGC.world);let dl=((b[0]-a[0]+540)%360)-180;gTarget={a,b:[a[0]+dl,b[1]],t0:performance.now()};gHi=new Set(r==='world'?[]:isAdm(r)?[INFO[A.adm]?.n3]:quizList(r).map(i=>i.n3).filter(Boolean))}
function gDraw(t){
  if(!$('#menu').classList.contains('off')&&gFeats&&gL&&gL.r>0&&isFinite(gL.cx)&&isFinite(gL.cy)){
    if(gLT){const u=gLT.ms>0?Math.max(0,Math.min(1,(t-gLT.t0)/gLT.ms)):1,e=d3.easeCubicInOut(u);for(const k of ['cx','cy','r'])gL[k]=gLT.a[k]+(gLT.b[k]-gLT.a[k])*e;if(u>=1)gLT=null}
    if(gTarget){const u=Math.min(1,(t-gTarget.t0)/1100),e=d3.easeCubicInOut(u);gRot=[gTarget.a[0]+(gTarget.b[0]-gTarget.a[0])*e,gTarget.a[1]+(gTarget.b[1]-gTarget.a[1])*e];if(u>=1)gTarget=null}
    else if(!gDragging){gRot[0]+=.06+gSpin+gVel[0];gRot[1]=Math.max(-80,Math.min(80,gRot[1]+gVel[1]));gVel[0]*=.9;gVel[1]*=.9}gSpin*=.955;if(gSpin<.01)gSpin=0;
    const d=GDPR(),w=cv.width,h=cv.height,cx=w/2,cy=h/2,s=gL.r*d;{const np=`${(gL.cx-GSIDE/2).toFixed(1)}px|${(gL.cy-GSIDE/2).toFixed(1)}px`;if(np!==gPos){gPos=np;const [x,y]=np.split('|');cv.style.setProperty('--gx',x);cv.style.setProperty('--gy',y)}}if(!(s>0&&isFinite(s)&&isFinite(cx)&&isFinite(cy)&&w>0)){gLT=null;gL=gLayout($('#menu').dataset.s);requestAnimationFrame(gDraw);return}gProj.scale(s).translate([cx,cy]).rotate(gRot);ctx.clearRect(0,0,w,h);
    
    const orb=(front)=>{ctx.save();ctx.translate(cx,cy);ctx.rotate(-.35);ctx.strokeStyle='rgba(31,42,68,.35)';ctx.lineWidth=d;ctx.setLineDash([3*d,7*d]);ctx.beginPath();ctx.ellipse(0,0,s*1.42,s*.36,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      const a=(t/2600)%(Math.PI*2),sx=Math.cos(a)*s*1.42,sy=Math.sin(a)*s*.36;if((Math.sin(a)>0)===front){ctx.fillStyle='rgba(240,200,120,.25)';ctx.beginPath();ctx.arc(sx,sy,7*d,0,7);ctx.fill();ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(sx,sy,3*d,0,7);ctx.fill()}ctx.restore()};
    orb(false);
    const GS=HOOK.gsty?.()||{sea:['#a9e0f0','#4fa9cc'],land:'#fff3e0',edge:'rgba(31,42,68,.55)'};const sea=ctx.createRadialGradient(cx-s*.35,cy-s*.4,s*.1,cx,cy,s);sea.addColorStop(0,GS.sea[0]);sea.addColorStop(1,GS.sea[1]);ctx.fillStyle=sea;ctx.beginPath();gPath({type:'Sphere'});ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=d*.8;ctx.beginPath();gPath(GRAT);ctx.stroke();
    ctx.beginPath();for(const f of gFeats)if(!gHi.has(f.id))gPath(f);ctx.fillStyle=GS.land;ctx.fill();ctx.strokeStyle=GS.edge;ctx.lineWidth=.6*d;ctx.stroke();
    if(gMedal&&['sHub','sTitle','sPass'].includes($('#menu').dataset.s)){for(const k of ['b','s','g']){const S=gMedal[k];if(!S.size)continue;ctx.beginPath();for(const f of gFeats)if(S.has(f.id)&&!gHi.has(f.id))gPath(f);ctx.globalAlpha=.8;ctx.fillStyle=HOOK.medc[k];ctx.fill();ctx.globalAlpha=1}}
    if(GS.dn){const sp=sunLL(Date.now());ctx.beginPath();gPath(d3.geoCircle().center([sp[0]+180,-sp[1]]).radius(90)());ctx.fillStyle='rgba(4,10,24,.55)';ctx.fill();if(gCaps){ctx.fillStyle='#ffd98a';for(const c of gCaps){if(d3.geoDistance(c,[sp[0]+180,-sp[1]])<1.5&&d3.geoDistance(c,[-gRot[0],-gRot[1]])<1.5){const p=gProj(c);if(p){ctx.beginPath();ctx.arc(p[0],p[1],1.3*d,0,7);ctx.fill()}}}}}
    if(gHi.size){ctx.beginPath();for(const f of gFeats)if(gHi.has(f.id))gPath(f);ctx.fillStyle='#ff8a63';ctx.fill();ctx.strokeStyle='#b3401f';ctx.stroke()}
    if(gBeacon&&$('#menu').dataset.s==='sHub'&&d3.geoDistance(gBeacon,[-gRot[0],-gRot[1]])<1.4){const p=gProj(gBeacon);if(p){for(const o of [0,.5]){const u=((t/1800)+o)%1;ctx.strokeStyle=`rgba(242,201,76,${(1-u)*.8})`;ctx.lineWidth=1.5*d;ctx.beginPath();ctx.arc(p[0],p[1],(3+u*16)*d,0,7);ctx.stroke()}ctx.fillStyle='#f2c94c';ctx.beginPath();ctx.arc(p[0],p[1],3*d,0,7);ctx.fill()}}
    const sh=ctx.createRadialGradient(cx-s*.4,cy-s*.45,s*.05,cx,cy,s*1.02);sh.addColorStop(0,'rgba(255,255,255,.12)');sh.addColorStop(.55,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(31,42,68,.2)');ctx.fillStyle=sh;ctx.beginPath();gPath({type:'Sphere'});ctx.fill();ctx.strokeStyle='#1f2a44';ctx.lineWidth=3*d;ctx.stroke();
    orb(true);
    rings=rings.filter(rg=>{const u=(t-rg.t0)/1100;if(u<0)return true;if(u>1)return false;ctx.strokeStyle=`rgba(230,232,228,${(1-u)*.55})`;ctx.lineWidth=(3-2*u)*d;ctx.beginPath();ctx.arc(cx,cy,s*(1.02+u*.5),0,7);ctx.stroke();return true});
  }
  requestAnimationFrame(gDraw)}
let hubHovT=0;
const rgPick=()=>($('#menu').dataset.s==='sHub'&&HUB.st==='regions')||($('#menu').dataset.s==='sCatX'&&typeof CATV!=='undefined'&&CATV.step==='region');
cv.addEventListener('pointermove',e=>{if(!['sHub','sCatX'].includes($('#menu').dataset.s)||e.buttons)return;const now=performance.now();if(now-hubHovT<60)return;hubHovT=now;const i=globeHit(e);const tip=$('#gtip');
  if(!i){tip.classList.remove('on');if(rgPick()&&HUB.hov){HUB.hov=null;gHi=new Set()}cv.style.cursor='grab';return}
  if(rgPick()){const c=contOf(i);if(c&&c!==HUB.hov){HUB.hov=c;spinTo(c);gTarget=null}cv.style.cursor='pointer';tip.innerHTML=c?`<b>${esc(REGIONS[c].name)}</b><small>${quizList(c).length} countries · click to play</small>`:esc(i.name)}
  else{tip.innerHTML=`<b>${esc(i.name)}</b>`;gHi=new Set([i.n3]);cv.style.cursor='grab'}
  tip.style.left=e.clientX+14+'px';tip.style.top=e.clientY+14+'px';tip.classList.add('on')});
cv.addEventListener('pointerleave',()=>{$('#gtip').classList.remove('on');if(!rgPick())gHi=new Set()});
cv.addEventListener('click',e=>{if(!rgPick())return;const i=globeHit(e);const c=contOf(i);if(!c)return;if($('#menu').dataset.s==='sCatX')HOOK.catPick?.(c);else pickRegion(c)});
// globe drag
let gVel=[0,0],gDragging=false;/* momentum: the globe keeps turning after a flick and eases to a stop */
d3.select(cv).call(d3.drag().on('start',()=>{gDragging=true;gVel=[0,0]}).on('drag',e=>{gTarget=null;HOOK.wind?.(Math.min(.2,(Math.abs(e.dx)+Math.abs(e.dy))/180));gRot=[gRot[0]+e.dx*.35,Math.max(-80,Math.min(80,gRot[1]-e.dy*.35))];gVel=[gVel[0]*.5+e.dx*.35*.5,gVel[1]*.5-e.dy*.35*.5]}).on('end',()=>{gDragging=false;if(window.__set?.rm)gVel=[0,0]}));

