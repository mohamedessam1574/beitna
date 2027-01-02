// 🔥 تجهيز الألوان والصور قبل ما تبان (نسخة 175)
// كارت الشاشة بيجهّز برنامج لكل شكل خامة أول مرة يرسمها. قبل كده الشاشة كانت بتقف تستناه (على الآيفون والأندرويد)، ودلوقتي:
// 1) اللون اللي لسه بيتجهّز حاجته بتستنى كام لقطة والباقي يكمّل (التعديل في vendor/three.module.js: asyncPrograms)
// 2) أول ما اللعبة تفتح وقبل أي مكان جديد: كله بيتجهّز حتة حتة ورا شاشة التحميل
// 3) الموديلات اللي لسه هتبان بتتجهّز في الخلفية، حاجة صغيرة كل لقطة
export function initWarm({ renderer, scene, camera }) {
  const props = renderer.properties, now = () => performance.now();
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const noHeal = /[?&]noheal/.test(location.search);
  let hard = 0;                       // ورا شاشة مغطية: من غير حد في اللقطة الواحدة
  const far = [], Q = [], seenQ = new WeakSet();
  const has = o => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && !o.userData.caster;
  const mats = o => Array.isArray(o.material) ? o.material : [o.material];
  const TEX = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'clearcoatNormalMap', 'bumpMap'];
  const fresh = m => m && !props.get(m).currentProgram;
  const compile = o => { try { renderer.compile({ traverse: f => f(o), traverseVisible() { } }, camera, scene); } catch { } };
  function texOf(m, out) { for (const k of TEX) { const t = m[k]; if (t && t.isTexture && !t.isVideoTexture && t.version > 0 && !t.isRenderTargetTexture && props.get(t).__version !== t.version) { const i = t.image; if (i && i.complete !== false && (i.width || i.data)) out.add(t); } } }
  const list = (root, all) => { const L = []; root[all ? 'traverse' : 'traverseVisible'](o => { if (has(o)) L.push(o); }); return L; };

  // كل اللي في المشهد يبقى جاهز، من غير ما نمسك الموبايل أكتر من لحظة في المرة
  async function ready({ all = false, max = 7000, step = 14, onP } = {}) {
    const t0 = now(), late = () => now() - t0 > max, L = list(scene, all), P = new Set(), T = new Set();
    let t = now();
    const breathe = async () => { if (now() - t > step) { await nap(0); t = now(); } };
    let i = 0;
    for (const o of L) {
      if (mats(o).some(fresh)) compile(o);
      for (const m of mats(o)) { const p = m && props.get(m).currentProgram; if (p && !p._used) P.add(p); if (m) texOf(m, T); }
      if (onP && !(++i % 20)) onP(.4 * i / L.length);
      await breathe(); if (late()) return false;
    }
    const nT = T.size || 1, nP = P.size || 1; let dT = 0;
    for (const x of T) { try { renderer.initTexture(x); } catch { } onP && onP(.4 + .2 * ++dT / nT); await breathe(); if (late()) return false; }
    while (P.size) {
      for (const p of [...P]) { let ok = true; try { ok = p.isReady(); } catch { } if (!ok) continue; P.delete(p); try { renderer.prime(p); } catch { } await breathe(); if (late()) return false; }
      onP && onP(.6 + .4 * (1 - P.size / nP));
      if (P.size) { await nap(20); t = now(); } if (late()) return false;
    }
    return true;
  }
  // موديل اتحمّل ولسه مبانش: نجهّزه على مهلنا
  function later(root) { root.traverse(o => { if (has(o) && !seenQ.has(o)) { seenQ.add(o); Q.push(o); } }); }
  // شخصية لسه واصلة: بتبان كاملة مرة واحدة لما كل حاجتها تجهز (كام لقطة)، مش وش وبعدين هدوم
  function reveal(root) {
    if (hard) return;
    const L = list(root, true), t0 = now(); root.visible = false; Q.unshift(...L);
    const look = () => {
      let ok = now() - t0 > 1500;
      if (!ok) try { const T = new Set(); ok = L.every(o => mats(o).every(m => { if (!m) return true; const p = props.get(m).currentProgram; texOf(m, T); return p && p.isReady(); })) && !T.size; } catch { ok = true; }
      if (ok) root.visible = true; else setTimeout(look, 30);
    };
    setTimeout(look, 30);
  }
  // كل برنامج رسم بيحفظ الأرقام اللي بعتها لكارت الشاشة (النور واللون) ومبيبعتهاش تاني لو متغيرتش. على الآيفون ساعات أول مرة بتضيع، فالحيطة أو السجادة بتفضل سودا.
  // فكل لقطة بنخلي برنامجين يبعتوا أرقامهم من الأول، يعني أي حاجة اسودّت بترجع لوحدها في ثانية أو اتنين (نسخة 264)
  let hi = 0;
  const wipe = u => { if (u.cache) u.cache.length = 0; if (u.seq) u.seq.forEach(wipe); };
  function heal() { const P = renderer.info.programs; if (!P || !P.length) return; const p = P[hi = (hi + 1) % P.length]; if (p._used) try { wipe(p.getUniforms()); } catch { } }
  let odd = 0;
  return {
    ready, later, reveal, get left() { return Q.length; },
    // ورا شاشة التحميل بنرسم كل اللي في البيت مرة، حتى اللي مش قدام الكاميرا، عشان أول لفّة بالكاميرا متوقّفش (نسخة 183)
    wide(on) { if (on) { if (!far.length) for (const o of list(scene, false)) if (o.frustumCulled) { o.frustumCulled = false; far.push(o); } } else { far.forEach(o => { o.frustumCulled = true; }); far.length = 0; } },
    cover(on) { hard = Math.max(0, hard + (on ? 1 : -1)); },
    // قبل كل رسمة: قد إيه مسموح يتجهّز في اللقطة دي
    tick(busyMs) {
      const r = renderer; r.skipped = 0; if (!noHeal) { heal(); heal(); }
      if (hard) { r.newCompiles = r.newTextures = 1e3; r.newPrograms = 6; return; }
      r.newPrograms = busyMs > 60 ? 1 : 2; r.newCompiles = 2; r.newTextures = 1;   // اللقطة اللي فاتت كانت تقيلة: نسيب الموبايل ياخد نفسه
      if (Q.length && !(busyMs > 40 && (odd ^= 1))) {
        const t = now();
        while (Q.length && now() - t < 3) {
          const o = Q[0], T = new Set();
          if (mats(o).some(fresh)) { compile(o); r.newCompiles--; if (mats(o).some(fresh)) Q.shift(); break; }
          mats(o).forEach(m => m && texOf(m, T)); const x = T.values().next().value;
          if (x) { try { r.initTexture(x); } catch { } r.newTextures--; if (props.get(x).__version !== x.version) Q.shift(); break; }
          Q.shift();
        }
      }
    },
  };
}
