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
    await until(() => (H() || '').startsWith('empty'), 20000, 'ate'); log('✓ ate, hunger', Math.round(c.kitchen.hunger()));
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
    // ===== حبيب وهمي عشان نجرّب الحاجات اللي بينكم =====
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' });
    const m0 = c.me(); pc.place(m0.pos.x + 1.2, m0.pos.z, 0); c.scene.add(pc.root);
    const pd = { name: 'رارا', g: 'f', on: true, place: 'home', act: null, obj: null, sp: 0 };
    c.others.set('p', { char: pc, data: pd, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await until(() => c.world.items.mate, 3000, 'mate item'); log('✓ fake partner, mate:', c.world.items.mate.name);
    c.kitchen.act('cook'); await until(() => document.querySelector('[data-dish="eggs"]'), 3000); document.querySelector('[data-dish="eggs"]').click();
    await until(() => c.world.items.stove.actions[0].id === 'plate', 40000, 'ready4'); c.kitchen.act('plate');
    await until(() => H().startsWith('plate:eggs'), 20000, 'plated4');
    await until(() => c.world.items.mate.actions.some(a => a.id === 'feed'), 3000, 'feed action');
    await btn('feed');
    await until(() => c.me().mode === 'feedp', 20000, 'feeding'); log('✓ feeding pose');
    await until(() => (H() || '').startsWith('empty'), 20000, 'fed'); log('✓ fed partner');
    await btn('drop');
    c.kitchen.act('coffee'); await until(() => H() === 'cup:coffee', 20000, 'coffee'); await btn('give');
    await until(() => H() === '-', 20000, 'gave'); log('✓ gave coffee');
    const bed = c.world.items.bed; pc.setPose('lie', bed.spots[1]); pd.act = 'lie'; pd.obj = 'bed'; pd.sp = 1;
    await until(() => c.world.items.mate.actions.some(a => a.id === 'cover'), 3000, 'cover action');
    c.kitchen.act('cover'); await until(() => c.me().mode === 'give', 20000, 'covering'); await wait(2000); log('✓ covered partner');
    pc.clearPose(); pc.mode = 'idle'; pd.act = null; pd.obj = null; pc.place(c.me().pos.x + 1, c.me().pos.z, 0);
    c.emote('hug'); await until(() => c.me().mode === 'hug', 15000, 'hug'); pc.mode = 'hug'; await wait(2500); log('✓ hug, me', c.me().mode);
    pc.mode = 'idle';
    c.couple.toggleHand(); await until(() => c.state().hand === 'p', 3000, 'hand'); log('✓ holding hand');
    pc.walk([[pc.pos.x, pc.pos.z], [pc.pos.x - 3, pc.pos.z]]); await wait(2500);
    log('  follow dist', Math.hypot(pc.pos.x - c.me().pos.x, pc.pos.z - c.me().pos.z).toFixed(2), 'me mode', c.me().mode);
    c.couple.letGo(true); await until(() => !c.state().hand, 3000, 'letgo'); log('✓ let go');
    c.couple.slow(); pd.act = 'slow'; pc.mode = 'slow'; await until(() => c.me().mode === 'slow', 15000, 'slow'); await wait(2000); log('✓ slow dance');
    c.emote('stop'); pd.act = null; pc.mode = 'idle';
    const sofa = c.world.items.sofa; c.useItem(sofa, sofa.actions.find(a => a.id === 'cuddle'));
    await until(() => c.state().obj === 'sofa' && [3, 4].includes(c.state().sp) && c.me().mode === 'watch', 15000, 'cuddle'); log('✓ cuddle seat', c.state().sp);
    // اللي بيوصل من حبيبك
    c.emote('stop'); await wait(300);
    c.kitchen.onEvent({ type: 'feedme', dish: 'pasta', name: 'رارا', g: 'f', x: pc.pos.x, z: pc.pos.z, n: 2 }); await wait(500); log('✓ got fed, mode', c.me().mode);
    await wait(5000);
    c.kitchen.onEvent({ type: 'drink', k: 'tea', name: 'رارا', g: 'f' }); await until(() => H() === 'cup:tea', 2000, 'got tea'); await until(() => H() === '-', 9000, 'tea done'); log('✓ got tea and drank');
    c.couple.onEvent({ type: 'hug', x: pc.pos.x, z: pc.pos.z, name: 'رارا' }); log('✓ got hug, mode', c.me().mode);
    const pic = c.world.items.picnic; c.useItem(pic, pic.actions[0]); await until(() => c.me().mode === 'lie', 15000, 'picnic'); log('✓ lying on picnic');
    log('DONE2 ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
