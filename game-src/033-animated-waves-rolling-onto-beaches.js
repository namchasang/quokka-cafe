// ---------- animated waves rolling onto the beaches ----------
function makeWaveTex(){const d=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const v=Dg[j*GW+i];d[j*GW+i]=Math.round(clamp((v+6)/9,0,1)*255);}const t=new THREE.DataTexture(d,GW,GH,THREE.LuminanceFormat,THREE.UnsignedByteType);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}
const waveTex=makeWaveTex();
const waveMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tD:{value:waveTex},uT:{value:0},uB:{value:new THREE.Vector4(TB.x1,TB.z1,TB.x2-TB.x1,TB.z2-TB.z1)},uL:{value:1},uSurf:{value:new THREE.Vector2(82,11)},uMir:{value:1}},
  vertexShader:'uniform float uMir;varying vec2 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=vec2(w.x*uMir,w.z);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:['uniform sampler2D tD;uniform float uT;uniform vec4 uB;uniform float uL;uniform vec2 uSurf;varying vec2 vW;',
   'void main(){vec2 uv=(vW-uB.xy)/uB.zw;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)discard;float d=texture2D(tD,uv).r*9.-6.;if(d>.2)discard;',
   'float surf=1.+1.4*exp(-dot(vW-uSurf,vW-uSurf)/40.);float wob=sin(vW.x*.7+uT*.6)*.25+sin(vW.y*.9-uT*.4)*.2;',
   'float ph=fract(-d*.38/surf+uT*.2+wob*.12);float crest=smoothstep(.78,.93,ph)*(1.-smoothstep(.95,1.,ph));float band=smoothstep(-5.*surf,-.6,d)*(1.-smoothstep(-.1,.18,d));',
   'float sw=.5+.5*sin(uT*.9+vW.x*.15+vW.y*.1);float swash=(1.-smoothstep(0.,.32,abs(d+.05+sw*.35)))*.85;float a=max(crest*band*(.7+.3*surf),swash*step(d,.12));',
   'if(a<.02)discard;gl_FragColor=vec4(vec3(.96,.99,1.)*uL,min(1.,a*1.05));}'].join('\n')});
const waves=flat(TB.x2-TB.x1,TB.z2-TB.z1,waveMat,(TB.x1+TB.x2)/2,-.1,(TB.z1+TB.z2)/2);waves.receiveShadow=false;waves.renderOrder=2;

// potted plants on deck
[[-4.6,3.1],[4.6,3.1],[-4.5,-1.9],[4.5,-1.9]].forEach(([x,z])=>{box(.45,.4,.45,new THREE.MeshLambertMaterial({color:0xc46a3c}),x,.36,z);const v=bushVariants[0];const g=new THREE.PlaneGeometry(1.1,.7);g.translate(0,.5,0);const m=new THREE.Mesh(g,v.m);m.customDepthMaterial=v.d;m.castShadow=true;m.position.set(x,.3,z);scene.add(m);BB.push(m);col(x-.25,z-.25,x+.25,z+.25);});

// ---------- Rottnest details ----------
function outlineCanvas(c,rgb){const x=c.getContext('2d'),W=c.width,H=c.height,img=x.getImageData(0,0,W,H),d=img.data,out=new Uint8ClampedArray(d);
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){const k=(py*W+px)*4;if(d[k+3])continue;let n=false;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const X=px+a,Y=py+b;if(X>=0&&Y>=0&&X<W&&Y<H&&d[(Y*W+X)*4+3])n=true;});if(n){out[k]=rgb[0];out[k+1]=rgb[1];out[k+2]=rgb[2];out[k+3]=255;}}
  img.data.set(out);x.putImageData(img,0,0);return c;}
function pineVariant(){const r=mulberry32(404);const W=24,H=52,c=mk(W,H),x=c.getContext('2d');x.fillStyle='#3a2416';x.fillRect(10,40,4,12);x.fillStyle='#6b4428';x.fillRect(11,40,2,12);
  const cols=['#1f4430','#2c5a3c','#3d7048','#5d8f57'];
  for(let py=1;py<44;py++){const tier=(py%7)/7;const hw=Math.min(11,(py/44)*10*(.7+tier*.5)+1);for(let px=0;px<W;px++){const dx=px-11.5;if(Math.abs(dx)>hw)continue;if(r()<.1&&Math.abs(dx)>hw-1.5)continue;
    const sh=(-dx/hw)*.6+(1-tier)*.35;let idx=sh>.55?3:sh>.15?2:sh>-.25?1:0;if(r()<.1)idx=Math.max(0,idx-1);x.fillStyle=cols[idx];x.fillRect(px,py,1,1);}}
  outlineCanvas(c,[22,40,28]);const t=ctex(c);
  return{t,w:2.5,h:5.4,m:new THREE.MeshLambertMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,emissive:new THREE.Color(.12,.12,.1),emissiveMap:t}),f:new THREE.MeshLambertMaterial({map:t,alphaTest:.02,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}),d:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.5})};}
function tussockCanvas(seed,cols){const r=mulberry32(seed);const c=mk(14,10),x=c.getContext('2d');for(let i=0;i<18;i++){const bx=2+r()*10|0,h=3+r()*6|0,lean=(r()-.5)*1.8;x.fillStyle=cols[i%cols.length];for(let k=0;k<h;k++)x.fillRect(Math.round(bx+lean*k/h*2),9-k,1,1);}x.fillStyle=cols[0];x.fillRect(3,9,8,1);return c;}
const tussockMats=[tussockCanvas(301,['#5f8a3e','#7fa651','#a7c46d']),tussockCanvas(302,['#6d8f68','#93b48a','#c2d6a8']),tussockCanvas(303,['#8c9a52','#b4b867','#d6d08a'])].map(cv=>{const t=ctex(cv);return new THREE.MeshLambertMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,emissive:new THREE.Color(.12,.12,.1),emissiveMap:t});});
tussockMats.forEach(m=>DECOR_MATS.add(m));
for(let i=0,n=0;i<2200&&n<160;i++){const x=-15+R()*63,z=-11.5+R()*25;const dd=landD(x,z);if(dd<.25||pathD(x,z)<.9||inGarden(x,z))continue;
  if(x>-5.6&&x<5.6&&z>-5.4&&z<4)continue;if(x>4&&x<36&&Math.abs(z)<.95)continue;if(x>38.5&&z<-5.8)continue;if(Math.hypot(x-33.5,z+6.3)<1.8)continue;if(x<-12.4&&z>4&&z<6)continue;
  const sandy=dd<1.3||z>9||(x>32&&z>4);const mi=sandy?1:(R()<.5?0:2);const s=.7+R()*.6;const g=new THREE.PlaneGeometry(1.1*s,.8*s);g.translate(0,.4*s,0);const m=new THREE.Mesh(g,tussockMats[mi]);m.position.set(x,0,z);scene.add(m);BB.push(m);n++;}
// limestone outcrops
const limeMat=new THREE.MeshLambertMaterial({color:0xe6dbc2,flatShading:true}),limeDark=new THREE.MeshLambertMaterial({color:0xc8b898,flatShading:true});
function outcrop(x,z,n,collide){for(let i=0;i<n;i++){const s=.35+R()*.7;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),R()<.55?limeMat:limeDark);m.position.set(x+(R()-.5)*1.7,s*.3,z+(R()-.5)*1.1);m.scale.y=.5+R()*.4;m.rotation.set(R(),R()*3,R());m.castShadow=m.receiveShadow=true;scene.add(m);}if(collide)col(x-1.1,z-.7,x+1.1,z+.7);}
for(let i=0,n=0;i<3000&&n<24;i++){const x=-16+R()*66,z=-13+R()*29;const d=landD(x,z);if(d<-.7||d>.35)continue;if(z>8&&x>-8&&x<46)continue;if(x<-11&&Math.abs(z-5)<2.5)continue;outcrop(x,z,2+(R()*3|0),false);n++;}
[[17,-6.6],[26,-6.2],[40.5,1.2]].forEach(([x,z])=>outcrop(x,z,3,true));
// bikes (no cars on Rottnest)
function bikeCanvas(fc){const c=mk(24,14),x=c.getContext('2d');const P=(a,b,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),1,1);};
  const wheel=(cx,cy)=>{for(let a=0;a<64;a++){const t=a/64*6.283;P(cx+Math.cos(t)*4.4,cy+Math.sin(t)*4.4,'#24242a');}P(cx,cy,'#9a9aa0');};
  const line=(x0,y0,x1,y1,col)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2);for(let i=0;i<=n;i++)P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,col);};
  wheel(5,8.6);wheel(18,8.6);line(5,8.6,10,8.6,fc);line(10,8.6,16,3.5,fc);line(5,8.6,9,3.5,fc);line(9,3.5,16,3.5,fc);line(16,3.5,18,8.6,fc);line(9,3.5,8.5,1.5,fc);line(16,3.5,16.5,1,'#24242a');
  x.fillStyle='#3a2a20';x.fillRect(6,1,5,1);x.fillStyle='#24242a';x.fillRect(15,0,4,1);x.fillStyle='#c8b48a';x.fillRect(18,2,4,3);return c;}
box(2.6,.08,.08,new THREE.MeshLambertMaterial({color:0x9aa0a8}),7.4,.55,2.75);[6.2,8.6].forEach(x=>box(.08,.55,.08,new THREE.MeshLambertMaterial({color:0x9aa0a8}),x,.28,2.75));
