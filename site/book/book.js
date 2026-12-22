/* صفحة «احجز بئرك»: الدولة بتحدد العملة والسعر ورقم الواتساب.
   رابط كل إعلان: /book/?c=us | eu | om | ae | qa | jo */
(function () {
  var C = {
    us: { label: 'أمريكا', cur: 'دولار', p: [220, 375, 775], wa: '17874269290', shown: '+1 (787) 426-9290' },
    eu: { label: 'أوروبا', cur: 'دولار', p: [220, 375, 775], wa: '17874269290', shown: '+1 (787) 426-9290' },
    om: { label: 'عُمان', cur: 'ريال عُماني', p: [85, 145, 300], wa: '96871186862', shown: '+968 7118 6862' },
    ae: { label: 'الإمارات', cur: 'درهم', p: [800, 1400, 3000], wa: '971566511795', shown: '+971 56 651 1795' },
    qa: { label: 'قطر', cur: 'ريال قطري', p: [800, 1400, 3000], wa: '97471568596', shown: '+974 7156 8596' },
    jo: { label: 'الأردن', cur: 'دينار', p: [135, 270, 520], wa: '962799727070', shown: '+962 79 972 7070' }
  };
  var W = [
    { name: 'البئر السطحي', title: 'بئر سطحي', serve: '10–15 شخص', days: '15–20 يوم' },
    { name: 'البئر العميق', title: 'بئر عميق', serve: '20–25 شخص', days: '20–25 يوم' },
    { name: 'البئر الارتوازي', title: 'بئر ارتوازي', serve: '100–120 شخص', days: '20–25 يوم' }
  ];
  var S = ['الهند', 'النيبال', 'باكستان', 'اختاروا لي المكان'];

  function firstCountry() {
    var q = (new URLSearchParams(location.search).get('c') || '').toLowerCase();
    if (C.hasOwnProperty(q)) return q;
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var T = { 'Asia/Muscat': 'om', 'Asia/Dubai': 'ae', 'Asia/Qatar': 'qa', 'Asia/Amman': 'jo' };
    return T[tz] || (tz.indexOf('Europe/') === 0 ? 'eu' : 'us');
  }
  var st = { c: firstCountry(), w: 0, s: 3, name: '' };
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
