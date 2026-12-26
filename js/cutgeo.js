// 🥔 خضار مجسّم بيتقطع بجد (تقطيع المطبخ): أي قطعة بتتقص بمستوى في أي حتة، ووش القطع بيتسد وبيبان اللي جواها.
// لون القشرة ولون الجوف محسوبين من مكان النقطة جوه الخضار نفسها، فمن أي ناحية تقطع تلاقي الشكل الصح (حلقات البصل، بيوت الطماطم…).
import * as THREE from 'three';

const TAU = Math.PI * 2;
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// R: نص الطول (x) ونص الارتفاع (y) ونص العرض (z) بالمتر، زي الحقيقي
export const VEG = {
  potato: { n: 'البطاطس', id: 0, R: [.054, .033, .036], seg: [18, 30], crumb: '#f3e2a6', wet: '#f2ead0', soft: 0 },
  tomato: { n: 'الطماطم', id: 1, R: [.030, .033, .034], seg: [18, 32], crumb: '#d8432c', wet: '#c43a22', soft: 1 },
  onion: { n: 'البصل', id: 2, R: [.040, .034, .034], seg: [20, 32], crumb: '#f3f0e2', wet: '#eef0e0', soft: 0 },
  garlic: { n: 'التوم', id: 3, R: [.0155, .0085, .0095], seg: [14, 18], crumb: '#f2ead2', wet: '#efe9d4', soft: 0 },
};

// قطعة = مصفوفة مثلثات: كل نقطة 7 أرقام (مكان 3، اتجاه 3، وش قطع 0/1)
export function solid(kind, seed = 1) {
  const D = VEG[kind], [Rx, Ry, Rz] = D.R, [m, n] = D.seg, r = rng(seed), P = [r() * 6, r() * 6, r() * 6, r() * 6];
  const at = (u, a) => {           // u: من طرف لطرف (0..π)، a: حوالين الخضار
    let x = -Math.cos(u), k = Math.sin(u), up = 0;
    if (kind === 'potato') { k *= 1 + .05 * Math.sin(a * 2 + P[0] + x * 2) + .035 * Math.sin(a * 3 + P[1] - x * 3) + .05 * x * Math.sin(P[2]); k = Math.pow(Math.max(0, k), .86); up = .05 * Math.sin(x * 2.2 + P[3]); }
    if (kind === 'tomato') { k *= 1 + .035 * Math.cos(a * 5 + P[0]) * (1 - x * x * .3); if (x < -.72) x = -.72 - (x + .72) * -.55; if (x > .8) x = .8 + (x - .8) * .7; }
    if (kind === 'onion') { const e = Math.abs(x); if (e > .7) { k *= 1 - (e - .7) * .75; x = Math.sign(x) * (e + (e - .7) * .55); } }
    if (kind === 'garlic') { k = Math.pow(Math.max(0, k), .9) * (1 + .1 * Math.cos(a * 3 + P[0])); if (x > .5) { k *= 1 - (x - .5) * .55; } up = .12 * (1 - x * x); }
    return [x * Rx, (Math.cos(a) * k + up) * Ry, Math.sin(a) * k * Rz];
  };
  const pt = [], nr = [], id = (i, j) => i * (n + 1) + j, E = 1e-3;
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    const u = Math.PI * i / m, a = TAU * (j % n) / n, p = at(u, a);
    const du = Math.min(Math.max(u, .02), Math.PI - .02), A = at(du - E, a), B = at(du + E, a), C = at(du, a - E), F = at(du, a + E);
    const v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [F[0] - C[0], F[1] - C[1], F[2] - C[2]];
    let q = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; const L = Math.hypot(...q) || 1; q = q.map(x => x / L);
    if (q[0] * p[0] / Rx + q[1] * p[1] / Ry + q[2] * p[2] / Rz < 0) q = q.map(x => -x);
    pt.push(p); nr.push(q);
  }
  const out = [], put = k => out.push(...pt[k], ...nr[k], 0);
  const tri = (a, b, c) => {
    const A = pt[a], B = pt[b], C = pt[c], x = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), y = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), z = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    if (Math.hypot(x, y, z) < 1e-12) return; const N = nr[a], M = nr[b]; put(a); if (x * (N[0] + M[0]) + y * (N[1] + M[1]) + z * (N[2] + M[2]) >= 0) { put(b); put(c); } else { put(c); put(b); }
  };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { tri(id(i, j), id(i + 1, j), id(i + 1, j + 1)); tri(id(i, j), id(i + 1, j + 1), id(i, j + 1)); }
  return out;
}

const S = 7;
// بيقص قطعة بمستوى n·p = d (في مكان القطعة نفسها). بيرجع [اللي ورا، اللي قدام]، وأي واحدة فاضية بترجع null
export function slice(T, nx, ny, nz, d) {
  const A = [], B = [], E = [];
  const push = (o, v) => { for (let i = 0; i < S; i++) o.push(v[i]); };
  const mix = (p, q, k) => { const r = []; for (let i = 0; i < S; i++) r.push(p[i] + (q[i] - p[i]) * k); return r; };
  for (let i = 0; i < T.length; i += S * 3) {
    const v = [T.slice(i, i + S), T.slice(i + S, i + S * 2), T.slice(i + S * 2, i + S * 3)];
    const h = v.map(p => p[0] * nx + p[1] * ny + p[2] * nz - d).map(x => Math.abs(x) < 1e-7 ? 1e-7 : x);
    const c = h.filter(x => x > 0).length;
    if (c === 0 || c === 3) { const o = c ? B : A; v.forEach(p => push(o, p)); continue; }
    const k = c === 1 ? h.findIndex(x => x > 0) : h.findIndex(x => x < 0), a = v[k], b = v[(k + 1) % 3], e = v[(k + 2) % 3], ha = h[k], hb = h[(k + 1) % 3], he = h[(k + 2) % 3];
    const p = mix(a, b, ha / (ha - hb)), q = mix(a, e, ha / (ha - he)), one = c === 1 ? B : A, two = c === 1 ? A : B;
    push(one, a); push(one, p); push(one, q); push(two, p); push(two, b); push(two, e); push(two, p); push(two, e); push(two, q);
    E.push(p, q);
  }
  if (!E.length || !A.length || !B.length) return A.length ? [T, null] : [null, T];
  // وش القطع: النقط مترتبة حوالين النص
  let cx = 0, cy = 0, cz = 0; for (const p of E) { cx += p[0]; cy += p[1]; cz += p[2]; } cx /= E.length; cy /= E.length; cz /= E.length;
  const ux = Math.abs(nx) > .8 ? 0 : 1, uy = ux ? 0 : 1; let ax = uy * nz, ay = -ux * nz, az = ux * ny - uy * nx; const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
  const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
  const R = E.map(p => { const x = p[0] - cx, y = p[1] - cy, z = p[2] - cz; return { p, a: Math.atan2(x * bx + y * by + z * bz, x * ax + y * ay + z * az) }; }).sort((p, q) => p.a - q.a);
  const ring = []; for (const x of R) { const g = ring[ring.length - 1]; if (!g || Math.hypot(g.p[0] - x.p[0], g.p[1] - x.p[1], g.p[2] - x.p[2]) > 2e-6) ring.push(x); }
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i].p, q = ring[(i + 1) % ring.length].p;
    B.push(cx, cy, cz, -nx, -ny, -nz, 1, q[0], q[1], q[2], -nx, -ny, -nz, 1, p[0], p[1], p[2], -nx, -ny, -nz, 1);
    A.push(cx, cy, cz, nx, ny, nz, 1, p[0], p[1], p[2], nx, ny, nz, 1, q[0], q[1], q[2], nx, ny, nz, 1);
  }
  return [A, B];
}

export function toGeo(T) {
  const n = T.length / S, p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += S) { p[i * 3] = T[j]; p[i * 3 + 1] = T[j + 1]; p[i * 3 + 2] = T[j + 2]; q[i * 3] = T[j + 3]; q[i * 3 + 1] = T[j + 4]; q[i * 3 + 2] = T[j + 5]; c[i] = T[j + 6] > .5 ? 1 : 0; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('cap', new THREE.BufferAttribute(c, 1));
  g.computeBoundingSphere(); return g;
}

/* ---------- الخامة ---------- */
const HEAD = `
varying vec3 vP; varying float vC, vH;
uniform int uK; uniform vec3 uR; uniform float uPeel[6]; uniform float uWet;
float h31(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float ro=.6;
vec3 vegCol(){
  vec3 q=vP/uR; float e=length(q), an=atan(q.z,q.y), r=length(q.yz)/max(.12,sqrt(max(.0,1.-min(1.,q.x*q.x)))); vec3 c;
  if(uK==0){
    vec3 flesh=mix(vec3(.945,.875,.60),vec3(.965,.915,.70),ns(vP*230.)); flesh=mix(flesh,vec3(.90,.80,.48),smoothstep(.86,.98,e)*.55);
    if(vC>.5){ro=.34; c=flesh; return lin(c);}
    float n=ns(vP*130.),m=ns(vP*620.); c=mix(vec3(.66,.47,.29),vec3(.78,.60,.39),n); c*=.86+.22*m; c=mix(c,vec3(.36,.23,.13),smoothstep(.80,.88,ns(vP*70.+3.))*.7);
    float t=fract((an+.5236)/6.28318+1.)*6.; int s=int(floor(t)); float k=0.; for(int i=0;i<6;i++) if(i==s) k=uPeel[i];
    float ed=(q.x*.5+.5)-k*1.06+.03+.012*sin(t*40.); float on=k>.001?1.-smoothstep(-.004,.004,ed):0.;
    float lane=abs(fract(t)-.5)*2.; vec3 pl=flesh*(.95+.05*smoothstep(.9,1.,lane))*(1.-.10*smoothstep(.93,1.,lane)); pl=mix(pl,vec3(.70,.52,.30),smoothstep(.72,.8,ns(vP*90.+9.))*.5*(1.-smoothstep(.0,.4,lane)));
    ro=mix(.82,.36,on); return lin(mix(c,pl,on));
  }
  if(uK==1){
    if(vC<.5){ c=mix(vec3(.76,.10,.055),vec3(.83,.17,.07),ns(vP*60.)); float st=length(q.yz); float a5=cos(an*5.)*.5+.5; if(q.x<-.55){c=mix(c,vec3(.80,.42,.12),smoothstep(.55,.1,st)*.75);c=mix(c,vec3(.29,.38,.13),smoothstep(.16+.24*pow(a5,3.),.10+.2*pow(a5,3.),st));} ro=.17; return lin(c);}
    float w=an+.25*sin(q.x*3.), sec=abs(fract(w/6.28318*5.+.5)-.5)*2.; float wall=smoothstep(.70,.80,r), core=1.-smoothstep(.24,.36,r+.05*sin(an*5.)), sept=1.-smoothstep(.13,.27,sec*(r+.25));
    vec3 meat=mix(vec3(.86,.26,.17),vec3(.90,.36,.25),ns(vP*300.)); meat=mix(meat,vec3(.93,.55,.42),core*.75); meat=mix(meat,vec3(.78,.12,.07),smoothstep(.93,.99,r));
    float s=max(max(wall,core),sept); vec3 gel=mix(vec3(.72,.17,.05),vec3(.84,.36,.10),ns(vP*170.));
    vec3 g=vP*260.; vec3 ci=floor(g),cf=fract(g)-.5; vec3 jt=vec3(h31(ci),h31(ci+7.),h31(ci+13.))-.5; float sd=length((cf-jt*.45)*vec3(1.,1.25,1.)); float seed=(1.-smoothstep(.26,.34,sd))*step(.38,h31(ci+3.)); gel=mix(gel,vec3(.95,.82,.50),seed);
    c=mix(gel,meat,s); ro=mix(.10,.28,s); return lin(c);
  }
  if(uK==2){
    float rr=length(q.yz)/max(.15,1.-pow(min(1.,abs(q.x)),2.2)*.75);
    if(vC<.5){float l=sin(an*34.+ns(vP*60.)*2.); c=mix(vec3(.90,.89,.76),vec3(.96,.95,.87),.5+.5*l); c=mix(c,vec3(.72,.78,.46),smoothstep(.35,1.,q.x)*.6); c=mix(c,vec3(.55,.42,.25),smoothstep(1.02,1.18,abs(q.x))); ro=.24; return lin(c);}
    float k=rr*6.4+.25*ns(vP*45.); float f=fract(k), fw=clamp(fwidth(k)*1.2,.05,.5), ln=smoothstep(.0,.12+fw,f)*(1.-smoothstep(.88-fw,1.,f)); ln=mix(ln,.72,smoothstep(.2,.5,fw)); vec3 fl=mix(vec3(.93,.93,.82),vec3(.975,.97,.92),smoothstep(.1,.6,f)); fl=mix(fl,vec3(.80,.86,.62),(1.-smoothstep(.1,1.6,k))*.7);
    c=mix(vec3(.74,.76,.58),fl,ln); ro=.2; return lin(c);
  }
  c=mix(vec3(.93,.88,.74),vec3(.97,.94,.85),ns(vP*240.)); if(vC<.5){c=mix(c,vec3(.80,.68,.46),smoothstep(-.7,-.98,q.x)); ro=.36;} else {c=mix(vec3(.80,.84,.56),c,smoothstep(.08,.24,length(q.yz)));c=mix(c,vec3(.86,.79,.60),smoothstep(.86,.97,e)*.5);ro=.26;} return lin(c);
}`;
export function vegMat(kind) {
  const D = VEG[kind], u = { uK: { value: D.id }, uR: { value: new THREE.Vector3(...D.R) }, uPeel: { value: [0, 0, 0, 0, 0, 0] }, uWet: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .5, metalness: 0 }); m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cap; varying vec3 vP; varying float vC, vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vC=cap;').replace('#include <project_vertex>', '#include <project_vertex>\nvH=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb=vegCol()*mix(.62,1.,smoothstep(-.001,.011,vH-${BOARD_Y.toFixed(4)}));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=ro;');
  };
  m.customProgramCacheKey = () => 'beitna-cutveg';
  return m;
}
export const BOARD_Y = .931;   // وش لوح التقطيع عن الأرض
