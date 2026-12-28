// 🖼️ جودة الصورة (نسخة 143، طلب محمد): سما حقيقية بسحاب بيتحرك، ضباب أخف، أرض بتفاصيل، انعكاسات، ضلمة خفيفة في الأركان،
// ونور الأوض المولّعة بيبان من بعيد (هالة حوالين اللمبة وبقعة نور دافية على الأرض) من غير نور حقيقي زيادة.
// فيه جودتين: «عالية» (الأساس) و«عادية» (أخف، قريبة من اللي كان قبل كده).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function initGfx({ renderer, scene, camera, world, isMobile, store, lite, params }) {
  const pick = params.get('gfx') || store.get('gfx', null) || store.get('gfxAuto', null);
  let q = lite ? 'normal' : (pick === 'normal' ? 'normal' : 'high');
  const isHigh = () => q === 'high';

  /* ============ السما ============ */
  const skyU = {
    uTop: { value: new THREE.Color('#3f86d6') }, uHor: { value: new THREE.Color('#cfe6f7') }, uGround: { value: new THREE.Color('#cfe6f7') },
    uCloud: { value: new THREE.Color('#ffffff') }, uShade: { value: new THREE.Color('#c9d3de') },
    uAmt: { value: .45 }, uT: { value: 0 }, uNight: { value: 0 }, uOct: { value: 4 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth, fog: false, toneMapped: false,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `
      uniform vec3 uTop, uHor, uGround, uCloud, uShade; uniform float uAmt, uT, uNight; uniform int uOct; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ if (i >= uOct) break; s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 c = mix(uHor, uTop, pow(clamp(y, 0., 1.), .55));
        c = mix(c, uGround, smoothstep(0., -.08, y));
        if (y > .015) {
          vec2 p = d.xz / (y + .12) * 1.6 + vec2(uT * .012, uT * .004);
          float f = fbm(p), cov = smoothstep(.62 - uAmt * .42, .95 - uAmt * .3, f);
          cov *= smoothstep(.015, .2, y);
          if (cov > 0.) { vec3 cl = mix(uCloud, uShade, smoothstep(.55, 1., fbm(p * 1.7 + 3.)) * .8);
          c = mix(c, cl, cov * (1. - uNight * .75)); }
        }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyMat);
  sky.renderOrder = 1000;   // بتترسم بعد كل الحاجات اللي مش شفافة، فبتتحسب بس في الحتت اللي السما باينة فيها sky.frustumCulled = false; sky.onBeforeRender = () => { sky.position.copy(camera.position); };
  scene.add(sky);
  camera.far = 520; camera.updateProjectionMatrix();

  // الألوان من ساعة اليوم: لون السما الأساسي بيبقى الأفق، والفوق أغمق وأزرق أكتر
  const _c = new THREE.Color(), _top = new THREE.Color();
  function setSky(base, day, cloud, dark) {
    _c.copy(base);
    _top.copy(base).lerp(new THREE.Color('#1f63c2'), .55 * day * (1 - cloud * .6)).multiplyScalar(day > .2 ? 1 : .8);
    const hor = _c.clone().lerp(new THREE.Color('#ffffff'), .28 * day * (1 - cloud * .5));
    skyU.uTop.value.copy(dark ? base : _top); skyU.uHor.value.copy(hor); skyU.uGround.value.copy(hor);
    skyU.uCloud.value.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#2a3140'), 1 - day).lerp(new THREE.Color('#8f99a5'), cloud * .5));
    skyU.uShade.value.copy(skyU.uCloud.value).multiplyScalar(.78);
    skyU.uAmt.value = .38 + cloud * .6; skyU.uNight.value = dark ? 1 : 1 - day;
    return hor;   // لون الأفق: الضباب بيبقى بنفس اللون عشان الأرض تدخل في السما من غير خط
  }

  /* ============ الأرض: تفاصيل وتغيّر في اللون عشان التكرار ميبانش ============ */
  const ground = world.floors[0];
  if (ground) ground.material.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp;
      float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x), mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float m = gn(vWp.xz * .07) * .65 + gn(vWp.xz * .23) * .35; diffuseColor.rgb *= mix(vec3(.82,.86,.78), vec3(1.1,1.08,.95), m); }`);
  };

  /* ============ ضلمة خفيفة جنب الحيطان وفي الأركان (من غير حساب غالي) ============ */
  const aoTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: .32, depthWrite: false, color: '#1a120a', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const aoGroup = new THREE.Group(), aoL = []; scene.add(aoGroup);
  const inHouse = (x, z) => Math.abs(x) < 8 && Math.abs(z) < 6;
  (world.walls || []).forEach(w => {
    const p = w.mesh.position, gp = w.mesh.geometry.parameters, L = (w.ax === 'x' ? gp.width : gp.depth) - .15, W = .42;
    [-1, 1].forEach(sd => {
      const cx = w.ax === 'x' ? p.x : p.x + sd * (.075 + W / 2), cz = w.ax === 'x' ? p.z + sd * (.075 + W / 2) : p.z;
      if (!inHouse(cx, cz)) return;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(L, W), aoMat);
      m.rotation.x = -Math.PI / 2;
      if (w.ax === 'x') { if (sd < 0) m.rotation.z = Math.PI; } else m.rotation.z = sd > 0 ? Math.PI / 2 : -Math.PI / 2;
      m.position.set(cx, .062, cz); m.updateMatrix(); aoL.push(m.geometry.applyMatrix4(m.matrix));
    });
  });
  if (aoL.length) { const m = new THREE.Mesh(mergeGeometries(aoL), aoMat); m.renderOrder = 1; aoGroup.add(m); }   // كلهم خامة واحدة وواقفين: رسمة واحدة بدل 21 (نسخة 220)
  world.aoGroup = aoGroup;

  /* ============ انعكاسات: البلاط والإزاز والتلاجة والمعدن ============ */
  const envTex = scene.environment;
  const shiny = new Set();
  let scanT = 0;
  function scan() {
    if (!envTex) return;
    // البلاط بقى بيلمع، والخشب لمعة خفيفة
    [2, 4].forEach(i => { const f = world.floors[i]; if (f && f.material && !f.userData.gfxTile && f.material.map) { f.material.roughness = .28; f.userData.gfxTile = 1; shiny.add(f.material); f.material.userData.shine = .9; } });
    [1, 3].forEach(i => { const f = world.floors[i]; if (f && f.userData.realWood && f.material.roughness >= 1) { f.material.roughness = .82; shiny.add(f.material); f.material.userData.shine = .7; } });
    scene.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material) || shiny.has(o.material) || o.material.userData.ownEnv) return;
      const m = o.material; if (!m.isMeshStandardMaterial) return;
      if (m.metalness >= .5 || (m.roughness <= .12)) { m.userData.shine = m.metalness >= .5 ? 1.6 : 1.1; shiny.add(m); }
    });
  }
  function setShine(k) {
    scene.userData.shineK = k * (isHigh() ? 1 : .7);
    shiny.forEach(m => {
      if (m.userData.ownEnv || (!isHigh() && !m.userData.shine)) return;
      if (m.envMap !== envTex) { m.envMap = envTex; m.needsUpdate = true; }
      m.envMapIntensity = (m.userData.shine || 1) * k * (isHigh() ? 1 : .7);
    });
  }

  /* ============ النور البعيد: هالة حوالين كل لمبة مولّعة + بقعة نور دافية على الأرض ============ */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(.18, 'rgba(255,214,150,.75)'); g.addColorStop(.5, 'rgba(255,190,110,.22)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,200,130,1)'); g.addColorStop(.45, 'rgba(255,180,100,.45)'); g.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const fx = new Map();
  function lampFx(l) {
    let f = fx.get(l); if (f) return f;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
    const s = l.outdoor ? 1.5 : l.small ? .55 : .95; halo.scale.set(s, s, 1); halo.renderOrder = 7;
    const pm = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const r = l.outdoor ? 3.2 : l.small ? 1.6 : 2.6;
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), pm); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 6;
    halo.visible = pool.visible = false;
    scene.add(halo, pool);
    f = { halo, pool }; fx.set(l, f); return f;
  }
  // k: قد إيه اللمبة منوّرة (0..1)، night: قد إيه الدنيا ضلمة
  function lampsUpdate(lamps, home, night) {
    lamps.forEach(l => {
      const f = lampFx(l), k = home ? (l.k || 0) : 0;
      const sh = l.shade; let x = l.pos[0], y = l.pos[1], z = l.pos[2];
      if (sh && sh.getWorldPosition) { sh.getWorldPosition(_v); if (_v.lengthSq() > 0) { x = _v.x; y = _v.y; z = _v.z; } }
      const vis = !!(sh && sh.visible !== false) && (!sh || isShown(sh));
      const ha = vis ? k * (.18 + .62 * night) : 0, pa = vis ? k * night * (l.outdoor ? .32 : l.small ? .22 : .3) : 0;
      f.halo.visible = ha > .01; f.halo.material.opacity = ha; f.halo.position.set(x, y - (l.small ? .02 : .05), z);
      f.pool.visible = pa > .01; f.pool.material.opacity = pa; f.pool.position.set(x, l.outdoor || !inHouse(x, z) ? .03 : .066, z);
    });
  }
  const _v = new THREE.Vector3();
  const isShown = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };

  /* ============ الجودة ============ */
  function apply(nq, ctx) {
    q = nq;
    const hi = isHigh();
    skyU.uOct.value = hi ? 5 : 3;
    ctx.setDprMax(hi ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1.5));
    const sun = ctx.sun;
    const size = hi ? 2048 : (isMobile ? 1024 : 2048);
    if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    // نوع الضل واحد في العالية والعادية (نسخة 183): لو اتغيّر، كارت الشاشة بيجهّز كل ألوان البيت من الأول واللعبة بتقف ثواني. الفرق بينهم في الدقة وحجم الضل
    sun.shadow.radius = hi ? 3 : 1;
    // العفش الحقيقي بياخد ضل من نفسه ومن اللي جنبه في العالية بس
    scene.traverse(o => { if (o.isMesh && o.userData.up) o.receiveShadow = hi || !isMobile; });
    aoMat.opacity = hi ? .34 : .26;
    renderer.shadowMap.needsUpdate = true;
  }

  return {
    get q() { return q; }, isHigh, apply, setSky, lampsUpdate,
    tick(dt) { skyU.uT.value += dt; if ((scanT -= dt) <= 0) { scanT = 6; scan(); } },
    setShine, sky,
  };
}
