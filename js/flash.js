// 🔦 كشاف بضل حقيقي (ليلة الرعب): ضل الشمس مبيتستعملش بالليل، فالكشاف بياخد خريطة الضل بتاعتها وهو منوّر.
// كده مفيش لمبة زيادة ولا برنامج ألوان جديد على كارت الشاشة: نفس الشيدر، والعلامة إن sun.shadow.radius بالسالب.
import * as THREE from 'three';

const C = THREE.ShaderChunk, k = 'lights_fragment_begin', at = 'getSpotLightInfo( spotLight, geometryPosition, directLight );';
export const flashOk = C[k].includes(at);
if (flashOk) C[k] = C[k].replace(at, at + `
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
		if ( directionalLightShadows[ 0 ].shadowRadius < 0. ) directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, 1., vDirectionalShadowCoord[ 0 ] ) : 1.0;
		#endif`);

// on(): الشمس تبقى الكشاف. set(مكان، هدف، زاوية). off(): كل حاجة ترجع زي ما كانت
export function makeFlash(sun) {
  const S = sun.shadow, cam = new THREE.PerspectiveCamera(60, 1, .12, 13);
  let was = null;
  return {
    get on() { return !!was; },
    start() {
      if (was) return;
      was = { cam: S.camera, r: S.radius, b: S.bias, n: S.normalBias, p: sun.position.clone(), t: sun.target.position.clone(), i: sun.intensity };
      S.camera = cam; S.radius = -1; S.bias = -.0012; S.normalBias = .012; sun.intensity = 0;
    },
    // كل لقطة: الجودة ممكن تغيّر نص القطر، والسما بترجّع نور الشمس
    set(p, t, angle) { if (!was) return; if (S.radius !== -1) { was.r = Math.abs(S.radius) || was.r; S.radius = -1; } sun.intensity = 0; sun.position.copy(p); sun.target.position.copy(t); sun.target.updateMatrixWorld(); const f = Math.min(150, angle * 2 * 180 / Math.PI + 4); if (Math.abs(cam.fov - f) > .1) { cam.fov = f; cam.updateProjectionMatrix(); } },
    off() { if (!was) return; S.camera = was.cam; S.radius = was.r; S.bias = was.b; S.normalBias = was.n; sun.position.copy(was.p); sun.target.position.copy(was.t); sun.target.updateMatrixWorld(); sun.intensity = was.i; was = null; },
  };
}
