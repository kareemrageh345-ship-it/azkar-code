// محوّل التاريخ الهجري ⇄ الميلادي.
// تشبيه بسيط: تقويم أم القرى الحسابي داخل المتصفح (Intl) هو «المسطرة»،
// ونقيس بها في الاتجاهين مع تحقق عكسي صريح قبل عرض أي نتيجة.
// بصدق: النتيجة حسابية بتقويم أم القرى، وقد تختلف بيوم عن رؤية الهلال في بلدك،
// خصوصًا للتواريخ البعيدة؛ فلا تُبنى عليها عبادة مرتبطة بالرؤية وحدها.
(function (root) {
  "use strict";

  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"
    });
    fmt.format(new Date(Date.UTC(2026, 0, 1))); // اختبار فعلي لدعم التقويم
  } catch (e) { fmt = null; }

  function pad(n) { return String(n).padStart(2, "0"); }
  function isoFromUTC(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function utcMs(iso) {
    var p = String(iso).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }
  function validGregISO(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return false;
    // إعادة البناء تكشف التواريخ المستحيلة مثل 30 فبراير
    return isoFromUTC(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) === iso;
  }

  // ميلادي -> هجري (منتصف اليوم UTC حتى لا تؤثر المنطقة الزمنية)
  function gregToHijri(iso) {
    if (!fmt || !validGregISO(iso)) return null;
    var map = {};
    fmt.formatToParts(new Date(utcMs(iso) + 43200000)).forEach(function (p) { map[p.type] = p.value; });
    var h = { day: parseInt(map.day, 10), month: parseInt(map.month, 10), year: parseInt(map.year, 10) };
    return (h.day >= 1 && h.month >= 1 && h.month <= 12 && h.year >= 1) ? h : null;
  }
  function hijriOrdinal(h) {
    return Math.round(((h.year - 1) * 12 + (h.month - 1)) * 29.53059 + (h.day - 1));
  }
  // هجري -> ميلادي: تقدير أولي ثم تصحيح، ولا نقبل إلا بتطابق عكسي تام
  function hijriToGreg(year, month, day) {
    year = Number(year); month = Number(month); day = Number(day);
    if (!fmt || !(year >= 1 && year <= 2000) || !(month >= 1 && month <= 12) ||
        !(day >= 1 && day <= 30)) return null;
    var target = { year: year, month: month, day: day };
    var guessMs = Date.UTC(622, 6, 19) + hijriOrdinal(target) * 86400000;
    for (var i = 0; i < 10; i++) {
      var iso = isoFromUTC(guessMs);
      var actual = gregToHijri(iso);
      if (!actual) return null;
      if (actual.year === year && actual.month === month && actual.day === day) return iso;
      var diff = hijriOrdinal(target) - hijriOrdinal(actual);
      if (diff === 0) {
        var before = actual.year < year || (actual.year === year &&
          (actual.month < month || (actual.month === month && actual.day < day)));
        diff = before ? 1 : -1;
      }
      guessMs += diff * 86400000;
    }
    return null; // يوم غير موجود في هذا الشهر (مثل 30 صفر في سنة شهرها 29)
  }
  function monthLength(year, month) {
    var start = hijriToGreg(year, month, 1);
    var next = month === 12 ? hijriToGreg(year + 1, 1, 1) : hijriToGreg(year, month + 1, 1);
    if (!start || !next) return null;
    var days = Math.round((utcMs(next) - utcMs(start)) / 86400000);
    return (days === 29 || days === 30) ? days : null;
  }
  function hijriText(h) { return h.day + " " + MONTHS[h.month - 1] + " " + h.year + " هـ"; }
  function gregText(iso) {
    var p = iso.split("-").map(Number);
    try {
      return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ar-EG",
        { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " م";
    } catch (e) { return iso; }
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "dateConverterBox");
    if (!host || built) return;
    built = true;
    host.textContent = "";
    host.appendChild(el("h2", null, "🔄 محوّل التاريخ"));
    var note = el("p", "muted small",
      "حوّل بين الهجري والميلادي بتقويم أم القرى الحسابي على جهازك بلا إنترنت. " +
      "قد تختلف بداية الشهر بيوم عن رؤية الهلال في بلدك، خصوصًا للتواريخ البعيدة.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);
    if (!fmt) {
      host.appendChild(el("p", "muted", "هذا المتصفح لا يدعم التقويم الهجري، فلا نعرض نتيجة غير موثقة."));
      return;
    }

    var result = el("p", "plus-status center");
    result.setAttribute("role", "status");
    var lastText = "";

    // ميلادي -> هجري
    host.appendChild(el("h3", null, "من الميلادي إلى الهجري"));
    var gRow = el("div", "plus-row");
    var gInput = el("input"); gInput.type = "date"; gInput.value = todayISO();
    gInput.setAttribute("aria-label", "التاريخ الميلادي");
    var gBtn = el("button", null, "حوّل إلى هجري");
    gBtn.type = "button";
    gBtn.addEventListener("click", function () {
      var h = gregToHijri(gInput.value);
      lastText = h ? gregText(gInput.value) + " = " + hijriText(h) : "";
      result.textContent = lastText || "أدخل تاريخًا ميلاديًا صحيحًا أولًا.";
    });
    gRow.appendChild(gInput); gRow.appendChild(gBtn);
    host.appendChild(gRow);

    // هجري -> ميلادي
    host.appendChild(el("h3", null, "من الهجري إلى الميلادي"));
    var hRow = el("div", "plus-row");
    var todayH = gregToHijri(todayISO()) || { day: 1, month: 1, year: 1448 };
    var dInput = el("input"); dInput.type = "number"; dInput.min = "1"; dInput.max = "30";
    dInput.value = todayH.day; dInput.setAttribute("aria-label", "اليوم الهجري");
    var mSelect = el("select"); mSelect.setAttribute("aria-label", "الشهر الهجري");
    MONTHS.forEach(function (name, i) {
      var o = el("option", null, name); o.value = String(i + 1); mSelect.appendChild(o);
    });
    mSelect.value = String(todayH.month);
    var yInput = el("input"); yInput.type = "number"; yInput.min = "1"; yInput.max = "2000";
    yInput.value = todayH.year; yInput.setAttribute("aria-label", "السنة الهجرية");
    var hBtn = el("button", null, "حوّل إلى ميلادي");
    hBtn.type = "button";
    hBtn.addEventListener("click", function () {
      var y = Number(yInput.value), m = Number(mSelect.value), d = Number(dInput.value);
      var len = monthLength(y, m);
      var iso = hijriToGreg(y, m, d);
      if (!iso) {
        lastText = "";
        result.textContent = len && d > len
          ? "شهر " + MONTHS[m - 1] + " " + y + " هـ أيامه " + len + " فقط، فلا يوجد يوم " + d + " فيه."
          : "أدخل تاريخًا هجريًا صحيحًا (السنة من 1 إلى 2000).";
        return;
      }
      lastText = hijriText({ day: d, month: m, year: y }) + " = " + gregText(iso);
      result.textContent = lastText;
    });
    hRow.appendChild(dInput); hRow.appendChild(mSelect);
    hRow.appendChild(yInput); hRow.appendChild(hBtn);
    host.appendChild(hRow);

    var copyBtn = el("button", null, "📋 نسخ النتيجة");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", function () {
      if (!lastText) { result.textContent = "حوّل تاريخًا أولًا ثم انسخ النتيجة."; return; }
      function done() { result.textContent = lastText + " — نُسخت ✓"; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastText).then(done, function () {
          result.textContent = lastText;
        });
      } else result.textContent = lastText;
    });
    host.appendChild(copyBtn);
    host.appendChild(result);
    // نتيجة اليوم فورًا حتى لا تفتح الصفحة فارغة
    gBtn.click();
  }

  root.DateConverter = {
    init: init,
    _test: { gregToHijri: gregToHijri, hijriToGreg: hijriToGreg,
             monthLength: monthLength, validGregISO: validGregISO, hijriText: hijriText }
  };
})(typeof window !== "undefined" ? window : globalThis);
