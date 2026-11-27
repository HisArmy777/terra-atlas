{
/* ===== ambience: soft pad + wind ===== */
let AMB=null;
function ambStart(){if(AMB||!window.__set)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const ac=AC;const master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const dl=ac.createDelay(1);dl.delayTime.value=.42;const fb=ac.createGain();fb.gain.value=.35;lp.connect(master);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(master);
  const voices=[0,1,2,3].map(()=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';g.gain.value=0;o.connect(g);g.connect(lp);o.start();return{o,g}});
  const CH2=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]];let ci=0,vi=0;
  /* warmer, hopeful variations in the same slow style; menus rotate through these and the original every cycle */
  const VARS=[CH2,[[293.66,369.99,440,554.37],[246.94,293.66,369.99,440],[196,246.94,293.66,369.99],[220,277.18,329.63,440]],[[349.23,440,523.25,659.26],[329.63,392,523.25,659.26],[293.66,349.23,440,523.25],[233.08,293.66,349.23,440]],[[196,246.94,293.66,440],[261.63,329.63,392,493.88],[329.63,392,493.88,587.33],[293.66,392,440,587.33]]];
  const chime=(f,t)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=f;o.connect(g);g.connect(master);g.connect(dl);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.016,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.start(t);o.stop(t+2.7)};
  /* regional music: in a game the chords follow the region; menus keep the original pad */
  const REGP={africa:[[196,261.6,293.7,392],[174.6,220,261.6,349.2],[220,293.7,329.6,440],[196,246.9,293.7,392]],
    asia:[[220,293.7,329.6,440],[196,261.6,293.7,392],[246.9,329.6,392,493.9],[220,261.6,329.6,440]],
    americas:[[261.6,329.6,392,493.9],[293.7,349.2,440,523.3],[246.9,293.7,370,440],[220,277.2,329.6,415.3]],
    oceania:[[196,293.7,392,587.3],[174.6,261.6,349.2,523.3],[220,329.6,440,659.3],[196,293.7,392,493.9]],
    mideast:[[220,277.2,329.6,440],[233.1,293.7,349.2,466.2],[220,261.6,329.6,440],[196,246.9,293.7,392]]};
  const RMAP={namerica:'americas',samerica:'americas',caribbean:'americas',americas:'americas',pacific:'oceania',oceania:'oceania',africa:'africa',asia:'asia',mideast:'mideast'};
  const step=()=>{if(!AMB)return;const on=mstyle()==='ambient';const set=(MODE&&REGP[RMAP[REG]])||VARS[vi%VARS.length];const t=ac.currentTime,ch=set[ci%set.length];ci++;if(ci%set.length===0)vi++;if(on&&Math.random()<.45){const n=1+Math.floor(Math.random()*3);for(let j=0;j<n;j++)chime(ch[Math.floor(Math.random()*4)]*2,t+1.5+Math.random()*6)}voices.forEach((v,k)=>{v.o.frequency.setTargetAtTime(ch[k]/2,t,.8);v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(on?.05/(k+1.5):0,t,on?1.6:.4)})};
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=600;bp.Q.value=.7;const wg=ac.createGain();wg.gain.value=0;ns.connect(bp);bp.connect(wg);wg.connect(ac.destination);ns.start();
  const seqOut=ac.createGain();seqOut.gain.value=.9;seqOut.connect(master);const send=ac.createGain();send.gain.value=.18;seqOut.connect(send);send.connect(dl);
  AMB={master,wg,bp,iv:setInterval(step,9000),w:0,step,seq:startSeq(ac,seqOut,nb)};step();setVol()}catch(e){}}
function setVol(){if(!AMB)return;const s=window.__set,st=mstyle();AMB.master.gain.setTargetAtTime(s.music&&st!=='off'?.5*(s.mv??1):0,AC.currentTime,1.5)}

/* ===== music styles: Upbeat (default, 4 loops that rotate), Chill (2 loops), Ambient (the pad above), Off ===== */
try{if(window.__set&&window.__set.mstyle==='upbeat'&&!store.get('mstyle2',0)){delete window.__set.mstyle;store.set('settings',window.__set)}store.set('mstyle2',1)}catch(e){}/* Ambient is the default again; undo Upbeat once */
function mstyle(){const s=window.__set||{};return s.mstyle||(s.music===false?'off':'ambient')}
const LOOPS={
 upbeat:[
  {root:261.63,bpm:104,ch:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],arp:[0,1,2,1,0,2,1,2],bass:[1,0,0,1,1,0,1,0],kick:[1,0,0,0,1,0,0,0],hat:[0,1,0,1,0,1,0,1]},
  {root:293.66,bpm:108,ch:[[0,4,7],[5,9,12],[0,4,7],[7,11,14]],arp:[0,-1,2,1,-1,2,1,2],bass:[1,0,1,0,1,0,1,1],kick:[1,0,0,0,1,0,0,1],hat:[0,1,1,1,0,1,1,1]},
  {root:392,bpm:100,ch:[[9,12,16],[5,9,12],[0,4,7],[7,11,14]],arp:[2,1,0,1,2,-1,1,0],bass:[1,0,0,0,1,0,1,0],kick:[1,0,0,1,0,0,1,0],hat:[0,1,0,1,0,1,0,1],oct:.5},
  {root:349.23,bpm:112,ch:[[0,4,7],[4,7,11],[5,9,12],[7,11,14]],arp:[0,2,1,2,0,2,1,2],bass:[1,0,1,0,1,0,1,0],kick:[1,0,0,0,1,0,0,0],hat:[1,1,1,1,1,1,1,1],oct:.5}],
 chill:[
  {root:220,bpm:80,ch:[[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]],arp:[0,-1,2,-1,3,-1,1,-1],stab:[1,0,0,0,1,0,0,0],bass:[1,0,0,0,0,0,1,0],hat:[0,0,1,0,0,0,1,0]},
  {root:261.63,bpm:76,ch:[[0,4,7,11],[9,12,16,19],[2,5,9,12],[7,11,14,17]],arp:[-1,2,-1,1,-1,3,-1,0],stab:[1,0,0,0,0,0,1,0],bass:[1,0,0,1,0,0,0,0],hat:[0,0,0,1,0,0,0,1]}]};
function startSeq(ac,out,noise){let next=ac.currentTime+.1,stepN=0,li=0,lastStyle='';
  const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const pluck=(f,t,v,d=.45)=>{const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.type='triangle';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=2600;o.connect(lp);lp.connect(g);g.connect(out);env(g,t,v,.004,d);o.start(t);o.stop(t+d+.05)};
  const keys=(f,t,v,d=1.3)=>{for(const dt of [-4,4]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.detune.value=dt;o.connect(g);g.connect(out);env(g,t,v/2,.02,d);o.start(t);o.stop(t+d+.05)}};
  const bass=(f,t,v,d=.32)=>{const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();o.type='triangle';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=480;o.connect(lp);lp.connect(g);g.connect(out);env(g,t,v,.006,d);o.start(t);o.stop(t+d+.05)};
  const kick=(t,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(46,t+.12);o.connect(g);g.connect(out);env(g,t,v,.003,.22);o.start(t);o.stop(t+.3)};
  const hat=(t,v)=>{const s=ac.createBufferSource(),hp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;hp.type='highpass';hp.frequency.value=7200;s.connect(hp);hp.connect(g);g.connect(out);env(g,t,v,.002,.045);s.start(t,Math.random()*1.5,.08)};
  return setInterval(()=>{const st=mstyle(),L=LOOPS[st];if(st!==lastStyle){lastStyle=st;stepN=0;li=Math.floor(Math.random()*(L?.length||1));AMB?.step?.()}
    if(!L||document.hidden){next=ac.currentTime+.1;return}if(next<ac.currentTime-.05)next=ac.currentTime+.05;/* skip notes missed while asleep instead of catching up all at once */
    while(next<ac.currentTime+.15){const P=L[li%L.length],s=stepN%8,bar=Math.floor(stepN/8),ch=P.ch[bar%P.ch.length],oc=P.oct||1,sd=60/P.bpm/2,t=next;
      const a=P.arp[s];if(a>=0&&ch[a]!=null)(st==='chill'?keys:pluck)(P.root*oc*Math.pow(2,ch[a]/12),t,st==='chill'?.045:.05,st==='chill'?.9:.42);
      if(P.stab?.[s])ch.forEach(n=>keys(P.root*.5*Math.pow(2,n/12),t,.035,1.6));
      if(P.bass[s])bass(P.root*oc*.25*Math.pow(2,ch[0]/12),t,.08);
      if(P.kick?.[s])kick(t,.11);if(P.hat[s])hat(t,st==='chill'?.012:.018);
      next+=sd;stepN++;if(stepN>=64){stepN=0;li++}}},40)}
HOOK.mstyle=mstyle;

/* setting: Music style (replaces the old Music on/off switch) */
{const old=document.querySelector('#setm [data-s="music"]')?.closest('.srow');const row=document.createElement('label');row.className='srow';
 row.innerHTML='<span><b>Music style</b><small>The slow ambient score (default), chill keys, upbeat loops, or nothing</small></span><select id="optMstyle"><option value="ambient">Ambient</option><option value="chill">Chill</option><option value="upbeat">Upbeat</option><option value="off">Off</option></select>';
 if(old){old.after(row);old.style.display='none'}else document.querySelector('#setm .keys')?.before(row);
 const sel=row.querySelector('select');sel.value=mstyle();sel.onchange=()=>{const s=window.__set;s.mstyle=sel.value;s.music=sel.value!=='off';try{store.set('settings',s)}catch(e){}ambStart();setVol();AMB?.step?.()};
 const po=HOOK.settings;HOOK.settings=()=>{po?.();sel.value=mstyle()}}
HOOK.audioStart=ambStart;HOOK.setVol=setVol;
HOOK.wind=(v)=>{if(!AMB||!window.__set.ambient)return;AMB.w=Math.min(1,AMB.w+v);const t=AC.currentTime;AMB.wg.gain.setTargetAtTime(.002+.012*AMB.w,t,.25);AMB.bp.frequency.setTargetAtTime(380+300*AMB.w,t,.3)};
setInterval(()=>{if(AMB&&AC){AMB.w*=.68;AMB.wg.gain.setTargetAtTime(window.__set.ambient?.002+.012*AMB.w:0,AC.currentTime,.22)}},120);
document.addEventListener('pointerdown',()=>ambStart(),{once:true});

}
