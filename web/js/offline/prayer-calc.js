// حساب مواقيت الصلاة فلكيًا على الجهاز نفسه، دون أي اتصال بالإنترنت.
// تشبيه بسيط: «ساعة شمسية» داخل البرنامج: من خط العرض والطول والتاريخ
// وطريقة الحساب المختارة نحسب موضع الشمس وزاوية كل صلاة، كما تفعل الخدمات
// العالمية نفسها (زوايا الفجر والعشاء لكل طريقة هي المنشورة من Aladhan).
// النت عند توفره يحدّث ويتحقق من الخدمة، وعند غيابه يعمل هذا الحساب وحده.
// حدّ صادق: قد يختلف عن خدمة الشبكة أو مسجدك المحلي بدقيقة أو دقيقتين
// (تقريب/ارتفاع/احتياط محلي)، وتعديلات الدقائق في الإعدادات تطبق فوقه.
(function (root) {
  "use strict";

  // زوايا كل طريقة كما تنشرها Aladhan: fajr/isha بالدرجات تحت الأفق،
  // أو ishaMinutes: العشاء بعد المغرب بدقائق ثابتة (أم القرى والخليج).
  var METHODS = {
    1:  { fajr: 18,   isha: 18 },                    // كراتشي
    2:  { fajr: 15,   isha: 15 },                    // أمريكا الشمالية ISNA
    3:  { fajr: 18,   isha: 17 },                    // رابطة العالم الإسلامي
    4:  { fajr: 18.5, ishaMinutes: 90 },             // أم القرى (120 في رمضان)
    5:  { fajr: 19.5, isha: 17.5 },                  // الهيئة المصرية
    7:  { fajr: 17.7, isha: 14, maghrib: 4.5 },      // طهران
    8:  { fajr: 19.5, ishaMinutes: 90 },             // الخليج (البحرين وعمان)
    9:  { fajr: 18,   isha: 17.5 },                  // الكويت
    10: { fajr: 18,   ishaMinutes: 90 },             // قطر
    12: { fajr: 12,   isha: 12 },                    // فرنسا
    11: { fajr: 20,   isha: 18 },                    // سنغافورة
    13: { fajr: 18,   isha: 17 },                    // تركيا (الشؤون الدينية)
    14: { fajr: 16,   isha: 15 },                    // روسيا
    15: { fajr: 18,   isha: 18 },                    // لجنة رؤية الهلال (تقريب منشور)
    16: { fajr: 18.2, isha: 18.2, offsets: { Dhuhr: 3, Maghrib: 3 } }, // دبي: إزاحة منشورة +3 للظهر والمغرب
    17: { fajr: 20,   isha: 18 },                    // ماليزيا JAKIM
    18: { fajr: 18,   isha: 18 },                    // تونس
    19: { fajr: 18,   isha: 17 },                    // الجزائر
    20: { fajr: 20,   isha: 18 },                    // إندونيسيا
    21: { fajr: 19,   isha: 17, offsets: { Dhuhr: 5, Maghrib: 5 } }, // المغرب: إزاحة منشورة +5 للظهر والمغرب
    22: { fajr: 18,   ishaMinutes: 77, maghribMinutes: 3 }, // البرتغال
    23: { fajr: 18,   isha: 18, maghribMinutes: 5 }  // الأردن
  };
  var ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

  var D = Math.PI / 180;
  function sin(d) { return Math.sin(d * D); }
  function cos(d) { return Math.cos(d * D); }
  function tan(d) { return Math.tan(d * D); }
  function asin(x) { return Math.asin(x) / D; }
  function acos(x) { return Math.acos(Math.max(-1, Math.min(1, x))) / D; }
  function atan2(y, x) { return Math.atan2(y, x) / D; }
  function fixAngle(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function fixHour(h) { h = h % 24; return h < 0 ? h + 24 : h; }
  function pad(n) { return String(n).padStart(2, "0"); }

  // اليوم اليولياني لمنتصف نهار التاريخ (كما في خوارزميات مواقيت الصلاة المعروفة)
  function julian(year, month, day) {
    if (month <= 2) { year -= 1; month += 12; }
    var a = Math.floor(year / 100);
    var b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524.5;
  }

  // موضع الشمس: الميل (declination) ومعادلة الوقت (equation of time بالساعات)
  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * d);          // الشذوذ المتوسط
    var q = fixAngle(280.459 + 0.98564736 * d);          // خط الطول المتوسط
    var l = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g)); // خط طول الشمس
    var e = 23.439 - 0.00000036 * d;                     // ميل محور الأرض
    var ra = fixHour(atan2(cos(e) * sin(l), cos(l)) / 15);     // الصعود المستقيم
    var decl = asin(sin(e) * sin(l));
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    return { declination: decl, equation: eqt };
  }

  // فرق المنطقة الزمنية عن UTC بالساعات في تاريخ معين (يراعي التوقيت الصيفي)
  function tzOffsetHours(timezone, year, month, day) {
    if (!timezone) {
      return -new Date(year, month - 1, day, 12).getTimezoneOffset() / 60;
    }
    try {
      var noonUTC = Date.UTC(year, month - 1, day, 12, 0, 0);
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone, hourCycle: "h23", year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
      }).formatToParts(new Date(noonUTC));
      var m = {};
      parts.forEach(function (p) { m[p.type] = Number(p.value); });
      var asUTC = Date.UTC(m.year, m.month - 1, m.day, m.hour, m.minute, m.second);
      return (asUTC - noonUTC) / 3600000;
    } catch (e) {
      return -new Date(year, month - 1, day, 12).getTimezoneOffset() / 60;
    }
  }

  // هل التاريخ في رمضان؟ (لأم القرى: العشاء بعد المغرب 120 دقيقة في رمضان)
  function isRamadan(year, month, day) {
    try {
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
      }).formatToParts(new Date(Date.UTC(year, month - 1, day, 12)));
      var m = {};
      parts.forEach(function (p) { m[p.type] = p.value; });
      return Number(m.month) === 9;
    } catch (e) { return false; }
  }

  function formatHour(h) {
    if (!isFinite(h)) return null;
    var total = Math.round(fixHour(h) * 60) % 1440;
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }

  // الحساب الأساسي: يرجع {Fajr:"HH:MM",...} أو null عند مدخلات غير صالحة.
  // opts: {lat, lon, dateISO:"YYYY-MM-DD", timezone, method, school}
  function compute(opts) {
    if (!opts) return null;
    var lat = Number(opts.lat), lon = Number(opts.lon);
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(opts.dateISO || ""));
    if (!m) return null;
    var year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    var params = METHODS[Number(opts.method)] || METHODS[3];
    var asrFactor = Number(opts.school) === 1 ? 2 : 1; // حنفي: ظل مثليه
    var tz = tzOffsetHours(opts.timezone || null, year, month, day);

    var jd = julian(year, month, day) - lon / (15 * 24);
    var sun = sunPosition(jd);
    var decl = sun.declination;
    // الظهر: منتصف النهار الشمسي في التوقيت المحلي
    var noon = fixHour(12 - sun.equation);
    var base = noon + tz - lon / 15; // تحويل من التوقيت الشمسي إلى المحلي

    // زاوية ساعة الشمس عند ارتفاع معين (سالب تحت الأفق)، NaN إن لم تصلها الشمس
    function hourAngle(altitude) {
      var cosH = (sin(altitude) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
      if (cosH < -1 || cosH > 1) return NaN;
      return acos(cosH) / 15;
    }
    // ارتفاع الشمس وقت العصر: ظل الشيء = مثله/مثليه + ظل الظهر
    var asrAltitude = Math.atan(1 / (asrFactor + tan(Math.abs(lat - decl)))) / D;

    var sunriseH = hourAngle(-0.833); // انكسار + نصف قطر الشمس
    var times = {
      Fajr: base - hourAngle(-params.fajr),
      Sunrise: base - sunriseH,
      Dhuhr: base,
      Asr: base + hourAngle(asrAltitude),
      Maghrib: params.maghribMinutes
        ? base + sunriseH + params.maghribMinutes / 60
        : base + (params.maghrib ? hourAngle(-params.maghrib) : sunriseH),
      Isha: params.ishaMinutes
        ? base + sunriseH + (Number(opts.method) === 4 && isRamadan(year, month, day)
            ? 120 : params.ishaMinutes) / 60
        : base + hourAngle(-params.isha)
    };

    // خطوط العرض العالية: إن لم تبلغ الشمس زاوية الفجر/العشاء (ليالٍ بيضاء)
    // نستعمل قاعدة «نسبة الزاوية من الليل» المعروفة، حتى لا يختفي وقت أبدًا.
    var night = fixHour(times.Sunrise - (base + sunriseH)); // من الغروب لشروق الغد تقريبًا
    if (!isFinite(times.Fajr) && isFinite(times.Sunrise)) {
      times.Fajr = times.Sunrise - (params.fajr / 60) * night;
    }
    if (!isFinite(times.Isha) && isFinite(times.Maghrib) && !params.ishaMinutes) {
      times.Isha = times.Maghrib + (params.isha / 60) * night;
    }
    // شمس لا تغرب/لا تشرق أصلًا (قطبي): تقدير من الظهر حتى تبقى الأوقات موجودة
    if (!isFinite(times.Sunrise)) times.Sunrise = times.Dhuhr - 6;
    if (!isFinite(times.Maghrib)) times.Maghrib = times.Dhuhr + 6;
    if (!isFinite(times.Fajr)) times.Fajr = times.Sunrise - 1.5;
    if (!isFinite(times.Isha)) times.Isha = times.Maghrib + 1.5;
    if (!isFinite(times.Asr)) times.Asr = times.Dhuhr + (times.Maghrib - times.Dhuhr) / 2;

    var out = {};
    for (var i = 0; i < ORDER.length; i++) {
      var extra = (params.offsets && params.offsets[ORDER[i]]) || 0;
      out[ORDER[i]] = formatHour(times[ORDER[i]] + extra / 60);
      if (!out[ORDER[i]]) return null;
    }
    return out;
  }

  // إمساك = قبل الفجر بعشر دقائق (كما تعرضه الخدمة)
  function imsakOf(fajrHHMM) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(fajrHHMM || ""));
    if (!m) return null;
    var total = ((Number(m[1]) * 60 + Number(m[2]) - 10) % 1440 + 1440) % 1440;
    return pad(Math.floor(total / 60)) + ":" + pad(total % 60);
  }

  var api = {
    compute: compute, imsakOf: imsakOf, METHODS: METHODS, ORDER: ORDER.slice(),
    _sunPosition: sunPosition, _julian: julian, _tzOffsetHours: tzOffsetHours,
    _isRamadan: isRamadan
  };
  root.PrayerCalc = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
