// عامل الخدمة (Service Worker): يحفظ هيكل البرنامج وكل ملفاته على الجهاز
// بعد أول زيارة بالإنترنت، فيفتح البرنامج بعدها دون اتصال وتعمل أساسياته كلها.
// تشبيه بسيط: «نسخة من البرنامج في جيبك» تُحدَّث وحدها عند توفر نسخة جديدة.
// الصوت لا يُخزَّن هنا أبدًا بطلب كريم: يبقى بثًا من مصدره عند وجود اتصال،
// حتى لا تكبر مساحة البرنامج. وطلبات الشبكة الخارجية (مواقيت/نصوص/مساجد)
// لا نعترضها: لكل قسم كاشه الخاص ورسائله الصادقة دون اتصال.
// حدّ صادق: أول فتح في العمر يحتاج اتصالًا لتحميل البرنامج أصلًا، وبعض
// بيئات العرض المدمجة قد تمنع Service Worker، فعندها يعتمد البرنامج على
// كاش المتصفح العادي والتخزين المحلي كما كان.
"use strict";

var VERSION = "v33";
var SHELL_CACHE = "azkar-shell-" + VERSION;
// كل ملفات البرنامج: الصفحة والتنسيقات والسكربتات (البيانات المدمجة داخلها)
var ASSETS = [
  "js/worship/rafiq-plus.js",
  "css/features/features-plus.css",
  "./", "index.html", "manifest.json",
  "icons/icon.svg", "icons/logo-small.svg", "icons/icon-192.png",
  "css/base/styles.css", "css/themes/themes.css",
  "css/features/features-a.css", "css/features/features-b.css",
  "css/features/features-c.css", "css/features/features-d.css",
  "css/features/features-e.css", "css/features/features-f.css",
  "css/features/features-g.css", "css/features/features-h.css",
  "css/pages/splash-page.css", "css/pages/space-match.css","fonts/AmiriQuran.ttf",
  "js/security/input-guard.js",
  "js/azkar/azkar-data.js", "js/azkar/extra-azkar-data.js",
  "js/quran/surahs-data.js", "js/core/audio.js",
  "js/audio/app-sounds.js", "js/offline/prayer-calc.js", "js/prayer/prayer-times.js",
  "js/alerts/reminders.js", "js/quran/quran-reader.js",
  "js/prayer/adhan.js", "js/prayer/qibla.js",
  "js/calendar/hijri-settings.js", "js/calendar/hijri-date.js",
  "js/quran/hifz.js", "js/quran/tafsir.js", "js/quran/khatmah.js",
  "js/azkar/kids.js", "js/share/share-zikr.js",
  "js/azkar/tasbih-data.js", "js/azkar/tasbih.js",
  "js/hadith/hadith.js", "js/tools/names99.js", "js/tools/zakat.js",
  "js/azkar/topic-duas.js", "js/prayer/ramadan.js",
  "js/prayer/prayer-tracker.js", "js/calendar/hijri-calendar.js",
  "js/quran/quran-search.js", "js/tools/mosques.js",
  "js/library/stories.js", "js/alerts/smart-alerts.js",
  "js/share/share-card.js", "js/ui/accessibility.js",
  "js/ui/scroll-memory.js", "js/calendar/date-converter.js",
  "js/worship/daily-wird.js", "js/worship/fasting-tracker.js",
  "js/prayer/monthly-prayer.js", "js/tools/backup.js", "js/tools/factory-reset.js",
  "js/ui/power-saver.js", "js/ui/quick-search.js",
  "js/ui/unified-search.js", "js/alerts/notification-center.js",
  "js/worship/qada-tracker.js", "js/tools/zakat-fitr.js",
  "js/quran/juz-nav.js", "js/quran/playback-controls.js",
  "js/quran/reading-modes.js", "js/offline/offline.js",
  "js/ui/router.js", "js/core/app.js", "js/ui/themes.js",
  "js/ui/i18n-translations.js", "js/ui/i18n-new-phrases.js",
  "js/ui/i18n-plus-phrases.js", "js/ui/i18n-sync-phrases.js",
  "js/ui/i18n.js", "js/profile/profile-boot.js", "js/profile/profile.js",
  "js/pages/stats-log.js", "js/pages/home-page.js", "js/pages/prayer-page.js",
  "js/pages/you-page.js", "js/pages/settings-page.js", "js/pages/bottom-nav.js",
  "js/pages/pages-init.js", "js/pages/splash-page.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      // ملفًا ملفًا: غياب ملف اختياري لا يُسقط حفظ الباقي
      return Promise.all(ASSETS.map(function (url) {
        return cache.add(url).catch(function () { /* يُجلب عند أول طلب له */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        // نحذف هياكل النسخ القديمة فقط؛ كاش الأحاديث والنصوص المحمّلة يبقى
        if (name.indexOf("azkar-shell-") === 0 && name !== SHELL_CACHE) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// الصفحة تطلب تفعيل النسخة الجديدة فورًا عند اكتشافها
self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  // الخارجي كله (صوت وخدمات) يمر كما هو: لا تخزين صوت ولا اعتراض خدمات
  if (url.origin !== self.location.origin) return;

  // فتح الصفحة: الشبكة أولًا لتصل النسخة الجديدة، والكاش عند غياب الاتصال
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(SHELL_CACHE).then(function (c) { c.put("index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("index.html").then(function (hit) {
          return hit || caches.match("./");
        });
      })
    );
    return;
  }

  // ملفات البرنامج: الكاش فورًا (فتح سريع ودون اتصال) مع تحديث خلفي عند وجود نت
  event.respondWith(
    caches.match(req).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
