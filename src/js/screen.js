/* سرعة شاشة الزبون (60 أو 120 أو 144)، ودقة الرسم المناسبة لكرت الشاشة تبعه.
   الهدف: الحركة على أعلى فريمات بتعطيها الشاشة. إذا الجهاز ضعيف بتخف الدقة شوي بدل ما يعلّق. */

/* real: السرعة اللي عم نشوفها فعلاً. gap: نفسها بس مش أبطأ من 60، عليها بنحسب قديش مسموح للرسم ياخد وقت */
export const screen = { real: 1 / 60, gap: 1 / 60, full: /[?&]hq\b/.test(location.search) };

/* أحسن معدّل لـ 20 إطار ورا بعض. إطار لحاله ما بيكفي: الآيفون بوضع توفير الطاقة بيوقف عند 30، وإطاراته مش منتظمة */
let sum = 0, count = 0, seen = false;
function rate(dt) {
  if (dt <= 0 || dt > .09) { sum = count = 0; return; }
  sum += dt; if (++count < 20) return;
  const mean = sum / count; sum = count = 0;
  if (!seen || mean < screen.real) { seen = true; screen.real = mean; screen.gap = Math.min(.017, Math.max(.0055, mean)); }
}
(function () {
  let n = 0, last = 0;
  requestAnimationFrame(function tick(t) {
    if (last) rate((t - last) / 1000); last = t;
    if (++n < 42) requestAnimationFrame(tick);
  });
})();

/* ms: وقت رسم الإطار بالدقة الكاملة. بترجع نسبة الدقة من .42 لـ 1 */
export function quality(ms) {
  if (screen.full) return 1;
  const fast = Math.sqrt(screen.gap * 700 / ms);
  if (fast >= 1) return 1;
  if (screen.gap < .012 && fast >= .75) return fast;     /* شاشة سريعة: تخفيف بسيط وبنكسب ضعف الفريمات */
  return Math.min(1, Math.max(.42, Math.sqrt(11.7 / ms)));
}

/* أسرع وقت من كم محاولة: رسمة كاملة وبنستنى كرت الشاشة يخلصها */
const px = new Uint8Array(4);
export function cost(gl, draw, tries) {
  let best = 1e3;
  for (let i = 0; i < tries; i++) { const t = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); best = Math.min(best, performance.now() - t); if (best > 90) break; }
  return best;
}

/* بيراقب الحركة وهي شغّالة: إذا نص الإطارات تأخرت بينادي slow. وإذا طلع كرت الشاشة مش السبب بنبطّل نفحص */
export function watch(slow) {
  let d = [], calls = 0;
  return {
    add(dt) {
      rate(dt);
      if (calls > 6 || document.hidden || screen.full) return;
      d.push(dt); if (d.length < 40) return;
      const mid = d.sort((a, b) => a - b)[20]; d = [];
      if (mid > Math.min(screen.real * 1.3, .0215)) calls += slow() ? 1 : 4;
    },
    reset() { d = []; sum = count = 0; }
  };
}
