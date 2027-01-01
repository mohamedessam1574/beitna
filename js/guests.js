// 🔔 زيارات حقيقية: الجرس بيضرب فجأة، تفتح الباب تلاقي ماما أو حماتك أو صاحبك أو الجيران.
// الضيوف بيتكلموا بالعامية المصرية، بيقعدوا في الصالة، تعملهم شاي أو تقدّملهم أكل من اللي طبختوه،
// وبيعلّقوا على نضافة البيت والأكل، وكل ضيف بيمشي بانطباع حلو أو وحش. كله متزامن أونلاين.
import * as THREE from 'three';
import { dock } from './doorstack.js?v=260';
import { voiceLevel } from './audio.js?v=260';
import { face } from './face.js?v=260';
import { hear } from './aitalk.js?v=260';

const PORCH = [[-4.35, 7.65], [-3.6, 7.85]];
const STREET = [-4, 17.2];
const INSIDE = [-4, 5.25];          // جوه البيت قدام الباب (مكان اللي بيفتح)
const DOOR_OPEN = -Math.PI / 2.3, DOOR_SHUT = Math.PI;
const RING_GIVEUP = 85;             // ثانية: لو محدش فتح الضيوف بيمشوا
const DRINKS = { tea: { n: 'شاي', ic: '🍵' }, coffee: { n: 'قهوة', ic: '☕' } };
const LYING = ['sleep', 'lie', 'nap'];

export const MOMS = { momM: 'rb_f_mm', momF: 'rb_f_mf' };   // نفس الحموات اللي في بيوتهم (نسخة 187)
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length) % a.length];
const fill = (s, v) => s.replace(/\$\{(\w+)\}/g, (_, k) => v[k] ?? '');

/* ======================= الضيوف وكلامهم ======================= */
// M = اسم الزوج، F = اسم الزوجة (لو حد مش موجود بنقول العريس/العروسة)
const TYPES = {
  momM: {
    g: 'f', dr: 'tea', name: v => `مامت ${v.M}`, ic: '👵',
    greet: ['إيه يا ولاد، البيت منوّر بيكم! ✨', 'وحشتوني يا حبايبي 😍 تعالى يا ${M} بوس راسي', 'يا أهلاً يا أهلاً، إيه الريحة الحلوة دي؟ 😄', 'السلام عليكم، قلت أعدّي أطمّن عليكم من غير ما أقول 😁'],
    knock: ['افتحوا يا ولاد، أنا عارفة إنكم جوّه 😂', 'يا ${M}! إنت نايم ولا إيه؟ افتح يا ابني', 'هو مفيش حد بيفتح الباب في البيت ده؟ 🙄'],
    cleanGood: ['ما شاء الله، البيت بيلمع يا ${F} ✨ تسلم إيدك', 'الله! شقتكم نضيفة ومترتبة، ربنا يخليكم لبعض 😍', 'عاجبني كده، كل حاجة في مكانها 👌'],
    cleanOk: ['البيت حلو، بس شوية ترتيب كده وهيبقى فل 😉', 'حلو حلو… بس السجادة دي محتاجة تتنفض يا ${F} 😅'],
    cleanBad: ['إيه الكركبة دي يا ولاد؟! 😳 هو انتوا عايشين في جراج؟', 'يا ساتر يا رب! هو البيت ده آخر مرة اتنضف إمتى؟ 😤', 'ده أنا لو مكانكم كنت نضّفت قبل ما أفتح الباب 😒'],
    ask1: ['هو مفيش شاي ولا إيه يا عروسة؟ 😅', 'ريقي نشف يا ${F}، كوباية شاي بقى 🍵', 'أنا مش ضيفة صحيح، بس كوباية شاي مش هتضر 😂'],
    ask2: ['لسه مستنية الشاي يا ولاد… ولا أقوم أعمله أنا؟ 😒', 'ده أنا لو عند الجيران كانوا عملولي شاي وعصير 🙄'],
    food1: ['ريحة أكل جاية من المطبخ ولا بيتهيألي؟ 😋', 'هو انتوا مبتتغدوش ولا إيه؟ أنا جعانة يا ولاد 😅'],
    food2: ['طب حتى لقمة عيش وجبنة يا ${F} 😂', 'أنا هقوم أطبخ أنا بقى 😤'],
    thanks: ['تسلم إيدك يا حبيبتي، الشاي مظبوط 🍵😍', 'الله! ده شاي بالنعناع زي ما بحبه', 'ربنا يخليكم يا ولاد ❤️'],
    wrong: ['قهوة؟ ماشي ماشي، بس أنا بحب الشاي أكتر 😅'],
    foodGood: ['الله الله! إيه الحلاوة دي؟ مين اللي عامل الأكل ده؟ 😍', 'تسلم إيدك، ده أحلى من أكلي أنا كمان 😂❤️', 'ده طعمه يجنن، لازم تديني الطريقة'],
    foodOk: ['حلو، بس محتاج رشة ملح 🧂', 'حلو، تسلم إيدكم 😊'],
    foodBad: ['امم… حلو… هو محروق شوية ولا أنا اللي بيتهيألي؟ 😅', 'ماشي، المرة الجاية أحلى إن شاء الله 😬'],
    chat: ['هتفطروا عندنا أول يوم رمضان، مفيش كلام 🌙', 'يا ${M} خلّي بالك من مراتك، دي جوهرة 💎', 'إمتى هشيل عيالكم بقى؟ 😁', 'شفتوا بنت خالتك؟ اتخطبت الأسبوع اللي فات 💍', 'الأسعار ولّعت يا ولاد، كيلو الطماطم بقى بعشرين جنيه 😩', 'أبوكم بيسلّم عليكم وبيقول متنسوش غدا الجمعة 😊', 'أيامنا كنا بنعمل الكحك بإيدينا في العيد 🍪'],
    baby: ['فين النونة؟ هاتوها أبوسها 😍', 'النونة شبه ${M} بالظبط وهو صغير 😂'],
    hit: ['يا نهار أبيض! إنتوا بتحدفوني بالمخدة؟! 😳', 'إيه قلة الأدب دي يا ${M}؟! 😂😤'],
    byeGood: ['يلا يا ولاد أنا ماشية، البيت منور وأكلكم حلو 😍 هبقى آجي تاني', 'ربنا يسعدكم يا حبايبي، قعدة حلوة أوي ❤️'],
    byeOk: ['يلا أنا ماشية… الزيارة الجاية عايزة الشاي يبقى جاهز 😉', 'ماشي يا ولاد، تصبحوا على خير 👋'],
    byeBad: ['أنا ماشية… وهحكي لأبوكم على اللي حصل 😤', 'لا يا ولاد، كده مينفعش، الضيف ليه حق 😒'],
    noAnswer: ['ماشي يا ولاد، محدش فتح… هكلمكم بالليل 😒'],
  },
  momF: {
    g: 'f', dr: 'tea', name: v => `مامت ${v.F}`, ic: '👵',
    greet: ['حبيبة قلبي يا ${F} 😍 وحشتيني يا بنتي', 'إزيك يا ${M} يا ابني، عامل إيه؟ 😊', 'البيت منوّر بيكم يا ولاد ✨ جبتلكم شوية محشي معايا 😉'],
    knock: ['افتحي يا ${F}، أنا ماما 👋', 'يا ${M} افتح يا ابني، إيدي وجعتني من الشنط 😅'],
    cleanGood: ['ما شاء الله يا ${F}، طالعة لأمك 😌✨', 'البيت نضيف وريحته حلوة، كده أنا مطمّنة عليكي ❤️'],
    cleanOk: ['حلو يا بنتي، بس المطبخ عايز شوية ترتيب 😉'],
    cleanBad: ['هي بنتي اللي بتنضّف لوحدها ولا إيه يا ${M}؟ 🤨', 'يا ${F}! ده أنا مربياكي على كده؟ 😳'],
    ask1: ['فين الشاي يا ${M}؟ ولا سايب كل حاجة على بنتي؟ 😏', 'اعمليلي كوباية شاي يا ${F} يا حبيبتي 🍵'],
    ask2: ['لسه مستنية الشاي يا ولاد 😒', 'أنا قايمة أعمل الشاي بنفسي بقى 🙄'],
    food1: ['انتوا كلتوا ولا لسه؟ أنا ممكن آكل لقمة معاكم 😋', 'في حاجة تتاكل يا ولاد؟ 😅'],
    food2: ['خلاص، المرة الجاية هجيب أكل معايا 😂'],
    thanks: ['تسلم إيدك يا حبيبي ❤️', 'الشاي حلو، ربنا يخليكم لبعض 🍵'],
    wrong: ['قهوة؟ ماشي، بس أنا كنت عايزة شاي 😅'],
    foodGood: ['الله! انتي بقيتي طباخة يا ${F} 😍 أحلى من أكلي', 'تسلم إيدكم، الأكل يجنن ❤️'],
    foodOk: ['حلو يا بنتي، شوية تسوية زيادة وهيبقى تحفة 😉'],
    foodBad: ['امم… معلش يا حبيبتي، المرة الجاية هوريكي إزاي 😅'],
    chat: ['${M} بيساعدك في البيت يا ${F}؟ ولا قاعد على الموبايل طول اليوم؟ 😂', 'خلّي بالك منها يا ${M}، دي حتة مني 🥹', 'خالتك بتسلّم عليكم وبتقول إمتى هتزوروها؟', 'لما تتعبوا من الشغل تعالوا اتغدوا عندنا 🍲', 'الجو برد يا ولاد، البسوا تقيل 🧥'],
    baby: ['فين حفيدي؟ هاتوه في حضني 😍', 'النونة شبه ${F} وهي صغيرة بالظبط 🥹'],
    hit: ['يا ولاد!! إيه ده؟! 😳😂', 'ده أنا ماما يا ${F}!! 😂🪶'],
    byeGood: ['يلا يا حبايبي، قعدة حلوة وأكل حلو ❤️ ربنا يسعدكم', 'أنا ماشية ومطمّنة عليكم 😌'],
    byeOk: ['يلا أنا ماشية، خلّوا بالكم من نفسكم 👋'],
    byeBad: ['أنا ماشية… وهكلمك بالليل يا ${F} 😤'],
    noAnswer: ['محدش فتح… طب أنا هسيب المحشي عند البواب 😒'],
  },
  friendM: {
    g: 'm', dr: 'coffee', ic: '🧢', names: ['كريم', 'حمادة', 'عمر', 'مصطفى', 'شريف'], name: v => `${v.X} صاحب ${v.M}`,
    greet: ['إيه يا عم ${M}، فينك يا راجل؟ 😂', 'يا أهلاً بالعرسان! الشقة جامدة يا معلم 🔥', 'السلام عليكم يا جماعة، معلش جيت من غير ما أقول 😅'],
    knock: ['افتح يا ${M}، أنا عارف إنك صاحي 😂', 'يا عم افتح، أنا شايف النور والع 😂'],
    cleanGood: ['لا يا عم الشقة نضيفة، مش زي أيام العزوبية 😂', 'إيه النضافة دي؟ ${F} عملت فيك إيه؟ 😂'],
    cleanOk: ['الشقة حلوة يا معلم، شوية ترتيب بس 👌'],
    cleanBad: ['الشقة شبه أوضتك أيام الكلية يا ${M} 😂', 'إيه يا عم ده، انتوا لسه بتنقلوا ولا إيه؟ 😅'],
    ask1: ['مفيش قهوة يا ${M}؟ أنا نايم من امبارح 😴', 'يا عم اعمل حاجة نشربها، هنقعد ناشفين كده؟ 😂'],
    ask2: ['خلاص يا عم أنا هقوم أعمل القهوة بنفسي ☕😒'],
    food1: ['هو أنا شامم ريحة أكل؟ أنا مكلتش من الصبح 😅'],
    food2: ['يا عم حتى ساندوتش 😂'],
    thanks: ['قهوة مظبوطة يا معلم ☕🔥', 'تسلم إيدك يا ${F} 🙏'],
    wrong: ['شاي؟ ماشي يا عم، كله ماشي 😂'],
    foodGood: ['يا عم الأكل ده جامد! أنا هاجي كل يوم 😂', 'مين عامل الأكل ده؟ ده ولا الشيف 👨‍🍳🔥'],
    foodOk: ['حلو يا معلم، تسلم الإيد 👌'],
    foodBad: ['حلو… بس أنا مش هتكلم عشان العيش والملح 😂'],
    chat: ['هتيجي الماتش الجمعة ولا خلاص اتجوزت ونسيتنا؟ ⚽😂', 'شفت الماتش امبارح؟ قلبي وقف 😤', 'عامل إيه في الشغل يا ${M}؟', 'فاكر لما كنا بنسهر لحد الفجر على القهوة؟ 😂', 'انتوا محظوظين ببعض والله ❤️'],
    baby: ['إيه ده؟ النونة كبرت! ربنا يخليهالكم 😄'],
    hit: ['آه يا ${M}! استنى عليا أنا جايلك 😂🪶', 'حرب مخدات؟ ماشي يا معلم 😂'],
    byeGood: ['يلا يا جماعة أنا ماشي، قعدة عسل 😄 أشوفكم قريب', 'تسلموا يا جماعة على الضيافة 🙏'],
    byeOk: ['يلا سلام يا جماعة 👋'],
    byeBad: ['أنا ماشي يا عم… المرة الجاية هجيب أكلي معايا 😂😒'],
    noAnswer: ['ماشي يا ${M}، مش فاتح… هكلمك على الواتس 😒'],
  },
  friendF: {
    g: 'f', dr: 'coffee', ic: '💅', names: ['منة', 'سلمى', 'ندى', 'هبة', 'آية'], name: v => `${v.X} صاحبة ${v.F}`,
    greet: ['${F}! وحشتيني يا بنتي 😍', 'يا خراشي الشقة تجنن يا ${F} 😍', 'إزيك يا ${M}، مخلّي بالك من صاحبتي؟ 😏'],
    knock: ['افتحي يا ${F}، أنا برة! 🙈', 'يا ${F} انتي نايمة ولا إيه؟ 😂'],
    cleanGood: ['يا بنتي البيت شبه صور بنترست 😍✨', 'إيه الذوق ده؟ مين اللي اختار الديكور؟'],
    cleanOk: ['الشقة حلوة يا ${F}، شوية لمسات كده وتبقى تحفة 💕'],
    cleanBad: ['امم… انتي محتاجة حد يساعدك في البيت يا ${F} 😅', '${M} مبيساعدكيش ولا إيه؟ 🤨'],
    ask1: ['هتعمليلي قهوة زي أيام الكلية؟ ☕', 'أنا عطشانة يا بنتي 🥺'],
    ask2: ['يا ${F} القهوة اتنست ولا إيه؟ 😂'],
    food1: ['في حاجة حلوة كده ولا إيه؟ 😋'],
    food2: ['خلاص، المرة الجاية نطلب أكل 😂'],
    thanks: ['تسلم إيدك يا قلبي ☕💕', 'يا سلام، دي بالظبط زي ما بحبها'],
    wrong: ['شاي؟ ماشي يا قلبي، أي حاجة من إيدك حلوة 💕'],
    foodGood: ['يا بنتي انتي بقيتي طباخة شاطرة كده إمتى؟ 😍', 'حلو أوووي، ابعتيلي الطريقة على الواتس 📲'],
    foodOk: ['حلو يا ${F} 💕'],
    foodBad: ['امم… حلو يعني 😅 المرة الجاية نعمله سوا'],
    chat: ['اتفرجتي على المسلسل الجديد؟ الحلقة الأخيرة نار 🔥', 'عايزين نخرج سوا قريب، اتفقنا؟ 💅', '${M} لسه بيقولك كلام حلو زي الأول؟ 😏', 'شفتي منى؟ اتخطبت! 💍', 'شعرك حلو كده ليه؟ روحتي فين؟ 😍'],
    baby: ['يا خراشي النونة قمر! 😍 شبهك يا ${F}'],
    hit: ['يا ${F}!! شعري اتبهدل 😂🪶', 'ماشي، جايالك 😂'],
    byeGood: ['يلا يا حبايبي، أحلى قعدة 💕 نتقابل قريب', 'تسلموا على الضيافة، نورتوا قلبي 😍'],
    byeOk: ['يلا باي باي 👋💕'],
    byeBad: ['أنا ماشية… المرة الجاية في كافيه أحسن 😒'],
    noAnswer: ['يا ${F} مش فاتحة؟ ماشي، هكلمك بعدين 😒'],
  },
  neighbor: {
    g: 'f', dr: 'tea', ic: '🧕', name: () => 'أم أحمد جارتكم',
    greet: ['معلش يا حبيبتي، عندك شوية سكر؟ خلص عندي 😅', 'السلام عليكم، قلت أطلع أتعرف عليكم بما إنكم سكان جداد 😊'],
    knock: ['افتحوا يا ولاد، أنا أم أحمد جارتكم 👋'],
    cleanGood: ['ما شاء الله، شقتكم أنضف من شقتي 😅', 'الله! ريحة البيت حلوة، بتستعملوا معطر إيه؟'],
    cleanOk: ['الشقة حلوة يا ولاد، ربنا يتمم عليكم 🤲'],
    cleanBad: ['هو انتوا محتاجين حد يساعد في التنضيف؟ أعرف واحدة كويسة 😬'],
    ask1: ['كوباية شاي وأقوم على طول، والله ما هطوّل 😅'],
    ask2: ['خلاص يا حبيبتي مش عايزة حاجة 😒'],
    food1: ['إيه الريحة الحلوة دي؟ 😋'],
    food2: ['ماشي يا حبيبتي، ربنا يهنيكم بيه 🙄'],
    thanks: ['تسلم إيدك يا حبيبتي 🍵', 'الشاي حلو، زي ما بحبه بالظبط'],
    wrong: ['قهوة؟ ماشي يا حبيبتي، كتر خيرك'],
    foodGood: ['الله! ده أكل بيوت بجد، تسلم إيدك 😍'],
    foodOk: ['حلو، ربنا يهنيكم 😊'],
    foodBad: ['امم… أنا هبعتلكم طبق من عندي بكرة 😅'],
    chat: ['الست اللي في الدور التالت بتتخانق مع جوزها كل يوم 🤫', 'البواب ده مبيكنسش السلم خالص 😒', 'المية هتقطع بكرة الصبح، املوا الجرادل 💧', 'ابني أحمد في ثانوية عامة السنة دي، ادعوله 🤲', 'لو عزتوا أي حاجة أنا تحت، متتكسفوش 😊'],
    baby: ['يا خراشي على النونة، ربنا يحفظها 🤲'],
    hit: ['يا لهوي! ده أنا جاية آخد سكر 😳😂'],
    byeGood: ['يلا أنزل بقى، الأكل على النار 🍲 نورتوني', 'متنسوش تيجوا تشربوا الشاي عندي 😊'],
    byeOk: ['يلا أنا نازلة، سلام 👋'],
    byeBad: ['ماشي يا ولاد… 😒'],
    noAnswer: ['محدش فاتح… هبقى أطلع بعدين 🙄'],
  },
  uncle: {
    g: 'm', dr: 'tea', ic: '👴', names: ['سعيد', 'مجدي', 'عادل', 'حسن'], name: v => `خالو ${v.X}`,
    greet: ['إيه يا ولاد، فين الترحيب؟ 😄', 'السلام عليكم يا عرسان، كنت معدّي من هنا قلت أطلع 😊'],
    knock: ['افتحوا يا ولاد، أنا خالكم 😄', 'يا ${M}! افتح يا ابني الباب'],
    cleanGood: ['عال عال، كده البيت بيت 👌'],
    cleanOk: ['البيت كويس يا ولاد، ربنا يباركلكم 🤲'],
    cleanBad: ['البيت عايز شوية نضافة يا ولاد، الراجل بيساعد مراته يا ${M} 😉'],
    ask1: ['الشاي يا ولاد، تقيل وسكر زيادة 🍵', 'فين الشاي؟ ولا أنا ضيف تقيل؟ 😄'],
    ask2: ['يا ولاد الشاي! هو أنا هقعد ناشف كده؟ 😒'],
    food1: ['هو انتوا اتغديتوا؟ أنا ممكن آكل معاكم لقمة 😋'],
    food2: ['ماشي ماشي، هتغدى في البيت 🙄'],
    thanks: ['تسلم إيدك يا ${F}، شاي ولا أحلى 🍵', 'الله! ده شاي تقيل زي ما بحبه'],
    wrong: ['قهوة؟ ماشي، بس الشاي أحسن يا ولاد 😄'],
    foodGood: ['الله! أكل يفتح النفس، تسلم إيدكم 😍'],
    foodOk: ['حلو حلو، ربنا يزيدكم 🤲'],
    foodBad: ['امم… الجوع بيخلّي أي حاجة حلوة 😂'],
    chat: ['أيام زمان كان الجنيه بيجيب كيلو لحمة 😂', 'خلّوا بالكم من بعض، الجواز عِشرة 🤝', 'شغلك عامل إيه يا ${M}؟ في ترقية قريب؟', 'تعالوا البلد في الإجازة، العيلة كلها بتسأل عليكم 🌾'],
    baby: ['ما شاء الله على النونة، ربنا يخليها ليكم 🤲'],
    hit: ['إيه ده يا ولاد؟! ده أنا خالكم 😳😂'],
    byeGood: ['يلا يا ولاد، قعدة حلوة وشاي حلو 😄 نورتوني', 'ربنا يسعدكم، سلام عليكم 👋'],
    byeOk: ['يلا أنا ماشي، سلام 👋'],
    byeBad: ['أنا ماشي… الضيافة مكانتش ولا بد 😒'],
    noAnswer: ['ماشي يا ولاد، محدش فتح 😒'],
  },
};
// ضيفين مع بعض بيتكلموا
const PAIRS = [
  ['العيال دي مبقتش تسأل علينا خالص 😒', 'عندك حق والله، ولا تليفون حتى 😂'],
  ['شايفة البيت عامل إزاي؟ 😍', 'ربنا يحفظهم ويسعدهم 🤲'],
  ['الشاي اتأخر ولا إيه؟ 😅', 'سيبيهم، لسه صغيرين 😂'],
  ['فاكر/ة أول مرة جم فيها عندنا؟ كانوا مكسوفين 😂', 'دلوقتي بقوا أصحاب بيت 😄'],
];
const COMBOS = [['momM'], ['momF'], ['momM', 'momF'], ['friendM'], ['friendF'], ['neighbor'], ['uncle'], ['momM'], ['momF']];

export function initGuests(ctx) {
  const { scene, net, world, toast, sfx } = ctx;
  const now = () => net.now();
  const uid = () => net.uid || 'me';
  const me = () => ctx.me();
  const st = () => ctx.state();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let V = null, raw = undefined, cleanT = 0, cleanPub = 0, flow = 0, refreshT = 0, tickT = 0, bellN = -1, seenSay = {}, lastSt = null, doorK = 1, doorTarget = 1;
  const G = [];   // {i, def, char, tag, phase, seat, bubT}
  const SPD = ctx.params.has('gfast') && ctx.params.has('local') ? .4 : 1;   // للتجربة بس

  const vars = v => ({ M: v.M || 'العريس', F: v.F || 'العروسة', X: v.X || '' });
  const online = u => u === uid() || !!ctx.others().get(u)?.data?.on;
  const host = () => {
    if (!V) return null;
    if (V.host && online(V.host)) return V.host;
    const ids = [uid(), ...[...ctx.others().entries()].filter(([, o]) => o.data?.on && (o.data.place || 'home') === 'home').map(([u]) => u)].sort();
    return ids[0];
  };
  const amHost = () => host() === uid();
  const active = () => V && ['ring', 'in', 'leave'].includes(V.st);
  const T = gi => TYPES[V.g[gi].k];
  const line = (gi, key, r) => { const t = T(gi), a = t[key]; if (!a || !a.length) return ''; return fill(pick(a, r), vars(V.g[gi])); };

  /* ======================= المزاج ======================= */
  function mood(gi) {
    if (!V || !V.g[gi]) return 50;
    const g = V.g[gi], k = T(gi);
    let m = 55;
    m += (V.clean ?? 0);
    m -= Math.min(14, Math.max(0, (V.wait || 0) - 15) / 4);
    if (V.gr && V.gr[gi]) m += 8;
    m += Math.min(3, (V.talk && V.talk[gi]) || 0) * 4;
    const s = V.srv && V.srv[gi];
    if (s) m += 15 + (s.d === k.dr ? 5 : 0);
    const f = V.food && V.food[gi];
    if (f) m += 16 + (f.q || 0) * 4;
    const a = V.ask && V.ask[gi];
    if (a) { if ((a.d || 0) >= 2 && !s) m -= 8; if ((a.f || 0) >= 2 && !f) m -= 6; }
    m += (V.ai && V.ai[gi]) || 0;   // الكلام اللي اتكتبله (ai.js)
    if (V.kidh && V.kidh[gi]) m += 10;   // شال إيلين
    const h = (V.hit && V.hit[gi]) || 0;
    m += h * (g.k.startsWith('friend') ? 3 : -7);
    return Math.max(0, Math.min(100, Math.round(m)));
  }
  const moodIc = m => m >= 75 ? '😍' : m >= 55 ? '🙂' : m >= 40 ? '😐' : '😤';

  /* ======================= بدء الزيارة ======================= */
  function people() {
    const list = ctx.people();
    const M = list.find(p => p.g === 'm'), F = list.find(p => p.g === 'f');
    return { M: M && M.name, F: F && F.name, list };
  }
  function makeVisit(force) {
    const pp = people();
    let combos = COMBOS.filter(c => c.every(k => (k !== 'momM' && k !== 'friendM' || pp.M) && (k !== 'momF' && k !== 'friendF' || pp.F)));
    if (ctx.evType && ctx.evType() === 'mom') combos = combos.filter(c => !c.includes('momM') && !c.includes('momF'));   // الحماة لسه جاية في الطريق
    if (ctx.momOut) combos = combos.filter(c => !(c.includes('momM') && ctx.momOut('m')) && !(c.includes('momF') && ctx.momOut('f')));   // حد فيكم عندها في بيتها دلوقتي
    if (!combos.length) combos = [['neighbor'], ['uncle']];
    let ks = typeof force === 'string' && force.split(',').every(k => TYPES[k]) ? force.split(',') : pick(combos);
    const used = new Set(pp.list.map(p => p.model).filter(Boolean));
    const mdl = g => { const all = g === 'f' ? ['rb_f_1', 'rb_f_2', 'rb_f_3', 'rb_f_4', 'rb_f_5'] : ['rb_m_1', 'rb_m_2', 'rb_m_3', 'rb_m_4']; const free = all.filter(m => !used.has(m)); const m = pick(free.length ? free : all); used.add(m); return m; };
    const g = ks.slice(0, 2).map(k => {
      const t = TYPES[k], X = t.names ? pick(t.names) : '';
      const v = { M: pp.M || '', F: pp.F || '', X };
      return { k, n: t.name(vars(v)), g: t.g, m: MOMS[k] || mdl(t.g), dr: t.dr, hun: Math.random() < .6 ? 1 : 0, M: v.M, F: v.F, X };
    });
    return { id: now(), st: 'ring', t: now(), g, next: 0 };
  }
  async function schedule() {
    if (!ctx.inGame() || ctx.place() !== 'home' || raw === undefined) return;
    const force = ctx.params.get('guest');
    if (force !== null && !schedule.forced) {
      schedule.forced = true;
      await net.tx('visit', cur => cur && ['ring', 'in', 'leave'].includes(cur.st) && !ctx.params.has('local') ? undefined : makeVisit(force || true));
      return;
    }
    // من غير ما نكلّم السيرفر كل شوية: بس لو جه وقت الزيارة فعلاً
    if (raw && (['ring', 'in', 'leave'].includes(raw.st) ? now() - (raw.t || 0) < 30 * 60000 : now() < (raw.next || 0))) return;
    await net.tx('visit', cur => {
      const t = now();
      if (!cur) return { st: 'done', next: t + (6 + Math.random() * 5) * 60000 };
      if (['ring', 'in', 'leave'].includes(cur.st)) {
        // زيارة قديمة اتعلّقت (محدش كان أونلاين يقفلها)
        if (t - (cur.t || 0) > 30 * 60000) return { st: 'done', next: t + (20 + Math.random() * 20) * 60000 };
        return undefined;
      }
      if (t < (cur.next || 0)) return undefined;
      return makeVisit(false);
    });
  }

  /* ======================= الشخصيات ======================= */
  function ensureChars() {
    if (!active()) { while (G.length) removeGuest(G.pop()); return; }
    if (G.length && G[0].vid !== V.id) while (G.length) removeGuest(G.pop());
    V.g.forEach((d, i) => {
      if (G[i]) return;
      const c = new ctx.Character({ g: d.g, look: { model: MOMS[d.k] || d.m }, name: d.n });
      const id = 'guest' + i;
      c.root.userData.pick = id; c.speed = 1.55;
      const reg = () => c.root.traverse(o => { if (o.isMesh) { o.userData.item = id; if (!world.pickables.includes(o)) world.pickables.push(o); } });
      c.onModel = reg; reg();
      scene.add(c.root);
      const tag = ctx.makeTag(d.n);
      const g = { i, id, vid: V.id, def: d, char: c, tag, phase: null, bubT: 0 };
      G[i] = g;
      // أول ما الضيوف يظهروا: لو الجرس لسه ضارب جايين من الشارع، وإلا في مكانهم على طول
      if (V.st === 'ring') {
        const [px, pz] = PORCH[i];
        if (now() - V.t < 9000) { c.place(STREET[0] + i * .6, STREET[1], Math.PI); walkTo(g, px, pz, () => c.face(-4, 5)); }
        else { c.place(px, pz, Math.PI); }
        g.phase = 'porch';
      } else if (V.st === 'in') { const m = V.gc && V.gc[i]; if (m && m.p === 'go') { g.cmd = m; g.arr = 1; c.place(m.x, m.z, Math.atan2((m.fx ?? m.x) - m.x, (m.fz ?? m.z + 1) - m.z)); g.phase = 'up'; } else { g.cmd = m || null; g.arr = 1; seatNow(g); } }
      else if (V.st === 'leave') { c.place(PORCH[i][0], PORCH[i][1] + 2, 0); g.phase = 'gone'; c.root.visible = false; }
    });
  }
  function removeGuest(g) {
    if (!g) return;
    scene.remove(g.char.root); g.char.dispose && g.char.dispose(); g.tag.el.remove();
    world.pickables = world.pickables.filter(o => o.userData.item !== g.id);
    delete world.items[g.id];
    ctx.holdProp && ctx.holdProp(g.char, null);
  }
  function walkTo(g, x, z, then) {
    const c = g.char;
    const p = ctx.grid().find(c.pos.x, c.pos.z, x, z);
    if (p) c.walk(p, then); else { c.place(x, z); then && then(); }
  }
  function seatSpot(g) {
    const s = V.seats && V.seats[g.i];
    if (!s) return null;
    const it = world.items[s[0]]; return it && it.spots[s[1]] ? it.spots[s[1]] : null;
  }
  function seatNow(g) {
    const sp = seatSpot(g), c = g.char;
    if (!sp) { c.place(-5, 4.6, 0); g.phase = 'seated'; return; }
    c.place(sp.ax, sp.az); c.setPose('sit', sp); g.phase = 'seated';
  }
  function goIn(g) {
    const sp = seatSpot(g), c = g.char;
    g.phase = 'entering';
    const [x, z] = sp ? [sp.ax, sp.az] : [-5, 4.6];
    setTimeout(() => {
      if (g.phase !== 'entering') return;
      walkTo(g, x, z, () => { if (g.phase !== 'entering') return; if (sp) { c.setPose('sit', sp); sfx('sitSoft', { at: c.pos, vol: .6 }); } g.phase = 'seated'; });
    }, 1400 + g.i * 900);
  }
  // الضيف بيقوم من مكانه لحاجة (يشيل إيلين، يرجّعها، يقعد على الكنبة بيها) والموبايلين بينفذوا نفس الأمر (نسخة 208)
  function order(gi, m) { m = { ...m, t: now() }; const u = { ['gc/' + gi]: m }; if (m.p === 'seat') u['seats/' + gi] = [m.it, m.sp]; net.update('visit', u); if (G[gi]) { if (m.p === 'seat') (V.seats ||= {})[gi] = [m.it, m.sp]; run(G[gi], m); } }
  function run(g, m) {
    if (!m || g.phase === 'gone' || g.phase === 'leaving' || (g.cmd && g.cmd.t >= m.t)) return; g.cmd = m; g.arr = 0; const c = g.char, sit = m.p === 'seat', it = sit && world.items[m.it], sp = it && it.spots[m.sp]; if (sit && !sp) { g.arr = 1; return; }
    const x = sit ? sp.ax : m.x, z = sit ? sp.az : m.z, fin = () => { if (g.cmd !== m) return; g.arr = now(); if (sit) { c.setPose('sit', sp); g.phase = 'seated'; sfx('sitSoft', { at: c.pos, vol: .5 }); } else { c.mode = 'idle'; g.phase = 'up'; if (m.fx !== undefined && Math.hypot(m.fx - c.pos.x, m.fz - c.pos.z) > .05) c.face(m.fx, m.fz); } };
    const was = !!c.pose; c.clearPose(); c.path = []; c.mode = 'idle'; g.phase = 'up'; if (now() - m.t > 15000) { c.place(x, z); c._ease = null; return fin(); }
    if (!sit && Math.hypot(c.pos.x - x, c.pos.z - z) < .12) return void setTimeout(fin, was ? 900 : 60);
    setTimeout(() => { if (g.cmd === m && g.phase === 'up') walkTo(g, x, z, fin); }, was ? 800 : 30);
  }
  // كرسي فاضي للضيف: الأقرب، والكنبة أحسن لو هتقعد جنبه (beside)
  function seatFree(id, sp) {
    const it = world.items[id]; if (!it || !it.spots[sp]) return false; let ok = true; const hit = (o, s, a) => { if (o === id && ((s || 0) === sp || (id === 'sofa' && (a === 'nap' || (s || 0) >= 2)))) ok = false; };
    const d = st(); if (d && d.act) hit(d.obj, d.sp, d.act); ctx.others().forEach(o => o.data?.on && o.data.act && hit(o.data.obj, o.data.sp, o.data.act)); return ok;
  }
  function freeSeat(H, beside) {
    const gi = G.findIndex(g => g && g.char === H), L = []; const mine = (id, sp) => V.g.some((_, j) => j !== gi && V.seats && V.seats[j] && V.seats[j][0] === id && V.seats[j][1] === sp);
    for (const [id, sp] of [['sofa', 0], ['sofa', 1], ['armchair', 0], ['table', 0], ['table', 1], ['table', 2], ['table', 3]]) { if (!seatFree(id, sp) || mine(id, sp)) continue; const s = world.items[id].spots[sp], o = id === 'sofa' ? 1 - sp : undefined, bs = o !== undefined && seatFree('sofa', o) && !mine('sofa', o) ? o : undefined; if (!ctx.grid().freeAt(s.ax, s.az) && !ctx.grid().nearestFree(s.ax, s.az, .5)) continue; L.push([id, sp, bs, Math.hypot(s.ax - H.pos.x, s.az - H.pos.z) + (id === 'table' ? 6 : id === 'armchair' ? 1.5 : 0) - (beside && bs !== undefined ? 20 : 0)]); }
    return L.sort((a, b) => a[3] - b[3])[0] || null;
  }
  const eating = gi => { const s = V && V.srv && V.srv[gi], f = V && V.food && V.food[gi]; return !!((f && now() - f.t < 32000) || (s && now() - s.t < 45000)); };
  const kid = () => ctx.kid && ctx.kid();
  function goOut(g) {
    const c = g.char;
    g.phase = 'leaving';
    ctx.holdProp && ctx.holdProp(c, null);
    c.clearPose(); c.mode = 'idle';
    setTimeout(() => {
      if (g.i === 0 && ctx.frontOpen) ctx.frontOpen(1200);
      walkTo(g, PORCH[g.i][0], PORCH[g.i][1] - .2, () => {
        c.face(STREET[0], STREET[1]);
        setTimeout(() => walkTo(g, STREET[0] + g.i * .6, STREET[1], () => { c.root.visible = false; g.phase = 'gone'; }), 400);
      });
    }, 1800 + g.i * 700);
  }

  /* ======================= الكلام ======================= */
  function say(gi, text, ms = 6500) {
    const g = G[gi]; if (!g || !text) return;
    g.tag.bub.textContent = text; g.tag.bub.classList.remove('hide');
    clearTimeout(g.bubT); g.bubT = setTimeout(() => g.tag.bub.classList.add('hide'), ms);
    if (g.char.mode !== 'sit' && g.char.mode !== 'walk' && Math.random() < .5) { g.char.mode = Math.random() < .5 ? 'laugh' : 'wave'; setTimeout(() => { if (['laugh', 'wave'].includes(g.char.mode)) g.char.mode = 'idle'; }, 1800); }
  }
  // الكلام بيتكتب في الزيارة عشان الاتنين يشوفوه
  function post(gi, text) { if (!text) return; net.set(`visit/say/${gi}`, { x: text, t: now() }); }
  function postMe(text) { if (!text) return; ctx.bubble(me(), text); net.set(`visit/say/p_${uid()}`, { x: text, t: now() }); }
  function onSays(s) {
    for (const [k, v] of Object.entries(s || {})) {
      if (!v || seenSay[k] === v.t) continue;
      const first = seenSay[k] === undefined; seenSay[k] = v.t;
      if (first && now() - v.t > 8000) continue;
      if (k.startsWith('p_')) { const u = k.slice(2); if (u !== uid()) { const o = ctx.others().get(u); o && ctx.bubble(o.char, v.x); } continue; }
      hear('guest' + k, v.x); say(+k, v.x);
    }
  }

  /* ======================= النضافة ======================= */
  function cleanScore() {
    let s = 0;
    const notes = [];
    const ct = cleanT;
    if (ct && now() - ct < 3 * 3600000) s += 12;
    else if (!ct || now() - ct > 24 * 3600000) s -= 6;
    if (world.items.stove?.actions?.[0]?.id === 'trash') { s -= 16; notes.push('burnt'); }
    const mess = ctx.mess();
    if (mess.feathers > 12) { s -= 10; notes.push('feathers'); }
    if (mess.pillows) s -= 5 * mess.pillows;
    if (mess.tidy < .6) s -= Math.round((.6 - mess.tidy) * 30);   // تراب ومواعين (house.js)
    const dirt = Object.keys(world.items).filter(k => k.startsWith('dirt')).length;
    s -= 6 * dirt;
    return { s: Math.max(-14, Math.min(14, s)), notes };
  }

  /* ======================= الأفعال (من اللاعب) ======================= */
  const A = (id, label, x = {}) => ({ id, label, gs: 1, ...x });
  function refresh() {
    const I = world.items;
    for (const id of Object.keys(I)) if (id.startsWith('guest') && !(active() && G[+id.slice(5)])) delete I[id];
    if (I.frontdoor && !(V && V.st === 'ring')) delete I.frontdoor;
    if (!active()) return;
    const h = parse(st().hold);
    if (V.st === 'ring') I.frontdoor = { id: 'frontdoor', dyn: true, name: 'الباب 🚪', actions: [A('open', 'افتح الباب 🚪🔔')], spots: [], x: -4, z: 6.1, ry: 0 };
    G.forEach(g => {
      if (!g) return;
      const d = g.def, a = [];
      if (V.st === 'ring') a.push(A('open', 'افتح الباب 🚪'));
      else if (V.st === 'in' && (g.phase === 'seated' || g.phase === 'up')) {
        const K = kid(), hs = !!(K && K.coo(g.i));   // إيلين في إيده دلوقتي
        if (K) for (const k of K.acts(g.i)) a.push(A(k.id, k.label, k.disabled ? { disabled: true } : {}));
        if (ctx.ai && ctx.ai() && ctx.ai().on()) a.push(A('ai', ctx.ai().label(d.g)));
        if (!(V.gr && V.gr[g.i])) a.push(A('greet', `رحّب ب${d.n} 👋`));
        if (h && h.t === 'cup' && !hs) a.push(A('drink', `قدّم ال${DRINKS[h.d]?.n} ${DRINKS[h.d]?.ic}`));
        if (h && h.t === 'plate' && !hs) a.push(A('food', `قدّم ${h.d ? 'الأكل' : ''} 🍽️`));
        if (!(V.srv && V.srv[g.i]) && !(h && h.t === 'cup')) a.push(A('hint', `${d.n} ${d.g === 'f' ? 'عايزة' : 'عايز'} ${DRINKS[d.dr].n} ${DRINKS[d.dr].ic} (اعمله من البوتاجاز)`, { disabled: true }));
        if (((V.talk && V.talk[g.i]) || 0) < 3) a.push(A('talk', `اقعد اتكلم ${d.g === 'f' ? 'معاها' : 'معاه'} 💬`));
      } else a.push(A('wait', V.st === 'leave' ? 'ماشيين… 👋' : 'داخلين… 🚶', { disabled: true }));
      const m = mood(g.i);
      I[g.id] = { id: g.id, dyn: true, name: `${d.n} ${V.st === 'in' ? moodIc(m) : ''}`, actions: a, spots: [], x: g.char.pos.x, z: g.char.pos.z, ry: 0 };
    });
    // الباب نفسه ينفع يتداس عليه
    if (world.door) { world.door.userData.item = V.st === 'ring' ? 'frontdoor' : undefined; const has = world.pickables.includes(world.door); if (V.st === 'ring' && !has) world.pickables.push(world.door); if (V.st !== 'ring' && has) world.pickables = world.pickables.filter(o => o !== world.door); }
  }
  const parse = h => { if (!h) return null; const [t, d, q, b] = h.split(':'); return { t, d, q: +q || 0, b: +b || 0 }; };
  function act(id, item) {
    const tok = ++flow;
    const gi = item && item.id && item.id.startsWith('guest') ? +item.id.slice(5) : null;
    if (id === 'open') return openDoor(tok);
    if (gi === null || !G[gi]) return;
    if (id[0] === 'k' && kid()) return kid().act(id, gi);
    if (id === 'greet') return greet(gi, tok);
    if (id === 'talk') return talk(gi, tok);
    if (id === 'ai') return ctx.ai().talk(aiAd(gi));   // من مكانه، من غير ما يقوم (نسخة 259)
    if (id === 'drink') return serveDrink(gi, tok);
    if (id === 'food') return serveFood(gi, tok);
  }
  function openDoor(tok) {
    if (!V || V.st !== 'ring') return;
    ctx.walkTo(INSIDE[0], INSIDE[1], async () => {
      const m = me(); m.face(-4, 7); m.act('open'); ctx.publish({ act: 'open', obj: null, face: [-4, 7] });
      sfx('latch', { at: { x: -4, z: 6 } });
      await wait(450); if (tok !== flow) return;
      const seats = pickSeats();
      const cs = cleanScore();
      const r = await net.tx('visit', cur => cur && cur.st === 'ring' ? { ...cur, st: 'in', tIn: now(), host: uid(), wait: Math.round((now() - cur.t) / 1000), seats, clean: cs.s, cn: cs.notes } : undefined);
      ctx.goIdle();
      if (!r.committed) return;
      // باب البيت الحقيقي بيتفتح ويفضل مفتوح لحد ما الضيوف يدخلوا (نسخة 119)
      ctx.frontOpen && ctx.frontOpen(9000);
      const v = r.value;
      v.g.forEach((d, i) => setTimeout(() => post(i, line(i, 'greet')), 500 + i * 1700));
      setTimeout(() => postMe(pick(me().g === 'f' || ctx.myG() === 'f' ? ['أهلاً أهلاً، نورتونا 😍 اتفضلوا', 'يا أهلاً، البيت نوّر 😍', 'اتفضلوا اتفضلوا ❤️'] : ['أهلاً أهلاً، نورتونا 😄 اتفضلوا', 'يا مرحب، البيت نوّر 😄', 'اتفضلوا جوّه 🙏'])), 300);
      toast(`دخّلت ${v.g.map(d => d.n).join(' و')} 🏠 قعّدوهم واعملولهم حاجة يشربوها 🍵☕`, 4000);
    });
  }
  function pickSeats() {
    const busy = new Set();
    const mark = d => { if (d && d.act && d.obj) busy.add(d.obj + ':' + (d.sp || 0)); };
    mark(st()); ctx.others().forEach(o => o.data?.on && mark(o.data));
    const prefs = [['armchair', 0], ['sofa', 1], ['sofa', 0], ['table', 0], ['table', 1]];
    const out = [];
    for (const p of prefs) { if (out.length >= 2) break; if (!world.items[p[0]] || busy.has(p.join(':'))) continue; out.push(p); }
    while (out.length < 2) out.push(['sofa', out.length]);
    return out;
  }
  function front(g) {
    const c = g.char, y = c.yaw;
    if (!c.pose) { const m = me(), a = Math.atan2(m.pos.x - c.pos.x, m.pos.z - c.pos.z); for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const x = c.pos.x + Math.sin(a + k) * .68, z = c.pos.z + Math.cos(a + k) * .68; if (ctx.grid().freeAt(x, z)) return [x, z]; } }   // واقف: من الناحية اللي جاي منها
    const cands = [[c.pos.x + Math.sin(y) * .75, c.pos.z + Math.cos(y) * .75], [c.pos.x + Math.cos(y) * .7, c.pos.z - Math.sin(y) * .7], [c.pos.x - Math.cos(y) * .7, c.pos.z + Math.sin(y) * .7]];
    for (const p of cands) if (ctx.grid().freeAt(p[0], p[1])) return p;
    return ctx.grid().nearestFree(c.pos.x, c.pos.z, 2) || [c.pos.x, c.pos.z + 1];
  }
  function goGuest(gi, tok, then) {
    const g = G[gi]; if (!g) return;
    const [x, z] = front(g);
    ctx.walkTo(x, z, () => { if (tok !== flow) return; me().face(g.char.pos.x, g.char.pos.z); then(g); });
  }
  const meLine = (gi, key) => {
    const d = V.g[gi], f = d.g === 'f';
    const L = {
      greet: f ? ['نورتي يا ${N} 😍', 'أهلاً يا ${N}، وحشتينا ❤️', 'البيت نوّر بيكي يا ${N} 😊'] : ['نورت يا ${N} 😄', 'أهلاً يا ${N}، وحشتنا 🙏', 'البيت نوّر بيك يا ${N} 😊'],
      talk: f ? ['أخبارك إيه يا ${N}؟ 😊', 'طمنينا عليكي يا ${N}', 'إيه الجديد يا ${N}؟'] : ['أخبارك إيه يا ${N}؟ 😄', 'طمنا عليك يا ${N}', 'إيه الأخبار يا ${N}؟'],
      drink: f ? ['اتفضلي يا ${N} ${D}', 'اتفضلي، عملته مخصوص ليكي 😊'] : ['اتفضل يا ${N} ${D}', 'اتفضل، عملته مخصوص ليك 😊'],
      food: f ? ['اتفضلي كُلي يا ${N} 🍽️', 'دوقي الأكل ده يا ${N} 😋'] : ['اتفضل كُل يا ${N} 🍽️', 'دوق الأكل ده يا ${N} 😋'],
    };
    const short = d.k === 'momM' || d.k === 'momF' ? (d.k === 'momM' && ctx.myG() === 'm' || d.k === 'momF' && ctx.myG() === 'f' ? 'ماما' : 'طنط') : d.k === 'neighbor' ? 'طنط' : d.k === 'uncle' ? 'خالو' : d.X || d.n;
    return fill(pick(L[key]), { N: short, D: DRINKS[parse(st().hold)?.d]?.ic || '☕' });
  };
  function greet(gi, tok) {
    goGuest(gi, tok, async g => {
      me().act('wave'); ctx.publish({ act: 'wave', obj: null, face: [g.char.pos.x, g.char.pos.z] });
      postMe(meLine(gi, 'greet'));
      await wait(1500); if (tok !== flow) return;
      const r = await net.tx(`visit/gr/${gi}`, cur => cur ? undefined : uid());
      ctx.goIdle();
      if (r.committed) { post(gi, pick(['تسلم يا حبيبي ❤️', 'ربنا يخليكم يا ولاد 😊', 'البيت منور بأصحابه 😄', 'حبيبي والله 😍'])); ctx.reward({ love: 1, xp: 5 }); }
    });
  }
  function talk(gi, tok) {
    goGuest(gi, tok, async g => {
      me().act('laugh'); ctx.publish({ act: 'laugh', obj: null, face: [g.char.pos.x, g.char.pos.z] });
      postMe(meLine(gi, 'talk'));
      await wait(1700); if (tok !== flow) return;
      const r = await net.tx(`visit/talk/${gi}`, cur => (cur || 0) >= 3 ? undefined : (cur || 0) + 1);
      ctx.goIdle();
      if (r.committed) { post(gi, chatLine(gi)); ctx.reward({ xp: 4 }); }
    });
  }
  function serveDrink(gi, tok) {
    const h = parse(st().hold); if (!h || h.t !== 'cup') return toast('اعمل شاي أو قهوة من البوتاجاز الأول 🍵');
    if (V.srv && V.srv[gi]) return toast(`${V.g[gi].n} ${V.g[gi].g === 'f' ? 'شربت' : 'شرب'} خلاص 😊`);
    goGuest(gi, tok, async g => {
      me().act('give'); ctx.publish({ act: 'give', obj: null, face: [g.char.pos.x, g.char.pos.z] });
      postMe(meLine(gi, 'drink'));
      await wait(1100); if (tok !== flow) return;
      const r = await net.tx(`visit/srv/${gi}`, cur => cur ? undefined : { d: h.d, by: uid(), t: now() });
      ctx.goIdle();
      if (!r.committed) return;
      ctx.publish({ hold: null });
      const right = h.d === V.g[gi].dr;
      setTimeout(() => post(gi, line(gi, right ? 'thanks' : 'wrong')), 1500);
      ctx.reward({ coins: 10, xp: 10 }, `${V.g[gi].n} ${V.g[gi].g === 'f' ? 'خدت' : 'خد'} ال${DRINKS[h.d].n} ${DRINKS[h.d].ic}`);
    });
  }
  function serveFood(gi, tok) {
    const h = parse(st().hold); if (!h || h.t !== 'plate') return toast('اطبخ أكلة واغرفها في طبق الأول 🍳');
    if (h.b > 0) return toast('الطبق ده حد كل منه 😅 اغرف طبق جديد');
    if (V.food && V.food[gi]) return toast(`${V.g[gi].n} ${V.g[gi].g === 'f' ? 'كلت' : 'كل'} خلاص 😊`);
    goGuest(gi, tok, async g => {
      me().act('give'); ctx.publish({ act: 'give', obj: null, face: [g.char.pos.x, g.char.pos.z] });
      postMe(meLine(gi, 'food'));
      sfx('cutlery', { at: g.char.pos });
      await wait(1200); if (tok !== flow) return;
      const r = await net.tx(`visit/food/${gi}`, cur => cur ? undefined : { dish: h.d, q: h.q, by: uid(), t: now() });
      ctx.goIdle();
      if (!r.committed) return;
      ctx.publish({ hold: null });
      setTimeout(() => post(gi, line(gi, h.q >= 2 ? 'foodGood' : h.q >= 1 ? 'foodOk' : 'foodBad')), 5500);
      ctx.reward({ coins: 15 + h.q * 5, xp: 15 }, `${V.g[gi].n} ${V.g[gi].g === 'f' ? 'بتاكل' : 'بياكل'} من أكلكم 🍽️`);
    });
  }
  // شاشة الكلام (ai.js)
  let felt = 0;
  function aiAd(gi) {
    const d = V.g[gi], vid = V.id, inn = () => V && V.id === vid && V.st === 'in' && G[gi] && ['seated', 'up'].includes(G[gi].phase), c = () => G[gi].char, coo = () => !!(kid() && kid().coo(gi));
    const near = () => { const m = me(), g = ctx.grid(); for (const r of [.95, 1.2, 1.5]) for (const k of [0, .6, -.6, 1.2, -1.2, 2, -2, 3.1]) { const a = (m.yaw || 0) + k, x = m.pos.x + Math.sin(a) * r, z = m.pos.z + Math.cos(a) * r; if (g.freeAt(x, z)) return [+x.toFixed(2), +z.toFixed(2)]; } return null; };
    return {
      id: 'guest' + gi, at: () => G[gi] && c().pos, ch: () => G[gi] && c(), kind: d.k, name: d.n, g: d.g, who: { x: d.X },
      here: () => inn() && ctx.place() === 'home' ? '' : `${d.n} ${d.g === 'f' ? 'مشيت' : 'مشي'} خلاص`,
      facts: () => { const f = d.g === 'f', s = V.srv && V.srv[gi], e = V.food && V.food[gi], m = mood(gi), L = [`${f ? 'انتي ضيفة' : 'انت ضيف'} عندهم في البيت، ${f ? 'وصلتي' : 'وصلت'} من ${Math.max(1, Math.round((now() - V.tIn) / 6e4))} دقيقة`]; L.push(s ? `${f ? 'شربتي' : 'شربت'} ${DRINKS[s.d].n} عندهم` : `لسه محدش قدّم${f ? 'لك' : 'لك'} حاجة تشرب${f ? 'يها' : 'ها'}، ونفس${f ? 'ك' : 'ك'} في ${DRINKS[d.dr].n}`); if (e) L.push(`${f ? 'أكلتي' : 'أكلت'} من أكلهم`); else if (d.hun) L.push('جعان' + (f ? 'ة شوية' : ' شوية')); const cl = V.clean ?? 0; L.push(cl >= 6 ? 'البيت نضيف ومترتب' : cl >= -6 ? 'البيت عادي' : 'البيت مكركب'); L.push(m >= 70 ? 'مبسوط' + (f ? 'ة' : '') + ' بالزيارة' : m >= 45 ? 'الزيارة ماشية كويس' : 'متضايق' + (f ? 'ة' : '') + ' شوية من الاستقبال'); if (V.g[1 - gi]) L.push(`قاعد معاكم ${V.g[1 - gi].n} كمان`); if (coo()) L.push('شايل' + (f ? 'ة' : '') + ' طفلهم في حضنك'); return L; },
      acts: () => coo() ? {} : { ...(G[gi].phase === 'seated' ? { come: 'تقوم وتيجي تقف جنبه' } : { sit: 'ترجع تقعد في مكانك' }), leave: 'تستأذن وتمشي من البيت خالص (بس لو قالك امشي أو الزيارة خلصت بوضوح)' },
      run: k => { if (!inn() || coo()) return; if (k === 'leave') return void net.set('visit/ev/go', now()); if (k === 'come') { const p = near(), m = me(); if (p) order(gi, { p: 'go', x: p[0], z: p[1], fx: +m.pos.x.toFixed(2), fz: +m.pos.z.toFixed(2) }); return; } const s = freeSeat(c(), null); if (s) order(gi, { p: 'seat', it: s[0], sp: s[1] }); },
      say: x => post(gi, x), me: x => postMe(x),
      feel: f => { if (now() - felt < (f === 'hurt' ? 5e3 : 15e3)) return; felt = now(); const v = { hurt: -9, forgive: 6, touch: 5, glad: 3 }[f] || 0; net.tx(`visit/ai/${gi}`, cur => Math.max(-24, Math.min(12, (cur || 0) + v))); },
      local: t => setTimeout(() => { if (!inn()) return; const s = V.srv && V.srv[gi]; post(gi, /شكر|نورت|وحشت|اهلا|أهلا|إزيك|ازيك|عامل/.test(t) ? pick(['تسلم يا حبيبي ❤️', 'ربنا يخليكم يا ولاد 😊', 'الحمد لله، بخير طول ما انتو بخير 😊']) : /شاي|قهوة|تشرب/.test(t) && !s ? line(gi, 'ask1') : /أكل|اكل|جعان/.test(t) && !(V.food && V.food[gi]) ? line(gi, 'food1') : chatLine(gi)); }, 200),
    };
  }
  ctx.ai && ctx.ai() && ctx.ai().reg('guests', () => V && V.st === 'in' ? V.g.map((_, i) => aiAd(i)).filter(a => !a.here()) : []);
  function chatLine(gi, r = Math.random) {
    const t = T(gi), pool = [...t.chat];
    if (ctx.baby() && t.baby) pool.push(...t.baby, ...t.baby);
    return fill(pick(pool, r), vars(V.g[gi]));
  }

  /* ======================= المضيف بيحرّك الزيارة ======================= */
  async function hostTick() {
    if (!V || !amHost()) return;
    const t = now();
    if (V.st === 'ring') {
      const s = (t - V.t) / 1000;
      if (s > 26 && !(V.kn > 0)) { await net.set('visit/kn', 1); post(0, line(0, 'knock')); }
      if (s > 55 && !(V.kn > 1)) { await net.set('visit/kn', 2); post(V.g.length > 1 ? 1 : 0, line(V.g.length > 1 ? 1 : 0, 'knock')); }
      if (s > RING_GIVEUP) {
        const r = await net.tx('visit', cur => cur && cur.st === 'ring' && cur.id === V.id ? { ...cur, st: 'leave', tOut: now(), res: 'noanswer' } : undefined);
        if (r.committed) post(0, line(0, 'noAnswer'));
      }
      return;
    }
    if (V.st === 'in') {
      const s = (t - V.tIn) / 1000 / SPD;
      const ev = V.ev || {};
      const mark = k => net.set('visit/ev/' + k, t);
      // تعليق على البيت بعد ما يقعدوا
      if (s > 11 && !ev.clean) {
        await mark('clean');
        const gi = 0, c = V.clean ?? 0;
        let txt = line(gi, c >= 6 ? 'cleanGood' : c >= -6 ? 'cleanOk' : 'cleanBad');
        if ((V.cn || []).includes('feathers')) txt = pick(['إيه الريش ده كله على الأرض؟! انتوا كنتوا بتعملوا إيه؟ 😂🪶', 'هو في فرخة اتدبحت هنا ولا إيه؟ 🐔😂']);
        else if ((V.cn || []).includes('burnt')) txt = pick(['إيه ريحة الحريق دي يا ولاد؟! في حاجة على النار؟ 😳', 'ريحة شياط! الحقوا المطبخ 😱']);
        post(gi, txt);
        return;
      }
      for (let gi = 0; gi < V.g.length; gi++) {
        if (kid() && kid().coo(gi)) continue;   // وإيلين في حضنه مبيطلبش حاجة
        const a = (V.ask && V.ask[gi]) || {}, srv = V.srv && V.srv[gi], food = V.food && V.food[gi];
        if (!srv && !a.d && s > 42 + gi * 8) { await net.set(`visit/ask/${gi}/d`, 1); post(gi, line(gi, 'ask1')); return; }
        if (!srv && a.d === 1 && s > 125 + gi * 10) { await net.set(`visit/ask/${gi}/d`, 2); post(gi, line(gi, 'ask2')); return; }
        if (V.g[gi].hun && !food && !a.f && s > 95 + gi * 10) { await net.set(`visit/ask/${gi}/f`, 1); post(gi, line(gi, 'food1')); return; }
        if (V.g[gi].hun && !food && a.f === 1 && s > 210 + gi * 10) { await net.set(`visit/ask/${gi}/f`, 2); post(gi, line(gi, 'food2')); return; }
      }
      // دردشة كل شوية
      if (s > 20 && t - (ev.chat || 0) > (22 + Math.random() * 14) * 1000) {
        await mark('chat');
        if (V.g.length > 1 && Math.random() < .3) { const p = pick(PAIRS); post(0, p[0]); setTimeout(() => post(1, p[1]), 3200); }
        else { const gi = Math.floor(Math.random() * V.g.length); if (!(kid() && kid().coo(gi))) post(gi, chatLine(gi)); }
        return;
      }
      if (ev.go && t - ev.go > 3500 && !(kid() && kid().bye())) { await leave(); return; }   // استأذن بعد ما حد قاله يمشي في شاشة الكلام
      // وقت المشي
      const allSrv = V.g.every((d, gi) => (V.srv && V.srv[gi]) && (!d.hun || (V.food && V.food[gi])));
      if (((s > 170 && allSrv) || s > 380) && !(kid() && kid().bye())) await leave();   // إيلين بترجعلكم قبل ما يمشي
      return;
    }
    if (V.st === 'leave' && t - (V.tOut || t) > 32000 * Math.max(SPD, .5)) {
      await net.tx('visit', cur => cur && cur.st === 'leave' && cur.id === V.id ? { st: 'done', next: now() + (25 + Math.random() * 20) * 60000, last: { g: cur.g.map(d => d.n), res: cur.res || null, m: cur.mood || null } } : undefined);
    }
  }
  async function leave() {
    const moods = V.g.map((_, gi) => mood(gi));
    const r = await net.tx('visit', cur => cur && cur.st === 'in' && cur.id === V.id ? { ...cur, st: 'leave', tOut: now(), mood: moods } : undefined);
    if (!r.committed) return;
    V.g.forEach((d, gi) => setTimeout(() => post(gi, line(gi, moods[gi] >= 70 ? 'byeGood' : moods[gi] >= 45 ? 'byeOk' : 'byeBad')), 400 + gi * 2200));
    if (ctx.momRate) V.g.forEach((d, gi) => { const w = d.k === 'momM' ? 'm' : d.k === 'momF' ? 'f' : null, dl = Math.round((moods[gi] - 55) / 6); if (w && dl) ctx.momRate(w, dl); });   // زيارتها عندكم بتأثر على رضاها (نسخة 187)
    const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
    const names = V.g.map(d => d.n).join(' و');
    const two = V.g.length > 1, f = V.g.every(d => d.g === 'f');
    const verb = (good) => two ? (good ? 'مشيوا مبسوطين' : 'مشيوا متضايقين') : (good ? (f ? 'مشيت مبسوطة' : 'مشي مبسوط') : (f ? 'مشيت متضايقة' : 'مشي متضايق'));
    const coins = Math.round(avg >= 75 ? 70 : avg >= 55 ? 40 : avg >= 40 ? 15 : 0);
    setTimeout(() => {
      if (avg >= 55) ctx.reward({ coins, xp: 40, love: avg >= 75 ? 4 : 2 }, `${names} ${verb(true)} 😍 +${coins} ج`);
      else ctx.reward({ xp: 10 }, `${names} ${verb(false)} 😤 المرة الجاية اعملوا شاي بسرعة ونضّفوا`);
      net.tx(`album/visit_${ctx.today()}_${V.g.map(d => d.k).join('_')}`, cur => cur ? undefined : { text: avg >= 55 ? `${names} زار${two ? 'ونا' : f ? 'تنا' : 'نا'} ${verb(true)} 😍🏠` : `${names} زار${two ? 'ونا' : f ? 'تنا' : 'نا'} و${verb(false)} 😅`, t: now() });
    }, 1500);
  }

  /* ======================= الصوت والباب ======================= */
  function updateDoor(dt) {
    // باب البيت الحقيقي بقى في doors.js (نسخة 119): هو اللي بيفضل مقفول وقت الجرس ويتفتح لما تفتحوا
    if (!world.door || world.door.parent === null || !world.door.parent) return;
    doorTarget = (V && V.st === 'ring') || (ctx.ringing && ctx.ringing()) ? 0 : 1;
    if (Math.abs(doorK - doorTarget) < .001) return;
    const was = doorK;
    doorK += Math.sign(doorTarget - doorK) * Math.min(Math.abs(doorTarget - doorK), dt * (doorTarget > doorK ? 1.4 : 2.2));
    if (was > .5 && doorK <= .5 && doorTarget === 0) sfx('doorClose', { at: { x: -4, z: 6 }, vol: .5 });
    const e = doorK * doorK * (3 - 2 * doorK);
    // من مقفول (موازي للحيطة) لمفتوح لبرّه
    world.door.rotation.y = DOOR_SHUT + (DOOR_OPEN + Math.PI * 2 - DOOR_SHUT) * e;
    world.door.position.z = 6.06 + (6.55 - 6.06) * e;
  }
  function bells() {
    if (!V || V.st !== 'ring' || ctx.place() !== 'home') { bellN = -1; return; }
    const n = Math.floor((now() - V.t) / 8000);
    if (n === bellN || n > 10) return;
    bellN = n;
    if (n % 3 === 2) sfx('knock', { at: { x: -4, z: 6.3 }, far: 40, vol: 1 });
    else sfx('doorbell', { at: { x: -4, z: 6.1 }, far: 45, near: 6, vol: 1.1 });
    if (n === 0) { toast('🔔 الجرس بيضرب! في حد على الباب', 3500); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch { } }
  }

  /* ======================= لما حد يرمي مخدة على ضيف ======================= */
  function guestHitFx(gi, f) {
    const g = G[gi]; if (!g) return;
    const c = g.char; c._pfHit = performance.now(); c._pfDir = new THREE.Vector3(f.to[0] - f.from[0], 0, f.to[2] - f.from[2]).normalize();
    setTimeout(() => sfx(V && V.g[gi].k.startsWith('friend') ? 'laugh' : 'scream', { g: g.def.g, at: c.pos, vol: .8 }), 250);
  }
  function onGuestHit(gi) {
    if (!V || !V.g[gi]) return;
    net.tx(`visit/hit/${gi}`, cur => (cur || 0) + 1);
    setTimeout(() => post(gi, line(gi, 'hit')), 700);
  }

  /* ======================= زرار الباب ======================= */
  const bar = document.createElement('div'); bar.id = 'doorbar'; bar.dataset.pri = 80; bar.className = 'holdbar coupbar hide'; document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    sfx('click');
    if (b.dataset.d === 'open') return act('open');
    const [k, gi] = b.dataset.d.split(':'); if (G[+gi]) act(k, { id: 'guest' + gi });
  });
  let barSig = '';
  // وقت الجرس: زرار افتح الباب. ولو في إيدك شاي أو أكل والضيوف قاعدين: زرار تقدّمه لمين
  function drawBar() {
    const home = ctx.place() === 'home' && ctx.inGame();
    const h = parse(st().hold);
    const ring = V && V.st === 'ring' && home;
    const serve = !ring && home && V && V.st === 'in' && h && (h.t === 'cup' || (h.t === 'plate' && !h.b)) ? G.filter(g => g && g.phase === 'seated' && !(kid() && kid().coo(g.i)) && !(h.t === 'cup' ? V.srv && V.srv[g.i] : V.food && V.food[g.i])) : [];
    const sig = ring ? 'r' + V.id : serve.length ? 's' + h.t + serve.map(g => g.i).join() : '';
    if (sig === barSig) return; barSig = sig;
    if (!sig) { bar.classList.add('hide'); bar.classList.remove('ring'); dock(bar, false); return; }
    dock(bar, !!ring);
    if (ring) bar.innerHTML = `<b>🔔 ${ctx.esc(V.g.map(d => d.n).join(' و'))} على الباب</b><div><button data-d="open">🚪 افتح</button></div>`;
    else bar.innerHTML = `<b>${h.t === 'cup' ? DRINKS[h.d]?.ic + ' قدّم ال' + DRINKS[h.d]?.n : '🍽️ قدّم الأكل'} للضيوف</b><div>${serve.map(g => `<button data-d="${h.t === 'cup' ? 'drink' : 'food'}:${g.i}">${ctx.esc(g.def.n)}</button>`).join('')}</div>`;
    bar.classList.toggle('ring', !!ring);
    bar.classList.remove('hide');
  }

  /* ======================= كل فريم ======================= */
  const CLEAN_ACTS = ['dishes', 'clean', 'laundry', 'gather'];
  function update(dt) {
    if ((refreshT -= dt) <= 0) {
      refreshT = .5; refresh(); drawBar();
      // أي تنضيف بيتحسب (مواعين، غسيل، تنضيف) عشان الضيوف يلاحظوا
      const a = st().act;
      if (CLEAN_ACTS.includes(a) && now() - cleanPub > 60000) { cleanPub = now(); net.set('house/cleanT', now()); }
    }
    if ((tickT -= dt) <= 0) { tickT = 1.5; schedule().catch(() => { }); hostTick().catch(() => { }); }
    updateDoor(dt);
    bells();
    const home = ctx.place() === 'home';
    G.forEach(g => {
      if (!g) return;
      const c = g.char;
      const vis = home && g.phase !== 'gone';
      c.root.visible = vis;
      if (!vis) { g.tag.el.style.display = 'none'; ctx.holdProp && ctx.holdProp(c, null); return; }
      c.update(dt);
      const vl = voiceLevel('guest' + g.i); if (vl !== null) g.vo = .5; if (g.vo > 0) { g.vo -= dt; face(c, { jaw: vl === null ? 0 : .02 + vl * .34, smile: .3 }, dt); }   // بيتكلم بصوت
      // لو اتضرب بمخدة بيتزق لورا شوية
      if (c._pfHit && c.lean) { const k = (performance.now() - c._pfHit) / 1000; if (k > .9) c._pfHit = 0; else { const a = Math.sin(Math.min(1, k / .12) * Math.PI / 2) * Math.exp(-k * 3.5) * .5; try { c.lean('Bip01_Spine1', c._pfDir, a * .6); c.lean('Bip01_Head', c._pfDir, a); } catch { } } }
      const it = world.items[g.id]; if (it) { it.x = c.pos.x; it.z = c.pos.z; }
      // الشاي والأكل في إيد الضيف
      let hold = null;
      c._eats = false;
      const s = V && V.srv && V.srv[g.i], f = V && V.food && V.food[g.i];
      if (V && V.st === 'in' && g.phase === 'seated') {
        if (f && now() - f.t < 32000) hold = `plate:${f.dish}:${f.q || 0}:${Math.min(2, Math.floor((now() - f.t) / 10000))}`;
        else if (s && now() - s.t < 45000) hold = 'cup:' + s.d;
        c._sipping = !!(hold && hold.startsWith('cup') && Math.sin((now() - (s?.t || 0)) / 1000 * .9) > .55);
        c._eats = !!(hold && hold.startsWith('plate'));   // بياكل بالمعلقة بجد (نسخة 151)
        // صوت الأكل
        if (f && now() - f.t < 30000) { const n = Math.floor((now() - f.t) / 5000); if (n !== g.bite) { g.bite = n; sfx('crunch', { at: c.pos, vol: .5 }); } }
      }
      ctx.holdProp && ctx.holdProp(c, hold ? parse(hold) : null);
      const sc = ctx.screenOf(c);
      const on = sc.vis;
      if (g.tag.el._d !== (on ? '' : 'none')) { g.tag.el._d = on ? '' : 'none'; g.tag.el.style.display = g.tag.el._d; }
      if (on) g.tag.el.style.transform = `translate3d(${Math.round(sc.x)}px, ${Math.round(sc.y)}px, 0) translate(-50%,-100%)`;
      const ic = V && V.st === 'in' && (g.phase === 'seated' || g.phase === 'up') ? (hold ? (hold.startsWith('cup') ? DRINKS[s.d].ic : '😋') : moodIc(mood(g.i))) : V && V.st === 'ring' ? '🔔' : '';
      if (g.tag.emo.textContent !== ic) g.tag.emo.textContent = ic;
    });
  }
  function onVisit(v) {
    raw = v || null;
    const prev = V;
    V = v && ['ring', 'in', 'leave'].includes(v.st) ? v : null;
    if (prev && V && prev.id !== V.id) { seenSay = {}; }
    if (!V) { lastSt = null; ensureChars(); return; }
    ensureChars();
    if (lastSt === 'ring' && V.st === 'in') G.forEach(g => g && goIn(g));
    else if (V.st === 'in' && V.gc) G.forEach(g => g && g.phase !== 'entering' && run(g, V.gc[g.i]));
    if (lastSt === 'in' && V.st === 'leave') G.forEach(g => g && goOut(g));
    if (lastSt === 'ring' && V.st === 'leave') G.forEach(g => g && goOut(g));
    lastSt = V.st;
    onSays(V.say);
    refreshT = 0;
  }
  net.on('visit', onVisit);
  net.on('house/cleanT', v => { cleanT = v || 0; });

  return {
    act, update,
    marks: want => { if (V && V.st === 'ring' && ctx.place() === 'home') want.set('frontdoor', '🔔'); },
    walkers: () => G.filter(g => g && g.char.root.visible).map(g => g.char),
    chars: () => G.filter(g => g && g.phase === 'seated' && g.char.root.visible).map(g => ({ i: g.i, char: g.char, name: g.def.n, g: g.def.g })),
    guestHitFx, onGuestHit,
    // لإيلين (kidguest.js)
    ready: () => raw !== undefined, char: i => (G[i] && G[i].char) || null, post, postMe, amHost, eating, order, freeSeat, seatFree: (id, sp) => !!V && seatFree(id, sp) && !V.g.some((_, j) => V.seats && V.seats[j] && V.seats[j][0] === id && V.seats[j][1] === sp && G[j] && G[j].phase === 'seated'),
    go: (gi, then) => goGuest(gi, ++flow, then), arrived: i => !!(G[i] && G[i].arr), standing: i => !!(G[i] && G[i].phase === 'up'), idleFor: i => now() - Math.max(G[i]?.cmd?.t || 0, G[i]?.arr || 0) - (G[i]?.cmd?.w || 0), seat: i => G[i] ? seatSpot(G[i]) : null, seated: i => G[i]?.phase === 'seated',
    sitter: (id, sp) => { if (!V || V.st !== 'in') return null; const g = G.find(g => g && g.phase !== 'gone' && g.phase !== 'up' && V.seats && V.seats[g.i] && V.seats[g.i][0] === id && V.seats[g.i][1] === sp); return g ? g.def : null; },
    info: () => V,
    momIn: k => !!(V && ['ring', 'in', 'leave'].includes(V.st) && (V.g || []).some(d => k ? d.k === k : d.k === 'momM' || d.k === 'momF')),
  };
}
