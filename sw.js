"use strict";
// Keep the instrument available after the first online visit. Only the app and
// its ten CC0 packs are eligible. Never cache imported URLs or decks.
const cacheName="akshit-pad-20261214-2";
const shell=new URL("./index.html",self.location).href;
const kitFiles=new Set("breaks club machine street tabla objects motion signal strings fracture".split(" ").map(k=>new URL("./packs/"+k+".json?release="+cacheName,self.location).href));
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    const response=await fetch(shell+"?release="+cacheName,{cache:"reload"});
    if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Studio download failed");
    await cache.put(shell,response);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith("akshit-pad-")&&name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=="GET"||url.origin!==self.location.origin)return;
  if(req.mode==="navigate"&&["/","/index.html"].includes(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const fallback=await cache.match(shell);
      const network=fetch(req,{cache:"no-cache"}).then(response=>{
        if(!response.ok)return fallback||response;
        if(response.headers.get("content-type")?.includes("text/html"))cache.put(shell,response.clone()).catch(()=>{});
        return response;
      }).catch(()=>fallback||Response.error());
      if(!fallback)return network;
      return Promise.race([network,new Promise(resolve=>setTimeout(()=>resolve(fallback),1800))]);
    })());
  }else if(kitFiles.has(req.url)){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const local=await cache.match(req.url);
      if(local)return local;
      const fresh=await fetch(req);
      if(fresh.ok&&fresh.headers.get("content-type")?.includes("json"))await cache.put(req.url,fresh.clone()).catch(()=>{});
      return fresh;
    })());
  }
});
