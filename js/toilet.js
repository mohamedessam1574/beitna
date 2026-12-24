// 🚽 استخدام التواليت بجد (نسخة 144، خطة محمد: «استخدام التوليت عاوز محاكه حقيقه 100%»)
//  - عداد للحمام بيزيد مع الوقت وأسرع بعد المية والعصير، ولما يقرب يتملي الشخصية بتتململ، ولما يتملي خالص بتجري على الحمام
//  - بيدخل ويقفل الترباس بإيده، ويرفع غطا التواليت بإيده
//  - بيقعد بلبسه والكاميرا بتلف على الباب (مفيش أي حاجة باينة)، وبرّه على الباب لافتة «مشغول»
//  - صوت الشطاف، ولفة ورق بتخلص وتتشري من السوبرماركت
//  - يقوم، يقفل الغطا، يشد السيفون (صوت المية والتانك بيتملي)
//  - يغسل إيده بالصابون في الحوض وينشفها في الفوطة
//  - معطر جو، ولو نسيه ريحة خفيفة كام ثانية
//  - لو حد خبط يقول «ثانية جاي»، واللي مستني برّه بيتململ لو محتاج الحمام
import * as THREE from 'three';

const FILL_S = 150 * 60;          // من فاضي لمليان: ساعتين ونص لعب
const FAST_S = 20 * 60, FAST_K = 2.5, DRINK_ADD = 6;   // بعد المية والعصير: +6 وأسرع 2.5 مرة لمدة 20 دقيقة
const ROLL = 6;                   // اللفة بتكفي كام مرة
const SMELL_MS = 14000;
const OPEN = -1.62;               // زاوية الغطا وهو مرفوع
const WCM = new Set(['wcbolt', 'wcstand', 'toilet', 'handwash', 'handdry']);
export const blStage = b => b >= 99.5 ? 3 : b >= 85 ? 2 : b >= 70 ? 1 : 0;

export function initToilet(ctx) {
  const { world, net, sfx, toast } = ctx;
  const now = () => net.now(), uid = () => net.uid || 'me', me = () => ctx.me(), st = () => ctx.state();
  const I = world.items;
  const pron = (m, f) => ctx.myG() === 'f' ? f : m;
  const dataOf = c => { if (c === me()) return st(); for (const o of ctx.others().values()) if (o.char === c) return o.data || {}; return {}; };
  const uidOf = c => { if (c === me()) return uid(); for (const [u, o] of ctx.others()) if (o.char === c) return u; return null; };
  const chars = () => ctx.allChars().filter(c => c && c.root && c.root.visible !== false);
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // __wcSlow/__wcFreeze: للتجربة بس (جهاز بطيء)
  // الانتظار بساعة اللعبة نفسها (مش بساعة الحيطة) عشان الحركة والخطوات يفضلوا ماشيين مع بعض حتى لو الموبايل هنّج شوية
  const timers = [];
  let clk = 0;
  const wait = ms => new Promise(r => timers.push({ at: clk + ms / 1000 * (window.__wcSlow || 1), r }));

  /* =================== الحاجات الجديدة على التواليت والحوض والباب =================== */
  let lid = null, waterIn = null, btn = null, can = null, canHome = new THREE.Vector3(), holder = null, roll = null, tube = null, valve = null;
  let soap = null, pump = null, towel = null, ring = null, sign = null, mist = null, smells = [];
  const chrome = M('#cfd5da', { metalness: .9, roughness: .2 }), white = M('#ffffff', { roughness: .2 });
  function build() {
    if (lid || !I.toilet || !I.toilet.obj) return !!lid;
    const T = I.toilet.obj;
    // القاعدة (الحلقة) والمية جوه والغطا على مفصلة ورا
    const seat = new THREE.Mesh(new THREE.TorusGeometry(.172, .03, 10, 28), white);
    seat.scale.set(1, 1.24, 1); seat.rotation.x = Math.PI / 2; seat.position.set(0, .478, .085); seat.castShadow = true; T.add(seat);
    waterIn = new THREE.Mesh(new THREE.CircleGeometry(.14, 24), M('#a9d6e5', { roughness: .05, metalness: .1, transparent: true, opacity: .85 }));
    waterIn.rotation.x = -Math.PI / 2; waterIn.scale.set(1, 1.22, 1); waterIn.position.set(0, .445, .1); T.add(waterIn);
    lid = new THREE.Group(); lid.position.set(0, .5, -.11); T.add(lid);
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .026, 28), white); lm.scale.set(1, 1, 1.08); lm.position.set(0, .013, .215); lm.castShadow = true; lid.add(lm);
    // زرار السيفون فوق التانك ومعطر الجو جنبه
    btn = new THREE.Group(); btn.position.set(.13, .76, -.122); T.add(btn);
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .012, 14), chrome); bb.rotation.x = Math.PI / 2; btn.add(bb);
    const bl2 = new THREE.Mesh(new THREE.BoxGeometry(.08, .016, .014), chrome); bl2.position.set(-.035, 0, .01); btn.add(bl2);
    can = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .13, 14), M('#f4a7c3', { roughness: .35 })); body.position.y = .065; can.add(body);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(.0285, .0285, .05, 14), M('#ffffff', { roughness: .4 })); lab.position.y = .06; can.add(lab);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.02, .026, .03, 14), M('#d65a8a', { roughness: .3 })); cap.position.y = .145; can.add(cap);
    can.position.set(.135, .8, -.25); canHome.copy(can.position); T.add(can);
    // ستاند الورق والشطاف جنب التواليت
    holder = new THREE.Group(); holder.position.set(-.33, 0, .13); T.add(holder);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .02, 20), chrome); base.position.y = .01; holder.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .74, 10), chrome); pole.position.y = .39; holder.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.13, .014, .014), chrome); arm.position.set(.065, .7, 0); holder.add(arm);
    roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .105, 24), M('#fbfbf6', { roughness: .9 })); roll.rotation.z = Math.PI / 2; roll.position.set(.075, .64, 0); holder.add(roll);
    tube = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .106, 14, 1, true), M('#b48a5a', { roughness: .9, side: THREE.DoubleSide })); tube.rotation.z = Math.PI / 2; tube.position.copy(roll.position); holder.add(tube);
    valve = new THREE.Group(); valve.position.set(0, .5, .02); holder.add(valve);
    const vb = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .03, 12), chrome); vb.rotation.x = Math.PI / 2; vb.position.z = .015; valve.add(vb);
    const vh = new THREE.Mesh(new THREE.BoxGeometry(.06, .012, .012), chrome); vh.position.z = .034; valve.add(vh);
    const hose = new THREE.Mesh(new THREE.TorusGeometry(.09, .007, 6, 16, Math.PI), M('#9aa3aa', { metalness: .6, roughness: .35 })); hose.position.set(.09, .5, 0); hose.rotation.z = Math.PI; holder.add(hose);
    // صابون على الحوض وفوطة إيد على الحيطة جنبه
    const S = I.bsink && I.bsink.obj;
    if (S) {
      soap = new THREE.Group(); soap.position.set(.21, .89, -.12); S.add(soap);
      const sb = new THREE.Mesh(new THREE.CylinderGeometry(.03, .033, .11, 14), M('#9ed8c8', { roughness: .15, transparent: true, opacity: .9 })); sb.position.y = .055; soap.add(sb);
      pump = new THREE.Group(); pump.position.y = .11; soap.add(pump);
      const pn = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .03, 8), white); pn.position.y = .015; pump.add(pn);
      const ph = new THREE.Mesh(new THREE.BoxGeometry(.03, .012, .05), white); ph.position.set(0, .033, .015); pump.add(ph);
      ring = new THREE.Mesh(new THREE.TorusGeometry(.085, .008, 8, 24), chrome); ring.position.set(.62, 1.12, -.255); S.add(ring);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .03), chrome); rb.position.set(.62, 1.2, -.27); S.add(rb);
      towel = new THREE.Group(); towel.position.set(.62, 1.04, -.24); S.add(towel);
      const tw = new THREE.Mesh(new THREE.BoxGeometry(.24, .34, .02), M('#e6f0f4', { roughness: .95 })); tw.position.y = -.17; tw.castShadow = true; towel.add(tw);
      const st2 = new THREE.Mesh(new THREE.BoxGeometry(.245, .03, .022), M('#7fb3c8', { roughness: .95 })); st2.position.y = -.29; towel.add(st2);
    }
    // لافتة «مشغول» على باب الحمام من برّه
    const d = ctx.doors && ctx.doors() && ctx.doors().door && ctx.doors().door('bath');
    if (d && d.pivot) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 96;
      const g = c.getContext('2d'); g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 248, 88, 22) : g.rect(4, 4, 248, 88); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 54px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('مشغول', 128, 52);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      sign = new THREE.Mesh(new THREE.PlaneGeometry(.3, .112), new THREE.MeshStandardMaterial({ map: tx, roughness: .5, emissive: '#5a0d06', emissiveIntensity: .25 }));
      sign.position.set((d.w - .06) / 2, 1.6, .03); sign.visible = false; d.pivot.add(sign);
    }
    // رشة المعطر وريحة لو اتنسى
    mist = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 3), 3)), new THREE.PointsMaterial({ color: '#ffd0e4', size: .05, transparent: true, opacity: .55, depthWrite: false }));
    mist.visible = false; mist.frustumCulled = false; mist.userData.p = []; ctx.scene.add(mist);
    const smT = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); g.strokeStyle = 'rgba(140,190,60,.9)'; g.lineWidth = 3; g.beginPath(); for (let y = 60; y > 4; y -= 2) g.lineTo(16 + Math.sin(y / 7) * 7, y); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    smells = [0, 1, 2].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(.2, .4, 1); s.position.set(-.12 + i * .12, .6, .05); T.add(s); return s; });
    return true;
  }

  /* =================== حالة الحمام المشتركة: اللفة والريحة =================== */
  let wc = { left: ROLL };
  net.on('wc', v => { wc = v || {}; if (!wc.init) initOnce(); });
  let inited = false;
  function initOnce() {
    if (inited) return; inited = true;
    // أول مرة: لفة في الستاند ولفتين احتياطي في الدولاب
    net.tx('wc', cur => cur && cur.init ? undefined : { ...(cur || {}), left: ROLL, init: 1 })
      .then(r => { if (r && r.committed) net.tx('shop/pantry', cur => ({ ...(cur || {}), tpaper: (cur && cur.tpaper || 0) + 2 })); });
  }
  const left = () => wc.left ?? ROLL;
  const spare = () => { const s = ctx.shop && ctx.shop(); return s ? (s.pantry().tpaper || 0) : 0; };
  const smellOn = () => (wc.smell || 0) > now();

  /* =================== عداد الحمام (بتاعي) =================== */
  const LS = 'beitna_bl';
  let bl = 0, fastT = 0, saveT = 0, pubB = -1, sipWas = false, warned = 0, autoT = 0;
  try {
    const s = JSON.parse(localStorage.getItem(LS) || 'null');
    if (s) { const off = Math.max(0, (Date.now() - (s.t || Date.now())) / 1000); bl = Math.min(80, (s.b || 0) + Math.min(30, off / FILL_S * 100 * .25)); fastT = Math.max(0, (s.f || 0) - off); }
  } catch { }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify({ b: +bl.toFixed(2), f: Math.round(fastT), t: Date.now() })); } catch { } };
  let step = null, stepN = 0;
  const wcData = () => ({ b: Math.round(bl), s: step, n: stepN });
  const pubWc = () => { pubB = Math.round(bl); ctx.publish({ wc: wcData() }); };
  function setStep(s, extra) { step = s; stepN++; pubB = Math.round(bl); ctx.publish({ ...(extra || {}), wc: wcData() }); }
  const blOf = c => { if (c === me()) return bl; const d = dataOf(c).wc; return d ? d.b || 0 : 0; };
  function tickBladder(dt) {
    const m = me(); if (!m) return;
    const sip = m.mode === 'drink' || !!m._sipping;
    if (sip && !sipWas) { bl = Math.min(100, bl + DRINK_ADD); fastT = FAST_S; }
    sipWas = sip;
    const sleeping = ['sleep', 'nap'].includes(m.mode);
    if (!flowOn()) bl = Math.min(100, bl + dt / FILL_S * 100 * (fastT > 0 ? FAST_K : 1) * (sleeping ? .35 : 1) * (window.__blK || 1));
    fastT = Math.max(0, fastT - dt);
    if ((saveT -= dt) <= 0) { saveT = 8; save(); }
    const r = Math.round(bl);
    if (pubB < 0 || Math.abs(r - pubB) >= 2 || blStage(r) !== blStage(pubB)) pubWc();
    const s = blStage(bl);
    if (s > warned && ctx.inGame() && !flowOn()) {
      if (s === 1) toast(`${pron('محتاج', 'محتاجة')} تدخل الحمام 🚽`, 3000);
      if (s === 2) toast(`مش ${pron('قادر', 'قادرة')} ${pron('تستحمل', 'تستحملي')} كتير 😬 دوس على التواليت 🚽`, 3500);
      if (s === 3) toast(`مش ${pron('قادر', 'قادرة')} ${pron('يستحمل', 'تستحمل')} خلاص! 🏃🚽`, 3000);
      warned = s;
    }
    if (s < warned) warned = s;
    // مليان خالص: بيجري على الحمام لوحده (لو فاضي ومش بيعمل حاجة)
    if (s === 3 && ctx.place() === 'home' && ctx.inGame() && !flowOn() && m.mode === 'idle' && !m.pose && !st().hold && (autoT -= dt) <= 0) {
      autoT = 90; use(true);
    } else if (s < 3) autoT = Math.min(autoT, 3);
  }

  /* =================== الخطوات =================== */
  let tokOn = 0, expect = null, pend = null, camHoldOn = false, camUser = false, waitTok = 0, nudgeT = 0, sprayAsk = null;
  const flowOn = () => tokOn > 0 && tokOn === flow;
  let flow = 0;
  const alive = tok => tok === flow && tokOn === tok;
  function walk(x, z, tok) {
    return new Promise(res => {
      const fn = () => { if (pend === fn) { pend = null; expect = 'idle'; } res(alive(tok)); };
      pend = fn; expect = 'walk';
      if (!ctx.walkTo(x, z, fn)) { pend = null; res(false); }
    });
  }
  function pose(kind, obj, sp, s, emo) {
    const it = I[obj], spot = it && it.spots[sp]; if (!spot) return false;
    const m = me(); expect = kind; pend = null;
    m.setPose(kind, spot); m.tag.emo.textContent = emo || '';
    step = s; stepN++;
    ctx.publish({ act: kind, obj, sp, face: null, wc: wcData() });
    return true;
  }
  function sub(s) { setStep(s); }   // خطوة جديدة وهو في نفس الوضع
  const myRoom = () => { const m = me(); return ctx.doors && ctx.doors() ? ctx.doors().roomOf(m.pos.x, m.pos.z) : ''; };
  const lockOf = () => { const d = ctx.doors && ctx.doors(); return d && d.lockOf ? d.lockOf('bath') : null; };
  const doorIt = () => I.door_bath;
  const othersInBath = () => chars().some(c => c !== me() && ctx.doors && ctx.doors() && ctx.doors().roomOf(c.pos.x, c.pos.z) === 'bath');
  const someoneOnToilet = () => chars().some(c => c !== me() && (c.mode === 'toilet' || (c.mode === 'wcstand' && dataOf(c).obj === 'toilet')));

  function stop(msg) {
    if (tokOn) { tokOn = 0; }
    camHoldOn = false; step = null; expect = null; pend = null; hideAsk();
    if (msg) toast(msg, 2200);
  }
  async function use(hurry) {
    const tok = ++flow;
    if (!build()) return;
    if (st().hold) { toast('إيدك مشغولة، خلّص اللي معاك الأول ✋'); return; }
    const lk = lockOf();
    if (lk && lk !== uid()) {
      // الحمام مقفول بالترباس: يستنى برّه جنب الباب ويتململ، وأول ما يتفتح يدخل
      const it = doorIt(); if (!it) return;
      toast(`الحمام مشغول 🔒 ${pron('استنى', 'استني')} برّه أو اخبط ✊`, 2600);
      waitTok = tok; tokOn = 0;
      const s0 = it.spots[0]; ctx.walkTo(s0.ax + .55, s0.az + .35, () => { if (waitTok === tok) me().face(it.spots[0].ax, it.spots[0].az - 1); });
      const p = ctx.partnerHere && ctx.partnerHere();
      if (p && bl >= 60) net.event(p.uid, { type: 'wcwait', name: ctx.myName(), g: ctx.myG() });
      return;
    }
    if (someoneOnToilet()) { toast('حد على التواليت دلوقتي، استنى شوية 🚽', 2400); return; }
    tokOn = tok; waitTok = 0; camUser = false;
    const hurryK = hurry || bl >= 85;
    if (hurryK) ctx.bubble(me(), pron('مش قادر أستنى! 🏃', 'مش قادرة أستنى! 🏃'));
    // 1. يدخل ويقفل الترباس بإيده (لو مفيش حد تاني جوه الحمام)
    const dIt = doorIt(), canBolt = !!dIt && !othersInBath() && !lockOf();
    if (canBolt) {
      const d0 = ctx.doors().door('bath');
      if (!(await walk(d0.cx + .3, d0.z - .45, tok))) return stop();
      const d = d0;
      const m = me(); m.act('wcbolt'); m.face(d.cx, d.z); expect = 'wcbolt'; m.tag.emo.textContent = '🔒';
      setStep('bolt', { act: 'wcbolt', obj: null, face: [d.cx, d.z] });
      await wait(650); if (!alive(tok)) return stop();
      if (!lockOf()) { ctx.doors().act('lock', dIt); setTimeout(() => { const D = ctx.doors(); D && D.autoBolt && D.autoBolt(); }, 0); }
      await wait(350); if (!alive(tok)) return stop();
    }
    // 2. قدام التواليت: لو الورق خلص ومعانا لفة، يغيّرها. وبعدين يرفع الغطا بإيده
    const T = I.toilet, sStand = T.spots[1];
    if (!(await walk(sStand.ax, sStand.az, tok))) return stop();
    pose('wcstand', 'toilet', 1, 'stand0', '🚽');
    await wait(300); if (!alive(tok)) return stop();
    // دخلتوا انتو الاتنين في نفس اللحظة: واحد بس بيكمّل (نسخة 166)
    { const l2 = lockOf(), p2 = ctx.mates().some(m => m.uid < uid() && ['toilet', 'wcstand'].includes(m.char.mode)); if (someoneOnToilet() && (l2 ? l2 !== uid() : p2)) { stop('حد سبقك على التواليت، استنى شوية 🚽'); ctx.goIdle(); return; } }
    if (left() <= 0 && spare() > 0) await newRoll(tok);
    if (!alive(tok)) return stop();
    sub('up'); await wait(1000); if (!alive(tok)) return stop();
    // 3. يقعد بلبسه، والكاميرا بتلف على الباب
    pose('toilet', 'toilet', 0, 'sit', '🚽');
    camHoldOn = true;
    await wait(2300); if (!alive(tok)) return stop();
    sub('shat'); await wait(2400); if (!alive(tok)) return stop();
    if (left() > 0) {
      sub('paper');
      net.tx('wc', cur => ({ ...(cur || {}), left: Math.max(0, ((cur && cur.left) ?? ROLL) - 1) })).then(r => {
        if (r && r.committed && (r.value.left || 0) <= 0) setTimeout(() => toast(spare() > 0 ? 'لفة الورق خلصت 🧻 فيه لفة احتياطي، هتتغيّر المرة الجاية' : 'ورق التواليت خلص 🧻 اشتروا من السوبرماركت 🛒', 3500), 1500);
      });
      await wait(1700); if (!alive(tok)) return stop();
    } else {
      ctx.bubble(me(), 'الورق خلص! 😅');
      toast('مفيش ورق تواليت 🧻 اطلبوه من السوبرماركت 🛒', 3000);
      await wait(1200); if (!alive(tok)) return stop();
    }
    bl = 0; fastT = 0; save(); warned = 0;
    // 4. يقوم ويقفل الغطا ويشد السيفون
    camHoldOn = false;
    pose('wcstand', 'toilet', 1, 'stand', '🚽');
    await wait(500); if (!alive(tok)) return stop();
    sub('down'); await wait(1000); if (!alive(tok)) return stop();
    { const s2 = T.spots[2]; if (!(await walk(s2.ax, s2.az, tok))) return stop(); }
    pose('wcstand', 'toilet', 2, 'flush', '🚽'); await wait(1500); if (!alive(tok)) return stop();
    ctx.completeByAct && ctx.completeByAct('toilet', 'toilet');
    // 5. يغسل إيده بالصابون وينشفها في الفوطة
    const B = I.bsink;
    if (B && B.spots[0]) {
      if (!(await walk(B.spots[0].ax, B.spots[0].az, tok))) return stop();
      pose('handwash', 'bsink', 0, 'soap', '🧼'); await wait(1100); if (!alive(tok)) return stop();
      sub('wash'); await wait(3400); if (!alive(tok)) return stop();
      if (B.spots[3]) {
        if (!(await walk(B.spots[3].ax, B.spots[3].az, tok))) return stop();
        pose('handdry', 'bsink', 3, 'dry', '🧺'); await wait(2300); if (!alive(tok)) return stop();
      }
    }
    // 6. معطر الجو؟
    const want = await askSpray(tok);
    if (!alive(tok)) return stop();
    if (want) { if (!(await sprayFlow(tok))) return stop(); }
    else { net.update('wc', { smell: now() + SMELL_MS, by: uid() }); }
    // 7. يفتح الترباس ويطلع
    await leave(tok);
  }
  async function leave(tok) {
    const dIt = doorIt();
    if (dIt && lockOf() === uid()) {
      const d = ctx.doors().door('bath'), m0 = d;
      if (!(await walk(m0.cx + .3, m0.z - .45, tok))) return stop();
      const m = me();
      m.act('wcbolt'); m.face(d.cx, d.z); expect = 'wcbolt'; m.tag.emo.textContent = '🔓';
      setStep('unbolt', { act: 'wcbolt', obj: null, face: [d.cx, d.z] });
      await wait(600); if (!alive(tok)) return stop();
      ctx.doors().act('unlock', dIt);
      await wait(300); if (!alive(tok)) return stop();
      ctx.reward && ctx.reward({ xp: 3 });
      stop();
      ctx.walkTo(dIt.spots[0].ax, dIt.spots[0].az, () => ctx.goIdle());
      return;
    }
    ctx.reward && ctx.reward({ xp: 3 });
    stop(); ctx.goIdle();
  }
  async function newRoll(tok) {
    if (!(ctx.shop && ctx.shop() && await ctx.shop().use('tpaper'))) return;
    sub('roll');
    await wait(700); if (!alive(tok)) return;
    await net.tx('wc', cur => ({ ...(cur || {}), left: ROLL }));
    toast('حطيت لفة ورق جديدة 🧻', 1800);
    await wait(600);
  }
  async function sprayFlow(tok) {
    const T = I.toilet, s = T.spots[2];
    if (!(await walk(s.ax, s.az, tok))) return false;
    pose('wcstand', 'toilet', 2, 'spray', '🌸');
    await wait(2600); if (!alive(tok)) return false;
    net.update('wc', { smell: 0 });
    return true;
  }
  // سؤال صغير: ترش معطر؟ (لو مردش في 9 ثواني يبقى لا)
  const bar = document.createElement('div'); bar.className = 'holdbar hide'; bar.id = 'wcBar'; document.body.appendChild(bar);
  function askSpray(tok) {
    return new Promise(res => {
      bar.innerHTML = `<b>${pron('تحب', 'تحبي')} ترش معطّر جو؟ 🌸</b><div><button data-w="y">رش معطّر 🌸</button><button data-w="n">لا، اطلع</button></div>`;
      bar.classList.remove('hide');
      const done = v => { if (!sprayAsk) return; sprayAsk = null; clearTimeout(tm); bar.classList.add('hide'); res(v); };
      const tm = setTimeout(() => done(false), 9000);
      sprayAsk = done;
      if (window.__wcSpray != null) setTimeout(() => done(!!window.__wcSpray), 400);
    });
  }
  function hideAsk() { if (sprayAsk) { const f = sprayAsk; sprayAsk = null; bar.classList.add('hide'); f(false); } }
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-w]'); if (!b || !sprayAsk) return; sfx('click'); sprayAsk(b.dataset.w === 'y'); });

  function act(id, item) {
    if (id === 'wcroll') {
      const tok = ++flow; tokOn = tok;
      const s = I.toilet.spots[1];
      return walk(s.ax, s.az, tok).then(ok => { if (!ok) return stop(); pose('wcstand', 'toilet', 1, 'stand0', '🚽'); return newRoll(tok); }).then(() => { if (alive(tok)) { stop(); ctx.goIdle(); } });
    }
    if (id === 'wcspray') {
      const tok = ++flow; tokOn = tok;
      return sprayFlow(tok).then(ok => { if (ok && alive(tok)) { stop(); ctx.goIdle(); } else stop(); });
    }
    return use(false);
  }
  function refreshActions() {
    const T = I.toilet; if (!T) return;
    const a = [{ id: 'wcuse', label: 'استخدم التواليت 🚽' }];
    if (left() <= 0 && spare() > 0) a.push({ id: 'wcroll', label: 'حط لفة ورق جديدة 🧻' });
    a.push({ id: 'wcspray', label: 'رش معطّر جو 🌸' });
    T.actions = a;
  }

  /* =================== الخبط على الباب: «ثانية جاي» =================== */
  function onKnock(k) {
    if (!k || k.room !== 'bath' || k.by === uid()) return;
    if (!flowOn() || myRoom() !== 'bath') return;
    setTimeout(() => {
      if (!flowOn()) return;
      ctx.bubble(me(), 'ثانية جاي ✋');
      net.event(k.by, { type: 'wcsay', u: uid(), name: ctx.myName(), g: ctx.myG() });
    }, 700);
  }
  function onEvent(ev) {
    if (ev.type === 'wcsay') {
      const o = ctx.others().get(ev.from || ev.u);
      if (o && o.char) ctx.bubble(o.char, 'ثانية جاي ✋');
      toast(`${ev.name}: ثانية جاي ✋`, 2600);
      return true;
    }
    if (ev.type === 'wcwait') {
      if (flowOn()) toast(`${ev.name} ${ev.g === 'f' ? 'مستنية' : 'مستني'} برّه ومستعجل${ev.g === 'f' ? 'ة' : ''} 😬`, 3000);
      return true;
    }
    return false;
  }

  /* =================== الكاميرا وهو قاعد: بتلف على الباب =================== */
  const camT = new THREE.Vector3(), camP = new THREE.Vector3();
  let camK = 0, savedOff = null;
  if (ctx.controls) ctx.controls.addEventListener('start', () => { if (camHoldOn) camUser = true; });
  function cam(dt) {
    const camera = ctx.camera, controls = ctx.controls; if (!camera || !controls) return;
    const on = camHoldOn && !camUser;
    if (on && !savedOff) savedOff = camera.position.clone().sub(controls.target);
    if (on) {
      const d = ctx.doors().door('bath'); if (!d) return;
      camT.set(d.cx, 1.15, d.z - .1); camP.set(d.cx + .25, 2.05, d.z - 2.4);
      const k = Math.min(1, dt * 2.2);
      controls.target.lerp(camT, k); camera.position.lerp(camP, k);
      camK = 1;
    } else if (camK > 0 && savedOff) {
      // بنرجّع الكاميرا ورا الشخصية زي ما كانت
      camK = Math.max(0, camK - dt / 1.2);
      const m = me(), k = Math.min(1, dt * 3);
      controls.target.lerp(camT.set(m.pos.x, controls.target.y, m.pos.z), k);
      camera.position.lerp(camP.copy(controls.target).add(savedOff), k);
      if (camK === 0) savedOff = null;
    } else savedOff = null;
  }
  const camHold = () => camHoldOn && !camUser || camK > 0;

  /* =================== كل فريم =================== */
  const recs = new Map();   // شخصية -> آخر خطوة {s, n, t0}
  const foams = new Map();
  const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _h = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  const handOf = (c, s) => { c._wcH = c._wcH || {}; return c._wcH[s] !== undefined ? c._wcH[s] : (c._wcH[s] = c.model ? c.model.getObjectByName(`Bip01_${s}_Hand`) || null : null); };
  const headOf = c => c._wcHd !== undefined ? c._wcHd : (c._wcHd = c.model ? c.model.getObjectByName('Bip01_Head') || null : null);
  const W = (obj, x, y, z, out) => { obj.updateWorldMatrix(true, false); return obj.localToWorld(out.set(x, y, z)); };
  let lastReach = null;
  function reach(c, s, T, e, pl) {
    if (c === me()) lastReach = [c.mode, s, +e.toFixed(2), +clk.toFixed(2)];
    if (!c.armIK || e <= .01) return;
    const h = handOf(c, s); if (!h) return;
    h.getWorldPosition(_h); _h.lerp(T, sm(e));
    c.armIK(s, _h, pl);
  }
  const poleOf = (c, s, down = -1, back = -.3) => {
    const f = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), r = new THREE.Vector3(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
    return r.multiplyScalar(s === 'R' ? 1 : -1).add(new THREE.Vector3(0, down, 0)).addScaledVector(f, back).normalize();
  };
  const env = (t, dur, a = .3) => Math.max(0, Math.min(1, t / a, (dur - t) / a));

  let refT = 0, smellSeen = 0, noseT = 0;
  function update(dt) {
    if (!ctx.inGame()) return;
    if (!window.__wcFreeze) clk += dt;
    for (let i = timers.length - 1; i >= 0; i--) if (clk >= timers[i].at) timers.splice(i, 1)[0].r();
    tickBladder(dt);
    if (ctx.place() !== 'home') { if (flowOn()) { flow++; stop(); } return; }
    if (!build()) return;
    if ((refT -= dt) <= 0) { refT = .4; refreshActions(); }
    const m = me(), t = clk, cs = chars();
    // الفلو اتقطع (داس على حاجة تانية): نوقّف
    if (flowOn()) {
      const ok = (m.mode === 'walk' && pend && m.onArrive === pend) || m.mode === expect;
      if (!ok) { m._wcBad = (m._wcBad || 0) + dt; if (m._wcBad > .35) { flow++; stop(); } } else m._wcBad = 0;
    }
    // مستني برّه: أول ما الترباس يتفتح يدخل
    if (waitTok && waitTok === flow && !flowOn()) {
      const lk = lockOf();
      if (!lk && m.mode === 'idle' && !m.pose) { waitTok = 0; use(bl >= 85); }
      else if (m.mode !== 'idle' && m.mode !== 'walk') waitTok = 0;
      else if (lk && m.mode === 'idle' && bl >= 60 && (nudgeT -= dt) <= 0) { nudgeT = 11 + Math.random() * 5; ctx.bubble(m, pron('يلا بقى 😬', 'يلا بقى 😬')); }
    }
    // الغطا: مرفوع لو حد قاعد أو بيرفعه، وبيتقفل لما حد يقفله
    let lidA = 0, lidHand = null, spin = false;
    const lk = lockOf();
    if (sign) sign.visible = !!lk;
    for (const c of cs) {
      const d = dataOf(c), w = d.wc;
      let r = recs.get(c);
      if (w && w.n != null && (!r || r.n !== w.n)) { r = { s: w.s, n: w.n, t0: t }; recs.set(c, r); onStep(c, r); }
      if (!r || !w) continue;
      const tt = (t - r.t0) / (window.__wcSlow || 1), near = c.pos.distanceTo(I.toilet.obj.position) < 1.6;
      if (!near) continue;
      if (c.mode === 'toilet' || (c.mode === 'wcstand' && ['stand', 'spray'].includes(r.s))) lidA = Math.max(lidA, 1);
      if (c.mode === 'wcstand' && r.s === 'up') { lidA = Math.max(lidA, sm((tt - .35) / .55)); lidHand = c; }
      if (c.mode === 'wcstand' && r.s === 'down') { lidA = Math.max(lidA, 1 - sm((tt - .35) / .55)); lidHand = c; }
      if (c.mode === 'toilet' && r.s === 'paper' && tt > .5 && tt < 1.4) spin = true;
    }
    lid.rotation.x = OPEN * lidA; waterIn.visible = lidA > .05;
    // اللفة: بتصغر كل ما تخلص
    const L0 = left(); roll.visible = L0 > 0; const rr = .024 + .042 * Math.min(1, L0 / ROLL); roll.scale.set(rr, 1, rr);
    if (spin) roll.rotation.x += dt * 9;
    // الريحة
    const so = smellOn();
    smells.forEach((s, i) => { s.material.opacity = so ? (.4 + Math.sin(performance.now() / 600 + i * 2) * .22) : Math.max(0, s.material.opacity - dt); s.position.y = .55 + ((performance.now() / 1500 + i / 3) % 1) * .45; });
    if (so && myRoom() === 'bath' && wc.smell !== smellSeen && !flowOn()) { smellSeen = wc.smell; noseT = 2.2; toast('😷 في ريحة في الحمام… رش معطّر جو 🌸', 2800); ctx.bubble(m, 'إيه الريحة دي 😷'); }
    // كل شخصية: الإيدين والتململ، ومستعجل وهو ماشي، وعلامة 🚽 جنب الاسم
    for (const c of cs) {
      pose3(c, recs.get(c), t, dt, lidHand === c);
      const stg = blStage(blOf(c));
      if (stg >= 2 && c.mode === 'walk') { c.speed = (c.speed || 2.1) * 1.3; c.walkMul = (c.walkMul || 1) * 1.25; }
      tagMark(c, stg);
    }
    mistTick(dt);
  }
  function tagOf(c) { if (c === me()) return c.tag; for (const o of ctx.others().values()) if (o.char === c) return o.tag; return c.tag; }
  function tagMark(c, stg) {
    const t = tagOf(c); if (!t || !t.el) return;
    if (!t._wc) { t._wc = document.createElement('div'); t._wc.style.cssText = 'font-size:14px;line-height:1;text-align:center;filter:drop-shadow(0 1px 2px #0008);pointer-events:none'; t.el.insertBefore(t._wc, t.emo || null); }
    const want = WCM.has(c.mode) ? '' : stg === 3 ? '😣🚽' : stg === 2 ? '💭🚽' : '';
    if (t._wc.textContent !== want) t._wc.textContent = want;
  }
  function onStep(c, r) {
    const at = c.pos, mine = c === me(), v = mine ? 1 : .85, o = { at: { x: at.x, z: at.z }, vol: v };
    const T = I.toilet.obj.position, tAt = { at: { x: T.x, z: T.z }, vol: v };
    if ((r.s === 'bolt' || r.s === 'unbolt') && !mine) setTimeout(() => sfx('latch', { ...o, vol: .7 }), 600);
    if (r.s === 'up' || r.s === 'down') setTimeout(() => sfx('lid', tAt), 820);
    if (r.s === 'roll') { sfx('cloth', { ...o, vol: .6 }); }
    if (r.s === 'shat') { setTimeout(() => sfx('tick', { ...tAt, vol: .5 }), 300); setTimeout(() => sfx('shattaf', tAt), 450); }
    if (r.s === 'paper') setTimeout(() => sfx('tpaper', tAt), 450);
    if (r.s === 'flush') { setTimeout(() => sfx('tick', { ...tAt, vol: .6 }), 380); setTimeout(() => sfx('flush', tAt), 450); setTimeout(() => sfx('refill', tAt), 4200); }
    if (r.s === 'soap') setTimeout(() => sfx('squash', { ...o, vol: .45 }), 450);
    if (r.s === 'wash') { const k = 'wcw' + (uidOf(c) || 'x'); ctx.loopOn(k, 'faucet', { at: o.at, far: 9 }); setTimeout(() => ctx.loopOff(k), 3300); }
    if (r.s === 'dry') sfx('cloth', { ...o, vol: .55 });
    if (r.s === 'spray') { [700, 1250, 1800].forEach(ms => setTimeout(() => sfx('aerosol', tAt), ms)); }
  }
  function foamOf(c) {
    let f = foams.get(c);
    if (!f) {
      f = new THREE.Group(); const fm = M('#ffffff', { roughness: .9 });
      for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + Math.random() * .01, 8, 6), fm); b.position.set((Math.random() - .5) * .09, (Math.random() - .5) * .04, (Math.random() - .5) * .06); f.add(b); }
      f.visible = false; ctx.scene.add(f); foams.set(c, f);
    }
    return f;
  }
  function pose3(c, r, t, dt, lidHand) {
    const f = foams.get(c); if (f) f.visible = false;
    if (!c.model || !c.armIK || !c.root) return;
    const tt = r ? (t - r.t0) / (window.__wcSlow || 1) : 0, s = r ? r.s : null;
    const bend = k => { c.lean('Bip01_Spine', fw, .3 * k); c.lean('Bip01_Spine1', fw, .32 * k); };
    // يوطّي بركبه (الرجلين ثابتين على الأرض)
    const squat = k => {
      if (!c.legIK || k <= .01) return;
      const fL = c.model.getObjectByName('Bip01_L_Foot'), fR = c.model.getObjectByName('Bip01_R_Foot'); if (!fL || !fR) return;
      const pL = fL.getWorldPosition(new THREE.Vector3()), pR = fR.getWorldPosition(new THREE.Vector3());
      c.body.position.y -= .26 * k; c.body.position.z -= .04 * k; c.root.updateMatrixWorld(true);
      const pl = fw.clone().add(new THREE.Vector3(0, .15, 0));
      c.legIK('L', pL, pl); c.legIK('R', pR, pl);
    };
    const fw = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)), rt = new THREE.Vector3(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
    const Tt = I.toilet.obj, Sk = I.bsink && I.bsink.obj;
    if (c.mode === 'wcbolt') {
      const d = ctx.doors().door('bath'); if (!d || !d.bolt) return;
      W(d.bolt, 0, 0, 0, _b); _b.z -= .03;
      reach(c, 'R', _b, env(tt, .95, .35), poleOf(c, 'R', -1, -.2));
      return;
    }
    if (c.mode === 'wcstand' && Tt) {
      if (s === 'up' || s === 'down') {
        W(lid, 0, .03, .4, _b);
        squat(env(tt, 1.0, .35)); bend(1.5 * env(tt, 1.0, .35));
        reach(c, 'R', _b, env(tt, 1.0, .3), poleOf(c, 'R', -.6, -.2));
      } else if (s === 'roll') {
        // الستاند على شماله: بيوطّي ويميل شمال ويحط اللفة بإيده الشمال
        const e = env(tt, 1.2, .35);
        squat(.8 * e); bend(.7 * e); c.lean('Bip01_Spine1', rt.clone().negate(), .22 * e);
        W(holder, .075, .64, 0, _b);
        reach(c, 'L', _b, e, poleOf(c, 'L', -1, -.2));
      } else if (s === 'flush') {
        const e = env(tt, 1.2, .3);
        squat(.5 * e); bend(1.5 * e);
        W(btn, -.06, 0, .02, _b); _b.y -= sm((tt - .45) / .25) * (1 - sm((tt - .8) / .2)) * .03;   // بيدوس على دراع السيفون
        btn.rotation.z = (tt > .45 && tt < 1.0) ? .35 : 0;
        reach(c, 'R', _b, e, poleOf(c, 'R', -.6, -.2));
      } else if (s === 'spray') {
        // يمسك المعطر من فوق التانك ويرش في الهوا ويرجّعه
        const e = env(tt, 2.5, .45);
        W(Tt, .135, .87, -.25, _a);
        const hd = headOf(c); if (!hd) return; hd.getWorldPosition(_b); _b.addScaledVector(fw, .32).addScaledVector(rt, .12); _b.y += .12 + Math.sin(tt * 3) * .05;
        const tgt = _a.clone().lerp(_b, sm((tt - .4) / .4) * (1 - sm((tt - 2.0) / .4)));
        reach(c, 'R', tgt, e, poleOf(c, 'R', -.8, -.3));
        const hand = handOf(c, 'R');
        if (e > .7 && tt > .5 && tt < 2.1 && hand) {
          hand.getWorldPosition(_h); Tt.worldToLocal(can.position.copy(_h).add(_a.set(0, -.04, 0)));
          if (tt > .75 && tt < 1.95) puffMist(_h.clone().add(_a.set(0, .1, 0)), fw);
        } else can.position.copy(canHome);
      }
      return;
    }
    if (c.mode === 'toilet' && Tt) {
      if (s === 'shat') { const e = env(tt, 2.3, .4); c.lean('Bip01_Spine1', rt, .16 * e); W(valve, 0, 0, .04, _b); reach(c, 'R', _b, e, poleOf(c, 'R', -1, -.4)); }
      if (s === 'paper') { c.lean('Bip01_Spine1', rt, .12 * env(tt, 1.6, .35)); W(holder, .075, .62, .03, _b); _b.y += Math.sin(tt * 7) * .02 * (tt > .5 && tt < 1.4 ? 1 : 0); reach(c, 'R', _b, env(tt, 1.6, .35), poleOf(c, 'R', -1, -.4)); }
      return;
    }
    if (c.mode === 'handwash' && Sk) {
      bend(.85);
      if (s === 'soap') {
        W(pump, 0, .04, .0, _a); W(pump, 0, -.02, .06, _b);
        reach(c, 'R', _a, env(tt, 1.0, .3), poleOf(c, 'R', -.6, -.2));
        reach(c, 'L', _b, env(tt, 1.0, .3), poleOf(c, 'L', -1, -.3));
        if (Math.abs(tt - .55) < .12) pump.position.y = .11 - .012; else pump.position.y = .11;
      } else if (s === 'wash') {
        const e = env(tt, 3.3, .35), a = tt * 9;
        W(Sk, 0, .92, .07, _b);
        const R = _b.clone().addScaledVector(rt, .035 + Math.cos(a) * .02).add(_a.set(0, Math.sin(a) * .015, 0));
        const Lh = _b.clone().addScaledVector(rt, -.035 - Math.cos(a) * .02).add(_a.set(0, -Math.sin(a) * .015, 0));
        reach(c, 'R', R, e, poleOf(c, 'R', -1, -.3)); reach(c, 'L', Lh, e, poleOf(c, 'L', -1, -.3));
        if (tt < 2.2) { const fo = foamOf(c); fo.visible = true; fo.position.copy(_b); fo.rotation.y = a * .3; }
      }
      return;
    }
    if (c.mode === 'handdry' && Sk && towel) {
      const e = env(tt, 2.2, .35), a = tt * 8;
      bend(.55 * e);
      W(towel, 0, -.12, .05, _b);
      reach(c, 'R', _b.clone().addScaledVector(rt, .04).add(_a.set(0, Math.sin(a) * .04, 0)), e, poleOf(c, 'R', -1, -.3));
      reach(c, 'L', _b.clone().addScaledVector(rt, -.04).add(_a.set(0, -Math.sin(a) * .04, 0)), e, poleOf(c, 'L', -1, -.3));
      towel.rotation.x = -.15 * e * (1 + Math.sin(a) * .4); towel.rotation.z = Math.sin(a) * .06 * e;
      return;
    }
    if (c === me() && noseT > 0 && c.mode === 'idle') {
      noseT -= dt; const hd = headOf(c);
      if (hd) { hd.getWorldPosition(_b); _b.addScaledVector(fw, .12).y -= .02; reach(c, 'R', _b, Math.min(1, noseT / .3, (2.2 - noseT) / .3), poleOf(c, 'R', -1, -.2)); }
      return;
    }
    // التململ: الحمام هيتملي، أو مستني برّه والحمام مشغول
    if (c.mode !== 'idle' || c.pose || c.carry || c.holdBoth) return;
    const b = blOf(c), lk = lockOf(), d = ctx.doors && ctx.doors() && ctx.doors().door('bath');
    const waiting = !!lk && lk !== uidOf(c) && d && Math.hypot(c.pos.x - d.cx, c.pos.z - (d.z + .6)) < 2.2;
    const stg = blStage(b);
    if (!stg && !(waiting && b >= 50)) return;
    const k = stg >= 2 || (waiting && b >= 50) ? 1 : .45;
    const ph = c.t * (k > .5 ? 7.5 : 3.2);
    c.body.position.y += Math.abs(Math.sin(ph)) * .018 * k;
    c.body.rotation.y += Math.sin(ph * .5) * .06 * k;
    c.lean('Bip01_Spine1', fw, .08 * k + Math.sin(ph * .5) * .02);
    if (k > .5) {
      // الإيدين مضمومين قدّام
      const base = c.root.localToWorld(_b.set(0, 1.0, .2));
      reach(c, 'R', base.clone().addScaledVector(rt, .03), 1, poleOf(c, 'R', -1, -.2));
      reach(c, 'L', base.clone().addScaledVector(rt, -.03), 1, poleOf(c, 'L', -1, -.2));
    }
  }
  // رشة المعطر: نقط بمبي بتطلع من البخاخة وتختفي
  function puffMist(at, dir) {
    const P = mist.userData.p;
    for (let i = 0; i < 2; i++) if (P.length < 60) P.push({ p: at.clone(), v: dir.clone().multiplyScalar(.6 + Math.random() * .4).add(new THREE.Vector3((Math.random() - .5) * .3, .2 + Math.random() * .2, (Math.random() - .5) * .3)), l: 1.4 });
  }
  function mistTick(dt) {
    const P = mist.userData.p, arr = mist.geometry.attributes.position.array;
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.l -= dt; if (q.l <= 0) { P.splice(i, 1); continue; } q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - dt * 1.5); }
    for (let i = 0; i < 60; i++) { const q = P[i]; if (q) { arr[i * 3] = q.p.x; arr[i * 3 + 1] = q.p.y; arr[i * 3 + 2] = q.p.z; } else { arr[i * 3] = 0; arr[i * 3 + 1] = -50; arr[i * 3 + 2] = 0; } }
    mist.geometry.attributes.position.needsUpdate = true; mist.visible = P.length > 0;
  }

  const dbg = () => ({ lastReach, myRec: (() => { const r = recs.get(me()); return r ? [r.s, r.n, +((clk - r.t0)).toFixed(2)] : null; })(), clk: +clk.toFixed(2), bl: +bl.toFixed(2), fastT: Math.round(fastT), step, stepN, flowOn: flowOn(), tok: tokOn, flow, expect, camHold: camHold(), camHoldOn, left: left(), spare: spare(), smell: smellOn(), lid: lid ? +lid.rotation.x.toFixed(2) : null, sign: sign ? sign.visible : null, lock: lockOf(), wc, roll: roll ? +roll.scale.x.toFixed(3) : null, recs: [...recs.entries()].map(([c, r]) => [c.mode, r.s, r.n]), asking: !!sprayAsk, can: can ? can.position.toArray().map(v => +v.toFixed(2)) : null, mist: mist ? mist.userData.p.length : 0 });
  const setBl = v => { bl = v; warned = blStage(v); pubWc(); };
  const testPose = (kind, obj, sp, s) => { pose(kind, obj, sp, s, ''); expect = null; };   // للتجربة بس
  return { testPose, update, act, use, onKnock, onEvent, cam, camHold, blOf, dbg, setBl, stage: () => blStage(bl), busy: () => flowOn() || (!!waitTok && waitTok === flow) };
}
