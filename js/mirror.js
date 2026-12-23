// 🪞 مراية بتعكس بجد: كاميرا تانية ورا المراية (مكان العين معكوس) بتشوف الأوضة من خلال المراية نفسها،
// والصورة بتتحط على المراية متقلوبة يمين وشمال. خامة عادية (من غير شيدر خاص)، وبتشتغل بس لما حد قريب منها.
import * as THREE from 'three';

const _e = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _s = new THREE.Vector3();

export function makeMirror(w, h, { res = 512, active = () => true, tint = '#e8eef1', every = 1 } = {}) {
  const rt = new THREE.WebGLRenderTarget(res, Math.max(2, Math.round(res * h / w)));
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
  rt.texture.repeat.set(-1, 1); rt.texture.offset.set(1, 0); // يمين وشمال متقلوبين زي أي مراية
  const mat = new THREE.MeshBasicMaterial({ map: rt.texture, color: tint });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const cam = new THREE.PerspectiveCamera();
  cam.matrixAutoUpdate = false;
  let busy = false, frame = 0;
  mesh.userData.mirror = { rt, cam, renders: 0 };
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (busy || !active()) return;
    if (every > 1 && (frame++ % every)) return; // على الموبايل مش كل فريم
    // العين بالنسبة للمراية
    mesh.updateMatrixWorld();
    _inv.copy(mesh.matrixWorld).invert();
    camera.getWorldPosition(_e); _l.copy(_e).applyMatrix4(_inv);
    if (_l.z <= .01) return; // من ورا المراية
    const sc = new THREE.Vector3(); mesh.matrixWorld.decompose(_s, _q, sc);
    const W = w * sc.x, H = h * sc.y, ex = _l.x * sc.x, ey = _l.y * sc.y, ez = _l.z * sc.z;
    // الكاميرا الوهمية: ورا المراية بنفس البعد، باصّة لجوّه الأوضة، ومحورها x عكس المراية
    _m.compose(new THREE.Vector3(), _q, new THREE.Vector3(1, 1, 1));
    const X = new THREE.Vector3().setFromMatrixColumn(_m, 0), Y = new THREE.Vector3().setFromMatrixColumn(_m, 1), N = new THREE.Vector3().setFromMatrixColumn(_m, 2);
    const C = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld);
    const E2 = C.clone().addScaledVector(X, ex).addScaledVector(Y, ey).addScaledVector(N, -ez);
    cam.matrix.makeBasis(X.clone().negate(), Y, N.clone().negate()).setPosition(E2); cam.matrixWorld.copy(cam.matrix);
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const near = Math.max(.02, ez), far = 40;
    cam.projectionMatrix.makePerspective(ex - W / 2, ex + W / 2, H / 2 - ey, -H / 2 - ey, near, far);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    // نرسم الأوضة في الصورة
    busy = true; mesh.visible = false;
    const prevRT = renderer.getRenderTarget(), prevXR = renderer.xr.enabled, prevSh = renderer.shadowMap.autoUpdate;
    renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false;
    try {
      renderer.setRenderTarget(rt);
      renderer.state.buffers.depth.setMask(true);
      if (renderer.autoClear === false) renderer.clear();
      renderer.render(scene, cam);
      mesh.userData.mirror.renders++;
    } catch (e) { console.warn('mirror', e); }
    renderer.xr.enabled = prevXR; renderer.shadowMap.autoUpdate = prevSh;
    renderer.setRenderTarget(prevRT);
    const vp = camera.viewport; if (vp !== undefined) renderer.state.viewport(vp);
    mesh.visible = true; busy = false;
  };
  return mesh;
}
