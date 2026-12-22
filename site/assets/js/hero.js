/* الافتتاحية: ثلاث مشاهد، والتبديل بينها موجة ماء (WebGL). بدون WebGL: تلاشي عادي بين الصور */
(function () {
  var hero = document.getElementById('story'); if (!hero) return;
  var all = function (q) { return Array.prototype.slice.call(hero.querySelectorAll(q)); };
  var imgs = all('.h-media img'), titles = all('.h-t'), picks = all('.h-pick'), pause = hero.querySelector('.h-pause');
  var N = imgs.length, cur = 0, HOLD = 7000, timer = 0, visible = true, gl = null, ready = false;
  var auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, calm = !auto;

  /* فيديو لكل مشهد (data-video): بيتحمّل بعد الصفحة، والصورة بتضل ظاهرة لحد ما يصير جاهز */
  var small = matchMedia('(max-width: 760px)').matches, save = navigator.connection && navigator.connection.saveData;
  var vids = imgs.map(function (im) { return im.dataset.video && auto && !save ? im.dataset.video + (small ? '-m' : '') + '.mp4' : null; });
  function clip(i) {
    var v = vids[i]; if (!v) return null;
    if (typeof v === 'string') {
      var e = document.createElement('video');
      e.muted = e.loop = e.playsInline = true; e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); e.preload = 'auto'; e.src = v;
      e.setAttribute('aria-hidden', 'true'); e.tabIndex = -1;
      e.addEventListener('playing', function () { e.live = true; if (i === cur) e.classList.add('is-on'); });
      e.addEventListener('error', function () { vids[i] = null; e.remove(); });
      imgs[i].parentNode.parentNode.appendChild(e); vids[i] = e; return e;
    }
    return v;
  }
  function roll() {
    vids.forEach(function (v, i) {
      if (!v || typeof v === 'string') return;
      if (visible && auto && i === cur) { var r = v.play(); if (r) r.catch(function () {}); }
      else if (!visible || !auto) v.pause(); else setTimeout(function () { if (i !== cur) v.pause(); }, 2200);
      v.classList.toggle('is-on', !!v.live && i === cur);
    });
  }
  function plan() {
    if (ready) roll();
    clearTimeout(timer);
    hero.classList.toggle('is-auto', auto && visible);
    if (auto && visible) timer = setTimeout(function () { go((cur + 1) % N); }, HOLD);
  }
  function go(n, x, y) {
    if (n === cur) return plan();
    var im = imgs[n]; im.loading = 'eager'; if (ready) { var c = clip(n); if (c && visible && auto) { var q = c.play(); if (q) q.catch(function () {}); } }
    var run = function () {
      if (gl) gl.to(n, x, y);
      cur = n;
      imgs.forEach(function (e, i) { e.classList.toggle('is-on', i === n); });
      titles.forEach(function (e, i) { e.classList.toggle('is-on', i === n); e.setAttribute('aria-hidden', i !== n); });
      picks.forEach(function (e, i) { e.setAttribute('aria-pressed', i === n); });
      plan();
    };
    if (im.decode) im.decode().then(run, run); else run();
  }
  picks.forEach(function (e, i) { e.addEventListener('click', function () { go(i); }); });
  pause.addEventListener('click', function () { auto = !auto; pause.setAttribute('aria-label', auto ? 'إيقاف تبديل الصور' : 'تشغيل تبديل الصور'); plan(); });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting && !document.hidden; plan(); if (visible && gl) gl.wake(); }, { threshold: .15 }).observe(hero);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden && scrollY < innerHeight * .85; plan(); if (visible && gl) gl.wake(); });

  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 R,Sa,Sb,O;uniform float P,Za,Zb,Xa,Xb;uniform vec4 D[5];uniform float T;',
    'vec2 fit(vec2 u,vec2 s,float z,float x){float a=R.x/R.y,b=s.x/s.y;vec2 k=a>b?vec2(1.,b/a):vec2(a/b,1.);vec2 q=.5+(u-.5)*k/z;float m=.5*(1.-k.x/z);return q+vec2(clamp(x,-m,m),0.);}',
    'void main(){vec2 asp=vec2(R.x/R.y,1.),d=(v-O)*asp;float r=length(d),f=P*1.25*length(asp);vec2 n=d/max(r,1e-4);',
    /* الموجة الكبيرة */
    'float on=step(.0001,P)*step(P,.9999),e=r-f,w=exp(-e*e*42.)*on*(1.-P*.55);float h=sin(e*34.)*w;vec2 off=n*h*.032;float li=h;',
    /* تموّجات الفأرة */
    'for(int i=0;i<5;i++){float a=T-D[i].z;if(D[i].w>0.&&a<2.4){vec2 q=(v-D[i].xy)*asp;float l=length(q),g=l-a*.24,m=exp(-g*g*900.)*exp(-a*1.7)*D[i].w;float s=sin(g*95.)*m;off+=q/max(l,1e-4)*s*.011;li+=s*.35;}}',
    'off/=asp;vec3 a=texture2D(A,fit(v+off,Sa,Za,Xa)).rgb,b=texture2D(B,fit(v+off,Sb,Zb,Xb)).rgb;',
    'float m=on*smoothstep(.10,-.10,e)+step(.9999,P);vec3 c=mix(a,b,m);c+=vec3(.75,.95,1.)*max(li,0.)*.20;c-=max(-li,0.)*.10;gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function start() {
    var cv = hero.querySelector('.h-gl'), g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!g) return;
    var sh = function (t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o); return o; };
    var pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'p'); g.linkProgram(pr); g.useProgram(pr); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'R', 'Sa', 'Sb', 'O', 'P', 'Za', 'Zb', 'Xa', 'Xb', 'D', 'T'].forEach(function (k) { U[k] = g.getUniformLocation(pr, k); });
    g.uniform1i(U.A, 0); g.uniform1i(U.B, 1); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    var tex = {}, shown = cur, next = -1, t0 = 0, born = {}, raf = 0, drops = new Float32Array(20), di = 0, last = 0, O = [.3, .45], now0 = performance.now();
    var DUR = 1900, sec = function () { return (performance.now() - now0) / 1000; };
    function load(i) {
      var ve = vids[i];
      if (ve && ve.live && ve.readyState >= 2 && tex[i]) {
        if (tex[i].at !== ve.currentTime) { g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, tex[i].t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, ve); tex[i].at = ve.currentTime; tex[i].s = [ve.videoWidth, ve.videoHeight]; }
        return tex[i];
      }
      var im = imgs[i], src = im.currentSrc || im.src; if (tex[i] && (tex[i].src === src || tex[i].at !== undefined)) return tex[i];
      if (tex[i]) g.deleteTexture(tex[i].t);
      var t = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
      [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k[0], k[1]); });
      return (tex[i] = { t: t, src: src, s: [im.naturalWidth, im.naturalHeight] });
    }
    function size() { var d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); g.viewport(0, 0, cv.width, cv.height); g.uniform2f(U.R, cv.width, cv.height); }
    var age = function (i, n) { return calm ? 0 : 1 - Math.exp(-(n - (born[i] || n)) / 8000); };
    var zoom = function (i, n) { return vids[i] ? 1.01 : 1.03 + .17 * age(i, n); };
    var pan = function (i, n) { return vids[i] ? 0 : .05 * (.5 - age(i, n)); };
    var ez = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    function draw() {
      raf = 0; var n = performance.now(), p = 0;
      if (next >= 0) { p = Math.min(1, (n - t0) / DUR); if (p >= 1) { shown = next; next = -1; p = 0; } }
      var a = load(shown), b = next >= 0 ? load(next) : a;
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, b.t);
      g.uniform2fv(U.Sa, a.s); g.uniform2fv(U.Sb, b.s); g.uniform2fv(U.O, O); g.uniform1f(U.P, ez(p)); g.uniform1f(U.T, sec());
      g.uniform1f(U.Za, zoom(shown, n)); g.uniform1f(U.Zb, next >= 0 ? zoom(next, n) : 1); g.uniform1f(U.Xa, pan(shown, n)); g.uniform1f(U.Xb, next >= 0 ? pan(next, n) : 0); g.uniform4fv(U.D, drops);
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (visible) raf = requestAnimationFrame(draw);
    }
    var wake = function () { if (!raf) raf = requestAnimationFrame(draw); };
    born[cur] = performance.now(); size(); load(cur); draw(); cv.classList.add('is-ready');
    addEventListener('resize', function () { size(); wake(); });
    imgs.forEach(function (im, i) { im.addEventListener('load', function () { if (tex[i]) wake(); }); });
    cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); cv.classList.remove('is-ready'); gl = null; });
    if (matchMedia('(hover: hover)').matches && !calm) hero.addEventListener('pointermove', function (e) {
      var n = performance.now(); if (n - last < 170) return; last = n;
      var r = cv.getBoundingClientRect(); drops.set([(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, sec(), 1], di * 4); di = (di + 1) % 5;
    });
    var FOC = [[.36, .42], [.4, .42], [.68, .5]];
    gl = { wake: wake, to: function (n) { if (next >= 0) shown = next; next = n; t0 = performance.now(); born[n] = t0; O = FOC[n]; if (calm) { shown = n; next = -1; } wake(); } };
  }
  var first = imgs[0], boot = function () { try { start(); } catch (e) { gl = null; } };
  if (first.complete && first.naturalWidth) boot(); else first.addEventListener('load', boot, { once: true });
  /* المشاهد الباقية بتتحمّل بعد ما تفتح الصفحة */
  addEventListener('load', function () { setTimeout(function () { imgs.forEach(function (i) { i.loading = 'eager'; }); ready = true; clip(cur); clip((cur + 1) % N); plan(); }, 500); });
})();
