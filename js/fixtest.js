// تجربة أوتوماتيك لتصليحات الحوض والدش (بتشتغل بس مع ?local&fixtest على الجهاز)
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:80vw;max-height:94vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const me = () => c.me(), W = c.world.items, D = () => c.bathDbg(), f2 = v => (+v).toFixed(3);
  const V3 = () => new (c.THREE.Vector3)();
  const bw = n => me().model.getObjectByName(n).getWorldPosition(V3());
  try {
    await until(() => me().model && W.shower && W.bsink, 20000, 'model');
    const top0 = me().rbU.uTop.value.getHexString();
    log('mirror', !!D().mirrorObj(), D().mirrorObj() && D().mirrorObj().userData.mirror ? 'portal ✓' : '✗');
    c.useItem(W.shower, W.shower.actions.find(a => a.id === 'shower'));
    await until(() => me().mode === 'shower', 20000, 'in shower'); await wait(4500);
    log('in shower: wear', JSON.stringify(D().wear(me())?.on), 'top', me().rbU.uTop.value.getHexString(), '(was', top0 + ')', 'frost', f2(D().frost), 'column', D().column(), 'drops', D().drops, 'inBox', D().inBox(me()));
    // اطلع
    const out = document.querySelector('.bathbar button[data-b="out"]');
    log('exit btn', !!out); out && out.click();
    await until(() => me().mode !== 'shower', 15000, 'out'); await wait(2500);
    log('out: bath', JSON.stringify(c.state().bath), 'wear', JSON.stringify(D().wear(me())?.on), 'column', D().column());
    // اغسل سنانك
    c.useItem(W.bsink, W.bsink.actions.find(a => a.id === 'brush'));
    await until(() => me().mode === 'brush', 20000, 'brush'); await wait(1500);
    const sk = W.bsink.obj, lc = sk.worldToLocal(me().root.position.clone());
    const fw = V3().set(Math.sin(me().yaw), 0, Math.cos(me().yaw)), toSink = V3().subVectors(sk.getWorldPosition(V3()), me().root.position).setY(0).normalize();
    log('brush stand: local x', f2(lc.x), 'z', f2(lc.z), '(sink front ~0.21) facing sink dot', f2(fw.dot(toSink)));
    const ob = D().propObj(me()); ob.updateMatrixWorld(true);
    const headP = ob.localToWorld(V3().set(0, .012, .15)), mouth = bw('Bip01_Head').addScaledVector(fw, .1); mouth.y -= .06;
    log('brush prop', !!ob, 'head->mouth', f2(headP.distanceTo(mouth)), 'grip->hand', f2(ob.getWorldPosition(V3()).distanceTo(bw('Bip01_R_Hand'))), 'tap water', D().tap(), 'L hand->rim', f2(bw('Bip01_L_Hand').distanceTo(sk.localToWorld(V3().set(0, .9, .12)))));
    await until(() => me().mode !== 'brush', 15000, 'brush done'); await wait(800);
    log('after brush tap', D().tap());
    // نشّف شعرك (مبلول من الدش)
    const acts = W.bsink.actions.map(a => a.id).join(','); log('sink actions', acts);
    const wk0 = D().wetK(me());
    c.useItem(W.bsink, W.bsink.actions.find(a => a.id === 'dry'));
    await until(() => me().mode === 'dry', 20000, 'dry'); await wait(1500);
    const d = D().propObj(me()); d.updateMatrixWorld(true);
    const z = V3().set(0, 0, 1).applyQuaternion(d.getWorldQuaternion(new (c.THREE.Quaternion)())), nozzle = d.localToWorld(V3().set(0, 0, .15)), head = bw('Bip01_Head');
    const hair = head.clone(); hair.y += .09; const toHead = V3().subVectors(hair, nozzle).normalize();
    log('dryer: grip->hand', f2(d.localToWorld(V3().set(0, -.115, -.02)).distanceTo(bw('Bip01_R_Hand'))), 'nozzle->head', f2(nozzle.distanceTo(head)), 'aim dot', f2(z.dot(toHead)), 'wet', f2(wk0));
    await wait(4000); log('drying… dryP', f2(D().dryP(me())), 'wetK', f2(D().wetK(me())));
    await until(() => me().mode !== 'dry', 15000, 'dry done'); await wait(800);
    log('dried: bath', JSON.stringify(c.state().bath), 'wetK', f2(D().wetK(me())), 'sink actions', W.bsink.actions.map(a => a.id).join(','));
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
