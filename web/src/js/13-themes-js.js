
/* ===== themes.js (من azkar-code): الثيمات الخمسة ===== */
// الثيمات: ملف مستقل مسؤول عن اختيار مظهر البرنامج وحفظه.
// الفكرة كتشبيه المعلم: الثيم «بدلة» واحدة للبرنامج كله، نغيّرها بضغطة
// فتتبدل الألوان في كل الأقسام لأنها كلها تقرأ متغيرات CSS نفسها.
window.Themes = (function () {
  "use strict";
  var KEY = "azkar_theme";
  // الترتيب المعتمد: الأولى هي الأساسية، وكل من يحمّل التطبيق جديدًا
  // يفتح عليها تلقائيًا، ومن اختار سمة من قبل تبقى سمته كما هي.
  var THEMES = [
    { id: "mint-clean", name: "النعناعية الفاخرة" },
    { id: "sand-gold", name: "الرملية الذهبية" },
    { id: "sky-blue", name: "السماوية الزرقاء" },
    { id: "glass-green", name: "الزجاجية الخضراء" },
    { id: "ramadan-night", name: "ليلة رمضان" }
  ];
  var current = THEMES[0].id; // النعناعية الفاخرة: سمة التطبيق الأساسية
  try {
    var saved = localStorage.getItem(KEY);
    // الثيم البنفسجي القديم اتشال وحل محله السماوي، فمن كان مختاره ينتقل للجديد
    if (saved === "royal-purple") saved = "sky-blue";
    if (THEMES.some(function (t) { return t.id === saved; })) current = saved;
  } catch (e) {}

  // تطبيق الثيم لا يلمس التمرير ولا يعيد بناء الصفحة، فلا يقفز موضع المستخدم
  function apply(id, save) {
    if (!THEMES.some(function (t) { return t.id === id; })) id = THEMES[0].id;
    current = id;
    document.body.setAttribute("data-theme", id);
    try { var _m = document.querySelector('meta[name="theme-color"]');
      var _bg = getComputedStyle(document.body).getPropertyValue("--bg").trim();
      if (_m && _bg) _m.setAttribute("content", _bg); } catch (e) {}
    if (save) { try { localStorage.setItem(KEY, id); } catch (e) {} }
    document.querySelectorAll(".theme-option").forEach(function (btn) {
      var on = btn.getAttribute("data-theme-id") === id;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    return id;
  }

  function buildPicker() {
    var host = document.getElementById("themeRow");
    if (!host || host.children.length) return;
    THEMES.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-option";
      btn.setAttribute("data-theme-id", t.id);
      btn.setAttribute("aria-label", t.name);
      var preview = document.createElement("span");
      preview.className = "theme-preview theme-preview-" + t.id;
      var name = document.createElement("span");
      name.className = "theme-name";
      name.textContent = t.name;
      btn.appendChild(preview);
      btn.appendChild(name);
      btn.addEventListener("click", function () { apply(t.id, true); });
      host.appendChild(btn);
    });
  }

  function init() { buildPicker(); apply(current, false); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  // تطبيق مبكر قبل اكتمال الصفحة حتى لا تومض ألوان غير المختارة
  if (document.body) document.body.setAttribute("data-theme", current);

  return { THEMES: THEMES, apply: apply, get current() { return current; } };
})();

