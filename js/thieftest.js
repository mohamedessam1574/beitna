// تجربة أوتوماتيك للحرامي (?local&nogl&evt=thief&thieftest) — للتجربة بس
export async function run(ctx) {
  const { thief, me, net } = ctx;
  const log = window.__tt = [];
  const el = document.createElement('pre'); el.id = 'tt'; el.style.cssText = 'position:fixed;left:4px;top:60px;z-index:9999;background:#000c;color:#9f9;font:10px monospace;max-width:96vw;max-height:80vh;overflow:auto;white-space:pre-wrap;margin:0;padding:4px';
  document.body.appendChild(el);
  const t0 = performance.now();
  const L = (...a) => { log.push(((performance.now() - t0) / 1000).toFixed(1) + 's ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); el.textContent = log.join('\n'); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms, step = 200) => { const e = performance.now() + ms; while (performance.now() < e) { if (f()) return true; await wait(step); } return false; };
  const d = () => thief.dbg();
  const mode = ctx.params.get('thieftest') || 'catch';
  addEventListener('error', e => L('ERR', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => L('REJ', String(e.reason && (e.reason.stack || e.reason))));
  const en = ctx.evNow(); L('evNow', en && { type: en.type, slot: en.slot, end: en.end - Date.now() }, 'evData', Object.keys(ctx.evData() || {}), 'active', thief.active());
  if (en && en.type === 'thief' && !thief.active()) { try { thief.start(en.slot, Math.random); L('started manually', !!d()); } catch (e) { L('START ERR', e.stack || String(e)); } }
  L('mode', mode, 'start', d());
  // متابعة الحالات
  let last = '';
  const iv = setInterval(() => { const x = d(); const s = x ? `${x.ph}|${x.mode}|kf=${x.kf}|ld=${x.ld}|in=${x.inside}` : 'none'; if (s !== last) { last = s; L('state', s, x && [x.x, x.z, x.y], 'win', x && x.win, 'banner:', ctx.banner()); } }, 150);
  me().pos.set(-12, 0, 12); me().mode = 'idle';
  await until(() => d(), 300000, 500);
  const ok = await until(() => d() && d().dressed, 15000); L('dressed', ok, d() && d().model);
  const entered = await until(() => d() && d().en, 40000); L('entered', entered, d());
  if (mode === 'esc') {
    const done = await until(() => !d() || d().res, 150000, 300);
    L('escape result', d() && d().res, 'tvGone', thief.tvGone(), 'done', ctx.evData().done);
    clearInterval(iv); L('END'); return;
  }
  await until(() => d() && d().ph === 'search', 40000);
  L('searching', d());
  const slot = ctx.evNow().slot;
  if (mode === 'solo' || mode === 'loud') {
    const c = thief.char(), f = [Math.sin(c.yaw), Math.cos(c.yaw)];
    const at = k => me().pos.set(c.pos.x - f[0] * k, 0, c.pos.z - f[1] * k);
    if (mode === 'loud') {
      await wait(1500); const c2 = thief.char(); f[0] = Math.sin(c2.yaw); f[1] = Math.cos(c2.yaw);
      at(3.2); me().mode = 'idle'; await wait(800); L('behind at 3.2m standing ->', 'seen', d().seen); me().mode = 'walk';
      for (let i = 0; i < 25 && !d().seen; i++) { me().pos.x += .12 * (i % 2 ? 1 : -1); await wait(30); }
      L('ran behind him ->', 'seen', d().seen, d().ph, 'myLoud', d().myLoud, d().myV);
      me().mode = 'idle'; clearInterval(iv); L('END'); return;
    }
    at(3); me().mode = 'idle'; await wait(1200); L('behind at 3m, slow ->', 'seen', d().seen, d().ph);
    for (let k = 3; k > 1.0; k -= .1) { at(k); await wait(60); }
    await wait(400); L('behind at 1m ->', 'seen', d().seen, 'grab btn', d().grabBtn, ctx.$ ? '' : '');
    document.getElementById('grabBtn').click();
    await until(() => d().ph === 'caught', 3000, 50); L('after grab', d().ph, 'solo', d().solo, 'back', d().back, 'ld', d().ld);
    me().pos.set(-14, 0, 14);
    thief.act('thcall'); await until(() => d().ph === 'police', 4000); L('police', d().ph);
    await until(() => !d() || d().res, 40000, 300);
    L('final', d() && d().res, 'toast', document.getElementById('toast').textContent);
    clearInterval(iv); L('END'); return;
  }
  if (mode === 'catch') {
    net.set(`evt/${slot}/lk/door`, true); net.set(`evt/${slot}/lk/win`, true);
    await wait(800); L('locked', d().door);
  }
  const p = d(); me().pos.set(p.x - 2.2, 0, p.z - .3);
  await until(() => d().seen, 3000); L('seen', d().seen, d().ph);
  await wait(1500); L('after 1.5s', d().ph, d().mode, [d().x, d().z]);
  if (mode === 'slip') {
    const q = d(); me().pos.set(q.x - .6, 0, q.z); await wait(400); L('solo grab ->', d().ph, d().mode);
    const r = d(); me().pos.set(r.x - 3, 0, r.z);
    thief.act('thslip'); await until(() => d().ph === 'stun', 1500, 30); L('after slipper', d().ph, d().mode);
  }
  for (let i = 0; i < 60 && d().ph !== 'caught'; i++) { const t = d(); me().pos.set(t.x + .35, 0, t.z + .2); await wait(50); }
  L('caught?', d().ph, d().acts, 'banner', ctx.banner());
  me().pos.set(-14, 0, 14);
  thief.act('thcall'); await until(() => d().ph === 'police', 4000); L('police', d().ph, 'door', d().door);
  await until(() => d() && d().gone, 30000, 300); L('boarded', d() && [d().x, d().z, d().gone]);
  await until(() => !d() || d().res, 20000, 300);
  L('final', d() && d().res, 'done', ctx.evData().done);
  clearInterval(iv); L('END');
}
