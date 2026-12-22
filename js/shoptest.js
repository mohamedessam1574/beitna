// تجربة أوتوماتيك للمحل والديليفري (بتشتغل بس مع ?local&shoptest على الجهاز)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'stlog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:12px monospace;padding:6px;max-width:60vw;max-height:90vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch (e) { } await wait(200); } log('❌ TIMEOUT', what); return false; };
  const S = c.shop, D = () => S.dbg();
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  window.addEventListener('unhandledrejection', e => log('❌ REJ', e.reason && (e.reason.stack || e.reason)));
  try {
    if (D().pantry && D().pantry.egg !== 6 || Object.keys(D().orders).length) { await c.net.set('shop', { pantry: { egg: 6, butter: 3, potato: 2, salt: 6, pasta: 3, tomato: 3, onion: 3, molokhia: 1, chicken: 1, garlic: 3, rice: 2, tea: 8, coffee: 6, milk: 3 } }); await c.net.set('owned', null); await c.net.set('ps', null); await c.net.set('album', null); log('(reset old test data — reload once for clean world)'); }
    await until(() => D().pantry && D().pantry.egg === 6, 8000, 'starter pantry'); log('✓ starter pantry', JSON.stringify(D().pantry));
    await c.net.set('eco', { coins: 6000, xp: 1500, love: 50 });
    await wait(300);
    // ===== المحل =====
    S.open(); await wait(200);
    log('✓ tabs:', [...document.querySelectorAll('.shtabs button')].map(b => b.textContent).join(' | '));
    log('✓ deal:', document.querySelector('.dealbar').textContent);
    for (const t of ['dev', 'fur', 'mkt', 'gift', 'wear']) { document.querySelector(`.shtabs [data-tab="${t}"]`).click(); await wait(80); log('  tab', t, document.querySelectorAll('.shop .item').length, 'items'); }
    const buys = [['dev', 'micro'], ['dev', 'ps'], ['dev', 'ac'], ['dev', 'tv55'], ['mkt', 'fpizza'], ['mkt', 'corn'], ['mkt', 'tomato'], ['gift', 'rose'], ['gift', 'ring'], ['wear', 'jersey']];
    for (const [cat, id] of buys) { document.querySelector(`.shtabs [data-tab="${cat}"]`).click(); await wait(60); const b = document.querySelector(`[data-buy="${cat}:${id}"]`); b.click(); await wait(500); }
    document.querySelector('#modalClose')?.click(); document.querySelector('#modal button')?.click();
    const ol = Object.values(D().orders);
    log('✓ orders:', ol.length, 'items in first:', ol[0]?.items?.length, 'coins left', c.eco().coins);
    if (c.owned().micro) log('❌ micro owned before delivery');
    // ===== الطيار =====
    await until(() => D().ringing && D().guy === 'door' && document.querySelector('#shopbar:not(.hide) button[data-s="recv"]'), 40000, 'delivery ringing'); log('✓ delivery at door, door bar:', document.querySelector('#shopbar:not(.hide) b')?.textContent);
    document.querySelector('#shopbar button[data-s="recv"]').click();
    await until(() => /^(box|bag):/.test(c.state().hold || ''), 15000, 'box in hand'); log('✓ holding', c.state().hold, 'guy:', D().guy);
    await until(() => document.querySelector('#shopbar:not(.hide) button[data-s="open"]'), 4000, 'open btn');
    document.querySelector('#shopbar button[data-s="open"]').click();
    await until(() => c.owned().micro && c.owned().ps && c.owned().ac && c.owned().tv55, 8000, 'owned after open');
    log('✓ opened → owned', Object.keys(c.owned()).join(','), '| pantry pizza', D().pantry.fpizza, 'corn', D().pantry.corn, 'tomato', D().pantry.tomato, '| inv', JSON.stringify(D().inv), '| hold', c.state().hold);
    await wait(800);
    log('✓ world items:', ['micro', 'ps', 'ac'].map(k => k + ':' + !!c.world.items[k]).join(' '), 'tv screen big:', !!c.world.items.tv.obj.userData.screen.userData.big, 'scale', c.world.items.tv.obj.userData.screen.scale.x.toFixed(2));
    // ===== الميكروويف =====
    const mi = c.world.items.micro; await wait(700);
    log('  micro menu:', mi.actions.map(a => a.label).join(' | '));
    c.useItem(mi, mi.actions.find(a => a.id === 'mwpizza'));
    await until(() => D().mw, 15000, 'mw cooking'); log('✓ microwave cooking', D().mw.dish, 'pizza left', D().pantry.fpizza);
    await until(() => Date.now() >= D().mw.ready + 300, 15000, 'mw ready');
    await wait(700);
    c.useItem(mi, mi.actions.find(a => a.id === 'mwtake'));
    await until(() => (c.state().hold || '').startsWith('plate:pizza'), 15000, 'pizza plate'); log('✓ hold', c.state().hold);
    c.state().hold = null; c.me().clearPose(); c.me().mode = 'idle';
    // ===== مكونات الطبخ =====
    log('  missing pasta:', S.missing('pasta').join(',') || 'none', '| molokhia:', S.missing('molokhia').join(',') || 'none');
    log('  pantry before', JSON.stringify(D().pantry)); const ur = await S.use('molokhia'); await wait(300); log('  use result', ur, JSON.stringify(D().pantry)); log('✓ cooked molokhia → missing now:', S.missing('molokhia').join(',') || 'none', '| txt', S.missTxt('molokhia'));
    c.kitchen.act('cook'); await wait(200);
    log('✓ recipe panel disabled:', [...document.querySelectorAll('[data-dish]')].filter(b => b.disabled).map(b => b.dataset.dish).join(','), '| has market btn', !!document.querySelector('[data-mkt]'));
    document.querySelector('#panelClose').click();
    // ===== التكييف =====
    const ac = c.world.items.ac; await wait(600);
    log('  ac:', ac.name, '|', ac.actions[0].label);
    c.useItem(ac, ac.actions[0]);
    await until(() => D().acOn, 15000, 'ac on'); log('✓ AC on, mode', D().ac.mode, 'temp now', D().temp.toFixed(1));
    await wait(2500); log('  temp after 2.5s', D().temp.toFixed(1), '| name', c.world.items.ac.name);
    c.useItem(ac, c.world.items.ac.actions[0]);
    await until(() => !D().acOn, 15000, 'ac off'); log('✓ AC off');
    // ===== الهدايا (حبيب وهمي) =====
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_2' }, name: 'رارا' });
    pc.place(-3, 1.5, 0); c.scene.add(pc.root);
    c.others.set('p', { char: pc, data: { name: 'رارا', g: 'f', on: true, place: 'home', act: null, obj: null, sp: 0, look: { model: 'rb_f_2' } }, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await wait(1200);
    const mate = c.world.items.mate;
    log('  mate menu:', mate && mate.actions.map(a => a.label).join(' | '));
    const ga = mate.actions.find(a => a.id === 'gift:rose');
    c.useItem(mate, ga);
    await until(() => !(D().inv.rose > 0), 20000, 'rose given'); log('✓ rose given, inv', JSON.stringify(D().inv));
    await wait(800);
    const ra = c.world.items.mate.actions.find(a => a.id === 'gift:ring');
    c.useItem(c.world.items.mate, ra);
    await until(() => !(D().inv.ring > 0), 20000, 'ring given'); log('✓ ring given; modal:', document.querySelector('#modal:not(.hide)') ? document.querySelector('#modalBody').textContent.trim().slice(0, 40) : 'none');
    document.querySelector('#modalClose')?.click();
    // ===== البلايستيشن =====
    c.others.get('p').data.on = false; await wait(600);
    const ps = c.world.items.ps;
    log('  ps menu:', ps.actions.map(a => a.label).join(' | '));
    c.useItem(ps, ps.actions[0]);
    await until(() => document.querySelector('.psui'), 15000, 'ps ui'); log('✓ PS match vs', D().ps.p[1], 'names', D().ps.n.join(' / '));
    await wait(1500);
    const b0 = D().psLocal.b.slice();
    // نزق الكورة في الجون التاني
    const L = D().psLocal; L.pause = 0; L.b = [195, 60, 300, 0];
    await until(() => (D().ps.sc || [0, 0])[0] === 1, 5000, 'goal'); log('✓ goal! score', D().ps.sc.join('-'), '| ball moved from', b0.map(v => v.toFixed(0)).join(','));
    for (let i = 0; i < 2; i++) { await wait(1800); const L2 = D().psLocal; L2.pause = 0; L2.b = [195, 60, 300, 0]; await until(() => (D().ps.sc || [0, 0])[0] === i + 2 || !D().ps.on, 5000, 'goal ' + (i + 2)); }
    await until(() => !D().ps.on, 5000, 'match end'); log('✓ match over:', JSON.stringify(D().ps.sc), 'win', D().ps.win, '| ui gone', !document.querySelector('.psui'));
    document.querySelector('#modalClose')?.click();
    // ===== الكرتونة اللي اتسابت على الباب =====
    await c.net.set('shop/orders/oold', { id: 'oold', by: 'me', name: 'x', items: [{ c: 'mkt', k: 'egg', by: 'me' }], t: Date.now() - 400000, eta: Date.now() - 300000, st: 'way' });
    await wait(1200);
    log('✓ left box:', D().left, 'parcel item', !!c.world.items.parcel, 'bar', document.querySelector('#shopbar:not(.hide) b')?.textContent);
    const egg0 = D().pantry.egg;
    c.useItem(c.world.items.parcel, c.world.items.parcel.actions[0]);
    await until(() => D().mine && document.querySelector('#shopbar:not(.hide) button[data-s="open"]'), 20000, 'picked box');
    document.querySelector('#shopbar button[data-s="open"]').click();
    await until(() => D().pantry.egg === egg0 + 6, 8000, 'eggs added'); log('✓ eggs', egg0, '→', D().pantry.egg);
    // ===== اللبس =====
    log('✓ wardrobe has jersey:', S.hasOutfit('jersey'), '| winter:', S.hasOutfit('winter'));
    log('ALL DONE');
  } catch (e) { log('❌ EXC', e.stack || e); }
}
