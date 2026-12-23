// تجربة أوتوماتيك للحمام والنور واللبس (بتشتغل بس مع ?local&bathtest على الجهاز، مش في اللعبة العادية)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'stlog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:60vw;max-height:90vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; window.__bt = pre.textContent; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const W = c.world.items, me = () => c.me(), S = () => c.state();
  const bar = k => document.querySelector(`.bathbar:not(.hide) button[data-b="${k}"]`);
  const press = async k => { await until(() => bar(k), 6000, 'bar ' + k); bar(k).click(); };
  const handTo = (ch, side, v) => { const b = ch.model && ch.model.getObjectByName(`Bip01_${side}_Hand`); if (!b) return -1; const p = b.getWorldPosition(new v.constructor()); return +p.distanceTo(v).toFixed(2); };
  const headOf = ch => { const b = ch.model.getObjectByName('Bip01_Head'); return b.getWorldPosition(new (b.position.constructor)()); };
  const stop = c.params.get('stop');
  try {
    await until(() => me().model, 20000, 'model');
    const only = c.params.get('only');
    if (!only) {
    // 1) الشاور
    c.bath.act('shower');
    await until(() => me().mode === 'shower' && S().obj === 'shower', 20000, 'in shower'); log('✓ in shower, sp', S().sp);
    await until(() => document.querySelector('.bathbar:not(.hide)'), 3000, 'bar');
    log('  bar:', [...document.querySelectorAll('.bathbar button')].map(b => b.textContent).join(' | '));
    await wait(1500);
    log('  drops visible', c.bathDbg().drops, 'frost', c.bathDbg().frost.toFixed(2));
    if (!bar('hot')) { await press('cold'); await wait(300); } // لو المية فاضلة سخنة من تجربة قبل كده
    await press('hot'); await wait(4000); log('✓ hot water, steam', c.bathDbg().steam.toFixed(2), 'mirror', c.bathDbg().mirror.toFixed(2));
    await press('sham'); await until(() => me().mode === 'shampoo', 3000, 'shampoo'); await wait(1500);
    const hd = headOf(me()); log('✓ shampoo: hands to head', handTo(me(), 'L', hd), handTo(me(), 'R', hd), 'foam', c.bathDbg().foam(me()).hair.toFixed(2));
    if (stop === 'sham') return log('STOP');
    await until(() => me().mode === 'shower', 8000, 'shampoo done');
    await press('rinse'); await until(() => me().mode === 'rinse', 3000, 'rinse'); await until(() => me().mode === 'shower', 8000, 'rinse done'); log('✓ rinsed, foam', c.bathDbg().foam(me()).hair.toFixed(2));
    await press('loof'); await until(() => me().mode === 'selfscrub', 3000, 'loof'); await wait(1500); log('✓ self scrub, back foam', c.bathDbg().foam(me()).back.toFixed(2), 'prop', c.bathDbg().prop(me()));
    await until(() => me().mode === 'shower', 8000, 'loof done');
    await press('cold'); await wait(800); log('✓ cold, shower state', JSON.stringify(c.bathDbg().shw));
    await press('out'); await until(() => S().obj !== 'shower', 6000, 'out'); await wait(1200);
    log('✓ out of shower, bath', JSON.stringify(S().bath && { tw: S().bath.tw, wet: !!S().bath.wt, wh: !!S().bath.wh }), 'tap', c.bathDbg().shw && c.bathDbg().shw.on, 'clean', Math.round(c.bath.clean()));
    log('  towel visible', c.bathDbg().wrap(me()));
    await until(() => me().mode === 'idle', 8000, 'idle after out');
    const p0 = c.bathDbg().prints(); await c.walkTo(me().pos.x + 1.5, me().pos.z - 1.5); await wait(2500); log('✓ wet footprints', c.bathDbg().prints() - p0);
    if (stop === 'towel') return log('STOP');
    // 2) السنان والسشوار
    c.bath.act('brush'); await until(() => me().mode === 'brush', 20000, 'brush'); await wait(1200);
    log('✓ brushing, hand->mouth', handTo(me(), 'R', headOf(me())), 'prop', c.bathDbg().prop(me()));
    await until(() => me().mode !== 'brush', 15000, 'brush done');
    c.bath.act('dry'); await until(() => me().mode === 'dry', 20000, 'dry'); await wait(1200); log('✓ hair dryer, prop', c.bathDbg().prop(me()));
    await until(() => me().mode !== 'dry', 15000, 'dry done'); log('✓ hair dried, wh', !!(S().bath && S().bath.wh));
    // 3) البُرنس
    c.bath.act('robe'); await until(() => S().bath && S().bath.tw === 'r', 20000, 'robe'); await wait(500); log('✓ robe on, wrap', c.bathDbg().wrap(me()));
    // 4) البانيو
    c.bath.act('fill'); await until(() => c.bathDbg().tub, 20000, 'tub filling'); log('✓ tub filling'); await wait(3000);
    c.bath.act('soak'); await until(() => me().mode === 'soak', 20000, 'soak'); await wait(1000);
    log('✓ in tub, root y', me().root.position.y.toFixed(2), 'level', c.bathDbg().level().toFixed(2), 'bar', [...document.querySelectorAll('.bathbar button')].map(b => b.dataset.b).join(','));
    if (stop === 'tub') return log('STOP');
    await wait(12000); log('  level', c.bathDbg().level().toFixed(2), 'steam', c.bathDbg().steam.toFixed(2));
    await press('duck'); await wait(500); await press('tubout'); await until(() => me().mode === 'idle' && S().obj !== 'tub', 15000, 'tub out'); log('✓ out of tub, towel?', S().bath && S().bath.tw);
    c.bath.act('drain'); await until(() => c.bathDbg().tub && c.bathDbg().tub.dr, 20000, 'drain'); await until(() => !c.bathDbg().tub, 20000, 'drained'); log('✓ drained');
    // 5) حبيب وهمي
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' });
    c.scene.add(pc.root);
    const pd = { name: 'رارا', g: 'f', on: true, place: 'home', act: 'shower', obj: 'shower', sp: 0, bath: null };
    c.others.set('p', { char: pc, data: pd, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await until(() => pc.model, 20000, 'partner model');
    pc.place(W.shower.spots[0].ax, W.shower.spots[0].az); pc.setPose('shower', W.shower.spots[0]);
    await until(() => W.mate && W.mate.actions.some(a => a.id === 'scrub'), 4000, 'scrub action'); log('✓ partner in shower, mate:', W.mate.actions.map(a => a.id).join(','));
    c.bath.act('scrub'); await until(() => me().mode === 'scrub', 20000, 'scrubbing'); await wait(1500);
    const ps = pc.model.getObjectByName('Bip01_Spine2').getWorldPosition(headOf(pc).clone());
    log('✓ scrubbing back: R hand->partner back', handTo(me(), 'R', ps), 'partner back foam', c.bathDbg().foam(pc).back.toFixed(2), 'sp', S().sp);
    if (stop === 'scrub') return log('STOP');
    await until(() => me().mode === 'shower', 10000, 'scrub done');
    c.bath.act('hairwash'); await until(() => me().mode === 'hairwash', 8000, 'hairwash'); await wait(1500);
    log('✓ washing her hair: hands->head', handTo(me(), 'L', headOf(pc)), handTo(me(), 'R', headOf(pc)), 'foam', c.bathDbg().foam(pc).hair.toFixed(2));
    await until(() => me().mode === 'shower', 10000, 'hairwash done');
    await press('out'); await until(() => S().obj !== 'shower', 6000, 'out2');
    pc.clearPose(); pc.mode = 'idle'; pc.place(-0.2, -1.2, Math.PI / 2); pd.act = null; pd.obj = null; pd.bath = { wh: c.now() + 60000 };
    await until(() => W.mate && W.mate.actions.some(a => a.id === 'dryp'), 4000, 'dryp action');
    c.bath.act('dryp'); await until(() => me().mode === 'dryp', 20000, 'dryp'); await wait(1200);
    log('✓ drying her hair with dryer, prop', c.bathDbg().prop(me()), 'dist', Math.hypot(me().pos.x - pc.pos.x, me().pos.z - pc.pos.z).toFixed(2));
    await until(() => me().mode === 'idle', 15000, 'dryp done');
    // سنان مع بعض
    pc.place(W.bsink.spots[1].ax, W.bsink.spots[1].az); pc.setPose('brush', W.bsink.spots[1]); pd.act = 'brush'; pd.obj = 'bsink'; pd.sp = 1;
    await until(() => W.mate && W.mate.actions.some(a => a.id === 'brushw'), 4000, 'brushw');
    c.bath.act('brushw'); await until(() => me().mode === 'brush', 20000, 'brush together'); log('✓ brushing together at spots', S().sp, pd.sp);
    await until(() => me().mode !== 'brush', 15000, 'brush2 done');
    // تليفون: بانيو مع بعض
    c.bath.act('fill'); await until(() => c.bathDbg().tub, 20000, 'tub2'); await wait(2500);
    pc.place(W.tub.spots[0].ax, W.tub.spots[0].az); pc.setPose('soak', W.tub.spots[0]); pd.act = 'soak'; pd.obj = 'tub'; pd.sp = 0;
    c.bath.act('soakw'); await until(() => me().mode === 'soak', 20000, 'soak together'); log('✓ in tub together, my sp', S().sp);
    await press('tubout'); await until(() => S().obj !== 'tub', 10000, 'out3');
    pc.clearPose(); pc.mode = 'idle'; pd.act = null; pd.obj = null;
    }
    if (!only || only === 'light') {
    // 6) النور
    c.rooms.act('off'); await until(() => c.rooms.light() === 'off', 20000, 'light off'); await wait(1200); log('✓ bedroom light off', c.rooms.light());
    c.rooms.act('lamp'); await until(() => c.rooms.light() === 'lamp', 20000, 'lamp'); log('✓ lamp only');
    c.rooms.act('on'); await until(() => c.rooms.light() === 'on', 20000, 'light on'); log('✓ light on', 'me', me().pos.x.toFixed(2), me().pos.z.toFixed(2), me().mode);
    }
    // 7) اللبس
    const wd = W.wardrobe; log('  wardrobe acts', wd.actions.map(a => a.id).join(','), 'me', me().pos.x.toFixed(1), me().pos.z.toFixed(1), me().mode); c.useItem(wd, wd.actions[0]); await wait(300); log('  after use: mode', me().mode, 'path', me().path && me().path.length, 'modal', document.getElementById('modal').className);
    await until(() => document.querySelector('#modal .outfits'), 20000, 'outfits'); log('  modal html', document.getElementById('modal').innerText.slice(0, 120));
    log('  outfits:', [...document.querySelectorAll('#modal .outfits button')].map(b => b.textContent).join(' | '));
    document.querySelector('#modal .outfits button[data-o="pj"]').click();
    await wait(400); log('✓ changing… hidden behind screen', me().holder.visible === false || 'visible');
    await wait(2000); log('✓ outfit', me().look.outfit, 'uK', me().rbU && me().rbU.uK.value, 'holder', me().holder.visible);
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
