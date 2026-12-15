/**
 * Quokka Cafe: actual-gameplay cinematic camera (v3, integrated 15 Dec 2026).
 * Based on the 191-cinematic-camera-v2.js drafted by ChatGPT; changes:
 *  - the game rewrites its camera every frame (updateCamera, part 069), so shots are NOT applied from a
 *    private requestAnimationFrame. The game calls QuokkaCinematic.hook() right after updateCamera();
 *    while a route runs, the hook writes the camera last. Nothing else in the render loop is touched.
 *  - shot coordinates are GAME coordinates (the same x/z as player.x/player.z). Rottnest is drawn in a
 *    mirrored scene (scene.scale.x = -1); the module mirrors x for you when init({mirror:()=>bool}) says so.
 *  - shot kinds: fixed {position,lookAt}, follow {follow:{offset:[x,y,z],look:[x,y,z]}} (Kip's real
 *    position), orbit {orbit:{center:[x,y,z]|'player',radius,from,to,height,lookY}}.
 *  - route = {label, status, setup(), shots[], after()}; routes with no shots stay disabled.
 *  - it never draws anything: it only moves the existing camera and records the existing canvas.
 * Keys: C panel, Escape stop + restore.
 */
(function (global) {
  'use strict';
  if (global.QuokkaCinematic) return;
  const THREE = global.THREE;
  const D = { fps: 30, videoBitsPerSecond: 12000000, uiSelectors: [], panel: true, hideCursor: true, ease: true, mirror: () => false, player: () => null };
  let cfg = { ...D }, camera = null, renderer = null, panel = null, recorder = null, chunks = [];
  let route = null, shots = [], idx = -1, t0 = 0, playing = false, recording = false, gap = 0;
  let saved = null, uiSaved = [], cursorSaved = '', lastError = null, doneCb = null;
  const ROUTES = {};
  const log = (...a) => console.info('[QuokkaCinematic]', ...a);
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const status = (m) => { const s = panel && panel.querySelector('[data-qc-status]'); if (s) s.textContent = m; };

  function pose(shot, p) {            // desired camera position + look-at in GAME coordinates at progress p
    const P = cfg.player();
    if (shot.follow) {
      if (!P) throw new Error('follow shot needs the player');
      const o = shot.follow.offset, l = shot.follow.look || [0, .8, 0];
      return { pos: V([P.x + o[0], (P.y || 0) + o[1], P.z + o[2]]), look: V([P.x + l[0], (P.y || 0) + l[1], P.z + l[2]]) };
    }
    if (shot.orbit) {
      const o = shot.orbit, c = typeof o.center === 'function' ? o.center() : o.center === 'player' ? [P.x, 0, P.z] : o.center;
      const a = (o.from + (o.to - o.from) * p) * Math.PI / 180;
      return { pos: V([c[0] + Math.sin(a) * o.radius, c[1] + (o.height || 4), c[2] + Math.cos(a) * o.radius]), look: V([c[0], c[1] + (o.lookY || 1), c[2]]) };
    }
    return { pos: V(shot.position), look: V(shot.lookAt) };
  }

  function cur(now) {                 // blended pose for the running shot (blend from the previous pose)
    const s = shots[idx], p = Math.min(1, (now - t0) / s.duration), k = cfg.ease ? ease(p) : p;
    const end = pose(s, p), st = s._from;
    const pos = st.pos.clone().lerp(end.pos, s.cut ? 1 : Math.min(1, k * 1.0));
    const look = st.look.clone().lerp(end.look, s.cut ? 1 : Math.min(1, k * 1.0));
    // fixed shots glide from the previous pose; follow/orbit shots track live after the glide-in
    const glide = Math.min(1, (now - t0) / Math.min(1400, s.duration * .35));
    const g = s.cut ? 1 : ease(glide);
    const P2 = st.pos.clone().lerp(end.pos, g), L2 = st.look.clone().lerp(end.look, g);
    const fov = s.fov != null ? (st.fov + (s.fov - st.fov) * k) : st.fov;
    return { pos: (s.follow || s.orbit) ? P2 : pos, look: (s.follow || s.orbit) ? L2 : look, fov, p };
  }

  function writeCamera(c) {           // the one place the camera is touched
    const m = cfg.mirror() ? -1 : 1;
    camera.position.set(c.pos.x * m, c.pos.y, c.pos.z);
    camera.lookAt(c.look.x * m, c.look.y, c.look.z);
    if (typeof camera.fov === 'number' && Math.abs(camera.fov - c.fov) > .01) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
  }

  function startShot(i) {
    idx = i; const s = shots[i]; t0 = performance.now();
    if (pt) { clearInterval(pt); pt = 0; }
    if (s.passive) pt = setInterval(() => hook(true), 100);
    const m = cfg.mirror() ? -1 : 1;
    // glide starts from where the camera is now (back in game coordinates)
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(10);
    s._from = { pos: V([camera.position.x * m, camera.position.y, camera.position.z]), look: V([(camera.position.x + dir.x) * m, camera.position.y + dir.y, camera.position.z + dir.z]), fov: camera.fov };
    if (typeof s.do === 'function') { try { s.do(); } catch (e) { fail(e); } }
    status('Shot ' + (i + 1) + '/' + shots.length + ': ' + (s.name || ''));
  }

  let pt = 0;
  function hook(force) {              // called by the game after updateCamera(); advances time and writes the camera
    if (!playing || !camera) return;
    const ps = shots[idx] && shots[idx].passive;
    if (ps && force !== true) return;
    try {
      const now = performance.now();
      if (gap) { if (now < gap) { if (!ps) writeCamera(shots[idx]._last); return; } gap = 0; if (idx + 1 >= shots.length) { finish(); return; } startShot(idx + 1); }
      if (ps) { const p = Math.min(1, (now - t0) / shots[idx].duration); shots[idx]._last = { p }; if (p >= 1) { if (idx + 1 >= shots.length) finish(); else gap = now + 250; } return; }
      const c = cur(now); shots[idx]._last = c; writeCamera(c);
      if (c.p >= 1) { const sh = shots[idx]; if (sh.until && !sh.until() && now - t0 - sh.duration < (sh.maxWait || 90000)) return; if (idx + 1 >= shots.length) { finish(); } else gap = now + 250; }
    } catch (e) { fail(e); }
  }

  function saveState() { saved = { fov: camera.fov, zoom: camera.zoom }; }
  function restore() {
    if (camera && saved) { if (typeof camera.fov === 'number') camera.fov = saved.fov; camera.updateProjectionMatrix(); }
    saved = null;
    for (const u of uiSaved) if (u.el && u.el.isConnected) u.el.style.visibility = u.v;
    uiSaved = []; if (cfg.hideCursor) document.body.style.cursor = cursorSaved;
    if (cfg.onRestore) try { cfg.onRestore(); } catch (e) { }
  }
  function hideUI() {
    uiSaved = [];
    for (const sel of cfg.uiSelectors) document.querySelectorAll(sel).forEach((el) => { uiSaved.push({ el, v: el.style.visibility }); el.style.visibility = 'hidden'; });
    if (cfg.hideCursor) { cursorSaved = document.body.style.cursor; document.body.style.cursor = 'none'; }
  }
  function end(msg) {
    playing = false; shots = []; idx = -1; gap = 0; if (pt) { clearInterval(pt); pt = 0; }
    const r = route; route = null; restore();
    if (r && typeof r.after === 'function') try { r.after(); } catch (e) { }
    status(msg); if (doneCb) { const f = doneCb; doneCb = null; f(); }
  }
  function finish() { end('Route complete. Gameplay camera restored.'); if (recording && cfg.stopRecordingOnFinish) stopRecording(); }
  function fail(e) { lastError = e; console.warn('[QuokkaCinematic]', e); end('Error: ' + e.message + ' (camera restored)'); }

  function define(name, def) { ROUTES[name] = def; if (panel) refreshSelect(); }
  function startRoute(name, cb) {
    if (!camera) throw new Error('init() first');
    stop(true);
    const r = typeof name === 'string' ? ROUTES[name] : name;
    if (!r || !r.shots || !r.shots.length || r.status === 'NOT IMPLEMENTED') throw new Error('Route "' + (r && r.label || name) + '" is unavailable: ' + (r ? r.status : 'unknown'));
    doneCb = cb || null; route = r;
    saveState(); hideUI(); if (cfg.onStart) try { cfg.onStart(); } catch (e) { }
    if (typeof r.setup === 'function') r.setup();
    shots = r.shots.map((s) => ({ name: s.name, duration: Math.max(1000, +s.duration || 6000), position: s.position, lookAt: s.lookAt, follow: s.follow, orbit: s.orbit, fov: s.fov, cut: !!s.cut, do: s.do, until: s.until, maxWait: s.maxWait, passive: !!s.passive }));
    playing = true; gap = 0; startShot(0);
    log('route', r.label, shots.length + ' shots');
  }
  function stop(silent) { if (playing || route) end(silent ? '' : 'Stopped. Gameplay camera restored.'); }

  function mime() { if (!global.MediaRecorder) return ''; return ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || ''; }
  function startRecording() {
    if (recording) return;
    const cv = renderer.domElement;
    if (!cv.captureStream || !global.MediaRecorder) throw new Error('This browser has no canvas.captureStream / MediaRecorder (use desktop Chrome, Edge or Firefox).');
    const stream = cv.captureStream(cfg.fps), o = { videoBitsPerSecond: cfg.videoBitsPerSecond }, m = mime(); if (m) o.mimeType = m;
    chunks = []; recorder = new MediaRecorder(stream, o);
    recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onerror = (e) => { lastError = e.error; status('Recording error: ' + (e.error && e.error.message)); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      api.lastBlob = blob;
      if (blob.size && !cfg.noDownload) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'quokka-cafe-gameplay-' + new Date().toISOString().replace(/[:.]/g, '-') + '.webm'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
      stream.getTracks().forEach((t) => t.stop()); chunks = []; recorder = null; recording = false; status('Recording saved as WebM (no game audio).');
    };
    recorder.start(1000); recording = true; status('Recording the game canvas...');
  }
  function stopRecording() { if (recorder && recorder.state !== 'inactive') { recorder.stop(); status('Finalising recording...'); } }

  function refreshSelect() {
    const sel = panel && panel.querySelector('[data-qc-route]'); if (!sel) return;
    sel.innerHTML = '';
    Object.keys(ROUTES).forEach((k) => { const r = ROUTES[k], ok = r.shots && r.shots.length && r.status !== 'NOT IMPLEMENTED'; const o = document.createElement('option'); o.value = k; o.disabled = !ok; o.textContent = r.label + (ok ? '' : ' (unavailable: ' + r.status + ')'); sel.appendChild(o); });
    const first = [...sel.options].find((o) => !o.disabled); if (first) sel.value = first.value;
  }
  function buildPanel() {
    if (!cfg.panel || panel) return;
    panel = document.createElement('section'); panel.id = 'quokka-cinematic-panel'; panel.hidden = true;
    panel.innerHTML = '<div class="qc-head"><strong>QUOKKA CINEMATIC</strong><button type="button" data-qc-close aria-label="Close">x</button></div><div class="qc-controls"><select data-qc-route></select><button type="button" data-qc-preview>Preview route</button><button type="button" data-qc-record>Record route (WebM)</button><button type="button" data-qc-stop>Stop / restore</button></div><div class="qc-status" data-qc-status>Ready.</div><small>Real game canvas only. No audio is recorded.</small>';
    const st = document.createElement('style'); st.id = 'quokka-cinematic-style';
    st.textContent = '#quokka-cinematic-panel{position:fixed;z-index:2147483000;top:16px;left:16px;width:min(330px,calc(100vw - 32px));padding:14px;color:#fff8e9;background:rgba(31,43,39,.94);border:1px solid rgba(255,226,174,.45);border-radius:14px;font:13px/1.4 system-ui,sans-serif}#quokka-cinematic-panel[hidden]{display:none}#quokka-cinematic-panel .qc-head{display:flex;justify-content:space-between;margin-bottom:10px}#quokka-cinematic-panel button,#quokka-cinematic-panel select{color:#fff8e9;background:#536b55;border:1px solid #91a78b;border-radius:8px;padding:8px;font:inherit}#quokka-cinematic-panel .qc-controls{display:grid;gap:7px}#quokka-cinematic-panel .qc-status{margin:10px 0 6px;min-height:34px;color:#ffe0a2}';
    document.head.appendChild(st); document.body.appendChild(panel); refreshSelect();
    const q = (s) => panel.querySelector(s), tryit = (f) => () => { try { f(); } catch (e) { lastError = e; status(e.message); } };
    q('[data-qc-close]').onclick = () => { panel.hidden = true; };
    q('[data-qc-preview]').onclick = tryit(() => startRoute(q('[data-qc-route]').value));
    q('[data-qc-record]').onclick = tryit(() => { const n = q('[data-qc-route]').value; startRecording(); cfg.stopRecordingOnFinish = true; startRoute(n); });
    q('[data-qc-stop]').onclick = () => { stop(); stopRecording(); };
  }
  function onKey(e) {
    const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    if (e.key === 'Escape' && (playing || recording)) { stop(); stopRecording(); }
    else if ((e.key === 'c' || e.key === 'C') && !e.repeat && !e.ctrlKey && !e.metaKey) { if (!panel) buildPanel(); if (panel) panel.hidden = !panel.hidden; }
  }
  function init(o) {
    if (!THREE) throw new Error('THREE not found');
    cfg = { ...D, ...o }; camera = cfg.camera; renderer = cfg.renderer;
    if (!camera || !renderer || !renderer.domElement) throw new Error('init needs the game camera and renderer');
    buildPanel(); global.addEventListener('keydown', onKey); log('ready'); return api;
  }
  const api = { init, define, hook, startRoute, stop, startRecording, stopRecording, routes: ROUTES, lastBlob: null,
    getStatus: () => ({ playing, recording, shot: idx, lastError: lastError && lastError.message }) };
  global.QuokkaCinematic = api;
})(window);
