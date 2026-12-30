// 🎮 بلايستيشن بيت الحبايب: نفس ماتش وسباق جهاز الألعاب، بينزل أول ما حد يفتحه (نسخة 224)
import { initHub } from './hub.js?v=249';
const GAMES = {
  ball: { n: 'ماتش كورة ضد بعض', ic: '⚽', d: 'كل واحد كابتن فريق', d1: 'إنت وفريقك ضد الكمبيوتر', min: 1, keep: 1, pack: 'console', tv: 1 },
  ballt: { n: 'ماتش مع بعض', ic: '🤝', d: 'إنتوا الاتنين فريق واحد ضد الكمبيوتر', min: 2, keep: 1, pack: 'console', tv: 1, two: 1 },
  race: { n: 'سباق الواحة', ic: '🏎️', d: '3 لفات، ومعاكم عربيتين كمبيوتر', d1: '3 لفات ضد 3 عربيات كمبيوتر', min: 1, keep: 1, pack: 'console', tv: 1 },
};
export const open = ctx => initHub(ctx, GAMES);
