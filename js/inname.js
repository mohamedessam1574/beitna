// مين بينادي مين (نسخة 187): أمه هو، وحماتها هي
export const mine = (w, g) => (w === 'm') === (g !== 'f');
export const callHer = (w, g) => mine(w, g) ? 'ماما' : g === 'f' ? 'طنط' : 'حماتك', callHim = (w, g) => mine(w, g) ? 'بابا' : 'عمو';
