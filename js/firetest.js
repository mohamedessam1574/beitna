// تجربة أوتوماتيك للحريقة (?local&nogl&evt=fire&firetest) — للتجربة بس
export async function run(ctx) {
  const { fire, me } = ctx;
  const log = []; const el = document.createElement('pre'); el.style.cssText = 'position:fixed;left:4px;top:60px;z-index:9999;background:#000c;color:#9f9;font:10px monospace;max-width:96vw;max-height:85vh;overflow:auto;white-space:pre-wrap;margin:0;padding:4px'; document.body.appendChild(el);
  const t0 = performance.now(); const L = (...a) => { log.push(((performance.now() - t0) / 1000).toFixed(1) + 's ' + a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); el.textContent = log.join('\n'); };
  addEventListener('error', e => L('ERR', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms, st = 200) => { const e = performance.now() + ms; while (performance.now() < e) { if (f()) return true; await wait(st); } return false; };
  const d = () => fire.dbg();
  const toast = () => ctx.$('toast').textContent;
  await until(() => d().F, 300000, 500);
  L('fire on', d(), 'acts ext0', ctx.world.items.ext0.actions.map(a => a.id), 'fire acts', ctx.world.items.fire.actions.map(a => a.id));
  me().pos.set(3, 0, 3);
  fire.act('goext');
  let got = await until(() => d().holding >= 0, 15000); L('holding', got, d(), toast());
  if (!(ctx.world.wallFollow || []).length) { const W = await import('./world.js?v=180'); W.placeShopItem(ctx.world, 'lights'); await wait(1500); }
  const wf = ctx.world.wallFollow || []; L('fairy follow', wf.length, 'vis', wf.filter(f => f.o.visible && f.o.parent).length, 'y', wf.slice(0, 3).concat(wf.slice(-2)).map(f => [+f.y0.toFixed(2), +f.o.position.y.toFixed(2), +f.w.s.toFixed(2)]));
  ctx.$('extPutBtn').click();
  const put = await until(() => d().holding < 0, 15000); L('put back by button', put, d(), toast());
  fire.act('goext');
  got = await until(() => d().holding >= 0, 15000); L('holding again', got, d().put, d().btn);
  await wait(6000); L('grown after 6s', d().F);
  me().pos.set(6.1, 0, 3.1);
  ctx.$('sprayBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  await wait(300); L('spraying', d().spraying, d().sprayK);
  await until(() => d().F[0][0] === 0, 8000); L('stove flame out', d().F);
  ctx.$('sprayBtn').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  L('stopped early', d());
  await wait(4000); L('after 4s (reignite?)', d().F, toast());
  ctx.$('sprayBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  const out = await until(() => !d().F || d().win || d().F.every(([I, C]) => I === 0 && C === 0), 30000); 
  ctx.$('sprayBtn').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  L('out?', out, d(), toast());
  const back = await until(() => d().holding < 0, 4000, 100); L('auto put back', back, d().holding, 'btn', d().btn, 'put', d().put, 'ext visible', ctx.world.items.ext0.obj ? ctx.world.items.ext0.obj.visible : '?', toast());
  await wait(2000); L('mess', d().mess, 'done', ctx.evData().done, 'items', !!ctx.world.items.soot, !!ctx.world.items.powder);
  fire.act('clsoot'); await wait(9000); L('after clean soot', d().mess, toast());
  L('END');
}
