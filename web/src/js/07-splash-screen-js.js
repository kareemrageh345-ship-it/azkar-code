
/* splash-screen.js: مؤقّت واحد فقط، يبدأ مع أول رسم ولا ينتظر تهيئة
   التطبيق ولا يحجزها؛ كل الوحدات تُبنى خلف الشاشة أثناء الثواني الثلاث.
   التركيز على أول حقل (تسجيل/موقع) ينتظر انتهاءها عبر whenDone حتى لا
   تفتح لوحة المفاتيح خلفها. وإن تعطل أي شيء لاحقًا، إخفاء CSS الاحتياطي
   فوق يرفع الشاشة وحده بعد 3.8 ثانية فلا تعلق أبدًا. */
(function () {
  "use strict";
  var startedAt = (window.performance && performance.now) ? performance.now() : Date.now();
  var callbacks = [];
  var done = false;
  document.documentElement.classList.add("splash-open");
  window.AzkarSplash = {
    get active() { return !done; },
    whenDone: function (cb) {
      if (typeof cb !== "function") return;
      if (done) cb(); else callbacks.push(cb);
    }
  };
  function finish() {
    if (done) return;
    done = true;
    document.documentElement.classList.remove("splash-open");
    var splash = document.getElementById("splashScreen");
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    var pending = callbacks; callbacks = [];
    pending.forEach(function (cb) { try { cb(); } catch (e) {} });
  }
  var wait = Math.max(0, 3000 - (((window.performance && performance.now) ?
    performance.now() : Date.now()) - startedAt));
  setTimeout(function () {
    var splash = document.getElementById("splashScreen");
    if (splash) splash.classList.add("splash-leaving");
    setTimeout(finish, 300);
  }, wait);
})();
