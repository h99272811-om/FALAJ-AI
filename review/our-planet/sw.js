/* FALAJ Our Planet review: own assets only. Original Ministry media remains online. */
const CACHE='falaj-our-planet-review-20261218-r4';
const FILES=['master-environment.html','manifest.webmanifest','icon-192.png','icon-512.png','embed/our-planet-cover.webp','embed/protect-environment.webp','embed/climate-change.webp','embed/save-water.webp','embed/plant-trees.webp','embed/switch-off-lights.webp','embed/waste-energy.webp','embed/recycle.webp','embed/pollution.webp','embed/destroy-the-rainforests.webp','embed/pick-up-rubbish.webp','embed/use-renewable-energy.webp','embed/global-warming.webp'];
const OPTIONAL=['audio/tracks/TTO_8A_T1.1.mp3','audio/tracks/TTO_8A_T1.2.mp3','audio/vocabulary/protect-the-environment.mp3','audio/vocabulary/climate-change.mp3','audio/vocabulary/save-water.mp3','audio/vocabulary/plant-trees.mp3','audio/vocabulary/switch-off-lights.mp3','audio/vocabulary/waste-energy.mp3','audio/vocabulary/recycle.mp3','audio/vocabulary/pollution.mp3','audio/vocabulary/destroy-the-rainforests.mp3','audio/vocabulary/pick-up-rubbish.mp3','audio/vocabulary/use-renewable-energy.mp3','audio/vocabulary/global-warming.mp3'];
const URLS=FILES.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(URLS);await Promise.all(OPTIONAL.map(async p=>{try{const u=new URL(p,self.registration.scope).href,r=await fetch(u);if(r.ok)await c.put(u,r)}catch{}}))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('falaj-our-planet-review-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const request=e.request;if(request.method!=='GET')return;
 const url=new URL(request.url);url.search='';url.hash='';
 if(!URLS.includes(url.href)&&!OPTIONAL.some(p=>new URL(p,self.registration.scope).href===url.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  if(request.mode==='navigate'){try{const response=await fetch(request);if(response.ok){await c.put(url.href,response.clone());return response}}catch{}}
  return (await c.match(url.href))??fetch(request);
 }));
});
