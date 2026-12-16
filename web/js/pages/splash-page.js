// شاشة بداية «رفيق المؤمن»: تظهر مع أول رسم نحو ثلاث ثوانٍ،
// وتهيئة التطبيق كلها تتم خلفها أثناء ذلك فلا تحجز شيئًا ولا تهنّج.
// بعدها تنسحب بتلاشٍ قصير فيظهر ما قرره ترتيب الفتح أصلًا:
// أول مرة بوابة الموقع ثم التسجيل ثم الرئيسية، ومن سجّل قبلًا
// يرى الرئيسية مباشرة. تشبيه بسيط: ستارة تُرفع على مشهد جاهز.
(function () {
  "use strict";
  var SHOW_MS = 3000; // مدة ظهور الشاشة من لحظة بدء تحميل الصفحة
  var FADE_MS = 260;  // تلاشي الخروج القصير قبل إزالتها من الصفحة
  function dismiss() {
    var splash = document.getElementById("splashPage");
    if (!splash || splash.classList.contains("splash-leaving")) return;
    splash.classList.add("splash-leaving");
    splash.setAttribute("aria-hidden", "true");
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, FADE_MS);
  }
  // نحسب ما مضى من التحميل حتى لا تطول المدة فوق الثلاث ثوانٍ
  var elapsed = (window.performance && performance.now) ? performance.now() : 0;
  var wait = Math.max(0, SHOW_MS - elapsed);
  setTimeout(dismiss, wait);
  window.__azkarSplash = { dismiss: dismiss, showMs: SHOW_MS };
})();
