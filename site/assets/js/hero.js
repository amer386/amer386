/* الافتتاحية: الأرض ناشفة، الاسم بينكتب على الرخام، فبتطلع المي وبتخضرّ القرية */
(function () {
  var hero = document.getElementById('story'); if (!hero) return;
  var $ = function (q) { return hero.querySelector(q); };
  var stage = $('.d-stage'), dry = $('.d-dry'), wet = $('.d-wet'), cv = $('.d-gl'), pl = $('.d-plaque'), nm = $('.d-name'), inp = $('#heroName'), dust = $('.d-dust');
  var bas = hero.querySelectorAll('[data-ba]'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = matchMedia('(max-width: 760px)');
  /* مكان اللوحة والحوض جوّا الصورة (نِسَب من الرندر) */
  var MAP = { d: { w: 1920, h: 1080, p: [.13371, .13413, .47724, .56469], s: [.1737, .4372, .0115, .69], b: [.838, .905, .02, .59], o: [.30, .90], ax: 0, ay: .14 }, m: { w: 1000, h: 1160, p: [.12574, .14901, .87426, .60394], s: [.2156, .7844, .024, .73], b: [.895, 1.02, 0, 1], o: [.5, .95], ax: .5, ay: .35 } };
  var M, box = {}, G = 0, goal = 0, hold = null, vis = true, raf = 0, last = 0, parts = [];

  function layout() {
    M = small.matches ? MAP.m : MAP.d;
    var w = stage.clientWidth, h = stage.clientHeight, s = Math.max(w / M.w, h / M.h), x = (w - M.w * s) * M.ax, y = (h - M.h * s) * M.ay;
    /* الشاشات الأضيق: بنزيح المشهد حتى ما تلمس اللوحة عمود الكلام */
    if (M === MAP.d && innerWidth > 960) x = Math.max(w - M.w * s, Math.min(0, $('.d-in').offsetLeft - 28 - M.p[2] * M.w * s, 0));
    box = { w: w, h: h, x: x, y: y, W: M.w * s, H: M.h * s };
    pl.style.cssText = 'left:' + (x + M.p[0] * box.W) + 'px;top:' + (y + M.p[1] * box.H) + 'px;width:' + (M.p[2] - M.p[0]) * box.W + 'px;height:' + (M.p[3] - M.p[1]) * box.H + 'px';
    [dry, wet].forEach(function (e) { e.style.objectPosition = (M.w * s > w + 1 ? x / (w - M.w * s) * 100 : 0) + '% ' + M.ay * 100 + '%'; });
    dust.width = pl.clientWidth; dust.height = pl.clientHeight * 1.5;
    if (gl) gl.size(); wake();
  }

  /* ===== الاسم ===== */
  function show(t) {
    var L = t.length;
    nm.textContent = t || 'اسم من تحب'; nm.classList.toggle('is-empty', !t);
    nm.style.fontSize = L <= 14 ? '10cqi' : L <= 22 ? '7.6cqi' : L <= 36 ? '5.4cqi' : '4.2cqi';
  }
  function carve() {
    if (calm) return;
    var r = nm.getBoundingClientRect(), b = pl.getBoundingClientRect();
    for (var i = 0; i < 9; i++) parts.push({ x: r.left - b.left + Math.random() * Math.min(40, r.width), y: r.top - b.top + r.height * (.3 + Math.random() * .5), vx: (Math.random() - .6) * 46, vy: -18 - Math.random() * 34, a: 1, r: .7 + Math.random() * 1.5 });
    if (parts.length > 160) parts.splice(0, parts.length - 160);
  }
  function shine() { pl.classList.remove('is-shine'); void pl.offsetWidth; pl.classList.add('is-shine'); }
  function setBA(v) { bas.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ba === String(v)); }); }
  function aim(v) { hold = null; goal = v; setBA(v > .5 ? 1 : 0); wake(); }

  /* عرض تلقائي لحد ما الزبون يكتب */
  var NAMES = ['والدي الغالي', 'أمي الحبيبة', 'جدتي رحمها الله'], ni = 0, demo = 0, live = false;
  function type(name, k) {
    if (live) return;
    if (k <= name.length) { show(name.slice(0, k)); carve(); if (k === Math.ceil(name.length * .55)) aim(1); demo = setTimeout(type, 125 + Math.random() * 90, name, k + 1); }
    else { shine(); demo = setTimeout(erase, 5200, name, name.length); }
  }
  function erase(name, k) {
    if (live) return;
    if (k > 0) { show(name.slice(0, k - 1) || ''); demo = setTimeout(erase, 42, name, k - 1); }
    else { ni = (ni + 1) % NAMES.length; demo = setTimeout(type, 500, NAMES[ni], 1); }
  }
  function start(delay) { live = false; clearTimeout(demo); if (calm) { show(NAMES[0]); aim(1); G = 1; return; } show(''); demo = setTimeout(type, delay, NAMES[ni], 1); }

  var bookName = document.getElementById('bookName'), done = 0, n0 = 0;
  function typed() {
    var t = inp.value.trim(); live = true; clearTimeout(demo); clearTimeout(done);
    show(t); if (t.length > n0) carve(); n0 = t.length;
    aim(t ? Math.min(1, .18 + t.length * .16) : 0); if (t) setBA(1);
    if (t) done = setTimeout(function () { aim(1); shine(); }, 700);
    if (bookName && bookName.value !== inp.value) { bookName.value = inp.value; bookName.dispatchEvent(new Event('input')); }
  }
  inp.addEventListener('input', typed);
  inp.addEventListener('focus', function () { if (!inp.value.trim()) { live = true; clearTimeout(demo); show(''); aim(0); } });
  inp.addEventListener('blur', function () { if (!inp.value.trim()) start(2500); });
  $('.d-form').addEventListener('submit', function (e) { e.preventDefault(); inp.blur(); document.getElementById('book').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
  if (bookName) bookName.addEventListener('input', function (e) { if (e.isTrusted) { inp.value = bookName.value; live = !!bookName.value.trim(); if (live) { clearTimeout(demo); show(bookName.value.trim()); aim(1); } } });
  bas.forEach(function (b) { b.addEventListener('click', function () { hold = +b.dataset.ba; setBA(hold); wake(); }); });

  /* ===== الرسم ===== */
  var FS = [
    'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 F;uniform vec2 O,R;uniform float G,T;uniform vec4 S,K;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    /* المي: بتجري من الحنفيات، ودواير على الحوض */
    'vec3 wet(vec2 u){float a=R.x/R.y,k=smoothstep(K.x,K.x+.012,u.y)*smoothstep(K.y,K.y-.012,u.y)*smoothstep(K.z,K.z+.01,u.x)*smoothstep(K.w,K.w-.01,u.x);',
    'vec2 g=u;if(k>0.)for(int i=0;i<2;i++){vec2 q=(u-vec2(i==0?S.x:S.y,K.x+.014))*vec2(a,5.);float r=length(q);g.y+=k*.0042*sin(r*105.-T*13.)*exp(-r*5.);}g+=k*vec2(.0012*sin(u.y*210.+T*2.1),.0014*sin(u.x*46.+T*1.7));',
    'if(u.y<S.w)return texture2D(B,u).rgb;float x=min(abs(u.x-S.x),abs(u.x-S.y)),m=smoothstep(S.z,S.z*.55,x)*smoothstep(S.w,S.w+.02,u.y)*smoothstep(K.x+.012,K.x-.012,u.y);vec3 c=texture2D(B,g).rgb;',
    'if(m>0.){float p=fract(T*4.3),q=fract(p+.5),j=.0011*sin(u.y*150.-T*26.);vec3 f=mix(texture2D(B,u+vec2(j,-(p-.5)*.02)).rgb,texture2D(B,u+vec2(j,-(q-.5)*.02)).rgb,abs(2.*p-1.));f*=1.+(.10*sin(u.y*173.-T*41.)+.09*sin(u.y*311.-T*67.+u.x*400.))*smoothstep(S.z*.5,0.,x);c=mix(c,f,m);}return c;}',
    'void main(){vec2 u=v*F.xy+F.zw;if(G<.001){gl_FragColor=vec4(texture2D(A,u).rgb,1.);return;}if(G>.999){gl_FragColor=vec4(wet(u),1.);return;}float a=R.x/R.y;vec2 q=(u-O)*vec2(a,1.);float d=length(q*vec2(.82,1.)),k=n(u*vec2(a,1.)*7.)*.55+n(u*vec2(a,1.)*19.)*.3+n(u*vec2(a,1.)*60.)*.15;',
    'float e=G*(a*.95+.75)-d-k*.34*step(.001,G),m=smoothstep(0.,.13,e)*step(.001,G);if(G>.999)m=1.;',
    'float on=step(.001,G)*step(G,.999),z=(e-.05)/.06,rim=exp(-min(z*z,40.))*on;vec2 w=u+q/max(d,.001)*sin(e*60.-T*4.)*rim*.0035;',
    'vec3 c=mix(texture2D(A,w).rgb,wet(w),m);c+=vec3(.62,.66,.20)*rim*.40*(1.1-dot(c,vec3(.333)))*(.6+.4*n(u*90.+T));gl_FragColor=vec4(c,1.);}'
  ].join('\n');
  var gl = null;
  function boot() {
    var g = cv.getContext('webgl', { alpha: false, antialias: false }); if (!g) return;
    var sh = function (t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o); return o; }, pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS));
    g.bindAttribLocation(pr, 0, 'p'); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'F', 'O', 'R', 'G', 'T', 'S', 'K'].forEach(function (k) { U[k] = g.getUniformLocation(pr, k); }); g.uniform1i(U.B, 1);
    var put = function (i, el) { g.activeTexture(i ? g.TEXTURE1 : g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, el); };
    [0, 1].forEach(function (i) { g.activeTexture(i ? g.TEXTURE1 : g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k[0], k[1]); }); });
    put(0, dry); put(1, wet);
    dry.addEventListener('load', function () { put(0, dry); wake(); }); wet.addEventListener('load', function () { put(1, wet); wake(); });
    cv.addEventListener('webglcontextlost', function () { gl = null; cv.classList.remove('is-ready'); });
    gl = {
      size: function () { var d = Math.min(devicePixelRatio || 1, small.matches ? 2 : 1.5) * Q; cv.width = Math.round(box.w * d); cv.height = Math.round(box.h * d); g.viewport(0, 0, cv.width, cv.height); },
      draw: function (t) {
        g.uniform4f(U.F, box.w / box.W, box.h / box.H, -box.x / box.W, -box.y / box.H); g.uniform2f(U.O, M.o[0], M.o[1]); g.uniform2f(U.R, M.w, M.h); g.uniform1f(U.G, G); g.uniform1f(U.T, t % 600); g.uniform4fv(U.S, M.s); g.uniform4fv(U.K, M.b); g.drawArrays(g.TRIANGLES, 0, 3);
      }
    };
    gl.size(); cv.classList.add('is-ready');
  }
  var pc = dust.getContext('2d');
  /* ما بنسمح بأي تعليق: إذا الجهاز بطيء بنخفّف الدقة، وإذا ضل بطيء المي بتوقف وبيضل التحوّل */
  var lag = 0, Q = 1, slow = 0, n = 0, still = calm, idle = 0;
  function watch(ms) {
    if (ms > 1500) return; n++; if (ms > 26) slow++;
    if (n < 40) return;
    if (slow > 14) { if (Q > .5) { Q -= .25; if (gl) gl.size(); } else still = true; }
    n = slow = 0;
  }
  function frame(now) {
    raf = 0;
    var busy = (hold === null ? goal : hold) !== G || parts.length;
    if (!busy && now - last < 30) { wake(); return; }   /* المي لحالها: 30 لقطة بالثانية بتكفي */
    if (busy && idle === 0) watch(now - last); idle = busy ? 0 : 1;
    if (!busy && now - last > 60 && now - last < 1500 && ++lag > 25) { lag = 0; if (Q > .5) { Q -= .25; if (gl) gl.size(); } else still = true; }
    var dt = Math.min(.6, (now - last) / 1000 || .016); last = now;
    var t = hold === null ? goal : hold, dG = t - G;
    if (calm) G = t; else if (dG > 0) G = Math.min(t, G + dt * .36); else if (dG < 0) G = Math.max(t, G - dt * .62);
    if (gl) gl.draw(now / 1000); else { wet.style.opacity = G; }
    if (parts.length || pc.dirty) {
      pc.clearRect(0, 0, dust.width, dust.height); pc.dirty = parts.length > 0;
      parts = parts.filter(function (p) { p.vy += 190 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * .95; if (p.a <= 0) return false; pc.fillStyle = 'rgba(255,250,240,' + p.a * .95 + ')'; pc.beginPath(); pc.arc(p.x, p.y, p.r, 0, 7); pc.fill(); return true; });
    }
    if (vis && (G !== t || parts.length || pc.dirty || (gl && !still && G > 0))) wake();
  }
  function wake() { if (raf) return; if (performance.now() - last > 1500) last = performance.now(); raf = requestAnimationFrame(frame); }
  function seen(v) { vis = v; if (v) wake(); }

  var ready = 0, go = function () { if (++ready !== 2) return; try { boot(); } catch (e) { gl = null; } layout(); };
  layout(); show('');
  [dry, wet].forEach(function (i) { if (i.complete && i.naturalWidth) go(); else i.addEventListener('load', go, { once: true }); });
  addEventListener('resize', layout);
  new IntersectionObserver(function (es) { seen(es[0].isIntersecting && !document.hidden); }, { threshold: .1 }).observe(stage);
  document.addEventListener('visibilitychange', function () { seen(!document.hidden && stage.getBoundingClientRect().bottom > 60); });
  if (bookName && bookName.value) bookName.value = '';
  start(1700);
})();
