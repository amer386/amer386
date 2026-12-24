// Meta Pixel - thabatwater.com/book/
(function () {
  var PIXEL_ID = "1883657762765879";


  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');

  // بدون هالسطر ميتا بتبعت لحالها نص رسالة الواتساب مع كل كبسة، وفيها الاسم اللي كتبه الزبون للوحة
  fbq("set", "autoConfig", false, PIXEL_ID);
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  function onClick(id, eventName) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", function () { fbq("track", eventName); });
  }
  onClick("wa", "Lead");     // "أرسل الحجز على واتساب"
  onClick("ask", "Contact"); // "عندي سؤال قبل الحجز"
})();
