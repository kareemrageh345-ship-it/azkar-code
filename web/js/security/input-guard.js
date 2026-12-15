// حماية المدخلات والروابط والأخطاء في الواجهة.
// تشبيه بسيط: حارس عند باب البرنامج؛ يفحص ما يدخل (نصوص وأرقام وملفات)
// وما يخرج (روابط وطلبات شبكة)، ويعرض للمستخدم رسالة بسيطة عند أي خطأ
// بدل تفاصيل تقنية لا تفيده. التفاصيل تبقى في وحدة تحكم المتصفح للتشخيص.
// ملحوظة صادقة: هذا فحص في المتصفح فقط؛ عند إضافة خادم لاحقًا يجب تكرار
// الفحص نفسه في الخادم، لأن فحص الواجهة وحده لا يحمي خادمًا.
(function (root) {
  "use strict";

  // حدود معقولة لكل نوع إدخال: بحث قصير، وذكر مخصص أطول قليلًا، ومدينة/دولة قصيرة
  var LIMITS = { search: 120, text: 200, city: 80, country: 80 };

  // تنظيف نص المستخدم: إزالة رموز التحكم ورموز HTML وعلامات الاتجاه الخفية،
  // وقصّ الطول. النص العربي وعلامات الترقيم العادية لا تُمس.
  function cleanText(value, maxLength) {
    var text = String(value == null ? "" : value);
    text = text.replace(/[\u0000-\u001F\u007F]/g, " "); // رموز تحكم
    text = text.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, ""); // علامات اتجاه/خفية
    text = text.replace(/[<>\`]/g, ""); // رموز قد تتحول لوسوم HTML لو عُرضت بلا حذر
    var limit = Number(maxLength) > 0 ? Number(maxLength) : LIMITS.text;
    if (text.length > limit) text = text.slice(0, limit);
    return text;
  }

  // حصر رقم داخل حدّيه المعلنين في الحقل نفسه (min/max)، ورفض غير الرقمي
  function clampNumber(value, min, max) {
    var n = Number(value);
    if (!isFinite(n)) return null;
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }

  // رابط خارجي آمن: HTTPS فقط. أي رابط http يُرفع إلى https،
  // وروابط javascript: وdata: وغيرها تُرفض تمامًا (ترجع null).
  function safeHttpsUrl(value) {
    var text = String(value == null ? "" : value).trim();
    if (/^http:\/\//i.test(text)) text = "https://" + text.slice(7);
    if (!/^https:\/\/[^\s"'<>]+$/i.test(text)) return null;
    return text;
  }

  // فحص ملف مستورد قبل قراءته: امتداد ونوع وحجم، ورفض آمن برسالة بسيطة
  function checkImportFile(file, options) {
    var opts = options || {};
    var maxBytes = Number(opts.maxBytes) > 0 ? Number(opts.maxBytes) : 5 * 1024 * 1024;
    var extensions = opts.extensions || [".json"];
    if (!file) return { ok: false, error: "اختر ملفًا أولًا." };
    if (Number(file.size) > maxBytes) {
      return { ok: false, error: "الملف أكبر من الحد المسموح، فرفضناه احتياطًا." };
    }
    var name = String(file.name || "").toLowerCase();
    var typeOk = extensions.some(function (ext) { return name.endsWith(ext); });
    if (!typeOk) return { ok: false, error: "نوع الملف غير مقبول هنا." };
    return { ok: true };
  }

  // رسالة خطأ بسيطة للمستخدم؛ التفاصيل التقنية لا تصل إليه أبدًا
  function friendlyError() {
    return "حصلت مشكلة بسيطة، جرّب مرة تانية. لو استمرت، أعد تحميل الصفحة.";
  }

  // ---------- تطبيق الحارس على الصفحة ----------
  function guardInputs() {
    var fields = document.querySelectorAll("input[type='search'], input[type='text'], input[type='number']");
    fields.forEach(function (field) {
      var limit = LIMITS[field.type] || LIMITS.text;
      if (field.id === "cityInput") limit = LIMITS.city;
      if (field.id === "countryInput") limit = LIMITS.country;
      if (field.type !== "number" && field.maxLength < 0) field.maxLength = limit;
      // مرحلة الالتقاط: التنظيف يحدث قبل أن يقرأ أي كود آخر قيمة الحقل
      field.addEventListener("input", function () {
        if (field.type === "number") return; // الأرقام تُحصر عند التغيير النهائي
        var cleaned = cleanText(field.value, limit);
        if (cleaned !== field.value) field.value = cleaned;
      }, true);
      field.addEventListener("change", function () {
        if (field.type !== "number" || field.value === "") return;
        var min = field.min === "" ? null : Number(field.min);
        var max = field.max === "" ? null : Number(field.max);
        var clamped = clampNumber(field.value, min, max);
        field.value = clamped == null ? "" : String(clamped);
      }, true);
    });
  }

  // كل رابط يفتح نافذة جديدة لا يتحكم في صفحتنا (noopener/noreferrer)
  function guardExternalLinks() {
    document.querySelectorAll("a[target='_blank']").forEach(function (link) {
      var rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
      ["noopener", "noreferrer"].forEach(function (token) {
        if (rel.indexOf(token) === -1) rel.push(token);
      });
      link.setAttribute("rel", rel.join(" "));
      var safe = safeHttpsUrl(link.getAttribute("href"));
      if (safe) link.setAttribute("href", safe);
    });
  }

  // إجبار HTTPS على طلبات الشبكة: أي طلب http خارجي يُرفع إلى https،
  // والطلبات النسبية لنفس الموقع تبقى كما هي.
  function guardFetch() {
    if (!root.fetch || root.fetch._azkarGuarded) return;
    var originalFetch = root.fetch;
    var guarded = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url);
        if (url && /^http:\/\//i.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url)) {
          var upgraded = "https://" + url.slice(7);
          if (typeof input === "string") input = upgraded;
          else input = new Request(upgraded, input);
        }
      } catch (e) { /* عند أي شك نترك الطلب الأصلي، وCSP تمنع غير الآمن */ }
      return originalFetch.call(root, input, init);
    };
    guarded._azkarGuarded = true;
    root.fetch = guarded;
  }

  // أخطاء غير متوقعة: تفاصيلها في وحدة التحكم فقط، والمستخدم يرى رسالة بسيطة
  var lastShownAt = 0;
  function showFriendlyError() {
    var now = Date.now();
    if (now - lastShownAt < 8000) return; // لا نزعج المستخدم برسائل متكررة
    lastShownAt = now;
    var box = document.getElementById("securityStatus");
    if (!box) return;
    box.textContent = friendlyError();
    box.hidden = false;
    setTimeout(function () { box.hidden = true; box.textContent = ""; }, 6000);
  }
  function guardErrors() {
    root.addEventListener("error", function (event) {
      if (event.target && event.target !== root) return; // أخطاء تحميل صوت/صورة تعالجها أقسامها
      if (root.console) console.error("[azkar] خطأ غير متوقع:", event.message || event.error);
      showFriendlyError();
    });
    root.addEventListener("unhandledrejection", function (event) {
      if (root.console) console.error("[azkar] وعد مرفوض غير معالج:", event.reason);
      showFriendlyError();
    });
  }

  function init() {
    guardFetch();
    guardErrors();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        guardInputs(); guardExternalLinks();
      });
    } else {
      guardInputs(); guardExternalLinks();
    }
  }

  root.AzkarSecurity = {
    cleanText: cleanText,
    clampNumber: clampNumber,
    safeHttpsUrl: safeHttpsUrl,
    checkImportFile: checkImportFile,
    friendlyError: friendlyError,
    LIMITS: LIMITS
  };

  if (typeof document !== "undefined") init();
})(typeof window !== "undefined" ? window : globalThis);
