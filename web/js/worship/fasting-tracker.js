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
    if (root.NotificationCenter) root.NotificationCenter.log("تذكير الأيام البيض",
      "غدًا من الأيام البيض، إن نويت الصيام فجهّز سحورك", "fasting");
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
  var built = false;
  function init(containerId) {
    startAlert();
    var host = document.getElementById(containerId || "fastingBox");
    if (!host || built) return;
    built = true;
    var records = load();

    function render() {
      var today = dateKey(new Date());
      host.textContent = "";
      host.appendChild(el("h2", null, "🌕 متتبع الصيام"));
      var note = el("p", "muted small",
        "سجّل أيام صيامك واختر نوعها بنفسك (التصنيف منك وليس فتوى). " +
        "الأيام البيض والاثنين والخميس محسوبة بتقويم أم القرى وقد تختلف بيوم عن رؤية بلدك.");
      note.setAttribute("data-no-i18n", "");
      host.appendChild(note);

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
      var aNote = el("p", "muted small",
        "تنبيه الاثنين والخميس موجود أصلًا في «التنبيهات الذكية». هذا التنبيه للأيام البيض فقط، ويعمل والصفحة مفتوحة.");
      aNote.setAttribute("data-no-i18n", "");
      host.appendChild(aNote);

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
    _test: { normalize: normalize, stats: stats, upcoming: upcoming,
             isWhiteDayTomorrow: isWhiteDayTomorrow, addDays: addDays }
  };
})(typeof window !== "undefined" ? window : globalThis);
