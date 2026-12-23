// عامل الخدمة (Service Worker)
"use strict";

var VERSION = "v34";
var SHELL_CACHE = "azkar-shell-" + VERSION;

var ASSETS = [
  "js/worship/rafiq-plus.js",
  "css/features/friday-hasanat-adhan.css",
  "./", "index.html", "manifest.json",
  "icons/icon.svg", "icons/logo-small.svg", "icons/icon-192.png",
  "css/base/styles.css", "css/themes/themes.css",
  "css/features/names-zakat-duas.css", "css/features/ramadan-prayer-calendar.css",
  "css/features/quran-search-mosques-stories.css", "css/features/alerts-share-accessibility.css",
  "css/features/wird-fasting-tools.css", "css/features/prayer-settings-search.css",
  "css/features/profile-header.css", "css/features/bottom-nav-pages.css",
  "css/pages/splash-page.css", "css/pages/home-layout.css","fonts/AmiriQuran.ttf",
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
  "js/ui/translations.js", "js/ui/translations-extra.js",
  "js/ui/translations-tools.js", "js/ui/translations-settings.js",
  "js/ui/i18n.js", "js/profile/profile-boot.js", "js/profile/profile.js",
  "js/pages/stats-log.js", "js/pages/home-page.js", "js/pages/prayer-page.js",
  "js/pages/you-page.js", "js/pages/settings-page.js", "js/pages/bottom-nav.js",
  "js/pages/pages-init.js", "js/pages/splash-page.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {

      return Promise.all(ASSETS.map(function (url) {
        return cache.add(url).catch(function () {  });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {

        if (name.indexOf("azkar-shell-") === 0 && name !== SHELL_CACHE) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin !== self.location.origin) return;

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
