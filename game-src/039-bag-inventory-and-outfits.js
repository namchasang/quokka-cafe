// ---------- bag, inventory and outfits ----------
const WARD={
 apron:{green:{name:'Green café apron',col:'#3e7d5c'},red:{name:'Red apron',col:'#c8344a',price:12,shop:'vp'},navy:{name:'Navy apron',col:'#1d3a6e',price:12,shop:'vp'},pink:{name:'Pink apron',col:'#e79ab0',price:12,shop:'vp'},gold:{name:'Gold apron',col:'#e8a33a',price:20,shop:'freo'}},
 hat:{sun:{name:'Straw sun hat',price:18,shop:'freo'},bush:{name:'Bush hat',price:25,shop:'island'},beanie:{name:'Beanie',price:10,shop:'vp'},cap:{name:'Rotto cap',price:12,shop:'island'}},
 acc:{shades:{name:'Sunglasses',price:15,shop:'sp'},flowers:{name:'Flower crown',price:14,shop:'freo'},scarf:{name:'Knitted scarf',price:12,shop:'vp'},snorkel:{name:'Snorkel mask',price:16,shop:'island'}}};
const WARD_SHOP={island:'gstore',sp:'servo',freo:'f_market',vp:'vp_kmax'};
Object.keys(WARD).forEach(slot=>Object.keys(WARD[slot]).forEach(id=>{const it=WARD[slot][id];if(!it.shop)return;const sh=SHOPS[WARD_SHOP[it.shop]];if(!sh)return;sh.items.push({id:'w_'+slot+'_'+id,name:it.name,price:it.price,desc:'Clothing for Kip. Open your Bag (G) to wear it.',own:()=>wardOwn(slot,id),buy:()=>{S.ward=S.ward||{};S.ward[slot+'_'+id]=1;}});}));
function wardOwn(slot,id){return(slot==='apron'&&id==='green')||!!(S.ward&&S.ward[slot+'_'+id]);}
function outfit(){S.outfit=S.outfit||{apron:'green',hat:null,acc:null};return S.outfit;}
function drawOutfit(P,o){if(!o)return;const S3=c=>{const h=hex(c);return[shade(h,.6),shade(h,.8),h,shade(h,1.15)];};
  if(o.acc==='scarf'){const sc=S3('#c8344a');for(let i=10;i<24;i++){P.set(i,16,sc[2]);P.set(i,17,sc[(i%2)?1:3]);}for(let j=17;j<22;j++){P.set(12,j,sc[1]);P.set(13,j,sc[2]);}}
  if(o.hat==='sun'){P.ell(16.5,5.6,10,1.8,S3('#e8c87a'));P.ell(16.5,3.8,5.6,2.8,S3('#e8c87a'));for(let i=11;i<22;i++)P.set(i,5,hex('#c8344a'));}
  else if(o.hat==='bush'){P.ell(16.5,5.8,10.5,1.7,S3('#8a5a36'));P.ell(16.5,3.6,5.2,2.8,S3('#8a5a36'));for(let i=12;i<21;i++)P.set(i,5,hex('#3a2416'));}
  else if(o.hat==='beanie'){P.ell(16.5,5,7.4,3.8,S3('#2f78a8'));for(let i=10;i<24;i++)P.set(i,7,hex('#f6f6f0'));P.ell(16.5,1.6,1.6,1.4,S3('#f6f6f0'));}
  else if(o.hat==='cap'){P.ell(16,5.4,6.6,3,S3('#c8344a'));P.ell(22.4,7,4.2,1.2,S3('#c8344a'));P.set(15,4,hex('#ffffff'));P.set(16,4,hex('#ffffff'));}
  if(o.acc==='shades'){const d=[18,18,26];for(let i=17;i<23;i++)P.set(i,9,d);[[17,10],[18,10],[19,10],[21,10],[22,10],[18,11],[21,11]].forEach(([i,j])=>P.set(i,j,d));P.set(18,10,[110,140,180]);P.set(21,10,[110,140,180]);}
  else if(o.acc==='flowers'&&!o.hat){[['#e8457a',11],['#ffd34d',13],['#ffffff',15],['#e8457a',17],['#9478d4',19],['#ffd34d',21]].forEach(([c,i])=>{P.set(i,5,hex(c));P.set(i+1,5,hex(c));P.set(i,6,hex('#3e7d5c'));});}
  else if(o.acc==='snorkel'){const b=S3('#2f78a8');for(let i=17;i<23;i++){P.set(i,8,b[1]);P.set(i,11,b[1]);}P.set(17,9,b[1]);P.set(17,10,b[1]);P.set(22,9,b[1]);P.set(22,10,b[1]);for(let i=18;i<22;i++){P.set(i,9,[150,210,240]);P.set(i,10,[120,190,230]);}for(let j=2;j<11;j++)P.set(24,j,hex('#f1c64a'));P.set(24,1,hex('#c8344a'));}}
function kipFrames(){const o=outfit();const col=(WARD.apron[o.apron]||WARD.apron.green).col;const F=[0,1,2].map(s=>kip32(s,col,null,o)).concat([0,1,2].map(s=>kipFB(0,s,col,null,o)),[0,1,2].map(s=>kipFB(1,s,col,null,o)));F.forEach(c=>c.__toon={k:'quokka',apron:col,kip:1,o});return F;}
function applyOutfit(){if(!player.mesh)return;const nm=spriteMesh(kipFrames(),1.15,1.15);player.mesh.userData.frames=nm.userData.frames;player.mesh.userData.cur=-1;showFrame(player.mesh);nm.geometry.dispose();const bi=BB.indexOf(nm);if(bi>=0)BB.splice(bi,1);const di=DIR4.indexOf(nm);if(di>=0)DIR4.splice(di,1);}
let bagTab='bag';
function openBag(){if(!running||overlay)return;if(brewSession?.openBag?.())return;if(brewSession?.openJob())return;
  /* Bag for every account (Paul, 19 Dec 2026): view-only Battle Journal, no GM check, no battle, nothing saved */
  if(!brewSession&&!brewAllowed()&&brewAllowed(true)&&!battleZones.has(zoneOf(player.x))){brewRetry=0;mountField(zoneOf(player.x),false,true,true);let n=0;const t=setInterval(()=>{if(overlay||++n>80)return clearInterval(t);if(brewSession?.openBag?.())clearInterval(t)},250);return}
  if(!brewSession&&brewAllowed()){brewRetry=0;brewField(zoneOf(player.x));let n=0;const t=setInterval(()=>{if(overlay||++n>40)return clearInterval(t);if(brewSession?.openJob())clearInterval(t)},250);return}
 bagTab='bag';renderBag();showOverlay('bag');}
function brewAllowed(view){
  if(view)return !VISIT&&!LIVE&&!RIDE&&!player.carry&&!transit&&running;
  return !VISIT&&!LIVE&&!RIDE&&!player.carry&&!transit&&running&&window.__FERN?.canTravel?.()&&
    AUTH.user&&AUTH.user===FERN.brewAccount&&AUTH.s?.at&&AUTH.s.exp>Date.now();
}
// BW01. Keep tutorial drops separate from crops and normal battle rewards.
const BW01={
  stage:()=>S.bw01?.stage??0,
  unlocked:()=>S.bw01?.stage===9,
  /* Fenn starts the Adventurer path himself (Paul, 20 Dec 2026: 'ปุ่มนายสถานียังอยู่ แก้เควสให้คุยกับ NPC Fenn') */
  fennStart(){if(!this.step(0,1))return false;say([{who:'Stationmaster Fenn',text:'อยากเป็นนักผจญภัยใช่ไหม? Moss ที่ Adventurer Pub สอนชงกาแฟกับฝึกสู้ แถมยังดูแลคาเฟ่ได้เหมือนเดิม'},{who:'Stationmaster Fenn',text:'ขึ้นรถไฟสายสีแดงที่ชานชาลา 2 ไป Brick Town พอถึงแล้วออกจากสถานีไปคุยกับ Ted นายสถานีในเมือง ดูเส้นทางได้ในหน้าเควสเสมอ'}]);return true;},
  step(from,to){
    if(!brewAllowed()||this.stage()!==from||to!==from+1)return false;
    const before=S.bw01;
    const prev=S.track;S.track=to===9?null:"story_adventurer";S.bw01={stage:to,beans:to>=5&&to<=7?to-4:0,flatWhite:to===9};
    save();
    if(readSlot(SLOT)?.bw01?.stage!==to){S.track=prev;S.bw01=before;toast('Save unavailable',3);return false}
    return true;
  },
  arrived(from,to,line,owner){
    if(owner!==S||from!=='fre'||to!=='brk'||line!=='BR'||this.stage()!==1)return;
    // fadeTo still owns transit here. Check again once the train has stopped.
    queueMicrotask(()=>{if(owner===S&&zoneOf(player.x)==='r2brk'&&this.step(1,2))toast('Adventurer · ออกจากสถานีไปคุยกับ Ted นายสถานีในเมือง Brick Town',4)});
  },
  log(){

    if(!brewAllowed())return;
    const n=this.stage(),z=zoneOf(player.x),owner=S;
    if(n===9){hideOverlays();bagTab='bag';openBag();return}
    if(n>0){S.track='story_adventurer';save()}
    if(n>=4&&n<=6){hideOverlays();TAKEME.start(brewGoal());return}
    const row=(name,note,act)=>{
      hideOverlays();
      openTravel('Adventurer · กาแฟแก้วแรกหลังการเดินทาง','Adventurer → Brewmaster',[{
        id:'bw01',name,note,fare:0,btn:'เลือก',ride:()=>{
          if(owner===S&&brewAllowed()&&this.stage()===n)act()
        }}],'เลือกเริ่มเควสได้เมื่อพร้อม · ปิดเพื่อกลับไปเล่นคาเฟ่');
      const b=document.getElementById('go-bw01');if(b)b.textContent='เลือก';
    };
    const talk=(who,text)=>say([{who,text}]);
    if(!n&&z!=='r2fre')return row('Fremantle Station','ไปคุยกับ Fenn นายสถานีเพื่อเลือกเส้นทางนักผจญภัย',()=>RAIL2.enter('fre'));
    if(!n)return row('คุยกับ Fenn นายสถานี · เลือก Adventurer','เรียนชงกาแฟกับ Moss และฝึกสู้ โดยยังดูแลคาเฟ่ได้',()=>{
      this.fennStart();
    });
    if(n===1){
      if(z!=='r2fre')return row('กลับไป Fremantle Station','ต้องขึ้นรถไฟจากชานชาลา 2',()=>RAIL2.enter('fre'));
      return row('รถไฟสายสีแดง → Brick Town','ค่าโดยสาร '+HUBS.train.fare+' เหรียญ · หรือเดินขึ้นรถไฟที่ชานชาลา 2',()=>RAIL2.trip('fre','brk'));
    }
    if(n===2&&z!=='brk')return row('ไป Brick Town · หา Ted','ออกจากสถานีไปคุยกับ Ted นายสถานีหน้าสถานีในเมือง',()=>{if(z==='r2brk'){try{return __BRICK.enter()}catch(e){}}RAIL2.enter('brk')});
    if(n===2)return row('คุยกับ Ted','Stationmaster Ted · Brick Town',()=>{
      if(this.step(2,3))talk('Ted','ยินดีต้อนรับสู่ Brick Town! Moss รออยู่ที่บาร์ใน Adventurer Pub ที่ Fern Falls เลือกเควสนี้ในหน้าเควส แล้วกด Take me there ได้เลย')
    });
    if(z==='fern')return row('เข้า Adventurer Pub','ไปพบ Moss ที่บาร์ในผับ',()=>{tripEnsure('fernpub');player.x=7140;player.z=7;updateCamera(0,true)});
    if(z!=='fernpub')return row('ไป Adventurer Pub · Fern Falls','พบ Moss ที่บาร์ในผับ',()=>FERN.travel());
    if(n===3)return row('พบ Moss · รับงานฝึกหัด','Threadling 3 ตัว · รับ Bitter Bean แน่นอนตัวละ 1 เมล็ด',()=>{
      if(this.step(3,4))talk('Moss','ที่นี่เราเตรียมเครื่องดื่มให้คนออกเดินทาง กด Take me there แล้วแตะ Threadlingที่ Valley Bridge เก็บ Bitter Bean สามเมล็ดกลับมา ฉันจะสอนชงกาแฟแก้วแรก')
    });
    if(n===7)return row('ส่ง Bitter Bean ×3 ให้ Moss','ครบแล้ว 3/3',()=>{
      if(this.step(7,8))talk('Moss','กลิ่นหอมใช้ได้! กลับมาที่กระดานแล้วลองชง Beginner Flat White สักแก้ว')
    });
    if(n===8)return row('ชง Beginner Flat White','ใช้เมล็ดที่ส่งให้ Moss · ปลดล็อก Brewmaster',()=>{
      if(this.step(8,9))talk('Moss','กาแฟแก้วแรกพร้อมแล้ว! ยินดีต้อนรับ Brewmaster แตะมอนสเตอร์ในเขตล่าเพื่อโจมตีได้เลย')
    });
  }
};


function brewBag(B,sec){
  if(!brewAllowed())return;

  if(!BW01.unlocked()){
    const log=document.createElement('button');log.className='qtab on';log.id='bw-log';
    log.textContent='Adventurer · '+['เริ่มเส้นทาง Adventurer','รถไฟไป Brick Town','คุยกับ Ted','พบ Moss ในผับ','ลานฝึก · 0/3','ลานฝึก · 1/3','ลานฝึก · 2/3','ส่ง Bitter Bean ×3','ชง Beginner Flat White'][BW01.stage()];
    log.onclick=()=>BW01.log();B.append(log);

    return;
  }
  sec('Adventurer Guild',['Caps','Leaves','Honey','Silk'].map((name,i)=>[name,'× '+(S.fernRun?.bag?.[i]||0)]),'');
  const b=document.createElement('button');b.className='qtab on';
  b.textContent='Brewmaster · Valley Bridge';
  b.onclick=()=>{hideOverlays();if(zoneOf(player.x)!=='tgorge')brewTravel(brewHunt());else toast('แตะมอนสเตอร์เพื่อโจมตี',3)};
  B.append(b);
}
function brewHunt(){return {zone:'tgorge',x:5550,z:32,label:'Valley Bridge · Threadling',bw:true}}
function brewGoal(){
  const n=BW01.stage();
  if(n>=9||!brewAllowed())return null;
  if(!n)return {zone:'r2fre',x:2127,z:4.2,label:'Fremantle Station · Fenn',bw:true};
  if(n===1)return {zone:'r2fre',x:2127,z:4.2,label:'Fremantle → Brick Town',bw:true};
  if(n===2){let t=[1942.4,-21.4];try{const N=window.__BRICKQ.NPC.ted;t=N.x!=null?[N.x,N.z]:N.where();}catch(e){}return {zone:'brk',x:t[0],z:t[1],label:'Brick Town · Ted',bw:true};}
  if(n>=4&&n<=6)return {...brewHunt(),...brewSession?.objective?.()};
  return n===8?{zone:'fernpub',x:7143.4,z:-9.4,label:'Adventurer Pub · Board',bw:true}:
    {zone:'fernpub',x:7130.4,z:2.6,label:'Adventurer Pub · Moss',bw:true}
}
const brewHopOk=false;let brewChain=null;
/* Paul, 19 Dec 2026: 'เควส adventurer ตั้งแต่ fremantle มา bricktown มา fern falls และกลับ fern falls ให้ take me there พาเดิน': no more teleports. The route is walked leg by leg:
   Fremantle Station (ticket gate, Platform 2 red train) -> Brick Town Station gate -> Brick Town -> Salt Lake -> Fern Falls -> pub door, and back out the same way
   (Fern Falls -> Mill Lake -> Valley Bridge). The walk carries on by itself in each new map (the player still taps gates, doors and the train). It ends after 6 minutes, in the goal map, or when the quest moves on. */
function bwEdges(){const E=[];try{EDGES.gates.forEach(g=>E.push({a:g.k,b:g.to,pt:()=>g.at||EDGES.place(g),label:'Walk to '+g.label}));
  EDGES.doors.forEach(D=>{if(D.pos)E.push({a:D.a,b:D.b,pt:()=>D.pos,label:(D.in||'').replace(/^\S+\s*/,'')||'door'});E.push({a:D.b,b:D.a,pt:()=>{const T=TRIPS[D.b],o=D.bPos||(T&&T.K&&(T.K.door||T.K.arrive));return o?[o[0],o[1]+1.2]:null},label:(D.out||'').replace(/^\S+\s*/,'')||'door'});});}catch(e){}return E}
function bwNext(target){const z0=zoneOf(player.x);if(z0===target)return null;const E=bwEdges(),prev={[z0]:null},q=[z0];
  while(q.length){const z=q.shift();if(z===target)break;E.filter(e=>e.a===z&&!(e.b in prev)).forEach(e=>{prev[e.b]=e;q.push(e.b)});}
  if(!(target in prev))return null;let e=prev[target];while(e&&e.a!==z0)e=prev[e.a];if(!e)return null;const p=e.pt();return p?{x:p[0],z:p[1],label:e.label,edge:e}:null}
window.__BWROUTE={next:bwNext,edges:bwEdges};
function bwStation(q){/* inside the two Brick Town line stations */
  const here=zoneOf(player.x);
  if(here==='r2fre'){const cx=RAIL2.STATIONS.fre.x;
    if(player.z>1.95)return {x:cx,z:2.45,label:'Ticket gate · tap to go onto the platforms'};
    return {x:cx,z:-9.2,label:'Red train · Platform 2 · tap Board when it stops'};}
  if(here==='r2brk')return {x:RAIL2.STATIONS.brk.x,z:1.45,label:'Station gate · tap to go out to Brick Town'};
  return null}
setInterval(()=>{try{const c=brewChain;if(!c)return;if(c.owner!==S||performance.now()-c.t0>360000||!brewAllowed()){brewChain=null;return}
  if(typeof running==='undefined'||!running||overlay||transit||TAKEME.path||!ui.dlg.hidden)return;
  const z=zoneOf(player.x),g=c.q?monAim(c.q):brewGoal();if(!g?.bw){brewChain=null;return}
  if(z===g.zone){brewChain=null;if(!(z==='r2fre'&&!g.mon&&BW01.stage()===1))TAKEME.start({...g,bw:false});return}
  if(z===c.from&&performance.now()-c.t<3500)return;
  c.from=z;c.t=performance.now();brewTravel(g)}catch(e){}},900);
/* Monsters tab (Paul, 20 Dec 2026): Take me there for any battle map; the final walk goes to the middle of the map where the monsters stand. */
const shoreHunts={
 fleigh:{x:4595,z:-25,r:8,name:'Galecrest Ray',lv:44},
 fsouth:{x:6046,z:-32,r:10,name:'Coral Regent',lv:50}
};
/* Paul 20 Dec 2026: the beaches have ordinary monsters across the whole map now, so the battle runs everywhere there (the boss still keeps to its ring) */
const shorePacks={
 fleigh:{x:4597,z:31,r:7,name:'Cococrab & Kitewing',lv:38,pack:true},
 fsouth:{x:6050,z:37,r:7,name:'Bubblebell & Shell Otter',lv:44,pack:true}
};
function shoreInside(z){
 return true
}
function monAim(q){const a=(q.pack?shorePacks:shoreHunts)[q.zone];if(a)return {...q,x:a.x,z:a.z+4,label:a.name};const K=TRIPS[q.zone]?.K;if(K&&K.x1!=null)return {...q,x:(K.x1+K.x2)/2,z:(K.z1+K.z2)/2};return q}
window.__MONHUNT={open:z=>battleZones.has(z),go:(z,pack=false)=>{if(!battleZones.has(z))return false;const q=monAim({zone:z,x:5550,z:32,label:'Monster hunt',bw:true,mon:true,pack});brewTravel(q);return true}};
function brewTravel(q){
  if(!brewAllowed()||!q?.bw)return;
  const here=zoneOf(player.x);
  if(here===q.zone&&q.zone==='r2fre'&&BW01.stage()===1)return BW01.log();
  if(here===q.zone)return TAKEME.start({...q,bw:false});
  const go=(P,label)=>{if(!P)return false;const near=Math.hypot(player.x-P.x,player.z-P.z)<2.6;if(near&&brewChain&&brewChain.from===here){brewChain.t=performance.now();return true}if(!near)toast(label||P.label,3);brewChain={owner:S,from:here,t:performance.now(),t0:brewChain?.t0||performance.now(),q:q.mon?q:null};TAKEME.start({x:P.x,z:P.z,label:P.label});return true};
  /* every other start (Paul, 20 Dec 2026: 'เชค take me there ในหน้า monster tab ... ทุกปุ่มทุก monster'): one router over walk gates, doors,
     Marlo's van, Gus's ferry, the red train, the Outpost shuttle and the Fremantle Station gate; the chain above re-asks at each new map */
  const skip=new Set();let r=null;for(let k=0;k<5;k++){r=huntRoute(here,q.zone,skip);if(!r)break;let P=null;try{P=r.pt()}catch(e){}if(P)return go(P,P.label);skip.add(r)}
  if(!r&&(q.zone==='r2fre'||q.zone==='r2brk'))return RAIL2.enter(q.zone.slice(2));
  toast('No walking route to '+(q.label||'that map')+' from here. Travel with Postie Ken (100 coins) in any town.',3.6)
}
/* hunt router: zone graph with weights; a locked gate costs a lot so open ways win, but it is still shown (its 🔒 message tells what opens it) */
function huntTgt(re){try{const t=buildTargets().find(t=>t&&re.test(t.label||''));return t?{x:t.x,z:t.z,label:String(t.label).replace(/^[^A-Za-z0-9]+/,'')}:null}catch(e){return null}}
function huntEdges(){const E=[];const lk=g=>{try{return !!(EDGES.lockFn&&EDGES.lockFn(g))}catch(e){return false}};
  try{EDGES.gates.forEach(g=>E.push({a:g.k,b:g.to,w:1+(lk(g)?30:0),pt:()=>{const p=g.at||EDGES.place(g);return p?{x:p[0],z:p[1],label:'Walk to '+g.label}:null}}));
    EDGES.doors.forEach(D=>{if(D.pos)E.push({a:D.a,b:D.b,w:1+(lk({k:D.a,to:D.b})?30:0),pt:()=>({x:D.pos[0],z:D.pos[1],label:(D.in||'').replace(/^\S+\s*/,'')||'door'})});
      E.push({a:D.b,b:D.a,w:1,pt:()=>{const T=TRIPS[D.b],o=D.bPos||(T&&T.K&&(T.K.door||T.K.arrive));return o?{x:o[0],z:o[1]+1.2,label:(D.out||'').replace(/^\S+\s*/,'')||'door'}:null}});});}catch(e){}
  const add=(a,b,w,f)=>E.push({a,b,w,pt:f});
  add('island','srp',3,()=>{const C=window.__CAMPFISH,d=C&&(C.door||C.npc);return d?{x:d.x,z:d.z,label:'Ride to Serpentine Falls with Marlo'}:(huntTgt(/Ride to Serpentine Falls with Marlo/)||(()=>{try{const g=C&&C.spot||IBMAP.gp('gp_marlo');return g?{x:g.x,z:g.z+2.4,label:'Ride to Serpentine Falls with Marlo'}:null}catch(e){return null}})())});
  add('srp','island',3,()=>huntTgt(/Ride home with Marlo/));
  add('island','r2fre',3,()=>typeof gus!=='undefined'&&gus?{x:gus.x,z:gus.z,label:'Talk to Gus · ferry to Fremantle Station'}:null);
  add('r2fre','island',3,()=>player.z>1.95?huntTgt(/Gate · tap on to the platforms/):huntTgt(/Ticket office · ferry to Rottnest/));
  add('r2fre','brk',3,()=>bwStation());
  add('brk','r2fre',3,()=>huntTgt(/Platform 1 · train to Fremantle/)&&!huntTgt(/Gate · tap on to the platform/)?huntTgt(/Platform 1 · train to Fremantle/):(huntTgt(/Gate · tap on to the platform/)||huntTgt(/Platform 1 · train to Fremantle/)));
  add('brk','outpost',2,()=>huntTgt(/Shuttle · Brick Outpost/));
  add('outpost','brk',2,()=>huntTgt(/Shuttle · Brick Town/));
  add('island','farm',2,()=>huntTgt(/Enter Quokka Farm/));add('farm','island',2,()=>huntTgt(/Back to Rottnest/));/* Quokka Farm door both ways (Paul, 21 Dec 2026) */
  let pass=true;try{pass=freoUnlocked();}catch(e){}
  add('r2fre','freo',2+(pass?0:30),()=>player.z>1.95?huntTgt(/Gate · tap on to the platforms/):huntTgt(/^\W*Gate · (?!tap on)/));
  add('freo','r2fre',2,()=>huntTgt(/^Enter Fremantle Station/));
  return E}
function huntRoute(from,to,skip){if(from===to)return null;let E=huntEdges();if(skip&&skip.size){const ks=[...skip].map(e=>e.a+'>'+e.b+'>'+e.w);E=E.filter(e=>!ks.includes(e.a+'>'+e.b+'>'+e.w))}const dist={[from]:0},prev={},open=[from],done=new Set();
  while(open.length){open.sort((a,b)=>dist[a]-dist[b]);const z=open.shift();if(done.has(z))continue;done.add(z);if(z===to)break;
    E.forEach(e=>{if(e.a!==z)return;const d=dist[z]+e.w;if(dist[e.b]==null||d<dist[e.b]){dist[e.b]=d;prev[e.b]=e;open.push(e.b)}})}
  if(dist[to]==null)return null;let e=prev[to];while(e&&e.a!==from)e=prev[e.a];return e||null}
window.__HUNTROUTE={route:huntRoute,edges:huntEdges};
/* Paul, 20 Dec 2026 ('แก้ไม่ให้เควส Bring Mum & Dad ขึ้น track ตลอดเวลา'): an Adventurer's HUD card falls back to the Adventurer story, not the café's main goal (parts 067b, 188-hud2) */
window.__advPath=()=>{try{const p=S.ng&&S.ng.path;return p==='battle'||(p!=='cozy'&&BW01.stage()>=1)}catch(e){return false}};
let brewSession=null,brewRetry=0;
/* job outfit on the game's own Kip (part 188-anime-cast): every battle map once a job is unlocked; off in towns */
window.__JOBMAP=()=>{try{return battleZones.has(zoneOf(player.x))&&BW01.unlocked()}catch(e){return false}};
const BZ_ALL=['fleigh','fsouth','bsalt','bdig','bflow','outpost','tgorge','tlow','sjar','fernpub','silkarena'],BZ_FIRST=['fleigh','fsouth','tgorge','fernpub','tlow','sjar','outpost','bsalt','bflow','bdig','silkarena'];/* silkarena: the Raid Boss arena (WO-9), only reachable from the pub's Raid Boss board *//* Paul 20 Dec 2026: Salt Lake, Wildflower Plains, Old Diggings open to every signed-in player */
/* limited opening (Paul, 19 Dec 2026): players fight only at Valley Bridge (first boss: Queen Weaver); GM accounts keep every battle map. ?allhunts opens all for QA. */
const JOBSWITCH_LIVE=true;
const battleZones={has:z=>(isGM()||/[?&#]allhunts\b/.test(location.search+location.hash)?BZ_ALL:BZ_FIRST).includes(z)};
function brewField(z){
  const battle=shoreInside(z)&&battleZones.has(z)&&!!TRIPS[z]?.built;
  if(brewSession&&(!brewSession.valid()||(brewSession.only&&battle&&z!=='fernpub')))brewSession.leave();
  if(brewSession||performance.now()<brewRetry||!brewAllowed())return;
  // Battle Journal on every map (Paul, 19 Dec 2026): outside the battle maps only the journal is mounted.
  if(!battle){mountField(z,false,true);return}
  const trial=BW01.stage()>=4&&BW01.stage()<=6&&z==='tgorge';
  if(trial||BW01.unlocked())mountField(z,trial)
}
async function mountField(z,trial,only=false,view=false){
  const startStage=BW01.stage(),keys=['fernCaps','fernLeaves','fernHoney','fernSilk'];
  const host=document.createElement('div'),abort=new AbortController(),{signal}=abort;
  const owner=S,slot=SLOT,user=AUTH.user,group=new THREE.Group();
  const T=only?{G:new THREE.Group(),K:{h:()=>0,walk:()=>true,x1:-50,x2:50,z1:-50,z2:50}}:TRIPS[z];
  const current=()=>!signal.aborted&&brewAllowed(view)&&S===owner&&SLOT===slot&&user===AUTH.user;
  const valid=()=>current()&&(only?!shoreInside(zoneOf(player.x))||!battleZones.has(zoneOf(player.x))||!TRIPS[zoneOf(player.x)]?.built||zoneOf(player.x)==='fernpub':zoneOf(player.x)===z&&shoreInside(z))&&(trial?BW01.stage()>=4&&BW01.stage()<=6:(only||BW01.unlocked()));
  let game;
  brewSession={only,view,valid,leave,hud:()=>valid()&&!view?game?.hud?.():null,openJob:()=>valid()&&!!game?.openJob?.(),openBag:()=>valid()&&!!game?.openBag?.(),objective:()=>game?.objective?.()};
  const session=brewSession;
    const resources=()=>[S.coins,...keys.map((k,i)=>S.fernRun?.bag?.[i]??0),S.stock.tea??0,S.stock.beans??0];
    let balance=resources();
    function store(data,energy){
      const now=resources();
      if(!current())throw Error('Session changed');
      const state=structuredClone(data),{tea,beans}=state.campaign.stock;
      if(Number.isFinite(state.coins))state.coins=Math.round(state.coins);/* a fight that already holds part-coins (Leaf Boar paid 3.6) still saves */
      // Apply only combat deltas. Café earnings and other bag changes can occur mid-fight.
      const snapshot=[state.coins,...state.bag,tea,beans];
      if(Number.isFinite(state.xp))state.xp=Math.max(0,Math.round(state.xp));
      const next=snapshot.map((v,i)=>{const n=now[i]+v-balance[i];return Number.isFinite(n)?Math.round(n):n});/* QA 19 Dec 2026: a wallet or stock that already holds a fraction (100.2 coins) failed every battle save */
      const sta=only||view?S.stamina:energy;/* the Battle Journal session on non-battle maps regenerates battle energy: it must not refill café stamina */
      state.bag=next.slice(1,5);
      const why=next.length!==7||next.some(n=>!Number.isSafeInteger(n)||n<0)?'items '+JSON.stringify(next):
        !Number.isInteger(state.lv)||state.lv<1||state.lv>50?'level '+state.lv:!Number.isSafeInteger(state.xp)||state.xp<0?'xp '+state.xp:
        !Number.isFinite(energy)||energy<0||energy>100?'stamina '+energy:'';
      if(why){try{console.warn('Invalid battle result:',why,{now,balance,snapshot});window.__lastStoreError=why}catch(e){}throw Error('Invalid battle result ('+why.split(' ')[0]+')');}
      delete state.coins;delete state.campaign.stock;
      const before={coins:S.coins,stock:S.stock,fernRun:S.fernRun,stamina:S.stamina};

      Object.assign(S,{coins:next[0],stock:{...S.stock,tea:next[5],beans:next[6]},fernRun:state,stamina:sta});
      save();
      const stored=readSlot(slot);
      if(!stored||stored.coins!==S.coins||stored.stamina!==sta||
         JSON.stringify(stored.fernRun)!==JSON.stringify(state)||
         stored.stock?.tea!==next[5]||stored.stock?.beans!==next[6]){
        Object.assign(S,before);throw Error('Save failed');
      }
      balance=snapshot;
    }

  function leave(defeat=false,error=null){
    if(signal.aborted)return;
    const ok=current();
    try{if(ok&&!error)game?.flush()}catch(e){error=e}
    abort.abort();host.remove();T.G.remove(group);
    const disposed=new Set();
    group.traverse(o=>{for(const m of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){
      if(m&&!disposed.has(m)){disposed.add(m);m.dispose?.()}
    }});
    if(session===brewSession)brewSession=null;
    if(ok&&defeat){hideOverlays();FERN.wakeAtPub(0)}
    if(error){brewRetry=performance.now()+15000;console.error('Brewmaster',error);toast(error.message,3)}
  }
  try{
    const [gm,{mount}]=await Promise.all([view?true:acRpc('qc_is_gm'),import(new URL('game-src/brewmaster/scene.js?field=mon57-elements',document.baseURI).href)]);
    if(!valid())return leave();
    /* limited opening (Paul, 19 Dec 2026): a verified Google account may fight in the released areas (Valley Bridge, pub) and use the journal elsewhere; every other battle map needs the server's GM answer */
    if(gm!==true&&!(window.__FERN?.live&&(view||only||BZ_FIRST.includes(z))))throw Error('GM verification required');
    balance=resources();
    host.id='fieldBattle';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:55';
    document.body.append(host);
    group.name='Field combat';group.__pxSkip=group.__islKeep=1;T.G.add(group);
    const world={group,pack:shorePacks[z],shore:shoreHunts[z],K:T.K,camera,renderer,player,z,valid,journalOnly:only||view||z==='fernpub',viewOnly:view,get night(){return typeof NIGHT==='number'?NIGHT:0},
      paused:()=>!!(overlay||!ui.dlg.hidden||document.hidden),
      onFoot(inCombat){
        document.body.classList.toggle('combatOnFoot',inCombat);
        if(!inCombat)return;
        const road=window.__ROADTRIP;
        if(road?.car?.on)road.park(true);
        if(player.bike){player.bike=false;toast('On foot for combat',1.4)}
      },
      walk:(p)=>TAKEME.start({x:p.x,z:p.z,combat:true}),
      stop:()=>{if(TAKEME.goal?.combat)TAKEME.stop()},
      walking:()=>!!TAKEME.goal?.combat,
      route:()=>!!TAKEME.path,
      pub:()=>{if(valid())brewTravel({zone:'fernpub',x:7143.4,z:-9.4,label:'Adventurer Pub',bw:true})},
      toast};
    signal.addEventListener('abort',()=>{world.stop();world.onFoot(false)});session.ready=true;
      const state=structuredClone((view?S.bookView:S.fernRun)||{lv:1,xp:0,campaign:{}});
      if(view)state.job=3;state.bag=balance.slice(1,5);state.coins=balance[0];state.campaign.stock={tea:balance[5],beans:balance[6]};
      state.campaign.quality??=({low:'Low',high:'High'})[localStorage.getItem('qc-gfx')]||'Medium';
      /* Paul 20 Dec 2026 ('แปลภาษาไทยกับทุกภาษา'): the battle UI lives in a shadow root the page translator cannot see; watch it the same way (trWalk/trNode, part 005) */
      {const trSh=setInterval(()=>{const sr=host.shadowRoot;if(!sr)return;clearInterval(trSh);try{if(typeof LANG==='undefined'||LANG==='en')return;trWalk(sr);
        const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){trNode(m.target);continue;}m.addedNodes.forEach(n=>{if(n.nodeType===3)trNode(n);else if(n.nodeType===1)trWalk(n);});}});
        mo.observe(sr,{subtree:true,childList:true,characterData:true});signal.addEventListener('abort',()=>mo.disconnect());}catch(e){}},250);signal.addEventListener('abort',()=>clearInterval(trSh));}
      const jobSwitch=!view&&!trial&&(JOBSWITCH_LIVE||gm===true||new URLSearchParams(globalThis.location.search).has('jobswitch'))
        ?{unlocked:key=>!!S.advq?.jobs?.[key],weapon:key=>S.advq?.gear?.[key]}:null;
      game=mount(host,THREE,signal,{world,jobSwitch,trial,beans:startStage-4,rpc:(fn,args)=>AUTH.user?acRpc(fn,args):Promise.reject(Error('signed out')),
        earnBean:next=>{
          if(!trial||!current()||next<1||next>3||!BW01.step(next+3,next+4))throw Error('BW01 progress unavailable');
        },read:()=>JSON.stringify(state),energy:()=>owner.stamina??100,
        items:()=>[
          ...Object.entries(S.inv||{}).filter(([key,count])=>count>0&&CROPS[key]).map(([key,count])=>({id:'crop-'+key,name:CROPS[key].name,count,note:'Garden basket',type:'World items',tile:key==='fish'?8:9})),
          ...Object.entries(S.fdex||{}).filter(([key,count])=>count>0&&FISH.some(fish=>fish.id===key)).map(([key,count])=>({id:'fish-'+key,name:FISH.find(fish=>fish.id===key).name,count,note:'Fishing collection',type:'World items',tile:8})),
          ...Object.entries(S.fos||{}).filter(([key,count])=>count>0&&FOSSILS.some(item=>item.id===key)).map(([key,count])=>({id:'fossil-'+key,name:FOSSILS.find(item=>item.id===key).name,count,note:'Fossil collection',type:'World items',tile:15})),
          ...Object.entries(S.bugs||{}).filter(([key,count])=>count>0&&BUGS.some(item=>item.id===key)).map(([key,count])=>({id:'bug-'+key,name:BUGS.find(item=>item.id===key).name,count,note:'Bug collection',type:'World items',tile:9}))
        ],
        huntOpen:z=>battleZones.has(z),huntGo:(z,pack,name,lv)=>window.__MONHUNT.go(z,pack,name,lv),
        jobs:()=>{
          const n=o=>Object.keys(o||{}).length;
          return [
            {name:'Café Owner',icon:'cafe',lv:cafeLv(),cur:cafeLv(),max:CAFE_LV.length,cap:cafeLv()>=CAFE_LV.length},
            ...(typeof JOBXP!=='undefined'?JOBXP.rows():[]).map(r=>({name:r.name,icon:r.icon,lv:r.lv,cur:r.cur,max:r.max,unit:r.unit,cap:r.cap}))
          ]},
        write:view?(d=>{if(!current())throw Error('Session changed');const c=structuredClone(d);delete c.coins;if(c.campaign)delete c.campaign.stock;c.bag=[0,0,0,0];S.bookView=c;save()}):(!jobSwitch&&[0,1,2].includes(state.job)?(d,en)=>store({...d,job:state.job},en):store),exit:leave});
      globalThis.addEventListener("pagehide",()=>leave(),{signal});

  }catch(e){leave(false,e)}
}
window.brewOutfitTier=()=>{
 const run=S?.fernRun,lv=run?.lv||1,pick=run?.campaign?.brewLook;
 const highest=Math.max(3,Math.min(9,Math.floor((lv-1)/5)));
 return [1,21,26,31,36,41,46][(Number.isInteger(pick)&&pick>=3&&pick<=highest?pick:highest)-3];
};
function renderBag(){
const T=$('#bgTabs');T.innerHTML='';
  const title=$('#bagOv').querySelector('.eyebrow');title.textContent='⚔ Job';
  const styleStudio=window.__STYLE?.open_;
  [['bag','Inventory'],['outfit','Outfit']].forEach(([k,l])=>{const b=document.createElement('button');b.type='button';b.className='qtab'+(bagTab===k?' on':'');b.id='bgt-'+k;b.textContent=l;b.onclick=()=>{if(k==='outfit'&&styleStudio){styleStudio();return}bagTab=k;renderBag();};T.appendChild(b);});
  const B=$('#bgBody');B.innerHTML='';const sec=(title,rows,empty)=>{const h=document.createElement('h3');h.className='bgH';h.textContent=title;B.appendChild(h);const g=document.createElement('div');g.className='bgGrid';if(!rows.length){const p=document.createElement('p');p.className='bgE';p.textContent=empty;g.appendChild(p);}rows.forEach(([n,v])=>{const d=document.createElement('div');d.className='bgI';const a=document.createElement('span');a.textContent=n;const c=document.createElement('b');c.textContent=v;d.append(a,c);g.appendChild(d);});B.appendChild(g);};
  if(bagTab==='bag'){
    brewBag(B,sec);sec('Garden basket',Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&CROPS[k]).map(k=>[CROPS[k].name,'×'+S.inv[k]]),'Empty. Harvest your garden or let staff fish after closing.');
    {const ks=Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&CROPS[k]&&k!=='fish');if(ks.length){const h=document.createElement('h3');h.className='bgH';h.textContent='Snack from your basket (+8 stamina each)';B.appendChild(h);const row=document.createElement('div');row.className='qtabs';ks.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='qtab';b.id='eat-'+k;b.textContent='Eat '+CROPS[k].name+' \u00d7'+S.inv[k];b.onclick=()=>{S.inv[k]--;eat(8);renderBag();};row.appendChild(b);});B.appendChild(row);}}
    sec('Finds',[].concat(Object.keys(S.fos||{}).filter(k=>S.fos[k]>0).map(k=>[FOSSILS.find(f=>f.id===k).name,'\u00d7'+S.fos[k]])).concat(Object.keys(S.bugs||{}).filter(k=>S.bugs[k]>0).map(k=>[BUGS.find(f=>f.id===k).name,'\u00d7'+S.bugs[k]])).concat(Object.keys(S.fdex||{}).filter(k=>S.fdex[k]>0).map(k=>[FISH.find(f=>f.id===k).name,'\u00d7'+S.fdex[k]])),'Nothing yet. Dig, fish and catch bugs, then donate to the museum.');
    sec('Furniture in storage',Object.keys(S.furn||{}).filter(k=>S.furn[k]>0).map(k=>[FURN[k].name,'×'+S.furn[k]]),'None yet. Furniture shops: South Perth, Freo Markets, Victoria Park.');
    sec('Seeds you can plant',Object.keys(CROPS).filter(k=>!CROPS[k].noPlant&&(!CROPS[k].lock||(S.unlock&&S.unlock[CROPS[k].lock]))).map(k=>[CROPS[k].name,CROPS[k].seed+' c']),'');
    sec('Keys and vehicles',[].concat(S.ownBike?[['Own bike','Press V']]:[]).concat(PROP_LIST.filter(p=>propOwned(p.id)).map(p=>[p.name,'Home key'])).concat(S.unlock&&S.unlock.sprinkler?[['Garden sprinkler','Installed']]:[]),'No keys yet.');
    sec('Collections',[['Postcards',pcCount()+' / '+PC_TOTAL],['Special postcards',PCS.filter(p=>isSpecial(p.cat)&&S.pc&&S.pc[p.id]).length+' / '+PCS.filter(p=>isSpecial(p.cat)).length],['Fish species',Object.keys(S.fdex||{}).length+' / '+FISH.length],['Museum donations',Object.keys(S.museum||{}).length+''],['Best friend',(()=>{const b=FRIENDS.slice().sort((a,c)=>hearts(c.id)-hearts(a.id))[0];return b.name+' '+hearts(b.id)+'\u2665';})()],['Lore stones',Object.keys(S.lore||{}).length+''],['Coins',S.coins+'']],'');
    layoutWorldInventory(B);
  }else{
    const wrap=document.createElement('div');wrap.className='bgOut';const cv=document.createElement('canvas');cv.width=128;cv.height=128;cv.className='bgPrev';const src=kipFrames()[0];const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,0,0,128,128);wrap.appendChild(cv);
    const right=document.createElement('div');right.className='bgSlots';const o=outfit();
    [['apron','Apron'],['hat','Hat'],['acc','Accessory']].forEach(([slot,label])=>{const h=document.createElement('h3');h.className='bgH';h.textContent=label;right.appendChild(h);const row=document.createElement('div');row.className='qtabs';
      const opts=Object.keys(WARD[slot]).filter(id=>wardOwn(slot,id));if(slot!=='apron')opts.unshift(null);
      opts.forEach(id=>{const b=document.createElement('button');b.type='button';b.className='qtab'+(o[slot]===id?' on':'');b.id='wr-'+slot+'-'+(id||'none');b.textContent=id?WARD[slot][id].name:'None';b.onclick=()=>{o[slot]=id;save();applyOutfit();renderBag();};row.appendChild(b);});
      const locked=Object.keys(WARD[slot]).filter(id=>!wardOwn(slot,id)&&!WARD[slot][id].prem);if(locked.length){const p=document.createElement('p');p.className='bgE';p.textContent='More in shops: '+locked.map(id=>WARD[slot][id].name+' ('+({island:'General Store',sp:'Mends Servo',freo:'Freo Markets',vp:'Homebox'})[WARD[slot][id].shop]+')').join(', ');right.append(row,p);}else right.appendChild(row);});
    wrap.appendChild(right);B.appendChild(wrap);}}



function worldIconIdx(cat,name){
  const n=String(name).toLowerCase();
  if(/postcard/.test(n))return 83;
  if(cat==='Collections')return /fish/.test(n)?118:/museum/.test(n)?82:83;
  if(cat==='Garden basket'||cat==='Seeds you can plant')return /fish/.test(n)?118:/dragon/.test(n)?129:/pump/.test(n)?133:/basil|grass|bok|lettuce/.test(n)?121:120;
  if(cat==='Finds')return /fossil|ammonite|shark|tooth|shell|stone|coin/.test(n)?82:/fly|beetle|moth|bug|butter|cricket|ant/.test(n)?124:118;
  if(cat==='Keys and vehicles')return 94;
  if(cat==='Furniture in storage')return 90;
  return 100;
}
function layoutWorldInventory(body){
  const controls=[...body.children].filter(el=>!el.matches('.bgH,.bgGrid'));
  const rows=[];
  for(const heading of body.querySelectorAll('.bgH')){
    const grid=heading.nextElementSibling;
    if(!grid?.matches('.bgGrid'))continue;
    for(const row of grid.querySelectorAll('.bgI')){
      const [name,quantity]=row.children;
      rows.push({name:name.textContent,quantity:quantity.textContent,category:heading.textContent,
        tile:worldIconIdx(heading.textContent,name.textContent)});
    }
  }
  body.replaceChildren(...controls);
  const layout=document.createElement('div');layout.className='worldJobInventory';
  const left=document.createElement('section'),detail=document.createElement('section');
  const filters=document.createElement('div'),search=document.createElement('input'),grid=document.createElement('div');
  search.type='search';search.placeholder='Search items…';search.setAttribute('aria-label','Search items');
  filters.className='qtabs';grid.className='worldJobGrid';detail.className='worldJobDetails';
  left.append(filters,search,grid);layout.append(left,detail);body.append(layout);
  let category='All',selected=null;
  function icon(tile){
    const image=document.createElement('span');image.className='worldJobIcon';image.setAttribute('aria-hidden','true');
    const ix=typeof tile==='number'?tile:120;image.style.backgroundPosition=(ix%10)*100/9+'% '+Math.floor(ix/10)*100/13+'%';
    return image;
  }
  function detailFor(item){
    selected=item;const h=document.createElement('h3');h.textContent='Item Details';
    const name=document.createElement('strong'),note=document.createElement('p');
    name.textContent=item?item.name:'No matching items';
    note.textContent=item?item.category+' · '+item.quantity:'';
    detail.replaceChildren(h,...(item?[icon(item.tile)]:[]),name,note);
  }
  for(const name of ['All',...new Set(rows.map(item=>item.category))]){
    const button=document.createElement('button');button.type='button';button.className='qtab';button.textContent=name;
    button.onclick=()=>{category=name;draw()};filters.append(button);
  }
  function draw(){
    const term=search.value.trim().toLowerCase();
    const shown=rows.filter(item=>(category==='All'||category===item.category)&&item.name.toLowerCase().includes(term));
    if(!shown.includes(selected))detailFor(shown[0]);
    for(const button of filters.children)button.classList.toggle('on',button.textContent===category);
    grid.replaceChildren(...shown.map(item=>{
      const button=document.createElement('button');button.type='button';button.className='qtab';
      const title=document.createElement('span'),count=document.createElement('small');title.textContent=item.name;count.textContent=item.quantity;
      button.classList.toggle('on',item===selected);button.append(icon(item.tile),title,count);
      button.onclick=()=>{detailFor(item);for(const tile of grid.children)tile.classList.toggle('on',tile===button)};
      return button;
    }));
  }
  search.oninput=draw;draw();
  if(!document.getElementById('worldJobStyle')){
    const style=document.createElement('style');style.id='worldJobStyle';
    style.textContent=`
      .worldJobInventory{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:12px;margin-top:12px}
      .worldJobInventory input{box-sizing:border-box;width:100%;padding:8px;margin:6px 0;border:1px solid #cdad7b;border-radius:8px;background:#fff9e8}
      .worldJobGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}
      .worldJobGrid button{display:grid;gap:4px;padding:4px;min-width:0;font-size:10px;text-align:center}
      .worldJobIcon{display:block;width:100%;aspect-ratio:1;background:#3d291c url("img/item-icons.webp") 0 0 / 1000% 1400% no-repeat;border-radius:7px}
      .worldJobDetails{align-self:start;background:#fff5de;border:1px solid #ba8b52;border-radius:12px;padding:12px}
      .worldJobDetails .worldJobIcon{width:min(100%,90px);margin-block:8px}
      @media(max-width:560px){.worldJobInventory{grid-template-columns:1fr}.worldJobDetails{padding:8px}}
    `;document.head.append(style);
  }
}
