// ---------- Perth Airport main map + Arrivals hall (Look Lab ?airport, also with ?edges; Paul, 13 Dec 2026:
// 'สร้าง Perth Airport main map + Arrivals hall เป็น Look Lab ใช้โซนว่างตั้งแต่ x 6030 ขึ้นไป') ----------
// Two small engine map modules made with EDGEMAP.make (part 188-edges), in the free strip after Fremantle South Beach (fsouth 5980-6080):
//   airm    Perth Airport (x 6200-6320, centre 6260): the landside forecourt. Terminal across the back (glass front, wave roof,
//           ARRIVALS / DEPARTURES doors), kerb with a taxi rank and the airport bus, the forecourt road (Road Engine) with traffic,
//           a paved plaza with palms and the Airport Central entrance (the underground station: '🚉 Airport Central · trains'),
//           the short-term car park in front, and airside behind a fence on the right: apron with parked airliners (plain white,
//           made-up tail colours, no real airline), a pier with a jet bridge, the control tower, and a runway along the back
//           where a plane takes off every 50 s.
//   airarr  Perth Airport · Arrivals hall (x 6370-6430, centre 6400, indoor): two baggage carousels with bags going round,
//           the arrivals board (city names only), the doors passengers come out of, the meeting rail with greeters holding
//           name signs, the information desk, the FLAT WHITE BAR coffee kiosk, a souvenir shop (opens the Deco Shop) and seats.
// Ways in (lab): Airport Central's access gate opens (rail2 townLock off for 'air' while the lab is on) and anyone landing in
// the old airport town is moved to the new forecourt; '🛬 Enter the Arrivals hall' at the terminal's ARRIVALS doors.
// No airline names or liveries anywhere (CLAUDE.md standing rules). AIRPORT_LIVE=false; window.__AIRPORT.
// Next free strip after this part: x 6480.
var AIRPORT_LIVE=false;
const AIRPORT={live:AIRPORT_LIVE,on:(AIRPORT_LIVE||/[?&#](airport|edges)\b/.test(location.search+location.hash))&&typeof EDGES!=='undefined'&&EDGES.on&&typeof EDGEMAP!=='undefined'&&!!EDGEMAP.make,
  CX:6260,HX:6400};
window.__AIRPORT=AIRPORT;
if(AIRPORT.on)(()=>{try{
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const say1=(who,text)=>say([{who,text}]);
  /* crisp canvas lettering on a plane (no mirror: the airport is never on the mirrored island) */
  const textPlane=(lines,o)=>{o=o||{};const W=o.pw||1024,Hh=o.ph||Math.round(W/(o.ratio||6));const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');
    if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,W,Hh);}x.fillStyle=o.fg||'#ffffff';x.textAlign='center';x.textBaseline='middle';
    lines.forEach((l,i)=>{const fs=(i?o.fs2:o.fs)||Math.round(Hh*(lines.length>1?.42:.62));x.font=(i?'600 ':'bold ')+fs+'px '+(o.font||'system-ui,sans-serif');if(o.spacing)x.letterSpacing=o.spacing+'px';x.fillText(l,W/2,Hh*(lines.length>1?(i?.74:.34):.52));});
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w||4,(o.w||4)*Hh/W),new THREE.MeshBasicMaterial({map:t,transparent:!o.bg}));return m;};
  const glassTex=(C,bays,floors,tint)=>C.tex(256,128,(x)=>{x.fillStyle='#2f3e48';x.fillRect(0,0,256,128);for(let f=0;f<floors;f++)for(let b=0;b<bays;b++){const X=b*256/bays,Y=f*128/floors,w=256/bays,h=128/floors;
      const g=x.createLinearGradient(X,Y,X+w,Y+h);g.addColorStop(0,tint||'#9cc4dc');g.addColorStop(.6,'#6f97b2');g.addColorStop(1,'#b8d6e6');x.fillStyle=g;x.fillRect(X+2,Y+2,w-4,h-4);
      x.fillStyle='rgba(255,255,255,.18)';x.fillRect(X+3,Y+3,w*.35,3);}},1,1);
  const T=(n,v)=>(typeof v==='function'?v:()=>v);

  /* ======================= Perth Airport (landside forecourt) ======================= */
  /* local layout (north = -z, up the screen; the camera looks north):
     z -56..-46 runway (airside), z -31..-17 terminal, z -16..-12 kerb, z -12..-6 road, z -6..13 plaza, z 15..46 car park;
     x 17.5 airside fence: apron, pier, planes and tower on the right. Kip walks x < 16, z > -16.2. */
  const PAVE={x1:-56,x2:16,z1:-16.2,z2:14},PARK={x1:-54,x2:14,z1:15.5,z2:46},APRON={x1:17.5,x2:60,z1:-60,z2:60};
  const inR=(r,x,z,m)=>x>r.x1-(m||0)&&x<r.x2+(m||0)&&z>r.z1-(m||0)&&z<r.z2+(m||0);
  const STN=[-22,3],ARR=[-22,8.2],ARRDOOR=[-35,-15],DEPDOOR=[-6,-15];
  const A=EDGEMAP.make({id:'airm',cx:AIRPORT.CX,half:60,title:'Perth Airport',eb:'Arrivals, departures and the trains underground',bg:'#9aa6ae',
    palette:{g0:'#6e8a44',g1:'#7a924c',g2:'#86985a',g3:'#929e62',g4:'#a0a86a',dry:'#b4aa72',path:'#cfcac0',pathE:'#aca69a',gravel:'#b8b2a4',rock:'#a09a8e'},
    arrive:ARR,note:'Airport Central for the trains, the ARRIVALS doors for the hall.',
    hAt:()=>2,
    walk:(lx,lz)=>lx<16&&lz>-16.2&&!(lz<-12.4&&lz>-16.2&&false),
    paths:[{pts:[[-54,-14],[14,-14]],w:1.6},{pts:[[-52,10],[-22,10],[14,10]],w:1.6},{pts:[[-22,-12],[-22,14]],w:1.4}],
    trees:[],fol:{tuft:.25,flower:.2,bush:.15,tree:0},life:{walker:12,jogger:1,cyclist:0,gull:4,butterfly:2},
    keepOut:(x,z)=>inR(PAVE,x,z,1)||inR(PARK,x,z,1)||inR(APRON,x,z,1)||(z<-16),
    build:(R,C)=>{
      const lam=c=>new THREE.MeshLambertMaterial({color:c});
      /* ---- ground surfaces ---- */
      const pav=C.tex(128,128,(x)=>{x.fillStyle='#d6d2c8';x.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<4;i++){x.fillStyle=['#dcd8ce','#d2cec4','#e0dcd2','#d8d4ca'][(i+j)%4];x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}},36,15);
      C.plane(R,PAVE.x2-PAVE.x1,PAVE.z2-PAVE.z1,new THREE.MeshLambertMaterial({map:pav}),(PAVE.x1+PAVE.x2)/2,.012,(PAVE.z1+PAVE.z2)/2);
      /* the kerb under the terminal roof: darker granite */C.plane(R,PAVE.x2-PAVE.x1,4.2,lam('#b8b4ac'),(PAVE.x1+PAVE.x2)/2,.016,-14.1);
      const asph=C.tex(256,256,(x)=>{x.fillStyle='#4a4e54';x.fillRect(0,0,256,256);for(let n=0;n<900;n++){x.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;x.fillRect(Math.random()*256,Math.random()*256,2,2);}
        /* parking bays: 2 rows a tile */x.fillStyle='#eeeeea';for(let i=0;i<=8;i++){x.fillRect(i*32-1,4,3,100);x.fillRect(i*32-1,152,3,100);}x.fillRect(0,104,256,3);x.fillRect(0,150,256,3);},(PARK.x2-PARK.x1)/20,(PARK.z2-PARK.z1)/14);
      C.plane(R,PARK.x2-PARK.x1,PARK.z2-PARK.z1,new THREE.MeshLambertMaterial({map:asph}),(PARK.x1+PARK.x2)/2,.012,(PARK.z1+PARK.z2)/2);
      const apr=C.tex(256,256,(x)=>{x.fillStyle='#c8c6c0';x.fillRect(0,0,256,256);x.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<=256;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke();}},(APRON.x2-APRON.x1)/16,(APRON.z2-APRON.z1)/16);
      C.plane(R,APRON.x2-APRON.x1+20,APRON.z2-APRON.z1,new THREE.MeshLambertMaterial({map:apr}),(APRON.x1+APRON.x2)/2+10,.012,(APRON.z1+APRON.z2)/2);
      /* runway across the back (behind the terminal and over the apron), taxiway lead-in lines */
      C.plane(R,140,10,lam('#3e4248'),0,.02,-51);
      for(let x=-66;x<66;x+=6)C.plane(R,3,.3,lam('#f4f4ee'),x,.026,-51);[-55.6,-46.4].forEach(z=>C.plane(R,140,.25,lam('#f4f4ee'),0,.026,z));
      [[22,-60,22,-18],[22,-18,46,-18],[30,-36,30,-10],[22,6,58,6]].forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1);const m=C.plane(R,L,.22,lam('#f2c230'),(x1+x2)/2,.028,(z1+z2)/2);m.rotation.z=-Math.atan2(z2-z1,x2-x1);});
      /* ---- the terminal ---- */
      const TX1=-50,TX2=12,TZ1=-31,TZ2=-17,TW=TX2-TX1,TCX=(TX1+TX2)/2;
      {const g=new THREE.Group();g.name='terminal';R.add(g);
        C.bx(g,TW,1,TZ2-TZ1,'#c8ccd0',TCX,.5,(TZ1+TZ2)/2);/* plinth */
        C.bx(g,TW-.4,5.6,TZ2-TZ1-.4,'#eef0f2',TCX,3.3,(TZ1+TZ2)/2);
        /* glass curtain wall on the front */const gm=new THREE.MeshLambertMaterial({map:glassTex(C,6,2)});gm.map.repeat.set(TW/8,1);const gf=new THREE.Mesh(new THREE.PlaneGeometry(TW-1,4.6),gm);gf.position.set(TCX,3.3,TZ2+.02);g.add(gf);
        /* mullions */for(let x=TX1+1;x<=TX2-1;x+=4)C.bx(g,.18,4.8,.18,'#d8dcde',x,3.3,TZ2+.1);
        /* wave roof: a shallow curved shell with a gold soffit, overhanging the kerb by 3 */
        {const L=TW+4,D=TZ2-TZ1+5;const geo=new THREE.BoxGeometry(L,.35,D,40,1,1);const P=geo.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);P.setY(i,P.getY(i)+Math.sin(x/L*Math.PI*3)*.45);}geo.computeVertexNormals();
          const roof=new THREE.Mesh(geo,[lam('#f6f6f2'),lam('#f6f6f2'),lam('#ffffff'),lam('#d8b878'),lam('#f6f6f2'),lam('#f6f6f2')]);roof.position.set(TCX,6.55,(TZ1+TZ2)/2+.9);roof.castShadow=roof.receiveShadow=true;g.add(roof);}
        for(let x=TX1+2;x<=TX2-2;x+=10)C.cy(g,.16,6.2,'#d8dcde',x,3.1,TZ2+2.1);/* roof columns at the kerb */
        /* fascia lettering */{const s=textPlane(['PERTH AIRPORT'],{w:16,ratio:8,fg:'#1d4f6e',spacing:6});s.position.set(TCX,7.35,TZ2+3.45);g.add(s);}
        /* the two entrances: dark glass doors with their signs */
        [[ARRDOOR[0],'ARRIVALS','#f2c230'],[DEPDOOR[0],'DEPARTURES','#7ac8e8']].forEach(([x,t,c])=>{C.bx(g,4.2,3,.3,'#3a4650',x,1.5,TZ2+.18);C.bx(g,.12,3,.4,'#c8ccd0',x,1.5,TZ2+.25);
          const s=textPlane([t],{w:4.2,ratio:5,bg:'#1d2a36',fg:c,spacing:3});s.position.set(x,3.45,TZ2+.36);g.add(s);
          const ar=textPlane([t==='ARRIVALS'?'↓ ARRIVALS':'↑ DEPARTURES'],{w:1.6,ratio:4,bg:'#1d2a36',fg:c});ar.position.set(x,2.2,-12.9);const pst=C.cy(g,.05,2.6,'#3a3f46',x-.75,1.3,-12.95);C.cy(g,.05,2.6,'#3a3f46',x+.75,1.3,-12.95);g.add(ar);});
        C.solid(TX1-.2,TZ1-.2,TX2+.2,TZ2+.3);
        /* pier towards the apron with a jet bridge to the near plane */
        C.bx(g,10,4.4,6,'#eef0f2',TX2+5,2.2,-27);const pg=new THREE.MeshLambertMaterial({map:glassTex(C,4,1)});const pf=new THREE.Mesh(new THREE.PlaneGeometry(9.6,3.2),pg);pf.position.set(TX2+5,2.4,-23.98);g.add(pf);
        const jb=C.bx(g,7,2.2,1.8,'#d8dcde',TX2+12.5,3.6,-27.5);jb.rotation.y=.35;C.cy(g,.25,2.6,'#6a7076',TX2+14.6,1.3,-28.4);}
      /* ---- airside: fence, planes, tower, ground vehicles ---- */
      {const F=new THREE.Group();R.add(F);const fm=new THREE.MeshLambertMaterial({map:C.tex(64,64,(x)=>{x.clearRect(0,0,64,64);x.strokeStyle='rgba(200,206,210,.9)';x.lineWidth=2;for(let i=-64;i<128;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.moveTo(i+64,0);x.lineTo(i,64);x.stroke();}},30,1),transparent:true,side:THREE.DoubleSide,depthWrite:false});
        const fl=new THREE.Mesh(new THREE.PlaneGeometry(64,2.2),fm);fl.rotation.y=Math.PI/2;fl.position.set(17.4,1.1,10);F.add(fl);for(let z=-22;z<=42;z+=4)C.cy(F,.06,2.4,'#8a9096',17.4,1.2,z);C.bx(F,.08,.08,64,'#8a9096',17.4,2.3,10);
        const air=(x,z,rot,tail)=>{const v=C.veh('airliner',x,z,{rot,color:'#f4f2ec',accent:tail});return v;};
        air(31,-30,Math.PI,'#2f8a8a');air(36,-4,Math.PI*.95,'#e8732a');air(44,26,Math.PI*1.1,'#7a5ab8');
        /* control tower */{const g=new THREE.Group();g.position.set(50,0,-36);R.add(g);C.cy(g,1.3,18,'#e8eaec',0,9,0,1.6);C.cy(g,2.6,.5,'#d8dcde',0,18.2,0);
          const cab=new THREE.Mesh(new THREE.CylinderGeometry(2.8,2.4,2.4,8,1,true),new THREE.MeshLambertMaterial({color:'#5f8aa8',side:THREE.DoubleSide}));cab.position.y=19.6;g.add(cab);C.cy(g,3,.5,'#f4f4f0',0,21.1,0,2.8);C.cy(g,.08,2.4,'#c8344a',0,22.5,0);}
        /* tug, baggage carts, a stair truck */try{C.veh('ute',27,-21,{rot:Math.PI/2,color:'#f2c230'});C.veh('truck',40,10,{rot:-Math.PI/2,color:'#f4f2ec'});C.veh('van',26,0,{rot:.3,color:'#f2c230'});}catch(e){}
        for(let i=0;i<4;i++){C.bx(R,1.4,.5,.9,'#3a6a9a',24+i*1.7,.45,-16.5);C.bx(R,1.2,.35,.7,['#c8344a','#2f5fc0','#3a8a3a','#e8b860'][i],24+i*1.7,.88,-16.5);}
        /* the plane that takes off along the back runway */C.flyer=C.veh('airliner',80,-51,{rot:Math.PI,color:'#f4f2ec',accent:'#c8344a'});}
      /* ---- the road along the kerb (Road Engine) and traffic ---- */
      try{const RG=new THREE.Group();R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:()=>0,smooth:true,gammaOut:true,roundabouts:false});
        N.road([[-58,-9],[12,-9],[15.2,-7],[15.6,-2],[15.6,58]],{type:'street',footpath:false});N.road([[-52,14.8],[15.6,14.8]],{type:'lane'});N.build();C.N=N;RG.traverse(o=>{o.__pxSkip=1;});
        ['taxi','sedan','citybus','suv','hatch'].forEach((k,i)=>{const v=C.veh(k,0,0,{});try{if(v)C.V.drive(v,N,{road:0,t:(i*.21)%1,dir:i%2?1:-1,speed:k==='citybus'?2.2:3});}catch(e){}});}catch(e){console.warn('airm roads',e);}
      /* crossings from the kerb to the plaza at both doors */
      [ARRDOOR[0],DEPDOOR[0]].forEach(x=>{for(let i=0;i<6;i++)C.plane(R,.5,3,lam('#f4f4ee'),x-1.5+i*.6,.03,-9);});
      /* ---- the kerb: taxi rank, airport bus, trolley bays ---- */
      [-50,-46.6,-43.2].forEach((x,i)=>C.veh('taxi',x,-10.9,{rot:0}));C.prop('sign',-53.2,-12.6,{text:['TAXI'],w:1.4});
      C.veh('citybus',-18,-10.9,{rot:0});C.prop('busstop',-18,-12.8,{rot:Math.PI});
      [[-40,-13.1],[-2,-13.1],[8,9.5]].forEach(([x,z])=>{for(let i=0;i<5;i++){const t=new THREE.Group();t.position.set(x+i*.32,0,z);R.add(t);C.bx(t,.06,.55,.7,'#9aa0a6',0,.45,0);C.bx(t,.28,.06,.7,'#9aa0a6',0,.2,0);C.bx(t,.06,.4,.06,'#c8344a',0,.9,-.32);}});
      /* ---- the plaza: Airport Central entrance, palms, planters, benches, a big welcome sign ---- */
      {const g=new THREE.Group();g.position.set(STN[0],0,STN[1]);R.add(g);
        const glass=new THREE.MeshLambertMaterial({color:'#bfe4f0',transparent:true,opacity:.45});C.bx(g,7,.3,4.4,'#e8eaec',0,3.15,0);[-3.3,3.3].forEach(x=>C.bx(g,.25,3,4,'#d8dcde',x,1.5,0));
        C.bx(g,6.4,2.8,.1,glass,0,1.5,-2.1);C.bx(g,.1,2.8,4,glass,-3.2,1.5,0);
        /* stairs and escalator going down into the dark, under a sign */C.plane(g,4.6,3.2,lam('#1d2226'),0,.03,-.2);
        for(let i=0;i<7;i++)C.bx(g,2,.05,.4,'#8a9096',-1.1,.05-i*.001,1.2-i*.42);try{const SK=STATIONKIT_ENGINE.create({gammaOut:true,heightAt:()=>0});SK.escalator(1.3,-1.7,{len:3,h:.01,ry:Math.PI});g.add(SK.root);C.SK=SK;}catch(e){}
        const s=textPlane(['AIRPORT CENTRAL','Trains to Perth · Fremantle · Brick Town'],{w:6.4,ratio:4.4,bg:'#1d4f6e',fg:'#ffffff',fs2:46});s.position.set(0,3.7,2.25);g.add(s);
        C.solid(STN[0]-3.5,STN[1]-2.3,STN[0]+3.5,STN[1]-.2);C.solid(STN[0]-3.5,STN[1]-2.3,STN[0]-3,STN[1]+2.2);C.solid(STN[0]+3,STN[1]-2.3,STN[0]+3.5,STN[1]+2.2);}
      {/* WELCOME TO PERTH letters on a low wall */const g=new THREE.Group();g.position.set(-42,0,4);R.add(g);C.bx(g,10,.7,1,'#c89a6a',0,.35,0);const s=textPlane(['WELCOME TO PERTH'],{w:9.6,ratio:7,fg:'#ffffff',bg:'#2f8a8a',spacing:4});s.position.set(0,1.2,.52);g.add(s);C.bx(g,10,.1,.1,'#2f8a8a',0,1.2,.5).visible=false;C.solid(-47,3.4,-37,4.6);}
      [[-50,-4],[-38,-4],[-28,-4],[-12,-4],[-2,-4],[8,-4],[-50,12],[-38,12],[0,12]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);R.add(g);C.cy(g,.9,.6,'#d8d2c4',0,.3,0,1);C.cy(g,.85,.08,'#5a4030',0,.62,0);});
      try{if(typeof TreeEngine!=='undefined'){const E=TreeEngine.create({gammaOut:true});[[-50,-4],[-38,-4],[-28,-4],[-12,-4],[-2,-4],[8,-4],[-50,12],[-38,12],[0,12]].forEach(([x,z],i)=>{try{E.plant('palm',x,.62,z,i+5,.9+(i%3)*.12);}catch(e){}});
        [[-30,20],[-6,20],[6,32],[-44,32],[-30,40]].forEach(([x,z],i)=>{try{E.plant(['pep','gum'][i%2],x,0,z,i+21,1);}catch(e){}});const tg=E.build();tg.traverse(o=>{o.__pxSkip=1;o.castShadow=true;});R.add(tg);C.TE=E;}}catch(e){console.warn('airm trees',e);}
      [[-34,0],[-12,0],[-30,6],[-14,6]].forEach(([x,z])=>C.prop('bench',x,z,{rot:Math.PI}));[[-26,-5.5],[-6,-5.5],[2,6]].forEach(([x,z])=>C.prop('bin',x,z,{}));
      for(let x=-52;x<=12;x+=12){C.prop('lamp',x,-5.2,{});C.prop('lamp',x,13.4,{});}
      /* ---- the car park ---- */
      {const kinds=['sedan','hatch','suv','ute','van','pipmini','rangerlux'],cols=['#c8344a','#2f5fc0','#e8e6e0','#3a3f46','#8a9aa8','#e8b860','#3a8a5a'];let n=0;
        for(const z of [18.5,23.5,29.5,34.5,40.5])for(let x=-51;x<=11;x+=2.6){if((x*7+z*3|0)%5===0)continue;try{C.veh(kinds[n%kinds.length],x,z,{rot:(z===18.5||z===29.5||z===40.5)?Math.PI/2:-Math.PI/2,color:cols[(n*3)%cols.length]});}catch(e){}n++;}
        C.prop('sign',12.5,17,{text:['P','SHORT-TERM PARKING'],w:2.4});C.prop('sign',-55,16,{text:['P','PICK-UP · DROP-OFF'],w:2.4});
        for(let x=-48;x<=12;x+=20)for(const z of [26.5,37.5])C.prop('lamp',x,z,{});}
      console.log('AIR main built');},
    tick:(dt,t,C)=>{try{C.TE&&C.TE.update(t);}catch(e){}try{C.SK&&C.SK.tick(dt,typeof NIGHT!=='undefined'?NIGHT:0);}catch(e){}
      /* the take-off: 50 s cycle, roll from the east end, lift off past the middle, climb out to the west */
      try{const v=C.flyer;if(v){const p=(t%50)/50;let x,y=0;if(p<.75){const u=p/.75;x=70-u*u*120;y=u>.55?Math.pow((u-.55)/.45,2)*7:0;}else{x=-50-(p-.75)*300;y=7+(p-.75)*80;}
        v.g.position.set(x,y,-51);v.g.rotation.set(0,Math.PI,y>.1?-Math.min(.22,y*.04):0);v.g.visible=x>-75&&x<75;}}catch(e){}},
    targets:(TT,C)=>{TT.push({x:C.CX+STN[0],z:STN[1]+2.6,r:2,label:'🚉 Airport Central · trains',act:()=>{try{RAIL2.enter('air');}catch(e){toast('Trains soon',1.5);}}});
      TT.push({x:C.CX+DEPDOOR[0],z:DEPDOOR[1]+1.6,r:1.8,label:'🛫 Departures',act:()=>say1('Kip','Departures... one day Mum and Dad and I will fly somewhere together. Not today. Today I\'m here to meet someone.')});
      TT.push({x:C.CX-40,z:-10.2,r:1.8,label:'🚕 Taxi rank',act:()=>say1('Taxi driver','Island? Mate, my cab doesn\'t float. The trains are downstairs and the ferry\'s in the city.')});}});
  if(A&&A.k){AIRPORT.A=A;A.K.door=[A.CX+ARRDOOR[0],ARRDOOR[1]+1.2];}

  /* ======================= Perth Airport · Arrivals hall (indoor) ======================= */
  const W=40,D=22,ROOM={x1:-W/2,x2:W/2,z1:-D/2,z2:D/2};
  const CAR=[[-9,-3.5,'1','SINGAPORE · SYDNEY'],[9,-3.5,'2','MELBOURNE · BALI']];
  const FLIGHTS=[['ARRIVALS','#ffb020'],'SYDNEY      LANDED','MELBOURNE   15:40','SINGAPORE   16:05','BALI        16:30','ADELAIDE    DELAYED'];
  const H=EDGEMAP.make({id:'airarr',cx:AIRPORT.HX,half:30,title:'Perth Airport · Arrivals hall',eb:'Bags, hugs and name signs',bg:'#c8ccd0',indoor:true,
    arrive:[0,D/2-2],note:'Tap the doors at the front to step back out to the forecourt.',hAt:()=>2,
    walk:(lx,lz)=>lx>ROOM.x1+.6&&lx<ROOM.x2-.6&&lz>ROOM.z1+.8&&lz<ROOM.z2-.3,
    build:(R,C)=>{const lam=c=>new THREE.MeshLambertMaterial({color:c});
      /* terrazzo floor + the pavement outside */
      const tz=C.tex(256,256,(x)=>{x.fillStyle='#e4e0d8';x.fillRect(0,0,256,256);for(let n=0;n<1600;n++){x.fillStyle=['#c8c0b4','#9aa0a6','#d8b890','#b8c8d0','#f4f2ee'][n%5];const r=Math.random()*2.2+.6;x.fillRect(Math.random()*256,Math.random()*256,r,r);}
        x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<=256;i+=128){x.fillRect(i,0,2,256);x.fillRect(0,i,256,2);}},W/6,D/6);
      C.plane(R,W,D,new THREE.MeshLambertMaterial({map:tz}),0,.01,0);
      {const tc=C.tex(128,128,(x)=>{x.fillStyle='#cfcac0';x.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<4;i++){x.fillStyle=['#d6d2c8','#ccc8be'][(i+j)%2];x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}},30,30);const m=new THREE.Mesh(new THREE.PlaneGeometry(130,130),new THREE.MeshLambertMaterial({map:tc}));m.rotation.x=-Math.PI/2;m.position.y=-.03;m.receiveShadow=true;R.add(m);}
      /* walls: tall back wall with a window strip onto the apron, side walls, a low front wall with the doors in the middle */
      const wall='#eef0f2';C.bx(R,W,6,.5,wall,0,3,ROOM.z1);C.bx(R,.5,3.2,D,wall,ROOM.x1,1.6,0);C.bx(R,.5,3.2,D,wall,ROOM.x2,1.6,0);
      C.bx(R,W/2-3,.7,.5,wall,-W/4-1.5,.35,ROOM.z2);C.bx(R,W/2-3,.7,.5,wall,W/4+1.5,.35,ROOM.z2);
      {const c=C.tex(1024,192,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8ec8ec');g.addColorStop(.7,'#d8eef6');g.addColorStop(.71,'#b8b6b0');g.addColorStop(1,'#9a9892');x.fillStyle=g;x.fillRect(0,0,w,h);
          /* a parked plane and the tower through the glass (plain white, made-up tail) */x.fillStyle='#f6f6f2';x.beginPath();x.ellipse(560,118,190,17,0,0,7);x.fill();x.beginPath();x.moveTo(380,110);x.lineTo(340,58);x.lineTo(372,58);x.lineTo(420,108);x.fill();
          x.fillStyle='#2f8a8a';x.beginPath();x.moveTo(372,104);x.lineTo(345,62);x.lineTo(370,62);x.lineTo(402,104);x.fill();x.fillStyle='#e8eaec';x.fillRect(860,40,14,100);x.fillStyle='#5f8aa8';x.fillRect(846,28,42,16);
          x.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<8;i++)x.fillRect(i*128,0,3,h);},1,1);
        const m=new THREE.Mesh(new THREE.PlaneGeometry(W-4,3.2),new THREE.MeshBasicMaterial({map:c}));m.position.set(0,3.6,ROOM.z1+.27);R.add(m);}
      {const s=textPlane(['ARRIVALS','Welcome to Perth'],{w:9,ratio:4.4,bg:'#1d4f6e',fg:'#ffffff',fs2:60,spacing:5});s.position.set(0,5.55,ROOM.z1+.28);R.add(s);}
      /* the doors passengers come out of (from baggage claim and customs) */C.bx(R,4,3,.2,'#3a4650',0,1.5,ROOM.z1+.3);{const s=textPlane(['WAY OUT →'],{w:2.6,ratio:6,bg:'#1d2a36',fg:'#f2c230'});s.position.set(0,3.2,ROOM.z1+.42);R.add(s);}
      /* baggage carousels: an oval belt, bags going round */
      C.bags=[];CAR.forEach(([x,z,n,from])=>{const g=new THREE.Group();g.position.set(x,0,z);R.add(g);const sh=new THREE.Shape(),hs=new THREE.Path(),rx=4,rz=1.5;
        const oval=(p,a,b)=>{for(let i=0;i<=40;i++){const t=i/40*Math.PI*2,px=Math.cos(t)*(a+(Math.abs(Math.cos(t))>.0?0:0)),pz=Math.sin(t)*b;i?p.lineTo(px,pz):p.moveTo(px,pz);}};
        oval(sh,rx+.7,rz+.7);oval(hs,rx-.5,rz-.5);sh.holes.push(hs);const ge=new THREE.ExtrudeGeometry(sh,{depth:.55,bevelEnabled:false});ge.rotateX(-Math.PI/2);const base=new THREE.Mesh(ge,lam('#9aa0a6'));base.castShadow=base.receiveShadow=true;g.add(base);
        const sb=new THREE.Shape(),hb=new THREE.Path();oval(sb,rx+.45,rz+.45);oval(hb,rx-.25,rz-.25);sb.holes.push(hb);const gb=new THREE.ExtrudeGeometry(sb,{depth:.04,bevelEnabled:false});gb.rotateX(-Math.PI/2);const belt=new THREE.Mesh(gb,lam('#2a2e33'));belt.position.y=.56;g.add(belt);
        C.bx(g,(rx-.5)*2,.4,(rz-.5)*2,'#c8ccd0',0,.2,0);
        const cols=['#c8344a','#2f5fc0','#3a3f46','#e8b860','#3a8a5a','#8a5ab8','#e8732a','#f2f0ea','#5a4030','#2f8a8a'];
        for(let i=0;i<10;i++){const b=new THREE.Group();g.add(b);const w=.55+(i%3)*.12;C.bx(b,w,.32,.36,cols[(i*3+(n==='2'?5:0))%cols.length],0,.16,0);C.bx(b,.2,.05,.04,'#1d2226',0,.34,0);C.bags.push({b,ph:i/10,rx:rx+.1,rz:rz+.1});}
        const sg=textPlane([n,from],{w:2.4,ratio:2.6,bg:'#1d2a36',fg:'#f2c230',fs:64,fs2:24});sg.position.set(0,2.6,-rz-1.2);g.add(sg);C.cy(g,.06,2.2,'#3a3f46',-1,1.1,-rz-1.25);C.cy(g,.06,2.2,'#3a3f46',1,1.1,-rz-1.25);
        C.solid(x-rx-.8,z-rz-.8,x+rx+.8,z+rz+.8);});
      /* arrivals board and the meeting rail */
      try{const SK=STATIONKIT_ENGINE.create({gammaOut:true,heightAt:()=>0});R.add(SK.root);C.SK=SK;C.board=SK.board(-15,ROOM.z1+1.2,{});C.board.set(FLIGHTS.slice(0,3));C.board2=SK.board(15,ROOM.z1+1.2,{});C.board2.set([FLIGHTS[0]].concat(FLIGHTS.slice(3)));
        SK.clock(0,ROOM.z1+2.6,{});[[-14,8],[14,8]].forEach(([x,z])=>SK.planter(x,z,{}));}catch(e){console.warn('airarr kit',e);}
      for(let x=-8;x<=8;x+=2)C.cy(R,.05,1,'#c8ccd0',x,.5,2.6);C.bx(R,16,.08,.08,'#d8dcde',0,1,2.6);C.solid(-8.2,2.4,8.2,2.8);
      /* greeters behind the rail, holding name signs */
      const SIGNS=['WELCOME HOME','NANA','MR. WOMBAT'];[[-5,4],[1.5,4.3],[6,4]].forEach(([x,z],i)=>{const k=['mina','remy','hoot'][i];const a=C.npc(R,k,{name:'Greeter'},x,z,Math.PI);
        const s=textPlane([SIGNS[i]],{w:1.1,ratio:2.4,bg:'#ffffff',fg:'#2a2a30'});s.position.set(x,1.55,z-.45);s.rotation.y=Math.PI;R.add(s);});
      /* information desk, the coffee kiosk, the souvenir shop, seats */
      {const g=new THREE.Group();g.position.set(-14,0,4.5);R.add(g);C.bx(g,4,1.1,1.2,'#1d4f6e',0,.55,0);C.bx(g,4.2,.08,1.4,'#e8eaec',0,1.14,0);const s=textPlane(['i  INFORMATION'],{w:3.4,ratio:6,bg:'#1d4f6e',fg:'#ffffff'});s.position.set(0,2.6,-.3);g.add(s);C.cy(g,.05,2.2,'#3a3f46',-1.4,1.3,-.3);C.cy(g,.05,2.2,'#3a3f46',1.4,1.3,-.3);
        C.npc(R,'skye',{name:'Info'},-14,3.4,Math.PI*0);C.solid(-16.2,3.8,-11.8,5.2);}
      {const g=new THREE.Group();g.position.set(14,0,4.5);R.add(g);C.bx(g,4.4,1.1,1.3,'#8a5a36',0,.55,0);C.bx(g,4.6,.08,1.5,'#f2ead6',0,1.14,0);C.bx(g,.8,.7,.6,'#c8ccd0',-1.2,1.5,-.1);C.cy(g,.12,.3,'#3a3f46',-1.2,1.95,-.1);
        const aw=C.bx(g,5,.1,1.8,'#2f8a8a',0,2.7,-.1);aw.rotation.x=-.15;const s=textPlane(['FLAT WHITE BAR'],{w:3.6,ratio:6,bg:'#2f8a8a',fg:'#fff8e8'});s.position.set(0,3.15,.62);g.add(s);[-2.2,2.2].forEach(px=>C.cy(g,.06,2.7,'#5a4030',px,1.35,-.7));
        C.npc(R,'remy',{name:'Barista'},14,3.3,0);C.solid(11.6,3.7,16.4,5.3);}
      {const g=new THREE.Group();g.position.set(15.5,0,-8.2);R.add(g);C.bx(g,6,2.4,.4,'#f6f2e8',0,1.2,-.9);for(let i=0;i<3;i++)C.bx(g,5.4,.08,.5,'#c89a6a',0,.6+i*.6,-.55);
        for(let i=0;i<9;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),lam(['#927862','#c4aa8c','#a8b8c8'][i%3]));q.position.set(-2.2+i*.55,.78+((i/3)|0)*.6,-.5);q.scale.y=1.2;g.add(q);}
        const s=textPlane(['SOUVENIRS'],{w:3,ratio:5,bg:'#c8344a',fg:'#ffffff'});s.position.set(0,2.7,-.6);g.add(s);C.solid(12.3,-9.5,18.7,-8.1);}
      [[-6,8.2],[0,8.2],[6,8.2]].forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,0,z);R.add(g);for(let i=0;i<4;i++){C.bx(g,.9,.12,.8,'#2f5fc0',-1.5+i,.48,0);C.bx(g,.9,.6,.12,'#2f5fc0',-1.5+i,.8,-.38);}C.bx(g,4,.08,.5,'#9aa0a6',0,.4,0);C.solid(x-2,z-.5,x+2,z+.5);});
      console.log('AIR arrivals built');},
    tick:(dt,t,C)=>{try{C.SK&&C.SK.tick(dt,0);}catch(e){}
      try{(C.bags||[]).forEach(q=>{const a=(q.ph+t*.035)*Math.PI*2;q.b.position.set(Math.cos(a)*q.rx,.6,Math.sin(a)*q.rz);q.b.rotation.y=-a+Math.PI/2;});}catch(e){}
      try{if(C.board&&((t|0)%8===0)){const now=new Date(),hh=String(now.getHours()).padStart(2,'0'),mm=String(now.getMinutes()).padStart(2,'0');C.board.set([['ARRIVALS  '+hh+':'+mm,'#ffb020'],FLIGHTS[1],FLIGHTS[2]]);}}catch(e){}},
    targets:(TT,C)=>{TT.push({x:C.CX-14,z:5.9,r:1.8,label:'ℹ️ Information desk',act:()=>say([{who:'Info',text:'Welcome to Perth! Trains to the city, Fremantle and Brick Town leave from Airport Central, just outside and down the escalator.'},{who:'Info',text:'Meeting someone? Wait at the rail. Everyone comes out through those doors at the back.'}])});
      TT.push({x:C.CX+14,z:5.9,r:1.8,label:'☕ Flat White Bar · 5 coins',act:()=>{if((S.coins||0)<5){toast('Not enough coins',1.5);return;}S.coins-=5;try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+20);}catch(e){}save();say1('Kip','Not bad at all. ...Mine\'s better. Don\'t tell the barista.');}});
      TT.push({x:C.CX+15.5,z:-7,r:1.8,label:'🧸 Souvenirs · Deco Shop',act:()=>{try{CAFEB.shopAlone();}catch(e){toast('Shop opens soon',1.5);}}});
      TT.push({x:C.CX,z:1.4,r:1.6,label:'🪧 Meeting rail',act:()=>say1('Kip','Everyone holding a sign, waiting for someone. One day I\'ll stand here with a sign of my own.')});
      CAR.forEach(([x,z,n])=>TT.push({x:C.CX+x,z:z+2.6,r:1.4,label:'🧳 Carousel '+n,act:()=>toast('🧳 Carousel '+n+' · bags going round and round',1.8)}));}});
  if(H&&H.k){AIRPORT.H=H;H.K.door=[AIRPORT.HX,D/2-.8];try{EDGES.door('airm',[AIRPORT.CX+ARRDOOR[0],ARRDOOR[1]+1.4],'airarr',{in:'🛬 Enter the Arrivals hall',out:'🚪 Out to the forecourt'});}catch(e){}}

  /* the sky gulls that circle Kip stay outside the hall */
  setInterval(()=>{try{const inside=zoneOf(player.x)==='airarr';gulls.forEach(g=>{if(inside){if(g.m.__ah===undefined)g.m.__ah=g.m.visible;g.m.visible=false;}else if(g.m.__ah!==undefined){g.m.visible=g.m.__ah;g.m.__ah=undefined;}});}catch(e){}},150);
  /* registry: the airport module is this map while the lab is on; the hall is its sub-map */
  try{if(window.__WORLD){__WORLD.add({id:'air',zone:'airm',status:AIRPORT.live?'live':'lab',lab:'?airport',engines:['islandmap','terrain','road','vehicle','trees','life','props','stationkit']});
    __WORLD.add({id:'airarr',zone:'airarr',kind:'submap',parent:'air',tier:'free',status:AIRPORT.live?'live':'lab',lab:'?airport',name:{en:'Perth Airport · Arrivals hall',th:'โถงผู้โดยสารขาเข้า'},engines:['props','stationkit','characters'],gates:[],unlock:'always'});}}catch(e){}
  /* ways in: Airport Central's gate opens, and anyone landing in the old airport town steps onto the new forecourt */
  (function wrap(){if(typeof RAIL2==='undefined'||!RAIL2.townLock){setTimeout(wrap,600);return;}const t0=RAIL2.townLock;RAIL2.townLock=k=>k==='air'?null:t0(k);})();
  setInterval(()=>{try{if(!running||transit||(typeof VISIT!=='undefined'&&VISIT))return;if(zoneOf(player.x)!=='air')return;try{tripEnsure('airm');}catch(e){}
      player.x=A.CX+ARR[0];player.z=ARR[1];try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}updateCamera(0,true);toast('Perth Airport',1.6);}catch(e){}},300);
  (function drop(){if(!/[?&#]airport\b/.test(location.search+location.hash))return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&!AIRPORT.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){AIRPORT.went=1;
      const hall=/[?&#]airport=hall\b/.test(location.search+location.hash);EDGES.hop(hall?AIRPORT.HX:A.CX+ARR[0],hall?D/2-2:ARR[1],hall?'Arrivals hall':'Perth Airport',hall?'airarr':'airm');return;}}catch(e){}setTimeout(drop,800);})();
}catch(e){console.error('airport',e);}})();
