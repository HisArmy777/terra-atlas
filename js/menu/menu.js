/* ---------- games ---------- */
const MODES=[
 {k:'pin',g:'Classic',adm:1,t:'Pin the Country',d:'We name it, you click it on a blank map.',ic:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'},
 {k:'type',g:'Classic',adm:1,t:'Name Them All',d:'Type every one you know before the clock runs out.',ic:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>'},
 {k:'flag',g:'Classic',t:'Flag Finder',d:'A flag appears. Find its country on the map.',ic:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'},
 {k:'cappin',g:'Classic',adm:1,t:'Capital Hunt',d:'We name a capital city. Click where it belongs.',ic:'<path d="m12 3 2.6 5.6 6 .6-4.5 4 1.3 6L12 16l-5.4 3.2 1.3-6-4.5-4 6-.6z"/>'},
 {k:'capquiz',g:'Classic',adm:1,t:'Capital Quiz',d:'A place lights up. Pick its capital from four.',ic:'<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5"/>'},
 {k:'nameit',g:'Classic',adm:1,t:'Name It',d:'A place lights up. Type its name.',ic:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="m14 6 3 3"/>'},
 {k:'daily',g:'Challenges',world:1,t:'Daily Challenge',d:'A fresh mix of 12 rounds every day: pins, flags, capitals and shapes. Same for everyone.',ic:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
 {k:'roulette',g:'Challenges',adm:1,t:'Roulette',d:'Spin for a random mode and region. Feeling lucky?',ic:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>'},
 {k:'speed',g:'Challenges',adm:1,t:'Speedrun',d:'Every country, no reveals. Wrong clicks cost 5 seconds.',ic:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'},
 {k:'survival',g:'Challenges',adm:1,t:'Survival',d:'One try each. Three lives. How far can you go?',ic:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'},
 {k:'hotcold',g:'Skills',adm:1,t:'Hot & Cold',d:'Find the mystery country. Every guess glows hotter the closer you get.',ic:'<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>'},
 {k:'hotcap',g:'Skills',t:'Hot & Cold: Capitals',d:'A mystery capital city. Guess capitals and follow the heat.',ic:'<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/><circle cx="12" cy="14" r="1.6"/>'},
 {k:'border',g:'Skills',t:'Borders',d:'A country lights up. Click every one of its neighbors.',ic:'<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/><path d="M9 4v13M15 7v13"/>'},
 {k:'outline',g:'Skills',t:'Outline',d:'Just the shape. Which country is it?',ic:'<path d="M6 4l5 2 3-1 4 4-1 4 2 4-5 3-4-2-4 1-2-5 2-4z"/>'},
 {k:'nature',g:'Skills',t:'Rivers & Peaks',d:'Name rivers, mountain ranges and deserts, and find the highest points.',ic:'<path d="m3 20 6-10 4 6 3-4 5 8z"/><path d="M3 6c3 0 3 2 6 2s3-2 6-2 3 2 6 2"/>'},
 {k:'city',g:'Skills',t:'City Pins',d:'Drop a pin where the city is. The closer you get, the more points.',ic:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'},
 {k:'fbuild',g:'Skills',t:'Flag Builder',d:'Rebuild the flag: pick the layout and paint the colors.',ic:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M9 5v14M15 5v14"/>'},
 {k:'explore',g:'Learn',adm:1,t:'Explore & Learn',d:'Capitals, cities, rivers, flags and facts. Turn on Learn mode to get quizzed as you go.',ic:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',learn:1},
 {k:'history',g:'Learn',t:'Time Machine',d:'See the world in 1880, 1914, 1945 and more. Empires, colonies, and a quiz for each year.',ic:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M3 12h2"/>',world:1},
 {k:'packs',g:'Learn',t:'Study Packs',d:'Smart lists like Most missed, or build your own and play any mode with it.',ic:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',world:1},
 {k:'hist',g:'_',t:'Time Machine quiz',d:''},
 {k:'lquiz',g:'_',t:'Lesson quiz',d:''},
 {k:'lessons',g:'Learn',t:'Lessons',d:'Guided tours of every corner of the world, one country at a time, then a quiz.',ic:'<path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>',world:1},
 {k:'trivia',g:'Skills',t:'Geo Trivia',d:'Which is bigger? Whose currency? Where would you hear this hello? Mixed questions with the answer shown on the map.',ic:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/>',world:1},
 {k:'speedq',g:'Challenges',t:'Speed Round',d:'15 rapid questions, 6 seconds each. Faster answers score more.',ic:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',world:1},
 {k:'weak',g:'Learn',adm:1,t:'Weak Spots',d:'Pin practice on the places you miss most.',ic:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/>'},
 {k:'progress',g:'Learn',adm:1,t:'Progress & Badges',d:'Your mastery map, history charts and badges.',ic:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'}
];
let MREG=store.get('reg','world');if(!REGIONS[MREG]&&!ADMREG[MREG])MREG='world';
const bestLabel=(k,b)=>k==='speedq'?b.s.toLocaleString('en-US')+' pts':k==='type'?b.s+'/'+b.n:k==='speed'?clock(b.s):k==='survival'?b.s+' pts':b.s+'%';
const CATS=[
 {k:'map',t:'Map Quizzes',s:'Find it on a blank map',c:'#59d3c0',m:['pin','type','nameit','outline','border'],ic:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'},
 {k:'flags',t:'Flags & Capitals',s:'Symbols and seats of power',c:'#f2c94c',m:['flag','fbuild','cappin','capquiz','hotcap'],ic:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'},
 {k:'chal',t:'Challenges',s:'Daily mix, streaks and survival',c:'#ff6a45',m:['daily','speedq','roulette','hotcold','speed','survival'],ic:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'},
 {k:'earth',t:'Earth & History',s:'Trivia, rivers, cities and empires',c:'#7aa7e0',m:['trivia','nature','city','history'],ic:'<path d="m3 20 6-10 4 6 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>'},
 {k:'learn',t:'Learn',s:'Explore the map at your own pace',c:'#c9a2e0',m:['lessons','explore','packs','weak'],ic:'<path d="M3 6l9-3 9 3-9 3z"/><path d="M7 8v5c0 1.7 2.2 3 5 3s5-1.3 5-3V8"/>'},
 /* last, so a mode keeps the colour of its own category elsewhere; reg skips the region step */
 {k:'states',t:'US States',s:'All 50 states and their capitals',c:'#ff9f43',reg:'adm-USA',m:['pin','type','nameit','outline','capquiz','cappin','speed','survival','hotcold','explore'],ic:'<path d="M3 7l7-1 6 1 5-2-2 6-2 2 1 4-3-1-5 1-2 2-2-3-3-1z"/>'}];
let CAT=null,PENDING=null;
const MN=k=>MODES.find(m=>m.k===k)?.t||k;
const DIRECT=['daily','roulette','history','packs'];
function showScr(id,back){document.querySelectorAll('#menu .scr').forEach(x=>{x.classList.toggle('back-in',!!back);x.classList.toggle('on',x.id===id)});$('#menu').dataset.s=id;$('#title').classList.toggle('on',id==='sTitle');gMove(id)}
$('#gear').onclick=$('#gear2').onclick=()=>HOOK.settings?.();
$('#playBtn').onclick=()=>{tone(392,.12);tone(523,.12,'sine',.06,.08);tone(784,.2,'sine',.05,.16);gBurst();$('#title').classList.add('go');setTimeout(()=>{$('#title').classList.remove('go');drawMenu();showScr('sHub')},650)};
$('#toTitle').onclick=()=>{tone(440,.05);CAT=null;showScr('sTitle',true)};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{tone(440,.05);CAT=null;HUB.st='modes';drawHub();showScr('sHub',true)});
$('#goProg').onclick=()=>HOOK.progress?.();HOOK.syncPill=()=>{if(!MODE)drawMenu()};$('#goParty').onclick=()=>HOOK.party?.();
function launch(m,r){MREG=r;store.set('reg',r);if(m==='explore'){store.set('last',{m,r});return startExplore(r)}startGame(m,r)}
/* region sheet */
const THUMB={};
function thumb(r){if(THUMB[r])return THUMB[r];const w=150,h=96,R=RG(r);let fs,pr;
  if(isAdm(r)){fs=ADMF.filter(f=>'adm-'+f.c===r)}else fs=FEATS.filter(f=>INFO[f.id]?.quiz&&inReg(INFO[f.id],r));
  if(R.usa)pr=d3.geoAlbersUsa().fitExtent([[4,4],[w-4,h-4]],{type:'FeatureCollection',features:fs});
  else{pr=d3.geoNaturalEarth1().rotate([R.rot||0,0]);if(R.box){const[[x0,y0],[x1,y1]]=R.box,pts=[];for(let t=0;t<=8;t++){const x=x0+(x1-x0)*t/8,y=y0+(y1-y0)*t/8;pts.push([x,y0],[x,y1],[x0,y],[x1,y])}pr.fitExtent([[4,4],[w-4,h-4]],{type:'MultiPoint',coordinates:pts})}else pr.fitExtent([[4,4],[w-4,h-4]],{type:'Sphere'})}
  const p=d3.geoPath(pr);return THUMB[r]=`<svg viewBox="0 0 ${w} ${h}">${fs.map(f=>`<path d="${p(f)||''}"/>`).join('')}</svg>`}
function openSheet(m){PENDING=m;const M=MODES.find(x=>x.k===m);$('#rsMode').textContent=M.t;const adm=!!M.adm;
  $('#rsTabs').style.display=adm?'':'none';drawSheet(adm&&isAdm(MREG)?'a':'c');$('#rsheet').classList.add('on')}
function drawSheet(t){$('#rsTabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  const list=t==='a'?Object.entries(ADMREG):Object.entries(REGIONS);
  $('#rsGrid').innerHTML=list.map(([k,r],n)=>`<button class="rc ${k===MREG?'on':''}" data-r="${k}" style="--d:${n*25}ms">${thumb(k)}<b>${esc(r.short&&W<600?r.short:r.name)}</b><small>${quizList(k).length}</small></button>`).join('')}
$('#rsTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)drawSheet(b.dataset.t)};
$('#rsGrid').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;tone(620,.07);$('#rsheet').classList.remove('on');launch(PENDING,b.dataset.r)};
$('#rsGrid').onmouseover=e=>{const b=e.target.closest('[data-r]');if(b&&b.dataset.r!==SPUN){SPUN=b.dataset.r;spinTo(SPUN)}};let SPUN=null;
$('#rsx').onclick=()=>$('#rsheet').classList.remove('on');$('#rsheet').onclick=e=>{if(e.target.id==='rsheet')$('#rsheet').classList.remove('on')};
const CODEBAN=['explore','progress','roulette','weak','daily','hist','history','packs'];
function playCode(str){const p=String(str).trim().toLowerCase().split('.');const m=MODES.find(x=>x.k===p[0]),rk=Object.keys(REGIONS).concat(Object.keys(ADMREG)).find(k=>k.toLowerCase()===p[1]);const seed=parseInt(p[2],36);
  if(!m||CODEBAN.includes(m.k)||!rk||!isFinite(seed)){toast("That code doesn't look right. It should look like pin.europe.ab12cd.87",2600);return}
  const beat=p[3]!=null&&p[3]!==''?+p[3]:null;startGame(m.k,rk,null,seed,beat)}
$('#codeGo').onclick=()=>playCode($('#codeIn').value);$('#codeIn').onkeydown=e=>{if(e.key==='Enter')playCode($('#codeIn').value)};
const weakList=r=>quizList(r).filter(i=>rec[i.id]&&rec[i.id].b>0).sort((a,b)=>(rec[b.id].b/(rec[b.id].o+rec[b.id].b))-(rec[a.id].b/(rec[a.id].o+rec[a.id].b))||rec[b.id].b-rec[a.id].b).slice(0,20);
