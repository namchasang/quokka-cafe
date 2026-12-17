// ---------- Kip's Garage & Shop (Look Lab ?garage / #garage; Paul, 13 Dec 2026: 'ทำเลย เอาเข้าเกมทั้งหมดยกเว้นแต่งตัว') ----------
// Round 1 of the gem shop (design doc claude/quokka-cafe-diamond-shop.md, preview artifact RNF2YKLswYEA89nYS61EHv):
// a showroom on the game's renderer (like Kip's Style Studio: overlay 'gar', the main loop in part 069 rests) with tabs
// Rides / Cars / Boats / Decor sets / Gems. Models were made in Blender headless (bpy) and live in lib/models/shop/<id>.glb
// (one file per item, loaded only when shown), thumbnails in lib/models/shop/thumbs/. Colours come from the material NAME
// (table PAL), toon shading + ink outline like the rest of the 3D cast.
// Rules Paul agreed: gem items are looks only (same speed/abilities as the coin item they match), see before you pay,
// no random boxes. Round 1 has no real-money checkout: gem items can be tried (rides) or previewed, never bought.
// Coin items work now: the island bike is free (Paul's plan: Kip's own bike from day one), the e-bike costs 600 coins
// (S.ownBike 'cruiser'/'ebike' as before, so part 065's speeds still apply). The chosen ride look (S.garage.look, or a
// gem look on trial for this session) replaces the bike under Kip on Rottnest (the 3D kipBike of part 188-critters).
// Also while on: Kip's camper van costs 5,000 coins at the dealer (story chapter 11 price, Paul 13 Dec 2026), the Supporter
// Pack gives 330 gems instead of 20,000 coins, and the three new decor sets join DECOKIT.PACKS (shown with ?decopack).
var GARAGE_LIVE=true;/* live: Paul, 13 Dec 2026 "ขึ้นเกมได้: garage" */
if((GARAGE_LIVE&&!/[?&#]nogarage\b/.test(location.search+location.hash))||/[?&#]garage\b/.test(location.search+location.hash))(()=>{try{
const GAR={open:false,trial:null,tab:'veh'};window.__GARAGE=GAR;
const BASE='lib/models/shop/';
// ---------- colours by material name ----------
const PAL={Char:'#2a2623',LeafLight:'#9bd46a',Copper:'#8a6a4a',Body:'#e8584a',Dark:'#2b2b2e',Grip:'#3a3a3a',Tyre:'#232326',TyreDark:'#1b1b1e',Rim:'#c9ccd1',Spoke:'#d8dadd',Chain:'#4a4a4e',Cable:'#2b2b2e',Saddle:'#5a3a26',Battery:'#2f3338',Chrome:'#dfe3e8',Wicker:'#d2a866',WickerDark:'#a8783f',Fur:'#9b6a43',Muzzle:'#d9b48a',Eye:'#1a110b',Gold:'#f4c542',Brake:'#2b2b2e',
 Wood:'#a8784a',WoodLight:'#d2a874',WoodDark:'#7a5236',Gauge:'#f6efe2',Cup:'#fffaf0',Flower:'#f19bb8',Engine:'#7d8288',Stitch:'#f6efe2',Amber:'#f2a33a',Seam:'#3a2f28',Awning:'#e98a5a',Soft:'#f2e6cc',Seat:'#f6efe2',White:'#ffffff',Cream:'#f6efe2',Navy:'#2f3f66',Red:'#d63c3c',Teal:'#1aa6a0',Green:'#2f7d4f',Blue:'#5a7fc2',BlueDark:'#3f5f9a',Orange:'#ef8a3a',
 Chalk:'#2e4a3c',ChalkLine:'#f6efe2',Sheet:'#fffaf0',Quilt:'#e9a86b',Rug:'#c96a54',Sand:'#efdcb0',Crate:'#b98552',Sail:'#fffaf0',GlassBlue:'#9fe3ef',Rope:'#d9c39a',Pot:'#c8704a',PotDark:'#a3532f',Trunk:'#7a5236',Pine:'#2f7d4f',ShellPink:'#f6c7d4',ShellCream:'#fff3dc',Wire:'#3a3a3a',
 Fluff:'#ffffff',Stucco:'#f1e3c8',Terracotta:'#c96a42',TerracottaDark:'#a4522f',StoneGrey:'#bdb6a8',ShutterBlue:'#5b8fbf',ShutterBlueDark:'#41709c',Window:'#a9d6e4',Lavender:'#9c88cc',Bougain:'#d9528f',Whitewash:'#f5f0e4',Thatch:'#b9904f',ThatchDark:'#8f6a35',DoorGreen:'#3f6e52',DoorGreenDark:'#2e5640',Rose:'#e46f86',Sage:'#9fb88c',Weatherboard:'#f3eedb',WeatherboardShade:'#d9d2bb',Stump:'#8f8c84',RoofRed:'#b8463c',RoofRedDark:'#963530',Render:'#f4f3ee',Cladding:'#b5824f',CladdingDark:'#8f6236',Concrete:'#c9c5bc',Charcoal:'#4a4a50',Stone:'#d8d2c6',Ochre:'#d39a3c',Net:'#f7f5ee',GreenDark:'#2b5f3f',Leaf:'#6aa75e',Stem:'#4f8a4a',Soil:'#5a3d2b',PetalPink:'#f19bb8',PetalWhite:'#ffffff',PetalYellow:'#f4d35e',Sack:'#b98552',ChestWood:'#8a5a35',Iron:'#5b5f66',Gift:'#ef7a4e',Ribbon:'#f4c542'};
const GLOW={Ember:'#ff5a1e',Flame:'#ff8a30',FlameHi:'#ffd36a',Light:'#fff6c9',Screen:'#46cbd9',LED:'#5cf28a',Tail:'#ff5a4e',Reflector:'#ff7a4a',BulbRed:'#ff6b6b',BulbGold:'#ffd166',BulbBlue:'#6ec6ff',BulbGreen:'#8be38b',Sparkle:'#ffffff'};
const grad=(()=>{const d=new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const MC={},TLIT=.72/* Paul, 17 Dec 2026: 'สีตัวรถอยู่ครบเวลาโดนแสงอาทิตย์': the game adds sun + sky light with no tone mapping, so a white roof clipped to flat white and lost its edges; paint colours are darkened a little (gemlook's LIT rule) */,TM=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:new THREE.Color(c).multiplyScalar(TLIT),gradientMap:grad}));
const GLOWM={},GEMM={Gem:new THREE.MeshPhongMaterial({color:0x34c3d4,specular:0xffffff,shininess:140,flatShading:true,emissive:0x0a3b44}),GemLight:new THREE.MeshPhongMaterial({color:0x9ff0f5,specular:0xffffff,shininess:160,flatShading:true,emissive:0x16555c})};
const TINT=new THREE.MeshPhongMaterial({color:0x1c262c,specular:0xcfe8f0,shininess:110,transparent:true,opacity:.6,depthWrite:false});/* car windows: 60% tint film (Paul, 13 Dec 2026) */
const INK=new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide});
INK.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*0.013;');};if(window.OLU)OLU.reg(INK,false);
// ---------- real-material houses (Paul, 15 Dec 2026: 'ตึกมีพื้นผิวตามวัสดุ ... ให้แสงเงาที่กระทบดูไม่สว่างฟุ้งจนเกินไป') ----------
// A GLB whose materials are named Tx* (tools/blender/houses2.py) is drawn without toon bands or ink: every Tx name gets a tiling texture
// painted here (1 UV = 1 game unit), every mesh is Lambert, darkened by HLIT (the game adds sun + sky light with no tone mapping) and
// multiplied by the ambient occlusion baked into its vertex colours.
const HLIT=.93;
const HTX={TxStucco:['plaster','#f2cd78'],TxRender:['plaster','#f6f2e6'],TxConcrete:['plaster','#b4b0a7'],TxBrick:['brick','#c85a3a','#e6dcc8'],TxBrickDark:['brick','#6a6460','#464240'],
  TxStone:['stone','#dccfae'],TxWBoard:['lap','#f6f1dc',6],TxDeck:['plank','#bb8650',7],TxClad:['vboard','#c98338',8],TxDoorWood:['vboard','#d49a50',10],TxDoorBlue:['vboard','#3f8fd0',5],TxDoorGreen:['vboard','#3f9462',5],TxDoorTeal:['vboard','#1fb0a6',1],
  TxBarrel:['barrel','#e06a36'],TxSlate:['slate','#6d7178'],TxThatch:['thatch','#d2ad55'],TxThatchDark:['thatch','#ad8a40'],TxCorr:['corr','#d2443a'],TxSeam:['seam','#4a4f55'],TxSolar:['solar'],
  TxRock:['rock','#8f887c'],TxBark:['bark','#6b4a2c'],TxCanvasT:['canvas','#f2f2ee'],TxTimber:['vboard','#8a5e38',3],TxCorrT:['corr','#eef0f0'],TxCorr2:['corr','#7f9a9a'],TxDoorT:['vboard','#eeeeee',5],/* camp gear (tools/blender/camp-sets.py): names ending in T are tinted by the shop colour */
  TxLouvreBlue:['louvre','#4a96d8'],TxWalnut:['grain','#7a4a2a'],TxPine:['grain','#d3a566'],TxCane:['cane','#d9b878'],TxStripe:['stripe','#4a86bf'],TxTile:['plaster','#c9663c'],TxPaintBlue:['plaster','#6a9bc0'],TxSageFab:['linen','#9fb892'],TxCharcoal:['linen','#50545a'],TxStoneFab:['linen','#d3cabb'],TxOchre:['linen','#d4a040'],TxRug:['linen','#cbbd9f'],TxWhitePaint:['plaster','#f3f0e8'],TxOak:['grain','#b98a55'],TxFloral:['floral','#c9647a'],TxQuilt:['quilt'],TxLinen:['linen','#f3ecdd'],TxLattice:['lattice','#efeadb'],TxLead:['lead']};
const hsh=(c,f)=>{const n=parseInt(c.slice(1),16);return 'rgb('+Math.min(255,(n>>16)*f|0)+','+Math.min(255,((n>>8)&255)*f|0)+','+Math.min(255,(n&255)*f|0)+')';};
const HP={
  speck(x,S,R,n,a){for(let i=0;i<n;i++){x.fillStyle=R()<.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a+')';x.fillRect(R()*S,R()*S,1+R()*2.5,1+R()*2.5);}},
  plaster(x,S,R,c){x.fillStyle=c;x.fillRect(0,0,S,S);for(let i=0;i<16;i++){const bx=R()*S,by=R()*S,r=30+R()*60,d=R()<.55;for(let ox=-S;ox<=S;ox+=S)for(let oy=-S;oy<=S;oy+=S){const g=x.createRadialGradient(bx+ox,by+oy,0,bx+ox,by+oy,r);g.addColorStop(0,d?'rgba(60,40,20,.07)':'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(bx+ox-r,by+oy-r,r*2,r*2);}}HP.speck(x,S,R,2600,.035);},
  brick(x,S,R,c,m){x.fillStyle=m;x.fillRect(0,0,S,S);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const bx=i*64+(j%2?32:0),by=j*32;x.fillStyle=hsh(c,.8+R()*.38);x.fillRect(bx+2,by+2,60,28);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(bx+2,by+2,60,1.5);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(bx+2,by+28,60,2);if(bx<0){x.fillStyle=x.fillStyle;}}HP.speck(x,S,R,1800,.05);},
  stone(x,S,R,c){x.fillStyle=hsh(c,.66);x.fillRect(0,0,S,S);const W=[[96,64,96],[64,128,64],[128,64,64],[64,96,96]];for(let j=0;j<4;j++){let bx=-(j*40)%64-64;for(let k=0;k<9;k++){const w=W[j][k%3];x.fillStyle=hsh(c,.86+R()*.24);x.fillRect(bx+2,j*64+2,w-4,60);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(bx+2,j*64+2,w-4,2);x.fillRect(bx+2,j*64+2,2,60);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(bx+2,j*64+59,w-4,3);x.fillRect(bx+w-5,j*64+2,3,60);bx+=w;}}HP.speck(x,S,R,2600,.045);},
  lap(x,S,R,c,n){const h=S/n;for(let i=0;i<n;i++){const g=x.createLinearGradient(0,i*h,0,i*h+h);g.addColorStop(0,hsh(c,.62));g.addColorStop(.16,hsh(c,.93));g.addColorStop(.5,hsh(c,1));g.addColorStop(1,hsh(c,1.05));x.fillStyle=g;x.fillRect(0,i*h,S,h+1);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,i*h+h-1.5,S,1.5);for(let k=0;k<7;k++){x.fillStyle='rgba(90,70,40,.05)';x.fillRect(0,i*h+6+R()*(h-8),S,1);}}HP.speck(x,S,R,700,.03);},
  plank(x,S,R,c,n){const h=S/n;for(let i=0;i<n;i++){x.fillStyle=hsh(c,.84+R()*.3);x.fillRect(0,i*h,S,h);for(let k=0;k<9;k++){x.fillStyle='rgba(40,20,5,'+(.05+R()*.08)+')';x.fillRect(0,i*h+2+R()*(h-4),S,1);}x.fillStyle='rgba(20,10,0,.6)';x.fillRect(0,i*h,S,2);const jx=R()*S;x.fillRect(jx,i*h,2,h);}},
  vboard(x,S,R,c,n){const w=S/n;for(let i=0;i<n;i++){x.fillStyle=hsh(c,.86+R()*.26);x.fillRect(i*w,0,w+1,S);for(let k=0;k<Math.max(3,w/5);k++){x.fillStyle='rgba(40,20,5,'+(.04+R()*.09)+')';x.fillRect(i*w+2+R()*(w-4),0,1,S);}x.fillStyle='rgba(15,8,0,.55)';x.fillRect(i*w,0,2,S);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(i*w+2,0,1.5,S);}},
  barrel(x,S,R,c){const h=S/3;for(let j=0;j<3;j++)for(let i=0;i<4;i++){const f=.86+R()*.28,g=x.createLinearGradient(i*64,0,i*64+64,0);g.addColorStop(0,hsh(c,.42*f));g.addColorStop(.12,hsh(c,.74*f));g.addColorStop(.45,hsh(c,1.16*f));g.addColorStop(.8,hsh(c,.82*f));g.addColorStop(1,hsh(c,.42*f));x.fillStyle=g;x.fillRect(i*64,j*h,64,h+1);}
    for(let j=0;j<3;j++){const g=x.createLinearGradient(0,j*h,0,j*h+18);g.addColorStop(0,'rgba(30,10,0,.6)');g.addColorStop(1,'rgba(30,10,0,0)');x.fillStyle=g;x.fillRect(0,j*h,S,18);x.fillStyle='rgba(255,220,190,.28)';x.fillRect(0,j*h+h-3,S,3);}HP.speck(x,S,R,1200,.05);},
  slate(x,S,R,c){const h=S/5;for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const bx=i*51.2+(j%2?25.6:0);x.fillStyle=hsh(c,.8+R()*.4);x.fillRect(bx,j*h,51.2,h);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(bx,j*h,1.5,h);const g=x.createLinearGradient(0,j*h,0,j*h+10);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(bx,j*h,51.2,10);}HP.speck(x,S,R,900,.05);},
  thatch(x,S,R,c){x.fillStyle=c;x.fillRect(0,0,S,S);for(let i=0;i<2600;i++){x.fillStyle=hsh(c,.6+R()*.62);x.globalAlpha=.55;const y=R()*S,l=18+R()*50,px=R()*S;x.fillRect(px,y,1.3,l);if(y+l>S)x.fillRect(px,y-S,1.3,l);}x.globalAlpha=1;for(let j=0;j<2;j++){const g=x.createLinearGradient(0,j*128,0,j*128+26);g.addColorStop(0,'rgba(40,25,5,.5)');g.addColorStop(1,'rgba(40,25,5,0)');x.fillStyle=g;x.fillRect(0,j*128,S,26);}},
  corr(x,S,R,c){for(let i=0;i<8;i++){const g=x.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,hsh(c,.62));g.addColorStop(.5,hsh(c,1.14));g.addColorStop(1,hsh(c,.62));x.fillStyle=g;x.fillRect(i*32,0,32,S);}x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,S,3);HP.speck(x,S,R,500,.04);},
  seam(x,S,R,c){const g=x.createLinearGradient(0,0,S,0);g.addColorStop(0,hsh(c,.94));g.addColorStop(.5,hsh(c,1.06));g.addColorStop(1,hsh(c,.94));x.fillStyle=g;x.fillRect(0,0,S,S);for(let i=0;i<2;i++){x.fillStyle=hsh(c,1.5);x.fillRect(i*128,0,3,S);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(i*128+3,0,3,S);}HP.speck(x,S,R,400,.03);},
  solar(x,S){x.fillStyle='#18233c';x.fillRect(0,0,S,S);x.fillStyle='#2f4270';for(let i=0;i<8;i++){x.fillRect(i*32,0,1.5,S);x.fillRect(0,i*32,S,1.5);}const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'rgba(120,160,255,.16)');g.addColorStop(.5,'rgba(120,160,255,0)');x.fillStyle=g;x.fillRect(0,0,S,S);},
  louvre(x,S,R,c){const h=S/12;for(let i=0;i<12;i++){const g=x.createLinearGradient(0,i*h,0,i*h+h);g.addColorStop(0,hsh(c,.5));g.addColorStop(.25,hsh(c,.9));g.addColorStop(1,hsh(c,1.12));x.fillStyle=g;x.fillRect(0,i*h,S,h+1);}},
  lattice(x,S,R,c){x.clearRect(0,0,S,S);x.lineWidth=9;for(let p=0;p<2;p++){x.strokeStyle=hsh(c,p?1:.82);for(let k=-S;k<S*2;k+=32){x.beginPath();if(p){x.moveTo(k,0);x.lineTo(k+S,S);}else{x.moveTo(k,0);x.lineTo(k-S,S);}x.stroke();}}},
  grain(x,S,R,c){const n=14,h=S/n;for(let i=0;i<n;i++){x.fillStyle=hsh(c,.85+R()*.3);x.fillRect(0,i*h,S,h+1);for(let k=0;k<14;k++){x.strokeStyle='rgba(30,12,0,'+(.05+R()*.09)+')';x.lineWidth=1;const y=i*h+R()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(S*.3,y+R()*3-1.5,S*.7,y+R()*3-1.5,S,y);x.stroke();}x.fillStyle='rgba(255,230,190,.06)';x.fillRect(0,i*h,S,1.5);}HP.speck(x,S,R,500,.03);},
  floral(x,S,R,c){x.fillStyle=hsh(c,.9);x.fillRect(0,0,S,S);for(let i=0;i<22;i++){const fx=R()*S,fy=R()*S,cols=['#f6e7d2','#f2d36b','#fff6ea'];for(let ox=-S;ox<=S;ox+=S)for(let oy=-S;oy<=S;oy+=S){if(Math.abs(fx+ox-S/2)>S/2+14||Math.abs(fy+oy-S/2)>S/2+14)continue;x.fillStyle=cols[i%3];for(let k=0;k<5;k++){const a=k*1.2566;x.beginPath();x.arc(fx+ox+Math.cos(a)*7,fy+oy+Math.sin(a)*7,5.5,0,7);x.fill();}x.fillStyle='#b8862e';x.beginPath();x.arc(fx+ox,fy+oy,3.5,0,7);x.fill();}x.fillStyle='#5f8a52';x.fillRect(fx+10,fy+8,12,4);}HP.speck(x,S,R,900,.04);},
  quilt(x,S,R){const cs=['#d58a94','#f2e6cf','#9fb892','#efd27a','#8fb1c9'],n=4,w=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){x.fillStyle=cs[(i*2+j*3)%5];x.fillRect(i*w,j*w,w,w);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(i*w,j*w);x.lineTo(i*w+w,j*w);x.lineTo(i*w,j*w+w);x.fill();x.strokeStyle='rgba(60,40,30,.35)';x.setLineDash([5,4]);x.lineWidth=1.5;x.strokeRect(i*w+4,j*w+4,w-8,w-8);x.setLineDash([]);}HP.speck(x,S,R,700,.04);},
  linen(x,S,R,c){x.fillStyle=c;x.fillRect(0,0,S,S);for(let i=0;i<S;i+=3){x.fillStyle='rgba(120,100,70,'+(.03+R()*.05)+')';x.fillRect(i,0,1,S);x.fillRect(0,i,S,1);}},
  cane(x,S,R,c){x.fillStyle=hsh(c,.55);x.fillRect(0,0,S,S);for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=hsh(c,.85+R()*.3);if((i+j)%2)x.fillRect(i*16+1,j*16+4,14,8);else x.fillRect(i*16+4,j*16+1,8,14);}HP.speck(x,S,R,300,.04);},
  stripe(x,S,R,c){x.fillStyle='#f4f0e6';x.fillRect(0,0,S,S);x.fillStyle=c;for(let i=0;i<8;i++)x.fillRect(i*32,0,16,S);for(let i=0;i<S;i+=3){x.fillStyle='rgba(60,50,40,'+(.03+R()*.04)+')';x.fillRect(0,i,S,1);}},
  rock(x,S,R,c){x.fillStyle=hsh(c,.9);x.fillRect(0,0,S,S);for(let i=0;i<46;i++){const bx=R()*S,by=R()*S,r=10+R()*34,d=R()<.5;for(let ox=-S;ox<=S;ox+=S)for(let oy=-S;oy<=S;oy+=S){const g=x.createRadialGradient(bx+ox,by+oy,0,bx+ox,by+oy,r);g.addColorStop(0,d?'rgba(40,36,30,.22)':'rgba(255,250,240,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(bx+ox-r,by+oy-r,r*2,r*2);}}x.strokeStyle='rgba(30,26,22,.35)';x.lineWidth=1.4;for(let i=0;i<9;i++){x.beginPath();let px=R()*S,py=R()*S;x.moveTo(px,py);for(let k=0;k<4;k++){px+=(R()-.5)*50;py+=(R()-.5)*50;x.lineTo(px,py);}x.stroke();}HP.speck(x,S,R,3200,.07);},
  bark(x,S,R,c){x.fillStyle=hsh(c,.8);x.fillRect(0,0,S,S);for(let i=0;i<46;i++){const w=3+R()*9,px=R()*S;x.fillStyle=hsh(c,.55+R()*.75);x.globalAlpha=.8;x.fillRect(px,0,w,S);x.fillStyle='rgba(15,8,0,.55)';x.fillRect(px,0,1.6,S);x.globalAlpha=1;for(let k=0;k<3;k++){x.fillStyle='rgba(15,8,0,.4)';x.fillRect(px,R()*S,w,2+R()*4);}}HP.speck(x,S,R,900,.05);},
  canvas(x,S,R,c){x.fillStyle=c;x.fillRect(0,0,S,S);for(let i=0;i<S;i+=4){x.fillStyle='rgba(0,0,0,'+(.07+R()*.05)+')';x.fillRect(i,0,1.5,S);x.fillRect(0,i,S,1.5);}x.fillStyle='rgba(255,255,255,.18)';for(let i=2;i<S;i+=8)x.fillRect(i,0,1,S);HP.speck(x,S,R,1200,.025);},
  lead(x,S,R){const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'#4f6a78');g.addColorStop(.5,'#7d9aa5');g.addColorStop(1,'#4a6470');x.fillStyle=g;x.fillRect(0,0,S,S);x.strokeStyle='#2a3338';x.lineWidth=2.5;for(let k=-S;k<S*2;k+=32){x.beginPath();x.moveTo(k,0);x.lineTo(k+S/2,S);x.stroke();x.beginPath();x.moveTo(k,0);x.lineTo(k-S/2,S);x.stroke();}}};
const HTXT={},HMC={};
function htex(n){if(HTXT[n])return HTXT[n];const d=HTX[n],c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let s=n.length*7919+17;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  HP[d[0]](x,256,R,d[1],d[2]);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.anisotropy=4;return HTXT[n]=t;}
function hmat(n,col){const k=n+(col?'|c':'');if(HMC[k])return HMC[k];let m;
  if(HTX[n]){m=new THREE.MeshLambertMaterial({map:htex(n),color:new THREE.Color(HLIT,HLIT,HLIT),vertexColors:!!col});if(HTX[n][0]==='lattice'){m.alphaTest=.5;m.side=THREE.DoubleSide;}}
  else if(n==='HGlass')m=new THREE.MeshPhongMaterial({color:0x56727f,specular:0x9fb8c2,shininess:70,vertexColors:!!col});
  else if(n==='HGlassClear')m=new THREE.MeshPhongMaterial({color:0x8fb4bc,specular:0xffffff,shininess:90,transparent:true,opacity:.34,depthWrite:false});
  else if(n==='GlassAmber')m=new THREE.MeshPhongMaterial({color:0xb9772a,specular:0xffe0a0,shininess:60});
  else if(GLOW[n])m=GLOWM[n]||(GLOWM[n]=new THREE.MeshBasicMaterial({color:new THREE.Color(GLOW[n])}));
  else m=new THREE.MeshLambertMaterial({color:new THREE.Color(PAL[n]||'#cccccc').multiplyScalar(HLIT),vertexColors:!!col});
  return HMC[k]=m;}
// ---------- GLB reader (positions, normals, indices; material names only) ----------
function readGLB(buf,car){const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw new Error('not glb');
  let off=12,json=null,bin=null;while(off<buf.byteLength){const len=dv.getUint32(off,true),type=dv.getUint32(off+4,true);
    if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(type===0x004E4942)bin=buf.slice(off+8,off+8+len);off+=8+len;}
  const acc=i=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],o=(bv.byteOffset||0)+(a.byteOffset||0);
    const T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(bin.slice(o,o+a.count*n*T.BYTES_PER_ELEMENT));};
  const real=(json.materials||[]).some(m=>/^(Tx|HGlass)/.test(m.name||''));/* a house with real materials (tools/blender/houses2.py) */
  const root=new THREE.Group();
  const node=(ni,parent)=>{const nd=json.nodes[ni],o=new THREE.Group();if(nd.translation)o.position.fromArray(nd.translation);if(nd.rotation)o.quaternion.fromArray(nd.rotation);if(nd.scale)o.scale.fromArray(nd.scale);
    if(nd.mesh!=null)json.meshes[nd.mesh].primitives.forEach(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(acc(p.attributes.POSITION),3));
      if(p.attributes.NORMAL!=null)g.setAttribute('normal',new THREE.BufferAttribute(acc(p.attributes.NORMAL),3));else g.computeVertexNormals();if(p.indices!=null)g.setIndex(new THREE.BufferAttribute(acc(p.indices),1));
      let hc=false;if(real){if(p.attributes.TEXCOORD_0!=null)g.setAttribute('uv',new THREE.BufferAttribute(acc(p.attributes.TEXCOORD_0),2));
        if(p.attributes.COLOR_0!=null){const A=json.accessors[p.attributes.COLOR_0],src=acc(p.attributes.COLOR_0),n=A.type==='VEC4'?4:3,k=A.componentType===5123?1/65535:A.componentType===5121?1/255:1,c=new Float32Array(A.count*3);
          for(let i=0;i<A.count;i++){c[i*3]=src[i*n]*k;c[i*3+1]=src[i*n+1]*k;c[i*3+2]=src[i*n+2]*k;}g.setAttribute('color',new THREE.BufferAttribute(c,3));hc=true;}}
      const mn=p.material!=null?(json.materials[p.material].name||''):'';let m;
      if(real)m=hmat(mn,hc);else if(car&&mn==='Glass')m=TINT;else if(GEMM[mn])m=GEMM[mn];else if(GLOW[mn])m=GLOWM[mn]||(GLOWM[mn]=new THREE.MeshBasicMaterial({color:new THREE.Color(GLOW[mn])}));else m=TM(PAL[mn]||'#cccccc');
      const me=new THREE.Mesh(g,m);me.castShadow=m!==TINT&&!m.transparent;me.receiveShadow=m!==TINT;if(m.transparent)me.renderOrder=2;if(mn==='Body')me.userData.body=1;me.userData.mn=mn;if(m===TINT)me.renderOrder=2;
      if(!real&&!GLOW[mn]&&m!==TINT){const ol=new THREE.Mesh(g,INK);ol.userData.ink=1;me.add(ol);}o.add(me);});
    (nd.children||[]).forEach(c=>node(c,o));parent.add(o);};
  (json.scenes[json.scene||0].nodes||[]).forEach(n=>node(n,root));root.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});return root;}
const CACHE={},CARS_GLASS={van:1,vanshell:1,conv:1,fourwd:1,hatch:1,camperute:1,utetrailer:1};
function load(id){return CACHE[id]||(CACHE[id]=fetch(BASE+id+'.glb').then(r=>{if(!r.ok)throw new Error(id+' '+r.status);return r.arrayBuffer();}).then(b=>readGLB(b,CARS_GLASS[id])));}
const GL=typeof GEMLOOK!=='undefined'&&GEMLOOK?GEMLOOK:null;/* part 188-gemlook: cruiser, scooter, conv, sail, coffeeboat, ds1..ds7 and p5 are sculpted in code, no GLB */
function inst(id,skin,skin2){if(GL&&GL.has(id))return Promise.resolve(GL.make(id,skin));return load(id).then(g=>{const c=g.clone(true);if(skin||skin2)c.traverse(o=>{if(!o.isMesh||!o.material||o.userData.ink)return;if(skin&&o.userData.body)o.material=TM(skin);else if(skin2&&skin2.w&&o.material===TM(PAL.White))o.material=TM(skin2.w);else if(skin2&&skin2.r&&o.material===TM(PAL.Cream))o.material=TM(skin2.r);});return c;});}
GAR.load=load;GAR.inst=inst;
/* Kip's camper van can be bought here for 5,000 coins (Paul, 13 Dec 2026: 'ซื้อใน Garage 5,000 เหรียญ'); the dealer's camper counts too. Part 188-camper parks it. */
GAR.houseNow=()=>{if(GAR.housePv)return GAR.housePv;const h=G0().house;return h&&srvOwn('set_'+h)?h:null;};
GAR.ownsCar=id=>{try{return !!(AUTH.me&&AUTH.me.owned&&AUTH.me.owned['car_'+id]);}catch(e){return false;}};/* gem cars: the server's word only */
GAR.ownsVan=()=>{try{return !!((S.cars&&S.cars.camper)||(S.garage&&S.garage.van));}catch(e){return false;}};
// ---------- what is for sale ----------
const RIDES=[
 {id:'bike',name:'Island bike',col:'#e8584a',free:1,d:'Kip’s own bike from day one: rack, mudguards, bell and a light.'},
 {id:'ebike',name:'E-bike',col:'#1aa6a0',coin:600,d:'Battery, hub motor and a little screen. About a third faster than the island bike.'},
 {id:'cruiser',name:'Vintage basket bike',col:'#8FA98A',gem:350,fast:1,d:'A hand-painted vintage bike: wicker basket with a tiny quokka and flowers, brass bell and a timber saddle. Rides 2.3 times walking speed.'},
 {id:'scooter',name:'E-scooter',col:'#4F7F8C',gem:450,fast:1,d:'Stand up and glide at 2.3 times walking speed. The deck glows underneath after dark.'},
 {id:'cargo',name:'Coffee cargo bike',col:'#5a7fc2',gem:550,d:'A coffee cart up front with a striped umbrella. Looks only: no selling on the road.'},
 {id:'tandem',name:'Tandem bike',col:'#e98fb0',gem:600,d:'A bike for two, flowers on the frame.'},
 {id:'quad',name:'Quad bike',col:'#d9772f',gem:650,d:'Rides in Brick Town, Brick Outpost and the Lancelin dunes. On Rottnest Kip takes his bike.'},
 {id:'bigbike',name:'Touring big bike',col:'#2f3f66',gem:700,d:'Fairing, windscreen and two panniers for the long roads. Rides off the island (Brick Town, Brick Outpost and the edge maps); on Rottnest Kip takes his bike.'},
 {id:'chopper',name:'Cruiser motorbike',col:'#b8322e',gem:650,d:'Long and low: raked forks, tall bars, white-wall tyres and leather saddlebags. Rides off the island like the big bike.'}];
RIDES.forEach(r=>r.kind='ride');
const CARSL=[
 {id:'van',name:'Kip’s camper van',col:'#e3c27e',coin:5000,story:1,d:'Kip’s own camper van, 5,000 coins (the story price). It waits at Fremantle Station: drive it to Serpentine Falls, park at the camp and rest in it. Decorate the bedroom inside.'},
 {id:'conv',name:'Vintage convertible',col:'#C8553D',gem:800,d:'Top down, white-wall tyres, chrome bumpers, little tail fins and a picnic basket on the boot.'},
 {id:'fourwd',name:'Camping 4WD',col:'#d9b26b',gem:900,d:'Big tyres, bull bar and a surfboard on the roof rack.'},
 {id:'hatch',name:'Little round hatch',col:'#c8323a',gem:750,d:'A tiny two-door with a white roof, round headlights, bonnet stripes and a roof rack.'},
 {id:'camperute',name:'Camper ute',col:'#3f7f5f',gem:950,camper:1,d:'A ute with a slide-on camper on the tray: bed over the cab, solar panel, awning and a water tank. It waits at Fremantle Station: drive it to Serpentine Falls and sleep in it to fill up your stamina.'},
 {id:'utetrailer',name:'Ute + camper trailer',col:'#d9772f',gem:1100,camper:1,d:'A ute towing a pop-top camper trailer with a kitchen hatch at the back and an awning. It waits at Fremantle Station: drive it to Serpentine Falls and sleep in the trailer to fill up your stamina.'}];
CARSL.forEach(r=>r.kind='car');
/* free paint for every vehicle (Paul, 14 Dec 2026: 'vehicles ให้เลือกสีได้ฟรี'); saved in S.garage.skin[id] */
const VCOL=[['Island red','#e8584a'],['Coral','#ee7a68'],['Sunny yellow','#f2c63c'],['Mint','#7fcdbf'],['Teal','#1aa6a0'],['Sky','#76b6e6'],['Navy','#2f3f66'],['Lilac','#b9a0e2'],['Pastel pink','#f0a2b8'],['Forest','#3f7f5f'],['Sand','#d9b26b'],['Cream','#efe2c2'],['Charcoal','#3a3a3e'],['White','#f4f4f2']];
/* Camper van paint (Paul, 13 Dec 2026: 'ทำเป็น Look Lab ให้ดูก่อนได้ เช่น ชุดสีครีม ฟ้ามินต์ เหลือง ชมพูพาสเทล และแบบทูโทน ให้มีทั้งสีที่ใช้ coin ซื้อ และใช้เพชรซื้อ').
   Look Lab ?vanpaint / #vanpaint (VANPAINT_LIVE=false): a Paint row on the van card. Plain pastels (body and roof one colour) buy with coins, two-tones (body + roof in a second colour) with gems; Classic cream keeps the factory white roof.
   Saved S.garage.paint (chosen) and S.garage.paints (owned). Shows on the showroom van; the van in the world picks it up once Kip's van drives there. */
/* live 14 Dec 2026 ('สีรถ camper van ขึ้นเกมได้'): every paint is free, like every other vehicle colour ('สีให้ฟรี'), and the van parked in the world wears it (part 188-camper) */
const VANPAINT_LIVE=true,VPON=VANPAINT_LIVE||/[?&#]vanpaint\b/.test(location.search+location.hash);
const PAINT=[
 {id:'p_cream',name:'Classic cream',c:'#e3c27e',free:1},
 {id:'p_mint',name:'Mint blue',c:'#7fcdbf',free:1},
 {id:'p_sun',name:'Sunny yellow',c:'#f2c63c',free:1},
 {id:'p_pink',name:'Pastel pink',c:'#f0a2b8',free:1},
 {id:'p_lilac',name:'Lilac',c:'#b9a0e2',free:1},
 {id:'t_mint',name:'Mint & white',c:'#6fc6b6',c2:'#fbf7ee',free:1},
 {id:'t_coral',name:'Coral & cream',c:'#ee7a68',c2:'#f6ecd6',free:1},
 {id:'t_sky',name:'Sky & sand',c:'#76b6e6',c2:'#efdcb0',free:1},
 {id:'t_lemon',name:'Lemon & mint',c:'#a8dccf',c2:'#f6dc6e',free:1},
 {id:'t_sunset',name:'Sunset (pink & peach)',c:'#f29ab4',c2:'#fbd3a8',free:1}];
GAR.PAINT=PAINT;GAR.vpon=VPON;GAR.paintNow=()=>VPON?paintOf():null;
const paintOf=()=>{const g=S.garage||{};return PAINT.find(p=>p.id===g.paint)||PAINT[0];};
const paintOwn=p=>p.free||((S.garage||{}).paints||{})[p.id];
const INT=[{id:'int_wood',name:'Dad’s timber bedroom',free:1},{id:'int_beach',name:'Beach bedroom',gem:300},{id:'int_star',name:'Starry-lights bedroom',gem:350},{id:'int_xmas',name:'Christmas bedroom',gem:300,note:'December only'}];
const BOATSL=[
 {id:'row',name:'Timber row boat',gem:300,live:1,d:'Oars, rope and a life jacket. Slow and steady: row it round the bays from the Main Jetty.'},
 {id:'kayak',name:'Two-seat kayak',gem:450,live:1,d:'Paddle with a friend. Light and quick to turn; take it out from the Main Jetty.'},
 {id:'sail',name:'Striped sailboat',col:'#C8553D',gem:600,live:1,d:'Striped mainsail, a jib, portholes and a life ring. Take it out from the Main Jetty; it handles like the Fishing boat.'},
 {id:'glass',name:'Glass-bottom boat',gem:700,live:1,d:'See the fish under the boat. Rare fish bite anywhere at sea, like the Fishing boat. Take it out from the Main Jetty.'},
 {id:'coffeeboat',name:'Floating café boat',col:'#C8553D',gem:750,live:1,d:'A coffee counter under a striped awning with a giant cup on top, bunting and string lights. Looks only (no selling at sea). Take it out from the Main Jetty; it handles like the Fishing boat.'}];
/* Kip's home styles (Paul, 14 Dec 2026: 'ทำ shed แบบต่างๆ ขายเป็น gem มีทรงหลายๆ แบบ ... แต่ละเซทขายรวมเฟอนิเจอเข้าชุด'): a Blender house that replaces the
   Quokka Shed / Kip's Home outside (part 188-housesets) + its furniture for the room. Part meta: [id, name, {cat, fun bed|seat|fridge|stove|coffee, col:[w,d]}] */
const HOUSES_LIVE=true,HOUSES_ON=HOUSES_LIVE||/[?&#]housesets\b/.test(location.search+location.hash);GAR.housesOn=HOUSES_ON;
const HOUSESETS=[
 {id:'hs_riviera',house:1,name:'French Riviera villa',gem:1200,head:'🏡 Kip’s home styles',d:'Cream stucco, terracotta tiles, blue shutters, an iron balcony and bougainvillea round the door.',
  parts:[['rv_bed','Iron daybed with a striped cover',{fun:'bed',col:[1.3,2.1]}],['rv_bistro','Wrought-iron bistro set',{fun:'seat',col:[1.7,.8]}],['rv_buffet','Provence buffet',{col:[1.5,.5]}],['rv_lemon','Lemon tree in a terracotta pot',{col:[.7,.7]}],['rv_lavender','Lavender trough',{col:[1.2,.4]}]]},
 {id:'hs_cottage',house:1,name:'English cottage',gem:1000,d:'Whitewashed stone under a thatched roof, roses round the door, small-pane windows and a chimney.',
  parts:[['ec_bed','Brass bed with a patchwork quilt',{fun:'bed',col:[1.3,2.1]}],['ec_armchair','Floral wingback chair',{fun:'seat',col:[.9,.85]}],['ec_range','Cottage range cooker',{fun:'stove',col:[1.2,.7]}],['ec_dresser','Welsh dresser with blue plates',{col:[1.4,.5]}]]},
 {id:'hs_queenslander',house:1,name:'Queenslander',gem:1200,d:'Weatherboards up on stumps, a wraparound verandah with lattice and fretwork, a red iron roof and front steps.',
  parts:[['ql_bed','Four-poster with a mosquito net',{fun:'bed',col:[1.3,2.1]}],['ql_lounge','Cane lounge',{fun:'seat',col:[1.6,.8]}],['ql_rocker','Cane rocking chair',{fun:'seat',col:[.7,.7]}],['ql_fan','Pedestal fan',{col:[.5,.5]}],['ql_icebox','Old timber ice chest',{fun:'fridge',col:[.8,.55]}]]},
 {id:'hs_townhouse',house:1,name:'Modern townhouse',gem:1100,d:'Two storeys: white render below, timber cladding above, big black-framed glass, a glass balcony and a flat roof.',
  parts:[['mt_bed','Low platform bed',{fun:'bed',col:[1.3,2.1]}],['mt_sofa','Modular sofa',{fun:'seat',col:[2.0,.9]}],['mt_island','Kitchen island with stools',{fun:'coffee',col:[1.7,.8]}],['mt_lamp','Arc floor lamp',{col:[.5,.5]}],['mt_plant','Fiddle-leaf fig',{col:[.6,.6]}]]}];
GAR.HOUSESETS=HOUSESETS;
const SETS=[
 {id:'dx',name:'Summer Christmas',gem:400,parts:[['dx1','Shell-decorated pine'],['dx2','Shopfront string lights'],['dx3','Stockings on the counter'],['dx4','Star umbrella']],note:'December only'},
 {id:'ds',name:'Beach shack',gem:350,parts:[['ds1','Striped deck chair'],['ds2','Straw umbrella'],['ds3','Surfboard'],['ds4','Hammock'],['ds5','Beach ball'],['ds6','Bucket and spade'],['ds7','Side table with a drink']]},
 {id:'dw',name:'Wildflower garden',gem:400,parts:[['dw1','Wildflower pot'],['dw2','Garden arch'],['dw3','Painted bench'],['dw4','Chalk sign']]}];
if(HOUSES_ON){SETS[0].head='🎁 Decor sets';SETS.unshift(...HOUSESETS);}else HOUSESETS.forEach(h=>h.hidden=1);
if(typeof DECOKIT!=='undefined'&&DECOKIT.PACKS&&DECOKIT.PACKS.thai)SETS.push({id:'pk_thai',name:DECOKIT.PACKS.thai.n,gem:400,dk:DECOKIT.PACKS.thai.items,note:'Was A$2.99; now 400 gems in the gem shop'});
/* Deco Shop pieces in the Decor tab (Paul, 14 Dec 2026: gem decor sets first, then the other Deco Shop pieces, bought with coins into storage) */
const DECO_CAT=[['seats','🪑 Seats'],['tables','🍽️ Tables'],['shade','⛱️ Shade'],['lights','💡 Lights'],['decor','🌿 Decor'],['paths','🧱 Paths & floors'],['home','🏠 Quokka Shed furniture']];
function decoItems(){if(typeof DECOKIT==='undefined')return[];const K=DECOKIT.KINDS,out=[];DECO_CAT.forEach(([c,cn])=>{let first=1;Object.keys(K).forEach(k=>{const d=K[k];if(d.pack||d.quest||!(d.p>0)||/^g_/.test(k))return;const cc=d.room||d.cat==='home'?'home':d.cat;if(cc!==c)return;out.push({id:'dk_'+k,k,name:d.n,coin:d.p,ic:d.ic,kind:'dk',head:first?cn:null,room:!!(d.room||d.cat==='home')});first=0;});});return out;}
const GEMP=[{id:'p1',name:'Handful',n:120,aud:'1.99'},{id:'p2',name:'Small pouch',n:330,aud:'4.99'},{id:'p3',name:'Big pouch',n:650,aud:'9.99'},{id:'p4',name:'Chest',n:1400,aud:'19.99'},{id:'p5',name:'Treasure chest',n:3000,aud:'39.99'},{id:'pw',name:'Welcome pack',n:350,aud:'4.99',note:'A welcome price for new players'}];
GAR.data={RIDES,CARSL,INT,BOATSL,SETS,GEMP};
// ---------- state ----------
const G0=()=>S.garage||(S.garage={look:'bike',int:'int_wood',own:{}});
// ---------- gems (round 2, Paul 13 Dec 2026 'ทำระบบจ่ายเพชรจริงต่อเลย'): Stripe Payment Links + the gem balance on the server ----------
// supabase/qc_gems.sql (qc_accounts.gems, qc_gem_items prices, qc_gem_spend, qc_gem_credit) + Edge Function supabase/functions/qc-stripe-webhook.
// A pack opens its Payment Link with ?client_reference_id=<Supabase user id>; the webhook credits the gems; the game polls qc_me.
// Owned gem items live in qc_accounts.owned (server), never in localStorage. Only items Kip can use in the world are for sale:
// rides (ride_<id>) and decor sets (set_<id>); cars, boats and van bedrooms stay 'coming soon' until they work in the world.
const GEM_LINKS={p1:'https://buy.stripe.com/28E5kD8JC8EKfSl2ZIcwg02',p2:'https://buy.stripe.com/4gM4gze3W1cidKdfMucwg03',p3:'https://buy.stripe.com/bJe5kDf807AGbC543Mcwg04',p4:'https://buy.stripe.com/28E8wP7Fy08e9tXeIqcwg05',p5:'https://buy.stripe.com/6oU7sL6Bu08e49DgQycwg06',pw:'https://buy.stripe.com/8x24gz2le3kqbC58k2cwg07'};/* Stripe Payment Link URLs (https://buy.stripe.com/...), filled in once Paul makes them */
const ME=()=>{try{return AUTH.me||null;}catch(e){return null;}},SIGNED=()=>{try{return !!(AUTH.s&&AUTH.user&&AUTH.user.id);}catch(e){return false;}};
const gemBal=()=>{const m=ME();return m&&m.gems||0;},srvOwn=k=>{const m=ME();return !!(m&&m.owned&&m.owned[k]);};
const gKey=(tab,id)=>tab==='ride'?'ride_'+id:tab==='car'?'car_'+id:tab==='boat'?'boat_'+id:tab==='deco'?'set_'+(id==='pk_thai'?'thai':id):null;
/* Hand-painted skins (Paul, 14 Dec 2026): five colours, 120 gems each, for vehicles, cars and boats. One purchase (server item skin_<name>) unlocks that colour on every one of them.
   The 14 plain colours stay free. A paid colour shows in the world only while the server says it is owned. */
/* Paul, 14 Dec 2026 09:33: 'สีให้ฟรี เพราะจ่าย gem ซื้อพาหนะแล้ว' -> the five hand-painted colours are free too: they join the free colour dots and nothing is sold as a skin */
if(GL)GL.SKINS.forEach(([k,c,n])=>{if(!VCOL.some(v=>v[1].toLowerCase()===c.toLowerCase()))VCOL.unshift([n,c]);});
const PSKIN=[].map(([k,c,n])=>({k,c,n,gem:120})),pskinBy=c=>PSKIN.find(p=>p.c.toLowerCase()===String(c||'').toLowerCase());
const skinOf=it=>{const c=(G0().skin||{})[it.id],p=c&&String(c).toLowerCase()!==String(it.col||'').toLowerCase()&&pskinBy(c);return c&&(!p||srvOwn('skin_'+p.k))?c:it.col;};
const allIt=id=>RIDES.concat(CARSL,BOATSL).find(r=>r.id===id);GAR.skinFor=id=>{const it=allIt(id);return it?skinOf(it):null;};
const signIn=why=>{toast(why||'Sign in with Google first: your gems are kept on your account.',3);setTimeout(()=>{try{close();openAcct();}catch(e){}},400);};
async function refreshMe(){try{if(SIGNED())await authRefreshMe();}catch(e){}syncOwned();if(GAR.open)drawAll();}
/* gem decor sets follow the server (qc_me owned) only: a set the account does not own is taken back out of the local save */
function syncOwned(){try{S.cafePacks=S.cafePacks||{};['dx','ds','dw','thai'].concat(HOUSESETS.map(h=>h.id)).forEach(k=>{if(srvOwn('set_'+k))S.cafePacks[k]=1;else delete S.cafePacks[k];});}catch(e){}}
setInterval(syncOwned,3000);
let pollT=0;function poll(before){clearInterval(pollT);let n=0;pollT=setInterval(async()=>{n++;await refreshMe();if(gemBal()>before){clearInterval(pollT);toast('💎 '+(gemBal()-before).toLocaleString()+' gems added. Thank you!',3.2);}else if(n>45)clearInterval(pollT);},4000);}
async function spend(tab,it){const k=it.key||gKey(tab,it.id);if(!k)return;if(!SIGNED()){signIn();return;}
  if(gemBal()<it.gem){toast('Not enough gems yet: '+it.name+' costs '+it.gem+'.',2.6);GAR.tab='gem';sel=GEMP[2];drawAll();stage();return;}
  try{const j=await acRpc('qc_gem_spend',{p_item:k});
    if(j&&j.ok){AUTH.me=AUTH.me||{};AUTH.me.gems=j.gems;AUTH.me.owned=j.owned;syncOwned();if(tab==='ride'){G0().look=it.id;GAR.trial=null;}else if(tab==='skin'&&sel){const g=G0();(g.skin||(g.skin={}))[sel.id]=it.c;GAR.pv=null;rideReset();}try{save();}catch(e){}toast((j.already?'Already yours: ':'Bought ')+it.name+(tab==='deco'?'. Place it from the Café Builder.':tab==='boat'?'. Take it out at the Main Jetty: talk to Gus.':tab==='car'?'. It’s parked at Fremantle Station: drive it to Serpentine Falls from there.':'!'),3.5);if(tab==='car'&&j.ok&&!j.already){S.camper=S.camper||{at:'fre'};S.camper.rig=it.id;try{save();}catch(er){}}}
    else toast(j&&j.reason==='gems'?'Not enough gems.':j&&j.reason==='signin'?'Please sign in again.':'Could not buy that right now.',2.6);}
  catch(e){toast('The shop could not be reached. Try again soon.',2.6);}drawAll();if(tab==='skin')stage();}
function buyPack(it){const url=GEM_LINKS[it.id];if(!url)return;if(!SIGNED()){signIn('Sign in with Google first so the gems land on your account.');return;}
  const u=AUTH.user,q='client_reference_id='+encodeURIComponent(u.id)+(u.email?'&prefilled_email='+encodeURIComponent(u.email):'');
  let w=null;try{w=window.open(url+(url.includes('?')?'&':'?')+q,'_blank');if(w)w.opener=null;}catch(e){}if(!w)location.href=url+(url.includes('?')?'&':'?')+q;
  toast('Finish paying in the new tab. Your gems arrive here a few seconds after.',3.4);poll(gemBal());}
addEventListener('focus',()=>{if(GAR.open)refreshMe();});
const boatReset=()=>{try{if(BOAT.kind&&BOATS.gem&&BOATS.gem[BOAT.kind]&&!BOAT.on)BOATS.use(BOAT.kind);}catch(er){}};
const ownsRide=id=>id==='bike'?!!S.ownBike:id==='ebike'?S.ownBike==='ebike':srvOwn('ride_'+id);/* gem rides: the server's word only, never the local save */
const rideReset=()=>{try{const e=CRIT3.list.find(x=>x.src===player.bikeMesh);if(e)e.__gar=null;}catch(er){}};
// ---------- prices and packs that change while the shop is on (Paul's decisions, 13 Dec 2026) ----------
try{if(typeof DEALER_STOCK!=='undefined')DEALER_STOCK.forEach(r=>{if(r[0]==='camper')r[1]=5000;});}catch(e){}
try{if(typeof PACKS!=='undefined'&&PACKS.supporter){PACKS.supporter.coins=0;PACKS.supporter.gems=330;PACKS.supporter.desc='Gold supporter apron, a captain’s cap, 330 gems and a ★ next to your name on the world ranking. Thank you!';}}catch(e){}
// ---------- the new decor sets in the Deco Kit (pack pieces; placed with ?decopack until checkout exists) ----------
const DSCALE=1.46;/* models were built beside a 1.3-tall Kip; the game's Kip and the Deco Kit stand ~1.9 */
try{if(typeof DECOKIT!=='undefined'){const IC={dx:'🎄',ds:'🏖️',dw:'🌼',hs_riviera:'🏡',hs_cottage:'🏡',hs_queenslander:'🏡',hs_townhouse:'🏡'};
  SETS.concat(HOUSES_ON?[]:HOUSESETS).forEach(s=>{if(!s.parts)return;DECOKIT.PACKS[s.id]={n:s.name,ic:IC[s.id],price:'💎 '+s.gem,desc:s.parts.map(p=>p[1]).join(', ')+'.',items:s.parts.map(p=>'g_'+p[0])};
    s.parts.forEach(([pid,n,m])=>{const K2=DECOKIT.KINDS['g_'+pid]={n,ic:IC[s.id],p:0,def:GL&&GL.col(pid)||'#ffffff',cat:pid==='ds1'?'seats':pid==='ds2'?'shade':'decor',src:'pack',pack:s.id};if(s.house){K2.cat='home';K2.room=1;K2.fun=m&&m.fun;if(m&&m.col)K2.col=m.col;}});});
  const CAMPG={campfire:'camp_fire',campchair:'camp_chair',bbqshelter:'camp_bbq',camploo:'camp_loo'};
  const _cr=DECOKIT.create;DECOKIT.create=function(o){const K=_cr(o),_b=K.build;K.build=function(k,c,x){
      if(CAMPG[k]){/* camp gear: the Blender model with real materials replaces the code-built stand-in once it has loaded (tools/blender/camp-sets.py) */
        const q=_b.call(this,k,c,x);load(CAMPG[k]).then(g=>{const m=g.clone(true);m.traverse(o=>{const mn=o.userData&&o.userData.mn;const tc=c||(DECOKIT.KINDS[k]&&DECOKIT.KINDS[k].def);if(o.isMesh&&mn&&/T$/.test(mn)&&tc){o.material=o.material.clone();o.material.color=new THREE.Color(tc).multiplyScalar(HLIT);}});
          while(q.children.length)q.remove(q.children[0]);q.add(m);}).catch(e=>console.warn('camp model',e));return q;}if(/^g_/.test(k)){const q=new THREE.Group(),hold=new THREE.Group();hold.scale.setScalar(DSCALE);q.add(hold);
      inst(k.slice(2),GL&&GL.has(k.slice(2))?c:undefined).then(m=>hold.add(m)).catch(e=>console.warn('garage deco',e));return q;}return _b.call(this,k,c,x);};return K;};}}catch(e){console.warn('garage decokit',e);}
// ---------- Kip's ride on Rottnest: swap the bike under the toon Kip (part 188-critters kipBike) ----------
const CARS_S=1.2;/* a car a little over twice Kip's length */const SEAT={conv:[-.1,.62],bike:[-.22,.91],ebike:[-.22,.91],cruiser:[-.22,.9],scooter:[-.07,.23],cargo:[-.47,.91],tandem:[.18,.91],quad:[-.2,.79],bigbike:[-.36,1.08],chopper:[-.3,.9]},BS=.8,OFFISLE={quad:1,bigbike:1,chopper:1};
/* cars you drive (Paul, 14 Dec 2026: 'รถใน garage ควรทำปุ่มให้เลือกใช้รถคันนี้ แล้วเวลาเรากด v ในเกมก็จะได้รถคันนี้มาใช้' + 'ให้ขับรถได้นอก Rottnest อย่างเดียว'):
   G0().car = the car picked with 'Drive this one'; V gives it on every outdoor map off Rottnest (towns, edge maps, camp), the bike look on Rottnest,
   the farm, station maps, the train and indoor halls. Quad and motorbikes follow the same map rule. */
/* live 14 Dec 2026 ('ขึ้นเกมได้: drive') */const DRIVE_LIVE=true,DRIVEON=DRIVE_LIVE||/[?&#]drive\b/.test(location.search+location.hash);/* Look Lab ?drive until Paul says go */GAR.driveOn=DRIVEON;
const NODRIVE=/^(island|farm|qshed|r2|fmkt|airarr)/;
const driveZone=()=>{try{const z=typeof zoneOf==='function'&&typeof player!=='undefined'?zoneOf(player.x):'';return !!z&&!NODRIVE.test(z);}catch(e){return false;}};GAR.driveZone=driveZone;
const ownsCarAny=id=>id==='van'?GAR.ownsVan():srvOwn('car_'+id);GAR.ownsCarAny=id=>ownsCarAny(id);
const isCar=id=>CARSL.some(c=>c.id===id);
function rideLook(){const dz=driveZone(),c=G0().car;if(DRIVEON&&dz&&c&&!GAR.trial&&ownsCarAny(c))return c;let id=GAR.trial||G0().look||'bike';if(OFFISLE[id]&&!dz)id='bike';if(id!==GAR.trial&&!ownsRide(id))id='bike';return id;}
GAR.rideLook=()=>rideLook();
/* the basket bike and the e-scooter ride at 2.3 times walking speed once owned (part 065 asks; a test ride keeps bike speed) */
window.__vehSp=()=>{try{if(!player.bike)return 0;if(player.veh)return 5.1;return isCar(rideLook())?window.__rideSpeed():0;}catch(e){return 0;}};/* vehicles: 1.5 x Kip's walk (Paul, 15 Dec 2026) */
window.__rideSpeed=()=>{try{const id=rideLook(),r=RIDES.find(x=>x.id===id);if(isCar(id)){let f=1;try{const R=window.__ROADTRIP;if(R&&R.speed&&R.ids&&R.ids.includes(zoneOf(player.x)))f=R.speed(player.x,player.z);}catch(e){}return 3.4*1.5*f;}/* road trip maps: the same road/sand factors as the hire car *//* cars: 1.5 times the island bike (Paul, 14 Dec 2026) */return r&&r.fast&&ownsRide(id)?3.4*2.3:0;}catch(e){return 0;}};
function applyRide(){if(typeof CRIT3==='undefined'||typeof player==='undefined'||!player.bikeMesh)return;const e=CRIT3.list.find(x=>x.src===player.bikeMesh);if(!e)return;
  const id=rideLook(),gk=id+'|'+(id==='van'&&GAR.paintNow&&GAR.paintNow()?GAR.paintNow().id:'')+'|'+(isCar(id)?skinOf(CARSL.find(r=>r.id===id)):'');if(e.__gar===gk)return;e.__gar=gk;const M=e.model;
  if(!e.__kip){M.children.forEach(c=>{if(c.type==='Group'&&Math.abs(c.rotation.x-.18)<1e-3)e.__kip=c;});if(e.__kip){e.__ky=e.__kip.position.y;e.__kz=e.__kip.position.z;}}
  if(e.__gy==null){try{M.updateMatrixWorld(true);const b=new THREE.Box3();M.children.forEach(c=>{if(c!==e.__kip&&c.name!=='__garBike')b.expandByObject(c);});const sy=M.matrixWorld.elements[5]||1;e.__gy=isFinite(b.min.y)?(b.min.y-M.matrixWorld.elements[13])/sy:0;}catch(er){e.__gy=0;}}
  M.children.forEach(c=>{if(c!==e.__kip&&c.name!=='__garBike')c.visible=false;});
  const old=M.getObjectByName('__garBike');const car=isCar(id),col=skinOf(RIDES.find(r=>r.id===id)||CARSL.find(r=>r.id===id)||{id});
  const mk=()=>{if(id!=='van')return inst(id,col);const P=GAR.paintNow?GAR.paintNow():null,c=P?P.c:col,o2=P&&P.id!=='p_cream'?{w:P.c,r:P.c2||P.c}:undefined;
    return Promise.all([inst('van',c,o2),inst('vanshell',c,o2)]).then(ms=>{const g=new THREE.Group();ms.forEach(x=>g.add(x));return g;});};
  mk().then(m=>{if(e.__gar!==gk)return;if(old)M.remove(old);m.name='__garBike';m.rotation.y=-Math.PI/2;m.scale.setScalar(car?CARS_S:BS);M.add(m);
    let dy=0;try{M.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),sy=M.matrixWorld.elements[5]||1,lo=(b.min.y-M.matrixWorld.elements[13])/sy;dy=(e.__gy||0)-lo;m.position.y+=dy;}catch(er){}GAR.rideDy=dy;
    const k=e.__kip;if(k)k.visible=!car||id==='conv';/* inside a closed car Kip is out of sight; the convertible shows him at the wheel */if(k){const s=SEAT[id]||SEAT.bike;k.position.z=s[0]*BS;k.position.y=e.__ky+(s[1]-.91)*BS+dy;k.rotation.x=id==='scooter'?0:.18;}}).catch(er=>console.warn('garage ride',er));}
/* Kip 2 on the bike (Paul, 14 Dec 2026): the rider under the handlebars is the new Kip too: the old toon rider's pieces are hidden and a seated
   Kip 2 of the same height sits in its place, wearing what the walking Kip wears. */
function rider2(){try{if(typeof ANIME_CHARS==='undefined'||ANIME_CHARS.CAST.kip.look!=='kip2')return;const e=CRIT3.list.find(x=>x.src===player.bikeMesh),k=e&&e.__kip;if(!k)return;
  if(!k.__k2){k.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(k),ws=k.getWorldScale(new THREE.Vector3()),wp=k.getWorldPosition(new THREE.Vector3());if(!isFinite(b.min.y)||b.max.y-b.min.y<.05)return;
    const C=ANIME_CHARS.create(JSON.parse(JSON.stringify(ANIME_CHARS.CAST.kip)),{gammaOut:true}),h=(b.max.y-b.min.y)/ws.y;C.root.scale.setScalar(h/(C.spec.ah||1.25));C.root.position.y=(b.min.y-wp.y)/ws.y;C.root.userData.sit=true;
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});k.children.forEach(c=>{c.visible=false;});k.add(C.root);k.__k2=C;}
  const C=k.__k2;k.children.forEach(c=>{if(c!==C.root&&c.visible)c.visible=false;});if(window.__ANIME&&window.__ANIME.kip2Sync)window.__ANIME.kip2Sync(C);}catch(er){}}
/* Paul, 14 Dec 2026 'จักรยานสั่นตลอด': the seated Kip 2 was updated twice a second with a half-second step, so the pose jumped; now every frame */
{let lt=performance.now();const r2f=()=>{const n=performance.now(),dt=Math.min(.05,(n-lt)/1000);lt=n;try{const e=player&&player.bike&&CRIT3.list.find(x=>x.src===player.bikeMesh),k=e&&e.__kip,C=k&&k.__k2;if(C){C.update(dt,0);C.head.rotation.x-=.3;}}catch(er){}requestAnimationFrame(r2f);};requestAnimationFrame(r2f);}
setInterval(()=>{try{rider2();}catch(er){}try{applyRide();if(GL){const e=CRIT3.list.find(x=>x.src===player.bikeMesh),m=e&&e.model.getObjectByName('__garBike');if(m)GL.tick(m,performance.now()/1000,typeof NIGHT==='number'?NIGHT:0);}}catch(er){}},500);
// ---------- the showroom ----------
const css=document.createElement('style');css.textContent=`
#garOv{position:fixed;inset:0;z-index:60;font:14px/1.35 Kanit,system-ui,sans-serif;color:#4a2f1d;pointer-events:none}
#garOv>*{pointer-events:auto}#garOv .hd{position:absolute;left:12px;top:10px;background:#8a5a35;color:#fff4de;border-radius:14px;padding:6px 14px;font-weight:800;font-size:18px;box-shadow:0 3px 0 #6e4426}
#garOv .hd i{display:block;font-style:normal;font-weight:400;font-size:12px;opacity:.85}
#garOv .bal{position:absolute;right:60px;top:12px;background:#fffaf0;border:2px solid #8a5a35;border-radius:999px;padding:4px 12px;font-weight:800}
#garOv .x{position:absolute;right:10px;top:8px;width:42px;height:42px;border-radius:50%;border:2px solid #8a5a35;background:#fbf3e2;font-size:18px;font-weight:800;cursor:pointer}
#garOv .pan{position:absolute;right:10px;top:62px;bottom:10px;width:min(600px,50vw);background:#fbf3e2;border:4px solid #8a5a35;border-radius:16px;display:flex;flex-direction:column;overflow:hidden}
#garOv .tabs{display:flex;flex-wrap:wrap;gap:4px;padding:8px 8px 0;background:#f1e1c3}
#garOv .tabs button{flex:1 1 auto;white-space:nowrap;border:2px solid #e6d3b3;border-bottom:0;border-radius:10px 10px 0 0;background:#f7ead2;padding:6px 10px;min-height:40px;font:inherit;font-weight:600;cursor:pointer}
#garOv .tabs button.on{background:#fffaf0;border-color:#8a5a35}
#garOv .grid{flex:1;overflow:auto;padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:7px;align-content:start;background:#fffaf0;border-top:2px solid #8a5a35}
#garOv .it{background:#fff;border:2px solid #e6d3b3;border-radius:12px;padding:5px;cursor:pointer;text-align:left;font:inherit;display:flex;flex-direction:column;gap:2px}
#garOv .it.on{border-color:#1aa6a0;box-shadow:0 0 0 3px #1aa6a033}
#garOv .it img{width:100%;aspect-ratio:14/9;object-fit:contain;border-radius:8px;background:radial-gradient(circle at 50% 60%,#fffaf0,#f0dfc0)}
#garOv .it b{font-weight:600;font-size:13px}#garOv .it s{text-decoration:none;font-weight:700;font-size:13px}
#garOv .gcard{border-top:4px solid #8a5a35;background:#f6e6c8;padding:10px;display:grid;gap:6px}
#garOv .gcard h3{margin:0;font-size:17px}#garOv .gcard p{margin:0;font-size:13px;color:#8b6b52}
#garOv .row{display:flex;gap:6px;flex-wrap:wrap}#garOv .row button{flex:1 1 auto;min-height:42px;border-radius:12px;border:0;font:inherit;font-weight:700;cursor:pointer;background:#ef7a4e;color:#fff;box-shadow:0 3px 0 #b9532d}
#garOv .row button.alt{background:#fffaf0;color:#4a2f1d;border:2px solid #8a5a35;box-shadow:none}#garOv .row button:disabled{background:#cdb89a;box-shadow:none;cursor:default}
#garOv .grid h5{grid-column:1/-1;margin:6px 2px 0;font-size:14px;color:#8a5a35}#garOv .it .ic{display:grid;place-items:center;width:100%;aspect-ratio:14/9;font-size:44px;border-radius:8px;background:radial-gradient(circle at 50% 60%,#fffaf0,#f0dfc0)}
#garOv .chips.sw button{width:26px;height:26px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0003}#garOv .chips.sw button.on{box-shadow:0 0 0 3px #1aa6a0}
#garOv .chips{display:flex;gap:5px;flex-wrap:wrap}#garOv .chips button{border:2px solid #e6d3b3;background:#fff;border-radius:10px;padding:4px 8px;font:inherit;font-size:12px;cursor:pointer}#garOv .chips button.on{border-color:#1aa6a0}
#garOv .lab{position:absolute;left:12px;bottom:10px;background:#2b1b12;color:#fbe7c4;border-radius:8px;padding:3px 8px;font-size:12px}
body.garOn>*:not(#garOv){visibility:hidden!important}body.garOn .garCv{visibility:visible!important;cursor:grab}
@media (max-aspect-ratio:1/1){#garOv .pan{left:8px;right:8px;width:auto;top:auto;height:52vh}}
`;
document.head.appendChild(css);
const ov=document.createElement('div');ov.id='garOv';ov.hidden=true;
ov.innerHTML='<div class="hd">Kip’s Garage & Shop<i>Vehicles · boats · decor · gems</i></div><div class="bal"></div><button class="x" title="Close">✕</button>'+
 '<div class="pan"><div class="tabs"></div><div class="grid"></div><div class="gcard"></div></div>';
document.body.appendChild(ov);const Q=s=>ov.querySelector(s);
const GEMI='💎',COINI='🪙';
/* Rides and Cars are one Vehicles tab; Decor = gem sets, then the Deco Shop pieces (Paul, 14 Dec 2026) */
const TABS=[['veh','🚲 Vehicles'],['boat','⛵ Boats'],['deco','🪴 Decor'],['gem','💎 Gems']];
const VEH=RIDES.concat(CARSL);RIDES[0].head='🚲 Bikes & rides';CARSL[0].head='🚐 Cars';SETS[0].head='💎 Decor sets';
let DKI=null;const LIST=()=>{const t=GAR.tab==='ride'||GAR.tab==='car'?'veh':GAR.tab;if(t==='deco'){if(!DKI)DKI=decoItems();return SETS.concat(DKI);}return{veh:VEH,boat:BOATSL,gem:GEMP}[t];};
const KD=it=>it&&(it.kind||(GAR.tab==='boat'?'boat':GAR.tab==='gem'?'gem':'set'));
const invN=k=>(S.cafeInv&&S.cafeInv[k])||0;
let sel=null,inside=false;
const price=it=>it.free?'Free':it.coin?COINI+' '+it.coin.toLocaleString():it.gem?GEMI+' '+it.gem:it.aud?'A$'+it.aud:'';
function drawTabs(){const cur=GAR.tab==='ride'||GAR.tab==='car'?'veh':GAR.tab;Q('.tabs').innerHTML=TABS.map(([k,n])=>'<button data-t="'+k+'" class="'+(cur===k?'on':'')+'">'+n+'</button>').join('');}
function drawGrid(){Q('.grid').innerHTML=LIST().map(it=>{const k=KD(it),own=k==='ride'?ownsRide(it.id):k==='car'&&it.camper?GAR.ownsCar(it.id):k==='set'?srvOwn(gKey('deco',it.id)):false,n=k==='dk'?invN(it.k):0;
  return (it.head?'<h5>'+it.head+'</h5>':'')+'<button class="it'+(sel===it?' on':'')+'" data-id="'+it.id+'">'+(k==='dk'?'<img src="'+BASE+'thumbs/dk/'+it.k+'.webp" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=ic>'+it.ic+'</span>\'">':'<img src="'+BASE+'thumbs/'+it.id+'.webp" alt="">')+'<b>'+it.name+'</b><s>'+(own?'✓ Yours':price(it))+(n?' · 📦 '+n:'')+'</s></button>';}).join('');}
function drawCard(){const it=sel;const C=Q('.gcard');if(!it){C.innerHTML='<p>Pick something to see it on the stand. Drag to turn it.</p>';return;}
  let h='<h3>'+it.name+'</h3><p>'+(it.d||it.note||'')+'</p>';const B=[];
  const KK=KD(it);
  if(KK==='ride'){const own=ownsRide(it.id),cur=(G0().look||'bike')===it.id;
    if(it.free&&!S.ownBike)B.push('<button data-a="free">Get your free island bike</button>');
    else if(it.coin&&!own)B.push('<button data-a="buy"'+((S.coins||0)<it.coin?' disabled':'')+'>Buy · '+COINI+' '+it.coin+'</button>');
    if(own)B.push('<button data-a="use" class="alt"'+(cur?' disabled':'')+'>'+(cur?'Riding this one':'Ride this one')+'</button>');
    if(it.gem&&!own){B.push('<button data-a="try" class="alt">'+(GAR.trial===it.id?'Stop the test ride':'Test ride today')+'</button>');B.push('<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');}}
  else if(KK==='car'&&it.id==='van'){if(VPON){const P=paintOf();h+='<p style="margin:6px 0 2px;font-weight:600">🎨 Paint · free</p><div class="chips">'+PAINT.map(p=>'<button data-paint="'+p.id+'" class="'+(P.id===p.id?'on':'')+'"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-2px;margin-right:4px;background:'+(p.c2?'linear-gradient(180deg,'+p.c2+' 50%,'+p.c+' 50%)':p.c)+';border:1px solid #0002"></i>'+p.name+'</button>').join('')+'</div>';
      if(!paintOwn(P))B.push(P.coin?'<button data-a="pbuy"'+((S.coins||0)<P.coin?' disabled':'')+'>Paint it · '+COINI+' '+P.coin+'</button>':'<button disabled>'+GEMI+' '+P.gem+' · gems coming soon</button>');}
    h+='<p style="margin:6px 0 2px;font-weight:600">🛏 Bedroom</p><div class="chips">'+INT.map(i=>'<button data-int="'+i.id+'" class="'+(G0().int===i.id?'on':'')+'">'+i.name+' · '+(i.free?'free':GEMI+' '+i.gem)+'</button>').join('')+'</div>';
    B.push('<button data-a="inside" class="alt">'+(inside?'Close the van':'Look inside')+'</button>');const ii=INT.find(i=>i.id===G0().int);if(ii&&ii.gem)B.push('<button disabled>'+GEMI+' '+ii.gem+' · gems coming soon</button>');else if(GAR.ownsVan())B.push('<button disabled>✓ Yours · parked at Fremantle Station</button>');else B.push('<button data-a="buy"'+((S.coins||0)<it.coin?' disabled':'')+'>Buy · '+COINI+' '+it.coin.toLocaleString()+'</button>');}
  else if(KK==='dk'){const n=invN(it.k);h='<h3>'+it.ic+' '+it.name+'</h3><p>'+(it.room?'Furniture for the room inside your Quokka Shed at the farm.':'For the Café Builder: bought pieces go into storage and are placed free from the 📦 Stored tab.')+(n?' You have '+n+' in storage.':'')+'</p>';B.push('<button data-a="dkbuy"'+((S.coins||0)<it.coin?' disabled':'')+'>Buy · '+COINI+' '+it.coin+'</button>');}
  else if(KK==='set'&&it.house){const own=srvOwn(gKey('deco',it.id)),cur=GAR.houseNow&&GAR.houseNow()===it.id,pv=GAR.housePv===it.id;
    h='<h3>🏡 '+it.name+'</h3><p>'+it.d+'</p><p><b>Furniture:</b> '+it.parts.map(p=>p[1]).join(' · ')+'</p><p>The house replaces the outside of Kip’s Home by the café and the Quokka Shed at the farm (same room inside). The furniture goes into the room’s decorator.</p>';
    if(own)B.push('<button data-a="house">'+(cur?'✓ Kip lives here · back to the Quokka Shed':'Make it Kip’s home')+'</button>');else{B.push('<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');B.push('<button data-a="hpv" class="alt">'+(pv?'Stop the preview':'👀 Preview on Kip’s home')+'</button>');}}
  else if(KK==='set'){h='<h3>'+it.name+' set</h3><p>'+(it.parts?it.parts.map(p=>p[1]).join(' · '):(it.dk||[]).map(k=>DECOKIT.KINDS[k]&&DECOKIT.KINDS[k].n).join(' · '))+'</p>'+(it.note?'<p>'+it.note+'</p>':'');B.push(srvOwn(gKey('deco',it.id))?'<button disabled>✓ Yours · place it from the Café Builder</button>':'<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');}
  else if(KK==='gem'){h='<h3>'+it.name+' · '+it.n.toLocaleString()+' gems</h3><p>'+(it.note||'Gems buy looks only: rides, boats, cars, decor sets and outfits. Never coins or upgrades.')+'</p>';B.push(GEM_LINKS[it.id]?'<button data-a="pack">Buy · A$'+it.aud+'</button>':'<button disabled>A$'+it.aud+' · checkout coming soon</button>');if(typeof isGM==='function'&&isGM()&&SIGNED())B.push('<button data-a="gmgem" class="alt">🛠 GM: add '+it.n.toLocaleString()+' gems (free)</button>');if(!SIGNED())h+='<p>Sign in with Google (Menu → Account) to buy gems.</p>';}
  /* camper ute and ute + camper trailer (Paul, 14 Dec 2026: 'camper van, camper ute และ camper trailer สามารถนอนในรถได้เพื่อฟื้น stamina'): bought with gems, driven like Kip's camper van (part 188-camper) */
  else if(KK==='car'&&it.camper){if(GAR.ownsCar(it.id)){const cur=window.__CAMPER&&__CAMPER.rig&&__CAMPER.rig()===it.id;B.push('<button disabled>✓ Yours · parked at Fremantle Station</button>');B.push('<button data-a="rig" class="alt"'+(cur?' disabled':'')+'>'+(cur?'Your camper for the trip':'Take this one camping')+'</button>');}else B.push('<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');}
  else if(KK==='boat'&&it.live&&GL)B.push(srvOwn(gKey('boat',it.id))?'<button disabled>✓ Yours · take it out at the Main Jetty (talk to Gus)</button>':'<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');
  else if(KK==='car'&&DRIVEON){if(ownsCarAny(it.id))B.push('<button disabled>✓ Yours</button>');else B.push('<button data-a="gbuy">Buy · '+GEMI+' '+it.gem+'</button>');}
  else B.push('<button disabled>'+price(it)+' · look only for now</button>');
  if(DRIVEON&&KK==='car'&&ownsCarAny(it.id)){const cur=G0().car===it.id;B.push('<button data-a="drive" class="alt">'+(cur?'Back to the bike off Rottnest':'Drive this one')+'</button>');h+='<p>'+(cur?'🚗 Press V (or Ride) to drive it on every map off Rottnest. On Rottnest Kip rides his bike: the island has no private cars.':'Pick it and press V (or Ride) to drive it off Rottnest. Rottnest stays bikes only.')+'</p>';}
  if((KK==='ride'||KK==='car'||(KK==='boat'&&GL&&GL.has(it.id)))&&!(KK==='car'&&it.id==='van'&&VPON)){const pv=GAR.pv&&GAR.pv.id===it.id?GAR.pv.c:null,cur=pv||skinOf(it);h+='<p style="margin:6px 0 2px;font-weight:600">🎨 Colour · free</p><div class="chips sw">'+[['Factory',it.col]].concat(VCOL).map(([n,c])=>'<button data-col="'+c+'" title="'+n+'" class="'+(cur===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>';
    const PS=PSKIN.filter(p=>p.c.toLowerCase()!==String(it.col).toLowerCase());if(PS.length&&(GL&&GL.has(it.id)||KK!=='boat')){h+='<p style="margin:6px 0 2px;font-weight:600">🖌️ Hand-painted skins · '+GEMI+' 120 each · one skin fits every vehicle and boat</p><div class="chips">'+PS.map(p=>'<button data-pskin="'+p.k+'" class="'+(cur.toLowerCase()===p.c.toLowerCase()?'on':'')+'"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-2px;margin-right:4px;background:'+p.c+';border:1px solid #0002"></i>'+p.n+(srvOwn('skin_'+p.k)?' ✓':'')+'</button>').join('')+'</div>';
      const pp=pv&&pskinBy(pv);if(pp&&!srvOwn('skin_'+pp.k))B.push('<button data-a="skbuy">Buy the '+pp.n+' skin · '+GEMI+' 120</button>');}}
  C.innerHTML=h+'<div class="row">'+B.join('')+'</div>';}
function drawBal(){Q('.bal').textContent=COINI+' '+(S.coins||0).toLocaleString()+'   '+GEMI+' '+gemBal().toLocaleString();}
function drawAll(){drawTabs();drawGrid();drawCard();drawBal();}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('x')){close();return;}
  if(b.dataset.t){GAR.tab=b.dataset.t;sel=LIST()[0];inside=false;drawAll();stage();return;}
  if(b.dataset.col&&sel){GAR.pv=null;const g=G0();(g.skin||(g.skin={}))[sel.id]=b.dataset.col;rideReset();boatReset();try{save();}catch(er){}drawCard();stage();return;}
  if(b.dataset.pskin&&sel){const p=PSKIN.find(x=>x.k===b.dataset.pskin);if(!p)return;if(srvOwn('skin_'+p.k)){GAR.pv=null;const g=G0();(g.skin||(g.skin={}))[sel.id]=p.c;rideReset();boatReset();try{save();}catch(er){}}else GAR.pv={id:sel.id,c:p.c};/* not owned: a look on the stand only */drawCard();stage();return;}
  if(b.dataset.id){GAR.pv=null;sel=LIST().find(i=>i.id===b.dataset.id);inside=false;drawGrid();drawCard();stage();return;}
  if(b.dataset.int){G0().int=b.dataset.int;inside=true;drawCard();stage();return;}
  if(b.dataset.a==='drive'&&sel){const g=G0();g.car=g.car===sel.id?null:sel.id;try{save();}catch(e){}toast(g.car?'🚗 Press V off Rottnest to drive the '+sel.name+'.':'🚲 Kip rides his bike everywhere again.',2.6);drawCard();return;}
  if(b.dataset.paint){G0().paint=b.dataset.paint;try{save();}catch(e){}inside=false;drawCard();stage();return;}
  if(b.dataset.a==='pbuy'){const P=paintOf();if(P.coin&&(S.coins||0)>=P.coin&&!paintOwn(P)){S.coins-=P.coin;const g=G0();(g.paints||(g.paints={}))[P.id]=1;toast('Your van is now '+P.name+'!',2.4);try{save();}catch(e){}}drawCard();return;}
  const a=b.dataset.a;if(!a||!sel)return;
  if(a==='free'){S.ownBike='cruiser';G0().look='bike';toast('Your island bike is ready. Press B or the ride button to hop on.',3);}
  if(a==='buy'&&sel.coin&&(S.coins||0)>=sel.coin){S.coins-=sel.coin;if(sel.id==='ebike'){S.ownBike='ebike';G0().look='ebike';}if(sel.id==='van'){if(GAR.ownsVan()){S.coins+=sel.coin;return;}G0().van=1;S.cars=S.cars||{retro:1};S.cars.camper=1;S.camper=S.camper||{at:'fre'};}
    toast(sel.id==='van'?'Bought the '+sel.name+'! It’s parked at Fremantle Station: drive it to Serpentine Falls from there.':'Bought the '+sel.name+'!',sel.id==='van'?4.5:2.4);}
  if(a==='use'){G0().look=sel.id;GAR.trial=null;}
  if(a==='try'){GAR.trial=GAR.trial===sel.id?null:sel.id;if(GAR.trial&&!S.ownBike)toast('Test ride: get the free island bike first to hop on.',3);}
  if(a==='inside')inside=!inside;
  if(a==='skbuy'){const p=GAR.pv&&pskinBy(GAR.pv.c);if(p)spend('skin',{key:'skin_'+p.k,gem:p.gem,name:'the '+p.n+' skin',c:p.c});return;}
  if(a==='rig'&&sel){S.camper=S.camper||{at:'fre'};S.camper.rig=sel.id;try{save();}catch(er){}toast('🚐 You’ll take the '+sel.name+' camping.',2.4);drawAll();return;}
  if(a==='house'&&sel){const g=G0();g.house=g.house===sel.id?null:sel.id;GAR.housePv=null;try{save();}catch(e){}try{GAR.onHouse&&GAR.onHouse();}catch(e){}toast(g.house?'🏡 Kip’s home is now a '+sel.name+'.':'🏠 Back to the Quokka Shed.',2.4);drawCard();return;}
  if(a==='hpv'&&sel){GAR.housePv=GAR.housePv===sel.id?null:sel.id;try{GAR.onHouse&&GAR.onHouse();}catch(e){}toast(GAR.housePv?'👀 Preview on (this visit only): close the shop to look.':'Preview off',2.4);drawCard();return;}
  if(a==='gbuy'){spend(KD(sel)==='set'?'deco':KD(sel),sel);return;}
  if(a==='dkbuy'){if((S.coins||0)>=sel.coin){S.coins-=sel.coin;S.cafeOwn=S.cafeOwn||{};S.cafeOwn[sel.k]=1;S.cafeInv=S.cafeInv||{};S.cafeInv[sel.k]=invN(sel.k)+1;toast('📦 '+sel.name+' is in storage'+(sel.room?' · place it in the Quokka Shed':' · place it from the Café Builder'),2.4);}try{save();}catch(er){}drawAll();return;}
  if(a==='pack'){buyPack(sel);return;}
  if(a==='gmgem'){(async()=>{try{const j=await acRpc('qc_gm_add_gems',{p_gems:sel.n});if(j&&j.ok){AUTH.me=AUTH.me||{};AUTH.me.gems=j.gems;toast('GM: +'+sel.n.toLocaleString()+' gems',2.4);if(GAR.open)refreshMe();}else toast('GM gems failed: '+((j&&j.reason)||'run supabase/qc_gm_gems.sql first'),3.2);}catch(e){toast('GM gems failed (run supabase/qc_gm_gems.sql)',3.2);}})();return;}
  try{save();}catch(er){}drawAll();stage();});
// ---------- the 3D stand ----------
let SC=null,CAM=null,STAND=null,ITEM=null,KIP=null,yaw=-.6,raf=0,lastT=0,drag=null,fit=4,fitY=1,bgK='';
const BG={ride:'shop-jetty',car:'shop-station',boat:'shop-beach',set:'shop-jetty',dk:'shop-jetty',gem:'shop-beach'};
function build(){SC=new THREE.Scene();CAM=new THREE.PerspectiveCamera(28,1,.1,120);
  SC.add(new THREE.HemisphereLight(0xfff4e0,0x8a6a4a,.75));const d=new THREE.DirectionalLight(0xfff0d8,.95);d.position.set(2.5,6,4);SC.add(d);const r=new THREE.DirectionalLight(0xbfe6ff,.3);r.position.set(-3,2.5,-3);SC.add(r);
  STAND=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.38,.16,64),TM('#c99a66'));t.position.y=-.08;const rim=new THREE.Mesh(new THREE.CylinderGeometry(2.42,2.5,.14,64),TM('#8a5a35'));rim.position.y=-.2;STAND.add(t,rim);SC.add(STAND);}
function setBg(k){if(bgK===k)return;bgK=k;const c=document.createElement('canvas');c.width=960;c.height=1200;const g=c.getContext('2d');g.fillStyle='#f2dcb8';g.fillRect(0,0,960,1200);const tex=new THREE.CanvasTexture(c);SC.background=tex;
  const img=new Image();img.onload=()=>{const r=Math.max(960/img.width,1200/img.height);g.drawImage(img,(960-img.width*r)/2,(1200-img.height*r)/2,img.width*r,img.height*r);const gr=g.createLinearGradient(0,600,0,1200);gr.addColorStop(0,'rgba(255,248,235,0)');gr.addColorStop(1,'rgba(255,248,235,.45)');g.fillStyle=gr;g.fillRect(0,0,960,1200);tex.needsUpdate=true;};img.src='art/scenes/'+k+'.webp';}
function kipModel(){if(KIP||typeof ANIME_CHARS==='undefined')return KIP;try{KIP=ANIME_CHARS.create(JSON.parse(JSON.stringify(ANIME_CHARS.CAST.kip)),{gammaOut:true});const k=1.9/(KIP.spec.ah||1.25);KIP.root.scale.setScalar(k);}catch(e){KIP=null;}return KIP;}
let stageN=0;
async function stage(){if(!SC)return;const n=++stageN;setBg(BG[KD(sel)]||'shop-jetty');if(ITEM){STAND.remove(ITEM);}ITEM=new THREE.Group();STAND.add(ITEM);const it=sel;if(!it)return;const add=m=>{if(n===stageN)ITEM.add(m);return m;};
  try{const K=kipModel();
    const KK=KD(it),SK=GAR.pv&&GAR.pv.id===it.id?GAR.pv.c:skinOf(it);
    if(KK==='ride'){const m=add(await inst(it.id,SK));m.scale.setScalar(DSCALE);if(K){K.root.position.set(.2,0,1.25);K.root.rotation.y=-.3;add(K.root);}}
    else if(KK==='car'){const ids=it.id==='van'?[it.id].concat(inside?[]:['vanshell'],[G0().int]):[it.id];for(const id of ids){const P=(VPON&&it.id==='van'&&(id==='van'||id==='vanshell'))?paintOf():null;const m=add(await inst(id,P?P.c:SK,P&&P.id!=='p_cream'?{w:P.c,r:P.c2||P.c}:null));m.scale.setScalar(DSCALE);}if(K){K.root.position.set(.4,0,1.75);K.root.rotation.y=-.3;add(K.root);}}
    else if(KK==='boat'){const w=new THREE.Mesh(new THREE.CircleGeometry(2.25,64),new THREE.MeshBasicMaterial({color:0x4fc3c8,transparent:true,opacity:.8}));w.rotation.x=-Math.PI/2;w.position.y=.42;add(w);const gl=GL&&GL.has(it.id),m=add(await inst(it.id,gl?SK:it.col));m.scale.setScalar(DSCALE);if(gl)m.position.y=.42-GL.wl(it.id)*DSCALE;else{/* Blender boats (row, kayak, glass): keel a little under the water disc, not the model's centre (Paul, 14 Dec 2026: 'เรือจมน้ำ') */m.position.y=0;m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m),hh=bb.max.y-bb.min.y;m.position.y=.42-bb.min.y-Math.min(.2,hh*.22);}}
    else if(KK==='dk'&&typeof DECOKIT!=='undefined'){const DK=DECOKIT.create({gammaOut:true}),g=DK.build(it.k);if(g){g.scale.multiplyScalar(1.15);add(g);}if(K){K.root.position.set(1.1,0,.9);K.root.rotation.y=-.5;add(K.root);}}
    else if(KK==='set'&&it.house){const hm=add(await inst(it.id));hm.position.set(0,0,-1.6);const n2=it.parts.length;
      for(let i=0;i<n2;i++){const pid=it.parts[i][0],m=add(await inst(pid));m.scale.setScalar(DSCALE);m.position.set((i-(n2-1)/2)*1.55,0,1.9);m.rotation.y=(i-(n2-1)/2)*-.18;}
      if(K){K.root.position.set(1.0,0,.4);K.root.rotation.y=-.3;add(K.root);}}
    else if(KK==='set'){const P=[[-1.2,-.6,.7],[1.2,-.6,-.7],[-1,.8,1.2],[1.1,.8,-1.2]];
      if(it.parts){for(let i=0;i<it.parts.length;i++){const pid=it.parts[i][0],m=add(await inst(pid)),L=GL&&GL.has(pid)&&GL.LAYOUT[pid];m.scale.setScalar(DSCALE);if(L)m.position.set(L[0]*2.05,0,L[1]*2.05);else{m.position.set(P[i%4][0],0,P[i%4][1]);m.rotation.y=P[i%4][2];}}}
      else if(it.dk&&typeof DECOKIT!=='undefined'){const DK=DECOKIT.create({gammaOut:true}),nn=it.dk.length;it.dk.forEach((k,i)=>{const a=i/nn*Math.PI*2,g=DK.build(k);if(!g)return;g.position.set(Math.cos(a)*1.6,0,Math.sin(a)*1.6);g.rotation.y=-a-Math.PI/2;add(g);});}
      if(K){if(it.id==='ds')K.root.position.set(1.15,0,-1.45);else K.root.position.set(0,0,.3);K.root.rotation.y=0;add(K.root);}}
    else if(KK==='gem'){const m=add(await inst(it.id));m.scale.setScalar(2.6);}
  }catch(e){console.warn('garage stage',e);}
  if(n!==stageN)return;const bx=new THREE.Box3().setFromObject(ITEM),sz=new THREE.Vector3();bx.getSize(sz);fit=Math.max(sz.x,sz.z,sz.y*1.3,1.5);fitY=Math.max(.6,sz.y*.42);}
function frame(now){if(!GAR.open)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,((now||0)-lastT)/1000)||.016;lastT=now||0;
  const R=renderer,cw=R.domElement.clientWidth||innerWidth,ch=R.domElement.clientHeight||innerHeight,port=cw<ch;
  if(!drag&&performance.now()-(GAR.lastDrag||0)>2500)yaw+=dt*.3;STAND.rotation.y=yaw;if(KIP&&KIP.root.parent)KIP.update(dt,0);if(GL&&ITEM)ITEM.children.forEach(c=>GL.tick(c,(now||0)/1000,1));
  CAM.aspect=cw/ch;const fx=port?.5:.33,fy=port?.27:.5;CAM.setViewOffset(cw,ch,(.5-fx)*cw,(.5-fy)*ch,cw,ch);CAM.fov=port?34:28;CAM.updateProjectionMatrix();
  const D=fit*(port?2.4:2.0)+2.5;CAM.position.set(0,fitY+D*.36,D);CAM.lookAt(0,fitY,0);
  const ac=R.autoClear;R.setRenderTarget(null);R.autoClear=true;R.render(SC,CAM);R.autoClear=ac;}
/* drag the model (on the 3D view, anywhere outside the panel) to turn it (Paul, 13 Dec 2026: 'ให้คลิ๊กรูปแล้วหมุนได้') */
const grab=e=>{if(!GAR.open||(e.target.closest&&e.target.closest('.pan,.x,.hd,.bal')))return;drag={x:e.clientX,y:yaw,t:performance.now()};try{e.preventDefault();}catch(er){}};
ov.addEventListener('pointerdown',grab);renderer.domElement.addEventListener('pointerdown',grab);
addEventListener('pointermove',e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.012;});addEventListener('pointerup',()=>{if(drag)GAR.lastDrag=performance.now();drag=null;});ov.style.touchAction='none';
function open(tab){if(typeof running!=='undefined'&&!running)return;try{hideOverlays();}catch(e){}if(!SC)build();if(tab)GAR.tab=tab;sel=LIST()[0];inside=false;
  refreshMe();GAR.open=true;overlay='gar';ov.hidden=false;renderer.domElement.classList.add('garCv');document.body.classList.add('garOn');drawAll();stage();lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);}
function close(){GAR.open=false;cancelAnimationFrame(raf);ov.hidden=true;document.body.classList.remove('garOn');renderer.domElement.classList.remove('garCv');if(overlay==='gar')overlay=null;}
/* QA: a 420x270 thumbnail of what is on the stand, transparent background (used to make lib/models/shop/thumbs) */
GAR.qaThumb=(noKip)=>{const W=420,H=270,rt=new THREE.WebGLRenderTarget(W,H),bg=SC.background,R=renderer;SC.background=null;const c=CAM.clone();c.clearViewOffset();c.aspect=W/H;c.fov=26;c.updateProjectionMatrix();
  const D=fit*1.75+2.2;STAND.rotation.y=-.55;const kp=KIP&&KIP.root.parent?KIP.root.position.clone():null,kv=KIP?KIP.root.visible:true;if(kp)KIP.root.position.set(-fit*.42,0,fit*.18);if(KIP&&noKip)KIP.root.visible=false;c.position.set(0,fitY+D*.36,D);c.lookAt(0,fitY,0);STAND.visible=true;const vis=STAND.children.slice(0,2);vis.forEach(o=>o.visible=false);
  const cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(SC,c);const px=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,px);R.setRenderTarget(null);R.setClearColor(cc,ca);
  vis.forEach(o=>o.visible=true);if(kp)KIP.root.position.copy(kp);if(KIP)KIP.root.visible=kv;SC.background=bg;rt.dispose();const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H);
  for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);g.putImageData(im,0,0);return cv.toDataURL('image/png');};
GAR.open_=open;GAR.close_=close;GAR.links=GEM_LINKS;GAR.qa=()=>({gems:gemBal(),signed:SIGNED(),run:typeof running!=='undefined'&&running,ov:overlay,coins:S.coins,ownBike:S.ownBike,g:S.garage,dealer:typeof DEALER_STOCK!=='undefined'?DEALER_STOCK.map(r=>r.join(':')).join(' '):'',ride:(()=>{try{const e=CRIT3.list.find(x=>x.src===player.bikeMesh);return e?{look:e.__gar,vis:e.model.visible,kip:!!e.__kip,bike:!!player.bike}:null;}catch(er){return 'x';}})(),packs:typeof DECOKIT!=='undefined'?Object.keys(DECOKIT.PACKS).join(','):''});
GAR.qaRide=id=>{try{const q=IW(0,7);player.x=q.x;player.z=q.z;}catch(e){}S.ownBike=S.ownBike||'cruiser';G0().look=id;GAR.trial=null;player.bike=true;overlay=null;};GAR.qaFree=()=>{overlay=null;};GAR.close=close;GAR.sel=id=>{sel=LIST().find(i=>i.id===id)||sel;drawAll();return stage();};GAR.inside=v=>{inside=!!v;return stage();};
// ---------- ways in: a Garage button on the right (Look Lab), Café HQ's 'Decorate your café' box, #garage opens it once the game runs ----------
// ---------- the Shop button in the ring menu (part 188-hud2) opens this chooser (Paul, 13 Dec 2026) ----------
const sm=document.createElement('div');sm.id='garShop';sm.hidden=true;
sm.innerHTML='<div class="c"><b>Shops</b><button data-s="deco">🛒<span>Deco Shop<i>Café pieces, floors, shed furniture</i></span></button><button data-s="ride">🚲<span>Garage<i>Vehicles · boats</i></span></button><button data-s="sets">🪴<span>Decor<i>Gem sets and every Deco Shop piece</i></span></button><button data-s="gem">💎<span>Gems<i>Gem packs</i></span></button><button class="x">Close</button></div>';
document.body.appendChild(sm);
const css2=document.createElement('style');css2.textContent='#garShop{position:fixed;inset:0;z-index:61;display:grid;place-items:center;background:rgba(40,24,12,.35);font:14px/1.3 Kanit,system-ui,sans-serif}#garShop[hidden]{display:none}#garShop .c{background:#fbf3e2;border:4px solid #8a5a35;border-radius:18px;padding:12px;width:min(360px,92vw);display:grid;gap:8px;box-shadow:0 6px 0 #6e4426}#garShop b{font-size:20px;color:#4a2f1d;text-align:center}#garShop button{display:flex;gap:10px;align-items:center;text-align:left;font:inherit;font-size:26px;background:#fffaf0;border:2px solid #e6d3b3;border-radius:14px;padding:8px 12px;min-height:56px;cursor:pointer;color:#4a2f1d}#garShop button span{font-size:16px;font-weight:700;display:flex;flex-direction:column}#garShop button i{font-style:normal;font-weight:400;font-size:12px;color:#8b6b52}#garShop .x{justify-content:center;font-size:15px;font-weight:700;min-height:44px;background:#8a5a35;color:#fff4de;border:0}';
document.head.appendChild(css2);
sm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b&&e.target!==sm)return;sm.hidden=true;if(!b)return;const k=b.dataset.s;
  if(k==='deco'){try{const c=window.__CAFEB;if(c&&c.shopAlone&&!c.shopAlone())toast('The Deco Shop opens once the café is set up.',2.4);}catch(er){}}
  else if(k==='ride')open('veh');else if(k==='sets')open('deco');else if(k==='gem')open('gem');});
/* Paul, 14 Dec 2026: Shop goes straight into Kip's Garage & Shop (Deco Shop is the Decor tab) */
GAR.shopMenu=()=>{if(typeof running!=='undefined'&&!running)return;if(overlay)return;open();};
setInterval(()=>{const box=document.getElementById('cfDeco');if(box&&!box.querySelector('.garHq')){const b=document.createElement('button');b.className='garHq';b.textContent='🚲 Garage & Shop';b.onclick=()=>open();box.appendChild(b);}},400);
if(/#garage\b/.test(location.hash)){const t=setInterval(()=>{if(typeof running!=='undefined'&&running&&!overlay){clearInterval(t);open();}},700);}
}catch(err){console.warn('garage',err);}})();
