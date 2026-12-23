/* سرعة شاشة الزبون (60 أو 120 أو 144)، ودقة الرسم المناسبة لكرت الشاشة تبعه.
   الهدف: الحركة على أعلى فريمات بتعطيها الشاشة. إذا الجهاز ضعيف بتخف الدقة شوي بدل ما يعلّق. */
export const screen = { gap: 1 / 60, full: /[?&]hq\b/.test(location.search) };

(function () {
  let n = 0, last = 0; const d = [];
  requestAnimationFrame(function tick(t) {
    if (last) d.push(t - last); last = t;
    if (++n < 30) requestAnimationFrame(tick);
    else { d.sort((a, b) => a - b); screen.gap = Math.min(17, Math.max(5.5, d[2])) / 1000; } /* أسرع الإطارات، لأنه أول الصفحة بيكون مشغول */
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

/* بيراقب الحركة وهي شغّالة: إذا نص الإطارات تأخرت عن الشاشة بينادي slow */
export function watch(slow) {
  let d = [], calls = 0, fast = 0;
  return {
    add(dt) {
      if (dt > .0055 && dt < screen.gap * .75 && ++fast > 8) { fast = 0; screen.gap = dt; } /* الشاشة طلعت أسرع من اللي حسبناه */
      if (calls > 6 || document.hidden || screen.full) return;
      d.push(dt); if (d.length < 40) return;
      const mid = d.sort((a, b) => a - b)[20]; d = [];
      if (mid > screen.gap * 1.3) { calls++; slow(); }
    },
    reset() { d = []; }
  };
}
