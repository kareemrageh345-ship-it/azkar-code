// ذاكرة النسخة دون اتصال
const CACHE = "azkar-shell-v70";
const FILES = ["./css/01-root-color-scheme.css", "./css/02-html-splash-open.css", "./css/05-toast-left-50.css", "./css/06-rp-task-display.css", "./css/07-home-place-min.css", "./css/08-root-shadow-0.css", "./css/09-wrap-max-width.css", "./css/10-html-body-overflow.css", "./css/11-bottom-nav-grid.css", "./css/12-lux-hero-min.css", "./css/13-all-sections-margin.css", "./css/14-root-bottom-nav.css", "./css/15-bottom-nav-page.css", "./css/16-sr-text-small.css", "./css/17-bottom-nav-page.css", "./css/18-body-scene-filter.css", "./css/19-lux-count-block.css", "./css/20-pp-lead-color.css", "./css/21-body-position-relative.css", "./fonts/Amiri-Bold.ttf", "./fonts/Amiri-Regular.ttf", "./fonts/AmiriQuran.ttf", "./fonts/IBMPlexSansArabic-Bold.ttf", "./fonts/IBMPlexSansArabic-Medium.ttf", "./fonts/IBMPlexSansArabic-Regular.ttf", "./fonts/IBMPlexSansArabic-SemiBold.ttf", "./icons/icon-1024.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon.svg", "./icons/logo-small.svg", "./images/img-0be2bf80b1.webp", "./images/img-1d7c8be9bd.webp", "./images/img-27f59067cc.webp", "./images/img-45743f257b.webp", "./images/img-e7c20b0855.webp", "./images/img-ff551f73e1.webp", "./index.html", "./js/01-function-use-strict.js", "./js/02-function-try-var.js", "./js/03-window-azkaridle-function.js", "./js/04-function-function-parse.js", "./js/05-function-use-strict.js", "./js/06-حفظ-موضع-التمرير.js", "./js/07-قسم-الأحاديث-النبوية.js", "./js/08-بيانات-المسبحة-أذكار.js", "./js/09-window-azkarfeatures-function.js", "./js/10-الثيمات-ملف-مستقل.js", "./js/11-لغات-الواجهة-ملف.js", "./js/12-محوّل-التاريخ-الهجري.js", "./js/13-function-use-strict.js", "./js/14-function-use-strict.js", "./js/15-إضافات-رفيق-المؤمن.js", "./js/16-window-rafiqdiscover-function.js", "./js/17-function-use-strict.js", "./js/18-var-reciterlibrary-function.js", "./js/19-function-use-strict.js", "./js/20-function-use-strict.js", "./js/21-function-var-home.js", "./js/22-window-phonepowers-function.js", "./js/native-bridge.js", "./manifest.json", "./sw.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
