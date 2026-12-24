// كل جسم في اللعبة بيتسجّل هنا لوحده أول ما يتعمل (شخصية، ضيف، قطة، كلب، ناس الخروجات)، عشان محدش يدخل في حد (apart.js، نسخة 167)
const refs = [], WR = typeof WeakRef === 'function' ? WeakRef : class { constructor(o) { this.o = o; } deref() { return this.o; } };
export const addBody = o => { refs.push(new WR(o)); return o; };
export function eachBody(fn) { let n = 0; for (let i = 0; i < refs.length; i++) { const o = refs[i].deref(); if (!o) continue; refs[n++] = refs[i]; fn(o); } refs.length = n; }
export const CROWDS = new Set();   // مجموعات الناس الخفيفة (crowd.js)
