// تهيئة صفحات لوحة التحكم بعد جاهزية الصفحة
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  if (window.PrayerPage) window.PrayerPage.init();
  if (window.SettingsPage) window.SettingsPage.init();
  if (window.ActivityLog) window.ActivityLog.init();
  if (window.HomePage) window.HomePage.init();
  if (window.YouPage) window.YouPage.init();
  if (window.BottomNav) window.BottomNav.init();
});
