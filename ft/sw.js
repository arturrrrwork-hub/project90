// FT / UAH 1.1 — payment modes and rate refresh
const root=self.registration.scope
function db(){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('ftuah-shell',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>resolve(req.result)
 })
}
async function install(){
 const files=await Promise.all(['index.html','manifest.webmanifest','icon.png'].map(async name=>{
 const r=await fetch(root+name,{cache:'reload'})
 if(!r.ok)throw Error(name)
 return [name,{bytes:await r.arrayBuffer(),type:r.headers.get('content-type')}]
 }))
 const d=await db()
 await new Promise((resolve,reject)=>{
 const t=d.transaction('files','readwrite')
 for(const [name,blob] of files)t.objectStore('files').put(blob,name)
 t.oncomplete=resolve;t.onabort=reject
 })
 d.close()
 await self.skipWaiting()
}
self.oninstall=e=>e.waitUntil(install())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const url=e.request.url.split('?')[0]
 if(!url.startsWith(root)||e.request.method!=='GET')return
 const name=url.slice(root.length)||'index.html'
 e.respondWith(db().then(d=>new Promise((resolve,reject)=>{
 const r=d.transaction('files').objectStore('files').get(name)
 r.onsuccess=()=>r.result?resolve(new Response(r.result.bytes,{headers:{'Content-Type':r.result.type}})):reject()
 r.onerror=reject;d.close()
 })).catch(()=>fetch(e.request)))
}