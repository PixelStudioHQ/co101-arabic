/* newest page when online, the saved copy when offline or when the network takes over 4 seconds. Videos are never stored: the browser streams them itself. */
const CACHE='co101-v1',SHELL=['./','manifest.webmanifest','icon.svg','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('co101-v')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),page=r.mode==='navigate';if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/v/')||r.headers.has('range'))return;
 const key=page?'./':r,saved=()=>caches.match(key),fresh=fetch(r,page?{cache:'no-cache'}:{}).then(async a=>{if(a.ok&&a.type==='basic'&&!a.redirected)await(await caches.open(CACHE)).put(key,a.clone());return a});
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith((async()=>{const slow=new Promise(d=>setTimeout(d,4000));const a=await Promise.race([fresh.catch(()=>null),slow]);return a||await saved()||fresh})())});
