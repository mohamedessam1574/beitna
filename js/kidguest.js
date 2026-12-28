// 🤱 الضيوف بيشيلوا إيلين بجد (نسخة 208، طلب محمد): الضيف يفتح إيديه ويقول «هاتها»، وتتسلّم من إيد لإيد، أو يوطّي ويشيلها من الأرض.
// رضيعة نايمة في حضنه، وأكبر شوية على جنبه أو على حجره، ولو كبرت خالص بتحضنه وتقعد جنبه. يهزّها ويلاعبها ويبوس راسها، وهي بتتعود عليه زيارة بعد زيارة.
// مين شايلها حقيقة واحدة متسجلة (baby/holder + baby/gh) والحركة كلها على الساعة المشتركة، فالموبايلين شايفين نفس اللحظة. ولو أي حاجة قطعت بترجع لوحدها.
import * as THREE from 'three';
import { sfx } from './audio.js?v=226';
import { fitSeat } from './avatar.js?v=226';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI;
const UP = V(0, 1, 0), DN = V(0, -1, 0), pick = a => a[Math.random() * a.length | 0];
const TK = 2.1, LF = 2.8, PUT = 2.0, HUG = 5.2, SIT = 46;   // ثواني: من إيد لإيد، من الأرض، على الأرض، الحضن، القعدة جنبه
const CARRY = 60;   // لحد 5 سنين بتتشال، وبعدها بتحضنه وتقعد جنبه
const DUR = { take: TK, back: TK, lift: LF, put: PUT, hug: HUG, beside: SIT };

/* ---------------- الكلام ---------------- */
const TITLE = { momM: 'تيتة', momF: 'تيتة', friendM: 'عمو', friendF: 'طنط', neighbor: 'طنط', uncle: 'خالو', maid: 'دادة' };
// {K} اسمها، {T} الضيف نفسه (تيتة، خالو…)، {P} اللي بيكلمه، [بنت|ولد] على إيلين، <ست|راجل> على الضيف، (ليها|ليه) على اللي بيكلمه
const SAY = {
  ask: { momM: ['هاتوا {K} في حضن {T} 🥹', 'وحشتني {K}، هاتوها أشيلها شوية ❤️'], momF: ['هاتوا حبيبة {T} في حضني 😍', 'إيدي بتاكلني عليها، هاتوها 🥹'], friendM: ['هات {K} يا {M}، عمو عايز يشيلها 😄'], friendF: ['هاتيها يا {F}، خليني أشيلها شوية 😍'], neighbor: ['هاتيها يا حبيبتي أشيلها عنك شوية 🤲'], uncle: ['هاتوا {K} لخالو 😄'] },
  got: { momM: ['بسم الله ما شاء الله، [تقلت|تقل] يا ولاد 😍'], momF: ['تعالي يا روح {T} 🥹❤️'], friendM: ['أنا كدا شايل[ها|ه] صح يا جماعة؟ 😅', 'أهلاً يا بطل[ة|] 😄'], friendF: ['يا خراشي على الريحة الحلوة 😍'], neighbor: ['بسم الله، ربنا يحفظ[ها|ه] 🤲'], uncle: ['تعالي لخالو يا قمر 😄'] },
  come: ['[تعالي|تعالى] يا {K}، [تعالي|تعالى] ل{T} 🤗', '[تعالي|تعالى] يا روح قلبي 🤗'],
  coo: ['يا قمر يا قمر 🥰', 'مين حبيب[ة|] {T}؟ 😘', 'ما شاء الله، [بتضحكلي|بيضحكلي] 😍', 'نونو نونو يا حلو[ة|] 🎵', 'شبه {M} بالظبط 😄', '[واخدة|واخد] عينيكي يا {F} 🥹'],
  play: ['بخ! 🙈', 'فين مناخيرك؟ أهي! 👃😂', 'سقّف[ي|] لـ{T}! 👏'],
  shy: ['[مكسوفة مني|مكسوف مني] يا ناس 😂', 'متتكسف[يش|ش]، دا أنا {T} ☺️'],
  cry: ['لأ لأ، متعيّط[يش|ش] يا قلبي 🥺', 'معلش، لسه [متعرفنيش|ميعرفنيش] 🥺'],
  b_new: ['[عايزاكم|عايزكم] انتو، خدو[ها|ه] يا ولاد 😅', 'لسه [بتتكسف|بيتكسف] مني، المرة الجاية [هتاخد|هياخد] عليّا 😊'],
  b_h: ['خدوا {K}، شكل[ها جعانة|ه جعان] 🍼'], b_s: ['[بتفرك|بيفرك] في عين[يها|يه]، [عايزة تنام|عايز ينام] 😴'], b_c: ['شكل[ها محتاجة تتغيّر|ه محتاج يتغيّر] يا ولاد 😅'], b_f: ['[زهقت|زهق] مني، [عايزاكم|عايزكم] انتو 😄'],
  b_bye: ['خدو[ها|ه] بقى، أنا <ماشية|ماشي> يا حبايبي ❤️'], give: ['اتفضل(ي|)، خلي بالك من[ها|ه] ❤️', 'روح[ي|] ل{Q} يا روحي 😘'],
  hug: ['تعالي في حضني يا كبيرة 🤗', 'وحشتيني يا {K} ❤️'], hugm: ['تعالى في حضني يا كبير 🤗', 'وحشتني يا {K} ❤️'],
  beside: ['اقعد[ي|] جنبي احك[ي|]لي عملت[ي|] إيه في المدرسة 😊', 'كبرت[ي|] أوي يا {K} 😍'],
};
const ME = { give: { f: ['اتفضلي يا {S}، {K} أهي 🥰', 'خدي يا {S}، بالراحة عليها ☺️'], m: ['اتفضل يا {S}، {K} أهي 🥰', 'خد يا {S}، بالراحة عليها ☺️'] }, take: { f: ['هاتيها يا {S} 🤗', 'تعالي يا روحي، تعبتي {S} 😄'], m: ['هاتها يا {S} 🤗', 'تعالي يا روحي، تعبتي {S} 😄'] } };

/* ---------------- الوصول بالإيد لنقطة بالتدريج ---------------- */
const _a = V(), _b = V(), _c = V(), _d = V();
const bp = (H, n, o = V()) => { const b = H.model.getObjectByName('Bip01_' + n); return b ? b.getWorldPosition(o) : o.copy(H.pos); };
function reach(H, side, s, w) {   // s = {P نقطة المسك، f ناحية الصوابع، n بطن الكف، o ناحية الكوع، g قفلة}
  if (w < .01 || !H.rb || !H.model || !H.armIK) return;
  const f = _a.copy(s.f).normalize(), p = _b.copy(s.n); p.addScaledVector(f, -p.dot(f)).normalize(); const W = V().copy(s.P).addScaledVector(f, -.085).addScaledVector(p, -.03), F = f.clone(), N = p.clone();
  let pole = s.o.clone().normalize();
  if (w < .995) { const h = bp(H, side + '_Hand'), e = bp(H, side + '_Forearm'), S = bp(H, side + '_UpperArm'), d = h.clone().sub(S).normalize(), q = e.sub(S); q.addScaledVector(d, -q.dot(d)); if (q.lengthSq() > 1e-5) pole = q.normalize().lerp(pole, w).normalize(); W.lerpVectors(h, W, w); }
  if (!H.armIK(side, W, pole)) return; H.handTo(side, F, N, w); H.grip(side, (s.g ?? .3) * w + .12 * (1 - w));
}
// مكان نقطة على جسمها وهي في الوضع T (p وسطها، yaw، pitch)
const loc = (T, x, y, z, o = V()) => o.set(x, y, z).applyAxisAngle(_c.set(1, 0, 0), T.pitch || 0).applyAxisAngle(UP, T.yaw).add(T.p);
const ax = H => { const y = H.yaw + (H._ease && H.body ? H.body.rotation.y : 0), s = Math.sin(y), c = Math.cos(y); return { y, f: V(s, 0, c), l: V(c, 0, -s) }; };
const mix = (A, B, k, up = 0) => { const o = { p: A.p.clone().lerp(B.p, k), yaw: A.yaw + wrap(B.yaw - A.yaw) * k, pitch: lerp(A.pitch || 0, B.pitch || 0, k) }; o.p.y += Math.sin(clamp(k) * PI) * up; return o; };
const mixS = (a, b, k) => ({ P: a.P.clone().lerp(b.P, k), f: a.f.clone().normalize().lerp(b.f.clone().normalize(), k), n: a.n.clone().normalize().lerp(b.n.clone().normalize(), k), o: a.o.clone().normalize().lerp(b.o.clone().normalize(), k), g: lerp(a.g, b.g, k) });

/* ---------------- الأوضاع: كل وضع بيقول هي فين وإيدين اللي شايلها فين ---------------- */
// رضيعة: نايمة في حضنه وراسها على كوعه (sd = ناحية الراس: 1 شماله، -1 يمينه)
function cradle(H, c, sd) {
  const { y, f, l } = ax(H), S = bp(H, 'Spine'), h = c.h, W = (x, u, z) => S.clone().addScaledVector(l, x * sd).addScaledVector(f, z).setY(S.y + u);
  const bx = .10 - h * .26, bz = .17 + h * .125, by = .15, bk = h * .085, h1 = sd > 0 ? 'L' : 'R', h2 = sd > 0 ? 'R' : 'L', D = (x, u, z) => V(0, u, 0).addScaledVector(l, x * sd).addScaledVector(f, z);
  return { p: W(bx, by, bz), yaw: y - PI / 2 * sd, pitch: .16, [h1]: { P: W(bx + h * .30, by - bk + .02, bz + .01), f: D(-.85, 0, .45), n: D(0, 1, -.3), o: D(.6, -1, -.2), g: .3 }, [h2]: { P: W(bx - h * .02, by - bk - .03, bz + .01), f: D(.85, 0, .45), n: D(0, 1, -.3), o: D(-.6, -1, -.2), g: .3 } };
}
// على جنبه الشمال: قاعدة على دراعه وإيده التانية على ضهرها
function hip(H, c) {
  const { y, f, l } = ax(H), S = bp(H, 'Spine'), h = c.h, W = (x, u, z) => S.clone().addScaledVector(l, x).addScaledVector(f, z).setY(S.y + u), D = (x, u, z) => V(0, u, 0).addScaledVector(l, x).addScaledVector(f, z);
  const bx = .15 + h * .03, bz = .145 + h * .075, by = .10;
  return { p: W(bx, by, bz), yaw: y - 2.35, pitch: 0, L: { P: W(bx - .02, by - h * .105 - .01, bz + .06), f: D(-.75, .1, .65), n: D(0, 1, 0), o: D(.7, -1, -.3), g: .35 }, R: { P: W(bx - .01 + h * .02, by + h * .20, bz + h * .13 + .01), f: D(.86, .2, -.35), n: D(-.55, 0, -.85), o: D(-.8, -.9, .1), g: .3 } };
}
// قاعد وهي على حجره بالجنب: دراعه اليمين ورا ضهرها والشمال على رجليها
function lap(H, c, sd = 1) {   // sd: رجليها ناحية شماله (1) أو يمينه (-1)
  const { y, f, l: l0 } = ax(H), l = l0.clone().multiplyScalar(sd), h = c.h, M = c.L || { lu: h * .2, sh: h * .3, sw: h * .1 }, A = bp(H, 'L_Thigh').add(bp(H, 'R_Thigh')).multiplyScalar(.5), K = bp(H, 'L_Calf').add(bp(H, 'R_Calf')).multiplyScalar(.5);
  const wide = H.g === 'f' ? .235 : .25, long = h > .86, bx = long ? clamp(wide - M.lu * .80, -.15, .05) : -.05, r = (H.g === 'f' ? .078 : .082) + (H._skirt || 0), s = .50 + clamp(h - .8) * .12, P = A.clone().lerp(K, s);
  const p = P.clone().addScaledVector(l, bx - .06 * h); p.y = P.y + r + (c.bum || h * .08);
  const T = { p, yaw: y + (PI / 2 - .22) * sd, pitch: 0, sd }, back = sd > 0 ? 'R' : 'L', fr = sd > 0 ? 'L' : 'R';
  T[back] = { P: loc(T, -.01 * sd, M.sh * .72, -.115 * h), f: V().copy(f).addScaledVector(l, .25), n: l.clone().addScaledVector(f, .1), o: V(0, -.8, 0).addScaledVector(l, -.8).addScaledVector(f, -.3), g: .28 };
  T[fr] = { P: loc(T, .0, .055 * h + .012, long ? M.lu * .62 : M.lu * .9), f: l.clone().negate().addScaledVector(f, .25), n: DN.clone(), o: V(0, -.6, 0).addScaledVector(l, .9), g: .22 };
  return T;
}
// ماسكها من تحت باطها (أو من وسطها) وهي مرفوعة أو واقفة: كل إيد من ناحية
function under(H, c, T, low, near = 0) {
  const { f, l } = ax(H), M = c.L || { sh: c.h * .3, sw: c.h * .1 }, X = V(Math.cos(T.yaw), 0, -Math.sin(T.yaw)), sg = X.dot(l) >= 0 ? 1 : -1, o = {};
  for (const [s, k] of [['L', 1], ['R', -1]]) { const x = X.clone().multiplyScalar(k * sg), P = T.p.clone().addScaledVector(x, M.sw * (low ? .92 : 1.02) + .012).addScaledVector(f, -near); P.y += M.sh * (low ? .40 : .80); o[s] = { P, f: f.clone().addScaledVector(l, -k * .18).addScaledVector(UP, .12), n: x.clone().negate(), o: V(0, -.8, 0).addScaledVector(l, k * .75), g: .3 }; }
  return o;
}
// رضيعة وهي بتتنقل: إيد تحت راسها وضهرها وإيد تحت قعدتها
function below(H, c, T, inner, near) {
  const { f, l } = ax(H), h = c.h, Z = V(-Math.sin(T.yaw), 0, -Math.cos(T.yaw)), sg = Z.dot(l) >= 0 ? 1 : -1, o = {};
  for (const [s, k] of [['L', 1], ['R', -1]]) { const hd = k * sg > 0, P = loc(T, 0, -h * .085 - .012, hd ? -h * (inner ? .16 : .34) : h * (inner ? .03 : .17)).addScaledVector(f, -near); o[s] = { P, f: f.clone().addScaledVector(l, -k * .15), n: UP.clone(), o: V(0, -1, 0).addScaledVector(l, k * .7), g: .22 }; }
  return o;
}
// فاتح إيديه: «هاتها»
function openArms(H, t) {
  const { f, l } = ax(H), S = bp(H, 'Spine1'), o = {}; for (const [s, k] of [['L', 1], ['R', -1]]) o[s] = { P: S.clone().addScaledVector(f, .40).addScaledVector(l, k * (.21 + Math.sin(t * 2.4) * .012)).setY(S.y - .02 + Math.sin(t * 2.4 + k) * .015), f: f.clone().addScaledVector(l, k * .12).addScaledVector(UP, .22), n: UP.clone().addScaledVector(l, -k * .55), o: V(0, -1, 0).addScaledVector(l, k * .7), g: .1 }; return o;
}
const arms = (H, S, w) => { for (const s of ['L', 'R']) if (S[s]) reach(H, s, S[s], typeof w === 'number' ? w : w[s]); };

export function initKidGuest(ctx, B) {
  const { net, world, scene, grid } = ctx, now = () => net.now(), G = () => ctx.guests && ctx.guests(), b = () => B.b();
  let R = null, stl = null, askUp = {}, brT = 0, bad = 0, ret = null, tok = 0, kissN = -1, cryT = 0, fxN = -1, ctl = false, gifts = {};
  const gh = () => b().gh || null, info = () => { const g = G(); return g && g.info(); }, ready = () => { const g = G(); return !!(g && g.ready && g.ready()); };
  const age = h => (now() - h.t) / 1000;
  // السجل ده لسه صح؟ (نفس الزيارة ونفس الضيف)
  const ok = h => { const v = info(); return !!(h && v && v.id === h.v && v.st === 'in' && v.g && v.g[h.i]); };
  const idx = () => { const h = b().holder; return typeof h === 'string' && /^guest\d$/.test(h) ? +h[5] : null; };
  const on = () => idx() !== null && ok(gh()) && gh().i === idx();   // ضيف شايلها دلوقتي
  const chr = i => { const g = G(); return g ? g.char(i) : null; };
  const doing = () => { const h = gh(); return h && age(h) < DUR[h.ph] && age(h) > -1 && ok(h) ? h : null; };   // حركة ماشية
  // مين شايلها: ضيف، أو لسه بينزّلها
  function holder() { const h = gh(); if (on()) return chr(h.i); if (h && h.ph === 'put' && !b().holder && doing()) return chr(h.i); return null; }
  const charBy = u => ctx.charOf(u), vars = i => info().g[i], fem = () => b().g === 'f';
  const nmP = u => u === net.uid ? ctx.myName() : ctx.partner()?.data?.name || 'حبيبك';
  function fmt(s, i, u) {
    const d = vars(i), gf = d.g === 'f', pg = (u && u !== net.uid ? ctx.partner()?.data?.g : ctx.myG()) === 'f', T = TITLE[d.k] || '';
    return s.replace(/\[([^|\]]*)\|?([^\]]*)\]/g, (_, a, c) => (fem() ? a : c)).replace(/<([^|]*)\|([^>]*)>/g, (_, a, c) => (gf ? a : c)).replace(/\(([^|)]*)\|([^)]*)\)/g, (_, a, c) => (pg ? a : c)).replace(/\{K\}/g, B.name()).replace(/\{T\}/g, T).replace(/\{M\}/g, d.M || 'العريس').replace(/\{F\}/g, d.F || 'العروسة').replace(/\{Q\}/g, pg ? 'ماما' : 'بابا').replace(/\{S\}/g, shortOf(i));
  }
  const shortOf = i => { const d = vars(i), mine = d.k === 'momM' && ctx.myG() === 'm' || d.k === 'momF' && ctx.myG() === 'f'; return mine ? 'ماما' : d.k === 'momM' || d.k === 'momF' || d.k === 'neighbor' ? 'طنط' : d.k === 'uncle' ? 'خالو' : d.X || d.n; };
  const say = (i, k, u) => { const L = SAY[k], d = vars(i), a = Array.isArray(L) ? L : L[d.k] || L.momM; let x = pick(a); if (!fem()) x = x.replace(/هاتوها/g, 'هاتوه').replace(/هاتيها/g, 'هاتيه').replace(/أشيلها/g, 'أشيله').replace(/يشيلها/g, 'يشيله').replace(/حبيبة/g, 'حبيب').replace(/عليها/g, 'عليه').replace(/تعالي /g, 'تعالى '); G().post(i, fmt(x, i, u)); };
  const meSay = (k, i) => { const d = vars(i); let x = pick(ME[k][d.g === 'f' ? 'f' : 'm']); if (!fem()) x = x.replace(/أهي/g, 'أهو').replace(/عليها/g, 'عليه').replace(/هاتيها/g, 'هاتيه').replace(/هاتها/g, 'هاته').replace(/تعالي /g, 'تعالى ').replace(/تعبتي/g, 'تعبت'); G().postMe(fmt(x, i)); };

  /* ---------------- بتتعود عليه ---------------- */
  const who = i => { const d = vars(i); return d.k === 'momM' || d.k === 'momF' || d.k === 'neighbor' ? d.k : d.k + '_' + (d.X || 'x'); };
  const know = i => (b().know && b().know[who(i)]?.n || 0) + (vars(i).k.startsWith('mom') ? 2 : 0);
  // تيتة من الأول حبيبتها. الغريب: أول مرة بتعيّط (من 7 شهور لسنتين) أو تتكسف، وبعدين تتكسف شوية، وبعدين تضحكله
  function react(i) { const m = B.months(), k = know(i); return m < 6.5 || k >= 2 ? 'love' : k === 1 ? 'warm' : m < 24 ? 'cry' : 'shy'; }
  const learn = i => { const v = info(); if (!v) return; net.tx('baby/know/' + who(i), cur => cur && cur.v === v.id ? undefined : { n: Math.min(9, (cur?.n || 0) + 1), v: v.id }); };
  // وشها وهي معاه، على حسب بقالها قد إيه
  function feel(h) { const t = age(h), r = h.r || 'love'; if (r === 'cry') return t < 4.5 ? 'shy' : 'cry'; if (r === 'shy') return t < 40 ? 'shy' : 'ok'; if (r === 'warm') return t < 13 ? 'shy' : 'smile'; return 'smile'; }

  /* ---------------- كل فريم: هي والضيف ---------------- */
  // أول لقطة من الحركة: هي فين دلوقتي بالظبط
  function begin(h, c) {
    c.root.updateMatrixWorld(true); const pp = c.cur ? c.cur.pp.clone() : V(0, h.ph === 'lift' && c.L ? c.L.hip : 0, 0); let T = { p: pp.applyQuaternion(c.root.quaternion).add(c.was || c.root.position), yaw: c.yaw, pitch: 0 };
    const hy = B.stage() === 'crawl' ? c.bum || c.h * .09 : c.L ? c.L.hip : c.h * .5; if (h.ph === 'lift' && h.x !== undefined && (Math.hypot(T.p.x - h.x, T.p.z - h.z) > .8 || age(h) > .7)) T = { p: V(h.x, B.floor(h.x, h.z) + hy, h.z), yaw: h.yw || 0, pitch: 0 };
    R = { t: h.t, ph: h.ph, T0: T, late: age(h) > .7 }; stl = null;
  }
  function set(c, T) { c.pelv = c._pv || (c._pv = V()); c.pelv.copy(T.p); c.yaw = c.targetYaw = T.yaw; c.root.rotation.set(T.pitch || 0, T.yaw, 0, 'YXZ'); c.pinned = true; if (c.cur) c.root.position.copy(c.pelv).sub(_a.copy(c.cur.pp).applyQuaternion(c.root.quaternion)); }
  const styleOf = (H, c, m, nap) => (m < 6.5 || (nap && m < 15)) ? 'cradle' : H.pose && !H._ease && (H.mode === 'sit' || H.mode === 'watch') ? 'lap' : 'hip';
  const place = (H, c, st) => st === 'cradle' ? cradle(H, c, -1) : st === 'lap' ? lap(H, c, sideFree(H)) : hip(H, c);
  // لو في حد قاعد على شماله: رجليها تنزل من الناحية التانية
  const sat = [], sideFree = H => { sat.length = 0; const g = G(); if (g) for (const q of g.chars()) sat.push(q.char || q); for (const q of ctx.allChars()) if (!sat.includes(q)) sat.push(q); const { f, l } = ax(H); let a = 0, z = 0; for (const q of sat) if (q && q !== H && q.pose && q.model && q.root.visible) { const dx = q.pos.x - H.pos.x, dz = q.pos.z - H.pos.z, s = dx * l.x + dz * l.z, k = Math.abs(dx * f.x + dz * f.z); if (k < .7 && Math.abs(s) > .2 && Math.abs(s) < 1.05) s > 0 ? a = 1 : z = 1; } return a && !z ? -1 : 1; };
  const flags = (c, st) => { c.cradled = st === 'cradle'; c.hip = st === 'hip'; c.lap = st === 'lap'; c.lifted = st === 'up'; };
  const toC = (H, c) => { const y = Math.atan2(c.pelv.x - H.pos.x, c.pelv.z - H.pos.z); return V(Math.sin(y), 0, Math.cos(y)); };

  // hold: الحالة العادية وهي معاه
  function steady(c, H, h, m, nap, dt) {
    const t = age(h) - DUR[h.ph], st = styleOf(H, c, m, nap), f = feel(h), cry = f === 'cry', { l, f: fw } = ax(H), stand = !H.pose && H.mode !== 'walk';
    // بيعمل إيه دلوقتي: كل 7 ثواني حاجة، والاتنين بيحسبوها من نفس الوقت
    const k = Math.floor(t / 7), u = t - k * 7, seq = cry ? ['rock', 'rock'] : nap ? ['rock', 'rest'] : m < 3 ? ['rest', 'kiss', 'rock', 'rock'] : ['rest', 'play', 'kiss', 'rock', 'rest', 'play'], w = sm(Math.min(u / .9, (6.6 - u) / .9)); let act = H.mode === 'walk' || t < 0 || (B.feed && B.feed()) ? 'rest' : B.rock && B.rock() ? 'rock' : seq[k % seq.length];
    let bob = 0, sway = 0; if (act === 'rock') { sway = Math.sin(t * (cry ? 3.0 : 2.1)) * w; H.lean('Bip01_Spine', l, sway * (stand ? .075 : .05)); bob = Math.abs(Math.sin(t * (cry ? 3.0 : 2.1))) * .010 * w; }
    if (st === 'lap') { const bk = clamp((c.h - .66) * .75, 0, .24) * (H.g === 'f' ? 1 : .6); H.lean('Bip01_Spine', fw, -bk * .5); H.lean('Bip01_Spine1', fw, -bk * .5); }   // راسها قدام وشه: بيسند لورا
    const T = place(H, c, st), key = st + (T.sd || ''); flags(c, st);
    // من وضع لوضع بالراحة (قعد أو قام وهي معاه)
    if (stl && stl.st !== key) { stl = { st: key, k: 0, o: stl.last, s: stl.S }; } else if (!stl) stl = { st: key, k: 1 };
    let Q = T; if (stl.k < 1) { stl.k = Math.min(1, stl.k + dt / .7); const e = sm(stl.k), O = { p: stl.o.p.clone().applyAxisAngle(UP, ax(H).y).add(H.pos), yaw: ax(H).y + stl.o.yaw, pitch: stl.o.pitch }; Q = { ...mix(O, T, e), L: T.L, R: T.R }; Q.L = { ...T.L, P: T.L.P.clone().add(Q.p).sub(T.p) }; Q.R = { ...T.R, P: T.R.P.clone().add(Q.p).sub(T.p) }; }
    { const y = ax(H).y; stl.last = { p: Q.p.clone().sub(H.pos).applyAxisAngle(UP, -y), yaw: wrap(Q.yaw - y), pitch: Q.pitch }; }
    Q.p.y += bob; set(c, Q); if (sway) c.root.rotation.z = sway * .05;
    // يبوس راسها: بيميل عليها براحة
    const hd = c.headPos(_d.clone()), d = toC(H, c); let look = .20;
    if (act === 'kiss') { const e = sm(Math.min((u - .6) / 1.1, (3.6 - u) / .9)); if (e > 0) kiss(H, hd, d, e, c); look = lerp(.2, 0, e); if (u > 1.9 && kissN !== k + h.t) { kissN = k + h.t; sfx('kiss', { at: H.pos, vol: .5 }); } }
    H.lean('Bip01_Head', d, look * (nap ? 1.2 : 1) + (act === 'play' ? Math.sin(t * 5) * .06 * w : 0));
    if (st !== 'cradle' || act === 'kiss') faceOff(H, c, hd, d);
    arms(H, Q, 1);
    const fd = B.feed && !nap && B.feed(); if (fd && fd.w > .02 && c.mouthPos) {   // الببرونة: الإيد الفاضية ماسكاها عند بقّها بالظبط
      const s = st === 'lap' ? (T.sd > 0 ? 'L' : 'R') : st === 'cradle' ? 'L' : 'R', z = s === 'L' ? 1 : -1, mp = c.mouthPos(V()), hc = c.headPos(V()), out = mp.clone().sub(hc).normalize().multiplyScalar(st === 'cradle' ? .6 : 1).addScaledVector(UP, st === 'cradle' ? .5 : .34).addScaledVector(l, z * .2).normalize(), P = mp.clone().addScaledVector(out, .085); fd.put(mp, out); reach(H, s, { P, f: out.clone().multiplyScalar(-.35).addScaledVector(l, -z * .8).addScaledVector(fw, .2), n: out.clone().cross(UP).normalize().multiplyScalar(z).addScaledVector(fw, -.6), o: V(0, -.9, 0).addScaledVector(l, .8 * z), g: .75 }, fd.w); c.feel = 'smile'; c.arms = null; c.shy = 0; act = 'feed';
    }
    if (act === 'play' && st !== 'cradle') {   // بيزغزغها: صوابعه على بطنها
      const M = c.L, s = st === 'lap' && T.sd > 0 ? 'L' : 'R', P = loc(Q, Math.sin(t * 9) * .018, M.sh * .42 + Math.cos(t * 7) * .015, .115 * c.h + .012), n = V(-Math.sin(Q.yaw), 0, -Math.cos(Q.yaw)); if (st === 'lap') reach(H, s, { P, f: l.clone().multiplyScalar(-T.sd).addScaledVector(UP, .35), n, o: V(0, -.6, 0).addScaledVector(l, .9 * T.sd), g: .25 + Math.sin(t * 13) * .15 }, w);
    }
    // هي نفسها
    c.shy = f === 'shy' ? 1 : 0; c.arms = cry ? 'eyes' : f === 'shy' ? (st === 'lap' ? 'mouth' : null) : act === 'play' ? (u % 3 < 1.6 ? 'clap' : 'up') : null; if (!nap) c.feel = cry ? 'cry' : f === 'shy' ? 'sad' : act === 'play' && u > 1 ? 'laugh' : 'smile';
    if (!nap && !cry) { c.look = c._lk || (c._lk = V()); bp(H, 'Head', c.look); c.look.y += .06; }
    // صوتها
    if (cry && !nap && (cryT -= dt) <= 0) { cryT = 4.6; sfx('cry', { at: H.pos, vol: .75 }); }
    if (act === 'play' && !cry && f !== 'shy' && u > 1.4 && fxN !== k + h.t) { fxN = k + h.t; sfx(m < 10 ? 'giggle' : 'kidLaugh', { at: H.pos, vol: .8, rate: 1.1 }); }
  }
  // وش الشايل ميدخلش في راسها: الشفايف والمناخير بيقفوا على شعرها بالظبط
  function faceOff(H, c, hd, d) { const r = clamp(.047 + c.h * .064, .07, .102); for (let k = 0; k < 3; k++) { H.root.updateMatrixWorld(true); let n = 0; for (const b of ['MUpperLip', 'MNose', 'MMiddleEyebrow']) { const q = H.model.getObjectByName('Bip01_' + b); if (q) n = Math.max(n, r - q.getWorldPosition(V()).distanceTo(hd)); } const br = H.model.getObjectByName('Bip01_MMiddleEyebrow'), lp = H.model.getObjectByName('Bip01_MUpperLip'); if (br && lp) { const B0 = br.getWorldPosition(V()), h0 = bp(H, 'Head', V()), C = h0.clone().lerp(B0, .35).addScaledVector(B0.clone().sub(lp.getWorldPosition(V())).normalize(), .04); n = Math.max(n, r + (H.g === 'f' ? .108 : .102) - C.distanceTo(hd)); } if (n < .002) return; const a = clamp(n / .42, 0, .35); H.lean('Bip01_Spine1', d, -a * .8); H.lean('Bip01_Head', d, -a * .35); } }
  function kiss(H, hd, d, e, c) { const h0 = bp(H, 'Head'), gap = Math.hypot(hd.x - h0.x, hd.z - h0.z), a = clamp(Math.atan2(gap, Math.max(.12, h0.y - hd.y)) * (c.cradled ? .46 : .55), .15, .75); H.lean('Bip01_Spine1', d, a * .62 * e); H.lean('Bip01_Head', d, a * .85 * e); }

  // وهو موطّي: راسه متدخلش في راسها، فبيسند ضهره لورا على قد اللازم
  // نازل على ركبه: ضهره معدول، ومايل بس على قد ما يوصلها
  function squat(H, c, d, w, y) { const M = c.L || { sh: c.h * .3 }, q = clamp((y + M.sh * .8 - H.pos.y - .26) / .34) * .30 * w; H.lean('Bip01_Spine', d, -q); H.lean('Bip01_Spine1', d, -q); H.lean('Bip01_Head', d, q * .9); }
  function clear(H, c, d) { H.root.updateMatrixWorld(true); const a = bp(H, 'Head', V()), k = c.headPos(V()), dy = Math.abs(a.y + .04 - k.y), w = clamp(1 - (dy - .20) / .16), n = (.255 - ((k.x - a.x) * d.x + (k.z - a.z) * d.z)) * w; if (n > 0) { const q = clamp(n / .46, 0, .75); H.lean('Bip01_Spine', d, -q * .55); H.lean('Bip01_Spine1', d, -q * .5); H.lean('Bip01_Head', d, q * .5); } }
  // حركة التسليم من إيد لإيد، والشيلة من الأرض، والتنزيل
  function moving(c, h, m, nap, dt) {
    const t = age(h), D = DUR[h.ph], u = clamp(t / D), g = chr(h.i); if (!g || !g.model) return false; if (!R || R.t !== h.t || R.ph !== h.ph) begin(h, c);
    const small = m < 6.5 || (nap && m < 15);
    if (h.ph === 'take' || h.ph === 'back') {
      const P = charBy(h.by), far = !P || !P.model || !P.root.visible || Math.hypot(P.pos.x - g.pos.x, P.pos.z - g.pos.z) > 1.7, A = h.ph === 'take' ? P : g, Z = h.ph === 'take' ? g : P; if (far || P.pose) { const q = h.ph === 'take' ? g : P; if (!q || !q.model) return false; const T = h.ph === 'take' ? place(q, c, styleOf(q, c, m, nap)) : small ? cradle(q, c, 1) : hip(q, c); flags(c, h.ph === 'take' ? styleOf(q, c, m, nap) : small ? 'cradle' : 'hip'); const e = sm(t / .6), X = { ...mix(R.T0, T, e), L: T.L, R: T.R }; set(c, X); arms(q, X, e); return true; }
      A.touch = Z.touch = 1; A._tch = Z._tch = now(); const da = V(Z.pos.x - A.pos.x, 0, Z.pos.z - A.pos.z).normalize(), dz = da.clone().negate(); if (!A.pose) A.targetYaw = Math.atan2(da.x, da.z); if (!Z.pose) Z.targetYaw = Math.atan2(dz.x, dz.z);
      // الاتنين بيميلوا على بعض، واللي واقف قدام حد قاعد بيوطّي أكتر
      const e0 = sm(Math.min(u / .3, (1 - u) / .3)), low = Z.pose || A.pose ? 1 : 0; for (const [q, d] of [[A, da], [Z, dz]]) { q.lean('Bip01_Spine', d, (q.pose ? .10 : low ? .30 : .10) * e0); q.lean('Bip01_Spine1', d, (q.pose ? .14 : low ? .22 : .08) * e0); q.lean('Bip01_Head', d, .15 * e0); }
      const stZ = h.ph === 'take' ? styleOf(g, c, m, nap) : small ? 'cradle' : 'hip', TB = stZ === 'cradle' ? cradle(Z, c, h.ph === 'take' ? -1 : 1) : place(Z, c, stZ);
      const s1 = sm(u / .46), s2 = sm((u - .54) / .46), mid = A.pos.clone().lerp(Z.pos, low ? (A.pose ? .42 : .58) : .5); mid.y = Math.max(bp(A, 'Spine').y, bp(Z, 'Spine').y) + (small ? .10 : low ? .06 : .12);
      const TM = { p: mid, yaw: small ? (h.ph === 'take' ? R.T0.yaw : Math.atan2(da.x, da.z) - PI / 2) : Math.atan2(da.x, da.z), pitch: small ? .10 : 0 }; if (small) TM.yaw = R.T0.yaw + wrap(TB.yaw - R.T0.yaw) * .5;
      const T = s2 > 0 ? mix(TM, TB, s2) : mix(R.T0, TM, s1); set(c, T); flags(c, small ? 'cradle' : u < .10 ? (h.ph === 'take' ? 'hip' : R.st0 || (A.pose ? 'lap' : 'hip')) : u < .66 ? 'up' : stZ);
      const gA = small ? below(A, c, T, false, .03) : under(A, c, T, false, .02), gB = small ? below(Z, c, T, true, .03) : under(Z, c, T, true, .02);
      arms(A, gA, sm(1 - (u - .56) / .20));
      const st = { L: { ...TB.L, P: TB.L.P.clone().add(T.p).sub(TB.p) }, R: { ...TB.R, P: TB.R.P.clone().add(T.p).sub(TB.p) } }, e2 = sm((u - .62) / .38), w = sm((u - .12) / .30); arms(Z, { L: mixS(gB.L, st.L, e2), R: mixS(gB.R, st.R, e2) }, w);
      c.shy = 0; c.arms = small ? null : u > .12 && u < .7 ? 'reach' : null; if (!nap) c.feel = h.r === 'cry' ? 'wow' : h.r === 'shy' && h.ph === 'take' ? 'sad' : 'smile'; return true;
    }
    if (h.ph === 'lift') {
      const down = u > .06 && u < .56 && !h.crib, H = g; if (!H.pose) { H.path = []; H.mode = down ? 'kneel' : 'idle'; } H.touch = 1; H._tch = now(); const d = V(R.T0.p.x - H.pos.x, 0, R.T0.p.z - H.pos.z).normalize(); if (!H.pose && u < .5) H.targetYaw = Math.atan2(d.x, d.z);
      if (h.crib) { const w = sm(Math.min(u / .3, (.8 - u) / .28)); H.lean('Bip01_Spine', d, .40 * w); H.lean('Bip01_Spine1', d, .36 * w); } else if (!H.pose) { squat(H, c, d, sm((u - .06) / .12) * (1 - sm((u - .56) / .16)), R.T0.p.y); clear(H, c, d); } else H.lean('Bip01_Spine1', d, .22 * sm(Math.min(u / .25, (.7 - u) / .25))); const st = styleOf(H, c, m, nap), TB = place(H, c, st), s = sm((u - .42) / .5), T = mix(R.T0, TB, s, .05); set(c, T); flags(c, small ? 'cradle' : u < .72 ? 'up' : st); c.stand = u < .42 && !h.crib ? B.stage() === 'crawl' ? 2 : 1 : 0;
      const gB = small ? below(H, c, T, true, .02) : under(H, c, T, false, .02), S = { L: { ...TB.L, P: TB.L.P.clone().add(T.p).sub(TB.p) }, R: { ...TB.R, P: TB.R.P.clone().add(T.p).sub(TB.p) } }, e = sm((u - .68) / .3); arms(H, { L: mixS(gB.L, S.L, e), R: mixS(gB.R, S.R, e) }, sm((u - .12) / .22)); c.arms = u < .75 ? 'reach' : null; c.shy = 0; if (!nap) c.feel = h.r === 'cry' || h.r === 'shy' ? 'wow' : 'laugh'; return true;
    }
    if (h.ph === 'put') {
      const H = g, crib = h.crib && world.items.crib; if (!H.pose) { H.path = []; H.mode = !crib && u > .12 && u < .74 ? 'kneel' : 'idle'; } H.touch = 1; H._tch = now(); const cr = B.stage() === 'crawl', hy = cr ? c.bum || c.h * .09 : c.L ? c.L.hip : c.h * .5, TB = crib ? { p: V(...B.cribPos()), yaw: B.cribYaw(), pitch: 0 } : { p: V(h.x, B.floor(h.x, h.z) + hy, h.z), yaw: h.yw || 0, pitch: 0 };
      const d = V(TB.p.x - H.pos.x, 0, TB.p.z - H.pos.z).normalize(); if (!H.pose) H.targetYaw = Math.atan2(d.x, d.z); const bw = sm(Math.min(u / .4, (1 - u) / .2)); if (crib) { H.lean('Bip01_Spine', d, .42 * bw); H.lean('Bip01_Spine1', d, .38 * bw); } else if (H.pose) { H.lean('Bip01_Spine', d, .12 * bw); H.lean('Bip01_Spine1', d, .2 * bw); } else squat(H, c, d, sm((u - .14) / .12) * (1 - sm((u - .74) / .14)), TB.p.y);
      const src = place(H, c, styleOf(H, c, m, nap)), s = crib ? sm((u - .12) / .62) : sm((u - .26) / .46), T = mix(mix(R.T0, src, sm(u / .2)), TB, s, crib ? .10 : .03); set(c, T); flags(c, small ? 'cradle' : u < .2 ? styleOf(H, c, m, nap) : 'up');  if (!crib && !H.pose) clear(H, c, d); c.stand = s > .75 ? cr ? 2 : 1 : 0; const S = small ? below(H, c, T, true, .02) : under(H, c, T, false, .02); arms(H, S, sm(Math.min(1, (1 - u) / .2))); c.arms = null; c.shy = 0; if (!nap) c.feel = 'smile';
      if (!crib) B.life().put(h.x, h.z, h.yw || 0); return true;
    }
    return false;
  }
  // بيتنده من baby.js وهي متشالة. true = حطّيتها خلاص
  function pose(c, H, m, nap, dt) {
    const h = gh(), mv = doing(); c.pelv = null; c.shy = 0; c.stand = 0; c.lap = false; c.lifted = false; c.heldSide = 1;
    if (mv && ['take', 'back', 'lift', 'put'].includes(mv.ph)) { if (mv.ph !== 'back' || b().holder === mv.by) { const r = moving(c, mv, m, nap, dt); if (r && mv.ph === 'take' || mv.ph === 'back') c.heldSide = sideOf(c, mv.ph === 'take' ? charBy(mv.by) : chr(mv.i), mv); if (r) return true; } }
    if (on() && H && H.model && H.rb) { if (h.ph === 'hug' || h.ph === 'beside') return false; steady(c, H, h, m, nap, dt); c.heldSide = c.cradled ? -1 : 1; return true; }
    return false;
  }
  // الرضيعة بتتقلّب ناحية اللي شايلها: من ناحيته لناحية التاني في نص الطريق
  const sideOf = (c, A, h) => (h.ph === 'take' ? 1 : -1) * (age(h) / TK < .5 ? 1 : -1);

  /* ---------------- كبرت: حضن وقعدة جنبه ---------------- */
  function free(c, dt) {
    const h = doing(); ctl = false; c.hugging = false; c.holdD = null; c.kick = 0; if (!h || (h.ph !== 'hug' && h.ph !== 'beside') || b().holder || b().bed || b().seat) return false; const H = chr(h.i); if (!H || !H.model) return false; ctl = true; c.pelv = null; c.hold[0] = c.hold[1] = null; c.shy = 0; c.hugging = h.ph === 'hug';
    const t = age(h), L = B.life();
    if (h.ph === 'hug') {
      if (!R || R.t !== h.t || R.ph !== 'hug') R = { t: h.t, ph: 'hug', x: c.root.position.x, z: c.root.position.z };
      const u = t / HUG, e = sm(Math.min(t / .8, (HUG - t) / .8)), d = V(h.x - H.pos.x, 0, h.z - H.pos.z); if (d.lengthSq() < .01) d.set(Math.sin(H.yaw), 0, Math.cos(H.yaw)); d.normalize(); H.targetYaw = Math.atan2(d.x, d.z); H.touch = 1; H._tch = now();
      const near = (H.g === 'f' ? .27 : .29) + c.h * .02, px = H.pos.x + d.x * lerp(Math.max(.5, near), near, e), pz = H.pos.z + d.z * lerp(Math.max(.5, near), near, e), k = sm(t / .7); c.root.position.set(lerp(R.x, px, k), B.floor(px, pz), lerp(R.z, pz, k)); const yw = Math.atan2(-d.x, -d.z); L.put(px, pz, yw); c.yaw = c.targetYaw = yw; c.root.rotation.set(0, yw, 0); c.pinned = true; c.mode = 'idle'; c.post = 'stand'; c.seq = null; c.toy = null; c.feel = 'smile'; c.look = null;
      const top = c.root.position.y + c.h, hs = bp(H, 'Spine2').y - top, bend = clamp(.10 + hs * .75, .08, .42) * e; H.lean('Bip01_Spine', d, bend * .5); H.lean('Bip01_Spine1', d, bend * .5); H.lean('Bip01_Head', d, .30 * e);  H.root.updateMatrixWorld(true);
      const { f, l } = ax(H), hd = c.headPos(V()), y1 = c.root.position.y + c.h * .66, bk = c.root.position.clone().addScaledVector(d, .085 * c.h + .02); 
      reach(H, 'L', { P: bk.clone().setY(y1).addScaledVector(l, .015), f: l.clone().negate().addScaledVector(f, .35), n: d.clone().negate(), o: l.clone().addScaledVector(DN, .5), g: .2 }, e); const pat = Math.sin(t * 4) * .02;
      reach(H, 'R', { P: hd.clone().addScaledVector(d, .055 * c.h).setY(hd.y + .01 + pat).addScaledVector(l, -.01), f: l.clone().addScaledVector(f, .35).addScaledVector(DN, .15), n: d.clone().negate(), o: l.clone().negate().addScaledVector(DN, .4), g: .22 }, e);
      // إيديها حوالين وسطه
      const ar = c.L ? (c.L.au + c.L.al) : .4, wrap1 = clamp((ar - .40) / .14); c.holdD = [];   // القصيرة إيديها على جنبه، والطويلة إيديها ورا ضهره
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, X = l.clone().multiplyScalar(s), w = V(), sp = H.surface && H.surface(c.h > 1.45 ? 'Spine1' : 'Spine', .5, X.clone().addScaledVector(f, lerp(.12, -.85, wrap1)), w, .03); c.hold[i] = sp ? w.lerp(c.handPos(i, V()), 1 - e) : null; c.holdD[i] = { f: X.clone().multiplyScalar(-wrap1 * 1.3).addScaledVector(f, -1 + wrap1 * .8).addScaledVector(UP, .15), n: X.clone().multiplyScalar(-1 + wrap1 * .9).addScaledVector(f, wrap1), p: X.clone().addScaledVector(DN, .35), c: .12, k: e }; }
      return true;
    }
    // قاعدة جنبه على الكنبة
    const it = world.items[h.it], sp = it && it.spots[h.sp]; if (!sp) return false; if (!R || R.t !== h.t || R.ph !== 'beside') R = { t: h.t, ph: 'beside', x: c.root.position.x, z: c.root.position.z, y: c.root.position.y, yw: c.yaw, S: fitSeat(sp) };
    const S = R.S, k = sm(t / 1.1), q = sm((SIT - t) / .9), e = Math.min(k, q), fw = V(Math.sin(sp.ry), 0, Math.cos(sp.ry)), sz = c.L ? clamp(.47 - c.L.lu, .02, .24) : 0, tx = S.x + fw.x * sz, tz = S.z + fw.z * sz; const ox = t < SIT / 2 ? R.x : sp.ax, oz = t < SIT / 2 ? R.z : sp.az; c.root.position.set(lerp(ox, tx, e), lerp(B.floor(sp.ax, sp.az), S.y, sm(e * 1.4)) + Math.sin(e * PI) * .05, lerp(oz, tz, e)); const yw = sp.ry + (h.sd || 0) * .18; c.yaw = c.targetYaw = R.yw + wrap(yw - R.yw) * k; c.root.rotation.set(0, c.yaw, 0); c.pinned = true; c.mode = e > .35 ? 'seat' : 'idle'; c.kick = 1; c.recline = 0; c.post = 'stand'; L.put(sp.ax, sp.az, sp.ry); c.feel = t % 14 > 10 ? 'laugh' : t % 14 > 5 ? 'talk' : 'smile'; c.arms = t % 14 > 10 ? 'clap' : 'lap'; bp(H, 'Head', c.look = c._lk || (c._lk = V()));
    if (H.pose && !H._ease && e > .7) {   // دراعه على كتفها
      const { f, l } = ax(H), sd = l.dot(V(c.root.position.x - H.pos.x, 0, c.root.position.z - H.pos.z)) > 0 ? 1 : -1, s = sd > 0 ? 'L' : 'R', w = sm((e - .7) / .3), X = l.clone().multiplyScalar(sd), sh = c.root.position.clone().addScaledVector(X, c.L ? c.L.sw * .55 : .08).addScaledVector(f, -.055 * c.h - .01); sh.y += (c.bum || .08) + (c.L ? c.L.sh : c.h * .3) * .92; const d = V(c.root.position.x - H.pos.x, 0, c.root.position.z - H.pos.z).normalize(); H.lean('Bip01_Head', d, .14 * w); reach(H, s, { P: sh, f: X.clone().addScaledVector(DN, .25), n: f.clone().addScaledVector(DN, .3), o: X.clone().multiplyScalar(.4).addScaledVector(DN, .5).addScaledVector(f, -.7), g: .25 }, w);
    }
    return true;
  }

  /* ---------------- قبل ما هي تتحسب: الضيوف الفاتحين إيديهم ---------------- */
  function gestures(dt) {
    const v = info(), g = G(); if (!v || v.st !== 'in') return; const mine = b().holder && idx() === null ? charBy(b().holder) : null;
    for (let i = 0; i < v.g.length; i++) {
      const H = chr(i); if (!H || !H.model || !H.rb || !H.root.visible) continue; if (H.touch && now() - (H._tch || 0) > 400) H.touch = 0;
      const h = doing(), busy = (h && h.i === i) || (on() && gh().i === i) || H.mode === 'walk' || H._ease || g.eating(i); const near = mine && mine.model && B.months() < 36 && Math.hypot(mine.pos.x - H.pos.x, mine.pos.z - H.pos.z) < 1.9 && !mine.pose, a = v.ask && v.ask[i] && v.ask[i].k, want = !busy && idx() === null && ((near && (!B.wants || B.wants())) || (a && now() - a < 7000 && idx() === null)) ? 1 : 0;
      const z = askUp[i] = lerp(askUp[i] || 0, want, 1 - Math.exp(-dt * 5)); if (z > .02 && !busy) arms(H, openArms(H, H.t), sm(z));
    }
    for (const c of ctx.allChars()) if (c._tch && now() - c._tch > 400) { c._tch = 0; c.touch = 0; }
  }

  /* ---------------- الأفعال ---------------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const upd = o => net.update('baby', o), handFree = () => !(ctx.held && ctx.held());
  const lowNeed = () => B.low(), nap = () => b().napUntil > now();
  const small = () => B.months() < CARRY;
  const rec = (i, ph, x = {}) => ({ v: info().id, i, ph, t: now() + 120, by: net.uid, r: react(i), ...x });
  // اللي ينفع مع الضيف ده دلوقتي (قايمته)
  function acts(i) {
    const v = info(), g = G(); if (!v || v.st !== 'in' || b().stage !== 'baby' || !B.shown() || !B.char()) return []; const d = v.g[i], f = d.g === 'f', K = B.name(), h = doing();
    if (idx() !== null) return on() && gh().i === i ? [{ id: 'kback', label: `هات ${K} 🤱` }] : [];
    if (h) return []; if (b().holder && b().holder !== net.uid) return b().holder === 'maid' ? [] : [{ id: 'kno', label: `${K} مع ${nmP(b().holder)} دلوقتي`, disabled: true }];
    if (g.eating(i)) return small() ? [{ id: 'kno', label: `${f ? 'تشيل' : 'يشيل'} ${K} لما ${f ? 'تخلّص' : 'يخلّص'} اللي في إيد${f ? 'ها' : 'ه'}`, disabled: true }] : [];
    if (!small()) return b().bed || nap() ? [] : [{ id: 'khug', label: `خلّي ${K} ${fem() ? 'تحضن' : 'يحضن'} ${d.n} 🤗` }];
    return [{ id: 'kgive', label: b().holder === net.uid ? `إدّيل${f ? 'ها' : 'ه'} ${K} ${f ? 'ت' : 'ي'}شيل${fem() ? 'ها' : 'ه'} 🤱` : `خلّي${f ? 'ها تشيل' : 'ه يشيل'} ${K} 🤱` }];
  }
  function act(id, i) { if (paired()) return ctx.toast('لما تخلّصوا اللي في إيدكم 😅'); if (id === 'kgive') return b().holder === net.uid ? give(i) : big3() || canPick() ? fetch1(i) : bring(i); if (id === 'kback') return take(); if (id === 'khug') return hug(i); }
  const big3 = () => B.big(), canPick = () => !b().bed && !b().seat && B.stage() !== 'infant' && !nap();
  // نتقابل واقفين وش في وش: الضيف القاعد بيقوم لها، وأنا أقف قصاده على بُعد دراع
  const GAP = .84;
  function meet(i, k, live, then) {
    const g = G(), H = chr(i), s = H.pose ? g.seat(i) : null, m = ctx.me(), x0 = s ? s.ax : H.pos.x, z0 = s ? s.az : H.pos.z, a = s ? s.ry : Math.atan2(m.pos.x - x0, m.pos.z - z0); let p = null;
    for (const d of [GAP, .74, .95]) for (const q of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1, 2.7, -2.7, 3.14]) { if (p) break; const x = x0 + Math.sin(a + q) * d, z = z0 + Math.cos(a + q) * d; if (grid.freeAt(x, z)) p = [x, z]; } if (!p) p = grid.nearestFree(x0 + Math.sin(a) * GAP, z0 + Math.cos(a) * GAP, 1.5) || [x0, z0 + GAP];
    // بيقوم لما أقرّب، مش وأنا لسه في آخر البيت
    const rise = () => g.order(i, { p: 'go', x: +x0.toFixed(2), z: +z0.toFixed(2), fx: +p[0].toFixed(2), fz: +p[1].toFixed(2) });
    if (H.pose || H.mode === 'walk') (async () => { for (let n = 0; n < 200; n++) { if (k !== tok || !live()) return; if (Math.hypot(m.pos.x - x0, m.pos.z - z0) < 2.6) return rise(); await wait(120); } })();
    ctx.walkTo(p[0], p[1], async () => { for (let n = 0; n < 60; n++) { if (k !== tok || !live()) return; m.face(H.pos.x, H.pos.z); if (!H.pose && !H._ease && H.mode !== 'walk' && Math.hypot(m.pos.x - H.pos.x, m.pos.z - H.pos.z) < 1.35) { H.mode = 'idle'; return then(); } await wait(120); } });
  }
  // معايا في إيدي: أروحله وأسلّمها
  function give(i) {
    const g = G(), H = chr(i); if (!H) return; const k = ++tok;
    if (g.eating(i)) return ctx.toast('استنى لما يخلّص اللي في إيده'); meet(i, k, () => b().holder === net.uid && idx() === null, async () => {
      if (g.eating(i)) return ctx.toast('استنى لما يخلّص اللي في إيده');
      meSay('give', i); await wait(500); if (k !== tok || b().holder !== net.uid) return; const m = ctx.me(); if (Math.hypot(m.pos.x - H.pos.x, m.pos.z - H.pos.z) > 1.7) return;
      upd({ holder: 'guest' + i, bed: null, seat: null, gh: rec(i, 'take') }); ctx.goIdle(); setTimeout(() => on() && say(i, 'got'), 1700); gift(i);
    });
  }
  function gift(i) { const v = info(), key = v.id + ':' + i; if (gifts[key]) return; gifts[key] = 1; net.tx(`visit/kidh/${i}`, c => c ? undefined : 1).then(r => { if (!r.committed) return; setTimeout(() => ctx.reward({ xp: 10, love: 1 }, `${v.g[i].n} ${small() ? (v.g[i].g === 'f' ? 'شالت' : 'شال') : (v.g[i].g === 'f' ? 'حضنت' : 'حضن')} ${B.name()} 🥰`), 2600); if (small()) B.first('gh_' + who(i), `${v.g[i].n} ${v.g[i].g === 'f' ? 'شالت' : 'شال'} ${B.name()} أول مرة 🤱`); }); }
  // نايمة في سريرها أو على كرسيها: أجيبها أنا الأول وأسلّمها
  function bring(i) { if (!handFree()) return ctx.toast('فضّي إيدك الأول 😅'); const k = ++tok; B.goTo(async () => { if (k !== tok || idx() !== null) return; await upd({ holder: net.uid, bed: null, seat: null }); await wait(500); if (k === tok) give(i); }); }
  // في الأرض: الضيف بيقوم لحد عندها ويوطّي يشيلها
  async function fetch1(i, again = 0) {
    const g = G(), H = chr(i), L = B.life(), k = ++tok; if (!H || life0()) return; if (!again) say(i, 'come'); const X0 = L.L.x, Z0 = L.L.z, stay = () => L.publish([{ a: B.stage() === 'crawl' ? 'sit' : 'do', m: 'up', d: 14, arms: 'up', f: react(i) === 'love' ? 'laugh' : 'smile' }]); stay();
    const more = () => again < 5 ? fetch1(i, again + 1) : ctx.toast(`${vars(i).g === 'f' ? 'مش عارفة توصل' : 'مش عارف يوصل'} ل${B.name()} 😅 شيل${fem() ? 'ها' : 'ه'} إنت وإدّي${fem() ? 'ها' : 'ه'}ل${vars(i).g === 'f' ? 'ها' : 'ه'}`);
    const a = Math.atan2(H.pos.x - L.L.x, H.pos.z - L.L.z); let p = null; const Q = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1], q0 = again * 3 % 10; for (const q of [...Q.slice(q0), ...Q.slice(0, q0)]) { const D = .50 + B.char().h * .09, x = L.L.x + Math.sin(a + q) * D, z = L.L.z + Math.cos(a + q) * D; if (grid.freeAt(x, z)) { p = [x, z]; break; } } if (!p) { L.toPerson(H); return ctx.toast(`${B.name()} في حتة ضيقة، شيل${fem() ? 'ها' : 'ه'} إنت وإدّي${fem() ? 'ها' : 'ه'}ل${vars(i).g === 'f' ? 'ها' : 'ه'} 😅`); }
    g.order(i, { p: 'go', x: +p[0].toFixed(2), z: +p[1].toFixed(2), fx: +L.L.x.toFixed(2), fz: +L.L.z.toFixed(2) });
    for (let n = 0; n < 160; n++) { await wait(150); if (n % 60 === 59) stay(); if (k !== tok || idx() !== null || (b().holder && b().holder !== null) || !ok({ v: info()?.id, i })) return; if (Math.hypot(L.L.x - X0, L.L.z - Z0) > .3) return more(); if (g.arrived(i)) break; if (n === 159) return more(); }
    if (b().bed) return; if (Math.hypot(H.pos.x - L.L.x, H.pos.z - L.L.z) > .8) return more(); await wait(250); if (k !== tok || b().holder) return;
    upd({ holder: 'guest' + i, bed: null, seat: null, gh: rec(i, 'lift', { x: +L.L.x.toFixed(3), z: +L.L.z.toFixed(3), yw: +wrap(B.char().yaw).toFixed(2) }) }); setTimeout(() => on() && say(i, 'got'), 2300); gift(i);
  }
  const life0 = () => { const h = B.life().hand; if (h) ctx.toast('سيب إيدها الأول'); return !!h; };
  // «هات إيلين»: من الضيف ليا
  function take(then) {
    if (!on()) return; if (paired()) return ctx.toast('لما تخلّصوا اللي في إيدكم 😅'); const i = gh().i, g = G(), H = chr(i), k = ++tok; if (ctx.held && ctx.held()) return ctx.toast('فضّي إيدك الأول 😅'); if (doing()) { setTimeout(() => k === tok && take(then), 700); return; }
    if (ret) ret = null; meet(i, k, on, async () => {
      meSay('take', i); await wait(450); if (k !== tok || !on()) return; if (B.big()) return putBy(i, ctx.me(), then);
      upd({ holder: net.uid, bed: null, gh: rec(i, 'back', { r: gh().r }) }); ctx.goIdle(); setTimeout(() => G() && ok(gh()) && say(i, 'give'), 700); if (then) setTimeout(() => k === tok && b().holder === net.uid && then(), TK * 1000 + 250);
    });
  }
  // ينزّلها جنب حد (كبيرة على الشيل)
  function putBy(i, P, then) {
    const H = chr(i); const a = Math.atan2(P.pos.x - H.pos.x, P.pos.z - H.pos.z); let p = null; for (const q of [.55, -.55, .9, -.9, 1.3, -1.3, 0, 1.9, -1.9, 2.6]) for (const d of [H.pose ? .78 : .5, .66]) { const x = H.pos.x + Math.sin(a + q) * d, z = H.pos.z + Math.cos(a + q) * d; if (!p && grid.freeAt(x, z) && Math.hypot(P.pos.x - x, P.pos.z - z) > .34) p = [x, z]; } if (!p) p = grid.nearestFree(H.pos.x, H.pos.z, 2) || [H.pos.x, H.pos.z + .6];
    upd({ holder: null, bed: null, gh: rec(i, 'put', { r: gh()?.r, x: +p[0].toFixed(2), z: +p[1].toFixed(2), yw: +Math.atan2(P.pos.x - p[0], P.pos.z - p[1]).toFixed(2) }) }); if (then) setTimeout(then, PUT * 1000 + 300);
  }
  // كبيرة: تروحله وتحضنه وتقعد جنبه
  async function hug(i) {
    const g = G(), H = chr(i), L = B.life(), k = ++tok; if (!H || life0() || b().holder) return; const s = g.seat(i); let x0, z0, ry; if (s) { x0 = s.ax; z0 = s.az; ry = s.ry; } else { x0 = H.pos.x; z0 = H.pos.z; ry = H.yaw; }
    say(i, fem() ? 'hug' : 'hugm'); let d = null; for (const q of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const x = x0 + Math.sin(ry + q) * .5, z = z0 + Math.cos(ry + q) * .5; if (grid.freeAt(x, z)) { d = [x, z]; break; } } if (!d) d = grid.nearestFree(x0, z0, 1.5) || [x0, z0];
    const gx = +d[0].toFixed(2), gz = +d[1].toFixed(2), come = () => L.publish([{ a: 'go', x: gx, z: gz, run: 1 }, { a: 'idle', d: 9 }]), coming = () => { const p = L.L.plan; return !!(p && p.s && p.s.some(q => q.a === 'go' && q.x === gx && q.z === gz)); }; come(); g.order(i, { p: 'go', x: +x0.toFixed(2), z: +z0.toFixed(2), fx: +d[0].toFixed(2), fz: +d[1].toFixed(2), w: 9000 });
    for (let n = 0; n < 100; n++) { await wait(150); if (k !== tok || b().holder || !ok({ v: info()?.id, i })) return; if (g.arrived(i) && Math.hypot(L.L.x - d[0], L.L.z - d[1]) < .18) break; if (n % 10 === 9 && !coming() && Math.hypot(L.L.x - d[0], L.L.z - d[1]) > .18) come(); if (n === 99) return; }
    upd({ gh: rec(i, 'hug', { r: 'love', x: +d[0].toFixed(2), z: +d[1].toFixed(2) }) }); gift(i);
  }

  /* ---------------- المضيف بيكمّل: يقعد بيها، يرجّعها، يمشي من غيرها ---------------- */
  const homePeople = () => { const o = [[net.uid, ctx.me(), ctx.state && ctx.state()]]; for (const u of ctx.onlineUids()) if (u !== 'maid') { const p = ctx.partner(); if (p && p.uid === u) o.push([u, p.char, p.data]); } return o.filter(([, c, d]) => c && c.model && c.root.visible && (!d || !d.place || d.place === 'home')); };
  const paired = () => !!(ctx.paired && ctx.paired());   // شايل حبيبته أو متشالة أو في بوسة: مش فاضيين
  const canTake = ([, c, d]) => !c.pose && ['idle', 'walk'].includes(c.mode) && !(d && d.hold) && !paired();
  let up0 = 0, saidN = {};
  async function brain() {
    const v = info(), g = G(); if (!g || !ready()) return;
    // الزيارة خلصت أو اتقفلت وهي معاه: بترجع مكانها
    if (idx() !== null && !on()) { if (++bad > 2) { bad = 0; const h0 = b().holder; net.tx('baby/holder', cur => cur === h0 ? null : undefined); } } else bad = 0;
    if (!v || v.st !== 'in' || !g.amHost()) { if (!v) ret = null; return; }
    const h = gh(), t = h ? age(h) : 0;
    if (on()) {
      const i = h.i, H = chr(i); if (!H) return; const T = t - DUR[h.ph]; if (T < .4) return;
      // تعوّدت عليه
      if (T > 15 && !saidN['k' + h.t]) { saidN['k' + h.t] = 1; learn(i); }
      if (T > 24 && !saidN['f' + h.t + Math.floor(T / 24)]) { saidN['f' + h.t + Math.floor(T / 24)] = 1; if (feel(h) === 'smile') B.bump({ f: 6 }); }
      // يرجّعها ليه؟
      const n = lowNeed(); let why = v.bye ? 'bye' : h.r === 'cry' && T > 17 ? 'new' : n.v < 28 && T > 9 && !nap() ? n.k : null; if (ret && ret.t0 !== h.t) ret = null; if (why && !ret) { ret = { t0: h.t, why, n: 0, at: 0 }; say(i, 'b_' + why); if (why === 'new') learn(i); }
      if (ret) return giveBack(i, H, h);
      // واقف بيها: يمشي يقعد على الكنبة
      if (!H.pose && !H._ease && H.mode === 'idle' && T > 3 && g.idleFor(i) > 8500) { const s = g.freeSeat(H, 0); if (s) g.order(i, { p: 'seat', it: s[0], sp: s[1] }); }
      // كلمتين لها
      if (!nap() && now() - (v.ev?.coo || 0) > 13000 + (h.t % 5000) && T > 3) { net.set('visit/ev/coo', now()); const f = feel(h); say(i, f === 'cry' ? 'cry' : f === 'shy' ? 'shy' : Math.floor(T / 7) % 6 === 1 ? 'play' : 'coo'); }
      return;
    }
    ret = null;
    const d = doing(); if (d && d.ph !== 'back' && d.ph !== 'put') { if (d.ph === 'hug' && t > HUG - .5 || d.ph !== 'hug') { } return; }
    // بعد الحضن: الضيف يقعد، ولو في مكان جنبه تقعد معاه
    if (h && ok(h) && h.ph === 'hug' && t > HUG && t < HUG + 20 && !saidN['h' + h.t]) { saidN['h' + h.t] = 1; const i = h.i, H = chr(i), s = g.freeSeat(H, 1); if (s && s[2] !== undefined && !b().bed && !b().holder) { g.order(i, { p: 'seat', it: s[0], sp: s[1] }); const it = world.items[s[0]], q = it.spots[s[2]]; B.life().publish([{ a: 'go', x: +q.ax.toFixed(2), z: +q.az.toFixed(2) }, { a: 'idle', d: 12 }]); const id = v.id; for (let n = 0; n < 80; n++) { await wait(150); if (info()?.id !== id || b().holder || !g.seatFree(s[0], s[2])) return; if (Math.hypot(B.life().L.x - q.ax, B.life().L.z - q.az) < .2) break; if (n === 79) return; } const sd = Math.sign((it.spots[s[1]].px - q.px) * Math.cos(q.ry) - (it.spots[s[1]].pz - q.pz) * Math.sin(q.ry)); upd({ gh: { ...rec(i, 'beside', { it: s[0], sp: s[2], sd, r: 'love' }) } }); setTimeout(() => ok(gh()) && say(i, 'beside'), 2500); learn(i); } else { const s1 = g.freeSeat(H, 0); s1 && g.order(i, { p: 'seat', it: s1[0], sp: s1[1] }); learn(i); } return; }
    // ضيف واقف ومعاهوش حاجة: يرجع يقعد
    for (let i = 0; i < v.g.length; i++) { const H = chr(i); if (H && !H.pose && !H._ease && H.mode === 'idle' && g.standing(i) && g.idleFor(i) > (h && ok(h) && h.i === i && (h.ph === 'back' || h.ph === 'put') ? 3500 : 9000) && !(h && h.i === i && t < DUR[h.ph] + 1.2)) { const s = g.freeSeat(H, 0); if (s) { g.order(i, { p: 'seat', it: s[0], sp: s[1] }); return; } } }
    // الطلب: مرة واحدة لكل ضيف في الزيارة
    const s = (now() - v.tIn) / 1000; if (s > 24 && s < 330 && b().stage === 'baby' && B.shown() && small() && !nap() && !b().seat && b().holder !== 'maid' && lowNeed().v > 40 && !v.bye) for (let i = 0; i < v.g.length; i++) if (!(v.ask && v.ask[i] && v.ask[i].k) && !(v.kidh && v.kidh[i]) && !g.eating(i) && s > 24 + i * 45 && now() - (v.ev?.chat || 0) > 5000) { await net.set(`visit/ask/${i}/k`, now()); say(i, 'ask'); return; }
  }
  // يقوم بيها لحد عندكم ويسلّمها. ملقاش حد فاضي: يحطها في سريرها أو ينزّلها على الأرض
  function giveBack(i, H, h) {
    const g = G(), L = homePeople().filter(canTake).sort((x, y) => Math.hypot(x[1].pos.x - H.pos.x, x[1].pos.z - H.pos.z) - Math.hypot(y[1].pos.x - H.pos.x, y[1].pos.z - H.pos.z)), p = L[0]; if (H.mode === 'walk' || H._ease) return; const big = B.big();
    if (p && ret.n < 5) {
      const P = p[1], D = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z);
      if (D < 1.2 && P.mode === 'idle' && !H.pose) { ret.n = 0; if (big) putBy(i, P); else upd({ holder: p[0], bed: null, gh: rec(i, 'back', { by: p[0], r: h.r }) }); return; }
      if (now() - ret.at < 2200) return; ret.at = now(); ret.n++; let q = null; const a = P.mode === 'walk' ? Math.atan2(H.pos.x - P.pos.x, H.pos.z - P.pos.z) : P.yaw; for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const x = P.pos.x + Math.sin(a + k) * GAP, z = P.pos.z + Math.cos(a + k) * GAP; if (grid.freeAt(x, z)) { q = [x, z]; break; } } if (q) g.order(i, { p: 'go', x: +q[0].toFixed(2), z: +q[1].toFixed(2), fx: +P.pos.x.toFixed(2), fz: +P.pos.z.toFixed(2) }); return;
    }
    if (!p && ret.n < 3) { if (now() - ret.at < 4000) return; ret.at = now(); ret.n++; if (!H.pose) return; return; }
    const crib = B.stage() === 'infant' || nap(), cs = world.items.crib?.spots[0];
    if (crib && cs) { if (Math.hypot(H.pos.x - cs.ax, H.pos.z - cs.az) < .35 && !H.pose) { upd({ holder: null, bed: B.stage() === 'infant' ? null : true, gh: rec(i, 'put', { crib: 1 }) }); return; } if (ret.n++ > 9) { upd({ holder: null, bed: B.stage() === 'infant' ? null : true }); return; } g.order(i, { p: 'go', x: +cs.ax.toFixed(2), z: +cs.az.toFixed(2), fx: +world.items.crib.x.toFixed(2), fz: +world.items.crib.z.toFixed(2) }); return; }
    putBy(i, p ? p[1] : { pos: { x: H.pos.x + Math.sin(H.yaw), z: H.pos.z + Math.cos(H.yaw) } });
  }
  function tick(dt) { if (B.noBrain) return; if ((brT -= dt) <= 0) { brT = .6; if (!tick.b) { tick.b = 1; brain().catch(e => console.warn('kidguest', e)).finally(() => { tick.b = 0; }); } } }

  return {
    holder, on, pose, free, tick, gestures, acts, act, take, doing, coo: i => on() && gh().i === i, get ctl() { return ctl; }, isGuest: () => idx() !== null, home: () => (on() ? gh().i : null), title: () => on() ? vars(gh().i).n : '', gf: () => on() && vars(gh().i).g === 'f',
    // عايز يمشي: بيسلّمها الأول. false = مش معاه حاجة
    bye: () => { if (idx() === null) { const h = doing(); return !!(h && (h.ph === 'back' || h.ph === 'put' || h.ph === 'hug')); } if (!on()) return false; const v = info(); if (!v.bye) net.set('visit/bye', now()); return now() - (v.bye || now()) < 45000; },
    drop: () => { if (idx() !== null) upd({ holder: null }); }, besideAt: () => { const h = doing(); return h && h.ph === 'beside' ? [h.it, h.sp] : null; }, dbg: () => ({ gh: gh(), R, stl, ret, on: on(), react: info() && info().g.map((_, i) => react(i)) }),
  };
}
