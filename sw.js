const name='cangjingge-shell-v1',url=s=>new URL(s,self.registration.scope).href;
const assets=['./','./icon.png','./icon192.png','./icon512.png','./manifest.webmanifest'].map(url);
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 const page=r.mode==='navigate'&&[url('./'),url('index.html')].includes(r.url.split('?')[0]);
 if(!page&&!assets.includes(r.url))return;
 e.respondWith((async()=>{
 const cache=await caches.open(name),key=page?assets[0]:r.url;
 const result=await cache.match(key);
 if(result&&!page)return result;
 const fresh=fetch(r).then(async res=>{if(res.ok&&!res.redirected){await cache.put(key,res.clone());return res}return result||res}).catch(()=>result||Response.error());
 return result?Promise.race([fresh,new Promise(resolve=>setTimeout(()=>resolve(result),1800))]):fresh
 })())
});
