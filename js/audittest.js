// فحص أوتوماتيك (بيشتغل بس مع ?local&audit على الجهاز، مش في اللعبة العادية)
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'stlog';
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:94vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; window.__at = pre.textContent; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  window.onerror = (m, s, l) => log('❌ ERR', m, (s || '').split('/').pop(), l);
  window.addEventListener('unhandledrejection', e => log('❌ REJ', e.reason && (e.reason.stack || e.reason)));
  const V = () => new (c.me().root.position.constructor)();
  const rel = (ch, n) => { const b = ch.model && ch.model.getObjectByName(n); if (!b) return null; const p = b.getWorldPosition(V()); const y = ch.yaw, dx = p.x - ch.pos.x, dz = p.z - ch.pos.z; return { f: dx * Math.sin(y) + dz * Math.cos(y), l: dx * Math.cos(y) - dz * Math.sin(y), u: p.y - ch.pos.y }; };
  const fmt = o => o ? `f${o.f.toFixed(2)} l${o.l.toFixed(2)} u${o.u.toFixed(2)}` : '-';
  const hinge = (ch, s) => { const g = n => ch.model.getObjectByName(n); const u = g(`Bip01_${s}_UpperArm`), f = g(`Bip01_${s}_Forearm`), h = g(`Bip01_${s}_Hand`); const H = u.getWorldPosition(V()), K = f.getWorldPosition(V()), F = h.getWorldPosition(V()); const a = K.clone().sub(H).normalize(), b = F.clone().sub(K).normalize(); const ax = a.clone().cross(b); if (ax.length() < .02) return 1; const q = u.getWorldQuaternion(new (u.quaternion.constructor)()); return +ax.normalize().dot(V().set(0, 0, -1).applyQuaternion(q)).toFixed(2); };
  const snap = (ch, tag) => log(' ', tag, ch.mode, 'L', fmt(rel(ch, 'Bip01_L_Hand')), 'R', fmt(rel(ch, 'Bip01_R_Hand')), 'hinge', hinge(ch, 'L'), hinge(ch, 'R'), 'yaw', ch.yaw.toFixed(2));
  let bad = 0;
  const watch = (ch, tag) => setInterval(() => { try { if (!ch.model || !ch.root.visible) return; for (const s of ['L', 'R']) { const o = rel(ch, `Bip01_${s}_Hand`), sh = rel(ch, `Bip01_${s}_UpperArm`); if (!o || !sh) continue; const reach = Math.hypot(o.f - sh.f, o.l - sh.l, o.u - sh.u); const hg = hinge(ch, s); if (o.f < -.12 || reach > .62 || hg < .5) { if (bad++ < 40) log('⚠️', tag, ch.mode, s, fmt(o), 'reach', reach.toFixed(2), 'hinge', hg); } } } catch (e) { log('watch err', e.message); } }, 120);
  try {
    await until(() => c.me().model, 20000, 'model');
    const S = c.shop, D = () => S.dbg();
    if (!(D().pantry && D().pantry.egg >= 2)) await c.net.set('shop', { pantry: { egg: 6, butter: 3, potato: 2, salt: 6, pasta: 3, tomato: 3, onion: 3, molokhia: 1, chicken: 1, garlic: 3, rice: 2, tea: 8, coffee: 6, milk: 3 } });
    await wait(500);
    const me = c.me(); watch(me, 'me');
    // حبيب وهمي
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_3' }, name: 'رارا' });
    pc.place(me.pos.x + 1.2, me.pos.z, 0); c.scene.add(pc.root);
    const pd = { name: 'رارا', g: 'f', on: true, place: 'home', act: null, obj: null, sp: 0, hold: null };
    c.others.set('p', { char: pc, data: pd, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await until(() => pc.model, 15000, 'pc model'); watch(pc, 'pc');
    // الحبيب واقف عند البوتاجاز بالمكونات
    const W = c.world.items;
    pc.setPose('cook', W.stove.spots[0]); pd.act = 'cook'; pd.obj = 'stove'; pd.hold = 'ingr:eggs';
    await wait(1500); snap(pc, 'pc ingr@stove');
    pd.hold = null; await wait(800); snap(pc, 'pc pot@stove');
    // بيغيّر الموديل وهو بيطبخ (اللي كان بيبوّظ الإيدين)
    pc.setLook({ model: 'rb_f_2' }); await until(() => pc.modelName === 'rb_f_2' && pc.model && pc.model.parent, 8000, 'model swap'); await wait(800); snap(pc, 'pc after swap');
    pc.clearPose(); pc.mode = 'idle'; pd.act = null; pd.obj = null; pc.place(me.pos.x + 1.2, me.pos.z, 0);
    // أنا: الطبخة كاملة
    c.kitchen.act('cook');
    await until(() => document.querySelector('[data-dish="eggs"]:not([disabled])'), 4000, 'recipes'); document.querySelector('[data-dish="eggs"]').click();
    await until(() => (c.state().hold || '').startsWith('ingr'), 20000, 'ingr'); log('✓ ingr', c.state().hold);
    await until(() => me.mode === 'cook', 20000, 'at stove'); await wait(900); snap(me, 'me ingr@stove');
    await until(() => !c.state().hold, 20000, 'pot put'); log('✓ on stove');
    await until(() => W.stove.actions[0].id === 'plate', 40000, 'ready');
    c.kitchen.act('plate'); await until(() => me.mode === 'cook', 15000, 'plating'); await wait(700); snap(me, 'me plating');
    await until(() => (c.state().hold || '').startsWith('plate'), 20000, 'plated'); await wait(300); snap(me, 'me plate');
    // القايمة: دوسة واحدة على السفرة (الكليك اللي بيوصل بعد الصباع لازم ميقفلهاش)
    const tb = W.table;
    c.showMenu(tb, innerWidth / 2, innerHeight / 2);
    const m = document.getElementById('menu'); const r = m.getBoundingClientRect();
    const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2); log('  under finger:', el && (el.tagName + ' ' + (el.textContent || '').slice(0, 20)));
    el && el.click(); await wait(50);
    log(m.classList.contains('hide') ? '❌ menu closed by ghost click' : '✓ menu stayed open after ghost click', 'buttons', m.querySelectorAll('button').length, 'h', Math.round(r.height));
    await wait(600); const b2 = m.querySelector('button:not([disabled])'); log('  later tap works:', !!b2); m.classList.add('hide');
    log('bad samples', bad);
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
