// رفيق المؤمن — عامل خدمة الويب فقط (إصدار 2.3.1)
// يحفظ هيكل البرنامج والنصوص المدمجة بعد أول زيارة ليعمل دون اتصال.
// داخل APK لا يُسجَّل أصلًا؛ الأصول مدمجة في التطبيق نفسه.
"use strict";

var CACHE = "azkar-shell-v231";
var FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon.svg",
  "./fonts/Amiri-Bold.ttf",
  "./fonts/Amiri-Regular.ttf",
  "./fonts/AmiriQuran.ttf",
  "./fonts/IBMPlexSansArabic-Bold.ttf",
  "./fonts/IBMPlexSansArabic-Medium.ttf",
  "./fonts/IBMPlexSansArabic-Regular.ttf",
  "./fonts/IBMPlexSansArabic-SemiBold.ttf",
  "./data/quran-uthmani.json",
  "./data/tafsir-muyassar.json",
  "./data/quran-en-sahih.json",
  "./data/ara-bukhari.min.json",
  "./data/ara-muslim.min.json",
  "./data/ara-abudawud.min.json",
  "./data/ara-tirmidhi.min.json",
  "./data/ara-nasai.min.json",
  "./data/ara-ibnmajah.min.json",
  "./data/ara-malik.min.json",
  "./data/ara-riyad.json",
  "./data/ara-nawawi.min.json",
  "./data/ara-qudsi.min.json"
];

self.addEventListener("install", function (e) {
  // كل ملف لوحده: غياب ملف واحد لا يُسقط حفظ الباقي كله
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.allSettled(FILES.map(function (url) {
        return cache.add(url);
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  // نمسح كاشات الهيكل القديمة فقط؛ كاشات النصوص المحمّلة تبقى كما هي
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys
        .filter(function (k) { return k.indexOf("azkar-shell-") === 0 && k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // الخارجي يمر كما هو

  if (req.mode === "navigate") {
    // التنقل: الشبكة أولًا لتصل النسخة الجديدة، ودون اتصال النسخة المحفوظة
    e.respondWith(
      fetch(req).catch(function () {
        return caches.match("./index.html").then(function (hit) {
          return hit || caches.match("./");
        });
      })
    );
    return;
  }

  // بقية ملفاتنا: المحفوظ أولًا، ثم الشبكة مع حفظ نسخة للمرة القادمة
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) {
            return cache.put(req, copy);
          }).catch(function () {});
        }
        return res;
      });
    })
  );
});
