// 👁️ ليلة الرعب: عينيك إنت (مش الكاميرا من فوق)، والكشاف والشمعة في الإيد، ونور الضلمة، وأزرار الليلة.
import * as THREE from 'three';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- شاشة الليلة ---------- */
const CSS = `
body.night #hud>*:not(#joy):not(#chat){display:none!important}body.night #labels,body.night #toast~.funbar,body.night .standbtn,body.night #micLive,body.night .netpill{display:none!important}
body.night #hud{display:block!important;z-index:31}body.night #view{touch-action:none}
#nt{position:fixed;inset:0;z-index:30;pointer-events:none;color:#efe7d8;font-family:Cairo,system-ui,sans-serif;direction:rtl;user-select:none;-webkit-user-select:none}
#nt button{pointer-events:auto;font:inherit;color:inherit;border:0;touch-action:none}
#nt .vg{position:absolute;inset:0;background:radial-gradient(120% 85% at 50% 48%,transparent 42%,rgba(0,0,0,.55) 78%,rgba(0,0,0,.9));transition:opacity .4s}
#nt .hv{position:absolute;inset:0;opacity:0;transition:opacity .25s}
#nt .hv.wd{background:repeating-linear-gradient(180deg,#050302 0 30px,rgba(12,7,4,.93) 30px 34px,rgba(0,0,0,0) 34px 44px,rgba(12,7,4,.93) 44px 48px)}
#nt .hv.cl{background:linear-gradient(180deg,#0a0807 0 46%,rgba(20,16,12,.86) 46% 58%,rgba(20,16,12,0) 61%)}
#nt .hv.cu{background:repeating-linear-gradient(90deg,rgba(40,38,34,.9) 0 26px,rgba(24,22,20,.96) 26px 44px,rgba(50,47,42,.82) 44px 60px);clip-path:polygon(0 0,44% 0,42% 100%,0 100%,0 0,100% 0,100% 100%,57% 100%,55% 0)}
#nt .hv.bh{background:linear-gradient(0deg,rgba(5,4,3,.97) 0 20%,transparent 34%)}
#nt .fd{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
#nt .x,#nt .tr{z-index:3}#nt .x{position:absolute;width:auto;height:auto;white-space:nowrap;display:block;top:calc(env(safe-area-inset-top) + 10px);left:calc(env(safe-area-inset-left) + 10px);background:rgba(12,9,8,.42);border-radius:20px;padding:9px 14px;font-size:14px;font-weight:700;opacity:.62}
#nt .tr{position:absolute;top:auto;right:auto;left:50%;bottom:calc(env(safe-area-inset-bottom) + 37vh);transform:translateX(-50%);display:flex;gap:18px;opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}#nt .tr.on{opacity:1;visibility:visible}
#nt .ib{position:relative;width:54px;height:54px;border-radius:50%;background:rgba(8,6,5,.5);display:grid;place-items:center;color:#d9cdb6}#nt .ib svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#nt .er.on .sl{display:none}#nt .er.on{color:#d9b36a}
#nt .ib i{position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;background:#d9a441}
#nt .sb{position:absolute;left:18px;right:18px;bottom:calc(env(safe-area-inset-bottom) + 176px);text-align:center;font-size:18px;font-weight:700;line-height:1.6;text-shadow:0 1px 3px #000,0 0 12px #000;opacity:0;transition:opacity .35s}
#nt .sb b{color:#d9b36a}#nt .sb em{font-style:normal;color:#b9c4bd}
#nt .act{position:absolute;left:0;top:0;width:116px;height:116px;margin:-58px 0 0 -58px;padding:0;background:none;opacity:0;visibility:hidden;transition:opacity .35s}
#nt .act.on{opacity:1;visibility:visible}#nt .act::before{content:'';position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#f1e2bd;box-shadow:0 0 9px 3px rgba(241,226,189,.42);opacity:.8}
#nt .act svg{position:absolute;left:28px;top:28px;width:60px;height:60px;transform:rotate(-90deg);pointer-events:none}#nt .act circle{fill:none;stroke:#f1d79c;stroke-width:4;stroke-dasharray:0 400}
#nt .act span{position:absolute;left:50%;top:86px;transform:translateX(-50%);white-space:nowrap;font-size:14px;font-weight:700;color:#d9cdb6;text-shadow:0 1px 3px #000,0 0 9px #000;opacity:0;transition:opacity .7s;pointer-events:none}#nt .act.lab span{opacity:.86}
#nt .ntl{position:absolute;left:0;top:0;width:120px;height:140px;margin:-70px 0 0 -60px;background:none}
#nt .vf{position:absolute;inset:16% 9% 24%;opacity:0;transition:opacity .3s}#nt .vf.on{opacity:.75}#nt .vf i{position:absolute;width:34px;height:34px;border:2px solid #d9cdb6}#nt .vf i:nth-child(1){top:0;left:0;border-width:2px 0 0 2px}#nt .vf i:nth-child(2){top:0;right:0;border-width:2px 2px 0 0}#nt .vf i:nth-child(3){bottom:0;left:0;border-width:0 0 2px 2px}#nt .vf i:nth-child(4){bottom:0;right:0;border-width:0 2px 2px 0}
#nt .wf{position:absolute;inset:0;background:#fff8ea;opacity:0}
#ntp .pl{background:#e9e2cf;padding:16px 16px 10px;width:min(86vw,340px);overflow:hidden}#ntp .pl img{display:block;width:100%;max-height:70vh;object-fit:contain;background:#15110d}#ntp .pl small{display:block;text-align:center;direction:ltr;letter-spacing:5px;font-size:10px;color:#6d5636;padding-top:8px;line-height:1.4}@media (max-height:480px){#ntp .pl{width:calc(70vh*1.25 + 32px)}}#nt.shc .tr{opacity:0!important;pointer-events:none}@keyframes ntdev{from{filter:brightness(.08) contrast(.6) sepia(1)}to{filter:none}}
#nt .br{position:absolute;right:calc(env(safe-area-inset-right) + 14px);bottom:calc(env(safe-area-inset-bottom) + 96px);width:120px;height:96px;background:none;font-size:15px!important;font-weight:700!important;color:#b9c9cf;text-shadow:0 1px 3px #000,0 0 9px #000}#nt .br u{position:absolute;left:18px;right:18px;bottom:22px;height:2px;border-radius:2px;background:rgba(185,215,226,.75);transform-origin:right}
#nt .sb{z-index:2}#nt .pf{position:absolute;left:50%;top:36%;width:min(58vw,40vh);aspect-ratio:4/5;transform:translate(-50%,-50%);background:url(textures/nt_ph.webp?v=1) 0 0/800% 100%;box-shadow:0 0 0 9px #2a1a10,0 0 0 11px #8b6a30,0 0 90px 20px #000;opacity:0;transition:opacity 2.4s,transform 9s ease-out;z-index:1}#nt .pf.on{opacity:.92;transform:translate(-50%,-50%) scale(1.22)}
body.night #joy{opacity:.38}
body.night #chat{filter:brightness(.5) sepia(.35)}
body.ntend #joy,body.ntend #nt .ntl,body.ntend #nt .tr,body.ntend #nt .act{display:none!important}
#nt .hide{display:none!important}
#ntp{position:fixed;inset:0;z-index:45;display:grid;place-items:center;background:rgba(4,3,3,.72);padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 14px);font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2d2115}
#ntp .pg{position:relative;width:min(92vw,430px);max-height:100%;overflow:auto;box-sizing:border-box;padding:24px 22px 18px;border-radius:5px;background:#d9c8a0 radial-gradient(130% 100% at 20% 10%,rgba(255,244,214,.55),transparent 55%);box-shadow:0 18px 60px #000,inset 0 0 60px rgba(96,62,20,.5);font-size:18px;line-height:1.9;-webkit-overflow-scrolling:touch}
#ntp h4{margin:0 0 8px;font-size:17px;color:#5a3716}#ntp p{margin:0 0 12px;white-space:pre-line}#ntp .mut{color:#6d5636;font-size:15px}
#ntp button{font:700 16px Cairo,system-ui,sans-serif;border:0;border-radius:12px;padding:11px 16px;background:#4a2f1a;color:#f3e6c8;margin:4px 0 0 8px}#ntp .dk{background:#191412;color:#e9dfcd;box-shadow:0 18px 60px #000}#ntp .dk h4{color:#d9b36a}#ntp .dk .mut{color:#a99c86}
#ntp .wh{display:flex;justify-content:center;gap:14px;direction:ltr;margin:8px 0 14px}#ntp .wh div{display:grid;gap:4px;text-align:center}#ntp .wh button{margin:0;padding:8px 20px;background:#3a2a1c}#ntp .wh b{display:block;box-sizing:border-box;width:auto;min-width:76px;white-space:nowrap;font-size:42px;line-height:1.2;background:#0c0907;color:#e8c988;border-radius:8px;padding:4px 16px}
#ntp .rng{width:100%}
@media (max-height:480px){#nt .tr{bottom:calc(env(safe-area-inset-bottom) + 27vh)}#nt .sb{bottom:calc(env(safe-area-inset-bottom) + 22px);left:calc(env(safe-area-inset-left) + 180px);right:calc(env(safe-area-inset-right) + 150px);font-size:17px}#nt .br{bottom:calc(env(safe-area-inset-bottom) + 30px)}}
`;

export function makeHud(N) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'nt';
  const ic = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
  el.innerHTML = `<div class="vg"></div><div class="hv"></div><div class="sb"></div>
    <button class="x">✕ اخرج</button><div class="tr"><button class="ib nb" aria-label="الدفتر">${ic('<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M9.5 8h5M9.5 11.5h5"/>')}<i class="hide"></i></button><button class="ib ch" aria-label="الشات">${ic('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.6h2"/>')}<i class="hide"></i></button><button class="ib cm hide" aria-label="الكاميرا">${ic('<path d="M3.5 8h4l1.600-2.500h5.800L16.500 8h4v11h-17z"/><circle cx="12" cy="13" r="3.400"/>')}</button><button class="ib er" aria-label="المايك">${ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/><path class="sl" d="M4 4l16 16"/>')}</button><button class="ib st" aria-label="النور">${ic('<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/>')}</button></div>
    <button class="ntl hide" aria-label="الكشاف"></button><button class="br hide">اكتم نفسك<u></u></button><button class="act"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="48"/></svg><span></span></button><div class="fd"></div>`;
  document.body.appendChild(el); const q = s => el.querySelector(s);
  const E = { vg: q('.vg'), hv: q('.hv'), tr: q('.tr'), sb: q('.sb'), x: q('.x'), nb: q('.nb'), ch: q('.ch'), st: q('.st'), er: q('.er'), cm: q('.cm'), lt: q('.ntl'), br: q('.br'), bu: q('.br u'), act: q('.act'), al: q('.act span'), ac: q('.act circle'), fd: q('.fd') };
  let sbT = 0, tgT = 0, fk = 0, fw = 0, fs = 1, held = false, hk = 0, cur = null, lbl = '', fr = 0;
  const S = {
    el, E, css: st, holdK: () => hk,
    // كلام على الشاشة. ms بيتحسب من طوله عشان يلحق يتقرا
    say(html, ms) { E.sb.innerHTML = html; E.sb.style.opacity = html ? 1 : 0; sbT = html ? performance.now() + (ms || 1700 + html.replace(/<[^>]+>/g, '').length * 72) : 0; },
    get talking() { return sbT > performance.now(); },
    // 0 باين، 1 أسود
    fade(to, sec = .6) { fw = to; fs = sec ? 1 / sec : 1e3; if (!sec) { fk = to; E.fd.style.opacity = to; } return new Promise(r => setTimeout(r, sec * 1000)); },
    get dark() { return fk; },
    target(a, label) { if (a === cur && label === lbl) return; if (a !== cur) { hk = 0; if (cur && cur.hold && held && cur.stop) cur.stop(); } if (a !== cur) { tgT = 0; E.act.classList.remove('lab'); } cur = a; lbl = label; E.act.classList.toggle('on', !!a); if (a) E.al.textContent = label; },
    // مكان الحاجة على الشاشة: النقطة بتبقى عليها هي، والكلمة بتظهر لوحدها لو اترددت
    spot(x, y) { E.act.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; },
    pocket(on) { E.tr.classList.toggle('on', !!on); },
    get cur() { return cur; }, get held() { return held && !!cur; }, press(v) { v ? dn() : up(); },
    page(html, cls = '') { S.close(); const p = document.createElement('div'); p.id = 'ntp'; p.innerHTML = `<div class="pg ${cls}">${html}</div>`; document.body.appendChild(p); S.pg = p; N.ctx.busy(true); p.addEventListener('click', e => { if (e.target === p || e.target.closest('[data-x]')) S.close(); }); return p; },
    close() { if (!S.pg) return; const f = S.pg.onclosed; S.pg.remove(); S.pg = null; N.ctx.busy(!!N.stuck); f && f(); },
    tick(dt) {
      const t = performance.now(); if (sbT && t > sbT) { sbT = 0; E.sb.style.opacity = 0; } if (cur) { tgT += dt; const w = held || tgT > (cur.lb ?? 1.6); if (w !== E.act.classList.contains('lab')) E.act.classList.toggle('lab', w); }
      if (fk !== fw) { fk += clamp(fw - fk, -dt * fs, dt * fs); E.fd.style.opacity = fk; }
      if (cur && cur.hold && held) { const k = hk; hk += dt / (cur.holdT ? cur.holdT() : cur.hold); if (cur.during) cur.during(dt, hk); if (hk >= 1 && k < 1) { if (!cur.keep) held = false; const c = cur; hk = cur.keep ? 1 : 0; c.run(); } } else if (hk) hk = Math.max(0, hk - dt * 3);
      const n = Math.round(Math.min(1, hk) * 302); if (n !== fr) { fr = n; E.ac.style.strokeDasharray = n + ' 400'; }
    },
    dispose() { S.close(); el.remove(); st.remove(); },
  };
  function dn() { if (!cur) return; held = true; if (!cur.hold) { held = false; const c = cur; c.run(); } else if (cur.start) cur.start(); }
  function up() { if (held && cur && cur.stop) cur.stop(); held = false; }
  // الصباع: دوسة على الحاجة نفسها. ولو الصباع اتحرّك يبقى بتبص حواليك مش بتمسكها
  S.finger = (el, o) => {
    let id = null, x = 0, y = 0, far = 0, on = 0; el.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; x = e.clientX; y = e.clientY; far = 0; on = 1; try { el.setPointerCapture(id); } catch { } o.down && o.down(); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; far += Math.hypot(dx, dy); x = e.clientX; y = e.clientY; if (far > 9) { N.view.drag(dx, dy); if (far > 34 && on && !(o.stay && o.stay())) { on = 0; o.drop && o.drop(); } } });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(k, e => { if (e.pointerId !== id) return; id = null; if (on) { on = 0; o.up && o.up(k === 'pointerup' && far < 16); } });
  };
  let tap = 0; S.finger(E.act, { down() { tap = 0; if (cur && !cur.hold) tap = cur; else dn(); }, up(ok) { if (tap) { if (ok && tap === cur) dn(); tap = 0; } up(); }, drop: () => { tap = 0; up(); }, stay: () => cur && cur.hold > 2.5 });
  return S;
}

/* لما تبص لتحت: الراس بتميل من الرقبة، فالعين بتطلع لقدام صدرك وتنزل شوية، والجسم بيرجع سنة. من غير كده الكاميرا كانت بتبقى جوه الهدوم وتشوفها فاضية */
export const bow = p => { const s = clamp(-p / 1.2, 0, 1), k = s * s * (3 - 2 * s); return { f: .10 + .11 * k, y: -.05 * k, b: .09 * k }; };

/* ---------- الكاميرا والنور والإيدين ---------- */
export function makeView(N) {
  const { ctx } = N, { camera, canvas, renderer, scene, sun, hemi, moon } = ctx, me = ctx.me();
  const was = { fov: camera.fov, near: camera.near, far: camera.far, exp: renderer.toneMappingExposure, p: camera.position.clone(), t: ctx.controls.target.clone(), en: ctx.controls.enabled };
  const V = { yaw: me.yaw, pitch: 0, look: V3(0, 0, 1), eye: V3(0, 1.6, 0), at: null, shake: 0, bob: 0, roll: 0, amb: 0, gamma: ctx.store.get('ntGamma', 1), lamps: 0, bolt: 0, force: null };
  ctx.controls.enabled = false; camera.near = .05; camera.far = 60;

  /* ---- لفّ بالصباع ---- */
  let pid = null, px = 0, py = 0;
  const free = () => !N.hud.pg && !V.force && !N.stuck;
  const dn = e => { if (pid !== null || !free()) return; pid = e.pointerId; px = e.clientX; py = e.clientY; try { canvas.setPointerCapture(pid); } catch { } };
  V.drag = (dx, dy) => { const k = 3.1 / Math.min(innerWidth, 560) * (innerWidth > innerHeight ? 1.15 : 1); if (free()) { V.yaw = wrap(V.yaw - dx * k); V.pitch = clamp(V.pitch - dy * k * .82, -1.2, 1.15); } };
  const mv = e => { if (e.pointerId !== pid) return; V.drag(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; };
  const up = e => { if (e.pointerId === pid) pid = null; };
  canvas.addEventListener('pointerdown', dn); canvas.addEventListener('pointermove', mv); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(k, up);

  /* ---- النور ---- */
  const fl = ctx.lights.spot(new N.VLight('#ffe9c4', 0, 13, .56, .95, 1.15)); scene.add(fl, fl.target);
  const mkP = (c, d) => { const p = ctx.lights.point(new N.VLight(c, 0, d)); scene.add(p); return p; };
  const cand = [mkP('#ff9d45', 5.2), mkP('#ff9d45', 5.2)], bounce = mkP('#ffe2bd', 3.4), aux = mkP('#ff9d45', 4.6), flash = N.flash;
  const free1 = o => { o.parent && o.parent.remove(o); o.intensity = 0; };

  /* ---- الكشاف والشمعدان ---- */
  const std = (c, o) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o }); N.map.own.push(m); return m; };
  const torch = new THREE.Group(); {
    const b = std('#1d1f22', { metalness: .6, roughness: .38 }), r = std('#7f8388', { metalness: .85, roughness: .3 }), add = (a, c, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, c, h, 18), m); o.position.y = y; torch.add(o); };
    add(.017, .017, .13, b, -.02); for (let i = 0; i < 5; i++) add(.0182, .0182, .006, r, -.07 + i * .022); add(.03, .018, .045, b, .066); add(.031, .031, .012, r, .094); add(.018, .018, .008, r, -.088);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.027, 20), new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false })); lens.rotation.x = -PI / 2; lens.position.y = .1012; torch.add(lens); torch.userData.lens = lens;
    torch.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  }
  const flameM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Color('#ff8a2a') }, k: { value: 1 } }, vertexShader: 'varying vec2 u; uniform float t; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); p.xy+=vec2(position.x+sin(t*7.+uv.y*3.)*.004*uv.y,position.y)*s; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float k; void main(){ vec2 p=vec2((u.x-.5)*2.,u.y); float w=.62*pow(max(0.,1.-p.y),.55)*smoothstep(-.02,.22,p.y)+.02; float a=smoothstep(w,w*.25,abs(p.x)); vec3 q=mix(c,vec3(1.,.93,.72),smoothstep(.9,.1,abs(p.x)/w)*smoothstep(.95,.25,p.y)); q=mix(vec3(.12,.2,.7),q,smoothstep(.02,.24,p.y)); gl_FragColor=vec4(q*1.3,a*.95*k); }' });
  N.map.own.push(flameM);
  const candle = blue => {
    const g = new THREE.Group(), br = std('#8f6f35', { metalness: .75, roughness: .4 }), wx = std('#e6dcc0', { emissive: '#5a3210', emissiveIntensity: .5 });
    const add = (a, c, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, c, h, 18), m); o.position.y = y; g.add(o); return o; };
    add(.055, .04, .012, br, 0); add(.057, .057, .005, br, .007); add(.02, .022, .022, br, .02); add(.0125, .0135, .11, wx, .082); add(.0012, .0012, .012, std('#1a1310'), .142);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.036, .062), blue ? flameM.clone() : flameM); if (blue) { f.material.uniforms.c.value.set('#2a6bff'); N.map.own.push(f.material); } f.position.y = .172; f.frustumCulled = false; g.add(f); g.userData.f = f; g.userData.top = .175;
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); return g;
  };
  const lampsC = [candle(), candle()]; lampsC.forEach(c => { c.visible = false; N.map.grp.add(c); }); torch.visible = false; N.map.grp.add(torch);

  /* ---- راسك مش بتبان لعينك، بس ضلها وصورتها في المراية موجودين ---- */
  const heads = [];
  function ownHead() { if (heads.m === me.model || !me.model) return; showHead(true); heads.length = 0; heads.m = me.model; me.model.traverse(o => { if (o.isMesh && o.material && /_(head|opacity)$/.test(o.material.name || '')) { const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; m.customProgramCacheKey = m0.customProgramCacheKey; o.material = m; heads.push([o, m0, m]); } }); showHead(false); }
  let hOn = false, back = 0; const setBack = b => { if (b === back) return; back = b; if (me.model) me.model.position.z = (me.model.userData._z0 ?? (me.model.userData._z0 = me.model.position.z)) - b / (me.root.scale.z || 1); };
  function showHead(on) { heads.forEach(([, , m]) => { m.colorWrite = on; m.depthWrite = on; }); }
  // مراية الحوض بتاعة البيت بتقف وإحنا بره «البيت»، فبنحط واحدة زيها مكانها الليلة دي
  const sk = N.map.I.bsink, mir0 = sk && (() => { let r = null; sk.obj.traverse(o => { if (o.userData.mirror) r = o; }); return r; })(), mir = sk && ctx.makeMirror ? ctx.makeMirror(.56, .76, { res: ctx.slow() ? 256 : 512, every: ctx.slow() ? 2 : 1, active: () => Math.hypot(me.pos.x - sk.x, me.pos.z - sk.z) < 3.4 }) : null, mirF = mir && mir.onBeforeRender;
  if (mir) { mir.material.fragmentShader = mir.material.fragmentShader.replace('vec3(.80, .85, .88)', 'vec3(.03, .035, .04)'); const p = N.map.local(sk, 0, -.2625); mir.position.set(p[0], 1.6, p[1]); mir.rotation.y = sk.ry; N.map.grp.add(mir); if (mir0) mir0.visible = false; }
  if (mir) mir.onBeforeRender = function (...a) { if (Math.hypot(me.pos.x - N.map.I.bsink.x, me.pos.z - N.map.I.bsink.z) > 3.4) return; showHead(true); N.inMirror = true; const c = this.userData.mirror.cam; c.layers.enable(5); try { mirF.apply(this, a); } finally { N.inMirror = false; showHead(hOn); } };

  /* ---- الإيد ---- */
  const _f = V3(), _r = V3(), _p = V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _up = V3(0, 1, 0), _w = V3(), pole = V3();
  const dirOf = (yaw, pitch, o) => o.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const headOf = c => c.head || (c.model && c.model.getObjectByName('Bip01_Head'));
  function turnBone(b, axis, ang) { if (!b || !ang) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_q2); _q.setFromAxisAngle(axis, ang).premultiply(_q2.clone().invert()).multiply(_q2); b.quaternion.premultiply(_q); b.updateMatrixWorld(true); }
  const eyeH = c => c.g === 'f' ? 1.62 : 1.7;
  // side: الإيد. بترجع مكان الكف
  function holdArm(c, yaw, pitch, side, kind, out) {
    if (!c.model || !c.grab) return false; c.root.updateMatrixWorld(true);
    const s = side === 'R' ? 1 : -1; dirOf(yaw, 0, _f); _r.set(-_f.z, 0, _f.x);   // يمين الشخصية
    const y = c.root.position.y + eyeH(c) - (kind === 't' ? .30 : .29) + Math.sin(pitch) * .2, fw = (kind === 't' ? .44 : .5) * (c === me ? 1 : .92);
    _p.copy(c.root.position).setY(y).addScaledVector(_f, fw).addScaledVector(_r, s * (kind === 't' ? .17 : .14));
    if (c.nud) { _p.x += c.nud.x; _p.z += c.nud.z; }
    pole.copy(_r).multiplyScalar(s * .5).add(V3(0, -1, 0));
    const fing = kind === 't' ? _r.clone().multiplyScalar(-s * .92).addScaledVector(_f, .3) : _f.clone().addScaledVector(_r, -s * .5), palm = V3(0, 1, 0).addScaledVector(_r, -s * .12);
    c.grab(side, _p, fing, palm, pole, kind === 't' ? .92 : .38); return c.palm(side, out, null);
  }

  /* ---- نبضة الكشاف: بيرعش وهي قريبة (بالراحة ومش أسرع من 3 مرات في الثانية) ---- */
  let flT = 0, flK = 1, flW = 1, sway = V3(0, 0, 1);
  function flicker(dt, near) { flT -= dt; if (flT <= 0) { if (near > .05) { flW = Math.random() < .35 + near * .3 ? .12 + Math.random() * .4 : .75 + Math.random() * .25; flT = .2 + Math.random() * .3; } else { flW = 1; flT = .3; } } flK += (flW - flK) * Math.min(1, dt * 11); return flK; }

  const palmP = V3(), tip = V3(), tgt = V3();
  let bT = 0, bD = 3, fkI = 1, stepP = 0;
  V.cam = dt => {
    ownHead(); const p = me.root.position, hide = N.hide, cap = N.cap;
    if (V.force) { const o = V.force, d = wrap(o.yaw - V.yaw), k = Math.min(1, dt * (o.k || 9)); V.yaw = wrap(V.yaw + d * k); V.pitch += (o.pitch - V.pitch) * k; }
    dirOf(V.yaw, V.pitch, V.look);
    const mvg = me.mode === 'walk' ? Math.min(1, (N.spd || 0) / 2) : 0; stepP += dt * (4.6 + 3 * mvg); V.bob += (mvg - V.bob) * Math.min(1, dt * 7);
    if (hOn !== !!(V.at && V.at.cam)) { hOn = !hOn; showHead(hOn); }   // كاميرا النهاية بتشوفك من بره: راسك تبان
    const E = V.eye, h = V.at ? V.at.y : eyeH(me);
    if (V.at) { setBack(0); E.lerp(_w.set(V.at.x, V.at.y, V.at.z), V.at.snap ? 1 : Math.min(1, dt * 7)); V.at.snap = 0; }
    else { const w = bow(V.pitch); setBack(w.b); _w.set(p.x + me.nud.x + Math.sin(V.yaw) * w.f, p.y + h + w.y + Math.sin(stepP * 2) * .018 * V.bob, p.z + me.nud.z + Math.cos(V.yaw) * w.f); if (V.settle > 0) { V.settle -= dt; E.lerp(_w, Math.min(1, dt * 8)); } else E.copy(_w); }
    camera.position.copy(E); if (V.shake > 0) { V.shake = Math.max(0, V.shake - dt * 1.4); const a = V.shake * .03; camera.position.x += Math.sin(N.t * 31) * a; camera.position.y += Math.sin(N.t * 37) * a; }
    camera.up.set(0, 1, 0); camera.lookAt(_w.copy(camera.position).add(V.look)); if (V.bob > .01) camera.rotateZ(Math.sin(stepP) * .006 * V.bob);
    const fov = innerWidth > innerHeight ? 64 : 80; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    hands(dt); lights(dt);
  };
  function hands(dt) {
    const F = N.S.fl, mate = N.mate(), pl = [[me, V.yaw, V.pitch, N.uid, !!(N.hide || N.cap)]]; if (mate) pl.push([mate.char, mate.nt.yw ?? mate.char.yaw, mate.nt.pt || 0, mate.uid, !!(mate.nt.hd || (N.S.cap && N.S.cap[mate.uid]))]);
    torch.visible = false; lampsC[0].visible = lampsC[1].visible = false; V.tip = null; let ci = 0;
    for (const [c, yw, pt, u, hid] of pl) {
      if (!c.root.visible || !c.model) continue;
      if (c !== me) { dirOf(yw, 0, _f); _r.set(-_f.z, 0, _f.x); const dy = clamp(wrap(yw - c.yaw), -.9, .9); turnBone(headOf(c), _up, dy); turnBone(headOf(c), _r, clamp(pt, -.6, .6) * .7); }
      if (hid && c !== me) continue;
      if (F && F.by === u) {
        const wall = c === me ? 1 : 1; dirOf(yw, pt, tip);
        if (!hid && holdArm(c, yw, pt, 'R', 't', palmP)) { torch.position.copy(palmP).addScaledVector(tip, .02); } else torch.position.copy(c === me ? V.eye : c.root.position).add(V3(0, c === me ? -.18 : 1.3, 0));
        torch.quaternion.setFromUnitVectors(_up, tip); torch.visible = !hid; sway.lerp(tip, Math.min(1, dt * (c === me ? 13 : 9))).normalize();
        V.tip = _w.copy(torch.position).addScaledVector(tip, .11).clone(); V.dir = sway.clone(); V.mine = c === me;
      } else if (N.hasCandle(u)) {
        const g = lampsC[ci]; if (!hid && holdArm(c, yw, pt * .5, 'L', 'c', palmP)) { g.position.copy(palmP).y += .015; g.visible = true; g.userData.on = N.candleLit(u); g.userData.f.visible = g.userData.on; g.userData.c = c; ci++; }
      }
    }
    if (F && !F.by && F.x != null) { torch.visible = true; torch.position.set(F.x, F.y + .032, F.z); tip.set(F.dx, F.dy || 0, F.dz).normalize(); torch.quaternion.setFromUnitVectors(_up, tip); V.tip = torch.position.clone().addScaledVector(tip, .11); V.dir = tip.clone(); V.mine = 0; }
    for (; ci < 2; ci++) lampsC[ci].userData.on = false;
  }
  function lights(dt) {
    const F = N.S.fl, on = F && F.on && N.batt() > 0 && !N.fdead && V.tip, near = N.nearK || 0, k = on ? flicker(dt, near) * (N.batt() < .4 ? .42 + N.batt() * 1.45 : 1) : 0; if (on) { const b = Math.min(1, N.batt() / .4); fl.color.setRGB(1, .8 + .114 * b, .5 + .27 * b, THREE.SRGBColorSpace); }
    V.fk = k; fkI += (clamp(.2 + bD * .27, .27, 1) - fkI) * Math.min(1, dt * 8); fl.intensity = 60 * k * fkI; torch.userData.lens.material.color.setScalar(on ? .35 + k * 1.9 : .02);
    if (V.tip) { fl.position.copy(V.tip); { const d = clamp(V.far || 3, .5, 4); tgt.copy(V.mine ? V.eye : V.tip).addScaledVector(V.dir, d); tgt.sub(V.tip).normalize().multiplyScalar(4).add(V.tip); } fl.target.position.copy(tgt); fl.target.updateMatrixWorld(); if (on) flash.set(V.tip, tgt, fl.angle); }
    V.lit = k > .02;
    // نور الكشاف بيرتد من اللي قدامه
    if ((bT -= dt) <= 0 && V.lit) { bT = .1; bD = 6; const Lw = N.lady && N.lady.C.root.visible ? N.lady.C.root.position : null; for (let d = .3; d < 6; d += .22) { const x = V.tip.x + V.dir.x * d, y = V.tip.y + V.dir.y * d, z = V.tip.z + V.dir.z * d; if (y < .1 || y > 2.5 || (!N.map.grid.freeAt(x, z) && (y < 1 || Math.abs(x) > 7.7 || Math.abs(z) > 5.7 || !N.map.clear(V.tip.x, V.tip.z, x, z))) || (Lw && y < 1.95 && Math.hypot(x - Lw.x, z - Lw.z) < .34)) { bD = d; break; } } V.far = bD; }
    if (V.lit) { const d = Math.max(.25, bD - .45); _w.copy(V.tip).addScaledVector(V.dir, d); bounce.position.lerp(_w, Math.min(1, dt * 14)); bounce.intensity = 1.5 * k / (.6 + bD * .55); } else bounce.intensity = 0;
    flameM.uniforms.t.value = N.t; const fk = .86 + Math.sin(N.t * 9.1) * .05 + Math.sin(N.t * 14.7 + 2) * .05;
    lampsC.forEach((g, i) => { const l = cand[i], c = g.userData.c; if (!g.visible || !g.userData.on) { l.intensity = 0; return; } const seen = c === me || N.map.clear(me.pos.x, me.pos.z, c.pos.x, c.pos.z) ? 1 : .12; l.k = (l.k || 0) + (seen - (l.k || 0)) * Math.min(1, dt * 6); const cy = c.yaw; l.position.copy(g.position); l.position.x += Math.sin(cy) * .1; l.position.z += Math.cos(cy) * .1; l.position.y += .36; l.intensity = 2.7 * fk * l.k * (1 - near * .35 * (Math.sin(N.t * 5) * .5 + .5)); });
    // نور البيت قبل ما يقطع: لمبة الأوضة اللي إنت فيها واللي جنبها
    if (V.lamps > .01) { const LP = { liv: [-4, 3], kit: [4, 3], bed: [-4.5, -3], bath: [1, -3], out: [4, 3] }, r = N.map.room(me.pos.x, me.pos.z), a = LP[r] || LP.liv, b = r === 'liv' ? (me.pos.z < 2.4 ? LP.bed : LP.kit) : LP.liv; [a, b].forEach((q, i) => { cand[i].position.set(q[0], 2.05, q[1]); cand[i].intensity = V.lamps * V.lamps * 15; cand[i].distance = 9; cand[i].color.set('#ffc98a'); }); } else if (cand[0].distance > 6) cand.forEach(l => { l.distance = 5.2; l.color.set('#ff9d45'); });
    const A = N.faceLight || N.ghLight || N.leadLight || N.auxLight; if (A) { aux.position.set(A.x, A.y, A.z); aux.intensity = A.i * (A.st ? 1 : fk) * (A.room && !N.map.clear(me.pos.x, me.pos.z, A.x, A.z) ? .1 : 1); aux.distance = A.d || 4.6; aux.color.set(A.c || '#ff9d45'); } else aux.intensity = 0;
    V.sky();
  }
  // نور الضلمة نفسها. lamps: نور البيت (قبل ما يقطع)، bolt: برق
  V.sky = () => {
    const g = V.gamma; sun.intensity = 0; moon.intensity = V.bolt * 1.1; hemi.intensity = .055 * g + V.lamps * .75 + V.bolt * .3 + V.amb; hemi.color.set(V.lamps > .1 ? '#ffd9a8' : '#7f93b8'); hemi.groundColor.set(V.lamps > .1 ? '#6b4c30' : '#141820');
    scene.environmentIntensity = .012 + V.lamps * .14; if (ctx.setShine) ctx.setShine(.05 + V.lamps * .3); renderer.toneMappingExposure = was.exp * (.95 + .35 * (g - 1)); const b = scene.background; if (b && b.isColor) b.set('#05070c'); scene.fog.color.set('#05070c');
  };
  V.setGamma = g => { V.gamma = g; ctx.store.set('ntGamma', g); };
  V.turn = (x, y, z, k = 9) => { const dx = x - V.eye.x, dy = y - V.eye.y, dz = z - V.eye.z; V.force = { yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), k }; };
  V.release = () => { V.force = null; };
  // قد إيه الحاجة دي قدام عيني (زاوية) وباينة
  V.beam = p => { if (!V.tip) return 9; _w.set(p.x - V.tip.x, 1.5 - V.tip.y, p.z - V.tip.z).normalize(); return Math.acos(clamp(_w.dot(V.dir), -1, 1)); };
  V.angTo = (x, y, z) => { _w.set(x - V.eye.x, y - V.eye.y, z - V.eye.z); const L = _w.length() || 1; return Math.acos(clamp(_w.dot(V.look) / L, -1, 1)); };
  V.project = (x, y, z) => { _w.set(x, y, z).project(camera); return { x: (_w.x * .5 + .5) * innerWidth, y: (-_w.y * .5 + .5) * (window.__vh || innerHeight), ok: _w.z < 1 }; };
  V.candle = candle; V.flameM = flameM; V.torch = torch; V.headOf = headOf; V.turnBone = turnBone; V.showHead = on => showHead(on || hOn);
  // فلاش الكاميرا القديمة: نفس نور الكشاف بيتنقل للحظة اللقطة بس
  let fW = null; V.flashFrom = (c, k = 70) => {
    const q = ctx.scene.children.find(o => o.isSpotLight), sh = ctx.sun; if (!q) return; if (c) { fW = [q.position.clone(), q.target.position.clone(), q.color.clone(), q.intensity, q.distance, q.angle, q.penumbra, q.decay, sh.position.clone(), sh.target.position.clone()]; const d = V3(); c.getWorldDirection(d); q.position.copy(c.position).addScaledVector(d, .34).y += .08; q.target.position.copy(c.position).addScaledVector(d, 4); q.target.updateMatrixWorld(); q.updateMatrixWorld(); q.color.set('#ffffff'); q.intensity = k; q.distance = 13; q.angle = .95; q.penumbra = .75; q.decay = 1.15; flash.set(q.position, q.target.position, q.angle); sh.target.updateMatrixWorld(); sh.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
    else if (fW) { q.position.copy(fW[0]); q.target.position.copy(fW[1]); q.color.copy(fW[2]); [q.intensity, q.distance, q.angle, q.penumbra, q.decay] = fW.slice(3, 8); sh.position.copy(fW[8]); sh.target.position.copy(fW[9]); q.target.updateMatrixWorld(); q.updateMatrixWorld(); sh.target.updateMatrixWorld(); sh.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; fW = null; }
  };
  V.dispose = () => {
    canvas.removeEventListener('pointerdown', dn); canvas.removeEventListener('pointermove', mv); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.removeEventListener(k, up);
    [fl, fl.target, bounce, aux, ...cand].forEach(free1); ctx.lights.drop && ctx.lights.drop([fl, bounce, aux, ...cand]); flash.off(); if (mir) { if (mir0) mir0.visible = true; mir.userData.mirror.rt.dispose(); } setBack(0); showHead(true); heads.forEach(([o, m0, m]) => { o.material = m0; m.dispose(); });
    camera.near = was.near; camera.far = was.far; camera.fov = was.fov; camera.position.copy(was.p); ctx.controls.target.copy(was.t); camera.updateProjectionMatrix(); ctx.controls.enabled = was.en; renderer.toneMappingExposure = was.exp;
  };
  return V;
}
