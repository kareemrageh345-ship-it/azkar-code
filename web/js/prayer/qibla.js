// اتجاه القبلة: حساب كروي لاتجاه الكعبة + بوصلة الجهاز إن توفرت
// - الموقع من window.PrayerPlace() إن وجد، أو geolocation عند ضغط الزر.
// - بدون بوصلة: اتجاه ثابت بالدرجات من الشمال (يُستخدم مع بوصلة خارجية أو معرفة الشمال).
// - دقة البوصلة تعتمد على الجهاز ومعايرته، وتتأثر بالمعدن والمغناطيس القريب.
window.Qibla = (function () {
  "use strict";

  var KAABA = { lat: 21.4225, lon: 39.8262 };
  var CARDINALS = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي",
    "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];

  var place = null;          // {lat, lon}
  var bearingDeg = null;     // اتجاه القبلة من الشمال
  var heading = null;        // اتجاه أعلى الهاتف من الشمال (من البوصلة)
  var smoothHeading = null;  // تنعيم اهتزاز البوصلة
  var gotAbsolute = false;   // وصل حدث deviceorientationabsolute (أدق من النسبي)
  var compassListening = false;
  var compassTimer = null;

  function $(id) { return document.getElementById(id); }
  function toRad(d) { return d * Math.PI / 180; }
  function validCoords(lat, lon) {
    return typeof lat === "number" && typeof lon === "number" &&
      isFinite(lat) && isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  }

  // الاتجاه الابتدائي (bearing) من نقطة إلى الكعبة بالصيغة الكروية، 0..360 من الشمال
  function bearing(lat, lon) {
    if (!validCoords(lat, lon)) return null;
    var phi1 = toRad(lat), phi2 = toRad(KAABA.lat);
    var dLambda = toRad(KAABA.lon - lon);
    var y = Math.sin(dLambda) * Math.cos(phi2);
    var x = Math.cos(phi1) * Math.sin(phi2) -
      Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  // المسافة إلى الكعبة بالكيلومتر (haversine)
  function distanceKm(lat, lon) {
    if (!validCoords(lat, lon)) return null;
    var R = 6371;
    var dLat = toRad(KAABA.lat - lat), dLon = toRad(KAABA.lon - lon);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function cardinal(deg) {
    return CARDINALS[Math.round(deg / 45) % 8];
  }
  function fmtNum(n) { // درجات فقط: 359.6 تُعرض 0 لا 360
    var d = ((Math.round(n) % 360) + 360) % 360;
    try { return d.toLocaleString("ar-EG"); }
    catch (e) { return String(d); }
  }
  function fmtKm(n) { // المسافة بلا modulo: دبي نحو 1631 كم لا 191
    try { return Math.round(n).toLocaleString("ar-EG"); }
    catch (e) { return String(Math.round(n)); }
  }
  function setStatus(text) {
    var el = $("qiblaStatus");
    if (el) el.textContent = text;
  }

  function render() {
    var needle = $("qiblaNeedle");
    var degEl = $("qiblaDeg");
    var distEl = $("qiblaDist");
    if (bearingDeg === null) {
      if (degEl) degEl.textContent = "";
      if (distEl) distEl.textContent = "";
      return;
    }
    var rotation = bearingDeg - (smoothHeading === null ? 0 : smoothHeading);
    if (needle) needle.style.transform = "rotate(" + rotation.toFixed(1) + "deg)";
    if (degEl) {
      degEl.textContent = (place && distanceKm(place.lat, place.lon) < 0.05 ? "أنت عند الكعبة تقريبًا، فالاتجاه غير معرّف" : "اتجه " + fmtNum(bearingDeg) + "° من الشمال") +
        " (نحو " + cardinal(bearingDeg) + ")" +
        (smoothHeading === null ? "" : " — أدر الهاتف حتى تشير الإبرة إلى الأعلى");
    }
    if (distEl && place) {
      distEl.textContent = "المسافة إلى الكعبة: نحو " + fmtKm(distanceKm(place.lat, place.lon)) + " كم";
    }
  }

  function setPlace(lat, lon, sourceLabel) {
    if (!validCoords(lat, lon)) return false;
    place = { lat: lat, lon: lon };
    bearingDeg = bearing(lat, lon);
    render();
    if (sourceLabel) setStatus(sourceLabel);
    return true;
  }

  function placeFromPrayer() {
    try {
      if (typeof window.PrayerPlace !== "function") return null;
      var p = window.PrayerPlace();
      if (p && validCoords(Number(p.lat), Number(p.lon))) {
        return { lat: Number(p.lat), lon: Number(p.lon) };
      }
    } catch (e) {}
    return null;
  }

  function onOrientation(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === "number" && isFinite(e.webkitCompassHeading)) {
      h = e.webkitCompassHeading; // iOS: درجات من الشمال مباشرة
    } else if (typeof e.alpha === "number" && isFinite(e.alpha)) {
      if (e.type === "deviceorientationabsolute") gotAbsolute = true;
      else if (gotAbsolute) return; // الحدث المطلق أدق، تجاهل النسبي بعده
      h = (360 - e.alpha) % 360;
      // تعويض دوران الشاشة (وضع أفقي)
      var ang = 0;
      try {
        ang = (window.screen && screen.orientation && screen.orientation.angle) ||
          window.orientation || 0;
      } catch (err) {}
      h = (h + ang + 360) % 360;
    }
    if (h === null) return;
    if (compassTimer) { clearTimeout(compassTimer); compassTimer = null; }
    heading = h;
    if (smoothHeading === null) smoothHeading = h;
    else {
      var diff = ((h - smoothHeading + 540) % 360) - 180; // أقصر فرق زاوي
      smoothHeading = (smoothHeading + diff * 0.25 + 360) % 360;
    }
    render();
  }

  function startCompass() {
    if (compassListening) return;
    compassListening = true;
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
    // إن لم تصل قراءة بوصلة خلال ثوانٍ، وضّح أن الاتجاه ثابت بلا بوصلة
    compassTimer = setTimeout(function () {
      compassTimer = null;
      if (heading === null && bearingDeg !== null) {
        setStatus("لا تصل قراءة بوصلة من هذا الجهاز/المتصفح، فالإبرة ثابتة على افتراض أن " +
          "أعلى الشاشة نحو الشمال. استخدم الدرجات المعروضة مع بوصلة. " +
          "دقة البوصلة عمومًا تعتمد على الجهاز ومعايرته.");
      }
    }, 4000);
  }

  function requestCompassPermission() {
    // iOS 13+: إذن صريح لبيانات الحركة/الاتجاه، ولا يُطلب إلا بضغطة المستخدم
    try {
      if (typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function") {
        return DeviceOrientationEvent.requestPermission().then(function (res) {
          return res === "granted";
        }).catch(function () { return false; });
      }
    } catch (e) {}
    return Promise.resolve(true);
  }

  function locate(fallbackPlace) {
    if (!navigator.geolocation) {
      if (fallbackPlace) {
        setPlace(fallbackPlace.lat, fallbackPlace.lon,
          "المتصفح لا يدعم تحديد الموقع، فاستُخدم آخر مكان محفوظ للمواقيت.");
      } else {
        setStatus("المتصفح لا يدعم تحديد الموقع، ولا يوجد مكان محفوظ بعد. حدّد موقعك أو مدينتك في قسم المواقيت أولًا.");
      }
      return;
    }
    setStatus("جارٍ تحديد موقعك لحساب اتجاه القبلة…");
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        // الحفظ المركزي: اسم المكان والمواقيت وبقية الأقسام تتظبط مع القبلة
        if (window.Prayer && window.Prayer._test && window.Prayer._test.useCoords) {
          try { localStorage.setItem("azkar_location_state", "granted"); } catch (e) {}
          window.Prayer._test.useCoords(pos.coords.latitude, pos.coords.longitude, "manual", true);
        }
        setPlace(pos.coords.latitude, pos.coords.longitude,
          "حُسب الاتجاه من موقعك الحالي. دقة البوصلة تعتمد على الجهاز ومعايرته، " +
          "وأبعد الهاتف عن المعدن والمغناطيس، وحرّكه على شكل 8 للمعايرة عند الشك.");
      },
      function () {
        if (fallbackPlace) {
          setPlace(fallbackPlace.lat, fallbackPlace.lon,
            "تعذر تحديد موقع جديد (قد يكون الإذن مرفوضًا)، فاستُخدم آخر مكان محفوظ للمواقيت.");
        } else {
          setStatus("تم رفض إذن الموقع ولا يوجد مكان محفوظ. حدّد موقعك أو مدينتك في قسم المواقيت أولًا.");
        }
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  }

  function init() {
    // عرض فوري من آخر مكان محفوظ إن وجد، دون طلب إذن موقع تلقائيًا
    var saved = placeFromPrayer();
    if (saved) {
      setPlace(saved.lat, saved.lon,
        "اتجاه ثابت من آخر مكان محفوظ للمواقيت. اضغط الزر لتفعيل البوصلة وتحديث الموقع.");
    } else {
      render();
      setStatus("اضغط الزر لتحديد موقعك وتفعيل البوصلة لحساب اتجاه القبلة.");
    }

    // المكان تغيّر أو مُسح في قسم المواقيت: القبلة تتبعه فورًا، وبلا مكان لا درجة مخترعة
    window.addEventListener("azkar:place-changed", function () {
      var p = placeFromPrayer();
      if (p) {
        setPlace(p.lat, p.lon, "اتجاه ثابت من مكانك المحفوظ. اضغط الزر لتفعيل البوصلة.");
      } else {
        place = null; bearingDeg = null; render();
        setStatus("لا يوجد مكان محدد بعد، فلا تُعرض درجة قبلة حتى تحدد موقعك في قسم مواقيت الصلاة أو بالزر هنا.");
      }
    });

    var btn = $("qiblaBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        requestCompassPermission().then(function (granted) {
          if (granted) startCompass();
          else setStatus("لم يُمنح إذن البوصلة، سيُعرض الاتجاه الثابت بالدرجات من الشمال فقط.");
          locate(place || placeFromPrayer());
        });
      });
    }
  }

  return { init: init, bearing: bearing, distanceKm: distanceKm };
})();
