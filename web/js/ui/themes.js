// الثيمات
window.Themes = (function () {
  "use strict";
  var KEY = "azkar_theme";
  var THEMES = [
    { id: "glass-green", name: "الزجاجية الخضراء" },
    { id: "sand-gold", name: "الرملية الذهبية" },
    { id: "ramadan-night", name: "ليلة رمضان" },
    { id: "mint-clean", name: "النعناعية النظيفة" },
    { id: "apple-sky-blue", name: "أزرق آبل السماوي" }
  ];
  var current = "apple-sky-blue";
  try {
    var saved = localStorage.getItem(KEY);
    if (THEMES.some(function (t) { return t.id === saved; })) current = saved;
    else if (saved) {

      current = THEMES[THEMES.length - 1].id;
      try { localStorage.setItem(KEY, current); } catch (e2) {}
    }
  } catch (e) {}

  function apply(id, save) {
    if (!THEMES.some(function (t) { return t.id === id; })) id = "apple-sky-blue";
    current = id;
    document.body.setAttribute("data-theme", id);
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

  if (document.body) document.body.setAttribute("data-theme", current);

  return { THEMES: THEMES, apply: apply, get current() { return current; } };
})();
