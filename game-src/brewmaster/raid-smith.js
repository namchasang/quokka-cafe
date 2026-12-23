// The raid weapons themselves: six families (one per raid boss) x sword, shield, boomerang, staff, kettle, plus each family's sign
// (crest) and shard. Built with the forge in raid-forge.js. Sizes: sword y -.19..1.02, shield about .47 round, boomerang +-.51,
// staff -.68..1.03, kettle about .3, crest about 1 unit round facing +z, shard about 1 unit long along y.
import {M,KIND,rng} from './raid-forge.js?b10';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,pow=Math.pow,O=[0,0,0];
const {metal,hammered,wood,leather,rock,crystal,nacre,enamel,feather,glow,coral}=KIND;
const arc=(r,a0,a1,n,z=0,cx=0,cy=0)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [cx+sin(a)*r,cy+cos(a)*r,z]});
const helix=(r,y0,y1,turns,n=40,ph=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=ph+t*turns*PI*2,R=typeof r==='function'?r(t):r;return [cos(a)*R,y0+(y1-y0)*t,sin(a)*R]});
const mix=(a,b,t)=>{const f=(s)=>{const x=a>>s&255,y=b>>s&255;return Math.round(x+(y-x)*t)<<s};return f(16)|f(8)|f(0)};

/* grip shared by the swords: cord, wire, two collars */
function grip(K,cord,m,wire){
 K.tube(cord,[[0,-.1,0],[0,.01,0],[0,.12,0]],t=>.0225+.005*sin(PI*t),{seg:14,rad:14});
 K.tube(wire||m,helix(t=>.0245+.005*sin(PI*t),-.095,.112,5.5,60),.0026,{seg:80,rad:5});
 for(const [y,r] of [[-.105,.029],[-.093,.026],[.115,.027],[.128,.031]])K.ring(m,[0,y,0],r,.0062,[PI/2,0,0],{seg:22,rad:7});
}
/* round pot, foot, lid, spout and handle; each family dresses it */
function pot(K,o){
 const pr=[[.004,-.13],[.07,-.132],[.115,-.12],[.158,-.07],[.172,-.005],[.158,.055],[.125,.092],[.098,.104]];
 K.lathe(o.body,pr,{seg:o.seg,mod:o.mod,tint:o.tint,crease:o.crease});
 K.lathe(o.metal,[[.088,-.143],[.112,-.146],[.118,-.137],[.108,-.127],[.1,-.118]],{seg:36,n:12});
 K.lathe(o.metal,[[.094,.098],[.112,.1],[.116,.109],[.108,.118],[.096,.119]],{seg:36,n:12});
 K.lathe(o.lid,[[.104,.116],[.098,.128],[.07,.15],[.036,.164],[.003,.168]],{seg:36,mod:o.lidMod,crease:o.crease});
 K.tube(o.spout||o.metal,[[.12,-.062,0],[.178,-.052,0],[.214,-.005,0],[.226,.06,0],[.262,.1,0],[.292,.116,0]],t=>.034-.02*pow(t,.8)+(t>.93?.004:0),{seg:26,rad:12});
 K.ring(o.metal,[.291,.1155,0],.0165,.005,[0,1.15,0],{seg:18,rad:6});K.ring(o.metal,[.142,-.06,0],.036,.007,[0,PI/2-.15,0],{seg:20,rad:6});
 if(o.handle)K.tube(o.handle,[[-.118,.074,0],[-.18,.108,0],[-.248,.086,0],[-.262,.01,0],[-.222,-.052,0],[-.15,-.075,0]],t=>.0145+.006*sin(PI*t),{seg:28,rad:10,flat:1.25});
 for(const [x,y,z] of [[-.13,.079,.5],[-.158,-.073,-.35]])K.ring(o.metal,[x,y,0],.019,.006,[0,PI/2,z],{seg:16,rad:6});
}

/* ================= Sylvara: moon silk. Silver, amethyst, violet enamel, gold wire, webs hung with dew ================= */
const S={gold:M(0xf2b45a,metal,1,.2),silver:M(0xe4e0f2,metal,1,.17),dark:M(0x3a2450,hammered,.9,.38),cord:M(0x50306e,leather,0,.62),ena:M(0x5e2ab0,enamel,0,.2),gem:M(0x8a2cf4,crystal,0,.04,.75),web:M(0x8dffe0,glow,0,.3,.55),dew:M(0xf4ecff,nacre,0,.1),ebony:M(0x2c1a2e,wood,0,.4)};
const silk={
 crest(K){
  K.tube(S.gold,arc(.8,.52,PI*2-.52,40),t=>.012+.235*pow(sin(PI*t),.85),{seg:46,rad:12,flat:.62});
  K.tube(S.silver,arc(.66,.75,PI*2-.75,30,.12),t=>.008+.03*sin(PI*t),{seg:34,rad:6});
  const hub=[0,.1,.05],P=[];for(let i=0;i<9;i++){const a=-2.25+i*.5625;P.push([sin(a)*.7,cos(a)*.7+.02,.03]);K.tube(S.web,[hub,[hub[0]*.5+P[i][0]*.5,(hub[1]+P[i][1])*.5,.05],P[i]],.0125,{seg:3,rad:4})}
  for(const f of [.34,.6,.86])for(let i=0;i<8;i++){const a=P[i],b=P[i+1],l=(p,q)=>p*q,m=[(a[0]+b[0])/2*f*.86,(hub[1]+((a[1]+b[1])/2-hub[1])*f*.86),.05],w=p=>[p[0]*f,hub[1]+(p[1]-hub[1])*f,.05];K.tube(S.web,[w(a),m,w(b)],.0095,{seg:4,rad:4});if(f>.5&&i%2)K.ball(S.dew,w(a),.028,O,8)}
  K.crystal(S.gem,[0,.12,.1],[0,.3,0],.15,.44,{tip:.6,seed:7});K.crystal(S.gem,[0,.14,.1],[PI,.3,0],.15,.36,{tip:.7,seed:7});
  K.at([0,.12,.1],[PI/2,0,0],1,()=>K.ring(S.gold,O,.15,.026,[PI/2,0,0],{seg:20,rad:6}));
 },
 shard(K){K.crystal(S.gem,[0,-.1,0],O,.17,.75,{tip:.6,seed:3});K.crystal(S.gem,[0,-.08,0],[PI,0,0],.17,.4,{tip:.8,seed:3})},
 sword(K){
  grip(K,S.cord,S.gold);K.gem(S.gem,[0,-.148,0],[PI,0,0],.026);K.claws(S.gold,[0,-.142,0],[PI,0,0],.026);
  const W=.082,edge=t=>{const w=pow(sin(PI*Math.min(1,.17+t*.83)),.6)*(1-t*.34);return [.95*sin(PI*t*.72)*t*W,w*.62*W,w*.86*W]};
  K.blade({L:.87,y0:.145,D:.03,edge,n:48,bands:[{u0:0,u1:.3,z0:.92,z1:.7,m:S.gem,t1:.93,nu:2,crease:20},{u0:.3,u1:.37,z0:.86,z1:.78,m:S.gold,t1:.95,nu:2},{u0:.37,u1:.76,z0:.62,z1:.46,m:S.silver,pow:1.3},{u0:.76,u1:1,z0:.46,z1:0,m:M(0xf6f2ff,metal,1,.08),nu:2}]});
  for(const z of [-1,1])for(const ph of [0,PI])K.tube(S.gold,Array.from({length:15},(_,i)=>{const t=.03+i/14*.46,[c]=edge(t);return [c+sin(i*1.15+ph)*.014*(1-i/18),.145+t*.87,z*(.0275-.004*t)]}),t=>.0036*(1-t*.6),{seg:44,rad:5});
  for(const s of [-1,1]){K.tube(S.gold,[[0,.135,0],[s*.055,.118,0],[s*.118,.13,0],[s*.15,.178,0],[s*.132,.226,0]],t=>.0195*pow(1-t,.62)+.001,{seg:22,rad:9,flat:.8});K.tube(S.gold,[[s*.03,.128,0],[s*.07,.095,0],[s*.112,.088,0],[s*.13,.104,0]],t=>.0095*(1-t)+.001,{seg:14,rad:7});
   K.crystal(S.gem,[s*.112,.142,0],[0,0,-s*.25],.0135,.055,{tip:.55,seed:9});K.ball(S.dew,[s*.156,.126,0],.0105,O,12)}
  K.at([0,.142,.022],O,.044,()=>silk.crest(K));K.at([0,.142,-.022],[0,PI,0],.044,()=>silk.crest(K));K.ball(S.gold,[0,.138,0],[.04,.026,.024]);
 },
 shield(K){
  const z=r=>.085*pow(1-r*r/.1296,.8)+.004;
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(S.ena,[[.352,-.004],[.33,z(.33)*.7],[.28,z(.28)],[.2,z(.2)],[.1,z(.1)],[.002,z(0)]],{seg:72,n:26});K.lathe(M(0x34204a,wood,0,.5),[[.002,-.03],[.2,-.03],[.34,-.014]],{seg:40,n:8,flip:true});
   K.lathe(S.gold,[[.33,-.022],[.352,-.026],[.374,-.008],[.374,.012],[.354,.026],[.334,.02]],{seg:72,n:16})});
  for(let i=0;i<14;i++){const a=i/14*PI*2,p=r=>[sin(a)*r,cos(a)*r,z(r)+.002];K.tube(S.silver,[p(.19),p(.24),p(.29),p(.335)],.0036,{seg:8,rad:5});
   for(const r of [.232,.268,.304]){const b=a+PI/7,q=(x,k)=>[sin(x)*r*k,cos(x)*r*k,z(r*k)+.003];K.tube(S.silver,[q(a,1),q((a+b)/2,.955),q(b,1)],.0027,{seg:6,rad:5})}
   K.at(O,[0,0,-a],1,()=>{if(i%2){K.crystal(S.gem,[0,.366,0],O,.019,.088,{tip:.6,seed:4+i});K.ring(S.gold,[0,.374,0],.019,.0062,[PI/2,0,0],{seg:14,rad:6})}else{K.horn(S.gold,[0,.364,0],O,.07,.021,.012);K.ball(S.dew,[0,.354,.028],.0105,O,10)}});}
  K.ring(S.gold,[0,0,z(.185)],.186,.0095,O);K.at([0,0,z(0)+.004],O,.185,()=>silk.crest(K));
 },
 wing(K){const W=.095,edge=t=>{const w=pow(sin(PI*Math.min(1,.2+t*.8)),.6)*(1-t*.3);return [(.62*sin(PI*t*.8)*t-.1*t)*W*1.5,w*.55*W,w*.8*W]};
  K.blade({L:.53,D:.03,edge,n:34,bands:[{u0:0,u1:.3,z0:.95,z1:.72,m:S.gem,t1:.92,nu:2,crease:20},{u0:.3,u1:.37,z0:.86,z1:.78,m:S.gold,t1:.95,nu:2},{u0:.37,u1:.76,z0:.62,z1:.46,m:S.silver},{u0:.76,u1:1,z0:.46,z1:0,m:M(0xf6f2ff,metal,1,.08),nu:2}]});
  for(const s of [.16,.42])for(const z of [-1,1]){const [c,l,r]=edge(s);K.tube(S.gold,[[c-l*.7,s*.53-.012,z*.016],[c,s*.53+.006,z*.03],[c+r*.72,s*.53-.012,z*.016]],.004,{seg:10,rad:5})}},
 hub(K){K.tube(S.gold,[[-.1,-.035,0],[-.045,.03,0],[0,.045,0],[.045,.03,0],[.1,-.035,0]],t=>.012+.026*sin(PI*t),{seg:22,rad:10,flat:.9});K.at([0,.022,.024],O,.105,()=>silk.crest(K));K.at([0,.022,-.024],[0,PI,0],.105,()=>silk.crest(K))},
 staff(K){
  K.tube(S.ebony,[[0,-.6,0],[.006,-.2,0],[-.005,.2,0],[0,.6,0]],t=>.0205+.004*sin(t*40)*.25+.003*t,{seg:40,rad:12});
  K.tube(S.gold,helix(.0255,-.56,.55,5,90),.0052,{seg:130,rad:6});K.tube(S.web,helix(.027,-.5,.52,5,90,PI),.0022,{seg:110,rad:4});
  for(const y of [-.57,-.12,.1,.56])for(const d of [-.014,0,.014])K.ring(d?S.gold:S.silver,[0,y+d,0],.0255+(d?0:.003),.0062,[PI/2,0,0],{seg:22,rad:6});
  K.crystal(S.gem,[0,-.6,0],[PI,0,0],.026,.09,{tip:.65,seed:5});K.lathe(S.gold,[[.022,.57],[.034,.585],[.05,.62],[.036,.64],[.02,.65]],{seg:24,n:14});
  K.at([0,.84,0],O,.225,()=>{silk.crest(K);K.at(O,[0,PI,0],1,()=>{K.tube(S.silver,arc(.66,.75,PI*2-.75,30,.12),t=>.008+.03*sin(PI*t),{seg:34,rad:6})})});
  for(const s of [-1,1]){K.tube(S.web,[[s*.13,.72,0],[s*.15,.64,.01],[s*.135,.56,0]],.0018,{seg:8,rad:4});K.ball(S.dew,[s*.135,.55,0],.011,O,12)}
 },
 kettle(K){
  pot(K,{body:S.ena,metal:S.gold,lid:S.silver,handle:S.gold,spout:S.gold});
  for(let i=0;i<12;i++){const a=i/12*PI*2,p=(r,y)=>[cos(a)*r,y,sin(a)*r];K.tube(S.silver,[p(.127,.093),p(.16,.056),p(.1745,-.003)],.0025,{seg:9,rad:5});for(const [r,y,k] of [[.148,.071,.985],[.1665,.036,.99]]){const b=a+PI/6,q=(x,f)=>[cos(x)*r*f+cos(x)*.001,y-(f<1?.006:0),sin(x)*r*f];K.tube(S.silver,[q(a,1.005),q((a+b)/2,k),q(b,1.005)],.002,{seg:5,rad:4})}}
  K.lathe(S.gold,[[.17,-.052],[.1765,-.046],[.1775,-.04],[.172,-.034]],{seg:44,n:8});
  for(const s of [1,-1])K.at([0,-.004,s*.166],[0,s>0?0:PI,0],.082,()=>silk.crest(K));
  K.claws(S.gold,[0,.178,0],O,.022);K.crystal(S.gem,[0,.17,0],O,.021,.075,{tip:.6,seed:6});K.tube(S.gold,[[-.262,.02,0],[-.3,.055,0],[-.29,.09,0]],t=>.009*(1-t)+.001,{seg:10,rad:6});
 }
};

/* ================= Thorny-Strider: the storm that crosses the golden plains. His two lyre horns, polished walnut, leaves of beaten gold, emerald with lightning for veins. No thorns (Paul, 23 Dec 2026) ================= */
const H={horn:M(0x5e3416,nacre,0,.22),gold:M(0xf8bf56,metal,1,.2),old:M(0xe39c42,metal,.6,.36),leaf:M(0xfcc65e,metal,.62,.27),steel:M(0xfbf2da,metal,1,.09),wood:M(0x7c4320,wood,0,.34),dark:M(0x4a2814,wood,0,.45),ena:M(0x0c7f4e,enamel,0,.16),gem:M(0x10ab56,crystal,0,.04,.62),sap:M(0xb4ffcc,glow,0,.3,.95),cord:M(0x1d5238,leather,0,.58)};
/* a polished horn along pts, r0 thick at the root, slender at the end: dark honey turning to ivory, gold wire round it (o.bands), a gold sleeve on the tip */
const HT=t=>t<.45?mix(0x5e3416,0xc98f48,t/.45):mix(0xc98f48,0xfff0cc,Math.min(1,(t-.45)/.35));
function ringed(K,pts,r0,o={}){const tip=o.tip??.16,R=t=>r0*(1-.80*pow(t,1.12)),seg=o.seg||40,rad=o.rad||11,cap=o.cap??.86;
 K.tube(H.horn,pts,t=>R(t*(cap+.03)),{part:[0,cap+.03],seg,rad,tint:t=>HT(t*(cap+.03))});
 for(const b of o.bands||[.10,.20,.30,.40,.50])K.tube(H.gold,pts,t=>R(b)*(1.03+.20*sin(PI*t)),{part:[b-.012,b+.012],seg:6,rad});
 K.tube(H.gold,pts,t=>R(cap+(1-cap)*t)*(t<.18?1.32-.14*abs(t-.09)/.09:1.12)*pow(Math.max(0,1-pow(t,5)),.5)+.0004,{part:[cap,1],seg:14,rad})}
/* one side of the lyre, 1 unit tall: out, in, and out again */
const LY=[[.05,0,0],[.165,.085,.02],[.262,.25,.03],[.262,.45,.02],[.205,.64,0],[.185,.82,0],[.235,1,0]];
const lyre=(K,p,s,r=.078,o={})=>{for(const x of [-1,1])K.at(p,o.r||O,[x*s,s,s],()=>ringed(K,LY.map(q=>[q[0]*(o.wide||1),q[1],q[2]]),r,o))};
/* a leaf of beaten gold lying in xy, root at the origin, pointing +y: folded along its middle, soft tip, raised rib */
function leaf(K,m,L,W,o={}){const b=o.bend||0,c=o.curl||0,f=o.fold??.30,w=t=>W*pow(Math.max(0,sin(PI*pow(t,.80)*.985+.02)),.56);
 K.surf(m,6,14,(u,v)=>{const x=u*2-1;return [x*w(v)+b*v*v,v*L,c*v*v+(1-abs(x))*w(v)*f+.0005]},{crease:62});
 K.tube(o.rib||H.steel,[[0,-L*.05,W*f*.2],[b*.25,L*.5,c*.25+W*f*1.02],[b*.86,L*.93,c*.86+W*f*.35]],t=>W*(.10-.075*t),{seg:9,rad:5})}
/* a thread of lightning laid into the work: the way from a to b, stepping left and right */
const zig=(a,b,n,w,side=1)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1,x=-d[1]/l*w,y=d[0]/l*w;return Array.from({length:n+1},(_,i)=>{const t=i/n,k=(i%2?1:-1)*side*(i&&i<n?1:0)*(.6+.4*sin(i*2.7));return [a[0]+d[0]*t+x*k,a[1]+d[1]*t+y*k,a[2]+(b[2]-a[2])*t]})};
/* leaf blade shared by the sword and the boomerang: gold spine, emerald field with lightning for veins, gold line, bright edge */
function leafBlade(K,L,y0,D,edge,n,veins,r){
 K.blade({L,y0,D,edge,n,thick:t=>1-.4*t,bands:[{u0:0,u1:.05,z0:1.0,z1:1.06,m:H.sap,t0:.05,t1:.86,nu:1},{u0:.05,u1:.13,z0:1.16,z1:.92,m:H.gold,t1:.95,nu:2},{u0:.13,u1:.56,z0:.80,z1:.66,m:H.gem,t1:.955,nu:3,crease:24},{u0:.56,u1:.645,z0:.84,z1:.70,m:H.gold,t1:.97,nu:2},{u0:.645,u1:1,z0:.58,z1:0,m:H.steel,nu:3}]});
 for(const z of [-1,1])for(let i=0;i<veins;i++)for(const s of [-1,1]){const t=.09+i*(.74/veins)+(s>0?.035:0),t2=Math.min(.93,t+.085),e=edge(t),f=edge(t2),h=(1-.4*t)*D;K.tube(H.sap,zig([e[0]+s*.12*(s<0?e[1]:e[2]),y0+t*L,z*h*.90],[f[0]+s*.55*(s<0?f[1]:f[2]),y0+t2*L,z*h*.70],4,r*1.9,s),k=>r*(1-.45*k),{seg:12,rad:4})}
}
/* the storm stone in its setting, with a wreath of leaves below */
function stone(K){
  for(const s of [-1,1])for(let i=0;i<4;i++)K.at([s*(.10+.045*i),-.14+.05*i,-.02-.022*i],[0,0,-s*(2.62-i*.42)],s<0?[-1,1,1]:1,()=>leaf(K,i%2?H.old:H.leaf,.60-.03*i,.120,{bend:-.16,curl:.05}));
  K.at([0,-.03,.02],[PI/2,0,0],1,()=>{K.lathe(H.gold,[[.20,-.06],[.31,-.05],[.345,.02],[.315,.09],[.27,.10],[.25,.06]],{seg:36,n:14});K.lathe(H.old,[[.25,.05],[.12,.03],[.002,.03]],{seg:24,n:5})});
  K.ball(H.gem,[0,-.03,.09],[.262,.262,.15],O,22);K.spin(10,()=>K.ball(H.steel,[0,.31,.125],.024,O,8));
 }
const thorn={
 crest(K){stone(K);lyre(K,[0,.10,.05],.92,.105,{rad:8,seg:22,bands:[.14,.30,.46]})},
 shard(K){K.lathe(H.gem,[[.0001,-.44],[.165,-.06],[.135,.20],[.0001,.60]],{seg:6,hard:1,crease:1})},
 sword(K){
  grip(K,H.cord,H.gold);K.lathe(H.gold,[[.024,-.153],[.034,-.138],[.030,-.122],[.016,-.112]],{seg:24,n:10});K.ball(H.gem,[0,-.158,0],[.024,.026,.024],O,16);K.at([0,-.125,0],[PI,0,0],1,()=>{for(let i=0;i<4;i++)K.at(O,[0,i*PI/2,0],1,()=>K.at([0,0,.031],[-.12,0,0],1,()=>leaf(K,H.leaf,.046,.011,{curl:-.012})))});
  const W=.083,edge=t=>{const w=t<.40?.46+.54*(k=>k*k*(3-2*k))(t/.40):pow(cos((t-.40)/.60*PI/2),.82);return [.016*sin(t*PI*1.6),W*w,W*w]};
  leafBlade(K,.87,.145,.030,edge,56,7,.0021);
  /* gold leaves lie over the foot of the blade; the horns are the guard */
  for(const z of [0,PI])K.at([0,.150,0],[0,z,0],1,()=>{for(const s of [-1,1])K.at([s*.012,0,.030],[.05,0,-s*.40],s<0?[-1,1,1]:1,()=>leaf(K,H.leaf,.135,.022,{bend:-.02}));K.at([0,.0,.034],[.04,0,0],1,()=>leaf(K,H.leaf,.17,.021,{}))});
  for(const s of [-1,1])K.at(O,O,[s,1,1],()=>ringed(K,[[.018,.133,0],[.066,.116,0],[.118,.118,0],[.156,.152,0],[.160,.198,0],[.146,.236,0],[.160,.278,0]],.0215,{bands:[.16,.30,.44,.58],seg:44}));
   for(const z of [0,PI])K.at([0,.136,0],[0,z,0],1,()=>{K.at([0,0,.022],[PI/2,0,0],1,()=>K.lathe(H.gold,[[.020,-.02],[.034,-.012],[.036,.004],[.028,.012],[.024,.006]],{seg:28,n:10}));K.ball(H.gem,[0,0,.029],[.0255,.0255,.014],O,18)});K.ball(H.gold,[0,.136,0],[.034,.028,.022]);
 },
 shield(K){
  const R=a=>.350*(1+.115*pow(Math.max(0,-cos(a)),7)),z=q=>.080*pow(Math.max(0,1-q*q),.8)+.004,p=(a,q,d=0)=>[sin(a)*R(a)*q,cos(a)*R(a)*q,z(q)+d],disc=(m,q0,q1,n,o={})=>K.surf(m,72,n,(u,v)=>p(u*PI*2,q0+(q1-q0)*v,o.d||0),{loc:(u,v,k)=>o.wood?k:[k[0],k[2],k[1]]});
  const rim=(q,d,r,m,o={})=>K.tube(m,Array.from({length:72},(_,i)=>p(i/72*PI*2,q,d)),r,{seg:110,rad:9,closed:true,...o});
  disc(H.ena,.02,.575,9);disc(H.wood,.565,.97,6,{wood:1});K.surf(H.dark,48,5,(u,v)=>{const a=u*PI*2;return [sin(a)*R(a)*.98*v,cos(a)*R(a)*.98*v,-.03+.02*v*v]},{flip:true});
  rim(.985,.004,.0205,H.gold,{flat:1.2});rim(.945,.010,.0055,H.old);rim(.575,.004,.0085,H.gold);
  /* lightning spreads through the enamel from the stone */
  for(let i=0;i<9;i++){const a=(i+.5)/9*PI*2,c=.17*(i%2?1:-1),P=(q,b)=>p(a+b,q,.0035),L=[P(.18,0),P(.25,.10),P(.31,-.09),P(.38,.10),P(.44,-.04),P(.545,.03)];K.tube(H.sap,L,t=>.0036*(1-.5*t),{seg:18,rad:5});K.tube(H.sap,[P(.38,.10),P(.42,.10+c*.6),P(.47,.10+c),P(.54,.10+c*1.5)],t=>.0024*(1-.5*t),{seg:10,rad:4})}
  /* laurel on the walnut: six leaves a side climbing from the point, a stone between */
  for(const s of [-1,1])for(let i=0;i<6;i++){const a=PI-.20-i*.375,q=.765,c=p(a,q,.004);K.at([s*c[0],c[1],c[2]],[-.16*cos(a),.16*s*sin(a),-s*(a-PI/2-.16)],s<0?[-1,1,1]:1,()=>leaf(K,H.leaf,.152,.0285,{bend:-.03,rib:H.old}));const b=p(a-.06,.885,.006);K.ball(H.gem,[s*b[0],b[1],b[2]],.0088,O,10)}
  /* the horns stand over the rim */
  lyre(K,[0,.055,.082],.45,.088,{seg:46,r:[-.05,0,0]});
  for(const s of [-1,1])for(let i=0;i<4;i++)K.at([s*(.030+.010*i),-.004+.010*i,.086-.004*i],[-.10,0,-s*(2.66-i*.44)],s<0?[-1,1,1]:1,()=>leaf(K,i%2?H.old:H.leaf,.150-.008*i,.030,{bend:-.040,curl:-.012}));
  K.at([0,.012,.080],[PI/2,0,0],1,()=>K.lathe(H.gold,[[.050,-.02],[.078,-.012],[.086,.006],[.078,.024],[.066,.027],[.060,.016]],{seg:44,n:14}));K.ball(H.gem,[0,.012,.094],[.064,.064,.036],O,26);K.at([0,.012,0],O,1,()=>K.spin(12,()=>K.ball(H.steel,[0,.077,.105],.0054,O,8)));
 },
 wing(K){const W=.078,edge=t=>{const w=t<.36?.55+.45*(k=>k*k*(3-2*k))(t/.36):pow(cos((t-.36)/.64*PI/2),.8);return [.026+.05*t*t-.02*t,W*w*.8,W*w]};
  leafBlade(K,.53,0,.027,edge,38,5,.0019);
  /* the horn is the leading edge, the leaf trails behind it */
  ringed(K,[[-.005,-.03,0],[-.034,.06,0],[-.044,.16,0],[-.030,.27,0],[.002,.375,0]],.029,{bands:[.14,.27,.40,.53],seg:40})},
 hub(K){K.tube(H.gold,[[-.1,-.045,0],[-.05,.012,0],[0,.030,0],[.05,.012,0],[.1,-.045,0]],t=>.012+.026*sin(PI*t),{seg:24,rad:11,flat:.9});for(const z of [0,PI])K.at([0,.002,0],[0,z,0],1,()=>K.at([0,.004,.036],O,.125,()=>stone(K)))},
 staff(K){
  K.tube(H.wood,[[0,-.58,0],[.006,-.2,0],[-.005,.2,0],[0,.6,0]],t=>.0195+.0035*t+.0012*sin(t*31),{seg:36,rad:13});
  K.tube(H.gold,helix(.0238,-.06,.54,2.6,70),t=>.0062*pow(Math.max(.02,sin(PI*Math.min(1,t*1.04))),.4),{seg:96,rad:7,flat:.6});K.tube(H.sap,helix(.0232,-.02,.53,2.6,70,PI),.0024,{seg:86,rad:4});
  for(let i=0;i<5;i++){const t=.1+i*.19,a=t*2.6*PI*2;K.at([cos(a)*.026,-.06+t*.6,sin(a)*.026],[0,-a+PI/2,0],1,()=>K.at(O,[.30,0,(i%2?1:-1)*.55],1,()=>leaf(K,H.leaf,.082,.0155,{curl:-.012})))}
  for(const [y,b] of [[-.52,1],[-.12,0],[.555,1]]){K.lathe(H.gold,[[.019,y-.026],[.030,y-.020],[.0275,y-.008],[.034,y],[.0275,y+.008],[.030,y+.020],[.019,y+.026]],{seg:26,n:16});if(b)K.ring(H.sap,[0,y,0],.0335,.0026,[PI/2,0,0],{seg:24,rad:5})}
  K.lathe(H.gold,[[.021,-.632],[.034,-.606],[.031,-.585],[.018,-.57]],{seg:24,n:10});K.ball(H.gem,[0,-.645,0],[.022,.032,.022],O,16);
  /* cup of leaves, the stone, the horns round it */
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=(i+j*.5)/6*PI*2;K.at([cos(a)*.020,.585+j*.012,sin(a)*.020],[0,-a+PI/2,0],1,()=>K.at(O,[j?.62:.98,0,0],1,()=>leaf(K,j?H.leaf:H.old,j?.135:.115,.0265,{curl:j?-.050:-.02})))}
  lyre(K,[0,.592,0],.445,.080,{seg:46,wide:1.14});
  K.ball(H.gem,[0,.785,0],[.080,.084,.080],O,30);K.at([0,.785,0],[.35,0,.42],1,()=>K.ring(H.gold,O,.1005,.0052,[PI/2,0,0],{seg:52,rad:7}));K.at([0,.785,0],[-.5,0,-.5],1,()=>K.ring(H.sap,O,.0945,.0021,[PI/2,0,0],{seg:52,rad:5}));
  for(let i=0;i<5;i++){const a=i*1.257,q=(b,e)=>[cos(a+b)*cos(e)*.0815,.785+sin(e)*.0855,sin(a+b)*cos(e)*.0815];K.tube(H.sap,[q(0,-1.0),q(.22,-.62),q(-.06,-.30),q(.24,.05),q(.02,.40),q(.2,.85)],t=>.0027*(1-.4*t),{seg:18,rad:4})}
 },
 kettle(K){
  pot(K,{body:H.ena,metal:H.gold,lid:H.wood,spout:H.gold});
  const PR=[[-.132,.07],[-.12,.115],[-.07,.158],[-.005,.172],[.055,.158],[.092,.125],[.104,.098]],br=y=>{for(let i=1;i<PR.length;i++)if(y<=PR[i][0]){const a=PR[i-1],b=PR[i],k=(y-a[0])/(b[0]-a[0]),s=k*k*(3-2*k)*.4+k*.6;return a[1]+(b[1]-a[1])*s}return .098},on=(a,y,d=0)=>[cos(a)*(br(y)+d),y,sin(a)*(br(y)+d)];
  /* two rows of gold leaves fold up round the pot; lightning runs between them to the neck */
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=(i+j*.5)/9*PI*2,y0=-.124,H1=j?.088:.118,w=t=>(j?.29:.26)*pow(Math.max(0,sin(PI*pow(t*.93+.07,.66))),.72);
   K.surf(j?H.old:H.leaf,6,12,(u,v)=>{const x=u*2-1;return on(a+x*w(v),y0+v*H1,.0045+(j?0:.004)+(1-abs(x))*.007*(1-v*.5))},{flip:true,crease:62});K.tube(j?H.gold:H.steel,[0,.3,.6,.95].map(v=>on(a,y0+v*H1,.0135+(j?0:.004)-.004*v)),t=>.0026*(1-.6*t),{seg:8,rad:5})}
  for(let i=0;i<9;i++){const a=(i+.5)/9*PI*2,P=(b,y)=>on(a+b,y,.002);K.tube(H.sap,[P(0,-.03),P(.07,-.002),P(-.05,.018),P(.07,.044),P(-.02,.066),P(.04,.088)],t=>.0027*(1-.35*t),{seg:18,rad:4});K.tube(H.sap,[P(-.05,.018),P(-.12,.036),P(-.10,.052),P(-.17,.070)],t=>.0018*(1-.4*t),{seg:10,rad:4})}
  K.lathe(H.gold,[[.030,.160],[.034,.170],[.020,.178],[.018,.186],[.028,.194]],{seg:26,n:14});K.ball(H.gem,[0,.208,0],[.024,.025,.024],O,18);
  ringed(K,[[-.128,.080,0],[-.185,.112,0],[-.245,.098,0],[-.272,.040,0],[-.258,-.022,0],[-.232,-.062,0],[-.205,-.092,0]],.0265,{bands:[.10,.22,.34,.46],seg:50,cap:.88});K.tube(H.gold,[[-.247,-.040,0],[-.205,-.052,0],[-.150,-.052,0]],.0085,{seg:10,rad:8});
  for(const s of [1,-1])K.at([0,.004,s*.178],[0,s>0?0:PI,0],.098,()=>s>0?thorn.crest(K):stone(K));
 }
};

/* ================= Goanna-Fiend: the forge under the red earth. Basalt, magma, black iron, burnished copper, fire opal ================= */
const E={rock:M(0x3b302c,rock,0,.78,1),rock2:M(0x4c3a32,rock,0,.72,.75),glass:M(0x3a1608,crystal,0,.05,.45),iron:M(0x4a4444,hammered,1,.42),copper:M(0xe08a4c,metal,1,.26),gold:M(0xf4ae50,metal,1,.22),mag:M(0xff7a1c,glow,0,.3,1.1),opal:M(0xff6a14,crystal,0,.04,1.),cord:M(0x3c2620,leather,0,.7)};
const ember={
 crest(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(E.copper,[[.42,-.08],[.52,-.08],[.56,0],[.52,.1],[.44,.12],[.4,.06]],{seg:40,n:14});K.lathe(E.iron,[[.42,-.06],[.36,.03],[.2,.05],[.002,.05]],{seg:36,n:8})});
  K.spin(8,i=>{const L=i%2?.34:.5;K.horn(i%2?E.copper:E.glass,[0,.5,0],[0,0,i%2?.1:-.12],L,i%2?.075:.12,i%2?-.08:.16,{flat:.6});});
  K.spin(8,i=>K.tube(E.mag,[[0,.5,.03],[.02,.62,.05],[.0,.72,.02]],t=>.045*(1-t),{seg:6,rad:6}),PI/8);
  K.gem(E.opal,[0,0,.14],[PI/2,0,0],.27);K.claws(E.gold,[0,0,.12],[PI/2,0,0],.27,6);
 },
 shard(K){const g=(p,r,s,sd)=>K.at(p,r,1,()=>K.crystal(E.rock,O,O,s,s*2.1,{tip:.45,base:1,n:5,seed:sd}));g([0,-.35,0],O,.3,3);g([.14,-.2,.05],[0,0,-.6],.18,8)},
 sword(K){
  grip(K,E.cord,E.copper);K.gem(E.opal,[0,-.15,0],[PI,0,0],.027);K.claws(E.copper,[0,-.144,0],[PI,0,0],.028);
  const W=.098,step=(t,a)=>{const s=t*7+a,f=s%1;return .9+.16*f-.1*(f>.86?(f-.86)*7:0)},edge=t=>{const w=t<.76?.6+.42*t:pow((1-t)/.24,.8)*.92;return [.006*sin(t*7),W*w*step(t,.15),W*w*step(t,.6)]};
  K.blade({L:.87,y0:.145,D:.04,edge,n:58,thick:t=>1-.3*t,bands:[{u0:0,u1:.13,z0:.8,z1:.92,m:E.mag,t0:.03,t1:.9,nu:2},{u0:.13,u1:.72,z0:1.04,z1:.72,m:E.rock,nu:5,crease:16,jit:(t,q,s,f)=>.0045*(sin(Math.floor(t*11+q*2)*7.1+s*2+f)-.2)},{u0:.72,u1:1,z0:.62,z1:0,m:E.glass,nu:2,crease:14}]});
  /* copper straps bolted across the rock */
  for(const t of [.1,.36])for(const z of [-1,1]){const [c,l,r]=edge(t),y=.145+t*.87;K.tube(E.copper,[[c-l*.86,y+.03,z*.018],[c-l*.3,y,z*.047],[c+r*.3,y,z*.047],[c+r*.86,y+.03,z*.018]],.0098,{seg:16,rad:7,flat:.7});for(const k of [-.45,.45])K.ball(E.gold,[c+k*l,y+.004,z*.05],.0092,O,10)}
  for(const s of [-1,1]){K.tube(E.iron,[[0,.135,0],[s*.07,.13,0],[s*.13,.152,0],[s*.165,.215,0]],t=>.026*pow(1-t,.5)+.002,{seg:20,rad:9,flat:.85});K.horn(E.glass,[s*.09,.125,0],[0,0,s*2.4],.075,.018,-s*.02);K.ring(E.copper,[s*.075,.131,0],.0245,.006,[0,PI/2,s*.1],{seg:16,rad:6});K.tube(E.mag,[[s*.09,.146,.017],[s*.13,.16,.012],[s*.152,.19,.006]],t=>.0045*(1-t*.6),{seg:10,rad:5})}
  K.at([0,.14,.026],O,.05,()=>ember.crest(K));K.at([0,.14,-.026],[0,PI,0],.05,()=>ember.crest(K));K.ball(E.iron,[0,.138,0],[.05,.034,.028]);
 },
 shield(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(E.mag,[[.34,.004],[.28,.03],[.15,.052],[.002,.056]],{seg:48,n:12});K.lathe(E.iron,[[.002,-.03],[.2,-.03],[.345,-.012]],{seg:36,n:8,flip:true});K.lathe(E.copper,[[.332,-.02],[.352,-.022],[.368,-.004],[.366,.018],[.348,.028],[.334,.02]],{seg:64,n:14})});
  const R=rng(23);K.spin(8,i=>{const j=()=>(R()-.5)*.014,w=.3927-.055;/* basalt plates with the melt showing between them */
   const P=[];for(let k=0;k<=5;k++){const a=-w+2*w*k/5,r=.335+j();P.push([sin(a)*r,cos(a)*r])}for(let k=4;k>=0;k--){const a=(-w+2*w*k/4)*.92,r=.178+j()*.6;P.push([sin(a)*r,cos(a)*r])}
   K.at([0,0,.052],[-.14,0,0],1,()=>K.slab(i%2?E.rock:E.rock2,P,.034,{bev:.0085,seg:2,crease:30,z:.03}));
   K.at(O,[0,0,-PI/8],1,()=>{K.horn(E.glass,[0,.352,.002],O,.095+.03*(i%2),.03,(i%2?1:-1)*.02,{flat:.7});K.ring(E.copper,[0,.366,.002],.029,.007,[PI/2,0,0],{seg:16,rad:6});K.ball(E.gold,[0,.348,.03],.0105,O,10)});
   K.horn(E.iron,[0,.356,.002],O,.05,.022,0)});
  K.ring(E.gold,[0,0,.082],.168,.011,O);K.at([0,0,.078],O,.165,()=>ember.crest(K));
 },
 wing(K){const W=.085,step=(t,a)=>{const s=t*5+a,f=s%1;return .9+.18*f-.1*(f>.86?(f-.86)*7:0)},edge=t=>{const w=t<.7?.62+.35*t:pow((1-t)/.3,.8)*.865;return [.05*t*t,W*w*step(t,.1),W*w*step(t,.6)]};
  K.blade({L:.52,D:.036,edge,n:40,thick:t=>1-.3*t,bands:[{u0:0,u1:.14,z0:.8,z1:.92,m:E.mag,t0:.04,t1:.88,nu:2},{u0:.14,u1:.7,z0:1.04,z1:.72,m:E.rock,nu:4,crease:16,jit:(t,q,s,f)=>.004*(sin(Math.floor(t*8+q*2)*7.1+s*2+f)-.2)},{u0:.7,u1:1,z0:.62,z1:0,m:E.glass,nu:2,crease:14}]});
  for(const z of [-1,1]){const t=.3,[c,l,r]=edge(t),y=t*.52;K.tube(E.copper,[[c-l*.86,y+.02,z*.016],[c,y-.004,z*.043],[c+r*.86,y+.02,z*.016]],.009,{seg:14,rad:7,flat:.7})}},
 hub(K){K.tube(E.iron,[[-.1,-.04,0],[-.045,.022,0],[0,.032,0],[.045,.022,0],[.1,-.04,0]],t=>.02+.026*sin(PI*t),{seg:20,rad:9});K.at([0,.012,.03],O,.1,()=>ember.crest(K));K.at([0,.012,-.03],[0,PI,0],.1,()=>ember.crest(K))},
 staff(K){
  K.tube(E.iron,[[0,-.6,0],[0,0,0],[0,.6,0]],t=>.021,{seg:20,rad:6});for(const ph of [0,PI])K.tube(E.copper,helix(.0225,-.4,.42,3,70,ph),.0052,{seg:100,rad:6});
  for(const y of [-.58,-.42,0,.42,.56]){K.lathe(E.copper,[[.02,y-.018],[.03,y-.012],[.033,y],[.03,y+.012],[.02,y+.018]],{seg:22,n:10});K.ring(E.mag,[0,y+.021,0],.0225,.0032,[PI/2,0,0],{seg:18,rad:5})}
  K.crystal(E.rock,[0,-.6,0],[PI,0,0],.03,.085,{tip:.6,n:5,seed:4});
  K.lathe(E.copper,[[.022,.57],[.04,.59],[.062,.63],[.07,.665],[.056,.672],[.03,.65]],{seg:28,n:16});
  /* basalt claws round a drop of the melt */
  for(let i=0;i<6;i++)K.at([0,.645,0],[0,i/6*PI*2,0],1,()=>{K.tube(E.rock,[[.04,0,0],[.11,.055,0],[.142,.145,0],[.118,.24,0],[.055,.31,0]],t=>.029*pow(1-t,.6)+.001,{seg:18,rad:6,crease:28});K.ring(E.gold,[.112,.058,0],.028,.006,[0,0,.9],{seg:14,rad:6});if(i%2)K.horn(E.glass,[.142,.13,0],[0,0,-1.05],.075,.02,.014)});
  K.ball(E.mag,[0,.79,0],[.082,.088,.082],O,26);K.at([0,.79,0],[.3,0,.35],1,()=>K.ring(E.gold,O,.106,.0065,[PI/2,0,0],{seg:40}));
  for(let i=0;i<5;i++)K.at([0,.79,0],[i*1.7,i*2.3,0],1,()=>K.crystal(E.rock,[0,.07,0],O,.02,.026,{tip:.3,n:5,seed:i+2}));
 },
 kettle(K){
  pot(K,{body:E.rock,metal:E.copper,lid:E.iron,spout:E.copper,handle:E.iron,mod:(a,w)=>1+.008*sin(a*7+w*9)});
  for(const y of [-.082,.068])K.lathe(E.copper,[[y>0?.143:.148,y-.012],[y>0?.158:.161,y-.006],[y>0?.153:.165,y+.006],[y>0?.136:.161,y+.012]],{seg:44,n:8});
  for(let i=0;i<10;i++){const a=i/10*PI*2+.16;K.ball(E.gold,[cos(a)*.164,-.081,sin(a)*.164],.0074,O,8)}
  for(const s of [1,-1])K.at([0,-.004,s*.168],[0,s>0?0:PI,0],.074,()=>ember.crest(K));
  K.claws(E.copper,[0,.18,0],O,.024,5);K.ball(E.mag,[0,.187,0],[.021,.024,.021]);for(let i=0;i<4;i++)K.at([0,.16,0],[0,i*PI/2+.4,0],1,()=>K.horn(E.glass,[.04,.004,0],[0,0,-.35],.05,.012,-.012));
  K.tube(E.cord,[[-.2,.106,0],[-.251,.08,0],[-.262,.01,0],[-.236,-.036,0]],.0215,{seg:18,rad:10});
 }
};

/* ================= Vaelwing: wings over the strait. Layered steel feathers, silver, sapphire, white porcelain ================= */
const G={blue:M(0x3f7ed0,feather,.85,.26,.35),pale:M(0xe9f3fb,feather,.8,.24,.25),navy:M(0x274a8a,feather,.85,.3,.3),silver:M(0xe6ebf0,metal,1,.14),gold:M(0xf0c07c,metal,1,.2),gem:M(0x1478f0,crystal,0,.04,.9),air:M(0xaef2ff,glow,0,.3,.4),porc:M(0xf2f7fb,nacre,0,.12),cord:M(0x2c4470,leather,0,.6),steel:M(0xc4d2e2,metal,1,.12)};
const spiral=(r0,r1,turns,n,z,ph=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=ph+t*turns*PI*2,r=r0+(r1-r0)*t;return [cos(a)*r,sin(a)*r,typeof z==='function'?z(r):z]});
const gale={
 crest(K){
  for(const s of [-1,1])for(let i=0;i<5;i++)K.at([s*.16,-.02,-.04-i*.022],[0,0,-s*(.42+i*.36)],s<0?[-1,1,1]:1,()=>K.feather([G.pale,G.blue,G.pale,G.navy,G.blue][i],1.02-i*.13,.17,{bend:.14,curl:.1,shaft:G.silver}));
  K.tube(G.silver,spiral(.1,.5,1.65,40,.09),t=>.03+.03*sin(PI*t),{seg:60,rad:8});K.tube(G.gold,spiral(.12,.4,1.2,30,.15,PI),t=>.02*(1-t*.7),{seg:36,rad:6});
  K.gem(G.gem,[0,0,.17],[PI/2,0,0],.17);K.claws(G.silver,[0,0,.15],[PI/2,0,0],.175,4);
 },
 shard(K){K.feather(G.pale,1,.2,{bend:.18,curl:.16,shaft:G.silver})},
 sword(K){
  grip(K,G.cord,G.silver,G.gold);K.gem(G.gem,[0,-.148,0],[PI,0,0],.025);K.claws(G.silver,[0,-.142,0],[PI,0,0],.026);
  const cx=t=>.105*t*t-.012*t;
  /* a slim steel edge under the wing */
  K.blade({L:.86,y0:.15,D:.022,n:40,edge:t=>[cx(t),.024*(1-t*.7),.042*sin(PI*Math.min(1,.25+t*.75))+.004],bands:[{u0:0,u1:.22,z0:1,z1:1.05,m:G.gem,t1:.94,nu:2},{u0:.22,u1:.6,z0:.95,z1:.5,m:G.silver,nu:2},{u0:.6,u1:1,z0:.5,z1:0,m:G.steel,nu:2}]});
  for(const z of [-1,1])for(let L=0;L<2;L++)for(let i=0;i<(L?8:10);i++){const t=.02+i*(L?.105:.088),y=.15+t*.8,k=1-.42*t;
   K.at([cx(t)+.006,y,z*(.0135-L*.004)],[z*.04,0,-(L?.3:.52)+.16*t],z<0?[1,1,-1]:1,()=>K.feather(L?G.pale:(i%2?G.blue:G.navy),(L?.15:.215)*k,(L?.021:.027)*k,{bend:.018,curl:.004,shaft:G.silver,split:.16}))}
  for(const z of [-1,1])for(let i=0;i<7;i++){const t=.03+i*.12,y=.15+t*.8,k=1-.45*t;K.at([cx(t)-.004,y,z*.0125],[z*.04,0,.34-.12*t],[-1,1,z],()=>K.feather(i%2?G.blue:G.pale,.13*k,.019*k,{bend:.012,shaft:G.silver}))}
  K.tube(G.silver,Array.from({length:12},(_,i)=>{const t=i/11;return [cx(t),.14+t*.85,0]}),t=>.0125*(1-t*.72),{seg:30,rad:9});
  for(const s of [-1,1]){K.tube(G.silver,[[0,.137,0],[s*.06,.122,0],[s*.115,.14,0],[s*.13,.178,0],[s*.105,.19,0],[s*.096,.168,0]],t=>.0155*pow(1-t,.55)+.0012,{seg:26,rad:8});for(let i=0;i<3;i++)K.at([s*(.05+i*.022),.13,0],[0,0,-s*(1.75-i*.3)],s<0?[-1,1,1]:1,()=>K.feather(i%2?G.pale:G.blue,.085-i*.01,.0145,{bend:.014,shaft:G.silver}))}
  for(const z of [-1,1])K.gem(G.gem,[0,.138,z*.024],[z*PI/2,0,0],.0205);K.ball(G.silver,[0,.138,0],[.034,.03,.022]);
 },
 shield(K){
  const R=rng(3);for(let L=0;L<3;L++){const n=[18,18,16][L],len=[.265,.205,.15][L],w=[.047,.042,.036][L],r0=[.205,.185,.165][L];K.spin(n,i=>K.at([0,r0,.0+L*.014],[-.1-L*.035,0,.2],1,()=>K.feather(L===2?G.pale:L?(i%2?G.blue:G.pale):(i%2?G.navy:G.blue),len*(.96+.07*R()),w,{bend:.03,curl:-.012,shaft:G.silver})),L*PI/n)}
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(G.silver,[[.215,.012],[.214,.035],[.196,.052],[.17,.066],[.1,.09],[.002,.1]],{seg:60,n:24});K.lathe(M(0x20365f,leather,0,.6),[[.002,-.022],[.2,-.02],[.3,-.008]],{seg:30,n:8,flip:true});K.lathe(G.gold,[[.196,.046],[.216,.044],[.224,.053],[.214,.063],[.198,.062]],{seg:60,n:12})});
  for(let i=0;i<3;i++)K.tube(G.gold,spiral(.13,.198,.3,16,r=>.1-1.05*r*r+.004,i*PI*2/3),t=>.0062*sin(PI*Math.min(1,.12+t))+.001,{seg:22,rad:6});
  K.at([0,0,.112],O,.17,()=>gale.crest(K));
 },
 wing(K){const cx=t=>.09*t*t;K.blade({L:.5,D:.022,n:28,edge:t=>[cx(t),.026*(1-t*.7),.04*sin(PI*Math.min(1,.25+t*.75))+.004],bands:[{u0:0,u1:.22,z0:1,z1:1.05,m:G.gem,t1:.92,nu:2},{u0:.22,u1:.6,z0:.95,z1:.5,m:G.silver,nu:2},{u0:.6,u1:1,z0:.5,z1:0,m:G.steel,nu:2}]});
  for(const z of [-1,1])for(let L=0;L<2;L++)for(let i=0;i<(L?5:6);i++){const t=.06+i*(L?.17:.155),k=1-.35*t;K.at([cx(t)+.004,t*.46,z*(.0135-L*.004)],[z*.04,0,-(L?.32:.55)+.2*t],z<0?[1,1,-1]:1,()=>K.feather(L?G.pale:(i%2?G.blue:G.navy),(L?.125:.175)*k,(L?.02:.025)*k,{bend:.016,shaft:G.silver}))}
  for(const z of [-1,1])for(let i=0;i<4;i++){const t=.08+i*.2,k=1-.4*t;K.at([cx(t)-.004,t*.46,z*.0125],[z*.04,0,.36-.12*t],[-1,1,z],()=>K.feather(i%2?G.blue:G.pale,.105*k,.018*k,{shaft:G.silver}))}
  K.tube(G.silver,Array.from({length:9},(_,i)=>{const t=i/8;return [cx(t),t*.5,0]}),t=>.012*(1-t*.7),{seg:20,rad:8})},
 hub(K){K.tube(G.silver,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.014+.024*sin(PI*t),{seg:20,rad:9});K.at([0,.012,.02],O,.1,()=>gale.crest(K));K.at([0,.012,-.02],[0,PI,0],.1,()=>gale.crest(K))},
 staff(K){
  K.tube(M(0x2c4f92,enamel,0,.2),[[0,-.58,0],[0,0,0],[0,.58,0]],t=>.0195,{seg:16,rad:14});K.tube(G.silver,helix(.0215,-.54,.54,4,80),.0055,{seg:120,rad:6});
  for(const y of [-.57,-.1,.1,.55]){K.lathe(G.silver,[[.0195,y-.02],[.027,y-.014],[.031,y],[.027,y+.014],[.0195,y+.02]],{seg:22,n:10});K.ring(G.gold,[0,y,0],.031,.0035,[PI/2,0,0],{seg:20,rad:5})}
  K.crystal(G.gem,[0,-.585,0],[PI,0,0],.024,.085,{tip:.65,seed:5});K.lathe(G.silver,[[.02,.57],[.036,.59],[.05,.625],[.04,.65],[.018,.665]],{seg:24,n:14});
  /* two wings that hold a sapphire inside turning rings */
  for(const s of [-1,1])for(const z of [-1,1])for(let i=0;i<6;i++)K.at([s*.022,.66+i*.012,z*(.006+i*.003)],[z*.1,0,-s*(.3+i*.27)],[s,1,z],()=>K.feather([G.pale,G.blue,G.pale,G.navy,G.blue,G.navy][i],.33-i*.035,.042,{bend:.055,curl:.02,shaft:G.silver}));
  K.at([0,.8,0],[.25,0,.2],1,()=>K.ring(G.gold,O,.098,.0065,[0,0,0],{seg:44}));K.at([0,.8,0],[-.3,1.1,0],1,()=>K.ring(G.silver,O,.082,.0055,O,{seg:40}));
  K.crystal(G.gem,[0,.8,0],O,.042,.085,{tip:.75,seed:12,n:7});K.crystal(G.gem,[0,.8,0],[PI,0,0],.042,.07,{tip:.8,seed:12,n:7});K.tube(G.silver,[[0,.64,0],[0,.7,0],[0,.735,0]],t=>.018*(1-t)+.004,{seg:8,rad:8});
 },
 kettle(K){
  pot(K,{body:M(0x3470c4,enamel,0,.2),metal:G.silver,lid:G.porc,spout:G.silver,handle:G.silver});
  for(let i=0;i<8;i++){const a=i/8*PI*2+.39;K.at([cos(a)*.155,.062,sin(a)*.155],[0,PI/2-a,0],1,()=>K.at(O,[.75,0,PI],1,()=>{K.feather(i%2?G.pale:G.blue,.115,.043,{curl:-.014,shaft:G.silver})}))}
  for(let i=0;i<5;i++){const a=i/5*PI*2+.2;K.at([cos(a)*.169,-.062,sin(a)*.169],[0,PI/2-a,0],1,()=>K.tube(G.porc,spiral(.006,.03,1.4,20,0,PI*.8).concat([[.05,-.004,-.007],[.072,.004,-.018]]),t=>.0052*(.6+.6*sin(PI*t)),{seg:34,rad:6}))}
  for(const s of [1,-1])K.at([0,-.01,s*.182],[0,s>0?0:PI,0],.082,()=>gale.crest(K));
  K.claws(G.silver,[0,.18,0],O,.022);K.crystal(G.gem,[0,.17,0],O,.02,.07,{tip:.6,seed:6});
  for(let i=0;i<3;i++)K.at([-.2-i*.024,.1-i*.012,0],[0,0,.75+i*.3],[-1,1,1],()=>K.feather(i%2?G.blue:G.pale,.1-i*.015,.017,{bend:.012,shaft:G.silver}));
 }
};

/* ================= Maristelle: the drowned crown. Shell, pearl, living coral, aquamarine, rose gold ================= */
const C={rose:M(0xf0a890,metal,1,.2),gold:M(0xf4d08c,metal,1,.2),cor:M(0xf0566c,coral,0,.6),cor2:M(0xff9c8a,coral,0,.6),shell:M(0xffd9d2,nacre,0,.2),pearl:M(0xfff6f0,nacre,0,.07),aqua:M(0x26d8cc,crystal,0,.04,.7),sea:M(0x7dfff0,glow,0,.3,.5),teal:M(0x1c6a78,enamel,0,.2),cord:M(0x2a6470,leather,0,.6),edge:M(0xf4fbff,metal,1,.09)};
/* a scallop fan: hinge at the bottom, ribs, scalloped rim, growth bands; r about 1 */
const fan=(K,o={})=>{const n=o.ribs||11,A=1.32,ca=o.a||0xf0607a,cb=o.b||0xffe9dc,R=a=>(1.62*pow(cos(a*.72),.42))*(1+.035*abs(cos(a/A*n*PI/2)));
 for(const f of o.back===false?[1]:[1,-1])K.surf(M(0xffffff,nacre,0,.18),o.nu||66,16,(u,v)=>{const a=(u*2-1)*A,rb=pow(abs(cos(a/A*n*PI/2)),.7),s=.06+.94*v;return [sin(a)*R(a)*s,-.84+cos(a)*R(a)*s,f*(.34*pow(sin(PI*(.1+.82*v)),.8)*(1-.35*a*a/(A*A))+rb*.055*v)+(f<0?.02:0)]},{flip:f<0,crease:62,tint:(u,v)=>{const g=.5+.5*sin(v*21),e=v>.93?.6:0;return mix(ca,cb,Math.min(1,.04+.62*v*g+.2*v+e*.4))}})};
const branch=(K,m,p,r,L,w,sd=1,dep=3)=>{const R=rng(sd*77+5),go=(p,a,L,w,d)=>{const b=a+(R()-.5)*.5,z=(R()-.5)*L*.35,q=[p[0]+sin(b)*L,p[1]+cos(b)*L,p[2]+z],mid=[(p[0]+q[0])/2+(R()-.5)*L*.2,(p[1]+q[1])/2,(p[2]+q[2])/2+z*.2];K.tube(m,[p,mid,q],t=>w*(1-.32*t)+(d===0?w*.2*pow(t,4):0),{seg:7,rad:7,tint:d===0?(t=>mix(m.c,0xfff0e8,pow(t,2)*.8)):null});if(d>0){go(q,b-.42-R()*.25,L*.74,w*.7,d-1);go(q,b+.38+R()*.3,L*.7,w*.68,d-1)}};K.at(p,r,1,()=>go(O,0,L,w,dep))};
const reef={
 crest(K){fan(K,{back:false,nu:44,ribs:9});
  for(const s of [-1,1]){branch(K,C.cor,[s*.3,-.66,.04],[0,0,-s*1.05],.42,.075,s>0?3:4,2)}
  K.tube(C.rose,arc(.34,PI*.55,PI*1.45,18,.16,0,-.42),t=>.02+.05*sin(PI*t),{seg:22,rad:8});K.ball(C.pearl,[0,-.44,.4],.24,O,22);for(const s of [-1,1])K.ball(C.pearl,[s*.34,-.56,.26],.095,O,12);
  K.crystal(C.aqua,[0,-.7,.16],[PI,0,0],.12,.34,{tip:.6,seed:4})},
 shard(K){K.ball(M(0xb8fff6,crystal,0,.03,.4),O,[.34,.42,.34],O,16)},
 sword(K){
  grip(K,C.cord,C.rose,C.gold);K.ball(C.pearl,[0,-.15,0],.031,O,20);K.claws(C.rose,[0,-.144,0],[PI,0,0],.03,5);
  const W=.066,edge=t=>{const w=(1-pow(t,3.2))*W;return [.021*sin(t*PI*4)*(.4+t*.8),w,w]};
  K.blade({L:.86,y0:.145,D:.032,edge,n:66,bands:[{u0:0,u1:.24,z0:.95,z1:.72,m:C.aqua,t1:.95,nu:2,crease:20},{u0:.24,u1:.32,z0:.9,z1:.8,m:C.rose,t1:.97,nu:2},{u0:.32,u1:.74,z0:.68,z1:.5,m:C.shell,nu:3},{u0:.74,u1:1,z0:.5,z1:0,m:C.edge,nu:2}]});
  for(const z of [-1,1])for(let i=0;i<5;i++){const t=.1+i*.15,[c,w]=edge(t);K.ball(C.pearl,[c,.145+t*.86,z*.028*(1-.4*t)],.0085*(1-t*.45),O,10)}
  for(const s of [-1,1]){K.tube(C.rose,[[0,.135,0],[s*.06,.115,0],[s*.115,.13,0],[s*.135,.17,0]],t=>.018*pow(1-t,.5)+.003,{seg:18,rad:8});K.ball(C.pearl,[s*.136,.18,0],.0175,O,14);branch(K,C.cor,[s*.055,.118,0],[0,0,-s*1.35],.05,.0125,s>0?5:9,2);branch(K,C.cor2,[s*.03,.15,0],[0,0,-s*.42],.05,.0095,s>0?6:11,2)}
  for(const z of [1,-1])K.at([0,.158,z*.02],[0,z>0?0:PI,0],.05,()=>{fan(K,{back:false,nu:44,ribs:9});K.ball(C.pearl,[0,-.52,.36],.24,O,14)});
 },
 shield(K){
  K.at([0,.02,-.012],O,.365,()=>fan(K,{nu:110,ribs:15,a:0xf0546c,b:0xffe9dc}));
  const A=1.32,n=15,R=a=>1.62*pow(cos(a*.72),.42)*(1+.035*abs(cos(a/A*n*PI/2)))*.365,Y=.02-.84*.365,P=Array.from({length:91},(_,i)=>{const a=(i/90*2-1)*A;return [sin(a)*R(a)*1.004,Y+cos(a)*R(a)*1.004,.018]});K.tube(C.rose,P,.0105,{seg:160,rad:8});
  for(let i=0;i<=15;i++){const a=(i/15*2-1)*A,r=R(a)*1.02;K.ball(i%2?C.pearl:C.gold,[sin(a)*r,Y+cos(a)*r,.024],i%2?.017:.0095,O,12)}
  for(const s of [-1,1]){branch(K,C.cor,[s*.12,-.3,.03],[0,0,-s*1.5],.115,.023,s>0?3:14,3);branch(K,C.cor2,[s*.07,-.33,.05],[0,0,-s*2.1],.085,.017,s>0?8:21,2);K.tube(C.rose,[[0,-.36,.05],[s*.09,-.35,.05],[s*.15,-.29,.05],[s*.13,-.23,.06],[s*.095,-.25,.07]],t=>.0165*pow(1-t,.5)+.002,{seg:22,rad:8})}
  K.at([0,-.2,.14],O,1,()=>{K.ball(C.pearl,O,.078,O,26);K.ring(C.rose,[0,0,-.02],.083,.012,O,{seg:36});for(let i=0;i<8;i++){const a=i/8*PI*2;K.ball(C.gold,[sin(a)*.09,cos(a)*.09,-.012],.0098,O,8)}});
  K.crystal(C.aqua,[0,-.33,.07],[PI-.2,0,0],.034,.12,{tip:.6,seed:4});for(const s of [-1,1])K.crystal(C.aqua,[s*.045,-.335,.06],[PI-.2,0,s*.5],.022,.085,{tip:.6,seed:5});
 },
 wing(K){const W=.066,edge=t=>{const w=(1-pow(t,3.2))*W*(.85+.3*t);return [.02*sin(t*PI*3)+.04*t*t,w,w]};
  K.blade({L:.52,D:.032,edge,n:44,bands:[{u0:0,u1:.24,z0:.95,z1:.72,m:C.aqua,t1:.94,nu:2,crease:20},{u0:.24,u1:.32,z0:.9,z1:.8,m:C.rose,t1:.96,nu:2},{u0:.32,u1:.74,z0:.68,z1:.5,m:C.shell,nu:3},{u0:.74,u1:1,z0:.5,z1:0,m:C.edge,nu:2}]});
  branch(K,C.cor,[-.02,.05,.012],[0,0,.5],.045,.0105,7,2);branch(K,C.cor2,[.03,.06,-.012],[0,0,-.5],.045,.0095,12,2)},
 hub(K){K.tube(C.rose,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.014+.024*sin(PI*t),{seg:20,rad:9});K.at([0,.03,.018],O,.1,()=>reef.crest(K));K.at([0,.03,-.018],[0,PI,0],.1,()=>reef.crest(K))},
 staff(K){
  K.tube(C.teal,[[0,-.58,0],[0,0,0],[0,.6,0]],t=>.0195+.002*t,{seg:16,rad:14});K.tube(C.rose,helix(.0225,-.54,.5,3.5,70),.0062,{seg:110,rad:6});for(let i=0;i<9;i++){const t=(i+.5)/9,a=t*3.5*PI*2+PI;K.ball(C.pearl,[cos(a)*.024,-.54+1.04*t,sin(a)*.024],.0085,O,10)}
  for(const y of [-.57,-.02,.54]){K.lathe(C.rose,[[.0195,y-.02],[.028,y-.013],[.032,y],[.028,y+.013],[.0205,y+.02]],{seg:22,n:10})}
  K.crystal(C.aqua,[0,-.585,0],[PI,0,0],.025,.085,{tip:.65,seed:5});
  for(let i=0;i<4;i++)K.at([0,.56,0],[0,i*PI/2+.5,0],1,()=>branch(K,i%2?C.cor2:C.cor,[.015,0,0],[0,0,-.55],.05,.0125,i+4,1));
  K.at([0,.83,-.012],O,.17,()=>fan(K,{nu:66,ribs:11}));K.tube(C.rose,Array.from({length:51},(_,i)=>{const a=(i/50*2-1)*1.32,r=1.62*pow(cos(a*.72),.42)*(1+.035*abs(cos(a/1.32*11*PI/2)))*.171;return [sin(a)*r,.687+cos(a)*r,.0]}),.0066,{seg:90,rad:6});
  for(const s of [-1,1]){branch(K,C.cor,[s*.03,.655,0],[0,0,-s*1.0],.115,.0205,s>0?3:4,3)}
  K.ball(C.pearl,[0,.745,.052],.05,O,24);K.tube(C.rose,arc(.06,PI*.55,PI*1.45,18,.045,0,.748),t=>.004+.012*sin(PI*t),{seg:22,rad:8});K.lathe(C.rose,[[.02,.58],[.036,.6],[.05,.64],[.036,.662],[.015,.675]],{seg:24,n:14});
 },
 kettle(K){
  pot(K,{body:M(0xffffff,nacre,0,.16),seg:112,metal:C.rose,lid:M(0xffffff,nacre,0,.16),spout:C.rose,handle:C.cor,mod:(a,w)=>1+.085*(pow(abs(cos(a*7)),.6)-.6)*sin(PI*Math.min(1,.06+w)),lidMod:a=>1+.07*(pow(abs(cos(a*7)),.6)-.6),crease:60,tint:(a,w)=>mix(0xe84c68,0xffeadc,Math.max(0,Math.min(1,.02+.8*pow(abs(cos(a*7)),1.2)*(.35+.65*w)+.14*sin(w*26))))});
  for(let i=0;i<14;i++){const a=i/14*PI*2;K.ball(C.pearl,[cos(a)*.121,.1075,sin(a)*.121],.0088,O,10)}
  branch(K,C.cor,[-.255,.045,0],[0,0,1.1],.032,.0105,5,2);branch(K,C.cor2,[-.19,.105,0],[0,0,.25],.03,.009,9,1);branch(K,C.cor,[-.24,-.035,0],[0,0,2.1],.028,.009,6,1);
  for(const s of [1,-1])K.at([0,.02,s*.168],[0,s>0?0:PI,0],.08,()=>reef.crest(K));
  K.claws(C.rose,[0,.172,0],O,.028,5);K.ball(C.pearl,[0,.19,0],.0285,O,18);
 }
};

/* ================= Old Hoarfrost: the last winter. Clear ice, frosted silver, white birch, blue fire inside ================= */
const I={ice:M(0x8cd0ff,crystal,0,.04,.35),deep:M(0x3f98f0,crystal,0,.04,.8),clear:M(0xbfe4ff,crystal,0,.03,.22),silver:M(0xdfe9f4,hammered,1,.3),polish:M(0xeaf2fa,metal,1,.14),snow:M(0xf4faff,coral,0,.8),birch:M(0xc9d3dc,wood,0,.6),cold:M(0x9fe4ff,glow,0,.3,.5),cord:M(0x3c5a86,leather,0,.6)};
const frost={
 crest(K){
  K.spin(6,()=>{K.crystal(I.clear,[0,.1,0],O,.105,.88,{tip:.28,z:.75,seed:6});K.at([0,.0,.02],O,1,()=>{for(const s of [-1,1]){K.crystal(I.ice,[0,.46,0],[0,0,-s*.95],.06,.34,{tip:.45,z:.75,seed:8});K.crystal(I.ice,[0,.68,0],[0,0,-s*.95],.042,.2,{tip:.5,z:.75,seed:9})}})});
  K.spin(6,()=>K.crystal(I.deep,[0,.12,.02],[.18,0,0],.07,.36,{tip:.5,seed:4}),PI/6);
  K.at([0,0,.02],[PI/2,0,0],1,()=>K.lathe(I.silver,[[.2,-.06],[.25,-.05],[.27,.02],[.24,.09],[.18,.1]],{seg:6,n:10,crease:20}));K.gem(I.deep,[0,0,.17],[PI/2,0,0],.17,{n:6});
 },
 shard(K){K.crystal(I.clear,[0,-.35,0],O,.16,.95,{tip:.45,base:1,seed:6});K.crystal(I.ice,[.05,-.3,.02],[0,0,-.6],.1,.5,{tip:.5,base:1,seed:9})},
 sword(K){
  grip(K,I.cord,I.silver,I.polish);K.crystal(I.deep,[0,-.12,0],[PI,0,0],.026,.078,{tip:.6,seed:5});K.ring(I.silver,[0,-.126,0],.027,.007,[PI/2,0,0],{seg:18,rad:6});
  /* one long crystal, cut into uneven steps */
  const st=(t,a)=>{const s=t*4.2+a,f=s%1;return 1-.13*(f>.72?(f-.72)/.28:0)},edge=t=>{const w=(t<.24?.5+t*1.95:pow((1-t)/.76,.85)*.97)*.086;return [.004*sin(t*11),w*st(t,.1),w*st(t,.55)]};
  K.blade({L:.87,y0:.15,D:.046,edge,n:46,thick:t=>1-.55*t,bands:[{u0:0,u1:.2,z0:.62,z1:.5,m:I.deep,t0:.03,t1:.92,nu:1,crease:12},{u0:.2,u1:.56,z0:1,z1:.7,m:I.ice,nu:1,crease:12},{u0:.56,u1:1,z0:.7,z1:0,m:I.clear,nu:2,crease:14}]});
  const R=rng(9);for(let i=0;i<8;i++){const s=i%2?1:-1,t=.02+i*.075,[c,l,r]=edge(t);K.crystal(i%3?I.ice:I.clear,[c+s*(s<0?l:r)*.55,.15+t*.87,(R()-.5)*.03],[(R()-.5)*.5,0,-s*(.55+.3*R())],.0145+.006*R(),.095-.05*t+.03*R(),{tip:.5,seed:i+2})}
  for(const s of [-1,1]){K.tube(I.silver,[[0,.138,0],[s*.06,.13,0],[s*.115,.142,0],[s*.142,.17,0]],t=>.0205*pow(1-t,.4)+.004,{seg:16,rad:6,crease:25});K.crystal(I.ice,[s*.13,.155,0],[0,0,-s*.75],.0205,.092,{tip:.55,seed:7});K.crystal(I.clear,[s*.1,.135,.006],[0,0,-s*1.9],.014,.07,{tip:.55,seed:8});K.crystal(I.clear,[s*.055,.125,0],[0,0,-s*2.6],.0125,.055,{tip:.6,seed:3})}
  for(const z of [1,-1])K.at([0,.145,z*.026],[0,z>0?0:PI,0],.052,()=>frost.crest(K));K.ball(I.silver,[0,.14,0],[.034,.028,.024]);
 },
 shield(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(I.silver,[[.002,-.03],[.2,-.03],[.33,-.012]],{seg:6,n:8,flip:true,crease:20});K.lathe(M(0x5ab0f4,crystal,0,.05,.5),[[.31,0],[.24,.022],[.12,.036],[.002,.04]],{hard:1,seg:12,crease:8})});
  const R=rng(31);K.spin(6,i=>{K.crystal(I.ice,[0,.07,.03],[-.07,0,0],.098,.385,{tip:.3,z:.42,seed:6+i});K.crystal(I.clear,[0,.1,.052],[-.08,0,0],.045,.27,{tip:.4,z:.5,seed:3+i});for(const s of [-1,1])K.crystal(I.clear,[s*.05,.19,.03],[-.05,0,-s*.55],.036,.2,{tip:.42,z:.5,seed:9+i})});
  K.spin(6,i=>{K.crystal(I.deep,[0,.12,.026],[-.06,0,0],.062,.25,{tip:.35,z:.45,seed:14+i});K.tube(I.silver,[[-.135,.262,.026],[0,.302,.036],[.135,.262,.026]],.0125,{seg:10,rad:6,crease:25});K.crystal(I.clear,[(R()-.5)*.05,.3,.02],[0,0,(R()-.5)*.5],.026,.095,{tip:.5,seed:20+i});K.ball(I.polish,[0,.303,.046],.0125,O,10)},PI/6);
  K.at([0,0,.075],O,.15,()=>frost.crest(K));
 },
 wing(K){const st=(t,a)=>{const s=t*3.2+a,f=s%1;return 1-.14*(f>.72?(f-.72)/.28:0)},edge=t=>{const w=(t<.24?.55+t*1.8:pow((1-t)/.76,.85)*.98)*.078;return [.05*t*t,w*st(t,.1),w*st(t,.55)]};
  K.blade({L:.53,D:.042,edge,n:34,thick:t=>1-.55*t,bands:[{u0:0,u1:.2,z0:.62,z1:.5,m:I.deep,t0:.03,t1:.9,nu:1,crease:12},{u0:.2,u1:.56,z0:1,z1:.7,m:I.ice,nu:1,crease:12},{u0:.56,u1:1,z0:.7,z1:0,m:I.clear,nu:2,crease:14}]});
  for(let i=0;i<4;i++){const s=i%2?1:-1,t=.08+i*.13,[c,l,r]=edge(t);K.crystal(i%2?I.ice:I.clear,[c+s*(s<0?l:r)*.55,t*.53,.004*s],[.1*s,0,-s*.65],.0145,.085-.05*t,{tip:.5,seed:i+2})}},
 hub(K){K.tube(I.silver,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.016+.026*sin(PI*t),{seg:14,rad:6,crease:25});K.at([0,.012,.03],O,.095,()=>frost.crest(K));K.at([0,.012,-.03],[0,PI,0],.095,()=>frost.crest(K))},
 staff(K){
  K.tube(I.birch,[[0,-.6,0],[.005,-.15,.003],[-.004,.2,0],[0,.6,0]],t=>.021+.0025*sin(t*21),{seg:34,rad:11});K.tube(I.polish,helix(.0245,-.42,.45,3,60),.005,{seg:90,rad:6});
  for(const y of [-.56,-.4,.0,.46]){K.lathe(I.silver,[[.021,y-.02],[.031,y-.013],[.035,y],[.031,y+.013],[.021,y+.02]],{seg:6,n:8,crease:20})}
  K.crystal(I.deep,[0,-.59,0],[PI,0,0],.027,.09,{tip:.6,seed:5});K.lathe(I.silver,[[.022,.55],[.042,.575],[.06,.62],[.05,.65],[.02,.66]],{seg:6,n:12,crease:20});
  const R=rng(12);for(let i=0;i<7;i++){const a=i/7*PI*2;K.at([cos(a)*.03,.61,sin(a)*.03],[0,-a,0],1,()=>K.crystal(i%2?I.ice:I.clear,O,[0,0,-.42-.35*R()],.023+.007*R(),.17+.08*R(),{tip:.45,seed:i+2}))}
  for(let i=0;i<6;i++){const a=i/6*PI*2+.4;K.at([cos(a)*.03,.6,sin(a)*.03],[0,-a,0],1,()=>K.crystal(I.clear,O,[0,0,-1.25-.3*R()],.0135,.085+.04*R(),{tip:.5,seed:i+12}))}
  K.crystal(I.deep,[0,.62,0],O,.046,.4,{tip:.34,seed:21});K.at([0,.83,0],[.12,0,0],1,()=>{K.ring(I.polish,O,.142,.0085,[0,0,PI/6],{seg:6,rad:6});K.spin(6,()=>{K.crystal(I.clear,[0,.13,0],O,.0195,.095,{tip:.5,seed:4});for(const s of [-1,1])K.crystal(I.ice,[0,.158,0],[0,0,-s*.95],.0105,.052,{tip:.5,seed:5})})});
 },
 kettle(K){
  pot(K,{body:M(0x9cc4ea,hammered,.9,.3),metal:I.polish,lid:I.silver,spout:I.polish,handle:I.silver});
  const R=rng(6);for(let i=0;i<20;i++){const a=i/20*PI*2+R()*.2;K.crystal(i%3?I.clear:I.ice,[cos(a)*.164,.052+R()*.008,sin(a)*.164],[PI,0,0],.0105+.004*R(),.045+.065*R(),{tip:.7,seed:i+2,n:5})}
  K.lathe(I.snow,[[.163,.04],[.172,.05],[.16,.07],[.132,.096],[.112,.1]],{seg:60,n:14,mod:a=>1+.012*sin(a*7)+.008*sin(a*17),lift:(a,w)=>-(1-w)*(.012+.012*sin(a*5)+.008*sin(a*13)),crease:70});K.lathe(I.snow,[[.075,.15],[.06,.163],[.03,.174],[.002,.177]],{seg:30,n:8,mod:a=>1+.05*sin(a*6)});
  for(const s of [1,-1])K.at([0,-.022,s*.172],[0,s>0?0:PI,0],.078,()=>frost.crest(K));
  for(let i=0;i<5;i++){const a=i/5*PI*2;K.at([cos(a)*.01,.168,sin(a)*.01],[0,-a,0],1,()=>K.crystal(I.ice,O,[0,0,-.55],.0095,.048,{tip:.55,seed:i+3}))}K.crystal(I.deep,[0,.168,0],O,.0165,.082,{tip:.5,seed:8});
  for(let i=0;i<4;i++)K.crystal(I.clear,[-.215-.012*i,.098-.022*i,0],[PI,0,0],.0065,.03+.02*(i%2),{tip:.7,seed:i+4,n:5});
 }
};
export const SMITH={silk,thorn,ember,gale,coral:reef,frost};
/* every form a family can take */
export function sculpt(K,fam,form){
 const F=SMITH[fam];
 if(form==='boomerang'){for(const s of [0,1])K.at(O,[0,s?PI:0,0],1,()=>K.at([.03,-.022,0],[0,0,-1.02],1,()=>F.wing(K)));F.hub(K)}
 else F[form==='gem'?'shard':form](K);
}
