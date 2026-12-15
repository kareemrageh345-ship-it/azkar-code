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

    var note = el("p", "muted small",
      "وضع التركيز يخفت بقية الآيات أثناء التلاوة. لا تلوين تجويد بعد، " +
      "حتى يتوفر مصدر موثق نتحقق منه؛ فلا نلون المصحف بتخمين.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);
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
