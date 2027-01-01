/* Guarda la app para abrirla sin conexión. Cada versión trae su propia lista; los datos de la persona no pasan por aquí. */
const VERSION='__VERSION__',ARCHIVOS=__ARCHIVOS__,CAJA='vrc-'+VERSION;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CAJA);await Promise.all(Object.entries(ARCHIVOS).map(async([u,h])=>{const k=u+'?v='+h;const ya=await caches.match(k);if(ya)return c.put(k,ya);const r=await fetch(k,{cache:'reload'});if(!r.ok)throw new Error(u);await c.put(k,r)}))})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('vrc-')&&k!==CAJA)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='activar')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),base=new URL('./',self.location);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;const n=r.mode==='navigate'?'index.html':u.pathname.slice(base.pathname.length)||'index.html',h=ARCHIVOS[n];if(!h)return;e.respondWith(caches.open(CAJA).then(c=>c.match(n+'?v='+h)).then(x=>x||fetch(r)))});
