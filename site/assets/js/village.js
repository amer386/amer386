/* مشهد القرية: البئر السطحي مبني على الأرض وحواليه الأطفال. مع النزول الكاميرا بتقرّب، واللوحة بتطلع من مكانها على البئر وبتلف باتجاه الزبون، وبيكتب عليها الاسم */
(function () {
  var sec = document.getElementById('story'); if (!sec || !sec.classList.contains('vil')) return;
  var $ = function (q) { return sec.querySelector(q); }, $$ = function (q) { return [].slice.call(sec.querySelectorAll(q)); };
  var stage = $('.v-stage'), cam = $('.v-cam'), dark = $('.v-dark'), pl = $('.v-plq'), nm = $('.v-name'), nm2 = $('.v-name2'), inp = $('#heroName'), steps = $$('.v-step'), hint = $('.v-hint'), ink = $('.v-ink'), mar = $('.v-mar'), img = $('.v-cam img'), crop = 1;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) sec.classList.add('is-calm');
  var IW = 16 / 9, W = 0, H = 0, mob = false, textX = 1e5, secT = 0, secH = 1, cur = 0, aim = 0, last = 0, raf = 0, arrive = 1, stepNow = -1;
  /* زوايا اللوحة بالصورة (نسبة من عرض الصورة وارتفاعها): فوق يسار، فوق يمين، تحت يمين، تحت يسار */
  var QUAD = [.5352, .5944, .6227, .5556, .6223, .7507, .5357, .8160], PW = 600, PH = 423;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, lerp = function (a, b, t) { return a + (b - a) * t; }, ss = function (a, b, v) { v = cl((v - a) / (b - a)); return v * v * v * (v * (v * 6 - 15) + 10); };

  function size() {
    W = stage.clientWidth; H = stage.clientHeight; mob = W < 961 && W / H < 1.25; secT = sec.offsetTop; textX = mob ? 1e5 : $('.v-text').offsetLeft; secH = Math.max(1, sec.offsetHeight - H); crop = /scene-m/.test(img.currentSrc) ? .78125 : 1; cam.style.width = 1000 * crop + 'px'; cam.style.height = 1000 / IW + 'px'; paint();
  }
  /* نقطة من الصورة (u,v) على نقطة من الشاشة (x,y) وعرض الصورة w */
  function keys() {
    var c = Math.max(H * IW, W);
    if (mob) { var h = Math.max(H * .56, W * 1.18), w = h * IW, y = H * .31; return [[.40, .53, W * .5, y, w], [.44, .57, W * .5, y, w * 1.22], [.577, .68, W * .5, y, w * 1.75]]; }
    var x = W * .31, w0 = Math.max(H * IW * 1.02, (W - x) / .625); /* طرف اللوحة ما بيلمس الكلام */ var free = function (u, w) { return Math.min(x, textX - 34 - (.6227 - u) * w); };
    return [[.375, .50, free(.375, w0), H * .5, w0], [.44, .56, free(.44, w0 * 1.24), H * .5, w0 * 1.24], [.577, .68, x, H * .5, w0 * 1.9]];
  }
  function mix(a, b, t) { return a.map(function (v, i) { return i === 4 ? v * Math.pow(b[4] / v, t) : lerp(v, b[i], t); }); }
  function quad(q) {
    var x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3], x2 = q[4], y2 = q[5], x3 = q[6], y3 = q[7], dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D;
    return 'matrix3d(' + [(x1 - x0 + g * x1) / PW, (y1 - y0 + g * y1) / PW, 0, g / PW, (x3 - x0 + h * x3) / PH, (y3 - y0 + h * y3) / PH, 0, h / PH, 0, 0, 1, 0, x0, y0, 0, 1].map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }
  function paint() {
    if (!W) return; var p = cur, K = keys(), a = ss(0, .46, p), b = ss(.50, .80, p), v = mix(mix(K[0], K[1], a), K[2], b), back = 1 - Math.pow(1 - arrive, 3);
    v[4] *= 1 + .38 * (1 - back);
    var w = v[4], h = w / IW, x = v[2] - v[0] * w, y = v[3] - v[1] * h;
    cam.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + (w / 1000).toFixed(5) + ')';
    /* اللوحة: من مكانها بالصورة لقدّام الزبون */
    var f = ss(.54, .82, p), fw = mob ? Math.min(W - 36, 560, (H * .5 - 70) * PW / PH) : Math.min(W * .50, (H - 190) * PW / PH, 900), fh = fw * PH / PW, fx = v[2] - fw / 2, fy = (mob ? H * .315 : H * .52) - fh / 2, F = [fx, fy, fx + fw, fy, fx + fw, fy + fh, fx, fy + fh];
    var q = QUAD.map(function (z, i) { return i % 2 ? y + z * h : x + z * w; }), Q = q.map(function (z, i) { return lerp(z, F[i], f); });
    pl.style.transform = ink.style.transform = quad(Q); var on = ss(.18, .30, p), fly = cl(f * 5); ink.style.opacity = (on * (1 - fly)).toFixed(3); mar.style.opacity = fly.toFixed(3); pl.style.opacity = on.toFixed(3); pl.classList.toggle('is-out', f > .35);
    dark.style.opacity = (ss(.54, .80, p) * .80).toFixed(3);
    var s = p < .24 ? 0 : p > .29 && p < .55 ? 1 : p > .70 ? 2 : -2; if (calm) s = 2;
    if (s !== stepNow) { stepNow = s; steps.forEach(function (e, i) { e.classList.toggle('is-on', i === s); e.inert = i !== s; }); hint.classList.toggle('is-off', s !== 0); if (s === 2) shine(); }
  }
  function frame(now) { raf = 0; var dt = Math.min(.1, (now - last) / 1000 || .016); last = now; cur += (aim - cur) * (1 - Math.exp(-dt * (window.__lenis ? 16 : 11))); if (Math.abs(aim - cur) < .0003) cur = aim; paint(); if (cur !== aim) wake(); }
  function wake() { if (raf) return; if (performance.now() - last > 300) last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  function scroll() { aim = calm ? 1 : cl((scrollY - secT) / secH); if (aim !== cur) wake(); }

  /* ===== الاسم ===== */
  var DUA = /\s*((?:رحم|حفظ)(?:ه|ها|هما|هم|هن)\s*الله)\s*$/, NAMES = ['والدي الغالي', 'أمي الحبيبة', 'جدتي رحمها الله'], ni = 0, demo = 0, live = false, done = 0, bookName = document.getElementById('bookName');
  function show(t) { var d = (t.match(DUA) || [])[1] || '', n = d ? t.replace(DUA, '') : t; if (d && !n) { n = d; d = ''; } nm.textContent = n || 'اسم من تحب'; nm2.textContent = d; pl.classList.toggle('is-empty', !t); pl.classList.toggle('has-two', !!d); var L = Math.max(n.length, d.length); pl.style.setProperty('--fs', (L <= 11 ? 74 : L <= 16 ? 60 : L <= 24 ? 44 : L <= 36 ? 32 : 24) + 'px'); }
  function shine() { pl.classList.remove('is-shine'); void pl.offsetWidth; pl.classList.add('is-shine'); }
  function type(n, k) { if (live) return; if (k <= n.length) { show(n.slice(0, k)); demo = setTimeout(type, 100 + Math.random() * 80, n, k + 1); } else { shine(); demo = setTimeout(erase, 4200, n, n.length); } }
  function erase(n, k) { if (live) return; if (k > 0) { show(n.slice(0, k - 1)); demo = setTimeout(erase, 38, n, k - 1); } else { ni = (ni + 1) % NAMES.length; demo = setTimeout(type, 450, NAMES[ni], 1); } }
  function start(ms) { live = false; clearTimeout(demo); if (calm) { show(NAMES[0]); return; } demo = setTimeout(type, ms, NAMES[ni], 1); }
  inp.addEventListener('input', function () { var t = inp.value.trim(); live = true; clearTimeout(demo); clearTimeout(done); show(t); if (t) done = setTimeout(shine, 600); if (bookName && bookName.value !== inp.value) { bookName.value = inp.value; bookName.dispatchEvent(new Event('input')); } });
  inp.addEventListener('focus', function () { if (!inp.value.trim()) { live = true; clearTimeout(demo); show(''); } });
  inp.addEventListener('blur', function () { if (!inp.value.trim()) start(1800); });
  $('.v-form').addEventListener('submit', function (e) { e.preventDefault(); inp.blur(); var el = document.querySelector('#book'); if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 }); else el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
  if (bookName) { if (bookName.value) bookName.value = ''; bookName.addEventListener('input', function (e) { if (e.isTrusted) { inp.value = bookName.value; live = !!bookName.value.trim(); if (live) { clearTimeout(demo); show(bookName.value.trim()); } else start(1500); } }); }

  /* الكرة الأرضية بتنادي هون وهي بتفتح الدايرة */
  window.__village = { arrive: function (z) { if (arrive === z) return; arrive = z; paint(); }, seek: function (p) { cancelAnimationFrame(raf); raf = 0; cur = aim = p; paint(); }, show: show };
  if (!img.complete) img.addEventListener('load', size);
  size(); scroll(); start(900); cur = aim; paint();
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', function () { size(); scroll(); }); if (window.ResizeObserver) new ResizeObserver(function () { size(); scroll(); }).observe(document.body);
})();
