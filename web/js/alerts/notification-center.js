// مركز الإشعارات: سجل واحد لما نبهك به البرنامج، وعدّاد لغير المقروء.
// تشبيه بسيط: «صندوق بريد» للتنبيهات؛ حتى لو فاتك إشعار المتصفح،
// تجد عنوانه ونصه ووقته هنا. التسجيل بـ log() فقط، ولا يرسل هذا الملف
// إشعار متصفح بنفسه حتى لا يصل الإشعار مرتين.
// حدّ صادق: الإشعارات تعمل والصفحة مفتوحة (أو مصغّرة حيث يسمح الجهاز)؛
// إغلاقها تمامًا قد يوقف وصولها، لكن السجل يبقى محفوظًا على الجهاز.
(function (root) {
  "use strict";

  var LOG_KEY = "azkar_notification_log_v1";
  var MAX_ENTRIES = 100; // حد السجل: الأحدث أولًا، وما زاد يسقط من الذيل
  var REFRESH_MS = 60000; // تحديث «القادم» وحالة الإذن كل دقيقة

  var KIND_LABELS = {
    prayer: "صلاة", adhan: "أذان", reminder: "تذكير",
    smart: "تنبيه ذكي", info: "إشعار"
  };

  // تطبيع السجل: أي قيمة فاسدة تسقط، والناتج نظيف مرتب الأحدث أولًا.
  // دالة نقية: لا تقرأ ولا تكتب تخزينًا.
  function normalize(raw) {
    if (!Array.isArray(raw)) return [];
    var clean = [];
    raw.forEach(function (item, i) {
      if (!item || typeof item !== "object") return;
      var title = String(item.title == null ? "" : item.title).trim().slice(0, 200);
      var body = String(item.body == null ? "" : item.body).trim().slice(0, 1000);
      if (!title && !body) return;
      var at = Number(item.at);
      clean.push({
        title: title,
        body: body,
        kind: String(item.kind == null ? "info" : item.kind).trim().slice(0, 40) || "info",
        at: isFinite(at) && at > 0 ? at : 0,
        read: !!item.read,
        _i: i // ترتيب الإدخال الأصلي، لكسر التعادل بثبات
      });
    });
    clean.sort(function (a, b) { return b.at - a.at || a._i - b._i; });
    return clean.slice(0, MAX_ENTRIES).map(function (item) {
      return { title: item.title, body: item.body, kind: item.kind, at: item.at, read: item.read };
    });
  }

  // حفظ آمن: التخزين قد يكون ممتلئًا أو محجوبًا، فلا نكسر الواجهة بسببه
  function loadLog() {
    try { return normalize(JSON.parse(root.localStorage.getItem(LOG_KEY) || "null")); }
    catch (e) { return []; }
  }
  function saveLog(list) {
    try { root.localStorage.setItem(LOG_KEY, JSON.stringify(normalize(list))); }
    catch (e) {}
  }

  // تسجيل إشعار: يبقى في السجل حتى لو لم يصل إشعار متصفح أصلًا
  function log(title, body, kind) {
    var entry = {
      title: String(title == null ? "" : title).trim(),
      body: String(body == null ? "" : body).trim(),
      kind: String(kind == null ? "info" : kind).trim() || "info",
      at: Date.now(),
      read: false
    };
    if (!entry.title && !entry.body) return null;
    var list = normalize([entry].concat(loadLog()));
    saveLog(list);
    render();
    return list[0] || null;
  }

  function unreadCount() {
    return loadLog().filter(function (item) { return !item.read; }).length;
  }
  function markAllRead() {
    var list = loadLog().map(function (item) {
      return { title: item.title, body: item.body, kind: item.kind, at: item.at, read: true };
    });
    saveLog(list);
    render();
    return list;
  }
  function clearLog() {
    saveLog([]);
    render();
    return [];
  }

  // جدول صلوات اليوم إن وُجد، وإلا null بصدق (يُقرأ مرة واحدة لكل عرض)
  function scheduleRows() {
    try {
      if (typeof root.PrayerSchedule !== "function") return null;
      var rows = root.PrayerSchedule();
      return (Array.isArray(rows) && rows.length) ? rows : null;
    } catch (e) { return null; }
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function fmtWhen(ms) {
    if (!ms) return "وقت غير معروف";
    var d = new Date(ms);
    var day = "";
    try {
      day = d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
    } catch (e) { day = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    return day + " — " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function fmtRemaining(ms) {
    var mins = Math.round(ms / 60000);
    if (mins < 1) return "أقل من دقيقة";
    if (mins < 60) return mins + " دقيقة";
    return Math.floor(mins / 60) + " س " + pad(mins % 60) + " د";
  }
  function permissionState() {
    if (!("Notification" in root) || !root.Notification) return "unsupported";
    return root.Notification.permission || "default";
  }
  function permissionText() {
    var p = permissionState();
    if (p === "granted") return "إشعارات المتصفح مسموحة ✓";
    if (p === "denied") return "إشعارات المتصفح مرفوضة من إعدادات المتصفح؛ " +
      "لن تصل إشعارات خارج الصفحة، لكن السجل هنا يعمل";
    if (p === "unsupported") return "هذا المتصفح لا يدعم إشعارات الويب؛ السجل هنا يعمل";
    return "لم يُطلب إذن الإشعارات بعد؛ اضغط زر طلب الإذن";
  }

  var els = {};
  var built = false;
  var timer = null;
  var clearArmed = false, clearArmTimer = null;

  // حالة الإذن و«القادم» فقط؛ يحدّثهما المؤقّت دون إعادة بناء السجل
  function renderStatus() {
    if (!built || !els.upcoming) return;
    els.permission.textContent = permissionText();
    els.permBtn.disabled = permissionState() !== "default";

    var now = Date.now();
    var rows = scheduleRows();
    var next = null;
    (rows || []).forEach(function (r) {
      if (!r || !isFinite(r.epoch) || r.epoch <= now) return;
      if (!next || r.epoch < next.epoch) next = r;
    });
    if (next) {
      var timeText = next.time || (pad(new Date(next.epoch).getHours()) + ":" +
        pad(new Date(next.epoch).getMinutes()));
      els.upcoming.textContent = "القادم: صلاة " + (next.name || next.key || "") +
        " الساعة " + timeText + " (بعد " + fmtRemaining(next.epoch - now) + ")";
    } else if (rows) {
      els.upcoming.textContent = "القادم: لا صلاة أخرى في جدول اليوم؛ " +
        "صلاة الغد تظهر عند تحديث المواقيت.";
    } else {
      els.upcoming.textContent = "القادم: مواقيت الصلاة غير متاحة بعد؛ " +
        "حدّد موقعك أو مدينتك في قسم مواقيت الصلاة.";
    }
  }

  function render() {
    if (!built || !els.list) return;
    var list = loadLog();
    var unread = list.filter(function (item) { return !item.read; }).length;

    els.unreadNum.textContent = String(unread);
    els.totalNum.textContent = String(list.length);
    els.readAllBtn.disabled = unread === 0;
    els.clearBtn.disabled = list.length === 0;
    els.clearBtn.textContent = clearArmed
      ? "اضغط مرة ثانية لتأكيد مسح السجل" : "مسح السجل";
    renderStatus();

    // السجل نفسه: ضغط الإشعار يعلّمه كمقروء
    els.list.textContent = "";
    if (!list.length) {
      els.list.appendChild(el("p", "muted small",
        "لا إشعارات مسجلة بعد. ما يسجّله البرنامج من تنبيهات سيظهر هنا بوقته، " +
        "حتى لو لم يصلك إشعار متصفح."));
      return;
    }
    var ul = el("ul", "qs-results");
    list.forEach(function (item, index) {
      var li = el("li");
      var btn = el("button");
      btn.type = "button";
      btn.appendChild(el("span", null,
        (item.read ? "" : "● ") + (item.title || "إشعار")));
      if (item.body) btn.appendChild(el("small", null, item.body));
      btn.appendChild(el("small", null,
        fmtWhen(item.at) + " · " + (KIND_LABELS[item.kind] || item.kind) +
        (item.read ? " · مقروء" : " · غير مقروء — اضغط لتعليمه كمقروء")));
      btn.addEventListener("click", function () {
        var fresh = loadLog();
        if (fresh[index]) {
          fresh[index].read = true;
          saveLog(fresh);
          render();
        }
      });
      li.appendChild(btn);
      ul.appendChild(li);
    });
    els.list.appendChild(ul);
  }

  function requestPermission() {
    try {
      if (permissionState() === "default") {
        var p = root.Notification.requestPermission();
        if (p && p.then) {
          p.then(function () { render(); }).catch(function () { render(); });
          return;
        }
      }
    } catch (e) {}
    render();
  }

  function build(container) {
    container.textContent = "";
    container.appendChild(el("h2", null, "🔔 مركز الإشعارات"));

    var note = el("p", "plus-note",
      "الإشعارات تعمل والصفحة مفتوحة في المتصفح (أو مصغّرة حيث يسمح الجهاز)؛ " +
      "إغلاقها تمامًا قد يوقف وصولها. السجل أدناه محفوظ على جهازك، " +
      "وفيه ما سجّله البرنامج حتى لو لم يصلك إشعار متصفح.");
    note.setAttribute("data-no-i18n", "");
    container.appendChild(note);

    // عدّادا غير المقروء والمسجل
    var grid = el("div", "plus-grid");
    var unreadStat = el("div", "plus-stat");
    els.unreadNum = el("b", null, "0");
    unreadStat.appendChild(els.unreadNum);
    unreadStat.appendChild(el("span", null, "غير مقروءة"));
    var totalStat = el("div", "plus-stat");
    els.totalNum = el("b", null, "0");
    totalStat.appendChild(els.totalNum);
    totalStat.appendChild(el("span", null, "إشعارات مسجلة"));
    grid.appendChild(unreadStat);
    grid.appendChild(totalStat);
    container.appendChild(grid);

    // حالة الإذن وزر طلبه
    var permRow = el("div", "plus-row");
    els.permission = el("span", "muted small");
    els.permission.setAttribute("role", "status");
    els.permBtn = el("button", null, "طلب إذن الإشعارات");
    els.permBtn.type = "button";
    els.permBtn.addEventListener("click", requestPermission);
    permRow.appendChild(els.permission);
    permRow.appendChild(els.permBtn);
    container.appendChild(permRow);

    els.upcoming = el("p", "plus-status");
    els.upcoming.setAttribute("role", "status");
    container.appendChild(els.upcoming);

    // تعليم الكل ومسح السجل (المسح بضغطة تأكيد ثانية)
    var actions = el("div", "plus-row");
    els.readAllBtn = el("button", null, "تعليم الكل كمقروء");
    els.readAllBtn.type = "button";
    els.readAllBtn.addEventListener("click", markAllRead);
    els.clearBtn = el("button", null, "مسح السجل");
    els.clearBtn.type = "button";
    els.clearBtn.addEventListener("click", function () {
      if (!clearArmed) {
        clearArmed = true;
        render();
        if (clearArmTimer) clearTimeout(clearArmTimer);
        clearArmTimer = setTimeout(function () { clearArmed = false; render(); }, 4000);
        return;
      }
      clearArmed = false;
      if (clearArmTimer) clearTimeout(clearArmTimer);
      clearLog();
    });
    actions.appendChild(els.readAllBtn);
    actions.appendChild(els.clearBtn);
    container.appendChild(actions);

    container.appendChild(el("h3", null, "سجل الإشعارات"));
    // عناوين الإشعارات ونصوصها قد تحوي نصوصًا شرعية، فلا تترجمها واجهة اللغات
    els.list = el("div");
    els.list.setAttribute("data-no-i18n", "");
    container.appendChild(els.list);
  }

  function init(containerId) {
    if (typeof document === "undefined") return;
    var container = document.getElementById(containerId || "notificationCenterBox");
    if (!container) return;
    if (!built) { build(container); built = true; }
    render();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (!document.hidden) renderStatus(); }, REFRESH_MS);
  }

  var api = {
    init: init,
    log: log,
    unreadCount: unreadCount,
    markAllRead: markAllRead,
    clearLog: clearLog,
    getLog: loadLog,
    _test: { normalize: normalize }
  };
  root.NotificationCenter = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
