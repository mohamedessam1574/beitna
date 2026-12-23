// تجربة نور البيت (?local&nogl&hour=22&lighttest) — للتجربة بس
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'lt'; pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(120); } return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  try {
    const me = c.me(), W = c.world, R = c.rooms;
    await until(() => me.model, 30000); await wait(1500);
    const I = id => W.items[id];
    ['sw_liv', 'sw_kit', 'bswitch', 'sw_bath', 'sw_baby', 'sw_out', 'bedlampL', 'bedlampR'].forEach(id => ok(I(id) && I(id).actions.length, 'item', id, I(id) && I(id).name, I(id) && I(id).actions.map(a => a.label).join(' / ')));
    ok(c.night(), 'night now');
    const lampsOn = k => c.lamps().filter(l => R.lit(l) && c.keyOf(l) === k).length;
    for (const [k, id] of [['liv', 'sw_liv'], ['kit', 'sw_kit'], ['bed', 'bswitch'], ['bath', 'sw_bath'], ['baby', 'sw_baby']]) {
      me.clearPose && me.clearPose(); me.path = []; me.place(-4, 1.6, 0); me.mode = 'idle'; await wait(400);
      R.act(`lt:${k}:0`, I(id));
      const done = await until(() => R.get(k) === 0, 25000);
      const s = I(id).spots[0], d = Math.hypot(me.pos.x - s.ax, me.pos.z - s.az);
      await wait(900);
      ok(done && d < .8, k, 'off by walking to the switch', 'dist', d.toFixed(2), 'dark', c.shade(k).toFixed(2), 'emissive', c.emis(k).toFixed(2));
      ok(c.shade(k) > .3, k, 'room goes dark at night');
      R.act(`lt:${k}:1`, I(id)); await until(() => R.get(k) === 1, 15000); await wait(900);
      ok(c.shade(k) < .05, k, 'back on, not dark', c.shade(k).toFixed(2), 'emissive', c.emis(k).toFixed(2));
    }
    R.act('lt:kit:0', I('sw_kit')); await until(() => R.get('kit') === 0, 20000); await wait(600);
    log('kit-off lamps', JSON.stringify(c.lamps().map(l => [l.pos[0], l.pos[2], c.keyOf(l), R.lit(l), +l.shade.material.emissiveIntensity.toFixed(2), !!l.outdoor, l.lk || ''])));
    R.act('lt:kit:1', I('sw_kit')); await until(() => R.get('kit') === 1, 20000);
    // أباجورة
    R.act('lt:lampL:0', I('bedlampL')); await until(() => R.get('lampL') === 0, 20000); ok(R.get('lampR') === 1, 'left bedside lamp off, right stays on');
    R.act('lt:bed:0', I('bswitch')); await until(() => R.get('bed') === 0, 20000); await wait(900);
    ok(c.shade('bed') > .1 && c.shade('bed') < .4, 'bed: main off, one lamp on = dim', c.shade('bed').toFixed(2), 'light()', R.light());
    R.act('lt:lamps:0', I('bswitch')); await until(() => R.get('lampR') === 0, 20000); await wait(900);
    ok(c.shade('bed') > .45, 'all off = dark', c.shade('bed').toFixed(2), R.light());
    R.act('lt:lamps:1', I('bswitch')); await until(() => R.get('lampL') === 1, 20000);
    R.act('lt:bed:1', I('bswitch')); await until(() => R.get('bed') === 1, 20000);
    // برا
    R.act('lt:out:0', I('sw_out')); await until(() => R.get('out') === 0, 20000); await wait(500);
    ok(!R.outOn() && c.lamps().filter(l => l.outdoor && R.lit(l)).length === 0, 'outside off: porch + garden lamps off', c.lamps().filter(l => l.outdoor).length, 'outdoor lamps');
    R.act('lt:out:1', I('sw_out')); await until(() => R.get('out') === 1, 20000); ok(R.outOn(), 'outside on');
    ok(c.lamps().some(l => l.porch), 'porch lamp exists');
    // النور بيفضل مكانه (متزامن)
    log('shared', JSON.stringify(c.shared()));
    // المفاتيح بتنزل مع الحيطة
    log('switch y', JSON.stringify(c.swY()));
    log('pool', JSON.stringify(c.pool()));
    log('DONE');
  } catch (e) { log('❌ EXC', e.stack || e); }
}
