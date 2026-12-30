const files = [
  "./index.html",
  "./app.css",
  "./motion.css",
  "./manifest.json",
  "../icon.png",
  "./core.js",
  "./themes.js",
  "./profile.js",
  "./storage.js",
  "./backup.js",
  "./transfer.js",
  "./meals.js",
  "./restaurant-nutrition.js",
  "./inventory.js",
  "./statistics.js",
  "./cats.js",
  "./achievements.js",
  "./food-lookup.js",
  "./interface.js",
  "./startup.js"
];
const prefix='project90-beta-shell-';
const version=prefix+'18';
const url=path=>new URL(path,self.registration.scope).href;
const urls=files.map(url);
async function installShell(){
  const cache=await caches.open(version);
  await cache.addAll(urls.map(path=>new Request(path,{cache:'reload'})));
}
self.addEventListener('install',event=>event.waitUntil(installShell().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data!=='check')return;
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    if((await cache.keys()).length<urls.length)await installShell();
    event.ports[0].postMessage('ready');
  })());
});
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET')return;
  const path=new URL(r.url);path.search='';path.hash='';
  const target=path.href===url('./')?url('./index.html'):path.href;
  if(!urls.includes(target))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    return (await cache.match(target))||fetch(r);
  })());
});
