// Only cache this game's files, even when deployed at a domain root.
const prefix='moonlit-'+self.registration.scope+'-',cacheName=prefix+'e734c90d5e';
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const urls=files.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.search='';
 const key=url.href===self.registration.scope?urls[0]:url.href;
 if(!urls.includes(key))return;
 e.respondWith((async()=>{
  let cache=await caches.open(cacheName);
  try{
   let response=await fetch(e.request);
   if(response.ok){await cache.put(key,response.clone());return response}
   return (await cache.match(key))||response
  }catch{return (await cache.match(key))||Response.error()}
 })())
});
