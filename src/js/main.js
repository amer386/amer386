/* الحركة والتفاعل بباقي الصفحة: السكرول الناعم، الشريط اللي فوق، المعرض، المساجد، النموذج، وعارض الصور */
import Lenis from 'lenis';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('#year').textContent = new Date().getFullYear();

/* ===== السكرول =====
   الماوس: سكرول ناعم (Lenis)، وبيشتغل بس وقت الحركة.
   التلفون: السكرول الأصلي تبع الجهاز، هو الأنعم، وما في كود بيوقف بطريق الإصبع. */
const plain = /[?&]nolenis\b/.test(location.search), mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
let lenis = null, glide = y => scrollTo({ top: y, behavior: 'instant' });
if (!calm && !plain && mouse) {
  lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true });
  document.documentElement.classList.add('js-scroll');
  window.__lenis = lenis;
  let run = 0, rest = 0;
  const tick = t => {
    lenis.raf(t);
    rest = lenis.isScrolling ? 0 : rest + 1;
    run = rest < 12 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { rest = 0; if (!run) { lenis.time = performance.now() - 16; run = requestAnimationFrame(tick); } };
  addEventListener('wheel', wake, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  glide = y => { lenis.scrollTo(y, { duration: 1.6 }); wake(); };
} else if (!calm) {
  document.documentElement.classList.add('js-scroll');
  glide = y => {
    const from = scrollY, t0 = performance.now(); let on = true;
    ['touchstart', 'wheel'].forEach(n => addEventListener(n, () => { on = false; }, { passive: true, once: true }));
    requestAnimationFrame(function step(t) {
      const k = clamp((t - t0) / 1500);
      if (on) scrollTo({ top: from + (y - from) * ease(k), behavior: 'instant' });
      if (on && k < 1) requestAnimationFrame(step);
    });
  };
}
/* روابط القائمة (#wells …) بتنزل بنعومة تحت شريط التنقل */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href').length < 2) return;
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  glide(Math.max(0, target.getBoundingClientRect().top + scrollY - 70));
});

/* ===== قائمة التلفون ===== */
const nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
const openMenu = on => { toggle.setAttribute('aria-expanded', on); links.classList.toggle('is-open', on); };
toggle.addEventListener('click', () => openMenu(toggle.getAttribute('aria-expanded') !== 'true'));
links.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });

/* ===== مقاسات الصفحة: بتنقاس مرة وعند تغيير الحجم، مش مع كل حركة سكرول ===== */
const story = $('#story'), steps = $('#steps'), stepsLine = $('#stepsLine');
const at = { story: 0, steps: 0, stepsH: 1 };
let solid = null, drawn = -1, busy = 0;
const onScroll = () => {
  busy = 0;
  /* الشريط شفاف فوق الافتتاحية، وبياخد خلفيته بعد ما تخلص */
  const s = scrollY > at.story;
  if (s !== solid) { solid = s; nav.classList.toggle('is-solid', s); }
  /* خط الخطوات برسم نفسه */
  const v = Math.round(1000 * (1 - clamp((innerHeight * .7 - (at.steps - scrollY)) / at.stepsH)));
  if (v !== drawn) { drawn = v; stepsLine.style.strokeDashoffset = v; }
};
const later = () => { if (!busy) busy = requestAnimationFrame(onScroll); };
const measure = () => {
  at.story = story.offsetTop + story.offsetHeight - 90;
  at.steps = steps.getBoundingClientRect().top + scrollY; at.stepsH = steps.offsetHeight || 1;
  later();
};
measure(); onScroll();
addEventListener('scroll', later, { passive: true });
addEventListener('resize', measure);
if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);

/* ===== ظهور العناصر + العدّادات ===== */
const fmt = n => n.toLocaleString('en-US');
const countUp = el => {
  const to = +el.dataset.to;
  if (calm) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  requestAnimationFrame(function step(now) {
    const t = clamp((now - t0) / 1800);
    el.textContent = fmt(Math.round(to * ease(t)));
    if (t < 1) requestAnimationFrame(step);
  });
};
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in'); $$('.count', e.target).forEach(countUp); seen.unobserve(e.target);
}), { threshold: .18, rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach(el => seen.observe(el));
$$('.g-nums .count').forEach(countUp);

/* ===== معرض أرض الواقع: سحب بالماوس، أزرار، والفيديو بيشتغل لما يبين ===== */
const reel = $('#reel');
const jump = () => Math.max(260, reel.clientWidth * .6);
/* بالعربي الاتجاه من اليمين لليسار، فـ "التالي" يعني لليسار */
$$('.reel-btn').forEach(b => b.addEventListener('click', () => reel.scrollBy({ left: b.dataset.dir === 'next' ? -jump() : jump(), behavior: 'smooth' })));
let dragX = null, startLeft = 0, moved = false;
reel.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  dragX = e.clientX; startLeft = reel.scrollLeft; moved = false; reel.classList.add('is-drag');
});
addEventListener('pointermove', e => {
  if (dragX === null) return;
  const dx = e.clientX - dragX;
  if (Math.abs(dx) > 4) moved = true;
  reel.scrollLeft = startLeft - dx;
}, { passive: true });
addEventListener('pointerup', () => { if (dragX !== null) { dragX = null; reel.classList.remove('is-drag'); } });
reel.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
/* صورة الفيديو بتنزل لما الزبون يقرّب عليه، مش من أول الصفحة */
const near = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => { if (on) { v.poster = v.dataset.poster; near.unobserve(v); } }), { rootMargin: '1400px' });
$$('video', reel).forEach(v => near.observe(v));
if (!calm) {
  const play = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => {
    if (on) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .5 });
  $$('video', reel).forEach(v => play.observe(v));
}

/* ===== المساجد: اختيار المساحة ===== */
const mSize = $('#mSize'), mUsd = $('#mUsd'), mAed = $('#mAed'), mCta = $('#mosqueCta');
$$('.size').forEach(btn => btn.addEventListener('click', () => {
  $$('.size').forEach(b => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', b === btn); });
  [mSize, mUsd, mAed].forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  mSize.textContent = btn.dataset.m2; mUsd.textContent = btn.dataset.usd; mAed.textContent = btn.dataset.aed;
  mCta.dataset.pick = `مسجد ${btn.dataset.m2} م²`;
}));

/* ===== أزرار "اطلب" بتختار المشروع بالنموذج، والنموذج بيفتح واتساب برسالة جاهزة ===== */
const fProject = $('#fProject');
document.addEventListener('click', e => { const a = e.target.closest('[data-pick]'); if (a) fProject.value = a.dataset.pick; });
$('#orderForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#fName').value.trim(), plaque = $('#fPlaque').value.trim();
  const lines = ['السلام عليكم، أرغب في طلب مشروع مع ثبات:', `المشروع: ${fProject.value}`, name && `الاسم: ${name}`, plaque && `الاسم على اللوحة: ${plaque}`].filter(Boolean);
  const to = (window.THABAT.current || { wa: '96871186862' }).wa; /* رقم دولة الزبون */
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

/* ===== عارض الصور: ضغطة على صورة بتفتحها كبيرة، مع التالي والسابق ===== */
const lb = $('#lightbox');
if (lb && lb.showModal) {
  const media = $('.lb-media', lb), cap = $('.lb-cap', lb);
  let list = [], idx = 0;
  const show = i => {
    idx = (i + list.length) % list.length;
    const b = list[idx], video = b.dataset.video, el = video ? document.createElement('video') : new Image();
    if (video) Object.assign(el, { src: video, poster: b.dataset.full, controls: true, autoplay: true, playsInline: true, loop: true });
    else Object.assign(el, { src: b.dataset.full, alt: b.dataset.cap });
    media.replaceChildren(el); cap.textContent = b.dataset.cap;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.gal-thumb');
    if (!b) return;
    list = $$('.gal-thumb', b.closest('.gal')); show(list.indexOf(b)); lb.showModal();
    if (lenis) lenis.stop();
  });
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
  $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); }); /* ضغطة على الخلفية بتسكّر */
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx + 1); if (e.key === 'ArrowRight') show(idx - 1); });
  lb.addEventListener('close', () => { media.replaceChildren(); if (lenis) lenis.start(); });
}
