// 🪞 مراية بتعكس بجد: كاميرا تانية ورا المراية (مكان العين معكوس) بتشوف الأوضة من خلال المراية نفسها،
// والصورة بتتحط على المراية متقلوبة يمين وشمال. وبتشتغل بس لما حد قريب منها.
import * as THREE from 'three';

// صورة بتترسم بنفس إعدادات الشاشة بالظبط (نسخة 183): قبل كده المراية كانت محتاجة نسخة تانية من كل لون في الأوضة،
// فأول ما تقرّب منها اللعبة كانت بتجهّزهم كلهم في لقطة واحدة وتقف ثواني على الموبايل
export function screenTarget(w, h, opt) {
  const rt = new THREE.WebGLRenderTarget(w, h, opt);
  rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace; rt.texture.internalFormat = 'RGBA8';
  return rt;
}
// الصورة دي جاهزة للعرض زي ما هي، فبتتحط على السطح من غير أي حساب ألوان تاني. on: 0 = لسه بتتجهّز (لون الإزاز بس)، 1 = باينة
export const screenMat = (rt, tint = '#ffffff', flip = false) => new THREE.ShaderMaterial({
  toneMapped: false, uniforms: { map: { value: rt.texture }, tint: { value: new THREE.Color().setStyle(tint, THREE.LinearSRGBColorSpace) }, on: { value: 0 } },
  vertexShader: `varying vec2 vU; void main() { vU = ${flip ? 'vec2(1. - uv.x, uv.y)' : 'uv'}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: 'uniform sampler2D map; uniform vec3 tint; uniform float on; varying vec2 vU; void main() { gl_FragColor = vec4(mix(vec3(.80, .85, .88), texture2D(map, vU).rgb * tint, on), 1.); }',
});

const _e = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _s = new THREE.Vector3();

export function makeMirror(w, h, { res = 512, active = () => true, tint = '#e8eef1', every = 1 } = {}) {
  const rt = screenTarget(res, Math.max(2, Math.round(res * h / w)));
  const mat = screenMat(rt, tint, true); // يمين وشمال متقلوبين زي أي مراية
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const cam = new THREE.PerspectiveCamera();
  cam.matrixAutoUpdate = false;
  let busy = false, frame = 0, tries = 0, last = 0;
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
      const sk0 = renderer.skipped || 0, t = performance.now(), dt = Math.min(.1, (t - last) / 1000); last = t;
      renderer.render(scene, cam);
      mesh.userData.mirror.renders++;
      // أول مرة: الأوضة بتتجهّز في المراية حاجة حاجة والإزاز سادة، وبعدين الصورة تظهر بالراحة وهي كاملة
      if ((renderer.skipped || 0) === sk0 || ++tries > 150) tries = 1e3;
      if (tries >= 1e3) mat.uniforms.on.value = Math.min(1, mat.uniforms.on.value + dt * 3);
    } catch (e) { console.warn('mirror', e); }
    renderer.xr.enabled = prevXR; renderer.shadowMap.autoUpdate = prevSh;
    renderer.setRenderTarget(prevRT);
    const vp = camera.viewport; if (vp !== undefined) renderer.state.viewport(vp);
    mesh.visible = true; busy = false;
  };
  return mesh;
}
