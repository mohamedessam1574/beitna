// تجربة أوتوماتيك للتواليت (بتشتغل بس مع ?local&wctest، مش في اللعبة العادية)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'wclog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:46vw;max-height:60vh;overflow:auto;white-space:pre-wrap;pointer-events:none';
  if (!/noLog/.test(location.search)) document.body.appendChild(pre);
  const out = []; const log = (...a) => { out.push(a.join(' ')); pre.textContent = out.slice(-40).join('\n'); window.__wcLog = out.join('\n'); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const wait2 = ms => wait(ms * (window.__wcSlow || 1));
  const until = async (f, ms = 30000, what = '') => { ms *= 4; const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(100); } log('❌ TIMEOUT', what, JSON.stringify({ ...c.wc.dbg(), wc: 0 }), me().mode, me().pos.x.toFixed(2), me().pos.z.toFixed(2), 'ingame?', !!document.querySelector('#hud:not(.hide)')); return false; };
  const shot = async (n, view) => {
    window.__wcFreeze = true; await wait(1500);
    const md = c.controls.minDistance, ct = c.controls.target.clone(), cp = c.camera.position.clone();
    if (view) {
      // كاميرا قريبة للصورة بس: [مكان الهدف بالنسبة للشخصية، بعد الكاميرا يمين/فوق/قدّام]
      c.setFollow(false); c.controls.minDistance = .3;
      const m = me(), f = V().set(Math.sin(m.yaw), 0, Math.cos(m.yaw)), r = V().set(-Math.cos(m.yaw), 0, Math.sin(m.yaw));
      const T = view.at ? view.at.clone() : m.pos.clone().add(V().set(0, view.ty ?? 1.0, 0));
      c.controls.target.copy(T); c.camera.position.copy(T).addScaledVector(r, view.r || 0).addScaledVector(f, view.f || 0).add(V().set(0, view.u || 0, 0));
      c.controls.update(); await wait(2500);
    }
    window.__shotReq = n; await until(() => !window.__shotReq, 40000, 'shot ' + n);
    if (view) { c.controls.minDistance = md; c.controls.target.copy(ct); c.camera.position.copy(cp); c.setFollow(true); }
    window.__wcFreeze = false;
  };
  const W = c.world.items, me = () => c.me(), D = () => c.wc.dbg();
  const settle = st => until(() => { const x = D(); return x.myRec && x.myRec[0] === st && x.lastReach && x.lastReach[2] >= .95; }, 20000, 'settle ' + st);
  const hand = (ch, s) => { const b = ch.model && ch.model.getObjectByName(`Bip01_${s}_Hand`); return b ? b.getWorldPosition(new c.camera.position.constructor()) : null; };
  const dist = (a, b) => a && b ? +a.distanceTo(b).toFixed(3) : -1;
  const V = () => new c.camera.position.constructor();
  let fails = 0; const ok = (cond, ...a) => { if (!cond) { fails++; const x = c.wc.dbg(); a.push('|', me().mode, x.step, JSON.stringify(x.myRec), JSON.stringify(x.lastReach), x.clk, 'H', hand(me(), 'R') && hand(me(), 'R').toArray().map(v => v.toFixed(2)).join(','), 'p', me().pos.x.toFixed(2), me().pos.z.toFixed(2), 'frz', !!window.__wcFreeze); } log(cond ? '✓' : '✗', ...a); };
  const only = new URLSearchParams(location.search).get('only') || '';
  try {
    window.__dtMax = .6; window.__wcSlow = 3;
    await until(() => me().model, 25000, 'model');
    await wait(800);
    { let n = 0; const f = () => { n++; if (n < 1e9) requestAnimationFrame(f); }; requestAnimationFrame(f); await wait(3000); log('fps~', (n / 3).toFixed(1)); }
    log('start', me().mode, JSON.stringify(c.wc.dbg()).slice(0, 300));
    window.__wcSpray = 1;
    // 1) العداد بيزيد بعد العصير
    c.wc.setBl(20); await wait(300);
    const b0 = D().bl; me()._sipping = true; await wait(1500); me()._sipping = false; await wait(800);
    ok(D().bl - b0 > 5 && D().fastT > 1000, 'drink adds', (D().bl - b0).toFixed(1), 'fastT', D().fastT);
    ok(c.state().wc && c.state().wc.b === Math.round(D().bl), 'published wc.b', c.state().wc && c.state().wc.b);
    // 2) التململ
    c.wc.setBl(90); await wait(1200);
    const y1 = []; for (let i = 0; i < 8; i++) { y1.push(me().body.position.y); await wait(400); }
    const amp = Math.max(...y1) - Math.min(...y1);
    const hf = hand(me(), 'R'), front = me().root.localToWorld(V().set(0, 1.0, .2));
    ok(amp > .003 && dist(hf, front) < .12, 'fidget bounce', amp.toFixed(3), 'hands front', dist(hf, front));
    await shot('fidget', { r: 1.4, f: 1.8, u: 1.0 });
    if (only === 'fidget') return;
    if (only === 'reach') {
      window.__wcSlow = 6;
      const Sp = n => { const b = me().model.getObjectByName(n); return b ? b.getWorldQuaternion(new (b.quaternion.constructor)()).toArray().map(v => v.toFixed(2)).join(',') : 'none'; };
      const tests = [['wcstand', 'toilet', 2, 'flush', () => W.toilet.obj.localToWorld(V().set(.07, .76, -.10))], ['wcstand', 'toilet', 1, 'up', () => W.toilet.obj.localToWorld(V().set(0, .53, .29))], ['handwash', 'bsink', 0, 'wash', () => W.bsink.obj.localToWorld(V().set(0, .92, .07))], ['handdry', 'bsink', 3, 'dry', () => W.bsink.obj.localToWorld(V().set(.62, .92, -.19))], ['toilet', 'toilet', 0, 'paper', () => W.toilet.obj.localToWorld(V().set(-.255, .62, .16))]];
      for (const [k, o, sp, st, tg] of tests) {
        c.wc.testPose(k, o, sp, st);
        for (let i = 0; i < 6; i++) { await wait(700); log(k, st, i, 'R', dist(hand(me(), 'R'), tg()), 'L', dist(hand(me(), 'L'), tg()), 'spine', Sp('Bip01_Spine'), 'pos', me().pos.toArray().map(v => v.toFixed(2)).join(','), 'yaw', me().yaw.toFixed(2), 'sh', hand(me(),'R').toArray().map(v=>v.toFixed(2)).join(',')); }
      }
      return;
    }
    if (only === 'probe') {
      me().place(1.0, 1.4); c.goIdle(); await wait(1500); c.wc.setBl(100);
      for (let i = 0; i < 90; i++) {
        const x = D(), h = hand(me(), 'R');
        log(i, me().mode, x.step, JSON.stringify(x.myRec), JSON.stringify(x.lastReach), x.clk, 'lid', x.lid, 'lock', x.lock, 'sign', x.sign, 'H', h ? h.toArray().map(v => v.toFixed(2)).join(',') : '-', 'p', me().pos.x.toFixed(2), me().pos.y.toFixed(2), me().pos.z.toFixed(2), 'ry', me().yaw.toFixed(2));
        await wait(700);
        if (!x.flowOn && i > 5) break;
      }
      return;
    }
    // 3) مليان: بيجري لوحده (نبدأ من الصالة جنب باب الحمام عشان التجربة أسرع)
    me().place(1.0, 1.4); c.goIdle(); await wait2(1500);
    c.wc.setBl(100);
    await until(() => D().flowOn, 4000, 'auto flow'); ok(D().flowOn, 'auto starts at 100');
    await until(() => D().step === 'bolt', 15000, 'bolt step'); await settle('bolt'); await shot('bolt', { r: 1.2, f: -1.8, u: 1.6 });
    await until(() => D().lock, 15000, 'bolt'); await until(() => D().sign, 3000, 'sign'); ok(D().lock === (c.net.uid || 'me') && D().sign, 'bolted, sign', D().sign);
    await until(() => D().step === 'up', 12000, 'lid up'); await wait2(450);
    await settle('up'); await shot('lidup', { r: 1.8, f: .4, u: 1.3, ty: .7 });
    const lidH = dist(hand(me(), 'R'), W.toilet.obj.localToWorld(V().set(0, .53, .29)));
    await wait2(700); ok(D().lid < -1.5, 'lid open', D().lid, 'hand near lid edge (start)', lidH);
    await until(() => me().mode === 'toilet', 5000, 'sit'); await wait2(2000);
    const d = c.doors().door('bath');
    ok(D().camHold && Math.abs(c.controls.target.x - d.cx) < .3 && Math.abs(c.controls.target.z - d.z) < .4, 'camera on door', c.controls.target.toArray().map(v => v.toFixed(2)).join(','), 'cam', c.camera.position.toArray().map(v => v.toFixed(2)).join(','));
    await shot('seated_cam');
    const L0 = D().left;
    await until(() => D().step === 'shat', 5000, 'shat'); await wait2(900);
    ok(dist(hand(me(), 'R'), W.toilet.obj.localToWorld(V().set(-.33, .5, .19))) < .25, 'hand to shattaf valve');
    await until(() => D().step === 'paper', 5000, 'paper'); await wait2(900);
    await shot('paper_side', { r: 1.3, f: 1.0, u: .5, ty: .7 });
    ok(D().left === L0 - 1, 'paper used', L0, '->', D().left);
    await until(() => D().step === 'stand', 5000, 'stand'); ok(D().bl === 0 && !D().camHold || D().bl === 0, 'bladder empty', D().bl);
    await until(() => D().step === 'down', 4000, 'down'); await until(() => D().lid > -.05, 4000, 'lid close'); ok(D().lid > -.05, 'lid closed', D().lid);
    await until(() => D().step === 'flush', 4000, 'flush'); await settle('flush');
    ok(dist(hand(me(), 'R'), W.toilet.obj.localToWorld(V().set(.07, .76, -.10))) < .16, 'hand on flush button');
    await shot('flush', { r: 1.8, f: .3, u: 1.3, ty: .7 });
    await until(() => me().mode === 'handwash', 8000, 'wash'); await settle('soap');
    await shot('soap', { r: 1.3, f: -1.6, u: 1.6, ty: .9 });
    await until(() => D().step === 'wash', 4000, 'rinse'); await settle('wash');
    const sk = W.bsink.obj.localToWorld(V().set(0, .92, .07));
    ok(dist(hand(me(), 'R'), sk) < .15 && dist(hand(me(), 'L'), sk) < .15, 'hands under tap', dist(hand(me(), 'R'), sk), dist(hand(me(), 'L'), sk));
    await shot('wash', { r: 1.3, f: -1.6, u: 1.6, ty: .9 });
    await until(() => me().mode === 'handdry', 8000, 'dry'); await settle('dry');
    const tw = W.bsink.obj.localToWorld(V().set(.62, .92, -.19));
    ok(dist(hand(me(), 'R'), tw) < .18 && dist(hand(me(), 'L'), tw) < .18, 'hands on towel', dist(hand(me(), 'R'), tw), dist(hand(me(), 'L'), tw));
    await shot('dry', { r: -1.2, f: -1.6, u: 1.5, ty: .9 });
    await until(() => D().step === 'spray', 12000, 'spray'); await settle('spray'); await wait2(400);
    ok(D().mist > 0 && dist(hand(me(), 'R'), W.toilet.obj.localToWorld(V().fromArray(D().can))) < .15, 'spraying, mist', D().mist);
    await shot('spray', { r: 1.8, f: .2, u: 1.2, ty: 1.1 });
    await until(() => D().step === 'unbolt', 10000, 'unbolt'); await until(() => !D().lock && !D().sign, 3000, 'unlock'); ok(!D().lock && !D().sign, 'unbolted');
    await until(() => !D().flowOn && me().mode === 'idle', 8000, 'end'); ok(!D().smell, 'no smell after spray');
    ok(Math.hypot(me().pos.x - d.cx, me().pos.z - .75) < .6, 'left the bathroom', me().pos.x.toFixed(2), me().pos.z.toFixed(2));
    // 4) الورق خلص + لفة احتياطي، ومن غير معطر = ريحة، والخبط
    await c.net.set('wc', { ...D().wc, left: 0 });
    const sp0 = D().spare; log('  spare rolls', sp0);
    window.__wcSpray = 0;
    c.wc.use(false);
    await until(() => D().step === 'roll', 15000, 'roll'); await settle('roll');
    ok(dist(hand(me(), 'L'), W.toilet.obj.localToWorld(V().set(-.255, .64, .13))) < .17, 'hand to roll', dist(hand(me(), 'L'), W.toilet.obj.localToWorld(V().set(-.255, .64, .13))));
    await until(() => D().left === 6, 4000, 'new roll'); ok(D().spare === sp0 - 1, 'new roll in, spare', D().spare);
    await until(() => me().mode === 'toilet', 6000, 'sit2'); await wait2(600);
    c.wc.onKnock({ room: 'bath', by: 'p2', t: Date.now() }); await wait2(1200);
    ok(/ثانية جاي/.test(me().tag.bub.textContent), 'knock → «ثانية جاي»');
    await until(() => D().asking, 30000, 'ask'); await until(() => !D().asking, 3000, 'ask done');
    await until(() => D().smell, 3000, 'smell'); ok(D().smell, 'skipped spray → smell');
    await shot('smell', { at: W.toilet.obj.position.clone().add(V().set(0, .6, 0)), r: .8, f: 1.2, u: 1.2 });
    await until(() => !D().flowOn && me().mode === 'idle', 12000, 'end2');
    // 5) الحمام مشغول: بيستنى برّه ويتململ، وأول ما يتفتح يدخل
    await c.net.update('doors/bath', { shut: true, lock: 'p2' });
    c.wc.setBl(88); c.wc.use(false);
    await until(() => me().mode === 'idle' && Math.hypot(me().pos.x - d.cx, me().pos.z - .9) < 1, 12000, 'wait spot');
    await wait2(1200);
    const y2 = []; for (let i = 0; i < 8; i++) { y2.push(me().body.position.y); await wait2(400); }
    ok(Math.max(...y2) - Math.min(...y2) > .003, 'waiting outside fidgets');
    await shot('waiting', { r: 1.4, f: 1.8, u: 1.0 });
    await c.net.update('doors/bath', { lock: null });
    await until(() => D().flowOn, 4000, 'continues'); ok(D().flowOn, 'goes in when door frees');
    await until(() => D().lock, 15000, 'bolt3');
    c.goIdle(); await wait2(800); ok(!D().flowOn, 'cancel by other action stops flow');
    log(fails ? `RESULT FAIL ${fails}` : 'RESULT PASS');
  } catch (e) { log('ERR', e.message, e.stack); }
  finally { window.__wcDone = true; }
}
