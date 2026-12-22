// تجربة «بيكتب...» والأسامي (بتشتغل بس مع ?local&nogl&typtest)
export async function run(c) {
  const pre = document.createElement('pre'); pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  try {
    const me = c.me();
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1' }, name: 'رارا' });
    pc.place(me.pos.x + 1.2, me.pos.z, 0); c.scene.add(pc.root);
    const o = { char: pc, data: { name: 'رارا', g: 'f', on: true, place: 'home' }, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true };
    c.others.set('p', o);
    const vis = el => !el.classList.contains('hide');
    await c.net.set('typing/p', c.net.now()); await wait(900);
    log(vis(o.tag.typ) ? '✓' : '❌', 'typing over head:', o.tag.typ.textContent, '| name hidden', !vis(o.tag.nm), '| chat row:', document.getElementById('chatTyping').textContent);
    c.onChat({ uid: 'p', name: 'رارا', text: 'وحشتني', t: c.net.now() }); await wait(500);
    log(!vis(o.tag.typ) ? '✓' : '❌', 'typing gone after message | bubble', vis(o.tag.bub), o.tag.bub.textContent, '| name hidden', !vis(o.tag.nm));
    c.showName(pc); await wait(100); log(vis(o.tag.nm) ? '✓' : '❌', 'tap shows name over bubble');
    await wait(3300); log(!vis(o.tag.nm) ? '✓' : '❌', 'name hides again while bubble still up');
    await wait(3000); log(vis(o.tag.nm) && !vis(o.tag.bub) ? '✓' : '❌', 'bubble ended, name back');
    await c.net.set('typing/p', c.net.now() - 9000); await wait(600); log(!vis(o.tag.typ) ? '✓' : '❌', 'stale typing hidden');
    const inp = document.getElementById('chatInput'); inp.value = 'ا'; inp.dispatchEvent(new Event('input')); await wait(200);
    log(c.typing()[c.net.uid] ? '✓' : '❌', 'my typing sent');
    document.getElementById('chatForm').dispatchEvent(new Event('submit', { cancelable: true })); await wait(300);
    log(!c.typing()[c.net.uid] ? '✓' : '❌', 'my typing cleared after send');
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
