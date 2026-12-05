/* Servis-worker: da igra radi i kad izgubiš signal (roming na granici).
   Prvo služi iz keša, a u pozadini osveži. */
const CACHE = 'operacija-nadja2-v1';
const FILES = ["./", "index.html", "style.css", "style2.css", "content.js", "art.js", "route.js", "db.js", "report.js", "app.js", "fonts/gelasio-latin-400-normal.woff2", "fonts/gelasio-latin-700-italic.woff2", "fonts/gelasio-latin-700-normal.woff2", "fonts/gelasio-latin-ext-400-normal.woff2", "fonts/gelasio-latin-ext-700-italic.woff2", "fonts/gelasio-latin-ext-700-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/nunito-latin-ext-700-normal.woff2", "fonts/nunito-latin-ext-800-normal.woff2", "img/zagreb-keramika.jpg", "img/zagreb-sajam.jpg"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r && r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
