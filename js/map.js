/* ---------- map ---------- */
const svg=d3.select('#map'),gW=d3.select('#world');
let gOcean,gGrat,gLand,gLakes,gRiv,gDots,gMarks,gLab,gFx,labs=[];
let KS=1,kT;const zoom=d3.zoom().scaleExtent([1,90]).clickDistance(6).on('zoom',e=>{const se=e.sourceEvent;if(se&&se.type==='mousemove')HOOK.wind?.(Math.min(.12,(Math.abs(se.movementX)+Math.abs(se.movementY))/500));gW.attr('transform',e.transform);HOOK.lcap?.(e.transform.k);K=e.transform.k;if(!(K/KS<1.3&&KS/K<1.3)){KS=K;svg.style('--k',K)}clearTimeout(kT);kT=setTimeout(()=>{if(KS!==K){KS=K;svg.style('--k',K)}},120);schedVis()});
svg.call(zoom).on('dblclick.zoom',null);
let visRaf=0;const schedVis=()=>{if(!visRaf)visRaf=requestAnimationFrame(()=>{visRaf=0;updVis()})};
function updVis(){for(const l of labs){const v=layerOn[l.layer]&&K>=l.k&&(!l.gate||l.gate());if(v!==l.on){l.on=v;l.el.style.display=v?'':'none'}}}

function setProjection(r){
  const R=RG(r);W=innerWidth;H=innerHeight;
  const top=HOOK.mapTop?.()??(W<600?215:110);HOOK.noteFit?.(top);const pad=W<600?10:30,right=(G&&G.type==='type'&&W>860)?Math.min(300,W*.4)+20:0;
  const ext=[[pad,top],[W-pad-right,H-pad]];
  zoom.scaleExtent([1,90]);
  if(R.usa){const usa={type:'FeatureCollection',features:ADMF.filter(f=>f.c==='USA')};proj=d3.geoAlbersUsa().fitExtent(ext,usa);path=d3.geoPath(proj);
    if(W<700){const b=path.bounds(usa),h=b[1][1]-b[0][1],f=Math.min(1.3,(H-top-pad)/h*.92);if(f>1.12){zoom.scaleExtent([1/f,90]);const c=[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],t=proj.translate();proj.scale(proj.scale()*f).translate([W/2-f*(c[0]-t[0]),(top+H)/2-f*(c[1]-t[1])]);path=d3.geoPath(proj)}}return}
  proj=d3.geoNaturalEarth1().rotate([R.rot,0]).precision(.3);
  if(R.box){const[[x0,y0],[x1,y1]]=R.box,pts=[];for(let t=0;t<=10;t++){const x=x0+(x1-x0)*t/10,y=y0+(y1-y0)*t/10;pts.push([x,y0],[x,y1],[x0,y],[x1,y])}proj.fitExtent(ext,{type:'MultiPoint',coordinates:pts})}
  else proj.fitExtent([[pad,top-30],[W-pad-right,H-pad]],{type:'Sphere'});
  path=d3.geoPath(proj);
  if(W<700){const g=R.box?{type:'MultiPoint',coordinates:[R.box[0],R.box[1],[R.box[0][0],R.box[1][1]],[R.box[1][0],R.box[0][1]]]}:{type:'Sphere'};const bb=path.bounds(g),h=bb[1][1]-bb[0][1],f=Math.min(2.6,(H-top-pad)/h*.92);
    /* phones start enlarged so countries are tappable; zooming out still reaches the whole region */
    if(f>1.12){zoom.scaleExtent([1/f,90]);const c=[(bb[0][0]+bb[1][0])/2,(bb[0][1]+bb[1][1])/2],t=proj.translate();proj.scale(proj.scale()*f).translate([W/2-f*(c[0]-t[0]),(top+H)/2-f*(c[1]-t[1])]);path=d3.geoPath(proj)}}
}
function mainPart(f){if(f.geometry.type!=='MultiPolygon')return f;let best=null,ba=-1;for(const c of f.geometry.coordinates){const g={type:'Polygon',coordinates:c},a=d3.geoArea(g);if(a>ba){ba=a;best=g}}return{type:'Feature',geometry:best}}

function render(){
  gW.selectAll('*').remove();labs=[];
  const AD=isAdm(REG),ADF=AD?ADMF.filter(f=>'adm-'+f.c===REG):[];
  if(!RG(REG).usa)gOcean=gW.append('path').attr('class','ocean').datum({type:'Sphere'}).attr('d',path);
  gGrat=gW.append('path').attr('class','grat').datum(d3.geoGraticule10()).attr('d',path);
  gLand=gW.append('g').attr('class',MODE==='explore'?'pol':'');
  gLand.selectAll('path').data(FEATS).join('path').attr('class',f=>'c'+(INFO[f.id]?.quiz?'':' terr')).attr('data-id',f=>f.id).attr('data-mc',f=>INFO[f.id]?.mc||1).attr('d',path);
  gW.append('g').attr('class','admg').selectAll('path').data(ADF).join('path').attr('class','c adm').attr('data-id',f=>f.id).attr('data-mc',(f,k)=>k%7+1).attr('d',path);
  HOOK.under?.();
  gLakes=gW.append('g');gLakes.selectAll('path').data(topojson.feature(TOPO,TOPO.objects.lakes).features).join('path').attr('class','lake').attr('d',path);
  const rivs=topojson.feature(TOPO,TOPO.objects.rivers).features.map(f=>(f.len=d3.geoLength(f),f)).sort((a,b)=>b.len-a.len);
  gRiv=gW.append('g');
  const rp=gRiv.selectAll('path').data(rivs).join('path').attr('class','riv').attr('data-n',f=>f.properties.name).attr('d',path);
  rp.each(function(f,i){labs.push({el:this,k:i<45?1:i<140?2.6:5,layer:'rivers'})});
  // per-country projected meta
  const ALLF=FEATS.concat(ADF);
  for(const f of ALLF){const b=path.bounds(mainPart(f));f.bw=Math.max(1,b[1][0]-b[0][0]);f.bh=Math.max(1,b[1][1]-b[0][1]);f.area=path.area(f);const i=INFO[f.id];f.lp=(i&&(i.lab||i.ll)&&proj(i.lab||i.ll))||path.centroid(mainPart(f));if(!f.lp||!isFinite(f.lp[0]))f.lp=path.centroid(mainPart(f));if(f.c)FBY[f.id]=f;
    const ln=(i?.name||'').length*6.6+8;f.lk=Math.min(90,Math.max(1,ln/(Math.min(f.bw*1.05,f.bw*.6+f.bh*.6))));}
  gDots=gW.append('g');
  const tiny=(AD?ADF:FEATS.filter(f=>INFO[f.id]?.quiz)).filter(f=>f.area<70||Math.max(f.bw,f.bh)<9);
  gDots.selectAll('circle').data(tiny).join('circle').attr('class','dot').attr('data-id',f=>f.id).attr('cx',f=>f.lp[0]).attr('cy',f=>f.lp[1]).each(function(f){const el=this;labs.push({el,k:0,layer:'dots',gate:()=>Math.max(f.bw,f.bh)*K<18&&MODE!=='history'&&!(G&&G.type==='hist')&&(MODE==='explore'||!el.classList.contains('out'))})});
  gMarks=gW.append('g');gLab=gW.append('g').attr('class','lbl');
  const L=k=>gLab.append('g').attr('class',k);
  const gSea=L('lsea'),gPh=L('lphys'),gRl=L('lriv'),gC=L('lc'),gCity=L('lcity'),gCap=L('lcap');
  gLab.append('g').attr('class','lpop').attr('id','pops');
  // seas
  const SK=[1,1,1.3,2,3,4.5,6,8,11,14];
  const MFIX={'Southern Ocean':[60,-60],'Arctic Ocean':[-20,84]};for(const m of LAB.marine){const p=proj(MFIX[m.n]||[m.x,m.y]);if(!p||!isFinite(p[0]))continue;const t=gSea.append('text').attr('x',p[0]).attr('y',p[1]).text(m.n).classed('big',m.t==='ocean');labs.push({el:t.node(),k:SK[Math.min(9,m.r)]||8,layer:'seas'})}
  // physical
  const S=proj.scale();
  for(const p of LAB.phys){const q=proj([p.x,p.y]);if(!q)continue;const t=gPh.append('text').attr('x',q[0]).attr('y',q[1]).attr('data-n',p.n).text(p.n);labs.push({el:t.node(),k:Math.min(40,Math.max(1.4,75/(Math.sqrt(p.a)*S))),layer:'phys'})}
  // river labels
  rivs.slice(0,160).forEach((f,i)=>{const pts=[];const walk=a=>typeof a[0]==='number'?pts.push(a):a.forEach(walk);walk(f.geometry.coordinates);const mid=proj(pts[pts.length>>1]);if(!mid)return;const t=gRl.append('text').attr('x',mid[0]).attr('y',mid[1]-3).text(f.properties.name);labs.push({el:t.node(),k:i<35?3:i<90?5.5:9,layer:'rivers'})});
  // countries, capitals, cities
  for(const f of ALLF){const i=INFO[f.id];if(!i)continue;if(AD&&!i.adm&&f.id!==RG(REG).adm)continue;
    const t=gC.append('text').attr('x',f.lp[0]).attr('y',f.lp[1]).attr('data-id',f.id).text(i.name);labs.push({el:t.node(),k:i.adm?f.lk:f.lk*(i.quiz?1:1.6),layer:'names'});
    if(i.quiz&&i.capLL){const c=proj(i.capLL);if(c){const ck=Math.max(1.8,f.lk*1.25);
      const d=gMarks.append('circle').attr('class','cap').attr('cx',c[0]).attr('cy',c[1]);labs.push({el:d.node(),k:Math.min(ck,6),layer:'caps'});
      const tl=gCap.append('text').attr('x',c[0]).attr('y',c[1]).attr('dx','.55em').attr('dy','.32em').text(i.cap[0]);labs.push({el:tl.node(),k:Math.max(2.5,ck*1.3),layer:'caps'});}}
    (i.cities||[]).forEach((cy,j)=>{const c=proj([cy[1],cy[2]]);if(!c)return;const ck=Math.max(4,f.lk*1.8)*(1+j*.4);
      const d=gMarks.append('circle').attr('class','city').attr('cx',c[0]).attr('cy',c[1]);labs.push({el:d.node(),k:ck,layer:'cities'});
      const tl=gCity.append('text').attr('x',c[0]).attr('y',c[1]).attr('dx','.6em').attr('dy','.32em').text(cy[0]);labs.push({el:tl.node(),k:ck,layer:'cities'});});
  }
  gFx=gW.append('g').attr('class','fx');
  for(const l of labs){l.on=true}
  bindMap();applyLayerMode();HOOK.layers?.();updVis();
}

function applyLayerMode(){
  const ex=MODE==='explore';
  gLand.classed('pol',ex);
  gMarks.style('display',ex?null:'none');
  gLab.selectAll('.lc,.lcap,.lcity,.lphys,.lriv').style('display',ex?null:'none');
  gLab.select('.lc').style('display',ex||(G&&G.type==='type')?null:'none');
  gRiv.style('display',ex?null:'none');
  if(G&&G.type==='type'){gLab.selectAll('.lc text').each(function(){this.style.visibility=G.found.has(this.dataset.id)?'visible':'hidden'})}
  else gLab.selectAll('.lc text').each(function(){this.style.visibility=''});
}

function regionClasses(){
  const r=REG,active=G?new Set(G.pool):null;
  const AD=isAdm(r);
  gW.selectAll('path.adm').each(function(f){const out=MODE!=='explore'&&!(active?active.has(f.id):true);this.classList.toggle('out',out);this.classList.toggle('hit',!out)});
  gLand.selectAll('path.c').each(function(f){const i=INFO[f.id];const out=AD?(!G||!active.has(f.id)):(MODE!=='explore'&&!(i&&i.quiz&&(active?active.has(f.id):inReg(i,r))));this.classList.toggle('out',out);this.classList.toggle('hit',!out&&(MODE==='explore'||(G&&G.click)))});
  gDots.selectAll('circle').each(function(f){const out=MODE!=='explore'&&!(active?active.has(f.id):inReg(INFO[f.id],r));this.classList.toggle('out',out);this.classList.toggle('hit',!out)});
  for(const l of labs)if(l.layer==='dots')l.on=null;updVis();
}
const elsOf=id=>gW.selectAll(`[data-id="${id}"]`).filter(function(){return this.tagName!=='text'});
function setCls(id,c){elsOf(id).each(function(){this.classList.remove('ok1','ok2','ok3','fail','found','missed','blink','focus');if(c)this.classList.add(...c.split(' '))})}
function flash(id){elsOf(id).each(function(){this.classList.remove('wrong');void this.getBBox();this.classList.add('wrong')})}

function bindMap(){
  const tip=$('#tip');
  gW.selectAll('path.c,circle.dot').on('click',function(e,f){if(this.classList.contains('out'))return;onPick(f.id,e)})
  .on('mousemove',function(e,f){const i=INFO[f.id];if(!i||this.classList.contains('out')){tip.style.opacity=0;return}
    const reveal=MODE==='explore'||(G&&(G.done.has?.(f.id)||G.found?.has(f.id)))||!i.quiz&&$('#optTerr').checked||(G&&G.click&&document.documentElement.dataset.diff==='easy'&&!['type','nameit','outline','blind','satellite','tg'].includes(G.type));
    if(!reveal){tip.style.opacity=0;return}
    tip.innerHTML=flagImg(i.c2)+esc(i.name)+(i.sov&&!i.quiz?` <small style="color:var(--mute)">(${esc(i.sov)})</small>`:'');
    const x=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8);tip.style.left=x+'px';tip.style.top=(e.clientY+16)+'px';tip.style.opacity=1})
  .on('mouseleave',()=>tip.style.opacity=0);
}
function ripple(e,color='#fff'){const p=d3.pointer(e,gW.node());gFx.append('circle').attr('cx',p[0]).attr('cy',p[1]).attr('r',2/K).style('stroke',color).style('stroke-width',3/K).style('opacity',1).transition().duration(650).ease(d3.easeCubicOut).attr('r',38/K).style('opacity',0).remove()}
function ringAt(id,color='#ff6a45'){const f=FBY[id];if(!f)return;const[x,y]=f.lp;for(let n=0;n<2;n++)gFx.append('circle').attr('cx',x).attr('cy',y).attr('r',60/K).style('stroke',color).style('stroke-width',3/K).style('opacity',0).transition().delay(n*350).duration(900).style('opacity',1).attr('r',6/K).transition().duration(300).style('opacity',0).remove()}
function popLabel(id){const f=FBY[id],i=INFO[id];if(!f||!i)return;const t=d3.select('#pops').append('text').attr('x',f.lp[0]).attr('y',f.lp[1]).text(i.name);setTimeout(()=>t.remove(),2300)}
function flyTo(id,frac=.6,maxK=14,ms=950){const f=FBY[id];if(!f)return;const b=path.bounds(mainPart(f));const cx=(b[0][0]+b[1][0])/2,cy=(b[0][1]+b[1][1])/2;
  const ex=MODE==='explore',ptop=ex?(W<600?200:250):(HOOK.mapTop?.()??(W<600?200:250));const avW=W>860&&ex?W-400:W,avH=ex?H:H-ptop;const k=Math.max(1,Math.min(maxK,frac/Math.max((b[1][0]-b[0][0])/avW,(b[1][1]-b[0][1])/avH)));
  const ox=W>860&&ex?(W-400)/2:W/2,oy=ex?(W<=860?H*.28:H/2):(H+ptop)/2;
  svg.transition().duration(RMD*ms).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(ox,oy).scale(k).translate(-cx,-cy))}
function flyPt(ll,k=8){const p=proj(ll);if(!p)return;const ox=W>860?(W-400)/2:W/2,oy=W<=860?H*.28:H/2;svg.transition().duration(RMD*950).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(ox,oy).scale(k).translate(-p[0],-p[1]))}
const resetZoom=(ms=750)=>svg.transition().duration(RMD*ms).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity);
$('#zin').onclick=()=>svg.transition().duration(RMD*350).call(zoom.scaleBy,1.8);
$('#zout').onclick=()=>svg.transition().duration(RMD*350).call(zoom.scaleBy,1/1.8);
$('#zfit').onclick=()=>resetZoom();
const sndBtn=$('#snd');const paintSnd=()=>sndBtn.style.opacity=sound?1:.45;paintSnd();sndBtn.onclick=()=>{sound=!sound;store.set('sound',sound);paintSnd();if(sound)sOk()};

function toast(html,ms=1400,bg){const t=$('#toast');t.innerHTML=html;t.style.background=bg||'';t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),ms)}

function setRegionView(r,instant){REG=r;HOOK.region?.(r);gW.style('opacity',0);setTimeout(()=>{setProjection(r);render();regionClasses();svg.call(zoom.transform,d3.zoomIdentity);K=1;KS=1;svg.style('--k',1);gW.style('opacity',1);if(G)G.paint?.();updVis()},instant?0:280)}

function onPick(id,e){if(MODE==='explore'){if(HOOK.pick&&HOOK.pick(id,e))return;return selectCountry(id,true)}if(G&&G.clickAny)return;if(G&&G.click)G.click(id,e)}
svg.on('click.any',e=>{if(G&&G.clickAny)G.clickAny(e)});

