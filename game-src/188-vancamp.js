// ---------- Park your camper anywhere and set up camp (Paul, 20 Dec 2026: 'ปรับปรุงให้รถ camper van ที่ต้องซื้อจาก shop สามารถจอดบนพื้นดินตรงไหนใน map ไหนก็ได้
// ถ้าจอดแล้วจะมีปุ่ม function ให้กดเพื่อ camping จะวางอุปกรณ์ camping หน้ารถ มีจุดกองไฟ เก้าอี้แคมปิ้ง esky สามารถนั่งแล้วเลือกกินน้ำอาหารได้') ----------
// Drive an owned camper rig (Garage 'Drive this one', V / Ride) on any drivable map (GAR.driveZone: not Rottnest, the farm, the shed or stations),
// get off (V / Walk) and the rig stays parked there (S.vp {z,x,z2,h,rig}); Kip steps out beside it and cannot walk through it. Tap points by the rig:
// '⛺ Set up camp' lays a stone-ring campfire (live flames, warm light after dark), two folding camp chairs and an esky in front of the rig
// (Deco Kit campfire / campchair / icebox); '🪑 Sit by the fire' = Anime sit pose, stamina +2 every 2 s, moving stands Kip up; '🧊 Esky' = free
// food and drinks for stamina (6 a real day, S.vp.eat); '🛏️ Sleep in your …' = CAMPER.rest; '🧺 Pack up camp'. Ride again (V) within 8 units = Kip
// gets back in and drives off (the camp packs itself); from further away a toast points at the rig; in another map the rig comes to Kip as before.
// The old Fremantle Station / Serpentine spots hide while the rig is parked elsewhere or being driven (CAMPER.hideAt). ?novancamp = off. window.__VANCAMP.
(()=>{const q=location.search+location.hash;if(/[?&#]novancamp\b/.test(q)||typeof CAMPER==='undefined'||!CAMPER.on||!CAMPER.model)return;
  const VC={on:true};window.__VANCAMP=VC;
  const GAR=()=>window.__GARAGE||{};
  const isRig=id=>!!(id&&CAMPER.RIGS&&CAMPER.RIGS[id]&&CAMPER.ownedRigs().includes(id));
  const look=()=>{try{return GAR().rideLook?GAR().rideLook():null;}catch(e){return null;}};
  const zone=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  const driving=()=>player.bike&&isRig(look());
  CAMPER.hideAt=()=>(S.vp||driving())?zone():null;
  const kipA=()=>{try{return ANIME.list.find(a=>a.id==='kip');}catch(e){return null;}};
  const st=()=>S.vp;
  let VAN=null,CAMP=null,DK=null,SIT=null,head=0,lx=null,lz=null,wasBike=false,wasRig=null;
  const LEN=()=>((CAMPER.RIGS[(st()||{}).rig]||{}).len||5),WID=()=>Math.max(1.9,CAMPER.w||2.1);
  /* rig axis: local x along the heading (h = atan2(-dz,dx) in scene-local coords, so local +x points where it drove) */
  const fwd=()=>{const h=st().h;return[Math.cos(h),-Math.sin(h)];};
  const local=(a,b)=>{const P=st(),[fx,fz]=fwd();return[P.x+fx*a+fz*b,P.z+fz*a-fx*b];};/* a along the rig, b to its side */
  function rel(x,z){const P=st(),[fx,fz]=fwd(),dx=x-P.x,dz=z-P.z;return[dx*fx+dz*fz,dx*fz-dz*fx];}
  function inside(x,z,m){const [a,b]=rel(x,z);return Math.abs(a)<LEN()/2+(m||0)&&Math.abs(b)<WID()/2+(m||0);}
  /* ---------- the parked rig ---------- */
  function drop(){if(VAN){scene.remove(VAN);VAN=null;}packUp(true);}
  function show(){const P=st(),z=zone();if(!P||P.zn!==z){if(VAN)VAN.visible=false;if(CAMP)CAMP.visible=false;return;}
    if(VAN&&VAN.__rig!==P.rig)drop();
    if(!VAN){const keep=S.camper&&S.camper.rig;S.camper=S.camper||{};S.camper.rig=P.rig;VAN=CAMPER.model();S.camper.rig=keep;VAN.__rig=P.rig;}
    VAN.position.set(P.x,groundY(P.x,P.z),P.z);VAN.rotation.y=P.h;VAN.visible=true;
    if(P.camp&&!CAMP)buildCamp();if(CAMP)CAMP.visible=true;}
  function park(){const z=zone();let h=head;S.vp={zn:z,x:player.x,z:player.z,h,rig:wasRig,camp:0,eat:S.vp&&S.vp.eat||null};
    /* Kip steps out on the side away from the camera-ish (+b), else the other side */
    for(const b of [1,-1]){const [x,zz]=local(0,b*(WID()/2+.9));if(!walkBad(x,zz)){player.x=x;player.z=zz;break;}}
    try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}
    show();toast('🚐 Parked. Tap ⛺ Set up camp by your '+name()+'.',2.4);try{save();}catch(e){}}
  const name=()=>((CAMPER.RIGS[(st()||{}).rig]||{}).name||'campervan');
  function walkBad(x,z){try{const T=TRIPS[zone()];if(T&&T.K&&T.K.walk)return !T.K.walk(x,z);}catch(e){}try{return blocked(x,z);}catch(e){}return false;}
  /* ---------- the camp: fire, two chairs, the esky, in front of the rig ---------- */
  let FL=[],LIGHT=null;const flameTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(32,100,3,32,88,40);
    gr.addColorStop(0,'rgba(255,248,200,1)');gr.addColorStop(.35,'rgba(255,190,70,.9)');gr.addColorStop(.7,'rgba(240,90,30,.5)');gr.addColorStop(1,'rgba(200,40,10,0)');g.fillStyle=gr;
    g.beginPath();g.moveTo(32,6);g.bezierCurveTo(54,50,62,90,32,124);g.bezierCurveTo(2,90,10,50,32,6);g.fill();const t=new THREE.CanvasTexture(c);return t;})();
  function spots(){const L=LEN()/2,F=local(L+2.6,0),C1=local(L+2.6+1.5,-1.25),C2=local(L+2.6+1.5,1.25),E=local(L+.9,WID()/2+.6);return{F,C1,C2,E};}
  function buildCamp(){const P=st();if(!P)return;if(!DK){try{DK=DECOKIT.create({gammaOut:true});}catch(e){return;}}
    const g=new THREE.Group();g.__islKeep=1;g.__pxSkip=1;scene.add(g);CAMP=g;const S_=spots(),y=(x,z)=>groundY(x,z);
    const put=(k,[x,z],ry,col)=>{try{const m=DK.build(k,col);if(!m)return null;m.position.set(x,y(x,z),z);m.rotation.y=ry;m.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});g.add(m);return m;}catch(e){return null;}};
    put('campfire',S_.F,0);
    const face=([x,z])=>Math.atan2(S_.F[0]-x,S_.F[1]-z);/* chairs turned to the fire */
    put('campchair',S_.C1,face(S_.C1)+VC.CHAIRYAW);put('campchair',S_.C2,face(S_.C2)+VC.CHAIRYAW,'#c8553d');
    put('icebox',S_.E,P.h,'#3d8fd0');
    FL=[];for(let i=0;i<4;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
      sp.position.set(S_.F[0]+(i%2?.12:-.12),y(S_.F[0],S_.F[1])+.45,S_.F[1]+(i<2?.1:-.1));sp.scale.set(.55,.9,1);sp.renderOrder=3;g.add(sp);FL.push({sp,ph:i*1.7});}
    LIGHT=new THREE.PointLight(0xffa955,0,9,1.6);LIGHT.position.set(S_.F[0],y(S_.F[0],S_.F[1])+1,S_.F[1]);g.add(LIGHT);}
  VC.CHAIRYAW=0;VC.SEATY=.28;
  function packUp(silent){if(SIT)stand();if(CAMP){scene.remove(CAMP);CAMP=null;FL=[];LIGHT=null;}if(st()){st().camp=0;}if(!silent)toast('🧺 Camp packed into the '+name()+'.',1.6);}
  function setUp(){const P=st();if(!P)return;P.camp=1;buildCamp();toast('⛺ Camp set up: fire, chairs and the esky.',2);try{save();}catch(e){}}
  /* ---------- sit by the fire ---------- */
  function sitAt(i){const S_=spots(),c=i?S_.C2:S_.C1;SIT={x:c[0],z:c[1],yaw:Math.atan2(S_.F[0]-c[0],S_.F[1]-c[1]),t:0};player.x=SIT.x;player.z=SIT.z;player.moving=false;
    const a=kipA();if(a)a.C.root.userData.sit=true;toast('🔥 Kip warms his paws by the fire. Move to get up.',1.8);}
  function stand(){if(!SIT)return;const a=kipA();if(a)a.C.root.userData.sit=false;const S_=spots();const [x,z]=[SIT.x+(SIT.x-S_.F[0])*.5,SIT.z+(SIT.z-S_.F[1])*.5];SIT=null;player.x=x;player.z=z;}
  /* ---------- the esky ---------- */
  const MENU=[['💧 Cold water',6],['🧃 Ginger beer',10],['🫖 Billy tea',12],['🌭 Sausage in bread',22],['🍞 Damper with golden syrup',18],['🍰 Lamington',14],['🍉 Watermelon slice',10],['🥪 Camp sandwich',20]];
  const DAY=6;
  function esky(){if(!running||overlay)return;const P=st();const rd=typeof RDAY==='function'?RDAY():0;if(!P.eat||P.eat.d!==rd)P.eat={d:rd,n:0};const left=DAY-P.eat.n;
    const opts=MENU.map(([n,stv],i)=>({id:'vk'+i,name:n,note:'+'+stv+' stamina',lock:left>0?null:'Esky empty · restocked tomorrow',fare:0,btn:'Eat',ride:()=>{if(P.eat.n>=DAY)return;P.eat.n++;
      try{eat(stv,n.replace(/^\S+ /,''));}catch(e){S.stamina=Math.min(100,(S.stamina||0)+stv);}try{save();}catch(e){}}}));
    openTravel('🧊 Esky','Free from the camping stash · '+Math.max(0,left)+' of '+DAY+' left today',opts,left>0?'Pick something to eat or drink by the fire':'The esky is empty. It is restocked every real day.');
    opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent=left>0?'Eat · free':'Empty';});}
  /* ---------- per frame: heading, park on getting out, ride off, walls, sitting, flames ---------- */
  const _up=updatePlayer;updatePlayer=function(dt){const px=player.x,pz=player.z;
    if(SIT){let mv=false;try{mv=['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].some(k=>keys.has(k))||(joyId!==null&&Math.hypot(joyV.x,joyV.y)>.3);}catch(e){}
      if(mv||zone()!==(st()||{}).zn)stand();else{player.x=SIT.x;player.z=SIT.z;try{player.mesh.position.set(SIT.x,groundY(SIT.x,SIT.z)+VC.SEATY,SIT.z);}catch(e){}const a=kipA();if(a)a.C.root.userData.sit=true;try{const e=player.mesh.__toon;if(e)e.yaw=e.yawT=SIT.yaw;}catch(e){}
        SIT.t+=dt;if(SIT.t>2){SIT.t=0;if((S.stamina==null?100:S.stamina)<STAM_MAX)S.stamina=Math.min(STAM_MAX,(S.stamina||0)+2);}poll();return;}}
    const r=_up.apply(this,arguments);poll();
    try{const P=st();if(P&&!player.bike&&P.zn===zone()&&inside(player.x,player.z,.25)&&!inside(px,pz,.25)){player.x=px;player.z=pz;}
      if(driving()){const dx=player.x-(lx==null?player.x:lx),dz=player.z-(lz==null?player.z:lz);if(Math.hypot(dx,dz)>.02)head=Math.atan2(-dz,dx);}lx=player.x;lz=player.z;}catch(e){}
    return r;};
  function poll(){try{if(!running||VISIT)return;const b=!!player.bike,lk=look(),dz=GAR().driveZone&&GAR().driveZone();
      if(b&&!wasBike&&isRig(lk)){const P=st();/* getting back in */
        if(P&&P.zn===zone()){const d=Math.hypot(player.x-P.x,player.z-P.z);if(d>8){player.bike=false;toast('🚐 Your '+name()+' is parked over there. Walk to it to drive off.',2.4);wasBike=false;return;}
          player.x=P.x;player.z=P.z;head=P.h;}
        S.vp=null;drop();}
      if(!b&&wasBike&&isRig(wasRig)&&dz&&!transit)park();
      wasBike=b;wasRig=b?lk:wasRig;show();
      const tm=performance.now()/1000;FL.forEach(f=>{const k=.85+.25*Math.sin(tm*9+f.ph)+.1*Math.sin(tm*23+f.ph*2);f.sp.scale.set(.5*k,.85*k,1);f.sp.material.opacity=.75+.25*Math.sin(tm*13+f.ph);});
      if(LIGHT){const n=typeof NIGHT!=='undefined'?NIGHT:0;LIGHT.intensity=n>.3?.45+.08*Math.sin(tm*11):0;}}catch(e){}}
  setInterval(poll,250);/* also every frame from updatePlayer (timers barely run on slow GPUs) */
  /* driving out/back with the old Fremantle <-> Serpentine fade moves the rig: no parked copy left behind */
  ['driveOut','driveBack'].forEach(k=>{const f=CAMPER[k];if(f)CAMPER[k]=function(){if(S.vp){S.vp=null;drop();}return f.apply(this,arguments);};});
  /* ---------- tap points ---------- */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{const P=st();if(!P||P.zn!==zone()||VISIT)return T;
      const [ax,az]=local(0,WID()/2+1);
      if(!P.camp)T.push({x:ax,z:az,r:2.4,label:'⛺ Set up camp · fire, chairs, esky',act:setUp});
      T.push({x:ax,z:az,r:2.4,label:'🛏️ Sleep in your '+name(),act:()=>{try{CAMPER.rest();}catch(e){}}});
      if(P.camp){const S_=spots();T.push({x:S_.C1[0],z:S_.C1[1],r:1.3,label:'🪑 Sit by the fire',act:()=>sitAt(0)});T.push({x:S_.C2[0],z:S_.C2[1],r:1.3,label:'🪑 Sit by the fire',act:()=>sitAt(1)});
        T.push({x:S_.E[0],z:S_.E[1],r:1.4,label:'🧊 Esky · food & drinks',act:esky});
        const [px,pz]=local(LEN()/2+.6,-(WID()/2+.6));T.push({x:px,z:pz,r:1.4,label:'🧺 Pack up camp',act:()=>packUp(false)});}}catch(e){console.warn('vancamp',e);}return T;};
  Object.assign(VC,{park,setUp,packUp,sitAt,stand,esky,spots,show,get sit(){return SIT;},state:()=>S.vp});
})();
