// ---------- Serpentine camp barbecue (Paul, 15 Dec 2026: 'ให้เปิดเตา bbq ย่างอาหารได้') ----------
// A tap point at the barbecue shelter: grill food for stamina (3 a real day, `S.campBbq`), uses crops or a fish from the bag. ?nocampbbq = off.
(()=>{if(typeof CAMPPARK==='undefined'||!CAMPPARK.on||/[?&#]nocampbbq\b/.test(location.search+location.hash))return;
  const day=()=>{const d=RDAY();if(!S.campBbq||S.campBbq.d!==d)S.campBbq={d,n:0};return S.campBbq;};
  const crops=()=>Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&typeof CROPS!=='undefined'&&CROPS[k]&&k!=='fish');
  function grill(){try{FX.light();}catch(e){}const D=day(),left=3-D.n,have=crops().reduce((a,k)=>a+S.inv[k],0),fish=(S.inv&&S.inv.fish)||0;
    const L=[{n:'🌭 Sausage sizzle',note:'+16 stamina',st:16},{n:'🥬 Grilled veggie skewers · uses 2 crops from your bag',note:'+30 stamina',st:30,need:2},{n:'🐟 Barbecued fish · uses 1 fish',note:'+38 stamina',st:38,fish:1}];
    openTravel('🔥 Camp barbecue','Fire up the grill · '+Math.max(0,left)+' cookouts left today',L.map((x,i)=>({id:'bq'+i,name:x.n,note:x.note,fare:0,btn:'Grill',
      lock:left<=0?'Full for today':x.need&&have<x.need?'Need '+x.need+' crops':x.fish&&fish<1?'Need a fish':null,
      ride:()=>{const D2=day();if(D2.n>=3)return;if(x.need){let n=x.need;for(const k of crops()){while(n>0&&S.inv[k]>0){S.inv[k]--;n--;}}if(n>0)return;}
        if(x.fish){if(!(S.inv.fish>0))return;S.inv.fish--;}D2.n++;S.time+=25;try{FX.cook();}catch(e){}try{eat(x.st);}catch(e){S.stamina=Math.min(100,(S.stamina||0)+x.st);}
        toast('Sizzle! Kip grilled '+x.n.replace(/^\S+ /,'').replace(/ ·.*/,'').toLowerCase(),2.6);try{save();}catch(e){}}})),'Light the barbecue');}

  /* hot coals and rising smoke on the shelter's grate (Paul, 15 Dec 2026: 'ให้เตา bbq เปิดได้ มีถ่านแดงร้อน มีควันย่างอาหารลอยขึ้นมา'):
     opening the grill lights it for ~4 real minutes; the coals glow red-orange (dark grey when out), a grey-warm smoke plume rises all the time it is lit and
     a thicker, browner food smoke (with a few sparks) rises for 25 s after each cookout */
  const FX=window.__CAMPBBQ={lit:0,cook:0,g:null,
    light(){this.lit=performance.now()+240000;},cook(){this.light();this.cook=performance.now()+25000;}};
  FX.cook=function(){FX.lit=performance.now()+240000;FX.food=performance.now()+25000;};
  (function(){let N=[],coals=[],spr=[],sparks=null,tex=null,ready=false,tt=0;
    const lin=h=>new THREE.Color(h).convertSRGBToLinear();
    function smokeTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
    function build(){const CK=CAMPPARK.CK,b=CK&&CK.PARTS&&CK.PARTS.bbq;if(!b||!b.parent||!(window.__CAMPSHOP&&__CAMPSHOP.done))return false;
      const g=new THREE.Group();g.name='bbqfx';g.position.copy(b.position);g.position.y=0;g.rotation.y=b.rotation.y;g.__pxSkip=1;b.parent.add(g);FX.g=g;tex=smokeTex();
      /* coals: a bed of small cubes in the firebox, just below the grate (the grate is at y .87, the box top at .82) */
      const cg=new THREE.BoxGeometry(.11,.07,.11);for(let i=0;i<22;i++){const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:lin('#3a2a24')}));
        m.position.set(-.42+(i%6)*.17+(Math.random()-.5)*.05,.93+Math.random()*.03,-.12+Math.floor(i/6)*.12+(Math.random()-.5)*.04);m.rotation.set(Math.random(),Math.random(),Math.random());m.__ph=Math.random()*6.28;g.add(m);coals.push(m);}
      const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:lin('#ff7a2a'),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(1.5,.6,1);glow.position.set(0,1.0,0);g.add(glow);FX.glow=glow;
      for(let i=0;i<16;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:lin('#cfcac2'),transparent:true,opacity:0,depthWrite:false,depthTest:false}));sp.renderOrder=6;sp.__t=i/16*4;sp.__x=0;g.add(sp);spr.push(sp);}
      const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12*3),3));
      sparks=new THREE.Points(sg,new THREE.PointsMaterial({color:lin('#ffb347'),size:.09,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sparks.frustumCulled=false;g.add(sparks);sparks.__s=[];for(let i=0;i<12;i++)sparks.__s.push({t:Math.random()*2,x:0,z:0});
      ready=true;return true;}
    let last=performance.now();
    (function loop(){requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
      try{if(zoneOf(player.x)!=='srp')return;if(!ready&&!build())return;tt+=dt;const on=now<FX.lit,food=FX.food&&now<FX.food;FX.g.visible=true;
        coals.forEach(m=>{const k=on?1:0,f=.6+.4*Math.sin(tt*2.2+m.__ph);m.material.color.copy(lin(on?(f>.75?'#ff8a30':'#d8321c'):'#3a2a24')).multiplyScalar(on?.6+.5*f:1);});
        FX.glow.material.opacity+=((on?.38+.1*Math.sin(tt*3):0)-FX.glow.material.opacity)*Math.min(1,dt*3);
        spr.forEach(sp=>{if(!on&&sp.material.opacity<=.005){sp.visible=false;sp.__t=Math.random()*4;sp.__x=(Math.random()-.5)*.6;return;}sp.visible=true;sp.__t+=dt*(food?.62:.42);if(sp.__t>=4){sp.__t=on?0:4;sp.__x=(Math.random()-.5)*.6;}
          const u=sp.__t/4,y=1+u*2.9,sz=(.5+u*1.5)*(food?1.25:1);sp.position.set(sp.__x*.4+Math.sin(tt*.9+sp.__t)*.22*u+u*.35,y,Math.cos(tt*.7+sp.__x*5)*.1*u);sp.scale.set(sz,sz,1);
          const a=on?(food?.55:.3)*Math.sin(Math.min(1,u*1.1)*Math.PI):0;sp.material.opacity+=(a*(u>.02?1:0)-sp.material.opacity)*Math.min(1,dt*6);
          sp.material.color.copy(lin(food?'#9b8672':'#d4d0c8'));});
        const pa=sparks.geometry.attributes.position;let any=false;sparks.__s.forEach((q,i)=>{q.t+=dt*.8;if(q.t>2){q.t=0;q.x=(Math.random()-.5)*.7;q.z=(Math.random()-.5)*.25;}const u=q.t/2;pa.setXYZ(i,q.x+Math.sin(q.t*5+i)*.04,1+u*1.3,q.z);any=true;});pa.needsUpdate=true;
        sparks.material.opacity+=(((on&&food)?.9:on?.35:0)-sparks.material.opacity)*Math.min(1,dt*4);
      }catch(e){if(!FX.err){FX.err=1;console.warn('campbbq fx',e);}}})();
  })();
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(zoneOf(player.x)!=='srp')return T;const CK=CAMPPARK.CK;if(!CK)return T;
      const r=CK.root,b=CK.PARTS&&CK.PARTS.bbq;if(!b)return T;const sc=r.scale.x,bx=r.position.x+b.position.x*sc,bz=r.position.z+b.position.z*sc,p=freeNear(bx,bz+1.4);
      T.push({x:p[0],z:p[1],r:2,label:'🔥 Camp barbecue · grill some food',act:grill});}catch(e){console.warn('campbbq',e);}return T;};
})();
