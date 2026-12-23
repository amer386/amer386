/* مشهد القرية: البئر السطحي على الأرض وحواليه الأطفال. مع النزول الكاميرا بتقرّب وبتلف خفيف حواليه */
import { quality, cost, watch } from './screen.js';
import { depth } from './depth.js';

(function () {
  var sec = document.getElementById('story'); if (!sec || !sec.classList.contains('vil')) return;
  var $ = function (q) { return sec.querySelector(q); }, stage = $('.v-stage'), cam = $('.v-cam'), img = $('.v-cam img'), cv = $('.v-gl'), steps = [].slice.call(sec.querySelectorAll('.v-step')), hint = $('.v-hint');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) sec.classList.add('is-calm');
  var IW = 16 / 9, W = 0, H = 0, mob = false, textX = 1e5, secT = 0, secH = 1, cur = 0, aim = 0, last = 0, raf = 0, arrive = 1, stepNow = -1, crop = 1, mx = -1, mxs = -1, vis = false, D3 = null, q = 1;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, lerp = function (a, b, t) { return a + (b - a) * t; }, ss = function (a, b, v) { v = cl((v - a) / (b - a)); return v * v * v * (v * (v * 6 - 15) + 10); };

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; if (!W) return; mob = W < 961 && W / H < 1.25; secT = sec.offsetTop; secH = Math.max(1, sec.offsetHeight - H); textX = mob ? 1e5 : $('.v-text').offsetLeft;
    crop = /scene-m/.test(img.currentSrc) ? .78125 : 1; cam.style.width = 1000 * crop + 'px'; cam.style.height = 1000 / IW + 'px'; paint();
  }
  /* نقطة من الصورة (u,v) على نقطة من الشاشة (x,y) وعرض الصورة w */
  function keys() {
    if (mob) { var h = Math.max(H * .57, W * 1.18), w = h * IW, y = H * .31; return [[.40, .53, W * .5, y, w], [.42, .555, W * .5, y, w * 1.16]]; }
    var x = W * .31, w0 = Math.max(H * IW * 1.03, (W - x) / .625), free = function (u, k) { return Math.min(x, textX - 34 - (.6227 - u) * k); }; /* طرف اللوحة ما بيلمس الكلام */
    return [[.375, .51, free(.375, w0), H * .5, w0], [.42, .55, free(.42, w0 * 1.15), H * .5, w0 * 1.15]];
  }
  function paint() {
    if (!W) return; var p = cur, K = keys(), a = ss(.08, 1, p), v = K[0].map(function (z, i) { return i === 4 ? z * Math.pow(K[1][4] / z, a) : lerp(z, K[1][i], a); }), back = 1 - Math.pow(1 - arrive, 3);
    v[4] *= 1 + .38 * (1 - back); var w = v[4], h = w / IW, x = v[2] - v[0] * w, y = v[3] - v[1] * h;
    if (D3 && D3.on) { var d = Math.min(devicePixelRatio || 1, 2); d = Math.min(Math.max(d, mob ? 1 : 1.25), Math.sqrt((mob ? 1.4e6 : 3.2e6) / (W * H))) * q; D3.size(W, H, d); D3.draw(x, y, w, h, d, /* الكاميرا بتلف باتجاه واحد، والماوس بيزيدها شوي */ lerp(.002, .031, a) + (mxs * .5 + .5) * .008, 0, lerp(.01, .17, a), v[0], v[1]); }
    else cam.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + (w / 1000).toFixed(5) + ')';
    var s = calm ? 1 : p < .52 ? 0 : p > .59 ? 1 : -2;
    if (s !== stepNow) { stepNow = s; steps.forEach(function (e, i) { e.classList.toggle('is-on', i === s); e.inert = i !== s; }); hint.classList.toggle('is-off', s !== 0); }
  }
  /* الدقة على قد كرت الشاشة. وإذا حتى أقل دقة ثقيلة عليه بنرجع للصورة العادية، بتضل ناعمة */
  function tune() {
    if (!D3 || !D3.on) return false; var ms = cost(D3.gl, paint, 3), n = quality(ms / (q * q)); if (n <= .42 && q <= .42 && ms > 15) { D3.off(); D3 = null; paint(); return true; }
    if (Math.abs(n - q) <= .06) return false; q = n; paint(); return true;
  }
  var eye = watch(tune);
  function frame(now) {
    raf = 0; var dt = Math.min(.1, (now - last) / 1000 || .016); last = now; if (D3 && D3.on) eye.add(dt); cur += (aim - cur) * (1 - Math.exp(-dt * 16)); if (Math.abs(aim - cur) < .0003) cur = aim;
    mxs += (mx - mxs) * (1 - Math.exp(-dt * 4)); if (Math.abs(mx - mxs) < .002) mxs = mx; paint(); if (cur !== aim || mxs !== mx) wake();
  }
  function wake() { if (raf) return; if (performance.now() - last > 300) last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  function scroll() { aim = calm ? .6 : cl((scrollY - secT) / secH); if (aim !== cur) wake(); }

  /* الكرة الأرضية بتنادي هون وهي بتفتح الدايرة */
  window.__village = { arrive: function (z) { if (arrive === z) return; arrive = z; paint(); }, get q() { return q; }, seek: function (p, m) { cancelAnimationFrame(raf); raf = 0; cur = aim = p; mx = mxs = m == null ? -1 : m; paint(); }, get deep() { return !!(D3 && D3.on); } };
  if (!img.complete) img.addEventListener('load', size);
  size(); scroll(); cur = aim; paint();
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', function () { size(); scroll(); }); if (window.ResizeObserver) new ResizeObserver(function () { size(); scroll(); }).observe(document.body);
  if (!calm && cv) {
    var save = navigator.connection && navigator.connection.saveData, go = function () { if (!D3 && !save) D3 = depth(cv, img, function () { tune(); paint(); }); };
    if (document.readyState === 'complete') setTimeout(go, 600); else addEventListener('load', function () { setTimeout(go, 600); }, { once: true });
    cv.addEventListener('webglcontextlost', function () { D3 = null; paint(); });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(sec);
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !vis) return; mx = e.clientX / innerWidth * 2 - 1; wake(); }, { passive: true });
  }
})();
