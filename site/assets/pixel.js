// Meta Pixel - thabatwater.com/book/
// زوار أوروبا: ما بيتحمّل إشي من ميتا قبل ما يكبسوا «موافق». باقي الزوار: البكسل بيشتغل أول ما تفتح الصفحة
(function () {
  var PIXEL_ID = "1883657762765879";
  var loaded = false, allowed = false;

  function load() {
    if (loaded) return;
    loaded = true;

  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');

    // بدون هالسطر ميتا بتحاول تبعت لحالها نص رسالة الواتساب مع كل كبسة، وفيها الاسم اللي كتبه الزبون للوحة
    fbq("set", "autoConfig", false, PIXEL_ID);
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }

  function onClick(id, eventName) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { if (allowed) fbq("track", eventName); });
  }
  onClick("wa", "Lead");     // "أرسل الحجز على واتساب"
  onClick("ask", "Contact"); // "عندي سؤال قبل الحجز"

  /* ---- سؤال الموافقة ----
     بنسأل: مين توقيت جهازه أوروبا (أو مش معروف)، ومين فتح رابط ?c=eu، ومين اختار «أوروبا» بالصفحة.
     الجواب بينحفظ بجهاز الزائر ست شهور، وبيقدر يغيّره من آخر الصفحة. ومين قال لا ما بيشتغل عنده البكسل وين ما كان */
  var KEY = "thabat-meta", KEEP = 180 * 864e5;
  var bar = document.getElementById("meta-ask"), change = document.getElementById("meta-change");
  var answer = null, picked = "", tz = "";

  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s && Date.now() - s.t < KEEP) answer = s.ok === true;
  } catch (e) {}
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}

  var europe = !tz || /^(Europe|Arctic|Etc)\/|^(UTC|GMT)$|^Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$|^Asia\/(Famagusta|Nicosia)$/.test(tz) ||
    (window.THABAT && THABAT.first() === "eu");

  function update(open) {
    var ask = europe || picked === "eu";
    allowed = answer === null ? !ask : answer;
    bar.hidden = !(open || (ask && answer === null));
    change.hidden = !ask && answer === null;
    if (allowed) load();
  }

  function forget() { // بنمسح كوكيز ميتا إذا غيّر رأيه
    var d = location.hostname.split(".");
    ["_fbp", "_fbc"].forEach(function (n) {
      document.cookie = n + "=; Max-Age=0; path=/";
      for (var i = 0; i < d.length - 1; i++) document.cookie = n + "=; Max-Age=0; path=/; domain=." + d.slice(i).join(".");
    });
  }

  function reply(ok) {
    answer = ok;
    try { localStorage.setItem(KEY, JSON.stringify({ ok: ok, t: Date.now() })); } catch (e) {}
    if (!ok) forget();
    update();
  }

  document.getElementById("meta-yes").addEventListener("click", function () { reply(true); });
  document.getElementById("meta-no").addEventListener("click", function () { reply(false); });
  change.addEventListener("click", function () { update(true); document.getElementById("meta-yes").focus(); });
  [].forEach.call(document.querySelectorAll("[data-country]"), function (b) {
    b.addEventListener("click", function () { picked = b.getAttribute("data-country"); update(); });
  });
  update();
})();
