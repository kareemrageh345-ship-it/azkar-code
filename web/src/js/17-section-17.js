
/* ===== إصلاحات تجربة اليوم الكامل =====
   ١) متتبع الصلوات وإمساكية رمضان وجدول الشهر: بيانات حقيقية فور الفتح،
      دون نت من المكان المحفوظ والحساب المحلي، ولا شاشة فارغة أبدًا.
   ٢) الإعدادات أكورديون: خانات رئيسية بسهم، ضغطة تعرض وضغطة تخفي.
   ٣) صوت الأسماء والأدعية من نفس مصادر التلاوة والتسجيلات الموثقة. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }

  /* ---------- ١) الشاشات الثلاث تظهر بياناتها فور فتحها ---------- */
  function ensurePanelVisible(id) {
    var panel = $(id);
    if (!panel) return null;
    panel.classList.remove("page-hidden");
    panel.hidden = false;
    return panel;
  }
  function loadTracker() {
    ensurePanelVisible("featTracker");
    if (window.AzkarFeatures && AzkarFeatures.renderTracker)
      AzkarFeatures.renderTracker();
  }
  function loadRamadan() {
    ensurePanelVisible("featRamadan");
    var box = $("imsakiyaBox");
    /* الإمساكية تُجلب/تُحسب فور الفتح بدل انتظار ضغطة زر،
       ودون نت تُحسب محليًا من المكان المحفوظ بنفس طريقة الحساب. */
    if (box && !box.children.length) {
      var btn = $("imsakiyaBtn");
      if (btn) btn.click();
    }
  }
  function loadMonthly() {
    ensurePanelVisible("featMonthly");
    var box = $("monthlyPrayerBox");
    if (!box) return;
    if (!box.querySelector(".monthly-table tbody tr")) {
      var btns = box.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) {
        if (/عرض الشهر/.test(btns[i].textContent || "")) { btns[i].click(); break; }
      }
    }
  }
  var prevHooks = window.PageHooks;
  window.PageHooks = {
    apply: function (screen, mode) {
      if (prevHooks && prevHooks.apply) prevHooks.apply(screen, mode);
      if (!screen) return;
      if (screen.key !== "settings") collapseAllAccordions(screen);
      if (screen.key === "feat:featTracker") loadTracker();
      else if (screen.key === "feat:featRamadan") loadRamadan();
      else if (screen.key === "feat:featMonthly") loadMonthly();
      if (screen.key === "feat:featTracker" || screen.key === "feat:featRamadan" ||
          screen.key === "feat:featMonthly") {
        /* تبدأ الصفحة من فوق دائمًا حتى لا تظهر فارغة أسفل موضع تمرير قديم */
        try { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }
        catch (e) { window.scrollTo(0, 0); }
      }
    }
  };
  /* تغيّر المكان: حدّث الإمساكية والشهر إن كانتا معروضتين */
  window.addEventListener("azkar:location-updated", function () {
    var ramadan = $("featRamadan");
    if (ramadan && !ramadan.classList.contains("page-hidden") &&
        ramadan.closest(".view") && ramadan.closest(".view").classList.contains("show"))
      loadRamadan();
  });

  /* ---------- ٢) أكورديون الإعدادات ---------- */
  var PANEL_FOR = {
    themes: "themePicker", power: "featPower", lang: "langHost",
    offline: "featOffline", smart: "featSmart", sounds: "appSoundsPanel"
  };
  var accItems = []; /* {row, body, panel, homeParent, homeNext, key} */
  function recordHome(panel) {
    return { parent: panel.parentNode, next: panel.nextSibling };
  }
  function restorePanel(item) {
    if (!item.panel) return;
    /* مخفية في مكانها الأصلي حتى لا تظهر مكدسة تحت الإعدادات؛
       وعزل الصفحة عند التنقل إليها مباشرة يظهرها من جديد */
    item.panel.classList.add("page-hidden");
    if (item.homeParent) {
      if (item.homeNext && item.homeNext.parentNode === item.homeParent)
        item.homeParent.insertBefore(item.panel, item.homeNext);
      else item.homeParent.appendChild(item.panel);
    }
  }
  function closeItem(item) {
    if (!item.open) return;
    item.open = false;
    item.row.setAttribute("aria-expanded", "false");
    item.body.hidden = true;
    if (item.subItems) item.subItems.forEach(closeItem);
    restorePanel(item);
  }
  function openItem(item) {
    if (!item.isSub) accItems.forEach(function (other) {
      if (other !== item && !other.isSub) closeItem(other);
    });
    if (item.isSub && item.siblings)
      item.siblings.forEach(function (s) { if (s !== item) closeItem(s); });
    item.open = true;
    item.row.setAttribute("aria-expanded", "true");
    if (item.panel) { item.panel.classList.remove("page-hidden"); item.panel.hidden = false; item.body.appendChild(item.panel); }
    item.body.hidden = false;
    if (item.onOpen) item.onOpen();
  }
  function collapseAllAccordions(screen) {
    var any = false;
    accItems.forEach(function (item) { if (item.open) { closeItem(item); any = true; } });
    if (!any || !screen) return;
    /* بعد إعادة اللوحات لأماكنها نعيد عزل لوحات الصفحة الحالية صح */
    var container = $("view-" + screen.view);
    if (!container) return;
    Array.prototype.forEach.call(container.children, function (child) {
      var show;
      if (screen.panels) show = screen.panels.indexOf(child.id) !== -1;
      else if (screen.exclude) show = screen.exclude.indexOf(child.id) === -1;
      else show = true;
      child.classList.toggle("page-hidden", !show);
    });
  }
  function makeAccItem(row, panel, key, isSub) {
    var body = document.createElement("div");
    body.className = "acc-body";
    body.hidden = true;
    row.parentNode.insertBefore(body, row.nextSibling);
    row.setAttribute("aria-expanded", "false");
    var item = {
      row: row, body: body, panel: panel || null, key: key,
      isSub: !!isSub, open: false,
      homeParent: panel ? panel.parentNode : null,
      homeNext: panel ? panel.nextSibling : null
    };
    row.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (item.open) closeItem(item); else openItem(item);
    }, true);
    accItems.push(item);
    return item;
  }
  function panelTitle(panel) {
    if (panel.id === "backupPanel") return "💾 النسخ الاحتياطي";
    var h = panel.querySelector("h2,h3");
    var t = h ? h.textContent.replace(/\s+/g, " ").trim() : "";
    return t || panel.id || "قسم";
  }
  function buildSettingsAccordion() {
    var menu = $("settingsMenu");
    if (!menu) return;
    var rows = menu.querySelectorAll("[data-settings-go]");
    var moreItem = null;
    rows.forEach(function (row) {
      var key = row.getAttribute("data-settings-go");
      if (key === "more") { moreItem = makeAccItem(row, null, key); return; }
      if (key === "profile") {
        var item = makeAccItem(row, null, key);
        var box = document.createElement("div");
        box.className = "acc-profile-box";
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "btn primary";
        btn.textContent = "تعديل الاسم والصورة";
        btn.addEventListener("click", function () {
          if (window.AzkarProfile && AzkarProfile.openGate)
            AzkarProfile.openGate(true);
        });
        box.appendChild(btn);
        item.body.appendChild(box);
        return;
      }
      var panel = $(PANEL_FOR[key]);
      if (panel) makeAccItem(row, panel, key);
    });
    /* «المزيد»: بقية لوحات الإعدادات كل واحدة خانة بسهم، لا قائمة طويلة مفتوحة */
    if (moreItem) {
      var settingsView = $("view-settings");
      var used = {};
      Object.keys(PANEL_FOR).forEach(function (k) { used[PANEL_FOR[k]] = true; });
      var rest = Array.prototype.filter.call(settingsView.children, function (child) {
        return child.id !== "settingsMenu" && !used[child.id];
      });
      var subWrap = document.createElement("div");
      subWrap.className = "acc-sub-rows";
      moreItem.body.appendChild(subWrap);
      moreItem.subItems = [];
      rest.forEach(function (panel) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "settings-row";
        var text = document.createElement("span");
        text.className = "sr-text";
        var b = document.createElement("b");
        b.textContent = panelTitle(panel);
        text.appendChild(b);
        var arrow = document.createElement("span");
        arrow.className = "sr-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "‹";
        row.appendChild(text); row.appendChild(arrow);
        subWrap.appendChild(row);
        var sub = makeAccItem(row, panel, panel.id || "more-panel", true);
        sub.siblings = moreItem.subItems;
        moreItem.subItems.push(sub);
      });
    }
  }
  buildSettingsAccordion();

  /* ---------- ٣) صوت الأسماء: آية ورد فيها الاسم بتلاوة القارئ المختار ---------- */
  var NAME_AYAH = {
    "الرحمن": [1, 1], "الرحيم": [1, 1], "الملك": [59, 23], "القدوس": [59, 23],
    "السلام": [59, 23], "المؤمن": [59, 23], "المهيمن": [59, 23], "العزيز": [59, 23],
    "الجبار": [59, 23], "المتكبر": [59, 23], "الخالق": [59, 24], "البارئ": [59, 24],
    "المصور": [59, 24], "الغفار": [71, 10], "القهار": [12, 39], "الوهاب": [3, 8],
    "الرزاق": [51, 58], "الفتاح": [34, 26], "العليم": [2, 32], "القابض": [2, 245],
    "الباسط": [2, 245], "المعز": [3, 26], "المذل": [3, 26], "السميع": [42, 11],
    "البصير": [42, 11], "الحكم": [6, 114], "اللطيف": [67, 14], "الخبير": [67, 14],
    "الحليم": [2, 225], "العظيم": [2, 255], "الغفور": [2, 173], "الشكور": [35, 30],
    "العلي": [31, 30], "الكبير": [31, 30], "الحفيظ": [11, 57], "المقيت": [4, 85],
    "الحسيب": [4, 6], "الكريم": [82, 6], "الرقيب": [33, 52], "المجيب": [11, 61],
    "الواسع": [2, 115], "الحكيم": [2, 32], "الودود": [85, 14], "المجيد": [85, 15],
    "الشهيد": [85, 9], "الحق": [22, 6], "الوكيل": [3, 173], "القوي": [42, 19],
    "المتين": [51, 58], "الولي": [42, 28], "الحميد": [42, 28], "المحصي": [19, 94],
    "المبدئ": [85, 13], "المعيد": [85, 13], "المحيي": [57, 2], "المميت": [57, 2],
    "الحي": [2, 255], "القيوم": [2, 255], "الواحد": [12, 39], "الأحد": [112, 1],
    "الصمد": [112, 2], "القادر": [6, 65], "المقتدر": [54, 42], "الأول": [57, 3],
    "الآخر": [57, 3], "الظاهر": [57, 3], "الباطن": [57, 3], "الوالي": [13, 11],
    "المتعالي": [13, 9], "البر": [52, 28], "التواب": [110, 3], "العفو": [22, 60],
    "الرؤوف": [2, 143], "مالك الملك": [3, 26], "ذو الجلال والإكرام": [55, 27],
    "الجامع": [3, 9], "الغني": [35, 15], "النور": [24, 35], "الهادي": [22, 54],
    "البديع": [2, 117], "الوارث": [15, 23]
  };
  var nameBtn = $("nameListenBtn");
  if (nameBtn) nameBtn.addEventListener("click", function () {
    var title = ($("nameTitle") || {}).textContent || "";
    var status = $("nameAudioStatus");
    var ref = NAME_AYAH[title.trim()];
    if (!ref || typeof AzkarAudio === "undefined") {
      if (status) status.textContent =
        "لا يوجد تسجيل لهذا الاسم بعد.";
      if (window.AzkarApp && AzkarApp.toast)
        AzkarApp.toast("لا يوجد تسجيل لهذا الاسم بعد");
      return;
    }
    if (status) status.textContent =
      "تلاوة آية ورد فيها اسم «" + title.trim() + "» بصوت الشيخ " +
      AzkarAudio.reciter().name + "…";
    nameBtn.dataset.playKey = "name:" + title.trim();
    AzkarAudio.playQueue([AzkarAudio.ayahUrl(ref[0], ref[1])],
      "name:" + title.trim());
  });

  /* ---------- صوت الأدعية المصنفة: نفس تسجيلات الأذكار الموثقة ---------- */
  function normAr(t) {
    return String(t || "").replace(/[ً-ٰٟـۖ-ۭ]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim();
  }
  function findDuaAudio(text) {
    var needle = normAr(text).slice(0, 60);
    var found = null;
    (window.CATS || []).forEach(function (cat) {
      if (found) return;
      cat.items.forEach(function (item) {
        if (found || !item.audio) return;
        var hay = normAr(item.text);
        if (hay.indexOf(needle) !== -1 || needle.indexOf(hay.slice(0, 60)) !== -1)
          found = item;
      });
    });
    return found;
  }
  var DUA_QURAN = { 0: [[21, 87]], 3: [[2, 201]], 6: [[43, 13], [43, 14]],
                    8: [[14, 40]], 13: [[3, 8]] };
  function addDuaListenButtons() {
    var box = $("duasBox");
    if (!box || box.dataset.listenReady) return;
    var cards = box.querySelectorAll(".story-card");
    if (!cards.length) return;
    box.dataset.listenReady = "1";
    cards.forEach(function (card, i) {
      var textEl = card.querySelector(".hadith-text");
      var row = card.querySelector(".btn-row");
      if (!textEl || !row) return;
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "btn dua-play-btn";
      btn.dataset.playKey = "dua:" + i;
      btn.dataset.ppBase = "استمع للدعاء";
      btn.textContent = "🔊 استمع للدعاء";
      btn.addEventListener("click", function () {
        if (typeof AzkarAudio === "undefined") return;
        if (DUA_QURAN[i]) {
          AzkarAudio.playQueue(
            DUA_QURAN[i].map(function (sa) { return AzkarAudio.ayahUrl(sa[0], sa[1]); }),
            "dua:" + i);
          return;
        }
        var item = findDuaAudio(textEl.textContent);
        if (item && AzkarAudio.playItem(item, "dua:" + i)) return;
        if (window.AzkarApp && AzkarApp.toast)
          AzkarApp.toast("لا يوجد تسجيل لهذا الدعاء بعد");
      });
      row.insertBefore(btn, row.firstChild);
      row.classList.remove("single");
    });
  }
  addDuaListenButtons();
  /* إن رُسمت الأدعية بعدنا لأي سبب، أضف الأزرار عند أول فتح لقسمها */
  document.addEventListener("click", function () {
    setTimeout(addDuaListenButtons, 60);
  }, true);

  /* دون نت عند أول فتح: تنبيه صغير ثانيتين فقط، لا شريط ثابت */
  if (!navigator.onLine) {
    setTimeout(function () {
      if (window.AzkarApp && AzkarApp.toast)
        AzkarApp.toast("غير متصل بالإنترنت — الأساسيات تعمل دون اتصال");
    }, 3400);
  }
})();
