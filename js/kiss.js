// 💋 بوسة بجد (نسخة 198، طلب محمد): واحد بيطلب والتاني بيختار «قرّبي» أو «مش دلوقتي»، ومفيش حاجة بتحصل من غير موافقته.
// بعدها كل واحد بيميل راسه ناحية، والشفايف بتتقابل بالظبط، والإيدين على الوسط والخد والكتف والرقبة، والأقصر بيقف على طراطيف صوابعه.
// سريعة بدوسة، أو طويلة طول ما الاتنين دايسين. وبعدها الجبهة في الجبهة. الحركة كلها محسوبة من سجل واحد في Firebase ('kiss') فبتبان زي بعض عند الاتنين.
// الملف ده بيتشغل من couple.js، يعني في بيت الحبايب بس، وبينكم إنتو الاتنين بس.
import * as THREE from 'three';
import { plantFeet, footSpot } from './body.js?v=236';
import { gather, column, again, ease, place, touchAt, curl } from './touch.js?v=236';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0), clamp = THREE.MathUtils.clamp, DEG = Math.PI / 180;
const S01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
// الوش لقدام ودماغه لفوق في إحداثيات عضمة الراس (زي gaze.js)
const FW = V(.15, .99, 0).normalize(), TOP = V(.99, -.15, 0).normalize(), LF = V().crossVectors(TOP, FW);
const HEADQ = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(LF, TOP, FW)).invert();
const ROLL = 31 * DEG, YAW = 9 * DEG, SIDE = .004;           // ميلة البوسة: المناخير بتعدي من جنب بعض (متقاسة على كل الشخصيات)
const FROLL = 8 * DEG, FYAW = 4 * DEG, FPITCH = 20 * DEG;    // الجبهة في الجبهة
const TC = 1.65, TMIN = .9, OUT = 3.5, BRK = .55, CAP = 120, ASK = 16;
const GAPB = .38;                                             // المسافة بين الجسمين
const OKMODE = new Set(['idle', 'hand', 'wave', 'laugh', 'dance', 'hug', 'slow']);

/* ================= شكل الوش: فين الشفايف والجبهة، ولحد فين يقربوا من غير ما وش يدخل في وش ================= */
const shapes = {}, pairs = {};
function shapeOf(c) {
  const k = c.modelName; if (shapes[k]) return shapes[k];
  const h = c.model.getObjectByName('Bip01_Head'); let m = null; c.model.traverse(o => { if (o.isSkinnedMesh && /_head$/.test(o.material.name || '')) m = o; }); if (!h || !m) return null;
  c.root.updateMatrixWorld(true); m.skeleton.update();
  const inv = new THREE.Matrix4().copy(h.matrixWorld).invert().multiply(m.matrixWorld), s = h.matrixWorld.getMaxScaleOnAxis(), g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = m.skeleton.bones;
  const face = B.map(b => !/Spine|Neck|Clav|Arm|Pelvis/i.test(b.name)), id = n => B.findIndex(b => b.name === 'Bip01_' + n), U = id('MUpperLip'), L = id('MBottomLip');
  const pts = new Float32Array(P.count * 3), ok = new Uint8Array(P.count), v = V(); let u = null, l = null, fh = -9, ck = 0;
  for (let i = 0; i < P.count; i++) {
    m.getVertexPosition(i, v).applyMatrix4(inv).multiplyScalar(s); const x = v.dot(LF), y = v.dot(TOP), z = v.dot(FW); pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = z;
    let w = 0, wu = 0, wl = 0; for (let k = 0; k < 4; k++) { const j = si.getComponent(i, k), q = sw.getComponent(i, k); if (face[j]) w += q; if (j === U) wu += q; if (j === L) wl += q; } ok[i] = w > .6 ? 1 : 0;
    if (Math.abs(x) < .012) { if (wu > .3 && (!u || z > u[1])) u = [y, z]; if (wl > .3 && (!l || z > l[1])) l = [y, z]; if (ok[i] && Math.abs(y - .15) < .012) fh = Math.max(fh, z); }
    if (ok[i] && Math.abs(y - .045) < .02 && z > .035 && z < .075) ck = Math.max(ck, Math.abs(x));
  }
  if (!u || !l) return null;
  const I = g.index.array, tr = []; for (let i = 0; i < I.length; i += 3) if (ok[I[i]] && ok[I[i + 1]] && ok[I[i + 2]]) tr.push(I[i], I[i + 1], I[i + 2]);
  return (shapes[k] = { k, pts, tr, lip: V(0, (u[0] + l[0]) / 2, (u[1] + l[1]) / 2), fh: V(0, .15, fh > 0 ? Math.min(fh, .125) : .115), ck: clamp(ck || .066, .055, .1) });
}
// محيط الوسط باللبس اللي عليه فعلًا (جاكيت، عباية…): نص القطر في 24 اتجاه حوالين عضمة الضهر
// زاوية مفيهاش نقط بتاخد من جيرانها
const fill = r => { for (let k = 0; k < 6; k++) for (let i = 0; i < 24; i++) if (!r[i]) r[i] = Math.max(r[(i + 1) % 24], r[(i + 23) % 24]) * .98; return r; };
const NOARM = n => !/arm|Clav/i.test(n), put = (r, b, d) => { for (const q of [b, (b + 1) % 24, (b + 23) % 24]) r[q] = Math.max(r[q], q === b ? d : d * .97); };
function waistOf(c, g, bn = 'Spine', up = .1, h = .045) {
  const B = c.model.getObjectByName('Bip01_' + bn).getWorldPosition(V()), cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), r = new Float32Array(24), y = B.y + up;
  for (let i = 0; i < g.b.length; i++) { const P = g.p, j = i * 3; if (Math.abs(P[j + 1] - y) > h || !NOARM(g.b[i])) continue; const x = P[j] - B.x, z = P[j + 2] - B.z, d = Math.hypot(x, z); if (d < .34) put(r, Math.round(Math.atan2(x * cs - z * sn, x * sn + z * cs) / Math.PI * 12 + 24) % 24, d); }
  return fill(r);
}
// قدّام الفخد والركبة باللبس (عباية وجلابية واسعة محتاجة وقفة أبعد شوية)
const hemOf = (c, g = gather(c)) => Math.max(...[-.22, -.42].map(u => { const r = waistOf(c, g, 'Spine', u, .06); return (r[0] + r[1] + r[23]) / 3; }));
// الأماكن اللي الإيدين بتلمسها: رقبته وكتافه، ووسطها ووشها
const FWD = c => V(Math.sin(c.yaw), 0, Math.cos(c.yaw));
function skins(c, g) {
  const w = n => c.model.getObjectByName('Bip01_' + n).getWorldPosition(V()), hq = c.model.getObjectByName('Bip01_Head').getWorldQuaternion(Q()), f = FWD(c), o = {};
  o.neck = column(c, g, 'Neck', w('Head').sub(w('Neck')), f, -.05, .17, .21, n => !/Forearm/.test(n));
  o.waist = column(c, g, 'Spine', UP, f, -.16, .3, .34, NOARM);
  o.head = column(c, g, 'Head', TOP.clone().applyQuaternion(hq), FW.clone().applyQuaternion(hq), -.1, .16, .17, NOARM, FW.clone().multiplyScalar(.035).applyQuaternion(hq));
  for (const s of ['L', 'R']) { const x = w(s + '_Forearm').sub(w(s + '_UpperArm')), L = x.length(); o[s] = column(c, g, s + '_UpperArm', x, UP, -.3 * L, .6 * L, .155, n => n === s + '_UpperArm' || n === s + '_Clavicle' || n === 'Spine2'); o[s].L = L; }
  return o;
}
const G = .003, N = 70;
// خريطة ارتفاع الوش من قدام وهو مايل: أبرز نقطة عند كل 3 مم
function field(m, an, r, y, p, mir) {
  const f = new Float32Array(N * N).fill(-9), cr = Math.cos(r), sr = Math.sin(r), cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), n = m.pts.length, q = new Float32Array(n), H = N / 2;
  for (let i = 0; i < n; i += 3) { const x0 = m.pts[i] - an.x, y0 = m.pts[i + 1] - an.y, z0 = m.pts[i + 2] - an.z, y1 = y0 * cp - z0 * sp, z1 = y0 * sp + z0 * cp, x2 = x0 * cy + z1 * sy, z2 = -x0 * sy + z1 * cy, x3 = x2 * cr - y1 * sr; q[i] = (mir ? -x3 : x3) / G + H; q[i + 1] = (x2 * sr + y1 * cr) / G + H; q[i + 2] = z2; }
  for (let t = 0; t < m.tr.length; t += 3) {
    const a = m.tr[t] * 3, b = m.tr[t + 1] * 3, c = m.tr[t + 2] * 3, ax = q[a], ay = q[a + 1], bx = q[b] - ax, by = q[b + 1] - ay, cx = q[c] - ax, cy1 = q[c + 1] - ay, d = bx * cy1 - cx * by; if (Math.abs(d) < 1e-7) continue;
    const x0 = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx))), x1 = Math.min(N - 1, Math.floor(ax + Math.max(0, bx, cx))), y0 = Math.max(0, Math.ceil(ay + Math.min(0, by, cy1))), y1 = Math.min(N - 1, Math.floor(ay + Math.max(0, by, cy1)));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const X = i - ax, Y = j - ay, w1 = (X * cy1 - cx * Y) / d, w2 = (bx * Y - X * by) / d; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const z = q[a + 2] + w1 * (q[b + 2] - q[a + 2]) + w2 * (q[c + 2] - q[a + 2]), k = j * N + i; if (z > f[k]) f[k] = z; }
  }
  return f;
}
const mix = (a, b, k) => a + (b - a) * k;
const anchorAt = (m, k, out) => out.lerpVectors(m.lip, m.fh, k).setX(SIDE * (1 - k));
// المسافة المطلوبة بين النقطتين في خمس محطات من البوسة (0) للجبهة (1)
function* measure(a, b) {
  const key = a.k + b.k; if (pairs[key]) return; const out = [];
  for (let i = 0; i <= 4; i++) {
    const k = i / 4, r = mix(ROLL, FROLL, k), y = mix(YAW, FYAW, k), p = mix(0, FPITCH, k), f = field(a, anchorAt(a, k, V()), r, y, p, false), g = field(b, anchorAt(b, k, V()), r, y, p, true); let lip = -9, non = -9;
    for (let j = 0; j < N * N; j++) { if (f[j] < -5 || g[j] < -5) continue; const s = f[j] + g[j], dx = (j % N - N / 2) * G, dy = ((j / N | 0) - N / 2) * G; if (dx * dx + dy * dy < .0002) { if (s > lip) lip = s; } else if (s > non) non = s; }
    out.push(i ? Math.max(lip, non) + (i === 4 ? -.002 : .004) : Math.max(lip + .0015, non - .003)); yield;   // الشفايف بتتقدم 2.5 مم من كل ناحية (face.js)
  }
  pairs[key] = out;
}
const gapAt = (key, k) => { const g = pairs[key]; if (!g) return .02; const x = clamp(k, 0, 1) * 4, i = Math.min(3, x | 0); return mix(g[i], g[i + 1], x - i); };

export function initKiss(ctx) {
  const { net, toast, sfx, esc } = ctx;
  const now = () => (window.__ktime ? window.__ktime() : net.now()), uid = () => net.uid || 'me', me = () => ctx.me(), vf = (g, m, f) => g === 'f' ? f : m;
  const partner = () => ctx.partnerHere();
  let R = null, S = null, prep = null, noT = 0, asked = 0, txT = 0, bar = null, barSig = '', ui = null, bye = false, holding = false, done = '';
  net.on('kiss', v => { R = v && v.id ? v : null; if (v && !v.id) net.set('kiss', null); });
  const live = r => r && now() - r.t < 20 * 60e3;
  const clear = id => net.tx('kiss', cur => cur && cur.id === id ? null : undefined);

  /* ================= الطلب ================= */
  // بيرجّع false لو مفيش حد نبوسه هنا (زرار الحركات ساعتها بيطيّر إيموجي زي الأول)
  function ask(again = 0) {
    const p = partner(), m = me(); if (!p || !p.data?.on || ctx.place() !== 'home' || !p.char.root.visible) return false;
    const pc = p.char, g = p.data.g, nm = p.data.name;
    if ((m.model && !m.rb) || (pc.model && !pc.rb)) return false;   // الشخصيات القديمة المرسومة: بوسة في الهوا زي الأول
    if (S) return true;
    if (live(R) && R.st === 'ask' && R.b === uid()) { accept(); return true; }
    if (live(R) && R.st === 'ask' && R.a === uid() && now() - R.t < ASK * 1000) return true;
    if (ctx.cold && ctx.cold()) return true;
    if (now() < noT) { toast(vf(g, 'سيبه شوية وبعدين اطلب تاني 🙂', 'سيبها شوية وبعدين اطلب تاني 🙂')); return true; }
    if (!pc.rb || !m.rb) return false;
    if (ctx.carry()) {   // وهو شايلها: من غير مشي، هما لازقين في بعض أصلًا
      if (!ctx.carry().hold) { toast('استنى لحظة 🙂'); return true; } send(p); return true;
    }
    if (pc.pose || !(OKMODE.has(pc.mode) || pc.mode === 'walk') || p.data.hold || pc.carry) { toast(`${nm} ${vf(g, 'مش فاضي', 'مش فاضية')} دلوقتي 😅`); return true; }
    if (m.carry || ctx.state().hold) { toast('إيدك مشغولة، سيب اللي معاك الأول ✋'); return true; }
    ctx.letGo && ctx.letGo(false);
    const dx = m.pos.x - pc.pos.x, dz = m.pos.z - pc.pos.z, L = Math.hypot(dx, dz) || 1, grid = ctx.grid(); let to = null;
    if (L < .9 && L > .5 && !m.pose) to = [m.pos.x, m.pos.z];
    else for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const c = Math.cos(a), s = Math.sin(a), x = pc.pos.x + (dx * c - dz * s) / L * .64, z = pc.pos.z + (dx * s + dz * c) / L * .64; if (grid.freeAt(x, z)) { to = [x, z]; break; } }
    if (!to) { toast('المكان ضيق هنا، قفوا في حتة أوسع 🙂'); return true; }
    const go = () => {
      const q = partner(); if (!q) return; m.mode = 'idle'; m.face(q.char.pos.x, q.char.pos.z);
      if (Math.hypot(m.pos.x - q.char.pos.x, m.pos.z - q.char.pos.z) > 1.3) { again < 2 ? ask(again + 1) : toast('قرّب من حبيبك الأول 🚶'); return; }   // اتحرك وأنا رايحله
      ctx.publish({ act: null, obj: null, face: [q.char.pos.x, q.char.pos.z] });
      send(q);
    };
    if (Math.hypot(to[0] - m.pos.x, to[1] - m.pos.z) < .12 && !m.pose) { ctx.cancelTimed(); m.path = []; go(); } else ctx.walkTo(to[0], to[1], go);
    return true;
  }
  function send(q) {
    const id = Math.random().toString(36).slice(2, 9); asked = performance.now();
    net.tx('kiss', cur => live(cur) && cur.id && cur.st !== 'no' && !(cur.st === 'ask' && now() - cur.t > ASK * 1000) && !cur.e ? undefined : { id, a: uid(), b: q.uid, st: 'ask', t: now(), n: ctx.myName(), g: ctx.myG() });
    if (!bye) { bye = true; net.bye('kiss'); }   // لو حد فيكم النت قطع عنده البوسة بتخلص لوحدها عند التاني
  }
  function refuse() { const r = R; if (!r || r.st !== 'ask') return; sfx('click'); net.tx('kiss', cur => cur && cur.id === r.id && cur.st === 'ask' ? { ...cur, st: 'no', t: now() } : undefined); }
  function accept() {
    const r = R, p = partner(), m = me(); if (!r || r.st !== 'ask' || r.b !== uid()) return;
    if (!p || p.uid !== r.a) return clear(r.id);
    if (m.carry || ctx.state().hold) return toast('إيدك مشغولة، سيب اللي معاك الأول ✋');
    const lf = ctx.carry(); if (lf) {
      if (!lf.hold || !lf.pair()) return toast('استنى لحظة 🙂'); const [a, b] = lf.pair(), A = wp(a, 'Head'), B2 = wp(b, 'Head'), yaw = Math.atan2(B2.x - A.x, B2.z - A.z), s = -lf.hs; sfx('pop');
      if (!bye) { bye = true; net.bye('kiss'); }
      net.tx('kiss', cur => cur && cur.id === r.id && cur.st === 'ask' ? { id: r.id, a: r.a, b: r.b, st: 'on', c: 1, t: now(), t0: Math.round(now() + 300), x: +((A.x + B2.x) / 2).toFixed(3), z: +((A.z + B2.z) / 2).toFixed(3), yaw: +yaw.toFixed(3), s, el: roomy((A.x + B2.x) / 2, (A.z + B2.z) / 2, yaw, s) >= 8 ? 0 : 1, d: 0 } : undefined); return;
    }
    if (!OKMODE.has(m.mode) || m.pose) return toast('قوم الأول 🙂');
    const pc = p.char, ax = m.pos.x - pc.pos.x, az = m.pos.z - pc.pos.z, L = Math.hypot(ax, az); if (L > 1.4 || L < .05) return toast('قرّبوا من بعض الأول 🚶');
    sfx('pop'); ctx.letGo && ctx.letGo(false);
    const yaw = Math.atan2(ax, az), cx = (m.pos.x + pc.pos.x) / 2, cz = (m.pos.z + pc.pos.z) / 2, v = sideOf(cx, cz, yaw);
    if (!bye) { bye = true; net.bye('kiss'); }
    net.tx('kiss', cur => cur && cur.id === r.id && cur.st === 'ask' ? { id: r.id, a: r.a, b: r.b, st: 'on', t: now(), t0: Math.round(now() + 300), x: +cx.toFixed(3), z: +cz.toFixed(3), yaw: +yaw.toFixed(3), s: v.s, el: v.el, d: +(Math.min(.46, Math.max(GAPB, hemOf(m) + hemOf(pc) - .02))).toFixed(3) } : undefined);
  }
  // الناحية الفاضية اللي الكاميرا تقف فيها (واليد اللي على الخد بتبقى الناحية التانية)
  function roomy(x, z, yaw, s) { const g = ctx.grid(), lx = Math.cos(yaw), lz = -Math.sin(yaw); let n = 0; for (let d = .5; d <= 1.85; d += .15) { if (!g.freeAt(x - lx * s * d, z - lz * s * d)) break; n++; } return n; }
  function sideOf(x, z, yaw) {
    const lx = Math.cos(yaw), lz = -Math.sin(yaw), a = roomy(x, z, yaw, 1), b = roomy(x, z, yaw, -1), c = ctx.camera.position, near = (c.x - x) * -lx + (c.z - z) * -lz >= 0 ? 1 : -1;
    const s = Math.abs(a - b) < 2 ? near : a > b ? 1 : -1; return { s, el: (s === 1 ? a : b) >= 8 ? 0 : 1 };
  }

  /* ================= الأدوات ================= */
  const bone = (c, n) => { if (c._kzM !== c.model) { c._kzM = c.model; c._kz = {}; } const k = c._kz; return k[n] !== undefined ? k[n] : (k[n] = c.model.getObjectByName('Bip01_' + n) || null); };
  const wp = (c, n, out = V()) => bone(c, n).getWorldPosition(out);
  const _q = Q(), _q2 = Q(), _q3 = Q(), _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _e = new THREE.Euler();
  function setWorldQ(b, q, k) { b.parent.getWorldQuaternion(_q3).invert().multiply(q); k < 1 ? b.quaternion.slerp(_q3, k) : b.quaternion.copy(_q3); b.updateMatrixWorld(true); }
  // لفّة الراس في الدنيا: f الاتجاه، والباقي ميل وجنب وذقن
  function headQ(f, r, y, p, out) { _z.copy(f).normalize(); _x.crossVectors(UP, _z).normalize(); _y.crossVectors(_z, _x); out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); return out.multiply(_q2.setFromEuler(_e.set(p, y, r, 'ZYX'))).multiply(HEADQ); }
  // نقطة على الوش (بالمتر) في الدنيا
  const onFace = (c, a, out) => { const h = bone(c, 'Head'); h.getWorldQuaternion(_q); return out.copy(LF).multiplyScalar(a.x).addScaledVector(TOP, a.y).addScaledVector(FW, a.z).applyQuaternion(_q).add(h.getWorldPosition(_x)); };
  const shift = (c, d) => { const B = c.body, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); B.position.x += d.x * cs - d.z * sn; B.position.z += d.x * sn + d.z * cs; B.position.y += d.y; c.root.updateMatrixWorld(true); };
  const ARM = ['UpperArm', 'Forearm', 'Hand'];
  const armQ = (c, s) => ARM.map(n => bone(c, `${s}_${n}`).quaternion.clone()), armBack = (c, s, q, k) => { ARM.forEach((n, i) => bone(c, `${s}_${n}`).quaternion.slerp(q[i], k)); bone(c, `${s}_UpperArm`).updateMatrixWorld(true); };

  /* ================= الجلسة ================= */
  const charOf = u => u === uid() ? me() : ctx.charOf(u);
  function begin(r) {
    const a = charOf(r.a), b = charOf(r.b); if (!a || !b || !a.rb || !b.rb || !a.model || !b.model) return;
    const sa = shapeOf(a), sb = shapeOf(b); if (!sa || !sb) return clear(r.id);
    if (r.c && !ctx.carry()) return; S = { id: r.id, r, e: 0, brk: 0, st: performance.now(), al: 0, beat: 0, P: [] };
    if (r.c) for (const [c, k, sh] of [[a, -1, sa], [b, 1, sb]]) { c.root.updateMatrixWorld(true); S.P.push({ c, k, sh, sk: skins(c, gather(c)) }); } else
    for (const [c, k] of [[a, -1], [b, 1]]) {
      c.path = []; c.onArrive = null; c.root.updateMatrixWorld(true);
      const vs = gather(c), q = { c, k, sk: skins(c, vs), sh: k < 0 ? sa : sb, from: { L: wp(c, 'L_Foot'), R: wp(c, 'R_Foot') } }, p0 = c.root.position.clone(); if (c.nud) { p0.x += c.nud.x; p0.z += c.nud.z; c.nud.x = c.nud.z = c.nud.v = 0; }
      const h = V(); onFace(c, q.sh.lip, h); q.y = h.y - c.root.position.y; const y0 = c.yaw;
      c.clearPose(); c._ease = null; c.act('kiss'); c.root.position.x = r.x + Math.sin(r.yaw) * k * r.d / 2; c.root.position.z = r.z + Math.cos(r.yaw) * k * r.d / 2; c.yaw = c.targetYaw = k < 0 ? r.yaw : r.yaw + Math.PI; c.root.rotation.y = c.yaw; c.easeFrom && c.easeFrom(p0, y0, .8);
      c.tag && c.tag.emo && (c.tag.emo.textContent = ''); c._ap = null;
      const g = ctx.grid(); q.bk = 0; for (const v of [.3, .26]) if (v > r.d / 2 && g.freeAt(r.x + Math.sin(r.yaw) * k * v, r.z + Math.cos(r.yaw) * k * v)) { q.bk = v - r.d / 2; break; }   // آخر البوسة كل واحد بيرجع نص خطوة
      S.P.push(q);
    }
    const [A, B] = S.P, mA = A.c.g !== B.c.g ? A.c.g === 'm' : true; S.T = mA ? A : B; S.S = mA ? B : A;   // T إيده على الوسط والخد، و S إيديها على الكتف والرقبة
    S.key = sa.k + sb.k; for (const _ of measure(sa, sb)); holding = false;
    if (r.c) { const lf = ctx.carry(); S.T = lf.pair()?.[0] === S.P[0].c ? S.P[0] : S.P[1]; S.S = S.T === S.P[0] ? S.P[1] : S.P[0]; lf.stop(); openUI(); }
    else if ([r.a, r.b].includes(uid())) { ctx.cancelTimed(); ctx.publish({ act: 'kiss', obj: null, face: null, hand: null }); openUI(); }
    for (const q of S.P) q.tag = q.c.root.userData.hideTag;
  }
  function finish(ok) {
    const s = S; if (!s) return; for (const m of s.oc || []) m.visible = true; S = null; closeUI();
    for (const q of s.P) { q.c._fxe = null; q.c.root.userData.hideTag = q.tag; if (q.c.faceMesh) q.c.faceMesh.scale.setScalar(q.fs || q.c.faceMesh.scale.x); }
    const m = me(); if (m.mode === 'kiss') ctx.goIdle(); const p = partner(); if (p && p.char.mode === 'kiss' && p.data.act !== 'kiss') p.char.mode = 'idle';
    done = s.id; if (s.r.a === uid()) clear(s.id); else setTimeout(() => R && R.id === s.id && clear(s.id), 1500);
    if (ok && p) {
      ctx.kissed && ctx.kissed(p.data.name); if (s.r.a === uid()) { ctx.reward({ love: 2, xp: 8 }); ctx.mem && ctx.mem('kiss1', `أول بوسة بجد بين ${ctx.myName()} و${p.data.name} 💋`); }
    }
  }
  const end = brk => { const r = S && S.r; if (!r || S.e || performance.now() - txT < 350) return; txT = performance.now(); const t = Math.round(now()); net.tx('kiss', cur => cur && cur.id === r.id && !cur.e ? { ...cur, e: t, ...(brk ? { brk: 1 } : {}) } : undefined); };

  // أول الفريم، قبل ما الشخصيات تتحرك (عشان أول لقطة متنطّش)
  function pre() { if (!S && R && R.st === 'on' && R.id !== done && !R.e && ctx.place() === 'home' && now() >= R.t0 && now() - R.t0 < 8000) begin(R); }
  function tick(dt) {
    const m = me(); if (!m) return;
    if (prep) { const n = prep.next(); if (n.done) prep = null; }
    askTick(m);
    if (!S) { if (R && R.st === 'on' && R.id !== done && now() - R.t0 > 8000 && [R.a, R.b].includes(uid())) clear(R.id); return; }
    const r = S.r = R && R.id === S.id ? R : S.r, p = partner(), t = (now() - r.t0) / 1000;
    if (!S.e) {
      if (!R || R.id !== S.id) { S.e = now(); S.brk = 1; }                                         // السجل اتمسح: حد فيكم النت قطع عنده
      else if (r.e) { S.e = Math.max(r.e, now() - 60); S.brk = r.brk; if (!r.brk) { S.snd = 1; } }
      else {
        const h = r.h || {}, both = h[r.a] && h[r.b], any = h[r.a] || h[r.b], tm = TC + TMIN;
        const left = !p || !p.data.on || !p.char.root.visible || ctx.place() !== 'home' || (r.c ? !ctx.carry() || !ctx.carry().hold : m.mode !== 'kiss' || (t > 1.6 && p.data.act !== 'kiss'));
        if (left) { if ((S.al += dt) > (!r.c && m.mode !== 'kiss' ? 0 : .5)) end(1); if (!p) { S.e = now(); S.brk = 1; } }
        else { S.al = 0; if ((t > tm && !both && (t > tm + 1.2 || !any)) || t > CAP) end(0); }
      }
    }
    const gone = (r.c ? !ctx.carry() : m.mode !== 'kiss') || !p, s = S.e ? (now() - S.e) / 1000 : -1;
    if (s > (S.brk ? BRK : OUT) || (gone && S.e)) return finish(!S.brk && !gone);
    if (S.snd && s > .12) { S.snd = 0; sfx('kiss', { vol: .5 }); }
    if (t > TC && s < 2.6 && (S.beat -= dt) <= 0) { S.beat = s > .8 ? 1.02 : .84; sfx('heart', { vol: .34 }); }
    if (r.c) { S.cv = [t, s, dt]; faces(t, s, S.cw || 0); } else pose(t, s, dt); uiTick(t, s, p);
  }

  /* ================= الوقفة نفسها ================= */
  const _a = V(), _h = V(), _L = V(), _l = V();
  function pose(t, s, dt) {
    const r = S.r, brk = S.brk && s >= 0 ? S01(s / BRK) : 0, k = s < 0 || S.brk ? 0 : S01((s - .12) / .95), out = s < 0 || S.brk ? 0 : S01((s - 2.55) / .9);
    const w = S01((t - .35) / 1) * (1 - brk) * (1 - out), wa = clamp(Math.min((t - .15) / 1.4, 1 - (s - 2.25) / 1.2, S.brk && s >= 0 ? 1 - s / BRK : 1), 0, 1), far = .1 * (1 - S01((t - .85) / (TC - .85))) + .1 * brk + .07 * out + (k > 0 && k < 1 ? .012 * Math.sin(Math.PI * k) : 0);
    const back = s < 0 ? 0 : S.brk ? s / BRK : (s - 2.45) / 1;
    for (const q of S.P) { const v = r.d / 2 + q.bk * S01(back); q.c.root.position.x = r.x + Math.sin(r.yaw) * q.k * v; q.c.root.position.z = r.z + Math.cos(r.yaw) * q.k * v; q.c.root.updateMatrixWorld(true); }
    const T = S.T, F = S.S, axis = V(F.c.root.position.x - T.c.root.position.x, 0, F.c.root.position.z - T.c.root.position.z).normalize(), base = T.c.root.position.y, sg = r.s;
    const hi = T.y >= F.y ? T : F, lo = hi === T ? F : T, d = hi.y - lo.y, touch = t > TC && s < 0 ? S01((t - TC) / .5) : 0, sw = Math.sin(t * .9) * touch, tilt = (clamp(d * 1.15, 0, .15) + .02 * Math.sin(t * .67 + 1) * touch) * (hi === T ? 1 : -1);
    const a = _a.copy(axis).multiplyScalar(Math.cos(tilt)).addScaledVector(UP, -Math.sin(tilt)), yk = Math.min(hi.y - .014, lo.y + .06), yf = (hi.y + lo.y) / 2 + .088;
    const g = gapAt(S.key, k) + far + touch * .0012 * Math.sin(t * 2.3), C = V(r.x, base + mix(yk, yf, k), r.z).addScaledVector(axis, .003 * sw);
    const roll = mix(ROLL, FROLL, k), yw = mix(YAW, FYAW, k), pt = mix(0, FPITCH, k), sway = .035 * sw;
    for (const q of [T, F]) {
      const c = q.c, me1 = q === T ? 1 : -1, f = V().copy(a).multiplyScalar(me1), an = anchorAt(q.sh, k, _h); an.x *= sg;
      // القدمين: خطوة صغيرة لحد مكانه الجديد
      const ft = {}, rp = c.root.position, rx = rp.x, rz = rp.z, at = v => { rp.x = r.x + Math.sin(r.yaw) * q.k * v; rp.z = r.z + Math.cos(r.yaw) * q.k * v; }, off = q === T ? -.02 : -.026;
      for (const [side, t0] of [['L', me1 > 0 ? .02 : .1], ['R', me1 > 0 ? .3 : .38]]) {
        const u = S01((t - t0) / .42), u2 = q.bk ? S01((back - (side === 'L' ? 0 : .46)) / .5) : 0; at(r.d / 2); ft[side] = V().copy(q.from[side]).lerp(footSpot(c, side, V()).addScaledVector(f, off), u);
        if (u2 > 0) { at(r.d / 2 + q.bk); ft[side].lerp(footSpot(c, side, V()), u2); } ft[side].y = (Math.sin(u * Math.PI) + Math.sin(u2 * Math.PI)) * .045;
      }
      rp.x = rx; rp.z = rz;
      c.root.updateMatrixWorld(true);
      const goal = V().copy(C).addScaledVector(f, -g / 2); onFace(c, an, _L);
      // الميل من الضهر، والرقبة بتاخد شوية، والراس على الزاوية بالظبط
      const need = clamp(V().subVectors(goal, _L).dot(V().copy(axis).multiplyScalar(me1)), -.03, .2), al = Math.atan2(need, .62) * w, dir = V().copy(axis).multiplyScalar(me1);
      c.lean('Bip01_Spine', dir, al * .4); c.lean('Bip01_Spine1', dir, al * .35); c.lean('Bip01_Spine2', dir, al * .25);
      const hq = headQ(f, (roll * sg) + sway * me1, yw * sg, pt, Q()), H = bone(c, 'Head'); H.getWorldQuaternion(_q);
      const nk = H.parent; nk.getWorldQuaternion(_q2); const dq = Q().copy(hq).multiply(_q.invert()), nq = Q().slerp(dq, .32).multiply(_q2); setWorldQ(nk, nq, w); setWorldQ(H, hq, w); c._hdT = c.t;
      onFace(c, an, _l); shift(c, goal.sub(_l).multiplyScalar(w));
      plantFeet(c, ft, base);
    }
    hands(T, F, axis, sg, wa, k, dt);
    faces(t, s, w);
  }
  function faces(t, s, w) {
    const T = S.T, F = S.S, brk = S.brk && s >= 0;
    // الوش: العين بتقفل قبل اللمسة وبتفتح على مهلها، وبعدها ابتسامة وخدود محمرّة
    for (const q of [T, F]) {
      const shut = t > TC - .45 && (s < 0 || s < (q === F ? 1.5 : 1.15)) && !S.brk, on = t > TC - .3 && s < .18 && !brk;
      q.c._fxe = { shut: shut ? 1 : 0, lid: s > .9 ? .22 : 0, kiss: on ? .82 + .18 * Math.sin(t * 2.6 + q.k) : 0, jaw: on ? .012 + .012 * Math.sin(t * 1.9 + q.k * 2) : 0, smile: s > .45 && !S.brk ? .75 : on ? 0 : .2, sad: 0, mad: 0, hot: t > TC && !S.brk ? (q === F ? .85 : .5) : 0 };
      const fm = q.c.faceMesh; if (fm) { q.fs ??= fm.scale.x; fm.scale.setScalar(Math.max(1e-4, q.fs * (1 - w))); }   // صورة الوش بتتخبى وقت البوسة عشان متدخلش في الوش التاني
    }
  }
  /* ================= وهي متشالة ================= */
  // liftPose بينادي الدالة دي قبل ما يحط الدراعات: هي بتقوم بضهرها ناحيته وهو بيوطّي عليها، والشفايف بتتقابل بنفس حساب الوقفة
  const held = () => S && S.r.c && S.cv ? carried : null;
  // بنلف عضمة لحد ما النقطة L تروح ناحية G (بالظبط كأن الجسم بيميل)، f نصيبها
  function toward(c, n, L, G, f, max) { const b = bone(c, n), o = wp(c, n), u = V().subVectors(L, o), v = V().subVectors(G, o); if (u.lengthSq() < 1e-5) return; const q = Q().setFromUnitVectors(u.normalize(), v.normalize()), an = 2 * Math.acos(Math.min(1, Math.abs(q.w))), k = Math.min(f, max / Math.max(an, 1e-4)); q.slerp(_q3.identity(), 1 - k); b.parent.getWorldQuaternion(_q2); b.quaternion.premultiply(_q.copy(_q2).invert().multiply(q).multiply(_q2)); b.updateMatrixWorld(true); }
  function carried(a, b, h, Fw) {
    const [t, s, dt] = S.cv, T = S.T, F = S.S, sg = S.r.s; if (T.c !== a || F.c !== b) return;
    const brk = S.brk && s >= 0 ? S01(s / BRK) : 0, k = s < 0 || S.brk ? 0 : S01((s - .12) / .95), out = s < 0 || S.brk ? 0 : S01((s - 2.35) / 1.1), w = S01((t - .3) / 1.1) * (1 - brk) * (1 - out);
    const far = .08 * (1 - S01((t - .85) / (TC - .85))) + .08 * brk + .05 * out + (k > 0 && k < 1 ? .012 * Math.sin(Math.PI * k) : 0), touch = t > TC && s < 0 ? S01((t - TC) / .5) : 0, sw = Math.sin(t * .9) * touch;
    S.cw = w; const roll = mix(ROLL, FROLL, k) * sg, yw = mix(YAW, FYAW, k) * sg, pt = mix(0, FPITCH, k), g = gapAt(S.key, k) + far + touch * .0012 * Math.sin(t * 2.3), aT = anchorAt(T.sh, k, V()), aF = anchorAt(F.sh, k, V()); aT.x *= sg; aF.x *= sg;
    if (w > .003) {
      const LT = V(), LS = V(), D = V(), G = V(), H0 = [wp(a, 'Head'), wp(b, 'Head')];
      // اتجاه من وشه لوشها، على الأرض وميل بسيط لو راس أعلى من راس
      D.subVectors(H0[1], H0[0]).setY(0).normalize().addScaledVector(Fw, KC.f).addScaledVector(h, KC.h).normalize();
      const heads = i => { for (const [c, me1] of [[a, 1], [b, -1]]) { if (i !== undefined && i !== me1) continue; const f = V().copy(D).multiplyScalar(me1).normalize(); f.y -= KC.t * me1; f.normalize(); const hq = headQ(f, roll + .03 * sw * me1, yw, pt, Q()), hd = bone(c, 'Head'), nk = hd.parent; hd.getWorldQuaternion(_q); nk.getWorldQuaternion(_q2); const nq = Q().slerp(Q().copy(hq).multiply(_q.invert()), .4).multiply(_q2); setWorldQ(nk, nq, w); setWorldQ(hd, hq, w); c._hdT = c.t; } };
      heads(); onFace(a, aT, LT); onFace(b, aF, LS); const T0 = LT.clone(), F0 = LS.clone();
      // هو بيوطّي وياخد جزء من المسافة، وهي بتقوم بالباقي
      const M = LT.clone().lerp(LS, KC.m).addScaledVector(D, -g * .5), n = [['Spine1', .5], ['Spine2', .7]];
      for (let i = 0; i < 3; i++) { for (const [bn, f] of n) { onFace(a, aT, LT); G.copy(T0).lerp(M, w); toward(a, bn, LT, G, f, KC.a * w); } heads(1); }
      onFace(a, aT, LT); const goal = LT.clone().addScaledVector(D, g); goal.y -= 0;
      for (let i = 0; i < 4; i++) { for (const [bn, f] of n) { onFace(b, aF, LS); G.copy(F0).lerp(goal, w); toward(b, bn, LS, G, f, KC.b * w); } heads(-1); }
      onFace(b, aF, LS); const rs = goal.sub(LS).multiplyScalar(w); S.res = rs.length(); shift(b, rs);
      onFace(b, aF, LS); (S.cen ||= V()).lerpVectors(LT, LS, .5);
    }
  }
  carried.w = () => (S && S.cw) || 0;
  const KC = { f: .1, h: .1, t: 0, m: .45, a: .35, b: .5 };

  // T: إيد على الوسط (ناحية الكاميرا) وإيد على الخد. S: إيد ورا الرقبة وإيد على الكتف من برّه. الكف على الوش نفسه والصوابع بتلفّ معاه (touch.js)
  // off: بُعد الكف، والباقي اتجاهات (ax ناحيتها، out بعيد عن الكاميرا، فوق)
  const H = { off: .009, nk: [-1, -.55, .05], nf: [-.1, .95, .1], nv: [-.4, 0, .2, 4.5], cp: [1.4, -.5, .1, .1], wq: .55, wu: .1, wv: [-.4, -.7, -.4, -.7], wv5: [-.9, -.7, -.2, -.75], s5: [.05, -.6, 1, -.8, .1, .15, .3, -.6, -1, .1, -.2, .2], su: .1, au: .12, ap: .5 };
  function hands(T, F, axis, sg, wa, k, dt) {
    if (wa < .005) return; const W = S01(wa / .88), late = S01((wa - .14) / .86); const t = T.c, f = F.c, cam = sg > 0 ? 'R' : 'L', oth = sg > 0 ? 'L' : 'R', camF = oth, othF = cam;
    const out = V(Math.cos(t.yaw), 0, -Math.sin(t.yaw)).multiplyScalar(sg), ax = axis, vv = (x, o, u) => V().copy(ax).multiplyScalar(x).addScaledVector(out, o).add(V(0, u, 0));   // out: الناحية البعيدة عن الكاميرا
    // n: برّه من الجسم. الإيد بتوصل من طريق مفتوح (via) مش من جوه الجسم
    const go = (c, s, sk, u, d, fingers, pole, via, w = W, alt) => {
      if (w < .005) return; const Fr = place(sk), { p: P, n } = touchAt(Fr, u, d);
      if (alt && w < 1) { const q = S01((1 - w) * H.nv[3]); fingers.normalize().lerp(alt[0], q); n.lerp(alt[1], q).normalize(); }   // وهي داخلة: الصوابع لورا والكف ناحية رقبته، وبعدين تلفّ وراها
      const fg = fingers.addScaledVector(n, -fingers.dot(n)).normalize(), pm = V().copy(n).negate(); P.addScaledVector(n, H.off + .035 * (1 - w));
      if (w < 1) { const p0 = V(), q = armQ(c, s); if (c.palm(s, p0)) { const m = V().copy(P).add(via), z = 1 - w; P.multiplyScalar(w * w).addScaledVector(m, 2 * z * w).addScaledVector(p0, z * z); } c.grab(s, P, fg, pm, pole.normalize(), .16 * w); const h2 = bone(c, `${s}_Hand`); h2.quaternion.slerp(q[2], (1 - w) * (1 - w)); if (w < .15) armBack(c, s, q, 1 - w / .15); else h2.updateMatrixWorld(true); }
      else c.grab(s, P, fg, pm, pole.normalize(), .16);
      curl(c, s, Fr, S01((w - .55) / .45), dt);
    };
    // الأجسام في وضعها دلوقتي: بنقيسها تاني مرتين (كل واحد في لقطة) عشان الكف يقعد على شكلها الجديد
    const n0 = S.ms || 0; if (n0 < 4 && wa > [.5, .5, .97, .97][n0] && k < .01) { const q = n0 % 2 ? F : T, g = gather(q.c); for (const x of q === T ? ['neck', 'L', 'R'] : ['waist', 'head']) again(q.sk[x], g); S.ms = n0 + 1; }
    for (const q of [T, F]) for (const x in q.sk) ease(q.sk[x], dt);
    // 1) إيده على وسطها
    // لو ضهرها أبعد من دراعه (وهما لسه بيقربوا) الكف بيبقى على جنبها، مش واقف في نص السكة جواها
    { const wv = f.modelName === 'rb_f_5' ? H.wv5 : H.wv, sh = wp(t, `${cam}_UpperArm`), R = sh.distanceTo(wp(t, `${cam}_Forearm`)) + wp(t, `${cam}_Forearm`).distanceTo(wp(t, `${cam}_Hand`)), Fr = place(F.sk.waist); let q = H.wq; for (let i = 0; i < 4; i++) { const m = touchAt(Fr, H.wu, vv(q, -.85, 0)), e = m.p.addScaledVector(m.n, .045).distanceTo(sh) - R + .035; if (e <= 0) break; q = Math.max(-1.1, q - e * 7); }
      go(t, cam, F.sk.waist, H.wu, vv(q, -.85, 0), vv(.85, q, .1), vv(wv[2], wv[1], wv[3]), vv(-.02, wv[0], 0)); }
    // 2) إيده التانية على خدها، والصوابع ناحية ودنها
    { const hq = bone(f, 'Head').getWorldQuaternion(Q()), n = V().copy(LF).multiplyScalar(-sg).addScaledVector(FW, H.cp[3]).normalize().applyQuaternion(hq), up = V().copy(TOP).applyQuaternion(hq), bk = V().copy(FW).negate().applyQuaternion(hq); go(t, oth, F.sk.head, H.cp[2], n, bk.multiplyScalar(.8).addScaledVector(up, .55), vv(H.cp[1], H.cp[0], -1), vv(-.12, .12, -.12)); }
    // 3) دراعها فوق كتفه وإيدها ورا رقبته. المحجبة (الدراع المرفوع بيطلع من الطرحة) واللي حبيبها شعره مربوط على رقبته: إيدها على كتفه
    if (f.modelName === 'rb_f_5' || t.modelName === 'rb_m_2') { const v = i => vv(H.s5[i], H.s5[i + 1], H.s5[i + 2]); go(f, camF, T.sk[cam], T.sk[cam].L * H.su, v(0), v(3), v(6), v(9), late); }
    else go(f, camF, T.sk.neck, H.nk[2], vv(H.nk[0], H.nk[1], 0), vv(H.nf[0], H.nf[1], H.nf[2]), vv(0, -1, .12), vv(H.nv[1], H.nv[0], H.nv[2]), late, [vv(-.85, .1, .5), vv(0, -1, .3)]);
    // 4) وإيدها التانية على كتفه من برّه، فوق دراعه اللي رايح لخدها
    go(f, othF, T.sk[oth], T.sk[oth].L * H.au, vv(0, 1, 0), vv(-.85, 0, .35), vv(0, 1, -H.ap), vv(.1, .34, -.05), late);
  }

  /* ================= الكاميرا: بتقرّب من الجنب وترجع لوحدها ================= */
  const cam = new THREE.PerspectiveCamera(50, 1, .05, 220), _look = new THREE.Matrix4(), _cp = V(), _ct = V();
  // بتلفّ حواليهم وهي بتقرّب، مش من فوق راسهم
  function orbit(p0, p1, c, k, out) {
    const a = _a.subVectors(p0, c), b = _h.subVectors(p1, c), ra = a.length() || .01, rb = b.length() || .01, y0 = Math.atan2(a.x, a.z), y1 = Math.atan2(b.x, b.z), e0 = Math.asin(a.y / ra), e1 = Math.asin(b.y / rb);
    const y = y0 + (((y1 - y0) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * k, e = mix(e0, e1, k), r = ra * Math.pow(rb / ra, k);
    return out.set(c.x + Math.sin(y) * Math.cos(e) * r, c.y + Math.sin(e) * r, c.z + Math.cos(y) * Math.cos(e) * r);
  }
  // حاجة صغيرة واقفة بين الكاميرا وبينهم (نجفة، أباجورة): بتستخبى وقت البوسة وترجع
  const _bx = new THREE.Box3(), _ry = new THREE.Ray();
  function inWay(on) {
    if (on && !S.oc) {
      S.oc = []; const top = ctx.scene, ch = new Set(S.P.map(q => q.c.root)), d = V().subVectors(_cp, _ct), L = d.length(); d.normalize(); _ry.set(_ct.clone().addScaledVector(d, .3), d); const hit = new Set();
      const walk = o => { if (!o.visible || ch.has(o) || o.isLight || o.isSkinnedMesh) return; if (o.isMesh && !o.isInstancedMesh && o.geometry) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); const w = _bx.max.x - _bx.min.x, h = _bx.max.y - _bx.min.y, e = _bx.max.z - _bx.min.z;
        if (Math.max(w, h, e) < 1.6) { _bx.expandByScalar(.2); const q = _ry.intersectBox(_bx, _h); if (_bx.containsPoint(_ry.origin) || (q && q.distanceTo(_ry.origin) < L - .2)) hit.add(o.parent !== top && o.parent.children.length < 14 ? o.parent : o); }
      } for (const c of o.children) walk(c); };
      walk(top); for (const g of hit) (g.isMesh ? [g] : g.children).forEach(m => m.isMesh && !m.isSkinnedMesh && m.visible && S.oc.push(m));
    }
    for (const m of S.oc || []) m.visible = !on;
  }
  function camera(main) {
    if (!S || ctx.place() !== 'home') return null; const r = S.r, t = (now() - r.t0) / 1000, s = S.e ? (now() - S.e) / 1000 : -1, k = S01((t - .2) / 1.5) * (s < 0 ? 1 : S.brk ? 1 - S01(s / BRK) : 1 - S01((s - 2.4) / 1.05)); if (k <= 0) return null;
    const asp = main.aspect, fov = asp < 1 ? 46 : 36, th = Math.tan(fov * DEG / 2), dist = Math.min(1.95, Math.max(.37 / (th * asp), .47 / th)), lx = Math.cos(r.yaw), lz = -Math.sin(r.yaw), dr = Math.sin(t * .23) * .09 + .12, el = r.el ? .62 : .27;
    if (r.c && !S.cen) return null; const px = r.c ? S.cen.x : r.x, pz = r.c ? S.cen.z : r.z, y = r.c ? S.cen.y - .12 : S.T.c.root.position.y + (S.T.y + S.S.y) / 2 - .1, dx = -lx * r.s, dz = -lz * r.s, ax = Math.sin(r.yaw), az = Math.cos(r.yaw), ch = Math.cos(el);
    _ct.set(px, y, pz); _cp.set(px + (dx * Math.cos(dr) + ax * Math.sin(dr)) * dist * ch, y + Math.sin(el) * dist, pz + (dz * Math.cos(dr) + az * Math.sin(dr)) * dist * ch);
    inWay(k > .5 && s < 2.6); cam.aspect = asp; cam.fov = mix(main.fov, fov, k); cam.updateProjectionMatrix(); orbit(main.position, _cp, _ct, k, cam.position);
    // وهي في السكة بتفضل باصة عليهم (بتبدأ من مكان ما الكاميرا كانت باصة)
    _look.lookAt(cam.position, V(0, 0, -main.position.distanceTo(_ct)).applyQuaternion(main.quaternion).add(main.position).lerp(_ct, Math.min(1, k * 2.2)), UP); cam.quaternion.setFromRotationMatrix(_look); cam.updateMatrixWorld(true); cam.inside = !r.el && cam.position.distanceTo(_ct) < dist * 1.3;
    for (const q of S.P) q.c.root.userData.hideTag = true; return cam;
  }

  /* ================= الشاشة ================= */
  function askTick(m) {
    const r = R, mine = r && r.st === 'ask' && now() - r.t < ASK * 1000 && !S && ctx.place() === 'home' ? (r.b === uid() ? 'in' : r.a === uid() ? 'out' : '') : ''; let sig = '';
    const p = mine ? partner() : null;
    if (mine) {
      if (!p || p.uid !== (mine === 'in' ? r.a : r.b)) { if (mine === 'out') clear(r.id); }
      else {
        const far = Math.hypot(m.pos.x - p.char.pos.x, m.pos.z - p.char.pos.z);
        if (mine === 'out' && performance.now() - asked > 500 && !ctx.carry() && (far > 1.6 || m.mode === 'walk' || m.pose)) clear(r.id);
        else { sig = mine + r.id; if (!prep && m.rb && p.char.rb && m.model && p.char.model) { const a = shapeOf(mine === 'in' ? p.char : m), b = shapeOf(mine === 'in' ? m : p.char); if (a && b && !pairs[a.k + b.k]) prep = measure(a, b); } if (mine === 'in' && !ctx.carry() && m.mode === 'idle' && !m.pose && !(m.path && m.path.length)) m.face(p.char.pos.x, p.char.pos.z); }
      }
    } else if (r && r.a === uid() && !S) {
      if (r.st === 'no') { toast(`${p1()?.data.name || 'حبيبك'}: مش دلوقتي 🙂`, 2600); noT = now() + 15000; clear(r.id); R = null; }
      else if (r.st === 'ask') { toast(`${p1()?.data.name || 'حبيبك'} ${vf(p1()?.data.g, 'مردّش', 'مردّتش')} دلوقتي`, 2600); clear(r.id); R = null; }
    }
    if (sig === barSig) return; barSig = sig; css();
    if (!sig) { bar && bar.classList.add('hide'); return; }
    if (!bar) { bar = document.createElement('div'); bar.className = 'kzask'; document.body.appendChild(bar); bar.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; b.dataset.k === 'yes' ? accept() : b.dataset.k === 'no' ? refuse() : R && clear(R.id); }); }
    bar.innerHTML = mine === 'in' ? `<b>${esc(r.n || p.data.name)} ${vf(r.g, 'عايز يبوسك', 'عايزة تبوسك')} 😘</b><div><button data-k="yes" class="y">${vf(ctx.myG(), 'قرّب', 'قرّبي')}</button><button data-k="no">مش دلوقتي</button></div>` : `<b>مستني ${esc(p.data.name)}…</b><div><button data-k="x">إلغاء</button></div>`;
    bar.classList.remove('hide'); if (mine === 'in') sfx('msgIn');
  }
  const p1 = () => partner();
  function setHold(v) { if (!S || holding === v) return; holding = v; net.set('kiss/h/' + uid(), v ? 1 : null); }
  function openUI() {
    css(); closeUI(); const el = ui = document.createElement('div'); el.className = 'kz'; el.innerHTML = '<button class="kz-x" aria-label="كفاية">✕</button><div class="kz-b"><p></p><button class="kz-h" aria-label="دوس وفضّل دايس">💋</button></div>'; document.body.appendChild(el); document.body.classList.add('kissing');
    const h = el.querySelector('.kz-h'), dn = e => { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch { } setHold(true); }, up = () => setHold(false);
    h.addEventListener('pointerdown', dn); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) h.addEventListener(n, up); el.addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('.kz-x')) e.preventDefault(); }, { passive: false }); el.addEventListener('contextmenu', e => e.preventDefault());
    el.querySelector('.kz-x').onclick = () => { sfx('click'); setHold(false); txT = 0; end(1); };
  }
  function closeUI() { if (ui) { ui.remove(); ui = null; } document.body.classList.remove('kissing'); }
  function uiTick(t, s, p) {
    if (!ui) return; const h = S.r.h || {}, mine = h[uid()], other = p && h[p.uid], x = s >= 0 ? '' : mine && other ? '' : mine ? `مستني ${p.data.name} ${vf(p.data.g, 'يدوس معاك', 'تدوس معاك')}` : other ? `${p.data.name} ${vf(p.data.g, 'دايس', 'دايسة')}، دوس وفضّل دايس` : 'دوسوا انتو الاتنين وفضّلوا دايسين لبوسة طويلة';
    const sig = x + (s >= 0) + !!mine + !!other; if (sig === ui._s) return; ui._s = sig; ui.querySelector('p').textContent = x; ui.classList.toggle('end', s >= 0); ui.classList.toggle('both', !!(mine && other)); ui.classList.toggle('on', !!mine);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setHold(false); });
  let styled = 0;
  function css() {
    if (styled) return; styled = 1; const st = document.createElement('style'), not = ':not(canvas):not(.kz):not(#toast):not(.trfade):not(#tvbox):not(#loading):not(.netbar):not(.linkwait):not(#fpsN):not(script):not(style)';
    st.textContent = `body.kissing>${not}{visibility:hidden!important}body.kissing>${not} *{visibility:hidden!important}
.kzask{position:fixed;left:50%;width:max-content;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 214px);z-index:26;background:rgba(20,26,36,.9);color:#fff;border-radius:20px;padding:12px 14px;max-width:94vw;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:Cairo,system-ui,sans-serif;animation:pop .2s ease-out;direction:rtl}.kzask.hide{display:none}.kzask b{display:block;font-size:16px;margin-bottom:9px}.kzask div{display:flex;gap:8px;justify-content:center}.kzask button{border:0;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font:800 16px Cairo,system-ui,sans-serif;padding:10px 14px;min-height:46px;min-width:112px;white-space:nowrap}.kzask .y{background:var(--pri,#e2574c)}
.kz{position:fixed;inset:0;z-index:70;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:Cairo,system-ui,sans-serif;direction:rtl;animation:kzin .6s ease-out}@keyframes kzin{from{opacity:0}}
.kz-x{position:absolute;top:calc(env(safe-area-inset-top) + 12px);left:calc(env(safe-area-inset-left) + 14px);width:44px;height:44px;border:0;border-radius:50%;background:rgba(16,20,28,.5);color:#fff;font-size:17px}
.kz-b{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 26px);display:grid;justify-items:center;gap:10px;transition:opacity .35s;pointer-events:none}.kz-b p{margin:0;color:#fff;font-weight:800;font-size:15px;text-shadow:0 1px 6px rgba(0,0,0,.85);padding:0 18px;text-align:center;min-height:24px}
.kz-h{pointer-events:auto;width:84px;height:84px;border-radius:50%;border:3px solid rgba(255,255,255,.75);background:rgba(255,255,255,.9);font-size:38px;line-height:1;transition:transform .15s,box-shadow .3s;touch-action:none}.kz.on .kz-h{transform:scale(1.1)}.kz.both .kz-h{box-shadow:0 0 0 10px rgba(255,140,150,.32),0 0 34px rgba(255,120,130,.75)}.kz.end .kz-b{opacity:0;pointer-events:none}.kz.end .kz-h{pointer-events:none}
@media (orientation:landscape) and (max-height:520px){.kzask{bottom:calc(env(safe-area-inset-bottom) + 10px)}.kz-b{left:auto;right:calc(env(safe-area-inset-right) + 18px);max-width:200px;bottom:calc(env(safe-area-inset-bottom) + 14px)}.kz-h{width:74px;height:74px}}`;
    document.head.appendChild(st);
  }
  return { ask, accept, refuse, held, pre, post: tick, camera, get on() { return !!S; }, _t: { hemOf, KC, get S() { return S; }, get R() { return R; }, pairs, shapes, H } };
}
