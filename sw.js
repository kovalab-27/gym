/* Офлайн-кэш приложения Gym. Префикс кэша trenirovki- оставлен ради совместимости со старыми версиями.
   При выкладке новой версии поменяй VERSION, иначе телефоны продолжат показывать старую. */
const VERSION = '2.7.0';
const CACHE = 'trenirovki-' + VERSION;
const ASSETS = [
  './', 'index.html', 'app.js', 'anatomy.js', 'data.js', 'features.js', 'voice.js', 'manifest.webmanifest',
  'icons/icon-v2-192.png', 'icons/icon-v2-512.png', 'icons/icon-v2-maskable-512.png',
  'icons/apple-touch-icon-v2.png', 'icons/favicon-v2-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('trenirovki-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* шрифт Manrope с Google Fonts: берём из кэша, чтобы без интернета вид не менялся */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }))).catch(() => fetch(req)));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.match(req, {ignoreSearch: true})
        .then(hit => hit || caches.match('index.html'))
        .then(hit => hit || fetch(req))
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
