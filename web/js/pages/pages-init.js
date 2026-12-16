// تهيئة صفحات لوحة التحكم بعد جاهزية الصفحة: كل صفحة بملفها المستقل،
// وهذا الملف الصغير يجمع ترتيب بدئها فقط حتى تبقى الملفات مقروءة.
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  // نقل البطاقات أولًا حتى تجدها كل صفحة في مكانها الجديد.
  if (window.PrayerPage) window.PrayerPage.init();
  if (window.SettingsPage) window.SettingsPage.init();
  if (window.ActivityLog) window.ActivityLog.init();
  if (window.HomePage) window.HomePage.init();
  if (window.YouPage) window.YouPage.init();
  if (window.BottomNav) window.BottomNav.init();
});
