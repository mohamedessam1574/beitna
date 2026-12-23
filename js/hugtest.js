// تجربة الحضن في السرير (بتشتغل بس مع ?local&nogl&hugtest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 20000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const f2 = x => (+x).toFixed(2);
  try {
    const me = c.me(), bed = c.world.items.bed, S = c.sleep;
    await until(() => me.model, 20000, 'model');
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' }); c.scene.add(pc.root);
    const o = { char: pc, data: { name: 'رارا', g: 'f', on: true, place: 'home', act: 'sleep', obj: 'bed', sp: 1 }, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true };
    c.others.set('p', o);
    await until(() => pc.model, 20000, 'pc model');
    pc.place(bed.spots[1].ax, bed.spots[1].az); pc.setPose('sleep', bed.spots[1]);
    me.place(bed.spots[0].ax, bed.spots[0].az); me.setPose('sleep', bed.spots[0]);
    await c.net.set('bedhug', null); await wait(1500);
    const L = (ch, n) => bed.obj.worldToLocal(ch.model.getObjectByName(n).getWorldPosition(new (bed.obj.position.constructor)()));
    log(S.hugDbg().btn ? '✓' : '❌', 'hug button shows when both on bed');
    S.hugBtn.click(); await wait(400);
    log(S.hugDbg().hug?.st === 'ask' ? '✓' : '❌', 'request sent', JSON.stringify(S.hugDbg().hug && { st: S.hugDbg().hug.st, to: S.hugDbg().hug.to }));
    // حبيبتك بتوافق (بنعمل اللي هيحصل عندها)
    await c.net.update('bedhug', { st: 'on' }); await wait(3500);
    const D = S.hugDbg(); log(D.hugNow ? '✓' : '❌', 'hug on, big', D.hugNow?.big === me ? 'me' : 'her', 'little side', D.hugNow?.lSide);
    const pm = L(me, 'Bip01_Pelvis'), pr = L(pc, 'Bip01_Pelvis');
    log('  pelvis x me/her', f2(pm.x), f2(pr.x), 'gap', f2(Math.abs(pm.x - pr.x)), '| phi me/her', f2(S.dbg().st.get(me)?.phi), f2(S.dbg().st.get(pc)?.phi));
    const BN = ['Pelvis', 'Spine1', 'Spine2', 'Head', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot', 'L_Thigh', 'R_Thigh'].map(n => 'Bip01_' + n);
    let mn = 9, pair = ''; for (const x of BN) for (const y of BN) { const d = L(me, x).distanceTo(L(pc, y)); if (d < mn) { mn = d; pair = x + '~' + y; } }
    log(mn > .18 ? '✓' : '❌', 'closest body bones me/her', f2(mn), pair);
    const w = L(pc, 'Bip01_Spine1'), hs = ['L', 'R'].map(s => L(me, `Bip01_${s}_Hand`).lerp(L(me, `Bip01_${s}_Finger2`), .8));   // بطن الكف مش الرسغ
    const hand = hs[0].distanceTo(w) < hs[1].distanceTo(w) ? hs[0] : hs[1];
    log(hand.distanceTo(w) < .3 ? '✓' : '❌', 'my hand on her waist', f2(hand.distanceTo(w)), 'hand y', f2(hand.y), 'her waist y', f2(w.y), 'arm over', me._armOver);
    // بتقوم ← الحضن يخلص
    c.goIdle(); await wait(2500);
    log(!S.hugDbg().hug ? '✓' : '❌', 'hug cleared after getting up');
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
