// Programmcode zuerst aus dem Netz, damit Updates sofort ankommen. Ohne Netz läuft alles aus dem Speicher.
const V = 'knoble-1', FILES = ['./', 'style.css', 'words.js', 'groups.js', 'park.js', 'games1.js', 'games2.js', 'cube.js', 'app.js', 'manifest.webmanifest', 'icons/icon-64.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'lib/nunito-latin.woff2', 'lib/nunito-latin-ext.woff2'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('knoble-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const fixed = /\.(woff2|png)$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(e.request, { ignoreSearch: true }); if (fixed && hit) return hit;
    // Bei schwachem Netz nach drei Sekunden die gespeicherte Fassung nehmen
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(r, 3000, hit))]);
  })());
});
