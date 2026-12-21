// Service worker بسيط: بيخلّي اللعبة تتسطّب كتطبيق، وبيجيب أحدث نسخة دايماً من النت
// الأصوات بس بتتحفظ على الموبايل بعد أول مرة عشان متتحملش كل مرة (نسخة 84)
const SND = 'beitna-snd-v84';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('beitna-snd-') && k !== SND).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && u.pathname.includes('/sounds/')) {
    e.respondWith(caches.open(SND).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))).catch(() => fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
