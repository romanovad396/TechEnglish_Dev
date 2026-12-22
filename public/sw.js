const cacheName='te-offline-v2';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.add('/offline.html'))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('te-offline-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==self.location.origin||/^\/(api|account|study)(\/|$)/.test(u.pathname))return;
 event.respondWith(fetch(r).catch(async()=>await (await caches.open(cacheName)).match('/offline.html')||Response.error()));
});
