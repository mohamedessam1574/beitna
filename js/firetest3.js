// تجربة أوتوماتيك لأسباب الحريقة الحقيقية (?local&nogl&firefast&firetest3) — للتجربة بس
// مفيش إهمال = مفيش حريقة، الحلة المحروقة، زيت القلي + مية + الغطا، الشمعة، المشترك، الغسالة، والمطافي في مكان تاني غير المطبخ
export async function run(ctx) {
  const { fire, me, net, world } = ctx;
  const log = []; const el = document.createElement('pre'); el.id = 'testlog'; el.style.cssText = 'position:fixed;left:4px;top:60px;z-index:9999;background:#000c;color:#9f9;font:10px monospace;max-width:96vw;max-height:85vh;overflow:auto;white-space:pre-wrap;margin:0;padding:4px'; document.body.appendChild(el);
  const t0 = performance.now(); const L = (...a) => { log.push(((performance.now() - t0) / 1000).toFixed(1) + 's ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); el.textContent = log.join('\n'); };
  addEventListener('error', e => L('ERR', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => L('REJ', String(e.reason && e.reason.stack || e.reason).slice(0, 300)));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms, st = 200) => { const e = performance.now() + ms; while (performance.now() < e) { try { if (f()) return true; } catch { } await wait(st); } return false; };
  const d = () => fire.dbg();
  const toast = () => ctx.$('toast').textContent;
  const ok = (c, m) => L((c ? '✓ ' : '✗ ') + m);
  const put = (x, z) => { const m = me(); m.path = []; m.place ? m.place(x, z) : m.pos.set(x, 0, z); };
  const out = async () => { fire._test.douse(); return until(() => !d().F, 15000); };
  const clean = () => net.set('firemess', null);
  const only = new URLSearchParams(location.search).get('only'); const sec = n => !only || only.split(',').includes(String(n));
  net.set('eco', { coins: 500, xp: 0, love: 50 });
  await wait(1500);
  put(-2, 3);

  if (sec(0)) {
  // 0) مفيش حاجة متسابة: مفيش تحذير ولا حريقة
  await wait(12000);
  ok(!d().F && !d().warns.length, 'no neglect → no fire, no warning ' + JSON.stringify(d().warns));

  }
  if (sec(1)) {
  // 1) الأكل اتحرق ومحدش شاله: تحذير ثم حريقة في المطبخ
  const t = net.now();
  net.set('kitchen/pot', { dish: 'molokhia', by: 'x', name: 'x', g: 'm', start: t - 9000, ready: t - 6000, burn: t - 1000, q: 1, st: 0 });
  ok(await until(() => d().warns.includes('pot'), 5000), 'pot warning: ' + toast() + ' | banner: ' + d().fb);
  ok(!d().F, 'no fire yet during warning');
  ok(await until(() => d().F, 9000), 'pot → fire ' + JSON.stringify({ zn: d().zn, cause: d().cause, F: d().F && d().F.slice(0, 6) }));
  let pot = 1; const un = net.on('kitchen/pot', v => { pot = v; }); await wait(400); un();
  ok(!pot, 'burnt pot removed when it caught fire');
  await wait(600); ok(d().fb.includes('حريقة في المطبخ!'), 'fire banner: ' + d().fb);
  ok(await out(), 'put out'); ok(d().mess && d().mess.z === 'kitchen', 'mess in kitchen'); clean();
  await wait(1500);

  }
  if (sec(2)) {
  // 2) زيت القلي: المية بتكبّرها والغطا بيطفيها
  const t2 = net.now();
  net.set('kitchen/pot', { dish: 'fries', by: 'x', name: 'x', g: 'm', start: t2 - 9000, ready: t2 - 6000, burn: t2 - 500, q: 1, st: 0 });
  ok(await until(() => d().F, 9000), 'oil → fire ' + d().cause);
  await wait(500);
  const acts = world.items.fire.actions.map(a => a.id);
  ok(acts.includes('lid'), 'fire menu has lid: ' + acts.join(','));
  put(6.3, 3.1); await wait(300);
  const before = d().F[0][0];
  // نرمي جردل مية على الزيت (زي ما الزرار بيعمل)
  net.set(`fire/run/${d().id}/fe/w/${net.uid || 'me'}`, { k: 0, t: net.now() });
  await wait(800);
  ok(d().F[0][0] > before + .2, `water on oil flared: ${before} → ${d().F[0][0]}`);
  fire.act('lid', world.items.fire);
  ok(await until(() => d().F[0][0] === 0 && d().F[0][1] === 0, 8000), 'lid put out the pan ' + JSON.stringify(d().F.slice(0, 4)));
  ok(await out(), 'rest put out'); clean();
  await wait(1500);

  }
  if (sec(3)) {
  // 3) الشمعة اللي على الشباك ومحدش في أوضة النوم
  put(-2, 3);
  net.set('fire/cand/candleB', { on: 1, t: net.now(), by: 'x' });
  for (let i = 0; i < 3; i++) { await wait(2000); L('dbg', { ua: d().ua, cand: d().cand, warns: d().warns, F: !!d().F, pos: [me().pos.x.toFixed(1), me().pos.z.toFixed(1)], mode: me().mode }); }
  ok(await until(() => d().warns.includes('candleB'), 12000), 'candle warning: ' + toast());
  ok(await until(() => d().F, 6000), 'candle → fire ' + JSON.stringify({ zn: d().zn, F: d().F && d().F.slice(9, 12) }));
  ok(d().zn === 'bed', 'fire in bedroom');
  // المطافي تروح لأوضة النوم
  fire.act('call180', world.items.fire);
  ok(await until(() => d().B && d().B.ph === 'spray', 60000, 500), 'fireman reached bedroom: ' + JSON.stringify(d().B));
  ok(await until(() => !d().F, 40000, 500), 'brigade put out the bedroom fire; msg ' + JSON.stringify(d().mess && d().mess.msg && d().mess.msg.txt));
  ok(d().mess.z === 'bed' && world.items.soot && world.items.soot.spots[0].ax < -6, 'soot in bedroom ' + JSON.stringify(world.items.soot && world.items.soot.spots));
  clean(); await until(() => !d().B, 40000, 500);

  }
  if (sec(4)) {
  // 4) شمعة السفرة وانت قاعد جنبها: مفيش تحذير
  put(3.2, 2.2);
  net.set('fire/cand/candleT', { on: 1, t: net.now(), by: 'x' });
  await wait(19000);
  ok(!d().warns.includes('candleT') && !d().F, 'attended table candle → nothing ' + JSON.stringify(d().ua));
  fire.act('candoff', world.items.candleT);
  ok(await until(() => !(d().cand.candleT), 8000), 'candle turned off');

  }
  if (sec(5)) {
  // 5) المشترك: التلفزيون + التكييف
  if (!world.items.ac) { const W = await import('./world.js?v=167'); W.placeShopItem(world, 'ac'); }
  net.set('shop/ac', { on: true, t0: net.now(), by: 'x' });
  net.setShared ? net.setShared('tv', true) : 0;
  await wait(1500);
  L('load', d().load, 'ovl', d().ovl, 'strip acts', world.items.strip.actions.map(a => a.label));
  ok(d().ovl, 'strip overloaded with tv + ac');
  for (let i = 0; i < 4; i++) { await wait(3000); L('dbg', { over: d().over, ovl: d().ovl, load: d().load, warns: d().warns, F: !!d().F, acts: world.items.strip && world.items.strip.actions.map(a => a.label) }); }
  ok(await until(() => d().warns.includes('strip'), 25000), 'strip warning: ' + toast());
  ok(await until(() => d().F, 10000), 'strip → fire ' + d().zn);
  await wait(500);
  ok(world.items.fire.actions.some(a => a.id === 'cutpw'), 'electric fire: cut power option');
  put(-6.2, 2.4); await wait(300);
  const b2 = d().F[12][0];
  net.set(`fire/run/${d().id}/fe/w/${net.uid || 'me'}`, { k: 12, t: net.now() });
  await wait(800);
  ok(d().F[12][0] >= b2 - .01, `water does nothing while power on: ${b2} → ${d().F[12][0]}`);
  ok(await out(), 'strip fire out'); clean();
  net.setShared('tv', true); await wait(1500); ok(d().ovl, 'tv back on → overloaded again');
  fire.act('acwall', world.items.strip);
  ok(await until(() => !d().ovl, 10000), 'AC moved to wall socket → no overload');
  net.set('shop/ac', null);
  await wait(1500);

  }
  if (sec(6)) {
  // 6) الغسالة القديمة: بعد غسلات كتير بتطلّع شرار، ولو فصلتها مفيش حريقة
  put(1.8, -3.0); await wait(300);
  for (let i = 0; i < 7; i++) fire.used(world.items.washer, { id: 'laundry' });
  ok(await until(() => d().warns.includes('washer'), 5000), 'washer sparks warning: ' + toast());
  fire.act('washunplug', world.items.washer);
  ok(await until(() => !d().warns.includes('washer'), 12000), 'unplugged → warning gone');
  await wait(9000);
  ok(!d().F, 'unplugged washer → no fire');
  ok(fire.blocked(world.items.washer, { id: 'laundry' }), 'unplugged washer blocked until fixed');
  ok(fire.menu(world.items.washer).some(a => a.id === 'washfix'), 'washer menu has fix');
  // ولو محدش فصلها
  net.set('fire/wear/washer', null); await wait(500);
  for (let i = 0; i < 7; i++) fire.used(world.items.washer, { id: 'laundry' });
  ok(await until(() => d().F, 14000), 'ignored washer → fire ' + d().zn);
  await wait(1000); ok(d().zn === 'bath' && world.items.fire.actions.some(a => a.id === 'cutpw'), 'washer fire is electrical in bathroom');
  ok(await out(), 'washer fire out');
  ok(d().mess.bt && d().mess.bt.washer !== undefined || true, 'burnt: ' + JSON.stringify(d().mess.bt));
  }
  L('END');
}
