// تجربة أوتوماتيك لطرق الإطفاء التانية (?local&nogl&evt=fire&firetest2) — للتجربة بس
// الطفايات تخلص → جردل مية → ملي الطفاية → المطافي 180 → اللي اتحرق والتنضيف. ولو فيه &auto: محدش بيعمل حاجة والجيران يكلموا المطافي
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
  const banner = () => ctx.$('banner').textContent;
  const coins = () => { let c; net.on('eco', v => { c = v && v.coins; })(); return c; };
  const ok = (c, m) => L((c ? '✓ ' : '✗ ') + m);
  await until(() => d().F, 300000, 500);
  net.set('eco', { coins: 500, xp: 0, love: 50 });
  L('fire on', d().F, 'fire acts', world.items.fire.actions.map(a => a.id));
  if (location.search.includes('auto')) {
    // محدش بيعمل حاجة: النار تكبر وتمسك، والجيران يكلموا المطافي قبل آخر الوقت
    for (let i = 0; i < 40 && !ctx.evData().done; i++) { await wait(5000); L('F', d().F, 'B', d().B, '|', banner().slice(-60)); }
    ok(ctx.evData().done, 'event done (auto brigade) — msg: ' + JSON.stringify(d().mess.msg));
    ok(coins() === 460, 'fine 40 auto → coins ' + coins());
    await until(() => !d().B, 30000); ok(!d().B, 'truck left');
    L('END'); return;
  }
  // 1) النار تكبر وتمسك في اللي جنبها
  fire._test.grow([1.0, .9, .9, .9]);
  await until(() => d().F[4][0] > 0 || d().F[5][0] > 0, 20000);
  ok(d().F[4][0] > 0 || d().F[5][0] > 0, 'spread to micro/fridge ' + JSON.stringify(d().F) + ' toast: ' + toast());
  // 2) الطفايات خلصت
  fire._test.setUsed(0, fire._test.CAP); fire._test.setUsed(1, fire._test.CAP);
  await wait(400);
  L('fire acts with empty ext', world.items.fire.actions.map(a => a.label), 'ext0', world.items.ext0.actions.map(a => a.label), 'banner', banner());
  // 3) جردل مية
  me().pos.set(3, 0, 3);
  fire.act('bkfill', world.items.ksink);
  ok(await until(() => d().bucket === 2, 15000), 'bucket filled ' + d().bucket + ' throwBtn ' + d().thr + ' put ' + d().put);
  ok(fire.menu(world.items.ksink).some(a => a.id === 'bkfill'), 'sink menu has fill');
  me().pos.set(6.2, 0, 3.1);
  const before = d().F.map(x => x[0]);
  fire.act('bkthrow', world.items.fire);
  await wait(600);
  const after = d().F.map(x => x[0]);
  ok(after.some((v, i) => v < before[i] - .3), 'throw lowered fire ' + JSON.stringify(before) + ' → ' + JSON.stringify(after) + ' bucket ' + d().bucket);
  // 4) ملي الطفاية بفلوس
  const c0 = coins();
  fire.act('extrefill', world.items.ext0);
  ok(await until(() => d().holding === 0 && d().used[0] === 0, 20000), 'ext0 refilled & held ' + JSON.stringify(d().used) + ' coins ' + c0 + '→' + coins() + ' bucket ' + d().bucket);
  // 5) المطافي 180
  ctx.$('callFireBtn').click();
  await wait(800);
  ok(d().B && d().B.ph === 'drive', 'called: ' + JSON.stringify(d().B) + ' banner: ' + banner() + ' callBtn ' + d().call);
  me().pos.set(3, 0, 1);
  ok(await until(() => d().B && d().B.ph === 'walk', 30000), 'fireman walking ' + JSON.stringify(d().B));
  ok(await until(() => d().B && d().B.ph === 'spray', 30000), 'fireman spraying ' + JSON.stringify(d().B) + ' banner ' + banner());
  ok(await until(() => ctx.evData().done, 30000), 'fire out by brigade ' + JSON.stringify(d().F) + ' toast ' + toast());
  await wait(800);
  L('mess', d().mess);
  ok(d().mess.msg && /المطافي/.test(d().mess.msg.txt), 'msg ' + (d().mess.msg || {}).txt);
  ok((d().mess.wt || []).length > 0, 'water puddles ' + JSON.stringify(d().mess.wt));
  ok(d().mess.sm && d().mess.soot, 'smoke+soot stay');
  await until(() => d().B && d().B.ph === 'leave', 40000); ok(d().B && d().B.ph === 'leave', 'fireman back, truck leaving ' + JSON.stringify(d().B));
  await until(() => !d().B, 20000); ok(!d().B, 'truck gone');
  // 6) اللي اتحرق
  const bt = Object.keys(d().mess.bt || {});
  L('burnt', bt);
  if (bt.length) {
    const it = world.items[bt[0]];
    const mm = fire.menu(it); L('burnt menu', mm.map(a => a.label + (a.disabled ? '(x)' : '')));
    let dark = 0; it.obj.traverse(o => { if (o.isMesh && o.material.userData && o.material.userData.burnt) dark++; }); ok(dark > 0, 'burnt look meshes ' + dark);
    ok(fire.blocked(it, { id: 'cook' }), 'normal action blocked');
    fire.act('fxrep', it);
    ok(await until(() => !(d().mess.bt || {})[bt[0]], 20000), 'repaired ' + bt[0] + ' toast ' + toast());
    let dark2 = 0; it.obj.traverse(o => { if (o.isMesh && o.material.userData && o.material.userData.burnt) dark2++; }); ok(dark2 === 0, 'look restored');
  }
  // 7) التنضيف
  for (const id of ['clsoot', 'clwat', 'clpow']) {
    const key = { clsoot: 'soot', clwat: 'wt', clpow: 'pw' }[id];
    if (!d().mess[key] || (Array.isArray(d().mess[key]) && !d().mess[key].length)) { L('skip', id); continue; }
    fire.act(id); await until(() => !d().mess[key], 15000); ok(!d().mess[key], id + ' ' + toast());
  }
  ok(!world.items.soot && !world.items.fxwater, 'mess items gone; sm=' + d().mess.sm);
  L('coins end', coins());
  L('END');
}
