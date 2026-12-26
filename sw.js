// Con internet: la versión más nueva. Sin internet o con señal muy lenta (3 s): la última guardada.
const CAJA = 'ingles-v3';
const BASE = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(BASE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ingles-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  const guardada = () => caches.match(nav ? './' : e.request, {ignoreSearch: true, cacheName: CAJA});
  const red = fetch(nav ? url.href : e.request, {cache: 'no-cache'}).then(async r => {
    if (r.ok) await (await caches.open(CAJA)).put(nav ? './' : e.request, r.clone());
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  const lenta = new Promise(ok => setTimeout(ok, 3000)).then(guardada).then(r => r || red);
  e.respondWith(Promise.race([red, lenta]).catch(async () => (await guardada()) || Response.error()));
});
