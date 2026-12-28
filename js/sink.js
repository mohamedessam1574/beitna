// 🚰 حوض المطبخ بجد (نسخة 213): حوض غويط بحق، وحنفية مقوّسة بإيد، وصفّاية مواعين جنبه. الأرقام بمكان الحوض نفسه (الشخصية واقفة ناحية +z)
import * as THREE from 'three';
export const SINK = { x: .27, z0: -.155, z1: .195, top: .91, bot: .735, spout: [0, 1.185, -.03], lever: [.062, .985, -.235], rack: -.445 };
// أماكن الصفّاية: الأطباق واقفة، والكوبايات مقلوبة قدام
export const SLOT = { plate: i => [SINK.rack + .102 - i * .04, 1.046, -.045], cup: i => [SINK.rack - .065 + i * .115, .935, .105] };
export function sinkTop(g, w, { box, M, mesh }) {
  const S = SINK, body = M('#f4efe6'), top = M('#3e3a38', { roughness: .35 }), st = M('#d3d8db', { metalness: .45, roughness: .28 }), inn = M('#b9c0c5', { metalness: .35, roughness: .38, side: THREE.BackSide }), cr = M('#dfe3e6', { metalness: .5, roughness: .16 });
  // جسم الدولاب مفرّغ تحت الحوض
  box(g, w, .86, .13, body, 0, 0, -.245); box(g, w, .86, .1, body, 0, 0, .26); box(g, w / 2 - S.x, .86, .39, body, -(w / 2 + S.x) / 2, 0, .015); box(g, w / 2 - S.x, .86, .39, body, (w / 2 + S.x) / 2, 0, .015);
  const zd = S.z1 - S.z0, zm = (S.z0 + S.z1) / 2;
  box(g, w, .05, S.z0 + .33, top, 0, .86, (S.z0 - .33) / 2); box(g, w, .05, .33 - S.z1, top, 0, .86, (.33 + S.z1) / 2); for (const s of [-1, 1]) box(g, w / 2 - S.x, .05, zd, top, s * (w / 2 + S.x) / 2, .86, zm);
  // الحوض: خمس وشوش من جوه، وحرف مدوّر
  const bs = new THREE.BoxGeometry(S.x * 2 - .005, S.top - S.bot, zd - .005); bs.deleteAttribute('uv'); { const ix = [], a = bs.index.array; for (let i = 0; i < a.length; i++) if (i < 12 || i >= 18) ix.push(a[i]); bs.setIndex(ix); bs.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bs.attributes.position.count * 2), 2)); } mesh(bs, inn, g, 0, (S.top + S.bot) / 2, zm).castShadow = false;
  const rim = (l, x, z, ry) => { const m = mesh(new THREE.CylinderGeometry(.007, .007, l, 8).rotateZ(Math.PI / 2), st, g, x, S.top + .001, z); m.rotation.y = ry; }; rim(S.x * 2 + .012, 0, S.z0, 0); rim(S.x * 2 + .012, 0, S.z1, 0); rim(zd + .012, -S.x, zm, Math.PI / 2); rim(zd + .012, S.x, zm, Math.PI / 2);
  mesh(new THREE.CylinderGeometry(.034, .034, .004, 22), st, g, 0, S.bot + .003, zm - .03); mesh(new THREE.CylinderGeometry(.02, .02, .0045, 16), M('#3a3f43', { roughness: .5 }), g, 0, S.bot + .0036, zm - .03);
  // الحنفية
  mesh(new THREE.CylinderGeometry(.026, .03, .022, 20), cr, g, 0, S.top + .011, -.24);
  const c = new THREE.CatmullRomCurve3([[0, .92, -.24], [0, 1.1, -.24], [0, 1.235, -.235], [0, 1.295, -.19], [0, 1.312, -.135], [0, 1.293, -.075], [0, 1.245, -.036], [0, 1.2, -.03]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(c, 40, .0125, 12, false), cr, g); mesh(new THREE.CylinderGeometry(.0155, .0155, .03, 16), cr, g, 0, 1.2, -.03);
  const hb = mesh(new THREE.CylinderGeometry(.013, .013, .04, 12).rotateZ(Math.PI / 2), cr, g, .026, .985, -.24); const lv = new THREE.Group(); lv.userData.mv = 1; lv.position.set(.045, .985, -.24); g.add(lv); mesh(new THREE.CapsuleGeometry(.0065, .055, 4, 10), cr, lv, .004, .034, .004); g.userData.lever = lv; hb.castShadow = false;
  // الصفّاية: صينية وسلك ومسنّات بين الأطباق
  const rx = S.rack, wire = M('#e7eaec', { metalness: .3, roughness: .35 }), R = .003, bar = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = new THREE.Vector3().subVectors(B, A), m = mesh(new THREE.CylinderGeometry(R, R, d.length(), 6), wire, g, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = false; };
  const x0 = rx - .135, x1 = rx + .135, z0 = -.2, z1 = .18, y0 = .928, y1 = .995; box(g, .29, .012, .4, M('#8fa3ad', { roughness: .45 }), rx, .91, -.01);
  for (const y of [y0, y1]) { bar([x0, y, z0], [x1, y, z0]); bar([x0, y, z1], [x1, y, z1]); bar([x0, y, z0], [x0, y, z1]); bar([x1, y, z0], [x1, y, z1]); } for (const x of [x0, x1]) for (const z of [z0, z1]) bar([x, .92, z], [x, y1, z]);
  for (let i = 0; i < 6; i++) { const x = rx - .118 + i * .04; bar([x, y0, -.125], [x, y1 + .02, -.125]); bar([x, y0, .035], [x, y1 + .02, .035]); } bar([x0, y0, -.125], [x1, y0, -.125]); bar([x0, y0, .035], [x1, y0, .035]);
}
