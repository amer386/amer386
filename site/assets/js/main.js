// ثبات لإدارة المشاريع — الحركة والتفاعل
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#year').textContent = new Date().getFullYear();

  // ===== Lenis: سكرول ناعم متل المواقع الفخمة =====
  let lenis = null;
  if (window.Lenis && !reduced && !/[?&]nolenis\b/.test(location.search)) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    document.documentElement.classList.add('has-lenis');
    window.__lenis = lenis;
    const lenisRaf = t => { lenis.raf(t); requestAnimationFrame(lenisRaf); };
    requestAnimationFrame(lenisRaf);
    // روابط القائمة (#wells …) بتنزل بنعومة تحت شريط التنقل
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.6 });
    });
  }

  // ===== التنقل =====
  const nav = $('#nav');
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open);
    links.classList.toggle('is-open', open);
  });
  links.addEventListener('click', e => {
    if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); links.classList.remove('is-open'); }
  });

  // ===== الفيلم: 226 صورة بتمشي مع السكرول =====
  const story = $('#story');
  const canvas = $('#film');
  const ctx = canvas.getContext('2d');
  const loader = $('#loader');
  const gauge = $('#gauge');
  const depthNum = $('#depthNum');
  const gaugeFill = $('#gaugeFill');
  const bar = $('#progressBar');
  const caps = $$('.cap').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out, live: null }));

  // عدد الصور ومجلدها من الـ HTML (data-frames / data-dir)، فمنبدّل الفيلم بدون ما نلمس الكود
  const FRAMES = +($('.stage').dataset.frames || 226);
  const FRAMES_DIR = $('.stage').dataset.dir || 'assets/frames';
  const BG = '#FFFFFF';            // الأبيض بيختفي بـ multiply فبتبان الخلفية الفخمة
  const stage = $('.stage');
  const luxWord = $('#luxWord');
  const mobile = matchMedia('(max-width: 760px)');
  const frameUrl = i => `${FRAMES_DIR}/${mobile.matches ? 'm' : 'd'}/${String(i + 1).padStart(3, '0')}.webp`;

  let frames = [], loaded = 0, drawn = -1, want = 0, batch = 0;

  // أقرب صورة محمّلة للصورة المطلوبة
  const nearest = i => {
    for (let d = 0; d < FRAMES; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  };

  const draw = force => {
    const i = nearest(want);
    if (i < 0 || (!force && i === drawn)) return;
    const img = frames[i], cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    let s, x, y;
    if (mobile.matches) {
      // عالموبايل: البئر بالنص بين شريط التنقل وأعلى نص، مهما كان طول الشاشة، فما بيركب النص عليه
      const { top, bottom } = mobileBox;
      s = Math.min((cw / iw) * 1.12, (bottom - top) / (ih * .9));
      x = (cw - iw * s) / 2;
      y = (top + bottom) / 2 - ih * s * .5;
    } else {
      // عالكمبيوتر: الفيلم عالشمال والنصوص عاليمين متل DRIP، والخلفية بتكمّل لحالها
      s = Math.min((cw * .84) / iw, (ch * 1.04) / ih);
      x = cw * .355 - (iw * s) / 2;
      y = (ch - ih * s) / 2;
    }
    // الخلفية الغامقة: الصور مقصوصة (شفافة)، فمنمسح بدل ما نعبّي أبيض
    if (stage.dataset.bg === 'dark') ctx.clearRect(0, 0, cw, ch);
    else { ctx.fillStyle = BG; ctx.fillRect(0, 0, cw, ch); }
    ctx.drawImage(img, x, y, iw * s, ih * s);
    if (drawn < 0) stage.classList.add('is-ready');
    drawn = i;
  };

  // المساحة الفاضية للبئر عالموبايل: من تحت شريط التنقل لفوق أعلى عنوان بالمشهد
  let mobileBox = { top: 0, bottom: 1 };
  let stageW = 0;
  const sizeCanvas = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    // بعض متصفحات الآيفون بتحسب 100svh غلط، فمنعطي المشهد طول الشاشة الحقيقي
    // (بس لما يتغيّر العرض، مشان ما يقفز المشهد لما يطلع وينزل شريط المتصفح)
    if (innerWidth !== stageW) { stageW = innerWidth; stage.style.setProperty('--stage-h', innerHeight + 'px'); }
    const capTop = Math.min(...caps.map(c => c.el.offsetTop));
    mobileBox = { top: (nav.offsetHeight + 10) * dpr, bottom: (capTop - 14) * dpr };
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw(true);
  };

  // تحميل الصور: 6 بنفس الوقت، بالترتيب، وأول وحدة بتبيّن على طول
  const loadFrames = () => {
    const id = ++batch;
    frames = new Array(FRAMES);
    loaded = 0;
    drawn = -1;
    loader.classList.remove('is-done');
    let next = 0;
    const pump = () => {
      if (id !== batch || next >= FRAMES) return;
      const i = next++;
      const img = new Image();
      img.decoding = 'async';
      // منفكّ ضغط الصورة قبل ما نستعملها، فما بيصير تعليق وقت أول رسمة إلها
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => {
        if (id !== batch) return;
        frames[i] = img;
        loaded++;
        loader.style.setProperty('--p', (loaded / FRAMES).toFixed(3));
        if (loaded === FRAMES) loader.classList.add('is-done');
        if (drawn < 0 || Math.abs(i - want) < Math.abs(drawn - want)) draw(true);
        pump();
      });
      img.onerror = pump;
      img.src = frameUrl(i);
    };
    for (let k = 0; k < 6; k++) pump();
  };
  const filmMode = () => stage.dataset.mode === 'film';
  if (stage.dataset.bg === 'dark') document.body.classList.add('hero-dark');

  // ===== وضع "render": رندر البئر السطحي الأصلي، والماء بس بيتحرك =====
  const hw = $('#hw');
  const hwEls = hw && {
    stream: $('#hwStream'), surface: $('#hwSurface'), puddle: $('#hwPuddle'),
    spills: [$('#hwSpill1'), $('#hwSpill2')], floorR: $('#hwFloorRipples'),
    bucketR: $('#hwBucketRipples'), drops: $('#hwDrops'),
  };
  const smoothstep = t => t * t * (3 - 2 * t);
  let tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  addEventListener('pointermove', e => {
    tiltTX = (e.clientX / innerWidth - .5) * 2;
    tiltTY = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });
  const renderWell = p => {
    const flow = smoothstep(range(p, .28, .4));
    const fill = range(p, .36, .68);
    const spill = smoothstep(range(p, .64, .9));
    hwEls.stream.style.opacity = flow.toFixed(3);
    hwEls.drops.style.opacity = flow.toFixed(3);
    hwEls.bucketR.style.opacity = (range(fill, .55, .8) * flow).toFixed(3);
    hwEls.surface.setAttribute('opacity', (range(fill, .5, .9) * .95).toFixed(3));
    hwEls.spills.forEach(s => { s.style.opacity = spill.toFixed(3); });
    hwEls.floorR.style.opacity = spill.toFixed(3);
    const rx = 20 + spill * 115;
    hwEls.puddle.setAttribute('rx', rx.toFixed(1));
    hwEls.puddle.setAttribute('ry', (rx * .3).toFixed(1));
    hwEls.puddle.setAttribute('opacity', spill.toFixed(3));
    // الكاميرا: زوم على الدلو وقت الماء، وبعدين بترجع لورا
    const zoom = 1 + .8 * smoothstep(range(p, .22, .5)) - .7 * smoothstep(range(p, .7, .94));
    hw.style.setProperty('--zoom', zoom.toFixed(4));
    hw.style.setProperty('--turn', ((p - .5) * 6).toFixed(2));
  };
  // ميلان خفيف مع الماوس، فبيحس الزائر إنو البئر مجسّم
  const tilt = () => {
    tiltX += (tiltTX - tiltX) * .06;
    tiltY += (tiltTY - tiltY) * .06;
    if (hw) {
      hw.style.setProperty('--rx', (-tiltY * 3).toFixed(2));
      hw.style.setProperty('--ry', (tiltX * 4).toFixed(2));
    }
    requestAnimationFrame(tilt);
  };
  if (hw && stage.dataset.mode === 'render' && !reduced) requestAnimationFrame(tilt);
  mobile.addEventListener('change', () => { if (filmMode()) { loadFrames(); sizeCanvas(); } });

  let target = 0, current = 0, raf = 0, lastDepth = -1;

  // مقاسات الصفحة بتنقاس مرة وحدة (وعند تغيير الحجم)، مش مع كل حركة سكرول،
  // لأن القياس والكتابة ورا بعض بيجبروا المتصفح يعيد ترتيب الصفحة كل فريم وهاد اللي بيعمل تعليق
  const L = { storyTop: 0, storyH: 1, stepsTop: 0, stepsH: 1, routesTop: 0, routesH: 1, max: 1 };
  const absTop = el => el.getBoundingClientRect().top + scrollY;
  const measure = () => {
    L.storyTop = absTop(story); L.storyH = story.offsetHeight;
    const st = document.getElementById('steps'), ro = document.getElementById('routes');
    if (st) { L.stepsTop = absTop(st); L.stepsH = st.offsetHeight || 1; }
    if (ro) { L.routesTop = absTop(ro); L.routesH = ro.getBoundingClientRect().height || 1; }
    L.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  };
  measure();
  // الصور الكسولة بتغيّر طول الصفحة لما تتحمّل، فمنعيد القياس لحاله
  if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(document.body);

  const readScroll = () => {
    const total = L.storyH - innerHeight;
    target = total > 0 ? clamp((scrollY - L.storyTop) / total) : 0;
    if (!Number.isFinite(current)) current = target;
  };

  const render = p => {
    window.__storyP = p;
    if (window.WELL3D) window.WELL3D.setProgress(p);
    else if (stage.dataset.mode === 'render' && hw) renderWell(p);
    else if (filmMode()) { want = Math.round(p * (FRAMES - 1)); draw(); }

    // كلمة "ثبات" بالخلفية بتتحرك أبطأ من الفيلم، فبيصير عمق
    luxWord.style.transform = `translateY(${(p * -60).toFixed(1)}px) scale(${(1 + p * .08).toFixed(3)})`;

    // عدّاد العمق: بيشتغل وقت ما الأرض عم تنفتح (أول تلت الفيلم)
    const MAX_DEPTH = stage.dataset.mode === '3d' ? 15 : 60;   // البئر السطحي 15 م، والفيلم الارتوازي 60 م
    const depth = Math.round(MAX_DEPTH * ease(range(p, .03, .3)));
    gauge.classList.toggle('is-on', p > .04 && p < .33);
    if (depth !== lastDepth) {
      depthNum.textContent = depth;
      gaugeFill.style.transform = `scaleY(${depth / MAX_DEPTH})`;
      lastDepth = depth;
    }

    // العناوين
    caps.forEach(c => {
      const fadeIn = range(p, c.a, c.a + .03);
      const fadeOut = 1 - range(p, c.b - .03, c.b);
      const o = c.a === 0 ? fadeOut : fadeIn * fadeOut;
      const y = (1 - fadeIn) * 30 - (1 - fadeOut) * 30;
      c.el.style.opacity = o.toFixed(3);
      c.el.style.setProperty('--y', `${(c.a === 0 ? -(1 - fadeOut) * 30 : y).toFixed(1)}px`);
      const live = o > .5;
      if (live !== c.live) { c.el.classList.toggle('is-live', live); c.el.setAttribute('aria-hidden', !live); c.live = live; }
    });

    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    stage.style.setProperty('--fade', range(p, .965, 1).toFixed(3));
  };

  const tick = () => {
    // Lenis أصلاً بينعّم السكرول، فمنخفّف التنعيم هون مشان ما يصير بطء مضاعف
    current += (target - current) * (reduced ? 1 : lenis ? .4 : .12);
    if (Math.abs(target - current) < .0004) current = target;
    try { render(current); } catch (err) { window.__renderErr = String(err && err.stack || err); }
    raf = current !== target ? requestAnimationFrame(tick) : 0;
  };
  const onScroll = () => {
    readScroll();
    // الشريط اللي فوق شفاف فوق الافتتاحية الغامقة، وبياخد خلفيته بس بعد ما تخلص
    nav.classList.toggle('is-solid', scrollY > L.storyTop + L.storyH - innerHeight - 40);
    if (!raf) raf = requestAnimationFrame(tick);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); sizeCanvas(); onScroll(); });
  // إذا الـ 3D ما اشتغل (متصفح قديم أو النت قطع)، منرجع للفيلم
  const toFilm = () => {
    if (stage.dataset.mode !== '3d' || window.WELL3D) return;
    stage.dataset.mode = 'film';
    loadFrames();
    sizeCanvas();
    want = Math.round(current * (FRAMES - 1));
  };
  addEventListener('well3d:fail', toFilm);
  if (filmMode()) loadFrames();
  else if (stage.dataset.mode === '3d') setTimeout(toFilm, 8000);
  sizeCanvas();
  readScroll(); current = target; render(current); onScroll();

  // رابط بيفتح القصة عند نقطة معيّنة، مثلاً #p=0.5 (مفيد للمعاينة)
  const deep = /^#p=([\d.]+)$/.exec(location.hash);
  if (deep) {
    const go = () => {
      const y = (story.offsetHeight - innerHeight) * clamp(+deep[1]);
      if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
    };
    addEventListener('load', () => { go(); setTimeout(go, 600); });
  }

  // ===== ظهور العناصر + العدّادات =====
  const countUp = el => {
    const to = +el.dataset.to;
    const fmt = n => n.toLocaleString('en-US');
    if (reduced) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1800;
    const step = now => {
      const t = clamp((now - t0) / dur);
      el.textContent = fmt(Math.round(to * ease(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      $$('.count', e.target).forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // ===== خط الخطوات يرسم نفسه =====
  const steps = $('#steps');
  const stepsLine = $('#stepsLine');
  let lastSteps = -1;
  const drawSteps = () => {
    const t = range(innerHeight * .7 - (L.stepsTop - scrollY), 0, L.stepsH);
    const v = Math.round(1000 * (1 - t));
    if (v !== lastSteps) { stepsLine.style.strokeDashoffset = v; lastSteps = v; }
  };

  // ===== الخريطة: الطرق بترتسم مع السكرول =====
  const routes = $('#routes');
  const routePaths = $$('.route:not(.route-soft)', routes);
  let lastRoutes = -1;
  const drawRoutes = () => {
    const t = range(innerHeight * .9 - (L.routesTop - scrollY), 0, L.routesH * .9);
    if (t === lastRoutes) return;   // الخريطة مش بالشاشة أو ما تحرّكت: ولا كتابة
    lastRoutes = t;
    routePaths.forEach((path, i) => path.style.setProperty('--off', (1 - ease(range(t, i * .15, .55 + i * .15))).toFixed(3)));
    routes.style.setProperty('--node', range(t, 0, .25).toFixed(3));
    routes.style.setProperty('--soft', range(t, .2, .5).toFixed(3));
    routes.style.setProperty('--trav', range(t, .75, .95).toFixed(3));
  };

  // ===== معرض أرض الواقع: سحب بالماوس، أزرار، والفيديو بيشتغل لما يبين =====
  const reel = $('#reel');
  const step = () => Math.max(260, reel.clientWidth * .6);
  // بالعربي الاتجاه من اليمين لليسار، فـ "التالي" يعني لليسار
  $$('.reel-btn').forEach(b => b.addEventListener('click', () => {
    reel.scrollBy({ left: b.dataset.dir === 'next' ? -step() : step(), behavior: 'smooth' });
  }));
  let dragX = null, startLeft = 0, moved = false;
  reel.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    dragX = e.clientX; startLeft = reel.scrollLeft; moved = false;
    reel.classList.add('is-drag');
  });
  addEventListener('pointermove', e => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    if (Math.abs(dx) > 4) moved = true;
    reel.scrollLeft = startLeft - dx;
  });
  addEventListener('pointerup', () => { if (dragX !== null) { dragX = null; reel.classList.remove('is-drag'); } });
  reel.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  if (!reduced) {
    const vio = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: .5 });
    $$('video', reel).forEach(v => vio.observe(v));
  }

  // ===== زينة السكرول: خط الماء والأوراق الطايرة =====
  const trail = $('.trail');
  const floaters = $$('.floater');
  const decorate = () => {
    trail.style.setProperty('--tp', (scrollY / L.max).toFixed(4));
    if (reduced) return;
    floaters.forEach(f => {
      const sp = +f.style.getPropertyValue('--speed');
      f.style.transform = `translateY(${(-scrollY * sp).toFixed(1)}px) rotate(${(scrollY * sp * .08).toFixed(1)}deg)`;
    });
  };
  let decoRaf = 0;
  const onDeco = () => {
    if (decoRaf) return;
    decoRaf = requestAnimationFrame(() => { decoRaf = 0; drawSteps(); drawRoutes(); decorate(); });
  };
  addEventListener('scroll', onDeco, { passive: true });
  addEventListener('resize', onDeco);
  onDeco();

  // ===== المساجد: اختيار المساحة =====
  const mSize = $('#mSize'), mUsd = $('#mUsd'), mAed = $('#mAed'), mCta = $('#mosqueCta');
  $$('.size').forEach(btn => btn.addEventListener('click', () => {
    $$('.size').forEach(b => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', b === btn); });
    [mSize, mUsd, mAed].forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    mSize.textContent = btn.dataset.m2;
    mUsd.textContent = btn.dataset.usd;
    mAed.textContent = btn.dataset.aed;
    mCta.dataset.pick = `مسجد ${btn.dataset.m2} م²`;
  }));

  // ===== أزرار "اطلب" تختار المشروع بالنموذج =====
  const fProject = $('#fProject');
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pick]');
    if (a) fProject.value = a.dataset.pick;
  });

  // ===== النموذج يفتح واتساب برسالة جاهزة =====
  $('#orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#fName').value.trim();
    const plaque = $('#fPlaque').value.trim();
    const lines = [
      'السلام عليكم، أرغب في طلب مشروع مع ثبات:',
      `المشروع: ${fProject.value}`,
      name && `الاسم: ${name}`,
      plaque && `الاسم على اللوحة: ${plaque}`,
    ].filter(Boolean);
    const to = (window.THABAT && window.THABAT.current || { wa: '96871186862' }).wa; // رقم دولة الزبون
    window.open(`https://wa.me/${to}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
})();

// ===== عارض صور البطاقات: ضغطة على صورة بتفتحها كبيرة، مع التالي والسابق =====
(() => {
  const lb = document.getElementById('lightbox');
  if (!lb || !lb.showModal) return;
  const media = lb.querySelector('.lb-media'), cap = lb.querySelector('.lb-cap');
  let list = [], idx = 0;
  const show = i => {
    idx = (i + list.length) % list.length;
    const b = list[idx];
    media.innerHTML = '';
    if (b.dataset.video) {
      const v = document.createElement('video');
      Object.assign(v, { src: b.dataset.video, poster: b.dataset.full, controls: true, autoplay: true, playsInline: true, loop: true });
      media.append(v);
    } else {
      const img = new Image();
      img.src = b.dataset.full; img.alt = b.dataset.cap;
      media.append(img);
    }
    cap.textContent = b.dataset.cap;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.gal-thumb');
    if (!b) return;
    list = [...b.closest('.gal').querySelectorAll('.gal-thumb')];
    show(list.indexOf(b));
    lb.showModal();
    if (window.__lenis) window.__lenis.stop();
  });
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
  // ضغطة على الخلفية الغامقة بتسكّر
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(idx + 1);
    if (e.key === 'ArrowRight') show(idx - 1);
  });
  lb.addEventListener('close', () => { media.innerHTML = ''; if (window.__lenis) window.__lenis.start(); });
})();
