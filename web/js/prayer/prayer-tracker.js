// متتبع الصلوات الخمس: تسجيل حالة كل فريضة (في وقتها / جماعة / قضاء / لم تُسجل)
// لليوم ولأي يوم في آخر 7 أو 30 يومًا، مع إحصائيات وسلسلة أيام كاملة.
// - الحفظ محلي فقط في localStorage، ولا يغادر الجهاز.
// - منطق الإحصائيات نقي وقابل للاختبار: window.PrayerTrackerStats(records, endISO, days)
// - الاستخدام: PrayerTracker.init("prayerTrackerBox")
(function () {
  "use strict";

  var STORAGE_KEY = "azkar_prayer_tracker_v1";
  var PRAYERS = [
    { key: "Fajr", name: "الفجر", short: "فجر" },
    { key: "Dhuhr", name: "الظهر", short: "ظهر" },
    { key: "Asr", name: "العصر", short: "عصر" },
    { key: "Maghrib", name: "المغرب", short: "مغرب" },
    { key: "Isha", name: "العشاء", short: "عشاء" }
  ];
  var STATUSES = [
    { key: "ontime", name: "في وقتها" },
    { key: "jamaah", name: "جماعة" },
    { key: "qada", name: "قضاء" },
    { key: "none", name: "لم تُسجل" }
  ];
  var STATUS_NAMES = { ontime: "في وقتها", jamaah: "جماعة", qada: "قضاء", none: "لم تُسجل" };

  // ---------- أدوات التواريخ (محلية، بلا أثر للمنطقة الزمنية) ----------
  function pad(n) { return String(n).padStart(2, "0"); }
  function toISO(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function addDaysISO(iso, days) {
    var p = iso.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    return toISO(d);
  }
  function dayLabel(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2])
        .toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
    } catch (e) { return iso; }
  }
  function isValidISO(iso) {
    return typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
      addDaysISO(iso, 0) === iso;
  }

  // ---------- تنظيف السجلات: لا نثق بما في التخزين ----------
  function sanitize(records) {
    var clean = {};
    if (!records || typeof records !== "object") return clean;
    Object.keys(records).forEach(function (iso) {
      if (!isValidISO(iso)) return;
      var day = records[iso];
      if (!day || typeof day !== "object") return;
      var cleanDay = {};
      PRAYERS.forEach(function (p) {
        var status = day[p.key];
        if (status === "ontime" || status === "jamaah" || status === "qada") {
          cleanDay[p.key] = status;
        }
      });
      if (Object.keys(cleanDay).length) clean[iso] = cleanDay;
    });
    return clean;
  }

  // ---------- منطق الإحصائيات النقي (قابل للاختبار) ----------
  // records: {"2026-12-15": {Fajr:"ontime", ...}} — endISO آخر يوم، days عدد الأيام للخلف شاملًا آخر يوم.
  // «يوم كامل» = سُجلت صلواته الخمس بأي حالة (في وقتها/جماعة/قضاء).
  // السلسلة الحالية: أيام كاملة متتالية تنتهي اليوم، فإن لم يكتمل اليوم بعد
  // تُحسب حتى أمس حتى لا تنكسر السلسلة قبل انتهاء اليوم.
  function PrayerTrackerStats(records, endISO, days) {
    var clean = sanitize(records);
    var end = isValidISO(endISO) ? endISO : toISO(new Date());
    var count = Math.max(1, Math.min(366, Math.floor(Number(days) || 7)));

    var stats = {
      endISO: end, days: count, totalSlots: count * PRAYERS.length,
      recorded: 0, ontime: 0, jamaah: 0, qada: 0, none: 0,
      completeDays: 0, recordedPct: 0, onTimeOrJamaahPct: 0,
      perPrayer: {}, streak: 0, bestStreak: 0, daily: []
    };
    PRAYERS.forEach(function (p) {
      stats.perPrayer[p.key] = { recorded: 0, ontime: 0, jamaah: 0, qada: 0, none: 0 };
    });

    var run = 0; // سلسلة الأيام الكاملة الجارية داخل النافذة
    for (var i = count - 1; i >= 0; i--) {
      var iso = addDaysISO(end, -i);
      var day = clean[iso] || {};
      var dayRecorded = 0;
      var statuses = {};
      PRAYERS.forEach(function (p) {
        var status = day[p.key] || "none";
        statuses[p.key] = status;
        stats.perPrayer[p.key][status]++;
        stats[status === "none" ? "none" : status]++;
        if (status !== "none") { dayRecorded++; stats.recorded++; }
      });
      var complete = dayRecorded === PRAYERS.length;
      if (complete) {
        stats.completeDays++;
        run++;
        if (run > stats.bestStreak) stats.bestStreak = run;
      } else {
        run = 0;
      }
      stats.daily.push({ iso: iso, statuses: statuses, recorded: dayRecorded, complete: complete });
    }
    stats.recordedPct = Math.round(stats.recorded / stats.totalSlots * 100);
    stats.onTimeOrJamaahPct = Math.round((stats.ontime + stats.jamaah) / stats.totalSlots * 100);

    // السلسلة الحالية قد تمتد قبل بداية النافذة، فنحسبها من كل السجلات
    function isComplete(iso) {
      var day = clean[iso] || {};
      return PRAYERS.every(function (p) { return !!day[p.key]; });
    }
    var cursor = isComplete(end) ? end : addDaysISO(end, -1);
    while (isComplete(cursor)) {
      stats.streak++;
      cursor = addDaysISO(cursor, -1);
      if (stats.streak > 3650) break; // حد أمان لا يُبلغ عمليًا
    }
    return stats;
  }
  window.PrayerTrackerStats = PrayerTrackerStats;

  // ---------- الواجهة ----------
  var root = null, els = {};
  var view = { range: 7, selectedISO: toISO(new Date()) };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function loadRecords() {
    try { return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")); }
    catch (e) { return {}; }
  }
  function saveRecords(records) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitize(records))); }
    catch (e) { /* التخزين ممتلئ: يبقى التسجيل في الجلسة فقط */ }
  }
  function setStatus(iso, prayerKey, status) {
    var records = loadRecords();
    if (!records[iso]) records[iso] = {};
    if (status === "none") delete records[iso][prayerKey];
    else records[iso][prayerKey] = status;
    if (!Object.keys(records[iso]).length) delete records[iso];
    saveRecords(records);
    render();
  }

  function buildShell() {
    root.textContent = "";
    root.classList.add("fb-root");
    root.appendChild(el("h3", "fb-title", "متتبع الصلوات"));
    root.appendChild(el("p", "fb-note muted small",
      "سجّل حالة كل فريضة، واختر أي يوم من القائمة لتعديله. الحفظ على جهازك فقط."));

    // أزرار المدى: آخر 7 أيام / آخر 30 يومًا
    var rangeRow = el("div", "fb-actions");
    els.rangeBtns = {};
    [7, 30].forEach(function (days) {
      var btn = el("button", "fb-btn", "آخر " + days + " أيام");
      btn.type = "button";
      btn.addEventListener("click", function () { view.range = days; render(); });
      els.rangeBtns[days] = btn;
      rangeRow.appendChild(btn);
    });
    els.todayBtn = el("button", "fb-btn", "اليوم");
    els.todayBtn.type = "button";
    els.todayBtn.addEventListener("click", function () {
      view.selectedISO = toISO(new Date());
      render();
    });
    rangeRow.appendChild(els.todayBtn);
    root.appendChild(rangeRow);

    els.stats = el("div", "fb-counters");
    root.appendChild(els.stats);

    els.editorTitle = el("h4", "fb-subtitle");
    root.appendChild(els.editorTitle);
    els.editor = el("div", "fb-tracker-editor");
    root.appendChild(els.editor);

    els.historyTitle = el("h4", "fb-subtitle");
    root.appendChild(els.historyTitle);
    els.history = el("div", "fb-tracker-history");
    root.appendChild(els.history);
  }

  function statCard(label, value) {
    var card = el("div", "fb-counter");
    card.appendChild(el("span", "fb-counter-label", label));
    card.appendChild(el("b", "fb-counter-value", value));
    return card;
  }

  function renderStats(stats) {
    els.stats.textContent = "";
    els.stats.appendChild(statCard("نسبة التسجيل", stats.recordedPct + "%"));
    els.stats.appendChild(statCard("في وقتها أو جماعة", stats.onTimeOrJamaahPct + "%"));
    els.stats.appendChild(statCard("أيام كاملة", stats.completeDays + " من " + stats.days));
    els.stats.appendChild(statCard("سلسلة أيام كاملة 🔥", String(stats.streak)));
    els.stats.appendChild(statCard("جماعة", String(stats.jamaah)));
    els.stats.appendChild(statCard("قضاء", String(stats.qada)));
  }

  function renderEditor(records) {
    var iso = view.selectedISO;
    var todayISO = toISO(new Date());
    els.editorTitle.textContent = (iso === todayISO ? "صلوات اليوم — " : "تعديل يوم — ") + dayLabel(iso);
    els.editor.textContent = "";
    var day = records[iso] || {};
    PRAYERS.forEach(function (p) {
      var current = day[p.key] || "none";
      var row = el("div", "fb-tracker-row");
      row.appendChild(el("span", "fb-tracker-name", p.name));
      var chips = el("div", "fb-chips");
      STATUSES.forEach(function (s) {
        var chip = el("button", "fb-chip fb-chip-" + s.key, s.name);
        chip.type = "button";
        chip.setAttribute("aria-pressed", String(current === s.key));
        if (current === s.key) chip.classList.add("fb-chip-on");
        chip.addEventListener("click", function () { setStatus(iso, p.key, s.key); });
        chips.appendChild(chip);
      });
      row.appendChild(chips);
      els.editor.appendChild(row);
    });
  }

  function renderHistory(stats) {
    els.historyTitle.textContent = "آخر " + stats.days + " أيام — اضغط يومًا لتعديله";
    els.history.textContent = "";
    var todayISO = toISO(new Date());
    // الأحدث أولًا
    stats.daily.slice().reverse().forEach(function (d) {
      var row = el("button", "fb-history-row");
      row.type = "button";
      if (d.iso === view.selectedISO) row.classList.add("fb-history-selected");
      var label = el("span", "fb-history-label",
        (d.iso === todayISO ? "اليوم — " : "") + dayLabel(d.iso) +
        (d.complete ? " ✓ كامل" : " — " + d.recorded + "/5"));
      row.appendChild(label);
      var dots = el("span", "fb-dots");
      PRAYERS.forEach(function (p) {
        var status = d.statuses[p.key];
        var dot = el("span", "fb-dot fb-dot-" + status, p.short);
        dot.title = p.name + ": " + STATUS_NAMES[status];
        dots.appendChild(dot);
      });
      row.appendChild(dots);
      row.addEventListener("click", function () { view.selectedISO = d.iso; render(); });
      els.history.appendChild(row);
    });
    var legend = el("p", "fb-note muted small",
      "الدليل: في وقتها / جماعة / قضاء / لم تُسجل — مرّر أو اضغط مطولًا على أي علامة لمعرفة الصلاة وحالتها.");
    els.history.appendChild(legend);
  }

  function render() {
    if (!root) return;
    var records = loadRecords();
    var todayISO = toISO(new Date());
    // لا نسمح باختيار يوم مستقبلي أو أقدم من المدى المعروض دون قصد
    if (view.selectedISO > todayISO) view.selectedISO = todayISO;
    var stats = PrayerTrackerStats(records, todayISO, view.range);
    Object.keys(els.rangeBtns).forEach(function (days) {
      var on = Number(days) === view.range;
      els.rangeBtns[days].classList.toggle("fb-btn-on", on);
      els.rangeBtns[days].setAttribute("aria-pressed", String(on));
    });
    renderStats(stats);
    renderEditor(records);
    renderHistory(stats);
  }

  function init(containerId) {
    root = document.getElementById(containerId);
    if (!root) return;
    view.selectedISO = toISO(new Date());
    buildShell();
    render();
    // تحديث عند تغيّر اليوم والصفحة مفتوحة
    setInterval(function () {
      if (view.selectedISO !== toISO(new Date()) && !document.hidden) render();
    }, 60000);
  }

  window.PrayerTracker = {
    init: init,
    stats: PrayerTrackerStats,
    _test: { sanitize: sanitize, addDaysISO: addDaysISO, isValidISO: isValidISO }
  };
})();
