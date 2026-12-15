// وضع توفير الطاقة والبيانات + حالة العمل دون اتصال.
// بصدق: هذا الوضع يخفف ما يتحكم فيه البرنامج فعلًا — الحركة والزجاج الضبابي
// والظلال — ولا يستطيع إيقاف مؤقتات المتصفح أو جلب المواقيت نفسه.
// إن فعّلت «توفير البيانات» في متصفحك (Save-Data) نقترح الوضع ولا نفرضه.
(function (root) {
  "use strict";

  var KEY = "azkar_power_saver_v1";

  function isEnabled() {
    try { return root.localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function apply(on) {
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.toggle("azkar-saver", !!on);
    }
    return !!on;
  }
  function setEnabled(on) {
    try { root.localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    return apply(on);
  }
  function saveDataHint() {
    try {
      return !!(root.navigator && root.navigator.connection &&
        root.navigator.connection.saveData);
    } catch (e) { return false; }
  }
  // ما هو محفوظ على الجهاز فعلًا للعمل دون اتصال؟ نعدّ ولا نخمن.
  function offlineStatus(storage) {
    var surahs = 0, monthly = 0, bytes = 0;
    var prayerDate = null, hadithSources = 0;
    for (var i = 0; i < storage.length; i++) {
      var key = storage.key(i);
      if (!key || key.indexOf("azkar") !== 0) continue;
      var value = storage.getItem(key) || "";
      bytes += key.length + value.length;
      if (/^azkar_surah_\d+$/.test(key)) surahs++;
      if (key.indexOf("azkar_monthly_prayer_v1_") === 0) monthly++;
      if (key.indexOf("azkar_hadith_cache") === 0) hadithSources++;
      if (key === "azkar_prayer_cache_v2") {
        try { prayerDate = JSON.parse(value).dateISO || null; } catch (e) {}
      }
    }
    return { surahs: surahs, monthlyMonths: monthly, hadithCacheKeys: hadithSources,
             prayerDate: prayerDate, approxBytes: bytes };
  }
  function fmtBytes(n) {
    if (n < 1024) return n + " بايت";
    if (n < 1024 * 1024) return Math.round(n / 102.4) / 10 + " كيلوبايت";
    return Math.round(n / 104857.6) / 10 + " ميغابايت";
  }

  // تطبيق فوري عند تحميل الملف حتى لا تومض الحركة قبل التهيئة
  apply(isEnabled());

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "powerSaverBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "🔋 توفير الطاقة"));
    var note = el("p", "muted small",
      "يوقف الحركة والزجاج الضبابي والظلال الثقيلة لتخفيف عمل الشاشة والمعالج. " +
      "لا يغيّر المواقيت ولا الصوت، ولا يستطيع التحكم في بطارية الهاتف نفسها.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);
    if (saveDataHint() && !isEnabled()) {
      host.appendChild(el("p", "plus-note",
        "متصفحك مفعّل فيه «توفير البيانات»، فقد يناسبك تفعيل هذا الوضع أيضًا."));
    }

    var row = el("label", "plus-row");
    var check = el("input");
    check.type = "checkbox"; check.checked = isEnabled(); check.style.width = "auto";
    row.appendChild(check);
    row.appendChild(el("span", null, "تفعيل وضع توفير الطاقة والبيانات"));
    host.appendChild(row);
    var status = el("p", "muted small plus-status");
    status.setAttribute("role", "status");
    check.addEventListener("change", function () {
      setEnabled(check.checked);
      status.textContent = check.checked
        ? "الوضع مفعّل: حركة وظلال أقل، وكل الأقسام تعمل كما هي."
        : "الوضع متوقف: رجعت الحركة والزجاج كما كانا.";
    });
    host.appendChild(status);

    // بطارية الجهاز إن أتاحها المتصفح (كروم غالبًا)، وغيابها يُقال بصراحة
    var batteryLine = el("p", "muted small");
    host.appendChild(batteryLine);
    if (root.navigator && root.navigator.getBattery) {
      root.navigator.getBattery().then(function (battery) {
        function paint() {
          batteryLine.textContent = "بطارية الجهاز الآن: " +
            Math.round(battery.level * 100) + "%" +
            (battery.charging ? " (تُشحن)" : " (لا تُشحن)") + ".";
        }
        battery.addEventListener("levelchange", paint);
        battery.addEventListener("chargingchange", paint);
        paint();
      }).catch(function () {
        batteryLine.textContent = "المتصفح لا يتيح قراءة بطارية الجهاز هنا.";
      });
    } else {
      batteryLine.textContent = "المتصفح لا يتيح قراءة بطارية الجهاز هنا.";
    }

    host.appendChild(el("h3", null, "ما يعمل دون اتصال الآن"));
    var off = offlineStatus(root.localStorage);
    var grid = el("div", "plus-grid");
    [["سور محفوظة", off.surahs + " / 114"],
     ["شهور مواقيت محفوظة", String(off.monthlyMonths)],
     ["حجم بيانات البرنامج", fmtBytes(off.approxBytes)]].forEach(function (pair) {
      var box = el("div", "plus-stat");
      box.appendChild(el("b", null, pair[1]));
      box.appendChild(el("span", null, pair[0]));
      grid.appendChild(box);
    });
    host.appendChild(grid);
    var offNote = el("p", "muted small",
      "الأذكار والمسبحة والتقويم الهجري والورد والصيام تعمل دون اتصال أصلًا. " +
      "السور والأحاديث تُحفظ بعد أول قراءة، والمواقيت تعرض آخر نسخة محفوظة" +
      (off.prayerDate ? " (بتاريخ " + off.prayerDate + ")" : "") +
      ". الصوت يحتاج اتصالًا ما لم يحفظه متصفحك.");
    offNote.setAttribute("data-no-i18n", "");
    host.appendChild(offNote);
  }

  root.PowerSaver = {
    init: init, isEnabled: isEnabled, setEnabled: setEnabled,
    _test: { offlineStatus: offlineStatus, fmtBytes: fmtBytes, saveDataHint: saveDataHint }
  };
})(typeof window !== "undefined" ? window : globalThis);
