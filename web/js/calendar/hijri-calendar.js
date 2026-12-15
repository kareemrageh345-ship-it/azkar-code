// تقويم هجري كامل: سنة هجرية قابلة للتنقل، 12 شهرًا وشبكة أيام لكل شهر،
// مع المناسبات الكبرى وعدّاداتها.
// - التحويل أساسًا عبر Intl بتقويم أم القرى (islamic-umalqura) مع تحقق عكسي،
//   وعند تعذر Intl نستخدم Aladhan hToG لكل شهر مع كاش محلي.
// - قد تختلف بداية الشهر بيوم حسب رؤية الهلال في بلدك.
// - الاستخدام: HijriCalendar.init("hijriCalendarBox")
window.HijriCalendar = (function () {
  "use strict";

  var CACHE_PREFIX = "azkar_hijri_calendar_v1_";
  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  var WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  // المناسبات المطلوبة: شهر/يوم هجري، وبعضها مدى أيام (العشر الأوائل)
  var OCCASIONS = [
    { key: "ashura", name: "عاشوراء (10 محرم)", month: 1, day: 10 },
    { key: "ramadan", name: "بداية رمضان (1 رمضان)", month: 9, day: 1 },
    { key: "eidFitr", name: "عيد الفطر (1 شوال)", month: 10, day: 1 },
    { key: "tenDhulHijjah", name: "العشر الأوائل من ذي الحجة", month: 12, day: 1, untilDay: 10 },
    { key: "arafah", name: "يوم عرفة (9 ذو الحجة)", month: 12, day: 9 },
    { key: "eidAdha", name: "عيد الأضحى (10 ذو الحجة)", month: 12, day: 10 }
  ];

  var YEARS_AHEAD = 100; // تغطية التقويم: السنة الحالية و100 سنة قدام
  var baseYear = null; // السنة الهجرية الحالية عند فتح التقويم
  var root = null, els = {};
  var view = { year: null, month: null }; // السنة والشهر المعروضان
  var yearData = null; // {year, months:[{month,startISO,days}], source}

  // ---------- أدوات التواريخ ----------
  function pad(n) { return String(n).padStart(2, "0"); }
  function isoFromUTC(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function utcMs(iso) {
    var p = iso.split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }
  function addDaysISO(iso, days) { return isoFromUTC(utcMs(iso) + days * 86400000); }
  function weekdayOfISO(iso) { return new Date(utcMs(iso)).getUTCDay(); } // 0=الأحد
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function gregText(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2])
        .toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return iso; }
  }
  function gregShort(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2])
        .toLocaleDateString("ar-EG", { day: "numeric", month: "short" });
    } catch (e) { return p[2] + "/" + p[1]; }
  }
  function daysWord(n) {
    if (n === 0) return "اليوم";
    if (n === 1) return "غدًا (يوم واحد)";
    if (n === 2) return "بعد يومين";
    if (n >= 3 && n <= 10) return "بعد " + n + " أيام";
    return "بعد " + n + " يومًا";
  }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // ---------- التحويل الهجري عبر Intl أم القرى ----------
  var intlFmt = null;
  try {
    intlFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
    });
    intlFmt.format(new Date(0)); // اختبار فعلي لدعم التقويم
  } catch (e) { intlFmt = null; }

  // هجري اليوم مع ضبط رؤية الهلال (الإزاحة لا تمس تحويلات الشهور نفسها)
  function hijriToday() {
    var iso = todayISO();
    if (window.HijriOffset) iso = window.HijriOffset.shiftISO(iso, window.HijriOffset.get());
    return hijriOfISO(iso);
  }
  function hijriOfISO(iso) {
    if (!intlFmt) return null;
    // منتصف اليوم UTC حتى لا تؤثر المنطقة الزمنية على اليوم
    var parts = intlFmt.formatToParts(new Date(utcMs(iso) + 43200000));
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var h = { day: parseInt(map.day, 10), month: parseInt(map.month, 10), year: parseInt(map.year, 10) };
    return (h.day && h.month >= 1 && h.month <= 12 && h.year) ? h : null;
  }
  // ترتيب خطي تقريبي لليوم الهجري للمقارنة والتصحيح (متوسط الشهر القمري)
  function hijriOrdinal(h) {
    return Math.round(((h.year - 1) * 12 + (h.month - 1)) * 29.53059 + (h.day - 1));
  }
  // إيجاد التاريخ الميلادي لتاريخ هجري: تقدير أولي ثم تصحيح حتى التطابق التام
  function hijriToGregISO(year, month, day) {
    if (!intlFmt) return null;
    var target = { year: year, month: month, day: day };
    // 1 محرم 1 هـ ≈ 16 يوليو 622 م، والتقدير قريب بما يكفي للتصحيح
    var guessMs = Date.UTC(622, 6, 16) + hijriOrdinal(target) * 86400000;
    for (var i = 0; i < 8; i++) {
      var iso = isoFromUTC(guessMs);
      var actual = hijriOfISO(iso);
      if (!actual) return null;
      // تحقق عكسي صريح: اليوم الميلادي يجب أن يعود لنفس التاريخ الهجري
      if (actual.year === year && actual.month === month && actual.day === day) return iso;
      var diff = hijriOrdinal(target) - hijriOrdinal(actual);
      if (diff === 0) {
        // الترتيب التقريبي قد يساوي بين يومين متجاورين (تقريب)، فنخطو يومًا
        // واحدًا باتجاه الهدف بمقارنة السنة ثم الشهر ثم اليوم
        var actualBefore = actual.year < year ||
          (actual.year === year && (actual.month < month ||
            (actual.month === month && actual.day < day)));
        diff = actualBefore ? 1 : -1;
      }
      guessMs += diff * 86400000;
    }
    return null;
  }
  function monthLength(year, month) {
    var start = hijriToGregISO(year, month, 1);
    var next = month === 12 ? hijriToGregISO(year + 1, 1, 1) : hijriToGregISO(year, month + 1, 1);
    if (!start || !next) return null;
    var days = Math.round((utcMs(next) - utcMs(start)) / 86400000);
    return (days === 29 || days === 30) ? days : null;
  }
  function yearViaIntl(year) {
    var months = [];
    for (var m = 1; m <= 12; m++) {
      var startISO = hijriToGregISO(year, m, 1);
      var days = monthLength(year, m);
      if (!startISO || !days) return null;
      months.push({ month: m, startISO: startISO, days: days });
    }
    return { year: year, months: months, source: "تقويم أم القرى (Intl)" };
  }

  // ---------- بديل Aladhan عند تعذر Intl ----------
  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function monthViaApi(year, month) {
    var url = "https://api.aladhan.com/v1/hToG/01-" + pad(month) + "-" + year;
    return fetchJSON(url).then(function (j) {
      var g = j && j.data && j.data.gregorian;
      var h = j && j.data && j.data.hijri;
      var m = g && String(g.date || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (!m || !h || !h.month) throw new Error("bad response");
      var days = Number(h.month.days);
      if (days !== 29 && days !== 30) throw new Error("bad month length");
      return { month: month, startISO: m[3] + "-" + m[2] + "-" + m[1], days: days };
    });
  }
  function yearViaApi(year) {
    var requests = [];
    for (var m = 1; m <= 12; m++) requests.push(monthViaApi(year, m));
    return Promise.all(requests).then(function (months) {
      return { year: year, months: months, source: "Aladhan hToG" };
    });
  }

  // ---------- الكاش ----------
  function loadCache(year) {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_PREFIX + year) || "null");
      if (c && c.year === year && Array.isArray(c.months) && c.months.length === 12 &&
          c.months.every(function (m) {
            return m && typeof m.startISO === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(m.startISO) &&
              Number(m.days) >= 29 && Number(m.days) <= 30;
          })) return c;
    } catch (e) { /* كاش تالف يُتجاهل */ }
    return null;
  }
  function saveCache(data) {
    try {
      localStorage.setItem(CACHE_PREFIX + data.year, JSON.stringify({
        year: data.year, months: data.months, source: data.source, fetchedAt: Date.now()
      }));
    } catch (e) { /* بلا كاش */ }
  }

  // ---------- المناسبات وعدّاداتها ----------
  // تاريخ مناسبة في سنة معينة من بيانات السنة (بداية الشهر + اليوم - 1)
  function occasionISO(data, occasion) {
    var month = data.months[occasion.month - 1];
    if (!month) return null;
    var start = window.HijriOffset ? window.HijriOffset.monthStartISO(month.startISO) : month.startISO;
    return addDaysISO(start, occasion.day - 1);
  }
  function occasionsForYear(data) {
    return OCCASIONS.map(function (o) {
      return {
        key: o.key, name: o.name, month: o.month, day: o.day,
        untilDay: o.untilDay || o.day, iso: occasionISO(data, o)
      };
    });
  }
  // أقرب حدوث قادم لكل مناسبة (السنة المعروضة أو التي بعدها إن فاتت)
  function nextOccasions(data, nextYearData, fromISO) {
    return OCCASIONS.map(function (o) {
      var iso = occasionISO(data, o);
      var year = data.year;
      // العشر الأوائل «جارية» حتى يومها الأخير، فلا نقفز للسنة التالية أثناءها
      var endISO = addDaysISO(iso, (o.untilDay || o.day) - o.day);
      if (endISO < fromISO && nextYearData) {
        iso = occasionISO(nextYearData, o);
        endISO = addDaysISO(iso, (o.untilDay || o.day) - o.day);
        year = nextYearData.year;
      }
      var diff = Math.round((utcMs(iso) - utcMs(fromISO)) / 86400000);
      return {
        key: o.key, name: o.name, year: year, iso: iso,
        daysUntil: diff, ongoing: diff <= 0 && endISO >= fromISO
      };
    }).sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });
  }
  function occasionOnDay(month, day) {
    var found = [];
    OCCASIONS.forEach(function (o) {
      var until = o.untilDay || o.day;
      if (o.month === month && day >= o.day && day <= until) found.push(o);
    });
    return found;
  }

  // ---------- بناء الواجهة ----------
  function setStatus(text) { if (els.status) els.status.textContent = text; }

  function buildShell() {
    root.textContent = "";
    root.classList.add("fb-root");
    root.appendChild(el("h3", "fb-title", "التقويم الهجري"));

    var nav = el("div", "fb-actions fb-year-nav");
    els.prevBtn = el("button", "fb-btn", "السنة السابقة ›");
    els.prevBtn.type = "button";
    els.yearLabel = el("b", "fb-year-label");
    els.nextBtn = el("button", "fb-btn", "‹ السنة التالية");
    els.nextBtn.type = "button";
    els.todayBtn = el("button", "fb-btn", "السنة الحالية");
    els.todayBtn.type = "button";
    els.prevBtn.addEventListener("click", function () { showYear(view.year - 1); });
    els.nextBtn.addEventListener("click", function () { showYear(view.year + 1); });
    els.todayBtn.addEventListener("click", function () {
      var h = hijriToday();
      showYear(h ? h.year : view.year, h ? h.month : null);
    });
    nav.appendChild(els.prevBtn);
    nav.appendChild(els.yearLabel);
    nav.appendChild(els.nextBtn);
    nav.appendChild(els.todayBtn);
    root.appendChild(nav);

    // اختيار/بحث سريع بالسنة: من السنة الحالية حتى 100 سنة قدام،
    // والحساب محلي عند الطلب فقط فلا تحميل مسبق ضخم.
    var yearPick = el("div", "fb-actions fb-year-pick");
    yearPick.appendChild(el("label", "fb-year-pick-label", "اذهب إلى سنة:"));
    els.yearSelect = el("select", "fb-year-select");
    els.yearSelect.setAttribute("aria-label", "اختر السنة الهجرية");
    els.yearSelect.addEventListener("change", function () {
      showYear(Number(els.yearSelect.value), view.month);
    });
    yearPick.appendChild(els.yearSelect);
    els.rangeNote = el("span", "muted small");
    yearPick.appendChild(els.rangeNote);
    root.appendChild(yearPick);

    els.status = el("p", "fb-status muted small");
    els.status.setAttribute("role", "status");
    root.appendChild(els.status);

    els.months = el("div", "fb-months");
    els.months.setAttribute("aria-label", "شهور السنة الهجرية الاثنا عشر");
    root.appendChild(els.months);

    // تنقل سريع بين الشهور، ويعبر نهاية السنة تلقائيًا
    var monthNav = el("div", "fb-actions fb-month-nav");
    els.prevMonthBtn = el("button", "fb-btn fb-btn-small", "الشهر السابق ›");
    els.prevMonthBtn.type = "button";
    els.thisMonthBtn = el("button", "fb-btn fb-btn-small", "الشهر الحالي");
    els.thisMonthBtn.type = "button";
    els.nextMonthBtn = el("button", "fb-btn fb-btn-small", "‹ الشهر التالي");
    els.nextMonthBtn.type = "button";
    els.prevMonthBtn.addEventListener("click", function () { stepMonth(-1); });
    els.nextMonthBtn.addEventListener("click", function () { stepMonth(1); });
    els.thisMonthBtn.addEventListener("click", function () {
      var h = hijriToday();
      if (h) showYear(h.year, h.month);
    });
    monthNav.appendChild(els.prevMonthBtn);
    monthNav.appendChild(els.thisMonthBtn);
    monthNav.appendChild(els.nextMonthBtn);
    root.appendChild(monthNav);

    els.monthTitle = el("h4", "fb-subtitle");
    root.appendChild(els.monthTitle);
    els.grid = el("div", "fb-cal-grid");
    root.appendChild(els.grid);

    root.appendChild(el("h4", "fb-subtitle", "المناسبات القادمة وعدّاداتها"));
    els.occasions = el("div", "fb-occasions");
    root.appendChild(els.occasions);

    root.appendChild(el("p", "fb-note muted small",
      "التقويم يغطي السنة الحالية و100 سنة قدام، ويُحسب محليًا على جهازك بلا إنترنت. " +
      "التواريخ بتقويم أم القرى حسابيًا، ومواعيد الشهور البعيدة تقديرية وقد تختلف بيوم " +
      "عن الرؤية الشرعية للهلال في بلدك. الرقم الصغير أسفل كل يوم هو التاريخ الميلادي الموافق."));
  }

  function renderMonths() {
    els.months.textContent = "";
    var todayH = hijriToday();
    yearData.months.forEach(function (m) {
      var card = el("button", "fb-month-card");
      card.type = "button";
      if (m.month === view.month) card.classList.add("fb-month-on");
      if (todayH && todayH.year === view.year && todayH.month === m.month) {
        card.classList.add("fb-month-current");
      }
      card.appendChild(el("span", "fb-month-num", String(m.month)));
      card.appendChild(el("b", null, MONTHS[m.month - 1]));
      card.appendChild(el("span", "fb-month-meta muted",
        m.days + " يومًا · يبدأ " + gregShort(window.HijriOffset ? window.HijriOffset.monthStartISO(m.startISO) : m.startISO)));
      var monthOccasions = OCCASIONS.filter(function (o) { return o.month === m.month; });
      if (monthOccasions.length) {
        card.appendChild(el("span", "fb-month-tag",
          monthOccasions.map(function (o) { return o.name.split(" (")[0]; }).join(" · ")));
      }
      if (todayH && todayH.year === view.year && todayH.month === m.month) {
        card.appendChild(el("span", "fb-month-tag", "● الشهر الحالي"));
      }
      card.setAttribute("aria-pressed", String(m.month === view.month));
      card.addEventListener("click", function () { view.month = m.month; renderAll(); });
      els.months.appendChild(card);
    });
  }

  function renderGrid() {
    var month = yearData.months[view.month - 1];
    var adjStart = window.HijriOffset ? window.HijriOffset.monthStartISO(month.startISO) : month.startISO;
    els.monthTitle.textContent = MONTHS[view.month - 1] + " " + view.year + " هـ — " +
      month.days + " يومًا، يبدأ " + gregText(adjStart);
    els.grid.textContent = "";
    WEEKDAYS.forEach(function (name) {
      els.grid.appendChild(el("div", "fb-cal-head", name));
    });
    // خلايا فارغة قبل أول يوم حتى يقع تحت يومه الصحيح من الأسبوع
    var offset = weekdayOfISO(adjStart);
    for (var i = 0; i < offset; i++) els.grid.appendChild(el("div", "fb-cal-empty"));
    var today = todayISO();
    for (var day = 1; day <= month.days; day++) {
      var iso = addDaysISO(adjStart, day - 1);
      var occasions = occasionOnDay(view.month, day);
      var cell = el("div", "fb-cal-day");
      if (iso === today) cell.classList.add("fb-cal-today");
      if (occasions.length) cell.classList.add("fb-cal-occasion");
      cell.appendChild(el("b", null, String(day)));
      cell.appendChild(el("span", "fb-cal-greg muted", gregShort(iso)));
      occasions.forEach(function (o) {
        cell.appendChild(el("span", "fb-cal-tag", o.name.split(" (")[0]));
      });
      cell.title = day + " " + MONTHS[view.month - 1] + " " + view.year + " هـ — " + gregText(iso) +
        (occasions.length ? " — " + occasions.map(function (o) { return o.name; }).join("، ") : "");
      els.grid.appendChild(cell);
    }
  }

  function renderOccasions() {
    els.occasions.textContent = "";
    // نحتاج بيانات السنة التالية لمناسبات فاتت في السنة المعروضة
    var nextData = yearViaIntl(view.year + 1) || loadCache(view.year + 1);
    var list = nextOccasions(yearData, nextData, todayISO());
    list.forEach(function (o) {
      var row = el("div", "fb-occasion-row");
      var main = el("div");
      main.appendChild(el("b", null, o.name + " " + o.year + " هـ"));
      main.appendChild(el("span", "muted small", " — " + gregText(o.iso)));
      row.appendChild(main);
      row.appendChild(el("span", "fb-occasion-count",
        o.ongoing ? "جارية الآن" : daysWord(o.daysUntil)));
      els.occasions.appendChild(row);
    });
  }

  function buildYearOptions() {
    if (!els.yearSelect || !baseYear) return;
    els.yearSelect.textContent = "";
    for (var y = baseYear; y <= baseYear + YEARS_AHEAD; y++) {
      var opt = el("option", null, y + " هـ" + (y === baseYear ? " (الحالية)" : ""));
      opt.value = String(y);
      els.yearSelect.appendChild(opt);
    }
    els.yearSelect.value = String(view.year);
    if (els.rangeNote) {
      els.rangeNote.textContent = "من " + baseYear + " إلى " + (baseYear + YEARS_AHEAD) + " هـ";
    }
  }

  function renderAll() {
    els.yearLabel.textContent = view.year + " هـ";
    if (els.yearSelect) els.yearSelect.value = String(view.year);
    if (baseYear) {
      els.prevBtn.disabled = view.year <= baseYear;
      els.nextBtn.disabled = view.year >= baseYear + YEARS_AHEAD;
      els.nextMonthBtn.disabled = view.year >= baseYear + YEARS_AHEAD && view.month >= 12;
      els.prevMonthBtn.disabled = view.year <= baseYear && view.month <= 1;
    }
    renderMonths();
    renderGrid();
    renderOccasions();
  }

  function stepMonth(delta) {
    var month = view.month + delta;
    var year = view.year;
    if (month < 1) { month = 12; year -= 1; }
    if (month > 12) { month = 1; year += 1; }
    if (year === view.year && yearData) { view.month = month; renderAll(); }
    else showYear(year, month);
  }

  function showYear(year, month) {
    if (baseYear) year = Math.min(baseYear + YEARS_AHEAD, Math.max(baseYear, year));
    view.year = year;
    if (month) view.month = month;
    if (!view.month) view.month = 1;
    setStatus("جارٍ تجهيز تقويم " + year + " هـ…");

    // 1) Intl أم القرى: فوري وبلا شبكة، مع تحقق عكسي داخل التحويل
    var viaIntl = yearViaIntl(year);
    if (viaIntl) {
      yearData = viaIntl;
      saveCache(viaIntl);
      renderAll();
      setStatus("المصدر: " + viaIntl.source + " — الشهور الـ12 كلها ظاهرة، اضغط أي شهر لعرض أيامه.");
      return Promise.resolve(true);
    }
    // 2) كاش محلي إن وُجد
    var cached = loadCache(year);
    if (cached) {
      yearData = cached;
      renderAll();
      setStatus(navigator.onLine
        ? "تُعرض نسخة محفوظة من التقويم (" + cached.source + ")، وجارٍ التحقق من الشبكة…"
        : "غير متصل بالإنترنت — تُعرض آخر نسخة محفوظة من التقويم (" + cached.source + ").");
      if (!navigator.onLine) return Promise.resolve(true);
    } else if (!navigator.onLine) {
      setStatus("غير متصل بالإنترنت، والمتصفح لا يدعم التقويم الهجري، ولا توجد نسخة محفوظة لهذه السنة.");
      return Promise.resolve(false);
    }
    // 3) Aladhan hToG لبدايات الشهور الاثني عشر
    return yearViaApi(year).then(function (data) {
      if (view.year !== year) return true; // المستخدم تنقّل لسنة أخرى أثناء الجلب
      yearData = data;
      saveCache(data);
      renderAll();
      setStatus("المصدر: " + data.source + " — الشهور الـ12 كلها ظاهرة، اضغط أي شهر لعرض أيامه.");
      return true;
    }).catch(function () {
      if (!cached) {
        setStatus("تعذر جلب التقويم الآن. تحقق من الاتصال ثم اختر السنة مجددًا.");
      } else {
        setStatus("تعذر التحقق من الشبكة — تُعرض آخر نسخة محفوظة من التقويم (" + cached.source + ").");
      }
      return false;
    });
  }

  function init(containerId) {
    root = document.getElementById(containerId);
    if (!root) return;
    buildShell();
    var h = hijriToday();
    if (h) {
      baseYear = h.year;
      buildYearOptions();
      showYear(h.year, h.month);
      return;
    }
    // بلا Intl: نعرف السنة الحالية من Aladhan gToH ثم نعرض تقويمها
    setStatus("جارٍ معرفة السنة الهجرية الحالية…");
    var now = new Date();
    var dmy = pad(now.getDate()) + "-" + pad(now.getMonth() + 1) + "-" + now.getFullYear();
    fetchJSON("https://api.aladhan.com/v1/gToH/" + dmy).then(function (j) {
      var apiH = j && j.data && j.data.hijri;
      if (!apiH || !apiH.month) throw new Error("bad response");
      baseYear = Number(apiH.year);
      buildYearOptions();
      showYear(baseYear, Number(apiH.month.number));
    }).catch(function () {
      setStatus("تعذر معرفة التاريخ الهجري الآن (المتصفح لا يدعمه ولا يوجد اتصال).");
    });
  }

  return {
    init: init,
    // منطق نقي للاختبار الآلي دون واجهة
    _test: {
      hijriOfISO: hijriOfISO, hijriToGregISO: hijriToGregISO,
      monthLength: monthLength, yearViaIntl: yearViaIntl,
      occasionsForYear: occasionsForYear, nextOccasions: nextOccasions,
      occasionOnDay: occasionOnDay, addDaysISO: addDaysISO
    }
  };
})();
