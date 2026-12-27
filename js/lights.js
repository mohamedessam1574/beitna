// 💡 نور ثابت العدد (نسخة 165): اللعبة كلها بتشتغل بنفس عدد اللمبات في كل مكان وكل وقت.
// قبل كده كل لمبة زيادة (الحريقة، التلفزيون، القمر في أوضة النوم، كشاف الرعب، نور العربية، ولمبات مستخبية جوه موديلات الزرع والكنبة)
// كانت بتتحسب في كل نقطة على الشاشة حتى وهي مطفية، ولما العدد يتغير الموبايل كان بيجهّز كل الألوان من الأول فاللعبة تقف.
// دلوقتي أي حاجة عايزة نور بتعمل VLight (نور على الورق)، والنور الحقيقي بيروح لأهم واحد فيهم.
import * as THREE from 'three';

export class VLight extends THREE.Object3D {
  constructor(color = '#fff', intensity = 0, distance = 0, angle = .5, penumbra = 0, decay = 2) {
    super(); this.color = new THREE.Color(color); this.intensity = intensity; this.distance = distance; this.angle = angle; this.penumbra = penumbra; this.decay = decay; this.target = new THREE.Object3D();
  }
}

export function initLights({ scene, lamps }) {
  const pool = Array.from({ length: lamps + 1 }, () => { const p = new THREE.PointLight('#ffcf8a', 0, 8, 2); scene.add(p); return p; });
  const spot = new THREE.SpotLight('#fff', 0, 10, .5, .5, 1.4); scene.add(spot, spot.target);
  const points = [], spots = [], live = [];
  const on = l => { if (l.intensity < .01) return false; for (let o = l; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
  return {
    lamps, pool,
    point(l) { points.push(l); return l; },
    spot(l) { spots.push(l); return l; },
    drop(a) { for (const l of a) for (const L of [points, spots]) { const i = L.indexOf(l); if (i >= 0) L.splice(i, 1); } },   // لمبات مكان مؤقت (ليلة الرعب)
    // near: أقرب لمبات البيت منوّرة (مترتبة)، set: بيحط بيانات اللمبة على النور الحقيقي
    update(near, set) {
      live.length = 0; for (const l of points) if (on(l)) live.push(l);
      const nL = Math.min(near.length, lamps, pool.length - live.length);
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i], x = live[pool.length - 1 - i];
        if (x) { x.updateWorldMatrix(true, false); p.position.setFromMatrixPosition(x.matrixWorld); p.color.copy(x.color); p.intensity = x.intensity; p.distance = x.distance; p.decay = x.decay; }
        else if (i < nL) { p.decay = 2; set(p, near[i]); }
        else p.intensity = 0;
      }
      let s = null; for (const l of spots) if (on(l) && (!s || l.intensity > s.intensity)) s = l;
      if (!s) { spot.intensity = 0; return; }
      s.updateWorldMatrix(true, false); s.target.updateWorldMatrix(true, false);
      spot.position.setFromMatrixPosition(s.matrixWorld); spot.target.position.setFromMatrixPosition(s.target.matrixWorld);
      spot.color.copy(s.color); spot.intensity = s.intensity; spot.distance = s.distance; spot.angle = s.angle; spot.penumbra = s.penumbra; spot.decay = s.decay;
    },
  };
}
