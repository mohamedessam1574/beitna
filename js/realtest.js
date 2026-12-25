// تجربة التفاعلات زي الحقيقة (بتشتغل بس مع ?local&nogl&realtest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(120); } return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const ok = (b, ...a) => log(b ? '✓' : '❌', ...a);
  try {
    const me = c.me(), W = c.world, R = c.real(), D = () => R.dbg();
    await until(() => me.model && R);
    const I = id => W.items[id];
    const at = (id, mode, sp = 0) => { const it = I(id); if (!it) return false; const s = it.spots[sp]; me.path = []; me.place(s.ax, s.az, 0); me.setPose(mode, s); return true; };
    const off = () => { me.clearPose(); me.mode = 'idle'; me.place(-3, 4.5, 0); };
    const rot = id => I(id).obj.userData.doors.map(d => +d.p.rotation.y.toFixed(2)).join(',');
    off(); await wait(800);
    ok(['fridge', 'wardrobe', 'washer'].every(id => I(id)?.obj.userData.doors), 'fridge, wardrobe and washer have real doors', rot('fridge'), '|', rot('wardrobe'));
    // التلاجة
    at('fridge', 'eat'); await wait(900);
    ok(D().app.fridge > .9 && Math.abs(I('fridge').obj.userData.doors[0].p.rotation.y) > 1.4, 'eating at the fridge opens it', rot('fridge'));
    ok(D().held.includes('sandwich'), 'sandwich in your hand', JSON.stringify(D().held));
    at('fridge', 'drink'); await wait(400); ok(D().held.includes('juice'), 'juice box when drinking', JSON.stringify(D().held));
    off(); await wait(900); ok(D().app.fridge < .05 && !D().held.length, 'walking away: fridge closes, nothing in hand', rot('fridge'));
    // الدولاب
    c.pulse('wardrobe', 1.5); await wait(800); ok(D().app.wardrobe > .9, 'wardrobe opens when changing clothes', rot('wardrobe'));
    await wait(1800); ok(D().app.wardrobe < .05, 'and closes after', rot('wardrobe'));
    // الغسالة
    at('washer', 'laundry'); await wait(900); ok(D().app.washer > .9 && D().held.includes('clothes'), 'washer door opens, clothes in hands', rot('washer'), JSON.stringify(D().held));
    // المواعين
    at('ksink', 'dishes'); await wait(400); ok(D().held.includes('sponge') && D().held2.includes('plate'), 'washing dishes: sponge and plate', JSON.stringify(D().held), JSON.stringify(D().held2));
    // الزرع
    at('plant1', 'water'); await wait(700); ok(D().held.includes('can') && D().drops > 0, 'watering: can in hand and water dripping', D().drops);
    // الوش
    at('bsink', 'wash'); await wait(300); ok(D().stream, 'washing face: water runs from the tap');
    off(); await wait(300); ok(!D().stream, 'tap stops after');
    // كراسي السفرة
    const T = I('table'), s0 = T.spots[0];
    me.place(T.x - 2.5, T.z - 1.5, 0); const p = W.grid.find(me.pos.x, me.pos.z, s0.ax, s0.az);
    if (p) { let mx = 0; const iv = setInterval(() => { mx = Math.max(mx, ...D().chairs); }, 40); me.walk(p); await until(() => me.mode !== 'walk', 6000); clearInterval(iv); ok(mx > .5, 'dining chair slides out as you come to sit', mx.toFixed(2)); }
    else log('  (no path to table)');
    me.path = []; me.place(s0.ax, s0.az, 0); me.setPose('sit', s0); await wait(1200);
    ok(Math.max(...D().chairs) < .05, 'and back in once you sit', JSON.stringify(D().chairs));
    off(); await wait(400); ok(Math.max(...D().chairs) > .3, 'slides out when you get up', JSON.stringify(D().chairs)); await wait(1500);
    // الهدية
    const G = I('gift'); G.obj.visible = true; await wait(200);
    const lid0 = G.obj.children[1].position.y;
    at('gift', 'open'); await wait(1500);
    ok(D().gift > .95 && G.obj.children[1].position.y !== lid0, 'gift: ribbon untied, lid off, prize pops out', D().gift);
    off(); G.obj.visible = false; await wait(200); G.obj.visible = true; await wait(200);
    ok(D().gift === 0 && G.obj.children[1].position.y === lid0, 'next gift starts wrapped again'); G.obj.visible = false;
    // النوم على الكنبة
    const U = me.rbU || me.realU, shoe0 = U && U.uShoe.value.getHexString();
    at('sofa', 'nap', 2); await wait(2600);
    ok(D().naps === 1, 'nap on the sofa: pillow under the head and shoes by the sofa');
    ok(!U || U.uShoe.value.getHexString() !== shoe0, 'socks instead of sneakers', shoe0, '->', U && U.uShoe.value.getHexString());
    off(); await wait(400); ok(D().naps === 0 && (!U || U.uShoe.value.getHexString() === shoe0), 'getting up: shoes back on');
    // السمك (لو الحوض موجود)
    if (I('aquarium')) { at('aquarium', 'sprinkle'); await wait(800); ok(D().held.includes('flakes') && D().drops > 0, 'feeding fish standing: flakes falling'); off(); }
    else log('  (no aquarium in this house)');
    // الكرسي الهزاز: كل الرجول على الأرض أو تحت القعدة
    const rk = I('rocking'); if (rk) { const B = new (await import('three')).Box3().setFromObject(rk.obj); ok(B.min.y > -.01 && B.min.y < .03, 'rocking chair stands on the floor', B.min.y.toFixed(3)); }
    log('  dbg', JSON.stringify(D()));
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
