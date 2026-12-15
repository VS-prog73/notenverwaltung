const CACHE='notenverwaltung-dateimodus-v4';
const ASSETS=['./index.html','./manifest.webmanifest','./ipad.html','./ipad.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('notenverwaltung-dateimodus-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const base=new URL(self.registration.scope),u=new URL(e.request.url);
 if(u.origin!==base.origin)return;
 const path=u.pathname, main=new URL('./index.html',base), ipad=new URL('./ipad.html',base);
 const page=path===ipad.pathname?'./ipad.html':(path===base.pathname||path===main.pathname?'./index.html':null);
 if(e.request.mode==='navigate'&&page){e.respondWith(fetch(e.request).then(async r=>{if(r.ok){try{const c=await caches.open(CACHE);await c.put(page,r.clone())}catch{}}return r}).catch(async()=>{const c=await caches.open(CACHE);return (await c.match(page))||Response.error()}));return;}
 if(ASSETS.some(a=>new URL(a,base).href===u.href))e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});