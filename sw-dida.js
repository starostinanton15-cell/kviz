// Офлайн-кеш для застосунку «Як звуть Діда?». Версію міняти при кожному оновленні dida.html.
const V = 'dida-v11';
const FILES = ['./dida.html', './dida.webmanifest', './dida-icon-192.png', './dida-icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dida-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// спершу мережа (щоб підтягувати оновлення), без мережі — кеш
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (!FILES.some(f => u.pathname.endsWith(f.slice(1)))) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
