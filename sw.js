// Service worker (نسخة 153)
// 1) الصفحة نفسها: دايماً من النت الأول عشان أي نسخة جديدة توصل، ولو النت مردش في 4 ثواني بتفتح آخر نسخة كاملة على الموبايل
// 2) الموديلات والصور والأصوات: بتتحفظ بعد أول مرة. لو ملف اتغيّر، index.html بيشيل القديم (قايمة assets اللي بيكتبها tools/release.mjs)
// 3) كود اللعبة (dist/) index.html هو اللي بينزّله ويحفظه، وأي حاجة تانية (Firebase، يوتيوب) مبنلمسهاش
const SND = 'beitna-snd-v84', APP = 'beitna-app-1', ASSETS = 'beitna-assets-1';
const KEEP = [SND, APP, ASSETS];
const HOME = new URL('./', self.location).pathname;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('beitna-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
async function saved(name, req) {
  const c = await caches.open(name).catch(() => null);
  const hit = c && await c.match(req).catch(() => null);
  if (hit) return hit;
  const r = await fetch(req);
  if (c && r.status === 200) c.put(req, r.clone()).catch(() => { });
  return r;
}
async function goodPage() {
  try {
    const c = await caches.open(APP), v = await c.match(HOME + '__good');
    return v ? await c.match(HOME + '__index/' + await v.text()) : null;
  } catch { return null; }
}
async function page(url) {
  const old = await goodPage();
  if (old && url.searchParams.has('old')) return old;
  const net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' });
  if (!old) return net;
  const r = await Promise.race([net.catch(() => null), new Promise(f => setTimeout(f, 4000, null))]);
  return r && r.ok ? r : old;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range')) return;
  if (q.mode === 'navigate') { if (u.pathname === HOME || u.pathname === HOME + 'index.html') e.respondWith(page(u)); return; }
  const p = u.pathname.slice(HOME.length);
  if (p.startsWith('sounds/')) e.respondWith(saved(SND, q));
  else if (/^(models|textures|icons)\//.test(p)) e.respondWith(saved(ASSETS, q));
});
