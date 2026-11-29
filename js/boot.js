/* ---------- boot ---------- */
let rzT,fitW=innerWidth,fitH=innerHeight;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{gResize();
  /* phones resize when the address bar slides or the keyboard opens: keep the player's zoom and place */
  const typing=document.activeElement?.matches?.('input:not([type=range]):not([type=checkbox]),textarea'),dh=Math.abs(innerHeight-fitH),touch=matchMedia('(pointer:coarse)').matches;
  if(innerWidth===fitW&&(dh<2||touch&&(typing||dh<160)))return;fitW=innerWidth;fitH=innerHeight;if(MODE){setProjection(REG);render();regionClasses();if(G)G.paint?.();svg.call(zoom.transform,d3.zoomIdentity)}},200)});
Promise.all(['map','info','labels','globe'].map(n=>fetch('data/'+n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()}))).then(([m,inf,lab,glb])=>{
  TOPO=m;LAB=lab;LIST=inf;for(const i of inf){INFO[i.id]=i;if(i.quiz&&EUROPE_ALSO.includes(i.id)&&!i.tags.includes('europe'))i.tags.push('europe');if(EUROPE_ALSO.includes(i.id)&&!i.tags.includes('asia'))i.tags.push('asia');if(i.id==='KAZ')i.tags=i.tags.filter(t=>t!=='europe');if(i.quiz&&(i.sub==='Western Asia'||i.id==='EGY')&&!['GEO','ARM','AZE'].includes(i.id))i.tags.push('mideast');if(i.quiz&&i.sub==='Caribbean')i.tags.push('caribbean');if(i.quiz&&['Micronesia','Melanesia','Polynesia'].includes(i.sub))i.tags.push('pacific')}
  FEATS=topojson.feature(m,m.objects.countries).features;for(const f of FEATS){f.id=f.properties.id;FBY[f.id]=f}
  gFeats=topojson.feature(glb,glb.objects.countries).features;for(const f of gFeats){const g=f.geometry;if(!g)continue;const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];polys.forEach((rings,k)=>{if(d3.geoArea({type:'Polygon',coordinates:rings})>2*Math.PI)rings.forEach(r=>r.reverse())})}gbLand=glb.objects.land?topojson.feature(glb,glb.objects.land):{type:'FeatureCollection',features:gFeats};gMesh=topojson.mesh(glb,glb.objects.countries,(a,b)=>a!==b);
  HOOK.boot?.();
  gResize();drawMenu();spinTo(MREG);requestAnimationFrame(gDraw);
  $('#loading').style.opacity=0;setTimeout(()=>$('#loading').remove(),500);
  fetch('data/flags.json').then(r=>r.json()).then(f=>{FLAGS=f}).catch(()=>{});
}).catch(e=>{$('#loading').textContent='Could not load the map data ('+e.message+'). Try reloading.'});

window.__terra={g:()=>G,info:()=>INFO};
