// شاشة بداية «رفيق المؤمن»: تظهر مع أول رسم نحو ثلاث ثوانٍ في كل فتح
// جديد: أول مرة، وكل خروج ودخول، وكل إغلاق كامل وإعادة فتح، وكل فتح
// للملف المشترك. الاستثناء الوحيد: بقاء التطبيق مفتوحًا في الخلفية
// فلا تعاد عند الرجوع إليه. وتهيئة التطبيق كلها تتم خلفها أثناء ذلك
// فلا تحجز شيئًا ولا تهنّج. بعدها تنسحب بتلاشٍ قصير فيظهر ما قرره
// ترتيب الفتح أصلًا: أول مرة بوابة الموقع ثم التسجيل ثم الرئيسية،
// ومن سجّل قبلًا يرى الرئيسية مباشرة. تشبيه بسيط: ستارة تُرفع على مشهد جاهز.
(function () {
  "use strict";
  var SHOW_MS = 3000; // مدة ظهور الشاشة من لحظة بدء تحميل الصفحة
  var FADE_MS = 260;  // تلاشي الخروج القصير قبل إزالتها من الصفحة
  var template = null; // نسخة من الشاشة لإعادتها عند فتح جديد من الذاكرة
  var timer = null;

  function dismiss() {
    var splash = document.getElementById("splashPage");
    if (!splash || splash.classList.contains("splash-leaving")) return;
    splash.classList.add("splash-leaving");
    splash.setAttribute("aria-hidden", "true");
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, FADE_MS);
  }
  function schedule(fromLoad) {
    // نحسب ما مضى من التحميل حتى لا تطول المدة فوق الثلاث ثوانٍ
    var elapsed = fromLoad && window.performance && performance.now
      ? performance.now() : 0;
    clearTimeout(timer);
    timer = setTimeout(dismiss, Math.max(0, SHOW_MS - elapsed));
  }
  function showAgain() {
    // فتح جديد من ذاكرة المتصفح (رجوع/تقدم أو إعادة فتح بعد إغلاق):
    // الشاشة أزيلت من الصفحة في الفتح السابق فتُبنى من نسختها وتظهر
    // ثلاث ثوانٍ من جديد. أما الرجوع من الخلفية والتطبيق مفتوح فلا
    // يصل هنا أصلًا، لأن الحدث عندها visibilitychange لا pageshow.
    if (!template || document.getElementById("splashPage")) return;
    var splash = template.cloneNode(true);
    splash.classList.remove("splash-leaving");
    splash.removeAttribute("aria-hidden");
    document.body.insertBefore(splash, document.body.firstChild);
    schedule(false);
  }

  var first = document.getElementById("splashPage");
  if (first) template = first.cloneNode(true);
  schedule(true);
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) showAgain();
  });
  window.__azkarSplash = { dismiss: dismiss, showMs: SHOW_MS };
})();
