// 📜 سياسة اللعبة (طلب محمد: «عاوز اضيف سياسه اللعبه تكون باسمي ورابط الانستا بتاعي بس شكلها منظم وحلو»)
// بتتفتح من أول شاشة ومن ✨ ← الإعدادات. الكلام هنا لازم يفضل زي اللي اللعبة بتعمله فعلًا:
// لو زوّدت حاجة بتتحفظ على السيرفر، أو زرار بيمسح، أو خدمة من برّه، عدّل الكارت بتاعها وتاريخ DATE.
import { aiLive } from './config.js?v=244';
const NAME = 'محمد عصام', IG = 'xo_mohamed_essam', DATE = 'ديسمبر 2026';

const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  save: svg('<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>'),
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>'),
  bin: svg('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.2 10.8v5.4M13.8 10.8v5.4"/>'),
  key: svg('<circle cx="8" cy="15.5" r="4.2"/><path d="M11.2 12.6 20 4M16.2 7.7l2.8 2.8"/>'),
  lock: svg('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>'),
  pic: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m4 17.5 5-4 3.5 2.8 3.5-3.3 4.5 4.2"/>'),
  home: svg('<path d="M3.5 11.5 12 4.5l8.5 7M6 10v9.5h12V10"/><path d="M10 19.5V14h4v5.5"/>'),
  talk: svg('<path d="M4 5.5h16v10.500H11l-4.500 3.500v-3.500H4z"/><path d="M8.500 9.500h7M8.500 12.500h4"/>'),
  many: svg('<circle cx="8.5" cy="9" r="3.2"/><circle cx="16.5" cy="10" r="2.5"/><path d="M2.8 19c.4-3.4 2.7-5.2 5.7-5.2s5.3 1.8 5.7 5.2M16 14.6c2.8-.2 4.8 1.4 5.2 4.4"/>'),
  cam: svg('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>'),
};
const SECS = [
  ['الخصوصية', 'a', [
    ['save', 'اللعبة بتحفظ إيه', 'اسمكم وشكلكم، وآخر مرة فتحت فيها، والبيت وفلوسه، والشات والرسايل الصوتية والجوابات والصور. كله على سيرفر من جوجل، ومن غير إيميل ولا مكانكم.'],
    ['eye', 'مين يشوفها', `أي حد معاه كود البيت يقدر يدخل ويشوف اللي فيه. و${NAME}، صاحب اللعبة، يقدر يوصل للي على السيرفر.`],
    ['mic', 'المايك والتلفزيون', 'المايك بيفتح بدوستكم بس، والكلام المباشر مبيتسجلش. التلفزيون بيشغّل من يوتيوب، بسياسته وإعلاناته.'],
    ...(aiLive ? [['talk', 'الكلام مع الشخصيات', 'بترد بذكاء اصطناعي من جوجل (Gemini). اللي بتكتبوه للشخصية بيروح لجوجل من غير أساميكم، وممكن تستخدمه وناس عندها تقراه، فمتكتبوش حاجة خاصة. شاتكم مع بعض وصوركم وصوتكم مبيروحوش. والميزة دي لـ 18 سنة أو أكتر.']] : []),
    ['lock', 'رقم موبايلكم', 'اختياري، عشان بيوتكم ترجعلكم على موبايل جديد. الرقم والكلمة مبيخرجوش من موبايلكم.'],
    ['bin', 'المسح', 'صورة الوش من الإعدادات، وصور الحيطة من «لوحاتنا». والبيت كله، بالشات والصوت والصور، من زرار «امسح البيت نهائي» في الإعدادات أو في كارت البيت: لو لوحدك بيتمسح على طول، ولو معاك حد لازم الكل يوافق. اللي بيتمسح مبيرجعش، ومسح التطبيق لوحده مبيمسحش البيت.'],
  ]],
  ['قواعد البيت', 'b', [
    ['key', 'الكود سر بينكم', 'متنشروش الكود ولا اللينك ولا سكرين باين فيها. الكود مبيتغيّرش، واللي ياخده يقدر يدخل.'],
    ['pic', 'اللي بتحطوه عليكم', 'الصور والكلام والتسجيلات مسؤولية اللي بيحطها. ولو فيها حد تاني، استأذنوه الأول.'],
  ]],
  ['الحقوق', 'c', [
    ['home', `بيتنا بتاعة ${NAME}`, 'تصميم اللعبة وقصتها وكودها باسمه. ممنوع حد ينسخها أو يبيعها أو ينشرها باسم تاني من غير إذنه.'],
    ['many', 'حاجات أصحابها ناس تانية', 'فيها موديلات وأصوات وفيديوهات وبرامج ليها أصحابها ورخصها، ومش من حقوق بيتنا.'],
  ]],
];
// اللي رخصته بتطلب ذكر اسمه (التفاصيل كلها في README.md و sounds/CREDITS.md و models/CREDITS.txt)
const BY4 = 'https://creativecommons.org/licenses/by/4.0/', BY3 = 'https://creativecommons.org/licenses/by/3.0/';
const CRED = [
  ['Characters and motion', 'Microsoft Rocketbox © Microsoft', 'MIT'],
  ['Velvet sofa', '© 2021 Wayfair', 'CC BY 4.0', BY4],
  ['Silk pouf', '© 2023 Wayfair, material by Eric Chadwick', 'CC BY 4.0', BY4],
  ['Potted plant', '© 2024 Darmstadt Graphics Group, changes by Eric Chadwick, original by Rico Cilliers', 'CC BY 4.0', BY4],
  ['Grass (Dark Grass)', 'qubodup, Lamoot, Blender Foundation, via OpenGameArt', 'CC BY 3.0', BY3],
  ['Some sounds', 'Oculus Audio Pack 01 by Oculus VR, LLC', 'CC BY 4.0', BY4],
  ['Cinema films', '© Blender Foundation, studio.blender.org', 'CC BY'],
  ['3D engine, wood floors', 'three.js authors', 'MIT'],
  ['Online play', 'Firebase JS SDK © Google LLC', 'Apache 2.0'],
  ['Public domain, with thanks', 'Quaternius, Kenney, MakeHuman, Eric Chadwick, Wyzowl, OwlishMedia and others', 'CC0'],
];
const FULL = 'https://github.com/mohamedessam1574/beitna#credits';

const CSS = `.pol{position:fixed;inset:0;z-index:95;direction:rtl;font-family:Cairo,system-ui,sans-serif;color:#2a2420;background:#1d2b3a;display:flex;flex-direction:column;overflow:hidden;animation:polIn .22s ease-out}
@keyframes polIn{from{opacity:0;transform:translateY(14px)}}
.pol *{box-sizing:border-box}.pol h2,.pol h3,.pol h4,.pol p{margin:0}
.pol a:focus-visible,.pol button:focus-visible,.pol summary:focus-visible{outline:3px solid #ffb84d;outline-offset:2px}
.pol-t{flex:none;display:grid;grid-template-columns:46px 1fr 46px;align-items:center;padding:calc(env(safe-area-inset-top) + 6px) calc(env(safe-area-inset-right) + 12px) 6px calc(env(safe-area-inset-left) + 12px);color:#fff;text-align:center;font-size:17px;font-weight:700}
.pol-x{width:46px;height:46px;border:0;border-radius:50%;background:rgba(255,255,255,.13);color:#fff;font:700 18px/1 Cairo,system-ui,sans-serif}
.pol-s{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.pol-h{position:relative;overflow:hidden;color:#fff;text-align:center;padding:10px 20px 52px;background:radial-gradient(110% 80% at 50% 100%,#47657f 0,#2a4058 48%,#1d2b3a 100%)}
.pol-h svg.sc{display:block;width:172px;height:auto;margin:0 auto 6px}
.pol-h h2{font-size:38px;font-weight:800;line-height:1.25}.pol-h .t{display:none;font-weight:700;color:#ffd79a}
.pol-h .by{margin-top:10px;font-size:15px;font-weight:600;color:#dfe7ee}.pol-h .by b{display:block;font-size:22px;font-weight:800;color:#fff;line-height:1.4}
.pol-ig{display:inline-flex;align-items:center;gap:10px;min-height:50px;margin-top:14px;padding:6px 20px;border-radius:999px;background:#e2574c;color:#fff;font-weight:700;font-size:15px;text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.28)}
.pol-ig:active{background:#c8443a}.pol-ig bdi{font-weight:800;letter-spacing:.2px}
.pol-b{position:relative;margin-top:-26px;padding:22px 16px calc(env(safe-area-inset-bottom) + 22px);background:#fffaf3;border-radius:26px 26px 0 0;min-height:52vh}
.pol-w{max-width:560px;margin:0 auto}
.pol h3{display:flex;align-items:center;gap:10px;margin:22px 2px 10px;font-size:19px;font-weight:800}.pol section:first-child h3{margin-top:0}
.pol h3::after{content:'';flex:1;height:2px;border-radius:2px;background:#eadfd2}
.pol-g{display:grid;gap:9px}
.pol-c{display:grid;grid-template-columns:42px 1fr;gap:2px 12px;padding:13px 14px;border-radius:18px;background:#fff;border:1px solid #efe4d7}
.pol-c i{grid-row:1/3;display:grid;place-items:center;width:42px;height:42px;border-radius:13px;font-style:normal}
.pol .a i{background:#e4edf5;color:#2f5876}.pol .b i{background:#ffefd0;color:#8a5a00}.pol .c i{background:#fde6e3;color:#c03d33}
.pol-c h4{font-size:16px;font-weight:800;line-height:1.5}.pol-c p{font-size:14.5px;font-weight:600;line-height:1.75;color:#5b5048}
.pol-d{margin-top:9px;border-radius:18px;background:#f5ede4}.pol-d summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:8px 16px;font-weight:700;font-size:14.5px;cursor:pointer;list-style:none}.pol-d summary::-webkit-details-marker{display:none}
.pol-d summary::after{content:'';width:9px;height:9px;border:solid #7b6f66;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-3px,-3px);transition:transform .2s}.pol-d[open] summary::after{transform:rotate(225deg) translate(-2px,-2px)}
.pol-d ul{direction:ltr;text-align:left;margin:0;padding:0 16px 6px;list-style:none}.pol-d li{padding:7px 0;border-top:1px solid #e6dacb;font-size:13px;line-height:1.5;color:#5b5048;font-weight:600}.pol-d li b{display:block;color:#2a2420}.pol-d li a,.pol-d p a{color:#a8372d}
.pol-d p{padding:2px 16px 14px;font-size:13px;line-height:1.7;font-weight:600;color:#5b5048}.pol-d p a{display:inline-block;padding:8px 0}
.pol-f{margin-top:20px;text-align:center;font-size:13px;font-weight:600;color:#7b6f66}
.pol-f button{display:block;width:100%;min-height:50px;margin-bottom:12px;border:0;border-radius:14px;background:#efe5da;color:#2a2420;font:700 16px Cairo,system-ui,sans-serif}
.pol-row{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:4px;font-size:12.5px;color:#7b6f66}
.pol-row button{min-height:44px;padding:0 8px;border:0;background:none;color:#6d4a2c;font:700 13.5px Cairo,system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px}
@media (min-width:860px) and (min-height:521px){.pol-w{max-width:900px}.pol-g{grid-template-columns:1fr 1fr}}
@media (min-aspect-ratio:13/10) and (max-height:520px){
  .pol{display:block}.pol-s{height:100%;display:grid;grid-template-columns:calc(max(250px,34%) + env(safe-area-inset-right)) 1fr;grid-template-rows:minmax(0,1fr);overflow:hidden}
  .pol-t{position:absolute;z-index:2;display:block;top:0;right:0;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 8px) 0 0}.pol-t span{display:none}
  .pol-h{display:grid;align-content:center;justify-items:center;overflow-y:auto;padding:calc(env(safe-area-inset-top) + 12px) calc(env(safe-area-inset-right) + 14px) calc(env(safe-area-inset-bottom) + 12px) 14px}
  .pol-h svg.sc{width:118px;margin-bottom:2px}.pol-h h2{font-size:29px}.pol-h .t{display:block;font-size:14.5px}.pol-h .by{margin-top:4px;font-size:13.5px}.pol-h .by b{font-size:19px}.pol-ig{margin-top:9px;min-height:46px;padding:4px 16px;font-size:14.5px;gap:8px}.pol-ig span{display:none}
  .pol-b{margin:0;min-height:0;border-radius:0 26px 26px 0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:16px 16px calc(env(safe-area-inset-bottom) + 16px) calc(env(safe-area-inset-left) + 16px)}
  .pol-w{max-width:none}
}
@media (max-width:345px){.pol-c{grid-template-columns:36px 1fr;padding:12px 11px;gap:2px 10px}.pol-c i{width:36px;height:36px}.pol-ig{padding:6px 14px;font-size:14px}}`;

// بيت بالليل وشبابيكه منوّرة
const SCENE = `<svg class="sc" viewBox="0 0 172 104" aria-hidden="true"><g fill="#fff"><circle cx="20" cy="26" r="1.4"/><circle cx="42" cy="10" r="1"/><circle cx="128" cy="9" r="1.2"/><circle cx="158" cy="36" r="1.1"/><circle cx="8" cy="54" r="1"/></g><path d="M147 12a11 11 0 1 0 9 17 9 9 0 0 1-9-17z" fill="#ffe2ae"/><path d="M0 98q26-9 52-5t68 0 52 4v7H0z" fill="#16222e"/><path d="M50 51h72v45H50z" fill="#fffaf3"/><path d="M42 54 86 19l44 35-5 5-39-31-39 31z" fill="#e2574c"/><path d="M108 26h9v18l-9-7z" fill="#c8443a"/><rect x="58" y="62" width="17" height="16" rx="2" fill="#ffb84d"/><rect x="97" y="62" width="17" height="16" rx="2" fill="#ffb84d"/><path d="M66.500 62v16M58 70h17M105.500 62v16M97 70h17" stroke="#c98322" stroke-width="1.6"/><path d="M79 96V74a7 7 0 0 1 14 0v22z" fill="#7b4f2f"/><path d="M86 52s-7.500-4.400-7.500-9.300a4 4 0 0 1 7.500-2.100 4 4 0 0 1 7.500 2.100c0 4.900-7.500 9.300-7.500 9.300z" fill="#e2574c"/><path d="M25 96V80" stroke="#7b4f2f" stroke-width="3"/><circle cx="25" cy="72" r="13" fill="#3f7a5a"/><path d="M146 96V84" stroke="#7b4f2f" stroke-width="3"/><circle cx="146" cy="78" r="9.500" fill="#3f7a5a"/></svg>`;

export function initPolicy({ sfx, buttons }) {
  let el = null, from = null;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  // target=_blank: المتصفح بيفتحه في تاب تاني، والتطبيق (آيفون وأندرويد) بيبعته لبرّه، فاللعبة مبتتقفلش
  const out = (href, cls, html, label) => `<a ${cls ? `class="${cls}" ` : ''}href="${href}" target="_blank" rel="noopener noreferrer"${label ? ` aria-label="${label}"` : ''}>${html}</a>`;
  const card = ([i, h, p]) => `<div class="pol-c"><i>${I[i]}</i><h4>${h}</h4><p>${p}</p></div>`;
  const credits = () => `<details class="pol-d"><summary>أسامي أصحابها ورخصهم</summary><ul>${CRED.map(([w, who, lic, u]) => `<li><b>${w}</b>${who}, ${u ? out(u, '', lic) : lic}</li>`).join('')}</ul><p>اتعدّل فيها عشان تناسب اللعبة. ${out(FULL, '', 'القايمة كاملة')}</p></details>`;
  function close() { if (!el) return; el.remove(); el = null; removeEventListener('keydown', key, true); from && from.focus && from.focus({ preventScroll: true }); }
  const key = e => { e.stopPropagation(); if (e.key === 'Escape') close(); };
  function open(e) {
    if (el) return; from = e && e.currentTarget; sfx('click');
    el = document.createElement('div'); el.className = 'pol'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'polT');
    el.innerHTML = `<div class="pol-t"><button type="button" class="pol-x" data-x aria-label="اقفل السياسة">✕</button><span id="polT">سياسة اللعبة</span></div>
      <div class="pol-s"><header class="pol-h">${SCENE}<h2>بيتنا</h2><p class="t">سياسة اللعبة</p><p class="by">تصميم وتطوير<b>${NAME}</b></p>${out(`https://www.instagram.com/${IG}/`, 'pol-ig', `${I.cam}<span>إنستجرام</span><bdi dir="ltr">@${IG}</bdi>`, `إنستجرام ${NAME}`)}</header>
      <div class="pol-b"><div class="pol-w">${SECS.map(([t, c, L]) => `<section class="${c}"><h3>${t}</h3><div class="pol-g">${L.map(card).join('')}</div>${c === 'c' ? credits() : ''}</section>`).join('')}
      <div class="pol-f"><button type="button" data-x>رجوع</button>آخر تعديل: ${DATE}</div></div></div></div>`;
    el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-x]')) { sfx('click'); close(); } });
    document.body.appendChild(el); addEventListener('keydown', key, true); el.querySelector('.pol-x').focus({ preventScroll: true });
  }
  buttons.forEach(b => b && b.addEventListener('click', open));
  return { open, close, get on() { return !!el; } };
}
