// تجربة أوتوماتيك للتلفزيون ولمّ الغسيل (بتشتغل بس مع ?local&tvtest)
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;right:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:12px monospace;padding:6px;max-width:60vw;max-height:90vh;overflow:auto;white-space:pre-wrap;direction:ltr';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const W = c.world, I = W.items, D = () => JSON.stringify(c.tv.dbg());
  const wear = () => I.clothes.obj.userData.wear.filter(m => m.visible).length;
  try {
    if (new URLSearchParams(location.search).get('tvtest') === 'ui') {   // الريموت الشريط (نسخة 143)
      c.useItem(I.sofa, I.sofa.actions.find(a => a.id === 'watch'));
      await until(() => c.me().mode === 'watch', 30000, 'watch'); await wait(1500);
      const R = document.getElementById('tvRemote'), r = R.getBoundingClientRect();
      log('remote', R.className, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), 'vw', innerWidth, 'emo', JSON.stringify(c.me().tag.emo.textContent));
      for (let i = 0; i < 7; i++) { await wait(1000); document.getElementById('modal').classList.add('hide'); log('t' + i, 'cls', R.className, 'mode', c.me().mode, 'panel', !document.getElementById('panel').classList.contains('hide'), 'modal', !document.getElementById('modal').classList.contains('hide'), 'chat', !document.getElementById('chat').classList.contains('hide')); }
      R.click(); await wait(300); log('after tap', R.className);
      R.querySelector('[data-t=next]').click(); await wait(500); log('ch now', c.tv.channel(), R.querySelector('.tvch').textContent.trim(), 'cls', R.className);
      R.querySelector('[data-t=min]').click(); await wait(300); log('after x', R.className);
      log('DONE'); return;
    }
    if (new URLSearchParams(location.search).get('tvtest') === 'vol') {   // الصوت بالتدريج (نسخة 124)
      c.useItem(I.sofa, I.sofa.actions.find(a => a.id === 'watch'));
      await until(() => c.me().mode === 'watch', 30000, 'watch'); await wait(800);
      c.goIdle(); await wait(500);
      const scr = I.tv.obj.userData.screen, tvp = scr.getWorldPosition(new (c.me().root.position.constructor)()), nrm = scr.getWorldDirection(new (c.me().root.position.constructor)());
      log('tv at', JSON.stringify(c.tv.dbg().tv), 'mepos', c.me().pos.x.toFixed(2), c.me().pos.z.toFixed(2));
      const at = async (x, z, faceTv, lbl) => {
        const m = c.me(); m.place(x, z, 0); m.mode = 'idle'; if (faceTv) m.face(tvp.x, tvp.z); else m.face(2 * x - tvp.x, 2 * z - tvp.z); m.yaw = m.targetYaw;
        for (let i = 0; i < 12; i++) { c.tv.dbg(); await wait(30); }
        const d = c.tv.dbg(); log(lbl, 'pos', x, z, 'dist', Math.hypot(x - tvp.x, z - tvp.z).toFixed(1), 'v', d.tv, 'far', d.farMute);
      };
      log('tvp', tvp.x.toFixed(2), tvp.y.toFixed(2), tvp.z.toFixed(2));
      log('nrm', nrm.x.toFixed(2), nrm.z.toFixed(2));
      for (const k of [1, 2, 3, 4, 5]) await at(+(tvp.x + nrm.x * k).toFixed(2), +(tvp.z + nrm.z * k).toFixed(2), true, 'front' + k);
      for (const k of [-7, -4, 4, 7]) await at(+(tvp.x + nrm.x * 3 + nrm.z * k).toFixed(2), +(tvp.z + nrm.z * 3 - nrm.x * k).toFixed(2), true, 'side' + k);
      await at(+(tvp.x + nrm.x * 3).toFixed(2), +(tvp.z + nrm.z * 3).toFixed(2), false, 'back3');
      await at(6.8, 3.1, true, 'kitchen-stove'); await at(6.8, .9, true, 'kitchen-fridge'); await at(6.8, 3.1, false, 'kitchen-back');
      const R = document.getElementById('tvRemote');
      if (R) { for (let i = 0; i < 6; i++) R.querySelector('[data-t=vdn]')?.click(); await wait(300); await at(6.8, 3.1, true, 'kitchen-vol' + localStorage.getItem('tvVol')); for (let i = 0; i < 6; i++) R.querySelector('[data-t=vup]')?.click(); await wait(300); log('vol back', localStorage.getItem('tvVol')); }
      await at(-4, -3, true, 'bedroom'); await at(5, -3, true, 'babyroom'); await at(1, -3, true, 'bath'); await at(0, 9, true, 'outside');
      log('DONE'); return;
    }
    if (new URLSearchParams(location.search).get('tvtest') === 'music') {   // قنوات الأغاني (نسخة 108)
      c.useItem(I.sofa, I.sofa.actions.find(a => a.id === 'watch'));
      await until(() => c.me().mode === 'watch', 30000, 'watch'); await wait(800);
      const R = document.getElementById('tvRemote');
      if (new URLSearchParams(location.search).has('search')) {   // بحث يوتيوب (نسخة 117)
        R.querySelector('[data-t=find]').click(); await wait(400);
        const S = document.getElementById('tvSearch');
        log('search open', !S.classList.contains('hide'), 'key box', !S.querySelector('.srkey').classList.contains('hide'), 'search form hidden', S.querySelector('[data-s=form]').classList.contains('hide'));
        const ki = S.querySelector('[data-s=key] input'); ki.value = 'bad'; S.querySelector('[data-s=key] button').click(); await wait(200); log('bad key msg', S.querySelector('.srmsg').textContent);
        ki.value = 'AIzaFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345'; S.querySelector('[data-s=key] button').click(); await wait(300);
        log('saved key shared', !!c.shared.ytkey, 'form shown', !S.querySelector('[data-s=form]').classList.contains('hide'));
        const fi = S.querySelector('[data-s=form] input'); fi.value = 'عمرو دياب'; S.querySelector('[data-s=form] button').click(); await wait(4000);
        log('search msg', S.querySelector('.srmsg').textContent, 'results', S.querySelectorAll('.sritem').length);
        // نختار فيديو بإيدنا كأنه نتيجة
        const fake = document.createElement('button'); fake.className = 'sritem'; fake.dataset.v = 'Y0qnNZq8Abw'; fake.dataset.t = 'تجربة &amp; فيديو'; S.querySelector('.srres').appendChild(fake); fake.click(); await wait(2500);
        log('after pick ch', c.tv.channel(), 'label', R.querySelector('.tvch').textContent.trim(), 'shared pick', JSON.stringify(c.shared.tvpick), 'search closed', S.classList.contains('hide'), 'src', (c.tv.dbg().src || '').slice(0, 60));
        R.querySelector('[data-t=next]').click(); await wait(800); log('next ch', c.tv.channel());
        R.querySelector('[data-t=prev]').click(); await wait(800); log('prev ch', c.tv.channel(), R.querySelector('.tvch').textContent.trim());
        log('DONE'); return;
      }
      if (new URLSearchParams(location.search).has('sp')) {   // سبوتيفاي (نسخة 115)
        for (let k = 0; k < 4; k++) { R.querySelector('[data-t=next]').click(); await wait(400); }
        await wait(9000);
        const ms = R.querySelector('.msrc');
        log('ch', c.tv.channel(), 'msrc', ms.textContent, 'hidden', ms.classList.contains('hide'), 'song row hidden', R.querySelector('.song').classList.contains('hide'), 'dbg', JSON.stringify(c.tv.dbg()).slice(0, 300));
        const f = document.querySelector('#tvbox iframe'); log('iframe', f && f.src.slice(0, 90));
        R.querySelector('[data-t=next]').click(); await wait(5000); log('ch', c.tv.channel(), 'dbg', JSON.stringify(c.tv.dbg()).slice(0, 200), 'iframe', document.querySelector('#tvbox iframe')?.src.slice(0, 90));
        ms.click(); await wait(5000); log('after switch src', ms.textContent, 'dbg', JSON.stringify(c.tv.dbg()).slice(0, 220));
        ms.click(); await wait(6000); log('back', ms.textContent, 'dbg', JSON.stringify(c.tv.dbg()).slice(0, 160));
        R.querySelector('[data-t=big]').click(); await wait(1500); log('big', document.getElementById('tvbox').classList.contains('big'));
        log('DONE'); return;
      }
      for (let k = 0; k < 8; k++) {
        R.querySelector('[data-t=next]').click(); await wait(2500);
        const d = c.tv.dbg(); log('ch', c.tv.channel(), R.querySelector('.tvch').textContent.trim(), '| src', (d.src || '').replace(/\?.*/, '').slice(-60), 'pl', d.pl, 'err', d.songErr, 'pstate', d.pstate, 'srcI', d.srcI);
      }
      R.querySelector('[data-t=next]').click(); await wait(2500); R.querySelector('[data-t=next]').click(); await wait(2500); R.querySelector('[data-t=next]').click(); await wait(2500); R.querySelector('[data-t=next]').click(); await wait(2500);
      log('on ch', c.tv.channel(), 'song row visible', !R.querySelector('.song').classList.contains('hide'), 'msrc hidden', R.querySelector('.msrc').classList.contains('hide'), 'src', (c.tv.dbg().src||'').slice(0,50));
      R.querySelector('[data-t=snext]').click(); await wait(400); log('after ⏭ shared', JSON.stringify(c.shared.tvsong), 'dbg', JSON.stringify(c.tv.dbg().pstate));
      R.querySelector('[data-t=vdn]').click(); R.querySelector('[data-t=vdn]').click(); await wait(300); log('vol after ➖➖', localStorage.getItem('tvVol'), 'bar', R.querySelector('.tvvol').style.getPropertyValue('--v'), 'player vol', c.tv.dbg().vol);
      R.querySelector('[data-t=vup]').click(); R.querySelector('[data-t=vup]').click(); await wait(300); log('vol after ➕➕', localStorage.getItem('tvVol'));
      R.querySelector('[data-t=prev]').click(); await wait(500); log('back to live ch', c.tv.channel(), 'song row hidden', R.querySelector('.song').classList.contains('hide'));
      log('DONE'); return;
    }
    // 1) لمّ الغسيل في العاصفة
    log('rain event:', c.evNow()?.type, 'clothes on line:', wear());
    c.useItem(I.clothes, I.clothes.actions[0]);
    await until(() => c.me().mode === 'laundry', 30000, 'reach line'); log('✓ at line, mode laundry');
    await until(() => c.me().mode !== 'laundry', 10000, 'gather finish'); log('✓ finished, mode', c.me().mode, 'clothes on line:', wear(), 'event done:', !!c.evData().done);
    // 2) إيموجي النوم
    c.useItem(I.sofa, I.sofa.actions.find(a => a.id === 'nap'));
    await until(() => c.me().mode === 'nap', 30000, 'nap'); await wait(400);
    log('✓ nap emoji hidden:', c.me().tag.emo.style.display === 'none', 'emo text:', c.me().tag.emo.textContent);
    // 3) التلفزيون
    c.useItem(I.sofa, I.sofa.actions.find(a => a.id === 'watch'));
    await until(() => c.me().mode === 'watch', 30000, 'watch'); await wait(600);
    log('✓ watching, emoji shown again:', c.me().tag.emo.style.display !== 'none', 'tv on:', W.tv.on);
    const R = document.getElementById('tvRemote');
    log('remote ui shown:', !R.classList.contains('hide'), 'label:', R.querySelector('.tvch').textContent.trim());
    await until(() => c.tv.dbg().src, 20000, 'iframe'); log('dbg', D());
    R.querySelector('[data-t=next]').click(); await wait(300);
    log('after ▲ ch', c.tv.channel(), 'shared', JSON.stringify(c.shared.tvch), 'label', R.querySelector('.tvch').textContent.trim());
    await wait(1500); log('dbg', D());
    R.querySelector('[data-t=prev]').click(); await wait(200); R.querySelector('[data-t=prev]').click(); await wait(300);
    log('after ▼▼ ch', c.tv.channel());
    c.tv.onShared('tvch', { i: 3, n: 4242, by: 'partner' }); await wait(300);
    log('partner flipped -> ch', c.tv.channel(), 'label', R.querySelector('.tvch').textContent.trim());
    await wait(4000); log('dbg', D());
    R.querySelector('[data-t=big]').click(); await wait(500);
    log('big:', c.tv.dbg().big, 'box', document.getElementById('tvbox').style.transform); await wait(1500); log('big dbg', D());
    document.querySelector('.tvbigbar [data-t=close]').click(); await wait(300); log('big closed:', !c.tv.dbg().big);
    const st = document.getElementById('btnStand') || document.createElement('i');  // الزرار اتشال في نسخة 144
    log('stand btn shown while seated:', !st.classList.contains('hide'));
    document.getElementById('btnChat').click(); await wait(400);
    log('chat open:', !document.getElementById('chat').classList.contains('hide'), 'remote hidden:', R.classList.contains('hide'), 'stand hidden:', st.classList.contains('hide'));
    document.getElementById('view').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 300, clientY: 300 })); await wait(400);
    log('tap outside -> chat closed:', document.getElementById('chat').classList.contains('hide'), 'remote back:', !R.classList.contains('hide'));
    st.click(); await wait(500);
    log('pressed قوم -> mode', c.me().mode, 'stand hidden:', st.classList.contains('hide'));
    await wait(200);
    log('stood up, remote ui hidden:', R.classList.contains('hide'), 'remotes in hands', c.tv.dbg().remotes);
    log('DONE');
  } catch (e) { log('ERR', e && e.stack || e); }
}
