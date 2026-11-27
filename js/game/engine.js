function enterStage(){$('#menu').classList.add('off');setTimeout(()=>$('#stage').classList.add('on'),250);$('#res').classList.remove('on')}
$('#home').onclick=goMenu;
function goMenu(){HOOK.leave?.();stopGame();closePanel();MODE=null;$('#stage').classList.remove('on');$('#menu').classList.remove('off');$('#res').classList.remove('on');drawMenu();spinTo(MREG);const cs=$('#menu').dataset.s;if(cs==='sTitle'||cs==='sParty')showScr('sHub',true);else gMove(cs,0)}

function startExplore(r){stopGame();MODE='explore';G=null;enterStage();HOOK.gameStart?.(null,'explore');$('#prompt').style.display='none';$('#xbar').style.display='flex';$('#dice').style.display='';$('#tlist').style.display='none';setRegionView(r,true)}

function stopGame(){HOOK.leave?.();HOOK.hintClear?.();if(G){clearInterval(G.iv);G.cleanup?.()}G=null;$('#tlist').style.display='none'}

function startGame(type,r,pool,seed,beat){
  stopGame();closePanel();MODE='game';enterStage();
  seed=seed?seed>>>0:(Math.random()*4294967295)>>>0;RNG=mkRng(seed);if(!pool&&type!=='weak')store.set('last',{m:type,r});
  $('#xbar').style.display='none';$('#dice').style.display='none';
  let items=pool||quizList(r).filter(i=>HOOK.diffKeep?HOOK.diffKeep(i):true).map(i=>i.id);
  const mode=type;if(type==='weak'){items=weakList(r).map(i=>i.id);type=EXT.weakmix?'weakmix':'pin'}
  if(type==='cappin'||type==='capquiz'){const cnt={};items.forEach(id=>{const c=norm(INFO[id].cap?.[0]||'');cnt[c]=(cnt[c]||0)+1});items=items.filter(id=>INFO[id].cap?.length&&cnt[norm(INFO[id].cap[0])]===1)}
  G={type,mode,reg:r,pool:items.slice(),items:shuffle(items),idx:0,tries:0,res:{},done:new Set(),t0:Date.now(),click:null,practice:!!pool,combo:0,bestCombo:0,pts:0,seed,beat:beat??null};
  if(EXT[type])EXT[type]();else if(['pin','flag','cappin'].includes(type))pinGame();else if(type==='type')typeGame();else if(type==='nameit')nameGame();else if(type==='capquiz')capGame();
  G.cls=type;setRegionView(r,true);
  G.iv=setInterval(()=>G.tick?.(),250);
  $('#prompt').style.display='';
  HOOK.gameStart?.(G);
  if(G.beat!=null)setTimeout(()=>toast(`Friend's challenge · score to beat: <b>${bestLabel(G.mode,{s:G.beat,n:G.items.length})}</b>`,3200),900);
}
const later=(f,ms)=>{const g=G;setTimeout(()=>{if(G&&G===g)f()},ms)};const cur=()=>INFO[G.items[G.idx]];
function swap(){const p=$('#prompt');p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}
function shake(){const p=$('#prompt');p.classList.remove('shake');void p.offsetWidth;p.classList.add('shake')}
function progressHTML(){const n=G.items.length,d=G.idx,ok=Object.values(G.res).filter(v=>v===1).length;
  const mid=G.variant==='survival'?`<span>Lives <b class="lives">${'<i class="hp"></i>'.repeat(G.lives)}${'<i class="hp x"></i>'.repeat(3-G.lives)}</b></span><span>Score <b>${G.pts}</b></span>`:G.variant==='speed'?`<span>Penalty <b>+${G.pen||0}s</b></span>`:`<span>First try <b>${d?Math.round(ok/d*100):100}%</b></span>`;
  return `<div class="p-row"><span><b>${d}</b> / ${n}</span>${mid}<span id="clk"><b>${clock((Date.now()-G.t0)/1000+(G.pen||0))}</b></span>${G.combo>=2?`<span class="combo">Streak ×${G.combo}</span>`:''}</div><div class="bar"><i style="width:${d/n*100}%"></i></div>`}
function paintDone(){for(const[id,v]of Object.entries(G.res))setCls(id,G.type==='type'?(v?'found':'missed'):['','ok1','ok2','ok3','fail'][v])}

function record(id,v){G.res[id]=v;G.done.add(id);bumpRec(id,v===1);if(v===1){G.combo++;G.bestCombo=Math.max(G.bestCombo,G.combo)}else G.combo=0}

