# بيتنا 🏠

## ⚠️ قبل أي نشر (من نسخة 153)

اللعبة بتفتح من ملفات متجمّعة في `dist/`، مش من `js/` على طول. فبعد ما تخلّص تعديلك وتدمج آخر main:

```
node tools/release.mjs 160     # بدل 160 حط رقم النسخة الجديد
node tools/release.mjs --check # لازم يقول ✓
```

الأمر بيغيّر رقم النسخة في كل الملفات، ويجمّع اللعبة، ويكتب قايمة الملفات جوه `index.html`. ارفع `dist/` و `index.html` و `js/` مع بعض في نفس الـ commit.

- لو حصل تعارض (conflict) في `dist/` أو قايمة `rel` في `index.html`: خد أي نسخة منهم وشغّل الأمر تاني.
- لو نسيته: اللعبة هتفتح من `js/` بالطريقة القديمة، أبطأ ومن غير إعادة محاولة.
- التجربة على الجهاز: `?local` بيشغّل ملفات `js/` مباشرة من غير تجميع، و `?local&bundle` بيشغّل المتجمّع، و `&sw` بيشغّل الحفظ على الموبايل.
- أي ملف كود جديد لازم يتستورد بـ `import` من `js/` عشان يدخل في التجميع. لو غيّرت موديل أو صورة بنفس الاسم، الأمر بيعرف لوحده.

لعبة حياة أونلاين لاتنين: بيت 3D، شات، مهمات، ونونة.

- العب من هنا: https://mohamedessam1574.github.io/beitna/
- الأونلاين شغال بـ Firebase Realtime Database، والـ Rules موجودة في `database.rules.json`.
- لوحة التحكم في `admin/` (https://mohamedessam1574.github.io/beitna/admin/): مين دخل، وإيقاف لاعب أو بيت، وقفل اللعبة، والمميزات، والإعلان، والهدايا. اللعبة بتسمع كلامها من `js/gate.js`، والمنع نفسه في القواعد.
  - `database.rules.json` فيه كلمة `ADMIN_UID` مكان رقم حساب صاحب اللعبة. متتنشرش كده: اللوحة نفسها بتديك القواعد ورقمك مكتوب فيها. أي تعديل في القواعد لازم يتنشر تاني من هناك.
  - بتسجّل عن كل لاعب آخر مرة بس، ومكتوبة في السياسة. ممنوع تسجّل أيام لعب حد من غير ما محمد يوافق على سطر ليها (2026-12-28). `day/{يوم}` عدد بس.
  - في القواعد، مقارنة رقم مش موجود (`null > now`) بترفض كل حاجة، فلازم `isNumber()` قبلها.
  - لو نشر القواعد القديمة ونزلت نسخة قواعدها أجدد، اللوحة بتقوله «فيه قواعد جديدة» (بتجرّب تقرا `houses/AAAAAA/meta/created`).
  - لو غيّرت `admin/admin.js` أو `admin.css`، زوّد رقم `?v=` في `admin/index.html`.
- الاستغماية (نسخة 258): `js/hideseek.js` اللعبة نفسها، و`js/hsense.js` مين شايف مين (خطوط على العفش الحقيقي)، و`js/hsbody.js` الوضعيات، و`js/hsui.js` الشاشة. كل لاعب بيكتب حاله في `hd` جوه بياناته. كاميرا العينين جوه `js/cam3.js`. للتجربة: `?local&hstest`.
- كلام الشخصيات بالـ AI (نسخة 238): `js/aitalk.js` الزرار، و`js/ai.js` الشاشة والشخصيات والكلام مع Gemini (Firebase AI Logic، خطة Spark المجانية، من غير سيرفر). ظاهر للكل من 247 (`aiLive` في config.js)، وفي لوحة التحكم مفتاح يقفله. الحد المجاني 15 رد في الدقيقة للعبة كلها، وبعده الشخصية بترد من كلامها الجاهز. جوجل بترفض ردود عادية بالغلط أحيانًا، فبنجرّب 3 مرات. التجربة من غير بيت: `aiLive=false` و`?local&aitest=maid,kid-50&say=جملة|جملة||جملة`.
  - المفتاح `aiKey` في `js/config.js` هو مفتاح reCAPTCHA Enterprise بتاع App Check (مش سر). لو فاضي الميزة مختفية واللعبة زي ما هي. App Check على تطبيق Firebase لوحده اسمه `ai`. ممنوع يتعمله Enforce على Realtime Database: اللعبة هتقف.
  - القواعد اللي مينفعش تتكسر مكتوبة أول `js/ai.js` (اللي بيطلع لجوجل، والحركات المسموحة، وكلام إيذاء النفس). أي تغيير في اللي بيتبعت لازم يتغير معاه كارت «الكلام مع الشخصيات» في السياسة بموافقة محمد.
  - حدود المجاني للمشروع كله. لما تخلص بيرجع الكلام الجاهز. للتجربة على الجهاز: `?local&aifake` و`window.__aiFake`.
  - الصوت (252): `tts()` في `js/ai.js` بتطلب من جوجل تقول الرد بصوت (3 في الدقيقة و10 في اليوم لكل موديل، وللعبة كلها، والأربعة حوالي 40)، و`voiceOut` في `js/audio.js` بتشغّله حتة حتة وبيحرّك البُق. التسجيل بيوصل للي معاه في المكان في `aivo` وبيتمسح بعد 9 ثواني. لما يخلص المجاني بتتقال كلمة قصيرة من `sounds/v_*.m4a`. الأسامي مبتروحش لجوجل هنا كمان (`spoken`).
  - مكتبة `vendor/firebase-ai/firebase-ai.js` متجمّعة بـ esbuild من `firebase/app` و`firebase/app-check` و`firebase/ai`.
- مسح البيت نهائي (نسخة 237) في `js/wipe.js`: الزرار في الإعدادات وفي كارت البيت (`wipe.from`، بيشتغل من غير ما تدخل البيت بـ `net.at`)، لوحدك بيتمسح على طول، ومع حد لازم كل اللي فيه يوافقوا (`houses/{كود}/del`). المنع في القواعد:
  - مفيش `.write` على البيت كله، بس على كل مكان لوحده (`$k`). أي مكان ليه قاعدة باسمه (زي `chat` أو `game`) لازم يبقى فيه `.write` بتاعه هو كمان.
  - البيت بيتمسح بـ `del/go` بس، وده مبيتكتبش غير واللاعبين كلهم متشالين في نفس الكتابة، واللاعب مبيتشالش غير بموافقته (`del/ok`). فمتمسحش حد من `players` ولا اسمه من أي كود تاني.
  - `members/{جهاز}/u` = الجهاز بيلعب بأنهي شخصية، و `who/{شخصية}` = أول اسم ليها (بيتكتب مرة واحدة).
  - أي حاجة جديدة بتتحفظ عن بيت برّه `houses/{كود}` لازم تتمسح في `net.wipeKill`، وأي حاجة على الموبايل في `forget` (main.js).
- احتفال راس السنة 2027 (نسخة 262) في `js/newyear.js` (بينزل لوحده، LAZY): أول مرة كل واحد يدخل بيته من 1 لحد 7 يناير بيظهرله كارت «يلا نحتفل»، وبعدين من الإعدادات (🎆) لحد آخر يناير. مش في بيت الصحاب. الفراقيع نفس صفحة `2027/` وrara-2027، والأغنية `sounds/ny2027.m4a` (اللي بعتها محمد). بيتحفظ على الموبايل بس إنه اتشاف (`ny2027_{كود}`). للتجربة: `?local&nytest`.
- سياسة اللعبة (الخصوصية والقواعد والحقوق) في `js/policy.js`: لو ميزة جديدة بتحفظ حاجة على السيرفر أو بتستخدم خدمة من برّه، عدّل الكارت بتاعها.

## Credits
- Realistic characters: Universal Base Characters & Universal Animation Library by Quaternius (CC0)
- Realistic clothed avatars and motion-capture animations: Microsoft Rocketbox Avatar Library (MIT License, © Microsoft)
- Glam Velvet Sofa, Sheen Chair, Diffuse Transmission Plant, Specular Silk Pouf, Glass Vase Flowers: Khronos glTF Sample Assets (CC-BY 4.0, see each model's original LICENSE)
- Wood floor textures: three.js examples (MIT); grass texture: OpenGameArt "dark grass" by qubodup, Lamoot and Blender Foundation (CC-BY 3.0), resized
- RoomEnvironment: three.js (MIT), baked into `js/envdata.js`
- `vendor/three.module.js` (three.js r170, MIT) carries a small local change (v175): programs that are still compiling are skipped instead of blocking the frame (`renderer.asyncPrograms`). v220: the shadow map can sample its depth texture (`shadow.map.depthTexture`), skinned and instanced meshes get their own shared shadow material, materials carry their program id (`_pid`) for sorting, and lights at zero intensity skip their setup. Re-apply them if the library is updated.
- Street people (`models/crowd_*`): lighter versions made from the same Microsoft Rocketbox avatars and animations (MIT License, © Microsoft)
- The people's outfits (`models/ot_*`: suit, leather jacket, tracksuit, galabeya, coat, waiter, fireman, abaya, dresses): modified from the same Microsoft Rocketbox avatars (MIT License, © Microsoft). The people themselves (`models/rb_*`) are smoothed copies of them
- The four grandparents (`models/rb_f_mm`, `rb_f_mf`, `rb_m_dm`, `rb_m_df`): modified from the same Microsoft Rocketbox avatars (MIT License, © Microsoft)
- The nanny (`models/rb_f_ma`): modified from the same Microsoft Rocketbox avatars (MIT License, © Microsoft)
- The child, all ages (`models/kid.bin`, `textures/kid_skin.webp`, v186): built from the MakeHuman base mesh, clothing helpers and morph targets (CC0, makehumancommunity.org), reworked into one light clothed child; skin and cloth textures, hair, skeleton and movement made in code for this game
- The dog (`models/dog.bin`, `js/dogmodel.js`): original, sculpted and animated in code for this game; its bark is a real recording (CC0, `sounds/CREDITS.md`)
- Car, traffic vehicles, city, trees, shop signs and car radio music (v154): original, made in code for this game; shop names are invented
- Fairground rides, coaster track, booths and fair music (v159): original, made in code for this game
- The big coaster, its tunnel and crypt, the skeleton, the stone textures (`textures/crypt*.webp`, `models/skel.bin`) and its sounds (v197): original, made in code for this game
- Carrying her (`js/lift.js`, `js/liftpose.js`, v200): original movement made in code for this game
- Guests holding the child (`js/kidguest.js`, v208): original movement made in code for this game
- Kitchen cutting board, knife, vegetables and how they are cut (v195): original, made in code for this game
- Sink, plates, sponge and foam, washer, soap, clothes on the line, pegs, folding table, watering can and flower beds, grill, coals and meat, and how each chore works (v213): original, made in code for this game
- Cinema films (v157), streamed from their official YouTube channels: Spring, Big Buck Bunny, Sintel, Charge, Wing It!, Sprite Fright © Blender Foundation / Blender Studio (CC BY, studio.blender.org). The posters in the game are our own drawings
- Firebase JS SDK 10.12.2 in `vendor/firebase`, and 13.5.1 (app, app-check, ai) in `vendor/firebase-ai` for talking to the characters (Apache License 2.0, © Google LLC)
- The horror night (`js/night*.js`, `js/flash.js`): the story, the old wing and the props are original, made in code for this game; the sounds `sounds/n_*.m4a` are listed in `sounds/CREDITS.md`. The people in the old photos (`textures/nt_ph.webp`) and the roller coaster woman (`textures/nt_head.webp`, `nt_body.webp`) are modified from the same Microsoft Rocketbox avatars (MIT License, © Microsoft). The woman (`models/nt_lady.bin`, `textures/nt_face*.webp`, `nt_skin.webp`): body shaped from the MakeHuman base mesh and targets (CC0, www.makehumancommunity.org), skin and skeleton modified from the Microsoft Rocketbox avatars (MIT License, © Microsoft); her gown, eyes and hair are original
- New Year fireworks and their sounds (`js/newyear.js`, v262): original, made in code, same as the 2027 page; font Lalezar (`fonts/`, SIL Open Font License); the song clip `sounds/ny2027.m4a` was sent by the owner
- Sounds: real recordings (CC0 / public domain, plus Oculus Audio Pack 01 by Oculus VR, LLC and the Arabic Speech Commands Dataset by Ghandoura, Hjabo and Al Dakkak, both under CC BY 4.0). Full list in `sounds/CREDITS.md`
- Live microphone (v170): peer-to-peer WebRTC; Google and Cloudflare public STUN; free public TURN relay by the Open Relay Project (metered.ca). Nothing is recorded
