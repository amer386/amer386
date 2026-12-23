/* الافتتاحية: كرة أرضية حيّة. بلد الزبون بيضوي، والضو بيمشي للقرية، ومع النزول الكاميرا بتنزل عليها.
   كل الرسم على كرت الشاشة، والدقة بتنزل لحالها إذا الجهاز ضعيف. */
(function () {
  var sec = document.getElementById('globe'); if (!sec) return;
  var $ = function (q) { return sec.querySelector(q); }, TH = window.THABAT, RAD = Math.PI / 180;
  var stage = $('.g-stage'), cv = $('.g-cv'), fall = $('.g-fall'), shade = $('.g-shade'), hint = $('.g-hint'), drop = $('.g-drop'), who = $('.g-who'), whoName = $('.g-who b'), menu = $('.g-menu'), h1 = $('.g-from'), steps = [].slice.call(sec.querySelectorAll('.g-step')), tags = [].slice.call(sec.querySelectorAll('.g-tag'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) sec.classList.add('is-calm');

  /* ===== الأماكن ===== */
  var SITES = [[25.7, 85.6], [23.2, 87.8], [28.0, 83.0], [30.2, 70.9]];
  var AT = { qa: [25.3, 51.2], ae: [24.3, 54.6], om: [23.4, 58.2], jo: [31.6, 36.3], us: [40.6, -76], eu: [51.4, 6.5] };
  /* بلاد ما إلها سعر خاص: بنذكر اسمها وبنضوّيها، والسعر بضل متل ما هو بالموقع */
  var ZONE = { 'Asia/Riyadh': ['السعودية', 24.7, 46.7], 'Asia/Kuwait': ['الكويت', 29.3, 47.8], 'Asia/Bahrain': ['البحرين', 26.1, 50.5], 'Asia/Baghdad': ['العراق', 33.2, 44.3], 'Asia/Beirut': ['لبنان', 33.9, 35.8], 'Asia/Damascus': ['سوريا', 33.6, 36.5], 'Asia/Hebron': ['فلسطين', 31.7, 35.1], 'Asia/Gaza': ['فلسطين', 31.5, 34.5], 'Africa/Cairo': ['مصر', 30, 31.2], 'Europe/Istanbul': ['تركيا', 40.5, 30], 'America/Toronto': ['كندا', 43.7, -79.4], 'America/Vancouver': ['كندا', 49.2, -122.5], 'America/Edmonton': ['كندا', 53.5, -113.5], 'America/Montreal': ['كندا', 45.5, -73.6] };
  /* زاوية النظر لكل بلد: خط عرض، خط طول، نصف القطر/الارتفاع، المركز س/العرض، المركز ص/الارتفاع. d لابتوب، m تلفون (نصف القطر من العرض) */
  var LOOK = {
    gulf: { d: [-15, 64, .86, .178, .965], m: [-14, 67.5, .98, .50, .575] },
    lev: { d: [-13, 58, .80, .215, .925], m: [-13, 60, .88, .50, .545] },
    eu: { d: [2, 46, .72, .268, .845], m: [4, 46, .73, .50, .475] },
    us: { d: [31, 10, .50, .275, .655], m: [31, 9, .535, .485, .395] }
  };
  var from, name, look, cc;
  function pick(c, zoned) {
    cc = c; var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var q = (new URLSearchParams(location.search).get('c') || '').toLowerCase(), z = zoned && !TH.countries[q] && ZONE[tz], known = !zoned || TH.countries[q] || /^(Asia\/(Muscat|Dubai|Qatar|Amman)|Europe\/|America\/|US\/)/.test(tz);
    if (z) { name = z[0]; from = [z[1], z[2]]; } else if (known) { name = TH.countries[c].label; from = AT[c]; } else { name = 'بلدك'; from = AT.qa; }
    look = from[1] < -20 ? 'us' : from[0] > 38 ? 'eu' : from[1] < 45 ? 'lev' : 'gulf';
  }
  pick(TH.first(), true);

  /* ===== شيدر الكرة ===== */
  var FS = `#version 300 es
  precision highp float;
  uniform vec2 C,Z;uniform float R,D0,LM,T,In,Px,Sp;uniform mat3 M;uniform sampler2D E;uniform vec3 S,Q,P[4];uniform vec4 Rg,Lv,Ir;uniform float Go,Rr,Fl,Tp,Wt;out vec4 O;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float dots(float la,float lo,float Dt,float z,float day,out vec3 k,out float rnd){
    float row=floor(la/Dt+.5),lc=row*Dt,cl=cos(lc),ct=max(1.,floor(6.2831853*cl/Dt)),sh=mod(row,2.)*.5,ci=floor(lo/6.2831853*ct+sh+.5),lk=(ci-sh)/ct*6.2831853;
    vec2 d=vec2((lo-lk)*cl,la-lc)/Dt;k=textureLod(E,vec2(lk/6.2831853+.5,.5-lc/3.1415927),0.).rgb;float fw=1./(R*max(z,.05)*Dt);rnd=h1(vec2(row,ci)+.5);
    float rd=.205+.12*k.g+.09*clamp(k.b*2.,0.,1.),a=smoothstep(rd+fw*.75,rd-fw*.75,length(d));return mix(a,3.14*rd*rd,smoothstep(.20,.46,fw))*step(.5,k.r);}
  vec3 dotc(vec3 k,float a,float rnd,float day,float z){vec3 dc=mix(vec3(.13,.50,.36),vec3(.60,.88,.42),clamp(k.b*1.7+rnd*.38-.05,0.,1.));float tw=1.+.35*sin(T*1.7+rnd*40.)*step(.86,rnd);
    return dc*a*(.36+.50*rnd*tw+.55*clamp(k.b*1.5,0.,1.)+day*.55)*(.45+.55*z)*1.15+vec3(1.,.80,.50)*k.g*a*.9;}
  float rg(float a,float r,float w){float x=(a-r)/w;return exp(-x*x);}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y),dv=px-Ir.xy;float di=length(dv),wx=0.,ws=0.;
    if(Ir.z>0.){dv/=max(di,1.);wx=(di-Ir.z)/Ir.w;float en=exp(-abs(wx)*(wx>0.?.62:1.5));ws=-en*sin(wx*6.2832);px+=dv*ws*Ir.w*.34*Fl;}
    vec2 p=vec2(px.x-C.x,C.y-px.y)/R;float r=length(p);
    vec2 sd=normalize(S.xy);float sw=.5+.5*dot(p/max(r,1e-4),sd);
    vec3 c=mix(vec3(.008,.040,.046),vec3(.004,.016,.021),smoothstep(0.,1.,px.y/Z.y));
    if(r<1.){
      float z=sqrt(1.-r*r);vec3 n=vec3(p,z),w=M*n;float la=asin(clamp(w.y,-1.,1.)),lo=atan(w.x,w.z);
      float sun=dot(n,S),day=smoothstep(-.10,.75,sun),fr=pow(1.-z,2.4),fx=pow(1.-z,4.6);
      vec2 uv=vec2(lo/6.2831853+.5,.5-la/3.1415927);float ld=clamp(log2(Sp/(R*max(z,.18))),0.,4.);vec3 t=textureLod(E,uv,ld).rgb;float land=smoothstep(.3,.7,t.r);
      c=mix(vec3(.003,.022,.032),vec3(.006,.070,.092),.30*z+.45*fr)+vec3(.01,.12,.15)*day*.55;
      float e=.0042;float cs=sqrt(max(1e-4,1.-w.y*w.y));vec3 ax=M*normalize(vec3(n.z,0.,-n.x)+1e-4),dv=(ax*sd.x-cross(w,ax)*sd.y)*e;
      float dl=(dv.x*w.z-dv.z*w.x)/(cs*cs),dt=(dv.y-w.y*dot(dv,w))/cs;float ha=textureLod(E,uv+vec2(dl/6.2831853,-dt/3.1415927),ld).b,rel=clamp((t.b-ha)*7.,-1.,1.);
      vec3 ground=mix(vec3(.012,.085,.070),vec3(.050,.215,.150),clamp(t.b*1.5,0.,1.))*(1.+rel*.9);
      c=mix(c,ground*(.62+day*1.15),land*.92);
      vec3 k;float rnd,a=dots(la,lo,D0,z,day,k,rnd);vec3 dd=dotc(k,a,rnd,day,z);
      if(LM>.004){float a2=dots(la,lo,D0*.5,z,day,k,rnd);dd=mix(dd,dotc(k,a2,rnd,day,z),LM);}
      c+=dd;c+=vec3(1.,.74,.40)*pow(t.g,1.15)*1.25*(1.-day*.6);
      /* بلد الزبون */
      float u=R/Px,q=length(w-Q)*u;
      c+=vec3(.55,.95,.42)*Go*(exp(-q*q/430.)*.85+exp(-q*q/4200.)*.22+rg(q,18.,1.)*.75+rg(q,35.,1.)*.30);
      float qp=fract(T*.36);c+=vec3(.55,.95,.42)*Go*rg(q,18.+qp*52.,1.3)*(1.-qp)*.5;
      /* القرى: ذهبي وهي بتستنى، وموجة مي لما يوصل الضو */
      for(int i=0;i<4;i++){float s=length(w-P[i])*u,g=Lv[i];if(s<150.){float f=i==0?1.:.5;c+=vec3(1.,.72,.32)*g*f*(exp(-s*s/400.)*1.0+exp(-s*s/3000.)*.24+rg(s,i==0?18.:11.,.9)*.7);
        float v=Rg[i];if(v>0.&&v<1.){float e1=1.-pow(1.-v,2.);c+=vec3(.30,.92,.95)*g*f*(1.-v)*(rg(s,8.+e1*Rr,1.4+v*2.2)*1.15+rg(s,8.+e1*Rr*.58,1.2+v*1.6)*.6+exp(-s*s/900.)*(1.-v)*.55);}}}
      c+=mix(vec3(.03,.36,.42),vec3(.42,.95,.90),sw*sw)*(fr*(.10+.26*pow(sw,3.))+fx*(.22+1.25*pow(sw,4.)));
      c+=vec3(1.,.80,.50)*fx*pow(sw,18.)*1.5;c=mix(c,c*.96,smoothstep(1.,1.-2./R,r));
    }else{
      vec2 q=px/Z.y*150.,ce=floor(q);float s=h1(ce+.5);if(s>.955){vec2 f=fract(q)-vec2(h1(ce+3.5),h1(ce+7.5))*.7-.15;c+=vec3(.75,.95,.92)*smoothstep(.085,.0,length(f))*(.12+1.05*pow(h1(ce+11.5),2.))*(.8+.2*sin(T*1.3+s*900.));}
      float o=r-1.,l=exp(-o*95.),h=exp(-o*19.),v=exp(-o*5.5);c+=(mix(vec3(.10,.60,.62),vec3(.80,1.,.96),pow(sw,3.))*l*.75+mix(vec3(.03,.32,.38),vec3(.30,.86,.86),pow(sw,2.))*h*.50+vec3(.01,.15,.19)*v*.26)*(.16+1.15*pow(sw,4.));c+=vec3(1.,.76,.44)*h*pow(sw,20.)*.95;
    }
    float ds=length(p-sd*1.002),fl=.55+.45*In;c+=(vec3(1.,.93,.78)*.0115/(ds+.008)*smoothstep(.55,.0,ds)+vec3(1.,.60,.28)*exp(-ds*7.5)*.34)*fl*(1.+.05*sin(T*.7));
    float al=1.;c+=vec3(.78,1.,.95)*Wt*(exp(-di*di/(Px*Px*420.))*1.7+exp(-di*di/(Px*Px*9000.))*.35);
    c*=mix(Tp,1.,smoothstep(20.*Px,(R/Px>1100.?210.:150.)*Px,px.y));c=1.-exp(-c*1.32*smoothstep(0.,1.,In));
    if(Ir.z>0.){ /* مي: جهة الضو بتلمع والجهة الثانية بتعتم، والمشهد بيبين من تحتها */
      float li=dot(dv,vec2(-.51,-.86)),sp=ws*li;c*=1.-.38*clamp(-sp,0.,1.)*Fl;al=smoothstep(-.42,.16,wx);c*=al;
      float g=clamp(sp,0.,1.);c+=(vec3(.86,.98,1.)*pow(g,3.)*.95+vec3(.45,.86,.92)*g*g*.30+vec3(.75,.95,1.)*exp(-pow((wx-.02)/.085,2.))*(.16+.20*max(li,0.)))*Fl;}
    c+=(h1(px+fract(T)*61.)-.5)/255.;O=vec4(c,al);}`;
  /* خطوط الضو */
  var VL = `#version 300 es
  in vec3 a;uniform vec3 A,B[4];uniform mat3 V;uniform vec2 C,Z;uniform float R,Px;out float t,s,oc,id,ln;
  vec3 at(float k,float i){if(i>3.5)return A*(1.+.17*k);vec3 b=B[int(i)];float m=acos(clamp(dot(A,b),-1.,1.));vec3 q=(A*sin((1.-k)*m)+b*sin(k*m))/sin(m);return q*(1.+(i<.5?.30:.20)*m*(m>1.4?.62:1.)*sin(3.14159*k));}
  void main(){t=a.x;s=a.y;id=a.z;vec3 q=V*at(t,id),f=V*at(t+.004,id),g=V*at(t-.004,id);vec2 d=(f.xy-g.xy)*vec2(1.,-1.);float l=length(d);d=l>1e-6?d/l:vec2(0.,1.);
    float w=(id<.5?17.:id>3.5?13.:9.)*Px;vec2 p=C+R*vec2(q.x,-q.y)+vec2(-d.y,d.x)*s*w;oc=length(q.xy)<1.?smoothstep(-.03,.05,q.z):1.;ln=w/Px;gl_Position=vec4(p.x/Z.x*2.-1.,1.-p.y/Z.y*2.,0.,1.);}`;
  var FL = `#version 300 es
  precision highp float;in float t,s,oc,id,ln;uniform float T,Go;uniform vec4 Gr,Hd;out vec4 O;
  void main(){float x=abs(s)*ln,q;vec3 c=mix(vec3(.66,.95,.47),vec3(1.,.78,.44),smoothstep(.1,.95,t));
    if(id>3.5){q=(exp(-x*x/1.4)*.95+exp(-x*x/22.)*.28)*pow(1.-t,1.3)*Go;c=vec3(.74,1.,.58);}
    else{int i=int(id+.5);float g=Gr[i],hd=Hd[i],m=i==0?1.:.38,co=exp(-x*x/(i==0?1.35:.55)),ha=exp(-x*x/34.);
      float gr=smoothstep(g+.004,g-.012,t),tip=exp(-abs(t-g)*70.)*step(g,.995)*step(.002,g),dl=hd-t,cm=hd<0.?0.:dl>0.?exp(-dl*11.):exp(dl*150.);
      q=(co*.80+ha*.13)*m*gr*min(1.,t*9.+.3);q+=(co*1.2+ha*.55)*cm*gr*m;q+=(co+ha*.7)*tip*m;c=mix(c,vec3(1.,.99,.90),clamp(cm*co+tip*co,0.,1.)*.75);}
    O=vec4(c*q*oc*(1.-smoothstep(.8,1.,abs(s))),0.);}`;

  var g = cv.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'high-performance' });
  if (!g) { sec.classList.add('no-gl'); }
  var PG, PL, UG, UL, nIdx = 0, tw = 2048;
  function compile(vs, fs) {
    var sh = function (t, x) { var q = g.createShader(t); g.shaderSource(q, x); g.compileShader(q); return q; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, vs)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); return p;
  }
  function build() { PG = compile('#version 300 es\nin vec3 a;void main(){gl_Position=vec4(a.xy,0.,1.);}', FS); PL = compile(VL, FL); }
  /* بنستنى كرت الشاشة يخلص ترجمة على مهله */
  function built() {
    var x = g.getExtension('KHR_parallel_shader_compile');
    return new Promise(function (ok) { var n = 0; (function look() { if (!x || n++ > 240 || (g.getProgramParameter(PG, x.COMPLETION_STATUS_KHR) && g.getProgramParameter(PL, x.COMPLETION_STATUS_KHR))) ok(); else setTimeout(look, 30); })(); });
  }
  function names(p) {
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || 'link');
    var u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var k = g.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = g.getUniformLocation(p, k); } return u;
  }
  var bufQ, bufL;
  function init(img) {
    UG = names(PG); UL = names(PL);
    bufQ = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bufQ); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), g.STATIC_DRAW);
    var v = [], N = 72, k, i; for (k = 4; k >= 0; k--) { if (v.length) v.push(0, -1, k); for (i = 0; i <= N; i++) v.push(i / N, -1, k, i / N, 1, k); v.push(1, 1, k); }
    nIdx = v.length / 3; bufL = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bufL); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D); tw = img.width;
    [[g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q[0], q[1]); });
  }
  function picture() { return (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { return window.createImageBitmap ? createImageBitmap(im, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(function () { return im; }) : im; }); }

  /* ===== حساب العرض ===== */
  var dir = function (la, lo) { la *= RAD; lo *= RAD; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var lerp = function (a, b, t) { return a + (b - a) * t; }, cl = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, ss = function (a, b, v) { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, sm = function (a, b, v) { v = cl((v - a) / (b - a), 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
  var W = 0, H = 0, textX = 1e5, textY = 0, tagW = 90, hintW = 60, whoW = 50, whoH = 60, secT = 0, secH = 1, mob = false, Px = 1, q = 1, SD = SITES.map(function (s) { return dir(s[0], s[1]); }), P4 = [].concat.apply([], SD);
  if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || navigator.hardwareConcurrency <= 2) q = .75;
  function basis(la, lo) { var f = dir(la, lo), x = [Math.cos(lo * RAD), 0, -Math.sin(lo * RAD)], y = [f[1] * x[2] - f[2] * x[1], f[2] * x[0] - f[0] * x[2], f[0] * x[1] - f[1] * x[0]]; return [x, y, f]; }
  function hero(k) { var l = LOOK[k][mob ? 'm' : 'd']; var R = l[2] * (mob ? Math.min(W, H * .5) : Math.min(H, W * .6)); return [l[0], l[1], Math.log(R), l[3] * W, mob ? l[4] * H : (l[4] - l[2]) * H + R]; }
  function size() {
    if (!stage.clientWidth) return;
    W = stage.clientWidth; H = stage.clientHeight; mob = W < 961 && W / H < 1.25;
    var d = Math.min(devicePixelRatio || 1, mob ? 1.8 : 2), cap = mob ? 1.5e6 : 3e6; d = Math.min(d, Math.sqrt(cap / (W * H))) * q; Px = d;
    var w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (from) V0 = hero(look); textX = mob ? 1e5 : steps[0].parentNode.offsetLeft; tagW = tags[0].firstElementChild.offsetWidth; hintW = hint.offsetWidth / 2; textY = mob ? steps[0].offsetTop + steps[0].parentNode.offsetTop : H; secT = sec.getBoundingClientRect().top + scrollY; secH = Math.max(1, sec.offsetHeight - H) * .93; label();
  }
  function label() { whoW = who.firstElementChild.offsetWidth / 2; whoH = who.firstElementChild.offsetHeight; }

  /* ===== الحركة ===== */
  var V0, V1 = null, Vn = null, tV = 0, A3, t0 = 0, last = 0, clock = 0, raf = 0, vis = true, cur = 0, aim = 0, launch = 0, ready = false, spin = 0, vspin = 0, drag = null, mx = 0, my = 0, mxs = 0, mys = 0, stepNow = -1, hit = [-9, -9, -9, -9], frames = [], idle = 0, skip = false, acc = 0;
  var LAG = [0, .55, .85, 1.1], DUR = [1.5, 1.5, 1.4, 1.2], CYC = 4.6;
  function scroll() { aim = calm ? 0 : cl((scrollY - secT) / secH, 0, 1); idle = 0; wake(); }
  function view(p, T) {
    var h = V0; if (V1) { var k = sm(0, 1.7, T - tV); h = V0.map(function (v, i) { return lerp(V1[i], v, k); }); h[2] -= Math.sin(k * Math.PI) * .16; if (k >= 1) V1 = null; } Vn = h;
    var free = 1 - ss(.02, .3, p), In = calm ? 1 : 1 - Math.pow(1 - cl(T / 2.6, 0, 1), 4);
    var la = h[0] + free * (Math.sin(T * .17) * .5 + mys * 1.6), lo = h[1] + free * (Math.sin(T * .21) * 1.5 - mxs * 3 + spin) + (1 - In) * -34, lr = h[2] + (1 - In) * -.10;
    var B = basis(la, lo), R = Math.exp(lr), v = SD[0], ax = h[3] + R * dot(v, B[0]), ay = h[4] - R * dot(v, B[1]);
    var a = sm(.05, .46, p), b = sm(.62, .98, p);
    if (a > 0) {
      var g1 = mob ? [13, 80, Math.log(Math.min(W, 620) * 2.35), W * .655, H * .335] : [11, 77, Math.log(Math.min(H * 2.1, W * 1.17)), W * .352, H * .47], g2 = mob ? [21, 85.6, Math.log(W * 13), W * .5, H * .31] : [20, 85.6, Math.log(H * 8), W * .31, H * .50];
      var G = g1.map(function (x, i) { return lerp(x, g2[i], i === 2 ? b : ss(0, .8, b)); });
      la = lerp(la, G[0], a); lo = lerp(lo, G[1], a); lr = lerp(lr, G[2], a); ax = lerp(ax, G[3], a); ay = lerp(ay, G[4], a);
      B = basis(la, lo); R = Math.exp(lr);
    }
    return { B: B, R: R, cx: ax - R * dot(v, B[0]), cy: ay + R * dot(v, B[1]), In: In };
  }
  function frame(now) {
    raf = 0; var dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    if (idle > 15 && (skip = !skip)) { acc = dt; if (vis) wake(); return; } /* بعد ربع دقيقة هدوء: نص السرعة، توفير بطارية */
    if (idle <= 15) gauge(dt); dt += acc; acc = 0; clock += dt; idle += dt;
    cur += (aim - cur) * (1 - Math.exp(-dt * (window.__lenis ? 16 : 11))); if (Math.abs(aim - cur) < .0004) cur = aim;
    mxs += (mx - mxs) * Math.min(1, dt * 3); mys += (my - mys) * Math.min(1, dt * 3);
    if (!drag) { spin += vspin * dt; vspin *= Math.exp(-dt * 2.4); if (Math.abs(vspin) < 6) spin *= Math.exp(-dt * 1.5); }
    draw(); if (vis && !calm && !(cur > .985 && aim > .985)) wake();
  }
  function draw() {
    var T = clock, p = cur, v = view(p, T), B = v.B, R = v.R * Px, L = clock - launch, i, sun = mob ? [.52, .86, -.30] : [.66, .76, -.32], sl = Math.hypot(sun[0], sun[1], sun[2]);
    A3 = dir(from[0], from[1]);
    var go = calm ? 1 : ss(0, .5, L) * (1 - .0 * p), Gr = [], Hd = [], Rg = [], Lv = [], out = 1 - ss(.30, .5, p);
    for (i = 0; i < 4; i++) {
      var s = L - .35 - LAG[i], e = calm ? 1 : 1 - Math.pow(1 - cl(s / DUR[i], 0, 1), 2.2); Gr[i] = e; Lv[i] = Math.max(.0, ss(DUR[i] * .80, DUR[i] * 1.05, s)) || (calm ? 1 : 0); Lv[i] = Math.max(Lv[i], ss(.3, .45, p));
      var c = (s - DUR[i]) % CYC, tr = c / 1.7; Hd[i] = s > DUR[i] && !calm ? (tr < 1.08 ? tr * tr * (3 - 2 * Math.min(1, tr)) : -1) : -1;
      var w = s > DUR[i] - .05 && s < DUR[i] + 1.7 ? (s - DUR[i] + .05) / 1.6 : s > DUR[i] ? (c - 1.62) / 1.7 : 0; Rg[i] = calm ? 0 : cl(w, 0, 1); if (p > .3 && Rg[i] <= 0) Rg[i] = ((T + i * .7) % 2.6) / 2.6;
    }
    if (ready) {
      g.viewport(0, 0, cv.width, cv.height); g.disable(g.BLEND); g.useProgram(PG); g.bindBuffer(g.ARRAY_BUFFER, bufQ); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
      var D = (mob ? .0108 : .0084), sp = v.R * D / (mob ? 4.4 : 6.1), lv = Math.max(0, Math.log2(sp)), fl = Math.floor(lv), fr = lv - fl;
      g.uniform2f(UG.C, v.cx * Px, v.cy * Px); g.uniform2f(UG.Z, cv.width, cv.height); g.uniform1f(UG.R, R); g.uniform1f(UG.D0, D / Math.pow(2, fl)); g.uniform1f(UG.LM, ss(.45, .95, fr)); g.uniform1f(UG.T, T); g.uniform1f(UG.In, calm ? 1 : cl(T / 1.5, 0, 1)); g.uniform1f(UG.Px, Px); g.uniform1f(UG.Sp, tw / 6.2832);
      g.uniformMatrix3fv(UG.M, false, [B[0][0], B[0][1], B[0][2], B[1][0], B[1][1], B[1][2], B[2][0], B[2][1], B[2][2]]);
      g.uniform3f(UG.S, sun[0] / sl, sun[1] / sl, sun[2] / sl); g.uniform3fv(UG.Q, A3); g.uniform3fv(UG.P, P4); g.uniform4fv(UG.Rg, Rg); g.uniform4fv(UG.Lv, Lv); g.uniform1f(UG.Go, go); g.uniform1f(UG.Rr, lerp(mob ? 58 : 84, mob ? 40 : 58, ss(.2, .5, p)));
      var vx = v.cx + v.R * dot(SD[0], B[0]), vy = v.cy - v.R * dot(SD[0], B[1]), ik = cl((p - .79) / .185, 0, 1), ir = ik > 0 ? Math.pow(ik, 1.8) * (Math.hypot(Math.max(vx, W - vx), Math.max(vy, H - vy)) + 190) + 4 : 0;
      g.uniform4f(UG.Ir, vx * Px, vy * Px, ir * Px, (18 + Math.min(ir, 620) * .13) * Px); g.uniform1f(UG.Wt, ss(.70, .785, p) * (1 - ss(.80, .845, p))); g.uniform1f(UG.Tp, lerp(.55, .22, ss(.1, .4, p))); g.uniform1f(UG.Fl, 1 - ss(.90, .985, p));
      if (sec._o !== (ir > 0)) { sec._o = ir > 0; sec.classList.toggle('is-open', ir > 0); }
      g.drawArrays(g.TRIANGLES, 0, 3);
      if (out > .01) {
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(PL); g.bindBuffer(g.ARRAY_BUFFER, bufL); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
        g.uniform3fv(UL.A, A3); g.uniform3fv(UL.B, P4); g.uniformMatrix3fv(UL.V, false, [B[0][0], B[1][0], B[2][0], B[0][1], B[1][1], B[2][1], B[0][2], B[1][2], B[2][2]]); g.uniform2f(UL.C, v.cx * Px, v.cy * Px); g.uniform2f(UL.Z, cv.width, cv.height); g.uniform1f(UL.R, R); g.uniform1f(UL.Px, Px); g.uniform1f(UL.T, T); g.uniform1f(UL.Go, go * out); g.uniform4fv(UL.Gr, Gr.map(function (x) { return x * (out > .02 ? 1 : 0); })); g.uniform4fv(UL.Hd, Hd);
        g.drawArrays(g.TRIANGLE_STRIP, 0, nIdx);
      }
      if (!cv.classList.contains('is-on')) cv.classList.add('is-on');
    }
    labels(v, p, go, Lv, L);
  }
  function put(e, x, y, o) { if (o < .01) { if (e._o !== 0) { e.style.opacity = 0; e.style.visibility = 'hidden'; e._o = 0; } return; } e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; if (e._o !== o) { e.style.opacity = o.toFixed(3); e.style.visibility = 'visible'; e._o = o; } }
  function labels(v, p, go, Lv, L) {
    var pr = function (w, k) { k = k || 1; return [v.cx + v.R * k * dot(w, v.B[0]), v.cy - v.R * k * dot(w, v.B[1]), dot(w, v.B[2])]; };
    var a = pr(A3, 1.17); put(who, cl(a[0], whoW + 6, W - whoW - 6), Math.max(a[1] - 4, (mob ? 56 : 74) + whoH), go * (1 - ss(.05, .18, p)));
    var reg = ss(.30, .44, p) * (1 - ss(.60, .70, p));
    tags.forEach(function (e, i) { var b = pr(SD[i]), o = i ? reg : Math.max(ss(.5, 1, Lv[0]) * (1 - ss(.72, .82, p))); put(e, b[0], b[1], o * (b[2] > 0 ? 1 : 0)); if (!i && !mob) { var fl = b[0] + 24 + tagW > textX - 6; if (e._fl !== fl) { e._fl = fl; e.classList.toggle('is-flip', fl); } } });
    var b0 = pr(SD[0]), fo = ss(.6, 1, Lv[0]) * (1 - ss(.77, .82, p)), y0 = b0[1] + 9, tl = Math.min(b0[1] + H * .16, textY - 46), bot = mob ? Math.min(H, lerp(lerp(tl, b0[1] + H * .34, ss(.1, .4, p)), b0[1] + H, ss(.66, .76, p))) : H - lerp(58, 0, ss(.04, .16, p));
    fall.style.transform = 'translate3d(' + b0[0].toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) scaleY(' + Math.max(0, bot - y0).toFixed(1) + ')'; fall.style.opacity = fo.toFixed(3);
    var dk = ((clock - launch) % 2.4) / 1.5; put(drop, b0[0], y0 + (bot - y0) * dk * dk, dk < 1 ? fo * Math.min(1, dk * 6) * (1 - ss(.75, 1, dk)) : 0);
    put(hint, cl(b0[0], hintW + 10, W - hintW - 10), mob ? bot + 5 : H - 48, ss(.6, 1, Lv[0]) * (1 - ss(.02, .10, p)));
    var s = p < .13 ? 0 : p > .30 && p < .68 ? 1 : -2; if (s !== stepNow) { stepNow = s; steps.forEach(function (e, i) { e.classList.toggle('is-on', i === s); e.inert = i !== s; }); if (s !== 0) close(); }
    var gone = p > .985; if (stage._f !== gone) { stage._f = gone; stage.style.visibility = gone ? 'hidden' : 'visible'; }
    var so = 1 - ss(.74, .82, p); if (shade._f !== so) { shade._f = so; shade.style.opacity = so; }
    if (!calm && window.__village) window.__village.arrive(cl((p - .78) / .215, 0, 1));
  }
  /* مقياس السرعة: إذا الإطارات طوّلت بنقيس وقت كرت الشاشة نفسه، وبس إذا هو التعبان بننزّل الدقة درجة */
  var probes = 0, dotpx = new Uint8Array(4);
  function gauge(dt) {
    if (clock < 1.5 || probes > 8 || document.hidden) return; frames.push(dt); if (frames.length < 40) return;
    var s = frames.slice().sort(function (a, b) { return a - b; })[20]; frames = []; if (s < .021) return; probes++;
    var best = 1e3; for (var i = 0; i < 2; i++) { var t = performance.now(); draw(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, dotpx); best = Math.min(best, performance.now() - t); }
    if (best > 11 && q > .5) { q = Math.max(.5, q * (best > 20 ? .66 : .8)); size(); }
  }
  function wake() { if (raf || !g) return; if (performance.now() - last > 400) last = performance.now() - 16; raf = requestAnimationFrame(frame); }

  /* ===== تغيير البلد ===== */
  function say() { h1.textContent = 'من ' + name + '…'; whoName.textContent = name; [].forEach.call(menu.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === cc && name === TH.countries[cc].label); }); }
  function to(c, zoned) {
    var old = ready && Vn ? Vn.slice() : null; pick(c, zoned); say(); label(); if (!old) return; V1 = old; V0 = hero(look); tV = clock; launch = clock + .75; idle = 0; h1.classList.remove('is-new'); void h1.offsetWidth; h1.classList.add('is-new'); if (calm) { V1 = null; draw(); } wake();
  }
  function close() { menu.hidden = true; who.setAttribute('aria-expanded', 'false'); }
  who.addEventListener('click', function () { var op = menu.hidden; if (!op) { close(); return; } menu.hidden = false; who.setAttribute('aria-expanded', 'true'); var r = who.getBoundingClientRect(), s = stage.getBoundingClientRect(), mw = menu.offsetWidth, x = cl(r.left - s.left + r.width / 2 - mw / 2, 14, W - mw - 14); menu.style.left = x + 'px'; menu.style.top = r.bottom - s.top + 12 + 'px'; });
  document.addEventListener('pointerdown', function (e) { if (!menu.hidden && !menu.contains(e.target) && !who.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { close(); who.focus(); } });
  menu.addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; close(); if (TH.set) TH.set(b.getAttribute('data-c')); else to(b.getAttribute('data-c')); });
  document.addEventListener('thabat:country', function (e) { if (e.detail !== cc || name !== TH.countries[cc].label) to(e.detail); });

  /* ===== سحب الكرة والماوس ===== */
  stage.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button,.g-menu') || cur > .1 || e.button) return; drag = { x: e.clientX, y: e.clientY, s: spin, t: e.timeStamp, on: e.pointerType === 'mouse' }; vspin = 0; });
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse' && !drag) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; idle = 0; }
    if (!drag) return; var dx = e.clientX - drag.x; if (!drag.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) drag.on = true; else return; }
    var n = drag.s - dx / Math.exp(V0[2]) / RAD * .9, k = Math.max(8, e.timeStamp - drag.t) / 1000; vspin = cl((n - spin) / k, -160, 160); spin = n; drag.t = e.timeStamp; idle = 0; wake();
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { drag = null; }); });

  say(); size(); if (!g) return;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', function () { size(); scroll(); });
  new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) wake(); }).observe(sec);
  document.addEventListener('visibilitychange', function () { frames = []; last = performance.now(); if (!document.hidden && vis) wake(); });
  function start(first) { return Promise.all([picture(), built()]).then(function (r) { init(r[0]); if (r[0].close) r[0].close(); ready = true; if (first) { clock = 0; launch = 1.35; } last = performance.now(); scroll(); if (calm) draw(); }).catch(function (e) { ready = false; if (first) { sec.classList.add('no-gl'); size(); } console.warn(e); }); }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; cv.classList.remove('is-on'); });
  cv.addEventListener('webglcontextrestored', function () { build(); start(false); });
  build(); var im = new Image(); im.decoding = 'async'; im.onload = function () { start(true); }; im.onerror = function () { sec.classList.add('no-gl'); };
  im.src = cv.getAttribute(W * Math.min(devicePixelRatio || 1, 2) > 1300 ? 'data-l' : 'data-s');
  /* للفحص: نوقف الوقت على لحظة معيّنة */
  window.__globe = { seek: function (t, p) { cancelAnimationFrame(raf); raf = 1; clock = t; cur = aim = p == null ? cur : p; draw(); }, set: to, info: function () { return { q: q, px: Px, w: cv.width, h: cv.height, ready: ready }; } };
})();
