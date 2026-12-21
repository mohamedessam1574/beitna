// تجربة أوتوماتيك للمطبخ (بتشتغل بس مع ?local&selftest على الجهاز، مش في اللعبة العادية)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'stlog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:12px monospace;padding:6px;max-width:96vw;max-height:90vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const H = () => c.state().hold || '-';
  const btn = async k => { await until(() => document.querySelector(`#holdbar:not(.hide) button[data-h="${k}"]`), 5000, 'btn ' + k); document.querySelector(`#holdbar button[data-h="${k}"]`).click(); };
  try {
    log('start hunger', Math.round(c.kitchen.hunger()));
    // 1) بيض (من غير تقطيع)
    c.kitchen.act('cook');
    await until(() => document.querySelector('[data-dish="eggs"]'), 3000, 'recipes panel');
    document.querySelector('[data-dish="eggs"]').click();
    await until(() => H().startsWith('ingr:eggs'), 20000, 'ingr eggs'); log('✓ fridge ->', H());
    await until(() => H() === '-', 20000, 'pot put'); log('✓ on stove, mode', c.me().mode);
    await until(() => c.world.items.stove.actions[0].id === 'plate', 20000, 'ready'); log('✓ ready, stove menu:', c.world.items.stove.actions.map(a => a.id).join(','));
    c.kitchen.act('plate');
    await until(() => H().startsWith('plate:eggs'), 20000, 'plated'); log('✓ plated', H());
    await btn('eat');
    await until(() => H() === 'empty', 20000, 'ate'); log('✓ ate, hunger', Math.round(c.kitchen.hunger()));
    await btn('sink');
    await until(() => H() === '-', 20000, 'washed'); log('✓ washed plate');
    // 2) شاي
    c.kitchen.act('tea');
    await until(() => H() === 'cup:tea', 20000, 'tea'); log('✓ tea made');
    await btn('sip');
    await until(() => H() === '-', 20000, 'drank'); log('✓ drank tea, hunger', Math.round(c.kitchen.hunger()));
    // 3) مكرونة بتقطيع وتتحط على السفرة
    c.kitchen.act('cook');
    await until(() => document.querySelector('[data-dish="pasta"]'), 3000, 'recipes 2');
    document.querySelector('[data-dish="pasta"]').click();
    await until(() => H().startsWith('chop:pasta'), 30000, 'chopped'); log('✓ chopped', H());
    await until(() => H() === '-', 20000, 'pot2'); log('✓ pasta on stove');
    c.kitchen.act('stir'); await wait(3500); log('✓ stirred');
    await until(() => c.world.items.stove.actions[0].id === 'plate', 20000, 'ready2');
    c.kitchen.act('plate');
    await until(() => H().startsWith('plate:pasta'), 20000, 'plated2'); log('✓ plated pasta');
    await btn('table');
    await until(() => H() === '-', 20000, 'table'); log('✓ on table:', c.world.items.table.name);
    const tb = c.world.items.table; c.useItem(tb, tb.actions.find(a => a.id === 'dine'));
    const h0 = c.kitchen.hunger();
    await until(() => c.kitchen.hunger() > h0 + 5, 20000, 'dined'); log('✓ dined, hunger', Math.round(c.kitchen.hunger()));
    // 4) حرق الأكل
    c.kitchen.act('cook'); await until(() => document.querySelector('[data-dish="eggs"]'), 3000); document.querySelector('[data-dish="eggs"]').click();
    await until(() => c.world.items.stove.actions[0].id === 'plate', 30000, 'ready3');
    await until(() => c.world.items.stove.actions[0].id === 'trash', 20000, 'burnt'); log('✓ burnt detected');
    c.kitchen.act('trash'); await until(() => c.world.items.stove.actions[0].id === 'cook', 20000, 'trashed'); log('✓ trashed');
    c.kitchen.albumPanel(); log('album rows', document.querySelectorAll('#panelBody .album div').length);
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
