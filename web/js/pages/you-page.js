// صفحة «أنت»: صورتك واسمك فوق، وتحت لوحة بياناتك اليوم والشهر والسنة،
// وزر تصفير الإحصائيات من الأول، وزر الإعدادات.
// الأرقام من دفتر النشاط (stats-log.js) ومن سجلات الأقسام الأصلية نفسها.
window.YouPage = (function () {
  "use strict";
  var resetArmed = false, resetTimer = null;

  function profile() {
    try {
      var p = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
      return p && typeof p === "object" ? p : null;
    } catch (e) { return null; }
  }

  function paintProfile() {
    var p = profile();
    var avatar = document.getElementById("youAvatar");
    var name = document.getElementById("youName");
    if (!avatar || !name) return;
    var sig = p ? (p.photo || "") + "|" + (p.firstName || "") + "|" + (p.lastName || "") : "";
    if (sig !== paintProfile._sig) { paintProfile._sig = sig; avatar.textContent = "";
    if (p && p.photo && String(p.photo).indexOf("data:image/") === 0) {
      var img = document.createElement("img");
      img.src = p.photo; img.alt = "";
      avatar.appendChild(img);
    } else {
      avatar.textContent = p && p.firstName ? p.firstName.charAt(0) : "؟";
    }
    }
    name.textContent = p && p.firstName
      ? p.firstName + (p.lastName ? " " + p.lastName : "") : "سجّل بياناتك";
  }

  function statRow(label, value) {
    var row = document.createElement("div");
    row.className = "you-stat";
    var b = document.createElement("b");
    b.setAttribute("data-no-i18n", "");
    b.textContent = String(Math.max(0, Math.floor(Number(value)) || 0));
    var span = document.createElement("span"); span.textContent = label;
    row.appendChild(b); row.appendChild(span);
    return row;
  }

  function paintStats() {
    [["youStatsDay", "day"], ["youStatsMonth", "month"], ["youStatsYear", "year"]]
      .forEach(function (pair) {
        var host = document.getElementById(pair[0]);
        if (!host || !window.ActivityLog) return;
        var s = window.ActivityLog.summary(pair[1]);
        var when = pair[1] === "day" ? "اليوم" : pair[1] === "month" ? "الشهر" : "السنة";
        host.textContent = "";
        host.appendChild(statRow("مرة سبّحت " + when, s.tasbih));
        host.appendChild(statRow("صلاة صليتها " + when, s.prayers));
        host.appendChild(statRow("ذِكر أتممته " + when, s.azkarDone));
        host.appendChild(statRow("عدّة أذكار " + when, s.azkarCount));
        host.appendChild(statRow("ورد وختمة وصيام " + when, s.wird + s.khatmah + s.fasting));
        host.appendChild(statRow("يوم نشاط في " + when, s.daysActive));
        if (pair[1] === "day") {
          var line = document.getElementById("youTodayPrayers");
          if (line) line.textContent = s.prayerNames.length
            ? "صلواتك المسجلة اليوم: " + s.prayerNames.join("، ")
            : "لم تسجل صلوات اليوم بعد، سجلها من صفحة الصلاة ✅";
        }
      });
  }

  function paintPlace() {
    var el = document.getElementById("youPlace");
    if (!el) return;
    var place = "";
    try {
      var raw = JSON.parse(localStorage.getItem("azkar_prayer_place") || "null");
      if (raw) place = raw.label || raw.name || raw.city || "";
    } catch (e) {}
    if (!place) {
      var home = document.getElementById("homePlace");
      place = home ? home.textContent.replace(/^📍\s*/, "") : "";
    }
    el.textContent = place ? place + " 📍" : "";
  }
  function detailRow(label, value) {
    var row = document.createElement("div"); row.className = "you-detail";
    var a = document.createElement("span"); a.textContent = label;
    var b = document.createElement("b"); b.setAttribute("data-no-i18n", ""); b.textContent = value;
    row.appendChild(a); row.appendChild(b); return row;
  }
  function paintDetails() {
    var host = document.getElementById("youDetails");
    if (!host) return;
    host.textContent = "";
    var pagesEl = document.getElementById("khatmahPagesDone");
    var pages = pagesEl ? Math.max(0, Math.min(604, Math.floor(Number(pagesEl.value)) || 0)) : 0;
    host.appendChild(detailRow("الختمة", pages + " / 604 صفحة (" + Math.round(pages / 604 * 100) + "٪)"));
    var tb = document.getElementById("tbBtn");
    host.appendChild(detailRow("إجمالي عدّ المسبحة الحالي", tb ? tb.textContent : "0"));
    var stars = document.getElementById("kidsStars");
    host.appendChild(detailRow("نجوم الأطفال", stars ? stars.textContent : "⭐ 0"));
    var bookmarks = 0, favs = 0;
    try {
      var bm = JSON.parse(localStorage.getItem("azkar_ayah_bookmarks_v1") || "[]");
      bookmarks = Array.isArray(bm) ? bm.length : 0;
      var fv = JSON.parse(localStorage.getItem("azkar_favs") || "[]");
      favs = Array.isArray(fv) ? fv.length : 0;
    } catch (e) {}
    host.appendChild(detailRow("علامات المصحف وأحاديثك المفضلة",
      bookmarks + " علامة · " + favs + " مفضلة"));
  }
  function paint() { paintProfile(); paintPlace(); paintStats(); paintDetails(); }

  function init() {
    paint();
    document.querySelectorAll("[data-you-period]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var period = btn.getAttribute("data-you-period");
        document.querySelectorAll("[data-you-period]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        [["youStatsDay", "day"], ["youStatsMonth", "month"], ["youStatsYear", "year"]]
          .forEach(function (pair) {
            var host = document.getElementById(pair[0]);
            if (host) host.hidden = pair[1] !== period;
          });
        document.querySelectorAll("[data-reset-period]").forEach(function (b) {
          b.hidden = b.getAttribute("data-reset-period") !== period;
        });
        paintStats(); paintDetails();
      });
    });
    document.addEventListener("azkar:activity", function () {
      var view = document.getElementById("view-you");
      if (view && view.classList.contains("show")) paintStats();
    });

    var settingsBtn = document.getElementById("youSettingsBtn");
    if (settingsBtn) settingsBtn.addEventListener("click", function () {
      window.AzkarApp.show("settings");
    });
    var editBtn = document.getElementById("youEditBtn");
    if (editBtn) editBtn.addEventListener("click", function () {
      var chip = document.getElementById("profileChip");
      if (chip) chip.click();
    });

    // تصفير كل فترة وحدها: زر لليوم وزر للشهر وزر للسنة، ضغطة أولى
    // للتنبيه وثانية للتأكيد، بلا confirm. تصفير اليوم يصفّر تسبيحات
    // اليوم، والشهر يصفّر الشهر كله، والسنة تصفّر السنة كلها.
    var resetMsg = document.getElementById("youResetStatsMsg");
    var labels = { day: "↺ تصفير اليوم", month: "↺ تصفير الشهر", year: "↺ تصفير السنة" };
    var scopes = { day: "ستُصفَّر إحصائيات اليوم فقط، ومنها التسبيحات",
      month: "ستُصفَّر إحصائيات الشهر كله، ومنها التسبيحات",
      year: "ستُصفَّر إحصائيات السنة كلها، ومنها التسبيحات" };
    document.querySelectorAll("[data-reset-period]").forEach(function (btn) {
      var period = btn.getAttribute("data-reset-period");
      btn.addEventListener("click", function () {
        if (resetArmed !== period) {
          resetArmed = period;
          btn.textContent = "اضغط مرة أخرى لتأكيد التصفير";
          if (resetMsg) resetMsg.textContent = scopes[period];
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            resetArmed = false;
            btn.textContent = labels[period];
            if (resetMsg) resetMsg.textContent = "";
          }, 4000);
          return;
        }
        clearTimeout(resetTimer); resetArmed = false;
        window.ActivityLog.reset(period);
        btn.textContent = labels[period];
        if (resetMsg) resetMsg.textContent = "بداية جديدة 🌿 تقبل الله منك";
        paintStats(); // كل أرقام الفترة صفر فورًا، ومنها التسبيحات
      });
    });
  }

  return { init: init, paint: paint };
})();
