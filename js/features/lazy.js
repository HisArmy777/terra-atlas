/* ---------- load big data only when a mode needs it ----------
   States & provinces (data/admin.json + adminfo.json, ~290 KB) load the first time a states map
   is shown or played; time zones (data/tz.json, ~120 KB) load when the time zone layer or quiz needs them. */
{
const getJSON=n=>fetch('data/'+n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()});
let admP=null,admReady=false;
HOOK.admReady=()=>admReady;
HOOK.loadAdmin=()=>admP||(admP=Promise.all([getJSON('admin'),getJSON('adminfo')]).then(([adm,adi])=>{
  for(const a of adi){const e={id:a.id,name:a.n,adm:a.c,cap:a.cap?[a.cap]:[],sub:a.t,reg:ADMC[a.c].name,ll:a.ll,tags:[],alt:[],quiz:false};INFO[a.id]=e;if(a.id!=='USA-DistrictofColumbia')ADM.push(e)}
  for(const f of topojson.feature(adm,adm.objects.admin).features){f.id=f.properties.id;f.c=INFO[f.id].adm;FBY[f.id]=f;ADMF.push(f)}
  for(const k in THUMB)if(k.startsWith('adm-'))delete THUMB[k];
  admReady=true;HOOK.admLoaded?.();if(!MODE)drawMenu();if($('#rsheet.on')&&PENDING)drawSheet(isAdm(MREG)?'a':'c')}).catch(e=>{admP=null;throw e}));
let tzP=null;HOOK.loadTZ=()=>tzP||(tzP=getJSON('tz').then(t=>{TZT=t;return t}).catch(e=>{tzP=null;throw e}));

/* anything that needs states data waits for it */
const needs=r=>isAdm(r)&&!ADMC[r.slice(4)]?.lazy&&!admReady;
const wait=(fn,label)=>{toast('Loading the '+label+' map…',1400);HOOK.loadAdmin().then(fn).catch(()=>toast('Couldn’t load that map. Check your connection and try again.',2600))};
{const base=startGame;startGame=function(type,r,...a){if(needs(r))return wait(()=>startGame(type,r,...a),RG(r)?.name||'states');return base(type,r,...a)}}
{const base=startExplore;startExplore=function(r){if(needs(r))return wait(()=>startExplore(r),RG(r)?.name||'states');return base(r)}}
/* region pickers that list states & provinces start loading as soon as they open */
const pre=()=>{if(!admReady)HOOK.loadAdmin().catch(()=>{})};
{const base=openSheet;openSheet=function(m){if(MODES.find(x=>x.k===m)?.adm)pre();return base(m)}}
{const base=drawCat;drawCat=function(){if(CATV.step==='region'&&MODES.find(x=>x.k===CATV.m)?.adm)pre();return base()}}
{const base=drawHub;drawHub=function(){if(HUB.st==='regions'&&MODES.find(x=>x.k===HUB.m)?.adm)pre();return base()}}
/* time zone layer */
{const base=HOOK.layer;HOOK.layer=(k,on)=>{if(k==='tz'&&on&&!TZT){HOOK.loadTZ().then(()=>base?.(k,on)).catch(()=>{});return}return base?.(k,on)}}
}
