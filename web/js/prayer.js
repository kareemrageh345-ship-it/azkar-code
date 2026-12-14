// مواقيت الصلاة عبر Aladhan API (مجاني، بدون مفتاح)
window.Prayer = (function () {
  const NAMES = { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };
  const CACHE = "azkar_prayer_cache";

  function todayKey() { return new Date().toISOString().slice(0, 10); }
  // Aladhan يتوقع التاريخ في الرابط بصيغة DD-MM-YYYY
  function apiDate() {
    const d = new Date();
    return String(d.getDate()).padStart(2, "0") + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + d.getFullYear();
  }

  async function fetchJson(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    if (!j || !j.data || !j.data.timings) throw new Error("bad response");
    return j.data.timings;
  }
  function byCoords(lat, lon) {
    return fetchJson("https://api.aladhan.com/v1/timings/" + apiDate() + "?latitude=" + lat + "&longitude=" + lon + "&method=4");
  }
  function byCity(city, country) {
    return fetchJson("https://api.aladhan.com/v1/timingsByCity/" + apiDate() + "?city=" + encodeURIComponent(city) + "&country=" + encodeURIComponent(country || "") + "&method=4");
  }

  function clean(t) { return String(t).split(" ")[0]; }

  function render(timings, label) {
    const box = document.getElementById("prayerTimes");
    const now = new Date();
    let nextName = null, nextDate = null;
    const rows = Object.keys(NAMES).map(function (k) {
      const time = clean(timings[k] || "");
      const parts = time.split(":").map(Number);
      const d = new Date(); d.setHours(parts[0], parts[1], 0, 0);
      if (k !== "Sunrise" && d > now && (!nextDate || d < nextDate)) { nextName = k; nextDate = d; }
      return { k: k, time: time };
    });
    box.innerHTML = rows.map(function (r) {
      return '<div class="' + (r.k === nextName ? "next" : "") + '"><div>' + NAMES[r.k] + "</div><b>" + r.time + "</b></div>";
    }).join("");
    const info = document.getElementById("prayerInfo");
    info.textContent = (label ? label + " — " : "") + (nextName
      ? "الصلاة القادمة: " + NAMES[nextName] + " الساعة " + clean(timings[nextName])
      : "انتهت صلوات اليوم، الفجر غدًا بإذن الله");
    try { localStorage.setItem(CACHE, JSON.stringify({ date: todayKey(), timings: timings, label: label || "" })); } catch (e) {}
  }

  function showCachedOrError(msg) {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE) || "null");
      if (c && c.timings) { render(c.timings, "آخر مواقيت محفوظة (" + c.date + ")"); return; }
    } catch (e) {}
    document.getElementById("prayerInfo").textContent = msg;
  }

  function loadByLocation() {
    const info = document.getElementById("prayerInfo");
    if (!navigator.geolocation) { info.textContent = "المتصفح لا يدعم تحديد الموقع، أدخل المدينة يدويًا."; return; }
    info.textContent = "جارٍ تحديد الموقع وجلب المواقيت…";
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        byCoords(pos.coords.latitude.toFixed(4), pos.coords.longitude.toFixed(4))
          .then(function (t) { render(t, "حسب موقعك"); })
          .catch(function () { showCachedOrError("تعذر جلب المواقيت، تحقق من الاتصال أو أدخل المدينة يدويًا."); });
      },
      function () { info.textContent = "تم رفض إذن الموقع. أدخل مدينتك يدويًا بالأسفل."; },
      { timeout: 10000 }
    );
  }

  function loadByCity() {
    const city = document.getElementById("cityInput").value.trim();
    const country = document.getElementById("countryInput").value.trim();
    if (!city) { document.getElementById("prayerInfo").textContent = "اكتب اسم المدينة أولًا."; return; }
    document.getElementById("prayerInfo").textContent = "جارٍ جلب المواقيت…";
    byCity(city, country)
      .then(function (t) { render(t, city); localStorage.setItem("azkar_city", JSON.stringify({ city: city, country: country })); })
      .catch(function () { showCachedOrError("تعذر جلب مواقيت هذه المدينة، تأكد من الاسم (يفضل بالإنجليزية) والاتصال."); });
  }

  function init() {
    document.getElementById("locBtn").addEventListener("click", loadByLocation);
    document.getElementById("cityBtn").addEventListener("click", loadByCity);
    try {
      const saved = JSON.parse(localStorage.getItem("azkar_city") || "null");
      if (saved) { document.getElementById("cityInput").value = saved.city || ""; document.getElementById("countryInput").value = saved.country || ""; }
      const c = JSON.parse(localStorage.getItem(CACHE) || "null");
      if (c && c.date === todayKey() && c.timings) render(c.timings, c.label);
    } catch (e) {}
  }
  return { init: init, loadByLocation: loadByLocation, loadByCity: loadByCity };
})();
