/* ---------- expedition pieces (mockups/FINAL.md): round ring and streak meter in the question card, recent stops,
   points pop, compass mark, latitude/longitude ticks and the locator globe. Display only: it reads the game, never scores. */
{
const stage=$('#stage'),prompt=$('#prompt');
const add=(tag,id)=>{const e=tag==='svg'?document.createElementNS('http://www.w3.org/2000/svg','svg'):document.createElement(tag);e.id=id;stage.appendChild(e);return e};
const marks=add('svg','xmarks'),ticks=add('svg','xticks'),stopsBox=add('div','xstops'),loc=add('div','xloc');
for(const e of [marks,ticks,loc])e.setAttribute('aria-hidden','true');
const flame='<svg viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>';
const pinMode=()=>!!G&&['pin','flag','cappin'].includes(G.type);
let stops=[],found=null,miss=null,popT=0,missT=0;

/* ================= question card: round ring, flag, streak meter, score ================= */
function card(){
  const row=prompt.querySelector(':scope>.p-row'),on=pinMode()&&!!row;prompt.classList.toggle('xp',on);if(!on)return;
  const n=G.items.length,d=Math.min(G.idx,n),round=Math.min(G.idx+1,n);
  let ring=prompt.querySelector(':scope>.xring');
  if(!ring){ring=document.createElement('div');ring.className='xring';prompt.prepend(ring)}
  ring.style.setProperty('--p',(n?d/n*100:0)+'%');ring.innerHTML=`<div><b>${round}</b><small>of ${n}</small></div>`;ring.setAttribute('aria-label',`Round ${round} of ${n}`);
  const big=prompt.querySelector(':scope>.p-big'),i=cur();
  if(G.type==='pin'&&big&&i&&!big.querySelector('.pflag'))big.insertAdjacentHTML('beforeend',flagImg(i.c2,'pflag xflag'));
  let m=prompt.querySelector(':scope>.xstreak');
  if(!m){m=document.createElement('div');m.className='xstreak';row.before(m)}
  const c=G.combo;m.innerHTML=`<span>${flame}Streak x${c}</span><span class="xseg">${Array.from({length:8},(_,k)=>`<i${k<c?' class="on"':''}></i>`).join('')}</span>`;
  if(!G.variant){let s=row.querySelector('.xscore');if(!s){s=document.createElement('span');s.className='xscore';row.prepend(s)}s.innerHTML=`score<b>${G.pts.toLocaleString('en-US')}</b>`}
}
new MutationObserver(()=>{if(pinMode()&&prompt.querySelector(':scope>.p-row')&&!prompt.querySelector(':scope>.xring'))card();else if(!pinMode())prompt.classList.remove('xp')}).observe(prompt,{childList:true});

/* ================= recent stops ================= */
function drawStops(){
  stopsBox.innerHTML=stops.length?`<span class="xhead">Recent stops</span>${stops.map(s=>`<div class="xtag${s.bad?' bad':''}">${flagImg(INFO[s.id]?.c2)}<div><b>${esc(INFO[s.id]?.name||'')}</b><small>${esc(s.note)}</small></div></div>`).join('')}`:'';
}
const addStop=(id,note,bad)=>{stops.push({id,note,bad});if(stops.length>4)stops.shift();drawStops()};

/* ================= watch each answer ================= */
function watch(g){
  const click=g.click;if(!click)return;
  g.click=(id,e)=>{
    const target=g.items[g.idx],before={tries:g.tries,pts:g.pts,reveal:g.reveal,done:g.done.has(id)};
    const pt=e&&e.clientX!=null?d3.pointer(e,gW.node()):null;
    click(id,e);
    if(G!==g||!target||!INFO[id])return;
    if(id===target){
      const v=g.res[id];if(v==null)return;
      addStop(id,v===1?'first try':before.reveal?'shown to you':v===2?'second try':'third try',v===4);
      found=id;miss=null;
      const gain=g.pts-before.pts;if(gain>0)pop(id,gain);
    }else if(!before.reveal&&!before.done){
      addStop(id,g.type==='pin'?`not ${INFO[target].name}`:'wrong guess',true);
      miss=pt;clearTimeout(missT);missT=setTimeout(()=>{miss=null;draw()},2600);
    }
    card();draw();
  };
}

/* ================= compass mark, dashed line, points pop ================= */
/* marks are kept in map units; countries by id, so they follow zoom and refits */
const screen=p=>{const q=typeof p==='string'?FBY[p]?.lp:p;return q?d3.zoomTransform(svg.node()).apply(q):null};
let popAt=null,popN=0;
function pop(id,n){popAt=id;popN=n;clearTimeout(popT);popT=setTimeout(()=>{popAt=null;draw()},1700)}
/* up and right of the answer, kept on screen; if that lands on the locator globe, it sits just above the globe */
function popSpot([px,py]){
  const clamp=(v,hi)=>Math.max(34,Math.min(hi-34,v)),x=clamp(px+30,innerWidth);let y=clamp(py-30,innerHeight);
  const r=loc.classList.contains('on')&&loc.getBoundingClientRect();
  if(r&&x+32>r.left&&x-32<r.right&&y+26>r.top&&y-26<r.bottom)y=r.top-30;
  return [x,y]}
let lastMarks='';
function drawMarks(){
  let h='';
  if(pinMode()&&MODE==='game'){
    const c=screen(found),m=screen(miss),p=screen(popAt);
    if(c){const [x,y]=c;h+=`<g class="xrose" transform="translate(${x},${y})"><circle r="13"/>${[0,90,180,270].map(a=>`<path transform="rotate(${a})" d="M0-17V-10"/>`).join('')}${[45,135,225,315].map(a=>`<path transform="rotate(${a})" d="M0-13V-10.5"/>`).join('')}</g>`}
    if(m){if(c)h+=`<path class="xline" d="M${c[0]},${c[1]}L${m[0]},${m[1]}"/>`;h+=`<circle class="xdot" cx="${m[0]}" cy="${m[1]}" r="5"/>`}
    if(p){const [x,y]=popSpot(p);h+=`<g transform="translate(${x},${y})"><g class="xpop"><rect x="-29" y="-15" width="58" height="28" rx="9"/><text y="6">+${popN}</text></g></g>`}
  }
  if(h!==lastMarks){lastMarks=h;marks.innerHTML=h}
}

/* screen to longitude and latitude. d3's own Natural Earth inverse fails at some latitudes, so check it and
   otherwise solve it here: height depends only on latitude, and width is proportional to longitude */
function unproject(q){
  const good=ll=>{if(!ll||!isFinite(ll[0])||!isFinite(ll[1])||Math.abs(ll[1])>90)return false;const b=proj(ll);return !!b&&Math.hypot(b[0]-q[0],b[1]-q[1])<1};
  const direct=proj.invert?.(q);if(good(direct))return direct;if(!proj.rotate)return null;
  const c=-proj.rotate()[0];let lo=-89.9,hi=89.9;
  for(let k=0;k<30;k++){const m=(lo+hi)/2;if(proj([c,m])[1]>q[1])lo=m;else hi=m}
  const lat=(lo+hi)/2,a=proj([c,lat]),b=proj([c+10,lat]),d=10*(q[0]-a[0])/(b[0]-a[0]);
  if(Math.abs(d)>180)return null;const ll=[((c+d+540)%360)-180,lat];return good(ll)?ll:null}

/* ================= latitude and longitude ticks along the left and bottom edges ================= */
const wide=()=>innerWidth>760;
let lastTicks='';
function drawTicks(){
  let h='';
  if(MODE==='game'&&wide()&&proj){
    const t=d3.zoomTransform(svg.node()),W=innerWidth,H=innerHeight;
    const geo=(x,y)=>unproject(t.invert([x,y]));
    const boxes=[...stage.querySelectorAll('#xstops,#hud .brand,#fglobe.on,#prompt .hints,#prompt .legend,#xloc.on,#zoomer,#tlist')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
    const clear=(x,y)=>!boxes.some(r=>x>r.left-18&&x<r.right+18&&y>r.top-10&&y<r.bottom+10);
    const edge=(k,from,to,pt)=>{
      const s=[];for(let v=from;v<=to;v+=3){const ll=geo(...pt(v));s.push(ll?[v,ll[k]]:null)}
      const ok=s.filter(Boolean);if(ok.length<2)return;
      const span=Math.abs(ok[ok.length-1][1]-ok[0][1]),step=[1,2,5,10,20,30,45].find(x=>span/x<=9)||60;
      for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];if(!a||!b||Math.abs(b[1]-a[1])>90)continue;const fa=Math.floor(a[1]/step),fb=Math.floor(b[1]/step);if(fa===fb)continue;
        const deg=Math.max(fa,fb)*step,v=b[0],[x,y]=pt(v);
        const name=deg===0||Math.abs(deg)===180?`${Math.abs(deg)}°`:`${Math.abs(deg)}°${k?(deg>0?'N':'S'):(deg>0?'E':'W')}`;
        if(k){if(clear(26,v))h+=`<path d="M9 ${v}h7"/><text x="20" y="${v+4}">${name}</text>`}
        else if(clear(v,y-8))h+=`<path d="M${v} ${H-9}v-7"/><text x="${v}" y="${H-21}" text-anchor="middle">${name}</text>`}
    };
    edge(1,110,H-40,v=>[14,v]);
    edge(0,60,W-60,v=>[v,H-14]);
  }
  if(h!==lastTicks){lastTicks=h;ticks.innerHTML=h}
}

/* ================= locator globe: where on Earth the view is ================= */
const GC=88,GR=70;let lastLoc='',landKey='';
function drawLoc(){
  const on=MODE==='game'&&innerWidth>=1000&&innerHeight>=620&&!!proj&&typeof gFeats!=='undefined'&&!!gFeats;
  loc.classList.toggle('on',on);stage.classList.toggle('xhasloc',on);if(!on)return;
  const t=d3.zoomTransform(svg.node()),W=innerWidth,H=innerHeight,top=HOOK.mapTop?.()??120;
  const geo=(x,y)=>unproject(t.invert([x,y]));
  const mid=geo(W/2,(H+top)/2);if(!mid)return;
  const side=geo(W/2,H-20),span=side?d3.geoDistance(mid,side)*180/Math.PI:30;
  const name=RG(REG).name,key=[name,mid[0].toFixed(0),mid[1].toFixed(0),span.toFixed(0)].join('|');if(key===lastLoc)return;lastLoc=key;
  const lat=Math.max(-55,Math.min(55,mid[1])),pr=d3.geoOrthographic().rotate([-mid[0],-lat]).translate([GC,GC]).scale(GR).precision(.6),pa=d3.geoPath(pr);
  const at=pr(mid),r=Math.max(9,Math.min(GR*.8,GR*Math.sin(Math.min(80,span*1.2)*Math.PI/180)));
  const label=`You're looking at ${/^(World|Whole)/i.test(name)?'the world':name}`;
  loc.innerHTML=`<svg viewBox="0 0 ${GC*2} ${GC*2}" width="${GC*2}" height="${GC*2}"><circle class="xorbit" cx="${GC}" cy="${GC}" r="82"/><circle class="xsea" cx="${GC}" cy="${GC}" r="${GR}"/><path class="xland" d="${gFeats.map(f=>pa(f)||'').join('')}"/><circle class="xrim" cx="${GC}" cy="${GC}" r="${GR+2}"/><circle class="xarea" cx="${at[0]}" cy="${at[1]}" r="${r}"/><path id="xarc" d="M${GC-81} ${GC}A81 81 0 0 1 ${GC+81} ${GC}" fill="none"/><text><textPath href="#xarc" startOffset="50%" text-anchor="middle"${label.length>34?' textLength="240" lengthAdjust="spacingAndGlyphs"':''}>${esc(label)}</textPath></text></svg>`;
}

/* ================= keep it all in step with the map ================= */
let raf=0,lt=0;
function draw(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!proj)return;drawMarks();drawTicks()})}
zoom.on('zoom.expedition',()=>{draw();clearTimeout(lt);lt=setTimeout(drawLoc,120)});
setInterval(()=>{if(!stage.classList.contains('on'))return;drawLoc();draw()},500);
const reset=()=>{stops=[];found=miss=popAt=null;clearTimeout(popT);clearTimeout(missT);drawStops();lastMarks=lastTicks=lastLoc='';marks.innerHTML=ticks.innerHTML=loc.innerHTML='';loc.classList.remove('on');stage.classList.remove('xhasloc');prompt.classList.remove('xp')};
{const base=HOOK.leave;HOOK.leave=(...a)=>{base?.(...a);reset()}}
{const base=HOOK.gameStart;HOOK.gameStart=(g,...a)=>{base?.(g,...a);if(g&&pinMode()){watch(g);card()}}}
}
