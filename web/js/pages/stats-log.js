// سجل النشاط اليومي لصفحة «أنت»
window.ActivityLog = (function () {
  "use strict";
  var KEY = "azkar_activity_log_v1";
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

  var logCache = null, saveTimer = null, notifyRaf = 0;
  function loadLog() {
    if (logCache) return logCache;
    var log = load(KEY, { days: {} });
    if (!log || typeof log !== "object" || !log.days || typeof log.days !== "object") log = { days: {} };
    logCache = log;
    return log;
  }
  function saveLog(log) {
    logCache = log;
    try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) {}
  }
  function flushLog() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (logCache) saveLog(logCache);
  }
  function saveSoon() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; flushLog(); }, 350);
  }
  function notifySoon() {
    if (notifyRaf) return;
    notifyRaf = requestAnimationFrame(function () {
      notifyRaf = 0;
      document.dispatchEvent(new CustomEvent("azkar:activity"));
    });
  }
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

  function bump(field, amount) {
    var log = loadLog();
    var day = dayOf(log, todayISO());
    if (!(field in day)) return;
    day[field] += Math.max(1, Math.floor(Number(amount)) || 1);
    day.actions += 1;
    saveSoon();
    notifySoon();
  }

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

  function summary(period) {
    var now = new Date(), iso = todayISO(now);
    var prefix = period === "day" ? iso : period === "month" ? iso.slice(0, 7) : iso.slice(0, 4);
    var log = loadLog(), out = blankDay();
    Object.keys(log.days).forEach(function (date) {
      if (date.indexOf(prefix) !== 0) return;
      var d = dayOf(log, date);
      Object.keys(out).forEach(function (k) { out[k] += d[k]; });
    });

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

  function reset(period) {
    var iso = todayISO();
    var prefix = period === "day" ? iso
      : period === "month" ? iso.slice(0, 7)
      : period === "year" ? iso.slice(0, 4) : "";
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    var log = loadLog();
    Object.keys(log.days).forEach(function (date) {
      if (date.indexOf(prefix) === 0) delete log.days[date];
    });
    saveLog(log);
    try {
      var prayers = load("azkar_prayer_tracker_v1", {});
      if (prayers && typeof prayers === "object") {
        Object.keys(prayers).forEach(function (date) {
          if (date.indexOf(prefix) === 0) delete prayers[date];
        });
        localStorage.setItem("azkar_prayer_tracker_v1", JSON.stringify(prayers));
      }
      var stats = load("azkar_stats", { days: [] });
      var days = stats && Array.isArray(stats.days) ? stats.days : [];
      localStorage.setItem("azkar_stats", JSON.stringify({
        days: days.filter(function (d) { return String(d).indexOf(prefix) !== 0; })
      }));

      localStorage.setItem("azkar_done_today",
        JSON.stringify({ date: iso, keys: [] }));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("azkar:activity"));
  }

  function countPresses(node, field) {
    if (!node) return;
    var last = 0;
    node.addEventListener("pointerdown", function () { last = Date.now(); bump(field); });
    node.addEventListener("click", function () {
      if (Date.now() - last >= 700) bump(field);
    });
  }
  function init() {
    countPresses(document.getElementById("counterBtn"), "azkarCount");
    countPresses(document.getElementById("tbBtn"), "tasbih");
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) flushLog();
    });
    window.addEventListener("pagehide", flushLog);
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
