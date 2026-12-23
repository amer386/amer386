/* الحجز بالصفحة الرئيسية: الدولة بتغيّر الأسعار بكل الموقع، والزر بيفتح واتساب دولة الزبون */
(function () {
  var T = window.THABAT, C = T.countries;
  var W = [
    { name: 'البئر السطحي', title: 'بئر سطحي', serve: '10 إلى 15 شخصًا', days: '15 إلى 20 يومًا' },
    { name: 'البئر العميق', title: 'بئر عميق', serve: '20 إلى 25 شخصًا', days: '20 إلى 25 يومًا' },
    { name: 'البئر الارتوازي', title: 'بئر ارتوازي', serve: '100 إلى 120 شخصًا', days: '20 إلى 25 يومًا' }
  ];
  var S = ['الهند', 'النيبال', 'باكستان', 'اختاروا لي المكان'];
  var st = { c: T.first(), w: 0, s: 3, name: '' };
  var $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var $ = function (q) { return document.querySelector(q); };
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var link = function (n, m) { return 'https://wa.me/' + n + '?text=' + encodeURIComponent(m); };
  function press(attr, val) { $$('[' + attr + ']').forEach(function (e) { e.setAttribute('aria-pressed', e.getAttribute(attr) === String(val)); }); }

  function render() {
    var c = C[st.c], w = W[st.w], price = fmt(c.p[st.w]), L = st.name.length;
    var v = { cur: c.cur, price: price, well: w.name, serve: w.serve, days: w.days, site: S[st.s], country: c.label, wa: c.shown,
      name: st.name || 'لم يُكتب بعد', title: w.title, plSite: st.s === 3 ? '' : S[st.s] };
    $$('[data-b]').forEach(function (e) { e.textContent = v[e.getAttribute('data-b')]; });
    $$('[data-price]').forEach(function (e) { e.textContent = fmt(c.p[+e.getAttribute('data-price')]); });
    press('data-country', st.c); press('data-well', st.w); press('data-site', st.s);
    $('#artesianNote').hidden = st.w !== 2;
    var p = $('#plName');
    p.textContent = st.name || 'اسم من تحب';
    p.classList.toggle('is-empty', !st.name);
    p.style.fontSize = L <= 12 ? '8cqi' : L <= 22 ? '6.4cqi' : L <= 36 ? '4.8cqi' : '3.8cqi';
    $('#bookWa').href = link(c.wa, 'السلام عليكم، أرغب في حجز ' + w.name + '\nالاسم على اللوحة: ' + (st.name || 'أحدده معكم') +
      '\nمكان التنفيذ: ' + S[st.s] + '\nبلدي: ' + c.label + '\nالسعر: ' + price + ' ' + c.cur);
    $('#bookAsk').href = link(c.wa, 'السلام عليكم، لدي سؤال عن حفر بئر');
    $$('[data-country-list]').forEach(function (e) { e.value = st.c; });
    T.current = c; /* زر المسجد بيبعت على نفس الرقم */
  }
  function on(attr, key, num) {
    $$('[' + attr + ']').forEach(function (e) {
      e.addEventListener('click', function () { var x = e.getAttribute(attr); st[key] = num ? +x : x; render(); });
    });
  }
  /* الكرة الأرضية فوق والحجز تحت على نفس البلد دايماً */
  T.set = function (c) { if (!C[c]) return; st.c = c; render(); document.dispatchEvent(new CustomEvent('thabat:country', { detail: c })); };
  $$('[data-country]').forEach(function (e) { e.addEventListener('click', function () { T.set(e.getAttribute('data-country')); }); });
  $$('[data-country-list]').forEach(function (e) { e.addEventListener('change', function () { T.set(e.value); }); });
  on('data-well', 'w', true); on('data-site', 's', true);
  $$('[data-book]').forEach(function (e) { e.addEventListener('click', function () { st.w = +e.getAttribute('data-book'); render(); }); });
  $('#bookName').addEventListener('input', function (e) { st.name = e.target.value.trim(); render(); });
  render();

  /* على التلفون: البئر اللي الزبون بيسحب عليه بيصير هو المختار، فبيطلع سعره بالشريط وبالحجز */
  var row = $('.wells'), cards = $$('.well-card'), pulled = false;
  if (row && 'IntersectionObserver' in window) {
    row.addEventListener('scroll', function () { pulled = true; }, { passive: true });
    var front = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (pulled && e.isIntersecting && row.scrollWidth > row.clientWidth + 40) { st.w = cards.indexOf(e.target); render(); } });
    }, { root: row, threshold: .75 });
    cards.forEach(function (c) { front.observe(c); });
  }

  /* شريط الحجز بالتلفون: بيطلع من قسم الآبار ونازل، وبيختفي عند قسم الحجز والتواصل */
  var bar = $('#bookBar'), seen = { wells: false }, hide = {};
  if (bar && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target.id === 'wells') seen.wells = e.isIntersecting || e.boundingClientRect.top < 0;
        else hide[e.target.id] = e.isIntersecting;
      });
      bar.classList.toggle('is-on', seen.wells && !hide.book && !hide.contact);
    });
    ['wells', 'book', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
