const name='cangjingge-shell-v2',url=s=>new URL(s,self.registration.scope).href;
const assets=['./','./icon.png','./icon192.png','./icon512.png','./manifest.webmanifest'].map(url);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(name);
 await store.addAll(assets.map(a=>new Request(a,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 await caches.delete('cangjingge-shell-v1')
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 const page=r.mode==='navigate'&&[url('./'),url('index.html')].includes(r.url.split('?')[0]);
 if(!page&&!assets.includes(r.url))return;
 const store=caches.open(name);
 const cached=store.then(c=>c.match(page?assets[0]:r.url));
 if(!page){e.respondWith(cached.then(res=>res||fetch(r)));return}
 const fresh=fetch(r,{cache:'no-store'}).then(res=>res.ok&&!res.redirected?res:null).catch(()=>null);
 e.waitUntil(fresh.then(async res=>{if(res){const copy=res.clone();await (await store).put(assets[0],copy)}}));
 e.respondWith((async()=>{
 const fallback=await cached;
 if(!fallback||new URL(r.url).searchParams.has('v'))return (await fresh)||fallback||Response.error();
 return (await Promise.race([fresh,new Promise(resolve=>setTimeout(resolve,3500))]))||fallback
 })())
});
