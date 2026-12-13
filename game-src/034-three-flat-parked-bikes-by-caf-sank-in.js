/* the three flat parked bikes by the café sank into the new island's ground; gone (Paul, 13 Dec 2026: 'ลบจักรยานที่จมพื้น'), ?cafebikes = back */if(/[?&#]cafebikes\b/.test(location.search+location.hash)){['#2f7fd0','#e2584f','#f1c64a'].forEach((fc,i)=>{const b=spriteMesh([bikeCanvas(fc)],1.6,.95);b.position.set(6.7+i*.7,0,2.95+i*.05);scene.add(b);});col(6.1,2.6,8.7,3.25);}
// signpost
const sgC=mk(64,28);function drawSg(){const x=sgC.getContext('2d');x.fillStyle='#7a5033';x.fillRect(0,0,64,28);x.fillStyle='#5a3a22';x.fillRect(0,13,64,2);x.fillRect(0,0,64,1);x.fillRect(0,27,64,1);x.fillStyle='#f5ecd8';x.font='bold 9px "Pixelify Sans", monospace';x.textBaseline='middle';x.fillText('LIGHTHOUSE ›',4,7);x.fillText('EAST BEACH ›',4,21);}
drawSg();const sgTex=ctex(sgC);SIGN_TEX.add(sgTex);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawSg();sgTex.needsUpdate=true;});
/* the LIGHTHOUSE / EAST BEACH signpost by the café was removed (Paul, 13 Dec 2026: 'ลบป้าย lighthouse, east beach ออก'); its texture stays for nothing else */
// beach umbrellas + towels
[[39.5,8.4,'#3f86d6'],[44,9.2,'#e2584f']].forEach(([x,z,tc])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2,6),new THREE.MeshLambertMaterial({color:0xf3efe6}));p.position.set(x,1,z);p.castShadow=true;scene.add(p);
  const u=new THREE.Mesh(new THREE.ConeGeometry(1.15,.5,10,1,true),lmat(awnC,[5,1],{side:THREE.DoubleSide}));u.position.set(x,2.1,z);u.castShadow=true;scene.add(u);
  flat(.9,1.7,new THREE.MeshLambertMaterial({color:new THREE.Color(tc)}),x+.9,.025,z+.5);col(x-.12,z-.12,x+.12,z+.12);});
// shoreline foam + sun sparkle on the water
const sparkWaterC=(()=>{const c=mk(32,32),x=c.getContext('2d');const r=mulberry32(55);x.fillStyle='#ffffff';for(let i=0;i<6;i++)x.fillRect(r()*32|0,r()*32|0,1+(r()*2|0),1);return c;})();
const sparkWater=flat(640,640,new THREE.MeshBasicMaterial({map:ctex(sparkWaterC,{rep:[220,220]}),transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}),70,-.14,2);sparkWater.receiveShadow=false;
// seagulls
const GULL_A=["g..........g","gg........gg",".gww....wwg.","..wwwwwwwwy.","....wwww....","............"];
const GULL_B=["............","............","..wwwwwwwwy.",".gwwwwwwwwg.","gg........gg","g..........g"];
const gullPal={g:'#7d8590',w:'#f4f4f0',y:'#e8a33a'};
const gulls=[0,1,2].map(i=>{const m=spriteMesh(CHAR2_ON?[gull32(0),gull32(1)]:[pix(GULL_A,gullPal),pix(GULL_B,gullPal)],.9,.45,{shadow:false});scene.add(m);const sh=blob(.6);sh.material.opacity=.5;return{m,sh,ph:i*2.1,r:5+i*1.8,h:4.2+i*.6,sp:.32+i*.07};});
// weather
const WEATHERS=[
 {label:'Sunny',icon:'☀',temp:[24,28],cloud:0,rain:0,wind:.25,sun:1},
 {label:'Partly cloudy',icon:'☁',temp:[22,25],cloud:.3,rain:0,wind:.35,sun:.82},
 {label:'Fremantle Doctor',icon:'≋',temp:[21,24],cloud:0,rain:0,wind:1,sun:.95},
 {label:'Showers',icon:'☂',temp:[17,20],cloud:.42,rain:1,wind:.6,sun:.55}];
const wxC={cloud:0,rain:0,wind:.25,sun:1};
const FOG_RAIN=new THREE.Color('#8e9ea6');
const cloudC=(()=>{const S2=128,c=mk(S2,S2),x=c.getContext('2d');const r=mulberry32(88);for(let i=0;i<14;i++){const cx=r()*S2,cy=r()*S2,rad=12+r()*22;for(const ox of [-S2,0,S2])for(const oy of [-S2,0,S2]){const g=x.createRadialGradient(cx+ox,cy+oy,rad*.2,cx+ox,cy+oy,rad);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(cx+ox,cy+oy,rad,0,6.283);x.fill();}}return c;})();
const cloudTex=ctex(cloudC,{rep:[2,1.1]});cloudTex.magFilter=THREE.LinearFilter;
const clouds=flat(90,48,new THREE.MeshBasicMaterial({map:cloudTex,transparent:true,opacity:0,depthWrite:false,color:0x1a2030}),16,.19,1.6);clouds.receiveShadow=false;clouds.renderOrder=2;
const RAIN=320,rainPos=new Float32Array(RAIN*6),rainSeed=[];for(let i=0;i<RAIN;i++)rainSeed.push([R()*30-15,R()*9,R()*24-12,.8+R()*.5]);
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xd6ecf5,transparent:true,opacity:0,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
function rollWeather(){const r=Math.random(),se=S.day?seasonOf(S.day):0;const W4=[[.55,.78,.93],[.42,.68,.86],[.3,.55,.7],[.45,.72,.88]][se];S.wx=r<.72?0:2;/* Paul (13 Nov 2026): no showers or cloudy days, the island stays bright */const w=WEATHERS[S.wx];S.temp=w.temp[0]+Math.floor(Math.random()*(w.temp[1]-w.temp[0]+1));}
function weatherTick(dt,t){const W=WEATHERS[(typeof S!=='undefined'&&S.wx)||0];const k=Math.min(1,dt*.8);['cloud','rain','wind','sun'].forEach(p=>{wxC[p]+=(W[p]-wxC[p])*k;});
  clouds.material.opacity=wxC.cloud;cloudTex.offset.set((t*.006*(1+wxC.wind))%1,(t*.002)%1);
  sparkWater.material.opacity=.55*wxC.sun*(1-wxC.cloud);sparkWater.material.map.offset.set((-t*.02*(1+wxC.wind))%1,(t*.008)%1);
  foam.material.opacity=.75+Math.sin(t*1.4)*.2;
  const dist=Math.min(52,camDist*zm);scene.fog.near=dist+5-wxC.rain*8;scene.fog.far=dist+30-wxC.rain*10;scene.fog.color.copy(FOG).lerp(FOG_RAIN,wxC.rain).lerp(NIGHT_FOG,NIGHT);scene.background.copy(scene.fog.color);
  motes.material.opacity=.85*(1-wxC.rain);nightTick(dt,t);brGuestsTick();freoTick(dt,t);zoneTick(dt,t);westTick(dt,t);waveMat.uniforms.uT.value=t;waveMat.uniforms.uL.value=1-NIGHT*.55;trafficTick(dt,t);dailyTick(dt);unlockTick(dt);if(overlay==='fish')fishTick(dt);
  rain.visible=wxC.rain>.02;if(rain.visible){rain.material.opacity=.55*wxC.rain;const lean=.12+wxC.wind*.25;for(let i=0;i<RAIN;i++){const s=rainSeed[i];const y=((s[1]-t*11*s[3])%9+9)%9;const x=camTarget.x+s[0],z=camTarget.z+s[2];const o=i*6;rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x+lean;rainPos[o+4]=y-.5;rainPos[o+5]=z;}rainGeo.attributes.position.needsUpdate=true;}
  ferry2.position.y=-.15+Math.sin(t*1.2+1)*.05;
  snorks.forEach((sn,i)=>{sn.m.position.y=-.27+Math.sin(t*2+i*1.7)*.04;});
  for(const tr of trees)tr.m.rotation.z=Math.sin(t*1.6+tr.x*.7)*(.01+.055*wxC.wind);
  /* on Rottnest the three gulls fly their own wide loops round the island instead of circling Kip (Paul, 7 Dec 2026) */const islG=camTarget.x<99.5&&camTarget.x>-260;
  gulls.forEach((g,i)=>{const a=islG?t*(.018+i*.004)+g.ph*1.9:t*g.sp+g.ph;const rx=islG?95+i*14+Math.sin(t*.05+i)*12:g.r,rz=islG?60+i*9+Math.cos(t*.04+i)*10:g.r*.6;const x=(islG?-38:camTarget.x)+Math.cos(a)*rx,z=(islG?-.5:camTarget.z-2)+Math.sin(a)*rz;g.m.position.set(x,g.h+Math.sin(t*2+g.ph)*.2,z);setFrame(g.m,Math.floor(t*4+g.ph)%2);
    const dx=-Math.sin(a)*rx,dz=Math.cos(a)*rz;g.m.scale.x=(dx*Math.cos(yaw)-dz*Math.sin(yaw))>0?1:-1;g.sh.position.set(x+1.2,.04,z-.6);});}

