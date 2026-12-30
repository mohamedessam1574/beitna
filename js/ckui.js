// شاشة لعب قريبة: شريط فوق، كلمة بتطلع، سطر مساعدة، وصباع واحد. والكاميرا بتقرّب وترجع بالراحة (نسخة 227)
import * as THREE from 'three';
import { ckCss } from './ckcss.js?v=252';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S1 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function ckUI({ title, onX, down, move, up }) {
  ckCss(); const el = document.createElement('div'); el.className = 'ck'; el.innerHTML = '<div class="ck-top"><b></b><span class="ck-bar"><i></i></span><button class="ck-x" aria-label="اقفل">✕</button></div><div class="ck-say"></div><div class="ck-hint"></div>'; el.querySelector('b').textContent = title; document.body.appendChild(el); document.body.classList.add('cutting'); let id = null; const q = s => el.querySelector(s);
  el.onpointerdown = e => { if (id !== null || e.target.closest('button,.ck-end')) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { } id = e.pointerId; down && down(e.clientX, e.clientY); };
  el.onpointermove = e => { if (e.pointerId === id && move) move(e.clientX, e.clientY); }; el.onpointerup = el.onpointercancel = e => { if (e.pointerId !== id) return; id = null; up && up(e.clientX, e.clientY, e.type === 'pointercancel'); }; q('.ck-x').onclick = onX;
  return { el, bar(v) { const e = q('.ck-bar i'), n = Math.round(Math.max(0, Math.min(1, v)) * 100); if (e._v !== n) { e._v = n; e.style.transform = `scaleX(${n / 100})`; } }, hint(t) { const e = q('.ck-hint'); if (e._v !== t) { e._v = t; e.textContent = t; } }, say(t) { const e = q('.ck-say'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
    end(html, on) { this.hint(''); const d = document.createElement('div'); d.className = 'ck-end'; d.innerHTML = html; el.appendChild(d); d.onclick = e => { const b = e.target.closest('[data-b]'); if (b) { d.remove(); on(b.dataset.b); } }; }, close() { el.remove(); document.body.classList.remove('cutting'); } };
}
export function ckCam(fovP = 58, fovL = 45) {
  let cam = null, w0 = 0, ck = 0; const p = V(), t = V(), M = new THREE.Matrix4(), UP = V(0, 1, 0);
  return (main, dt, on, get, sp = 3.4) => {
    w0 = Math.max(0, Math.min(1, w0 + (on ? dt / .9 : -dt / .7))); if (w0 <= 0) { ck = 0; return null; } cam ||= new THREE.PerspectiveCamera(44, 1, .05, 400); const land = main.aspect > 1; if (on) { const [P, T] = get(land), k = ck ? 1 - Math.exp(-dt * sp) : 1; p.lerp(P, k); t.lerp(T, k); ck = 1; }
    const w = S1(w0); cam.aspect = main.aspect; cam.near = .05; cam.far = main.far; cam.fov = main.fov + ((land ? fovL : fovP) - main.fov) * w; cam.position.copy(main.position).lerp(p, w); cam.updateProjectionMatrix(); M.lookAt(cam.position, V(0, 0, -main.position.distanceTo(t)).applyQuaternion(main.quaternion).add(main.position).lerp(t, Math.min(1, w * 2)), UP); cam.quaternion.setFromRotationMatrix(M); cam.updateMatrixWorld(true); cam.inside = w > .6; return cam;
  };
}
