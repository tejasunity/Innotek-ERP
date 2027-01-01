// Network first, so a new version shows at once. Without signal, or when it is very slow, the saved copy opens.
const V = 'workapp-10', FILES = ['./', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('workapp-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : u.origin + u.pathname;
  const saved = () => caches.open(V).then(c => c.match(key));
  const net = fetch(u.href, { cache: 'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(V); await c.put(key, r.clone()); } return r; });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(ok => setTimeout(ok, 4000)).then(saved).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(r => r || Response.error())));
});
