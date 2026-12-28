// 🪶 نفس الصورة بشغل أقل على كارت الشاشة (نسخة 220). مفيش هنا أي حاجة بتغيّر الشكل، كله حساب نتيجته صفر كان بيتعمل على الفاضي:
// 1) اللعبة ماسكة عدد ثابت من اللمبات (lights.js)، والمطفية منهم كانت بتتحسب كاملة في كل نقطة على الشاشة. دلوقتي المطفية بتتعدّى
// 2) النقطة اللي ضهرها للشمس مبيوصلهاش نور، فمبنسألش عن ضلها
// 3) الضل كان بيقرا 17 نقطة ويجمعهم. نفس المتوسط بالظبط بيطلع من 4 قرايات، لأن كارت الشاشة بيعرف يقارن ويخلط 4 نقط في القراية الواحدة
import * as THREE from 'three';

const C = THREE.ShaderChunk;
const sub = (k, a, b) => { if (!C[k].includes(a)) { console.warn('lean', k, a.slice(0, 40)); return false; } C[k] = C[k].replace(a, () => b); return true; };
const cut = (k, a, z) => { const i = C[k].indexOf(a), j = C[k].indexOf(z, i); return i < 0 || j < 0 ? null : C[k].slice(i, j); };

{ // اللمبات المطفية
  const L = 'lights_fragment_begin', call = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const gate = (v, info) => { const s = cut(L, info, call); if (s) sub(L, s + call, `if ( ${v}.color != vec3( 0.0 ) ) {\n\t\t` + s + call + '\n\t\t}'); };
  gate('pointLight', 'getPointLightInfo( pointLight, geometryPosition, directLight );');
  gate('spotLight', 'getSpotLightInfo( spotLight, geometryPosition, directLight );');
  gate('directionalLight', 'getDirectionalLightInfo( directionalLight, directLight );');
  // ضل الشمس: بس للنقط اللي الشمس بتوصلها
  sub(L, 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]', `
		#if ! defined( USE_CLEARCOAT ) && ! defined( TOON )
		if ( dot( geometryNormal, directLight.direction ) > 0.0 )
		#endif
		directLight.color *= ( directLight.visible && receiveShadow && directionalLightShadow.shadowIntensity > 0.0 ) ? getShadow( directionalShadowMap[ i ]`);
  sub('lights_physical_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = dotNL * directLight.color;
	#ifndef USE_CLEARCOAT
		if ( irradiance == vec3( 0.0 ) ) return;
	#endif`);
}

// الضل: خريطة عمق حقيقية، وكارت الشاشة هو اللي بيقارن
{
  const P = 'shadowmap_pars_fragment', a = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', z = '#elif defined( SHADOWMAP_TYPE_VSM )', s = cut(P, a, z);
  C[P] = C[P].replace('uniform sampler2D directionalShadowMap', 'uniform sampler2DShadow directionalShadowMap').replace('uniform sampler2D spotShadowMap', 'uniform sampler2DShadow spotShadowMap').replace('float getShadow( sampler2D shadowMap', 'float getShadow( sampler2DShadow shadowMap');
  // الأنواع التانية مش مستعملة في اللعبة، والخريطة بقت نوع تاني فمينفعوش معاها
  const all = cut(P, '#if defined( SHADOWMAP_TYPE_PCF )', '\n\t\t}\n\t\treturn mix( 1.0, shadow, shadowIntensity );');
  if (s && all) sub(P, all, `
			vec2 uv = shadowCoord.xy * shadowMapSize + 0.5, f = fract( uv ); uv -= f + 0.5;
			vec2 w0 = 2.0 - f, w1 = 1.0 + f, u0 = ( uv - 1.0 + 1.0 / w0 ) / shadowMapSize, u1 = ( uv + 1.0 + f / w1 ) / shadowMapSize;
			shadow = ( w0.x * w0.y * texture( shadowMap, vec3( u0, shadowCoord.z ) ) + w1.x * w0.y * texture( shadowMap, vec3( u1.x, u0.y, shadowCoord.z ) )
				+ w0.x * w1.y * texture( shadowMap, vec3( u0.x, u1.y, shadowCoord.z ) ) + w1.x * w1.y * texture( shadowMap, vec3( u1, shadowCoord.z ) ) ) / 9.0;`);
  else console.warn('lean shadow');
}

// الخريطة نفسها: لازم تبقى موجودة دايمًا، حتى بالليل قبل ما أي ضل يترسم
export function shadowTarget(renderer, light) {
  const S = light.shadow; if (S.map) return S.map;
  const w = S.mapSize.x, h = S.mapSize.y, d = new THREE.DepthTexture(w, h);
  d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
  const t = S.map = new THREE.WebGLRenderTarget(w, h, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: d });
  t.texture.name = 'shadow'; S.camera.updateProjectionMatrix();
  const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); renderer.clear(); renderer.setRenderTarget(was);
  return t;
}
