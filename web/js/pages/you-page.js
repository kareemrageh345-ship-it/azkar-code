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
    var b = document.createElement("b"); b.textContent = value;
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
        host.textContent = "";
        host.appendChild(statRow("مرة سبّحت", s.tasbih));
        host.appendChild(statRow("عدّة ذكر", s.azkarCount));
        host.appendChild(statRow("ذكرًا أتممته", s.azkarDone));
        host.appendChild(statRow("صلاة سجلتها", s.prayers));
        host.appendChild(statRow("وردًا وختمة وصيامًا", s.wird + s.khatmah + s.fasting));
        host.appendChild(statRow("يوم نشاط", s.daysActive));
        if (pair[1] === "day") {
          var line = document.getElementById("youTodayPrayers");
          if (line) line.textContent = s.prayerNames.length
            ? "صلواتك المسجلة اليوم: " + s.prayerNames.join("، ")
            : "لم تسجل صلوات اليوم بعد، سجلها من صفحة الصلاة ✅";
        }
      });
  }

  function paint() { paintProfile(); paintStats(); }

  function init() {
    paint();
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

    // تصفير الإحصائيات: ضغطة أولى للتنبيه وثانية للتأكيد، بلا confirm.
    var resetBtn = document.getElementById("youResetStatsBtn");
    var resetMsg = document.getElementById("youResetStatsMsg");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = "اضغط مرة أخرى لتأكيد التصفير";
        if (resetMsg) resetMsg.textContent = "ستُصفَّر إحصائيات اليوم والشهر والسنة فقط";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          resetArmed = false;
          resetBtn.textContent = "↺ تصفير الإحصائيات من الأول";
          if (resetMsg) resetMsg.textContent = "";
        }, 4000);
        return;
      }
      clearTimeout(resetTimer); resetArmed = false;
      window.ActivityLog.reset();
      resetBtn.textContent = "↺ تصفير الإحصائيات من الأول";
      if (resetMsg) resetMsg.textContent = "بداية جديدة 🌿 تقبل الله منك";
      paintStats();
    });
  }

  return { init: init, paint: paint };
})();
