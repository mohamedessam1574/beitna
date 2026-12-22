// 🌦️ جو البيت من الجو الحقيقي (نسخة 114، طلب محمد): العاصفة بتيجي لما بتمطر بجد في المدينة،
// ولو النت مجابش الطقس بيمشي على مواسم مصر (مطر أكتر في الشتا، ومفيش تقريبًا في الصيف).
// الاتنين بيشوفوا نفس الجو: أول واحد يجيب الطقس بيحطه في البيت، والتاني بياخده منه.

// المدينة: عشان تغيّرها غيّر الاسم والإحداثيات هنا بس
export const CITY = { name: 'القاهرة', lat: 30.0444, lon: 31.2357 };

const EVERY = 10 * 60 * 1000;      // كل قد إيه نسأل عن الطقس
const STALE = 75 * 60 * 1000;      // بعد قد إيه نعتبر الطقس قديم ونمشي على المواسم
// احتمال إن ساعة معينة تبقى ممطرة في مصر في كل شهر (يناير..ديسمبر)
const SEASON = [.11, .09, .06, .025, .01, 0, 0, 0, .003, .02, .05, .1];
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// كود الطقس (WMO) → 0 صحو، 1 رذاذ، 2 مطر، 3 عاصفة
export function levelOf(code, precip = 0, wind = 0) {
  let lv = 0;
  if (code >= 95) lv = 3;
  else if ([65, 67, 82].includes(code)) lv = 3;
  else if ([61, 63, 66, 80, 81].includes(code)) lv = 2;
  else if (code >= 51 && code <= 57) lv = 1;
  if (!lv && precip > 0) lv = precip >= .5 ? 2 : 1;
  if (lv === 2 && wind >= 35) lv = 3;
  return lv;
}

export function initWeather(ctx) {
  const { net, toast } = ctx;
  let wx = { lv: 0, cloud: 0, wind: 0, soon: false, src: 'none', t: 0, ep: 0 }, shared = null, fetching = false, lastTry = 0, warned = {}, sway = 0;
  const force = new URLSearchParams(location.search).get('wx'); // للتجربة بس: ?wx=storm|rain|drizzle|soon|clear

  // مواسم مصر لو مفيش طقس من النت
  function season(now) {
    const hr = Math.floor(now / 3600e3), house = ctx.house ? ctx.house() : '';
    const at = h => { const d = new Date(h * 3600e3), r = rnd(hash(house + ':' + h)); const p = SEASON[d.getUTCMonth()]; const x = r(); if (x >= p) return 0; const y = r(); return y < .45 ? 1 : y < .85 ? 2 : 3; };
    const lv = at(hr), next = at(hr + 1);
    let ep = 0; if (lv) { ep = hr; while (ep > hr - 24 && at(ep - 1)) ep--; }
    return { lv, cloud: lv ? .55 + lv * .12 : next ? .45 : 0, wind: lv === 3 ? 40 : lv ? 15 : 8, soon: !lv && !!next, src: 'season', t: now, ep: ep * 3600e3 };
  }
  async function fetchLive() {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${CITY.lat}&longitude=${CITY.lon}&current=weather_code,precipitation,wind_speed_10m,cloud_cover&hourly=precipitation_probability,weather_code&forecast_hours=3&timezone=Africa%2FCairo`;
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json(), c = j.current || {};
      const lv = levelOf(c.weather_code | 0, +c.precipitation || 0, +c.wind_speed_10m || 0);
      const hp = (j.hourly && j.hourly.precipitation_probability) || [], hc = (j.hourly && j.hourly.weather_code) || [];
      const soon = !lv && (hp.slice(0, 2).some(p => p >= 60) || hc.slice(0, 2).some(k => levelOf(k) >= 2));
      return { lv, cloud: Math.max((+c.cloud_cover || 0) / 100, lv ? .7 : 0, soon ? .5 : 0), wind: +c.wind_speed_10m || 0, soon, src: 'live', code: c.weather_code | 0 };
    } finally { clearTimeout(to); }
  }
  async function refresh() {
    const now = net.now();
    if (fetching || now - lastTry < 60e3) return;
    if (shared && shared.src === 'live' && now - shared.t < EVERY) return;
    fetching = true; lastTry = now;
    try {
      const w = await fetchLive(), prev = shared;
      // بداية المطرة: لو كانت بتمطر قبل كده بنفس الطرطشة نسيب نفس البداية
      w.ep = w.lv ? (prev && prev.lv && prev.ep && now - prev.t < STALE ? prev.ep : now) : 0;
      w.t = now;
      net.set('weather', w);
      if (net.offline) onNet(w);
    } catch (e) { console.warn('weather', e && e.message); }
    fetching = false;
  }
  function onNet(v) { shared = v && v.t ? v : null; }
  function current() {
    const now = net.now();
    if (force) {
      const lv = { storm: 3, rain: 2, drizzle: 1 }[force] || 0;
      return { lv, cloud: lv ? .6 + lv * .1 : force === 'soon' ? .5 : 0, wind: lv === 3 ? 45 : 10, soon: force === 'soon', src: 'test', t: now, ep: lv ? Math.floor(now / 3600e3) * 3600e3 : 0 };
    }
    if (shared && now - shared.t < STALE) return shared;
    return season(now);
  }
  let tick = 0;
  function update(dt, t) {
    if ((tick -= dt) <= 0) {
      tick = 1;
      if (!force) refresh();
      const prev = wx; wx = current();
      // إنذار قبل المطر: مرة واحدة لكل ساعة
      if (wx.soon && !wx.lv) { const k = Math.floor(net.now() / 3600e3); if (!warned[k]) { warned[k] = 1; toast(ctx.clothesUp && ctx.clothesUp() ? '🌥️ السما بتغيم والمطر جاي… لمّوا الغسيل' : '🌥️ السما بتغيم والمطر جاي', 4500); } }
      if (wx.lv && !prev.lv) toast(wx.lv === 3 ? '⛈️ عاصفة برعد برّه!' : wx.lv === 2 ? '🌧️ بتمطر برّه' : '🌦️ رذاذ خفيف برّه', 3000);
    }
    // الشجر بيتهز على قد الريح
    const amp = wx.lv === 3 ? .07 : wx.lv === 2 ? .025 : wx.wind > 25 ? .02 : .006;
    sway += (amp - sway) * Math.min(1, dt);
    (ctx.trees ? ctx.trees() : []).forEach((tr, i) => { tr.rotation.z = Math.sin(t * (1.6 + i * .13) + i) * sway; tr.rotation.x = Math.cos(t * (1.3 + i * .11) + i * 2) * sway * .5; });
  }
  const icon = night => wx.lv === 3 ? '⛈️' : wx.lv === 2 ? '🌧️' : wx.lv === 1 ? '🌦️' : wx.cloud > .55 ? '☁️' : night ? '🌙' : '☀️';
  return { update, listen: () => net.on('weather', onNet), get: () => wx, icon, levelOf, season, dbg: () => ({ wx, shared, city: CITY }) };
}
