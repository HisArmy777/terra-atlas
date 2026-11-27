/* ---------- new content: Physical Geography, Big Cities, Time Zones, more country maps ----------
   Each uses the shared game frame, has its own accent colour and sits in the Earth & History category.
   Country maps come from Natural Earth (public domain) via the datamaps package, in data/adm/, loaded only when picked. */
{
const P=$('#prompt');
const tick=()=>{const c=$('#clk');if(c)c.innerHTML=`<b>${clock((Date.now()-G.t0)/1000)}</b>`};
const mk=(q,v)=>{G.res[q]=v;G.done.add(q);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0};
const nextQ=(fn,ms)=>{const g=G;setTimeout(()=>{if(G===g)fn()},ms)};
const pct=()=>{const n=G.items.length,ok=G.items.filter(q=>G.res[q]===1).length,p=Math.round(ok/Math.max(1,n)*100);return{pct:p,big:p+'%',label:`${ok} of ${n} on the first try`,score:p}};
const reg=(k,o)=>{if(!MODES.find(m=>m.k===k))MODES.splice(MODES.findIndex(m=>m.g==='_'),0,{k,...o});const c=CATS.find(c=>c.k===o.cat);if(c&&!c.m.includes(k))c.m.push(k);SHORT[k]=o.t};
const ACC={physical:'#5fbf9a',bigcities:'#e8a25a',tzquiz:'#a58be6'};
{const base=HOOK.gameStart;HOOK.gameStart=(g,k)=>{base?.(g,k);const m=k||g?.mode;if(ACC[m])$('#stage').style.setProperty('--acc',ACC[m])}}
const flyBox=(pts,maxK=6)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const b=[[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]];const ptop=HOOK.mapTop?.()??110,avH=H-ptop;
  const k=Math.max(1,Math.min(maxK,.55/Math.max((b[1][0]-b[0][0]+40)/W,(b[1][1]-b[0][1]+40)/avH)));svg.transition().duration(RMD*900).ease(d3.easeCubicInOut).call(zoom.transform,d3.zoomIdentity.translate(W/2,(H+ptop)/2).scale(k).translate(-(b[0][0]+b[1][0])/2,-(b[0][1]+b[1][1])/2))};
const near=(p,pool,n)=>pool.filter(x=>x.n!==p.n).map(x=>[x,d3.geoDistance(p.ll,x.ll)]).filter(x=>p.kind!=='rivers'||x[1]>.14).sort((a,b)=>a[1]-b[1]).slice(0,n*3).map(x=>x[0]);

/* ================= Physical Geography ================= */
reg('physical',{g:'Skills',cat:'earth',world:1,t:'Physical Geography',d:'Rivers, mountain ranges, deserts, seas and lakes. One lights up; name it.',ic:'<path d="m3 19 5-8 3 4 3-5 7 9z"/><path d="M3 6c2 0 2 1.5 4 1.5S9 6 11 6"/>'});
function physPool(kind){
  const uniq=(arr)=>{const m=new Map();for(const x of arr){if(!m.has(x.n))m.set(x.n,{...x,pts:[x.ll]});else m.get(x.n).pts.push(x.ll)}return[...m.values()]};
  if(kind==='rivers'){const rs=topojson.feature(TOPO,TOPO.objects.rivers).features.filter(f=>f.properties?.name&&((f.properties.r??9)<=4||['Mississippi','Colorado','Neva','Seine','Thames','Loire','Elbe','Vistula'].includes(f.properties.name)));const m=new Map();for(const f of rs){const n=f.properties.name;if(!m.has(n))m.set(n,{n,kind,fs:[f]});else m.get(n).fs.push(f)}
    return[...m.values()].map(x=>({...x,ll:d3.geoCentroid({type:'FeatureCollection',features:x.fs})}))}
  if(kind==='lakes')return topojson.feature(TOPO,TOPO.objects.lakes).features.filter(f=>f.properties?.name).map(f=>({n:f.properties.name,kind,fs:[f],ll:d3.geoCentroid(f)}));
  if(kind==='seas')return uniq(LAB.marine.filter(m=>['sea','gulf','bay','ocean','strait'].includes(m.t)&&m.r<=4).map(m=>({n:m.n,kind,ll:[m.x,m.y]})));
  const T=kind==='mountains'?'Mountains':'Desert';return uniq(LAB.phys.filter(p=>p.t===T).map(p=>({n:p.n,kind,ll:[p.x,p.y]})))}
const KN={rivers:'river',mountains:'mountain range',deserts:'desert',seas:'sea',lakes:'lake'};
EXT.physical=()=>{G.type='physical';G.noMissList=true;G.tick=tick;G.items=[];G.custom=pct;let Q=[];
  const setup=()=>{P.innerHTML=`<div class="p-ask">Physical geography: pick a set</div><div class="lst">${['mixed','rivers','mountains','deserts','seas','lakes'].map(k=>`<button class="chip" data-k="${k}">${k==='mixed'?'Mixed':k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`;swap();
    P.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>start(b.dataset.k))};
  const start=kind=>{const kinds=kind==='mixed'?['rivers','mountains','deserts','seas','lakes']:[kind];const pools={};for(const k of kinds)pools[k]=physPool(k);
    Q=[];for(let i=0;i<10;i++){const k=kinds[i%kinds.length],pool=pools[k].filter(p=>!Q.some(q=>q.n===p.n));if(pool.length<4)continue;const a=pool[Math.floor(RNG()*pool.length)];const opts=shuffle([a,...shuffle(near(a,pools[k],3)).slice(0,3)]);Q.push({...a,opts})}
    G.items=Q.map((_,i)=>'p'+i);G.idx=0;G.t0=Date.now();show()};
  const draw=q=>{gFx.selectAll('.phx').remove();const g=gFx.append('g').attr('class','phx');
    if(q.fs){g.selectAll('path').data(q.fs).join('path').attr('d',path).attr('class',q.kind==='lakes'?'phlake':'phriv')}
    for(const ll of (q.pts||[q.ll])){const p=proj(ll);if(!p)continue;g.append('circle').attr('class','phring').attr('cx',p[0]).attr('cy',p[1])}
    const pts=(q.fs?q.fs.flatMap(f=>{const b=path.bounds(f);return[b[0],b[1]]}):(q.pts||[q.ll]).map(ll=>proj(ll))).filter(p=>p&&isFinite(p[0]));if(pts.length)flyBox(pts,q.kind==='seas'?4:6)};
  const show=()=>{const q=Q[G.idx];draw(q);P.innerHTML=`<span class="ktag">${KN[q.kind]}</span><div class="p-ask">Which ${KN[q.kind]} is highlighted?</div><div class="choices">${q.opts.map(o=>`<button data-o="${esc(o.n)}">${esc(o.n)}</button>`).join('')}</div>${progressHTML()}`;swap();
    let tries=0,lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;if(b.dataset.o===q.n){lock=true;b.classList.add('y');sOk();mk(G.items[G.idx],Math.min(3,tries+1));nextQ(next,1100)}
      else{tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(tries>=2){lock=true;P.querySelector(`[data-o="${CSS.escape(q.n)}"]`)?.classList.add('y');mk(G.items[G.idx],4);nextQ(next,1600)}}})};
  const next=()=>{G.idx++;if(G.idx>=G.items.length){gFx.selectAll('.phx').remove();return finish()}show()};
  G.cleanup=()=>gFx?.selectAll('.phx').remove();
  {const pp=G.paint;G.paint=()=>{pp?.();if(Q[G.idx])draw(Q[G.idx])}}
  later(setup,400)};

/* ================= Big Cities: find the dot ================= */
reg('bigcities',{g:'Skills',cat:'earth',t:'Big Cities',d:'The biggest cities of a region as unlabeled dots. Click the one we name.',ic:'<rect x="4" y="10" width="5" height="10"/><rect x="10" y="4" width="5" height="16"/><rect x="16" y="13" width="4" height="7"/>'});
EXT.bigcities=()=>{G.type='bigcities';G.noMissList=true;G.tick=tick;G.custom=pct;
  const cs=[];for(const i of quizList(G.reg)){if(i.adm)continue;if(i.capLL&&i.cap?.[0])cs.push({n:i.cap[0],c:i,ll:i.capLL,pop:i.capPop||0});for(const c of i.cities||[])cs.push({n:c[0],c:i,ll:[c[1],c[2]],pop:c[3]||0})}
  const top=cs.sort((a,b)=>b.pop-a.pop).filter((x,k,a)=>a.findIndex(y=>y.n===x.n)===k).slice(0,10);
  if(top.length<4){setTimeout(()=>{toast('Not enough big cities here. Try a continent.',2400);goMenu()},500);G.items=[];return}
  const Q=shuffle(top);G.items=Q.map((_,i)=>'c'+i);let tries=0;
  const setup=()=>{gFx.selectAll('.bcg').remove();const g=gFx.append('g').attr('class','bcg');
    g.selectAll('circle').data(top).join('circle').attr('class','ccdot').attr('cx',d=>proj(d.ll)?.[0]).attr('cy',d=>proj(d.ll)?.[1]).on('click',function(e,d){e.stopPropagation();pick(d,this,e)});
    flyBox(top.map(d=>proj(d.ll)).filter(Boolean),6)};
  const pick=(d,el,e)=>{const q=Q[G.idx];if(!q||el.classList.contains('done'))return;
    if(d.n===q.n){el.classList.add('done');mk(G.items[G.idx],Math.min(3,tries+1));sOk();ripple(e,'#59d3c0');const p=proj(d.ll);gFx.select('.bcg').append('text').attr('class','cclab').attr('x',p[0]).attr('y',p[1]).attr('dy','-0.8em').text(d.n);tries=0;nextQ(next,500)}
    else{tries++;sBad();el.classList.remove('bad');void el.getBBox();el.classList.add('bad');toast(`That’s ${esc(d.n)}`,1000,'rgba(229,72,77,.92)');
      if(tries>=3){const t=gFx.selectAll('.bcg circle').filter(x=>x.n===q.n).node();t?.classList.add('done','miss');mk(G.items[G.idx],4);tries=0;nextQ(next,900)}}};
  const show=()=>{const q=Q[G.idx];P.innerHTML=`<div class="p-ask">Click the city</div><div class="p-big">${esc(q.n)}</div><div class="qsub">${flagImg(q.c.c2,'cfl')} ${esc(q.c.name)}${q.pop?` · ${fmt(q.pop)} people`:''}</div>${progressHTML()}`;swap()};
  const next=()=>{G.idx++;if(G.idx>=G.items.length)return nextQ(finish,700);show()};
  G.cleanup=()=>gFx?.selectAll('.bcg').remove();
  {const pp=G.paint;G.paint=()=>{pp?.();if(G&&G.idx<G.items.length&&!gFx.select('.bcg').size())setup()}}
  later(()=>{setup();show()},500)};

/* ================= Time Zones quiz ================= */
reg('tzquiz',{g:'Skills',cat:'earth',world:1,t:'Time Zones',d:'If it’s noon in one capital, what time is it in another? Uses each country’s real time today.',ic:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M3 12h2M19 12h2"/>'});
const offH=tz=>{try{const v=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value;const m=v.match(/GMT([+-])(\d+)(?::(\d+))?/);if(!m)return 0;return(m[1]==='-'?-1:1)*(+m[2]+(+(m[3]||0))/60)}catch(e){return null}};
const hm=h=>{h=((h%24)+24)%24;const H=Math.floor(h),M=Math.round((h-H)*60);return String(H).padStart(2,'0')+':'+String(M).padStart(2,'0')};
const utc=h=>'UTC'+(h>=0?'+':'−')+(()=>{const a=Math.abs(h),H=Math.floor(a),M=Math.round((a-H)*60);return H+(M?':'+String(M).padStart(2,'0'):'')})();
EXT.tzquiz=()=>{G.type='tzquiz';G.noMissList=true;G.tick=tick;G.custom=pct;
  const L=quizList('world').filter(i=>i.tz&&i.cap?.[0]&&FBY[i.id]).map(i=>({i,o:offH(i.tz)})).filter(x=>x.o!=null);
  const Q=[];for(let k=0;k<10;k++){const a=L[Math.floor(RNG()*L.length)];let b;do b=L[Math.floor(RNG()*L.length)];while(b.i.id===a.i.id||Math.abs(b.o-a.o)<1);
    if(k%3===2){const ans=utc(a.o),opts=new Set([ans]);while(opts.size<4){const d=[-3,-2,-1,1,2,3][Math.floor(RNG()*6)];opts.add(utc(Math.max(-12,Math.min(14,a.o+d))))}Q.push({t:'utc',a,ans,opts:shuffle([...opts])})}
    else{const base=[8,9,12,15,18][Math.floor(RNG()*5)];const ans=hm(base+b.o-a.o),opts=new Set([ans]);while(opts.size<4){opts.add(hm(base+b.o-a.o+[-3,-2,-1,1,2,3][Math.floor(RNG()*6)]))}Q.push({t:'diff',a,b,base,ans,opts:shuffle([...opts])})}}
  G.items=Q.map((_,i)=>'t'+i);
  const tzLayer=()=>{if(!TZT)return;gW.selectAll('.tzq').remove();const fs=topojson.feature(TZT,TZT.objects.tz).features;const g=gW.insert('g','.lbl').attr('class','tzq');g.selectAll('path').data(fs).join('path').attr('d',path).attr('class',f=>'tzb '+(Math.abs(f.properties.z)%2?'odd':'even'))};
  const show=()=>{const q=Q[G.idx];gW.selectAll('.c').classed('ok1 ok2 focus',false);setCls(q.a.i.id,'focus');if(q.b)setCls(q.b.i.id,'ok2');
    const fc=[FBY[q.a.i.id],q.b&&FBY[q.b.i.id]].filter(Boolean);const bb=fc.flatMap(f=>{const b=path.bounds(mainPart(f));return[b[0],b[1]]});flyBox(bb,4);
    const A=`${esc(q.a.i.cap[0])}, ${flagImg(q.a.i.c2,'cfl')}${esc(q.a.i.name)}`;
    P.innerHTML=q.t==='utc'?`<span class="ktag">Time zone</span><div class="p-ask">What is the time zone in ${A} today?</div><div class="choices">${q.opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>${progressHTML()}`
      :`<span class="ktag">Time difference</span><div class="p-ask">It’s <b>${hm(q.base)}</b> in ${A}. What time is it in ${esc(q.b.i.cap[0])}, ${flagImg(q.b.i.c2,'cfl')}${esc(q.b.i.name)}?</div><div class="choices">${q.opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>${progressHTML()}`;swap();
    let tries=0,lock=false;P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(lock)return;if(b.dataset.o===q.ans){lock=true;b.classList.add('y');sOk();mk(G.items[G.idx],Math.min(3,tries+1));expl(q,true);nextQ(next,1700)}
      else{tries++;b.classList.add('n');b.disabled=true;sBad();shake();if(tries>=2){lock=true;P.querySelector(`[data-o="${q.ans}"]`)?.classList.add('y');mk(G.items[G.idx],4);expl(q,false);nextQ(next,2300)}}})};
  const expl=(q,ok)=>P.insertAdjacentHTML('beforeend',`<div class="cres ${ok?'good':''}">${q.t==='utc'?`${esc(q.a.i.cap[0])} is on ${q.ans} today.`:`${esc(q.b.i.cap[0])} is ${utc(q.b.o).replace('UTC','UTC ')}, ${esc(q.a.i.cap[0])} is ${utc(q.a.o).replace('UTC','UTC ')}: ${Math.abs(q.b.o-q.a.o)} hours ${q.b.o>q.a.o?'ahead':'behind'}.`}</div>`);
  const next=()=>{G.idx++;if(G.idx>=G.items.length){gW.selectAll('.tzq').remove();return finish()}show()};
  G.cleanup=()=>gW?.selectAll('.tzq').remove();
  {const pp=G.paint;G.paint=()=>{pp?.();tzLayer();if(Q[G.idx]){setCls(Q[G.idx].a.i.id,'focus');if(Q[G.idx].b)setCls(Q[G.idx].b.i.id,'ok2')}}}
  HOOK.loadTZ().then(()=>{if(G&&G.type==='tzquiz')tzLayer()}).catch(()=>{});
  later(show,450)};

/* ================= more country maps (Natural Earth, loaded when picked) ================= */
const NEW={GBR:{name:'UK counties & council areas',box:[[-8.3,49.9],[1.8,60.9]],n:232,file:'gbr'},
  FRA:{name:'France departments',box:[[-5.2,41.3],[9.6,51.1]],n:96,file:'fra'},
  ITA:{name:'Italy provinces',box:[[6.6,36.6],[18.6,47.1]],n:110,file:'ita'},
  ESP:{name:'Spain provinces',box:[[-9.4,35.9],[4.4,43.8]],n:50,file:'esp'},
  ZAF:{name:'South Africa provinces',box:[[16.4,-34.9],[32.9,-22.1]],n:9,file:'zaf'},
  IDN:{name:'Indonesia provinces',box:[[95,-11],[141.1,6]],n:33,file:'idn'},
  GBN:{name:'UK nations',box:[[-8.3,49.9],[1.8,60.9]],n:4,file:'gbr',cc:'GBR',nations:1}};
const FIX={'Orange Free State':'Free State','North Ayshire':'North Ayrshire','Haute-Rhin':'Haut-Rhin','Meurhe-et-Moselle':'Meurthe-et-Moselle','Seien-et-Marne':'Seine-et-Marne',
  'Oristrano':'Oristano','Crotene':'Crotone','Aoste':'Aosta','Bozen':'Bolzano','Barletta-Andria Trani':'Barletta-Andria-Trani','Irian Jaya Barat':'Papua Barat',
  'Gerona':'Girona','Lérida':'Lleida','Orense':'Ourense','La Coruña':'A Coruña','Rhondda, Cynon, Taff':'Rhondda Cynon Taf'};
/* capitals: where the capital has the same name as the region, it isn't listed */
const CAPS={
 ZAF:{'Western Cape':'Cape Town','Eastern Cape':'Bhisho','Northern Cape':'Kimberley','Free State':'Bloemfontein','KwaZulu-Natal':'Pietermaritzburg','North West':'Mahikeng','Gauteng':'Johannesburg','Mpumalanga':'Mbombela','Limpopo':'Polokwane'},
 IDN:{'Aceh':'Banda Aceh','Sumatera Utara':'Medan','Sumatera Barat':'Padang','Riau':'Pekanbaru','Kepulauan Riau':'Tanjung Pinang','Sumatera Selatan':'Palembang','Bangka-Belitung':'Pangkal Pinang','Lampung':'Bandar Lampung','Jakarta Raya':'Jakarta','Banten':'Serang','Jawa Barat':'Bandung','Jawa Tengah':'Semarang','Jawa Timur':'Surabaya','Bali':'Denpasar','Nusa Tenggara Barat':'Mataram','Nusa Tenggara Timur':'Kupang','Kalimantan Barat':'Pontianak','Kalimantan Tengah':'Palangka Raya','Kalimantan Selatan':'Banjarbaru','Kalimantan Timur':'Samarinda','Sulawesi Utara':'Manado','Sulawesi Tengah':'Palu','Sulawesi Barat':'Mamuju','Sulawesi Selatan':'Makassar','Sulawesi Tenggara':'Kendari','Maluku':'Ambon','Maluku Utara':'Sofifi','Papua':'Jayapura','Papua Barat':'Manokwari'},
 ESP:{'Álava':'Vitoria-Gasteiz','Asturias':'Oviedo','Baleares':'Palma','Cantabria':'Santander','Gipuzkoa':'San Sebastián','La Rioja':'Logroño','Navarra':'Pamplona','Bizkaia':'Bilbao'},
 ITA:{'Forlì-Cesena':'Forlì','Carbonia-Iglesias':'Carbonia','Medio Campidano':'Sanluri','Olbia-Tempio':'Olbia','Ogliastra':'Tortolì','Massa-Carrara':'Massa','Barletta-Andria-Trani':'Barletta','Pesaro e Urbino':'Pesaro','Verbano-Cusio-Ossola':'Verbania','Monza e Brianza':'Monza','Roma':'Rome','Turin':'Turin'},
 FRA:{'Ain':'Bourg-en-Bresse','Aisne':'Laon','Allier':'Moulins','Alpes-de-Haute-Provence':'Digne-les-Bains','Hautes-Alpes':'Gap','Alpes-Maritimes':'Nice','Ardèche':'Privas','Ardennes':'Charleville-Mézières','Ariège':'Foix','Aube':'Troyes','Aude':'Carcassonne','Aveyron':'Rodez','Bouches-du-Rhône':'Marseille','Calvados':'Caen','Cantal':'Aurillac','Charente':'Angoulême','Charente-Maritime':'La Rochelle','Cher':'Bourges','Corrèze':'Tulle','Corse-du-Sud':'Ajaccio','Haute-Corse':'Bastia',"Côte-d'Or":'Dijon',"Côtes-d'Armor":'Saint-Brieuc','Creuse':'Guéret','Dordogne':'Périgueux','Doubs':'Besançon','Drôme':'Valence','Eure':'Évreux','Eure-et-Loir':'Chartres','Finistère':'Quimper','Gard':'Nîmes','Haute-Garonne':'Toulouse','Gers':'Auch','Gironde':'Bordeaux','Hérault':'Montpellier','Ille-et-Vilaine':'Rennes','Indre':'Châteauroux','Indre-et-Loire':'Tours','Isère':'Grenoble','Jura':'Lons-le-Saunier','Landes':'Mont-de-Marsan','Loir-et-Cher':'Blois','Loire':'Saint-Étienne','Haute-Loire':'Le Puy-en-Velay','Loire-Atlantique':'Nantes','Loiret':'Orléans','Lot':'Cahors','Lot-et-Garonne':'Agen','Lozère':'Mende','Maine-et-Loire':'Angers','Manche':'Saint-Lô','Marne':'Châlons-en-Champagne','Haute-Marne':'Chaumont','Mayenne':'Laval','Meurthe-et-Moselle':'Nancy','Meuse':'Bar-le-Duc','Morbihan':'Vannes','Moselle':'Metz','Nièvre':'Nevers','Nord':'Lille','Oise':'Beauvais','Orne':'Alençon','Pas-de-Calais':'Arras','Puy-de-Dôme':'Clermont-Ferrand','Pyrénées-Atlantiques':'Pau','Hautes-Pyrénées':'Tarbes','Pyrénées-Orientales':'Perpignan','Bas-Rhin':'Strasbourg','Haut-Rhin':'Colmar','Rhône':'Lyon','Haute-Saône':'Vesoul','Saône-et-Loire':'Mâcon','Sarthe':'Le Mans','Savoie':'Chambéry','Haute-Savoie':'Annecy','Seine-Maritime':'Rouen','Seine-et-Marne':'Melun','Yvelines':'Versailles','Deux-Sèvres':'Niort','Somme':'Amiens','Tarn':'Albi','Tarn-et-Garonne':'Montauban','Var':'Toulon','Vaucluse':'Avignon','Vendée':'La Roche-sur-Yon','Vienne':'Poitiers','Haute-Vienne':'Limoges','Vosges':'Épinal','Yonne':'Auxerre','Territoire de Belfort':'Belfort','Essonne':'Évry-Courcouronnes','Hauts-de-Seine':'Nanterre','Seine-Saint-Denis':'Bobigny','Val-de-Marne':'Créteil',"Val-d'Oise":'Cergy'},
 GBN:{'England':'London','Scotland':'Edinburgh','Wales':'Cardiff','Northern Ireland':'Belfast'}};
const capOf=(c,name)=>c==='GBR'?null:(CAPS[c]?.[name]||(['ITA','ESP','FRA','IDN'].includes(c)?name.split(/-| e /)[0]:null));
/* UK nation from a council area's centre point (border lines approximated) */
const nationOf=([lon,lat])=>lon<-5.4&&lat>54&&lat<55.4?'Northern Ireland':lat>55+(lon>-2.6?.35:0)?'Scotland':lat>51.35&&lat<53.45&&lon<-2.85&&!(lat>53.3&&lon>-3.2)?'Wales':'England';
const loaded={};
for(const c in NEW){const e=NEW[c];ADMC[c]={name:e.name,rot:-(e.box[0][0]+e.box[1][0])/2,box:e.box,lazy:1};ADMREG['adm-'+c]={...ADMC[c],adm:c};
  for(let k=0;k<e.n;k++)ADM.push({id:`${c}-stub${k}`,adm:c,name:'',stub:1,cap:[],tags:[]})}
const inBox=(ll,b)=>ll[0]>=b[0][0]-1&&ll[0]<=b[1][0]+1&&ll[1]>=b[0][1]-1&&ll[1]<=b[1][1]+1;
HOOK.loadNewAdm=c=>loaded[c]||(loaded[c]=fetch(`data/adm/${NEW[c].file}.topo.json`).then(r=>{if(!r.ok)throw new Error(c);return r.json()}).then(t=>{
  const obj=t.objects[NEW[c].file];let fs=topojson.feature(t,obj).features;let k=0;const real=[];
  if(NEW[c].nations){const groups={};obj.geometries.forEach((g,i)=>{const ll=d3.geoCentroid(fs[i]);(groups[nationOf(ll)]=groups[nationOf(ll)]||[]).push(g)});
    fs=Object.entries(groups).map(([n,gs])=>({type:'Feature',properties:{name:n},geometry:topojson.merge(t,gs)}))}
  for(const f of fs){const name=FIX[f.properties?.name]||f.properties?.name;if(!name)continue;const ll=d3.geoCentroid(f);if(!inBox(ll,NEW[c].box))continue;
    const id=`${c}-${++k}`,cap=capOf(c,name);f.id=id;f.c=c;f.properties={id};const e={id,name,adm:c,cap:cap?[cap]:[],sub:c==='GBR'?nationOf(ll):'',reg:NEW[c].name,ll,tags:[],alt:[],quiz:false};INFO[id]=e;real.push(e);FBY[id]=f;ADMF.push(f)}
  for(let i=ADM.length-1;i>=0;i--)if(ADM[i].stub&&ADM[i].adm===c)ADM.splice(i,1);ADM.push(...real);delete THUMB['adm-'+c];if(!MODE)drawMenu()}).catch(e=>{delete loaded[c];throw e}));
const isNew=r=>isAdm(r)&&NEW[r.slice(4)];
/* wait for the map before a game starts; capitals aren't available for these maps */
{const base=startGame;startGame=function(type,r,...a){const c=isNew(r)?r.slice(4):null;
  if(c==='GBR'&&['cappin','capquiz'].includes(type))return toast('Council areas don’t have capitals. Try UK nations for capitals.',2600);
  if(c&&!ADM.some(i=>i.adm===c&&!i.stub)){toast(`Loading ${NEW[c].name}…`,1400);return HOOK.loadNewAdm(c).then(()=>startGame(type,r,...a)).catch(()=>toast('Couldn’t load that map. Check your connection.',2600))}
  return base(type,r,...a)}}
{const base=startExplore;startExplore=function(r){const c=isNew(r)?r.slice(4):null;if(c&&!ADM.some(i=>i.adm===c&&!i.stub))return HOOK.loadNewAdm(c).then(()=>startExplore(r));return base(r)}}
/* region cards: show the country outline until its map is loaded */
{const base=thumb;thumb=function(r){const c=isNew(r)?r.slice(4):null;if(c&&!ADMF.some(f=>f.c===c)&&FBY[NEW[c].cc||c]){const w=150,h=96,f=FBY[NEW[c].cc||c];const pr=d3.geoMercator().fitExtent([[6,6],[w-6,h-6]],{type:'MultiPoint',coordinates:[NEW[c].box[0],NEW[c].box[1]]});return `<svg viewBox="0 0 ${w} ${h}"><path d="${d3.geoPath(pr)(f)||''}"/></svg>`}return base(r)}}
}
