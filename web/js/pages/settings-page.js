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
    buildAccordion(host);
    var more = document.getElementById("view-more");
    var moreHost = document.getElementById("settingsMoreHost");
    if (more && moreHost) {
      Array.prototype.slice.call(more.children).forEach(function (card) {
        moreHost.appendChild(card);
      });
    }
    buildAccordion(host);
  }

  // أكورديون نظيف بطلب كريم: الخانات الرئيسية مرصوصة، وكل خانة جنبها
  // سهم صغير؛ الضغط يعرض تفاصيل الإعداد والضغط تاني يخفيها، فلا لوحة
  // طويلة مملة. العنوان من عنوان البطاقة نفسه أو خريطة معروفة للبطاقات
  // التي تُبنى كسولًا بعد أول فتح.
  var TITLES = {
    themePicker: "🎨 السمات", accessibilityBox: "♿ سهولة الوصول وكبار السن",
    offlineBox: "📥 التحميل دون اتصال", notificationCenterBox: "🔔 مركز الإشعارات",
    backupBox: "💾 النسخ الاحتياطي", powerSaverBox: "🔋 توفير الطاقة والبيانات",
    smartAlertsBox: "🔔 التنبيهات الذكية", hijriCalendarBox: "📅 التقويم الهجري",
    appSoundsCard: "🔊 أصوات التطبيق", langHost: "🌐 اللغة"
  };
  function cardTitle(card) {
    if (card.id && TITLES[card.id]) return TITLES[card.id];
    var h = card.querySelector("h2,h3");
    var text = h ? h.textContent.trim() : "";
    return text || "إعدادات";
  }
  function buildAccordion(host) {
    if (!host) return;
    Array.prototype.slice.call(host.querySelectorAll(":scope > .card, :scope > div > .card, :scope > #settingsThemesHost > .card, :scope > #settingsMoreHost > .card"))
      .forEach(function (card) {
        if (card.parentNode.classList.contains("settings-acc-body")) return;
        if (card.querySelector("#settingsEditProfileBtn")) return; // بطاقة الاسم تبقى ظاهرة
        var wrap = document.createElement("div");
        wrap.className = "settings-acc";
        var head = document.createElement("button");
        head.type = "button";
        head.className = "settings-acc-head";
        head.setAttribute("aria-expanded", "false");
        var label = document.createElement("span");
        label.textContent = cardTitle(card);
        var arrow = document.createElement("span");
        arrow.className = "settings-acc-arrow";
        arrow.textContent = "‹";
        arrow.setAttribute("aria-hidden", "true");
        head.appendChild(label); head.appendChild(arrow);
        var body = document.createElement("div");
        body.className = "settings-acc-body";
        card.parentNode.insertBefore(wrap, card);
        body.appendChild(card);
        wrap.appendChild(head); wrap.appendChild(body);
        head.addEventListener("click", function () {
          label.textContent = cardTitle(card); // عنوان محدث بعد البناء الكسول
          var open = wrap.classList.toggle("open");
          head.setAttribute("aria-expanded", open ? "true" : "false");
        });
      });
  }

  return { init: init };
})();
