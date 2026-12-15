// التاريخ الهجري + عدّاد رمضان + تنبيهات المواسم (العشر، عرفة، عاشوراء، العشر الأواخر)
// - التاريخ اليومي من Intl بتقويم أم القرى، وعند تعذره من Aladhan gToH.
// - عدّاد رمضان من Aladhan hToG (1 رمضان)، مع كاش محلي وتقدير تقريبي موضّح عند انقطاع النت.
// - كل التواريخ الهجرية قد تختلف بيوم حسب رؤية الهلال في بلدك.
window.Hijri = (function () {
  "use strict";

  var CACHE_KEY = "azkar_ramadan_cache";
  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  var SYNODIC = 29.53059; // متوسط طول الشهر القمري بالأيام (للتقديرات التقريبية فقط)

  var renderedDateKey = "";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function daysText(n) {
    if (n === 0) return "اليوم";
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومان";
    if (n >= 3 && n <= 10) return n + " أيام";
    return n + " يومًا";
  }

  // أجزاء التاريخ الهجري (أم القرى) عبر Intl، أو null إن لم يدعمه المتصفح
  // منطقة مكان المواقيت الزمنية إن حُدد، فالتاريخ الهجري على يوم مكانك لا جهازك فقط
  function placeTz() {
    try {
      if (typeof window.PrayerTimezone === "function") return window.PrayerTimezone();
    } catch (e) {}
    return null;
  }
  function hijriParts(date) {
    try {
      var opts = { day: "numeric", month: "numeric", year: "numeric" };
      var tz = placeTz(); if (tz) opts.timeZone = tz;
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", opts).formatToParts(date);
      var m = {};
      parts.forEach(function (p) { m[p.type] = p.value; });
      var day = parseInt(m.day, 10), month = parseInt(m.month, 10), year = parseInt(m.year, 10);
      if (!day || month < 1 || month > 12 || !year) return null;
      return { day: day, month: month, year: year };
    } catch (e) { return null; }
  }

  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  // بديل gToH عند تعذر Intl: يرجع {day, month, year} أو يرفض
  function hijriFromApi(date) {
    var dmy = pad(date.getDate()) + "-" + pad(date.getMonth() + 1) + "-" + date.getFullYear();
    return fetchJSON("https://api.aladhan.com/v1/gToH/" + dmy).then(function (j) {
      var h = j && j.data && j.data.hijri;
      if (!h || !h.month) throw new Error("bad response");
      return { day: Number(h.day), month: Number(h.month.number), year: Number(h.year) };
    });
  }

  function renderDate(h, date) {
    var el = $("hijriDate"); var homeEl = $("homeHijri");
    if (!el) return;
    var weekday = "";
    var tz = placeTz();
    try { weekday = date.toLocaleDateString("ar-EG", { weekday: "long", timeZone: tz || undefined }); } catch (e) {}
    var greg = "";
    try {
      greg = date.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric", timeZone: tz || undefined });
    } catch (e) {}
    el.textContent = (weekday ? weekday + "، " : "") +
      h.day + " " + MONTHS[h.month - 1] + " " + h.year + " هـ" +
      (greg ? " — الموافق " + greg + " م" : "");
    // نفس التاريخ أعلى بطاقة الصلاة المستطيلة في الرئيسية
    if (homeEl) homeEl.textContent = el.textContent;
  }

  // فرق الأيام بين تاريخين ميلاديين (باليوم المحلي، بلا أثر للساعة/التوقيت الصيفي)
  function dayDiff(fromDate, toY, toM, toD) {
    var a = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    var b = Date.UTC(toY, toM - 1, toD);
    return Math.round((b - a) / 86400000);
  }

  function loadCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      return (c && Number(c.hijriYear) > 0 &&
        typeof c.gregorianISO === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(c.gregorianISO)) ? c : null;
    } catch (e) { return null; }
  }
  function saveCache(hijriYear, gregorianISO) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        hijriYear: hijriYear, gregorianISO: gregorianISO, fetchedAt: Date.now()
      }));
    } catch (e) {}
  }

  function ramadanTargetYear(h) {
    // في رمضان نفسه نعرض رسالة الشهر، والعدّاد للسنة التالية عند الحاجة
    return h.month < 9 ? h.year : h.year + 1;
  }

  function renderCountdown(h, today, gregorianISO, approximate) {
    var el = $("ramadanCountdown");
    if (!el) return;
    if (h.month === 9) {
      el.textContent = "رمضان مبارك 🌙 نحن في اليوم " + h.day + " من رمضان " + h.year +
        " هـ، تقبل الله منا ومنكم.";
      return;
    }
    var targetYear = ramadanTargetYear(h);
    var days, whenText = "";
    if (gregorianISO) {
      var p = gregorianISO.split("-").map(Number);
      days = dayDiff(today, p[0], p[1], p[2]);
      try {
        whenText = " (نحو " + new Date(p[0], p[1] - 1, p[2])
          .toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) + " م)";
      } catch (e) {}
    } else {
      // تقدير بلا نت: أشهر قمرية متوسطة من اليوم حتى 1 رمضان
      var monthsDiff = (targetYear * 12 + 9) - (h.year * 12 + h.month);
      days = Math.max(0, Math.round(monthsDiff * SYNODIC - (h.day - 1)));
    }
    if (days <= 0) {
      el.textContent = "رمضان على الأبواب بإذن الله — تحرَّ هلال رمضان " + targetYear + " هـ.";
      return;
    }
    el.textContent = "متبقٍّ على رمضان " + targetYear + " هـ: " + daysText(days) + whenText +
      (approximate ? " — تقدير تقريبي لتعذر الاتصال، وقد يختلف بيوم أو أكثر" :
        " — وقد يختلف بيوم حسب رؤية الهلال");
  }

  function updateCountdown(h, today) {
    if (h.month === 9) { renderCountdown(h, today, null, false); return; }
    var targetYear = ramadanTargetYear(h);
    var cache = loadCache();
    var cachedISO = (cache && cache.hijriYear === targetYear) ? cache.gregorianISO : null;
    if (cachedISO) renderCountdown(h, today, cachedISO, false);
    var fresh = cache && cache.hijriYear === targetYear &&
      Date.now() - (cache.fetchedAt || 0) < 12 * 3600000;
    if (fresh || !navigator.onLine) {
      if (!cachedISO) renderCountdown(h, today, null, true);
      return;
    }
    fetchJSON("https://api.aladhan.com/v1/hToG/01-09-" + targetYear)
      .then(function (j) {
        var g = j && j.data && j.data.gregorian;
        var m = g && String(g.date || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (!m) throw new Error("bad response");
        var iso = m[3] + "-" + m[2] + "-" + m[1];
        saveCache(targetYear, iso);
        renderCountdown(h, today, iso, false);
      })
      .catch(function () {
        if (!cachedISO) renderCountdown(h, today, null, true);
      });
  }

  // أيام تقريبية حتى حدث هجري (شهر/يوم) من اليوم، بمتوسط الشهر القمري
  function daysUntil(h, month, day) {
    var cur = (h.month - 1) * SYNODIC + h.day;
    var evt = (month - 1) * SYNODIC + day;
    var diff = evt - cur;
    if (diff < 0) diff += 12 * SYNODIC;
    return Math.round(diff);
  }

  function seasonMessages(h) {
    var msgs = [];
    var inDhulHijjahTen = h.month === 12 && h.day <= 10;
    var inRamadan = h.month === 9;
    var inLastTen = inRamadan && h.day >= 21;

    if (h.month === 12 && h.day === 9) {
      msgs.push({
        title: "اليوم يوم عرفة",
        body: "أكثِر من الدعاء، وخير الدعاء دعاء يوم عرفة: «لا إله إلا الله وحده لا شريك له، " +
          "له الملك وله الحمد وهو على كل شيء قدير» (رواه الترمذي). " +
          "وصيام عرفة لغير الحاج يُكفِّر السنة الماضية والباقية (رواه مسلم)."
      });
    } else if (inDhulHijjahTen) {
      msgs.push({
        title: "نحن في العشر الأوائل من ذي الحجة",
        body: "أيام عظيمة، أكثِر فيها من التكبير والتهليل والتحميد: «الله أكبر، الله أكبر، " +
          "لا إله إلا الله، والله أكبر، الله أكبر، ولله الحمد»، ومن العمل الصالح عمومًا."
      });
    }
    if (h.month === 1 && h.day === 10) {
      msgs.push({
        title: "اليوم عاشوراء (10 محرم)",
        body: "صيام عاشوراء يُكفِّر السنة الماضية (رواه مسلم)، ويُستحب أن يُصام معه يوم قبله أو بعده."
      });
    }
    if (inLastTen) {
      msgs.push({
        title: "العشر الأواخر من رمضان",
        body: "تحرَّ ليلة القدر في الليالي الوتر من هذه العشر، وأكثِر من: «اللهم إنك عفو تحب العفو " +
          "فاعفُ عني» (رواه الترمذي)، ومن قيام الليل والدعاء."
      });
    } else if (inRamadan) {
      msgs.push({
        title: "شهر رمضان المبارك",
        body: "حافظ على أذكار الصباح والمساء، وأكثِر من الاستغفار والصلاة على النبي ﷺ وتلاوة القرآن."
      });
    }

    // تنبيهات الاقتراب (خلال 10 أيام تقريبًا) لما لم يدخل بعد
    if (!inDhulHijjahTen) {
      var dTen = daysUntil(h, 12, 1);
      if (dTen > 0 && dTen <= 10) {
        msgs.push({
          title: "اقتربت العشر الأوائل من ذي الحجة",
          body: "بعد نحو " + daysText(dTen) + " تبدأ العشر بإذن الله، فاستعد بالإكثار من " +
            "التكبير والتهليل والتحميد والعمل الصالح."
        });
      }
    }
    if (!(h.month === 1 && h.day === 10)) {
      var dAshura = daysUntil(h, 1, 10);
      if (dAshura > 0 && dAshura <= 10) {
        msgs.push({
          title: "اقترب يوم عاشوراء",
          body: "بعد نحو " + daysText(dAshura) + " يكون 10 محرم بإذن الله، وصيامه يُكفِّر " +
            "السنة الماضية (رواه مسلم)."
        });
      }
    }
    if (!inRamadan) {
      var dRamadan = daysUntil(h, 9, 1);
      if (dRamadan > 0 && dRamadan <= 10) {
        msgs.push({
          title: "اقترب شهر رمضان",
          body: "بعد نحو " + daysText(dRamadan) + " يبدأ رمضان بإذن الله، فاستعد بالتوبة " +
            "وقضاء ما عليك من صيام إن وجد."
        });
      }
    } else if (!inLastTen) {
      var dLast = daysUntil(h, 9, 21);
      if (dLast > 0 && dLast <= 10) {
        msgs.push({
          title: "اقتربت العشر الأواخر من رمضان",
          body: "بعد نحو " + daysText(dLast) + " تبدأ العشر الأواخر بإذن الله، وفيها ليلة القدر " +
            "تُتحرّى في الليالي الوتر."
        });
      }
    }
    return msgs;
  }

  function renderSeasons(h) {
    var box = $("seasonBox");
    if (!box) return;
    var msgs = seasonMessages(h);
    box.textContent = "";
    if (!msgs.length) { box.style.display = "none"; return; }
    box.style.display = "";
    msgs.forEach(function (m) {
      var item = document.createElement("div");
      var title = document.createElement("strong");
      title.textContent = m.title;
      var body = document.createElement("p");
      body.textContent = m.body;
      item.appendChild(title);
      item.appendChild(body);
      box.appendChild(item);
    });
  }

  function renderAll() {
    var today = new Date();
    // ضبط رؤية الهلال: الهجري يُحسب من تاريخ مزاح، والميلادي المعروض هو اليوم الحقيقي
    var hijriDay = window.HijriOffset ? window.HijriOffset.shiftedDate(today) : today;
    renderedDateKey = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
    var h = hijriParts(hijriDay);
    if (h) {
      renderDate(h, today);
      updateCountdown(h, today);
      renderSeasons(h);
      return;
    }
    // متصفح بلا تقويم إسلامي في Intl: بديل Aladhan
    var dateEl = $("hijriDate");
    if (dateEl) dateEl.textContent = "جارٍ جلب التاريخ الهجري…";
    hijriFromApi(hijriDay).then(function (apiH) {
      renderDate(apiH, today);
      updateCountdown(apiH, today);
      renderSeasons(apiH);
    }).catch(function () {
      if (dateEl) dateEl.textContent = "تعذر عرض التاريخ الهجري الآن (المتصفح لا يدعمه ولا يوجد اتصال).";
      var cd = $("ramadanCountdown");
      if (cd) cd.textContent = "";
      var box = $("seasonBox");
      if (box) box.style.display = "none";
    });
  }

  function init() {
    renderAll();
    // مكان جديد/منطقة زمنية جديدة: التاريخ والمواسم يتظبطان على مكانك فورًا
    window.addEventListener("azkar:place-changed", renderAll);
    // إعادة العرض عند تغيّر اليوم والصفحة مفتوحة (فحص كل نصف ساعة وعند الرجوع للواجهة)
    setInterval(function () {
      var now = new Date();
      var key = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
      if (key !== renderedDateKey) renderAll();
    }, 30 * 60000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) {
        var now = new Date();
        var key = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
        if (key !== renderedDateKey) renderAll();
      }
    });
  }

  return { init: init, refresh: renderAll };
})();
