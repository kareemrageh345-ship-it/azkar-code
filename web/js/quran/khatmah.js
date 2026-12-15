// خطة ختمة: المصحف 604 صفحات / 30 جزءًا. الورد اليومي = ceil(الصفحات المتبقية / الأيام المتبقية)
// فيتعدّل تلقائيًا عند التأخر أو التقدم. الحفظ محليًا: azkar_khatmah.
// التذكير اليومي بالورد يعمل والصفحة مفتوحة فقط (Notification أو تنبيه داخل الصفحة)، مرة يوميًا.
window.Khatmah = (function () {
  "use strict";
  var KEY = "azkar_khatmah";
  var TOTAL_PAGES = 604;
  var TOTAL_AJZA = 30;
  var bound = false;
  var timer = null;
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }

  // تواريخ محلية بصيغة YYYY-MM-DD (لا UTC حتى لا ينزاح اليوم قرب منتصف الليل)
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }
  function parseDate(s) {
    if (!s) return null;
    var p = String(s).split("-").map(Number);
    if (p.length !== 3 || p.some(function (x) { return !isFinite(x); })) return null;
    var d = new Date(p[0], p[1] - 1, p[2], 12);
    return (d.getFullYear() === p[0] && d.getMonth() === p[1] - 1 &&
      d.getDate() === p[2]) ? d : null;
  }
  function addDays(s, n) {
    var d = parseDate(s); if (!d) return null;
    d.setDate(d.getDate() + n);
    return todayStr(d);
  }
  function diffDays(a, b) { // b - a بالأيام
    var da = parseDate(a), db = parseDate(b);
    if (!da || !db) return 0;
    return Math.round((db - da) / 86400000);
  }
  function fmtDate(s) {
    var d = parseDate(s); if (!d) return "";
    try {
      return d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return s; }
  }

  function load() {
    var st = { days: 30, customDays: 40, startDate: null, pagesDone: 0,
               reminderTime: "07:00", reminderEnabled: false,
               lastDoneDate: null, lastWard: 0, lastReminderDate: null };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) for (var k in st) if (k in saved) st[k] = saved[k];
    } catch (e) {}
    st.pagesDone = Math.floor(Math.max(0, Math.min(TOTAL_PAGES, Number(st.pagesDone) || 0)));
    st.days = Math.min(3650, Math.max(1, Math.floor(Number(st.days)) || 30));
    st.customDays = Math.min(3650, Math.max(1, Math.floor(Number(st.customDays)) || 40));
    if (typeof st.startDate !== "string" || !parseDate(st.startDate)) st.startDate = null;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(st.reminderTime || "")) st.reminderTime = "07:00";
    st.reminderEnabled = !!st.reminderEnabled;
    return st;
  }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // حساب نقي قابل للاختبار: حالة + تاريخ اليوم -> أرقام الخطة
  function calc(st, today) {
    var days = Math.min(3650, Math.max(1, Math.floor(Number(st.days) || 30)));
    var done = Math.max(0, Math.min(TOTAL_PAGES, Number(st.pagesDone) || 0));
    var remaining = TOTAL_PAGES - done;
    var out = { days: days, done: done, remaining: remaining,
                pct: done >= TOTAL_PAGES ? 100 : Math.min(99, Math.floor((done / TOTAL_PAGES) * 100)),
                complete: remaining === 0, started: !!st.startDate,
                ward: 0, wardAjza: 0, dayIndex: 0, daysLeft: days,
                endDate: null, overdue: false, doneToday: st.lastDoneDate === today };
    if (!st.startDate) {
      out.ward = Math.ceil(TOTAL_PAGES / days);
    } else {
      out.dayIndex = Math.max(1, diffDays(st.startDate, today) + 1); // يوم البدء = اليوم الأول، ولا يوم سالب لبداية مستقبلية
      out.endDate = addDays(st.startDate, days - 1);
      out.overdue = out.dayIndex > days && !out.complete;
      out.daysLeft = Math.max(1, days - out.dayIndex + 1); // شاملًا اليوم؛ وبعد الموعد: كل المتبقي اليوم
      out.ward = remaining ? Math.ceil(remaining / out.daysLeft) : 0;
    }
    out.wardAjza = Math.round((out.ward / (TOTAL_PAGES / TOTAL_AJZA)) * 10) / 10;
    return out;
  }

  function selectedDays() {
    var sel = $("khatmahDays");
    var v = sel ? String(sel.value) : "30";
    var n = parseInt(v, 10);
    if (!isNaN(n) && n > 0 && String(n) === v.trim()) return { days: n, custom: false };
    // قيمة غير رقمية (مثل custom أو مخصص) = مدة مخصصة
    var custom = parseInt(($("khatmahCustomDays") || {}).value, 10);
    return { days: (!isNaN(custom) && custom > 0) ? custom : 40, custom: true };
  }

  function render() {
    var st = load();
    var c = calc(st, todayStr());
    var sel = $("khatmahDays"), customEl = $("khatmahCustomDays");
    if (sel && document.activeElement !== sel) {
      var wanted = [30, 60, 90].indexOf(st.days) !== -1 ? String(st.days) : null;
      // طابق قيمة الخيار المخصص مهما كانت صيغتها في الصفحة
      var has = false;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === wanted) has = true;
      if (wanted && has) sel.value = wanted;
      else for (var j = 0; j < sel.options.length; j++) {
        if (isNaN(parseInt(sel.options[j].value, 10))) { sel.value = sel.options[j].value; break; }
      }
    }
    if (customEl) {
      if (document.activeElement !== customEl) customEl.value = st.customDays || st.days;
      customEl.hidden = !selectedDays().custom;
      customEl.disabled = !selectedDays().custom;
    }
    var pagesEl = $("khatmahPagesDone");
    if (pagesEl && document.activeElement !== pagesEl) pagesEl.value = c.done;
    if (pagesEl) { pagesEl.min = 0; pagesEl.max = TOTAL_PAGES; }
    var bar = $("khatmahProgressBar");
    if (bar) {
      bar.style.width = c.pct + "%";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuenow", c.pct);
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
    }
    var pct = $("khatmahPct");
    if (pct) pct.textContent = c.pct + "% — أتممت " + c.done + " من " + TOTAL_PAGES + " صفحة";
    var doneBtn = $("khatmahDoneTodayBtn");
    if (doneBtn) {
      doneBtn.disabled = !c.started || c.complete || c.doneToday;
      doneBtn.textContent = c.complete ? "🎉 أتممت الختمة" :
        c.doneToday ? "✅ أتممت ورد اليوم" : "أتممت ورد اليوم (+" + c.ward + " صفحة)";
    }
    var timeEl = $("khatmahReminderTime");
    if (timeEl && document.activeElement !== timeEl) timeEl.value = st.reminderTime || "07:00";
    var remToggle = $("khatmahReminderToggle");
    if (remToggle) {
      if (remToggle.type === "checkbox") remToggle.checked = !!st.reminderEnabled;
      else {
        remToggle.setAttribute("aria-pressed", st.reminderEnabled ? "true" : "false");
        remToggle.classList.toggle("active", !!st.reminderEnabled);
        remToggle.textContent = st.reminderEnabled ? "🔔 تذكير الورد: مفعّل" : "🔕 تذكير الورد: متوقف";
      }
    }
    var info = $("khatmahInfo");
    if (!info) return;
    if (c.complete) {
      info.textContent = "🎉 ما شاء الله، أتممت ختمة المصحف كاملة (" + TOTAL_PAGES + " صفحة). " +
        "ابدأ ختمة جديدة بزر بدء الخطة متى شئت.";
    } else if (!c.started) {
      info.textContent = "خطة " + c.days + " يومًا: الورد اليومي نحو " + c.ward + " صفحة" +
        " (≈ " + c.wardAjza + " جزء) يوميًا. اضغط «بدء الخطة» ليبدأ العد من اليوم.";
    } else {
      info.textContent =
        "اليوم " + Math.min(c.dayIndex, c.days) + " من " + c.days +
        " · بدأت " + fmtDate(st.startDate) + " · الانتهاء المخطط " + fmtDate(c.endDate) +
        " · المتبقي " + c.remaining + " صفحة" +
        (c.doneToday ?
          " · ✅ أتممت ورد اليوم (" + (st.lastWard || c.ward) + " صفحة)، ورد الغد يُحسب من المتبقي" :
          " · ورد اليوم " + c.ward + " صفحة (≈ " + c.wardAjza + " جزء)") +
        (c.overdue ? " · ⚠️ تجاوزت الموعد المخطط، الورد الآن كل المتبقي — أو أعد بدء الخطة بمدة أطول" : "");
    }
  }

  function startPlan() {
    var st = load();
    if (st.startDate && st.pagesDone > 0 && st.pagesDone < TOTAL_PAGES &&
        typeof confirm === "function" &&
        !confirm("بدء خطة جديدة سيصفّر الصفحات المنجزة الحالية (" + st.pagesDone + "). متابعة؟")) return;
    var sel = selectedDays();
    st.days = sel.days;
    if (sel.custom) st.customDays = sel.days;
    st.startDate = todayStr();
    st.pagesDone = 0;
    st.lastDoneDate = null;
    st.lastWard = 0;
    save(st); render();
    var c = calc(st, todayStr());
    toastFn("بدأت خطة الختمة: " + c.days + " يومًا، ورد اليوم " + c.ward + " صفحة 🌿");
  }

  function doneToday() {
    var st = load();
    var today = todayStr();
    var c = calc(st, today);
    if (!c.started || c.complete) return;
    if (c.doneToday) { toastFn("سجّلت ورد اليوم بالفعل ✅"); return; }
    st.pagesDone = Math.min(TOTAL_PAGES, st.pagesDone + c.ward);
    st.lastDoneDate = today;
    st.lastWard = c.ward;
    save(st); render();
    toastFn(st.pagesDone >= TOTAL_PAGES ? "🎉 أتممت الختمة، تقبل الله منك" :
      "أحسنت، أضيف ورد اليوم (" + c.ward + " صفحة) 🌿");
  }

  function resetPlan() {
    if (typeof confirm === "function" && !confirm("تصفير خطة الختمة والتقدم؟")) return;
    var st = load();
    st.startDate = null; st.pagesDone = 0; st.lastDoneDate = null; st.lastWard = 0;
    save(st); render();
    toastFn("صُفّرت خطة الختمة");
  }

  // ---------- التذكير اليومي (والصفحة مفتوحة، مرة يوميًا) ----------
  function checkReminder() {
    var st = load();
    if (!st.reminderEnabled || !st.startDate) return;
    if (window.SmartAlerts && window.SmartAlerts.shouldSuppressNotification("khatmah")) return; // عدم إزعاج وقت الصلاة
    var today = todayStr();
    if (st.lastReminderDate === today || st.lastDoneDate === today) return;
    var now = new Date();
    var hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    if (hhmm < (st.reminderTime || "07:00")) return;
    var c = calc(st, today);
    if (c.complete) return;
    st.lastReminderDate = today;
    save(st);
    if (window.NotificationCenter) window.NotificationCenter.log("📖 ورد الختمة اليومي",
      "ورد اليوم من الختمة: " + c.ward + " صفحة، تقبل الله منك", "khatmah");
    var body = "ورد اليوم من الختمة: " + c.ward + " صفحة (≈ " + c.wardAjza + " جزء)، تقبل الله منك";
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification("📖 ورد الختمة اليومي", { body: body }); return; } catch (e) {}
    }
    toastFn(body);
  }

  function setReminder(enabled) {
    var st = load();
    var timeEl = $("khatmahReminderTime");
    if (timeEl && timeEl.value) st.reminderTime = timeEl.value;
    st.reminderEnabled = !!enabled;
    save(st); render();
    toastFn(enabled ? "فُعّل تذكير الورد اليومي الساعة " + st.reminderTime + " (والصفحة مفتوحة)" :
      "أُوقف تذكير الورد");
    if (enabled) checkReminder();
  }

  function setup() {
    if (bound) return;
    bound = true;
    var startBtn = $("khatmahStartBtn");
    if (startBtn) startBtn.addEventListener("click", startPlan);
    var doneBtn = $("khatmahDoneTodayBtn");
    if (doneBtn) doneBtn.addEventListener("click", doneToday);
    var resetBtn = $("khatmahResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetPlan);
    var sel = $("khatmahDays"), customEl = $("khatmahCustomDays");
    function onDaysChange() {
      var st = load();
      var s = selectedDays();
      st.days = s.days;
      if (s.custom) st.customDays = s.days;
      // تغيير المدة قبل البدء يحدّث المعاينة فقط؛ وبعد البدء يعيد حساب الورد على المتبقي
      save(st); render();
    }
    if (sel) sel.addEventListener("change", onDaysChange);
    if (customEl) customEl.addEventListener("change", onDaysChange);
    var pagesEl = $("khatmahPagesDone");
    if (pagesEl) pagesEl.addEventListener("change", function () {
      var st = load();
      var v = parseInt(pagesEl.value, 10);
      st.pagesDone = isNaN(v) ? st.pagesDone : Math.max(0, Math.min(TOTAL_PAGES, v));
      save(st); render();
    });
    var timeEl = $("khatmahReminderTime");
    if (timeEl) timeEl.addEventListener("change", function () {
      var st = load();
      st.reminderTime = timeEl.value || st.reminderTime;
      st.lastReminderDate = null; // اسمح بتذكير اليوم بالوقت الجديد إن لم يحن بعد
      save(st); render();
    });
    var remToggle = $("khatmahReminderToggle");
    if (remToggle) {
      if (remToggle.type === "checkbox") {
        remToggle.addEventListener("change", function () {
          if (remToggle.checked && "Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then(function () { setReminder(true); });
          } else setReminder(remToggle.checked);
        });
      } else {
        remToggle.addEventListener("click", function () {
          var enabling = !load().reminderEnabled;
          if (enabling && "Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then(function () { setReminder(true); });
          } else setReminder(enabling);
        });
      }
    }
    render();
    checkReminder();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { checkReminder(); }, 30000);
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, _calc: calc };
})();
