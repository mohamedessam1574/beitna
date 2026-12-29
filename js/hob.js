// 🔥 البوتاجاز بجد (نسخة 232): أربع عيون بشبك حديد، ومفاتيح بتتلف، وشعلة زرقا طالعة من الفتحات بتعلى وتوطى على قد لفّة المفتاح.
// الأرقام بمكان البوتاجاز نفسه (اللي واقف قدامه ناحية +z، واليمين +x)
import * as THREE from 'three';
import { V, cl, sm, std, tex } from './chorelib.js?v=240';

export const HOB = { top: .931, grate: .966, main: [-.15, .055], side: [.145, -.185], rest: [.145, .06], back: [-.15, -.185], kz: .262, kx: [-.15, .145, -.24, .235] };   // العين الكبيرة، والصغيرة، وعينين فاضيين
// لفّة المفتاح زي البوتاجاز الحقيقي: شمال على طول بتبقى عالية، وكل ما تكمّل لف بتوطى
export const KN = { on: .55, hi: 1.35, lo: 3.5 };
export const heatOf = a => a < KN.on ? 0 : a < KN.hi ? .55 + .45 * (a - KN.on) / (KN.hi - KN.on) : 1 - .8 * cl((a - KN.hi) / (KN.lo - KN.hi), 0, 1);
export const angOf = h => h <= 0 ? 0 : KN.hi + (1 - cl(h, .2, 1)) / .8 * (KN.lo - KN.hi);

const uT = { value: 0 }, NP = 34;
let flameG = null, glowT = null;
function flameGeo() {
  // شعلة واحدة: 3 شرايح متقاطعة رفيعة، الشيدر بيتنيها لبرّه وبعدين لفوق
  const P = [], I = [], n = 7; for (let s = 0; s < 3; s++) { const a = s * Math.PI / 3, c = Math.cos(a), d = Math.sin(a), o = P.length / 3; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) P.push(e * c, i / n, e * d); for (let i = 0; i < n; i++) { const q = o + i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
export function makeFlame(r0, ports = NP) {
  flameG = flameG || flameGeo();
  const u = { uT, uH: { value: 0 }, uR: { value: r0 }, uL: { value: 0 }, uP: { value: .11 } };   // uH: العلو، uL: لحظة الولعة، uP: نص قطر قاع الحلة اللي فوقها
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `uniform float uT, uH, uR, uL, uP; varying float vU, vW, vI, vH; attribute float aI;
void main(){ float a = aI * 6.28318, h = fract(sin(aI*917.3)*43758.5); float fl = .88 + .12*sin(uT*(17.+h*9.)+h*40.) + .07*sin(uT*41.+h*90.); float H = uH * fl; vU = position.y; vI = h; vH = uH; vW = position.x + position.z;
 float len = .016 + .042*H + .040*H*H, u = vU; float w = (.0032 + .0030*H) * (u < .22 ? .62 + u*1.7 : pow(max(0., 1. - (u-.22)/.80), .75));
 float out_ = len * (u*1.02 - u*u*.22), up = len*.95*u*u*(1.-.42*smoothstep(.6,1.,u));   // برّه وبعدين فوق، وتحت القاع بتتفرد
 up = min(up, .021 + .004*u); float r = uR + out_; up += smoothstep(uP-.004, uP+.022, r)*.022*u; r += (h-.5)*.004*u; vec3 d = vec3(cos(a), 0., sin(a)), t = vec3(-d.z, 0., d.x);
 vec3 p = d*r + vec3(0., up + .002, 0.) + t*position.x*w + vec3(0.,1.,0.)*position.z*w*.8 + t*sin(uT*23.+h*30.)*.0016*u*u;
 gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float uT; varying float vU, vW, vI, vH; void main(){ float e = 1. - abs(vW); float core = smoothstep(.42,.0,vU)*smoothstep(.25,1.,e);
 vec3 c = mix(vec3(.05,.20,1.), vec3(.16,.42,1.), e) * (.42 + .75*smoothstep(1.,.15,vU)); c += vec3(.25,.75,1.)*core*.9; c += vec3(.25,.10,.75)*smoothstep(.5,.95,vU)*.30;
 float yl = step(.80, fract(vI*7.7 + floor(uT*3.+vI*5.)*.37)) * smoothstep(.75,1.,vH); c = mix(c, vec3(1.,.42,.08), yl*smoothstep(.35,.8,vU)*.85);
 float al = smoothstep(0.,.35,e) * smoothstep(1.,.45,vU) * smoothstep(0.,.12,vH) * .85; gl_FragColor = vec4(c*al, al); }`,
  });
  const g = new THREE.InstancedBufferGeometry(); g.index = flameG.index; g.setAttribute('position', flameG.attributes.position); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: ports }, (_, i) => i / ports)), 1)); g.instanceCount = ports;
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; o.visible = false; o.userData.mv = o.userData.noBatch = 1; o.userData.u = u; return o;
}

/* ================= الشكل ================= */
export function hobTop(g, w, { box, M, mesh }) {
  const [glass, trim, iron, steel, brass, blk] = [M('#8b9095', { roughness: .36, metalness: .38 }), M('#c3c8cc', { metalness: .5, roughness: .28 }), M('#242528', { roughness: .66, metalness: .25 }), M('#8f959b', { metalness: .55, roughness: .38 }), M('#8a6a35', { metalness: .55, roughness: .42 }), M('#141518', { roughness: .5, metalness: .2 })];
  box(g, .75, .014, .61, trim, 0, .908, .005); box(g, .735, .010, .595, glass, 0, .921, .005);
  const cy = (rt, rb, h, m, x, y, z, n = 26) => { const o = mesh(new THREE.CylinderGeometry(rt, rb, h, n), m, g, x, y + h / 2, z); o.castShadow = false; return o; };
  const T = HOB.top, burner = (x, z, r) => {
    cy(r * 1.5, r * 1.58, .003, steel, x, T, z, 32); cy(r * .98, r * 1.04, .010, brass, x, T + .002, z, 30); cy(r * 1.02, r * 1.02, .0045, steel, x, T + .011, z, 30); const c = cy(r * .90, r * .99, .006, blk, x, T + .0155, z, 30); c.receiveShadow = true;
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, p = mesh(BXS, blk, g, x + Math.cos(a) * r * 1.0, T + .0075, z + Math.sin(a) * r * 1.0); p.rotation.y = -a; p.castShadow = false; }   // فتحات الغاز
    cy(.0022, .0022, .012, M('#e9e4da', { roughness: .4 }), x + r * 1.18, T, z + r * .35, 8);   // شمعة الشرارة
  }, BXS = new THREE.BoxGeometry(.003, .0055, .0030);
  const [mx, mz] = HOB.main; burner(mx, mz, .053); burner(HOB.rest[0], HOB.rest[1], .034); burner(HOB.back[0], HOB.back[1], .034); burner(HOB.side[0], HOB.side[1], .027);
  // الشبك: إطار وأذرع داخلة ناحية العين
  const G = HOB.grate, bar = (x0, z0, x1, z1, t = .0085) => { const L = Math.hypot(x1 - x0, z1 - z0), b = mesh(new THREE.BoxGeometry(L, .010, t), iron, g, (x0 + x1) / 2, G - .005, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); return b; };
  for (const cx of [mx, HOB.rest[0]]) {
    const x0 = cx - .138, x1 = cx + .138, z0 = -.285, z1 = .175; bar(x0, z0, x1, z0); bar(x0, z1, x1, z1); bar(x0, z0, x0, z1); bar(x1, z0, x1, z1); bar(x0, -.068, x1, -.068);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x0, -.068], [x1, -.068]]) { const f = mesh(new THREE.BoxGeometry(.012, G - T, .012), iron, g, x, (G + T) / 2, z); f.castShadow = false; }
    for (const [bx, bz, r] of [[cx, cx === mx ? mz : HOB.rest[1], cx === mx ? .040 : .030], [cx, HOB.back[1], .024]]) { bar(x0, bz, bx - r, bz); bar(bx + r, bz, x1, bz); const a = bz > -.06 ? -.068 : z0, b = bz > -.06 ? z1 : -.068; bar(bx, a, bx, bz - r); bar(bx, bz + r, bx, b); }
  }
  // المفاتيح: قاعدة مكتوب عليها النار، والمفتاح نفسه بيتلف
  const dial = tex(128, 128, (c, s) => { c.clearRect(0, 0, s, s); c.translate(64, 64); c.strokeStyle = '#e8eaec'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 50, -Math.PI / 2 - KN.lo, -Math.PI / 2 - KN.hi); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -53, 5, 0, 7); c.fill(); const fl = (a, k) => { c.save(); c.rotate(-a); c.translate(0, -50); c.fillStyle = '#57a5ff'; c.beginPath(); c.moveTo(0, -11 * k); c.bezierCurveTo(9 * k, -2 * k, 8 * k, 8 * k, 0, 8 * k); c.bezierCurveTo(-8 * k, 8 * k, -9 * k, -2 * k, 0, -11 * k); c.fill(); c.restore(); }; fl(KN.hi, 1.15); fl(KN.lo, .62); });
  const dm = new THREE.MeshStandardMaterial({ map: dial, transparent: true, roughness: .4, depthWrite: false, emissive: '#ffffff', emissiveMap: dial, emissiveIntensity: .25 }), knobs = [];
  HOB.kx.forEach((x, i) => {
    const r = .021, d = mesh(new THREE.PlaneGeometry(.066, .066).rotateX(-Math.PI / 2), dm, g, x, T + .0012, HOB.kz); d.castShadow = false; d.renderOrder = 1;
    const k = new THREE.Group(); k.position.set(x, T, HOB.kz); k.userData.mv = 1; g.add(k); const p = (geo, m, y, z = 0) => { const o = mesh(geo, m, k, 0, y, z); o.castShadow = i === 0; return o; };
    p(new THREE.CylinderGeometry(r * .92, r, .009, 26), trim, .0045); p(new THREE.CylinderGeometry(r * .80, r * .9, .010, 26), steel, .0135); p(new THREE.BoxGeometry(.0095, .012, r * 1.75), trim, .0215); p(new THREE.BoxGeometry(.0028, .0008, r * .8), M('#d0342c', { roughness: .5 }), .0278, -r * .42); knobs.push(k);
  });
  g.userData.hob = { knobs, a: [0, 0, 0, 0] };
}

/* ================= النار شغالة ================= */
// i: 0 العين الكبيرة، 1 اليمين (الشاي)، 2 اللي ورا شمال، 3 الصغيرة ورا يمين (على ترتيب المفاتيح)
export function initHob(obj, { sfx, at, loopOn, loopOff }) {
  const H = obj.userData.hob, pos = [HOB.main, HOB.rest, HOB.back, HOB.side], R = [.056, .036, .036, .029], F = [], S = [0, 1, 2, 3].map(() => ({ a: 0, at: 0, lit: 0, h: 0, sp: 0, pop: 0, pan: .11 })); let loop = 0;
  glowT = glowT || tex(64, 64, (c, w) => { const q = c.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(90,150,255,1)'); q.addColorStop(.45, 'rgba(40,95,255,.5)'); q.addColorStop(1, 'rgba(10,30,160,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
  const flame = i => { if (F[i]) return F[i]; const f = makeFlame(R[i], i ? 22 : NP); f.position.set(pos[i][0], HOB.top + .009, pos[i][1]); obj.add(f); const gl = new THREE.Mesh(new THREE.PlaneGeometry(.23, .23).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); gl.position.set(pos[i][0], HOB.top + .003, pos[i][1]); gl.userData.mv = gl.userData.noBatch = 1; gl.renderOrder = 1; gl.visible = false; obj.add(gl); const sk = new THREE.Mesh(new THREE.SphereGeometry(.0024, 6, 5), new THREE.MeshBasicMaterial({ color: '#cfe4ff' })); sk.position.set(pos[i][0] + R[i] * 1.12, HOB.top + .0125, pos[i][1] + R[i] * .33); sk.visible = false; sk.userData.mv = sk.userData.noBatch = 1; obj.add(sk); return (F[i] = { f, gl, sk }); };
  return {
    S,
    // بيلف المفتاح للزاوية دي. quiet: من غير صوت ولا شرارة (لما ندخل نلاقيه والع)
    turn(i, a, quiet) { const s = S[i], on = a >= KN.on, was = s.at >= KN.on; s.at = a; if (quiet) { s.a = a; s.lit = on ? 1 : 0; s.h = heatOf(a); return; } if (on && !was) { s.sp = .0001; } if (!on && was) { if (s.lit) sfx('switch', { at: at(), vol: .35, rate: .8 }); s.lit = 0; s.sp = 0; } },
    lit: i => !!S[i].lit, heat: i => S[i].lit ? heatOf(S[i].a) : 0, pan(i, r) { S[i].pan = r; },
    tick(dt) {
      uT.value = (uT.value + dt) % 600; let any = 0;
      S.forEach((s, i) => {
        if (s.a !== s.at) { s.a += (s.at - s.a) * Math.min(1, dt * 16); if (Math.abs(s.at - s.a) < .004) s.a = s.at; H.knobs[i].rotation.y = s.a; }
        else if (H.knobs[i].rotation.y !== s.a) H.knobs[i].rotation.y = s.a;
        if (!s.sp && !s.lit && s.h < .004) { if (F[i] && F[i].f.visible) F[i].f.visible = F[i].gl.visible = F[i].sk.visible = false; return; }
        const E = flame(i);
        if (s.sp) { s.sp += dt; const k = Math.floor(s.sp / .13); if (k !== s.k) { s.k = k; s.fl = .05; sfx('tick', { at: at(), vol: .55, rate: 1.7 }); } s.fl -= dt; E.sk.visible = s.fl > 0; if (s.sp > .46) { s.sp = 0; s.k = -1; s.lit = 1; s.pop = 1; E.sk.visible = false; sfx('spray', { at: at(), vol: .28, rate: .55 }); } }
        const want = s.lit ? heatOf(s.a) : 0; s.h += (want - s.h) * Math.min(1, dt * (want > s.h ? 9 : 14)); s.pop = Math.max(0, s.pop - dt * 2.6);
        const u = E.f.userData.u; u.uH.value = s.h * (1 + s.pop * .55); u.uP.value = s.pan; E.f.visible = E.gl.visible = s.h > .01; E.gl.material.opacity = cl(s.h * .34 + s.pop * .3, 0, .7) * (.94 + .06 * Math.sin(uT.value * 19)); E.gl.scale.setScalar(.75 + s.h * .35); any = Math.max(any, s.h);
      });
      const l = any > .05 ? 1 + Math.round(any * 3) : 0; if (l !== loop) { loop = l; l ? loopOn('hob', 'fire', { at: at(), far: 7, vol: .10 + l * .05 }) : loopOff('hob', .25); }
    },
  };
}
