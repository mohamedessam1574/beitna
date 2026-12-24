// 🏠 نوع البيت (نسخة 178): بيت حبايب زي ما هو، أو بيت صحاب (بنات أو ولاد أو مع بعض).
// بيت الصحاب مفيهوش حب ولا جواز ولا نونة، ولكل واحد فيه سرير ودولاب باسمه. كل كوده في group.js وبينزل لبيوت الصحاب بس،
// فبيت الحبايب بيفتح بنفس السرعة. النوع بيتكتب مرة واحدة وقت ما البيت بيتعمل (meta/kind) ومبيتغيرش، والبيوت القديمة مفيهاش نوع فهي بيوت حبايب.
export const K = { fr: false, t: '', cap: 0, api: null };
export const CAP = 6;   // أكبر عدد في بيت الصحاب
export const NAMES = { g: 'بيت صاحبات', b: 'بيت صحاب', x: 'بيت صحاب' };
// الكلام في بيت الصحاب بيعدّي من هنا (group.js بيحط القاموس)
export const kt = s => K.api && typeof s === 'string' ? K.api.text(s) : s;
const get = () => { try { return JSON.parse(localStorage.getItem('beitna_kinds') || '{}') || {}; } catch { return {}; } };
export const kindOf = code => get()[code];   // '' حبايب، 'g' 'b' 'x' صحاب، undefined لسه منعرفش
export function saveKind(code, t) { try { const m = get(); m[code] = t || ''; localStorage.setItem('beitna_kinds', JSON.stringify(m)); } catch { } }
// داخلين بيت: نوعه إيه؟ محفوظ على الموبايل بعد أول مرة
export async function readKind(net, code) {
  const s = kindOf(code); if (s !== undefined && !net.offline) return s;
  const m = net.offline ? net._get('meta') : await Promise.race([net.once('meta'), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 9000))]);
  const t = m && ['g', 'b', 'x'].includes(m.kind) ? m.kind : ''; saveKind(code, t); return t;
}
export const fits = (t, g) => !t || t === 'x' || (t === 'g') === (g === 'f');
