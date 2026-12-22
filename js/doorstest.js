// تجربة الأبواب (بتشتغل بس مع ?local&nogl&doorstest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(120); } return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  const ok = (b, ...a) => log(b ? '✓' : '❌', ...a), f2 = x => (+x).toFixed(2);
  try {
    const me = c.me(), W = c.world, Dr = c.doors, X = () => Dr.dbg(), net = c.net;
    await until(() => me.model);
    const at = (x, z) => { me.path = []; me.place(x, z, 0); me.mode = 'idle'; };
    at(-3, 3); await wait(1500);
    ok(['bed', 'bath', 'baby'].every(id => W.items['door_' + id]), 'three doors in the house');
    log('  angles bed/bath/baby', f2(X().D.bed.a), f2(X().D.bath.a), f2(X().D.baby.a));
    ok(X().D.bed.a > .9 && X().D.baby.a > .9 && X().D.bath.a < .1, 'bedroom + baby room open, bathroom shut at first');
    // بيتفتح لما تقرّب ويتقفل لما تبعد
    at(1, .9); me.mode = 'walk'; await wait(1300); ok(X().D.bath.a > .9, 'bathroom door opens as you come', f2(X().D.bath.a));
    at(1, 3); await wait(1300); ok(X().D.bath.a < .05, 'and closes behind you', f2(X().D.bath.a));
    // تقفل باب أوضة النوم
    at(-5, .8); await wait(300);
    Dr.act('shut', W.items.door_bed); await until(() => X().st.bed?.shut === true, 4000);
    at(-3, 3); await wait(1300);
    ok(X().st.bed?.shut === true && X().D.bed.a < .05, 'bedroom door shut and stays shut', f2(X().D.bed.a));
    ok(Dr.blocks(-5, 0), 'shut door is solid: you cannot walk through it');
    at(-5, .5); me.mode = 'walk'; await wait(1200); ok(X().D.bed.a > .9 && !Dr.blocks(-5, 0), 'walking up to it opens it, then you can pass', f2(X().D.bed.a));
    at(-3, 3); await wait(1300);
    ok(W.items.door_bed.actions.map(a => a.id).join() === 'open', 'menu offers to leave it open', W.items.door_bed.actions.map(a => a.label).join(' | '));
    // الصوت
    ok(Math.abs(X().muffle(-3, 3, -6, -3) - .3) < .01, 'sound from the shut bedroom is quieter', f2(X().muffle(-3, 3, -6, -3)), '| kitchen in living room', f2(X().muffle(-3, 3, 6, 3)));
    ok(Dr.shutRoom(-5.85, -4.95), 'thief sees the bedroom as shut');
    // الاستغماية: الباب المقفول بيداري
    const H = c.fun.hs; H.startBot(); await wait(400);
    const bot = H.dbg().bot; bot.place(-5, -1.6, 0); bot.act('idle'); await wait(300);
    at(-5, 2.6); await wait(300);
    const s1 = H.dbg().sees(me, bot);
    Dr.act('open', W.items.door_bed); await until(() => X().D.bed.a > .95, 4000); await wait(200);
    const s2 = H.dbg().sees(me, bot);
    ok(!s1 && s2, 'hide-and-seek: someone behind the shut bedroom door is hidden, seen once it opens', s1, s2);
    H.onHs(null); await wait(300);
    // ترباس الحمام: إنت جوه
    at(1, -2); await wait(400);
    ok(W.items.door_bath.actions.some(a => a.id === 'lock'), 'inside the bathroom: bolt option', W.items.door_bath.actions.map(a => a.label).join(' | '));
    at(1, -.8); await wait(1300);
    ok(X().D.bath.a < .05, 'standing still next to the shut bathroom door: it stays shut', f2(X().D.bath.a));
    let mx = 0; const watch = setInterval(() => { mx = Math.max(mx, X().D.bath.a); }, 30);
    Dr.act('lock', W.items.door_bath); await until(() => X().st.bath?.lock === 'me', 4000); await wait(1500);
    ok(mx < .02, 'bolting: the door does not move at all (max opening ' + f2(mx) + ')');
    ok(X().st.bath.lock === 'me' && W.items.door_bath.actions[0].id === 'unlock', 'bolted from inside, can unbolt');
    at(1, -.6); me.mode = 'walk'; await wait(900); Dr.blocks(1, -.1); await wait(300); ok(mx < .02 && X().D.bath.a < .05, 'bolted door stays shut even walking into it', f2(X().D.bath.a)); clearInterval(watch);
    ok(!W.grid.freeAt(1, 0) && Dr.blocks(1, 0), 'bolted: even you cannot walk out until you unbolt');
    ok(/افتح الترباس/.test(document.getElementById('toast').textContent), 'tells you to unbolt first:', document.getElementById('toast').textContent);
    at(1, 3); await wait(2000);
    ok(!X().st.bath?.lock, 'leaving the bathroom releases the bolt');
    // حبيبتك قافلة الحمام
    await net.update('doors/bath', { shut: true, lock: 'p' }); await wait(500);
    ok(!W.grid.freeAt(1, 0), 'partner bolted: you cannot walk in');
    ok(W.items.door_bath.actions.map(a => a.id).join() === 'knock', 'menu offers to knock', W.items.door_bath.actions.map(a => a.label).join());
    at(1, .7); await wait(700);
    ok(/مقفول/.test(document.getElementById('toast').textContent), 'warning near the bolted door:', document.getElementById('toast').textContent);
    await net.update('doors', { knock: { room: 'bath', by: 'p', name: 'رارا', t: net.now() } }); await wait(400);
    ok(/بيخبط/.test(document.getElementById('toast').textContent), 'you hear knocking:', document.getElementById('toast').textContent);
    await net.update('doors/bath', { lock: null }); await wait(400);
    ok(W.grid.freeAt(1, 0), 'unbolted: you can walk in again');
    // الحيطة متقصوصة قدام الكاميرا
    const bb = new (W.root.position.constructor)(); const box = new (await import('three')).Box3().setFromObject(X().D.bed.pivot);
    log('  wall cut scale', f2(X().D.bed.seg.s), '| door leaf height', f2(box.max.y - box.min.y), '| header shown', X().D.bed.header.visible);
    ok(box.max.y - box.min.y > 1.9, 'door leaf stays full height even when the wall is cut for the camera');
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
