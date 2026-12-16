// إمساكية رمضان: جدول الشهر كاملًا من Aladhan حسب موقع المستخدم أو آخر مكان محفوظ.
// - يستفيد من window.PrayerPlace() إن وُجدت (من prayer.js) دون تعديلها،
//   وإلا يقرأ آخر مكان محفوظ بنفس مفاتيح prayer.js (azkar_prayer_place / azkar_city).
// - يعرض الكاش المحلي فورًا، ويحدّث من الشبكة، ويصرّح بحالة الانقطاع بصدق.
// - الاستخدام: Ramadan.init("ramadanBox") — الحاوية عنصر فارغ في الصفحة.
window.Ramadan = (function () {
  "use strict";

  var PLACE_KEY = "azkar_prayer_place";   // نفس مفتاح prayer.js
  var METHOD_KEY = "azkar_prayer_method"; // نفس مفتاح prayer.js
  var CACHE_PREFIX = "azkar_ramadan_imsakiya_v1_";
  var CACHE_FRESH_MS = 12 * 3600000;
  var ORDER = ["Imsak", "Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  var NAMES = {
    Imsak: "الإمساك", Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر",
    Asr: "العصر", Maghrib: "المغرب (الإفطار)", Isha: "العشاء"
  };
  // طريقة حساب تلقائية حسب المنطقة الزمنية (نفس أرقام prayer.js الأساسية)
  var TZ_METHOD = {
    "Asia/Dubai": 16, "Africa/Cairo": 5, "Asia/Riyadh": 4,
    "Asia/Qatar": 10, "Asia/Kuwait": 9, "Asia/Bahrain": 8, "Asia/Muscat": 8,
    "Asia/Karachi": 1, "Asia/Dhaka": 1, "Asia/Singapore": 11,
    "Asia/Kuala_Lumpur": 17, "Africa/Casablanca": 21, "Africa/Tunis": 18, "Africa/Algiers": 19, "Asia/Amman": 23, "Asia/Jakarta": 20, "Europe/Istanbul": 13, "Asia/Istanbul": 13,
    "Europe/Moscow": 14
  };

  var root = null;        // عنصر الحاوية
  var els = {};           // عناصر الواجهة التي نحدّثها
  var state = {
    year: null,           // سنة رمضان الهجرية المعروضة
    days: [],             // أيام الإمساكية بعد التطبيع
    timezone: null,       // المنطقة الزمنية من رد Aladhan
    place: null,          // {type:"coords",lat,lon} أو {type:"city",city,country}
    placeLabel: "",
    fromCache: false,
    fetchedAt: null,
    timer: null
  };

  // ---------- أدوات صغيرة ----------
  function pad(n) { return String(n).padStart(2, "0"); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function cleanTime(t) {
    var m = String(t || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    var h = Number(m[1]), min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return pad(h) + ":" + pad(min);
  }
  function localISO(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function gregText(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2])
        .toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return iso; }
  }
  function daysWord(n) {
    if (n === 0) return "اليوم";
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومان";
    if (n >= 3 && n <= 10) return n + " أيام";
    return n + " يومًا";
  }
  function fmtCountdown(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    var clock = pad(h) + ":" + pad(m) + ":" + pad(sec);
    return d > 0 ? daysWord(d) + " و" + clock : clock;
  }

  // تحويل وقت حائطي (تاريخ + HH:MM) في منطقة زمنية إلى epoch (نفس فكرة prayer.js)
  function zonedEpoch(iso, hhmm, tz) {
    var dp = iso.split("-").map(Number), tp = hhmm.split(":").map(Number);
    if (!tz) return new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0, 0).getTime();
    var guess = Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0);
    try {
      for (var i = 0; i < 2; i++) {
        var parts = new Intl.DateTimeFormat("en-US", {
          timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit",
          day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
        }).formatToParts(new Date(guess));
        var map = {};
        parts.forEach(function (p) { map[p.type] = Number(p.value); });
        var asUTC = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute, map.second);
        var diff = Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0) - asUTC;
        if (diff === 0) break;
        guess += diff;
      }
    } catch (e) { return new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0, 0).getTime(); }
    return guess;
  }

  // ---------- التاريخ الهجري اليوم وسنة رمضان المستهدفة ----------
  function hijriToday() {
    try {
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric"
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var h = { day: parseInt(map.day, 10), month: parseInt(map.month, 10), year: parseInt(map.year, 10) };
      if (h.day && h.month >= 1 && h.month <= 12 && h.year) return h;
    } catch (e) { /* نكمل بالبديل الشبكي */ }
    return null;
  }
  // في رمضان: السنة الحالية، قبله: الحالية، بعده: القادمة
  function targetYear(h) { return h.month <= 9 ? h.year : h.year + 1; }

  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function hijriTodayFromApi() {
    var now = new Date();
    var dmy = pad(now.getDate()) + "-" + pad(now.getMonth() + 1) + "-" + now.getFullYear();
    return fetchJSON("https://api.aladhan.com/v1/gToH/" + dmy).then(function (j) {
      var h = j && j.data && j.data.hijri;
      if (!h || !h.month) throw new Error("bad response");
      return { day: Number(h.day), month: Number(h.month.number), year: Number(h.year) };
    });
  }

  // ---------- المكان وطريقة الحساب ----------
  function readPlace() {
    // 1) المكان الحي من prayer.js إن كان متاحًا
    try {
      if (typeof window.PrayerPlace === "function") {
        var live = window.PrayerPlace();
        if (live && isFinite(live.lat) && isFinite(live.lon)) {
          return { type: "coords", lat: live.lat, lon: live.lon };
        }
      }
    } catch (e) { /* نتجاهل ونقرأ المحفوظ */ }
    // 2) آخر مكان محفوظ بنفس مفاتيح prayer.js
    try {
      var saved = JSON.parse(localStorage.getItem(PLACE_KEY) || "null");
      if (saved && saved.type === "coords" && isFinite(saved.lat) && isFinite(saved.lon)) return saved;
      if (saved && saved.type === "city" && saved.city) return saved;
      var city = JSON.parse(localStorage.getItem("azkar_city") || "null");
      if (city && city.city) return { type: "city", city: city.city, country: city.country || "" };
    } catch (e) { /* لا مكان محفوظ */ }
    return null;
  }
  function placeLabel(place) {
    if (!place) return "";
    if (place.label) return place.label;
    if (place.type === "city") return place.country ? place.city + "، " + place.country : place.city;
    var parts = [place.locality, place.city, place.region, place.country]
      .filter(function (x, i, a) {
        if (!x) return false;
        var n = x.replace(/[\sً-ٟ]/g, "");
        return a.findIndex(function (y) { return y && y.replace(/[\sً-ٟ]/g, "") === n; }) === i;
      });
    return parts.length ? parts.join("، ") : "حسب موقعك";
  }
  function placeSignature(place) {
    if (!place) return "none";
    return place.type === "coords"
      ? "c" + Number(place.lat).toFixed(2) + "_" + Number(place.lon).toFixed(2)
      : "city_" + place.city + "_" + (place.country || "");
  }
  function chosenMethod() {
    try {
      var saved = localStorage.getItem(METHOD_KEY);
      if (saved && saved !== "auto" && Number(saved) > 0) return Number(saved);
    } catch (e) { /* اختيار تلقائي */ }
    var cc = state.place && state.place.countryCode;
    var byCountry = { AE: 16, EG: 5, SA: 4, QA: 10, KW: 9, BH: 8, OM: 8, PK: 1, BD: 1,
      SG: 11, MY: 17, TR: 13, RU: 14, US: 2, CA: 2, ID: 20, MA: 21, TN: 18, DZ: 19, JO: 23, FR: 12, PT: 22 }[cc];
    if (byCountry) return byCountry;
    var tz = state.timezone || null; // طريقة حساب مكان الإمساكية لا جهاز المستخدم
    if (!tz) try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* بلا منطقة */ }
    if (tz && TZ_METHOD[tz]) return TZ_METHOD[tz];
    if (tz && /^(America|Canada)\//.test(tz)) return 2;
    return 3; // رابطة العالم الإسلامي كافتراضي عالمي
  }

  // ---------- الكاش المحلي ----------
  function cacheKey() {
    return CACHE_PREFIX + state.year + "_" + placeSignature(state.place) + "_" + chosenMethod();
  }
  function loadCache() {
    try {
      var c = JSON.parse(localStorage.getItem(cacheKey()) || "null");
      if (c && Array.isArray(c.days) && c.days.length >= 29 && c.days.length <= 30 &&
          c.days.every(function (d, i) {
            return d && d.hijriDay === i + 1 &&
              typeof d.gregISO === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.gregISO) &&
              d.timings && cleanTime(d.timings.Fajr) && cleanTime(d.timings.Maghrib);
          })) return c;
    } catch (e) { /* كاش تالف يُتجاهل */ }
    return null;
  }
  function saveCache() {
    try {
      localStorage.setItem(cacheKey(), JSON.stringify({
        year: state.year, days: state.days, timezone: state.timezone,
        placeLabel: state.placeLabel, fetchedAt: state.fetchedAt
      }));
    } catch (e) { /* التخزين ممتلئ: نعرض بلا كاش */ }
  }

  // ---------- جلب الإمساكية وتطبيعها ----------
  function imsakiyaUrl() {
    var method = chosenMethod();
    if (state.place.type === "coords") {
      return "https://api.aladhan.com/v1/hijriCalendar/" + state.year + "/9" +
        "?latitude=" + encodeURIComponent(state.place.lat) +
        "&longitude=" + encodeURIComponent(state.place.lon) + "&method=" + method + "&school=" + (function(){try{return localStorage.getItem("azkar_asr_school")==="1"?1:0;}catch(e){return 0;}})();
    }
    return "https://api.aladhan.com/v1/hijriCalendarByCity/" + state.year + "/9" +
      "?city=" + encodeURIComponent(state.place.city) +
      "&country=" + encodeURIComponent(state.place.country || "") + "&method=" + method + "&school=" + (function(){try{return localStorage.getItem("azkar_asr_school")==="1"?1:0;}catch(e){return 0;}})();
  }
  // تحويل رد Aladhan إلى أيام نظيفة قابلة للعرض والاختبار
  function normalize(data) {
    if (!Array.isArray(data) || !data.length) throw new Error("bad response");
    var days = data.map(function (item) {
      var g = item && item.date && item.date.gregorian;
      var h = item && item.date && item.date.hijri;
      var m = g && String(g.date || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (!m || !h) throw new Error("bad day");
      var timings = {};
      ORDER.forEach(function (k) {
        var t = cleanTime(item.timings && item.timings[k]);
        if (!t && (k === "Fajr" || k === "Maghrib")) throw new Error("missing " + k);
        timings[k] = t;
      });
      return {
        hijriDay: Number(h.day),
        gregISO: m[3] + "-" + m[2] + "-" + m[1],
        weekdayAr: (h.weekday && h.weekday.ar) || "",
        timings: timings
      };
    });
    days.sort(function (a, b) { return a.hijriDay - b.hijriDay; });
    if (days.length < 29 || days.length > 30) throw new Error("bad month length");
    for (var i = 0; i < days.length; i++) {
      if (days[i].hijriDay !== i + 1) throw new Error("bad hijri sequence");
    }
    return {
      days: days,
      timezone: (data[0].meta && data[0].meta.timezone) || null
    };
  }

  // ---------- إمساكية محسوبة على الجهاز دون اتصال ----------
  // تاريخ ميلادي يوافق هجريًا معينًا بتقويم أم القرى في الجهاز (بحث ثنائي)،
  // وقد يختلف يومًا عن رؤية الهلال في بلدك كما في ملحوظة القسم أصلًا.
  function hijriOfGreg(ms) {
    var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
    }).formatToParts(new Date(ms));
    var m = {};
    parts.forEach(function (p) { m[p.type] = Number(p.value); });
    return m;
  }
  function gregMsForHijri(year, month, day) {
    try {
      var target = year * 372 + month * 31 + day;
      var lo = Date.UTC(1900, 0, 1), hi = Date.UTC(2200, 0, 1);
      while (hi - lo > 86400000) {
        var mid = lo + Math.floor((hi - lo) / 2 / 86400000) * 86400000;
        var h = hijriOfGreg(mid + 43200000);
        var val = h.year * 372 + h.month * 31 + h.day;
        if (val < target) lo = mid + 86400000; else hi = mid;
      }
      var found = hijriOfGreg(lo + 43200000);
      if (found.year === year && found.month === month && found.day === day) return lo;
      // ضبط بيوم واحد إن وقف البحث على الجار
      var next = hijriOfGreg(lo + 86400000 + 43200000);
      if (next.year === year && next.month === month && next.day === day) return lo + 86400000;
      return null;
    } catch (e) { return null; }
  }
  function localImsakiya() {
    if (!state.place || state.place.type !== "coords" || !window.PrayerCalc) return null;
    var startMs = gregMsForHijri(state.year, 9, 1);
    var shawwalMs = gregMsForHijri(state.year, 10, 1);
    if (!startMs || !shawwalMs) return null;
    var count = Math.round((shawwalMs - startMs) / 86400000);
    if (count < 29 || count > 30) return null;
    var tz = state.timezone;
    if (!tz) {
      try {
        var cache = JSON.parse(localStorage.getItem("azkar_prayer_cache_v2") || "null");
        if (cache && cache.timezone) tz = cache.timezone;
      } catch (e) {}
    }
    if (!tz) try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    var school = 0;
    try { school = localStorage.getItem("azkar_asr_school") === "1" ? 1 : 0; } catch (e) {}
    var days = [];
    for (var i = 0; i < count; i++) {
      var d = new Date(startMs + i * 86400000);
      var iso = d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
      var t = window.PrayerCalc.compute({
        lat: state.place.lat, lon: state.place.lon, dateISO: iso,
        timezone: tz, method: chosenMethod(), school: school
      });
      if (!t) return null;
      // تعديلات الدقائق المختارة تسري هنا كما في الرئيسية
      if (window.Prayer && window.Prayer._test) t = window.Prayer._test.applyTune(t);
      days.push({
        hijriDay: i + 1, gregISO: iso, weekdayAr: "",
        timings: {
          Imsak: window.PrayerCalc.imsakOf(t.Fajr), Fajr: t.Fajr, Sunrise: t.Sunrise,
          Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha
        }
      });
    }
    return { days: days, timezone: tz };
  }
  function applyLocalImsakiya(statusText) {
    var local = localImsakiya();
    if (!local) return false;
    state.days = local.days;
    state.timezone = local.timezone || state.timezone;
    state.placeLabel = placeLabel(state.place);
    state.fromCache = false;
    renderAll();
    setStatus(statusText);
    return true;
  }

  // ---------- عدّادات الإفطار والسحور والأيام المتبقية ----------
  // يرجع أقرب إفطار (مغرب) وأقرب نهاية سحور (إمساك وإلا فجر) بعد لحظة معينة
  function nextEvents(days, timezone, nowMs) {
    var iftar = null, suhoor = null;
    for (var i = 0; i < days.length && (!iftar || !suhoor); i++) {
      var d = days[i];
      if (!iftar) {
        var maghrib = zonedEpoch(d.gregISO, d.timings.Maghrib, timezone);
        if (maghrib > nowMs) iftar = { epoch: maghrib, hijriDay: d.hijriDay, time: d.timings.Maghrib };
      }
      if (!suhoor) {
        var endTime = d.timings.Imsak || d.timings.Fajr;
        var end = zonedEpoch(d.gregISO, endTime, timezone);
        if (end > nowMs) {
          suhoor = { epoch: end, hijriDay: d.hijriDay, time: endTime, isImsak: !!d.timings.Imsak };
        }
      }
    }
    return { iftar: iftar, suhoor: suhoor };
  }
  function remainingText(nowMs) {
    if (!state.days.length) return "—";
    var first = state.days[0], last = state.days[state.days.length - 1];
    var firstStart = zonedEpoch(first.gregISO, "00:00", state.timezone);
    var lastEnd = zonedEpoch(last.gregISO, "23:59", state.timezone) + 59999;
    if (nowMs < firstStart) {
      var until = Math.ceil((firstStart - nowMs) / 86400000);
      return "متبقٍّ على رمضان: " + daysWord(until);
    }
    if (nowMs <= lastEnd) {
      var todayISO = localISO(new Date(nowMs));
      var today = null;
      state.days.forEach(function (d) { if (d.gregISO === todayISO) today = d; });
      var left = today ? state.days.length - today.hijriDay : state.days.length;
      return today
        ? "اليوم " + today.hijriDay + " رمضان — متبقٍّ بعد اليوم: " + daysWord(left)
        : "نحن في رمضان — أيام الشهر: " + state.days.length;
    }
    return "انتهى رمضان " + state.year + " هـ، تقبل الله منا ومنكم";
  }

  // ---------- بناء الواجهة ----------
  function setStatus(text) { if (els.status) els.status.textContent = text; }

  function buildShell() {
    root.textContent = "";
    root.classList.add("fb-root");

    els.title = el("h3", "fb-title", "إمساكية رمضان");
    els.status = el("p", "fb-status muted small");
    els.status.setAttribute("role", "status");

    var counters = el("div", "fb-counters");
    els.iftar = counterCard(counters, "متبقٍّ على الإفطار");
    els.suhoor = counterCard(counters, "متبقٍّ على نهاية السحور");
    els.remaining = counterCard(counters, "الأيام المتبقية");

    var actions = el("div", "fb-actions");
    els.refreshBtn = el("button", "fb-btn", "↻ تحديث الإمساكية");
    els.refreshBtn.type = "button";
    els.refreshBtn.addEventListener("click", function () { refresh(true); });
    els.locBtn = el("button", "fb-btn", "📍 استخدام موقعي الحالي");
    els.locBtn.type = "button";
    els.locBtn.addEventListener("click", useMyLocation);
    actions.appendChild(els.refreshBtn);
    actions.appendChild(els.locBtn);

    els.tableWrap = el("div", "fb-table-wrap");
    els.note = el("p", "fb-note muted small",
      "المواقيت من Aladhan حسب مكانك وطريقة الحساب المختارة في مواقيت الصلاة، " +
      "وقد تختلف بداية الشهر ونهايته بيوم حسب رؤية الهلال في بلدك. " +
      "اضغط «كل المواقيت» في أي يوم لعرض الإمساك والشروق والظهر والعصر والعشاء.");

    root.appendChild(els.title);
    root.appendChild(els.status);
    root.appendChild(counters);
    root.appendChild(actions);
    root.appendChild(els.tableWrap);
    root.appendChild(els.note);
  }
  function counterCard(parent, label) {
    var card = el("div", "fb-counter");
    card.appendChild(el("span", "fb-counter-label", label));
    var value = el("b", "fb-counter-value", "—");
    card.appendChild(value);
    parent.appendChild(card);
    return value;
  }

  function renderTable() {
    els.tableWrap.textContent = "";
    if (!state.days.length) return;
    var todayISO = localISO(new Date());
    var table = el("table", "fb-table");
    var head = el("thead");
    var headRow = el("tr");
    ["اليوم", "التاريخ الميلادي", "الفجر", "المغرب (الإفطار)", ""].forEach(function (t) {
      headRow.appendChild(el("th", null, t));
    });
    head.appendChild(headRow);
    table.appendChild(head);

    var body = el("tbody");
    state.days.forEach(function (d) {
      var row = el("tr", d.gregISO === todayISO ? "fb-today" : null);
      row.appendChild(el("td", null, d.hijriDay + " رمضان" + (d.gregISO === todayISO ? " (اليوم)" : "")));
      row.appendChild(el("td", null, gregText(d.gregISO)));
      row.appendChild(el("td", "fb-time", d.timings.Fajr));
      row.appendChild(el("td", "fb-time", d.timings.Maghrib));

      // صف تفصيلي مخفي يفتح بزر «كل المواقيت»
      var detailRow = el("tr", "fb-detail");
      detailRow.hidden = true;
      var detailCell = el("td");
      detailCell.colSpan = 5;
      var grid = el("div", "fb-detail-grid");
      ORDER.forEach(function (k) {
        if (!d.timings[k]) return;
        var cell = el("div", "fb-detail-cell");
        cell.appendChild(el("span", null, NAMES[k]));
        cell.appendChild(el("b", "fb-time", d.timings[k]));
        grid.appendChild(cell);
      });
      detailCell.appendChild(grid);
      detailRow.appendChild(detailCell);

      var toggleCell = el("td");
      var toggle = el("button", "fb-btn fb-btn-small", "كل المواقيت ⌄");
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", "false");
      toggle.addEventListener("click", function () {
        detailRow.hidden = !detailRow.hidden;
        toggle.textContent = detailRow.hidden ? "كل المواقيت ⌄" : "إخفاء المواقيت ⌃";
        toggle.setAttribute("aria-expanded", String(!detailRow.hidden));
      });
      toggleCell.appendChild(toggle);
      row.appendChild(toggleCell);

      body.appendChild(row);
      body.appendChild(detailRow);
    });
    table.appendChild(body);
    els.tableWrap.appendChild(table);
  }

  function tick() {
    if (document.hidden || !state.days.length) return;
    var now = Date.now();
    var events = nextEvents(state.days, state.timezone, now);
    els.iftar.textContent = events.iftar
      ? fmtCountdown(events.iftar.epoch - now) + " (" + events.iftar.hijriDay + " رمضان " + events.iftar.time + ")"
      : "انتهت إفطارات هذا الشهر";
    els.suhoor.textContent = events.suhoor
      ? fmtCountdown(events.suhoor.epoch - now) + " (" +
        (events.suhoor.isImsak ? "الإمساك " : "الفجر ") + events.suhoor.time + ")"
      : "انتهى سحور هذا الشهر";
    els.remaining.textContent = remainingText(now);
  }

  function renderAll() {
    els.title.textContent = "إمساكية رمضان " + state.year + " هـ" +
      (state.placeLabel ? " — " + state.placeLabel : "");
    renderTable();
    tick();
    if (state.timer) clearInterval(state.timer);
    state.timer = setInterval(tick, 1000);
  }

  // ---------- الجلب والتحديث ----------
  var refreshSeq = 0;
  function refresh(manual) {
    var seq = ++refreshSeq;
    if (!state.place) {
      setStatus("لا يوجد مكان محفوظ بعد. اضغط «استخدام موقعي الحالي» أو حدّد مدينتك في قسم مواقيت الصلاة أولًا.");
      return Promise.resolve(false);
    }
    if (!navigator.onLine) {
      if (!state.days.length && applyLocalImsakiya(
          "غير متصل بالإنترنت — الإمساكية محسوبة على جهازك من آخر موقع محفوظ، وستتحقق من الخدمة فور عودة الاتصال.")) {
        return Promise.resolve(true);
      }
      setStatus(state.days.length
        ? "غير متصل بالإنترنت — تُعرض آخر إمساكية محفوظة، وستتحدث فور عودة الاتصال."
        : "غير متصل بالإنترنت ولا توجد إمساكية محفوظة بعد. احفظ إحداثياتك مرة واحدة من قسم مواقيت الصلاة لتُحسب على جهازك.");
      return Promise.resolve(false);
    }
    setStatus(state.days.length ? "جارٍ تحديث الإمساكية…" : "جارٍ جلب إمساكية رمضان " + state.year + " هـ…");
    return fetchJSON(imsakiyaUrl()).then(function (j) {
      if (seq !== refreshSeq) return false;
      var normalized = normalize(j && j.data);
      state.days = normalized.days;
      state.timezone = normalized.timezone || state.timezone;
      state.placeLabel = placeLabel(state.place);
      state.fromCache = false;
      state.fetchedAt = Date.now();
      saveCache();
      renderAll();
      var when = new Date(state.fetchedAt)
        .toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
      setStatus("محدّثة الآن (" + when + ")" +
        (state.timezone ? " — المنطقة الزمنية: " + state.timezone : "") +
        " — المصدر: Aladhan");
      return true;
    }).catch(function () {
      if (seq !== refreshSeq) return false;
      if (!state.days.length && applyLocalImsakiya(
          "تعذر الوصول للخدمة — الإمساكية محسوبة على جهازك من آخر موقع محفوظ.")) {
        return true;
      }
      if (state.days.length) {
        setStatus("تعذر التحديث الآن — تُعرض آخر إمساكية محفوظة" +
          (state.fetchedAt ? " من " + new Date(state.fetchedAt).toLocaleString("ar-EG") : "") +
          "، وستتحدث فور عودة الاتصال.");
        renderAll();
      } else {
        setStatus("تعذر جلب الإمساكية الآن. تحقق من الاتصال ثم اضغط «تحديث الإمساكية».");
      }
      return false;
    });
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setStatus("المتصفح لا يدعم تحديد الموقع. حدّد مدينتك في قسم مواقيت الصلاة أولًا.");
      return;
    }
    // تحديد الموقع مركزي في قسم المواقيت: اسم المكان وحفظه وتظبيط كل الأقسام
    if (window.Prayer && window.Prayer.loadByLocation) {
      setStatus("جارٍ تحديد موقعك… وستتظبط الإمساكية على مكانك تلقائيًا.");
      window.Prayer.loadByLocation(true);
      return;
    }
    setStatus("جارٍ تحديد موقعك وجلب الإمساكية…");
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        state.place = {
          type: "coords",
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4))
        };
        try { localStorage.setItem(PLACE_KEY, JSON.stringify(state.place)); } catch (e) { /* بلا حفظ */ }
        var cached = loadCache();
        if (cached) applyCache(cached);
        refresh(true);
      },
      function () {
        setStatus("تم رفض إذن الموقع. حدّد مدينتك في قسم مواقيت الصلاة، وستُستخدم هنا تلقائيًا.");
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  }

  function applyCache(cached) {
    state.days = cached.days;
    state.timezone = cached.timezone || null;
    state.placeLabel = cached.placeLabel || placeLabel(state.place);
    state.fromCache = true;
    state.fetchedAt = cached.fetchedAt || null;
    renderAll();
  }

  function start(h) {
    state.year = targetYear(h);
    state.place = readPlace();
    state.placeLabel = placeLabel(state.place);
    var cached = state.place ? loadCache() : null;
    if (cached) {
      applyCache(cached);
      var fresh = state.fetchedAt && Date.now() - state.fetchedAt < CACHE_FRESH_MS;
      if (!navigator.onLine) {
        setStatus("غير متصل بالإنترنت — تُعرض آخر إمساكية محفوظة، وستتحدث فور عودة الاتصال.");
      } else if (!fresh) {
        refresh(false);
      } else {
        setStatus("تُعرض إمساكية محفوظة محدّثة" +
          (state.timezone ? " — المنطقة الزمنية: " + state.timezone : "") + " — المصدر: Aladhan");
      }
    } else {
      els.title.textContent = "إمساكية رمضان " + state.year + " هـ";
      refresh(false);
    }
  }

  function init(containerId) {
    root = document.getElementById(containerId);
    if (!root) return;
    buildShell();
    setStatus("جارٍ تجهيز إمساكية رمضان…");

    window.addEventListener("online", function () { if (state.year) refresh(false); });
    // المكان تغيّر أو مُسح في قسم المواقيت: الإمساكية تتبعه فورًا بلا أرقام قديمة
    window.addEventListener("azkar:place-changed", function () {
      if (!state.year) return;
      var before = placeSignature(state.place);
      state.place = readPlace();
      state.placeLabel = placeLabel(state.place);
      if (placeSignature(state.place) === before && state.days.length) { renderAll(); return; }
      state.days = []; state.timezone = null; state.fetchedAt = null;
      els.tableWrap.textContent = "";
      els.title.textContent = "إمساكية رمضان " + state.year + " هـ" +
        (state.placeLabel ? " — " + state.placeLabel : "");
      if (!state.place) {
        setStatus("لا يوجد مكان محدد بعد، فلا تُعرض إمساكية حتى تحدد موقعك أو مدينتك في قسم مواقيت الصلاة.");
        tick();
        return;
      }
      var cached = loadCache();
      if (cached) applyCache(cached);
      refresh(false);
    });
    window.addEventListener("offline", function () {
      setStatus(state.days.length
        ? "غير متصل بالإنترنت — تُعرض آخر إمساكية محفوظة، وستتحدث فور عودة الاتصال."
        : "غير متصل بالإنترنت ولا توجد إمساكية محفوظة بعد.");
    });

    var h = hijriToday();
    if (h) { start(h); return; }
    // متصفح بلا تقويم إسلامي في Intl: نسأل Aladhan عن تاريخ اليوم الهجري
    hijriTodayFromApi().then(start).catch(function () {
      setStatus("تعذر معرفة التاريخ الهجري الآن (المتصفح لا يدعمه ولا يوجد اتصال).");
    });
  }

  return {
    init: init,
    // منطق نقي للاختبار الآلي دون واجهة
    _test: {
      normalize: normalize, targetYear: targetYear, nextEvents: nextEvents,
      cleanTime: cleanTime, zonedEpoch: zonedEpoch,
      gregMsForHijri: gregMsForHijri, localImsakiya: localImsakiya
    }
  };
})();
