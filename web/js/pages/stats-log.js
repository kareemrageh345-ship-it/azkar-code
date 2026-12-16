// سجل النشاط اليومي لصفحة «أنت»: كل عدّة وكل إنجاز في أي صفحة يتسجل هنا
// بتاريخه، فتتعد إحصائية اليوم والشهر والسنة وحدها كل يوم.
// تشبيه بسيط: دفتر صغير يكتب سطرًا لكل يوم، ولا يمس بيانات الأقسام الأصلية.
window.ActivityLog = (function () {
  "use strict";
  var KEY = "azkar_activity_log_v1"; // يبدأ بـazkar_ فيمسحه «بدء من جديد»
  var PRAYER_NAMES = { Fajr: "الفجر", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };

  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function loadLog() {
    var log = load(KEY, { days: {} });
    if (!log || typeof log !== "object" || !log.days || typeof log.days !== "object") log = { days: {} };
    return log;
  }
  function saveLog(log) { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) {} }
  function blankDay() {
    return { tasbih: 0, azkarCount: 0, azkarDone: 0, wird: 0, khatmah: 0, fasting: 0, actions: 0 };
  }
  function dayOf(log, iso) {
    var d = log.days[iso];
    if (!d || typeof d !== "object") d = blankDay();
    Object.keys(blankDay()).forEach(function (k) {
      d[k] = Math.max(0, Math.floor(Number(d[k])) || 0);
    });
    log.days[iso] = d;
    return d;
  }

  // تسجيل نشاط: bump("tasbih") بعد كل عدّة مسبحة، وهكذا.
  function bump(field, amount) {
    var log = loadLog();
    var day = dayOf(log, todayISO());
    if (!(field in day)) return;
    day[field] += Math.max(1, Math.floor(Number(amount)) || 1);
    day.actions += 1;
    saveLog(log);
    document.dispatchEvent(new CustomEvent("azkar:activity"));
  }

  // صلوات مسجلة في متتبع الصلوات الأصلي خلال فترة، بأسمائها لليوم.
  function prayersIn(prefix) {
    var records = load("azkar_prayer_tracker_v1", {});
    var total = 0, names = [];
    if (!records || typeof records !== "object") return { total: 0, names: names };
    Object.keys(records).forEach(function (iso) {
      if (iso.indexOf(prefix) !== 0) return;
      var day = records[iso] || {};
      Object.keys(PRAYER_NAMES).forEach(function (k) {
        if (day[k]) {
          total++;
          if (prefix.length === 10) names.push(PRAYER_NAMES[k]);
        }
      });
    });
    return { total: total, names: names };
  }

  // ملخص فترة: "day" اليوم، "month" الشهر الحالي، "year" السنة الحالية.
  function summary(period) {
    var now = new Date(), iso = todayISO(now);
    var prefix = period === "day" ? iso : period === "month" ? iso.slice(0, 7) : iso.slice(0, 4);
    var log = loadLog(), out = blankDay();
    Object.keys(log.days).forEach(function (date) {
      if (date.indexOf(prefix) !== 0) return;
      var d = dayOf(log, date);
      Object.keys(out).forEach(function (k) { out[k] += d[k]; });
    });
    // أذكار اليوم المكتملة من سجلها الأصلي، حتى لو سُجلت قبل وجود هذا الدفتر.
    if (period === "day") {
      var done = load("azkar_done_today", {});
      if (done && done.date === iso && Array.isArray(done.keys)) {
        out.azkarDone = Math.max(out.azkarDone, done.keys.length);
      }
    }
    var prayers = prayersIn(prefix);
    out.prayers = prayers.total;
    out.prayerNames = prayers.names;
    out.daysActive = Object.keys(log.days).filter(function (d) {
      return d.indexOf(prefix) === 0;
    }).length;
    return out;
  }

  // تصفير الإحصائيات من الأول: دفتر النشاط وسلسلة الأيام وإنجاز اليوم،
  // بلا مساس بالمفضلة أو الإعدادات أو المكان أو الملف الشخصي.
  function reset() {
    saveLog({ days: {} });
    try {
      localStorage.setItem("azkar_stats", JSON.stringify({ days: [] }));
      localStorage.setItem("azkar_done_today", JSON.stringify({ date: todayISO(), keys: [] }));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("azkar:activity"));
  }

  // ربط العدّادات الموجودة بالدفتر: عدّة الذكر وعدّة المسبحة وورد الختمة،
  // وأي ضغطة إنجاز داخل الورد اليومي ومتتبع الصيام.
  function init() {
    var counter = document.getElementById("counterBtn");
    if (counter) counter.addEventListener("click", function () { bump("azkarCount"); });
    var tb = document.getElementById("tbBtn");
    if (tb) tb.addEventListener("click", function () { bump("tasbih"); });
    var khatmah = document.getElementById("khatmahDoneTodayBtn");
    if (khatmah) khatmah.addEventListener("click", function () { bump("khatmah"); });
    [["dailyWirdBox", "wird"], ["fastingBox", "fasting"]].forEach(function (pair) {
      var box = document.getElementById(pair[0]);
      if (box) box.addEventListener("click", function (e) {
        if (e.target.closest("button")) bump(pair[1]);
      });
    });
  }

  return { init: init, bump: bump, summary: summary, reset: reset, todayISO: todayISO };
})();
