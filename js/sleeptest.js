// تجربة أوتوماتيك للنوم (بتشتغل بس مع ?local&sleeptest على الجهاز)
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:70vw;max-height:90vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const me = () => c.me(), W = c.world.items, bed = W.bed;
  const L = (ch, n) => { const b = ch.model.getObjectByName(n); const p = b.getWorldPosition(new (b.position.constructor)()); return bed.obj.worldToLocal(p); };
  const f2 = v => v.toFixed(2);
  const report = (ch, tag) => {
    const h = L(ch, 'Bip01_Head'), pe = L(ch, 'Bip01_Pelvis'), kl = L(ch, 'Bip01_L_Calf'), fl = L(ch, 'Bip01_L_Foot'), th = L(ch, 'Bip01_L_Thigh');
    const uL = L(ch, 'Bip01_L_UpperArm'), uR = L(ch, 'Bip01_R_UpperArm');
    log(`  ${tag}: head y ${f2(h.y)} z ${f2(h.z)} · pelvis y ${f2(pe.y)} x ${f2(pe.x)} · shoulders dy ${f2(Math.abs(uL.y - uR.y))} · knee bend ${f2(th.distanceTo(fl))}/${f2(th.distanceTo(kl) + kl.distanceTo(fl))} · phi ${f2(c.sleep.dbg().st.get(ch)?.phi || 0)}`);
  };
  try {
    await until(() => me().model, 20000, 'model');
    c.setOutfit('out'); await wait(2500);
    const before = me().look.outfit; log('outfit before', before);
    c.useItem(bed, bed.actions.find(a => a.id === 'sleep'));
    await until(() => me().look.outfit === 'pj', 20000, 'pj'); log('✓ pajamas on (behind screen), holder visible', me().holder.visible);
    await until(() => me().mode === 'sleep', 8000, 'sleep'); await wait(2500);
    log('✓ sleeping', JSON.stringify({ ...c.sleep.dbg(), st: undefined }));
    report(me(), 'me');
    log('  pillow top ~0.68 at z -0.78, mattress 0.54');
    // حبيبة وهمية نايمة جنبه
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' });
    c.scene.add(pc.root);
    const pd = { name: 'رارا', g: 'f', on: true, place: 'home', act: 'sleep', obj: 'bed', sp: c.state().sp ? 0 : 1 };
    c.others.set('p', { char: pc, data: pd, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await until(() => pc.model, 20000, 'pmodel');
    const sp = bed.spots[pd.sp]; pc.place(sp.ax, sp.az); pc.setPose('sleep', sp);
    await wait(3000);
    report(me(), 'me (cuddle)'); report(pc, 'her (cuddle)');
    const a = L(me(), 'Bip01_Pelvis'), b = L(pc, 'Bip01_Pelvis');
    const hands = ['L', 'R'].map(s => f2(L(me(), `Bip01_${s}_Hand`).distanceTo(L(pc, 'Bip01_Spine1'))));
    log('✓ cuddle: pelvis gap', f2(Math.abs(a.x - b.x)), 'my hands -> her waist', hands.join('/'), 'shoes', JSON.stringify(c.sleep.dbg().shoes));
    { const BN = ['Pelvis', 'Spine2', 'Head', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot', 'L_Hand', 'R_Hand', 'L_Forearm', 'R_Forearm'].map(n => 'Bip01_' + n);
      let mn = 9, pr = ''; for (const x of BN) for (const y of BN) { const d = L(me(), x).distanceTo(L(pc, y)); if (d < mn) { mn = d; pr = x + '~' + y; } }
      log('  closest bones me/her', f2(mn), pr, '| head x me/her', f2(L(me(), 'Bip01_Head').x), f2(L(pc, 'Bip01_Head').x), 'feet x', f2(L(me(), 'Bip01_L_Foot').x), f2(L(pc, 'Bip01_L_Foot').x));
      log('  her outfit', pc.look.outfit, 'sleep dress uK', pc.rbU && pc.rbU.uK.value, 'shoe', pc.rbU && pc.rbU.uShoe.value.getHexString(), '| duvet zTop', f2(c.sleep.dbg().zTop), 'my neck z', f2(L(me(), 'Bip01_Neck').z)); }
    // أنا مريّح (مش نايم) وهي نايمة: لازم أدخل تحت اللحاف معاها ونبص لبعض
    { const sp0 = bed.spots[c.state().sp || 0]; me().setPose('lie', sp0); await wait(2500);
      report(me(), 'me lie+she sleeps'); log('  my phi', f2(c.sleep.dbg().st.get(me())?.phi || 0), 'duvet', c.sleep.dbg().duvet, 'my duvet flag', me()._duvet, 'sleep dress', me()._sleepDr);
      me().setPose('sleep', sp0); await wait(500); }
    // صحيان
    c.goIdle(); await wait(500);
    await until(() => me().look.outfit === before, 8000, 'restore'); log('✓ woke up, outfit back to', me().look.outfit, 'duvet still (she sleeps)', c.sleep.dbg().duvet);
    pc.clearPose(); pc.mode = 'idle'; pd.act = null; pd.obj = null; pc.place(-2.5, -1.5); await wait(800);
    log('✓ nobody in bed, duvet', c.sleep.dbg().duvet, 'blanket hidden', c.sleep.dbg().blanketHidden);
    // ريّح شوية (على الضهر فوق البطانية)
    c.useItem(bed, bed.actions.find(a => a.id === 'lie')); await until(() => me().mode === 'lie', 15000, 'lie'); await wait(1500);
    report(me(), 'lie'); log('  duvet on lie', c.sleep.dbg().duvet, 'outfit', me().look.outfit);
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
