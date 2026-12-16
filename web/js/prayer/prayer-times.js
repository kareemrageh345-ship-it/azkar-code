// مواقيت الصلاة عبر Aladhan API العالمي (مجاني، بدون مفتاح) مربوطة بموقع المستخدم
// - أول فتح بلا مكان محفوظ: تظهر شاشة شرح تحديد الموقع حتى يختار المستخدم بنفسه
//   صراحة (سماح/مدينة يدويًا/ليس الآن)، ولا تُحفظ حالة سؤال أو رفض قبل اختياره،
//   فحظر بيئة العرض دون طلب ظاهر لا يعامل كرفض. وعند السماح
//   يُعرف البلد والمدينة والمكان بعكس ترميز مجاني، وتتظبط المواقيت والأذان والقبلة
//   والتقويم والإمساكية وجدول الشهر على المكان نفسه، ويُحفظ فلا يُطلب الإذن ثانية.
// - «ليس الآن» وحده يوقف الطلب التلقائي: البرنامج يفتح عاديًا بكل خدمات دون
//   اتصال، لكن بلا أي مواقيت أو مكان أو عدّ تنازلي عشوائي؛ وزر «تحديد موقعي»
//   الظاهر دائمًا على الرئيسية يعيد الطلب، أو إدخال مدينة/إحداثيات يدويًا.
// - الإحداثيات تُرسل فقط لخدمتي المواقيت واسم المكان عند الحاجة، والحفظ على الجهاز.
// - عدّاد تنازلي حي للصلاة القادمة محسوب بالمنطقة الزمنية الصحيحة من رد الـ API.
window.Prayer = (function () {
  "use strict";
  var NAMES = { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
  var ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  var CACHE_KEY = "azkar_prayer_cache_v2";
  var PLACE_KEY = "azkar_prayer_place";
  var METHOD_KEY = "azkar_prayer_method";
  var SCHOOL_KEY = "azkar_asr_school"; // مذهب العصر: 0 جمهور (ظل مثله) / 1 حنفي (ظل مثليه)
  var TUNE_KEY = "azkar_prayer_tune"; // تعديل دقائق كل صلاة يدويًا لمطابقة مسجدك المحلي
  var LOC_STATE_KEY = "azkar_location_state"; // granted/later/manual فقط باختيار صريح؛ asked/denied القديمة لا تعني اختيارًا
  // طريقة حساب تلقائية حسب رمز الدولة من عكس الترميز (أرقام Aladhan)
  var COUNTRY_METHOD = {
    AE: 16, EG: 5, SA: 4, QA: 10, KW: 9, BH: 8, OM: 8, PK: 1, BD: 1,
    SG: 11, MY: 17, TR: 13, RU: 14, US: 2, CA: 2, ID: 20, MA: 21, TN: 18, DZ: 19,
    JO: 23, FR: 12, PT: 22
  };
  // طريقة حساب تلقائية حسب المنطقة الزمنية (أرقام Aladhan)
  var TZ_METHOD = {
    "Asia/Dubai": 16,            // دبي / الإمارات
    "Africa/Cairo": 5,           // الهيئة المصرية العامة للمساحة
    "Asia/Riyadh": 4,            // أم القرى
    "Asia/Qatar": 10, "Asia/Kuwait": 9, "Asia/Bahrain": 8, "Asia/Muscat": 8, // قطر والكويت بطريقتيهما، والبحرين وعمان بالخليج
    "Africa/Casablanca": 21, "Africa/Tunis": 18, "Africa/Algiers": 19, "Asia/Amman": 23,
    "Asia/Karachi": 1, "Asia/Dhaka": 1,
    "Asia/Singapore": 11, "Asia/Kuala_Lumpur": 17, "Asia/Jakarta": 20, "Europe/Paris": 12,
    "Europe/Istanbul": 13, "Asia/Istanbul": 13,
    "Europe/Moscow": 14
  };
  var METHOD_NAMES = { 1: "كراتشي", 2: "أمريكا الشمالية ISNA", 3: "رابطة العالم الإسلامي", 4: "أم القرى", 5: "الهيئة المصرية", 8: "الخليج", 9: "الكويت", 10: "قطر", 11: "سنغافورة", 12: "فرنسا", 13: "تركيا", 14: "روسيا", 15: "لجنة رؤية الهلال", 16: "دبي (الإمارات)", 17: "ماليزيا", 18: "تونس", 19: "الجزائر", 20: "إندونيسيا", 21: "المغرب", 22: "البرتغال", 23: "الأردن" };
  // أسماء دول يكتبها المستخدم يدويًا (عربي/إنجليزي) لطريقة بلدها مباشرة
  var COUNTRY_NAME_METHOD = { "مصر": 5, "egypt": 5, "قطر": 10, "qatar": 10, "السعودية": 4, "المملكة العربية السعودية": 4, "saudi arabia": 4, "المغرب": 21, "morocco": 21, "الإمارات": 16, "الامارات": 16, "united arab emirates": 16, "uae": 16, "الكويت": 9, "kuwait": 9, "البحرين": 8, "bahrain": 8, "عمان": 8, "oman": 8, "الأردن": 23, "الاردن": 23, "jordan": 23, "تونس": 18, "tunisia": 18, "الجزائر": 19, "algeria": 19 };

  var state = {
    timings: null, rawTimings: null, label: "", timezone: null, method: null,
    dateISO: null, fetchedAt: null, fromCache: false,
    tomorrowFajrEpoch: null, fetching: false, lastFetchAt: 0,
    place: null // {type:"coords",lat,lon} أو {type:"city",city,country}
  };

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function deviceTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { return null; }
  }
  // تاريخ اليوم (YYYY-MM-DD) داخل منطقة زمنية معينة
  function dateISOInTz(tz, when) {
    var d = when || new Date();
    if (!tz) return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
      var m = {};
      parts.forEach(function (p) { m[p.type] = p.value; });
      return m.year + "-" + m.month + "-" + m.day;
    } catch (e) { return dateISOInTz(null, d); }
  }
  function addDaysISO(iso, days) {
    var p = iso.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function apiDate(iso) { var p = iso.split("-"); return p[2] + "-" + p[1] + "-" + p[0]; } // DD-MM-YYYY

  // تحويل وقت حائطي (تاريخ + HH:MM) في منطقة زمنية إلى epoch بالملي ثانية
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
        var m = {};
        parts.forEach(function (p) { m[p.type] = Number(p.value); });
        var asUTC = Date.UTC(m.year, m.month - 1, m.day, m.hour, m.minute, m.second);
        var diff = Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0) - asUTC;
        if (diff === 0) break;
        guess += diff;
      }
    } catch (e) { return new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0, 0).getTime(); }
    return guess;
  }

  function chosenMethod(tzHint) {
    var saved = null;
    try { saved = localStorage.getItem(METHOD_KEY); } catch (e) {}
    if (saved && saved !== "auto" && METHOD_NAMES[Number(saved)]) return Number(saved);
    // الدولة المعروفة من عكس الترميز أولى من تخمين المنطقة الزمنية
    var cc = state.place && state.place.countryCode;
    if (cc && COUNTRY_METHOD[cc]) return COUNTRY_METHOD[cc];
    var cname = state.place && String(state.place.country || "").trim().toLowerCase();
    if (cname && COUNTRY_NAME_METHOD[cname]) return COUNTRY_NAME_METHOD[cname];
    var tz = tzHint || state.timezone || deviceTz();
    if (tz && TZ_METHOD[tz]) return TZ_METHOD[tz];
    if (tz && /^(America|Canada)\//.test(tz)) return 2;
    if (tz && /^Europe\//.test(tz)) return 3;
    return 3; // رابطة العالم الإسلامي كافتراضي عالمي
  }

  // مذهب حساب العصر كما يفهمه Aladhan: school=0 جمهور، school=1 حنفي.
  function asrSchool() {
    try { return localStorage.getItem(SCHOOL_KEY) === "1" ? 1 : 0; } catch (e) { return 0; }
  }
  // تعديلات الدقائق لكل وقت (من -60 إلى +60)، تُطبق محليًا على الوقت الخام
  // حتى تعمل على الكاش أيضًا وبلا اعتماد على صيغة tune في الـ API.
  function tuneOffsets() {
    var out = {};
    ORDER.forEach(function (k) { out[k] = 0; });
    try {
      var raw = JSON.parse(localStorage.getItem(TUNE_KEY) || "null");
      if (raw && typeof raw === "object") ORDER.forEach(function (k) {
        var v = Math.round(Number(raw[k]));
        if (isFinite(v)) out[k] = Math.max(-60, Math.min(60, v));
      });
    } catch (e) {}
    return out;
  }
  function shiftTime(hhmm, minutes) {
    if (!minutes) return hhmm;
    var p = hhmm.split(":").map(Number);
    var total = ((p[0] * 60 + p[1] + minutes) % 1440 + 1440) % 1440;
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }
  // المواقيت المعروضة = الخام + تعديلات المستخدم؛ الخام يبقى في الكاش كما هو.
  function applyTune(rawTimings) {
    if (!rawTimings) return rawTimings;
    var tune = tuneOffsets(), out = {};
    ORDER.forEach(function (k) { out[k] = shiftTime(rawTimings[k], tune[k]); });
    return out;
  }

  function cleanTime(t) {
    var m = String(t || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    var h = Number(m[1]), min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return pad(h) + ":" + pad(min);
  }

  function setStatus(text) { var el = $("prayerStatus"); if (el) el.textContent = text; }
  function setInfo(text) { var el = $("prayerInfo"); if (el) el.textContent = text; }

  function saveCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        dateISO: state.dateISO, timings: state.rawTimings || state.timings, label: state.label,
        timezone: state.timezone, method: state.method, fetchedAt: state.fetchedAt
      }));
    } catch (e) {}
  }
  function savePlace() {
    try {
      if (state.place) {
        if (state.timezone) state.place.timezone = state.timezone;
        localStorage.setItem(PLACE_KEY, JSON.stringify(state.place));
      }
    } catch (e) {}
  }
  function loadSaved() {
    try {
      var place = JSON.parse(localStorage.getItem(PLACE_KEY) || "null");
      if (place && place.type === "coords" &&
          place.lat !== null && place.lat !== "" && place.lon !== null && place.lon !== "" &&
          isFinite(Number(place.lat)) && isFinite(Number(place.lon)) &&
          Math.abs(Number(place.lat)) <= 90 && Math.abs(Number(place.lon)) <= 180) {
        state.place = { type: "coords", lat: Number(place.lat), lon: Number(place.lon),
          city: typeof place.city === "string" ? place.city : "",
          country: typeof place.country === "string" ? place.country : "",
          countryCode: typeof place.countryCode === "string" ? place.countryCode : "",
          region: typeof place.region === "string" ? place.region : "",
          locality: typeof place.locality === "string" ? place.locality : "",
          timezone: typeof place.timezone === "string" ? place.timezone : "",
          label: typeof place.label === "string" ? place.label : "" };
      } else if (place && place.type === "city" && typeof place.city === "string" && place.city) {
        state.place = { type: "city", city: place.city,
          country: typeof place.country === "string" ? place.country : "",
          countryCode: typeof place.countryCode === "string" ? place.countryCode : "",
          label: typeof place.label === "string" ? place.label : "" };
      }
      if (state.place && state.place.timezone) state.timezone = state.place.timezone;
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      // كاش بلا مكان محفوظ لا يُعرض أبدًا: لا مواقيت لمكان مجهول
      if (state.place && c && c.timings && typeof c.timings === "object" &&
          typeof c.dateISO === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.dateISO) &&
          ORDER.every(function (k) { return cleanTime(c.timings[k]); })) {
        state.rawTimings = c.timings; state.timings = applyTune(c.timings); state.label = c.label || "";
        state.timezone = c.timezone || null; state.method = c.method || null;
        state.dateISO = c.dateISO || null; state.fetchedAt = c.fetchedAt || null;
        state.fromCache = true;
      }
      // توافق مع كاش النسخة القديمة ومكان المدينة القديم
      if (!state.place) {
        var city = JSON.parse(localStorage.getItem("azkar_city") || "null");
        if (city && typeof city.city === "string" && city.city) state.place = { type: "city", city: city.city, country: city.country || "" };
      }
    } catch (e) {}
  }

  function prayerEpochs() {
    if (!state.timings || !state.dateISO) return [];
    return ORDER.map(function (k) {
      var t = cleanTime(state.timings[k]);
      return { key: k, time: t, epoch: t ? zonedEpoch(state.dateISO, t, state.timezone) : null };
    }).filter(function (r) { return r.time && r.epoch; });
  }
  function nextPrayer(now) {
    var rows = prayerEpochs();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].key !== "Sunrise" && rows[i].epoch > now) return rows[i];
    }
    return null;
  }

  var lastRenderSig = "";
  function render() {
    var box = $("prayerTimes");
    if (!box || !state.timings) return;
    var now = Date.now();
    var next = nextPrayer(now);
    // لا إعادة بناء لشبكة المواقيت إلا إذا تغيّرت المواقيت أو الصلاة القادمة (أداء)
    var sig = JSON.stringify(state.timings) + "|" + (next ? next.key : "none") + "|" + (state.label || "") + "|" + (state.dateISO || "");
    if (sig === lastRenderSig) { if (!next) ensureTomorrowFajr(); tickCountdown(); return; }
    lastRenderSig = sig;
    box.textContent = "";
    prayerEpochs().forEach(function (r) {
      var cell = document.createElement("div");
      if (next && r.key === next.key) cell.className = "next";
      var name = document.createElement("div"); name.textContent = NAMES[r.key];
      var time = document.createElement("b"); time.textContent = r.time;
      cell.appendChild(name); cell.appendChild(time);
      box.appendChild(cell);
    });
    renderHome(now, next);
    var locBox = $("homeLocBox"); if (locBox) locBox.hidden = true;
    renderPlaceInfo();
    var label = state.label ? state.label + " — " : "";
    if (next) {
      setInfo(label + "الصلاة القادمة: " + NAMES[next.key] + " الساعة " + next.time);
    } else {
      setInfo(label + (state.dateISO !== dateISOInTz(state.timezone) ? "مواقيت محفوظة بتاريخ " + state.dateISO + " — حدّث الاتصال لجلب مواقيت اليوم" : "انتهت صلوات اليوم، والفجر غدًا بإذن الله"));
      ensureTomorrowFajr();
    }
    tickCountdown();
  }


  // الواجهة الرئيسية الزجاجية: الصلاة التالية بارزة وتحتها باقي الصلوات مرتبة
  function renderHome(now, next) {
    var nameEl = $("homeNextName"), timeEl = $("homeNextTime"), grid = $("homePrayers"), placeEl = $("homePlace");
    if (!nameEl || !grid) return;
    if (placeEl) placeEl.textContent = state.label ? "📍 " + state.label : "";
    if (next) {
      nameEl.textContent = NAMES[next.key];
      timeEl.textContent = "الأذان " + next.time;
    } else {
      nameEl.textContent = "الفجر";
      timeEl.textContent = "غدًا بإذن الله";
    }
    grid.textContent = "";
    var rows = prayerEpochs();
    var currentKey = null;
    rows.forEach(function (r) { if (r.key !== "Sunrise" && r.epoch <= now) currentKey = r.key; });
    rows.forEach(function (r) {
      var cell = document.createElement("div");
      cell.className = "home-prayer" +
        (next && r.key === next.key ? " next" : "") +
        (r.key === currentKey ? " current" : "") +
        (r.epoch <= now && r.key !== currentKey ? " passed" : "");
      var name = document.createElement("div"); name.textContent = NAMES[r.key];
      var time = document.createElement("b"); time.textContent = r.time;
      cell.appendChild(name); cell.appendChild(time);
      grid.appendChild(cell);
    });
    tickCountdown();
  }
  function fmtCountdown(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(sec);
  }
  function tickCountdown() {
    if (document.hidden) return; // لا رسم والصفحة مخفية
    var el = $("prayerCountdown");
    if (!el) return;
    if (!state.timings) { el.textContent = ""; return; }
    var now = Date.now();
    var next = nextPrayer(now);
    var text;
    if (next) {
      text = "متبقي على " + NAMES[next.key] + ": " + fmtCountdown(next.epoch - now);
    } else if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > now) {
      text = "متبقي على الفجر: " + fmtCountdown(state.tomorrowFajrEpoch - now);
    } else {
      text = "";
    }
    if (el.textContent !== text) el.textContent = text; // كتابة DOM عند التغيّر فقط
    var home = $("homeCountdown");
    if (home) {
      var homeText = next ? "متبقي على الأذان: " + fmtCountdown(next.epoch - now)
        : (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > now
            ? "متبقي على أذان الفجر: " + fmtCountdown(state.tomorrowFajrEpoch - now) : "");
      if (home.textContent !== homeText) home.textContent = homeText;
    }
  }

  function fetchTimings(place, iso) {
    var method = chosenMethod();
    var url;
    if (place.type === "coords") {
      url = "https://api.aladhan.com/v1/timings/" + apiDate(iso) +
        "?latitude=" + encodeURIComponent(place.lat) + "&longitude=" + encodeURIComponent(place.lon) +
        "&method=" + method + "&school=" + asrSchool();
    } else {
      url = "https://api.aladhan.com/v1/timingsByCity/" + apiDate(iso) +
        "?city=" + encodeURIComponent(place.city) + "&country=" + encodeURIComponent(place.country || "") +
        "&method=" + method + "&school=" + asrSchool();
    }
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (timer) clearTimeout(timer);
        if (!j || !j.data || !j.data.timings) throw new Error("bad response");
        var timings = {};
        ORDER.forEach(function (k) {
          var t = cleanTime(j.data.timings[k]);
          if (!t) throw new Error("missing " + k);
          timings[k] = t;
        });
        return {
          timings: timings,
          timezone: (j.data.meta && j.data.meta.timezone) || null,
          method: (j.data.meta && j.data.meta.method && j.data.meta.method.id) || method
        };
      })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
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
  function locState() {
    try { return localStorage.getItem(LOC_STATE_KEY) || ""; } catch (e) { return ""; }
  }
  function setLocState(v) {
    try { localStorage.setItem(LOC_STATE_KEY, v); } catch (e) {}
  }
  // إعلان تغيّر المكان/المنطقة الزمنية لبقية الأقسام (قبلة، إمساكية، شهر، هجري)
  function announcePlace() {
    try {
      window.dispatchEvent(new CustomEvent("azkar:place-changed", {
        detail: { place: state.place, timezone: state.timezone, label: placeLabel(state.place) }
      }));
    } catch (e) {}
  }
  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  // عكس ترميز مجاني بلا مفتاح: BigDataCloud للموقع الحي من المتصفح (سياسة استعمال
  // عادل: إحداثيات الجهاز الحالية فقط)، وNominatim/OpenStreetMap بديلًا وللإحداثيات
  // اليدوية/المحفوظة، بطلب واحد عند الحاجة فقط واحترام حد الطلب الواحد بالثانية.
  function reverseGeocode(lat, lon, realtime) {
    function fromBdc(j) {
      if (!j || (!j.city && !j.locality && !j.countryName)) throw new Error("empty");
      return { city: j.city || "", locality: j.locality || "",
        region: j.principalSubdivision || "", country: j.countryName || "",
        countryCode: (j.countryCode || "").toUpperCase() };
    }
    function fromNominatim(j) {
      var a = (j && j.address) || {};
      var city = a.city || a.town || a.village || a.municipality || a.county || "";
      if (!city && !a.country) throw new Error("empty");
      return { city: city, locality: a.suburb || a.neighbourhood || a.quarter || "",
        region: a.state || "", country: a.country || "",
        countryCode: (a.country_code || "").toUpperCase() };
    }
    function nominatim() {
      return fetchJSON("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10" +
        "&accept-language=ar&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon))
        .then(fromNominatim);
    }
    if (!realtime) return nominatim();
    return fetchJSON("https://api.bigdatacloud.net/data/reverse-geocode-client" +
      "?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) +
      "&localityLanguage=ar").then(fromBdc).catch(nominatim);
  }
  // إثراء المكان المحفوظ باسمه الحقيقي (مدينة/دولة) وحفظه وإعادة العرض
  var geocoding = false;
  function enrichPlaceName(realtime) {
    if (geocoding || !navigator.onLine) return Promise.resolve(false);
    if (!state.place || state.place.type !== "coords" || state.place.city) return Promise.resolve(false);
    geocoding = true;
    var lat = state.place.lat, lon = state.place.lon;
    return reverseGeocode(lat, lon, realtime).then(function (g) {
      geocoding = false;
      // المكان قد يكون تغيّر أثناء الطلب: لا نلصق اسمًا بمكان آخر
      if (!state.place || state.place.type !== "coords" ||
          state.place.lat !== lat || state.place.lon !== lon) return false;
      state.place.city = g.city; state.place.locality = g.locality;
      state.place.region = g.region; state.place.country = g.country;
      state.place.countryCode = g.countryCode;
      state.place.label = placeLabel(state.place);
      state.label = state.place.label;
      savePlace(); saveCache();
      lastRenderSig = "";
      if (state.timings) render(); else renderPlaceInfo();
      announcePlace();
      // دولة معروفة الآن وطريقة تلقائية: أعد الجلب بطريقة بلدها إن اختلفت
      var savedMethod = null;
      try { savedMethod = localStorage.getItem(METHOD_KEY); } catch (e) {}
      if ((!savedMethod || savedMethod === "auto") && COUNTRY_METHOD[g.countryCode] &&
          state.method && COUNTRY_METHOD[g.countryCode] !== state.method) refresh("country-method");
      return true;
    }).catch(function () { geocoding = false; return false; });
  }
  function renderPlaceInfo() {
    var el = $("placeInfo");
    if (el) {
      el.textContent = state.place
        ? "📍 مكانك المحفوظ: " + placeLabel(state.place) +
          (state.timezone ? " — المنطقة الزمنية: " + state.timezone : "")
        : "لا يوجد مكان محدد بعد، فلا تُعرض مواقيت حتى تحدد موقعك أو مدينتك.";
    }
    var locBtn = $("locBtn");
    if (locBtn) locBtn.textContent = state.place ? "📍 تغيير موقعي" : "📍 تحديد موقعي";
    var homeBtn = $("homeLocUpdateBtn");
    if (homeBtn) { homeBtn.hidden = false; homeBtn.textContent = state.place ? "📍 تحديث موقعي" : "📍 تحديد موقعي"; }
    var clearBtn = $("clearPlaceBtn");
    if (clearBtn) clearBtn.hidden = !state.place;
  }
  // بلا مكان: لا مواقيت ولا عدّ ولا اسم مكان مخترع، والأساسيات تعمل عاديًا
  function renderNoPlace() {
    state.timings = null; state.rawTimings = null; state.label = "";
    state.dateISO = null; state.tomorrowFajrEpoch = null;
    lastRenderSig = "";
    var nameEl = $("homeNextName"), timeEl = $("homeNextTime"),
        grid = $("homePrayers"), placeEl = $("homePlace"), box = $("homeLocBox");
    if (placeEl) placeEl.textContent = "";
    if (nameEl) nameEl.textContent = "مواقيت الصلاة";
    if (timeEl) timeEl.textContent = "حدّد موقعك لتظهر مواقيت مكانك";
    if (grid) grid.textContent = "";
    if (box) box.hidden = locState() === "later"; // الشاشة تبقى حتى اختيار صريح، و«ليس الآن» وحده يخفيها
    var cd = $("homeCountdown"); if (cd) cd.textContent = "";
    var pt = $("prayerTimes"); if (pt) pt.textContent = "";
    var pc = $("prayerCountdown"); if (pc) pc.textContent = "";
    setInfo("المواقيت تحتاج تحديد موقعك أولًا، حتى لا نعرض مواقيت مكان آخر.");
    setStatus("بقية البرنامج يعمل عاديًا دون اتصال. اسمح بالموقع مرة واحدة أو أدخل مدينتك/إحداثياتك يدويًا بالأسفل.");
    renderPlaceInfo();
  }

  // حساب محلي على الجهاز من آخر موقع محفوظ، بنفس الطريقة والمذهب المختارين.
  // المدينة وحدها بلا إحداثيات لا تُحسب فلكيًا، فيُطلب حفظ الإحداثيات مرة.
  function localTimings(iso) {
    if (!state.place || state.place.type !== "coords" || !window.PrayerCalc) return null;
    var tz = state.timezone || deviceTz();
    var method = chosenMethod(tz);
    var timings = window.PrayerCalc.compute({
      lat: state.place.lat, lon: state.place.lon, dateISO: iso,
      timezone: tz, method: method, school: asrSchool()
    });
    if (!timings) return null;
    return { timings: timings, timezone: tz, method: method, local: true };
  }
  function applyLocal(iso, statusText) {
    var res = localTimings(iso);
    if (!res) return false;
    state.rawTimings = res.timings;
    state.timings = applyTune(res.timings);
    state.timezone = res.timezone || state.timezone;
    state.method = res.method;
    state.dateISO = iso;
    state.label = placeLabel(state.place);
    state.fromCache = false;
    state.localCalc = true;
    state.tomorrowFajrEpoch = null;
    saveCache(); savePlace();
    lastRenderSig = "";
    render();
    announcePlace();
    setStatus(statusText ||
      "مواقيت محسوبة على جهازك من آخر موقع محفوظ" +
      (METHOD_NAMES[state.method] ? " — طريقة الحساب: " + METHOD_NAMES[state.method] : "") +
      "، وقد تختلف دقيقة أو دقيقتين عن مسجدك المحلي.");
    return true;
  }

  // الجلب الرئيسي: يحدّث الحالة والواجهة والكاش، ويرجع Promise<boolean>
  var pendingRefresh = false;
  function refresh(reason) {
    if (!state.place) return Promise.resolve(false);
    if (state.fetching) { pendingRefresh = true; return Promise.resolve(false); }
    if (!navigator.onLine) {
      // دون اتصال: حساب فلكي محلي لليوم من آخر موقع محفوظ، لا مواقيت أمس
      var isoOff = dateISOInTz(state.timezone);
      if (applyLocal(isoOff,
          "غير متصل بالإنترنت — مواقيت اليوم محسوبة على جهازك من آخر موقع محفوظ" +
          (METHOD_NAMES[state.method] ? " (" + METHOD_NAMES[state.method] + ")" : "") +
          "، وستتحقق من الخدمة فور عودة الاتصال.")) {
        return Promise.resolve(true);
      }
      setStatus(state.place.type === "city"
        ? "غير متصل بالإنترنت — لحساب المواقيت على جهازك احفظ إحداثيات مدينتك مرة واحدة بالأسفل، وتُعرض آخر مواقيت محفوظة الآن."
        : "غير متصل بالإنترنت — تُعرض آخر مواقيت محفوظة، وستتحدث فور عودة الاتصال.");
      if (state.timings) render();
      return Promise.resolve(false);
    }
    state.fetching = true;
    setStatus("جارٍ تحديث المواقيت…");
    var place = state.place;
    var iso = dateISOInTz(state.timezone);
    var reqIso = iso;
    return fetchTimings(place, iso).then(function (res) {
      // لو المنطقة الزمنية الحقيقية للمكان مختلفة عن التخمين، أعد الجلب بطريقة حسابها عند الاختيار التلقائي
      var savedMethod = null;
      try { savedMethod = localStorage.getItem(METHOD_KEY); } catch (e) {}
      var auto = !savedMethod || savedMethod === "auto";
      if (auto && res.timezone && TZ_METHOD[res.timezone] && TZ_METHOD[res.timezone] !== res.method) {
        state.timezone = res.timezone;
        reqIso = dateISOInTz(res.timezone);
        return fetchTimings(place, reqIso);
      }
      return res;
    }).then(function (res) {
      state.rawTimings = res.timings;
      state.timings = applyTune(res.timings);
      state.timezone = res.timezone || state.timezone;
      state.method = res.method;
      state.dateISO = reqIso; // تاريخ الطلب نفسه لا تاريخ لحظة الرد
      state.label = placeLabel(place);
      state.fetchedAt = Date.now();
      state.lastFetchAt = Date.now();
      state.fromCache = false;
      state.localCalc = false;
      state.tomorrowFajrEpoch = null;
      saveCache(); savePlace();
      render();
      announcePlace();
      enrichPlaceName(false);
      var when = new Date(state.fetchedAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
      setStatus("محدّثة الآن (" + when + ")" +
        (state.timezone ? " — المنطقة الزمنية: " + state.timezone : "") +
        (METHOD_NAMES[state.method] ? " — طريقة الحساب: " + METHOD_NAMES[state.method] : "") +
        (asrSchool() === 1 ? " — العصر: حنفي (ظل مثليه)" : " — العصر: جمهور (ظل مثله)"));
      return true;
    }).catch(function () {
      // فشل الخدمة لا يترك مواقيت أمس: احسب اليوم محليًا إن لم تكن عندنا مواقيت اليوم
      if (state.dateISO !== reqIso && applyLocal(reqIso,
          "تعذر الوصول لخدمة المواقيت — مواقيت اليوم محسوبة على جهازك من آخر موقع محفوظ، وستتحقق فور عودة الاتصال.")) {
        return true;
      }
      if (state.timings) {
        setStatus("تعذر التحديث الآن — تُعرض آخر مواقيت محفوظة" +
          (state.dateISO ? " بتاريخ " + state.dateISO : "") + "، وستتحدث فور عودة الاتصال.");
        render();
      } else {
        setInfo("تعذر جلب المواقيت. تحقق من الاتصال أو أدخل مدينتك يدويًا.");
        setStatus("");
      }
      return false;
    }).then(function (ok) {
      state.fetching = false;
      // تغيّر المكان/الطريقة أثناء الجلب: أعد الجلب بالاختيار الجديد بدل عرض القديم
      if (pendingRefresh) { pendingRefresh = false; return refresh("pending"); }
      return ok;
    });
  }

  var tomorrowFetching = false;
  function ensureTomorrowFajr() {
    if (tomorrowFetching || !state.place) return;
    if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > Date.now()) return;
    var iso = addDaysISO(dateISOInTz(state.timezone), 1);
    if (!navigator.onLine) {
      // فجر الغد يُحسب محليًا أيضًا، فيكمل العد التنازلي والأذان دون اتصال
      var local = localTimings(iso);
      if (local) {
        state.tomorrowFajrEpoch = zonedEpoch(iso,
          shiftTime(local.timings.Fajr, tuneOffsets().Fajr), local.timezone || state.timezone);
        tickCountdown();
      }
      return;
    }
    tomorrowFetching = true;
    fetchTimings(state.place, iso).then(function (res) {
      state.tomorrowFajrEpoch = zonedEpoch(iso, shiftTime(res.timings.Fajr, tuneOffsets().Fajr), res.timezone || state.timezone);
      tickCountdown();
    }).catch(function () {}).then(function () { tomorrowFetching = false; });
  }

  function distanceKm(aLat, aLon, bLat, bLon) {
    var R = 6371, dLat = (bLat - aLat) * Math.PI / 180, dLon = (bLon - aLon) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function useCoords(lat, lon, reason, realtime, meta) {
    var prev = state.place;
    var moved = !prev || prev.type !== "coords" ||
      distanceKm(prev.lat, prev.lon, lat, lon) > 10;
    var keep = meta || ((!moved && prev && prev.type === "coords") ? prev : {});
    state.place = { type: "coords", lat: Number(lat.toFixed(4)), lon: Number(lon.toFixed(4)),
      city: keep.city || "", country: keep.country || "", countryCode: keep.countryCode || "",
      region: keep.region || "", locality: keep.locality || "", label: keep.label || "",
      timezone: keep.timezone || "" };
    if (state.place.timezone) state.timezone = state.place.timezone;
    state.label = placeLabel(state.place);
    savePlace();
    renderPlaceInfo();
    announcePlace();
    if (!state.place.city) enrichPlaceName(!!realtime);
    if (moved || reason === "manual" || !state.timings || state.fromCache) refresh(reason || "location");
    else if (state.timings) { lastRenderSig = ""; render(); }
  }

  // فحص إذن الموقع بمهلة قصيرة: بيئة لا تستجيب لا تعلّق الطلب،
  // وغياب الرد يعامل كحالة غير معروفة لا كرفض.
  function queryPermission(timeoutMs) {
    return new Promise(function (resolve) {
      if (!navigator.permissions || !navigator.permissions.query) { resolve("unknown"); return; }
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve("unknown"); } }, timeoutMs || 1500);
      try {
        navigator.permissions.query({ name: "geolocation" }).then(function (st) {
          if (!done) { done = true; clearTimeout(timer); resolve(st && st.state ? st.state : "unknown"); }
        }).catch(function () {
          if (!done) { done = true; clearTimeout(timer); resolve("unknown"); }
        });
      } catch (e) { if (!done) { done = true; clearTimeout(timer); resolve("unknown"); } }
    });
  }
  function showLocSheet(msg) {
    var box = $("homeLocBox"); if (box && !state.place) box.hidden = false;
    var m = $("homeLocMsg"); if (m && msg) m.textContent = msg;
  }
  // «ليس الآن» اختيار صريح وحده يوقف الطلب التلقائي؛ الزر اليدوي يعيده
  function locNotNow() {
    setLocState("later");
    var box = $("homeLocBox"); if (box) box.hidden = true;
    if (!state.place) renderNoPlace();
  }

  // بوابة الموقع أولًا في أول فتح: الموقع ثم التسجيل ثم الرئيسية.
  // فشل الإذن أو موقع الهاتف المقفول لا يحفظ رفضًا ولا يغلق البوابة:
  // رسالة واضحة وزر «حاول تاني» حتى يفعّل المستخدم الموقع ويؤكد.
  function gateActive() {
    return document.documentElement.classList.contains("loc-required");
  }
  function gateMsg(msg, showRetry) {
    var m = $("locGateMsg"); if (m) m.textContent = msg || "";
    var r = $("locGateRetryBtn"); if (r) r.hidden = !showRetry;
  }
  function finishGate() {
    document.documentElement.classList.remove("loc-required");
    var g = $("locGate"); if (g) g.hidden = true;
    try { window.dispatchEvent(new CustomEvent("azkar:loc-gate-done")); } catch (e) {}
  }
  // بعد نجاح التحديد: تأكيد بالمكان والمواقيت أن كله تمام، وبعدها التسجيل
  function gateConfirmWait() {
    if (!gateActive()) return;
    gateMsg("تم تحديد موقعك، جارٍ جلب اسم المكان ومواقيت الصلاة…", false);
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var label = placeLabel(state.place);
      if (state.timings && label && label !== "حسب موقعك") {
        clearInterval(timer);
        var c = $("locGateConfirm"), ct = $("locGateConfirmText");
        if (ct) ct.textContent = "✅ كله تمام: مكانك " + label +
          " — الفجر " + state.timings.Fajr + "، الظهر " + state.timings.Dhuhr +
          "، العصر " + state.timings.Asr + "، المغرب " + state.timings.Maghrib +
          "، العشاء " + state.timings.Isha + ".";
        if (c) c.hidden = false;
        gateMsg("", false);
        var allow = $("locGateAllowBtn"); if (allow) allow.hidden = true;
      } else if (tries > 40) { // نحو 20 ثانية: لا تعليق للأبد
        clearInterval(timer);
        if (state.place) {
          var c2 = $("locGateConfirm"), ct2 = $("locGateConfirmText");
          if (ct2) ct2.textContent = "✅ تم حفظ مكانك" +
            (label && label !== "حسب موقعك" ? " (" + label + ")" : "") +
            "، والمواقيت هتظهر على الرئيسية وتتحدث مع الاتصال.";
          if (c2) c2.hidden = false;
          gateMsg("", false);
          var allow2 = $("locGateAllowBtn"); if (allow2) allow2.hidden = true;
        } else {
          gateMsg("تعذر إتمام تحديد الموقع. فعّل الموقع من إعدادات تلفونك الأول، وبعدين دوس «حاول تاني».", true);
        }
      }
    }, 500);
  }


  // رفض/حظر إذن الموقع: الإحداثيات لا تصل أصلًا لأي خادم، والضغط المتكرر
  // على «تحديد موقعي» لا يعيد نافذة الإذن ما دام الحظر قائمًا في المتصفح.
  function inAppBrowser() {
    var ua = navigator.userAgent || "";
    return /FBAN|FBAV|FB_IAB|Instagram|Messenger|WhatsApp|Telegram|Snapchat|Line\/|Twitter|TikTok|musical_ly|; wv\)/i.test(ua);
  }
  function deniedHelpHTML() {
    var steps = [];
    if (inAppBrowser()) steps.push("افتح الرابط في Chrome أو Safari بدل المتصفح داخل التطبيق: انسخ الرابط بزر «نسخ رابط البرنامج» بالأسفل والصقه هناك، فالمتصفح داخل التطبيقات بيحظر الموقع غالبًا.");
    steps.push("من إعدادات الموقع في متصفحك اسمح بالموقع لهذا الرابط نفسه (أيقونة القفل أو إعدادات الموقع ← الموقع ← سماح).");
    steps.push("فعّل موقع الهاتف نفسه (GPS) من إعدادات تلفونك.");
    steps.push("ارجع هنا ودوس «فعّلت الإذن — حاول تاني» فيعيد البرنامج الكشف فورًا.");
    return "<b>المتصفح حظر إذن الموقع، والضغط المتكرر على «تحديد موقعي» لن يفتحه.</b>" +
      "<ol>" + steps.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>" +
      "<p>أو الحل الفوري من غير إذن: ابحث عن مدينتك بالأسفل واخترها، فتظهر مواقيتك على طول.</p>" +
      (inAppBrowser() ? '<button type="button" class="copy-app-link">نسخ رابط البرنامج</button>' : "");
  }
  function showDeniedHelp() {
    ["locGateHelp", "prayerLocHelp", "homeLocHelp"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.innerHTML = deniedHelpHTML();
      el.hidden = false;
      var copyBtn = el.querySelector(".copy-app-link");
      if (copyBtn) copyBtn.addEventListener("click", function () {
        var done = function () { copyBtn.textContent = "اتنسخ الرابط ✅ الصقه في Chrome أو Safari"; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(location.href).then(done).catch(function () {
            copyBtn.textContent = location.href;
          });
        } else copyBtn.textContent = location.href;
      });
    });
    var retry = $("locRetryBtn"); if (retry) retry.hidden = false;
  }
  function hideDeniedHelp() {
    ["locGateHelp", "prayerLocHelp", "homeLocHelp"].forEach(function (id) {
      var el = $(id); if (el) { el.hidden = true; el.innerHTML = ""; }
    });
    var retry = $("locRetryBtn"); if (retry) retry.hidden = true;
  }

  // بحث مدينة يدوي بلا إذن موقع: Photon أولًا وNominatim بديلًا،
  // والاختيار يحفظ الإحداثيات والبلد فيتظبط كل شيء على المدينة المختارة.
  function searchCities(query) {
    function fromPhoton(j) {
      var feats = (j && j.features) || [];
      return feats.map(function (f) {
        var p = f.properties || {}, c = (f.geometry && f.geometry.coordinates) || [];
        return { lat: Number(c[1]), lon: Number(c[0]),
          city: p.city || p.name || "", locality: p.district || "",
          region: p.state || "", country: p.country || "",
          countryCode: String(p.countrycode || "").toUpperCase() };
      }).filter(function (r) { return r.city && isFinite(r.lat) && isFinite(r.lon); });
    }
    function fromNominatim(j) {
      return (Array.isArray(j) ? j : []).map(function (r) {
        var a = r.address || {};
        return { lat: Number(r.lat), lon: Number(r.lon),
          city: a.city || a.town || a.village || a.municipality || a.county || String(r.display_name || "").split(",")[0],
          locality: a.suburb || a.neighbourhood || "", region: a.state || "",
          country: a.country || "", countryCode: String(a.country_code || "").toUpperCase() };
      }).filter(function (r) { return r.city && isFinite(r.lat) && isFinite(r.lon); });
    }
    function dedupe(rows) {
      var seen = {}, out = [];
      rows.forEach(function (r) {
        var k = r.city + "|" + r.region + "|" + r.country;
        if (!seen[k]) { seen[k] = 1; out.push(r); }
      });
      return out.slice(0, 6);
    }
    return fetchJSON("https://photon.komoot.io/api/?limit=6&q=" + encodeURIComponent(query))
      .then(fromPhoton)
      .then(function (rows) { if (!rows.length) throw new Error("empty"); return dedupe(rows); })
      .catch(function () {
        return fetchJSON("https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6" +
          "&accept-language=ar&q=" + encodeURIComponent(query)).then(fromNominatim).then(dedupe);
      });
  }
  function chooseCityResult(r) {
    setLocState("manual"); // اختيار المدينة صريح: لا طلب موقع بعدها
    hideDeniedHelp();
    var label = [r.city, r.region, r.country].filter(function (x, i, a) {
      return x && a.indexOf(x) === i;
    }).join("، ");
    useCoords(r.lat, r.lon, "manual", false, {
      city: r.city, locality: r.locality || "", region: r.region || "",
      country: r.country || "", countryCode: r.countryCode || "", label: label
    });
    var locBox = $("homeLocBox"); if (locBox) locBox.hidden = true;
    gateConfirmWait();
  }
  // واجهة بحث موحدة للبوابة والرئيسية وصفحة المواقيت
  function wireCitySearch(cityId, countryId, btnId, resultsId) {
    var cityEl = $(cityId), countryEl = $(countryId), btn = $(btnId), box = $(resultsId);
    if (!cityEl || !btn || !box) return;
    function note(text) {
      box.textContent = "";
      var p = document.createElement("p");
      p.className = "muted small"; p.textContent = text;
      box.appendChild(p);
    }
    function fallbackButton(city, country) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "city-result";
      b.textContent = "استخدم «" + city + (country ? "، " + country : "") + "» كما كتبتها";
      b.addEventListener("click", function () {
        if ($("cityInput")) $("cityInput").value = city;
        if ($("countryInput")) $("countryInput").value = country;
        loadByCity(false);
      });
      box.appendChild(b);
    }
    function run() {
      var city = cityEl.value.trim();
      var country = countryEl ? countryEl.value.trim() : "";
      if (!city) { note("اكتب اسم مدينتك الأول، مثال: القاهرة."); cityEl.focus(); return; }
      if (!navigator.onLine) {
        note("غير متصل بالإنترنت فتعذر البحث عن المدينة. اكتب المدينة والدولة ودوس الزر بالأسفل فيحفظهما البرنامج ويجلب المواقيت عند عودة الاتصال.");
        fallbackButton(city, country);
        return;
      }
      note("جارٍ البحث عن «" + city + "»…");
      btn.disabled = true;
      searchCities(country ? city + "، " + country : city).then(function (rows) {
        btn.disabled = false;
        if (!rows.length) {
          note("ما لقيناش نتائج ل«" + city + "». جرّب اسمًا آخر أو أضف الدولة، أو استخدمها كما كتبتها بالأسفل.");
          fallbackButton(city, country);
          return;
        }
        box.textContent = "";
        rows.forEach(function (r) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "city-result"; b.setAttribute("role", "option");
          var main = document.createElement("span");
          main.textContent = "📍 " + r.city + (r.country ? "، " + r.country : "");
          b.appendChild(main);
          if (r.region && r.region !== r.city) {
            var sub = document.createElement("small");
            sub.textContent = r.region;
            b.appendChild(sub);
          }
          b.addEventListener("click", function () { chooseCityResult(r); });
          box.appendChild(b);
        });
      }).catch(function () {
        btn.disabled = false;
        note("تعذر البحث عن المدينة دلوقتي (خدمة البحث أو الاتصال). اكتب المدينة والدولة ودوس الزر بالأسفل فيحفظهما البرنامج ويجلب المواقيت عند عودة الاتصال.");
        fallbackButton(city, country);
      });
    }
    btn.addEventListener("click", run);
    cityEl.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(); } });
    if (countryEl) countryEl.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(); } });
  }

  // طلب إذن الموقع بضغطة المستخدم على «السماح» أو زر الرئيسية.
  // لا تُحفظ أي حالة سؤال/رفض هنا: الحظر دون طلب ظاهر ليس رفضًا نهائيًا،
  // فتبقى الشاشة ظاهرة ليختار المستخدم بنفسه (سماح/مدينة/ليس الآن).
  function loadByLocation(manual) {
    if (!navigator.geolocation) {
      if (gateActive()) gateMsg("المتصفح لا يدعم تحديد الموقع. أدخل مدينتك يدويًا بالأسفل، أو اختر «ليس الآن».", false);
      if (!state.place) { renderNoPlace(); showLocSheet("المتصفح لا يدعم تحديد الموقع، أدخل مدينتك يدويًا أو اختر «ليس الآن»."); }
      setInfo("المتصفح لا يدعم تحديد الموقع، أدخل مدينتك أو إحداثياتك يدويًا بالأسفل.");
      return;
    }
    showLocSheet("جارٍ طلب إذن الموقع من جهازك…");
    if (gateActive()) gateMsg("جارٍ طلب إذن الموقع من جهازك… لو ظهر طلب من تلفونك دوس سماح.", false);
    setStatus("جارٍ تحديد موقعك وجلب مواقيت مكانك… الموقع لمواقيت الصلاة والقبلة فقط ويُحفظ على جهازك.");
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        setLocState("granted");
        hideDeniedHelp();
        var box = $("homeLocBox"); if (box) box.hidden = true;
        useCoords(pos.coords.latitude, pos.coords.longitude, manual ? "manual" : "auto", true);
        gateConfirmWait();
        watchLocation(); // الإذن ممنوح الآن: تحديث هادئ عند تحرك معتبر فقط
      },
      function (err) {
        // لا حفظ لرفض: قد تكون بيئة العرض حظرت الإذن دون طلب ظاهر أصلًا
        if (state.place) {
          if (err && err.code === 1) {
            showDeniedHelp();
            setInfo("المتصفح حظر إذن الموقع، فبقي مكانك المحفوظ كما هو. اتبع خطوات التفعيل بالأسفل ثم دوس «فعّلت الإذن — حاول تاني»، أو ابحث عن مدينتك واخترها.");
          }
          refresh("fallback");
        }
        else {
          renderNoPlace();
          var msg = err && err.code === 1
            ? "المتصفح حظر إذن الموقع، فإحداثياتك لم تصل أصلًا والضغط المتكرر لن يفتحه. اتبع خطوات التفعيل بالأسفل ثم دوس «فعّلت الإذن — حاول تاني»، أو ابحث عن مدينتك واخترها فتظهر مواقيتك فورًا."
            : "تعذر الحصول على إحداثيات موقعك. غالبًا موقع الهاتف نفسه غير مفعل: فعّل الموقع (GPS) من إعدادات تلفونك الأول، وبعدين دوس «حاول تاني». أو ابحث عن مدينتك واخترها، أو اختر «ليس الآن».";
          showLocSheet(msg);
          setInfo(msg);
          if (err && err.code === 1) showDeniedHelp();
          if (gateActive()) gateMsg(msg, true);
        }
      },
      { timeout: 15000, maximumAge: 0, enableHighAccuracy: true } // كشف طازج دائمًا: موقع هاتف مقفول لا يمر بإحداثيات قديمة
    );
  }

  // مسح المكان المحفوظ: تعود حالة «بلا مكان» بلا مواقيت، وبلا طلب تلقائي جديد
  function clearPlace() {
    state.place = null; state.timezone = null; state.method = null;
    try { localStorage.removeItem(LOC_STATE_KEY); } catch (e) {} // تعود شاشة الاختيار صراحة
    try {
      localStorage.removeItem(PLACE_KEY);
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem("azkar_city");
    } catch (e) {}
    ["cityInput", "countryInput", "latInput", "lonInput"].forEach(function (id) {
      var el = $(id); if (el) el.value = "";
    });
    hideDeniedHelp();
    ["cityResults", "homeCityResults", "locGateCityResults"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "";
    });
    renderNoPlace();
    showLocSheet("");
    announcePlace();
  }

  // إحداثيات يدوية محفوظة: بها تُحسب المواقيت والقبلة على الجهاز دون اتصال
  function loadByCoords() {
    var lat = Number($("latInput").value), lon = Number($("lonInput").value);
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 ||
        $("latInput").value.trim() === "" || $("lonInput").value.trim() === "") {
      setInfo("اكتب خط عرض بين ‎-90 و90 وخط طول بين ‎-180 و180.");
      return;
    }
    setLocState("manual");
    useCoords(lat, lon, "manual");
    if (!navigator.onLine) refresh("coords");
  }

  function loadByCity(fromHome) {
    var cityEl = fromHome && $("homeCityInput") ? $("homeCityInput") : $("cityInput");
    var countryEl = fromHome && $("homeCountryInput") ? $("homeCountryInput") : $("countryInput");
    var city = cityEl.value.trim();
    var country = countryEl.value.trim();
    if (!city) { setInfo("اكتب اسم المدينة أولًا."); showLocSheet("اكتب اسم المدينة أولًا، أو اسمح بتحديد موقعك، أو اختر «ليس الآن»."); return; }
    setLocState("manual"); // إدخال المدينة اختيار صريح يوقف شاشة الطلب
    var locBox = $("homeLocBox"); if (locBox) locBox.hidden = true;
    state.place = { type: "city", city: city, country: country, countryCode: "",
      label: country ? city + "، " + country : city };
    state.label = state.place.label;
    savePlace();
    renderPlaceInfo();
    announcePlace();
    try { localStorage.setItem("azkar_city", JSON.stringify({ city: city, country: country })); } catch (e) {}
    refresh("city");
    gateConfirmWait();
  }

  var watching = false;
  function startWatch() {
    if (watching || !navigator.geolocation || !navigator.geolocation.watchPosition) return;
    watching = true;
    navigator.geolocation.watchPosition(
      function (pos) {
        // تحديث هادئ فقط عند تحرّك معتبر (أكثر من ~10 كم): اسم ومواقيت المكان الجديد
        if (state.place && state.place.type === "coords") {
          if (distanceKm(state.place.lat, state.place.lon, pos.coords.latitude, pos.coords.longitude) > 10) {
            useCoords(pos.coords.latitude, pos.coords.longitude, "moved", true);
          }
        }
      },
      function () {},
      { timeout: 20000, maximumAge: 900000 }
    );
  }
  // لا مراقبة إلا والإذن ممنوح أصلًا، حتى لا تظهر نافذة طلب جديدة في فتحات لاحقة
  function watchLocation() {
    if (watching) return;
    queryPermission(1500).then(function (perm) {
      if (perm === "granted" || (perm === "unknown" && locState() === "granted")) startWatch();
    });
  }

  function init() {
    loadSaved();
    // ملء حقول المدينة المحفوظة وطريقة الحساب
    try {
      if (state.place && state.place.type === "city") {
        $("cityInput").value = state.place.city || "";
        $("countryInput").value = state.place.country || "";
      }
      if (state.place && state.place.type === "coords" && $("latInput")) {
        $("latInput").value = state.place.lat;
        $("lonInput").value = state.place.lon;
      }
      var sel = $("methodSelect");
      if (sel) sel.value = localStorage.getItem(METHOD_KEY) || "auto";
    } catch (e) {}

    // عرض المحفوظ فورًا ثم التحديث من الشبكة
    if (state.timings) {
      render();
      setStatus(navigator.onLine ? "جارٍ تحديث المواقيت…" :
        "غير متصل بالإنترنت — تُعرض آخر مواقيت محفوظة، وستتحدث فور عودة الاتصال.");
    }

    $("locBtn").addEventListener("click", function () { loadByLocation(true); });
    var homeLocBtn = $("homeLocBtn");
    if (homeLocBtn) homeLocBtn.addEventListener("click", function () { loadByLocation(true); });
    var homeUpdateBtn = $("homeLocUpdateBtn");
    if (homeUpdateBtn) homeUpdateBtn.addEventListener("click", function () { loadByLocation(true); });
    var laterBtn = $("homeLocLaterBtn");
    if (laterBtn) laterBtn.addEventListener("click", locNotNow);
    // أزرار بوابة الموقع أولًا
    if (gateActive()) { var gate = $("locGate"); if (gate) gate.hidden = false; }
    var gateAllow = $("locGateAllowBtn");
    if (gateAllow) gateAllow.addEventListener("click", function () { loadByLocation(true); });
    var gateRetry = $("locGateRetryBtn");
    if (gateRetry) gateRetry.addEventListener("click", function () { loadByLocation(true); });
    var gateLater = $("locGateLaterBtn");
    if (gateLater) gateLater.addEventListener("click", function () { locNotNow(); finishGate(); });
    var gateContinue = $("locGateContinueBtn");
    if (gateContinue) gateContinue.addEventListener("click", finishGate);
    wireCitySearch("locGateCity", "locGateCountry", "locGateCityBtn", "locGateCityResults");
    wireCitySearch("homeCityInput", "homeCountryInput", "homeCityBtn", "homeCityResults");
    wireCitySearch("cityInput", "countryInput", "cityBtn", "cityResults");
    var locRetryBtn = $("locRetryBtn");
    if (locRetryBtn) locRetryBtn.addEventListener("click", function () { loadByLocation(true); });
    var clearBtn = $("clearPlaceBtn");
    if (clearBtn) clearBtn.addEventListener("click", clearPlace);
    if ($("coordsBtn")) $("coordsBtn").addEventListener("click", loadByCoords);
    var refreshBtn = $("refreshBtn");
    if (refreshBtn) refreshBtn.addEventListener("click", function () {
      if (state.place) refresh("manual");
      else loadByLocation(true);
    });
    var schoolSel = $("asrSchoolSelect");
    if (schoolSel) {
      schoolSel.value = String(asrSchool());
      schoolSel.addEventListener("change", function () {
        try { localStorage.setItem(SCHOOL_KEY, schoolSel.value === "1" ? "1" : "0"); } catch (e) {}
        refresh("school"); // مذهب العصر يغيّر وقت العصر نفسه فيُعاد الجلب
      });
    }
    var tune = tuneOffsets();
    ORDER.forEach(function (k) {
      var input = $("tune" + k);
      if (!input) return;
      input.value = tune[k] || 0;
      input.addEventListener("change", function () {
        var all = tuneOffsets();
        var v = Math.round(Number(input.value));
        all[k] = isFinite(v) ? Math.max(-60, Math.min(60, v)) : 0;
        input.value = all[k];
        try { localStorage.setItem(TUNE_KEY, JSON.stringify(all)); } catch (e) {}
        // التعديل محلي فوري على الخام والكاش، بلا انتظار شبكة
        if (state.rawTimings) { state.timings = applyTune(state.rawTimings); lastRenderSig = ""; render(); }
        state.tomorrowFajrEpoch = null;
      });
    });
    var sel2 = $("methodSelect");
    if (sel2) sel2.addEventListener("change", function () {
      try { localStorage.setItem(METHOD_KEY, sel2.value); } catch (e) {}
      refresh("method");
    });

    // تحديث فوري عند عودة الإنترنت
    window.addEventListener("online", function () { refresh("online"); });
    window.addEventListener("offline", function () { refresh("offline"); });
    // تحديث عند رجوع الصفحة للواجهة إن مر وقت أو تغيّر اليوم
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && state.place &&
          (dateISOInTz(state.timezone) !== state.dateISO || Date.now() - state.lastFetchAt > 3600000)) {
        refresh("visible");
      }
    });

    // عدّاد حي كل ثانية + فحص تغيّر اليوم وإعادة تمييز الصلاة القادمة كل دقيقة
    setInterval(tickCountdown, 1000);
    setInterval(function () {
      if (state.timings) render();
      if (state.place && state.dateISO && dateISOInTz(state.timezone) !== state.dateISO) refresh("newday");
    }, 60000);

    // البدء: مكان محفوظ فورًا، وإذن ممنوح أصلًا يحدد تلقائيًا بلا شاشة،
    // وإلا شاشة شرح تبقى حتى اختيار صريح (سماح/مدينة/ليس الآن)؛
    // وحالات asked/denied القديمة لا تعني اختيارًا فتظهر الشاشة من جديد.
    renderPlaceInfo();
    if (state.place) {
      var locBox = $("homeLocBox"); if (locBox) locBox.hidden = true;
      refresh("init");
      enrichPlaceName(false);
      watchLocation();
    } else if (locState() === "later") {
      renderNoPlace(); // اختيار صريح سابق: لا طلب تلقائي، والزر اليدوي ظاهر
    } else {
      renderNoPlace();
      showLocSheet("");
      queryPermission(1500).then(function (perm) {
        if (state.place) return;
        if (perm === "granted") loadByLocation(false); // ممنوح أصلًا: تلقائي بلا شاشة
        else showLocSheet(""); // prompt/denied/غير معروف: الشاشة تبقى لاختيار المستخدم
      });
    }
  }

  // واجهة للأذان/القبلة: صلوات اليوم الخمس بمواعيد epoch، والمكان الحالي
  function schedule() {
    return prayerEpochs().filter(function (r) { return r.key !== "Sunrise"; })
      .map(function (r) { return { key: r.key, name: NAMES[r.key], epoch: r.epoch, time: r.time, dateISO: state.dateISO }; });
  }
  function place() {
    return state.place && state.place.type === "coords" ?
      { lat: state.place.lat, lon: state.place.lon } : null;
  }
  window.PrayerSchedule = schedule;
  window.PrayerPlace = place;
  window.PrayerTimezone = function () { return state.place ? state.timezone : null; };

  return { init: init, loadByLocation: loadByLocation, loadByCity: loadByCity, refresh: refresh,
           schedule: schedule, place: place, clearPlace: clearPlace,
           _test: { asrSchool: asrSchool, tuneOffsets: tuneOffsets, shiftTime: shiftTime, applyTune: applyTune,
                    localTimings: localTimings, applyLocal: applyLocal, reverseGeocode: reverseGeocode,
                    placeLabel: placeLabel, renderNoPlace: renderNoPlace, useCoords: useCoords,
                    queryPermission: queryPermission, locNotNow: locNotNow, locState: locState, gateActive: gateActive, finishGate: finishGate,
                    searchCities: searchCities, chooseCityResult: chooseCityResult, inAppBrowser: inAppBrowser,
                    showDeniedHelp: showDeniedHelp, loadByLocation: loadByLocation,
                    state: function () { return state; } } };
})();
