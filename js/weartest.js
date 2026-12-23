// تجربة أوتوماتيك للبُرنس والفوطة (بتشتغل بس مع ?local&weartest على الجهاز)
export async function run(c) {
  const pre = document.createElement('pre');
  pre.style.cssText = 'position:fixed;left:4px;top:4px;z-index:9999;background:#000c;color:#9f9;font:11px monospace;padding:6px;max-width:80vw;max-height:94vh;overflow:auto;white-space:pre-wrap';
  document.body.appendChild(pre);
  const log = (...a) => { pre.textContent += a.join(' ') + '\n'; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms = 30000, what = '') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { } await wait(150); } log('❌ TIMEOUT', what); return false; };
  const me = () => c.me(), W = c.world.items;
  const f2 = v => (+v).toFixed(3);
  const V3 = () => new (c.THREE.Vector3)();
  const bw = (ch, n) => ch.model.getObjectByName(n).getWorldPosition(V3());
  const vw = (m, k, out) => { out.fromBufferAttribute(m.geometry.attributes.position, k); m.applyBoneTransform(k, out); return out.applyMatrix4(m.matrixWorld); };
  const check = (ch, tag) => {
    const d = c.bathDbg().wear(ch); if (!d || !d.set) { log('❌', tag, 'no wear', JSON.stringify(d)); return; }
    const [shell, skirt] = d.set.objs, rows = skirt.geometry.userData.rows, NS = 36, NR = rows.length;
    ch.model.updateMatrixWorld(true);
    const ring = r => { const pts = []; for (let s = 0; s < NS; s++) pts.push(vw(skirt, r * (NS + 1) + s, V3())); return pts; };
    const hem = ring(NR - 1), top = ring(0);
    const avgY = p => p.reduce((a, v) => a + v.y, 0) / p.length;
    const cen = hem.reduce((a, v) => a.add(v), V3()).multiplyScalar(1 / hem.length);
    const kL = bw(ch, 'Bip01_L_Calf'), kR = bw(ch, 'Bip01_R_Calf'), waist = bw(ch, 'Bip01_Spine1'), pel = bw(ch, 'Bip01_Pelvis'), neck = bw(ch, 'Bip01_Neck');
    // كل ركبة جوّه دايرة الجيبة؟ (في المستوى الأفقي)
    const inside = k => { const dx = k.x - cen.x, dz = k.z - cen.z, a = Math.atan2(dz, dx); let best = 0, bd = 9; hem.forEach(v => { const aa = Math.atan2(v.z - cen.z, v.x - cen.x); const dd = Math.abs(Math.atan2(Math.sin(aa - a), Math.cos(aa - a))); if (dd < bd) { bd = dd; best = Math.hypot(v.x - cen.x, v.z - cen.z); } }); return [Math.hypot(dx, dz), best]; };
    const [dl, rl] = inside(kL), [dr, rr] = inside(kR);
    // بُعد طبقة الجسم عن الجلد
    const body = shell.parent, idx = shell.geometry.index; let sum = 0, n = 0, mn = 9, mx = 0; const a = V3(), b = V3();
    for (let q = 0; q < idx.count; q += 97) { const k = idx.getX(q); vw(shell, k, a); b.fromBufferAttribute(body.geometry.attributes.position, k); body.applyBoneTransform(k, b); b.applyMatrix4(body.matrixWorld); const dd = a.distanceTo(b); sum += dd; n++; mn = Math.min(mn, dd); mx = Math.max(mx, dd); }
    log(`  ${tag} [${d.on}] shell tris ${idx.count / 3} skirt rows ${NR} · top y ${f2(avgY(top))} (waist ${f2(waist.y)}, pelvis ${f2(pel.y)}, neck ${f2(neck.y)}) · hem y ${f2(avgY(hem))} (knees ${f2((kL.y + kR.y) / 2)})`);
    log(`    knees inside hem: L ${f2(dl)}<${f2(rl)} ${dl < rl ? '✓' : '✗'} R ${f2(dr)}<${f2(rr)} ${dr < rr ? '✓' : '✗'} · shell gap avg ${f2(sum / n)} min ${f2(mn)} max ${f2(mx)}`);
    { const rt = V3().subVectors(bw(ch, 'Bip01_R_Thigh'), bw(ch, 'Bip01_L_Thigh')); rt.y = 0; const hipW = rt.length(); rt.normalize(); const fw = V3().set(-rt.z, 0, rt.x);
      const ext = (pts, ax) => { const c0 = pts.reduce((a, v) => a.add(v), V3()).multiplyScalar(1 / pts.length); let mn = 9, mx = -9; pts.forEach(v => { const d = (v.x - c0.x) * ax.x + (v.z - c0.z) * ax.z; mn = Math.min(mn, d); mx = Math.max(mx, d); }); return f2(mx - mn); };
      const mid = ring(Math.floor(NR / 2));
      log(`    widths: hips(joints) ${f2(hipW)} · top ${ext(top, rt)}x${ext(top, fw)} · mid ${ext(mid, rt)}x${ext(mid, fw)} · hem ${ext(hem, rt)}x${ext(hem, fw)} (side x front)`); }
    const U = ch.rbU; log(`    under: top #${U.uTop.value.getHexString()} bottom #${U.uBot.value.getHexString()} feet #${U.uShoe.value.getHexString()} uK ${U.uK.value} pat ${U.uPat.value} · old tube shown ${c.bathDbg().wrapsOld ? c.bathDbg().wrapsOld(ch) : '-'}`);
    return { ok: dl < rl && dr < rr };
  };
  try {
    await until(() => me().model && W.robes, 20000, 'model');
    const lin = me().rbU.uTop.value.getHexString(); log('outfit top before', lin, me().look.outfit);
    c.useItem(W.robes, W.robes.actions.find(a => a.id === 'robe'));
    await until(() => c.bathDbg().wrap(me()), 20000, 'robe on'); await wait(1500);
    log('✓ robe on'); check(me(), 'me standing');
    // مشي: الجيبة لازم تفضل لابسة الرجلين
    c.walkTo(-3.2, 1.6); let okW = 0, nW = 0;
    for (let i = 0; i < 12; i++) { await wait(220); if (me().mode !== 'walk' && i > 3) break; const r = check(me(), 'walk ' + i); if (r) { nW++; okW += r.ok ? 1 : 0; } }
    log('  walking frames with knees inside', okW + '/' + nW);
    await wait(1500);
    c.useItem(W.robes, W.robes.actions.find(a => a.id === 'unrobe')); await until(() => !c.bathDbg().wrap(me()), 20000, 'robe off'); await wait(600);
    log('✓ robe off, top back to', me().rbU.uTop.value.getHexString(), me().rbU.uTop.value.getHexString() === lin ? '✓' : '✗');
    c.useItem(W.robes, W.robes.actions.find(a => a.id === 'towel'));
    await until(() => c.bathDbg().wrap(me()), 20000, 'towel on'); await wait(1500);
    log('✓ towel on'); check(me(), 'me towel');
    // حبيبة وهمية بفوطة وبُرنس
    const pc = new c.Character({ g: 'f', look: { model: 'rb_f_1', outfit: 'out' }, name: 'رارا' });
    c.scene.add(pc.root);
    const pd = { name: 'رارا', g: 'f', on: true, place: 'home', bath: { tw: 't', te: c.now() + 120000 } };
    c.others.set('p', { char: pc, data: pd, seq: -1, tag: c.makeTag('رارا'), fxn: null, wasOn: true });
    await until(() => pc.model, 20000, 'pmodel'); pc.place(-2.6, -1.2); await wait(1500);
    check(pc, 'her towel');
    pd.bath = { tw: 'r', te: c.now() + 120000 }; await wait(800); check(pc, 'her robe');
    pd.bath = null; await wait(600); log('✓ her robe off, wear', JSON.stringify(c.bathDbg().wear(pc)?.on || null), 'top', pc.rbU.uTop.value.getHexString());
    log('DONE ✅');
  } catch (e) { log('❌ ERROR', e && e.stack || e); }
}
