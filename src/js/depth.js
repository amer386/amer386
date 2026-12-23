/* صورة القرية بعمق حقيقي، بثلاث طبقات: الخلفية، الأطفال والمضخة، ولوح الإسمنت.
   كل نقطة إلها بُعد، فلما الكاميرا تتحرك القريب بيتحرك أكثر من البعيد. بيرسم بس لما يتغير إشي، وإذا الجهاز ما بيدعم بتضل الصورة العادية. */
export function depth(cv, img, done) {
  var g = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) return null;
  var FS = `#version 300 es
  precision highp float;uniform sampler2D I,B,D,A;uniform vec4 V;uniform vec2 Z,L,C;uniform float K,Q;out vec4 O;const float H=.54;
  float dp(vec2 s,float i){return texture(D,vec2(clamp(s.x,.001,.999),(clamp(s.y,.002,.998)+i)*.25)).r;}
  vec3 im(vec2 s){return texture(I,vec2(clamp(s.x,.0005,.9995*Q)/Q,clamp(s.y,.0005,.9995))).rgb;}
  void main(){
    vec2 uv=(vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)-V.xy)/V.zw,P=L-(uv-C)*K,s,m,b;
    b=uv+P*(dp(uv,0.)-H);for(int i=0;i<5;i++)b=mix(b,uv+P*(dp(b,0.)-H),.85);
    float h=dp(b,3.);vec3 c=im(b);if(h>.01)c=mix(c,texture(B,clamp(b,.001,.999)).rgb,smoothstep(.25,.75,h));
    m=uv+P*(dp(uv,1.)-H);m=uv+P*(dp(m,1.)-H);m=uv+P*(dp(m,1.)-H);
    float a=texture(A,vec2(m.x,clamp(m.y,.001,.999)*.5)).r;if(a>.004)c=mix(c,im(m),a);
    s=uv+P*(dp(uv,2.)-H);s=uv+P*(dp(s,2.)-H);s=uv+P*(dp(s,2.)-H);
    a=texture(A,vec2(s.x,clamp(s.y,.001,.999)*.5+.5)).r;if(a>.004)c=mix(c,im(s),a);
    O=vec4(c,1.);}`;
  var sh = function (t, x) { var s = g.createShader(t); g.shaderSource(s, x); g.compileShader(s); return s; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
  var U = {}, ok = false, crop = 1;
  var load = function (u) { return new Promise(function (y, n) { var i = new Image(); i.decoding = 'async'; i.onload = function () { y(i); }; i.onerror = n; i.src = u; }); };
  var bmp = function (i) { return (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { return window.createImageBitmap ? createImageBitmap(i, { colorSpaceConversion: 'none' }).catch(function () { return i; }) : i; }); };
  var ready = function () { var x = g.getExtension('KHR_parallel_shader_compile'); return new Promise(function (y) { var n = 0; (function f() { if (!x || n++ > 200 || g.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) y(); else setTimeout(f, 30); })(); }); };
  function next() { return new Promise(function (y) { requestAnimationFrame(y); }); }
  function put(pic, i) {
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, i > 1 ? g.R8 : g.RGBA, i > 1 ? g.RED : g.RGBA, g.UNSIGNED_BYTE, pic); if (pic.close) pic.close();
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, i ? g.LINEAR : g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); if (!i) g.generateMipmap(g.TEXTURE_2D);
  }
  function up() {
    crop = /scene-m/.test(img.currentSrc) ? .78125 : 1;
    return Promise.all([bmp(img), load(cv.dataset.back).then(bmp), load(cv.dataset.depth).then(bmp), load(cv.dataset.mask).then(bmp)]).then(function (r) { return ready().then(function () { return r; }); }).then(function (r) {
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || 'link'); g.useProgram(p); ['I', 'B', 'D', 'A', 'V', 'Z', 'L', 'C', 'K', 'Q'].forEach(function (k) { U[k] = g.getUniformLocation(p, k); });
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      /* كل صورة بإطار لحالها، عشان ما يعلّق النزول وهي بتطلع على كرت الشاشة */
      return r.reduce(function (wait, pic, i) { return wait.then(next).then(function () { put(pic, i); }); }, Promise.resolve()).then(function () {
        g.uniform1i(U.I, 0); g.uniform1i(U.B, 1); g.uniform1i(U.D, 2); g.uniform1i(U.A, 3); ok = true; done();
      });
    });
  }
  var off = function () { ok = false; cv._on = 0; cv.classList.remove('is-on'); };
  cv.addEventListener('webglcontextlost', off);
  var go = function () { up().catch(function (e) { console.warn(e); }); }; if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  return {
    gl: g, off: off, get on() { return ok; },
    size: function (W, H, d) { var w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } },
    draw: function (x, y, w, h, d, lx, ly, k, cx, cy) { if (!ok) return; g.viewport(0, 0, cv.width, cv.height); g.uniform4f(U.V, x * d, y * d, w * d, h * d); g.uniform2f(U.Z, cv.width, cv.height); g.uniform2f(U.L, lx, ly); g.uniform2f(U.C, cx, cy); g.uniform1f(U.K, k); g.uniform1f(U.Q, crop); g.drawArrays(g.TRIANGLES, 0, 3); if (!cv._on) { cv._on = 1; cv.classList.add('is-on'); } }
  };
}
