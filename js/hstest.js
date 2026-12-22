// تجربة الاستغماية الجديدة (بتشتغل بس مع ?local&nogl&hstest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 20000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const f2 = x => (+x).toFixed(2), ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  try {
    const H = c.fun.hs, D = () => H.dbg(), me = c.me(), W = c.world;
    await until(() => me.model, 20000, 'model');
    // الفار اتشال
    ok(!W.items.mouse && !W.items.catchmouse, 'no mouse item in the house');
    const sp = D().availSpots(); log('spots:', sp.join(','));
    ok(sp.length >= 8, 'spots available', sp.length);
    for (const id of sp) { const p = D().hidePos(id), t = D().walkTarget(id); log('  ', id, 'hide', f2(p[0]), f2(p[1]), 'free', W.grid.freeAt(p[0], p[1]), 'reach', !!W.grid.find(me.pos.x, me.pos.z, t[0], t[1])); }
    const b = D().basePos(); ok(W.grid.freeAt(b.x, b.z), 'base wall spot', f2(b.x), f2(b.z));

    /* ---- 1) الكمبيوتر: بتعدّ ووشك في الحيطة ---- */
    H.startBot(); await wait(300);
    ok(D().hs?.phase === 'hide', 'bot game starts with counting', D().hs?.spot);
    await until(() => me.mode === 'count', 15000, 'count pose');
    const head = me.model.getObjectByName('Bip01_Head').getWorldPosition(new (me.pos.constructor)());
    await wait(300);
    const hd = ['L', 'R'].map(s => me.model.getObjectByName(`Bip01_${s}_Hand`).getWorldPosition(new (me.pos.constructor)()).distanceTo(head));
    ok(hd[0] < .25 && hd[1] < .25, 'hands over eyes while counting', f2(hd[0]), f2(hd[1]), '| at base', f2(Math.hypot(me.pos.x - b.x, me.pos.z - b.z)), 'yaw', f2(me.yaw));
    const bl = [...document.querySelectorAll('.blind')].find(e => !e.classList.contains('hide')); ok(!!bl, 'blind screen while counting', bl && bl.textContent.trim().slice(0, 50));
    ok(D().bot && !D().bot.root.visible, 'computer hidden while you count');
    const P = D().props;
    ok(P.wd && P.cur && P.cloth, 'wardrobe doors, shower curtain, tablecloth built');
    ok(P.cloth.g.visible && P.cloth.chairs.length === 4 && Math.abs(P.cloth.chairs[0].o.position.z) > .9, 'tablecloth on, chairs pulled out', f2(P.cloth.chairs[0].o.position.z));
    await until(() => D().hs?.phase === 'seek', 14000, 'seek phase');
    ok(me.mode !== 'count', 'stopped counting when seek starts', me.mode);
    ok(D().noiseT.length >= 5, 'hider noises planned', D().noiseT.map(n => n[1] + '@' + Math.round(n[0])).join(' '));

    /* ---- 2) ورا الكنبة: بيبان بس لو شايفه بعينك ---- */
    const sofa = W.items.sofa, shp = D().hidePos('sofa');
    D().botHide('sofa'); H.onHs({ ...D().hs, spot: 'sofa', hp: shp, out: false });
    await wait(200);
    log('  bot mode', D().bot.mode, 'at', f2(D().bot.pos.x), f2(D().bot.pos.z));
    const look = async (x, z, what) => { me.path = []; me.place(x, z, me.yaw); await wait(500); log('   ', what, 'bot', D().bot.mode, 'seen=', D().vis, 'dist', f2(Math.hypot(x - shp[0], z - shp[1]))); return D().vis; };
    const v1 = await look(6, -3, 'from baby room (wall between)');
    ok(!v1, 'not seen through walls');
    const front = [sofa.spots[0].ax, sofa.spots[0].az];
    const v2 = await look(front[0] + (front[0] - sofa.x) * 1.2, front[1] + (front[1] - sofa.z) * 1.2, 'in front of sofa');
    const v3 = await look(shp[0] + 1.8 * Math.sign(shp[0] - sofa.x || 1), shp[1], 'behind the sofa');
    ok(v3, 'seen from behind the sofa');
    log('    (from the front the head', v2 ? 'peeks over the sofa back' : 'is hidden by the sofa back', ')');
    // تدوس على مكان فاضي
    { const f = W.items.wardrobe.spots[0]; me.path = []; me.place(f.ax, f.az, 0); await wait(300); }
    const pen0 = D().hs.pen || 0;
    H.hsTap({ intersectObject: () => [] }, [{ object: W.items.wardrobe.obj.children.find(o => o.isMesh) }]);
    await until(() => (D().hs.pen || 0) > pen0, 15000, 'empty check');
    ok((D().hs.pen || 0) === pen0 + 4, 'empty wardrobe costs 4 seconds', D().hs.pen, 'doors opened', f2(P.wd.open || P.wd.k));
    // تلمسه ← اتمسك
    me.path = []; me.place(shp[0] + .8, shp[1], 0); await wait(600);
    ok(D().hs?.phase === 'end' && D().hs.found && D().hs.winner === 'me', 'caught by touching him', JSON.stringify({ ph: D().hs?.phase, found: D().hs?.found }));
    document.getElementById('modal').classList.add('hide');

    /* ---- 3) جوه الدولاب: ميبانش لحد ما تفتح ---- */
    H.onHs(null); await wait(200);
    ok(!P.cloth.g.visible && Math.abs(P.cloth.chairs[0].o.position.z) < .75, 'tablecloth off and chairs back after game', f2(P.cloth.chairs[0].o.position.z));
    H.startBot(); await wait(200);
    D().botHide('wardrobe'); H.onHs({ ...D().hs, spot: 'wardrobe', hp: D().hidePos('wardrobe'), phase: 'seek', t0: c.net.now(), pen: 0, out: false });
    const wf = W.items.wardrobe.spots[0];
    me.path = []; me.place(wf.ax, wf.az, 0); await wait(600);
    ok(!D().vis && !D().bot.root.visible, 'inside the wardrobe: not seen even right in front');
    ok(D().hs.phase === 'seek', 'standing next to the wardrobe does not catch him');
    H.hsTap({ intersectObject: () => [] }, [{ object: W.items.wardrobe.obj.children.find(o => o.isMesh) }]);
    await until(() => D().hs?.phase === 'end', 8000, 'open wardrobe');
    ok(D().hs?.found, 'opening the wardrobe finds him', '| bot out at', f2(D().bot?.pos.x), f2(D().bot?.pos.z), 'front', f2(wf.ax), f2(wf.az), 'visible', D().bot?.root.visible);
    document.getElementById('modal').classList.add('hide');

    /* ---- 4) الكمبيوتر بيجري يلمس الحيطة ---- */
    H.onHs(null); await wait(200); H.startBot(); await wait(200);
    D().botHide('sofa'); H.onHs({ ...D().hs, spot: 'sofa', hp: D().hidePos('sofa'), phase: 'seek', t0: c.net.now() - 30000, pen: 0, out: false });
    me.path = []; me.place(9, -9, 0); D().forceRun(); await wait(300);
    ok(D().hs.out === 'run', 'computer runs for the wall', D().hs.out);
    await until(() => D().hs?.phase === 'end', 20000, 'bot reaches base');
    ok(D().hs?.winner === 'bot' && D().hs.base?.hit, 'computer wins by touching the wall');
    document.getElementById('modal').classList.add('hide');

    /* ---- 5) الكمبيوتر بيغيّر مكانه لما تقرّب ---- */
    H.onHs(null); await wait(200); H.startBot(); await wait(200);
    D().botHide('sofa'); H.onHs({ ...D().hs, spot: 'sofa', hp: D().hidePos('sofa'), phase: 'seek', t0: c.net.now() - 8000, pen: 0, out: false });
    let moved = false;
    for (let i = 0; i < 12 && !moved; i++) { me.path = []; me.place(front[0] + (front[0] - sofa.x) * .5, front[1] + (front[1] - sofa.z) * .5, 0); D().botAI.wait = 0; await wait(250); moved = D().hs.spot !== 'sofa' || D().hs.out === 'move'; }
    ok(moved, 'computer sneaks to another spot when you get close', D().hs.spot, D().hs.out);
    H.onHs(null); await wait(200);

    /* ---- 6) إنت المستخبي (حبيبك بيدوّر) ---- */
    await c.net.set('hs', { id: Date.now(), seeker: 'p', hider: 'me', phase: 'hide', t0: c.net.now(), spot: null, base: b });
    await wait(400);
    const btn = document.querySelector('#panelBody [data-sp="wardrobe"]');
    ok(!!btn, 'hide menu shows', [...document.querySelectorAll('#panelBody [data-sp]')].map(x => x.dataset.sp).join(','));
    btn && btn.click();
    await until(() => D().hs?.spot === 'wardrobe', 20000, 'settle in wardrobe');
    await wait(300);
    ok(!me.root.visible && me.mode === 'hide', 'inside the wardrobe: my character hidden', me.mode);
    await c.net.update('hs', { phase: 'seek', t0: c.net.now() }); await wait(300);
    me.mode = 'walk'; await wait(300);
    ok(Math.hypot(me.pos.x - wf.ax, me.pos.z - wf.az) < .3, 'moving pops me out the front of the wardrobe');
    me.path = []; me.place(b.x, b.z + -1.5, 0); me.mode = 'idle'; await wait(400);
    ok(D().hs.out === 'run' && me.root.visible, 'out and running', D().hs.out);
    me.place(b.x, b.z - .3, 0); await wait(400);
    ok(D().hs?.phase === 'end' && D().hs.winner === 'me' && D().hs.base?.hit, 'touching the wall wins');
    document.getElementById('modal').classList.add('hide');
    await c.net.set('hs', null); await wait(300);
    ok(me.root.visible && !D().propsOn, 'all cleaned up');
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
