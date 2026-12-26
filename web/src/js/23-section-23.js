
/* قياس ارتفاع شريط التحكم السفلي الحقيقي وتغذية مسافة الأمان بيه،
   ويتحدث لوحده لو الشريط كبر أو صغر (خط/لغة/وضع كبار السن/تدوير). */
(function () {
  "use strict";
  var nav = document.getElementById("bottomNav");
  if (!nav) return;
  var last = 0;
  function measure() {
    var h = nav.offsetHeight;
    if (h && h !== last) {
      last = h;
      document.documentElement.style.setProperty(
        "--bottom-nav-height-measured", h + "px");
    }
  }
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(nav);
  window.addEventListener("resize", measure);
  window.addEventListener("orientationchange", measure);
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(measure);
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", measure);
})();
