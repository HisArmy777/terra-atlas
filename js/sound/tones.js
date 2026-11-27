/* ---------- audio ---------- */
let AC;
function tone(f,d=.12,type='sine',v=.07,delay=0){if(!sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sOk=()=>{tone(660,.1);tone(990,.16,'sine',.06,.07);HOOK.hap?.('ok')},sBad=()=>{tone(170,.2,'triangle',.09);HOOK.hap?.('bad')},sEnd=()=>[523,659,784,1046].forEach((f,i)=>tone(f,.25,'sine',.06,i*.11));

