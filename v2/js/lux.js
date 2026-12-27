/* Light that every material shares: shadow of the whole map beyond the sharp near picture, shade of the sky between and under things,
   haze that takes the colour of the sky it stands before, bright places that keep their colour. Goes in before the first material is made. */
(()=>{'use strict';const T=THREE,Cn=T.ShaderChunk,SL=T.ShaderLib;
const px=()=>{const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);t.needsUpdate=true;return t;};
const LU={lxV:{value:new T.Matrix4()},lxR:{value:new T.Vector4(1,1,1,1)},lxK:{value:new T.Vector4()},lxM:{value:new T.Matrix4()},lxS:{value:px()},lxZ:{value:2048},lxA:{value:px()},lxB:{value:new T.Vector4(1,0,0,0)},/* soft edges on the highest level: on, how far to look for what throws the shadow (part of the picture), how fast an edge grows with that distance */lxQ:{value:new T.Vector3(0,.0095,.1077)},lxG:{value:new T.Color(0,0,0)},lxD:{value:new T.Vector3(0,1,0)},lxH:{value:new T.Vector4(0,0,0,0)},/* where this map lies in the greater one it is part of (metres south) */lxO:{value:0},
/* a room whose light was worked out beforehand (js/inlight.js): on, the fire's flicker, -, how much of the lamp overhead things keep; the grid; the picture of its floor; its walls; what shines back from polished things */ivK:{value:new T.Vector4(0,1,0,1)},ivO:{value:new T.Vector4()},ivN:{value:new T.Vector4(1,1,1,1)},ivQ:{value:new T.Vector4(1,1,1,1)},ivB:{value:new T.Vector4()},ivG:{value:new T.Vector4()},ivC:{value:new T.Vector3(1,.4,.12)},ivA:{value:new T.Vector4()},ivZ:{value:new T.Vector4()},ivP:{value:new T.Vector4()},/* the rooms behind the north wall of the pub: on, height of their floor, how far up the one who plays is */ivX:{value:new T.Vector4()},ivT:{value:px()},ivL:{value:px()},ivE:{value:px()}};
const L=window.LUX={U:LU,k:new T.Vector4(0,0,1,1),scene:null};
const PARS=`#ifndef LXD
#define LXD
uniform mat4 lxV,lxM;uniform vec4 lxR,lxK,lxB,lxH;uniform sampler2D lxS,lxA;uniform float lxZ,lxO;uniform vec3 lxG,lxD,lxQ;
/* where in the world this pixel is, from its place on the screen */
vec3 lxP(){float z=1./gl_FragCoord.w;vec2 n=(gl_FragCoord.xy*lxR.xy*2.-1.)*lxR.zw;return (lxV*vec4(n*z,-z,1.)).xyz;}
/* sky that is hidden by what stands round about: mean heights over three widths (metres over the ground), and the ground */
float lxShade(vec3 p){if(lxK.y<=0.)return 1.;vec2 u=(p.xz-lxB.zw)*lxB.x+.5;if(u.x<.004||u.x>.996||u.y<.004||u.y>.996)return 1.;vec4 h=texture2D(lxA,u);float y=max(p.y-h.a,0.);vec3 o=max(h.rgb-y,0.);o=o/(o+vec3(.55,1.7,5.));return 1.-lxK.y*min(.92,o.x*.34+o.y*.36+o.z*.46);}
vec3 lxFog(vec3 c,vec3 d){float s=max(dot(d,lxD),0.);return c+lxG*(pow(s,5.)*.22+pow(s,28.)*.30)*lxK.z;}
uniform vec4 ivK,ivO,ivN,ivQ,ivB,ivG,ivA,ivZ,ivP,ivX;uniform vec3 ivC;uniform sampler2D ivT,ivL,ivE;
/* the light of a room: a grid of points, at each the light that comes from six sides (blocks 0 to 5) and that of the fire alone (6, 7); on the floor a picture of its own */
vec3 ivS(float d,vec3 g,float j){vec2 t=(vec2(mod(j,ivN.w)*ivN.x,(floor(j/ivN.w+.001)+d*ivQ.x)*ivN.z)+clamp(g.xz,vec2(0.),ivN.xz-1.)+.5)*ivQ.yz;vec3 l=texture2D(ivT,t).rgb;return l*l;}
vec3 ivD(float d,vec3 g){float j=floor(g.y);return mix(ivS(d,g,j),ivS(d,g,min(j+1.,ivN.y-1.)),g.y-j);}
/* a lamp at a: warm, soft, no harder than the paper shade it stands in */
vec3 ivLm(vec3 p,vec3 n,vec3 a,vec3 c,float r){vec3 d=a-p;float l=dot(d,d);d*=inversesqrt(l+1e-4);return c*(.30+.70*max(dot(n,d),0.))/(1.+l/(r*r));}
/* rooms that were built after the light of the hall had been worked out: lantern, bedside lamp, evening in the window, for one of them the cold glow of the table */
vec3 ivRoom(vec3 p,vec3 n){float w=p.x<0.?0.:1.,y=ivX.y;vec3 c=vec3(.40,.315,.225)*(.80+.20*n.y+.12*n.z)*(1.-.30*smoothstep(y+2.3,y+3.0,p.y));
 vec3 L=mix(vec3(-1.72,y+2.05,-9.6),vec3(3.92,y+2.05,-12.4),w),B=mix(vec3(-5.12,y+.95,-17.09),vec3(2.37,y+.95,-17.09),w),W=mix(vec3(-3.02,y+1.9,-17.2),vec3(3.90,y+1.9,-17.2),w);
 c+=ivLm(p,n,L,vec3(1.25,.86,.50),2.1)*(1.+.03*sin(ivK.y*40.));c+=ivLm(p,n,B,vec3(.95,.60,.30),1.15);c+=ivLm(p,n,W,vec3(1.05,.72,.42),2.3);if(w<.5)c+=ivLm(p,n,vec3(-3.92,y+1.7,-12.55),vec3(.46,.62,.74),1.5);
 /* corners and the foot of the walls */vec2 q=mix(vec2(-7.6,-.25),vec2(.25,7.6),w);float e=min(min(p.x-q.x,q.y-p.x),min(p.z+17.6,-8.45-p.z)),f=min(p.y-y,y+3.02-p.y);return c*(.70+.30*smoothstep(0.,.55,max(e,0.)+.05))*(.76+.24*smoothstep(0.,.50,max(f,0.)+.05));}
vec3 ivLight(vec3 p,vec3 n){if(ivX.x>.5&&p.z<-8.24)return ivRoom(p,n);if(p.y<ivG.z&&p.y>-.2&&n.y>.75){vec2 u=(p.xz-ivB.xy)*ivB.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){u.y=clamp(u.y,.002,.998);vec3 l=texture2D(ivL,vec2(u.x,u.y*ivG.w)).rgb;float f=texture2D(ivL,vec2(u.x*.5,ivG.w+u.y*ivG.w*.5)).r;return l*l*ivG.x+ivC*(f*f*ivG.y*ivK.y);}}
 vec3 g=(p-ivO.xyz)*ivO.w;g.y=clamp(g.y,0.,ivN.y-1.);vec3 q=n*n,s=step(vec3(0.),n);vec3 c=(ivD(1.-s.x,g)*q.x+ivD(3.-s.y,g)*q.y+ivD(5.-s.z,g)*q.z)*ivQ.w;vec3 a=ivD(6.,g),b=ivD(7.,g);if(ivX.z>0.&&p.y>3.2)c+=vec3(.30,.225,.145)*(.75+.25*n.y)*ivX.z*smoothstep(3.2,3.5,p.y);return c+ivC*(((s.x>.5?a.r:a.g)*q.x+(s.y>.5?a.b:b.r)*q.y+(s.z>.5?b.g:b.b)*q.z)*ivP.w*ivK.y);}
/* what lies in direction R of a thing at p, between the walls of the room; lod = how blurred */
vec3 ivEnv(vec3 p,vec3 R,float lod){vec3 q=R+vec3(1e-4),a=(ivZ.xyz-p)/q,b=(ivA.xyz-p)/q,m=max(a,b);float d=max(.1,min(min(m.x,m.y),m.z));q=normalize(p+R*d-ivP.xyz);vec3 l=texture2DLodEXT(ivE,vec2(atan(q.x,-q.z)*.15915494+.5,acos(clamp(q.y,-1.,1.))*.31830989),lod).rgb;return l*l*ivZ.w;}
vec3 lxTone(vec3 c){if(lxK.w<=0.)return c;float l=max(c.r,max(c.g,c.b));if(l>.60){float n=.60+.42*(1.-exp(-(l-.60)/.62));c*=n/l;c=mix(c,vec3(n),.10*smoothstep(.8,2.2,l));}return c;}
#endif
`;
/* a number that is no number, or one below nothing, stays in a deep buffer as a black speck: none may leave a surface (the corners of a smoothed edge reach past the edge of a triangle) */Cn.encodings_fragment='gl_FragColor=clamp(gl_FragColor,vec4(0.),vec4(3e4,3e4,3e4,1.));\n'+Cn.encodings_fragment;
Cn.fog_pars_fragment=PARS+Cn.fog_pars_fragment;
/* the haze goes on after the screen curve, so its colour takes the same curve; it is deepest near the ground and thins with height */
Cn.fog_fragment=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
	#else
		float fogFactor=smoothstep(fogNear,fogFar,fogDepth);
		if(lxH.x>0.){float lq=max(fogDepth-lxH.x,0.);fogFactor=(1.-exp(-lq/lxH.y))*lxH.z;}
	#endif
	vec3 lfc=fogColor;if(lxK.z>0.&&fogFactor>.002){vec3 lp=lxP();lfc=lxFog(fogColor,normalize(lp-lxV[3].xyz));if(lxH.w>0.)fogFactor*=exp(-max(lp.y,0.)/lxH.w);}
	gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(lfc,1.)).rgb,fogFactor);
#endif
`;
Cn.shadowmap_pars_fragment=PARS+Cn.shadowmap_pars_fragment.replace('float getShadow(',`#ifndef LXF
#define LXF
	float lxFar(){vec3 q=(lxM*vec4(lxP(),1.)).xyz;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float b=q.z-.0011;vec2 t=q.xy*lxZ-.5,i=floor(t)+.5,f=t+.5-i;
	 float a0=step(b,unpackRGBAToDepth(texture2D(lxS,i/lxZ))),a1=step(b,unpackRGBAToDepth(texture2D(lxS,(i+vec2(1.,0.))/lxZ))),a2=step(b,unpackRGBAToDepth(texture2D(lxS,(i+vec2(0.,1.))/lxZ))),a3=step(b,unpackRGBAToDepth(texture2D(lxS,(i+1.)/lxZ)));return mix(mix(a0,a1,f.x),mix(a2,a3,f.x),f.y);}
#endif
	float getShadow(`);
{const s=Cn.shadowmap_pars_fragment,a=s.indexOf('float getShadow('),b=s.indexOf('return shadow;',a);
 Cn.shadowmap_pars_fragment=s.slice(0,b)+`if(lxQ.x>0.&&frustumTest){/* sharp where it touches, soft where it falls from high up */float zr=shadowCoord.z,an=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),bs=0.,bn=0.;
		for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*lxQ.y,a=an+float(i)*2.399963;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r));if(d<zr-.0004){bs+=d;bn+=1.;}}
		if(bn<.5)shadow=1.;else{float pn=clamp((zr-bs/bn)*lxQ.z,.9/shadowMapSize.x,lxQ.y),q=0.;for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.)*pn,a=an+float(i)*2.399963;q+=step(zr,unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r)));}shadow=q/24.;}}
		`+'if(lxK.x>0.){float e=max(abs(shadowCoord.x-.5),abs(shadowCoord.y-.5));if(!frustumTest)shadow=lxFar();else if(e>.43)shadow=mix(shadow,lxFar(),smoothstep(.43,.49,e));}\n\t\t'+s.slice(b);}
for(const k of['lambert','phong','toon','standard','physical']){const s=SL[k];if(!s)continue;s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n\t{float lq=lxShade(lxP());\n#ifdef LX_SOFT\nlq=mix(1.,lq,LX_SOFT);\n#endif\nreflectedLight.indirectDiffuse*=lq;reflectedLight.indirectSpecular*=lq;}\n\tif(ivK.x>0.){vec3 ip=lxP(),iq='+(k==='lambert'?'normalize(cross(dFdx(ip),dFdy(ip)))':'normalize((vec4(normal,0.)*viewMatrix).xyz)')+';'+'vec3 il=ivLight(ip+iq*ivA.w,iq)*diffuseColor.rgb;'+(k==='toon'?'':`
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
	/* only what moves throws a shadow of its own here; the rest is in the light already */if(receiveShadow&&iq.y>.15){DirectionalLightShadow ls=directionalLightShadows[0];il*=mix(1.,getShadow(directionalShadowMap[0],ls.shadowMapSize,ls.shadowBias,ls.shadowRadius,vDirectionalShadowCoord[0]),ivK.w*smoothstep(.15,.6,iq.y));}
#endif
	reflectedLight.directDiffuse*=1.-ivK.x;reflectedLight.directSpecular*=1.-ivK.x*.6;`)+'reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,il,ivK.x);}').replace('#include <tonemapping_fragment>','gl_FragColor.rgb=lxTone(gl_FragColor.rgb);\n\t#include <tonemapping_fragment>');}
/* every material gets the shared values, whatever else it does to its shader */
const wrap=f=>{if(f.__lx)return f;const g=function(s,r){f.call(this,s,r);Object.assign(s.uniforms,LU);};g.__lx=1;g.toString=()=>f.toString()+'lx';return g;},own=wrap(function(){});
Object.defineProperty(T.Material.prototype,'onBeforeCompile',{configurable:true,enumerable:true,get(){return this.__obc||own;},set(f){Object.defineProperty(this,'__obc',{value:wrap(f),writable:true,enumerable:false,configurable:true});}});
/* before each picture: this camera, this size; outside the big scene none of it applies */
const v2=new T.Vector2(),off=new T.Vector4(0,0,0,0);
L.hook=R=>{const r0=R.render;R.render=function(s,c){c.updateMatrixWorld();LU.lxV.value.copy(c.matrixWorld);const p=c.projectionMatrix.elements,t=R.getRenderTarget();if(t)v2.set(t.width,t.height);else R.getDrawingBufferSize(v2);LU.lxR.value.set(1/v2.x,1/v2.y,1/p[0],1/p[5]);const big=s===L.scene&&c.isPerspectiveCamera;LU.lxK.value.copy(big?L.k:off);LU.ivK.value.x=big?L.iv||0:0;return r0.apply(this,arguments);};};
})();
