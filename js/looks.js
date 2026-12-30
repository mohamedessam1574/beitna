// 🧑 شكل الشخصيات من قريب (نسخة 237): جلد بيعدّي النور حبة عند حدود الضل وعليه لمعة خفيفة، وشعر بلمعة ماشية مع الخصل وأطرافه ناعمة،
// وعين مبلولة فيها لمعة، وقماش حروفه منوّرة، وضلمة خفيفة تحت الدقن وجوه الياقة وتحت الباط (محسوبة مرة واحدة في الموديل نفسه: _AO).
// صورة roughnessMap في الموديل: أحمر = جلد، أخضر = خشونة، أزرق = شعر. كله فوق نفس الصور القديمة، فالوش واللبس زي ما هم.
import * as THREE from 'three';

const swap = (s, a, b) => { if (!s.includes(a)) { console.warn('looks', a.slice(0, 50)); return s; } return s.replace(a, () => b); };
let PARS = null, LIT = null;
function chunks() {
  if (PARS) return; const C = THREE.ShaderChunk;
  PARS = swap(C.lights_physical_pars_fragment, 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float rawNL = dot( geometryNormal, directLight.direction ), dotNL = saturate( rawNL ); vec3 difNL = saturate( ( rawNL + gWrap ) / ( ( 1.0 + gWrap ) * ( 1.0 + gWrap ) ) );');
  PARS = swap(PARS, 'if ( irradiance == vec3( 0.0 ) ) return;', 'if ( difNL.r <= 0.0 ) return;');
  PARS = swap(PARS, 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `if ( dotNL > 0.0 ) reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef LK_STRANDS
	if ( gHair > .02 ) reflectedLight.directSpecular += directLight.color / ( 1.0 + max( directLight.color.r, directLight.color.b ) * .55 ) * strands( directLight.direction, geometryViewDir ) * saturate( rawNL * .75 + .35 ) * gHair;
	#endif
	reflectedLight.directDiffuse += difNL * directLight.color * BRDF_Lambert( material.diffuseColor );`);
  LIT = swap(C.lights_fragment_begin, 'if ( dot( geometryNormal, directLight.direction ) > 0.0 )', 'if ( dot( geometryNormal, directLight.direction ) > - gWrap.r )');
}
const HEAD = `varying float vOc; vec3 gWrap = vec3( 0.0 ); float gHair = 0.0; float gSkin = 0.0; float gEye = 0.0;
#ifdef LK_STRANDS
varying vec3 vDn; vec3 gT = vec3( 0.0, 1.0, 0.0 ); float gSh = 0.0; vec3 gHc = vec3( 0.0 );
// لمعتين على الخصلة: واحدة ضيقة فاتحة وواحدة عريضة بلون الشعر
vec3 strands( const in vec3 l, const in vec3 v ) { vec3 h = normalize( l + v ); float a = dot( gT, h ) + gSh, b = a - .11; a = max( 0.0, 1.0 - a * a ); b = max( 0.0, 1.0 - b * b ); return ( vec3( .022 ) + gHc * .16 ) * pow( a, 46.0 ) + gHc * .26 * pow( b, 10.0 ); }
#endif
`;
// kind: head | body | hair | cloth
const UP = { value: new THREE.Vector3(0, 1, 0) };
export function lookMat(mt, kind, up) {
  if (!mt || mt.userData.look) return mt;
  mt.userData.look = kind; if (mt.metalnessMap) mt.metalnessMap = null;
  const strands = kind === 'hair' || kind === 'head', map = !!mt.roughnessMap, uUpO = up ? { value: up } : UP;
  if (kind === 'hair') { mt.alphaToCoverage = true; mt.alphaTest = .28; mt.blending = THREE.CustomBlending; mt.blendSrc = THREE.OneFactor; mt.blendDst = THREE.ZeroFactor; mt.blendSrcAlpha = THREE.ZeroFactor; mt.blendDstAlpha = THREE.OneFactor;   // الأطراف بتتوزع على نقط التنعيم، من غير ما الشاشة نفسها تبقى شفافة
   }
  if (kind === 'body' && mt.normalScale) mt.normalScale.set(1.25, 1.25);
  const old = mt.onBeforeCompile, ck = mt.customProgramCacheKey, k0 = ck && ck !== THREE.Material.prototype.customProgramCacheKey ? ck.call(mt) : '';
  mt.onBeforeCompile = (sh, r) => {
    old && old.call(mt, sh, r); chunks();
    sh.uniforms.uUpO = uUpO;
    let v = sh.vertexShader, f = sh.fragmentShader;
    v = (strands ? '#define LK_STRANDS\nuniform vec3 uUpO; varying vec3 vDn;\n' : '') + (kind === 'hair' ? 'varying float vRt;\n' : '') + 'attribute vec4 _ao; varying float vOc;\n' + v.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOc = 1.0 - _ao.x;' + (kind === 'hair' ? ' vRt = _ao.y;' : ''));
    if (strands) v = v.replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      { vec3 q = uUpO;
      #ifdef USE_SKINNING
        q = ( skinMatrix * vec4( q, 0.0 ) ).xyz;
      #endif
      vDn = normalMatrix * q; }`);
    f = (strands ? '#define LK_STRANDS\n' : '') + (kind === 'hair' ? 'varying float vRt;\n' : '') + HEAD + f;
    f = swap(f, '#include <lights_physical_pars_fragment>', PARS); f = swap(f, '#include <lights_fragment_begin>', LIT);
    f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (kind === 'hair' ? 'gHair = 1.0;' : kind === 'skin' ? 'gSkin = 1.0;' : map ? 'gSkin = texelRoughness.r; gHair = texelRoughness.b;' : '') + (kind === 'head' && map ? ' gEye = step( roughnessFactor, .22 ) * ( 1.0 - gSkin );' : ''));
    if (kind === 'hair') f = f.replace('#include <alphatest_fragment>', 'diffuseColor.a *= 1.0 - smoothstep( .0, 1.0, vRt );   // جدر الخصلة بيدوب في الراس\n#include <alphatest_fragment>').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize( vNormal );');
    f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + (kind === 'cloth' ? 'material.specularColor *= .4; material.specularF90 = .06; gWrap = vec3( .16 );' : `
      gWrap = mix( vec3( .16 ), vec3( .26, .15, .11 ), gSkin );
      ${kind === 'skin' || kind === 'body' && map ? 'material.specularColor = mix( vec3( .016 ), vec3( .028 ), gSkin ); material.specularF90 = mix( .06, .5, gSkin );' : ''}
      ${kind === 'head' ? 'material.specularColor = mix( vec3( .02 ), vec3( .028 ), max( gSkin, gEye ) ); material.specularF90 = mix( .08, .55, max( gSkin, gEye ) );' : ''}
      #ifdef LK_STRANDS
      if ( gHair > .02 ) {
        float hl = dot( diffuseColor.rgb, vec3( .3, .59, .11 ) );
        gHc = diffuseColor.rgb / max( hl, .02 ) * clamp( hl * .9 + .05, .04, .4 );
        vec3 dn = normalize( vDn ); gT = normalize( dn - normal * dot( dn, normal ) * .98 ); gSh = ( sqrt( hl ) - .28 ) * .07 - .05;
        gWrap = mix( gWrap, vec3( .42 ), gHair ); material.specularColor *= 1.0 - gHair; material.specularF90 *= 1.0 - gHair;
      }
      #endif
      ${kind === 'head' ? 'if ( gEye > .5 ) { material.diffuseColor *= vec3( .90, .88, .87 ) * ( .45 + .55 * vOc ); gWrap = vec3( .25 ); }' : ''}`));
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float oc = clamp( vOc, 0.0, 1.0 ); vec3 o3 = pow( vec3( oc ), mix( vec3( 1.1 ), vec3( .36, .6, .7 ), gSkin ) ) * mix( 1.0, 1.12, gSkin );
        #ifdef LK_STRANDS
        if ( gHair > .02 ) { vec3 upV = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz; reflectedLight.indirectSpecular += ( irradiance + iblIrradiance ) * strands( normalize( upV + geometryViewDir * .35 ), geometryViewDir ) * ( .62 * gHair ); }
        #endif
        reflectedLight.indirectDiffuse *= o3; reflectedLight.indirectSpecular *= oc; reflectedLight.directDiffuse *= .6 + .4 * min( o3, vec3( 1.0 ) ); reflectedLight.directSpecular *= .4 + .6 * oc;
        float nv = saturate( dot( normal, geometryViewDir ) ), cl = ( 1.0 - gSkin ) * ( 1.0 - gHair ) * ( 1.0 - gEye );
        reflectedLight.indirectDiffuse += material.diffuseColor * irradiance * ( cl * .16 * oc * pow( 1.0 - nv, 3.0 ) );   // وبر القماش على الحروف
        ${kind === 'head' ? `if ( gEye > .5 ) { vec3 r = reflect( - geometryViewDir, normal ); float c = smoothstep( .90, .955, dot( r, normalize( vec3( .34, .52, .78 ) ) ) ); reflectedLight.indirectSpecular += irradiance * c * .20; }` : ''}
      }`);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  mt.customProgramCacheKey = () => k0 + '|look237' + kind + (map ? 'm' : '');
  mt.clone = clone;   // اللي بياخد نسخة من اللون (الحرامي، البلل، المراية) ياخد شكله معاه
  mt.needsUpdate = true;
  return mt;
}
function clone() { const c = new this.constructor().copy(this); c.onBeforeCompile = this.onBeforeCompile; c.customProgramCacheKey = this.customProgramCacheKey; c.clone = clone; return c; }
// اتجاه فوق الراس في إحداثيات الموديل نفسه (بعض الموديلات واقفة على Z)
export function upOf(mesh) {
  const g = mesh.geometry; if (g.userData.up) return g.userData.up;
  const S = mesh.skeleton, i = S.bones.findIndex(b => b.name === 'Bip01_Head'), j = S.bones.findIndex(b => b.name === 'Bip01_Pelvis'), p = k => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(S.boneInverses[k]).invert());
  return (g.userData.up = i < 0 || j < 0 ? new THREE.Vector3(0, 1, 0) : p(i).sub(p(j)).normalize());
}
// أي قطعة في الموديل لسه من غير شكل
export function lookModel(m, own) {
  m.traverse(o => {
    if (!o.isSkinnedMesh || !o.material || o.material.userData.look) return; const n = o.material.name || '', k = /_body$/.test(n) ? 'body' : /_opacity$/.test(n) ? 'hair' : /_head$/.test(n) ? 'head' : /_(scarf|shawl|apron)$/.test(n) ? 'cloth' : null; if (!k) return;
    if (!own || !o.material.userData.own) { const x = o.material; o.material = x.clone(); o.material.userData = { ...x.userData, own: 1 }; o.material.onBeforeCompile = x.onBeforeCompile; o.material.customProgramCacheKey = x.customProgramCacheKey; }
    lookMat(o.material, k, upOf(o));
  });
}
