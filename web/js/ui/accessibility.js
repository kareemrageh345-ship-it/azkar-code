// حلول مستخدمين: خصوصية واضحة، خط كبير وتباين عالٍ لكبار السن، إرشاد معايرة القبلة،
// حالة الكاش والأوفلاين، وزر تفعيل واضح للأذان والإشعارات.
// تشبيه بسيط: «لوحة مساعدة» تجمع ما يحتاجه من يتعثر: يكبّر، يوضّح، ويشرح بصراحة.
// الهيكل يحفظه Service Worker (sw.js) فيفتح البرنامج دون اتصال بعد أول زيارة؛
// وإن منعت بيئة العرض العامل، يبقى هذا الحفظ اليدوي وكاش المتصفح بديلًا صادقًا.
(function (root) {
  "use strict";

  var SETTINGS_KEY = "azkar_accessibility_v1";
  var ASSET_CACHE = "azkar-app-assets-v1";
  // أصول البرنامج نفسها (نسبية لصفحة البرنامج)؛ تُحفظ واحدة واحدة حتى لا يفشل الكل لغياب ملف
  var ASSETS = [
    "./", "index.html", "css/base/styles.css", "css/features/features-a.css",
    "css/features/features-b.css", "css/features/features-c.css", "css/features/features-d.css",
    "css/features/features-e.css", "css/features/features-f.css", "css/features/features-g.css", "css/themes/themes.css",
    "js/alerts/reminders.js", "js/alerts/smart-alerts.js", "js/azkar/azkar-data.js", "js/azkar/extra-azkar-data.js",
    "js/azkar/kids.js", "js/azkar/tasbih-data.js", "js/azkar/tasbih.js", "js/azkar/topic-duas.js",
    "js/calendar/date-converter.js", "js/calendar/hijri-calendar.js", "js/calendar/hijri-date.js", "js/core/app.js", "js/core/audio.js",
    "js/hadith/hadith.js", "js/library/stories.js", "js/prayer/adhan.js", "js/prayer/prayer-times.js",
    "js/prayer/monthly-prayer.js", "js/prayer/prayer-tracker.js", "js/prayer/qibla.js", "js/prayer/ramadan.js", "js/quran/hifz.js",
    "js/quran/khatmah.js", "js/quran/quran-reader.js", "js/quran/reading-modes.js", "js/quran/quran-search.js", "js/quran/surahs-data.js",
    "js/quran/tafsir.js", "js/share/share-card.js", "js/share/share-zikr.js", "js/tools/mosques.js",
    "js/tools/backup.js", "js/tools/names99.js", "js/tools/zakat.js", "js/ui/accessibility.js", "js/ui/i18n-translations.js",
    "js/ui/i18n.js", "js/ui/i18n-new-phrases.js", "js/ui/i18n-plus-phrases.js", "js/ui/i18n-sync-phrases.js", "js/ui/power-saver.js",
    "js/ui/quick-search.js", "js/ui/router.js", "js/ui/scroll-memory.js", "js/ui/themes.js",
    "js/worship/daily-wird.js", "js/worship/fasting-tracker.js", "js/worship/qada-tracker.js",
    "js/calendar/hijri-settings.js", "js/quran/juz-nav.js", "js/quran/playback-controls.js",
    "js/tools/zakat-fitr.js", "js/ui/unified-search.js", "js/alerts/notification-center.js",
    "js/offline/prayer-calc.js", "js/offline/offline.js", "js/security/input-guard.js",
    "js/tools/factory-reset.js", "js/profile/profile-boot.js", "js/profile/profile.js", "sw.js"
  ];

  var STRINGS = {
    title: "♿ المساعدة وسهولة الاستخدام",
    privacyTitle: "🔒 الخصوصية: لا جمع لبياناتك",
    privacy: "هذا البرنامج بلا حساب وبلا إعلانات وبلا تتبّع. إعداداتك وتقدمك وأذكارك المفضلة " +
      "محفوظة على جهازك فقط. موقعك يُستخدم لحساب مواقيت الصلاة واتجاه القبلة، وعند طلب المواقيت " +
      "تُرسل إحداثياتك أو مدينتك لخدمة المواقيت، كما يتصل البرنامج بمصادر النصوص والتلاوة لجلبها " +
      "مثل أي موقع تزوره. لا نبيع بيانات ولا نشاركها لأغراض إعلانية.",
    fontSize: "حجم الخط",
    fontNormal: "عادي",
    fontLarge: "كبير (لكبار السن)",
    fontXLarge: "كبير جدًا",
    highContrast: "تباين عالٍ: ألوان أوضح وحدود أبرز",
    seniors: "👴 وضع كبار السن: خط كبير جدًا وأزرار واسعة وتباين عالٍ بضغطة واحدة",
    qiblaTitle: "🧭 معايرة القبلة والدرجة الثابتة",
    qiblaRefresh: "تحديث الدرجة من مكاني المحفوظ",
    qiblaOpen: "فتح بوصلة القبلة",
    qiblaUnknown: "لا يوجد مكان محفوظ بعد؛ حدّد موقعك أو مدينتك في قسم مواقيت الصلاة أولًا، ثم ارجع هنا.",
    qiblaSteps: "للمعايرة: أبعد الهاتف عن المعدن والمغناطيس وغطاء فيه مغناطيس، وامسكه أفقيًا، " +
      "وحرّكه ببطء على شكل رقم 8 عدة مرات، ثم أدره حتى تشير الإبرة إلى الأعلى. " +
      "إن لم تصل قراءة بوصلة، فالدرجة الثابتة أدناه صحيحة من الشمال: قارنها ببوصلة خارجية أو بمعرفة جهة الشمال، " +
      "واتجه بمقدارها. دقة البوصلة تعتمد على جهازك ومعايرته.",
    cacheTitle: "📦 العمل دون اتصال والكاش",
    cacheSave: "حفظ أصول البرنامج على الجهاز",
    cacheRefresh: "تحديث حالة الكاش",
    online: "أنت متصل بالإنترنت الآن",
    offline: "أنت غير متصل الآن؛ تُعرض المواقيت والسور والأحاديث المحفوظة على جهازك",
    cacheUnsupported: "هذا المتصفح لا يدعم Cache API، فيعتمد العمل دون اتصال على كاش المتصفح العادي",
    cacheNote: "البرنامج يُحفظ على جهازك تلقائيًا بعد أول زيارة بالإنترنت فيفتح دون اتصال، " +
      "وتحميل نص المصحف والأحاديث باختيارك من قسم «تحميل النصوص للاستخدام دون اتصال». " +
      "الصوت وحده يبقى بالإنترنت ولا يُحمَّل. إن منعت بيئة العرض الحفظ التلقائي، " +
      "افتح البرنامج مرة بالإنترنت من متصفح عادي.",
    activateTitle: "🔔 تفعيل الأذان والإشعارات",
    activate: "تفعيل الأذان والإشعارات الآن",
    activateNote: "المتصفحات تمنع تشغيل الصوت تلقائيًا قبل أن تلمس الصفحة (منع autoplay) حتى لا تفاجئك المواقع بأصوات. " +
      "ضغطك هذا الزر هو اللمسة المطلوبة: يطلب إذن الإشعارات ويفعّل الأذان عند دخول وقت الصلاة ما دامت الواجهة غير مغلقة تمامًا. " +
      "تصغير التطبيق لا يوقف الصوت من جهة البرنامج، وإغلاقه تمامًا يوقفه، وليس بديلًا عن تطبيق أذان أصلي والهاتف مقفل.",
    activated: "تم التفعيل ✓",
    notActivated: "الأذان غير مفعّل بعد"
  };

  var DEFAULTS = { fontScale: "normal", highContrast: false, seniors: false };
  function normalizeSettings(raw) {
    var s = { fontScale: DEFAULTS.fontScale, highContrast: false, seniors: false };
    if (!raw || typeof raw !== "object") return s;
    if (["normal", "large", "xlarge"].indexOf(raw.fontScale) >= 0) s.fontScale = raw.fontScale;
    s.highContrast = !!raw.highContrast;
    s.seniors = !!raw.seniors;
    return s;
  }
  function loadSettings() {
    try { return normalizeSettings(JSON.parse(root.localStorage.getItem(SETTINGS_KEY) || "null")); }
    catch (e) { return normalizeSettings(null); }
  }
  function saveSettings(s) {
    try { root.localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(s))); } catch (e) {}
  }

  var settings = loadSettings();

  // تطبيق كلاسات على body فقط؛ التنسيق في css/features/features-d.css
  function applySettings(s) {
    settings = normalizeSettings(s || settings);
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.toggle("azkar-large-text", settings.fontScale === "large");
      document.body.classList.toggle("azkar-xlarge-text", settings.fontScale === "xlarge");
      document.body.classList.toggle("azkar-high-contrast", settings.highContrast || settings.seniors);
      document.body.classList.toggle("azkar-seniors", settings.seniors);
      if (settings.seniors) document.body.classList.add("azkar-xlarge-text");
    }
    return settings;
  }

  var CARDINALS = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي",
    "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
  function cardinalAr(deg) {
    if (!isFinite(deg)) return "";
    return CARDINALS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }
  // درجة قبلة ثابتة من المكان المحفوظ، بحساب qibla.js نفسه إن وُجد
  function fixedQibla() {
    try {
      if (typeof root.PrayerPlace !== "function" || !root.Qibla || !root.Qibla.bearing) return null;
      var p = root.PrayerPlace();
      if (!p || !isFinite(p.lat) || !isFinite(p.lon)) return null;
      var deg = root.Qibla.bearing(p.lat, p.lon);
      if (!isFinite(deg)) return null;
      return { deg: deg, cardinal: cardinalAr(deg),
               distanceKm: root.Qibla.distanceKm ? root.Qibla.distanceKm(p.lat, p.lon) : null };
    } catch (e) { return null; }
  }

  // ---------- الكاش ----------
  function cacheSummary() {
    if (!("caches" in root) || !root.caches) {
      return Promise.resolve({ supported: false, caches: [], totalEntries: 0 });
    }
    return root.caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return root.caches.open(name)
          .then(function (c) { return c.keys(); })
          .then(function (keys) { return { name: name, entries: keys.length }; })
          .catch(function () { return { name: name, entries: 0 }; });
      }));
    }).then(function (list) {
      var total = list.reduce(function (sum, c) { return sum + c.entries; }, 0);
      return { supported: true, caches: list, totalEntries: total };
    }).catch(function () { return { supported: false, caches: [], totalEntries: 0 }; });
  }

  // حفظ الأصول واحدة واحدة: غياب ملف اختياري لا يُفشل الباقي
  function warmAssetCache(assets) {
    var list = assets || ASSETS;
    if (!("caches" in root) || !root.caches) {
      return Promise.resolve({ supported: false, saved: 0, total: list.length, failed: list.slice() });
    }
    return root.caches.open(ASSET_CACHE).then(function (cache) {
      var saved = 0, failed = [];
      return list.reduce(function (chain, url) {
        return chain.then(function () {
          return cache.add(url).then(function () { saved++; })
            .catch(function () { failed.push(url); });
        });
      }, Promise.resolve()).then(function () {
        return { supported: true, saved: saved, total: list.length, failed: failed };
      });
    }).catch(function () {
      return { supported: false, saved: 0, total: list.length, failed: list.slice() };
    });
  }

  // ---------- تفعيل الأذان والإشعارات ----------
  function adhanEnabled() {
    try {
      var box = typeof document !== "undefined" && document.getElementById("adhanEnabled");
      if (box) return !!box.checked;
      var s = JSON.parse(root.localStorage.getItem("azkar_adhan") || "null");
      return !!(s && s.enabled);
    } catch (e) { return false; }
  }
  // يفعّل عبر خانة الأذان الموجودة نفسها (حدث change) حتى يبقى adhan.js هو المسؤول
  function enableAdhan() {
    try {
      var box = typeof document !== "undefined" && document.getElementById("adhanEnabled");
      if (box) {
        if (!box.checked) {
          box.checked = true;
          box.dispatchEvent(new Event("change", { bubbles: true }));
        }
        return true;
      }
      var s = {};
      try { s = JSON.parse(root.localStorage.getItem("azkar_adhan") || "{}") || {}; } catch (e) {}
      s.enabled = true;
      root.localStorage.setItem("azkar_adhan", JSON.stringify(s));
      return true;
    } catch (e) { return false; }
  }
  function activateAdhanAndNotifications() {
    // لمسة المستخدم هنا تفتح قفل الصوت في المتصفح (AudioContext إن وُجد)
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) { var ctx = new AC(); if (ctx.resume) ctx.resume(); }
    } catch (e) {}
    var perm = Promise.resolve(
      ("Notification" in root) ? root.Notification.permission : "unsupported");
    try {
      if ("Notification" in root && root.Notification.permission === "default") {
        perm = root.Notification.requestPermission();
      }
    } catch (e) {}
    var adhan = enableAdhan();
    return Promise.resolve(perm).catch(function () { return "denied"; })
      .then(function (permission) { return { adhan: adhan, permission: permission }; });
  }

  // ---------- الواجهة ----------
  var els = {};
  var built = false;
  function toast(msg) { if (root.AzkarApp && root.AzkarApp.toast) root.AzkarApp.toast(msg); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmtNum(n) {
    try { return Math.round(n).toLocaleString("ar-EG"); } catch (e) { return String(Math.round(n)); }
  }

  function renderQibla() {
    if (!els.qiblaDeg) return;
    var q = fixedQibla();
    els.qiblaDeg.textContent = q
      ? "القبلة من مكانك المحفوظ: اتجه " + fmtNum(q.deg) + "° من الشمال (نحو " + q.cardinal + ")" +
        (isFinite(q.distanceKm) ? " — المسافة إلى الكعبة نحو " + fmtNum(q.distanceKm) + " كم" : "")
      : STRINGS.qiblaUnknown;
  }
  function renderCache() {
    if (!els.cacheStatus) return;
    var online = (typeof navigator === "undefined" || navigator.onLine !== false);
    cacheSummary().then(function (sum) {
      var parts = [online ? STRINGS.online : STRINGS.offline];
      if (!sum.supported) parts.push(STRINGS.cacheUnsupported);
      else {
        parts.push("محفوظ على الجهاز: " + fmtNum(sum.totalEntries) + " عنصرًا في " +
          fmtNum(sum.caches.length) + " كاش" +
          (sum.caches.length ? " (" + sum.caches.map(function (c) {
            return c.name + ": " + fmtNum(c.entries);
          }).join("، ") + ")" : ""));
      }
      var done = function () { els.cacheStatus.textContent = parts.join(" · "); };
      try {
        if (navigator.storage && navigator.storage.estimate) {
          navigator.storage.estimate().then(function (est) {
            if (est && isFinite(est.usage)) {
              parts.push("مساحة مستخدمة تقريبًا: " + (est.usage / 1048576).toFixed(1) + " ميجابايت");
            }
            done();
          }).catch(done);
          return;
        }
      } catch (e) {}
      done();
    });
  }
  function renderActivate(result) {
    if (!els.activateStatus) return;
    var permText = !("Notification" in root) ? "المتصفح لا يدعم الإشعارات"
      : root.Notification.permission === "granted" ? "الإشعارات مسموحة ✓"
      : root.Notification.permission === "denied" ? "الإشعارات مرفوضة من إعدادات المتصفح"
      : "لم يُطلب إذن الإشعارات بعد";
    els.activateStatus.textContent =
      (adhanEnabled() ? STRINGS.activated + " — الأذان مفعّل" : STRINGS.notActivated) + " · " + permText +
      (result ? "" : "");
  }

  function build(container) {
    container.textContent = "";
    container.classList.add("a11y-box");
    container.appendChild(el("h2", null, STRINGS.title));

    // بطاقة الخصوصية
    var privacy = el("div", "a11y-privacy");
    privacy.appendChild(el("h3", null, STRINGS.privacyTitle));
    privacy.appendChild(el("p", null, STRINGS.privacy));
    container.appendChild(privacy);

    // الخط والتباين
    var fontLabel = el("label", null, STRINGS.fontSize);
    var fontSelect = el("select");
    [["normal", STRINGS.fontNormal], ["large", STRINGS.fontLarge], ["xlarge", STRINGS.fontXLarge]]
      .forEach(function (o) {
        var opt = el("option", null, o[1]); opt.value = o[0]; fontSelect.appendChild(opt);
      });
    fontSelect.value = settings.fontScale;
    fontSelect.addEventListener("change", function () {
      settings.fontScale = fontSelect.value;
      applySettings(settings); saveSettings(settings);
    });
    fontLabel.appendChild(fontSelect);
    container.appendChild(fontLabel);

    var contrastLabel = el("label", "a11y-row");
    var contrast = el("input");
    contrast.type = "checkbox"; contrast.checked = settings.highContrast; contrast.style.width = "auto";
    contrast.addEventListener("change", function () {
      settings.highContrast = contrast.checked;
      applySettings(settings); saveSettings(settings);
    });
    contrastLabel.appendChild(contrast);
    contrastLabel.appendChild(el("span", null, STRINGS.highContrast));
    container.appendChild(contrastLabel);

    // وضع كبار السن: مفتاح واحد يجمع أكبر خط وأوسع أزرار وأعلى تباين
    var seniorsLabel = el("label", "a11y-row");
    var seniors = el("input");
    seniors.type = "checkbox"; seniors.checked = settings.seniors; seniors.style.width = "auto";
    seniors.addEventListener("change", function () {
      settings.seniors = seniors.checked;
      if (seniors.checked) { settings.fontScale = "xlarge"; fontSelect.value = "xlarge"; }
      applySettings(settings); saveSettings(settings);
    });
    seniorsLabel.appendChild(seniors);
    seniorsLabel.appendChild(el("span", null, STRINGS.seniors));
    container.appendChild(seniorsLabel);

    // القبلة
    container.appendChild(el("h3", null, STRINGS.qiblaTitle));
    container.appendChild(el("p", "muted small", STRINGS.qiblaSteps));
    els.qiblaDeg = el("p", "a11y-qibla-deg center");
    els.qiblaDeg.setAttribute("role", "status");
    container.appendChild(els.qiblaDeg);
    var qRow = el("div", "row");
    var qRefresh = el("button", null, STRINGS.qiblaRefresh); qRefresh.type = "button";
    qRefresh.addEventListener("click", renderQibla);
    var qOpen = el("button", null, STRINGS.qiblaOpen); qOpen.type = "button";
    qOpen.addEventListener("click", function () {
      var btn = document.getElementById("qiblaBtn");
      if (btn) { btn.click(); btn.scrollIntoView({ behavior: "smooth", block: "center" }); }
      else renderQibla();
    });
    qRow.appendChild(qRefresh); qRow.appendChild(qOpen);
    container.appendChild(qRow);

    // الكاش والأوفلاين
    container.appendChild(el("h3", null, STRINGS.cacheTitle));
    els.cacheStatus = el("p", "muted small a11y-cache-status");
    els.cacheStatus.setAttribute("role", "status");
    container.appendChild(els.cacheStatus);
    var cRow = el("div", "row");
    var cSave = el("button", null, STRINGS.cacheSave); cSave.type = "button";
    cSave.addEventListener("click", function () {
      cSave.disabled = true;
      warmAssetCache().then(function (res) {
        cSave.disabled = false;
        toast(res.supported
          ? "حُفظ " + fmtNum(res.saved) + " من " + fmtNum(res.total) + " ملفًا على الجهاز"
          : STRINGS.cacheUnsupported);
        renderCache();
      });
    });
    var cRefresh = el("button", null, STRINGS.cacheRefresh); cRefresh.type = "button";
    cRefresh.addEventListener("click", renderCache);
    cRow.appendChild(cSave); cRow.appendChild(cRefresh);
    container.appendChild(cRow);
    container.appendChild(el("p", "muted small", STRINGS.cacheNote));

    // تفعيل الأذان والإشعارات
    container.appendChild(el("h3", null, STRINGS.activateTitle));
    container.appendChild(el("p", "muted small", STRINGS.activateNote));
    var aBtn = el("button", "a11y-activate", STRINGS.activate); aBtn.type = "button";
    aBtn.addEventListener("click", function () {
      activateAdhanAndNotifications().then(function (res) {
        renderActivate(res);
        toast(res.adhan ? STRINGS.activated : STRINGS.notActivated);
      });
    });
    var aRow = el("div", "row");
    aRow.appendChild(aBtn);
    container.appendChild(aRow);
    els.activateStatus = el("p", "muted small");
    els.activateStatus.setAttribute("role", "status");
    container.appendChild(els.activateStatus);

    renderQibla();
    renderCache();
    renderActivate();
  }

  // init(containerId?) — بلا حاوية: يبني بطاقته في #accessibilityBox أو قسم «المزيد»
  function init(containerId) {
    settings = loadSettings();
    applySettings(settings);
    var container = containerId ? document.getElementById(containerId)
      : document.getElementById("accessibilityBox");
    if (!container && !containerId) {
      var host = document.getElementById("view-more") || document.body;
      if (host) {
        container = el("div", "card");
        container.id = "accessibilityBox";
        host.appendChild(container);
      }
    }
    if (container && !built) { build(container); built = true; }
    else if (container) { renderQibla(); renderCache(); renderActivate(); }
    if (!init._listening) {
      init._listening = true;
      root.addEventListener("online", renderCache);
      root.addEventListener("offline", renderCache);
    }
  }

  var api = {
    init: init, STRINGS: STRINGS, ASSETS: ASSETS.slice(), ASSET_CACHE: ASSET_CACHE,
    getSettings: function () { return normalizeSettings(settings); },
    applySettings: applySettings,
    fixedQibla: fixedQibla, cacheSummary: cacheSummary, warmAssetCache: warmAssetCache,
    activateAdhanAndNotifications: activateAdhanAndNotifications, adhanEnabled: adhanEnabled,
    _normalizeSettings: normalizeSettings, _cardinalAr: cardinalAr
  };
  root.AzkarAccessibility = api;
  if (!root.Accessibility) root.Accessibility = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
