
/* قبل أول رسم: ترتيب أول فتح ثابت — الموقع أولًا، ثم التسجيل، ثم الرئيسية.
   إن لم يُحسم الموقع (لا مكان محفوظ ولا اختيار صريح: مدينة يدوية أو
   «ليس الآن») تظهر بوابة الموقع وحدها ملء الشاشة. وإن حُسم الموقع ولم
   يوجد ملف شخصي تظهر صفحة التسجيل وحدها. وإن وُجد الاثنان تفتح
   الرئيسية مباشرة. بلا وميض ولا صفحة فوق صفحة في أي حالة. */
(function () {
  function parse(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  var profile = parse("azkar_profile_v1");
  var profileOk = !!(profile && typeof profile === "object" && !Array.isArray(profile) &&
    String(profile.firstName || "").trim() && String(profile.lastName || "").trim());
  var place = parse("azkar_prayer_place");
  var lat = place ? Number(place.lat) : NaN, lon = place ? Number(place.lon) : NaN;
  var placeOk = !!(place && typeof place === "object" &&
    ((place.type === "coords" && isFinite(lat) && isFinite(lon) &&
      lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) ||
     (place.type === "city" && String(place.city || "").trim())));
  if (!placeOk) {
    var city = parse("azkar_city");
    if (city && String(city.city || "").trim()) placeOk = true;
  }
  var consent = parse("azkar_location_consent_v1");
  var status = consent && consent.status ? String(consent.status) : "";
  /* «asked» و«denied» لا تحسمان الخطوة أبدًا: الإذن قد يُحظر أو موقع
     الهاتف قد يكون مقفولًا، فتعود البوابة في الفتح التالي حتى ينجح
     التحديد أو يختار المستخدم بنفسه مدينة يدوية أو «ليس الآن». */
  var locationNeeded = !placeOk &&
    status !== "declined" && status !== "manual" && status !== "cleared";
  if (locationNeeded) document.documentElement.classList.add("location-pending");
  else if (!profileOk) document.documentElement.classList.add("profile-pending");
})();
