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
function openBag(){if(!running||overlay)return;renderBag();showOverlay('bag');}
// Use the existing Valley Bridge trip and native camera. No duplicate landscape or main renderer.
function brewWorld(dialog,signal){
  tripEnsure('tgorge');
  const C=TIMBER.maps.tgorge,K=C.K,group=new THREE.Group();
  if(!C.T.built||!K.walk(C.CX,C.CZ+32)||!K.walk(C.CX+29.3,C.CZ+32.7))throw Error('Valley Bridge unavailable');
  group.name='Brewmaster encounter';group.position.set(C.CX,0,C.CZ+30);
  group.__pxSkip=group.__islKeep=1;
  const canvas=renderer.domElement,marker=document.createComment('game canvas');
  const old={css:canvas.style.cssText,yawT,zm,mesh:player.mesh.visible,blob:player.blob.visible};
  let entered=false;
  function enter(){
    if(entered){group.position.set(C.CX,0,C.CZ+30);return;}
    entered=true;
    C.brewEncounter=true;
    const visitors=new Set(['Capy Mushroom','Leaf Boar','Honeybee','Queen Weaver']);
    for(const m of C.T.G.children)if(visitors.has(m.name))m.visible=false;
    C.T.G.add(group);
    canvas.before(marker);canvas.style.cssText+=';visibility:visible!important;position:absolute;inset:0;width:100%;height:100%;display:block!important';dialog.prepend(canvas);

    player.bike=false;player.lying=false;
    player.x=C.CX;player.z=C.CZ+32;
    player.mesh.visible=false;player.blob.visible=false;
    yawT=0;zm=1.45;
    zoneTick(0,performance.now()/1000);updateCamera(0,true);
  }
  signal.addEventListener('abort',()=>{
    if(!entered)return;
    C.brewEncounter=false;
    marker.replaceWith(canvas);canvas.style.cssText=old.css;
    group.removeFromParent?group.removeFromParent():C.T.G.remove(group);
    const disposed=new Set();
    group.traverse(o=>{for(const m of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){
      if(m&&!disposed.has(m)){disposed.add(m);m.dispose?.()}
    }});
    player.mesh.visible=old.mesh;player.blob.visible=old.blob;
    yawT=old.yawT;zm=old.zm;
    updateCamera(0,true);
  });
  return {group,K,enter,renderer,camera,
    boss(p){
      group.position.set(C.CX+29.3,0,C.CZ+32.7);
      for(const [x,z] of [[3.5,1.6],[0,4],[4,0],[0,-4],[-4,1]]){
        if(K.walk(group.position.x+x,group.position.z+z)){p.set(x,K.h(group.position.x+x,group.position.z+z),z);break}
      }
      this.sync(p);updateCamera(0,true);
    },
    sync(p){if(!entered||signal.aborted)return;
      player.x=group.position.x+p.x;player.z=group.position.z+p.z;
      player.mesh.visible=false;player.blob.visible=false;

    }};
}
// Brewmaster lives in a modal scene. Only an account verified by Fern + the GM RPC may open it.
let brewActive=false;
function clearBrewInput(){keys.clear()}
function brewAllowed(){
  return !VISIT&&!LIVE&&!RIDE&&!player.carry&&!transit&&running&&window.__FERN?.canTravel?.()&&
    AUTH.user&&AUTH.user===FERN.brewAccount&&AUTH.s?.at&&AUTH.s.exp>Date.now();
}
// BW01. Keep tutorial drops separate from crops and normal battle rewards.
const BW01={
  stage:()=>S.bw01?.stage??0,
  unlocked:()=>S.bw01?.stage===9,
  step(from,to){
    if(!brewAllowed()||this.stage()!==from||to!==from+1)return false;
    const before=S.bw01;
    S.bw01={stage:to,beans:to>=5&&to<=7?to-4:0,flatWhite:to===9};
    save();
    if(readSlot(SLOT)?.bw01?.stage!==to){S.bw01=before;toast('Save unavailable',3);return false}
    return true;
  },
  arrived(from,to,line,owner){
    if(owner!==S||from!=='fre'||to!=='brk'||line!=='BR'||this.stage()!==1)return;
    // fadeTo still owns transit here. Check again once the train has stopped.
    queueMicrotask(()=>{if(owner===S&&zoneOf(player.x)==='r2brk'&&this.step(1,2))toast('BW01 · คุยกับ Ned ที่สถานี Brick Town',4)});
  },
  log(){
    if(!brewAllowed()||brewActive)return;
    const n=this.stage(),z=zoneOf(player.x),owner=S;
    if(n===9){hideOverlays();bagTab='bag';openBag();return}
    const row=(name,note,act)=>{
      hideOverlays();
      openTravel('BW01 · กาแฟแก้วแรกหลังการเดินทาง','Adventurer → Brewmaster',[{
        id:'bw01',name,note,fare:0,btn:'เลือก',ride:()=>{
          if(owner===S&&brewAllowed()&&this.stage()===n&&!brewActive)act()
        }}],'เลือกเริ่มเควสได้เมื่อพร้อม · ปิดเพื่อกลับไปเล่นคาเฟ่');
      const b=document.getElementById('go-bw01');if(b)b.textContent='เลือก';
    };
    const talk=(who,text)=>say([{who,text}]);
    if(!n&&z!=='r2fre')return row('Fremantle Station','ไปพบนายสถานีเพื่อเลือกเส้นทางนักผจญภัย',()=>RAIL2.enter('fre'));
    if(!n)return row('คุยกับนายสถานี · เลือก Adventurer','เรียนชงกาแฟกับ Mara และฝึกสู้ โดยยังดูแลคาเฟ่ได้',()=>{
      if(this.step(0,1))talk('นายสถานี Fremantle','ไป Brick Town ใช่ไหม? ขึ้นรถไฟสายสีแดงที่ชานชาลา 2 แล้วคุยกับ Ned เมื่อถึงสถานี เปิด Bag ดูเส้นทางได้เสมอ')
    });
    if(n===1){
      if(z!=='r2fre')return row('กลับไป Fremantle Station','ต้องขึ้นรถไฟจากชานชาลา 2',()=>RAIL2.enter('fre'));
      return row('รถไฟสายสีแดง → Brick Town','ค่าโดยสาร '+HUBS.train.fare+' เหรียญ · หรือเดินขึ้นรถไฟที่ชานชาลา 2',()=>RAIL2.trip('fre','brk'));
    }
    if(n===2&&z!=='r2brk')return row('กลับสถานี Brick Town','ตามหา Ned ที่สถานี',()=>RAIL2.enter('brk'));
    if(n===2)return row('คุยกับ Ned','นายสถานี Brick Town',()=>{
      if(this.step(2,3))talk('Ned','ยินดีต้อนรับ! Mara รออยู่ที่กระดานงานใน Adventurer Pub ที่ Fern Falls เปิด Bag เพื่อไปที่นั่นได้เลย')
    });
    if(n>=4&&n<=6)return row('ฝึกสู้ที่ Valley Bridge','กำจัด Threadling · Bitter Bean '+(n-4)+'/3 · ใช้ปุ่มถ้วยหรือ J โจมตี',()=>{
      bagTab='bag';openBag();document.getElementById('bw-trial')?.click()
    });
    if(z==='fern')return row('เข้า Adventurer Pub','ไปที่กระดานงานข้างบันไดในผับ',()=>{tripEnsure('fernpub');player.x=7140;player.z=7;updateCamera(0,true)});
    if(z!=='fernpub')return row('ไป Adventurer Pub · Fern Falls','พบ Mara ที่กระดานงานในผับ',()=>FERN.travel());
    if(n===3)return row('พบ Mara · รับงานฝึกหัด','Threadling 3 ตัว · รับ Bitter Bean แน่นอนตัวละ 1 เมล็ด',()=>{
      if(this.step(3,4))talk('Mara','ที่นี่เราเตรียมเครื่องดื่มให้คนออกเดินทาง เปิด Bag แล้วฝึกสู้ที่ Valley Bridge เก็บ Bitter Bean สามเมล็ดกลับมา ฉันจะสอนชงกาแฟแก้วแรก')
    });
    if(n===7)return row('ส่ง Bitter Bean ×3 ให้ Mara','ครบแล้ว 3/3',()=>{
      if(this.step(7,8))talk('Mara','กลิ่นหอมใช้ได้! กลับมาที่กระดานแล้วลองชง Beginner Flat White สักแก้ว')
    });
    if(n===8)return row('ชง Beginner Flat White','ใช้เมล็ดที่ส่งให้ Mara · ปลดล็อก Brewmaster',()=>{
      if(this.step(8,9))talk('Mara','กาแฟแก้วแรกพร้อมแล้ว! ยินดีต้อนรับ Brewmaster เปิด Bag หรือกระดานเพื่อออกล่าและใช้สมุดต่อสู้ได้เลย')
    });
  }
};


function brewBag(B,sec){
  if(!brewAllowed())return;
  const trial=BW01.stage()>=4&&BW01.stage()<=6;
  if(!BW01.unlocked()){
    const log=document.createElement('button');log.className='qtab on';log.id='bw-log';
    log.textContent='BW01 · '+['เริ่มเส้นทาง Adventurer','รถไฟไป Brick Town','คุยกับ Ned','พบ Mara ในผับ','ลานฝึก · 0/3','ลานฝึก · 1/3','ลานฝึก · 2/3','ส่ง Bitter Bean ×3','ชง Beginner Flat White'][BW01.stage()];
    log.onclick=()=>BW01.log();B.append(log);
    if(!trial)return;
  }
  const keys=['fernCaps','fernLeaves','fernHoney','fernSilk'];
  const button=document.createElement('button');
  button.id='brew-open';button.className='qtab on';button.textContent='Brewmaster · Valley Bridge (GM)';
  if(trial){button.id='bw-trial';button.hidden=true;B.append(button)}else B.prepend(button);
  sec('Adventurer Guild',keys.map((k,i)=>[['Caps','Leaves','Honey','Silk'][i],'× '+(S.fernRun?.bag?.[i]||0)]),'');
  button.onclick=async()=>{
    const startStage=BW01.stage();
    if(trial?startStage<4||startStage>6:!BW01.unlocked())return;
    if(brewActive||!brewAllowed()||overlay!=='bag')return;
    const owner=S,slot=SLOT,user=AUTH.user;
    const dialog=document.createElement('dialog'),host=document.createElement('div');
    const abort=new AbortController(),{signal}=abort;
    dialog.id='brew-scene';
    dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;margin:0;background:#31221b;color:white;overflow:hidden';
    host.textContent='☕  Brewing…';host.style.cssText='width:100%;height:100%;display:grid;place-items:center';
    dialog.append(host);document.body.append(dialog);dialog.showModal();brewActive=true;clearBrewInput();
    let game,timer;
    const current=()=>!signal.aborted&&brewAllowed()&&S===owner&&SLOT===slot&&user===AUTH.user;
    const resources=()=>[S.coins,...keys.map((k,i)=>S.fernRun?.bag?.[i]??0),S.stock.tea??0,S.stock.beans??0];
    let balance=resources();
    function store(data,energy){
      const now=resources();
      if(!current()||balance.some((n,i)=>n!==now[i]))throw Error('Session changed');
      const state=structuredClone(data),{tea,beans}=state.campaign.stock;
      const next=[state.coins,...state.bag,tea,beans];
      if(next.length!==7||next.some(n=>!Number.isSafeInteger(n)||n<0)||
        !Number.isInteger(state.lv)||state.lv<1||state.lv>50||!Number.isSafeInteger(state.xp)||state.xp<0||
        !Number.isFinite(energy)||energy<0||energy>100)throw Error('Invalid battle result');
      delete state.coins;delete state.campaign.stock;
      const before={coins:S.coins,stock:S.stock,fernRun:S.fernRun,stamina:S.stamina};

      Object.assign(S,{coins:next[0],stock:{...S.stock,tea,beans},fernRun:state,stamina:energy});
      save();
      const stored=readSlot(slot);
      if(!stored||stored.coins!==S.coins||stored.stamina!==energy||
         JSON.stringify(stored.fernRun)!==JSON.stringify(state)||
         stored.stock?.tea!==tea||stored.stock?.beans!==beans){
        Object.assign(S,before);throw Error('Save failed');
      }
      balance=next;
    }
    function leave(defeat=false,error=null){
      if(signal.aborted)return;
      const valid=current();
      try{if(valid&&!error)game?.flush()}catch(e){error=e}
      abort.abort();clearInterval(timer);dialog.close();dialog.remove();clearBrewInput();brewActive=false;
      if(valid&&(defeat||(trial&&BW01.stage()===7))){hideOverlays();FERN.wakeAtPub(0)}
      else if(overlay==='bag'&&game)hideOverlays();else if(overlay==='bag')renderBag();
      if(error){console.warn('Brewmaster',error);toast('Brewmaster · '+error.message,4)}
    }
    dialog.oncancel=e=>{e.preventDefault();leave()};
    try{
      if(await acRpc('qc_is_gm')!==true||!current())throw Error('GM verification required');
      const {mount}=await import(new URL('game-src/brewmaster/scene.js?bw01=1',document.baseURI).href);
      if(!current()||BW01.stage()!==startStage)return leave();
      const state=structuredClone(S.fernRun||{lv:1,xp:0,campaign:{}});
      state.bag=balance.slice(1,5);state.coins=balance[0];state.campaign.stock={tea:balance[5],beans:balance[6]};
      state.campaign.quality??=({low:'Low',high:'High'})[localStorage.getItem('qc-gfx')]||'Medium';
      const world=brewWorld(dialog,signal);
      game=mount(host,THREE,signal,{world,trial,beans:startStage-4,
        earnBean:next=>{
          if(!trial||!current()||next<1||next>3||!BW01.step(next+3,next+4))throw Error('BW01 progress unavailable');
        },read:()=>JSON.stringify(state),energy:()=>owner.stamina??100,
        write:store,exit:leave});
      globalThis.addEventListener("pagehide",()=>leave(),{signal});
      timer=setInterval(()=>{if(!current())leave()},1000);
    }catch(e){leave(false,e)}
  };
}




function renderBag(){
const T=$('#bgTabs');T.innerHTML='';[['bag','Bag'],['outfit','Outfit']].forEach(([k,l])=>{const b=document.createElement('button');b.type='button';b.className='qtab'+(bagTab===k?' on':'');b.id='bgt-'+k;b.textContent=l;b.onclick=()=>{bagTab=k;renderBag();};T.appendChild(b);});
  const B=$('#bgBody');B.innerHTML='';const sec=(title,rows,empty)=>{const h=document.createElement('h3');h.className='bgH';h.textContent=title;B.appendChild(h);const g=document.createElement('div');g.className='bgGrid';if(!rows.length){const p=document.createElement('p');p.className='bgE';p.textContent=empty;g.appendChild(p);}rows.forEach(([n,v])=>{const d=document.createElement('div');d.className='bgI';const a=document.createElement('span');a.textContent=n;const c=document.createElement('b');c.textContent=v;d.append(a,c);g.appendChild(d);});B.appendChild(g);};
  if(bagTab==='bag'){
    brewBag(B,sec);sec('Garden basket',Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&CROPS[k]).map(k=>[CROPS[k].name,'×'+S.inv[k]]),'Empty. Harvest your garden or let staff fish after closing.');
    {const ks=Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&CROPS[k]&&k!=='fish');if(ks.length){const h=document.createElement('h3');h.className='bgH';h.textContent='Snack from your basket (+8 stamina each)';B.appendChild(h);const row=document.createElement('div');row.className='qtabs';ks.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='qtab';b.id='eat-'+k;b.textContent='Eat '+CROPS[k].name+' \u00d7'+S.inv[k];b.onclick=()=>{S.inv[k]--;eat(8);renderBag();};row.appendChild(b);});B.appendChild(row);}}
    sec('Finds',[].concat(Object.keys(S.fos||{}).filter(k=>S.fos[k]>0).map(k=>[FOSSILS.find(f=>f.id===k).name,'\u00d7'+S.fos[k]])).concat(Object.keys(S.bugs||{}).filter(k=>S.bugs[k]>0).map(k=>[BUGS.find(f=>f.id===k).name,'\u00d7'+S.bugs[k]])).concat(Object.keys(S.fdex||{}).filter(k=>S.fdex[k]>0).map(k=>[FISH.find(f=>f.id===k).name,'\u00d7'+S.fdex[k]])),'Nothing yet. Dig, fish and catch bugs, then donate to the museum.');
    sec('Furniture in storage',Object.keys(S.furn||{}).filter(k=>S.furn[k]>0).map(k=>[FURN[k].name,'×'+S.furn[k]]),'None yet. Furniture shops: South Perth, Freo Markets, Victoria Park.');
    sec('Seeds you can plant',Object.keys(CROPS).filter(k=>!CROPS[k].noPlant&&(!CROPS[k].lock||(S.unlock&&S.unlock[CROPS[k].lock]))).map(k=>[CROPS[k].name,CROPS[k].seed+' c']),'');
    sec('Keys and vehicles',[].concat(S.ownBike?[['Own bike','Press V']]:[]).concat(PROP_LIST.filter(p=>propOwned(p.id)).map(p=>[p.name,'Home key'])).concat(S.unlock&&S.unlock.sprinkler?[['Garden sprinkler','Installed']]:[]),'No keys yet.');
    sec('Collections',[['Postcards',pcCount()+' / '+PC_TOTAL],['Special postcards',PCS.filter(p=>isSpecial(p.cat)&&S.pc&&S.pc[p.id]).length+' / '+PCS.filter(p=>isSpecial(p.cat)).length],['Fish species',Object.keys(S.fdex||{}).length+' / '+FISH.length],['Museum donations',Object.keys(S.museum||{}).length+''],['Best friend',(()=>{const b=FRIENDS.slice().sort((a,c)=>hearts(c.id)-hearts(a.id))[0];return b.name+' '+hearts(b.id)+'\u2665';})()],['Lore stones',Object.keys(S.lore||{}).length+''],['Coins',S.coins+'']],'');
  }else{
    const wrap=document.createElement('div');wrap.className='bgOut';const cv=document.createElement('canvas');cv.width=128;cv.height=128;cv.className='bgPrev';const src=kipFrames()[0];const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,0,0,128,128);wrap.appendChild(cv);
    const right=document.createElement('div');right.className='bgSlots';const o=outfit();
    [['apron','Apron'],['hat','Hat'],['acc','Accessory']].forEach(([slot,label])=>{const h=document.createElement('h3');h.className='bgH';h.textContent=label;right.appendChild(h);const row=document.createElement('div');row.className='qtabs';
      const opts=Object.keys(WARD[slot]).filter(id=>wardOwn(slot,id));if(slot!=='apron')opts.unshift(null);
      opts.forEach(id=>{const b=document.createElement('button');b.type='button';b.className='qtab'+(o[slot]===id?' on':'');b.id='wr-'+slot+'-'+(id||'none');b.textContent=id?WARD[slot][id].name:'None';b.onclick=()=>{o[slot]=id;save();applyOutfit();renderBag();};row.appendChild(b);});
      const locked=Object.keys(WARD[slot]).filter(id=>!wardOwn(slot,id)&&!WARD[slot][id].prem);if(locked.length){const p=document.createElement('p');p.className='bgE';p.textContent='More in shops: '+locked.map(id=>WARD[slot][id].name+' ('+({island:'General Store',sp:'Mends Servo',freo:'Freo Markets',vp:'Homebox'})[WARD[slot][id].shop]+')').join(', ');right.append(row,p);}else right.appendChild(row);});
    wrap.appendChild(right);B.appendChild(wrap);}}

