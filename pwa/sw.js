// Own only the Rainfall game. Keep the most recent playable standalone file.
const game='/games/rainfall',name='rainfall-offline-v1'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 // Reuse the page's HTTP cache where available.
 if(!await cache.match(game))await cache.add(game)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||![game,game+'/'].includes(url.pathname)||e.request.mode!=='navigate')return
 e.respondWith((async()=>{
  const cache=await caches.open(name)
  try{
   const res=await fetch(e.request)
   if(res.ok&&!res.redirected&&res.headers.get('content-type')?.startsWith('text/html')){
    const copy=res.clone()
    e.waitUntil(cache.put(game,copy).catch(()=>{}))
    return res
   }
   return (await cache.match(game))||res
  }catch{
   return (await cache.match(game))||Response.error()
  }
 })())
})
