const CACHE = 'daily-schedule-pwa-v7';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/notes.html',
  '/styles.css',
  '/script.js',
  '/notes.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/invitation.html',
  '/invitation/invite.css',
  '/invitation/invite.js',
  '/invitation/raleway.woff2',
  '/invitation/card.webp',
  '/invitation/swan-l.webp',
  '/invitation/swan-r.webp',
  '/invitation/swans-pair.webp',
  '/invitation/names.webp',
  '/invitation/env-back.webp',
  '/invitation/env-pocket.webp',
  '/invitation/env-flap.webp',
  '/invitation/env-liner.webp',
  '/invitation/seal.webp',
  '/invitation/flap-shadow.webp',
  '/invitation/card-shadow.webp',
  '/invitation/feather-1.webp',
  '/invitation/feather-2.webp',
  '/invitation/leather.webp',
  '/invitation/engagement.ics'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
      )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.mp3')) return; // Safari streams audio in ranges; let the network handle it

  // Pages and the invitation's code: newest version first, cache only when offline.
  if (request.mode === 'navigate' || /^\/invitation\/.+\.(js|css)$/.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(request, { ignoreSearch: true })
            .then((hit) => hit || (request.mode === 'navigate' ? caches.match('/index.html') : Response.error()))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
