const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem('terra:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('terra:'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mkRng=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};let RNG=Math.random;let RMD=1;new MutationObserver(()=>{RMD=document.documentElement.classList.contains('rm')?0:1}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=RNG()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,'and').replace(/\bst\.\s*/g,'st ').replace(/\bsaint\b/g,'st').replace(/^the\s+/,'').replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};
const fmt=n=>n==null?'—':n>=1e9?(n/1e9).toFixed(2)+' billion':n>=1e6?(n/1e6).toFixed(n>=1e8?0:1)+' million':n>=1e4?Math.round(n/1e3)+',000':n.toLocaleString('en-US');
/* true while the typed name could still grow into a longer, unfound one (Niger, then Nigeria) */
const mayGrow=(map,k,found)=>{const me=map.get(k);for(const [n,id] of map)if(id!==me&&n.length>k.length&&n.startsWith(k)&&!found.has(id))return true;return false};
const clock=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

const REGIONS={
  world:{name:'World',rot:-10},
  africa:{name:'Africa',rot:-18,box:[[-19,-36],[53,38]]},
  americas:{name:'Americas',rot:90,box:[[-168,-56],[-32,72]]},
  namerica:{name:'North & Central America',short:'N. America',rot:100,box:[[-168,7],[-55,72]]},
  samerica:{name:'South America',short:'S. America',rot:60,box:[[-92,-56],[-34,13]]},
  europe:{name:'Europe',rot:-15,box:[[-25,34],[45,71]]},
  asia:{name:'Asia',rot:-88,box:[[26,-11],[146,55]]},
  oceania:{name:'Oceania',rot:-165,box:[[112,-48],[193,12]]},
  mideast:{name:'Middle East',rot:-44,box:[[25,12],[63,42]]},
  caribbean:{name:'Caribbean',rot:72,box:[[-86,9.5],[-59,27]]},
  pacific:{name:'Pacific islands',short:'Pacific',rot:-175,box:[[130,-24],[200,14]]}
};
const ALIAS={GBR:['UK','Britain','Great Britain','United Kingdom'],USA:['US','USA','America','United States of America'],COD:['DRC','DR Congo','Democratic Republic of Congo','Democratic Republic of the Congo','Congo Kinshasa','Zaire'],COG:['Congo','Republic of Congo','Republic of the Congo','Congo Brazzaville'],CIV:['Ivory Coast',"Cote d'Ivoire"],CZE:['Czechia','Czech Republic'],SWZ:['Eswatini','Swaziland'],MMR:['Myanmar','Burma'],MKD:['North Macedonia','Macedonia'],TLS:['East Timor','Timor Leste'],CPV:['Cape Verde','Cabo Verde'],VAT:['Vatican','Vatican City','Holy See'],KOR:['South Korea','Korea'],PRK:['North Korea'],FSM:['Micronesia'],KNA:['St Kitts and Nevis','St Kitts'],LCA:['St Lucia'],VCT:['St Vincent and the Grenadines','St Vincent'],ARE:['UAE','Emirates','United Arab Emirates'],TUR:['Turkey','Turkiye'],PSE:['Palestine'],BHS:['Bahamas'],GMB:['Gambia'],STP:['Sao Tome and Principe','Sao Tome'],BIH:['Bosnia','Bosnia and Herzegovina'],TTO:['Trinidad and Tobago','Trinidad'],ATG:['Antigua and Barbuda','Antigua'],CAF:['CAR','Central African Republic'],GNB:['Guinea Bissau'],PNG:['Papua New Guinea','PNG'],LAO:['Laos'],RUS:['Russia'],SYR:['Syria'],MDA:['Moldova'],VNM:['Vietnam','Viet Nam'],BRN:['Brunei'],IRN:['Iran'],NLD:['Netherlands','Holland'],SLB:['Solomon Islands','Solomons'],MHL:['Marshall Islands'],UNK:['Kosovo'],TWN:['Taiwan'],TZA:['Tanzania'],BOL:['Bolivia'],VEN:['Venezuela']};
const EUROPE_ALSO=['RUS','TUR','CYP','GEO','ARM','AZE'];

let INFO={},LIST=[],FEATS=[],FBY={},TOPO,LAB,GLOBE,FLAGS={};
let proj,path,W=0,H=0,K=1,REG='world',MODE=null,G=null,sound=store.get('sound',true);
const layerOn={dots:true,names:true,caps:true,cities:true,rivers:true,phys:true,seas:true};
const flagURL=c=>FLAGS[c]?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FLAGS[c]):'';
const flagImg=(c,cls='')=>FLAGS[c]?`<img class="${cls}" alt="" src="${flagURL(c)}">`:'';
const EXT={},HOOK={};let ADM=[],ADMF=[],TZT=null;
const isAdm=r=>String(r).startsWith('adm-');
const ADMC={USA:{name:'US states',rot:0,usa:1},CAN:{name:'Canada provinces',rot:96,box:[[-141,41],[-52,78]]},MEX:{name:'Mexico states',rot:102,box:[[-118,14],[-86,33]]},BRA:{name:'Brazil states',rot:54,box:[[-74,-34],[-34,5]]},AUS:{name:'Australia states',rot:-133,box:[[112,-44],[154,-10]]},IND:{name:'India states',rot:-82,box:[[68,6],[98,36]]},CHN:{name:'China provinces',rot:-104,box:[[73,18],[135,54]]},DEU:{name:'Germany states',rot:-10,box:[[5.8,47.2],[15.1,55.1]]},JPN:{name:'Japan prefectures',rot:-136,box:[[123,24],[146,45.6]]},RUS:{name:'Russia regions',rot:-100,box:[[19,41],[191,78]]},NGA:{name:'Nigeria states',rot:-8,box:[[2.6,4.2],[14.7,13.9]]},ARG:{name:'Argentina provinces',rot:65,box:[[-74,-55.5],[-53,-21.7]]}};
const ADMREG={};for(const c in ADMC)ADMREG['adm-'+c]={...ADMC[c],adm:c};
const RG=r=>REGIONS[r]||ADMREG[r]||(HOOK.subreg&&HOOK.subreg[r]);
const inReg=(i,r)=>i.adm?('adm-'+i.adm)===r:(r==='world'||(i.tags||[]).includes(r));
/* the 50 states have their own mode names and wording */
const US_NAMES={pin:'Pin the States',type:'Name the States',nameit:'Name That State',outline:'State Shapes',capquiz:'State Capital Quiz',cappin:'State Capital Hunt',speed:'State Speedrun',survival:'State Survival',hotcold:'Hot & Cold States',explore:'Explore the States'};
const modeIn=(k,r)=>r==='adm-USA'&&US_NAMES[k]||'';
const placeWord=r=>r==='adm-USA'?'state':isAdm(r)?'region':'country';
const quizList=r=>isAdm(r)?ADM.filter(i=>'adm-'+i.adm===r):LIST.filter(i=>i.quiz&&inReg(i,r));
const rec=store.get('rec',{});
const bumpRec=(id,ok)=>{const r=rec[id]||(rec[id]={o:0,b:0});ok?r.o++:r.b++;store.set('rec',rec)};

