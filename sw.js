// Service worker بسيط: بيخلّي اللعبة تتسطّب كتطبيق، وبيجيب أحدث نسخة دايماً من النت
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
