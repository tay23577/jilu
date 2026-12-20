// 记录与日程：离线缓存。打开时先用缓存（没网也能用），同时在后台取新版本，下次打开生效。
const CACHE = 'jilu-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const fresh = fetch(req).then(r => {
    if (r && r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return r;
  });
  e.waitUntil(fresh.catch(() => null));
  e.respondWith(
    caches.match(key, { ignoreSearch: true })
      .then(hit => hit || fresh)
      .catch(() => caches.match('./index.html'))
  );
});
