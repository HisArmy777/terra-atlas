/* ---------- flag globe: a little globe made of flags, filling up as you find them ---------- */
const FG=(()=>{const box=document.createElement('div');box.id='fglobe';box.innerHTML='<canvas></canvas><div class="fgl"><b>Flag globe</b><span></span></div>';$('#stage').appendChild(box);
  const c=box.querySelector('canvas'),x=c.getContext('2d');let on=false,raf=0,feats=null,imgs={},rot=[0,-15],seen=new Set(store.get('flagsSeen',[])),lastT=0,dirty=0;
  const SZ=168,D=Math.min(devicePixelRatio||1,2);c.width=c.height=SZ*D;c.style.width=c.style.height=SZ+'px';
  const proj=d3.geoOrthographic().clipAngle(90).precision(0).scale(SZ*D/2-2*D).translate([SZ*D/2,SZ*D/2]),path=d3.geoPath(proj,x);
  function flagCanvas(c2){if(imgs[c2]!==undefined)return imgs[c2];imgs[c2]=null;if(!FLAGS[c2])return null;const im=new Image();im.onload=()=>{const cv2=document.createElement('canvas');cv2.width=48;cv2.height=32;cv2.getContext('2d').drawImage(im,0,0,48,32);imgs[c2]=cv2};im.src=flagURL(c2);return null}
  function draw(t){if(!on)return;raf=requestAnimationFrame(draw);if(t-lastT<40)return;lastT=t;
    if(!feats){if(!gFeats)return;feats=gFeats.map(f=>{const i=n3info(f.id);return{f,i,cc:i?.capLL||d3.geoCentroid(f)}})}
    rot[0]+=.35;proj.rotate(rot);const W=c.width,ctr=[-rot[0],-rot[1]];x.clearRect(0,0,W,W);
    x.fillStyle='#8fd3e8';x.beginPath();path({type:'Sphere'});x.fill();
    for(const o of feats){if(!o.i)continue;if(d3.geoDistance(o.cc,ctr)>1.95)continue;
      const has=seen.has(o.i.id)||G?.res?.[o.i.id]!=null&&G.res[o.i.id]<4;x.beginPath();path(o.f);
      if(has){const fc=flagCanvas(o.i.c2);if(fc){const bb=path.bounds(o.f);const w=bb[1][0]-bb[0][0],h=bb[1][1]-bb[0][1];if(w>0&&h>0&&w<W*1.2){x.save();x.clip();x.drawImage(fc,bb[0][0],bb[0][1],w,h);x.restore();continue}}x.fillStyle='#f2c94c';x.fill()}
      else{x.fillStyle='#fff3e0';x.fill()}}
    x.strokeStyle='rgba(31,42,68,.55)';x.lineWidth=.5*D;x.beginPath();for(const o of feats)path(o.f);x.stroke();
    const g=x.createRadialGradient(W*.35,W*.3,W*.05,W/2,W/2,W/2);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(31,42,68,.2)');x.fillStyle=g;x.beginPath();path({type:'Sphere'});x.fill();
    if(G&&G.res){let ch=0;for(const [id,v] of Object.entries(G.res))if(v<4&&INFO[id]&&!seen.has(id)){seen.add(id);ch=1}if(ch){dirty=1}}
    if(dirty&&t%2000<60){dirty=0;store.set('flagsSeen',[...seen])}
    box.querySelector('span').textContent=`${seen.size} of ${quizList('world').length} found`}
  return{on(){if(on)return;on=true;seen=new Set(store.get('flagsSeen',[]));{const rc=REGC[G?.reg];if(rc)rot=[rc[0],Math.max(-40,Math.min(10,rc[1]))]}box.classList.add('on');raf=requestAnimationFrame(draw)},off(){if(!on)return;on=false;cancelAnimationFrame(raf);box.classList.remove('on');store.set('flagsSeen',[...seen])},seen:()=>seen}})();

