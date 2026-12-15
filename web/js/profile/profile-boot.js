// فحص مبكر قبل رسم الصفحة لترتيب أول فتح: الموقع أولًا، ثم التسجيل،
// ثم الرئيسية. من حدد مكانه وسجّل قبلًا يدخل الرئيسية مباشرة، ومن اختار
// «ليس الآن» صراحة لا تُعاد عليه بوابة الموقع.
// تشبيه بسيط: بابان بالترتيب على الشاشة كلها، لا تظهر الرئيسية خلفهما أبدًا.
(function () {
  "use strict";
  function needsLocation() {
    try {
      if (localStorage.getItem("azkar_location_state") === "later") return false;
      var place = JSON.parse(localStorage.getItem("azkar_prayer_place") || "null");
      if (place && place.type === "city" && place.city) return false;
      if (place && place.type === "coords" &&
          place.lat !== null && place.lat !== "" && place.lon !== null && place.lon !== "" &&
          isFinite(Number(place.lat)) && isFinite(Number(place.lon)) &&
          Math.abs(Number(place.lat)) <= 90 && Math.abs(Number(place.lon)) <= 180) return false;
      return true;
    } catch (e) { return true; }
  }
  function needsProfile() {
    try {
      var data = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
      var first = data && String(data.firstName || "").replace(/\s+/g, " ").trim();
      var last = data && String(data.lastName || "").replace(/\s+/g, " ").trim();
      var bad = /[<>\u0000-\u001f\u007f]/;
      return !first || first.length < 2 || first.length > 30 || bad.test(first) ||
        !last || last.length < 2 || last.length > 30 || bad.test(last);
    } catch (e) { return true; }
  }
  if (needsLocation()) document.documentElement.classList.add("loc-required");
  else if (needsProfile()) document.documentElement.classList.add("profile-required");
  window.__azkarBoot = { needsLocation: needsLocation, needsProfile: needsProfile };
})();
