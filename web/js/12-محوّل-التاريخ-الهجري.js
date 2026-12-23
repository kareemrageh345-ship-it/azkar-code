/* ===== calendar/date-converter.js (مزامنة GitHub) ===== */
// محوّل التاريخ الهجري ⇄ الميلادي.
// تشبيه بسيط: تقويم أم القرى الحسابي داخل المتصفح (Intl) هو «المسطرة»،
// ونقيس بها في الاتجاهين مع تحقق عكسي صريح قبل عرض أي نتيجة.
// بصدق: النتيجة حسابية بتقويم أم القرى، وقد تختلف بيوم عن رؤية الهلال في بلدك،
// خصوصًا للتواريخ البعيدة؛ فلا تُبنى عليها عبادة مرتبطة بالرؤية وحدها.
(function (root) {
  "use strict";

  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
    });
    fmt.format(new Date(Date.UTC(2026, 0, 1))); // اختبار فعلي لدعم التقويم
  } catch (e) { fmt = null; }

  function pad(n) { return String(n).padStart(2, "0"); }
  function isoFromUTC(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function utcMs(iso) {
    var p = String(iso).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }
  function validGregISO(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return false;
    // إعادة البناء تكشف التواريخ المستحيلة مثل 30 فبراير
    return isoFromUTC(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) === iso;
  }

  // ميلادي -> هجري (منتصف اليوم UTC حتى لا تؤثر المنطقة الزمنية)
  function gregToHijri(iso) {
    if (!fmt || !validGregISO(iso)) return null;
    var map = {};
    fmt.formatToParts(new Date(utcMs(iso) + 43200000)).forEach(function (p) { map[p.type] = p.value; });
    var h = { day: parseInt(map.day, 10), month: parseInt(map.month, 10), year: parseInt(map.year, 10) };
    return (h.day >= 1 && h.month >= 1 && h.month <= 12 && h.year >= 1) ? h : null;
  }
  function hijriOrdinal(h) {
    return Math.round(((h.year - 1) * 12 + (h.month - 1)) * 29.53059 + (h.day - 1));
  }
  // هجري -> ميلادي: تقدير أولي ثم تصحيح، ولا نقبل إلا بتطابق عكسي تام
  function hijriToGreg(year, month, day) {
    year = Number(year); month = Number(month); day = Number(day);
    if (!fmt || !(year >= 1 && year <= 2000) || !(month >= 1 && month <= 12) ||
        !(day >= 1 && day <= 30)) return null;
    var target = { year: year, month: month, day: day };
    var guessMs = Date.UTC(622, 6, 19) + hijriOrdinal(target) * 86400000;
    for (var i = 0; i < 10; i++) {
      var iso = isoFromUTC(guessMs);
      var actual = gregToHijri(iso);
      if (!actual) return null;
      if (actual.year === year && actual.month === month && actual.day === day) return iso;
      var diff = hijriOrdinal(target) - hijriOrdinal(actual);
      if (diff === 0) {
        var before = actual.year < year || (actual.year === year &&
          (actual.month < month || (actual.month === month && actual.day < day)));
        diff = before ? 1 : -1;
      }
      guessMs += diff * 86400000;
    }
    return null; // يوم غير موجود في هذا الشهر (مثل 30 صفر في سنة شهرها 29)
  }
  function monthLength(year, month) {
    var start = hijriToGreg(year, month, 1);
    var next = month === 12 ? hijriToGreg(year + 1, 1, 1) : hijriToGreg(year, month + 1, 1);
    if (!start || !next) return null;
    var days = Math.round((utcMs(next) - utcMs(start)) / 86400000);
    return (days === 29 || days === 30) ? days : null;
  }
  function hijriText(h) { return h.day + " " + MONTHS[h.month - 1] + " " + h.year + " هـ"; }
  function gregText(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ar-EG",
        { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " م";
    } catch (e) { return iso; }
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "dateConverterBox");
    if (!host || built) return;
    built = true;
    host.textContent = "";
    host.appendChild(el("h2", null, "🔄 محوّل التاريخ"));
    var note = el("p", "muted small",
      "" +
      "قد تختلف بداية الشهر بيوم عن رؤية الهلال.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);
    if (!fmt) {
      host.appendChild(el("p", "muted", "التقويم الهجري غير مدعوم هنا."));
      return;
    }

    var result = el("p", "plus-status center");
    result.setAttribute("role", "status");
    var lastText = "";

    // ميلادي -> هجري
    host.appendChild(el("h3", null, "من الميلادي إلى الهجري"));
    var gRow = el("div", "plus-row");
    var gInput = el("input"); gInput.type = "date"; gInput.value = todayISO();
    gInput.setAttribute("aria-label", "التاريخ الميلادي");
    var gBtn = el("button", null, "حوّل إلى هجري");
    gBtn.type = "button";
    gBtn.addEventListener("click", function () {
      var h = gregToHijri(gInput.value);
      lastText = h ? gregText(gInput.value) + " = " + hijriText(h) : "";
      result.textContent = lastText || "أدخل تاريخًا ميلاديًا صحيحًا أولًا.";
    });
    gRow.appendChild(gInput); gRow.appendChild(gBtn);
    host.appendChild(gRow);

    // هجري -> ميلادي
    host.appendChild(el("h3", null, "من الهجري إلى الميلادي"));
    var hRow = el("div", "plus-row");
    var todayH = gregToHijri(todayISO()) || { day: 1, month: 1, year: 1448 };
    var dInput = el("input"); dInput.type = "number"; dInput.min = "1"; dInput.max = "30";
    dInput.value = todayH.day; dInput.setAttribute("aria-label", "اليوم الهجري");
    var mSelect = el("select"); mSelect.setAttribute("aria-label", "الشهر الهجري");
    MONTHS.forEach(function (name, i) {
      var o = el("option", null, name); o.value = String(i + 1); mSelect.appendChild(o);
    });
    mSelect.value = String(todayH.month);
    var yInput = el("input"); yInput.type = "number"; yInput.min = "1"; yInput.max = "2000";
    yInput.value = todayH.year; yInput.setAttribute("aria-label", "السنة الهجرية");
    var hBtn = el("button", null, "حوّل إلى ميلادي");
    hBtn.type = "button";
    hBtn.addEventListener("click", function () {
      var y = Number(yInput.value), m = Number(mSelect.value), d = Number(dInput.value);
      var len = monthLength(y, m);
      var iso = hijriToGreg(y, m, d);
      if (!iso) {
        lastText = "";
        result.textContent = len && d > len
          ? "شهر " + MONTHS[m - 1] + " " + y + " هـ أيامه " + len + " فقط، فلا يوجد يوم " + d + " فيه."
          : "أدخل تاريخًا هجريًا صحيحًا (السنة من 1 إلى 2000).";
        return;
      }
      lastText = hijriText({ day: d, month: m, year: y }) + " = " + gregText(iso);
      result.textContent = lastText;
    });
    hRow.appendChild(dInput); hRow.appendChild(mSelect);
    hRow.appendChild(yInput); hRow.appendChild(hBtn);
    host.appendChild(hRow);

    var copyBtn = el("button", null, "📋 نسخ النتيجة");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", function () {
      if (!lastText) { result.textContent = "حوّل تاريخًا أولًا ثم انسخ النتيجة."; return; }
      function done() { result.textContent = lastText + " — نُسخت ✓"; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastText).then(done, function () {
          result.textContent = lastText;
        });
      } else result.textContent = lastText;
    });
    host.appendChild(copyBtn);
    host.appendChild(result);
    // نتيجة اليوم فورًا حتى لا تفتح الصفحة فارغة
    gBtn.click();
  }

  root.DateConverter = {
    init: init,
    _test: { gregToHijri: gregToHijri, hijriToGreg: hijriToGreg,
             monthLength: monthLength, validGregISO: validGregISO, hijriText: hijriText }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== worship/daily-wird.js (مزامنة GitHub) ===== */
// الورد اليومي: أهداف عبادة يومية يختارها المستخدم ويعلّم إنجازها بنفسه.
// تشبيه بسيط: قائمة مهام روحية خفيفة، مثل «أهداف اليوم» في البرامج المشهورة،
// لكن بلا نقاط ولا منافسة ولا حساب؛ الحفظ على الجهاز فقط.
// لا نصوص شرعية جديدة هنا: أسماء أهداف عامة، والتفاصيل في أقسام البرنامج.
(function (root) {
  "use strict";

  var KEY = "azkar_daily_wird_v1";
  var DEFAULT_GOALS = [
    { id: "fajr-azkar", name: "أذكار الصباح" },
    { id: "evening-azkar", name: "أذكار المساء" },
    { id: "quran", name: "ورد القرآن" },
    { id: "tasbih", name: "التسبيح والاستغفار" },
    { id: "prayers", name: "الصلوات الخمس في وقتها" },
    { id: "sadaqah", name: "صدقة أو معروف" }
  ];

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function addDays(key, days) {
    var p = key.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    return dateKey(d);
  }

  // تطبيع الحالة: أهداف صالحة فقط، وأيام بصيغة تاريخ صحيحة، وسجل آخر 366 يومًا
  function normalize(raw) {
    var state = { goals: DEFAULT_GOALS.slice(), days: {} };
    if (!raw || typeof raw !== "object") return state;
    if (Array.isArray(raw.goals)) {
      var seen = {}, goals = [];
      raw.goals.forEach(function (g) {
        if (!g || typeof g.id !== "string" || typeof g.name !== "string") return;
        var name = g.name.trim().slice(0, 60);
        if (!name || seen[g.id]) return;
        seen[g.id] = true;
        goals.push({ id: g.id.slice(0, 40), name: name });
      });
      if (goals.length) state.goals = goals.slice(0, 20);
    }
    if (raw.days && typeof raw.days === "object") {
      var cutoff = addDays(dateKey(new Date()), -366);
      Object.keys(raw.days).forEach(function (k) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < cutoff || k > dateKey(new Date())) return;
        var dp = k.split("-").map(Number);
        var probe = new Date(dp[0], dp[1] - 1, dp[2]);
        if (probe.getFullYear() !== dp[0] || probe.getMonth() !== dp[1] - 1 ||
            probe.getDate() !== dp[2]) return; // تاريخ مستحيل مثل 30 فبراير
        var done = raw.days[k];
        if (!Array.isArray(done)) return;
        var seenDay = {};
        state.days[k] = done.filter(function (id) {
          if (typeof id !== "string" || seenDay[id]) return false;
          seenDay[id] = true; return true;
        }).slice(0, 20);
      });
    }
    return state;
  }
  function load() {
    try { return normalize(JSON.parse(root.localStorage.getItem(KEY) || "null")); }
    catch (e) { return normalize(null); }
  }
  function save(state) {
    try { root.localStorage.setItem(KEY, JSON.stringify(normalize(state))); } catch (e) {}
  }
  function pct(state, key) {
    if (!state.goals.length) return 0;
    var done = (state.days[key] || []).filter(function (id) {
      return state.goals.some(function (g) { return g.id === id; });
    }).length;
    return Math.min(100, Math.round(done / state.goals.length * 100));
  }
  // سلسلة أيام كاملة الورد: اليوم إن اكتمل، وإلا نبدأ من أمس حتى لا تنكسر قبل انتهاء اليوم
  function streak(state, today) {
    var key = pct(state, today) === 100 ? today : addDays(today, -1);
    var n = 0;
    while (pct(state, key) === 100 && n < 366) { n++; key = addDays(key, -1); }
    return n;
  }
  function toggle(state, key, goalId) {
    var done = (state.days[key] || []).slice();
    var at = done.indexOf(goalId);
    if (at >= 0) done.splice(at, 1); else done.push(goalId);
    state.days[key] = done;
    return state;
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false, refreshFn = null;
  function init(containerId) {
    var host = document.getElementById(containerId || "dailyWirdBox");
    if (!host || built) return;
    built = true;
    var state = load();
    /* إعادة قراءة المحفوظ بعد تصفير خارجي (لوحة «أنت») حتى لا تعيد
       نسخة الذاكرة القديمة الأيام المصفرة عند أول تعليم جديد */
    refreshFn = function () { state = load(); render(); };
    var today = dateKey(new Date());

    function render() {
      today = dateKey(new Date());
      host.textContent = "";
      host.appendChild(el("h2", null, "🌿 الورد اليومي"));
      var p = pct(state, today);
      var stats = el("div", "plus-grid");
      [["ورد اليوم", p + "%"], ["أيام كاملة متتالية", String(streak(state, today))],
       ["أهداف اليوم", (state.days[today] || []).length + " / " + state.goals.length]
      ].forEach(function (pair) {
        var box = el("div", "plus-stat");
        box.appendChild(el("b", null, pair[1]));
        box.appendChild(el("span", null, pair[0]));
        stats.appendChild(box);
      });
      host.appendChild(stats);
      var bar = el("div", "plus-progress");
      var fill = el("div");
      fill.style.transform = "scaleX(" + (p / 100) + ")";
      bar.appendChild(fill);
      host.appendChild(bar);
      if (p === 100) host.appendChild(el("p", "center", "أتممت ورد اليوم كله، تقبل الله منك 🌿"));

      state.goals.forEach(function (g) {
        var done = (state.days[today] || []).indexOf(g.id) >= 0;
        var btn = el("button", "wird-goal" + (done ? " done" : ""));
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(done));
        btn.appendChild(el("span", "wird-check", "✓"));
        btn.appendChild(el("span", "wird-name", g.name));
        btn.addEventListener("click", function () {
          toggle(state, today, g.id);
          save(state);
          render();
        });
        host.appendChild(btn);
      });

      // آخر 7 أيام في أعمدة صغيرة
      host.appendChild(el("h3", null, "آخر 7 أيام"));
      var hist = el("div", "wird-history");
      var names = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      for (var i = 6; i >= 0; i--) {
        var key = addDays(today, -i);
        var dayPct = pct(state, key);
        var cell = el("div", "wird-day");
        var col = el("i");
        col.style.setProperty("--fill", dayPct + "%");
        cell.appendChild(col);
        var dow = new Date(key + "T12:00:00").getDay();
        cell.appendChild(el("span", null, i === 0 ? "اليوم" : names[dow].slice(0, 6)));
        cell.title = key + " — " + dayPct + "%";
        hist.appendChild(cell);
      }
      host.appendChild(hist);

      // هدف مخصص من المستخدم
      var row = el("div", "plus-row");
      var input = el("input");
      input.type = "text"; input.maxLength = 60;
      input.placeholder = "أضف هدفًا من عندك…";
      input.setAttribute("aria-label", "هدف يومي مخصص");
      var addBtn = el("button", null, "إضافة هدف");
      addBtn.type = "button";
      addBtn.addEventListener("click", function () {
        var name = input.value.trim();
        if (!name || state.goals.length >= 20) return;
        state.goals.push({ id: "custom-" + Date.now().toString(36), name: name });
        save(state);
        render();
      });
      row.appendChild(input); row.appendChild(addBtn);
      host.appendChild(row);

      var actions = el("div", "plus-row");
      var printBtn = el("button", null, "🖨️ نسخة الورد للطباعة");
      printBtn.type = "button";
      printBtn.addEventListener("click", function () { printCard(host); });
      var resetBtn = el("button", null, "↺ تصفير اليوم");
      resetBtn.type = "button";
      var armed = false;
      resetBtn.addEventListener("click", function () {
        if (!armed) { armed = true; resetBtn.textContent = "اضغط ثانية للتأكيد"; return; }
        state.days[today] = [];
        save(state);
        render();
      });
      actions.appendChild(printBtn); actions.appendChild(resetBtn);
      host.appendChild(actions);
    }
    render();
  }
  function printCard(host) { downloadPrintable(host, "daily-wird.html"); }
  function downloadPrintable(host, filename) {
    var card = host.closest(".panel") || host;
    var clone = card.cloneNode(true);
    clone.querySelectorAll(".wird-goal").forEach(function (b) {
      var d = document.createElement("div");
      d.className = "wird-goal"; d.innerHTML = b.innerHTML; b.replaceWith(d);
    });
    clone.querySelectorAll("button,input,select").forEach(function (n) { n.remove(); });
    var html = "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">" +
      "<title>رفيق المؤمن</title><style>body{font-family:sans-serif;margin:24px;color:#000}" +
      "table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;text-align:center}" +
      ".wird-goal{display:flex;gap:10px;border:1px solid #999;border-radius:10px;padding:10px;margin:6px 0}" +
      "</style></head><body>" + clone.innerHTML + "</body></html>";
    var url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  root.DailyWird = {
    init: init,
    refresh: function () { if (refreshFn) refreshFn(); },
    _test: { normalize: normalize, pct: pct, streak: streak, toggle: toggle, addDays: addDays }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== worship/fasting-tracker.js (مزامنة GitHub) ===== */
// متتبع الصيام: تسجيل أيام الصيام وأنواعها كما يختارها المستخدم،
// مع أقرب أيام بيض (13 و14 و15 هجريًا) واثنين وخميس، وتنبيه مسائي قبل الأيام البيض.
// بصدق: التصنيف (فرض/سنة/قضاء/نذر) اختيار المستخدم لنفسه، وليس فتوى من البرنامج.
// التواريخ الهجرية حسابية بأم القرى وقد تختلف بيوم عن رؤية الهلال في بلدك.
// التنبيه يعمل والصفحة مفتوحة، ويحترم «عدم الإزعاج وقت الصلاة» إن فُعّل.
(function (root) {
  "use strict";

  var KEY = "azkar_fasting_v1";
  var SETTINGS_KEY = "azkar_fasting_alert_v1";
  var FIRED_KEY = "azkar_fasting_alert_fired_v1";
  var TYPES = ["سنة", "فرض", "قضاء", "نذر", "أخرى"];

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function addDays(key, days) {
    var p = key.split("-").map(Number);
    return dateKey(new Date(p[0], p[1] - 1, p[2] + days));
  }
  function hijriOf(iso) {
    if (root.DateConverter && root.DateConverter._test) {
      return root.DateConverter._test.gregToHijri(iso);
    }
    return null;
  }

  function normalize(raw) {
    var records = {};
    if (!raw || typeof raw !== "object") return records;
    var cutoff = addDays(dateKey(new Date()), -1826); // خمس سنوات تكفي للمتابعة
    Object.keys(raw).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < cutoff) return;
      var type = raw[k] && raw[k].type;
      records[k] = { type: TYPES.indexOf(type) >= 0 ? type : "سنة" };
    });
    return records;
  }
  function load() {
    try { return normalize(JSON.parse(root.localStorage.getItem(KEY) || "null")); }
    catch (e) { return {}; }
  }
  function save(records) {
    try { root.localStorage.setItem(KEY, JSON.stringify(normalize(records))); } catch (e) {}
  }
  function stats(records, today) {
    var monthPrefix = today.slice(0, 7), yearPrefix = today.slice(0, 4);
    var month = 0, year = 0, total = 0, byType = {};
    Object.keys(records).forEach(function (k) {
      total++;
      if (k.slice(0, 7) === monthPrefix) month++;
      if (k.slice(0, 4) === yearPrefix) year++;
      var t = records[k].type;
      byType[t] = (byType[t] || 0) + 1;
    });
    return { month: month, year: year, total: total, byType: byType };
  }
  // أقرب أيام صيام سنة قادمة: نمسح 45 يومًا ميلاديًا ونحوّل كل يوم لهجري،
  // فلا نخمن طول الشهر الهجري. اليوم نفسه يُعرض إن كان منها.
  function upcoming(fromISO, limit) {
    var out = [];
    for (var i = 0; i < 45 && out.length < (limit || 8); i++) {
      var iso = addDays(fromISO, i);
      var p = iso.split("-").map(Number);
      var dow = new Date(p[0], p[1] - 1, p[2]).getDay();
      var h = hijriOf(iso);
      var labels = [];
      if (forbidden(h)) continue;
      if (h && h.day >= 13 && h.day <= 15) labels.push("يوم أبيض (" + h.day + " هجريًا)");
      if (dow === 1) labels.push("الاثنين");
      if (dow === 4) labels.push("الخميس");
      if (labels.length) out.push({ iso: iso, hijri: h, labels: labels, inDays: i });
    }
    return out;
  }
  // لا اقتراح صيام سنة في رمضان (فرض) ولا العيدين ولا أيام التشريق
  function forbidden(h) {
    return !!h && (h.month === 9 ||
      (h.month === 10 && h.day === 1) ||
      (h.month === 12 && h.day >= 10 && h.day <= 13));
  }
  function isWhiteDayTomorrow(todayISO) {
    var h = hijriOf(addDays(todayISO, 1));
    return !!(h && h.day >= 13 && h.day <= 15 && !forbidden(h));
  }

  // ---------- تنبيه الأيام البيض ----------
  function loadAlert() {
    try {
      var s = JSON.parse(root.localStorage.getItem(SETTINGS_KEY) || "null") || {};
      return { enabled: !!s.enabled,
               time: /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? s.time : "20:00" };
    } catch (e) { return { enabled: false, time: "20:00" }; }
  }
  function saveAlert(s) {
    try { root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
  }
  var alertTimer = null;
  function alertTick() {
    var s = loadAlert();
    if (!s.enabled) return;
    var now = new Date();
    var today = dateKey(now);
    if (!isWhiteDayTomorrow(today)) return;
    var parts = s.time.split(":").map(Number);
    var at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parts[0], parts[1]);
    if (now < at || now - at > 2 * 3600000) return;
    try {
      var fired = JSON.parse(root.localStorage.getItem(FIRED_KEY) || "null");
      if (fired === today) return;
    } catch (e) {}
    if (root.SmartAlerts && root.SmartAlerts.shouldSuppressNotification &&
        root.SmartAlerts.shouldSuppressNotification("fasting-white", Date.now())) return;
    try { root.localStorage.setItem(FIRED_KEY, JSON.stringify(today)); } catch (e) {}
    var msg = "غدًا من الأيام البيض (13 و14 و15 هجريًا). إن نويت الصيام فجهّز سحورك، تقبل الله منك.";
    try {
      if ("Notification" in root && Notification.permission === "granted") {
        new Notification("تذكير الأيام البيض", { body: msg });
      }
    } catch (e) {}
    if (root.AzkarApp && root.AzkarApp.toast) root.AzkarApp.toast(msg);
  }
  function startAlert() {
    if (alertTimer) return;
    alertTimer = setInterval(alertTick, 60000);
    alertTick();
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function gregText(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ar-EG",
        { weekday: "long", day: "numeric", month: "long" });
    } catch (e) { return iso; }
  }
  var built = false, refreshFn = null;
  function init(containerId) {
    startAlert();
    var host = document.getElementById(containerId || "fastingBox");
    if (!host || built) return;
    built = true;
    var records = load();
    /* إعادة قراءة المحفوظ بعد تصفير خارجي (لوحة «أنت») حتى لا تعيد
       نسخة الذاكرة القديمة الأيام المصفرة عند أول تسجيل جديد */
    refreshFn = function () { records = load(); render(); };

    function render() {
      var today = dateKey(new Date());
      host.textContent = "";
      host.appendChild(el("h2", null, "🌕 متتبع الصيام"));

      var st = stats(records, today);
      var grid = el("div", "plus-grid");
      [["هذا الشهر", st.month], ["هذه السنة", st.year], ["المجموع المسجل", st.total]]
        .forEach(function (pair) {
          var box = el("div", "plus-stat");
          box.appendChild(el("b", null, String(pair[1])));
          box.appendChild(el("span", null, pair[0]));
          grid.appendChild(box);
        });
      host.appendChild(grid);

      // تسجيل يوم
      var row = el("div", "plus-row");
      var dateInput = el("input");
      dateInput.type = "date"; dateInput.value = today; dateInput.max = today;
      dateInput.setAttribute("aria-label", "تاريخ يوم الصيام");
      var typeSelect = el("select");
      typeSelect.setAttribute("aria-label", "نوع الصيام");
      TYPES.forEach(function (t) {
        var o = el("option", null, t); o.value = t; typeSelect.appendChild(o);
      });
      var todayBtn = el("button", null, records[today] ? "✓ صمت اليوم" : "صمت اليوم");
      todayBtn.type = "button";
      todayBtn.setAttribute("aria-pressed", String(!!records[today]));
      todayBtn.addEventListener("click", function () {
        if (records[today]) delete records[today];
        else records[today] = { type: typeSelect.value };
        save(records);
        render();
      });
      var addBtn = el("button", null, "تسجيل اليوم المختار");
      addBtn.type = "button";
      addBtn.addEventListener("click", function () {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) || dateInput.value > today) return;
        records[dateInput.value] = { type: typeSelect.value };
        save(records);
        render();
      });
      row.appendChild(dateInput); row.appendChild(typeSelect);
      host.appendChild(row);
      var row2 = el("div", "plus-row");
      row2.appendChild(todayBtn); row2.appendChild(addBtn);
      host.appendChild(row2);

      // القادم
      host.appendChild(el("h3", null, "أقرب أيام صيام السنة"));
      var up = el("div", "fast-upcoming");
      var list = upcoming(today, 8);
      if (!list.length) up.appendChild(el("span", null, "تعذر حساب التواريخ الهجرية في هذا المتصفح"));
      list.forEach(function (u) {
        up.appendChild(el("span", null,
          (u.inDays === 0 ? "اليوم" : u.inDays === 1 ? "غدًا" : "بعد " + u.inDays + " يومًا") +
          " — " + gregText(u.iso) + " · " + u.labels.join(" و")));
      });
      host.appendChild(up);

      // تنبيه الأيام البيض
      var alert = loadAlert();
      var aRow = el("label", "plus-row");
      var aCheck = el("input");
      aCheck.type = "checkbox"; aCheck.checked = alert.enabled;
      aCheck.style.width = "auto";
      aRow.appendChild(aCheck);
      aRow.appendChild(el("span", null, "تنبيهي مساء اليوم السابق للأيام البيض"));
      var aTime = el("input");
      aTime.type = "time"; aTime.value = alert.time;
      aTime.setAttribute("aria-label", "وقت تنبيه الأيام البيض");
      aRow.appendChild(aTime);
      function persistAlert() {
        saveAlert({ enabled: aCheck.checked, time: aTime.value || "20:00" });
        if (aCheck.checked && "Notification" in root && Notification.permission === "default") {
          try { Notification.requestPermission(); } catch (e) {}
        }
        alertTick();
      }
      aCheck.addEventListener("change", persistAlert);
      aTime.addEventListener("change", persistAlert);
      host.appendChild(aRow);
      // آخر المسجل
      host.appendChild(el("h3", null, "آخر أيام مسجلة"));
      var keys = Object.keys(records).sort().reverse().slice(0, 14);
      if (!keys.length) {
        host.appendChild(el("p", "muted", "لا أيام مسجلة بعد. سجّل أول يوم صيام من الأعلى."));
      } else {
        var ul = el("ul", "fast-list");
        keys.forEach(function (k) {
          var li = el("li");
          var h = hijriOf(k);
          li.appendChild(el("span", null, gregText(k) + " " + k.slice(0, 4) +
            (h && root.DateConverter ? " — " + root.DateConverter._test.hijriText(h) : "")));
          var tag = el("span", "fast-tag", records[k].type);
          li.appendChild(tag);
          var del = el("button", null, "حذف");
          del.type = "button";
          del.setAttribute("aria-label", "حذف تسجيل " + k);
          del.addEventListener("click", function () {
            delete records[k];
            save(records);
            render();
          });
          li.appendChild(del);
          ul.appendChild(li);
        });
        host.appendChild(ul);
      }
    }
    render();
  }

  root.FastingTracker = {
    init: init,
    refresh: function () { if (refreshFn) refreshFn(); },
    _test: { normalize: normalize, stats: stats, upcoming: upcoming,
             isWhiteDayTomorrow: isWhiteDayTomorrow, addDays: addDays }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== prayer/monthly-prayer.js (مزامنة GitHub) ===== */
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
    "Asia/Qatar": 10, "Asia/Kuwait": 9, "Asia/Bahrain": 8, "Asia/Muscat": 8,
    "Asia/Amman": 23, "Africa/Tunis": 18, "Africa/Algiers": 19,
    "Africa/Casablanca": 21, "Europe/Istanbul": 13, "Asia/Kuala_Lumpur": 17,
    "Asia/Jakarta": 20, "Asia/Singapore": 11, "Asia/Karachi": 1,
    "Asia/Dhaka": 1, "Asia/Kolkata": 1, "Asia/Tehran": 7,
    "Europe/Paris": 12, "Europe/Lisbon": 22, "Europe/Moscow": 14,
    "Europe/London": 15 };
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
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Azkar App//Monthly Prayer//AR",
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
        lines.push("DESCRIPTION:" + icsEscape("مواقيت حسابية؛ تحقق من مسجدك المحلي."));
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

  function validCoords(place) {
    if (!place) return null;
    var lat = Number(place.lat), lon = Number(place.lon);
    if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    if (Math.abs(lat - 8.8888888) < 0.000001 && Math.abs(lon - 7.7777777) < 0.000001) return null;
    return { lat:lat, lon:lon };
  }
  function savedPlaceAndMethod() {
    var place = null, method = null, timezone = null, label = "";
    try {
      var info = typeof root.PrayerInfo === "function" ? root.PrayerInfo() : null;
      if (info && info.place) {
        place = info.place; method = info.method || null;
        timezone = info.timezone || place.timezone || null; label = info.label || "";
      }
    } catch (e) {}
    if (!place) {
      try { place = JSON.parse(root.localStorage.getItem("azkar_prayer_place") || "null"); } catch (e) {}
      if (!place) {
        try {
          var city = JSON.parse(root.localStorage.getItem("azkar_city") || "null");
          if (city && city.city) place = { type: "city", city: city.city, country: city.country || "" };
        } catch (e) {}
      }
      if (place && !validCoords(place)) { delete place.lat; delete place.lon; }
      if (place && place.type === "coords" && !validCoords(place)) place = null;
      if (place && place.type === "city" && !place.city) place = null;
      try {
        var saved = root.localStorage.getItem("azkar_prayer_method");
        if (saved && saved !== "auto") method = Number(saved);
      } catch (e) {}
      if (place && place.timezone) timezone = place.timezone;
      if (!method || !timezone) {
        try {
          var cache = JSON.parse(root.localStorage.getItem("azkar_prayer_cache_v2") || "null");
          if (!method && cache && cache.method) method = Number(cache.method);
          if (!timezone && cache && cache.timezone) timezone = cache.timezone;
          if (!method && timezone) method = TZ_METHOD[timezone];
        } catch (e) {}
      }
    }
    return { place: place, method: method || 3, timezone: timezone, label: label };
  }
  function placeLabel(place) {
    if (!place) return "";
    if (place.label) return place.label;
    var parts = [], seen = {};
    [place.locality, place.city, place.region, place.country].forEach(function (part) {
      part = String(part || "").trim();
      var key = part.toLowerCase();
      if (part && !seen[key]) { seen[key] = true; parts.push(part); }
    });
    return parts.length ? parts.join("، ") : "حسب موقعك";
  }
  function calendarUrl(place, method, year, month) {
    var coords = validCoords(place);
    if (coords) {
      return "https://api.aladhan.com/v1/calendar/" + year + "/" + month +
        "?latitude=" + encodeURIComponent(coords.lat) +
        "&longitude=" + encodeURIComponent(coords.lon) + "&method=" + method + "&school=" + schoolParam();
    }
    return "https://api.aladhan.com/v1/calendarByCity/" + year + "/" + month +
      "?city=" + encodeURIComponent(place.city) +
      "&country=" + encodeURIComponent(place.country || "") + "&method=" + method + "&school=" + schoolParam();
  }
  function schoolParam() {
    try { return root.localStorage.getItem("azkar_prayer_school") === "1" ? 1 : 0; }
    catch (e) { return 0; }
  }
  function cacheKey(place, method, year, month) {
    var coords = validCoords(place);
    var id = coords
      ? coords.lat.toFixed(2) + "," + coords.lon.toFixed(2)
      : (place.city + "," + (place.country || "")).toLowerCase();
    return CACHE_PREFIX + year + "-" + pad(month) + "_" + method + "s" + schoolParam() + "_" + id;
  }
  function placeIdentity(pm) {
    if (!pm || !pm.place) return "";
    var coords = validCoords(pm.place);
    return [pm.place.type || "", coords ? coords.lat.toFixed(3) + "," + coords.lon.toFixed(3) : "",
      pm.place.city || "", pm.place.countryCode || pm.place.country || "",
      pm.timezone || "", pm.method || "", schoolParam()].join("|");
  }
  function placeToday(timezone) {
    var now = new Date();
    if (!timezone) return now;
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone:timezone, year:"numeric", month:"2-digit", day:"2-digit"
      }).formatToParts(now);
      var map = {};
      parts.forEach(function (part) { map[part.type] = Number(part.value); });
      if (map.year && map.month && map.day) return new Date(map.year, map.month - 1, map.day, 12);
    } catch (e) {}
    return now;
  }
  function localRows(year, month, pm) {
    var coords = validCoords(pm && pm.place);
    if (!coords || typeof root.PrayerLocalCalc !== "function") return null;
    var lat = coords.lat, lon = coords.lon;
    var rows = [], count = daysInMonth(year, month);
    var hijriFmt = null;
    try {
      hijriFmt = new Intl.DateTimeFormat("ar-u-ca-islamic-umalqura",
        { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    } catch (e) {}
    for (var day = 1; day <= count; day++) {
      var iso = year + "-" + pad(month) + "-" + pad(day);
      var timings = root.PrayerLocalCalc(iso, lat, lon, pm.method,
        schoolParam(), pm.timezone);
      if (!timings) return null;
      var date = new Date(Date.UTC(year, month - 1, day, 12));
      rows.push({
        iso: iso,
        weekday: date.getUTCDay(),
        hijri: hijriFmt ? hijriFmt.format(date) : "",
        timings: timings,
        timezone: pm.timezone || null
      });
    }
    return rows;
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
    var initialPm = savedPlaceAndMethod();
    var now = placeToday(initialPm.timezone);
    var rows = null, label = "", rowsMonth = "", loadSeq = 0;
    var lastPlaceIdentity = placeIdentity(initialPm);

    host.appendChild(el("h2", null, "📆 مواقيت شهر كامل"));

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
    var printBtn = el("button", null, "🖨️ نسخة الجدول للطباعة");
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
      var today = placeToday(savedPlaceAndMethod().timezone);
      var todayIso = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
      rows.forEach(function (r) {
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
        status.textContent = "حدّد موقعك أو أدخل مدينتك أولًا؛ لن نعرض جدول شهر لمدينة عشوائية.";
        return;
      }
      label = pm.label || placeLabel(pm.place);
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
            "";
          if (!navigator.onLine) return;
        }
      } catch (e) {}
      if (!navigator.onLine) {
        var local = localRows(year, month, pm);
        if (local) {
          rows = local; rowsMonth = monthInput.value;
          renderTable();
          status.textContent = "جدول " + month + "/" + year + " — " + label +
            "";
        } else if (!rows) {
          status.textContent = "أنت دون اتصال، ولا توجد إحداثيات محفوظة لحساب جدول شهر " + label + ". اتصل بالنت وحاول تاني.";
        }
        return;
      }
      status.textContent = "جارٍ جلب مواقيت شهر " + month + "/" + year + " — " + label + "…";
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
          var local = localRows(year, month, pm);
          if (local) {
            rows = local; rowsMonth = monthInput.value;
            renderTable();
            status.textContent = "تعذر الوصول للمصدر — حُسب جدول " + month + "/" + year +
              "";
          } else {
            status.textContent = rows
              ? "تعذر التحديث الآن — تُعرض النسخة المحفوظة."
              : "تعذر جلب جدول الشهر. تحقق من الاتصال ثم حاول ثانية.";
          }
        });
    }
    loadBtn.addEventListener("click", load);
    monthInput.addEventListener("change", load);
    icsBtn.addEventListener("click", function () {
      if (!rows) return;
      download("prayer-times-" + rowsMonth + ".ics",
        buildIcs(rows, label, sunriseCheck.checked), "text/calendar;charset=utf-8");
      status.textContent = "نُزّل ملف التقويم. افتحه ليُضاف إلى تقويم هاتفك.";
    });
    csvBtn.addEventListener("click", function () {
      if (!rows) return;
      download("prayer-times-" + rowsMonth + ".csv",
        buildCsv(rows), "text/csv;charset=utf-8");
    });
    printBtn.addEventListener("click", function () {
      downloadPrintable(host, "prayer-times-" + rowsMonth + ".html");
    });
    function downloadPrintable(host, filename) {
    var card = host.closest(".panel") || host;
    var clone = card.cloneNode(true);
    clone.querySelectorAll(".wird-goal").forEach(function (b) {
      var d = document.createElement("div");
      d.className = "wird-goal"; d.innerHTML = b.innerHTML; b.replaceWith(d);
    });
    clone.querySelectorAll("button,input,select").forEach(function (n) { n.remove(); });
    var html = "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">" +
      "<title>رفيق المؤمن</title><style>body{font-family:sans-serif;margin:24px;color:#000}" +
      "table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;text-align:center}" +
      ".wird-goal{display:flex;gap:10px;border:1px solid #999;border-radius:10px;padding:10px;margin:6px 0}" +
      "</style></head><body>" + clone.innerHTML + "</body></html>";
    var url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }
    root.addEventListener("azkar:location-updated", function () {
      var identity = placeIdentity(savedPlaceAndMethod());
      if (identity === lastPlaceIdentity) return;
      lastPlaceIdentity = identity;
      rows = null; label = ""; rowsMonth = "";
      renderTable();
      [icsBtn, csvBtn, printBtn].forEach(function (b) { b.disabled = true; });
      load();
    });
    load(); // الشهر الحالي فورًا عند أول فتح
  }

  root.MonthlyPrayer = {
    init: init,
    _test: { parseCalendar: parseCalendar, buildIcs: buildIcs, buildCsv: buildCsv,
             zonedEpoch: zonedEpoch, calendarUrl: calendarUrl, daysInMonth: daysInMonth }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== tools/backup.js (مزامنة GitHub) ===== */
// النسخ الاحتياطي المحلي: تصدير بيانات المستخدم من هذا المتصفح إلى ملف،
// واستيرادها في متصفح أو جهاز آخر، بلا حساب وبلا إرسال لأي خادم.
// تشبيه بسيط: صورة من دفترك تحملها معك؛ من يملك الملف يملك ما فيه، فاحفظه عندك.
// تنبيه خصوصية صريح: الملف قد يضم مكان المواقيت المحفوظ وإعداداتك ومتابعاتك،
// لذلك لا يُنشأ ولا يُستورد إلا بضغطة منك، وكاش النصوص الكبير مستثنى افتراضيًا.
(function (root) {
  "use strict";

  var FORMAT = "azkar-backup";
  var VERSION = 1;
  var MAX_BYTES = 5 * 1024 * 1024;
  // كاش نصوص يُعاد جلبه من مصادره، فلا حاجة لحمله في النسخة إلا بطلب صريح
  var CACHE_RE = /^azkar_(surah_|tafsir_|riyad_|qsearch_|hadith_cache|monthly_prayer|hijri_calendar|ramadan_imsakiya|ramadan_cache|prayer_cache|quran_offline_meta|shell_)/;

  function isAzkarKey(key) {
    return typeof key === "string" && /^azkar_[A-Za-z0-9_:\-]{1,140}$/.test(key);
  }
  function isCacheKey(key) { return CACHE_RE.test(key); }

  function collect(storage, includeCache) {
    var data = {};
    for (var i = 0; i < storage.length; i++) {
      var key = storage.key(i);
      if (!isAzkarKey(key)) continue;
      if (!includeCache && isCacheKey(key)) continue;
      var value = storage.getItem(key);
      if (typeof value === "string") data[key] = value;
    }
    return data;
  }
  function buildBackup(storage, includeCache, nowMs) {
    return {
      format: FORMAT,
      version: VERSION,
      exportedAt: new Date(nowMs || Date.now()).toISOString(),
      includeCache: !!includeCache,
      data: collect(storage, includeCache)
    };
  }
  // التحقق قبل أي كتابة: صيغة صحيحة، مفاتيح البرنامج فقط، قيم نصية، وحجم معقول.
  // مفاتيح مثل __proto__ مرفوضة حتى لا تلوث كائنات جافاسكريبت.
  function validateBackup(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { ok: false, error: "الملف ليس نسخة احتياطية صالحة." };
    if (obj.format !== FORMAT) return { ok: false, error: "هذا الملف ليس من هذا البرنامج." };
    if (Number(obj.version) !== VERSION) return { ok: false, error: "إصدار النسخة غير مدعوم في هذه النسخة من البرنامج." };
    var topKeys = Object.keys(obj);
    for (var t = 0; t < topKeys.length; t++) {
      if (["format", "version", "exportedAt", "includeCache", "data"].indexOf(topKeys[t]) === -1) {
        return { ok: false, error: "الملف ليس نسخة احتياطية صالحة من البرنامج، فرفضناه كله." };
      }
    }
    if (obj.exportedAt != null && (typeof obj.exportedAt !== "string" || obj.exportedAt.length > 40)) {
      return { ok: false, error: "الملف ليس نسخة احتياطية صالحة من البرنامج، فرفضناه كله." };
    }
    if (obj.includeCache != null && typeof obj.includeCache !== "boolean") {
      return { ok: false, error: "الملف ليس نسخة احتياطية صالحة من البرنامج، فرفضناه كله." };
    }
    if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) {
      return { ok: false, error: "النسخة بلا بيانات." };
    }
    var keys = Object.keys(obj.data);
    if (!keys.length) return { ok: false, error: "النسخة فارغة." };
    if (keys.length > 500) return { ok: false, error: "النسخة أكبر من المعقول، فرفضناها احتياطًا." };
    var total = 0;
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (!isAzkarKey(key) || key === "__proto__" || key === "constructor") {
        return { ok: false, error: "الملف ليس نسخة احتياطية صالحة من البرنامج، فرفضناه كله." };
      }
      if (typeof obj.data[key] !== "string" || obj.data[key].length > 2 * 1024 * 1024) {
        return { ok: false, error: "في النسخة قيمة غير نصية، فرفضناها كلها." };
      }
      total += key.length + obj.data[key].length;
      if (total > MAX_BYTES) return { ok: false, error: "النسخة أكبر من 5 ميغابايت، فرفضناها احتياطًا." };
    }
    return { ok: true, keys: keys, bytes: total,
      exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : "" };
  }
  // الاستيراد: «دمج» يكتب مفاتيح النسخة فوق الحالية ويبقي الباقي،
  // و«استبدال» يمسح مفاتيح البرنامج الحالية أولًا. يرجع عدد ما كُتب.
  function applyBackup(storage, obj, mode) {
    var check = validateBackup(obj);
    if (!check.ok) return check;
    // لقطة قبل أي مسح/كتابة: فشل في المنتصف (امتلاء تخزين) يعيد القديم كما كان
    var snapshot = {};
    for (var i = 0; i < storage.length; i++) {
      var k0 = storage.key(i);
      if (isAzkarKey(k0)) snapshot[k0] = storage.getItem(k0);
    }
    try {
      if (mode === "replace") {
        Object.keys(snapshot).forEach(function (k) { storage.removeItem(k); });
      }
      var written = 0;
      check.keys.forEach(function (key) {
        storage.setItem(key, obj.data[key]);
        written++;
      });
      return { ok: true, written: written };
    } catch (e) {
      try {
        for (var j = storage.length - 1; j >= 0; j--) {
          var k1 = storage.key(j);
          if (isAzkarKey(k1) && !(k1 in snapshot)) storage.removeItem(k1);
        }
        Object.keys(snapshot).forEach(function (k) { storage.setItem(k, snapshot[k]); });
      } catch (e2) {}
      return { ok: false, error: "تعذر الاستيراد (قد تكون مساحة التخزين ممتلئة)، فأعدنا بياناتك السابقة كما كانت." };
    }
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "backupBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "💾 النسخ الاحتياطي"));
    var status = el("p", "muted small plus-status");
    status.setAttribute("role", "status");

    var cacheRow = el("label", "plus-row");
    var cacheCheck = el("input");
    cacheCheck.type = "checkbox"; cacheCheck.style.width = "auto";
    cacheRow.appendChild(cacheCheck);
    cacheRow.appendChild(el("span", null, "تضمين النصوص المحمّلة أيضًا (ملف أكبر)"));
    host.appendChild(cacheRow);

    var exportBtn = el("button", null, "⬇️ تصدير نسخة احتياطية");
    exportBtn.type = "button";
    exportBtn.addEventListener("click", function () {
      var backup = buildBackup(root.localStorage, cacheCheck.checked);
      var count = Object.keys(backup.data).length;
      var blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      var d = new Date();
      function pad(n) { return String(n).padStart(2, "0"); }
      a.href = url;
      a.download = "azkar-backup-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      status.textContent = "نُزّلت نسخة فيها " + count + " عنصرًا من بياناتك. احفظها عندك، فمن يملكها يرى ما فيها." +
        (blob.size > MAX_BYTES
          ? " تنبيه: الملف أكبر من حد الاستيراد (5 ميغابايت) فلن يقبله الاستيراد؛ صدّر بلا النصوص المحمّلة."
          : "");
    });
    host.appendChild(exportBtn);

    host.appendChild(el("h3", null, "استيراد نسخة"));
    var modeRow = el("div", "plus-row");
    var modeSelect = el("select");
    modeSelect.setAttribute("aria-label", "طريقة الاستيراد");
    [["merge", "دمج: اكتب فوق الحالي وأبقِ الباقي"],
     ["replace", "استبدال: امسح الحالي أولًا ثم استورد"]].forEach(function (pair) {
      var o = el("option", null, pair[1]); o.value = pair[0]; modeSelect.appendChild(o);
    });
    modeRow.appendChild(modeSelect);
    host.appendChild(modeRow);

    var fileInput = el("input");
    fileInput.type = "file";
    fileInput.accept = "application/json,.json";
    fileInput.setAttribute("aria-label", "اختر ملف النسخة الاحتياطية");
    host.appendChild(fileInput);

    var pending = null, armed = false;
    var importBtn = el("button", null, "⬆️ استيراد النسخة المختارة");
    importBtn.type = "button";
    importBtn.disabled = true;
    fileInput.addEventListener("change", function () {
      pending = null; armed = false; importBtn.disabled = true;
      importBtn.textContent = "⬆️ استيراد النسخة المختارة";
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!/\.json$/i.test(file.name || "")) {
        status.textContent = "اختر ملف نسخة احتياطية بصيغة JSON.";
        return;
      }
      if (file.size > MAX_BYTES) {
        status.textContent = "الملف أكبر من 5 ميغابايت، فرفضناه احتياطًا.";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var obj = null;
        try { obj = JSON.parse(String(reader.result || "")); } catch (e) {}
        var check = validateBackup(obj);
        if (!check.ok) { status.textContent = check.error; return; }
        pending = obj;
        importBtn.disabled = false;
        status.textContent = "نسخة صالحة فيها " + check.keys.length + " عنصرًا" +
          (check.exportedAt ? "، صُدّرت في " + check.exportedAt.slice(0, 10) : "") +
          ". اختر طريقة الاستيراد ثم اضغط الزر.";
      };
      reader.onerror = function () { status.textContent = "تعذر قراءة الملف."; };
      reader.readAsText(file);
    });
    importBtn.addEventListener("click", function () {
      if (!pending) return;
      if (!armed) {
        armed = true;
        importBtn.textContent = modeSelect.value === "replace"
          ? "سيُمسح الحالي أولًا — اضغط ثانية للتأكيد"
          : "اضغط ثانية لتأكيد الدمج";
        return;
      }
      try {
        var result = applyBackup(root.localStorage, pending, modeSelect.value);
        if (!result.ok) { status.textContent = result.error; return; }
        if (root.cancelPendingSaves) root.cancelPendingSaves();
        status.textContent = "استُوردت " + result.written + " عناصر. يُعاد تحميل البرنامج الآن لتطبيقها…";
        setTimeout(function () { root.location.reload(); }, 900);
      } catch (e) {
        status.textContent = "تعذر الاستيراد: قد تكون مساحة التخزين ممتلئة. جرّب الدمج بلا النصوص المحمّلة.";
      }
    });
    host.appendChild(importBtn);
    host.appendChild(status);
  }

  root.AzkarBackup = {
    init: init,
    _test: { buildBackup: buildBackup, validateBackup: validateBackup,
             applyBackup: applyBackup, isCacheKey: isCacheKey }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== ui/power-saver.js (مزامنة GitHub) ===== */
// وضع توفير الطاقة والبيانات + حالة العمل دون اتصال.
// بصدق: هذا الوضع يخفف ما يتحكم فيه البرنامج فعلًا — الحركة والزجاج الضبابي
// والظلال — ولا يستطيع إيقاف مؤقتات المتصفح أو جلب المواقيت نفسه.
// إن فعّلت «توفير البيانات» في متصفحك (Save-Data) نقترح الوضع ولا نفرضه.
(function (root) {
  "use strict";

  var KEY = "azkar_power_saver_v1";

  function isEnabled() {
    try { return root.localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function apply(on) {
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.toggle("azkar-saver", !!on);
    }
    return !!on;
  }
  function setEnabled(on) {
    try { root.localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    return apply(on);
  }
  function saveDataHint() {
    try {
      return !!(root.navigator && root.navigator.connection &&
        root.navigator.connection.saveData);
    } catch (e) { return false; }
  }
  // ما هو محفوظ على الجهاز فعلًا للعمل دون اتصال؟ نعدّ ولا نخمن.
  function offlineStatus(storage) {
    var surahs = 0, monthly = 0, bytes = 0;
    var prayerDate = null, hadithSources = 0;
    for (var i = 0; i < storage.length; i++) {
      var key = storage.key(i);
      if (!key || key.indexOf("azkar") !== 0) continue;
      var value = storage.getItem(key) || "";
      bytes += key.length + value.length;
      if (/^azkar_surah_\d+$/.test(key)) surahs++;
      if (key.indexOf("azkar_monthly_prayer_v1_") === 0) monthly++;
      if (key.indexOf("azkar_hadith_cache") === 0) hadithSources++;
      if (key === "azkar_prayer_cache_v2") {
        try { prayerDate = JSON.parse(value).dateISO || null; } catch (e) {}
      }
    }
    return { surahs: surahs, monthlyMonths: monthly, hadithCacheKeys: hadithSources,
             prayerDate: prayerDate, approxBytes: bytes };
  }
  function fmtBytes(n) {
    if (n < 1024) return n + " بايت";
    if (n < 1024 * 1024) return Math.round(n / 102.4) / 10 + " كيلوبايت";
    return Math.round(n / 104857.6) / 10 + " ميغابايت";
  }

  // تطبيق فوري عند تحميل الملف حتى لا تومض الحركة قبل التهيئة
  apply(isEnabled());

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "powerSaverBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "🔋 توفير الطاقة"));

    var row = el("label", "plus-row");
    var check = el("input");
    check.type = "checkbox"; check.checked = isEnabled(); check.style.width = "auto";
    row.appendChild(check);
    row.appendChild(el("span", null, "تفعيل وضع توفير الطاقة والبيانات"));
    host.appendChild(row);
    var status = el("p", "muted small plus-status");
    status.setAttribute("role", "status");
    check.addEventListener("change", function () {
      setEnabled(check.checked);
      status.textContent = check.checked
        ? "الوضع مفعّل: حركة وظلال أقل، وكل الأقسام تعمل كما هي."
        : "الوضع متوقف: رجعت الحركة والزجاج كما كانا.";
    });
    host.appendChild(status);

    // بطارية الجهاز إن أتاحها المتصفح (كروم غالبًا)، وغيابها يُقال بصراحة
    var batteryLine = el("p", "muted small");
    host.appendChild(batteryLine);
    if (root.navigator && root.navigator.getBattery) {
      root.navigator.getBattery().then(function (battery) {
        function paint() {
          batteryLine.textContent = "بطارية الجهاز الآن: " +
            Math.round(battery.level * 100) + "%" +
            (battery.charging ? " (تُشحن)" : " (لا تُشحن)") + ".";
        }
        battery.addEventListener("levelchange", paint);
        battery.addEventListener("chargingchange", paint);
        paint();
      }).catch(function () {
        batteryLine.textContent = "المتصفح لا يتيح قراءة بطارية الجهاز هنا.";
      });
    } else {
      batteryLine.textContent = "المتصفح لا يتيح قراءة بطارية الجهاز هنا.";
    }

    host.appendChild(el("h3", null, "المحفوظ على جهازك"));
    var off = offlineStatus(root.localStorage);
    var grid = el("div", "plus-grid");
    [["سور محفوظة", off.surahs + " / 114"],
     ["شهور مواقيت محفوظة", String(off.monthlyMonths)],
     ["حجم بيانات البرنامج", fmtBytes(off.approxBytes)]].forEach(function (pair) {
      var box = el("div", "plus-stat");
      box.appendChild(el("b", null, pair[1]));
      box.appendChild(el("span", null, pair[0]));
      grid.appendChild(box);
    });
    host.appendChild(grid);
  }

  root.PowerSaver = {
    init: init, isEnabled: isEnabled, setEnabled: setEnabled,
    _test: { offlineStatus: offlineStatus, fmtBytes: fmtBytes, saveDataHint: saveDataHint }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== ui/quick-search.js (مزامنة GitHub) ===== */
// البحث السريع: اكتب اسم قسم أو سورة واذهب إليه بضغطة،
// أو اضغط Ctrl+K (أو /) من أي مكان. الفهرس من شريط الأيقونات نفسه
// وقائمة السور المحلية، فلا يتقادم عند إضافة أقسام جديدة للشريط.
(function (root) {
  "use strict";

  function norm(t) {
    return String(t || "")
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .trim().toLowerCase();
  }
  // ترتيب النتائج: يبدأ بالعبارة، ثم يحويها، ثم يحوي كل كلماتها
  function score(query, label) {
    var q = norm(query), l = norm(label);
    if (!q) return 1;
    if (l.indexOf(q) === 0) return 3;
    if (l.indexOf(q) >= 0) return 2;
    var words = q.split(/\s+/);
    return words.every(function (w) { return l.indexOf(w) >= 0; }) ? 1 : 0;
  }
  function searchEntries(entries, query, limit) {
    return entries
      .map(function (e) { return { entry: e, s: score(query, e.label + " " + (e.hint || "")) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, limit || 12)
      .map(function (r) { return r.entry; });
  }

  function buildEntries() {
    var entries = [];
    /* كل الأقسام والأدوات من بياناتها مباشرة، حتى اللي اتنقل من
       الرئيسية للإعدادات والسمات والقرآن والصلاة وأنت يفضل يتلاقى هنا */
    (root.CATS || []).forEach(function (c) {
      entries.push({
        label: c.title || c.label, hint: "أذكار",
        go: function () { if (root.openCategory) root.openCategory(c.id); }
      });
    });
    (root.EXTRA_TABS || []).forEach(function (t) {
      if (t.view === "more") return;
      entries.push({
        label: t.label, hint: "قسم في البرنامج",
        go: function () { if (root.showView) root.showView(t.view); }
      });
    });
    (root.TOP_SHORTCUTS || []).forEach(function (t) {
      entries.push({ label: t.label, hint: "قسم في البرنامج", go: t.open });
    });
    (root.SURAHS || []).forEach(function (s) {
      entries.push({
        label: "سورة " + s.name,
        hint: "المصحف — " + s.ayahs + " آية · رقم " + s.n,
        go: function () {
          if (root.AzkarApp) root.AzkarApp.show("quran");
          if (root.Quran) root.Quran.openSurah(s.n, 1);
        }
      });
    });
    return entries;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false, inputEl = null;
  function init(containerId) {
    var host = document.getElementById(containerId || "quickSearchBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "⚡ بحث سريع"));

    inputEl = el("input");
    inputEl.type = "search";
    inputEl.placeholder = "ابحث عن قسم أو سورة…";
    inputEl.setAttribute("aria-label", "البحث السريع في الأقسام والسور");
    host.appendChild(inputEl);
    var list = el("ul", "qs-results");
    host.appendChild(list);

    var entriesCache = null;
    function render() {
      if (!entriesCache) entriesCache = buildEntries();
      var results = searchEntries(entriesCache, inputEl.value, 12);
      list.textContent = "";
      if (!results.length) {
        list.appendChild(el("li", "muted", "لا نتيجة مطابقة. جرّب كلمة أقصر."));
        return;
      }
      results.forEach(function (entry) {
        var li = el("li");
        var btn = el("button");
        btn.type = "button";
        btn.appendChild(el("span", null, entry.label));
        btn.appendChild(el("small", null, entry.hint));
        btn.addEventListener("click", entry.go);
        li.appendChild(btn);
        list.appendChild(li);
      });
    }
    var qsRaf = 0;
    inputEl.addEventListener("input", function () {
      if (qsRaf) return;
      qsRaf = requestAnimationFrame(function(){ qsRaf = 0; render(); });
    }, { passive: true });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = list.querySelector("button");
        if (first) first.click();
      }
    });
    render();
  }
  function open() {
    // بحث سريع مكانه بقى في صفحة بحث التطبيق، ويتفتح كصفحة مستقلة
    // حتى يبقى الرجوع خطوة خطوة زي أي قسم
    if (root.openFeature) root.openFeature("featQuick");
    setTimeout(function () { if (inputEl) inputEl.focus(); }, 120);
  }
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement && document.activeElement.tagName;
      var typing = /INPUT|TEXTAREA|SELECT/.test(tag || "");
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        open();
      }
    });
  }

  root.QuickSearch = {
    init: init, open: open,
    _test: { norm: norm, score: score, searchEntries: searchEntries }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== quran/reading-modes.js (مزامنة GitHub) ===== */
// أوضاع قراءة المصحف: متصل كالمصحف، أو آية آية، أو تركيز يخفت ما حول الآية الجارية،
// مع تباعد أسطر وإخفاء أرقام الآيات وإيقاف التمرير التلقائي والذهاب لآية برقمها.
// بصدق: لا تلوين تجويد هنا؛ لم نجد مصدرًا موثقًا حرًا نتحقق منه حرفًا حرفًا،
// وتلوين خاطئ في المصحف أخطر من غيابه، فتركناه حتى يتوفر مصدر موثق.
(function (root) {
  "use strict";

  var KEY = "azkar_quran_reading_v1";
  var MODES = ["mushaf", "per-ayah", "focus"];
  var SPACING = ["compact", "normal", "wide"];

  function normalize(raw) {
    var s = { mode: "mushaf", spacing: "normal", hideNums: false, autoScroll: true };
    if (!raw || typeof raw !== "object") return s;
    if (MODES.indexOf(raw.mode) >= 0) s.mode = raw.mode;
    if (SPACING.indexOf(raw.spacing) >= 0) s.spacing = raw.spacing;
    s.hideNums = !!raw.hideNums;
    s.autoScroll = raw.autoScroll !== false;
    return s;
  }
  function load() {
    try { return normalize(JSON.parse(root.localStorage.getItem(KEY) || "null")); }
    catch (e) { return normalize(null); }
  }
  function save(s) {
    try { root.localStorage.setItem(KEY, JSON.stringify(normalize(s))); } catch (e) {}
  }
  var settings = load();
  function apply() {
    var box = typeof document !== "undefined" && document.getElementById("ayahs");
    if (!box) return;
    box.classList.toggle("reading-per-ayah", settings.mode === "per-ayah");
    box.classList.toggle("reading-focus", settings.mode === "focus");
    box.classList.toggle("reading-hide-nums", settings.hideNums);
    box.classList.toggle("reading-wide", settings.spacing === "wide");
    box.classList.toggle("reading-compact", settings.spacing === "compact");
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "readingModesBox");
    if (!host || built) return;
    built = true;
    host.className = "reading-modes";
    host.appendChild(el("h3", null, "📖 أوضاع القراءة"));

    var modeRow = el("div", "plus-row");
    modeRow.setAttribute("aria-label", "وضع قراءة المصحف");
    [["mushaf", "متصل كالمصحف"], ["per-ayah", "آية آية"], ["focus", "تركيز مع التلاوة"]]
      .forEach(function (pair) {
        var btn = el("button", null, pair[1]);
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(settings.mode === pair[0]));
        btn.addEventListener("click", function () {
          settings.mode = pair[0];
          save(settings);
          apply();
          modeRow.querySelectorAll("button").forEach(function (b) {
            b.setAttribute("aria-pressed", String(b === btn));
          });
        });
        modeRow.appendChild(btn);
      });
    host.appendChild(modeRow);

    var row = el("div", "plus-row");
    var spacingLabel = el("label", null, "تباعد الأسطر");
    var spacing = el("select");
    spacing.setAttribute("aria-label", "تباعد أسطر المصحف");
    [["compact", "مضغوط"], ["normal", "عادي"], ["wide", "واسع"]].forEach(function (pair) {
      var o = el("option", null, pair[1]); o.value = pair[0]; spacing.appendChild(o);
    });
    spacing.value = settings.spacing;
    spacing.addEventListener("change", function () {
      settings.spacing = spacing.value;
      save(settings);
      apply();
    });
    spacingLabel.appendChild(spacing);
    row.appendChild(spacingLabel);
    host.appendChild(row);

    [["hideNums", "إخفاء أرقام الآيات"],
     ["autoScroll", "التمرير التلقائي مع الآية الجارية"]].forEach(function (pair) {
      var label = el("label", "plus-row");
      var check = el("input");
      check.type = "checkbox";
      check.checked = !!settings[pair[0]];
      check.style.width = "auto";
      check.addEventListener("change", function () {
        settings[pair[0]] = check.checked;
        save(settings);
        apply();
      });
      label.appendChild(check);
      label.appendChild(el("span", null, pair[1]));
      host.appendChild(label);
    });

    // الذهاب لآية برقمها داخل السورة المفتوحة
    var jumpRow = el("div", "plus-row");
    var jumpInput = el("input");
    jumpInput.type = "number"; jumpInput.min = "1";
    jumpInput.placeholder = "رقم الآية";
    jumpInput.setAttribute("aria-label", "رقم الآية للذهاب إليها");
    var jumpBtn = el("button", null, "اذهب إلى الآية");
    jumpBtn.type = "button";
    var jumpStatus = el("p", "muted small plus-status");
    jumpStatus.setAttribute("role", "status");
    jumpBtn.addEventListener("click", function () {
      var n = Number(jumpInput.value);
      var box = document.getElementById("ayahs");
      var target = box && n >= 1
        ? box.querySelector('[data-ayah="' + n + '"]') : null;
      if (!target) {
        jumpStatus.textContent = "لا توجد آية بهذا الرقم في السورة المفتوحة.";
        return;
      }
      jumpStatus.textContent = "";
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      target.classList.add("playing");
      setTimeout(function () { target.classList.remove("playing"); }, 1600);
    });
    jumpRow.appendChild(jumpInput); jumpRow.appendChild(jumpBtn);
    host.appendChild(jumpRow);
    host.appendChild(jumpStatus);

    apply();
  }

  root.QuranReadingModes = {
    init: init,
    apply: apply,
    autoScroll: function () { return settings.autoScroll; },
    getSettings: function () { return normalize(settings); },
    _test: { normalize: normalize }
  };
})(typeof window !== "undefined" ? window : globalThis);

/* ===== offline.js: العمل دون اتصال، والنصوص على الجهاز، والصوت بالإنترنت فقط =====
   أول فتح يحتاج نت مرة واحدة. بعدها الأساسيات المدمجة تعمل دون اتصال،
   والمواقيت والقبلة تُحسبان محليًا، ونص المصحف والأحاديث تُحمَّل باختيار
   المستخدم مصدرًا مصدرًا. لا يُحمَّل أي صوت أبدًا حتى لا تكبر مساحة البرنامج. */
window.AzkarOffline = (function () {
  "use strict";
  var SHELL_CACHE = "azkar-shell-v1";
  var SHELL_VERSION = "discover-pages-v3-2026-12-21";
  var built = false;
  var swState = "unknown"; /* active | blocked | unsupported */
  var shellBusy = false;

  function $(id) { return document.getElementById(id); }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (!n) return "";
    if (n < 1024) return n + " بايت";
    if (n < 1024 * 1024) return Math.round(n / 102.4) / 10 + " كيلوبايت";
    return Math.round(n / 104857.6) / 10 + " ميغابايت";
  }
  function fmtDate(ms) {
    if (!ms) return "";
    try {
      return new Date(ms).toLocaleDateString("ar-EG",
        { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return ""; }
  }
  function persistStorage() {
    try {
      if (navigator.storage && navigator.storage.persist) {
        return navigator.storage.persist().catch(function () { return false; });
      }
    } catch (e) {}
    return Promise.resolve(false);
  }

  var lastOnlineState = null;
  function paintConnection() {
    var online = navigator.onLine;
    var dot = $("profileNetDot");
    if (dot) dot.classList.toggle("offline", !online);
    /* تنبيه صغير ثانيتين فقط عند تغيّر الاتصال، فوق لوحة التحكم
       السفلية ولا يغطيها ولا يحجب اللمس عنها أبدًا. */
    if (lastOnlineState !== null && lastOnlineState !== online &&
        window.AzkarApp && AzkarApp.toast) {
      AzkarApp.toast(online ? "رجع الاتصال بالإنترنت" :
        "غير متصل بالإنترنت — الأساسيات تعمل دون اتصال");
    }
    lastOnlineState = online;
  }

  function tryServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      swState = "unsupported";
      return Promise.resolve(false);
    }
    return navigator.serviceWorker.register("data:application/javascript;base64,LyogU2VydmljZSBXb3JrZXIg2YTYqNix2YbYp9mF2Kwg2KfZhNij2LDZg9in2LEg2KXZhiDYs9mF2K3YqiDYqNmK2KbYqSDYp9mE2LnYsdi2INio2KrYtNi62YrZhNmHINmF2YYg2KzYsNixINin2YTYtdmB2K3YqS4KICAg2YrYrdmB2Lgg2YfZitmD2YQg2KfZhNio2LHZhtin2YXYrCDZiNin2YTYrti32YjYtyDZiNmG2LXZiNi1INin2YTZhdi12K3ZgS/Yp9mE2KPYrdin2K/ZitirINin2YTYqtmKINis2Y/ZhNio2KrYjAogICDZiNmE2Kcg2YrYrdmB2Lgg2KPZiiDYtdmI2Kog2KPYqNiv2YvYpzog2KfZhNiq2YTYp9mI2Kkg2YjYp9mE2KPYsNmD2KfYsSDZiNin2YTYo9iw2KfZhiDYqNirINiu2KfYsdis2Yog2KjYp9mE2KXZhtiq2LHZhtiqINmB2YLYty4gKi8KdmFyIFNIRUxMX0NBQ0hFID0gImF6a2FyLXNoZWxsLXYxIjsKdmFyIFRFWFRfQ0FDSEUgPSAiYXprYXItdGV4dHMtc3ctdjEiOwp2YXIgU0hFTExfVVJMUyA9IFsiLi8iLCAiaW5kZXguaHRtbCJdOwoKZnVuY3Rpb24gaXNBdWRpbyh1cmwpIHsKICByZXR1cm4gL1wubXAzKCR8XD8pL2kudGVzdCh1cmwucGF0aG5hbWUpIHx8CiAgICAvKF58XC4pZXZlcnlheWFoXC5jb20kL2kudGVzdCh1cmwuaG9zdG5hbWUpIHx8CiAgICAvKF58XC4paGlzbm11c2xpbVwuY29tJC9pLnRlc3QodXJsLmhvc3RuYW1lKSB8fAogICAgKHVybC5ob3N0bmFtZSA9PT0gImNkbi5hbGFkaGFuLmNvbSIgJiYgL1wvYXVkaW9cLy8udGVzdCh1cmwucGF0aG5hbWUpKTsKfQpmdW5jdGlvbiBpc1RleHRBcGkodXJsKSB7CiAgcmV0dXJuIHVybC5ob3N0bmFtZSA9PT0gImFwaS5hbHF1cmFuLmNsb3VkIiB8fAogICAgdXJsLmhvc3RuYW1lID09PSAiY2RuLmpzZGVsaXZyLm5ldCIgfHwKICAgIHVybC5ob3N0bmFtZSA9PT0gImFwaS5pc2xhbWljLmFwcCI7Cn0KZnVuY3Rpb24gaXNGb250KHVybCkgewogIHJldHVybiB1cmwuaG9zdG5hbWUgPT09ICJmb250cy5nb29nbGVhcGlzLmNvbSIgfHwKICAgIHVybC5ob3N0bmFtZSA9PT0gImZvbnRzLmdzdGF0aWMuY29tIjsKfQoKc2VsZi5hZGRFdmVudExpc3RlbmVyKCJpbnN0YWxsIiwgZnVuY3Rpb24gKGV2ZW50KSB7CiAgZXZlbnQud2FpdFVudGlsKAogICAgY2FjaGVzLm9wZW4oU0hFTExfQ0FDSEUpLnRoZW4oZnVuY3Rpb24gKGNhY2hlKSB7CiAgICAgIHJldHVybiBQcm9taXNlLmFsbChTSEVMTF9VUkxTLm1hcChmdW5jdGlvbiAodXJsKSB7CiAgICAgICAgcmV0dXJuIGZldGNoKHVybCwgeyBjYWNoZTogInJlbG9hZCIgfSkudGhlbihmdW5jdGlvbiAocmVzKSB7CiAgICAgICAgICBpZiAocmVzICYmIHJlcy5vaykgcmV0dXJuIGNhY2hlLnB1dCh1cmwsIHJlcy5jbG9uZSgpKTsKICAgICAgICB9KS5jYXRjaChmdW5jdGlvbiAoKSB7fSk7CiAgICAgIH0pKTsKICAgIH0pLnRoZW4oZnVuY3Rpb24gKCkgeyByZXR1cm4gc2VsZi5za2lwV2FpdGluZygpOyB9KQogICk7Cn0pOwoKc2VsZi5hZGRFdmVudExpc3RlbmVyKCJhY3RpdmF0ZSIsIGZ1bmN0aW9uIChldmVudCkgewogIGV2ZW50LndhaXRVbnRpbCgKICAgIGNhY2hlcy5rZXlzKCkudGhlbihmdW5jdGlvbiAoa2V5cykgewogICAgICByZXR1cm4gUHJvbWlzZS5hbGwoa2V5cy5maWx0ZXIoZnVuY3Rpb24gKGtleSkgewogICAgICAgIHJldHVybiBrZXkuaW5kZXhPZigiYXprYXItc2hlbGwtIikgPT09IDAgJiYga2V5ICE9PSBTSEVMTF9DQUNIRTsKICAgICAgfSkubWFwKGZ1bmN0aW9uIChrZXkpIHsgcmV0dXJuIGNhY2hlcy5kZWxldGUoa2V5KTsgfSkpOwogICAgfSkudGhlbihmdW5jdGlvbiAoKSB7IHJldHVybiBzZWxmLmNsaWVudHMuY2xhaW0oKTsgfSkKICApOwp9KTsKCi8qINin2YTYtti62Lcg2LnZhNmJINil2LTYudin2LEg2KfZhNij2LDYp9mGL9in2YTYqtiw2YPZitixINmK2YHYqtitINin2YTZgtiz2YUg2KfZhNi12K3ZititINiv2KfYrtmEINin2YTYqti32KjZitmC2IwKICAg2YjZitix2YPZkdiyINi52YTZiSDYp9mE2YbYp9mB2LDYqSDYp9mE2YXZgdiq2YjYrdipINio2K/ZhCDZgdiq2K0g2YbYs9iu2Kkg2KvYp9mG2YrYqS4gKi8Kc2VsZi5hZGRFdmVudExpc3RlbmVyKCJub3RpZmljYXRpb25jbGljayIsIGZ1bmN0aW9uIChldmVudCkgewogIGV2ZW50Lm5vdGlmaWNhdGlvbi5jbG9zZSgpOwogIHZhciB0YXJnZXQgPSAoZXZlbnQubm90aWZpY2F0aW9uLmRhdGEgJiYgZXZlbnQubm90aWZpY2F0aW9uLmRhdGEudXJsKSB8fCAiLi8/Z289cHJheWVyIjsKICBldmVudC53YWl0VW50aWwoCiAgICBjbGllbnRzLm1hdGNoQWxsKHsgdHlwZTogIndpbmRvdyIsIGluY2x1ZGVVbmNvbnRyb2xsZWQ6IHRydWUgfSkudGhlbihmdW5jdGlvbiAobGlzdCkgewogICAgICBmb3IgKHZhciBpID0gMDsgaSA8IGxpc3QubGVuZ3RoOyBpKyspIHsKICAgICAgICB2YXIgY2xpZW50ID0gbGlzdFtpXTsKICAgICAgICBpZiAoImZvY3VzIiBpbiBjbGllbnQpIHsKICAgICAgICAgIGlmICgibmF2aWdhdGUiIGluIGNsaWVudCkgewogICAgICAgICAgICByZXR1cm4gY2xpZW50Lm5hdmlnYXRlKHRhcmdldCkudGhlbihmdW5jdGlvbiAoYykgewogICAgICAgICAgICAgIHJldHVybiAoYyB8fCBjbGllbnQpLmZvY3VzKCk7CiAgICAgICAgICAgIH0pLmNhdGNoKGZ1bmN0aW9uICgpIHsgcmV0dXJuIGNsaWVudC5mb2N1cygpOyB9KTsKICAgICAgICAgIH0KICAgICAgICAgIHJldHVybiBjbGllbnQuZm9jdXMoKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgaWYgKGNsaWVudHMub3BlbldpbmRvdykgcmV0dXJuIGNsaWVudHMub3BlbldpbmRvdyh0YXJnZXQpOwogICAgfSkKICApOwp9KTsKCnNlbGYuYWRkRXZlbnRMaXN0ZW5lcigiZmV0Y2giLCBmdW5jdGlvbiAoZXZlbnQpIHsKICB2YXIgcmVxID0gZXZlbnQucmVxdWVzdDsKICBpZiAocmVxLm1ldGhvZCAhPT0gIkdFVCIpIHJldHVybjsKICB2YXIgdXJsID0gbmV3IFVSTChyZXEudXJsKTsKICBpZiAoaXNBdWRpbyh1cmwpKSByZXR1cm47IC8qINin2YTYtdmI2Kog2KjYp9mE2KXZhtiq2LHZhtiqINmB2YLYt9iMINio2YTYpyDYo9mKINiq2K3ZhdmK2YQg2KPZiCDZg9in2LQgKi8KCiAgaWYgKHJlcS5tb2RlID09PSAibmF2aWdhdGUiKSB7CiAgICBldmVudC5yZXNwb25kV2l0aCgKICAgICAgZmV0Y2gocmVxKS50aGVuKGZ1bmN0aW9uIChyZXMpIHsKICAgICAgICB2YXIgY29weSA9IHJlcy5jbG9uZSgpOwogICAgICAgIGNhY2hlcy5vcGVuKFNIRUxMX0NBQ0hFKS50aGVuKGZ1bmN0aW9uIChjYWNoZSkgewogICAgICAgICAgY2FjaGUucHV0KCJpbmRleC5odG1sIiwgY29weSk7CiAgICAgICAgfSkuY2F0Y2goZnVuY3Rpb24gKCkge30pOwogICAgICAgIHJldHVybiByZXM7CiAgICAgIH0pLmNhdGNoKGZ1bmN0aW9uICgpIHsKICAgICAgICByZXR1cm4gY2FjaGVzLm1hdGNoKCJpbmRleC5odG1sIikudGhlbihmdW5jdGlvbiAoaGl0KSB7CiAgICAgICAgICByZXR1cm4gaGl0IHx8IGNhY2hlcy5tYXRjaCgiLi8iKTsKICAgICAgICB9KTsKICAgICAgfSkKICAgICk7CiAgICByZXR1cm47CiAgfQoKICBpZiAoaXNGb250KHVybCkgfHwgdXJsLm9yaWdpbiA9PT0gc2VsZi5sb2NhdGlvbi5vcmlnaW4pIHsKICAgIGV2ZW50LnJlc3BvbmRXaXRoKAogICAgICBjYWNoZXMubWF0Y2gocmVxKS50aGVuKGZ1bmN0aW9uIChoaXQpIHsKICAgICAgICB2YXIgbmV0d29yayA9IGZldGNoKHJlcSkudGhlbihmdW5jdGlvbiAocmVzKSB7CiAgICAgICAgICBpZiAocmVzICYmIChyZXMub2sgfHwgcmVzLnR5cGUgPT09ICJvcGFxdWUiKSkgewogICAgICAgICAgICB2YXIgY29weSA9IHJlcy5jbG9uZSgpOwogICAgICAgICAgICBjYWNoZXMub3BlbihTSEVMTF9DQUNIRSkudGhlbihmdW5jdGlvbiAoY2FjaGUpIHsKICAgICAgICAgICAgICBjYWNoZS5wdXQocmVxLCBjb3B5KTsKICAgICAgICAgICAgfSkuY2F0Y2goZnVuY3Rpb24gKCkge30pOwogICAgICAgICAgfQogICAgICAgICAgcmV0dXJuIHJlczsKICAgICAgICB9KS5jYXRjaChmdW5jdGlvbiAoKSB7IHJldHVybiBoaXQ7IH0pOwogICAgICAgIHJldHVybiBoaXQgfHwgbmV0d29yazsKICAgICAgfSkKICAgICk7CiAgICByZXR1cm47CiAgfQoKICBpZiAoaXNUZXh0QXBpKHVybCkpIHsKICAgIGV2ZW50LnJlc3BvbmRXaXRoKAogICAgICBmZXRjaChyZXEpLnRoZW4oZnVuY3Rpb24gKHJlcykgewogICAgICAgIGlmIChyZXMgJiYgcmVzLm9rKSB7CiAgICAgICAgICB2YXIgY29weSA9IHJlcy5jbG9uZSgpOwogICAgICAgICAgY2FjaGVzLm9wZW4oVEVYVF9DQUNIRSkudGhlbihmdW5jdGlvbiAoY2FjaGUpIHsKICAgICAgICAgICAgY2FjaGUucHV0KHJlcSwgY29weSk7CiAgICAgICAgICB9KS5jYXRjaChmdW5jdGlvbiAoKSB7fSk7CiAgICAgICAgfQogICAgICAgIHJldHVybiByZXM7CiAgICAgIH0pLmNhdGNoKGZ1bmN0aW9uICgpIHsKICAgICAgICByZXR1cm4gY2FjaGVzLm1hdGNoKHJlcSk7CiAgICAgIH0pCiAgICApOwogIH0KfSk7Cg==", { scope: "./" })
      .then(function (reg) {
        if (reg && reg.scope && /\/assets\/?$/.test(reg.scope)) {
          swState = "blocked";
          return reg.unregister().then(function () { return false; });
        }
        swState = "active";
        return true;
      }).catch(function () {
        swState = "blocked";
        return false;
      });
  }

  function fetchShellHtml() {
    return fetch("index.html", { cache: "reload" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.text(); })
      .catch(function () {
        return fetch("./", { cache: "reload" })
          .then(function (r) { if (!r.ok) throw new Error("http"); return r.text(); });
      })
      .then(function (html) {
        if (!html || html.indexOf("الأذكار") === -1) throw new Error("bad shell");
        return html;
      });
  }
  function cacheFonts(cache) {
    var link = document.querySelector('link[href*="fonts.googleapis.com"]');
    if (!link || !link.href) return Promise.resolve(0);
    return fetch(link.href).then(function (r) {
      if (!r.ok) throw new Error("font css");
      var copy = r.clone();
      return r.text().then(function (css) {
        return cache.put(link.href, copy).then(function () {
          var urls = [], seen = {};
          css.replace(/url\((https:[^)]+)\)/g, function (_, u) {
            u = u.replace(/["']/g, "");
            if (!seen[u]) { seen[u] = true; urls.push(u); }
            return _;
          });
          return Promise.all(urls.map(function (u) {
            return fetch(u).then(function (fr) {
              if (fr && (fr.ok || fr.type === "opaque")) return cache.put(u, fr.clone());
            }).catch(function () {});
          })).then(function () { return urls.length; });
        });
      });
    }).catch(function () { return 0; });
  }
  function cacheShell(quiet) {
    if (shellBusy) return Promise.resolve(false);
    if (!window.caches) {
      if (!quiet) setShellStatus("الحفظ دون اتصال غير متاح هنا. نزّل نسخة تعمل دون اتصال من الزر المجاور.");
      paintShellState(false);
      return Promise.resolve(false);
    }
    if (!navigator.onLine) {
      if (!quiet) setShellStatus("أنت دون اتصال الآن، وحفظ نسخة أحدث يحتاج نت مرة واحدة.");
      return refreshShellState();
    }
    shellBusy = true;
    if (!quiet) setShellStatus("جارٍ الحفظ على جهازك…");
    return Promise.all([tryServiceWorker(), persistStorage(), fetchShellHtml()])
      .then(function (parts) {
        var html = parts[2];
        return caches.open(SHELL_CACHE).then(function (cache) {
          var response = new Response(html,
            { headers: { "Content-Type": "text/html; charset=utf-8" } });
          return cache.put("index.html", response.clone())
            .then(function () { return cache.put("./", response.clone()); })
            .then(function () { return cacheFonts(cache); })
            .then(function () {
              try {
                localStorage.setItem("azkar_shell_cached_at", String(Date.now()));
                localStorage.setItem("azkar_shell_version", SHELL_VERSION);
              } catch (e) {}
              shellBusy = false;
              paintShellState(true);
              if (!quiet) {
                setShellStatus(swState === "active" ?
                  "تم الحفظ ✅ سيفتح البرنامج دون اتصال بعد أول زيارة." :
                  "تم الحفظ ✅");
              }
              return true;
            });
        });
      }).catch(function () {
        shellBusy = false;
        if (!quiet) setShellStatus("تعذر الحفظ الآن. جرّب مرة أخرى باتصال ثابت، أو نزّل نسخة تعمل دون اتصال.");
        return refreshShellState();
      });
  }
  function setShellStatus(text) {
    var el = $("offlineShellStatus");
    if (el) el.textContent = text || "";
  }
  function paintShellState(saved) {
    var el = $("offlineShellState"), note = $("offlineShellNote");
    if (!el) return;
    var at = 0;
    try { at = Number(localStorage.getItem("azkar_shell_cached_at")) || 0; } catch (e) {}
    el.textContent = saved ?
      "البرنامج محفوظ على جهازك" + (at ? " منذ " + fmtDate(at) : "") + " ✅" :
      "غير محفوظ بعد";
    if (note) {
      note.textContent = swState === "active" ?
        "محفوظ للعمل دون اتصال ✅" :
        "";
    }
  }
  function refreshShellState() {
    if (!window.caches) { paintShellState(false); return Promise.resolve(false); }
    return caches.open(SHELL_CACHE)
      .then(function (c) { return c.match("index.html"); })
      .then(function (hit) { paintShellState(!!hit); return !!hit; })
      .catch(function () { paintShellState(false); return false; });
  }
  function shellHtmlForDownload() {
    if (window.caches) {
      return caches.open(SHELL_CACHE)
        .then(function (c) { return c.match("index.html"); })
        .then(function (hit) { return hit ? hit.text() : null; })
        .then(function (html) {
          if (html) return html;
          if (navigator.onLine) return fetchShellHtml();
          return "<!doctype html>\n" + document.documentElement.outerHTML;
        }).catch(function () {
          return navigator.onLine ? fetchShellHtml() :
            "<!doctype html>\n" + document.documentElement.outerHTML;
        });
    }
    return navigator.onLine ? fetchShellHtml() :
      Promise.resolve("<!doctype html>\n" + document.documentElement.outerHTML);
  }
  function seedScript() {
    var data = {}, total = 0;
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("azkar_") === 0 &&
            k !== "azkar_audio_exit_state" && k !== "azkar_adhan_fired") keys.push(k);
      }
      keys.sort(function (a, b) {
        var as = a.indexOf("azkar_surah_") === 0 ? 0 : 1;
        var bs = b.indexOf("azkar_surah_") === 0 ? 0 : 1;
        return as - bs;
      });
      keys.forEach(function (k) {
        var v = localStorage.getItem(k);
        if (typeof v !== "string") return;
        if (total + k.length + v.length > 4 * 1024 * 1024) return;
        data[k] = v;
        total += k.length + v.length;
      });
    } catch (e) {}
    var json = JSON.stringify(data).replace(/</g, "\\u003c");
    return "<script>(function(){try{var d=" + json + ";" +
      "Object.keys(d).forEach(function(k){" +
      "if(localStorage.getItem(k)===null)localStorage.setItem(k,d[k]);});" +
      "}catch(e){}})();<\/script>";
  }
  function downloadCopy() {
    setShellStatus("جارٍ تجهيز نسخة تعمل دون اتصال…");
    return shellHtmlForDownload().then(function (html) {
      var seed = seedScript();
      if (html.indexOf("</head>") !== -1) html = html.replace("</head>", seed + "</head>");
      else html = seed + html;
      var blob = new Blob([html], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "azkar-offline.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      setShellStatus("نُزّلت النسخة ✅ افتحها من ملفاتك.");
    }).catch(function () {
      setShellStatus("تعذر تجهيز النسخة الآن. جرّب مرة أخرى باتصال ثابت.");
    });
  }

  function refreshQuranState() {
    var stateEl = $("offlineQuranState"), note = $("offlineQuranNote"),
        progress = $("offlineQuranProgress"), btn = $("offlineQuranBtn"),
        del = $("offlineQuranDeleteBtn");
    if (!stateEl || !window.Quran || !Quran.downloadedState) return Promise.resolve();
    return Quran.downloadedState().then(function (state) {
      if (progress) progress.value = state.count;
      stateEl.textContent = state.complete ?
        "نص المصحف محمّل كاملًا ✅" :
        "المصحف المحمّل: " + state.count + " من 114 سورة";
      if (note) {
        note.textContent = (state.bytes ? "الحجم التقريبي للنص: " + fmtBytes(state.bytes) + ". " : "") +
          (state.updatedAt ? "آخر تحميل: " + fmtDate(state.updatedAt) + ". " : "") +
          (state.complete ? "لا صوت محمّل؛ التلاوة بالإنترنت فقط." :
            "ما قرأته من سور يبقى محفوظًا، والتحميل يكمل الناقص فقط.");
      }
      if (btn) btn.textContent = state.complete ?
        "نص المصحف محمّل كاملًا ✅" :
        state.count ? "إكمال تحميل نص المصحف" : "تحميل نص المصحف كاملًا";
      if (del) del.disabled = !state.count;
      return state;
    });
  }
  function setQuranStatus(text) {
    var el = $("offlineQuranStatus");
    if (el) el.textContent = text || "";
  }
  function bindQuran() {
    var btn = $("offlineQuranBtn"), del = $("offlineQuranDeleteBtn"),
        progress = $("offlineQuranProgress");
    if (btn) btn.addEventListener("click", function () {
      if (!navigator.onLine) {
        setQuranStatus("أنت دون اتصال الآن.");
        return;
      }
      btn.disabled = true;
      if (del) del.disabled = true;
      setQuranStatus("جارٍ تحميل نص المصحف سورة سورة… اترك الصفحة مفتوحة حتى ينتهي.");
      persistStorage();
      Quran.downloadAll(function (done, total, failed) {
        if (progress) progress.value = done;
        setQuranStatus("جارٍ التحميل: " + done + " من " + total + " سورة" +
          (failed.length ? " — تعثرت " + failed.length + " وستبقى قابلة للإكمال" : "") + "…");
      }).then(function (state) {
        btn.disabled = false;
        setQuranStatus(state.complete ?
          "تم ✅ نص المصحف كاملًا على جهازك." :
          "حُفظ " + state.count + " من 114 سورة.");
        return refreshQuranState();
      }).catch(function () {
        btn.disabled = false;
        setQuranStatus("تعذر إكمال التحميل. حاول تاني.");
        return refreshQuranState();
      });
    });
    if (del) del.addEventListener("click", function () {
      if (del.dataset.armed !== "1") {
        del.dataset.armed = "1";
        del.textContent = "اضغط ثانية لحذف نص المصحف المحمّل";
        setQuranStatus("سيُحذف نص المصحف المحمّل.");
        return;
      }
      del.dataset.armed = "";
      del.textContent = "حذف نص المصحف المحمّل";
      Quran.deleteDownloaded().then(function () {
        setQuranStatus("حُذف نص المصحف المحمّل.");
        return refreshQuranState();
      });
    });
  }

  function setHadithStatus(text) {
    var el = $("offlineHadithStatus");
    if (el) el.textContent = text || "";
  }
  function buildHadithRows() {
    var host = $("offlineHadithList");
    if (!host || !window.AzkarHadith) return;
    host.textContent = "";
    AzkarHadith.SOURCES.forEach(function (src) {
      var row = document.createElement("div");
      row.className = "offline-source";
      row.setAttribute("data-source-row", src.id);
      var info = document.createElement("div");
      var title = document.createElement("b");
      title.textContent = src.icon + " " + src.title;
      var small = document.createElement("small");
      small.className = "offline-source-state";
      small.textContent = src.count + " حديثًا — جارٍ التحقق من الحفظ…";
      info.appendChild(title);
      info.appendChild(small);
      var actions = document.createElement("div");
      actions.className = "offline-source-actions";
      var dl = document.createElement("button");
      dl.type = "button"; dl.className = "btn primary";
      dl.textContent = "تحميل";
      dl.setAttribute("aria-label", "تحميل " + src.title + " للاستخدام دون اتصال");
      var del = document.createElement("button");
      del.type = "button"; del.className = "btn";
      del.textContent = "حذف";
      del.setAttribute("aria-label", "حذف " + src.title + " المحمّل من الجهاز");
      dl.addEventListener("click", function () { downloadHadith(src, row, dl, del); });
      del.addEventListener("click", function () { deleteHadith(src, row, dl, del); });
      actions.appendChild(dl);
      actions.appendChild(del);
      row.appendChild(info);
      row.appendChild(actions);
      host.appendChild(row);
    });
    refreshHadithStates();
  }
  function paintHadithRow(src, state) {
    var row = document.querySelector('[data-source-row="' + src.id + '"]');
    if (!row) return;
    var small = row.querySelector(".offline-source-state");
    var buttons = row.querySelectorAll("button");
    if (small) {
      small.textContent = src.count + " حديثًا — " + (state.downloaded ?
        "محمّل على جهازك ويعمل دون اتصال ✅" :
        state.partial ? "محفوظ جزئيًا (" + state.have + " من " + state.total + ")، أكمل التحميل بالنت" :
        "غير محمّل بعد؛ أول تحميل يحتاج نت");
    }
    if (buttons[0]) buttons[0].textContent = state.downloaded ? "محمّل ✅" : state.partial ? "إكمال التحميل" : "تحميل";
    if (buttons[1]) buttons[1].disabled = !(state.downloaded || state.partial);
  }
  function refreshHadithStates() {
    if (!window.AzkarHadith) return Promise.resolve();
    return Promise.all(AzkarHadith.SOURCES.map(function (src) {
      return AzkarHadith.sourceState(src.id).then(function (state) {
        paintHadithRow(src, state);
      });
    }));
  }
  function downloadHadith(src, row, dl, del) {
    if (!navigator.onLine) {
      setHadithStatus("أنت دون اتصال. تحميل «" + src.title + "» يحتاج نت مرة واحدة، وما هو محمّل يعمل دون اتصال.");
      return;
    }
    dl.disabled = true;
    del.disabled = true;
    var small = row.querySelector(".offline-source-state");
    setHadithStatus("جارٍ تحميل «" + src.title + "» وحده على جهازك…");
    persistStorage();
    AzkarHadith.downloadSource(src.id, function (done, total) {
      if (small) small.textContent = "جارٍ التحميل: " + done + " من " + total + "…";
      setHadithStatus("جارٍ تحميل «" + src.title + "»: " + done + " من " + total + "…");
    }).then(function (data) {
      dl.disabled = false;
      setHadithStatus("تم ✅ «" + src.title + "» محمّل على جهازك (" +
        data.items.length + " حديثًا معروضًا) ويعمل دون اتصال.");
      return refreshHadithStates();
    }).catch(function () {
      dl.disabled = false;
      setHadithStatus("تعذر تحميل «" + src.title + "» كاملًا الآن. ما حُفظ يبقى، واضغط التحميل مرة أخرى للإكمال.");
      return refreshHadithStates();
    });
  }
  function deleteHadith(src, row, dl, del) {
    if (del.dataset.armed !== "1") {
      del.dataset.armed = "1";
      del.textContent = "اضغط ثانية للحذف";
      setHadithStatus("سيُحذف «" + src.title + "» المحمّل من هذا الجهاز فقط.");
      return;
    }
    del.dataset.armed = "";
    del.textContent = "حذف";
    AzkarHadith.deleteSource(src.id).then(function () {
      setHadithStatus("حُذف «" + src.title + "» المحمّل من جهازك. يمكنك تحميله مرة أخرى بالنت.");
      return refreshHadithStates();
    });
  }

  function refresh() {
    paintConnection();
    return Promise.all([refreshShellState(), refreshQuranState(), refreshHadithStates()]);
  }
  function init() {
    if (built) { refresh(); return; }
    built = true;
    paintConnection();
    window.addEventListener("online", function () {
      paintConnection();
      refreshShellState().then(function (saved) {
        if (!saved) cacheShell(true);
      });
    });
    window.addEventListener("offline", paintConnection);
    var shellBtn = $("offlineShellBtn");
    if (shellBtn) shellBtn.addEventListener("click", function () { cacheShell(false); });
    var copyBtn = $("offlineDownloadCopyBtn");
    if (copyBtn) copyBtn.addEventListener("click", downloadCopy);
    bindQuran();
    /* صفوف الأحاديث وفحص الكاش مخفية في الإعدادات: عند الخمول لا عند الإقلاع */
    var deferOffline = function () { buildHadithRows(); refresh(); };
    if (window.__azkarIdle) __azkarIdle(deferOffline, 6000); else deferOffline();
    /* بعد أول زيارة بالنت نحفظ الهيكل تلقائيًا مرة واحدة لكل نسخة،
       لكن بعد استقرار الفتح تمامًا حتى لا ينافس جلبُه مواقيتَ الصلاة والخطوط */
    var version = null;
    try { version = localStorage.getItem("azkar_shell_version"); } catch (e) {}
    var laterCacheShell = function () {
      if (window.__azkarIdle) __azkarIdle(function () { cacheShell(true); }, 12000);
      else setTimeout(function () { cacheShell(true); }, 8000);
    };
    if (navigator.onLine && version !== SHELL_VERSION) {
      laterCacheShell();
    } else if (navigator.onLine) {
      refreshShellState().then(function (saved) {
        if (!saved) laterCacheShell();
      });
    }
  }

  return { init: init, refresh: refresh, cacheShell: cacheShell,
           _test: { fmtBytes: fmtBytes } };
})();


/* ===== reset.js: بدء من جديد كأول مرة ===== */
// الفكرة ببساطة: لا حساب ولا تسجيل أصلًا؛ كل شيء محفوظ على هذا الجهاز فقط،
// بمفاتيح تبدأ بـ azkar_ وكاشات تبدأ بـ azkar-. نمسحها كلها (المكان والإعدادات
// والتقدم والنصوص المحمّلة)، ثم إعادة تحميل نظيفة فتظهر شاشة تحديد الموقع
// كما في أول فتح تمامًا. لا نمسح تخزين برامج أخرى على نفس الأصل.
window.AzkarReset = (function () {
  "use strict";
  var PREFIX = /^azkar[_-]/;
  var resetting = false;

  function $(id) { return document.getElementById(id); }

  // مسح مفاتيح البرنامج من localStorage وsessionStorage.
  function sweepStorage() {
    [window.localStorage, window.sessionStorage].forEach(function (store) {
      if (!store) return;
      try {
        var keys = [];
        for (var i = 0; i < store.length; i++) {
          var k = store.key(i);
          if (k && PREFIX.test(k)) keys.push(k);
        }
        keys.forEach(function (k) { try { store.removeItem(k); } catch (e) {} });
      } catch (e) {}
    });
  }

  // مسح كاشات البرنامج: نص المصحف والأحاديث والتفسير وهيكل الصفحة.
  function wipeCaches() {
    if (!window.caches || !caches.keys) return Promise.resolve();
    return caches.keys().then(function (names) {
      return Promise.all(names.filter(function (n) { return PREFIX.test(n); })
        .map(function (n) { return caches.delete(n).catch(function () {}); }));
    }).catch(function () {});
  }

  function deleteDb(name) {
    return new Promise(function (resolve) {
      var done = false;
      function finish() { if (!done) { done = true; resolve(); } }
      try {
        var req = indexedDB.deleteDatabase(name);
        req.onsuccess = finish; req.onerror = finish; req.onblocked = finish;
        setTimeout(finish, 3000); /* لا نعلّق إعادة التحميل على قاعدة محجوبة */
      } catch (e) { finish(); }
    });
  }

  // النصوص المحمّلة في Cache API، لكن نمسح أي قاعدة IndexedDB للبرنامج احتياطًا.
  function wipeIndexedDb() {
    if (!window.indexedDB || !indexedDB.databases) return Promise.resolve();
    return indexedDB.databases().then(function (dbs) {
      return Promise.all((dbs || [])
        .filter(function (db) { return db && db.name && /azkar/i.test(db.name); })
        .map(function (db) { return deleteDb(db.name); }));
    }).catch(function () {});
  }

  function wipeAll() {
    sweepStorage();
    return Promise.all([wipeCaches(), wipeIndexedDb()]).then(function () {
      sweepStorage(); /* مسح أخير لأي حفظ متأخر من مؤقتات البرنامج */
    });
  }

  function init() {
    var btn = $("resetAllBtn"), box = $("resetConfirmBox"),
        confirmBtn = $("resetConfirmBtn"), cancelBtn = $("resetCancelBtn"),
        status = $("resetStatus");
    if (!btn || !box || !confirmBtn || !cancelBtn) return;

    btn.addEventListener("click", function () {
      box.hidden = false;
      btn.hidden = true;
      if (status) status.textContent = "";
      try { box.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
      try { cancelBtn.focus(); } catch (e) {}
    });

    cancelBtn.addEventListener("click", function () {
      /* الإلغاء لا يمسح أي شيء إطلاقًا. */
      box.hidden = true;
      btn.hidden = false;
      if (status) status.textContent = "أُلغي البدء من جديد، ولم يُمسح أي شيء؛ مكانك وإعداداتك كما هي.";
    });

    confirmBtn.addEventListener("click", function () {
      if (resetting) return;
      resetting = true;
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmBtn.textContent = "جارٍ المسح…";
      if (status) status.textContent = "جارٍ مسح المكان وكل الإعدادات والتقدم والنصوص المحمّلة من هذا الجهاز…";
      wipeAll().then(function () {
        try { history.replaceState(null, "", "#home"); } catch (e) {}
        location.reload(); /* إعادة تحميل نظيفة: شاشة تحديد الموقع كأول فتح */
      });
    });

    /* عند إعادة التحميل قد يحفظ البرنامج موضع الصوت عند الخروج (pagehide)؛
       هذا المستمع مسجل أخيرًا فيعمل بعده ويمسح أي أثر أخير قبل المغادرة. */
    window.addEventListener("beforeunload", function () { if (resetting) sweepStorage(); });
    window.addEventListener("pagehide", function () { if (resetting) sweepStorage(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return { _test: { sweepStorage: sweepStorage, wipeCaches: wipeCaches,
                    wipeIndexedDb: wipeIndexedDb, wipeAll: wipeAll } };
})();

/* ===== profile.js: صفحة التسجيل بنفس فكرة Tk (الخطوة الثانية) ===== */
// الفكرة ببساطة: بعد بوابة الموقع وتأكيد المكان والمواقيت (أو اختيار
// صريح: مدينة يدوية/«ليس الآن») تظهر صفحة التسجيل كاملة وحدها قبل
// الرئيسية (والرئيسية مخفية تمامًا أثناءها) فيها Label وEntry للاسم الأول
// والثاني ودايرة صورة وزرار حفظ وزرار Back، وشبكة أمان try/catch وفرع
// نجاح else حوالين القراءة والتحقق والحفظ، والرسائل عن طريق Message Box
// مصممة داخل البرنامج. البيانات JSON على الجهاز فقط: بلا حساب خادم ولا
// كلمة مرور ولا بريد. من سجّل وحدد مكانه يدخل الرئيسية مباشرة ولا تظهر
// له الصفحتان ثانية، و«بدء من جديد كأول مرة» يمسح الكل فيعود لبوابة
// الموقع ثم التسجيل كأول فتح.
window.AzkarProfile = (function () {
  "use strict";
  var KEY = "azkar_profile_v1";
  var MAX_PHOTO_BYTES = 8 * 1024 * 1024;
  var profile = null;        // الملف المحفوظ بعد قراءته بنجاح
  var draftPhoto = "";       // صورة مسودة داخل النافذة قبل الحفظ
  var editing = false;       // true عند تعديل ملف موجود، false عند أول تسجيل
  var corruptNotice = false; // JSON تالف وُجد عند الفتح

  function $(id) { return document.getElementById(id); }
  function clean(v, max) {
    var s = String(v == null ? "" : v);
    if (window.AzkarSecurity && AzkarSecurity.cleanText) s = AzkarSecurity.cleanText(s, max || 40);
    return s.trim();
  }
  function currentPlaceLabel() {
    try {
      var info = window.PrayerInfo && window.PrayerInfo();
      if (info && info.place && info.label) return String(info.label);
    } catch (e) {}
    return "";
  }

  /* ---------- Message Box (بدل alert المتصفح) ---------- */
  var msgOnClose = null;
  function showMessageBox(opts) {
    opts = opts || {};
    var box = $("msgBox"), card = $("msgBoxCard");
    if (!box || !card) { if (opts.onClose) opts.onClose(false); return; }
    card.className = "msgbox " + (opts.kind || "error");
    $("msgBoxIcon").textContent = opts.kind === "info" ? "✓" : "!";
    $("msgBoxTitle").textContent = opts.title || "تنبيه";
    $("msgBoxText").textContent = opts.text || "";
    var ok = $("msgBoxOkBtn"), cancel = $("msgBoxCancelBtn"), actions = $("msgBoxActions");
    ok.textContent = opts.okText || "حاضر";
    ok.className = opts.danger ? "danger" : "primary";
    cancel.hidden = !opts.cancelText;
    if (opts.cancelText) cancel.textContent = opts.cancelText;
    actions.className = "mb-actions" + (opts.cancelText ? " two" : "");
    msgOnClose = opts.onClose || null;
    box.hidden = false;
    setTimeout(function () { try { (opts.cancelText ? cancel : ok).focus(); } catch (e) {} }, 40);
  }
  function closeMessageBox(result) {
    var box = $("msgBox");
    if (box) box.hidden = true;
    var cb = msgOnClose; msgOnClose = null;
    if (cb) cb(result);
  }

  /* ---------- قراءة الملف من JSON بشبكة أمان ---------- */
  function loadProfile() {
    var loaded = null;
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw == null) return null;
      var data = JSON.parse(raw); /* JSON تالف يرمي هنا ويمسكه catch */
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("bad-profile");
      var first = clean(data.firstName), last = clean(data.lastName);
      if (!first || !last) throw new Error("bad-profile");
      var photo = typeof data.photo === "string" && /^data:image\//.test(data.photo) ? data.photo : "";
      loaded = {
        firstName: first, lastName: last, photo: photo,
        place: clean(data.place, 120),
        createdAt: Number(data.createdAt) || Date.now(),
        updatedAt: Number(data.updatedAt) || Date.now()
      };
    } catch (e) {
      /* ملف تالف: نمسحه ونعرض Message Box، والبرنامج يكمل عادي بلا سقوط. */
      corruptNotice = true;
      try { window.localStorage.removeItem(KEY); } catch (e2) {}
      return null;
    }
    /* فرع else: القراءة نجحت */
    return loaded;
  }

  function saveProfile(data) {
    /* الحفظ نفسه داخل try عند المستدعي؛ هنا نرمي عند الفشل ليمسكه catch. */
    window.localStorage.setItem(KEY, JSON.stringify(data));
    window.__profileVersion = (window.__profileVersion || 0) + 1;
    var back = JSON.parse(window.localStorage.getItem(KEY) || "null");
    if (!back || back.firstName !== data.firstName) throw new Error("save-failed");
  }

  /* ---------- الهيدر: دايرة صغيرة + الاسم الأول فقط (بلا موقع) ---------- */
  function avatarHTML(photo, firstName, big) {
    if (photo) return '<img alt="" src="' + photo.replace(/"/g, "&quot;") + '">';
    var initial = clean(firstName).charAt(0);
    if (initial) return initial.replace(/[<>&]/g, "");
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
  }
  function renderChip() {
    var chip = $("profileChip");
    if (!chip) return;
    if (!profile) { chip.hidden = true; return; }
    chip.hidden = false;
    $("profileChipAvatar").innerHTML = avatarHTML(profile.photo, profile.firstName);
    $("profileChipName").textContent = profile.firstName;
  }

  /* ---------- صفحة التسجيل / التعديل الكاملة ---------- */
  function renderDraftAvatar() {
    var first = clean($("profileFirstName").value);
    $("profileAvatar").innerHTML = avatarHTML(draftPhoto, first, true);
    $("profilePhotoRemoveBtn").hidden = !draftPhoto;
  }
  function renderPlaceLine() {
    var label = currentPlaceLabel() || (profile && profile.place) || "";
    $("profilePlaceLine").innerHTML = label
      ? "📍 الموقع: <b></b>"
      : "📍 الموقع: <b>لسه ما اتحددش — تقدر تحدده من الرئيسية بزر «تحديد موقعي»</b>";
    if (label) $("profilePlaceLine").querySelector("b").textContent = label;
  }
  function clearFieldError(inputId, errorId) {
    $(inputId).classList.remove("invalid");
    $(inputId).removeAttribute("aria-invalid");
    var err = $(errorId); err.textContent = ""; err.classList.remove("show");
  }
  function clearAllFieldErrors() {
    clearFieldError("profileFirstName", "profileFirstError");
    clearFieldError("profileLastName", "profileLastError");
  }
  /* الرئيسية مخفية تمامًا أثناء صفحة التسجيل/التعديل الكاملة: لا ظهور
     ولا تفاعل ولا تمرير إليها، وتعود كما كانت بمجرد إغلاق الصفحة. */
  var savedScrollY = 0;
  function setMainHidden(hidden) {
    var main = document.querySelector("main.wrap");
    if (!main) return;
    if (hidden) {
      if (document.activeElement && main.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (e) {}
      }
      main.setAttribute("aria-hidden", "true");
      try { main.inert = true; } catch (e) {}
    } else {
      main.removeAttribute("aria-hidden");
      try { main.inert = false; } catch (e) {}
    }
  }
  function openGate(isEdit) {
    editing = !!isEdit;
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    draftPhoto = editing && profile ? profile.photo : "";
    $("profileFirstName").value = editing && profile ? profile.firstName : "";
    $("profileLastName").value = editing && profile ? profile.lastName : "";
    $("profileTitlebar").textContent = editing ? "تعديل الملف الشخصي" : "التسجيل";
    $("profileTitle").textContent = editing ? "ملفك الشخصي" : "أهلًا بيك 👋";
    $("profileSub").textContent = editing
      ? "عدّل اسمك أو صورتك، والحفظ يحدّث الهيدر فورًا."
      : currentPlaceLabel()
        ? ((window.PrayerInfo && window.PrayerInfo() && window.PrayerInfo().timings)
          ? "تم تحديد موقعك ومواقيته ✓ دلوقتي سجّل اسمك مرة واحدة، وهيظهر اسمك وصورتك في صفحة «أنت»."
          : "تم تحديد موقعك ✓ دلوقتي سجّل اسمك مرة واحدة، وهيظهر اسمك وصورتك في صفحة «أنت».")
        : "سجّل اسمك مرة واحدة، وهيظهر اسمك وصورتك في صفحة «أنت».";
    $("profileSaveBtn").textContent = editing ? "حفظ التعديلات" : "حفظ ومتابعة";
    $("profileDeleteBtn").hidden = !editing;
    clearAllFieldErrors();
    renderDraftAvatar();
    renderPlaceLine();
    setMainHidden(true);
    $("profileGate").hidden = false;
    $("profileGate").scrollTop = 0;
    document.body.classList.add("profile-gate-open");
    var loc = $("locationPrompt"); if (loc) loc.hidden = true;
    var focusFirst = function () {
      setTimeout(function () {
        if (!$("profileGate").hidden)
          try { $("profileFirstName").focus(); } catch (e) {}
      }, 60);
    };
    /* التركيز ينتظر شاشة البداية حتى لا تفتح لوحة المفاتيح خلفها. */
    if (window.AzkarSplash && AzkarSplash.whenDone) AzkarSplash.whenDone(focusFirst);
    else focusFirst();
    if (!editing && corruptNotice) {
      corruptNotice = false;
      showMessageBox({
        kind: "error", title: "بيانات تالفة",
        text: "بيانات الملف المحفوظة على جهازك كانت تالفة فمسحناها، وسجّل من جديد عادي. باقي البرنامج كما هو."
      });
    }
  }
  function closeGate() {
    /* فقط هنا تظهر الرئيسية: بعد نجاح التسجيل أو Back من التعديل. */
    $("profileGate").hidden = true;
    document.body.classList.remove("profile-gate-open");
    document.documentElement.classList.remove("profile-pending");
    setMainHidden(false);
    try { window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" }); }
    catch (e) { window.scrollTo(0, savedScrollY); }
    /* الرئيسية كانت display:none، فأعد حساب أي تخطيط يعتمد على المقاس. */
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
  }

  /* خطأ خانة: حد أحمر + رسالة حمرا تحتها + Message Box، والتركيز يرجع لها. */
  function fieldError(inputId, errorId, message) {
    var input = $(inputId), err = $(errorId);
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    err.textContent = message;
    err.classList.add("show");
    showMessageBox({
      kind: "error", title: "خانة ناقصة", text: message,
      onClose: function () { try { input.focus(); } catch (e) {} }
    });
  }

  /* ---------- الحفظ: try للتحقق والحفظ، catch للرسائل، else للنجاح ---------- */
  function onSave(ev) {
    if (ev) ev.preventDefault();
    var saved = null;
    try {
      var first = clean($("profileFirstName").value);
      var last = clean($("profileLastName").value);
      if (!first) throw { field: "first", message: "محتاجين ندخل الاسم الأول" };
      if (!last) throw { field: "last", message: "محتاجين ندخل الاسم الثاني" };
      if (draftPhoto && !/^data:image\//.test(draftPhoto)) throw { message: "الصورة المختارة غير صالحة، اختر صورة ثانية أو احذفها." };
      var now = Date.now();
      saved = {
        firstName: first, lastName: last, photo: draftPhoto || "",
        place: currentPlaceLabel() || (profile && profile.place) || "",
        createdAt: profile ? profile.createdAt : now,
        updatedAt: now
      };
      saveProfile(saved);
    } catch (e) {
      if (e && e.field === "first") fieldError("profileFirstName", "profileFirstError", e.message);
      else if (e && e.field === "last") fieldError("profileLastName", "profileLastError", e.message);
      else showMessageBox({
        kind: "error", title: "ما اتحفظش",
        text: (e && e.message) || "حصلت مشكلة أثناء الحفظ على جهازك. جرّب مرة ثانية، وبياناتك القديمة كما هي."
      });
      return;
    }
    /* فرع else: كل شيء نجح، ففقط الآن نغلق التسجيل ونفتح الرئيسية.
       الموقع حُسم قبل التسجيل (تحديد ناجح أو مدينة يدوية أو «ليس الآن»)،
       فلا شاشة موقع بعد التسجيل أبدًا؛ ومن قال «ليس الآن» يجد زر
       «تحديد موقعي» في الرئيسية متى شاء. */
    profile = saved;
    renderChip();
    closeGate();
    if (window.AppSounds) AppSounds.chime();
  }

  function onBack() {
    if (editing) { closeGate(); renderChip(); return; } /* رجوع بلا حفظ */
    showMessageBox({
      kind: "info", title: "دي أول خطوة",
      text: "سجّل الاسم الأول والثاني الأول، وبعدها البرنامج يفتح على الرئيسية ومش هيطلب التسجيل ثاني."
    });
  }

  function onDeleteProfile() {
    showMessageBox({
      kind: "error", title: "حذف الملف الشخصي؟", danger: true,
      text: "سيُحذف اسمك وصورتك من هذا الجهاز، وستظهر صفحة التسجيل من جديد. باقي بيانات البرنامج كما هي.",
      okText: "نعم، احذف الملف", cancelText: "إلغاء",
      onClose: function (confirmed) {
        if (!confirmed) return;
        try { window.localStorage.removeItem(KEY); } catch (e) {}
        window.__profileVersion = (window.__profileVersion || 0) + 1;
        profile = null;
        renderChip();
        openGate(false);
      }
    });
  }

  /* ---------- الصورة: تحقق وتصغير قبل الحفظ في JSON ---------- */
  function onPhotoChosen(file) {
    try {
      if (!file) return;
      if (!/^image\//.test(file.type || "")) throw new Error("الملف المختار مش صورة. اختر صورة من جهازك.");
      if (file.size > MAX_PHOTO_BYTES) throw new Error("الصورة كبيرة قوي (أكثر من 8 ميجا). اختر صورة أصغر.");
    } catch (e) {
      showMessageBox({ kind: "error", title: "صورة غير صالحة", text: e.message });
      return;
    }
    var url = null;
    try { url = URL.createObjectURL(file); } catch (e) {}
    if (!url) {
      showMessageBox({ kind: "error", title: "صورة غير صالحة", text: "تعذر قراءة الصورة على هذا الجهاز. جرّب صورة ثانية." });
      return;
    }
    var img = new Image();
    img.onload = function () {
      try {
        var size = 256, canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext("2d");
        var side = Math.min(img.naturalWidth, img.naturalHeight);
        if (!side) throw new Error("bad-image");
        ctx.drawImage(img,
          (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side,
          0, 0, size, size);
        draftPhoto = canvas.toDataURL("image/jpeg", 0.85);
        if (!/^data:image\//.test(draftPhoto)) throw new Error("bad-image");
        renderDraftAvatar();
      } catch (e) {
        showMessageBox({ kind: "error", title: "صورة غير صالحة", text: "تعذر تجهيز الصورة. جرّب صورة ثانية بصيغة JPG أو PNG." });
      } finally {
        try { URL.revokeObjectURL(url); } catch (e) {}
      }
    };
    img.onerror = function () {
      try { URL.revokeObjectURL(url); } catch (e) {}
      showMessageBox({ kind: "error", title: "صورة غير صالحة", text: "تعذر قراءة الصورة. جرّب صورة ثانية بصيغة JPG أو PNG." });
    };
    img.src = url;
  }

  /* ---------- تغيّر الموقع: الهيدر وسطر الموقع وJSON يتحدثون فورًا ---------- */
  function onLocationUpdated() {
    renderChip();
    if (!$("profileGate").hidden) renderPlaceLine();
    if (!profile) return;
    try {
      if (window.localStorage.getItem(KEY) == null) return; /* لا نعيد إنشاء ملف مُسح */
      var label = currentPlaceLabel();
      if (label && label !== profile.place) {
        profile.place = label;
        profile.updatedAt = Date.now();
        saveProfile(profile);
        renderChip();
      }
    } catch (e) { /* تحديث المكان وحده لا يسقط البرنامج أبدًا */ }
  }

  function init() {
    profile = loadProfile();
    renderChip();
    $("profileForm").addEventListener("submit", onSave);
    $("profileBackBtn").addEventListener("click", onBack);
    $("profileDeleteBtn").addEventListener("click", onDeleteProfile);
    var chipBtn = $("profileChip");
    if (chipBtn) chipBtn.addEventListener("click", function () { if (profile) openGate(true); });
    $("profilePhotoBtn").addEventListener("click", function () { $("profilePhotoInput").click(); });
    $("profilePhotoRemoveBtn").addEventListener("click", function () {
      draftPhoto = ""; renderDraftAvatar();
    });
    $("profilePhotoInput").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = "";
      onPhotoChosen(file);
    });
    $("profileFirstName").addEventListener("input", function () {
      clearFieldError("profileFirstName", "profileFirstError"); renderDraftAvatar();
    });
    $("profileLastName").addEventListener("input", function () {
      clearFieldError("profileLastName", "profileLastError");
    });
    $("msgBoxOkBtn").addEventListener("click", function () { closeMessageBox(true); });
    $("msgBoxCancelBtn").addEventListener("click", function () { closeMessageBox(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!$("msgBox").hidden) closeMessageBox(false);
      else if (editing && !$("profileGate").hidden) onBack();
    });
    window.addEventListener("azkar:location-updated", onLocationUpdated);

    if (!profile) {
      var locationGatePending =
        document.documentElement.classList.contains("location-pending") ||
        (document.body && document.body.classList.contains("location-gate-open"));
      /* أول فتح: بوابة الموقع أولًا، وهي تفتح التسجيل عند انتهائها.
         وإن كان الموقع محسومًا من قبل، التسجيل يفتح فورًا وحده. */
      if (!locationGatePending) openGate(false);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    openGate: openGate,
    _test: {
      loadProfile: loadProfile,
      get profile() { return profile; },
      openGate: openGate, showMessageBox: showMessageBox, onPhotoChosen: onPhotoChosen, key: KEY
    }
  };
})();

/* تهيئة الوحدات المزامنة من GitHub — كل وحدة معزولة حتى لا تسقط أختها */
(function () {
  function safe(name, fn) {
    try { if (fn) fn(); } catch (e) { if (window.console) console.warn(name, e); }
  }
  function boot() {
    safe('DateConverter', function () { window.DateConverter.init('dateConverterBox'); });
    safe('DailyWird', function () { window.DailyWird.init('dailyWirdBox'); });
    safe('FastingTracker', function () { window.FastingTracker.init('fastingBox'); });
    safe('MonthlyPrayer', function () { window.MonthlyPrayer.init('monthlyPrayerBox'); });
    safe('AzkarBackup', function () { window.AzkarBackup.init('backupBox'); });
    safe('PowerSaver', function () { window.PowerSaver.init('powerSaverBox'); });
    safe('QuickSearch', function () { window.QuickSearch.init('quickSearchBox'); });
    safe('QuranReadingModes', function () { window.QuranReadingModes.init('readingModesBox'); });
    safe('AzkarOffline', function () { window.AzkarOffline.init(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
