// 🚶 زائر بيشتغل في البيت (نسخة 156): الدكتور والسباك بنفس الطريقة. بييجي ماشي من الشارع، يدخل من باب البيت، يعمل شغله ويمشي.
// جهاز واحد بس (أول واحد فيكم في البيت) هو اللي بيحرّكه وبيكتب خطوته في daily/ai/<مين>، والتاني بيمشّيه نفس المشوار.
// لو اللي بيحرّكه قفل اللعبة في النص، التاني بيكمّل من نفس الخطوة.
import * as THREE from 'three';
const STREET = [-2.2, 17.2], PORCH = [-3.95, 7.7], INSIDE = [-4, 5.1];
const wait = ms => new Promise(r => setTimeout(r, ms));

export function initVisitor(ctx, V) {
  const { net, scene, world, sfx } = ctx;
  const path = 'daily/ai/' + V.key;
  const uid = () => net.uid || 'me', now = () => net.now();
  let S = null, char = null, seen = -1, saidN = null, seq = 0, tok = 0, running = false;
  net.on(path, v => { S = v || null; });
  const online = () => [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
  const isHost = () => ctx.place() === 'home' && ctx.inGame() && online()[0] === uid();

  function ensure() {
    if (char) return char;
    char = new ctx.Character({ g: V.g || 'm', look: V.look, name: V.name });
    char.root.userData.pick = V.key;
    char.onModel = () => char.root.traverse(o => { if (o.isMesh) { o.userData.item = V.key; if (!world.pickables.includes(o)) world.pickables.push(o); } });
    char.place(STREET[0], STREET[1], Math.PI); char.root.visible = false; scene.add(char.root);
    char.tag = ctx.makeTag(V.name);
    world.items[V.key] = { id: V.key, dyn: true, name: V.name, actions: [], spots: [], x: 0, z: 0, ry: 0 };
    return char;
  }
  const c = () => ensure();
  async function step(s) {
    seq = Math.max(seq, S?.n || 0) + 1;
    const rec = { vis: 1, x: +c().pos.x.toFixed(2), z: +c().pos.z.toFixed(2), ry: +c().yaw.toFixed(2), tool: S?.tool || null, act: null, ...s, n: seq, t: now(), by: uid() };
    for (const k in rec) if (rec[k] === undefined) delete rec[k];
    S = rec; await net.set(path, rec); apply();
  }
  const api = {
    char: c, step, wait: async ms => { const t = tok; await wait(ms); if (t !== tok) throw 'stop'; },
    async go(x, z) {
      const t = tok, ch = c(), g = ctx.grid(), to = g.freeAt(x, z) ? [x, z] : g.nearestFree(x, z, 1.4); if (!to) return false;
      if (Math.hypot(ch.pos.x - to[0], ch.pos.z - to[1]) < .15) return true;
      const p = g.find(ch.pos.x, ch.pos.z, to[0], to[1]); if (!p) return false;
      let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      await step({ path: p.map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]) });
      const t0 = performance.now(), lim = Math.max(20000, len / 1.9 * 3500);
      while (c().mode === 'walk' && performance.now() - t0 < lim) { await wait(180); if (t !== tok) throw 'stop'; }
      return true;
    },
    face(x, z) { const ch = c(); ch.face(x, z); return Math.atan2(x - ch.pos.x, z - ch.pos.z); },
    async do(act, sec, extra = {}) { await step({ act, ...extra }); await api.wait(sec * 1000); },
    async say(text, ms = 2600) { await step({ act: S?.act || null, say: text, sn: Math.random().toString(36).slice(2, 7), ...(S?.obj ? { obj: S.obj, sp: S.sp } : {}) }); await api.wait(ms); },
    async enter() {
      if (S && S.vis === 1 && ctx.inside(S.x, S.z)) return;
      c().place(STREET[0], STREET[1], Math.PI); await step({ tool: V.tool || null });
      await api.go(PORCH[0], PORCH[1]); c().face(-4, 6); sfx('doorbell', { at: { x: -4, z: 6 } }); await api.wait(1300);
      ctx.frontOpen(9000); await api.go(INSIDE[0], INSIDE[1]);
    },
    async leave() {
      ctx.frontOpen(16000); await api.go(INSIDE[0], INSIDE[1]); ctx.frontOpen(9000); await api.go(PORCH[0], PORCH[1]); await api.go(STREET[0], STREET[1]);
      await step({ vis: 0 });
    },
  };
  async function run(script) {
    if (running) return; running = true; const t = ++tok;
    try { await script(api); } catch (e) { if (e !== 'stop') console.warn('visitor ' + V.key, e); }
    if (t === tok) running = false;
  }
  const present = () => !!(char && char.root.visible);

  function apply() {
    if (!S || S.n === seen) return;
    const ch = ensure(), first = seen === -1; seen = S.n;
    ch.root.visible = S.vis === 1 && ctx.place() === 'home';
    if (S.vis !== 1) { ch.path = []; ch.clearPose(); ch.mode = 'idle'; return; }
    if (S.path && S.path.length > 1 && !(first && now() - S.t > 30000)) {
      const a = S.path[0]; if (Math.hypot(ch.pos.x - a[0], ch.pos.z - a[1]) > 1.2) ch.place(a[0], a[1]);
      ch.clearPose(); ch.walk(S.path);
    } else {
      const e = S.path && S.path.length ? S.path[S.path.length - 1] : [S.x, S.z];
      ch.path = []; if (ch.pose && !S.obj) ch.clearPose();
      if (Math.hypot(ch.pos.x - e[0], ch.pos.z - e[1]) > .3) ch.place(e[0], e[1], S.ry ?? ch.yaw);
      if (S.ry !== undefined) ch.targetYaw = S.ry;
      const a = S.act && V.modes && V.modes[S.act] !== undefined ? V.modes[S.act] : S.act;
      if (a) ch.act(a); else ch.mode = 'idle';
    }
    if (S.say && S.sn !== saidN) { saidN = S.sn; if (!first || now() - S.t < 6000) ctx.bubble(ch, S.say); }
    V.onStep && V.onStep(S, ch, first);
  }
  function update(dt, t) {
    apply();
    if (!char) return;
    if (ctx.place() !== 'home') { char.root.visible = false; if (char.tag) char.tag.el.classList.add('hide'); V.draw && V.draw(char, null, dt, t); return; }
    char.root.visible = !!(S && S.vis === 1);
    char.speed = V.speed || 1.9;
    char.update(dt);
    const it = world.items[V.key]; if (it) { it.x = char.pos.x; it.z = char.pos.z; }
    try { V.draw && V.draw(char, char.root.visible && char.model ? S : null, dt, t); } catch (e) { if (!V._w) { V._w = 1; console.warn('visitor draw', e); } }
    const el = char.tag.el, on = char.root.visible; el.classList.toggle('hide', !on);
    if (on) { const sc = ctx.screenOf(char); el.style.display = sc.vis ? '' : 'none'; if (sc.vis) el.style.transform = `translate3d(${Math.round(sc.x)}px, ${Math.round(sc.y)}px, 0) translate(-50%,-100%)`; }
  }
  return { run, api, update, present, isHost, char: () => char, state: () => S, running: () => running, stop: () => { tok++; running = false; }, walkers: () => (present() ? [char] : []) };
}

// حاجة في الإيد: بتتحط جوه الكف ونازلة منه
const _a = new THREE.Vector3();
export function inHand(ch, obj, side = 'R', dy = 0, yaw = 0, grip = .9) {
  if (!ch.model || !ch.palm || !ch.palm(side, _a)) { obj.visible = false; return false; }
  ch.grip && ch.grip(side, grip); obj.visible = true; obj.position.copy(_a); obj.position.y += dy; obj.rotation.set(0, ch.yaw + yaw, 0); return true;
}
