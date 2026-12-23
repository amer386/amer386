/* الافتتاحية: بئر ثلاثي الأبعاد بيلف مع النزول، وبعدها الكاميرا بتقرّب على اللوحة والزبون بيكتب الاسم */
(function () {
  var hero = document.getElementById('story'); if (!hero) return;
  var $ = function (q) { return hero.querySelector(q); }, $$ = function (q) { return Array.prototype.slice.call(hero.querySelectorAll(q)); };
  var cv = $('.t-cv'), ctx = cv.getContext('2d'), art = $('.t-art'), pl = $('.d-plaque'), nm = $('.d-name'), dust = $('.d-dust'), inp = $('#heroName'), steps = $$('.t-step'), hint = $('.t-hint');
  var Q = window.THABAT_TURN, N = Q.length, END = .86;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 760px)').matches;
  var save = navigator.connection && navigator.connection.saveData, DIR = 'assets/img/turn/' + (small ? 'm' : 'd') + '/';
  var url = function (i) { return DIR + (i < 10 ? '0' : '') + i + '.webp'; };
  var blobs = [], bmps = {}, busy = {}, cur = calm ? N - 1 : 0, aim = cur, drawn = -1, raf = 0, last = 0, vis = true, W = 0, stepNow = -1, parts = [];
  if (calm) hero.classList.add('is-calm');

  /* ===== الصور: بتتحمّل بالخلفية، وبنفك بس اللي حوالين اللقطة الحالية عشان ما يصير تعليق ===== */
  function get(i) { if (blobs[i]) return Promise.resolve(blobs[i]); return fetch(url(i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return (blobs[i] = b); }); }
  function open(i) {
    if (i < 0 || i >= N || bmps[i] || busy[i] || !blobs[i]) return; busy[i] = 1;
    createImageBitmap(blobs[i]).then(function (b) { busy[i] = 0; if (Math.abs(i - cur) > 16) { b.close(); return; } bmps[i] = b; if (Math.abs(i - cur) < 1.5) drawn = -1; wake(); }, function () { busy[i] = 0; });
  }
  function near() {
    var c = Math.round(cur), d = aim >= cur ? 1 : -1, k;
    for (k = 0; k <= 9; k++) { open(c + k * d); if (k < 4) open(c - k * d); }
    for (k in bmps) if (Math.abs(k - c) > 14) { bmps[k].close(); delete bmps[k]; }
  }
  function load() {
    var order = [], seen = {}, add = function (i) { if (!seen[i]) { seen[i] = 1; order.push(i); } };
    [0, N - 1].forEach(add); [12, 6, 3, save ? 3 : 1].forEach(function (s) { for (var i = 0; i < N; i += s) add(i); });
    var next = function () { if (!order.length) return; var i = order.shift(); get(i).then(function () { if (Math.abs(i - cur) < 10) near(); }).catch(function () {}).then(next); };
    for (var k = 0; k < 5; k++) next();
  }
  function best(c) { for (var k = 0; k < N; k++) { if (bmps[c - k]) return c - k; if (bmps[c + k]) return c + k; } return -1; }

  /* ===== اللوحة: الاسم لازق عليها وهي بتلف (تحويل منظوري من نقاط الرندر) ===== */
  var PW = 600, PH = 423;
  function quad(q) {
    var x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3], x2 = q[4], y2 = q[5], x3 = q[6], y3 = q[7];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1;
    var g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D;
    var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    return 'matrix3d(' + [a / PW, d / PW, 0, g / PW, b / PH, e / PH, 0, h / PH, 0, 0, 1, 0, x0, y0, 0, 1].map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }
  function place(i) {
    var q = Q[i], face = q[8]; if (face < .12) { pl.style.opacity = 0; return; }
    pl.style.opacity = Math.min(1, (face - .12) * 5); pl.style.transform = quad(q.slice(0, 8).map(function (v) { return v * W; }));
  }
  function size() {
    W = art.clientWidth; var d = Math.min(devicePixelRatio || 1, 2), px = Math.min(Math.round(W * d), small ? 900 : 1200);
    if (cv.width !== px) { cv.width = cv.height = px; drawn = -1; } wake();
  }

  function scroll() {
    var r = hero.getBoundingClientRect(), p = calm ? 1 : Math.max(0, Math.min(1, -r.top / (hero.offsetHeight - innerHeight)));
    aim = Math.min(1, p / END) * (N - 1);
    var s = calm ? 3 : p < .22 ? 0 : p < .42 ? 1 : p < .66 ? 2 : p > .71 ? 3 : -2;
    if (s !== stepNow) { stepNow = s; steps.forEach(function (e, i) { var on = i === s; e.classList.toggle('is-on', on); e.inert = !on; }); hint.classList.toggle('is-off', s !== 0); if (s === 3) shine(); }
    wake();
  }
  function frame(now) {
    raf = 0; var dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    cur += (aim - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(aim - cur) < .02) cur = aim;
    near(); var c = Math.round(cur), b = best(c);
    if (b >= 0 && b !== drawn) { ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(bmps[b], 0, 0, cv.width, cv.height); drawn = b; place(b); cv.classList.add('is-ready'); }
    sparkle(dt);
    if (vis && (cur !== aim || parts.length || pc.dirty)) wake();
  }
  function wake() { if (raf) return; if (performance.now() - last > 500) last = performance.now() - 16; raf = requestAnimationFrame(frame); }

  /* ===== الاسم ===== */
  var pc = dust.getContext('2d'); dust.width = PW; dust.height = 520;
  function sparkle(dt) {
    if (!parts.length && !pc.dirty) return;
    pc.clearRect(0, 0, PW, 520); pc.dirty = parts.length > 0;
    parts = parts.filter(function (p) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * .95; if (p.a <= 0) return false; pc.fillStyle = 'rgba(255,252,244,' + p.a + ')'; pc.beginPath(); pc.arc(p.x, p.y, p.r, 0, 7); pc.fill(); return true; });
  }
  function show(t) {
    var L = t.length; nm.textContent = t || 'اسم من تحب'; nm.classList.toggle('is-empty', !t);
    nm.style.fontSize = (L <= 14 ? 62 : L <= 22 ? 46 : L <= 36 ? 33 : 25) + 'px';
  }
  function carve() {
    if (calm || cur < N * .7) return; var w = nm.offsetWidth, x = PW / 2 - w / 2;
    for (var i = 0; i < 10; i++) parts.push({ x: x + Math.random() * Math.min(60, w), y: 185 + Math.random() * 50, vx: (Math.random() - .6) * 70, vy: -30 - Math.random() * 50, a: 1, r: 1 + Math.random() * 2.2 });
    if (parts.length > 160) parts.splice(0, parts.length - 160); wake();
  }
  function shine() { pl.classList.remove('is-shine'); void pl.offsetWidth; pl.classList.add('is-shine'); }
  var NAMES = ['والدي الغالي', 'أمي الحبيبة', 'جدتي رحمها الله'], ni = 0, demo = 0, live = false, done = 0, n0 = 0, bookName = document.getElementById('bookName');
  function type(name, k) { if (live) return; if (k <= name.length) { show(name.slice(0, k)); carve(); demo = setTimeout(type, 110 + Math.random() * 80, name, k + 1); } else { shine(); demo = setTimeout(erase, 4200, name, name.length); } }
  function erase(name, k) { if (live) return; if (k > 0) { show(name.slice(0, k - 1)); demo = setTimeout(erase, 40, name, k - 1); } else { ni = (ni + 1) % NAMES.length; demo = setTimeout(type, 450, NAMES[ni], 1); } }
  function start(ms) { live = false; clearTimeout(demo); if (calm) { show(NAMES[0]); return; } demo = setTimeout(type, ms, NAMES[ni], 1); }
  inp.addEventListener('input', function () {
    var t = inp.value.trim(); live = true; clearTimeout(demo); clearTimeout(done); show(t); if (t.length > n0) carve(); n0 = t.length;
    if (t) done = setTimeout(shine, 600);
    if (bookName && bookName.value !== inp.value) { bookName.value = inp.value; bookName.dispatchEvent(new Event('input')); }
  });
  inp.addEventListener('focus', function () { if (!inp.value.trim()) { live = true; clearTimeout(demo); show(''); } });
  inp.addEventListener('blur', function () { if (!inp.value.trim()) start(1800); });
  $('.d-form').addEventListener('submit', function (e) { e.preventDefault(); inp.blur(); go('#book'); });
  if (bookName) { if (bookName.value) bookName.value = ''; bookName.addEventListener('input', function (e) { if (e.isTrusted) { inp.value = bookName.value; live = !!bookName.value.trim(); if (live) { clearTimeout(demo); show(bookName.value.trim()); } else start(1500); } }); }
  function go(q) { var el = document.querySelector(q); if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 }); else el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }

  size(); scroll(); start(900);
  get(calm ? N - 1 : 0).then(function () { open(calm ? N - 1 : 0); }).catch(function () {});
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', function () { size(); scroll(); });
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) wake(); }).observe(hero);
  if (!calm) { if (document.readyState === 'complete') load(); else addEventListener('load', load); }
})();
