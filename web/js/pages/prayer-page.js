// صفحة الصلاة: كل ما يخص الصلاة في مكان واحد.
// فوق: مؤقت العد التنازلي للصلاة القادمة واسمها ووقتها ومكانك.
// وتحت: مواقيت اليوم وطريقة الحساب وتحديد الموقع وبحث المدينة،
// وأذكار ما بعد الصلاة، والأذان والتنبيه قبل الصلاة، والقبلة،
// ومتتبع الصلوات، وجدول الشهر، والإمساكية، وقضاء الفائتة.
// البطاقات نفسها منقولة من أماكنها القديمة بلا نسخ، فلا تتكرر ولا تضيع ميزة.
window.PrayerPage = (function () {
  "use strict";

  function cardOf(id) {
    var node = document.getElementById(id);
    return node ? (node.closest(".card") || node) : null;
  }
  function moveCard(id, host) {
    var card = cardOf(id);
    if (card && host && card.parentNode !== host) host.appendChild(card);
    return card;
  }

  // المؤقت يعكس بطاقة الرئيسية الحية لحظة بلحظة، فلا حساب مكرر ولا اختلاف.
  function paintTimer() {
    var pairs = [["prayerPageNextName", "homeNextName"],
                 ["prayerPageNextTime", "homeNextTime"],
                 ["prayerPageCountdown", "homeCountdown"],
                 ["prayerPagePlace", "homePlace"]];
    pairs.forEach(function (pair) {
      var target = document.getElementById(pair[0]);
      var source = document.getElementById(pair[1]);
      if (target && source) target.textContent = source.textContent;
    });
  }

  function init() {
    var host = document.getElementById("view-prayerpage");
    if (!host) return;
    // ترتيب البطاقات داخل الصفحة: المواقيت، الأذان، القبلة، ثم المتابعات.
    ["prayerInfo", "adhanEnabled", "qiblaBtn",
     "prayerTrackerBox", "monthlyPrayerBox", "ramadanBox", "qadaBox"]
      .forEach(function (id) { moveCard(id, host); });
    paintTimer();
    setInterval(function () {
      var view = document.getElementById("view-prayerpage");
      if (!document.hidden && view && view.classList.contains("show")) paintTimer();
    }, 1000);
    document.addEventListener("azkar:place-changed", paintTimer);
  }

  return { init: init, paintTimer: paintTimer };
})();
