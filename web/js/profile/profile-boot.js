// فحص مبكر قبل رسم الصفحة: إن لم يوجد ملف شخصي سليم، نخفي الرئيسية
// تمامًا من أول لحظة فلا تظهر ولا تلمح تحت صفحة التسجيل أبدًا.
// تشبيه بسيط: باب التسجيل مقفول على الشاشة كلها حتى يكتمل التسجيل.
(function () {
  "use strict";
  try {
    var data = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
    var first = data && String(data.firstName || "").trim();
    var last = data && String(data.lastName || "").trim();
    if (!first || first.length < 2 || !last || last.length < 2) {
      document.documentElement.classList.add("profile-required");
    }
  } catch (e) {
    // JSON تالف أو تخزين محظور: التسجيل يظهر وحده كأول مرة
    document.documentElement.classList.add("profile-required");
  }
})();
