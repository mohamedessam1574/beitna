// تجربة الاسم فوق الراس والهدية مرة كل 24 ساعة (بتشتغل بس مع ?local&nogl&tagtest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const ok = (b, ...a) => log(b ? '✓' : '❌', ...a), f0 = x => Math.round(x);
  try {
    const me = c.me(), cam = c.camera, ctl = c.controls;
    await until(() => me.model);
    me.tag.emo.textContent = '🎶';
    const headY = () => { const v = me.model.getObjectByName('Bip01_Head').getWorldPosition(new (me.pos.constructor)()); v.project(cam); return (-v.y * .5 + .5) * innerHeight; };
    const hud = () => document.querySelector('#hud .stats').getBoundingClientRect().bottom;
    for (const mode of ['idle', 'dance', 'sit', 'hide', 'sleep']) {
      if (c.follow !== undefined) { }
      me.path = []; me.place(-4.5, 1.5, 0); if (mode === 'sit' || mode === 'sleep') me.setPose(mode, c.world.items[mode === 'sit' ? 'sofa' : 'bed'].spots[0]); else { me.clearPose && me.clearPose(); me.act(mode); }
      // كاميرا قريبة وواطية فالراس يبقى فوق جنب الأزرار
      ctl.target.set(me.pos.x, 0, me.pos.z); cam.position.set(me.pos.x, 1.6, me.pos.z + 4.6); ctl.update();
      await wait(2500);
      const r = me.tag.el.getBoundingClientRect(), nm = me.tag.nm.getBoundingClientRect(), emo = me.tag.emo.getBoundingClientRect(), hy = headY();
      log(` ${mode}: head y ${f0(hy)} | tag ${f0(r.top)}–${f0(r.bottom)} | name bottom ${f0(nm.bottom)} | notes ${f0(emo.top)}–${f0(emo.bottom)} | hud ${f0(hud())} | headUp ${c.headUp().toFixed(2)}`);
      ok(r.bottom <= hy + 2, mode, 'name+notes above the head');
      ok(r.top >= hud() - 4, mode, 'not under the top buttons');
    }
    // الهدية
    const now = c.net.now(), G = c.gift;
    await c.net.set('giftAt', now - 3 * 3600e3); await wait(200);
    ok(G.tooSoon(now), 'gift 3h ago → no new gift now');
    await c.net.set('giftAt', now - 25 * 3600e3); await wait(200);
    ok(!G.tooSoon(now), 'gift 25h ago → gift allowed');
    await c.net.set('giftAt', now + 1000); await wait(200);
    ok(!G.tooSoon(now), 'same gift (claimed in this slot) still shows for the partner');
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
