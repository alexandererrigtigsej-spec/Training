const F=['./','index.html','lib.js','app.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open('v1').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{const c=r.clone();if(r.ok&&e.request.method==='GET')caches.open('v1').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request))));
