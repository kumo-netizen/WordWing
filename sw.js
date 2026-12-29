const scope=self.registration.scope;
const prefix='wordwing-shell:'+scope+':';
const version=prefix+'1.2.0';
const shell=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(f=>new URL(f,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(shell.map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data==='APPLY_UPDATE')event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 const key=url.href===scope?shell[0]:url.href;
 if(!shell.includes(key))return;
 event.respondWith((async()=>{
  try{const cached=await (await caches.open(version)).match(key);if(cached)return cached}catch{}
  return fetch(req);
 })());
});
