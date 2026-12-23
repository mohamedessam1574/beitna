// تجربة أوتوماتيك للجوع (?local&nogl&hungertest) — للتجربة بس
export async function run(ctx) {
  const { hunger, net, me } = ctx;
  const log = []; const el = document.createElement('pre'); el.style.cssText = 'position:fixed;left:4px;top:60px;z-index:9999;background:#000c;color:#9f9;font:10px monospace;max-width:96vw;max-height:85vh;overflow:auto;white-space:pre-wrap;margin:0;padding:4px'; document.body.appendChild(el);
  const t0 = performance.now(); const L = (...a) => { log.push(((performance.now() - t0) / 1000).toFixed(1) + 's ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); el.textContent = log.join('\n'); };
  addEventListener('error', e => L('ERR', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const uid = net.uid || 'me';
  const setH = h => net.set('needs/' + uid, { h, t: net.now() });
  const toast = () => ctx.$('toast').textContent;
  const d = () => hunger.dbg()[0];
  setH(80); await wait(800); L('full 80', d());
  setH(35); await wait(800); L('35 (stage1)', d());
  hunger.gesture(me(), 'belly', 2.2); await wait(300); L('belly gesture', d().gest);
  setH(15); await wait(800); L('15 (stage2)', d(), 'mul', hunger.mul());
  hunger.onChat('someoneElse'); await wait(200); L('talked to -> emo', d().emo);
  setH(0); await wait(800); L('0 (stage3)', d(), 'mul', hunger.mul());
  ctx.emote('dance'); await wait(200); L('dance blocked?', me().mode, toast());
  const sink = Object.values(ctx.world.items).find(it => it.actions && it.actions.some(a => a.id === 'dishes'));
  if (sink) { ctx.useItem(sink, sink.actions.find(a => a.id === 'dishes')); await wait(300); L('dishes blocked?', me().mode, toast()); } else L('no dishes item');
  L('waiting for yawn/rest...');
  for (let i = 0; i < 80; i++) { await wait(1000); const x = d(); if (x.gest === 'yawn' || x.mode === 'kneel') { L('saw', x.gest, x.mode, x.emo); if (x.mode === 'kneel') break; } }
  await wait(7000); L('after rest', d().mode);
  setH(95); await wait(400); L('ate -> 95', d());
  await wait(2800); L('after rub', d().gest);
  await wait(2000); L('after stretch', d());
  L('END');
}
