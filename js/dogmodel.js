// 🐕 كلب حراسة حقيقي (جيرمن شيبرد) مبني بالكود بنفس طريقة القطة: جسم بعضم، فرو طبقات، سرج أسود على الضهر،
// ودان واقفة، بوز طويل وفك بيتفتح (نباح ونهجان ولسان بره)، وديل كثيف بيتهز.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loft, chainW, furMesh, addAttrs, smooth } from './catmodel.js?v=255';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

export const DCOATS = {
  shepherd: { tan: '#a4703f', light: '#cda878', dark: '#1b1815', belly: '#cdb089' },
  black: { tan: '#2a2622', light: '#3b3530', dark: '#141210', belly: '#3a342e' },
};

const BONES = [
  ['hips', null, [0, .55, -.28]],
  ['sp1', 'hips', [0, .012, .18]],
  ['sp2', 'sp1', [0, .012, .18]],
  ['chest', 'sp2', [0, .006, .16]],
  ['neck', 'chest', [0, .07, .1]],
  ['head', 'neck', [0, .14, .06]],
  ['jaw', 'head', [0, -.032, .02]],
  ['shL', 'chest', [.075, -.085, .02]], ['elL', 'shL', [0, -.2, -.045]], ['wrL', 'elL', [0, -.2, .012]], ['pwL', 'wrL', [0, -.05, .03]],
  ['shR', 'chest', [-.075, -.085, .02]], ['elR', 'shR', [0, -.2, -.045]], ['wrR', 'elR', [0, -.2, .012]], ['pwR', 'wrR', [0, -.05, .03]],
  ['thL', 'hips', [.085, -.04, -.02]], ['knL', 'thL', [0, -.18, .1]], ['hkL', 'knL', [0, -.2, -.12]], ['hpL', 'hkL', [0, -.11, .03]],
  ['thR', 'hips', [-.085, -.04, -.02]], ['knR', 'thR', [0, -.18, .1]], ['hkR', 'knR', [0, -.2, -.12]], ['hpR', 'hkR', [0, -.11, .03]],
  ['t0', 'hips', [0, .03, -.165]],
];
for (let i = 1; i < 9; i++) BONES.push(['t' + i, 't' + (i - 1), [0, 0, -.048]]);

export function buildDog(opts = {}) {
  const coat = DCOATS[opts.coat] || DCOATS.shepherd;
  const SHELLS = opts.shells ?? 10, LEN = opts.len ?? .02;
  const cTan = new THREE.Color(coat.tan), cLight = new THREE.Color(coat.light), cDark = new THREE.Color(coat.dark), cBelly = new THREE.Color(coat.belly);
  const bones = {}, list = [];
  for (const [n, par, p] of BONES) { const b = new THREE.Bone(); b.name = 'dog_' + n; b.position.set(...p); bones[n] = b; list.push(b); if (par) bones[par].add(b); }
  const root = new THREE.Group(); root.name = 'dog';
  const body = new THREE.Group(); root.add(body); body.add(bones.hips); body.updateMatrixWorld(true);
  const bi = n => list.indexOf(bones[n]);
  const wp = n => bones[n].getWorldPosition(new THREE.Vector3());
  const ch = names => names.map((n, k) => ({ i: bi(n), p: wp(n), own: k === names.length - 1 }));
  const noise = (x, y, z) => Math.sin(x * 41 + Math.sin(z * 27) * 2) * Math.sin(y * 33 + x * 9) * .5 + Math.sin(z * 19 + y * 11) * .5;
  // سرج أسود على الضهر، بني على الجناب والرجلين، فاتح تحت
  const coatAt = (v, part, k = 0) => {
    const c = cTan.clone(); const n = noise(v.x, v.y, v.z) * .07;
    if (part === 'body') {
      const top = smooth(.545, .625, v.y + Math.abs(v.x) * -.42 + noise(v.x * 2, v.y * 2, v.z * 2) * .022 + (v.z > .3 ? -.06 : 0));
      const saddleZ = smooth(-.46, -.36, v.z) * smooth(.36, .2, v.z);
      c.lerp(cDark, Math.min(1, top * saddleZ * 1.3 + smooth(.62, .7, v.y) * smooth(.3, .4, v.z) * .5));
      c.lerp(cBelly, smooth(.5, .42, v.y) * .6);
    }
    if (part === 'leg') { c.lerp(cLight, smooth(.34, .05, v.y) * .62); if (k) c.lerp(cDark, smooth(.48, .55, v.y) * .25); }
    if (part === 'tail') c.lerp(cDark, smooth(.1, .5, k) * .85);
    if (part === 'head') {
      c.lerp(cDark, smooth(.48, .55, v.z) * .95);                       // البوز أسود
      c.lerp(cDark, smooth(.82, .86, v.y) * smooth(.4, .36, v.z) * .55); // خط على الراس
      c.lerp(cLight, smooth(.75, .72, v.y) * smooth(.4, .46, v.z) * .3 * (1 - smooth(.5, .55, v.z)));
    }
    c.lerp(cLight, Math.max(0, n)); c.multiplyScalar(1 + n * .4);
    return c;
  };
  const SEG = opts.seg ?? 20, parts = [];
  // الجسم والرقبة
  {
    const prof = [
      [-.47, .56, .02, .02, .02], [-.457, .565, .06, .06, .066], [-.42, .57, .095, .08, .1], [-.36, .575, .11, .085, .115], [-.28, .58, .108, .08, .1],
      [-.18, .59, .098, .08, .085], [-.08, .6, .104, .085, .125], [.02, .61, .114, .09, .165], [.12, .62, .12, .09, .195], [.22, .625, .115, .09, .195],
      [.3, .63, .1, .085, .165], [.355, .655, .085, .08, .12], [.39, .695, .072, .07, .085], [.415, .74, .064, .064, .07], [.43, .785, .058, .058, .06],
    ];
    const chain = ch(['hips', 'sp1', 'sp2', 'chest', 'neck', 'head']);
    chain[0].p.z -= .25;
    const rings = prof.map(([z, cy, rx, rt, rb], i) => ({ c: V(0, cy, z), rx, rt, rb, wf: v => chainW(V(0, v.y * .3 + cy * .7, z), chain), fur: 1 }));
    rings.forEach((r, i) => { if (i > 10) { const t = rings[Math.min(prof.length - 1, i + 1)].c.clone().sub(rings[i - 1].c).normalize(); r.up = V(0, 1, 0).sub(t.clone().multiplyScalar(t.y)).normalize(); } });
    parts.push(loft(rings, SEG + 6, v => coatAt(v, 'body')));
  }
  const leg = (side, front) => {
    const s = side === 'L' ? 1 : -1;
    const names = front ? ['sh', 'el', 'wr', 'pw'].map(n => n + side) : ['th', 'kn', 'hk', 'hp'].map(n => n + side);
    const chain = ch(names), P = chain.map(c => c.p);
    const radii = front ? [[.055, .07], [.042, .05], [.03, .032], [.024, .025], [.022, .023], [.021, .022]] : [[.07, .095], [.055, .075], [.036, .042], [.026, .03], [.022, .024], [.02, .021], [.02, .02]];
    const top = P[0].clone().add(V(-s * .022, .045, front ? .005 : -.015));
    const pts = front ? [top, P[0].clone().lerp(P[1], .45), P[1], P[1].clone().lerp(P[2], .5), P[2], P[3].clone().add(V(0, .014, -.01))] : [top, P[0].clone().lerp(P[1], .5), P[1], P[1].clone().lerp(P[2], .5), P[2], P[2].clone().lerp(P[3], .5), P[3].clone().add(V(0, .01, 0))];
    const rings = pts.map((c, i) => ({ c, rx: radii[i][0], rt: radii[i][1], rb: radii[i][1], up: V(0, 0, 1), wf: () => chainW(c, chain, .3), fur: 1 - i * .1 }));
    // أول الرجل نصه ماشي مع الجسم: الكتف ميطلعش كوع لما يقعد (نسخة 251)
    const base = bi(front ? 'chest' : 'hips'), rootW = d => [[chain[0].i, 1 - (.35 + d * .5)], [base, .35 + d * .5]];
    const dir = pts[0].clone().sub(pts[1]).normalize();
    [[.6, .9], [.85, .62], [1, .25]].reverse().forEach(([d, k]) => rings.unshift({ c: pts[0].clone().addScaledVector(dir, d * (front ? .035 : .05)), rx: rings[0].rx * k, rt: rings[0].rt * k, rb: rings[0].rb * k, up: V(0, 0, 1), wf: v => rootW(d), fur: 1 }));
    rings[3].wf = () => rootW(.25);
    parts.push(loft(rings, SEG, v => coatAt(v, 'leg', front ? 1 : 0)));
    const pc = P[3].clone().add(V(0, .012, .01));
    const paw = new THREE.SphereGeometry(1, 12, 8); paw.scale(.028, .018, .038); paw.translate(pc.x, pc.y, pc.z + .006);
    addAttrs(paw, v => coatAt(v, 'leg', 1), () => [[chain[3].i, 1]], () => .35);
    parts.push(paw);
  };
  leg('L', true); leg('R', true); leg('L', false); leg('R', false);
  // الديل الكثيف
  {
    const names = []; for (let i = 0; i <= 8; i++) names.push('t' + i);
    const chain = ch(names), rings = [], N = 20;
    for (let i = 0; i <= N; i++) {
      const k = i / N, a = chain[0].p, b = chain[8].p.clone().add(V(0, 0, -.04));
      const c = a.clone().lerp(b, k).add(V(0, 0, i === 0 ? .04 : 0));
      const r = i === 0 ? .03 : .028 + Math.sin(k * Math.PI) * .012 - (k > .9 ? (k - .9) * .2 : 0);
      rings.push({ c, rx: r, rt: r, rb: r * 1.15, w: chainW(c, chain, .4), fur: 1.4 + k * .6, p: 2 });
    }
    parts.push(loft(rings, 12, (v, a, k) => coatAt(v, 'tail', k)));
  }
  // الراس والبوز
  const H = wp('head'), J = wp('jaw');
  {
    const hw = [[bi('head'), 1]];
    const prof = [
      [-.092, .01, .025, .025, .02], [-.082, .012, .058, .058, .048], [-.055, .012, .074, .068, .062], [-.015, .006, .08, .064, .068], [.025, -.004, .066, .05, .06],
      [.055, -.02, .047, .036, .042], [.095, -.026, .041, .031, .03], [.135, -.029, .036, .027, .02], [.165, -.028, .029, .022, .015], [.182, -.027, .017, .014, .01],
    ];
    const eyes = [-1, 1].map(s => V(H.x + s * .054, H.y + .022, H.z + .036));
    const rings = prof.map(([z, cy, rx, rt, rb], i) => ({
      c: V(H.x, H.y + cy, H.z + z), rx, rt, rb, w: hw, p: i > 4 ? 2.5 : 2.1,
      dent: v => { for (const e of eyes) { const d = v.distanceTo(e); if (d < .026) v.lerp(e, (1 - d / .026) * .35); } },
      fur: v => { let f = .5; for (const e of eyes) f = Math.min(f, smooth(.012, .026, v.distanceTo(e)) * .5); return f * (1 - smooth(.08, .15, v.z - H.z) * .6); },
    }));
    parts.push(loft(rings, SEG + 4, v => coatAt(v, 'head')));
    // الفك التحتاني (بيتفتح)
    const jw = [[bi('jaw'), 1]];
    const jp = [[.0, -.02, .042, .02, .028], [.04, -.024, .036, .014, .024], [.09, -.026, .03, .01, .019], [.13, -.025, .024, .008, .014], [.155, -.023, .015, .006, .008]];
    parts.push(loft(jp.map(([z, cy, rx, rt, rb]) => ({ c: V(J.x, J.y + cy, J.z + z), rx, rt, rb, w: jw, fur: .3, p: 2.3 })), SEG, v => coatAt(V(v.x, v.y, v.z + .02), 'head')));
  }
  const geo = mergeGeometries(parts.map(g => { g.deleteAttribute('normal'); g.computeVertexNormals(); return g; }));
  const skel = new THREE.Skeleton(list);
  const meshes = [furMesh(geo, skel, SHELLS, LEN)]; meshes[0].material.userData.u.uGrav.value = .5; body.add(meshes[0]);
  // عينين، مناخير، ودان، بق ولسان
  const head = bones.head, jaw = bones.jaw;
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: '#3b2412', roughness: .1, clearcoat: 1, emissive: '#7fd8ff', emissiveIntensity: 0 });
  const pupMat = new THREE.MeshPhysicalMaterial({ color: '#050505', roughness: .1, clearcoat: 1 });
  const lids = [];
  [-1, 1].forEach(s => {
    const piv = new THREE.Group(); piv.position.set(s * .054, .022, .036); piv.rotation.y = s * .55; head.add(piv);
    const e = new THREE.Mesh(new THREE.SphereGeometry(.013, 14, 10), eyeMat); e.scale.z = .8; piv.add(e);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(.007, 10, 8), pupMat); pp.position.z = .009; pp.scale.z = .4; piv.add(pp);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.015, 12, 6, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: cDark, roughness: .9 })); lid.rotation.x = -1.2; piv.add(lid); lids.push(lid);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.017, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#0b0a0a', roughness: .3, clearcoat: .8 })); nose.scale.set(1.15, .8, .8); nose.position.set(0, -.016, .185); head.add(nose);
  const ears = [];
  const earMat = new THREE.MeshStandardMaterial({ color: cDark.clone().lerp(cTan, .25), roughness: .9, side: THREE.DoubleSide });
  const earIn = new THREE.MeshStandardMaterial({ color: '#c99478', roughness: .9, side: THREE.DoubleSide });
  [-1, 1].forEach(s => {
    const piv = new THREE.Group(); piv.position.set(s * .045, .055, -.04); head.add(piv);
    const og = new THREE.ConeGeometry(.045, .115, 12, 1, true, Math.PI * .5, Math.PI); og.translate(0, .052, 0);
    piv.add(new THREE.Mesh(og, earMat));
    const ig = new THREE.ConeGeometry(.036, .095, 12, 1, true, Math.PI * .55, Math.PI * .9); ig.translate(0, .045, .005);
    piv.add(new THREE.Mesh(ig, earIn));
    ears.push(piv);
  });
  const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshStandardMaterial({ color: '#3a1518', roughness: .7 })); mouthIn.scale.set(.9, .45, 2.2); mouthIn.position.set(0, -.034, .09); head.add(mouthIn);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), new THREE.MeshStandardMaterial({ color: '#d9707c', roughness: .45 })); tongue.scale.set(1, .25, 2.2); tongue.position.set(0, -.006, .1); jaw.add(tongue);
  // طوق جلد بلوحة
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.078, .01, 6, 24), new THREE.MeshStandardMaterial({ color: '#8b1e1e', roughness: .6 })); collar.rotation.x = -1.17; collar.position.set(0, .07, .03); bones.neck.add(collar);
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .003, 12), new THREE.MeshStandardMaterial({ color: '#d8b04a', metalness: .8, roughness: .3 })); tag.rotation.x = Math.PI / 2; tag.position.set(0, -.08, .012); collar.add(tag);
  collar.userData.leashAt = tag;

  /* ---------------- الحركات ---------------- */
  const names = Object.keys(bones);
  const cur = {}; names.forEach(n => (cur[n] = [0, 0, 0]));
  const st = { hipsY: .55, hipsZ: -.28, roll: 0, lid: 0, ears: 0, jaw: 0, puff: 1 };
  const POSES = {
    stand: { b: { neck: [-.35, 0, 0], head: [.35, 0, 0], t0: [-1.0, 0, 0], tail: [.08, 0, 0] } },
    alert: { b: { neck: [-.6, 0, 0], head: [.45, 0, 0], t0: [-.35, 0, 0], tail: [.04, 0, 0] }, ears: -.15 },
    sit: {
      hipsY: .3, hipsZ: -.24, b: {
        hips: [-.85, 0, 0], sp1: [-.08, 0, 0], sp2: [-.04, 0, 0], chest: [.1, 0, 0], neck: [-.05, 0, 0], head: [.45, 0, 0],
        shL: [.82, 0, -.03], shR: [.82, 0, .03], elL: [0, 0, 0], elR: [0, 0, 0], wrL: [.05, 0, 0], wrR: [.05, 0, 0],
        thL: [-.7, 0, -.1], thR: [-.7, 0, .1], knL: [2.2, 0, 0], knR: [2.2, 0, 0], hkL: [-2.0, 0, 0], hkR: [-2.0, 0, 0], hpL: [1.45, 0, 0], hpR: [1.45, 0, 0],
        t0: [.55, .5, 0], tail: [0, .12, 0],
      },
    },
    lie: {
      hipsY: .2, b: {
        hips: [.03, 0, 0], neck: [-.55, 0, 0], head: [.5, 0, 0],
        shL: [1.05, 0, -.05], shR: [1.05, 0, .05], elL: [-2.55, 0, 0], elR: [-2.55, 0, 0], wrL: [.15, 0, 0], wrR: [.15, 0, 0],
        thL: [-1.25, 0, -.2], thR: [-1.25, 0, .2], knL: [2.4, 0, 0], knR: [2.4, 0, 0], hkL: [-1.1, 0, 0], hkR: [-1.1, 0, 0], hpL: [-.2, 0, 0], hpR: [-.2, 0, 0],
        t0: [-.3, .5, 0], tail: [0, .12, 0],
      },
    },
    side: {
      hipsY: .14, roll: 1.35, b: {
        hips: [0, .1, 0], neck: [.1, .1, 0], head: [.15, .05, 0],
        shL: [-.5, 0, 0], shR: [-.35, 0, 0], elL: [.5, 0, 0], elR: [.4, 0, 0], thL: [-.4, 0, 0], thR: [-.25, 0, 0], knL: [.7, 0, 0], knR: [.6, 0, 0], hkL: [-.5, 0, 0], hkR: [-.5, 0, 0],
        t0: [-.3, .2, 0], tail: [0, .05, 0],
      }, lid: 1,
    },
    bow: { // دعوة للعب
      hipsY: .5, b: {
        hips: [.55, 0, 0], sp1: [.05, 0, 0], neck: [-1.05, 0, 0], head: [.6, 0, 0],
        shL: [-1.55, 0, 0], shR: [-1.55, 0, 0], elL: [1.3, 0, 0], elR: [1.3, 0, 0], wrL: [-.4, 0, 0], wrR: [-.4, 0, 0],
        thL: [-.5, 0, 0], thR: [-.5, 0, 0], knL: [.2, 0, 0], knR: [.2, 0, 0], hkL: [.25, 0, 0], hkR: [.25, 0, 0],
        t0: [.45, 0, 0], tail: [.05, 0, 0],
      },
    },
    eat: { hipsY: .53, b: { hips: [.12, 0, 0], neck: [.75, 0, 0], head: [.55, 0, 0], shL: [-.15, 0, 0], shR: [-.15, 0, 0], elL: [.35, 0, 0], elR: [.35, 0, 0], wrL: [-.2, 0, 0], wrR: [-.2, 0, 0], thL: [-.1, 0, 0], thR: [-.1, 0, 0], knL: [.15, 0, 0], knR: [.15, 0, 0], t0: [-.8, 0, 0], tail: [.06, 0, 0] } },
    sniff: { b: { neck: [.5, 0, 0], head: [.6, 0, 0], t0: [-.6, 0, 0], tail: [.06, 0, 0] } },
    hold: { // ماسك هدوم الحرامي وبيشد لورا
      hipsY: .44, b: {
        hips: [.15, 0, 0], neck: [-.2, 0, 0], head: [.25, 0, 0],
        shL: [-.8, 0, 0], shR: [-.7, 0, 0], elL: [.6, 0, 0], elR: [.5, 0, 0], wrL: [-.3, 0, 0], wrR: [-.3, 0, 0],
        thL: [-.8, 0, 0], thR: [-.8, 0, 0], knL: [1.3, 0, 0], knR: [1.3, 0, 0], hkL: [-.55, 0, 0], hkR: [-.55, 0, 0],
        t0: [-.5, 0, 0], tail: [.04, 0, 0],
      }, ears: .6,
    },
  };
  POSES.paw = { ...POSES.sit, b: { ...POSES.sit.b, shR: [-.2, 0, -.08], elR: [1.0, 0, 0], wrR: [.5, 0, 0], head: [.35, .15, -.12] } };
  POSES.sitalert = { ...POSES.sit, b: { ...POSES.sit.b, neck: [-.3, 0, 0], head: [.4, 0, 0] }, ears: -.15 };
  POSES.liesleep = { ...POSES.lie, b: { ...POSES.lie.b, neck: [-.1, 0, 0], head: [.35, 0, 0] }, lid: 1 };

  const state = { pose: 'stand', speed: 0, phase: 0, t: 0, wag: .3, tailUp: 0, look: null, bark: 0, pant: 0, earsBack: 0, lidOverride: 0, tug: 0 };
  function target(n) {
    const P = POSES[state.pose] || POSES.stand;
    const b = P.b[n]; if (b) return b;
    if (n[0] === 't' && n !== 'thL' && n !== 'thR') return P.b.tail || [.06, 0, 0];
    return null;
  }
  function update(dt) {
    state.t += dt;
    const P = POSES[state.pose] || POSES.stand;
    const k = 1 - Math.exp(-dt * (state.fast ? 14 : 7));
    for (const n of names) { const tg = target(n) || [0, 0, 0], c = cur[n]; for (let i = 0; i < 3; i++) c[i] += (tg[i] - c[i]) * k; }
    st.hipsY += ((P.hipsY ?? .55) - st.hipsY) * k; st.hipsZ += ((P.hipsZ ?? -.28) - st.hipsZ) * k; st.roll += ((P.roll ?? 0) - st.roll) * k;
    st.lid += (Math.max(P.lid ?? 0, state.lidOverride) - st.lid) * Math.min(1, dt * 8);
    st.ears += (((P.ears ?? 0) + state.earsBack) - st.ears) * k;
    for (const n of names) { const c = cur[n]; bones[n].rotation.set(c[0], c[1], c[2]); }
    bones.hips.position.y = st.hipsY; bones.hips.position.z = st.hipsZ;
    body.rotation.z = st.roll; body.position.y = Math.abs(Math.sin(st.roll)) * .1; body.position.x = Math.sin(st.roll) * .18;
    // مشي/جري
    if (state.speed > .01 && ['stand', 'alert', 'sniff', 'hold'].includes(state.pose)) {
      const run = state.speed > 1.9;
      state.phase += dt * (run ? 2.2 + state.speed * .35 : 1.1 + state.speed * 1.0);
      const A = run ? .7 : .4 * Math.min(1, state.speed / .8 + .3);
      const legs = run ? [['thL', 0], ['thR', .1], ['shL', .5], ['shR', .6]] : [['thL', 0], ['shL', .25], ['thR', .5], ['shR', .75]];
      for (const [n, off] of legs) {
        const ph = (state.phase + off) * TAU, s = Math.sin(ph), sw = Math.max(0, Math.cos(ph)), side = n.slice(-1);
        if (n[0] === 's') { bones[n].rotation.x += -s * A; bones['el' + side].rotation.x += sw * A * 1.2; bones['wr' + side].rotation.x += -sw * A * 1.3; }
        else { bones[n].rotation.x += -s * A * .9; bones['kn' + side].rotation.x += sw * A * 1.2; bones['hk' + side].rotation.x += -sw * A * 1.1 + s * A * .25; bones['hp' + side].rotation.x += sw * A * .5; }
      }
      if (run) { const fl = Math.sin(state.phase * TAU - .6); bones.sp1.rotation.x += fl * .15; bones.sp2.rotation.x += fl * .1; bones.chest.rotation.x -= fl * .08; bones.hips.position.y += Math.abs(Math.sin(state.phase * TAU)) * .04; bones.neck.rotation.x += .2; }
      else { bones.hips.rotation.y += Math.sin(state.phase * TAU) * .04; bones.chest.rotation.y -= Math.sin(state.phase * TAU) * .04; bones.hips.position.y += Math.abs(Math.sin(state.phase * TAU * 2)) * .008; bones.head.rotation.x += Math.sin(state.phase * TAU * 2) * .03; }
    }
    // الديل: بيتهز يمين وشمال، أسرع لما يكون مبسوط
    const w = state.wag;
    for (let i = 0; i <= 8; i++) {
      const b = bones['t' + i];
      b.rotation.y += Math.sin(state.t * (3 + w * 11) - i * .25) * w * (.1 + i * .03);
      if (state.tailUp && i === 0 && ['stand', 'alert', 'sniff', 'eat'].includes(state.pose)) b.rotation.x += state.tailUp * 1.0;
    }
    if (state.look) { const y = Math.max(-1.1, Math.min(1.1, state.look.yaw)); bones.neck.rotation.y += y * .45; bones.head.rotation.y += y * .5; bones.head.rotation.x += (state.look.pitch || 0) * .5; }
    // نباح: الراس بتتنطر لفوق والبق بيتفتح
    state.bark = Math.max(0, state.bark - dt);
    const bk = state.bark > 0 ? Math.sin(Math.min(1, (0.35 - state.bark) / .35) * Math.PI) : 0;
    // نهجان: البق مفتوح واللسان بره
    const pantJ = state.pant ? .32 + Math.sin(state.t * 14) * .05 : 0;
    st.jaw += (Math.max(bk * .55, pantJ, state.tug ? .12 : 0) - st.jaw) * Math.min(1, dt * 16);
    bones.jaw.rotation.x = st.jaw;
    if (bk) { bones.head.rotation.x -= bk * .25; bones.chest.rotation.x -= bk * .05; }
    tongue.position.z = .1 + (state.pant ? .03 : 0); tongue.position.y = -.006 - (state.pant ? .006 : 0); tongue.rotation.x = state.pant ? .35 : 0;
    if (state.pant) bones.chest.scale.set(1, 1 + Math.sin(state.t * 14) * .02, 1); else bones.chest.scale.set(1, 1, 1);
    // شد (ماسك الحرامي)
    if (state.tug) { const tg = Math.sin(state.t * 9); bones.neck.rotation.y += tg * .25; bones.head.rotation.y += tg * .2; bones.hips.position.z -= Math.max(0, tg) * .03; }
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(-.1 - st.ears * .7, s * (.15 - st.ears * .4), -s * (.22 + st.ears * .6)); });
    const blink = ((state.t * .29) % 1) > .975 ? 1 : 0;
    lids.forEach(l => (l.rotation.x = -1.2 + Math.max(st.lid, blink) * 2.3));
    const glow = state.night ? 1 : 0;
    eyeMat.emissiveIntensity += (glow * .5 * (1 - st.lid) - eyeMat.emissiveIntensity) * Math.min(1, dt * 2);
  }
  function snap() { state.fast = true; for (let i = 0; i < 30; i++) update(1 / 30); state.fast = false; }
  return { root, body, bones, state, update, snap, meshes, collar, POSES, setPose(p) { if (POSES[p]) state.pose = p; }, bark() { state.bark = .35; }, dispose() { geo.dispose(); meshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); } };
}
