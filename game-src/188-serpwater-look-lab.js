// ---------- Serpentine water on the other maps (Paul, 20 Dec 2026: 'ระบบน้ำใน serpentine map สวยมาก เอาไปใช้กับ map ต่อสู้อื่นได้เลย ขอ looklab แต่ละ map ให้ผมดู') ----------
// Look Lab ?serpwater (remembered qc-serpwater, ?noserpwater clears), SERPWATER_LIVE=false. On the freshwater edge maps (Fern Falls pool and creek,
// Valley Bridge river, Mill Lake, Dam Lookout reservoir) the Water Sea Engine's surface is hidden and its pre-pass skipped; a surface drawn with
// the Stream & Falls Engine's own water shader (lush: teal deep water, green-gold shallows, flow-map ripples pushed downstream, sky at low angles,
// white water where it runs fast, foam where it meets the bank) is laid at the map's water level over every cell where the ground is under it.
// Flow per map (FLOW): a direction for rivers, a spread from the falls for pools. The sea maps (coast, harbour, outpost) keep the Water Sea Engine.
// window.__SERPWATER {on, maps, built}.
var SERPWATER_LIVE=false;
(()=>{const q=location.search+location.hash;try{if(/[?&#]noserpwater\b/.test(q))localStorage.removeItem('qc-serpwater');else if(/[?&#]serpwater\b/.test(q))localStorage.setItem('qc-serpwater','1');}catch(e){}
  let on=SERPWATER_LIVE;try{on=on||localStorage.getItem('qc-serpwater')==='1';}catch(e){}if(/[?&#]noserpwater\b/.test(q))on=false;
  const SW={on,maps:{},built:{}};window.__SERPWATER=SW;if(typeof EDGES==='undefined')return;
  /* flow field per map, map-local: returns [fx,fz,foam] */
  const FLOW={
    fern:(x,z)=>{const dx=x-16,dz=z+30,d=Math.hypot(dx,dz)||1;if(x>20&&z>-24)return[.95,.3,.22];/* the creek out east */return[dx/d*.5,dz/d*.5,Math.max(.05,.7-d*.06)];},
    tgorge:(x,z)=>[1,.05,.18],
    tlow:(x,z)=>{if(z<-20)return[0,1,.2];/* the mill stream comes in from the north */return[.12,.06,.03];},
    sdam:(x,z)=>[.1,.04,.02]};
  SW.maps=FLOW;
  const WU={uT:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,
    vertexShader:'attribute float depth;attribute float foam;attribute vec2 flow;varying float vD;varying float vF;varying vec2 vFl;varying vec3 vW;void main(){vD=depth;vF=foam;vFl=flow;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uT;varying float vD;varying float vF;varying vec2 vFl;varying vec3 vW;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float N2(vec2 p){return n2(p*1.1)*.6+n2(p*2.3+7.)*.4;}
    void main(){float d=max(vD,0.);vec2 fl=vFl;float sp=mix(.6,2.8,vF);vec2 p=vW.xz;
      float t0=fract(uT*.22),t1=fract(uT*.22+.5),wb=abs(t0*2.-1.);
      float rip=mix(N2(p*1.2-fl*t0*sp*2.),N2(p*1.2-fl*t1*sp*2.+3.7),wb);
      float st=mix(N2(p*2.4-fl*t0*sp*4.),N2(p*2.4-fl*t1*sp*4.+5.1),wb);
      vec3 bed=vec3(.20,.50,.40),deep=vec3(.03,.30,.32),sky=vec3(.5,.78,.85);
      vec3 c=mix(bed,deep,smoothstep(.04,1.4,d));float fr=pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),3.);
      c=mix(c,sky,.06+.5*fr+.12*smoothstep(.55,.85,rip));c+=vec3(.6)*pow(rip,12.)*.8;
      float f=vF*smoothstep(.55,.8,st)*.8+vF*vF*vF*.3;
      f+=(1.-smoothstep(.0,.12,vD))*.3*smoothstep(.35,.7,.4+rip*.3);
      c=mix(c,vec3(.9,.93,.95),clamp(f,0.,1.));
      float al=smoothstep(0.,.2,vD)*mix(.84,.97,clamp(f,0.,1.));if(al<.01)discard;gl_FragColor=vec4(c,al);
      gl_FragColor=LinearTosRGB(gl_FragColor);
    }`});
  SW.mat=mat;SW.WU=WU;/* the material is shared with other parts (Fern Falls 2's brook) even while the lab is off */
  if(!on){let l0=performance.now();(function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,700);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);const n=performance.now();WU.uT.value+=Math.min(.1,(n-l0)/1000);l0=n;};})();return;}
  function build(k,C){const F=FLOW[k],H=(C.H||50)+4,st=.6,N=Math.ceil(H*2/st)+1,WL=C.WL==null?-1.4:C.WL;
    const gy=(x,z)=>{try{return C.I?C.I.heightAt(x,z):C.gH(x,z);}catch(e){return C.gH(x,z);}};
    const G=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)G[j*N+i]=gy(-H+i*st,-H+j*st);
    const map=new Int32Array(N*N).fill(-1),pos=[],dep=[],foa=[],flo=[],ix=[];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k2=j*N+i;let near=false;for(let b=-1;b<=1&&!near;b++)for(let a=-1;a<=1&&!near;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=N||jj>=N)continue;if(G[jj*N+ii]<WL)near=true;}
      if(!near)continue;const x=-H+i*st,z=-H+j*st,f=F(x,z);map[k2]=pos.length/3;pos.push(x,WL+.02,z);dep.push(WL-G[k2]);foa.push(f[2]);flo.push(f[0],f[1]);}
    for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=map[j*N+i],b=map[j*N+i+1],c=map[(j+1)*N+i],d=map[(j+1)*N+i+1];if(a<0||b<0||c<0||d<0)continue;if(Math.max(dep[a],dep[b],dep[c],dep[d])<0)continue;ix.push(a,c,b,b,c,d);}
    if(!ix.length){SW.built[k]=0;return null;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('depth',new THREE.Float32BufferAttribute(dep,1));
    g.setAttribute('foam',new THREE.Float32BufferAttribute(foa,1));g.setAttribute('flow',new THREE.Float32BufferAttribute(flo,2));g.setIndex(ix);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);m.renderOrder=2;m.name='serpwater_'+k;m.__pxSkip=1;m.__islKeep=1;C.R.add(m);SW.built[k]=ix.length/6;return m;}
  /* after the edge maps' own pre-pass hook: hide the Water Sea surface, skip its pre-pass, show ours */
  let last=performance.now();
  function pre(){const now=performance.now();WU.uT.value+=Math.min(.1,(now-last)/1000);last=now;
    let k=null;try{k=zoneOf(camTarget.x);}catch(e){}const C=k&&EDGES.maps[k];if(!C||!FLOW[k]||!C.R)return;
    if(!C.SWM&&C.SWM!==null){C.SWM=build(k,C);if(C.SEA&&C.SWM){const p0=C.SEA.pre;C.SEA.__pre0=p0;C.SEA.pre=function(){};}}
    if(C.SWM&&C.SEA)C.SEA.mesh.visible=false;}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,700);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){console.warn('serpwater',e);}};})();
})();
