// 🍽️ الجوع بيبان على الشخصية (نسخة 127): على مراحل، وعند الاتنين (الشبع متزامن فكل موبايل بيرسم الحالة لكل شخصية)
//  تحت 40%: بطنه بتكركر كل شوية وساعات يحط إيده على بطنه
//  تحت 20%: مشيه أبطأ، ضهره وراسه مهدودين، فقاعة أكل فوق راسه، ويتأفف لو حد كلّمه
//  0%: ماشي بالعافية، يتثاءب ويقعد لوحده كل شوية، مش قادر يرقص ولا يلعب ولا يعمل شغل البيت، والحب بيقل بالراحة
//  بعد الأكل: يرجع طبيعي على طول، ولو شبع أوي يمسح على بطنه ويتمطع
import * as THREE from 'three';

const FREE = new Set(['idle', 'walk']);   // الحركات دي بس بنلعب فيها (مش وهو بيطبخ ولا نايم...)
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3();

export const stageOf = h => h <= .5 ? 3 : h < 20 ? 2 : h < 40 ? 1 : 0;

export function initHunger(ctx) {
  const S = new Map();   // شخصية -> حالتها
  let loveT = 0, restT = 25 + Math.random() * 20;

  function stOf(c) {
    let s = S.get(c);
    if (!s) { s = { growlT: 6 + Math.random() * 14, gest: null, prev: null, bub: null }; S.set(c, s); }
    return s;
  }
  function all() {
    const out = [];
    const m = ctx.me(); if (m) out.push({ c: m, uid: ctx.uid(), tag: m.tag, mine: true, g: ctx.myG() });
    ctx.others().forEach((o, u) => { if (o.char && o.char.root && o.char.root.visible !== false) out.push({ c: o.char, uid: u, tag: o.tag, mine: false, g: o.data && o.data.g }); });
    return out;
  }
  const gesture = (c, k, dur) => { const s = stOf(c); s.gest = { k, t: 0, dur }; };
  const pron = (g, m, f) => g === 'f' ? f : m;

  // فقاعة صغيرة فوق الراس جنب الاسم
  function setBubble(p, st) {
    const t = p.tag; if (!t || !t.el) return;
    const s = stOf(p.c);
    if (!s.bub) { s.bub = document.createElement('div'); s.bub.className = 'hun'; s.bub.style.cssText = 'font-size:15px;line-height:1;text-align:center;filter:drop-shadow(0 1px 2px #0008);pointer-events:none'; t.el.insertBefore(s.bub, t.emo); }
    const want = st === 3 ? '😵‍💫🍗' : st === 2 ? '💭🍗' : '';
    if (s.bub.textContent !== want) s.bub.textContent = want;
  }

  function update(dt) {
    if (!ctx.inGame()) return;
    const list = all();
    for (const p of list) {
      const c = p.c, s = stOf(c), h = ctx.hungerOf(p.uid), st = stageOf(h);
      // اتغدّى: يرجع طبيعي على طول، ولو شبع أوي يمسح على بطنه ويتمطع
      if (s.prev != null && h - s.prev >= 8) {
        s.gest = null;
        if (h >= 88) s.pend = performance.now() + 25000;   // أول ما يخلّص أكل (يرجع واقف) يمسح على بطنه ويتمطع
      }
      if (s.pend && FREE.has(c.mode)) { if (performance.now() < s.pend) { gesture(c, 'rub', 2.6); s.after = 'stretch'; if (p.tag) flash(p.tag, '😋'); } s.pend = 0; }
      s.prev = h;
      setBubble(p, st);
      const mul = st === 3 ? .5 : st === 2 ? .72 : 1;
      // _lfSpd: الجري في خناقة الهزار والتعب بعد الشغل (نسخة 142)
      c.walkMul = mul * (c._lfSpd || 1) * (c._dlSpd || 1);   // _dlSpd: التعب والمرض (نسخة 154)
      c.speed = 2.1 * mul * (c._lfSpd || 1) * (c._dlSpd || 1);
      // الكركرة
      if (st >= 1 && FREE.has(c.mode)) {
        if ((s.growlT -= dt) <= 0) {
          s.growlT = st === 1 ? 28 + Math.random() * 22 : 14 + Math.random() * 12;
          ctx.sfx('growl', { at: { x: c.pos.x, z: c.pos.z }, vol: p.mine ? 1 : .8 });
          if (!s.gest && Math.random() < (st === 1 ? .6 : .9)) gesture(c, 'belly', 2.2);
        }
      } else if (st === 0) s.growlT = 6 + Math.random() * 14;
      // التثاؤب (عند الكل، ميت من الجوع بس)
      if (st === 3 && FREE.has(c.mode) && !s.gest) {
        s.yawnT = (s.yawnT ?? 10 + Math.random() * 15) - dt;
        if (s.yawnT <= 0) { s.yawnT = 22 + Math.random() * 18; gesture(c, 'yawn', 2.4); ctx.sfx('yawn', { at: { x: c.pos.x, z: c.pos.z }, g: p.g, vol: p.mine ? 1 : .8 }); if (p.tag) flash(p.tag, '🥱'); }
      }
      pose(c, s, st, dt);
    }
    // أنا بس: أقعد لوحدي كل شوية وأنا ميت من الجوع، والحب بيقل بالراحة
    const m = ctx.me(); if (!m) return;
    const h = ctx.hungerOf(ctx.uid());
    if (stageOf(h) === 3) {
      if (m.mode === 'idle' && !ctx.busy() && !m.pose && (restT -= dt) <= 0) {
        restT = 40 + Math.random() * 30;
        m.mode = 'kneel'; m.tag.emo.textContent = '😩'; ctx.publish({ act: 'kneel', obj: null });
        setTimeout(() => { if (m.mode === 'kneel' && m.tag.emo.textContent === '😩') ctx.goIdle(); }, 6000);
      }
      if ((loveT += dt) >= 300) { loveT = 0; ctx.loveDrop(1); }
    } else { restT = Math.max(restT, 20); loveT = 0; }
  }
  function flash(tag, e) {
    if (!tag || !tag.emo) return;
    const was = tag.emo.textContent; if (was && was !== '😋' && was !== '🥱' && was !== '😮‍💨') return;
    tag.emo.textContent = e; clearTimeout(tag._hunT); tag._hunT = setTimeout(() => { if (tag.emo.textContent === e) tag.emo.textContent = ''; }, 2500);
  }

  // الإيدين والضهر (بعد ما الحركة تترسم)
  function pose(c, s, st, dt) {
    if (!c.model || typeof c.armIK !== 'function' || typeof c.lean !== 'function' || !c.root) { if (s.gest) { s.gest.t += dt; if (s.gest.t >= s.gest.dur) s.gest = null; } return; }
    const f = _f.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)), r = _r.set(-Math.cos(c.yaw), 0, Math.sin(c.yaw));
    const L = (x, y, z, out) => c.root.localToWorld(out.set(x, y, z));
    const free = FREE.has(c.mode) && !c.carry && !c.holdBoth && !c.pose;
    // مهدود من الجوع
    if (free && st >= 2) { c.lean('Bip01_Spine1', f, st === 3 ? .2 : .1); c.lean('Bip01_Head', f, st === 3 ? .34 : .24); }
    const G = s.gest; if (!G) return;
    G.t += dt;
    const k = Math.min(1, G.t / G.dur), env = Math.min(1, G.t / .3, (G.dur - G.t) / .3);
    if (free && env > .05) {
      if (G.k === 'belly') {
        c.armIK('R', L(-.05, .98, .2, _p), _q.copy(r).add(_d.set(0, -1, 0)));
      } else if (G.k === 'rub') {
        const a = G.t * 6;
        c.armIK('R', L(-.06 + Math.cos(a) * .05, 1.0 + Math.sin(a) * .04, .22, _p), _q.copy(r).add(_d.set(0, -1, 0)));
        c.armIK('L', L(.08, .95, .2, _p), _q.copy(r).negate().add(_d.set(0, -1, 0)));
        c.lean('Bip01_Spine1', f, -.1);
      } else if (G.k === 'stretch') {
        const up = Math.sin(Math.min(1, k * 1.4) * Math.PI / 2);
        c.armIK('R', L(-.22, 1.5 + .6 * up, .05, _p), _q.copy(r).add(_d.set(0, -.2, -.6)));
        c.armIK('L', L(.22, 1.5 + .6 * up, .05, _p), _q.copy(r).negate().add(_d.set(0, -.2, -.6)));
        c.lean('Bip01_Spine1', f, -.18 * up); c.lean('Bip01_Head', f, -.25 * up);
      } else if (G.k === 'yawn') {
        const op = Math.sin(Math.min(1, k * 1.2) * Math.PI);
        c.armIK('R', L(-.03, 1.55, .2, _p), _q.copy(r).add(_d.set(0, -1, 0)));
        c.lean('Bip01_Head', f, -.35 * op);
      }
    }
    if (G.t >= G.dur) { s.gest = null; if (G.k === 'rub' && s.after === 'stretch') { s.after = null; gesture(c, 'stretch', 1.8); } }
  }

  // حد كلّم واحد جعان أوي: بيتأفف (عند الكل)
  function onChat(fromUid) {
    for (const p of all()) {
      if (p.uid === fromUid) continue;
      if (stageOf(ctx.hungerOf(p.uid)) < 2) continue;
      ctx.sfx('sigh', { at: { x: p.c.pos.x, z: p.c.pos.z }, g: p.g, vol: p.mine ? 1 : .8 });
      if (p.tag) flash(p.tag, '😮‍💨');
    }
  }
  // ميت من الجوع: مش قادر يرقص ولا يلعب ولا يعمل شغل البيت
  function starving() { return stageOf(ctx.hungerOf(ctx.uid())) === 3; }
  function block() {
    if (!starving()) return false;
    ctx.toast(`انت ${pron(ctx.myG(), 'ميت', 'ميتة')} من الجوع 😵 مش ${pron(ctx.myG(), 'قادر', 'قادرة')}… كُل حاجة الأول 🍽️`, 3000);
    ctx.sfx('growl', { vol: .9 });
    return true;
  }
  const dbg = () => all().map(p => { const s = stOf(p.c); return { uid: p.uid, h: +ctx.hungerOf(p.uid).toFixed(1), st: stageOf(ctx.hungerOf(p.uid)), mode: p.c.mode, mul: p.c.walkMul, sp: +(p.c.speed || 0).toFixed(2), gest: s.gest && s.gest.k, bub: s.bub && s.bub.textContent, emo: p.tag && p.tag.emo.textContent }; });
  return { update, onChat, block, starving, mul: () => [1, 1, .72, .5][stageOf(ctx.hungerOf(ctx.uid()))], dbg, gesture };
}
