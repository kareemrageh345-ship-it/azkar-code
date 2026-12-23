/* وقت الخمول: تأجيل رسم الصفحات الثقيلة المخفية (مصحف/أسماء/تقويم/قصص)
   إلى ما بعد ظهور الرئيسية، أو أول فتح لها أيهما أسبق — فلا تحميل مكرر عند الفتح. */
window.__azkarIdle = function (fn, timeout) {
  if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: timeout || 4000 });
  else setTimeout(fn, 900);
};
