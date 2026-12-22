/* مصدر واحد للأسعار والعملة ورقم الواتساب حسب الدولة. بتستعمله الصفحة الرئيسية وصفحة /book/ */
window.THABAT = {
  countries: {
    us: { label: 'أمريكا', cur: 'دولار', p: [220, 375, 775], wa: '17874269290', shown: '+1 (787) 426-9290' },
    eu: { label: 'أوروبا', cur: 'دولار', p: [220, 375, 775], wa: '17874269290', shown: '+1 (787) 426-9290' },
    om: { label: 'عُمان', cur: 'ريال عُماني', p: [85, 145, 300], wa: '96871186862', shown: '+968 7118 6862' },
    ae: { label: 'الإمارات', cur: 'درهم', p: [800, 1400, 3000], wa: '971566511795', shown: '+971 56 651 1795' },
    qa: { label: 'قطر', cur: 'ريال قطري', p: [800, 1400, 3000], wa: '97471568596', shown: '+974 7156 8596' },
    jo: { label: 'الأردن', cur: 'دينار', p: [135, 270, 520], wa: '962799727070', shown: '+962 79 972 7070' }
  },
  /* رابط الإعلان (?c=ae) أولاً، بعدين توقيت الجهاز، وإلا الدولار */
  first: function () {
    var C = this.countries, q = (new URLSearchParams(location.search).get('c') || '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(C, q)) return q;
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var T = { 'Asia/Muscat': 'om', 'Asia/Dubai': 'ae', 'Asia/Qatar': 'qa', 'Asia/Amman': 'jo' };
    return T[tz] || (tz.indexOf('Europe/') === 0 ? 'eu' : 'us');
  }
};
