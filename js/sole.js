// ضل صغير ناعم تحت كل رجل، وضل أوسع وأخف تحت الجسم: رسمة واحدة للشخصية. من غيره الجزمة كانت باينة طايرة عن الأرض، خصوصاً بالليل
import * as THREE from 'three';
const N = 3, UP = .016, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _i = new THREE.Matrix4();
let tex = null;
function soft() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 8; i++) { const t = i / 8, k = Math.min(1, Math.max(0, (t - .25) / .75)); r.addColorStop(t, `rgba(0,0,0,${Math.pow(1 - k, 1.7).toFixed(3)})`); } g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (tex = new THREE.CanvasTexture(c));
}
let mat = null;
export function soles(c) {
  const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(N * 12), 3), C = new THREE.BufferAttribute(new Float32Array(N * 16), 4), uv = [], ix = [];
  for (let i = 0; i < N; i++) { uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  P.setUsage(THREE.DynamicDrawUsage); C.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', P); g.setAttribute('color', C); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.1);
  mat = mat || new THREE.MeshBasicMaterial({ map: soft(), transparent: true, depthWrite: false, vertexColors: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 7; m.userData.mv = 1;
  // مستطيل نصه (x,z) واتجاه طوله (dx,dz)، طوله L وعرضه W
  const quad = (i, x, y, z, dx, dz, L, W, al) => { const s = [[-1, -1], [-1, 1], [1, 1], [1, -1]]; for (let k = 0; k < 4; k++) { const u = s[k][0] * L, v = s[k][1] * W; P.setXYZ(i * 4 + k, x + dx * u - dz * v, y, z + dz * u + dx * v); C.setXYZW(i * 4 + k, 0, 0, 0, al); } };
  const bones = () => { if (m._m !== c.model) { m._m = c.model; const f = n => c.model && c.model.getObjectByName('Bip01_' + n); m._f = [f('L_Foot'), f('L_Toe0'), f('R_Foot'), f('R_Toe0')]; if (!m._f.every(Boolean)) m._f = null; } return m._f; };
  m.onBeforeRender = () => {
    const F = bones(), fl = c.floorY || 0; _i.copy(m.matrixWorld).invert(); _a.set(0, fl + UP, 0).applyMatrix4(_i); const y = c.root.parent ? _a.y : UP, on = c.root.position.y - fl < .1; let near = 0;
    for (let k = 0; k < 2; k++) {
      if (!F) { quad(k + 1, 0, y, 0, 1, 0, 0, 0, 0); continue; }
      _a.setFromMatrixPosition(F[k * 2].matrixWorld); _b.setFromMatrixPosition(F[k * 2 + 1].matrixWorld); const h = Math.max(0, Math.min(_a.y - .11, _b.y - .012) - fl), up = Math.max(0, _a.y - fl - .13), al = Math.max(0, 1 - h / .16);
      _a.applyMatrix4(_i); _b.applyMatrix4(_i); let dx = _b.x - _a.x, dz = _b.z - _a.z; const q = Math.hypot(dx, dz) || 1; dx /= q; dz /= q; const t = Math.min(1, up / .12), mx = _a.x + dx * (.055 + t * .06), mz = _a.z + dz * (.055 + t * .06);
      quad(k + 1, mx, y, mz, dx, dz, .25 - t * .08 + h * .3, .15 + h * .3, .8 * al * al); near = Math.max(near, al);
    }
    quad(0, 0, y, 0, 1, 0, .46, .46, on ? .3 * (F ? near : 1) : 0); P.needsUpdate = C.needsUpdate = true;
  };
  return m;
}
