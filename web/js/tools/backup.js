// النسخ الاحتياطي المحلي: تصدير بيانات المستخدم من هذا المتصفح إلى ملف،
// واستيرادها في متصفح أو جهاز آخر، بلا حساب وبلا إرسال لأي خادم.
// تشبيه بسيط: صورة من دفترك تحملها معك؛ من يملك الملف يملك ما فيه، فاحفظه عندك.
// تنبيه خصوصية صريح: الملف قد يضم مكان المواقيت المحفوظ وإعداداتك ومتابعاتك،
// لذلك لا يُنشأ ولا يُستورد إلا بضغطة منك، وكاش النصوص الكبير مستثنى افتراضيًا.
(function (root) {
  "use strict";

  var FORMAT = "azkar-backup";
  var VERSION = 1;
  var MAX_BYTES = 5 * 1024 * 1024;
  // كاش نصوص يُعاد جلبه من مصادره، فلا حاجة لحمله في النسخة إلا بطلب صريح
  var CACHE_RE = /^azkar_(surah_|tafsir_|riyad_|qsearch_cache|hadith_cache|monthly_prayer|hijri_calendar|ramadan_imsakiya|ramadan_cache|prayer_cache)/;

  function isAzkarKey(key) {
    return typeof key === "string" && /^azkar_[A-Za-z0-9_:\-]{1,140}$/.test(key);
  }
  function isCacheKey(key) { return CACHE_RE.test(key); }

  function collect(storage, includeCache) {
    var data = {};
    for (var i = 0; i < storage.length; i++) {
      var key = storage.key(i);
      if (!isAzkarKey(key)) continue;
      if (!includeCache && isCacheKey(key)) continue;
      var value = storage.getItem(key);
      if (typeof value === "string") data[key] = value;
    }
    return data;
  }
  function buildBackup(storage, includeCache, nowMs) {
    return {
      format: FORMAT,
      version: VERSION,
      exportedAt: new Date(nowMs || Date.now()).toISOString(),
      includeCache: !!includeCache,
      data: collect(storage, includeCache)
    };
  }
  // التحقق قبل أي كتابة: صيغة صحيحة، مفاتيح البرنامج فقط، قيم نصية، وحجم معقول.
  // مفاتيح مثل __proto__ مرفوضة حتى لا تلوث كائنات جافاسكريبت.
  function validateBackup(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { ok: false, error: "الملف ليس نسخة احتياطية صالحة." };
    if (obj.format !== FORMAT) return { ok: false, error: "هذا الملف ليس من هذا البرنامج." };
    if (Number(obj.version) !== VERSION) return { ok: false, error: "إصدار النسخة غير مدعوم في هذه النسخة من البرنامج." };
    if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) {
      return { ok: false, error: "النسخة بلا بيانات." };
    }
    var keys = Object.keys(obj.data);
    if (!keys.length) return { ok: false, error: "النسخة فارغة." };
    if (keys.length > 500) return { ok: false, error: "النسخة أكبر من المعقول، فرفضناها احتياطًا." };
    var total = 0;
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (!isAzkarKey(key) || key === "__proto__" || key === "constructor") {
        // لا نعرض اسم المفتاح الغريب للمستخدم؛ يكفي أن النسخة مرفوضة كلها
        return { ok: false, error: "في النسخة بيانات غريبة عن البرنامج، فرفضناها كلها." };
      }
      if (typeof obj.data[key] !== "string" || obj.data[key].length > 2 * 1024 * 1024) {
        return { ok: false, error: "في النسخة قيمة غير نصية، فرفضناها كلها." };
      }
      total += key.length + obj.data[key].length;
      if (total > MAX_BYTES) return { ok: false, error: "النسخة أكبر من 5 ميغابايت، فرفضناها احتياطًا." };
    }
    return { ok: true, keys: keys, bytes: total,
      exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : "" };
  }
  // الاستيراد: «دمج» يكتب مفاتيح النسخة فوق الحالية ويبقي الباقي،
  // و«استبدال» يمسح مفاتيح البرنامج الحالية أولًا. يرجع عدد ما كُتب.
  function applyBackup(storage, obj, mode) {
    var check = validateBackup(obj);
    if (!check.ok) return check;
    // لقطة قبل أي مسح/كتابة: فشل في المنتصف (امتلاء تخزين) يعيد القديم كما كان
    var snapshot = {};
    for (var i = 0; i < storage.length; i++) {
      var k0 = storage.key(i);
      if (isAzkarKey(k0)) snapshot[k0] = storage.getItem(k0);
    }
    try {
      if (mode === "replace") {
        Object.keys(snapshot).forEach(function (k) { storage.removeItem(k); });
      }
      var written = 0;
      check.keys.forEach(function (key) {
        storage.setItem(key, obj.data[key]);
        written++;
      });
      return { ok: true, written: written };
    } catch (e) {
      try {
        for (var j = storage.length - 1; j >= 0; j--) {
          var k1 = storage.key(j);
          if (isAzkarKey(k1) && !(k1 in snapshot)) storage.removeItem(k1);
        }
        Object.keys(snapshot).forEach(function (k) { storage.setItem(k, snapshot[k]); });
      } catch (e2) {}
      return { ok: false, error: "تعذر الاستيراد (قد تكون مساحة التخزين ممتلئة)، فأعدنا بياناتك السابقة كما كانت." };
    }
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
    var host = document.getElementById(containerId || "backupBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "💾 النسخ الاحتياطي"));
    var note = el("p", "muted small",
      "صدّر إعداداتك ومتابعاتك ومفضلتك إلى ملف على جهازك، واستورده في متصفح آخر. " +
      "لا حساب ولا خادم: الملف عندك وحدك، وقد يضم مكان مواقيتك المحفوظ، فاحفظه في مكان آمن. " +
      "كاش نصوص المصحف والأحاديث مستثنى افتراضيًا لأنه يُعاد جلبه من مصادره.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);

    var status = el("p", "muted small plus-status");
    status.setAttribute("role", "status");

    var cacheRow = el("label", "plus-row");
    var cacheCheck = el("input");
    cacheCheck.type = "checkbox"; cacheCheck.style.width = "auto";
    cacheRow.appendChild(cacheCheck);
    cacheRow.appendChild(el("span", null, "تضمين كاش النصوص أيضًا (ملف أكبر)"));
    host.appendChild(cacheRow);

    var exportBtn = el("button", null, "⬇️ تصدير نسخة احتياطية");
    exportBtn.type = "button";
    exportBtn.addEventListener("click", function () {
      var backup = buildBackup(root.localStorage, cacheCheck.checked);
      var count = Object.keys(backup.data).length;
      var blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      var d = new Date();
      function pad(n) { return String(n).padStart(2, "0"); }
      a.href = url;
      a.download = "rafiq-al-mumin-backup-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      status.textContent = "نُزّلت نسخة فيها " + count + " عنصرًا من بياناتك. احفظها عندك، فمن يملكها يرى ما فيها." +
        (blob.size > MAX_BYTES
          ? " تنبيه: الملف أكبر من حد الاستيراد (5 ميغابايت) فلن يقبله الاستيراد؛ صدّر بلا كاش النصوص."
          : "");
    });
    host.appendChild(exportBtn);

    host.appendChild(el("h3", null, "استيراد نسخة"));
    var modeRow = el("div", "plus-row");
    var modeSelect = el("select");
    modeSelect.setAttribute("aria-label", "طريقة الاستيراد");
    [["merge", "دمج: اكتب فوق الحالي وأبقِ الباقي"],
     ["replace", "استبدال: امسح الحالي أولًا ثم استورد"]].forEach(function (pair) {
      var o = el("option", null, pair[1]); o.value = pair[0]; modeSelect.appendChild(o);
    });
    modeRow.appendChild(modeSelect);
    host.appendChild(modeRow);

    var fileInput = el("input");
    fileInput.type = "file";
    fileInput.accept = "application/json,.json";
    fileInput.setAttribute("aria-label", "اختر ملف النسخة الاحتياطية");
    host.appendChild(fileInput);

    var pending = null, armed = false;
    var importBtn = el("button", null, "⬆️ استيراد النسخة المختارة");
    importBtn.type = "button";
    importBtn.disabled = true;
    fileInput.addEventListener("change", function () {
      pending = null; armed = false; importBtn.disabled = true;
      importBtn.textContent = "⬆️ استيراد النسخة المختارة";
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      // فحص النوع والحجم قبل قراءة أي بايت من الملف
      var fileCheck = root.AzkarSecurity
        ? root.AzkarSecurity.checkImportFile(file, { maxBytes: MAX_BYTES, extensions: [".json"] })
        : (file.size > MAX_BYTES
          ? { ok: false, error: "الملف أكبر من 5 ميغابايت، فرفضناه احتياطًا." }
          : { ok: true });
      if (!fileCheck.ok) { status.textContent = fileCheck.error; return; }
      var reader = new FileReader();
      reader.onload = function () {
        var obj = null;
        try { obj = JSON.parse(String(reader.result || "")); } catch (e) {}
        var check = validateBackup(obj);
        if (!check.ok) { status.textContent = check.error; return; }
        pending = obj;
        importBtn.disabled = false;
        status.textContent = "نسخة صالحة فيها " + check.keys.length + " عنصرًا" +
          (check.exportedAt ? "، صُدّرت في " + check.exportedAt.slice(0, 10) : "") +
          ". اختر طريقة الاستيراد ثم اضغط الزر.";
      };
      reader.onerror = function () { status.textContent = "تعذر قراءة الملف."; };
      reader.readAsText(file);
    });
    importBtn.addEventListener("click", function () {
      if (!pending) return;
      if (!armed) {
        armed = true;
        importBtn.textContent = modeSelect.value === "replace"
          ? "سيُمسح الحالي أولًا — اضغط ثانية للتأكيد"
          : "اضغط ثانية لتأكيد الدمج";
        return;
      }
      try {
        var result = applyBackup(root.localStorage, pending, modeSelect.value);
        if (!result.ok) { status.textContent = result.error; return; }
        status.textContent = "استُوردت " + result.written + " عناصر. يُعاد تحميل البرنامج الآن لتطبيقها…";
        setTimeout(function () { root.location.reload(); }, 900);
      } catch (e) {
        status.textContent = "تعذر الاستيراد: قد تكون مساحة التخزين ممتلئة. جرّب الدمج بلا كاش النصوص.";
      }
    });
    host.appendChild(importBtn);
    host.appendChild(status);
  }

  root.AzkarBackup = {
    init: init,
    _test: { buildBackup: buildBackup, validateBackup: validateBackup,
             applyBackup: applyBackup, isCacheKey: isCacheKey }
  };
})(typeof window !== "undefined" ? window : globalThis);
