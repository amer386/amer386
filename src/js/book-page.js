/* صفحة «احجز بئرك»: الدولة بتحدد العملة والسعر ورقم الواتساب.
   رابط كل إعلان: /book/?c=us | eu | om | ae | qa | jo */
(function () {
  var C = window.THABAT.countries; /* الأسعار والأرقام بملف assets/js/countries.js */
  var W = [
    { name: 'البئر السطحي', title: 'بئر سطحي', serve: '10–15 شخص', days: '15–20 يوم' },
    { name: 'البئر العميق', title: 'بئر عميق', serve: '20–25 شخص', days: '20–25 يوم' },
    { name: 'البئر الارتوازي', title: 'بئر ارتوازي', serve: '100–120 شخص', days: '20–25 يوم' }
  ];
  var S = ['الهند', 'النيبال', 'باكستان', 'اختاروا لي المكان'];

  var st = { c: window.THABAT.first(), w: 0, s: 3, name: '' };
  var $ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var link = function (n, m) { return 'https://wa.me/' + n + '?text=' + encodeURIComponent(m); };

  function render() {
    var c = C[st.c], w = W[st.w], L = st.name.length, price = fmt(c.p[st.w]);
    var v = {
      fromPrice: fmt(c.p[0]), sumPrice: price, sumCur: c.cur, sumWell: w.name, sumServe: w.serve, sumDays: w.days,
      sumName: st.name || 'لسا ما انكتب', sumSite: S[st.s], sumCountry: c.label, waShown: c.shown,
      plTitle: w.title, plSite: st.s === 3 ? '' : S[st.s]
    };
    $('[data-t]').forEach(function (e) { e.textContent = v[e.getAttribute('data-t')]; });
    $('[data-price]').forEach(function (e) { e.textContent = fmt(c.p[+e.getAttribute('data-price')]); });
    $('[data-country]').forEach(function (e) { e.setAttribute('aria-pressed', e.getAttribute('data-country') === st.c); });
    $('[data-well]').forEach(function (e) { e.setAttribute('aria-pressed', +e.getAttribute('data-well') === st.w); });
    $('[data-site]').forEach(function (e) { e.setAttribute('aria-pressed', +e.getAttribute('data-site') === st.s); });
    document.getElementById('artesian-note').hidden = st.w !== 2;
    var p = document.getElementById('pl-name');
    p.textContent = st.name || 'اسم من تحب';
    p.style.color = st.name ? '#1F3A40' : '#5F706E';
    p.style.fontSize = L <= 12 ? '8cqi' : L <= 22 ? '6.4cqi' : L <= 36 ? '4.8cqi' : '3.8cqi';
    document.getElementById('wa').href = link(c.wa, 'السلام عليكم، بدي أحجز ' + w.name +
      '\nالاسم على اللوحة: ' + (st.name || 'بحدده معكم') + '\nمكان التنفيذ: ' + S[st.s] +
      '\nبلدي: ' + c.label + '\nالسعر: ' + price + ' ' + c.cur);
    document.getElementById('ask').href = link(c.wa, 'السلام عليكم، عندي سؤال عن حفر بئر');
  }
  function on(attr, key, num) {
    $('[' + attr + ']').forEach(function (e) {
      e.addEventListener('click', function () { var x = e.getAttribute(attr); st[key] = num ? +x : x; render(); });
    });
  }
  on('data-country', 'c'); on('data-well', 'w', true); on('data-site', 's', true);
  document.getElementById('plaque').addEventListener('input', function (e) { st.name = e.target.value.trim(); render(); });
  render();
})();
