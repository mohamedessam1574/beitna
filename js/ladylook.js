// 👵 شكل الست نعمة لوحده (كان جوه nightlady.js): ليلة الرعب وقطر الموت بيستعملوه، فموجود في اللعبة نفسها مش في ملف الليلة (نسخة 237)
import * as THREE from 'three';
import { OUTFITS } from './avatar.js?v=264';
import { NIGHT_GAR as GAR } from './garments.js?v=264';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function ladyLook(tex = t => t) {
  const tl = new THREE.TextureLoader(); if (!OUTFITS.naama) {
    OUTFITS.naama = { n: '', ic: '', g: 'f', gar: 'naama', hide: 1 };
    const { SPECS, shell, skirt, MAT, sstep, rnd } = GAR, cloth = '#857d6a', c1 = new THREE.Color(), dirt = new THREE.Color('#2b241c'), base = new THREE.Color(cloth), col = (k, i) => '#' + c1.copy(base).lerp(dirt, clamp(k * (.6 + rnd(i) * .6), 0, .92)).getHexString();
    // قميص نوم قديم واسع لحد الأرض، مصفرّ ومتوسّخ من تحت
    SPECS.naama = (I, body, bix) => {
      const parts = [{ geo: shell(body, I, i => {
        const c = I.CAT[i], t = I.T[i], lat = I.LAT[i], fw = I.FW[i];
        if (c === 1) return I.U[i] < 1.0 ? { pf: .034 + .05 * sstep(.35, .95, I.U[i]), col: col(sstep(.7, 1, I.U[i]) * .6 + .08, i >> 2) } : null;
        if (!(c === 0) || t < -.06 || t > 1.0) return null;
        if (fw > 0 && t > .86 && Math.abs(lat) < (t - .86) * .55) return null;
        return { pf: .042 - .02 * sstep(.11, .02, t), col: col(.06 + .12 * rnd(i >> 4), i >> 3) };
      }), mat: MAT.cloth() }];
      parts.push({ geo: skirt(I, bix, { t0: .06, t1: I.tFoot + .015, flare: .15, pf: .046, split: .3, legW: .97, folds: .075, rows: 22, col: (h, th) => col(.08 + Math.pow(h, 3) * .95 + .1 * Math.sin(th * 5 + h * 9), (h * 40 | 0) * 41 + (th * 7 | 0)) }), mat: MAT.cloth() });
      return { parts, under: [cloth, '#2a251f', '#1d1a17'] };
    };
  }
  const T = {}; for (const k of ['head', 'body']) { const t = T[k] = tex(tl.load(`textures/nt_${k}.webp?v=1`)); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
  return c => {
    c.root.userData.hideTag = true; c.speed = 1;
    c.onModel = m => { m.traverse(o => { if (!o.isMesh || !o.material) return; const n = o.material.name || ''; if (/_head$/.test(n)) { const x = o.material = o.material.clone(); x.map = T.head; x.roughness = .5; x.userData.own = 1; } else if (/_body$/.test(n)) o.material.map = T.body; else if (/_opacity$/.test(n)) o.material.color.setScalar(.26); }); c._naama = m; };
    if (c.model) c.onModel(c.model); return c;
  };
}
