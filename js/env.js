// 🪞 إضاءة وانعكاسات البيت من الصورة الجاهزة (js/envdata.js) بدل ما نرسم أوضة كاملة ونجهّز ألوانها كل مرة (نسخة 175)
import * as THREE from 'three';
import { ENV } from './envdata.js?v=190';
const W = 256, H = 128;
export function roomEnv(renderer) {
  const s = atob(ENV), n = W * H, d = new Uint16Array(n * 4), f = THREE.DataUtils.toHalfFloat, ch = [];
  for (let c = 0; c < 4; c++) { const a = ch[c] = new Uint8Array(n); let p = 0; for (let i = 0; i < n; i++) a[i] = p = (p + s.charCodeAt(c * n + i)) & 255; }
  for (let i = 0; i < n; i++) { const e = ch[3][i], k = e ? Math.pow(2, e - 128) / 255 : 0; for (let c = 0; c < 3; c++) d[i * 4 + c] = f(ch[c][i] * k); d[i * 4 + 3] = 15360; }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.LinearFilter);
  t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return env;
}
