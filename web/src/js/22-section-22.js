
/* نسبة حجم الخط في لوحة الإعدادات تتحدث مع كل ضغطة تكبير/تصغير */
(function () {
  "use strict";
  function label() {
    var node = document.getElementById("fontScaleLabel");
    if (!node) return;
    var scale = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue("--font-scale")) || 1;
    node.textContent = Math.round(scale * 100).toLocaleString("ar-EG") + "٪";
  }
  ["fontUp", "fontDown"].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", function () {
      requestAnimationFrame(label);
    });
  });
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", label);
  else label();
})();
