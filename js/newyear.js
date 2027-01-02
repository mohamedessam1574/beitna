// احتفال راس السنة 2027 أول ما تدخلوا بيتكم (نسخة 262)
// نفس فراقيع صفحة راس السنة (rara-2027): WebGL2، دخان، شرار نازل، نور على النيل وعليكم، وصوت فرقعة متولد هنا.
// الأغنية ملف sounds/ny2027.m4a وبتبدأ بعد العد 3، 2، 1 ومعاها الفرقعة عالية، زي الصفحة.
// بيتنزل لوحده (LAZY في tools/release.mjs) ومبيستوردش أي حاجة من اللعبة: كل اللي محتاجه بييجي في ctx.
const R = Math.random, PI2 = Math.PI * 2;
const wait = ms => new Promise(r => setTimeout(r, ms));
let ac = null, out = null, rev = null, noise = null, dry = null, wet = null, lim = null, level = .9, muted = false;
const buf = { near: [], far: [], crk: [], lift: [] };
'use strict';
/* ---------- صوت الفراقيع: بيتحسب مرة واحدة في الأول ويتخزن ---------- */
const SR = 32000;
function rng(s) { return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }
function biq(x, type, f, q = .707) { // فلتر بسيط على المصفوفة نفسها
  const w = 2 * Math.PI * Math.min(f, SR * .45) / SR, c = Math.cos(w), a = Math.sin(w) / 2 / q, a0 = 1 + a; let b0, b1;
  if (type === 'lp') { b1 = (1 - c) / a0; b0 = b1 / 2; } else { b1 = -(1 + c) / a0; b0 = -b1 / 2; }
  const a1 = -2 * c / a0, a2 = (1 - a) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } return x;
}
function mkBoom(seed, far) { // موجة ضغط قصيرة + خبطة + صدى من المباني + ذيل بيدحرج
  const r = rng(seed), N = SR * (far ? 3.6 : 3.2) | 0, D = SR * .5 | 0, n = () => r() * 2 - 1, crack = new Float32Array(D), body = new Float32Array(D), dry = new Float32Array(D), T = (far ? .011 : .006) * SR;
  for (let i = 0; i < D; i++) { const t = i / SR; crack[i] = (i < T ? 1.5 * (1 - 2 * i / T) : 0) + n() * Math.exp(-t / (far ? .06 : .045)) * 1.9; body[i] = n() * Math.exp(-t / .17) * (1 - Math.exp(-t / .004)) * 2.3; }
  biq(crack, 'lp', far ? 1500 : 4200); biq(crack, 'hp', 260); biq(body, 'lp', far ? 520 : 850); biq(body, 'hp', 120); let ph = 0;
  for (let i = 0; i < D; i++) { const t = i / SR; ph += 2 * Math.PI * (40 + 74 * Math.exp(-t / .06)) / SR; dry[i] = Math.tanh(1.5 * (crack[i] * (far ? .9 : 1.25) + body[i] + Math.sin(ph) * Math.exp(-t / .2) * (1 - Math.exp(-t / .003)) * .42)); }
  const ch = [0, 1].map(() => {
    const o = new Float32Array(N); for (let i = 0; i < D; i++) o[i] += dry[i] * (1 - i / D);
    for (let e = 0; e < 9; e++) { const d = .06 + Math.pow(r(), 1.4) * .62, g = .55 * Math.exp(-d * 2.7) * (.45 + r() * .55), y = biq(dry.slice(), 'lp', 2400 - 1900 * Math.min(1, d * 1.3)), k = d * SR | 0; for (let i = 0; i < D && i + k < N; i++) o[i + k] += y[i] * g * (1 - i / D); }
    const a = new Float32Array(N), z = new Float32Array(N); for (let i = 0; i < N; i++) { a[i] = n(); z[i] = n(); } biq(a, 'lp', 1050); biq(a, 'hp', 220); biq(z, 'lp', 210); biq(z, 'hp', 60); let l = 1, to = 1;
    for (let i = 0; i < N; i++) { const t = i / SR; if (i % 1900 === 0) to = .45 + r() * 1.1; l += (to - l) * .0011; o[i] += (a[i] * Math.exp(-t / .6) * 1.15 + z[i] * Math.exp(-t / .95) * 1.5) * (1 - Math.exp(-t / .07)) * l * (far ? .8 : .6) * Math.min(1, (N - i) / 9000); }
    return biq(o, 'hp', 45);
  });
  let m = 0; for (const o of ch) for (const v of o) m = Math.max(m, Math.abs(v)); for (const o of ch) for (let i = 0; i < N; i++) o[i] *= .95 / m; return ch;
}
function mkCrackle(seed, cnt) { // شرار بيطقطق
  const r = rng(seed), N = SR * 2.4 | 0, L = new Float32Array(N), Q = new Float32Array(N);
  for (let j = 0; j < cnt; j++) { const t = .05 + (r() + r() + r()) / 3 * 1.9, k = t * SR | 0, p = r(), g = Math.pow(r(), 2.2) * .9 + .08, tau = .0012 + r() * .0035, l = tau * 7 * SR | 0; let pv = 0;
    for (let i = 0; i < l && k + i < N; i++) { const v = (r() * 2 - 1) * Math.exp(-i / SR / tau) * g, h = v - pv * .55; pv = v; L[k + i] += h * (1 - p * .8); Q[k + i] += h * (.2 + p * .8); const q = k + i + (.045 + p * .03) * SR | 0; if (q < N) { L[q] += h * .16; Q[q] += h * .16; } } }
  for (const o of [L, Q]) { biq(o, 'hp', 900); biq(o, 'lp', 7500); } return [L, Q];
}
function mkLift(seed) { // خبطة الإطلاق وهوا الطلعة
  const r = rng(seed), N = SR * 1.3 | 0, o = new Float32Array(N), h = new Float32Array(N); for (let i = 0; i < N; i++) { o[i] = (r() * 2 - 1) * Math.exp(-i / SR / .05) * 2.4; h[i] = r() * 2 - 1; } biq(o, 'lp', 900); biq(o, 'hp', 90); biq(h, 'lp', 1500); biq(h, 'hp', 700); let ph = 0;
  for (let i = 0; i < N; i++) { const t = i / SR; ph += 2 * Math.PI * (52 + 60 * Math.exp(-t / .03)) / SR; o[i] = Math.tanh(o[i] + Math.sin(ph) * Math.exp(-t / .08) * .45) * .7 + h[i] * .16 * Math.min(1, t * 6) * Math.exp(-t / .5) * (1 - t / 1.3); } return [o, o];
}
/* ---------- الفراقيع: WebGL2. لو الموبايل مش بيدعمه بترجع null والرسم القديم بيشتغل ---------- */
function makeGL(cv, bgCanvas) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const f16 = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); let K = f16 ? 1 : .25; // من غير HDR بنخزن ربع النور ونرجّعه
  const SEG = 16;
  const COM = `#version 300 es
precision highp float;`;
  const VS = COM + `
layout(location=0) in vec4 a; layout(location=1) in vec4 r;
uniform vec2 uRes,uO,uS; uniform float uT,uR,uK,uG,uLife,uTail,uW,uFl,uMode,uPt,uDpr,uHold,uCrk,uWind,uB; uniform mat3 uM; uniform vec3 c1,c2;
out vec3 vc; out float vs; out float vu;
float h(float n){return fract(sin(n*91.17)*43758.5453);}
vec3 P(float t){
  if(uMode<.5){ vec3 v=uM*a.xyz*a.w*uR; float e=1.-exp(-uK*t); float pz=1.+v.z*e/uR*.2; float d=t-e/uK; return vec3(uO+v.xy*e*pz+vec2(uWind*d*12.,uG/uK*d),pz); }
  if(uMode<1.5){ vec2 b=uO+a.zw*uR*(1.-exp(-5.*t))+vec2(0.,20.*t*t); float s=smoothstep(.15,1.05,t-r.x*.25); float q=max(0.,t-uHold-r.y*.5); return vec3(mix(b,a.xy,s)+vec2((r.z-.5)*46.*q,10.*q+34.*q*q),1.); }
  float b=a.w*uLife; float q=min(1.,b/uLife); q=1.-(1.-q)*(1.-q); vec2 p=mix(uS,uO,q)+vec2(sin(q*9.+uB)*2.5,0.); float g=max(0.,uT-b-(uT-t)); return vec3(p+a.xy*9.*g+vec2(0.,16.*g*g),1.); }
void main(){
  float seg=float(gl_VertexID>>1)/${SEG - 1}., side=float(gl_VertexID&1)*2.-1.; if(uPt>.5){seg=0.;side=0.;}
  float life=uLife*(.78+.34*r.x), T=uT, back=seg*uTail, tt=T-back; gl_Position=vec4(2.,2.,0.,1.); gl_PointSize=1.; vc=vec3(0.); vs=side; vu=seg;
  if(tt<0.)tt=0.; float I=0.; vec3 c=c1;
  if(uMode<.5){ float n=min(tt,T)/life; if(T>life+uTail)return; 
    I=(1.-smoothstep(.62,1.,n))*exp(-seg*2.6)*(seg<.07?1.5:1.); c=mix(c1,c2,smoothstep(.42,.56,n)); c=mix(vec3(1.,.93,.82),c,smoothstep(.0,.13,n)); c=mix(c,vec3(1.,.42,.1),seg*.55*step(.01,uTail)*uB);
    if(r.y<uFl&&n>.38)I*=step(.52,h(floor(T*24.)+r.z*77.))*2.1;
    if(uCrk>.5){ float tc=life*(.5+.42*r.w); if(tt>tc)I*=.0; if(uPt>.5&&abs(T-tc-.03)<.035){I=5.;c=vec3(1.,.95,.85);} }
    I*=1.+1.6*exp(-T*9.);
  } else if(uMode<1.5){ float q=T-uHold-r.y*.5; I=q<0.?1.:max(0.,1.-q/1.25); c=mix(vec3(1.),r.w<.6?c1:c2,smoothstep(.0,.35,T)); I*=(1.5+.5*h(floor(T*13.)+r.z*50.))*(r.y>.93&&h(floor(T*18.)+r.x*31.)>.7?2.6:1.); if(q>.25)I*=step(.35,h(floor(T*22.)+r.z*71.))*1.4; }
  else { float b=a.w*uLife,g=T-b; float lf=.28+.55*r.x; if(g<0.||g>lf)return; I=(1.-g/lf)*(.35+.65*r.y); c=mix(vec3(1.,.8,.45),vec3(1.,.36,.08),g/lf); tt=max(0.,T-back*.0-seg*.05); }
  if(I<=.002){ if(uPt>.5)return; I=0.; }
  vec3 p=P(tt); vec2 d=P(tt+.012).xy-P(max(0.,tt-.012)).xy; float L=length(d); vec2 nr=L>.0001?vec2(-d.y,d.x)/L:vec2(1.,0.);
  float w=max(uW*p.z*(1.-seg*.72),.62/uDpr*1.3); vec2 q=p.xy+nr*side*w*1.7; vc=c*I;
  if(uPt>.5){ gl_PointSize=uW*p.z*uDpr*(uMode>.5&&uMode<1.5?5.2:7.5)*(uCrk>.5&&I>4.?1.7:1.); }
  gl_Position=vec4(q/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); }`;
  const FS = COM + `
in vec3 vc; in float vs; in float vu; uniform float uPt,uK2; out vec4 o;
void main(){ float k; if(uPt>.5){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); k=exp(-d*26.)*1.5+exp(-d*5.)*.16*max(0.,1.-d); } else k=exp(-vs*vs*3.2)*.85; o=vec4(clamp(vc*k,0.,40.)*uK2,1.); }`;
  const GV = COM + `
layout(location=0) in vec4 a; layout(location=1) in vec4 r; uniform vec2 uRes; out vec2 q; out vec4 c; out float s;
void main(){ q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.; c=vec4(r.rgb,0.); s=a.w; vec2 p=a.xy+q*a.z; gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); }`;
  const GF = COM + `
in vec2 q; in vec4 c; in float s; uniform float uK2; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ float d=min(length(q),1.), e=1.-d; float k=e*e; if(s>0.){ vec2 u=q*1.7+s; float m=n(u*1.6)*.55+n(u*3.4+4.)*.3+n(u*7.+9.)*.15; e=1.-d*d; k=e*e*(1.35-.35*e)*smoothstep(.28,.85,m); } o=vec4(clamp(c.rgb*k,0.,40.)*uK2,1.); }`;
  const QV = COM + `
out vec2 uv; void main(){ uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(uv*2.-1.,0.,1.); }`;
  const BF = COM + `
in vec2 uv; uniform sampler2D t; uniform vec2 d; out vec4 o;
vec3 S(vec2 p){ vec3 c=texture(t,p).rgb; return vec3(c.r>0.&&c.r<64.?c.r:0.,c.g>0.&&c.g<64.?c.g:0.,c.b>0.&&c.b<64.?c.b:0.); }
void main(){ vec3 s=S(uv)*.227; s+=(S(uv+d*1.385)+S(uv-d*1.385))*.316; s+=(S(uv+d*3.23)+S(uv-d*3.23))*.07; o=vec4(s,1.); }`;
  const CF = COM + `
in vec2 uv; uniform sampler2D bg,fx,b1,b2; uniform vec2 uRes; uniform float HZ,T,uK2; uniform vec4 lp[6]; uniform vec3 lc[6]; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5453);}
vec3 C(vec3 c){ return vec3(c.r>0.&&c.r<400.?c.r:0.,c.g>0.&&c.g<400.?c.g:0.,c.b>0.&&c.b<400.?c.b:0.); }
vec3 F(vec2 p){ vec2 u=vec2(p.x/uRes.x,1.-p.y/uRes.y); return (C(texture(fx,u).rgb)+texture(b1,u).rgb*.55+texture(b2,u).rgb*.6)/uK2; }
void main(){ vec2 p=vec2(uv.x,1.-uv.y)*uRes; vec3 base=texture(bg,uv).rgb; vec3 L=vec3(0.),S=vec3(0.);
  for(int i=0;i<6;i++){ float d=length((p-lp[i].xy)*vec2(1.,.8))/uRes.y; L+=lc[i]*lp[i].w/(1.+d*d*14.); S+=lc[i]*lp[i].w*exp(-d*d*16.); }
  float mL=max(L.r,max(L.g,L.b)); L/=1.+.9*mL; S/=1.+.25*mL; vec3 c,f;
  if(p.y<HZ){ float city=(1.-smoothstep(.05,.235,(HZ-p.y)/uRes.y))*(1.-smoothstep(.12,.3,dot(base,vec3(.33)))); c=base*(1.+L*(.25+city*1.5))+L*vec3(.03,.034,.038)*city+S*.04; f=F(p); }
  else { float y=p.y-HZ, k=y/(uRes.y-HZ); float w=sin(y*.62+T*2.3)*(1.2+k*7.)+sin(y*.23-T*1.4+p.x*.02)*(1.+k*9.)+sin(y*1.7+T*4.1+p.x*.05)*1.1; float my=HZ-y*1.75; f=vec3(0.);
    for(int i=0;i<5;i++){ float j=float(i)-2.; f+=F(vec2(p.x+w*(1.+j*.16),my+j*(5.+k*16.))); } f*=.2*.72*(1.-k*.45)*(.72+.38*sin(y*.9+p.x*.035+T*1.9)); c=base*(1.+L*.7)+L*vec3(.02,.03,.034)*(1.-k)*(.7+.5*sin(y*1.1+p.x*.06-T*2.)); }
  f=max(f,0.); c=1.-(1.-min(c,.97))*exp(-f*1.15); c+=(h(gl_FragCoord.xy+T)-.5)/190.; o=vec4(c,1.); }`;
  const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  let SP, GP, BP, CP; try { SP = mk(VS, FS); GP = mk(GV, GF); BP = mk(QV, BF); CP = mk(QV, CF); } catch (e) { console.warn(e.message); return null; }
  const R = Math.random, PI2 = Math.PI * 2;
  const vao = (arr, dyn) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return { v, b, n: arr.length / 8 }; };
  const make = (n, f) => { const a = new Float32Array(n * 8); for (let i = 0; i < n; i++) a.set([...f(i), R(), R(), R(), R()], i * 8); return vao(a); };
  // نجوم موزعة على سطح كورة بالتساوي مع لخبطة بسيطة زي الحقيقي
  const ball = (n, j, v) => make(n, i => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), t = i * 2.39996 + R() * .22; const x = [Math.cos(t) * q + (R() - .5) * j, y + (R() - .5) * j, Math.sin(t) * q + (R() - .5) * j], l = Math.hypot(...x); return [x[0] / l, x[1] / l, x[2] / l, 1 - R() * v]; });
  const G = { big: ball(230, .12, .07), mid: ball(150, .14, .1), fill: ball(190, .3, .75), core: ball(54, .2, .2), palm: ball(20, .5, .3),
    ring: make(84, i => { const t = i / 84 * PI2; return [Math.cos(t), Math.sin(t), 0, 1 - R() * .02]; }),
    heart: make(150, i => { const t = i / 150 * PI2; return [Math.sin(t) ** 3 * .95, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - .1, (R() - .5) * .1, .97 + R() * .05]; }),
    rise: make(120, i => { const t = R() * PI2, s = R(); return [Math.cos(t) * s, Math.sin(t) * s, 0, (i + R()) / 120]; }) };
  const GN = 120, gd = new Float32Array(GN * 8), gv = vao(gd, 1), none = gl.createVertexArray();
  const tex = (w, h, hdr) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (hdr) gl.texImage2D(gl.TEXTURE_2D, 0, K === 1 ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, K === 1 ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const tgt = (w, h) => { const t = tex(w, h, 1), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE }; };
  let W = 1, H = 1, HZ = 1, D = 1, A, B = [], bgT, q = 1;
  const free = () => { for (const x of [A, ...B]) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } B = []; if (bgT) gl.deleteTexture(bgT); };
  function resize(w, h, hz) {
    W = w; H = h; HZ = hz; D = Math.min(window.devicePixelRatio || 1, Math.sqrt(1500000 / (w * h)), 2) * q; free(); cv.width = W * D | 0; cv.height = H * D | 0; A = tgt(cv.width, cv.height);
    if (!A.ok && K === 1) { K = .25; A = tgt(cv.width, cv.height); } for (const s of [3, 3, 9, 9]) B.push(tgt(Math.max(2, cv.width / s | 0), Math.max(2, cv.height / s | 0)));
    bgT = tex(0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  const rgb = s => [1, 3, 5].map(i => Math.pow(parseInt(s.substr(i, 2), 16) / 255, 1.9));
  const rot = (x, y, z) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c]; };
  const shells = [], smoke = []; let now = 0, light = 0;
  const add = (g, o) => { const s = Object.assign({ g, t0: now, n: g.n, R: 100, k: 2.1, G: 52, life: 1.8, tail: 0, w: 1.15, fl: 0, mode: 0, hold: 0, crk: 0, b: 0, m: rot(R() * 6, R() * 6, R() * 6), c1: [1, 1, 1], c2: [1, 1, 1], x: 0, y: 0, sx: 0, sy: 0, wd: 0, lit: 0 }, o); shells.push(s); return s; };
  const puff = (x, y, Rr, c, n = 5) => { for (let i = 0; i < n; i++) smoke.push({ x: x + (R() - .5) * Rr, y: y + (R() - .5) * Rr, R: Rr * (.5 + R() * .4), t0: now, s: 1 + R() * 60, v: 5 + R() * 9, L: 5 + R() * 2.5, c }); while (smoke.length > 46) smoke.shift(); };
  const GOLD = [1, .58, .2], WHITE = [1, .9, .74];
  function burst(x, y, type, pal, size) {
    const a = rgb(pal[0]), b = rgb(pal[1]), R0 = size, p = { x, y, R: R0, wd: 1 }; while (shells.length > 46) shells.shift();
    if (type === 'peony') { add(G.big, { ...p, c1: a, c2: b, life: 1.75, tail: .07, w: 1.25, lit: 1 }); add(G.core, { ...p, R: R0 * .45, c1: b, c2: WHITE, life: 1.35, tail: .05, w: 1.1 }); }
    else if (type === 'chrys') { add(G.mid, { ...p, c1: a, c2: a, life: 2.1, tail: .42, w: 1.05, b: .5, lit: 1, k: 1.9 }); add(G.fill, { ...p, R: R0 * .9, c1: b, c2: WHITE, life: 2.3, w: .8, fl: .8 }); }
    else if (type === 'willow') { add(G.mid, { ...p, R: R0 * 1.12, c1: GOLD, c2: [1, .42, .12], k: 1.35, G: 62, life: 3.5, tail: 1.05, w: .85, b: 1, fl: .35, lit: .85 }); add(G.fill, { ...p, c1: GOLD, c2: WHITE, k: 1.6, G: 50, life: 3.6, w: .7, fl: 1, tail: .0 }); }
    else if (type === 'palm') { add(G.palm, { ...p, R: R0 * 1.1, c1: GOLD, c2: a, k: 1.5, G: 74, life: 2.2, tail: .7, w: 2.3, b: 1, lit: 1 }); add(G.core, { ...p, R: R0 * .35, c1: a, c2: b, life: 1.5, tail: .05 }); }
    else if (type === 'ring') { const m = rot(1.1 + (R() - .5) * .5, (R() - .5) * .8, R() * 3); add(G.ring, { ...p, R: R0 * 1.05, m, c1: a, c2: a, life: 1.8, tail: .1, w: 1.5, lit: .8 }); add(G.mid, { ...p, R: R0 * .6, c1: b, c2: WHITE, life: 1.55, tail: .05, w: 1, fl: .3 }); }
    else if (type === 'heart') { add(G.heart, { ...p, R: R0 * .92, m: rot((R() - .5) * .3, (R() - .5) * .5, (R() - .5) * .24), G: 26, k: 2.5, c1: rgb('#ff2f48'), c2: rgb('#ff5f86'), life: 2.3, tail: .06, w: 1.6, lit: 1 }); }
    else if (type === 'crackle') { add(G.mid, { ...p, c1: a, c2: GOLD, life: 1.9, tail: .12, w: 1, crk: 1, lit: .9 }); add(G.fill, { ...p, c1: GOLD, c2: WHITE, life: 2, w: .7, crk: 1 }); }
    else if (type === 'salute') { add(G.core, { ...p, R: R0 * .5, c1: [1, 1, 1], c2: WHITE, life: .6, tail: .05, w: 1.2, lit: 2.2, k: 4 }); }
    puff(x, y, R0 * .85, a, type === 'salute' ? 3 : 5);
  }
  function rise(x0, y0, x, y, dur) { add(G.rise, { mode: 2, x, y, sx: x0, sy: y0, life: dur, tail: 1, w: .85, b: R() * 6, m: rot(0, 0, 0) }); }
  function text(pts, cx, cy, hold, cols, w) { const a = new Float32Array(pts.length * 8); pts.forEach((p, i) => { const t = R() * PI2, s = Math.sqrt(R()); a.set([p[0], p[1], Math.cos(t) * s, Math.sin(t) * s, R(), R(), R(), R()], i * 8); }); const g = vao(a); add(g, { mode: 1, x: cx, y: cy, R: Math.min(W, H) * .42, life: 1, hold, w, c1: rgb(cols[0]), c2: rgb(cols[1]), tail: .05, lit: .5, own: 1 }); puff(cx, cy, W * .4, rgb(cols[0]), 6); }
  const amp = s => { const T = now - s.t0; if (!s.lit) return 0; if (s.mode === 1) return s.lit * (T < s.hold ? .8 + 1.4 * Math.exp(-T * 6) : Math.max(0, .8 - (T - s.hold) * .7)); return s.lit * (1.9 * Math.exp(-T * 9) + .75 * Math.max(0, 1 - T / (s.life * .85)) * (.9 + .1 * Math.sin(now * 40 + s.x))); };
  function draw(dt) {
    now += dt; light = 0;
    for (let i = shells.length - 1; i >= 0; i--) { const s = shells[i], T = now - s.t0; if (T > (s.mode === 1 ? s.hold + 2 : s.mode === 2 ? s.life + 1 : s.life * 1.14 + s.tail)) { if (s.own) { gl.deleteVertexArray(s.g.v); gl.deleteBuffer(s.g.b); } shells.splice(i, 1); } }
    for (let i = smoke.length - 1; i >= 0; i--) if (now - smoke[i].t0 > smoke[i].L) smoke.splice(i, 1);
    const LS = shells.filter(s => s.lit).map(s => ({ x: s.x, y: s.y, I: amp(s), c: s.c1, s })).sort((a, b) => b.I - a.I); for (const l of LS) light += l.I;
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    // دخان منوّر + وهج الانفجار + راس الصاروخ
    let n = 0; const put = (x, y, r, t, c, k) => { if (n < GN) gd.set([x, y, r, t, c[0] * k, c[1] * k, c[2] * k, 0], n++ * 8); };
    for (const m of smoke) { const T = now - m.t0, x = m.x + m.v * T, y = m.y - T * 2, op = Math.min(1, T * 1.6) * Math.pow(1 - T / m.L, 1.5); let e = [.006, .007, .009]; for (let i = 0; i < LS.length && i < 5; i++) { const l = LS[i], d = Math.hypot(x - l.x, y - l.y) / m.R, v = l.I * .075 / (1 + d * d * .5); e = [e[0] + l.c[0] * v, e[1] + l.c[1] * v, e[2] + l.c[2] * v]; } put(x, y, m.R * (1 + .55 * Math.sqrt(T)), m.s, e, op); }
    for (const s of shells) { const T = now - s.t0; if (s.lit && s.mode === 0 && T < .7) { put(s.x, s.y, s.R * (.5 + T), 0, [1, .93, .82], 2.2 * s.lit * Math.exp(-T * 18)); put(s.x, s.y, s.R * 2.1, 0, s.c1, .3 * s.lit * Math.exp(-T * 6)); } if (s.mode === 2 && T < s.life) { const e = 1 - (1 - T / s.life) ** 2; put(s.sx + (s.x - s.sx) * e + Math.sin(e * 9 + s.b) * 2.5, s.sy + (s.y - s.sy) * e, 7, 0, [1, .72, .38], 1.5); if (T < .12) put(s.sx, s.sy, 46, 0, [1, .7, .35], .9 * (1 - T / .12)); } }
    if (n) { gl.useProgram(GP.p); gl.uniform2f(GP.u.uRes, W, H); gl.uniform1f(GP.u.uK2, K); gl.bindVertexArray(gv.v); gl.bindBuffer(gl.ARRAY_BUFFER, gv.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, gd.subarray(0, n * 8)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    gl.useProgram(SP.p); const u = SP.u; gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uDpr, D); gl.uniform1f(u.uK2, K);
    for (const s of shells) {
      gl.uniform2f(u.uO, s.x, s.y); gl.uniform2f(u.uS, s.sx, s.sy); gl.uniform1f(u.uT, now - s.t0); gl.uniform1f(u.uR, s.R); gl.uniform1f(u.uK, s.k); gl.uniform1f(u.uG, s.G); gl.uniform1f(u.uLife, s.life); gl.uniform1f(u.uTail, s.tail); gl.uniform1f(u.uW, s.w * (s.mode ? 1 : Math.max(.85, Math.min(1.6, s.R / 125)))); gl.uniform1f(u.uFl, s.fl); gl.uniform1f(u.uMode, s.mode); gl.uniform1f(u.uHold, s.hold); gl.uniform1f(u.uCrk, s.crk); gl.uniform1f(u.uWind, s.wd); gl.uniform1f(u.uB, s.b); gl.uniformMatrix3fv(u.uM, false, s.m); gl.uniform3fv(u.c1, s.c1); gl.uniform3fv(u.c2, s.c2);
      gl.bindVertexArray(s.g.v); if (s.tail > 0 && s.mode !== 1) { gl.uniform1f(u.uPt, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, s.g.n); } gl.uniform1f(u.uPt, 1); gl.drawArraysInstanced(gl.POINTS, 0, 1, s.g.n);
    }
    gl.disable(gl.BLEND); gl.bindVertexArray(none); gl.useProgram(BP.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(BP.u.t, 0);
    const pass = (src, dst, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(BP.u.d, x / dst.w, y / dst.h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    pass(A, B[0], 1, 0); pass(B[0], B[1], 0, 1); pass(B[1], B[0], 1.2, 0); pass(B[0], B[1], 0, 1.2); pass(B[1], B[2], 1, 0); pass(B[2], B[3], 0, 1); pass(B[3], B[2], 1.5, 0); pass(B[2], B[3], 0, 1.5);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(CP.p); const v = CP.u; [[bgT, 'bg'], [A.t, 'fx'], [B[1].t, 'b1'], [B[3].t, 'b2']].forEach(([t, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(v[k], i); });
    const lp = new Float32Array(24), lc = new Float32Array(18); LS.slice(0, 6).forEach((l, i) => { lp.set([l.x, l.y, 0, l.I], i * 4); lc.set(l.c, i * 3); }); gl.uniform4fv(v.lp, lp); gl.uniform3fv(v.lc, lc); gl.uniform2f(v.uRes, W, H); gl.uniform1f(v.HZ, HZ); gl.uniform1f(v.T, now % 600); gl.uniform1f(v.uK2, K); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); api.dead = true; });
  const api = { resize, burst, rise, text, draw, get light() { return light; }, get busy() { return shells.length; }, slower() { if (q > .55) { q *= .78; resize(W, H, HZ); } }, err: () => gl.getError(), hdr: () => K, dead: false };
  return api;
}

async function mkSounds() { // على دفعات صغيرة عشان الحركة متقطعش
  const q = [['near', () => mkBoom(11, 0)], ['lift', () => mkLift(4)], ['far', () => mkBoom(5, 1)], ['crk', () => mkCrackle(3, 170)], ['near', () => mkBoom(29, 0)], ['far', () => mkBoom(47, 1)], ['near', () => mkBoom(83, 0)], ['crk', () => mkCrackle(61, 90)], ['far', () => mkBoom(71, 1)]];
  for (const [k, f] of q) { const c = f(), b = ac.createBuffer(2, c[0].length, SR); b.getChannelData(0).set(c[0]); b.getChannelData(1).set(c[1]); buf[k].push(b); await wait(25); }
}
function play(k, v, x, at, rate) { // x: مكانها ع الشاشة من 0 لـ 1
  if (!ac || !buf[k].length || ac.state !== 'running') return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k][R() * buf[k].length | 0]; s.playbackRate.value = rate || .9 + R() * .22; g.gain.value = v; s.connect(g);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, (x - .5) * 1.3)); g.connect(p); p.connect(out); } else g.connect(out); s.start(ac.currentTime + (at || 0)); return true;
}
function env(g, t, a, v, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function tone(f, d = .2, v = .2, type = 'sine', f2, at = 0, wet) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  env(g, t, .008, v, d); o.connect(g); g.connect(out); if (wet) g.connect(rev); o.start(t); o.stop(t + d + .1);
}
function hiss(d, v, f, type = 'bandpass', f2, at = 0, wet, q = 1) {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d);
  env(g, t, .004, v, d); s.connect(b); b.connect(g); g.connect(out); if (wet) g.connect(rev); s.start(t, R()); s.stop(t + d + .1);
}
const S = {
  tick: () => hiss(.03, .35, 3200, 'bandpass', 0, 0, 0, 6),
  tock: () => { tone(900, .05, .25, 'square', 300); hiss(.04, .3, 1800); },
  pop: () => { tone(300 + R() * 300, .07, .22, 'sine', 900 + R() * 500); hiss(.03, .2, 4000); },
  click: () => { hiss(.03, .6, 1500); tone(160, .06, .3, 'square', 80); },
  boing: () => { tone(180, .35, .3, 'triangle', 520); tone(520, .4, .2, 'triangle', 150, .12); },
  peel: () => hiss(.35, .5, 900, 'bandpass', 3800, 0, 0, 2),
  bite: () => { hiss(.09, .8, 1200); hiss(.16, .5, 2600, 'bandpass', 700, .06); tone(190, .12, .3, 'sine', 70); },
  ding: (f = 880) => { tone(f, 1.1, .2, 'sine', 0, 0, 1); tone(f * 2.76, .5, .06, 'sine', 0, 0, 1); },
  gong: () => { for (const [m, v] of [[1, .4], [2.02, .2], [2.9, .14], [4.1, .09]]) tone(110 * m, 3.4, v, 'sine', 0, 0, 1); },
  lift: x => play('lift', .34, x, .03),
  whis: d => tone(500 + R() * 300, d, .035, 'sine', 1700 + R() * 600, 0, 1),
  boom: (k = 1, x = .5, z = 0) => { if (play(z > .5 ? 'far' : 'near', .85 * k, x, .06 + z * .34)) return; tone(110, .5, .55 * k, 'sine', 34); hiss(.55, .5 * k, 900, 'lowpass', 120, 0, 1); },
  crk: (x = .5, at = .5) => { if (play('crk', .8, x, at)) return; for (let i = 0; i < 14; i++) hiss(.02, .12, 3000 + R() * 4000, 'bandpass', 0, .35 + R() * .8, 0, 3); }
};

/* ---------- من هنا: الاحتفال جوه بيتنا ---------- */
const START = Date.UTC(2026, 11, 31, 22), AUTO_END = Date.UTC(2027, 0, 7, 22), MENU_END = Date.UTC(2027, 0, 31, 22); // بتوقيت مصر
const PAL = [['#ff8a2b', '#ffd27a'], ['#ff3b4f', '#ffb0a0'], ['#fff1d8', '#f6c25b'], ['#4fe0d6', '#d8fff6'], ['#ff6fa5', '#ffd9e6'], ['#f6c25b', '#ffffff'], ['#8ef06a', '#fff6a8']];
const TYPES = ['peony', 'chrys', 'willow', 'heart', 'ring', 'palm'], MIX = ['peony', 'peony', 'chrys', 'chrys', 'willow', 'palm', 'ring', 'crackle', 'crackle', 'heart'], pick = () => MIX[R() * MIX.length | 0];
const CSS = `
.ny{position:fixed;inset:0;z-index:95;font-family:Cairo,system-ui,sans-serif;color:#fff1d8;direction:rtl;-webkit-user-select:none;user-select:none;touch-action:manipulation;--t:env(safe-area-inset-top);--b:env(safe-area-inset-bottom)}
.ny canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ny .nyBg{background:#04121c;opacity:0;transition:opacity 1.2s}.ny.on .nyBg,.ny.on .nyGl{opacity:1}.ny .nyGl{opacity:0;transition:opacity 1.2s}.ny.gl .nyBg{visibility:hidden}
.ny .nyDim{position:absolute;inset:0;background:radial-gradient(#04121ccc,#04121cf2);transition:opacity .9s}.ny.on .nyDim{opacity:0;pointer-events:none}
.nyCard{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,360px);box-sizing:border-box;padding:24px 20px 18px;border-radius:26px;text-align:center;background:linear-gradient(#8f1526,#5c0c19);box-shadow:0 18px 60px #000a,inset 0 0 0 2px #f6c25b55;animation:nyPop .5s cubic-bezier(.2,1.5,.4,1)}
.nyCard b{display:block;font:400 clamp(44px,13vw,62px)/1.1 NyLalezar,Cairo,sans-serif;color:#ffd27a;text-shadow:0 0 24px #ff8a2b88}
.nyCard p{margin:8px 0 18px;font-weight:800;font-size:19px;line-height:1.5}
.nyCard button{display:block;width:100%;border:0;border-radius:16px;min-height:52px;font:800 19px Cairo,sans-serif;margin-top:9px}
.nyCard .go{background:#ffd27a;color:#5c0c19;box-shadow:0 6px 0 #c9892c}.nyCard .go:active{transform:translateY(4px);box-shadow:0 2px 0 #c9892c}
.nyCard .no{background:#0004;color:#ffe3b8;min-height:44px;font-size:16px}
.nyCard small{display:block;margin-top:10px;font-size:13px;opacity:.8}
.ny.on .nyCard{display:none}
.nyNum{position:absolute;inset:0;display:grid;place-items:center;font:400 min(46vw,46vh)/1 NyLalezar,Cairo,sans-serif;color:#ffd27a;text-shadow:0 0 50px #ff8a2b;pointer-events:none}
.nyNum b{font-weight:400;animation:nyCd 1s ease-out both}
.nySay{position:absolute;inset-inline:0;top:calc(max(4vh,46px) + var(--t));padding:0 24px;text-align:center;pointer-events:none;z-index:4}
.nySay p{margin:0 auto 4px;max-width:15em;font:400 clamp(25px,min(7.6vw,4.3vh),44px)/1.28 NyLalezar,Cairo,sans-serif;text-wrap:balance;text-shadow:0 2px 18px #0009}
.nySay p.s{font:700 clamp(16px,min(4.5vw,2.5vh),22px)/1.5 Cairo,sans-serif;max-width:20em;color:#ffe3b8}
.nySay span{display:inline-block;animation:nyWd .5s cubic-bezier(.2,1.5,.4,1) both}
.nySay.out{opacity:0;transform:translateY(-14px);transition:.35s}
.nyVeil{position:absolute;inset:0 0 58%;z-index:3;pointer-events:none;background:linear-gradient(#04121cd9 35%,#04121c8c 68%,#04121c00);opacity:0;transition:opacity .6s}.nySay:not(:empty)~.nyVeil{opacity:.9}
.nyFlash{position:absolute;inset:0;z-index:5;background:#fff6e2;opacity:0;pointer-events:none}.nyFlash.go{animation:nyFl 1.5s ease-out}
.nyTop{position:absolute;top:calc(10px + var(--t));left:10px;z-index:7;display:flex;gap:8px;direction:ltr}
.nyTop button{width:44px;height:44px;border:0;border-radius:50%;background:#0008;color:#fff;font-size:20px;display:grid;place-items:center}
.ny:not(.on) .nyTop{display:none}
.nyHint{position:absolute;inset-inline:0;bottom:calc(var(--b) + min(41vw,21.5vh,210px) + 12px);text-align:center;font-weight:800;font-size:15px;color:#ffe3b8;opacity:0;transition:opacity .5s;pointer-events:none;z-index:6;text-shadow:0 1px 6px #000}.nyHint.on{opacity:.9}
.nyHome{position:absolute;left:50%;bottom:calc(22px + var(--b));transform:translateX(-50%);z-index:7;border:0;border-radius:999px;padding:0 26px;min-height:52px;font:800 18px Cairo,sans-serif;background:#ffd27a;color:#5c0c19;box-shadow:0 8px 24px #0008;display:none;animation:nyPop .5s cubic-bezier(.2,1.5,.4,1)}.nyHome.on{display:block}
.nyDuo{position:absolute;z-index:2;left:50%;bottom:0;width:min(84vw,44vh,430px);overflow:visible;transform:translateX(-50%) translateY(20px);opacity:0;transition:1.4s;pointer-events:none}
.ny.on .nyDuo{opacity:1;transform:translateX(-50%)}.ny .nyDuo2{filter:brightness(2.3) contrast(.92);will-change:opacity}.ny.on .nyDuo2{opacity:0;transition:transform 1.4s}
.nyDuo .hh,.nyDuo .hm,.nyDuo .pf,.nyDuo .bk,.nyDuo .bl{transform-box:view-box}
.nyDuo .hh{transform-origin:112px 186px;transition:transform 1.7s cubic-bezier(.45,0,.2,1) .5s}.nyDuo .hm{transform-origin:201px 112px;transition:transform 1.3s cubic-bezier(.45,0,.2,1) 1.5s}
.nyDuo .pf{opacity:0;transition:opacity .35s 1.7s}.nyDuo .bk{transition:opacity .35s 1.75s}.nyDuo .bl{transform:translateY(150px);transition:transform 1.8s cubic-bezier(.25,.9,.3,1)}.nyDuo .hrt{opacity:0}
.ny.hug .nyDuo .bl{transform:none}.ny.hug .nyDuo .hh{transform:translate(23px,-3px) rotate(19deg)}.ny.hug .nyDuo .hm{transform:translate(-5px,5px) rotate(-7deg)}.ny.hug .nyDuo .pf{opacity:1}.ny.hug .nyDuo .bk{opacity:0}.ny.hug .nyDuo .hrt{animation:nyHr 3.2s ease-out infinite 2.6s}
.ny.bye{opacity:0;transition:opacity .8s}
@keyframes nyPop{from{opacity:0;transform:translate(-50%,-50%) scale(.7)}}
@keyframes nyCd{from{transform:scale(1.6);opacity:0}70%{opacity:1}to{transform:scale(.92);opacity:0}}
@keyframes nyWd{from{opacity:0;transform:translateY(18px) scale(.8)}}
@keyframes nyFl{0%{opacity:1}}
@keyframes nyHr{0%{opacity:0;transform:translate(0,0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(-14px,-74px) scale(1.15)}}
`;
const DUO = `<svg class="nyDuo" viewBox="0 0 390 190" aria-hidden="true"><defs><linearGradient id="nyfadeb" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="#1b1310"/><stop offset=".7" stop-color="#2a1b14" stop-opacity=".62"/><stop offset="1" stop-color="#2a1b14" stop-opacity=".08"/></linearGradient></defs><g transform="translate(28,-36)"><path d="M178 96h46v44h-46z" fill="#b87a50"/><path d="M44 250C44 196 62 166 92 160 112 168 134 166 150 152 153 180 154 220 154 250Z" fill="#b01e33"/><path d="M282 176Q312 178 318 214L322 250H278Z" fill="#b87a50"/><path d="M154 250C154 220 153 180 150 152 156 134 172 128 180 122Q201 134 222 122 262 126 292 142 316 158 320 206 302 216 284 210L284 250Z" fill="#191614"/><path d="M180 122Q201 136 222 122" stroke="#35302c" stroke-width="4" fill="none"/><path d="M284 210Q286 186 276 170" stroke="#35302c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M299 218Q306 232 305 250" stroke="#9c6340" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M150 152C153 180 154 220 154 250" stroke="#f6c25b" stroke-width="3" stroke-dasharray="6 6" fill="none"/><g stroke="#8a1226" stroke-width="4" fill="none" stroke-linecap="round"><path d="M70 250Q68 214 82 186M108 250Q110 216 104 188"/></g><g stroke="#35302c" stroke-width="4" fill="none" stroke-linecap="round"><path d="M188 250Q186 196 194 150M238 250Q244 206 232 166"/></g><g class="bl"><path d="M28 268C28 208 48 172 92 158 118 168 140 160 158 145 176 128 226 116 262 124 314 138 334 186 336 268Z" fill="#f07a22"/><path d="M158 145C176 128 226 116 262 124 314 138 334 186 336 268H164C166 216 164 176 158 145Z" fill="#ffb04f"/><g stroke="#fff1d8" stroke-width="5" opacity=".55" fill="none"><path d="M33 222Q100 204 162 212T330 222M30 246Q100 230 164 238T333 246M52 186Q104 182 160 180T318 180"/><path d="M72 168V268M112 166V268M204 124V268M252 124V268M298 144V268"/></g><path d="M34 232C38 200 56 170 92 158 118 168 140 160 158 145 176 128 226 116 262 124 310 138 328 180 332 230" stroke="#fff1d8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M159 150C166 180 166 220 165 268" stroke="#a8192c" stroke-width="3.5" stroke-dasharray="7 6" fill="none"/></g><g class="hm"><g class="bk"><ellipse cx="164" cy="74" rx="8" ry="13" fill="#c98a5e"/><ellipse cx="238" cy="74" rx="10" ry="15" fill="#e2472f"/><path d="M164 72C160 26 180 12 201 12 224 12 242 28 238 72 236 96 222 108 201 108 180 108 166 96 164 72Z" fill="#b87a50"/><path d="M164 70C161 40 176 24 201 24 226 24 241 40 238 70 236 88 226 99 201 99 176 99 166 88 164 70Z" fill="url(#nyfadeb)"/><g fill="#1b1310"><ellipse cx="201" cy="29" rx="37" ry="24"/><circle cx="238" cy="32" r="9.8"/><circle cx="235" cy="40" r="10.9"/><circle cx="227" cy="47" r="10.3"/><circle cx="215" cy="52" r="11.1"/><circle cx="201" cy="54" r="11.2"/><circle cx="187" cy="52" r="9.2"/><circle cx="175" cy="47" r="9.0"/><circle cx="167" cy="40" r="12.0"/><circle cx="164" cy="32" r="9.9"/><circle cx="167" cy="22" r="9.8"/><circle cx="175" cy="13" r="12.6"/><circle cx="187" cy="7" r="10.7"/><circle cx="201" cy="5" r="12.0"/><circle cx="215" cy="7" r="10.7"/><circle cx="227" cy="13" r="11.3"/><circle cx="235" cy="22" r="9.5"/></g><path d="M179.5 8.0A5.6 5.6 0 1 1 174.2 17.0M168.4 33.2A4.8 4.8 0 1 1 174.5 26.6M197.0 21.0A5.1 5.1 0 1 1 192.9 29.6M206.6 10.0A4.4 4.4 0 1 1 198.3 10.1M219.7 12.7A6.1 6.1 0 1 1 212.1 21.0M171.1 47.0A5.5 5.5 0 1 1 180.8 44.1M217.9 40.0A5.8 5.8 0 1 1 208.2 35.1M225.5 38.6A4.6 4.6 0 1 1 228.4 46.6M192.7 54.7A4.8 4.8 0 1 1 195.4 46.1M232.2 16.0A4.6 4.6 0 1 1 227.9 23.2M177.5 29.6A5.8 5.8 0 1 1 185.6 36.8M205.0 48.2A4.5 4.5 0 1 1 202.8 56.2" stroke="#43322a" stroke-width="2.4" fill="none" stroke-linecap="round"/></g><g class="pf"><path d="M200 13C177 13 166 27 165 47L154 65Q151 71 160 72L160 78Q156 81 161 84L162 92Q165 109 184 111L216 110Q237 96 239 62 238 28 222 16Z" fill="#c98a5e"/><path d="M161 82Q167 77 178 82L181 88Q176 92 171 91 173 98 181 99 196 96 202 78L212 82Q214 98 203 107 186 116 171 110 163 104 163 95L170 92 162 88Z" fill="#2a1b15"/><path d="M196 30Q240 22 240 60 239 84 224 98L212 86Q201 80 202 60 200 46 190 42Z" fill="url(#nyfadeb)"/><g fill="#1b1310"><ellipse cx="199" cy="23" rx="36" ry="21"/><circle cx="235" cy="26" r="10.6"/><circle cx="232" cy="33" r="10.3"/><circle cx="224" cy="38" r="9.4"/><circle cx="213" cy="42" r="12.1"/><circle cx="199" cy="43" r="8.9"/><circle cx="185" cy="42" r="10.8"/><circle cx="174" cy="38" r="12.2"/><circle cx="166" cy="33" r="9.2"/><circle cx="163" cy="26" r="11.0"/><circle cx="166" cy="17" r="11.2"/><circle cx="174" cy="9" r="9.1"/><circle cx="185" cy="4" r="10.3"/><circle cx="199" cy="2" r="11.5"/><circle cx="213" cy="4" r="10.6"/><circle cx="224" cy="9" r="11.6"/><circle cx="232" cy="17" r="9.5"/></g><path d="M201.6 36.5A5.1 5.1 0 1 1 202.0 26.9M169.1 27.0A4.4 4.4 0 1 1 163.5 21.0M178.2 41.0A5.5 5.5 0 1 1 178.5 30.7M216.9 26.8A5.3 5.3 0 1 1 209.2 33.0M187.5 3.4A5.3 5.3 0 1 1 180.3 10.1M183.0 20.5A6.0 6.0 0 1 1 192.7 26.0M166.5 9.8A6.0 6.0 0 1 1 175.3 16.6M210.4 14.6A5.4 5.4 0 1 1 202.4 8.5M227.3 33.0A5.2 5.2 0 1 1 234.7 26.8M223.4 15.4A4.5 4.5 0 1 1 216.1 11.4M190.0 36.0A4.5 4.5 0 1 1 185.6 43.1" stroke="#43322a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="209" cy="70" rx="9" ry="13" fill="#e2472f"/><path d="M205 66q5-5 8 1 1 6-4 9" stroke="#a82a18" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M171 55q6 6 13 1" stroke="#2a1409" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M168 45q7-6 15-2" stroke="#1b1310" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M160 86q6 6 13 2" stroke="#f3b9a0" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="174" cy="68" r="6" fill="#e2472f" opacity=".3"/></g></g><g class="hh"><path d="M76 158C66 116 82 92 112 92 142 92 156 116 148 158 156 174 148 184 112 186 76 184 68 174 76 158Z" fill="#f3d9c4"/><path d="M84 150C78 118 92 102 112 102M96 166Q112 174 134 164" stroke="#d9b196" stroke-width="3" fill="none" stroke-linecap="round"/></g><g fill="#ff4b62" transform="translate(146,84)"><path class="hrt" d="M0 9c-9-9-17-2-13 6 3 5 9 8 13 12 4-4 10-7 13-12 4-8-4-15-13-6z"/><path class="hrt" style="animation-delay:3.7s" d="M12 5c-6-6-12-1-9 4 2 4 6 6 9 8 3-2 7-4 9-8 3-5-3-10-9-4z"/><path class="hrt" style="animation-delay:4.7s" d="M-12 7c-6-6-12-1-9 4 2 4 6 6 9 8 3-2 7-4 9-8 3-5-3-10-9-4z"/></g></g><g fill="#04121a"><rect x="-1600" y="128" width="3600" height="9"/><rect x="-1600" y="176" width="3600" height="30"/></g><g stroke="#04121a" stroke-width="5" id="rails"></g></svg>`;

function inWindow(end) { const t = Date.now(); return t >= START && t < end; }
let fontP = null;
function fonts() { // خط الصفحة نفسه (Lalezar، رخصة OFL)
  if (fontP) return fontP;
  fontP = (async () => {
    try { if (!window.FontFace) return; for (const [f, r] of [['lalezar-ar.woff2', 'U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC'], ['lalezar-lat.woff2', 'U+0000-00FF,U+2000-206F,U+2665,U+2764']]) { const ff = new FontFace('NyLalezar', `url(fonts/${f}?v=1)`, { unicodeRange: r, display: 'block' }); document.fonts.add(ff); ff.load().catch(() => { }); } await Promise.race([document.fonts.load('40px NyLalezar', 'بحبك 2027'), wait(3500)]); } catch { }
  })();
  return fontP;
}
let songP = null, songBuf = null;
function loadSong(c) {
  if (songP) return songP;
  songP = fetch('sounds/ny2027.m4a?v=1').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
    .then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); })).then(b => (songBuf = b)).catch(e => { console.warn('ny song', e); songP = null; return null; });
  return songP;
}

export function initNewYear(ctx) {
  let open = false;
  const seenKey = () => 'ny2027_' + (ctx.code() || '');
  function auto() { // أول مرة كل واحد يدخل البيت من أول يوم في السنة لحد آخر 7 يناير
    try { if (open || !inWindow(AUTO_END) || ctx.store.get(seenKey(), 0)) return false; } catch { return false; }
    show(false); return true;
  }
  return { auto, replay: () => show(true), canReplay: () => inWindow(MENU_END), get open() { return open; } };

  function show(again) {
    if (open) return; open = true; try { ctx.store.set(seenKey(), 1); } catch { }
    const c = ctx.ac(); if (c) { loadSong(c); }
    fonts();
    if (!document.getElementById('nyCss')) { const st = document.createElement('style'); st.id = 'nyCss'; st.textContent = CSS; document.head.appendChild(st); }
    const el = document.createElement('div'); el.className = 'ny'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'احتفال سنة 2027');
    el.innerHTML = `<canvas class="nyBg"></canvas><canvas class="nyGl"></canvas>${DUO}<div class="nyDim"></div><div class="nySay"></div><div class="nyVeil"></div><div class="nyNum"></div><div class="nyFlash"></div>
      <div class="nyTop"><button class="x" aria-label="اقفل الاحتفال">✕</button><button class="m" aria-label="الصوت">🔊</button></div><div class="nyHint"></div><button class="nyHome">يلا على بيتنا 🏠</button>
      <div class="nyCard"><b>2027</b><p>${again ? 'نحتفل تاني؟' : 'سنة جديدة علينا سوا ✨<br>احتفال صغير عشانكم'}</p><button class="go">🎆 يلا نحتفل</button><button class="no">${again ? 'لا خلاص' : 'بعدين'}</button><small>علّي الصوت 🔊</small></div>`;
    const duo = el.querySelector('.nyDuo'), duo2 = duo.cloneNode(true); duo2.classList.add('nyDuo2'); duo.after(duo2);
    for (const r of el.querySelectorAll('[id="rails"]')) { let h = ''; for (let x = -1600; x < 2000; x += 26) h += `<path d="M${x} 132v50"/>`; r.removeAttribute('id'); r.innerHTML = h; }
    document.body.appendChild(el);
    const q = s => el.querySelector(s);
    q('.no').onclick = () => { close(); if (!again) ctx.toast && ctx.toast('تقدر تشغّله بعدين من الإعدادات ⚙️'); };
    q('.go').onclick = () => { q('.go').onclick = null; start(); };
    q('.x').onclick = () => close();
    q('.m').onclick = () => { muted = !muted; q('.m').textContent = muted ? '🔇' : '🔊'; if (out) out.gain.value = muted ? 0 : level; if (midG) midG.gain.value = muted ? 0 : MIDV; };

    /* الرسم */
    const bg = q('.nyBg'), b = bg.getContext('2d'), glc = q('.nyGl');
    let W = 1, H = 1, D = 1, HZ = 1, GLF = null, raf = 0, last = 0, seen = 0, slow = 0, lit = -1, alive = true, show_ = 0, ending = false, held = false, duckWas = 1, midS = null, midG = null;
    const MIDV = .8, LOUD = 1.5;
    window.__nyDbg = () => ({ alive, gl: !!GLF, hdr: GLF ? GLF.hdr() : 0, song: !!songBuf, dur: songBuf ? songBuf.duration : 0, playing: !!midS, st: ac ? ac.state : '', t: ac ? ac.currentTime : 0, booms: buf.near.length, font: document.fonts && document.fonts.check ? document.fonts.check('40px NyLalezar', 'بحبك') : null });
    function nile() {
      let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; b.setTransform(D, 0, 0, D, 0, 0);
      let g = b.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#04121c'); g.addColorStop(.55, '#0b3442'); g.addColorStop(.86, '#3d4a48'); g.addColorStop(1, '#c0622f'); b.fillStyle = g; b.fillRect(0, 0, W, HZ);
      for (let i = 0; i < 150; i++) { b.globalAlpha = .25 + r() * .7; b.fillStyle = '#fff6e0'; const z = r() * 1.5 + .4; b.beginPath(); b.arc(r() * W, r() * HZ * .8, z, 0, PI2); b.fill(); }
      b.globalAlpha = 1; const mx = W * .85, my = H * .4; g = b.createRadialGradient(mx, my, 4, mx, my, 80); g.addColorStop(0, '#fff1d844'); g.addColorStop(1, '#fff1d800'); b.fillStyle = g; b.fillRect(mx - 80, my - 80, 160, 160);
      b.fillStyle = '#fff1d8'; b.beginPath(); b.arc(mx, my, 19, -2.3, 1.1, false); b.quadraticCurveTo(mx + 9, my - 4, mx + 19 * Math.cos(-2.3), my + 19 * Math.sin(-2.3)); b.fill();
      const row = (col, lo, hi, win) => { for (let x = -10; x < W + 10;) { const bw = 16 + r() * 34, bh = H * (lo + r() * (hi - lo)); b.fillStyle = col; b.fillRect(x, HZ - bh, bw + 1, bh); if (r() < .3) b.fillRect(x + bw * .4, HZ - bh - 10, 2, 10); if (win) for (let y = HZ - bh + 7; y < HZ - 6; y += 9) for (let q2 = x + 5; q2 < x + bw - 5; q2 += 8) if (r() < .42) { b.fillStyle = r() < .7 ? '#ffcb70' : '#ffe9bd'; b.globalAlpha = .45 + r() * .5; b.fillRect(q2, y, 3, 4); b.globalAlpha = 1; } x += bw + (r() < .2 ? 7 : 0); } };
      row('#1c3f47', .05, .15);
      const tx = W * .24, th = H * .25; b.fillStyle = '#0a2630'; b.beginPath(); b.moveTo(tx - 11, HZ); b.quadraticCurveTo(tx - 5, HZ - th * .5, tx - 6, HZ - th * .8); b.lineTo(tx - 13, HZ - th * .88); b.lineTo(tx - 9, HZ - th * .95); b.lineTo(tx + 9, HZ - th * .95); b.lineTo(tx + 13, HZ - th * .88); b.lineTo(tx + 6, HZ - th * .8); b.quadraticCurveTo(tx + 5, HZ - th * .5, tx + 11, HZ); b.fill(); b.fillRect(tx - 1, HZ - th * 1.14, 2, th * .2);
      b.strokeStyle = '#f0a04a'; b.globalAlpha = .7; b.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = HZ - th * .1 - i * th * .077, k = 8 - i * .4; b.beginPath(); b.moveTo(tx - k, y); b.lineTo(tx + k, y - th * .077); b.moveTo(tx + k, y); b.lineTo(tx - k, y - th * .077); b.stroke(); } b.globalAlpha = 1; b.fillStyle = '#ffcb70'; b.fillRect(tx - 9, HZ - th * .91, 18, 3);
      row('#071e27', .02, .085, 1);
      g = b.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, '#7a4a30'); g.addColorStop(.1, '#14414a'); g.addColorStop(1, '#04141c'); b.fillStyle = g; b.fillRect(0, HZ, W, H - HZ);
      for (let i = 0; i < 90; i++) { b.globalAlpha = .1 + r() * .35; b.fillStyle = r() < .6 ? '#ffb65c' : '#ffe9bd'; const y = HZ + Math.pow(r(), 1.8) * (H - HZ) * .7, l = 5 + r() * 20; b.fillRect(r() * W, y, l, 1.6); } b.globalAlpha = 1;
      const sx = W * .74, sy = HZ + H * .035; b.fillStyle = '#04141c'; b.beginPath(); b.moveTo(sx - 30, sy); b.quadraticCurveTo(sx, sy + 15, sx + 32, sy - 3); b.closePath(); b.fill(); b.fillStyle = '#e9d5b0'; b.beginPath(); b.moveTo(sx - 4, sy - 3); b.lineTo(sx + 20, sy - 66); b.quadraticCurveTo(sx + 32, sy - 26, sx + 26, sy - 5); b.fill();
    }
    function size() {
      W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, W * H > 700000 ? 1 : 1.6); HZ = H * .68;
      bg.width = W * D; bg.height = H * D; nile(); if (GLF) GLF.resize(W, H, HZ);
    }
    addEventListener('resize', size);

    const burst = (x, y, type, pal, k = 1, z = R()) => { if (!GLF) return; pal = pal || PAL[R() * PAL.length | 0]; const f = 1.14 - z * .46; GLF.burst(x, y, type, pal, Math.min(W, H * .62) * .36 * f * k); S.boom((type === 'salute' ? 1 : .55 + R() * .25) * (1.05 - z * .45), x / W, z); if (type === 'crackle') S.crk(x / W, 1); else if (type === 'willow') S.crk(x / W, 1.6); };
    const shoot = (x, y, type, pal) => { if (!GLF) return; const z = R(), d = .85 + R() * .35, x0 = x + (R() - .5) * 46; GLF.rise(x0, HZ + 4, x, y, d); S.lift(x0 / W); setTimeout(() => alive && burst(x, y, type, pal, 1, z), d * 1000); };
    const sayEl = q('.nySay'), hint = q('.nyHint');
    const any = () => shoot(W * (.14 + R() * .72), H * (sayEl.childElementCount ? .34 + R() * .16 : .12 + R() * .3), pick());
    async function autoFire(ms) { const me = ++show_; while (me === show_ && alive) { any(); if (R() < .35) { await wait(220); if (me === show_ && alive) any(); } await wait(ms * (.6 + R() * .8)); } }
    async function say(lines) {
      if (sayEl.childElementCount) { sayEl.classList.add('out'); await wait(330); }
      sayEl.className = 'nySay'; sayEl.replaceChildren(); let k = 0;
      for (const l of [].concat(lines)) { const p = document.createElement('p'); let t = l; if (t[0] === '~') { p.className = 's'; t = t.slice(1); k += 5; } t.split(' ').forEach((w, i) => { if (i) p.append(' '); const s = document.createElement('span'); s.textContent = w; s.style.animationDelay = k++ * 85 + 'ms'; p.append(s); }); sayEl.append(p); }
    }
    const tip = t => { hint.textContent = t || ''; hint.classList.toggle('on', !!t); };
    async function fire(txt, hold, cols) { // كلام بالنار
      if (!GLF) { await say(txt); await wait(hold); return; }
      const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = W; k.height = Math.ceil(H * .34); let f = 260; const fo = () => x.font = `400 ${f}px NyLalezar, Cairo, sans-serif`; fo(); while (x.measureText(txt).width > W * .88 && f > 20) { f -= 4; fo(); } f = Math.min(f, H * .3); fo();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(txt, W / 2, k.height / 2); const im = x.getImageData(0, 0, W, k.height).data, pts = [];
      const st = Math.max(3.4, f / 36); for (let yy = 0; yy < k.height; yy += st) for (let xx = 0; xx < W; xx += st) if (im[((yy | 0) * k.width + (xx | 0)) * 4 + 3] > 128) pts.push([xx, yy]);
      S.boom(1); S.crk(.5, .5);
      GLF.text(pts.filter(() => R() < Math.min(1, 2200 / pts.length)).map(([a, c2]) => [a + (R() - .5) * st * .6, c2 + H * .3 - k.height / 2 + (R() - .5) * st * .6]), W / 2, H * .3, hold / 1000 + .2, cols, st * .36); await wait(hold + 700);
    }
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame); const real = (t - last) / 1000; last = t; if (!GLF || !el.classList.contains('on')) return;
      GLF.draw(Math.min(.12, real > 0 ? real : .016)); if (GLF.dead) { GLF = null; el.classList.remove('gl'); return; }
      const l = Math.min(.5, GLF.light * .11), q2 = Math.round(l * 25) / 25; if (q2 !== lit) { lit = q2; duo2.style.opacity = q2; }
      if (++seen > 30 && real < .2) { slow += ((real > .027 ? 1 : 0) - slow) * .02; if (slow > .6) { slow = 0; seen = 0; GLF.slower(); } } // موبايل بطيء: دقة أقل
    }
    q('.nyGl').addEventListener('pointerdown', e => { if (!el.classList.contains('sky')) return; shoot(e.clientX, Math.max(40, Math.min(e.clientY, HZ - 30)), pick()); try { navigator.vibrate && navigator.vibrate(12); } catch { } });

    /* الصوت: من نفس صوت اللعبة، والفرقعة والأغنية ليهم طريقهم لوحدهم */
    function sound() {
      ac = ctx.ac(); if (!ac) return; try { ac.resume(); } catch { }
      if (!out || out.context !== ac) {
        out = ac.createGain(); out.gain.value = muted ? 0 : level; const cp = ac.createDynamicsCompressor(); out.connect(cp); dry = ac.createGain(); cp.connect(dry); dry.connect(ac.destination);
        wet = ac.createGain(); wet.gain.value = 0; lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12; cp.connect(wet); wet.connect(lim); lim.connect(ac.destination);
        const n = ac.sampleRate; noise = ac.createBuffer(1, n * 2, n); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
        const ir = ac.createBuffer(2, n * 2.4, n); for (let c2 = 0; c2 < 2; c2++) { const a = ir.getChannelData(c2); for (let i = 0; i < a.length; i++) a[i] = (R() * 2 - 1) * Math.pow(1 - i / a.length, 3.2); }
        rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .5; rev.connect(rg); rg.connect(out);
        for (const k of Object.keys(buf)) buf[k] = []; setTimeout(mkSounds, 60);
      } else { wet.gain.value = 0; dry.gain.value = 1; }
    }
    function playMid() { // أول ما العد يخلص: الأغنية من أولها والفرقعة عالية معاها
      if (!ac || !songBuf || midS) return false; const s = ac.createBufferSource(), f = ac.createGain(), t = ac.currentTime + .03, d = songBuf.duration; s.buffer = songBuf; midG = ac.createGain(); midG.gain.value = muted ? 0 : MIDV; s.connect(f); f.connect(midG); midG.connect(lim);
      f.gain.setValueAtTime(1, t); f.gain.setValueAtTime(1, t + d - 2); f.gain.linearRampToValueAtTime(.0001, t + d); dry.gain.setTargetAtTime(0, t, .01); wet.gain.setTargetAtTime(LOUD, t, .01);
      midS = s; s.fade = f; s.onended = () => { if (midS === s) { midS = null; backDry(.6); } }; s.start(t); return true;
    }
    function backDry(k) { if (!ac) return; const t = ac.currentTime; wet.gain.setTargetAtTime(0, t, k); dry.gain.setTargetAtTime(1, t, k); }
    function stopMid() { if (!midS || !midS.fade) return; const t = ac.currentTime, g = midS.fade.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .12); try { midS.stop(t + .8); } catch { } backDry(.05); midS = null; }
    const visi = () => { if (!ac) return; if (document.hidden) { /* اللعبة نفسها بتوقف الصوت */ } else ac.resume().catch(() => { }); };
    document.addEventListener('visibilitychange', visi);
    const wake = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); };
    el.addEventListener('pointerdown', wake, true);

    function hold(on) { if (on === held) return; held = on; try { ctx.hold(on); } catch { } try { if (on) { duckWas = ctx.duckNow ? ctx.duckNow() : 1; ctx.duck && ctx.duck(.06); ctx.voiceMode && ctx.voiceMode(true); } else { ctx.duck && ctx.duck(duckWas || 1); ctx.voiceMode && ctx.voiceMode(false); } } catch { } }
    function close() {
      if (!alive) return; alive = false; show_++; stopMid(); hold(false); removeEventListener('resize', size); document.removeEventListener('visibilitychange', visi);
      el.classList.add('bye'); cancelAnimationFrame(raf);
      setTimeout(() => { try { glc.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } el.remove(); open = false; }, 850);
    }

    async function start() {
      sound(); hold(true);
      try { GLF = makeGL(glc, bg); } catch (e) { console.warn('ny gl', e); GLF = null; }
      if (GLF) el.classList.add('gl');
      size(); raf = requestAnimationFrame(frame);
      el.classList.add('on'); S.ding && S.ding();
      await Promise.race([Promise.all([fonts(), loadSong(ac)]), wait(4500)]); if (!alive) return;
      await wait(500);
      const num = q('.nyNum');
      for (const n of [3, 2, 1]) { if (!alive) return; const B = document.createElement('b'); B.textContent = n; num.replaceChildren(B); S.tock(); S.ding(440 + (4 - n) * 110); try { navigator.vibrate && navigator.vibrate(25); } catch { } await wait(1000); }
      num.replaceChildren(); if (!alive) return;
      // نفس اللي بعد العد ف صفحة رارا
      const fl = q('.nyFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); S.gong(); playMid(); S.boom(1); try { navigator.vibrate && navigator.vibrate([80, 60, 80, 60, 160]); } catch { }
      for (let i = 0; i < 6; i++) setTimeout(() => alive && burst(W * (.12 + i * .152), H * (.16 + (i % 2) * .16), TYPES[i], PAL[i]), i * 130);
      await wait(1300); if (!alive) return; await fire('2027', 3200, ['#ffa64d', '#ffd27a', '#fff1d8']); if (!alive) return; autoFire(1000); el.classList.add('sky');
      await wait(900); if (!alive) return;
      const me = (ctx.myName() || '').trim(), f = ctx.myG() === 'f', mate = (ctx.mateName() || '').trim();
      await say(f ? [me ? 'كل سنه وانتي طيبه ي ' + me : 'كل سنه وانتي طيبه', '~وكل سنه وانتي معايا وجنبي'] : [me ? 'كل سنه وانت طيب ي ' + me : 'كل سنه وانت طيب', '~وكل سنه واحنا سوا ف بيتنا']);
      tip(f ? 'دوسي ع السما' : 'دوس ع السما'); await wait(5200); if (!alive) return; await say([]); tip(''); show_++; await wait(700); if (!alive) return;
      await fire('بحبك', 3000, ['#ff3b4f', '#ff6fa5', '#ffd9e6']); if (!alive) return; autoFire(1300);
      await wait(2600); if (!alive) return; show_++; el.classList.add('hug');
      await finale(); if (!alive) return;
      await say(f ? ['2027 احلى سنه عشان انتي فيها', '~عقبال كل السنين واحنا سوا ♥️', ...(mate ? ['~' + mate + ' ♥️'] : [])] : ['2027 احلى سنه عشان احنا سوا', '~عقبال كل السنين ف بيتنا ♥️']);
      autoFire(1500); q('.nyHome').classList.add('on'); q('.nyHome').onclick = () => close();
    }
    async function finale() { // الختام: بتزيد وبتقرب من بعض وبتقفل بدهب نازل
      for (let i = 0; i < 20 && alive; i++) { const x = W * (.1 + R() * .8), y = H * (.24 + R() * .28), t = i % 5 === 4 ? 'salute' : ['peony', 'chrys', 'crackle', 'ring', 'palm'][R() * 5 | 0]; if (i % 3) burst(x, y, t, 0, 1, R() * .7); else shoot(x, y, t); await wait(430 - i * 13); }
      await wait(350); for (const [x, y] of [[.22, .29], [.78, .29], [.5, .25]]) { if (!alive) return; burst(W * x, H * y, 'willow', 0, 1.25, .1); await wait(170); } await wait(2600);
    }
  }
}
