// تشخيص (?local&nogl&errtest) — للتجربة بس: الأخطاء، الشخصية، والكاميرا
export async function run(c) {
  const pre = document.createElement('pre'); pre.id = 'et'; pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:96vw;max-height:96vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n'; };
  const errs = [];
  const oe = console.error, ow = console.warn;
  console.error = (...a) => { errs.push('E ' + a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 300)); oe(...a); };
  console.warn = (...a) => { errs.push('W ' + a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 200)); ow(...a); };
  addEventListener('error', e => errs.push('X ' + e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const snap = () => { const m = c.me(), cam = c.camera(), t = c.target(); return { t: +(performance.now() / 1000).toFixed(1), dist: +cam.position.distanceTo(t).toFixed(2), camY: +cam.position.y.toFixed(2), tgtY: +t.y.toFixed(2), headUp: +c.headUp().toFixed(2), tagOver: Math.round(c.tagOver()), me: m && { vis: m.root.visible, hold: m.holder ? m.holder.visible : null, model: !!m.model, mode: m.mode, x: +m.pos.x.toFixed(1), z: +m.pos.z.toFixed(1), y: +m.root.position.y.toFixed(2) } }; };
  for (let i = 0; i < 3; i++) { log(snap()); await wait(2500); }
  // الاسم بيرفع الكاميرا: المسافة لازم متقلش
  if (c.setHeadUp) { log('headUp test'); for (let i = 0; i < 6; i++) { c.setHeadUp(1.5); await wait(600); log(snap()); } await wait(4000); log('after decay', snap()); }
  if (c.cat) {
    const ct = c.cat(); log('cat', ct ? { x: +ct.x.toFixed(2), z: +ct.z.toFixed(2), owned: ct.owned, mixer: !!ct.mixer } : null);
    if (ct) { const T = c.THREE; ct.root.updateMatrixWorld(true); ct.root.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); }); const b = new T.Box3().setFromObject(ct.root, true), sz = b.getSize(new T.Vector3()); log('cat size', sz.toArray().map(v => +v.toFixed(2)), 'min', b.min.toArray().map(v => +v.toFixed(2)));
      c.useCat('feedcat'); await wait(12000); const c2 = c.cat(); log('after feed', { x: +c2.x.toFixed(2), z: +c2.z.toFixed(2), owned: c2.owned }, 'me', [+c.me().pos.x.toFixed(2), +c.me().pos.z.toFixed(2)]); }
  }
  log('stored errs', localStorage.getItem('beitna_errs'));
  log('captured', errs.slice(0, 25));
  log('DONE');
}
