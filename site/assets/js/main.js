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

  // ===== مقاسات الصفحة: بتنقاس مرة وعند تغيير الحجم، مش مع كل حركة سكرول =====
  const story = $('#story');
  const L = { stepsTop: 0, stepsH: 1, routesTop: 0, routesH: 1, max: 1 };
  const absTop = el => el.getBoundingClientRect().top + scrollY;
  const measure = () => {
    const st = document.getElementById('steps'), ro = document.getElementById('routes');
    if (st) { L.stepsTop = absTop(st); L.stepsH = st.offsetHeight || 1; }
    if (ro) { L.routesTop = absTop(ro); L.routesH = ro.getBoundingClientRect().height || 1; }
    L.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  };
  measure();
  if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(document.body);
  // الشريط اللي فوق شفاف فوق الافتتاحية، وبياخد خلفيته بعد ما تخلص
  const navState = () => nav.classList.toggle('is-solid', scrollY > story.offsetHeight - innerHeight - 40);
  addEventListener('scroll', navState, { passive: true });
  addEventListener('resize', () => { measure(); navState(); });
  navState();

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
