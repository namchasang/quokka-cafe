// Raid Boss arena-wide skills (Paul, 22 Dec 2026: 'Raid boss มีสกิลที่เป็น aoe ทั้ง map ไม๊' -> 'ทำเลย'). Look Lab ?raidwide.
// widen(D) adds three attacks to a tuned raid table; raid-core.js runs them (attack `wide`: the boss goes to the middle first, then a
// chain of ground marks that go off one after the other; every point of the floor has a safe place in time). createWideFx draws them.
// Without the lab nothing here is called, so the live raid keeps its own attacks.
export function widen(D) {
  const A = D.attacks;
  A.cross = { label: 'Duskfire cross', wide: 1, make: 'cross', w: 7.6, tele: 2.7, gap: 1.9, dmg: .4, cd: 21 };
  A.petals = { label: 'Falling moons', wide: 1, make: 'petals', tele: 3.3, gap: 2.8, dmg: .4, cd: 26 };
  A.nova = { label: 'Moonless nova', wide: 1, make: 'nova', inner: 7, outer: 11.5, tele: 3.6, gap: 3.4, dmg: .66, cd: 21, burn: 1 };
  const put = (n, list) => { const p = D.phases[n - 1]; if (p) p.attacks = [...list, ...p.attacks]; };
  put(2, ['cross']); put(3, ['petals']); put(4, ['nova', 'cross']);
  return D;
}
// the marks of one cast, in the order they go off. R = arena radius
export function wideWaves(a, R, rand) {
  const b = rand() * 6.2832;
  if (a.make === 'cross') return [0, 1].map(k => ({ shape: 'cross', a: b + k * Math.PI / 4, w: a.w }));
  if (a.make === 'petals') { const tri = o => [0, 1, 2].map(i => { const t = b + o + i * 2.0944; return [Math.sin(t) * 12.4, Math.cos(t) * 12.4]; });
    return [{ shape: 'rain', pts: tri(0), r: 9.4 }, { shape: 'rain', pts: tri(1.0472), r: 9.4 }, { shape: 'zones', zones: [[0, 4.8], [16.6, R + 2]] }]; }
  const out = { shape: 'zones', zones: [[a.inner, R + 2]] }, inn = { shape: 'zones', zones: [[0, a.outer]] };
  return rand() < .5 ? [out, inn] : [inn, out];
}
export function insideWide(mk, x, z) {
  if (mk.shape === 'cross') { const s = Math.sin(mk.a), c = Math.cos(mk.a); return Math.min(Math.abs(x * c - z * s), Math.abs(x * s + z * c)) <= mk.w / 2; }
  if (mk.shape === 'zones') { const d = Math.hypot(x, z); return mk.zones.some(([p, q]) => d >= p && d <= q); }
  return mk.pts.some(([px, pz]) => Math.hypot(x - px, z - pz) <= mk.r);
}
export const WIDE_TEXT = {
  cross: ['Duskfire cross!', 'Stand between the beams, then step across'],
  petals: ['Falling moons!', 'Watch 1 · 2 · 3: step into the one that just burst'],
  nova: { in: ['Moonless nova!', 'Run away from her, then back in'], out: ['Moonless nova!', 'Run to her feet, then away'] }
};

export function createWideFx(T, G, CX, gy, R) {
  // one floor disc shared by every mark; the shader works out the shape, so edges stay sharp and overlaps never double up
  const geo = new T.RingGeometry(.01, R, 96, 30); geo.rotateX(-Math.PI / 2);
  { const v = geo.attributes.position; for (let i = 0; i < v.count; i++) v.setY(i, gy(CX + v.getX(i), v.getZ(i)) + .1); geo.computeBoundingSphere(); }
  const VS = 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS = `precision highp float;varying vec2 q;uniform float mode,ang,w,rr,k,live,time,burst;uniform vec2 P0,P1,P2;uniform vec4 Z;uniform vec3 hot,deep;
  float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float band(float d,vec2 z){return min(d-z.x+(z.x<.01?1.:0.),z.y-d);}
  void main(){float r=length(q),d,go;/* d = metres inside the mark, go = 0 where the warning starts filling, 1 where it ends */
   if(mode<.5){float s=sin(ang),c=cos(ang);float u=min(abs(q.x*c-q.y*s),abs(q.x*s+q.y*c));d=w*.5-u;go=r/${R.toFixed(1)};}
   else if(mode<1.5){float m=min(min(length(q-P0),length(q-P1)),length(q-P2));d=rr-m;go=m/rr;}
   else{d=max(band(r,Z.xy),Z.w>0.?band(r,Z.zw):-9.);go=r/${R.toFixed(1)};}
   if(d<0.)discard;
   vec2 wq=q+vec2(n(q*.55+time*.35),n(q*.55+7.-time*.3))*2.6;float f=n(wq*.9-vec2(0.,time*.8))*.5+n(wq*2.3+vec2(time*.9,0.))*.32+n(wq*5.1-time*1.3)*.18;float vein=smoothstep(.56,.78,f);/* licking flames, no hard outlines */
   float edge=1.-smoothstep(.05,.3,d),glow=exp(-d*1.1);float fill=smoothstep(go-.03,go+.03,k);
   vec3 col=mix(deep,hot,clamp(f*.75+glow*.55+fill*.25,0.,1.));col=mix(col,vec3(1.,.9,.62),max(edge*.9,vein*(.25+.45*fill)));
   float al=mix(.1+edge*.42,.4+fill*.24+glow*.22+edge*.4+vein*.18,live);
   if(burst>0.){float e=burst*burst;col=mix(hot,vec3(1.,.93,.72),e*.8);al=e*(.35+.6*f)+vein*burst*.35;}
   gl_FragColor=vec4(col,clamp(al,0.,.95)*(1.-smoothstep(${(R - .5).toFixed(1)},${R.toFixed(1)},r)));}`;
  const PAL = { cross: ['#ff9a35', '#a92a12'], petals: ['#ffb84a', '#8f2f5e'], nova: ['#ff5a4a', '#6a1040'] };
  const V2 = (p, i) => new T.Vector2(p && p[i] ? p[i][0] : 99, p && p[i] ? p[i][1] : 99);
  function mat(mk) { const z = mk.zones || [], c = PAL[mk.key] || PAL.cross;
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: VS, fragmentShader: FS, uniforms: {
      mode: { value: mk.shape === 'cross' ? 0 : mk.shape === 'rain' ? 1 : 2 }, ang: { value: mk.a || 0 }, w: { value: mk.w || 0 }, rr: { value: mk.r || 0 }, k: { value: 0 }, live: { value: 0 }, time: { value: 0 }, burst: { value: 0 },
      P0: { value: V2(mk.pts, 0) }, P1: { value: V2(mk.pts, 1) }, P2: { value: V2(mk.pts, 2) }, Z: { value: new T.Vector4(...(z[0] || [0, 0]), ...(z[1] || [0, 0])) }, hot: { value: new T.Color(c[0]) }, deep: { value: new T.Color(c[1]) } } }); }
  const on = new Map(), fades = []; let time = 0;
  // flame-like silk spikes that shoot up where a mark goes off
  const N = 260, spikeG = new T.ConeGeometry(.17, 1, 5, 1, true); spikeG.translate(0, .5, 0);
  const spikeM = new T.MeshBasicMaterial({ color: '#ff7426', transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const O = new T.Object3D();
  function numTex(n) { const c = globalThis.document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '900 50px Kanit,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = '#4a1022'; g.strokeText(n, 32, 35); g.fillStyle = '#fff3cf'; g.fillText(n, 32, 35); return new T.CanvasTexture(c); }
  const nums = {};
  function make(mk) {
    const m = new T.Mesh(geo, mat(mk)); m.position.x = CX; m.renderOrder = 5; m.__pxSkip = 1; G.add(m);
    const tags = []; if (mk.waves > 2) { const at = mk.pts || [[0, 0]]; const t = nums[mk.wave] || (nums[mk.wave] = numTex(String(mk.wave + 1)));
      at.forEach(([x, z]) => { const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); s.position.set(CX + x, gy(CX + x, z) + 1.5, z); s.renderOrder = 60; s.__pxSkip = 1; G.add(s); tags.push(s); }); }
    return { m, mk, tags };
  }
  function kill(o) { G.remove(o.m); o.m.material.dispose(); o.tags.forEach(s => { G.remove(s); s.material.dispose(); }); }
  function burst(o) {
    o.tags.forEach(s => { G.remove(s); s.material.dispose(); }); o.tags = [];
    const im = new T.InstancedMesh(spikeG, spikeM, N); im.frustumCulled = false; im.renderOrder = 8; im.__pxSkip = 1; const pts = [];
    for (let i = 0, t = 0; i < N && t < 2500; t++) { const a = Math.random() * 6.2832, r = Math.sqrt(Math.random()) * (R - 1), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!insideWide(o.mk, x, z)) continue; pts.push([x, gy(CX + x, z), z, .5 + Math.random(), Math.random() * .22, Math.random() * 6]); i++; }
    im.count = pts.length; G.add(im); fades.push({ o, im, pts, t: 0 });
  }
  function tick(dt, marks) {
    time += dt; const live = new Set();
    for (const mk of marks) { live.add(mk.id); let o = on.get(mk.id); if (!o) on.set(mk.id, o = make(mk)); const u = o.m.material.uniforms; u.time.value = time; const a = mk.hold ? 0 : 1; u.live.value += (a - u.live.value) * Math.min(1, dt * 9); u.k.value = mk.hold ? 0 : 1 - Math.max(0, mk.t) / mk.tele;
      const p = 1 + .1 * Math.sin(time * 8); o.tags.forEach(s => { s.scale.setScalar(mk.hold ? 1.5 : 2.3 * p); s.material.opacity = mk.hold ? .7 : 1; }); }
    for (const [id, o] of on) if (!live.has(id)) { on.delete(id); burst(o); }
    for (let i = fades.length - 1; i >= 0; i--) { const f = fades[i]; f.t += dt; const k = f.t / .8; if (k >= 1) { kill(f.o); G.remove(f.im); f.im.dispose && f.im.dispose(); fades.splice(i, 1); continue; }
      f.o.m.material.uniforms.burst.value = Math.max(.001, 1 - k); f.o.m.material.uniforms.time.value = time;
      f.pts.forEach(([x, y, z, s, d, r], j) => { const q = Math.max(0, Math.min(1, (f.t - d) / .55)), h = Math.sin(q * Math.PI) * 2.6 * s; O.position.set(CX + x, y, z); O.rotation.set(0, r, 0); O.scale.set(s, Math.max(.001, h), s); O.updateMatrix(); f.im.setMatrixAt(j, O.matrix); }); f.im.instanceMatrix.needsUpdate = true; }
  }
  function clear() { for (const [, o] of on) kill(o); on.clear(); fades.forEach(f => { kill(f.o); G.remove(f.im); f.im.dispose && f.im.dispose(); }); fades.length = 0; }
  return { tick, clear, dispose() { clear(); geo.dispose(); spikeG.dispose(); spikeM.dispose(); Object.values(nums).forEach(t => t.dispose()); } };
}
