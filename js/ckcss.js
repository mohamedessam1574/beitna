// شاشة الشغل القريبة (تقطيع الخضار وشغل البيت): بتتعمل مرة واحدة
let on = 0;
export function ckCss() {
  if (on) return; on = 1; const s = document.createElement('style');
  s.textContent = `body.cutting>:not(canvas):not(.ck):not(#toast):not(.trfade):not(#tvbox):not(#loading):not(.netbar):not(.linkwait):not(#fpsN):not(script):not(style){visibility:hidden!important}body.cutting>:not(canvas):not(.ck):not(#toast):not(.trfade):not(#tvbox):not(#loading):not(.netbar):not(.linkwait):not(#fpsN):not(script):not(style) *{visibility:hidden!important}
.ck{position:fixed;inset:0;z-index:70;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font-family:Cairo,system-ui,sans-serif;overflow:hidden;direction:rtl}
.ck-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 10px) calc(env(safe-area-inset-right) + 14px) 14px calc(env(safe-area-inset-left) + 14px);color:#fff;background:linear-gradient(rgba(16,20,28,.72),rgba(16,20,28,0));font-size:18px;text-shadow:0 1px 4px rgba(0,0,0,.5)}
.ck-bar{flex:1;height:8px;border-radius:9px;background:rgba(255,255,255,.28);overflow:hidden}.ck-bar i{display:block;height:100%;border-radius:9px;background:#f2c14e;transform:scaleX(0);transform-origin:100% 50%;transition:transform .2s}
.ck-x{border:0;background:rgba(16,20,28,.55);color:#fff;border-radius:50%;width:44px;height:44px;font-size:17px}
.ck-hint{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 22px);text-align:center;color:#fff;font-weight:800;font-size:16px;padding:0 18px;text-shadow:0 1px 6px rgba(0,0,0,.85);pointer-events:none}
.ck-say{position:absolute;left:0;right:0;top:24%;text-align:center;color:#fff;font-weight:900;font-size:26px;text-shadow:0 2px 12px rgba(0,0,0,.8);opacity:0;pointer-events:none}.ck-say.on{animation:ckSay .9s ease-out}@keyframes ckSay{0%{opacity:0;transform:scale(.8)}15%{opacity:1;transform:scale(1.06)}70%{opacity:1}100%{opacity:0}}
.ck-line{position:absolute;left:0;top:0;height:0;border-top:3px dashed #fff;filter:drop-shadow(0 0 3px rgba(0,0,0,.7));transform-origin:0 0;opacity:0;pointer-events:none}
.ck-tear{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse 60% 26% at 22% 101%,rgba(214,232,244,.85),rgba(214,232,244,0)),radial-gradient(ellipse 60% 26% at 78% 101%,rgba(214,232,244,.85),rgba(214,232,244,0)),radial-gradient(ellipse at 50% 45%,rgba(222,236,246,0) 30%,rgba(222,236,246,.5) 100%)}
.ck-end{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 18px);max-width:420px;margin:0 auto;background:var(--card,#fffaf3);color:var(--ink,#2b2320);border-radius:22px;padding:16px 18px;display:grid;justify-items:center;gap:6px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.4)}.ck-end p{margin:0;font-weight:900;font-size:20px}.ck-end small{color:var(--muted,#7a6d62);font-size:14px;font-weight:700}.ck-end .mg-stars{font-size:40px;line-height:1.15}.ck-end .btn{width:100%;margin-top:6px;min-height:46px}
@media (orientation:landscape) and (max-height:520px){.ck-hint{bottom:calc(env(safe-area-inset-bottom) + 10px);font-size:14px}.ck-end{padding:10px 16px;gap:2px;bottom:calc(env(safe-area-inset-bottom) + 8px)}.ck-end .mg-stars{font-size:30px}.ck-top{padding-bottom:8px}}`;
  document.head.appendChild(s);
}
