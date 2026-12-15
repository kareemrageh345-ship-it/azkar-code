// التنبيهات الذكية وعدم الإزعاج وقت الصلاة والسنن.
// تشبيه بسيط: هذا الملف «منبّه مهذّب»؛ يذكّرك بالسنن، ويصمت أثناء نافذة الصلاة.
// حدود المتصفح بصراحة: الإشعارات تعمل ما دامت الصفحة مفتوحة (أو مثبتة كتطبيق ويب
// يدعمه المتصفح)، ولا نعد بوصولها والهاتف مقفل تمامًا مثل التطبيقات الأصلية.
// «عدم الإزعاج» هنا يكتم إشعارات هذا البرنامج التي تستشير shouldSuppressNotification()
// (تنبيهات هذه الوحدة أولًا)، ولا يستطيع كتم الهاتف أو التطبيقات الأخرى،
// ولا يكتم صوت الأذان نفسه؛ الأذان يتحكم فيه قسم الأذان (adhan.js).
(function (root) {
  "use strict";

  var SETTINGS_KEY = "azkar_smart_alerts_v1";
  var FIRED_KEY = "azkar_smart_alerts_fired_v1";
  var GRACE_MS = 2 * 60 * 60 * 1000; // مهلة إرسال متأخر بعد انتهاء كتم الصلاة
  var CHECK_MS = 30000;

  var STRINGS = {
    title: "🔔 التنبيهات الذكية وعدم الإزعاج",
    master: "تفعيل التنبيهات الذكية",
    stopAll: "إيقاف كل التنبيهات الذكية",
    stoppedAll: "أُوقفت كل التنبيهات الذكية",
    permission: "السماح بإشعارات المتصفح",
    dnd: "عدم الإزعاج وقت الصلاة: كتم تنبيهات البرنامج حول كل صلاة",
    dndBefore: "الكتم قبل الصلاة (دقيقة)",
    dndAfter: "الكتم بعد الصلاة (دقيقة)",
    fast: "تذكير صيام الاثنين والخميس",
    fastEvening: "مساء اليوم السابق (الأحد والأربعاء)",
    fastMorning: "صباح يوم الصيام (الاثنين والخميس)",
    kahf: "تذكير سورة الكهف يوم الجمعة",
    dua: "تذكير دعاء بعد الأذان",
    duaDelay: "بعد دخول وقت الصلاة (دقيقة)",
    time: "الوقت",
    next: "التنبيه القادم",
    none: "لا تنبيه قادم مفعّل الآن",
    note: "تعمل الإشعارات ما دامت الصفحة مفتوحة في المتصفح، وقد لا تصل والهاتف مقفل تمامًا. " +
      "عدم الإزعاج يكتم تنبيهات البرنامج فقط، ولا يكتم الهاتف أو التطبيقات الأخرى أو صوت الأذان نفسه.",
    permGranted: "إشعارات المتصفح مسموحة ✓",
    permDenied: "إشعارات المتصفح مرفوضة من إعدادات المتصفح؛ ستظهر التذكيرات داخل الصفحة فقط",
    permDefault: "لم يُطلب إذن الإشعارات بعد؛ اضغط زر السماح",
    permUnsupported: "هذا المتصفح لا يدعم إشعارات الويب؛ ستظهر التذكيرات داخل الصفحة فقط",
    dndNow: "عدم الإزعاج مفعّل الآن حول صلاة",
    fastEveningTitle: "تذكير صيام الغد",
    fastMorningTitle: "صيام اليوم",
    kahfTitle: "سورة الكهف",
    duaTitle: "دعاء بعد الأذان"
  };

  var DEFAULTS = {
    enabled: false,
    dnd: { enabled: true, beforeMin: 5, afterMin: 20 },
    fast: { enabled: true, evening: true, eveningTime: "20:00", morning: true, morningTime: "04:30" },
    kahf: { enabled: true, time: "08:00" },
    dua: { enabled: true, delayMin: 3 }
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clampInt(v, min, max, fallback) {
    v = Math.round(Number(v));
    if (!isFinite(v)) return fallback;
    return Math.min(max, Math.max(min, v));
  }
  function validTime(v, fallback) {
    return (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) ? v : fallback;
  }

  // تطبيع الإعدادات: أي قيمة فاسدة ترجع للافتراضي، حتى لا تكسر نسخة قديمة الواجهة
  function normalizeSettings(raw) {
    var s = clone(DEFAULTS);
    if (!raw || typeof raw !== "object") return s;
    s.enabled = !!raw.enabled;
    if (raw.dnd) {
      s.dnd.enabled = raw.dnd.enabled !== false;
      s.dnd.beforeMin = clampInt(raw.dnd.beforeMin, 0, 60, DEFAULTS.dnd.beforeMin);
      s.dnd.afterMin = clampInt(raw.dnd.afterMin, 0, 120, DEFAULTS.dnd.afterMin);
    }
    if (raw.fast) {
      s.fast.enabled = raw.fast.enabled !== false;
      s.fast.evening = raw.fast.evening !== false;
      s.fast.morning = raw.fast.morning !== false;
      s.fast.eveningTime = validTime(raw.fast.eveningTime, DEFAULTS.fast.eveningTime);
      s.fast.morningTime = validTime(raw.fast.morningTime, DEFAULTS.fast.morningTime);
    }
    if (raw.kahf) {
      s.kahf.enabled = raw.kahf.enabled !== false;
      s.kahf.time = validTime(raw.kahf.time, DEFAULTS.kahf.time);
    }
    if (raw.dua) {
      s.dua.enabled = raw.dua.enabled !== false;
      s.dua.delayMin = clampInt(raw.dua.delayMin, 0, 30, DEFAULTS.dua.delayMin);
    }
    return s;
  }

  function loadSettings() {
    try { return normalizeSettings(JSON.parse(root.localStorage.getItem(SETTINGS_KEY) || "null")); }
    catch (e) { return normalizeSettings(null); }
  }
  function saveSettings(s) {
    try { root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(s))); } catch (e) {}
  }
  function loadFired() {
    try {
      var f = JSON.parse(root.localStorage.getItem(FIRED_KEY) || "null");
      return (f && typeof f === "object") ? f : {};
    } catch (e) { return {}; }
  }
  function saveFired(fired, nowMs) {
    var cutoff = (nowMs || Date.now()) - 3 * 86400000;
    Object.keys(fired).forEach(function (k) { if (Number(fired[k]) < cutoff) delete fired[k]; });
    try { root.localStorage.setItem(FIRED_KEY, JSON.stringify(fired)); } catch (e) {}
  }

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function atTime(day, hhmm) {
    var p = hhmm.split(":");
    var d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Number(p[0]), Number(p[1]), 0, 0);
    return d.getTime();
  }

  // نافذة عدم الإزعاج: [الصلاة - قبل، الصلاة + بعد) — النهاية نفسها غير مكتومة
  function dndWindow(nowMs, scheduleRows, settings) {
    var s = normalizeSettings(settings);
    if (!s.dnd.enabled || !scheduleRows) return null; // الكتم يعمل ولو المفتاح الرئيسي مغلقًا
    for (var i = 0; i < scheduleRows.length; i++) {
      var r = scheduleRows[i];
      if (!r || !isFinite(r.epoch)) continue;
      var start = r.epoch - s.dnd.beforeMin * 60000;
      var end = r.epoch + s.dnd.afterMin * 60000;
      if (nowMs >= start && nowMs < end) {
        return { active: true, prayer: r, startsAt: start, endsAt: end };
      }
    }
    return null;
  }

  // دعاء بعد الأذان مستثنى عمدًا: هو مقصود داخل النافذة، والمستخدم فعّله بنفسه
  function shouldSuppressNotification(nowMs, scheduleRows, settings, kind) {
    if (kind === "dua-after-adhan") return false;
    return !!dndWindow(nowMs, scheduleRows, settings);
  }

  function hijriOf(date) {
    try {
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",
        { day: "numeric", month: "numeric" }).formatToParts(date);
      var m = {};
      parts.forEach(function (x) { m[x.type] = Number(x.value); });
      return m.month ? m : null;
    } catch (e) { return null; }
  }
  function fastForbidden(date) {
    var h = hijriOf(date);
    return !!h && (h.month === 9 || (h.month === 10 && h.day === 1) ||
      (h.month === 12 && h.day >= 10 && h.day <= 13));
  }

  // أحداث يوم محلي واحد (دالة نقية قابلة للاختبار). scheduleRows لصلوات ذلك اليوم فقط.
  function buildEventsForDate(day, settings, scheduleRows) {
    var s = normalizeSettings(settings);
    var events = [];
    if (!s.enabled) return events;
    var dow = day.getDay(); // 0 الأحد ... 5 الجمعة
    var key = dateKey(day);

    var tomorrowDate = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    if (s.fast.enabled && s.fast.evening && (dow === 0 || dow === 3) &&
        !fastForbidden(tomorrowDate)) {
      var tomorrow = dow === 0 ? "الاثنين" : "الخميس";
      events.push({
        id: "fast-evening:" + key, kind: "fast-evening", at: atTime(day, s.fast.eveningTime),
        title: STRINGS.fastEveningTitle,
        body: "غدًا " + tomorrow + "، وهو من أيام صيام السنة. إن نويت الصيام فجهّز سحورك، تقبل الله منك."
      });
    }
    if (s.fast.enabled && s.fast.morning && (dow === 1 || dow === 4) &&
        !fastForbidden(day)) {
      events.push({
        id: "fast-morning:" + key, kind: "fast-morning", at: atTime(day, s.fast.morningTime),
        title: STRINGS.fastMorningTitle,
        body: "اليوم " + (dow === 1 ? "الاثنين" : "الخميس") + "، يوم صيام سنة. تقبل الله صيامك."
      });
    }
    if (s.kahf.enabled && dow === 5) {
      events.push({
        id: "kahf:" + key, kind: "kahf", at: atTime(day, s.kahf.time),
        title: STRINGS.kahfTitle,
        body: "اليوم الجمعة؛ لا تنسَ قراءة سورة الكهف، نورٌ ما بين الجمعتين."
      });
    }
    if (s.dua.enabled && scheduleRows) {
      scheduleRows.forEach(function (r) {
        if (!r || !isFinite(r.epoch)) return;
        // لا نولّد دعاءً لصلاة من يوم آخر إن مرّرت الواجهة جدولًا قديمًا
        if (dateKey(new Date(r.epoch)) !== key) return;
        events.push({
          id: "dua-after-adhan:" + key + ":" + r.key, kind: "dua-after-adhan",
          at: r.epoch + s.dua.delayMin * 60000,
          title: STRINGS.duaTitle,
          body: "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، " +
            "آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ" +
            " (رواه البخاري) — بعد أذان " + (r.name || r.key)
        });
      });
    }
    return events.sort(function (a, b) { return a.at - b.at; });
  }

  // المستحق الآن: وقته مرّ، ضمن مهلة الإرسال، لم يُرسل، وغير مكتوم بنافذة الصلاة
  function dueEvents(nowMs, settings, scheduleRows, fired) {
    var today = new Date(nowMs);
    var yesterday = new Date(nowMs - 86400000);
    // أحداث أمس قد تكون مكتومة حتى بعد منتصف الليل (عشاء متأخرة) فتُفحص أيضًا
    var all = buildEventsForDate(yesterday, settings, null)
      .concat(buildEventsForDate(today, settings, scheduleRows));
    return all.filter(function (ev) {
      if (fired && fired[ev.id]) return false;
      if (nowMs < ev.at || nowMs - ev.at > GRACE_MS) return false;
      return !shouldSuppressNotification(nowMs, scheduleRows, settings, ev.kind);
    });
  }

  // أقرب حدث قادم خلال 8 أيام (دعاء بعد الأذان معروف لليوم فقط لأن الجدول يومي)
  function nextEvent(nowMs, settings, scheduleRows) {
    var found = null;
    for (var i = 0; i < 8 && !found; i++) {
      var day = new Date(nowMs + i * 86400000);
      var rows = i === 0 ? scheduleRows : null;
      buildEventsForDate(day, settings, rows).forEach(function (ev) {
        if (ev.at > nowMs && (!found || ev.at < found.at)) found = ev;
      });
    }
    return found;
  }

  // ---------- الواجهة ----------
  var settings = loadSettings();
  var timer = null;
  var els = {};

  function schedule() {
    try {
      if (typeof root.PrayerSchedule !== "function") return null;
      var rows = root.PrayerSchedule();
      return (rows && rows.length) ? rows : null;
    } catch (e) { return null; }
  }
  function toast(msg) { if (root.AzkarApp && root.AzkarApp.toast) root.AzkarApp.toast(msg); }
  function notify(title, body) {
    if (root.NotificationCenter) root.NotificationCenter.log(title, body, "smart");
    try {
      if ("Notification" in root && root.Notification.permission === "granted") {
        new root.Notification(title, { body: body });
        return true;
      }
    } catch (e) {}
    return false;
  }
  function permissionText() {
    if (!("Notification" in root)) return STRINGS.permUnsupported;
    if (root.Notification.permission === "granted") return STRINGS.permGranted;
    if (root.Notification.permission === "denied") return STRINGS.permDenied;
    return STRINGS.permDefault;
  }

  function tick() {
    var now = Date.now();
    var rows = schedule();
    var fired = loadFired();
    var due = dueEvents(now, settings, rows, fired);
    due.forEach(function (ev) {
      fired[ev.id] = now; // التسجيل قبل الإرسال يمنع التكرار كل 30 ثانية
      if (!notify(ev.title, ev.body)) toast(ev.title + ": " + ev.body);
    });
    if (due.length) saveFired(fired, now);
    renderStatus(now, rows);
  }

  function fmtWhen(ms) {
    var d = new Date(ms);
    var day = d.toLocaleDateString("ar-EG", { weekday: "long" });
    return day + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function renderStatus(now, rows) {
    if (!els.status) return;
    now = now || Date.now();
    rows = rows || schedule();
    var win = dndWindow(now, rows, settings);
    var next = nextEvent(now, settings, rows);
    var parts = [permissionText()];
    if (win) parts.push(STRINGS.dndNow + " " + (win.prayer.name || win.prayer.key) +
      " حتى " + pad(new Date(win.endsAt).getHours()) + ":" + pad(new Date(win.endsAt).getMinutes()));
    parts.push(STRINGS.next + ": " + (next ? next.title + " — " + fmtWhen(next.at) : STRINGS.none));
    els.status.textContent = parts.join(" · ");
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function toggleRow(labelText, checked, onChange) {
    var label = el("label", "sa-row");
    var input = el("input");
    input.type = "checkbox"; input.checked = !!checked; input.style.width = "auto";
    input.addEventListener("change", function () { onChange(input.checked); });
    label.appendChild(input);
    label.appendChild(el("span", null, labelText));
    return { row: label, input: input };
  }
  function numberRow(labelText, value, min, max, onChange) {
    var label = el("label", "sa-row");
    label.appendChild(el("span", null, labelText));
    var input = el("input", "sa-num");
    input.type = "number"; input.min = min; input.max = max; input.value = value;
    input.addEventListener("change", function () { onChange(clampInt(input.value, min, max, value)); input.value = settingsValue(input); });
    label.appendChild(input);
    return { row: label, input: input };
    function settingsValue(inp) { return inp.value; }
  }
  function timeRow(labelText, value, onChange) {
    var label = el("label", "sa-row");
    label.appendChild(el("span", null, labelText));
    var input = el("input", "sa-time");
    input.type = "time"; input.value = value;
    input.addEventListener("change", function () { if (input.value) onChange(input.value); });
    label.appendChild(input);
    return { row: label, input: input };
  }
  function persist() { settings = normalizeSettings(settings); saveSettings(settings); renderStatus(); }

  function build(container) {
    container.textContent = "";
    container.classList.add("sa-box");
    container.appendChild(el("h2", null, STRINGS.title));

    var master = toggleRow(STRINGS.master, settings.enabled, function (on) {
      settings.enabled = on; persist();
      if (on) requestPermission();
      tick();
    });
    container.appendChild(master.row);
    els.master = master.input;

    var stopBtn = el("button", "sa-stop", STRINGS.stopAll);
    stopBtn.type = "button";
    stopBtn.addEventListener("click", function () {
      settings.enabled = false;
      if (els.master) els.master.checked = false;
      persist(); toast(STRINGS.stoppedAll);
    });
    var permBtn = el("button", null, STRINGS.permission);
    permBtn.type = "button";
    permBtn.addEventListener("click", requestPermission);
    var btnRow = el("div", "row");
    btnRow.appendChild(stopBtn); btnRow.appendChild(permBtn);
    container.appendChild(btnRow);

    container.appendChild(toggleRow(STRINGS.dnd, settings.dnd.enabled, function (on) {
      settings.dnd.enabled = on; persist();
    }).row);
    container.appendChild(numberRow(STRINGS.dndBefore, settings.dnd.beforeMin, 0, 60, function (v) {
      settings.dnd.beforeMin = v; persist();
    }).row);
    container.appendChild(numberRow(STRINGS.dndAfter, settings.dnd.afterMin, 0, 120, function (v) {
      settings.dnd.afterMin = v; persist();
    }).row);

    container.appendChild(toggleRow(STRINGS.fast, settings.fast.enabled, function (on) {
      settings.fast.enabled = on; persist();
    }).row);
    container.appendChild(toggleRow(STRINGS.fastEvening, settings.fast.evening, function (on) {
      settings.fast.evening = on; persist();
    }).row);
    container.appendChild(timeRow(STRINGS.time, settings.fast.eveningTime, function (v) {
      settings.fast.eveningTime = v; persist();
    }).row);
    container.appendChild(toggleRow(STRINGS.fastMorning, settings.fast.morning, function (on) {
      settings.fast.morning = on; persist();
    }).row);
    container.appendChild(timeRow(STRINGS.time, settings.fast.morningTime, function (v) {
      settings.fast.morningTime = v; persist();
    }).row);

    container.appendChild(toggleRow(STRINGS.kahf, settings.kahf.enabled, function (on) {
      settings.kahf.enabled = on; persist();
    }).row);
    container.appendChild(timeRow(STRINGS.time, settings.kahf.time, function (v) {
      settings.kahf.time = v; persist();
    }).row);

    container.appendChild(toggleRow(STRINGS.dua, settings.dua.enabled, function (on) {
      settings.dua.enabled = on; persist();
    }).row);
    container.appendChild(numberRow(STRINGS.duaDelay, settings.dua.delayMin, 0, 30, function (v) {
      settings.dua.delayMin = v; persist();
    }).row);

    els.status = el("p", "muted small sa-status");
    els.status.setAttribute("role", "status");
    container.appendChild(els.status);
    container.appendChild(el("p", "muted small", STRINGS.note));
  }

  function requestPermission() {
    try {
      if ("Notification" in root && root.Notification.permission === "default") {
        var p = root.Notification.requestPermission();
        if (p && p.then) p.then(function () { renderStatus(); }).catch(function () { renderStatus(); });
        return;
      }
    } catch (e) {}
    renderStatus();
  }

  function init(containerId) {
    settings = loadSettings();
    var container = containerId ? document.getElementById(containerId) : null;
    if (container) build(container);
    if (timer) clearInterval(timer);
    timer = setInterval(tick, CHECK_MS);
    tick();
  }

  var api = {
    init: init,
    STRINGS: STRINGS,
    DEFAULTS: clone(DEFAULTS),
    getSettings: function () { return clone(settings); },
    // للوحدات الأخرى (التذكيرات/الختمة): هل نكتم إشعارًا الآن؟
    isDndActive: function (nowMs) { return !!dndWindow(nowMs || Date.now(), schedule(), settings); },
    shouldSuppressNotification: function (kind, nowMs) {
      return shouldSuppressNotification(nowMs || Date.now(), schedule(), settings, kind);
    },
    _normalizeSettings: normalizeSettings,
    _dndWindow: dndWindow,
    _shouldSuppress: shouldSuppressNotification,
    _buildEventsForDate: buildEventsForDate,
    _dueEvents: dueEvents,
    _nextEvent: nextEvent
  };

  root.SmartAlerts = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
