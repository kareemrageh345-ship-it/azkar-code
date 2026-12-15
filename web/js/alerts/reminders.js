// تذكيرات الأذكار عبر Notification API
// ملحوظة: إشعارات المتصفح تعمل فقط والصفحة مفتوحة (أو كتطبيق ويب مثبت يدعمه المتصفح)،
// ولا تصل والهاتف مقفل تمامًا مثل التطبيقات الأصلية.
window.Reminders = (function () {
  const KEY = "azkar_reminders";
  const FIRED = "azkar_reminders_fired";
  const DEFAULTS = {
    morning: { label: "أذكار الصباح", time: "06:00", enabled: false },
    evening: { label: "أذكار المساء", time: "17:00", enabled: false },
    sleep: { label: "أذكار قبل النوم", time: "22:00", enabled: false }
  };
  let timer = null;

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); var out = {};
      if (!saved || typeof saved !== "object") saved = {};
      Object.keys(DEFAULTS).forEach(function (k) {
        var s = (saved[k] && typeof saved[k] === "object") ? saved[k] : {};
        // العنوان من الافتراضي دائمًا: قيمة مستوردة لا تحقن HTML ولا تغيّر المعنى
        out[k] = { label: DEFAULTS[k].label,
          time: /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? s.time : DEFAULTS[k].time,
          enabled: s.enabled === true };
      });
      return out;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  function save(cfg) { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }

  function notify(title, body) {
    if (window.NotificationCenter) window.NotificationCenter.log(title, body, "reminder");
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification(title, { body: body }); return true; } catch(e) { return false; }
    }
    return false;
  }

  function check() {
    // عدم الإزعاج وقت الصلاة: لا نعلّم التذكير منفذًا حتى يصل بعد النافذة.
    if (window.SmartAlerts && window.SmartAlerts.shouldSuppressNotification("azkar-reminder")) return;
    const cfg = load();
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const today = now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED) || "{}"); } catch (e) {}
    if (!fired || typeof fired !== "object" || Array.isArray(fired)) fired = {};
    Object.keys(cfg).forEach(function (k) {
      const r = cfg[k];
      var mins=(now.getHours()*60+now.getMinutes())-(parseInt(r.time.slice(0,2),10)*60+parseInt(r.time.slice(3,5),10));
      if (r.enabled && mins>=0 && mins<=120 && fired[k] !== today) {
        fired[k] = today;
        if (!notify("تذكير: " + r.label, "حان وقت " + r.label + "، تقبل الله منك") && window.AzkarApp) {
          window.AzkarApp.toast("حان وقت " + r.label);
        }
      }
    });
    try { localStorage.setItem(FIRED, JSON.stringify(fired)); } catch (e) {}
  }

  function render() {
    const cfg = load();
    const box = document.getElementById("remindersBox");
    box.textContent = "";
    Object.keys(cfg).forEach(function (k) {
      const r = cfg[k];
      const label = document.createElement("label"); label.textContent = r.label;
      const row = document.createElement("div"); row.className = "row";
      row.style.justifyContent = "flex-start";
      const input = document.createElement("input");
      input.type = "time"; input.id = "rem-time-" + k; input.value = r.time;
      input.style.width = "auto";
      const btn = document.createElement("button");
      btn.setAttribute("data-rem", k);
      if (r.enabled) btn.className = "active";
      btn.textContent = r.enabled ? "مفعّل ✓" : "تفعيل";
      row.appendChild(input); row.appendChild(btn);
      box.appendChild(label); box.appendChild(row);
    });
    box.querySelectorAll("[data-rem]").forEach(function (btn) {
      btn.addEventListener("click", function () { toggle(btn.getAttribute("data-rem")); });
    });
    Object.keys(cfg).forEach(function (k) {
      document.getElementById("rem-time-" + k).addEventListener("change", function (e) {
        const c = load(); c[k].time = e.target.value; save(c);
      });
    });
  }

  async function toggle(k) {
    const cfg = load();
    if (!cfg[k].enabled && "Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    cfg[k].enabled = !cfg[k].enabled;
    save(cfg); render();
    if (window.AzkarApp) window.AzkarApp.toast(cfg[k].enabled ? "تم تفعيل تذكير " + cfg[k].label : "تم إيقاف التذكير");
  }

  function init() {
    render();
    check();
    if (timer) clearInterval(timer);
    timer = setInterval(check, 30000);
  }
  return { init: init };
})();
