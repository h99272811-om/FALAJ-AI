/* FALAJ Our Planet review: own assets only. Original Ministry media remains online. */
const CACHE='falaj-our-planet-review-20261218-r3';
const FILES=['master-environment.html','manifest.webmanifest','icon-192.png','icon-512.png','embed/climate-change.webp','embed/recycle.webp','embed/pollution.webp','embed/destroy-the-rainforests.webp','embed/use-renewable-energy.webp','embed/global-warming.webp'];
const URLS=FILES.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('falaj-our-planet-review-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const request=e.request;if(request.method!=='GET')return;
 const url=new URL(request.url);url.search='';url.hash='';
 if(!URLS.includes(url.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  if(request.mode==='navigate'){try{const response=await fetch(request);if(response.ok){await c.put(url.href,response.clone());return response}}catch{}}
  return (await c.match(url.href))??fetch(request);
 }));
});
