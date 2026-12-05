const CACHE = 'itera-shell-v10';
const FILES = ['./index.html','./style.css','./app.js','./scheduler.js','./manifest.json','./icon.svg','./icon-blue.svg','./notes.js','./cloud.js','./sync-ui.js'];
const shell = new Set(FILES.map(file => new URL(file,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(new URL(file,self.registration.scope),{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('itera-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if(request.mode !== 'navigate' && !shell.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request,{cache:'no-cache'});
      if(response.ok && (shell.has(request.url)||request.mode==='navigate')) await cache.put(request.mode==='navigate'?new URL('./index.html',self.registration.scope).href:request,response.clone());
      if(!response.ok && response.status>=500) return await cache.match(request) || (request.mode==='navigate'?await cache.match('./index.html'):undefined) || response;
      return response;
    } catch(error) {
      return await cache.match(request) || (request.mode === 'navigate' ? await cache.match('./index.html') : undefined) || Response.error();
    }
  })());
});
