// 🏠 حاجات الحياة اللي اتضافت في نسخة 142: الشغل والمرتب، الخدامة، وخناقة الهزار.
// الملف ده بيربطهم بباقي اللعبة (القوايم، الأحداث، الفريم) عشان main.js يفضل خفيف.
import * as THREE from 'three';
import { initWork } from './work.js?v=255';
import { initMaid } from './maid.js?v=255';
import { initFight } from './fight.js?v=255';
import { DISHES } from './kitchen.js?v=255';

export function initLife(ctx) {
  const { net } = ctx;
  // بوسة: الراس والضهر بيميلوا ناحية بعض لحظة
  const kisses = [];
  const _d = new THREE.Vector3(), _r = new THREE.Vector3();
  const kiss = (other, dur = 1.6) => {
    const m = ctx.me(); const t = performance.now() + dur * 1000;
    kisses.push({ a: m, b: other, t }, { a: other, b: m, t });
    ctx.sfx('kiss'); ctx.flyEmoji(m, '😘');
  };
  const X = {
    ...ctx,
    kiss,
    lifeOf: c => { for (const o of ctx.others().values()) if (o.char === c) return o.data?.life || null; return null; },
    pickDish: pref => { const S = ctx.shop(); const ks = Object.keys(DISHES).filter(k => S && !S.missing(k).length); if (pref && ks.includes(pref)) return pref; return ks.length ? ks[(Math.random() * ks.length) | 0] : null; },
    tableBusy: () => false,
    serveDish: async (dish, name) => {
      const S = ctx.shop(); if (!S || !(await S.use(dish))) return false;
      const r = await net.tx('kitchen/table', cur => cur ? undefined : { dish, by: 'maid', name, g: 'f', q: 2, n: 2, t: net.now() });
      return r.committed ? `${DISHES[dish].ic} ${DISHES[dish].n}` : false;
    },
  };
  const work = initWork(X);
  const maid = initMaid(X);
  const fight = initFight(X);
  // المحل: تبويب "خدمات"
  const hookShop = () => { const S = ctx.shop(); if (S && S.ext && !S.ext.svc) S.ext.svc = { items: () => maid.shopItems(), buy: id => maid.buy(id) }; };

  function menu(item) {
    if (item.id === 'frontdoor' || item.id === 'front' || item.id === 'wardrobe' || item.ward) {
      if (work.atWork()) return [];
      return [{ id: 'w:go', label: ctx.myG() === 'f' ? 'روحي الشغل 💼' : 'روح الشغل 💼', lf: 'work' }];
    }
    return [];
  }
  function act(action, item) {
    if (action.lf === 'work') return work.menu();
    if (action.lf === 'maid') return maid.talk(action.id);
    if (action.lf === 'fight') return fight.act(action.id);
  }
  function update(dt, t) {
    hookShop();
    try { work.update(dt); } catch (e) { console.warn('work', e); }
    try { maid.update(dt, t); } catch (e) { console.warn('maid', e); }
    try { fight.update(dt); } catch (e) { console.warn('fight', e); }
    const now = performance.now();
    for (let i = kisses.length - 1; i >= 0; i--) {
      const k = kisses[i];
      if (now > k.t || !k.a.root.visible || !k.b.root.visible) { kisses.splice(i, 1); continue; }
      if (!k.a.rb || !k.a.lean) continue;
      const left = (k.t - now) / 1000, s = Math.min(1, left / .4) * Math.min(1, (1.6 - left) / .3 + .2);
      _d.set(k.b.pos.x - k.a.pos.x, 0, k.b.pos.z - k.a.pos.z); if (_d.lengthSq() < 1e-4) continue; _d.normalize();
      // الاتنين بيقربوا خطوة صغيرة والوش يلمس الوش، والراس مايلة عشان المناخير متخبطش (نسخة 150)
      const gap = Math.hypot(k.b.pos.x - k.a.pos.x, k.b.pos.z - k.a.pos.z), mv = Math.max(0, Math.min(.2, (gap - .3) / 2)) * s;
      const c = Math.cos(k.a.yaw), sn = Math.sin(k.a.yaw); k.a.body.position.x += (_d.x * c - _d.z * sn) * mv; k.a.body.position.z += (_d.x * sn + _d.z * c) * mv;
      k.a.lean('Bip01_Spine1', _d, .09 * s); k.a.lean('Bip01_Head', _d, .1 * s); k.a.lean('Bip01_Head', _r.set(_d.z, 0, -_d.x), .2 * s);
    }
  }
  return {
    menu, act, update, onEvent: ev => work.onEvent(ev), chat: (u, t) => { try { maid.chat(u, t); } catch (e) { console.warn('maid chat', e); } }, mateActions: p => fight.mateActions(p),
    atWorkOf: u => work.atWorkOf(u), atWork: () => work.atWork(), walkers: () => maid.walkers(), maidChar: () => maid.char(), maidHere: () => maid.present(),
    work, maid, fight,
  };
}
