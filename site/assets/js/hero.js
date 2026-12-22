/* الافتتاحية: سطح ماء حي (WebGL)، قطرة بتنزل، والبئر بيطلع من مكانها */
(function () {
  var hero = document.getElementById('story'), stage = document.getElementById('heroStage');
  if (!hero || !stage) return;
  var wells = [].slice.call(stage.querySelectorAll('.h-well')), caps = [].slice.call(stage.querySelectorAll('.h-cap'));
  var dots = [].slice.call(stage.querySelectorAll('.h-dots i')), box = document.getElementById('heroWells');
  var still = matchMedia('(prefers-reduced-motion: reduce)'), step = -1;
  var drops = [], t0 = performance.now(), now = function () { return (performance.now() - t0) / 1000; };
  function drop(x, y, a) { drops.push([x, y, now(), a]); if (drops.length > 8) drops.shift(); }

  /* مكان البئر على الشاشة: منه بتطلع الدوائر */
  function centre() {
    var b = box.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return [(b.left + b.width / 2 - s.left) / s.width, (b.top + b.height * 0.78 - s.top) / s.height];
  }
  function go(n) {
    if (n === step) return;
    var first = step < 0; step = n;
    var w = Math.max(0, n - 1);
    wells.forEach(function (e, i) { e.classList.toggle('is-on', i === w); e.classList.toggle('is-past', i < w); });
    caps.forEach(function (e, i) { e.classList.toggle('is-on', i === n); e.inert = i !== n; });
    dots.forEach(function (e, i) { e.classList.toggle('is-on', i === n); });
    if (!first) { var c = centre(); drop(c[0], c[1], 1); }
  }
  function onScroll() {
    var r = hero.getBoundingClientRect(), total = r.height - innerHeight, p = total > 0 ? -r.top / total : 0;
    go(Math.max(0, Math.min(3, Math.floor(p * 4))));
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  stage.classList.add('is-live');

  /* ===== الماء ===== */
  var cv = document.getElementById('heroWater');
  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return; /* بدون WebGL: بيضل التدرّج من الـ CSS */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 R;uniform float T,H;uniform vec4 D[8];uniform vec3 W;',
    'vec2 plane(vec2 u){float d=max(u.y-H,.004);return vec2((u.x-.5)*R.x/R.y,1.)*(.42/d);}',
    'float hgt(vec2 q){float h=0.;',
    ' h+=.045*sin(q.x*3.1+q.y*2.3+T*.7)+.035*sin(q.x*-2.3+q.y*4.1-T*.9)+.022*sin(q.x*7.+q.y*1.7+T*1.3);',
    ' vec2 w=plane(W.xy);float dw=length((q-w)*vec2(1.,.72));h+=.10*W.z*sin(dw*15.-T*2.6)*exp(-dw*1.15);',
    ' for(int i=0;i<8;i++){vec4 d=D[i];float a=T-d.z;if(a<0.||a>7.||d.w<=0.)continue;vec2 c=plane(d.xy);float r=length((q-c)*vec2(1.,.72));',
    '  float f=r-a*.85;h+=d.w*.55*sin(f*17.)*exp(-f*f*9.)*exp(-a*.62);}',
    ' return h;}',
    'void main(){vec2 u=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);',
    ' vec3 sky=mix(vec3(.945,.976,.925),vec3(.905,.957,.876),smoothstep(0.,H+.08,u.y));vec3 col=sky;',
    ' if(u.y>H){vec2 q=plane(u);float e=.012*max(1.,q.y*.5);float h=hgt(q);vec2 g=vec2(hgt(q+vec2(e,0.))-h,hgt(q+vec2(0.,e))-h)/e;',
    '  float far=smoothstep(H,H+.30,u.y);vec3 n=normalize(vec3(-g*.30*mix(.25,1.,far),1.));',
    '  vec3 deep=mix(vec3(.80,.918,.835),vec3(.600,.840,.745),smoothstep(H,1.05,u.y));',
    '  float l=dot(n,normalize(vec3(-.45,.55,.70)));float s=pow(max(l,0.),26.);',
    '  vec3 w=deep*(.80+.30*l)+vec3(1.)*s*.34;w+=vec3(.56,.83,.41)*max(-n.x,0.)*.16;',
    '  col=mix(sky,w,smoothstep(H,H+.17,u.y));}',
    ' float k=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(col+(k-.5)/255.,1.);}'
  ].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : (console.warn(gl.getShaderInfoLog(o)), null); }
  var a = sh(gl.VERTEX_SHADER, VS), b = sh(gl.FRAGMENT_SHADER, FS); if (!a || !b) return;
  var pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['R', 'T', 'H', 'D', 'W'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  var C = [0.35, 0.7], hz = 0.42, scale = 1;
  function size() {
    var w = cv.clientWidth, h = cv.clientHeight; scale = Math.min(devicePixelRatio || 1, 1.5) * (w < 760 ? 0.75 : 0.7);
    cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height);
    C = centre(); hz = Math.max(0.12, C[1] - (w < 760 ? 0.20 : 0.34));
  }
  function paint(t) {
    var d = new Float32Array(32); drops.forEach(function (x, i) { d.set(x, i * 4); });
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.H, hz); gl.uniform4fv(U.D, d);
    gl.uniform3f(U.W, C[0], C[1], Math.min(1, Math.max(0, (t - 0.9) / 1.5))); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  var seen = true, raf = 0, last = 0;
  function loop() {
    raf = 0; if (!seen || document.hidden || still.matches) return;
    var t = now(); if (t - last > 2.6 && t > 3) { last = t; drop(0.06 + Math.random() * 0.88, hz + 0.16 + Math.random() * (0.80 - hz), 0.5); }
    paint(t); raf = requestAnimationFrame(loop);
  }
  function wake() { if (still.matches) paint(6); else if (!raf) raf = requestAnimationFrame(loop); }
  size(); addEventListener('resize', function () { size(); wake(); });
  if (!still.matches) setTimeout(function () { drop(C[0], C[1], 1.25); }, 850);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake); still.addEventListener('change', wake); wake();
  /* لمسة أو حركة الماوس على الماء بتعمل دوائر */
  var lm = 0;
  stage.addEventListener('pointermove', function (e) {
    var t = now(); if (e.pointerType !== 'mouse' || still.matches) return;
    var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    box.style.setProperty('--px', ((x - 0.5) * -14).toFixed(1) + 'px'); box.style.setProperty('--py', ((y - 0.5) * -8).toFixed(1) + 'px');
    if (y > hz + 0.12 && t - lm > 0.45) { lm = t; drop(x, y, 0.3); }
  }, { passive: true });
  stage.addEventListener('pointerdown', function (e) {
    var r = stage.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; if (y > hz + 0.1 && !still.matches) drop((e.clientX - r.left) / r.width, y, 0.8);
  }, { passive: true });
})();
