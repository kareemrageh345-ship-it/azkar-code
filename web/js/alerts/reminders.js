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
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function save(cfg) { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }

  function notify(title, body) {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body: body });
      return true;
    }
    return false;
  }

  function check() {
    // عدم الإزعاج وقت الصلاة: لا نعلّم التذكير منفذًا حتى يصل بعد النافذة.
    if (window.SmartAlerts && window.SmartAlerts.shouldSuppressNotification("azkar-reminder")) return;
    const cfg = load();
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const today = now.toISOString().slice(0, 10);
    let fired = {};
    try { fired = JSON.parse(localStorage.getItem(FIRED) || "{}"); } catch (e) {}
    Object.keys(cfg).forEach(function (k) {
      const r = cfg[k];
      if (r.enabled && r.time === hhmm && fired[k] !== today) {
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
    box.innerHTML = Object.keys(cfg).map(function (k) {
      const r = cfg[k];
      return '<label>' + r.label + '</label><div class="row" style="justify-content:flex-start">' +
        '<input type="time" id="rem-time-' + k + '" value="' + r.time + '" style="width:auto">' +
        '<button data-rem="' + k + '" class="' + (r.enabled ? "active" : "") + '">' + (r.enabled ? "مفعّل ✓" : "تفعيل") + "</button></div>";
    }).join("");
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
