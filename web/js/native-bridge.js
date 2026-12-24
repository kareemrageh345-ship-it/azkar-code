// الجسر بين صفحة التطبيق وقدرات الهاتف الأصلية
(function () {
  "use strict";
  var bridge = window.AndroidBridge;
  if (!bridge) return;

  var PRAYERS = [
    ["Fajr", "الفجر"], ["Sunrise", "الشروق"], ["Dhuhr", "الظهر"],
    ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]
  ];

  function place() {
    try { return JSON.parse(localStorage.getItem("azkar_prayer_place") || "null"); }
    catch (e) { return null; }
  }

  function qibla(lat, lon) {
    var kaabaLat = 21.4225 * Math.PI / 180;
    var kaabaLon = 39.8262 * Math.PI / 180;
    var phi = lat * Math.PI / 180;
    var dLon = kaabaLon - lon * Math.PI / 180;
    var y = Math.sin(dLon);
    var x = Math.cos(phi) * Math.tan(kaabaLat) - Math.sin(phi) * Math.cos(dLon);
    return Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
  }

  function dayUrl(p, date) {
    var method = localStorage.getItem("azkar_prayer_method") || "4";
    var school = localStorage.getItem("azkar_prayer_school") || "0";
    var d = String(date.getDate()).padStart(2, "0") + "-" +
      String(date.getMonth() + 1).padStart(2, "0") + "-" + date.getFullYear();
    return "https://api.aladhan.com/v1/timings/" + d +
      "?latitude=" + p.lat + "&longitude=" + p.lon +
      "&method=" + method + "&school=" + school;
  }

  function syncNative() {
    var p = place();
    if (!p || p.lat == null || p.lon == null) return;
    var alarms = [];
    var today = null;
    var jobs = [];
    for (var i = 0; i < 7; i++) {
      (function (offset) {
        var date = new Date();
        date.setDate(date.getDate() + offset);
        jobs.push(fetch(dayUrl(p, date)).then(function (r) { return r.json(); })
          .then(function (j) {
            var t = j && j.data && j.data.timings;
            if (!t) return;
            if (offset === 0) today = t;
            PRAYERS.forEach(function (pair) {
              if (pair[0] === "Sunrise") return;
              var parts = String(t[pair[0]] || "").slice(0, 5).split(":");
              if (parts.length !== 2) return;
              var at = new Date(date);
              at.setHours(+parts[0], +parts[1], 0, 0);
              if (at.getTime() > Date.now()) {
                alarms.push({
                  at: at.getTime(),
                  title: "حان وقت صلاة " + pair[1],
                  body: "الله أكبر، الله أكبر",
                  url: "audio/adhan/a1.mp3",
                  kind: "adhan"
                });
              }
            });
          }).catch(function () {}));
      })(i);
    }
    Promise.all(jobs).then(function () {
      if (today && bridge.updateWidgets) {
        var times = {};
        PRAYERS.forEach(function (pair) {
          times[pair[0]] = String(today[pair[0]] || "").slice(0, 5);
        });
        try {
          bridge.updateWidgets(JSON.stringify({
            place: p.name || p.city || "",
            times: times,
            qibla: qibla(p.lat, p.lon)
          }));
        } catch (e) {}
      }
    });
  }

  // الأذان مفعّل افتراضيًا في النسخة الأصلية
  try {
    if (!localStorage.getItem("azkar_adhan")) {
      localStorage.setItem("azkar_adhan",
        JSON.stringify({ enabled: true, sound: "a9", pre: 15 }));
    }
  } catch (e) {}

  // صلاحيات أول فتح: إشعارات ومعرض
  setTimeout(function () {
    try {
      if (!localStorage.getItem("azkar_native_perms_asked")) {
        localStorage.setItem("azkar_native_perms_asked", "1");
        if (bridge.requestNotifications) bridge.requestNotifications();
        setTimeout(function () {
          if (bridge.requestGallery) bridge.requestGallery();
        }, 1200);
      }
    } catch (e) {}
    syncNative();
  }, 2500);
  setInterval(syncNative, 6 * 60 * 60 * 1000);

  // بطاقة تحكم أصلية فور بدء التشغيل، وتبقى طول ما الصوت شغال
  document.addEventListener("play", function (e) {
    var el = e.target;
    if (!el || (el.tagName !== "AUDIO" && el.tagName !== "VIDEO")) return;
    var md = null;
    try { md = navigator.mediaSession && navigator.mediaSession.metadata; } catch (err) {}
    var info = {
      url: el.currentSrc || el.src || "",
      title: (md && md.title) || document.title || "رفيق المؤمن",
      artist: (md && md.artist) || "القرآن الكريم",
      pos: el.currentTime || 0,
      duration: isFinite(el.duration) ? el.duration : 0
    };
    if (bridge.playbackStarted) bridge.playbackStarted(JSON.stringify(info));
  }, true);
  // لا نوقف الخدمة عند أي pause: الإيقاف المؤقت داخل التطبيق لا يقتل البطاقة،
  // والاستلام الأصلي عند الخروج يوقف عنصر الويب نفسه فلا يصح أن يقتل الخدمة.
})();
