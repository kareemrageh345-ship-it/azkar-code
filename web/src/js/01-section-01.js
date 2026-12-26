
/* ===== أمان قبل النشر (تطبيق ثابت بلا خادم ولا حسابات ولا دفع) =====
   تنظيف مدخلات المستخدم، حصر الأرقام في حدودها المعلنة، إجبار HTTPS،
   روابط جديدة بـnoopener/noreferrer، وأخطاء بسيطة للمستخدم وتفاصيلها
   في وحدة تحكم المتصفح فقط. لا مفاتيح API في البرنامج أصلًا: كل مصادره
   العامة (مواقيت ومصحف وأحاديث وصوت) تعمل بلا مفتاح. */
(function () {
  "use strict";

  /* رموز التحكم ورموز HTML وعلامات الاتجاه الخفية (LRM/RLM والتضمين
     والعزل) تُزال من أي نص يكتبه المستخدم. نبقي ZWNJ/ZWJ لأنهما لازمان
     لكتابة الفارسية والأردية سليمة. */
  var DIRTY_RE = /[\u0000-\u001F\u007F-\u009F<>\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

  function cleanText(value, maxLen) {
    var s = String(value == null ? "" : value).replace(DIRTY_RE, "");
    if (maxLen && s.length > maxLen) {
      s = s.slice(0, maxLen);
      var last = s.charCodeAt(s.length - 1);
      if (last >= 0xD800 && last <= 0xDBFF) s = s.slice(0, -1); /* لا نقطع حرفًا من نصفين */
    }
    return s;
  }

  /* أرقام فقط (عربية ومشرقية أيضًا) مع فاصلة عشرية وسالب في أولها فقط،
     حتى يبقى تحذير «قيمة سالبة» في الزكاة يعمل كما هو. */
  function cleanNumberText(value) {
    var s = String(value == null ? "" : value).replace(/[^0-9\u0660-\u0669\u06F0-\u06F9.,\u066B\u066C-]/g, "");
    var neg = s.charAt(0) === "-";
    s = s.replace(/-/g, "");
    if (s.length > 18) s = s.slice(0, 18);
    return (neg ? "-" : "") + s;
  }

  var ID_LIMITS = {
    cityInput: 80, countryInput: 80,
    tbText: 200, shareText: 200, shareSource: 200
  };

  function setValueKeepingCaret(input, cleaned) {
    var old = input.value;
    if (cleaned === old) return;
    var start = null;
    try { start = input.selectionStart; } catch (e) {}
    input.value = cleaned;
    if (start != null) {
      try {
        var pos = Math.max(0, Math.min(cleaned.length, start - (old.length - cleaned.length)));
        input.setSelectionRange(pos, pos);
      } catch (e) {}
    }
  }

  /* تنظيف فوري أثناء الكتابة واللصق، في مرحلة الالتقاط حتى تقرأ بقية
     البرنامج القيمة النظيفة. يشمل الحقول التي تُبنى لاحقًا بالجافاسكريبت. */
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA")) return;
    var type = (t.type || "text").toLowerCase();
    if (t.tagName === "INPUT" && type !== "search" && type !== "text" &&
        type !== "tel" && type !== "url" && type !== "email") return;
    var mode = (t.getAttribute && t.getAttribute("inputmode")) || "";
    if (type === "text" && (mode === "decimal" || mode === "numeric")) {
      setValueKeepingCaret(t, cleanNumberText(t.value));
      return;
    }
    var limit = ID_LIMITS[t.id] || (type === "search" ? 120 : 200);
    if (t.maxLength && t.maxLength > 0 && t.maxLength < limit) limit = t.maxLength;
    else if (!t.maxLength || t.maxLength < 0 || t.maxLength > limit) {
      try { t.maxLength = limit; } catch (err) {}
    }
    setValueKeepingCaret(t, cleanText(t.value, limit));
  }, true);

  /* الأرقام تُحصر داخل حدّيها المعلنين (min/max) عند تأكيد الحقل،
     وغير الرقمي يُرفض. */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || t.tagName !== "INPUT" || (t.type || "").toLowerCase() !== "number") return;
    if (t.value === "") return;
    var v = Number(t.value);
    if (!isFinite(v)) { t.value = ""; return; }
    var min = t.min !== "" ? Number(t.min) : null;
    var max = t.max !== "" ? Number(t.max) : null;
    if (min !== null && isFinite(min) && v < min) v = min;
    if (max !== null && isFinite(max) && v > max) v = max;
    if (String(v) !== t.value) t.value = String(v);
  }, true);

  /* إجبار HTTPS: أي طلب شبكة خارجي بـhttp يُرفع إلى https قبل خروجه
     (ومعه upgrade-insecure-requests في CSP لبقية الموارد). */
  function upgradeUrl(u) {
    return (typeof u === "string" && /^http:\/\//i.test(u)) ? "https://" + u.slice(7) : u;
  }
  if (window.fetch) {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        if (typeof input === "string") input = upgradeUrl(input);
        else if (input && typeof input.url === "string" && /^http:\/\//i.test(input.url) && window.Request) {
          input = new Request(upgradeUrl(input.url), input);
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
  }

  /* نوافذ جديدة (واتساب وغيرها) دائمًا بـnoopener,noreferrer وعلى https. */
  if (window.open) {
    var origOpen = window.open;
    window.open = function (url, target, features) {
      url = upgradeUrl(url);
      if (!target || target === "_blank") {
        var f = features ? String(features) : "";
        if (!/noopener/.test(f)) f += (f ? "," : "") + "noopener";
        if (!/noreferrer/.test(f)) f += (f ? "," : "") + "noreferrer";
        features = f;
      }
      return origOpen.call(window, url, target, features);
    };
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[target="_blank"]') : null;
    if (!a) return;
    var rel = (a.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (rel.indexOf("noopener") === -1) rel.push("noopener");
    if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
    a.setAttribute("rel", rel.join(" "));
    var href = a.getAttribute("href");
    if (href) a.setAttribute("href", upgradeUrl(href));
  }, true);

  /* أخطاء غير متوقعة: رسالة عربية بسيطة للمستخدم، والتفاصيل التقنية
     في وحدة تحكم المتصفح فقط. أخطاء تحميل الموارد (صوت/خط دون اتصال)
     لها معالجتها الخاصة في البرنامج فلا نزعج بها هنا. */
  var lastErrorToast = 0;
  function reportError(detail) {
    if (window.console && console.error) console.error(detail);
    var now = Date.now();
    if (now - lastErrorToast < 10000) return;
    lastErrorToast = now;
    var msg = "حدث خطأ غير متوقع. حاول مرة أخرى، وبياناتك المحفوظة كما هي.";
    try { if (typeof window.toast === "function") { window.toast(msg); return; } } catch (e) {}
    try {
      var box = document.getElementById("toast"), txt = document.getElementById("toastText");
      if (box && txt) {
        txt.textContent = msg;
        box.classList.add("show");
        setTimeout(function () { box.classList.remove("show"); }, 2000);
      }
    } catch (e) {}
  }
  window.addEventListener("error", function (e) {
    if (e && e.target && e.target !== window) return;
    if (e && typeof e.message === "string" && /ResizeObserver/.test(e.message)) return;
    reportError(e && (e.error || e.message) || e);
  });
  window.addEventListener("unhandledrejection", function (e) {
    reportError(e && e.reason);
  });

  window.AzkarSecurity = { cleanText: cleanText, cleanNumberText: cleanNumberText };
})();
