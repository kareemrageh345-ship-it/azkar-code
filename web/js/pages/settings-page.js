// صفحة الإعدادات
window.SettingsPage = (function () {
  "use strict";

  function init() {
    var host = document.getElementById("view-settings");
    if (!host) return;

    var editBtn = document.getElementById("settingsEditProfileBtn");
    if (editBtn) editBtn.addEventListener("click", function () {
      var chip = document.getElementById("profileChip");
      if (chip) chip.click();
    });

    var themes = document.getElementById("themePicker");
    var themesHost = document.getElementById("settingsThemesHost");
    if (themes && themesHost) themesHost.appendChild(themes);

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
        if (card.querySelector("#settingsEditProfileBtn")) return;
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
          label.textContent = cardTitle(card);
          var open = wrap.classList.toggle("open");
          head.setAttribute("aria-expanded", open ? "true" : "false");
        });
      });
  }

  return { init: init };
})();
