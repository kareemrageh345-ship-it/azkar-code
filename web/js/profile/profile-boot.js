// فحص مبكر قبل رسم الصفحة: إن لم يوجد ملف شخصي سليم، نخفي الرئيسية
// تمامًا من أول لحظة فلا تظهر ولا تلمح تحت صفحة التسجيل أبدًا.
// تشبيه بسيط: باب التسجيل مقفول على الشاشة كلها حتى يكتمل التسجيل.
(function () {
  "use strict";
  try {
    var data = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
    var first = data && String(data.firstName || "").replace(/\s+/g, " ").trim();
    var last = data && String(data.lastName || "").replace(/\s+/g, " ").trim();
    var bad = /[<>\u0000-\u001f\u007f]/;
    if (!first || first.length < 2 || first.length > 30 || bad.test(first) ||
        !last || last.length < 2 || last.length > 30 || bad.test(last)) {
      document.documentElement.classList.add("profile-required");
    }
  } catch (e) {
    // JSON تالف أو تخزين محظور: التسجيل يظهر وحده كأول مرة
    document.documentElement.classList.add("profile-required");
  }
})();
