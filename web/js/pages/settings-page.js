// صفحة الإعدادات: داخل «أنت»، وتجمع ما كان متناثرًا في الرئيسية والمزيد:
// السمات، تغيير الاسم والصورة، اللغة، توفير الطاقة والبيانات،
// وقسم «المزيد» كله ببطاقاته كما هي منقولة لا منسوخة، فلا تضيع أي ميزة.
window.SettingsPage = (function () {
  "use strict";

  function init() {
    var host = document.getElementById("view-settings");
    if (!host) return;

    // زر تغيير الاسم والصورة في أول الإعدادات، يفتح صفحة التعديل نفسها.
    var editBtn = document.getElementById("settingsEditProfileBtn");
    if (editBtn) editBtn.addEventListener("click", function () {
      var chip = document.getElementById("profileChip");
      if (chip) chip.click();
    });

    // السمات تنتقل من الرئيسية إلى هنا، والرئيسية تبقى كما هي في باقي محتواها.
    var themes = document.getElementById("themePicker");
    var themesHost = document.getElementById("settingsThemesHost");
    if (themes && themesHost) themesHost.appendChild(themes);

    // بطاقات «المزيد» المتبقية كلها تنتقل بترتيبها، بعد أن ذهبت بطاقات
    // الصلاة والأذان والقبلة إلى صفحة الصلاة.
    var more = document.getElementById("view-more");
    var moreHost = document.getElementById("settingsMoreHost");
    if (more && moreHost) {
      Array.prototype.slice.call(more.children).forEach(function (card) {
        moreHost.appendChild(card);
      });
    }
  }

  return { init: init };
})();
