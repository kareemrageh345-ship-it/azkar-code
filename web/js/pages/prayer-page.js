// صفحة الصلاة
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

  function paintTimer() {
    var pairs = [["prayerPageNextName", "homeNextName"],
                 ["prayerPageNextTime", "homeNextTime"],
                 ["prayerPageCountdown", "homeCountdown"],
                 ["prayerPagePlace", "homePlace"],
                 ["prayerPageHijri", "homeHijri"]];
    pairs.forEach(function (pair) {
      var target = document.getElementById(pair[0]);
      var source = document.getElementById(pair[1]);
      if (target && source) target.textContent = source.textContent;
    });

    var times = document.getElementById("prayerPageTimes");
    var homeTimes = document.getElementById("homePrayers");
    if (times && homeTimes && times.innerHTML !== homeTimes.innerHTML) {
      times.innerHTML = homeTimes.innerHTML;
    }
    var meta = document.getElementById("prayerPageMeta");
    var info = document.getElementById("prayerInfo");
    if (meta && info) meta.textContent = info.textContent;
  }

  function init() {
    var host = document.getElementById("view-prayerpage");
    if (!host) return;

    ["prayerInfo", "adhanEnabled", "qiblaBtn",
     "prayerTrackerBox", "monthlyPrayerBox", "ramadanBox", "qadaBox"]
      .forEach(function (id) { moveCard(id, host); });
    var locBtn = document.getElementById("prayerPageLocBtn");
    if (locBtn) locBtn.addEventListener("click", function () {
      var b = document.getElementById("homeLocUpdateBtn") || document.getElementById("locBtn");
      if (b) b.click();
    });
    var detailsBtn = document.getElementById("prayerPageDetailsBtn");
    if (detailsBtn) detailsBtn.addEventListener("click", function () {
      var card = cardOf("prayerInfo");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    document.querySelectorAll("[data-prayer-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-prayer-target");
        if (id === "mosquesBox" && window.AzkarApp) {
          window.AzkarApp.goTo("tools", "mosquesBox", "أقرب مسجد"); return;
        }
        if (id === "afterPrayerBtn") {
          var b = document.getElementById("afterPrayerBtn");
          if (b) { b.click(); return; }
        }
        var card = cardOf(id);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    paintTimer();
    setInterval(function () {
      var view = document.getElementById("view-prayerpage");
      if (!document.hidden && view && view.classList.contains("show")) paintTimer();
    }, 1000);
    document.addEventListener("azkar:place-changed", paintTimer);
  }

  return { init: init, paintTimer: paintTimer };
})();
