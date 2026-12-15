// حفظ موضع التمرير لكل قسم على حدة.
// الفكرة ببساطة: مثل علامة ورقية في كل فصل؛ عند ترك قسم نحفظ مكانه،
// وعند الرجوع إليه نعود للمكان نفسه، وأول زيارة تبقى عند موضع الضغطة.
window.ScrollMemory = (function () {
  "use strict";
  var positions = {};
  var currentKey = "home";

  function currentY() {
    return window.scrollY || window.pageYOffset || 0;
  }

  function restore(y) {
    // instant تتجاوز scroll-behavior الناعم حتى لا تتحرك الصفحة أمام المستخدم.
    try { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }
    catch (e) { window.scrollTo(0, y); }
  }

  function restoreWhenLaidOut(key, y) {
    restore(y);
    if (!window.requestAnimationFrame) return;
    window.requestAnimationFrame(function () {
      // إعادة واحدة بعد اكتمال التخطيط، فقط إن لم ينتقل المستخدم لقسم آخر.
      if (currentKey === key) restore(y);
    });
  }

  function remember() {
    positions[currentKey] = currentY();
    return positions[currentKey];
  }

  // تبديل قسم رئيسي: احفظ القديم، نفّذ التبديل، ثم استعد موضع الجديد.
  function switchTo(key, applyChange) {
    var yAtPress = remember();
    currentKey = key;
    applyChange();
    var target = Object.prototype.hasOwnProperty.call(positions, key)
      ? positions[key] : yAtPress;
    positions[key] = target;
    restoreWhenLaidOut(key, target);
    return target;
  }

  // تغيير داخل القسم نفسه (فتح سورة/مصدر حديث مثلًا): ابقَ مكان الضغطة.
  function stay(applyChange) {
    var key = currentKey;
    var yAtPress = remember();
    var result = applyChange();
    restoreWhenLaidOut(key, yAtPress);
    return result;
  }

  // بعد تحميل غير متزامن قد يتغير ارتفاع الصفحة؛ نعيد موضع الضغطة نفسه.
  function restoreCurrent(y) {
    positions[currentKey] = y;
    restoreWhenLaidOut(currentKey, y);
  }

  return {
    switchTo: switchTo,
    stay: stay,
    remember: remember,
    restoreCurrent: restoreCurrent,
    currentY: currentY,
    currentKey: function () { return currentKey; },
    position: function (key) { return positions[key]; }
  };
})();
