// تجربة الجولة التانية من «كل حاجة زي الحقيقة» (بتشتغل بس مع ?local&nogl&realtest2&babyseed=0)
import * as THREE from 'three';
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const D = () => c.real2().dbg();
  const sample = async (ms, f) => { let mx = -1e9; const t0 = performance.now(); while (performance.now() - t0 < ms) { mx = Math.max(mx, f()); await wait(50); } return mx; };
  try {
    const me = c.me(), I = c.world.items;
    // 1) صوت الخطوات
    const st = [[4, 3], [-4, 3], [1, -3], [5, -3], [-4, -3], [0, 9], [-4, 6.6]].map(([x, z]) => c.stepName(x, z));
    ok(st.join() === 'stTile,stWood,stTile,stCarpet,stWood,stGrass,stHard', 'steps by floor:', st.join(' '));
    // 2) القعدة بالراحة
    const sofa = I.sofa || I.armchair; const sp = sofa.spots[0];
    me.place(sp.ax, sp.az, 0); await wait(100);
    me.setPose('sit', sp); await wait(60);
    const e1 = me._ease ? +me._ease.k.toFixed(2) : -1, bx = me.body.position.length();
    await wait(1400);
    ok(e1 > 0 && !me._ease, 'sit eases in: k after 60ms', e1, '| body offset', bx.toFixed(2), '| done after 1.4s', !me._ease);
    me.clearPose(); await wait(60); const e2 = me._ease ? +me._ease.k.toFixed(2) : -1; me.mode = 'idle'; await wait(1100);
    ok(e2 > 0 && !me._ease, 'stand eases out: k', e2);
    // 3) الإيد على مفتاح النور
    const sw = I.sw_liv, ss = sw.spots[0]; me.place(ss.ax, ss.az, 0); me.face(sw.x, sw.z); await wait(400);
    me.act('switch'); await wait(250);
    const hand = () => { const R = me.model.getObjectByName('Bip01_R_Hand').getWorldPosition(new THREE.Vector3()), L = me.model.getObjectByName('Bip01_L_Hand').getWorldPosition(new THREE.Vector3()), p = new THREE.Vector3(sw.x, 1.16, sw.z); return Math.min(R.distanceTo(p), L.distanceTo(p)); };
    const hd = hand();
    ok(D().sw === 1 && hd < .2, 'hand on light switch:', D().sw, 'dist', hd.toFixed(2));
    me.mode = 'idle'; await wait(200);
    // 4) الإيد على أوكرة الباب
    me.place(1, 1.4, Math.PI); await wait(300);
    me.walk([[1, 1.4], [1, .4], [1, -.6], [1, -1.6]]);
    const dm = await sample(2600, () => D().door);
    const dd = c.real2().dbg(); ok(dm >= 1, 'hand on door handle while it opens:', dm, dd.doorInfo, 'gap', dd.doorGap);
    // 5) راس حبيبتك
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' });
    c.scene.add(pc.root);
    const o = { char: pc, data: { name: 'رارا', g: 'f', on: true, place: 'home' }, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true };
    c.others.set('p2', o);
    for (let i = 0; i < 40 && !pc.rb; i++) await wait(100);
    me.place(-2, 3, 0); pc.place(-1, 3.6, Math.PI); me.mode = 'idle'; pc.mode = 'idle'; await wait(1200);
    ok(D().look >= 1 && Math.abs(me._hl) > .3, 'heads turn to each other:', D().look, 'my head', (me._hl || 0).toFixed(2), 'her head', (pc._hl || 0).toFixed(2));
    me.place(-2, 3, Math.PI); await wait(900); ok(Math.abs(me._hl || 0) < .1, 'no turn when she is behind me:', (me._hl || 0).toFixed(2));
    pc.place(.5, -1, Math.PI); me.place(-2, 4, Math.PI); await wait(300);
    c.onChat({ uid: 'p2', name: 'رارا', text: 'بص هنا', t: Date.now() }); await wait(900);
    ok(Math.abs(me._hl || 0) > .1 || D().look >= 1, 'look at her when she talks in chat (far):', (me._hl || 0).toFixed(2));
    // 6) موبايل وانت بتكتب
    me.place(-2, 3, 0); pc.typing = false;
    const ph = await sample(500, () => { me.typing = true; return D().phone; });
    ok(ph === 1, 'phone in hand while typing:', ph);
    me.typing = false; await wait(150); ok(D().phone === 0, 'phone gone after typing');
    // 7) شمسية في المطر
    me.place(-4, 8.5, 0); me.mode = 'idle';
    window.__forceRain = true; const um = await sample(800, () => D().umb);
    ok(um >= 1, 'umbrella outside in rain:', um);
    me.place(-4, 3, 0); await wait(150); const ui = await sample(400, () => D().umb); delete window.__forceRain; ok(ui === 0, 'no umbrella inside');
    c.stopRain(); await wait(100);
    // 8) بخار ودخان
    const stv = I.stove; if (stv) { me.place(stv.spots[0].ax, stv.spots[0].az, 0); me.mode = 'brew'; await wait(900); ok(D().steam >= 1 && D().puffs > 0, 'kettle steam:', D().steam, 'puffs', D().puffs); me.mode = 'idle'; } else log('— no stove in test house');
    if (I.bbq) { me.place(I.bbq.spots[0].ax, I.bbq.spots[0].az, 0); me.mode = 'bbq'; await wait(700); ok(D().steam >= 1, 'bbq smoke:', D().steam); me.mode = 'idle'; } else log('— no bbq in test house (not bought)');
    // 9) الستاير
    window.__curtNight = true; await wait(2200); const ck = D().curtK;
    window.__curtNight = false; await wait(2200); const co = D().curtK;
    ok(D().curtains > 5 && ck > .9 && co < .1, 'curtains: count', D().curtains, '| closed at night', ck, '| open by day', co);
    delete window.__curtNight;
    // 10) البيبي
    const B = c.baby();
    if (B && B.stage === 'baby') {
      const crib = I.crib; me.place(crib.spots[0].ax, crib.spots[0].az, 0); await wait(300);
      me.act('rock'); await wait(700); const sw1 = Math.abs(B.realDbg().sway); await wait(300); const sw2 = Math.abs(B.realDbg().sway);
      ok(sw1 > .01 || sw2 > .01, 'baby sways while rocking:', sw1, sw2);
      me.mode = 'idle'; me.act('feedb'); await wait(300); ok(B.realDbg().bottle, 'bottle in hand while feeding');
      me.mode = 'idle'; await wait(200); ok(!B.realDbg().bottle, 'bottle gone after');
      await c.net.update('baby', { holder: c.net.uid }); me.mode = 'idle'; await wait(1500);
      const s0 = sofa.spots[0]; me.setPose('sit', s0); await wait(800);
      ok(B.realDbg().follow > .02, 'held baby follows hands when sitting:', B.realDbg().follow);
      me.clearPose(); me.mode = 'idle'; await c.net.update('baby', { holder: null });
    } else log('— no baby (add &babyseed=0)');
    c.others.delete('p2'); c.scene.remove(pc.root); o.tag.el.remove();
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
