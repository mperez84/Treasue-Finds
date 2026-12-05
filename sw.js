const CACHE='treasure-finds-app-v6',ROOT=new URL('./',self.location).href;
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('treasure-finds-app-')&&key!==CACHE)await caches.delete(key);}await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
const request=event.request,url=new URL(request.url);
if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(ROOT))return;
if(url.pathname.includes('/admin/')||url.pathname.endsWith('/data/catalog.json'))return;
event.respondWith((async()=>{
const cache=await caches.open(CACHE);
try{
const response=await fetch(request,{cache:'no-cache'});
if(response.ok){try{await cache.put(request,response.clone());if(request.mode==='navigate'&&url.pathname===new URL(ROOT).pathname)await cache.put(ROOT,response.clone());}catch(error){}}
return response;
}catch(error){
const saved=await cache.match(request);
if(saved)return saved;
if(request.mode==='navigate')return (await cache.match(ROOT))||new Response('Connect to the internet to open Treasure Finds.',{status:503,headers:{'Content-Type':'text/plain'}});
return Response.error();
}
})());
});
