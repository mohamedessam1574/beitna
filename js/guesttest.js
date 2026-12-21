// تجربة أوتوماتيك للضيوف وحرب المخدات (بتشتغل بس مع ?local&gtest على الجهاز)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'stlog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:12px monospace;padding:6px;max-width:60vw;max-height:90vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { } await wait(200); } log('❌ TIMEOUT', what); return false; };
  const V = () => c.guests.info();
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  try {
    // ===== حرب مخدات مع حبيب وهمي =====
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_2' }, name: 'رارا' });
    const m0 = c.me(); pc.place(-4.5, -2.6, 0); c.scene.add(pc.root);
    c.others.set('p', { char: pc, data: { name: 'رارا', g: 'f', on: true, place: 'home', act: null, obj: null, sp: 0, look: { model: 'rb_f_2' } }, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await c.pillow.tidy(); await wait(800);
    const bed = c.world.items.bed;
    await until(() => bed.actions.some(a => a.id === 'grab'), 5000, 'grab action'); log('✓ bed menu:', bed.actions.map(a => a.id).join(','));
    c.useItem(bed, bed.actions.find(a => a.id === 'grab'));
    await until(() => c.state().pil === 0 || c.state().pil === 1, 25000, 'holding'); log('✓ holding pillow', c.state().pil);
    await until(() => document.querySelector('#pfbar:not(.hide) button[data-p="throw"]'), 4000, 'throw btn'); log('✓ bar:', document.querySelector('#pfbar b').textContent);
    let hits = 0;
    for (let k = 0; k < 3; k++) {
      if (c.state().pil === null || c.state().pil === undefined) {
        const it = c.world.items.pillow0 || c.world.items.pillow1;
        if (!it) { c.useItem(bed, bed.actions.find(a => a.id === 'grab') || bed.actions[0]); }
        else c.useItem(it, it.actions[0]);
        await until(() => c.state().pil === 0 || c.state().pil === 1, 25000, 'regrab ' + k);
      }
      document.querySelector('#pfbar button[data-p="throw"]').click();
      await until(() => c.state().pil === null, 4000, 'released');
      await wait(2200);
      const sc = await new Promise(r => c.net.on('pf/sc', v => r(v)));
      log(`✓ throw ${k + 1} · score`, JSON.stringify(sc), '· pillows', JSON.stringify(c.pillow.mess()));
    }
    log('scoreboard:', document.querySelector('#pfscore')?.textContent, document.querySelector('#pfscore')?.className);
    c.others.get('p').data.on = false;
    // ===== زيارة =====
    await until(() => V() && V().st === 'ring', 30000, 'ring'); log('✓ ring:', V().g.map(d => d.n + '/' + d.k + '/' + d.dr).join(' + '));
    await until(() => document.querySelector('#doorbar:not(.hide)'), 4000, 'doorbar'); log('✓ doorbar:', document.querySelector('#doorbar b').textContent);
    await wait(3000);
    document.querySelector('#doorbar button').click();
    await until(() => V() && V().st === 'in', 25000, 'opened'); log('✓ opened, wait', V().wait, 'seats', JSON.stringify(V().seats), 'clean', V().clean, V().cn);
    await until(() => c.world.items.guest0 && c.world.items.guest0.actions.some(a => a.id === 'greet'), 30000, 'seated'); log('✓ seated, menu:', c.world.items.guest0.actions.map(a => a.label).join(' | '));
    const g0 = c.world.items.guest0;
    c.useItem(g0, g0.actions.find(a => a.id === 'greet'));
    await until(() => V().gr && V().gr[0], 20000, 'greeted'); log('✓ greeted');
    await wait(1500);
    const dr = V().g[0].dr;
    c.kitchen.act(dr);
    await until(() => c.state().hold === 'cup:' + dr, 30000, 'brewed'); log('✓ made', dr);
    await until(() => document.querySelector('#doorbar:not(.hide) button[data-d^="drink"]'), 3000, 'serve bar'); log('✓ serve bar:', document.querySelector('#doorbar').textContent);
    const g0b = c.world.items.guest0;
    await until(() => c.world.items.guest0.actions.some(a => a.id === 'drink'), 3000, 'drink action');
    c.useItem(c.world.items.guest0, c.world.items.guest0.actions.find(a => a.id === 'drink'));
    await until(() => V().srv && V().srv[0], 20000, 'served'); log('✓ served drink, hold now', c.state().hold || '-');
    c.useItem(c.world.items.guest0, c.world.items.guest0.actions.find(a => a.id === 'talk'));
    await until(() => V().talk && V().talk[0], 20000, 'talked'); log('✓ talked');
    await wait(3000);
    log('bubbles:', [...document.querySelectorAll('.tag .bub:not(.hide)')].map(b => b.textContent).join(' || '));
    log('guest0 name:', c.world.items.guest0.name);
    // أكل للضيف التاني (أو الأول)
    const gi = V().g.length > 1 ? 1 : 0, gid = 'guest' + gi;
    c.kitchen.act('cook'); await until(() => document.querySelector('[data-dish="eggs"]'), 3000, 'recipes'); document.querySelector('[data-dish="eggs"]').click();
    await until(() => c.world.items.stove.actions[0].id === 'plate', 60000, 'eggs ready'); c.kitchen.act('plate');
    await until(() => (c.state().hold || '').startsWith('plate:eggs'), 20000, 'plated'); log('✓ plated eggs');
    await until(() => c.world.items[gid].actions.some(a => a.id === 'food'), 3000, 'food action');
    c.useItem(c.world.items[gid], c.world.items[gid].actions.find(a => a.id === 'food'));
    await until(() => V().food && V().food[gi], 20000, 'fed'); log('✓ served food to', gid);
    await wait(7000);
    log('bubbles2:', [...document.querySelectorAll('.tag .bub:not(.hide)')].map(b => b.textContent).join(' || '));
    await until(() => !V() || V().st === 'leave', 240000, 'leave'); log('✓ leaving, moods', JSON.stringify(V() && V().mood));
    await wait(5000); log('bubbles3:', [...document.querySelectorAll('.tag .bub:not(.hide)')].map(b => b.textContent).join(' || '), '| toast:', document.querySelector('#toast')?.textContent);
    await until(() => !V(), 60000, 'done'); log('✓ visit done');
    log('ALL DONE ✓');
  } catch (e) { log('❌', e.message, e.stack); }
}
