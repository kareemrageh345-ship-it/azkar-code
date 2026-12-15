// مواقيت شهر كامل: جدول شهري من Aladhan بنفس مكانك وطريقة حسابك في البرنامج،
// مع طباعة وتصدير CSV وملف تقويم ICS يفتح في تقويم الهاتف (مثل ربط Sajda بالتقويم).
// بصدق: المواقيت حسابية من Aladhan، فتحقق من مسجدك المحلي خصوصًا عند السفر.
(function (root) {
  "use strict";

  var NAMES = { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر",
                Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
  var ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  var CACHE_PREFIX = "azkar_monthly_prayer_v1_";
  var TZ_METHOD = { "Asia/Dubai": 16, "Africa/Cairo": 5, "Asia/Riyadh": 4,
    "Asia/Qatar": 10, "Asia/Kuwait": 9, "Asia/Bahrain": 8, "Asia/Muscat": 8 };
  var WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  function pad(n) { return String(n).padStart(2, "0"); }
  function cleanTime(t) {
    var m = String(t || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
    return pad(Number(m[1])) + ":" + m[2];
  }
  function daysInMonth(year, month) { return new Date(Date.UTC(year, month, 0)).getUTCDate(); }

  // تحويل رد Aladhan إلى صفوف نظيفة؛ أي يوم ناقص يرفض الشهر كله بدل جدول مبتور
  function parseCalendar(data, year, month) {
    if (!Array.isArray(data) || data.length !== daysInMonth(year, month)) return null;
    var rows = [];
    for (var i = 0; i < data.length; i++) {
      var day = data[i] || {};
      var g = day.date && day.date.gregorian;
      var m = g && String(g.date || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (!m || Number(m[1]) !== i + 1 || Number(m[2]) !== month || Number(m[3]) !== year) return null;
      var timings = {};
      for (var j = 0; j < ORDER.length; j++) {
        timings[ORDER[j]] = cleanTime(day.timings && day.timings[ORDER[j]]);
        if (!timings[ORDER[j]]) return null;
      }
      var h = day.date && day.date.hijri;
      rows.push({
        iso: year + "-" + pad(month) + "-" + pad(i + 1),
        weekday: new Date(Date.UTC(year, month - 1, i + 1)).getUTCDay(),
        hijri: h ? (h.day + " " + ((h.month && h.month.ar) || "") + " " + h.year + " هـ").trim() : "",
        timings: timings,
        timezone: (day.meta && day.meta.timezone) || null
      });
    }
    return rows;
  }

  // وقت حائطي في منطقة زمنية -> epoch (نفس أسلوب prayer-times.js)
  function zonedEpoch(iso, hhmm, tz) {
    var dp = iso.split("-").map(Number), tp = hhmm.split(":").map(Number);
    if (!tz) return new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1]).getTime();
    var guess = Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1]);
    try {
      for (var i = 0; i < 2; i++) {
        var parts = new Intl.DateTimeFormat("en-US", {
          timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit",
          day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
        }).formatToParts(new Date(guess));
        var map = {};
        parts.forEach(function (p) { map[p.type] = Number(p.value); });
        var asUTC = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute, map.second);
        var diff = Date.UTC(dp[0], dp[1] - 1, dp[2], tp[0], tp[1]) - asUTC;
        if (!diff) break;
        guess += diff;
      }
    } catch (e) { return new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1]).getTime(); }
    return guess;
  }
  function icsStamp(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z";
  }
  function icsEscape(text) {
    return String(text).replace(/\\/g, "\\\\").replace(/;/g, "\\;")
      .replace(/,/g, "\\,").replace(/\n/g, "\\n");
  }
  // ملف تقويم: حدث لكل صلاة (15 دقيقة) وتنبيه قبلها بعشر دقائق، بالتوقيت العالمي
  function buildIcs(rows, placeLabel, includeSunrise, nowMs) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rafiq Al-Mumin//Monthly Prayer//AR",
                 "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    var stamp = icsStamp(nowMs || Date.now());
    rows.forEach(function (row) {
      ORDER.forEach(function (key) {
        if (key === "Sunrise" && !includeSunrise) return;
        var start = zonedEpoch(row.iso, row.timings[key], row.timezone);
        lines.push("BEGIN:VEVENT");
        lines.push("UID:azkar-" + row.iso + "-" + key + "@azkar-app");
        lines.push("DTSTAMP:" + stamp);
        lines.push("DTSTART:" + icsStamp(start));
        lines.push("DTEND:" + icsStamp(start + 15 * 60000));
        lines.push("SUMMARY:" + icsEscape("صلاة " + NAMES[key] +
          (placeLabel ? " — " + placeLabel : "")));
        lines.push("DESCRIPTION:" + icsEscape("مواقيت حسابية من Aladhan؛ تحقق من مسجدك المحلي."));
        lines.push("BEGIN:VALARM");
        lines.push("TRIGGER:-PT10M");
        lines.push("ACTION:DISPLAY");
        lines.push("DESCRIPTION:" + icsEscape("بقيت 10 دقائق على صلاة " + NAMES[key]));
        lines.push("END:VALARM");
        lines.push("END:VEVENT");
      });
    });
    lines.push("END:VCALENDAR");
    // طيّ الأسطر الطويلة عند 75 بايت (RFC 5545) حتى تقبلها كل التقويمات
    return lines.map(function (line) {
      var out = "", bytes = 0;
      for (var i = 0; i < line.length; i++) {
        var b = line.charCodeAt(i) < 128 ? 1 : 2;
        if (bytes + b > 73) { out += "\r\n "; bytes = 1; }
        out += line[i]; bytes += b;
      }
      return out;
    }).join("\r\n") + "\r\n";
  }
  function buildCsv(rows) {
    var head = ["التاريخ", "اليوم", "الهجري"].concat(ORDER.map(function (k) { return NAMES[k]; }));
    var lines = [head.join(",")];
    rows.forEach(function (row) {
      var cells = [row.iso, WEEKDAYS[row.weekday], row.hijri]
        .concat(ORDER.map(function (k) { return row.timings[k]; }));
      lines.push(cells.map(function (c) {
        return '"' + String(c).replace(/"/g, '""') + '"';
      }).join(","));
    });
    return "\uFEFF" + lines.join("\r\n") + "\r\n"; // BOM حتى يقرأ Excel العربية صح
  }

  function savedPlaceAndMethod() {
    var place = null, method = null;
    try { place = JSON.parse(root.localStorage.getItem("azkar_prayer_place") || "null"); } catch (e) {}
    if (!place) {
      try {
        var city = JSON.parse(root.localStorage.getItem("azkar_city") || "null");
        if (city && city.city) place = { type: "city", city: city.city, country: city.country || "" };
      } catch (e) {}
    }
    try {
      var saved = root.localStorage.getItem("azkar_prayer_method");
      if (saved && saved !== "auto") method = Number(saved);
    } catch (e) {}
    if (!method && place && place.countryCode) {
      method = { AE: 16, EG: 5, SA: 4, QA: 10, KW: 9, BH: 8, OM: 8, PK: 1, BD: 1,
        SG: 11, MY: 17, TR: 13, RU: 14, US: 2, CA: 2, ID: 20, MA: 21, TN: 18, DZ: 19, JO: 23, FR: 12, PT: 22 }[place.countryCode];
    }
    if (!method) {
      try {
        var cache = JSON.parse(root.localStorage.getItem("azkar_prayer_cache_v2") || "null");
        if (cache && cache.method) method = Number(cache.method);
        if (!method && cache && cache.timezone) method = TZ_METHOD[cache.timezone];
      } catch (e) {}
    }
    if (!method) {
      try { method = TZ_METHOD[Intl.DateTimeFormat().resolvedOptions().timeZone]; } catch (e) {}
    }
    return { place: place, method: method || 3 };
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
  // مذهب العصر وتعديلات الدقائق من إعدادات المواقيت نفسها، حتى لا يختلف الجدول عن الرئيسية.
  function asrSchool() {
    try { return root.localStorage.getItem("azkar_asr_school") === "1" ? 1 : 0; } catch (e) { return 0; }
  }
  function tunedRows(list) {
    if (!list || !root.Prayer || !root.Prayer._test) return list;
    return list.map(function (r) {
      var copy = Object.assign({}, r);
      copy.timings = root.Prayer._test.applyTune(r.timings);
      return copy;
    });
  }
  function calendarUrl(place, method, year, month) {
    if (place.type === "coords") {
      return "https://api.aladhan.com/v1/calendar/" + year + "/" + month +
        "?latitude=" + encodeURIComponent(place.lat) +
        "&longitude=" + encodeURIComponent(place.lon) + "&method=" + method + "&school=" + asrSchool();
    }
    return "https://api.aladhan.com/v1/calendarByCity/" + year + "/" + month +
      "?city=" + encodeURIComponent(place.city) +
      "&country=" + encodeURIComponent(place.country || "") + "&method=" + method + "&school=" + asrSchool();
  }
  // جدول شهر محسوب على الجهاز من الإحداثيات المحفوظة، بنفس الطريقة والمذهب.
  // التاريخ الهجري من تقويم الجهاز (أم القرى) وقد يختلف يومًا عن رؤية بلدك.
  var HIJRI_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى",
    "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  function hijriLabel(iso) {
    try {
      var p = iso.split("-").map(Number);
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
      }).formatToParts(new Date(Date.UTC(p[0], p[1] - 1, p[2], 12)));
      var m = {};
      parts.forEach(function (x) { m[x.type] = x.value; });
      return Number(m.day) + " " + (HIJRI_MONTHS[Number(m.month) - 1] || "") + " " + m.year + " هـ";
    } catch (e) { return ""; }
  }
  function localRows(place, method, year, month) {
    if (!place || place.type !== "coords" || !root.PrayerCalc) return null;
    var tz = null;
    try {
      var cache = JSON.parse(root.localStorage.getItem("azkar_prayer_cache_v2") || "null");
      if (cache && cache.timezone) tz = cache.timezone;
    } catch (e) {}
    if (!tz) try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    var rows = [];
    for (var d = 1; d <= daysInMonth(year, month); d++) {
      var iso = year + "-" + pad(month) + "-" + pad(d);
      var timings = root.PrayerCalc.compute({
        lat: place.lat, lon: place.lon, dateISO: iso,
        timezone: tz, method: method, school: asrSchool()
      });
      if (!timings) return null;
      rows.push({
        iso: iso,
        weekday: new Date(Date.UTC(year, month - 1, d)).getUTCDay(),
        hijri: hijriLabel(iso), timings: timings, timezone: tz
      });
    }
    return rows;
  }
  function cacheKey(place, method, year, month) {
    var id = place.type === "coords"
      ? Number(place.lat).toFixed(2) + "," + Number(place.lon).toFixed(2)
      : (place.city + "," + (place.country || "")).toLowerCase();
    return CACHE_PREFIX + year + "-" + pad(month) + "_" + method + "s" + asrSchool() + "_" + id;
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "monthlyPrayerBox");
    if (!host || built) return;
    built = true;
    var now = new Date();
    var rows = null, label = "", rowsMonth = "", loadSeq = 0;

    host.appendChild(el("h2", null, "📆 مواقيت شهر كامل"));
    var note = el("p", "muted small",
      "جدول الشهر بمكانك وطريقة حسابك الحالية في البرنامج، من Aladhan. " +
      "صدّره ملف تقويم ICS ليظهر في تقويم هاتفك مع تنبيه قبل كل صلاة بعشر دقائق، أو CSV أو اطبعه.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);

    var row = el("div", "plus-row");
    var monthInput = el("input");
    monthInput.type = "month";
    monthInput.value = now.getFullYear() + "-" + pad(now.getMonth() + 1);
    monthInput.setAttribute("aria-label", "الشهر المطلوب");
    var loadBtn = el("button", null, "عرض الشهر");
    loadBtn.type = "button";
    row.appendChild(monthInput); row.appendChild(loadBtn);
    host.appendChild(row);

    var status = el("p", "muted small plus-status");
    status.setAttribute("role", "status");
    host.appendChild(status);
    var wrap = el("div", "monthly-wrap");
    host.appendChild(wrap);

    var actions = el("div", "plus-row");
    var icsBtn = el("button", null, "📅 تصدير تقويم ICS");
    var csvBtn = el("button", null, "تصدير CSV");
    var printBtn = el("button", null, "🖨️ طباعة الجدول");
    [icsBtn, csvBtn, printBtn].forEach(function (b) { b.type = "button"; b.disabled = true; });
    actions.appendChild(icsBtn); actions.appendChild(csvBtn); actions.appendChild(printBtn);
    host.appendChild(actions);
    var sunriseRow = el("label", "plus-row");
    var sunriseCheck = el("input");
    sunriseCheck.type = "checkbox"; sunriseCheck.style.width = "auto";
    sunriseRow.appendChild(sunriseCheck);
    sunriseRow.appendChild(el("span", null, "إضافة الشروق إلى ملف التقويم"));
    host.appendChild(sunriseRow);

    function renderTable() {
      wrap.textContent = "";
      if (!rows) return;
      var table = el("table", "monthly-table");
      var thead = el("thead"), hrow = el("tr");
      ["التاريخ", "الهجري"].concat(ORDER.map(function (k) { return NAMES[k]; }))
        .forEach(function (h) { hrow.appendChild(el("th", null, h)); });
      thead.appendChild(hrow);
      table.appendChild(thead);
      var tbody = el("tbody");
      var todayIso = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
      tunedRows(rows).forEach(function (r) {
        var tr = el("tr");
        if (r.iso === todayIso) tr.className = "today-row";
        if (r.weekday === 5) tr.classList.add("friday-row");
        tr.appendChild(el("td", null, WEEKDAYS[r.weekday] + " " + r.iso.slice(8) + "/" + r.iso.slice(5, 7)));
        tr.appendChild(el("td", null, r.hijri));
        ORDER.forEach(function (k) { tr.appendChild(el("td", null, r.timings[k])); });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      [icsBtn, csvBtn, printBtn].forEach(function (b) { b.disabled = false; });
    }

    function load() {
      var seq = ++loadSeq;
      var m = /^(\d{4})-(\d{2})$/.exec(monthInput.value || "");
      if (!m) { status.textContent = "اختر شهرًا أولًا."; return; }
      var year = Number(m[1]), month = Number(m[2]);
      var pm = savedPlaceAndMethod();
      if (!pm.place) {
        rows = null; renderTable();
        [icsBtn, csvBtn, printBtn].forEach(function (b) { b.disabled = true; });
        status.textContent = "حدّد موقعك أو مدينتك أولًا من «المزيد ← مواقيت الصلاة»، ثم ارجع هنا.";
        return;
      }
      label = placeLabel(pm.place);
      var key = cacheKey(pm.place, pm.method, year, month);
      try {
        var cached = JSON.parse(root.localStorage.getItem(key) || "null");
        if (cached && Array.isArray(cached.rows) && cached.rows.length === daysInMonth(year, month) &&
            cached.rows.every(function (r, i) {
              return r && r.iso === year + "-" + pad(month) + "-" + pad(i + 1) &&
                r.timings && ORDER.every(function (k) { return cleanTime(r.timings[k]); });
            })) {
          rows = cached.rows; rowsMonth = monthInput.value;
          renderTable();
          status.textContent = "جدول " + month + "/" + year + " — " + label +
            " (نسخة محفوظة على جهازك). اضغط «عرض الشهر» للتحديث من الشبكة.";
          if (!navigator.onLine) return;
        }
      } catch (e) {}
      if (!navigator.onLine) {
        var local = localRows(pm.place, pm.method, year, month);
        if (local) {
          rows = local; rowsMonth = monthInput.value;
          renderTable();
          status.textContent = "غير متصل بالإنترنت — جدول " + month + "/" + year +
            " محسوب على جهازك من آخر موقع محفوظ، وقد يختلف دقيقة أو دقيقتين عن مسجدك.";
        } else if (!rows) {
          status.textContent = "غير متصل بالإنترنت، ولا توجد نسخة محفوظة لهذا الشهر بعد. " +
            "احفظ إحداثياتك مرة واحدة من «المزيد ← مواقيت الصلاة» ليُحسب الجدول على جهازك.";
        }
        return;
      }
      status.textContent = "جارٍ جلب مواقيت شهر " + month + "/" + year + "…";
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      fetch(calendarUrl(pm.place, pm.method, year, month), ctrl ? { signal: ctrl.signal } : undefined)
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (j) {
          if (timer) clearTimeout(timer);
          if (seq !== loadSeq) return; // شهر أحدث طُلب أثناء الجلب
          var parsed = parseCalendar(j && j.data, year, month);
          if (!parsed) throw new Error("incomplete calendar");
          rows = parsed; rowsMonth = year + "-" + pad(month);
          try { root.localStorage.setItem(key, JSON.stringify({ rows: rows, savedAt: Date.now() })); } catch (e) {}
          renderTable();
          status.textContent = "جدول " + month + "/" + year + " — " + label +
            ". تحقق من مسجدك المحلي، خصوصًا عند السفر.";
        })
        .catch(function () {
          if (timer) clearTimeout(timer);
          if (seq !== loadSeq) return;
          var local = !rows && localRows(pm.place, pm.method, year, month);
          if (local) {
            rows = local; rowsMonth = year + "-" + pad(month);
            renderTable();
            status.textContent = "تعذر الوصول للخدمة — جدول الشهر محسوب على جهازك من آخر موقع محفوظ.";
            return;
          }
          status.textContent = rows
            ? "تعذر التحديث الآن — تُعرض النسخة المحفوظة."
            : "تعذر جلب جدول الشهر. تحقق من الاتصال ثم حاول ثانية.";
        });
    }
    loadBtn.addEventListener("click", load);
    monthInput.addEventListener("change", load);
    // المكان تغيّر أو مُسح: لا جدول قديم لمكان آخر، ويُعاد الجلب بالمكان الجديد
    window.addEventListener("azkar:place-changed", function () {
      rows = null; label = ""; rowsMonth = "";
      renderTable();
      load();
    });
    icsBtn.addEventListener("click", function () {
      if (!rows) return;
      download("prayer-times-" + rowsMonth + ".ics",
        buildIcs(tunedRows(rows), label, sunriseCheck.checked), "text/calendar;charset=utf-8");
      status.textContent = "نُزّل ملف التقويم. افتحه ليُضاف إلى تقويم هاتفك.";
    });
    csvBtn.addEventListener("click", function () {
      if (!rows) return;
      download("prayer-times-" + rowsMonth + ".csv",
        buildCsv(tunedRows(rows)), "text/csv;charset=utf-8");
    });
    printBtn.addEventListener("click", function () {
      var card = host.closest(".card") || host;
      document.body.classList.add("printing-plus");
      card.classList.add("print-target");
      function cleanup() {
        document.body.classList.remove("printing-plus");
        card.classList.remove("print-target");
        window.removeEventListener("afterprint", cleanup);
      }
      window.addEventListener("afterprint", cleanup);
      window.print();
      setTimeout(cleanup, 1000);
    });
    load(); // الشهر الحالي فورًا عند أول فتح
  }

  root.MonthlyPrayer = {
    init: init,
    _test: { parseCalendar: parseCalendar, buildIcs: buildIcs, buildCsv: buildCsv,
             zonedEpoch: zonedEpoch, calendarUrl: calendarUrl, daysInMonth: daysInMonth,
             localRows: localRows, hijriLabel: hijriLabel }
  };
})(typeof window !== "undefined" ? window : globalThis);
