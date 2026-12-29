const CACHE='quokka-cafe-v1468';
const SHELL=['./','./index.html','./quokka/','./play/','./play/index.html','./three.min.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./home.webp','./home-tall.webp','./home-wall.webp','./home-wall-tall.webp','./home-art.webp','./home-art-tall.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&/^\/(v2|drink-or-dare)\//.test(u.pathname))return;/* Version 2 loads by itself: its files are large and need no copy here */
  if(u.hostname.endsWith('supabase.co'))return;if(u.origin===location.origin&&(u.pathname.includes('/music/')||u.pathname.endsWith('.mp3')))return;/* songs stream straight from the network (range requests cannot be cached) */
  if(u.origin===location.origin){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match(u.pathname.includes('/play')?'./play/index.html':'./index.html'))));return;}
  if(u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('gstatic.com')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res;})));}});
