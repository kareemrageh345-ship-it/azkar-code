
/* ===== pages/bottom-nav.js + prayer-page.js + you-page.js +
   settings-page.js + app-search.js (مجموعة هنا لأن النسخة المنشورة ملف واحد،
   وكل صفحة قسم مستقل بعنوانه حتى تبقى مقروءة ملفًا ملفًا) =====
   لوحة تحكم سفلية ثابتة: الرئيسية كما هي، الصلاة، أنت بصورة المستخدم.
   اللمعة glossy تنزلق للزر المفتوح. صفحة الصلاة تجمع كل ما يخص الصلاة،
   وصفحة أنت فيها صورتك واسمك والإعدادات وأدوات عبادتك تحتها،
   والإعدادات صفحة مستقلة منقول إليها السمات والاسم والصورة وتوفير
   الطاقة والبيانات واللغة وقسم المزيد كله، وبحث فوري بكلمة جزئية. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function parse(key, fallback) {
    try {
      var v = JSON.parse(window.localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  /* ---------- نقل اللوحات الحالية لصفحاتها الجديدة بنفس بياناتها ---------- */
  function movePanel(id, viewId) {
    var node = $(id), view = $(viewId);
    if (node && view && node.parentNode !== view) view.appendChild(node);
  }
  ["adhanPanel", "qiblaPanel", "featTracker", "featMonthly",
   "featRamadan", "featQada", "featMosque"].forEach(function (id) {
    movePanel(id, "view-prayer");
  });
  /* المدينة والموقع وضبط التوقيت في الإعدادات، لا تحت «كل ما يخص الصلاة» */
  movePanel("prayerPanel", "view-settings");
  movePanel("themePicker", "view-settings");
  movePanel("featPower", "view-settings");
  movePanel("langHost", "view-settings");
  /* بقية لوحات «المزيد» كلها تنتقل للإعدادات كما هي */
  var moreView = $("view-more"), settingsView = $("view-settings");
  if (moreView && settingsView) {
    Array.prototype.slice.call(moreView.children).forEach(function (child) {
      settingsView.appendChild(child);
    });
  }
  if (window.Nav && Nav.refresh) Nav.refresh();

  /* ---------- صورة المستخدم واسمه: تحت في «أنت» وفوق في صفحته ---------- */
  function profile() {
    var p = parse("azkar_profile_v1", null);
    return p && typeof p === "object" && String(p.firstName || "").trim() ? p : null;
  }
  var avatarSig = new WeakMap();
  function avatarInto(el, p) {
    if (!el) return;
    var photo = p && typeof p.photo === "string" && /^data:image\//.test(p.photo)
      ? p.photo : "";
    var sig = photo
      ? "img:" + photo.length + ":" + photo.slice(0, 48) + photo.slice(-48)
      : p && String(p.firstName || "").trim()
        ? "initial:" + String(p.firstName).trim().charAt(0) : "icon";
    if (avatarSig.get(el) === sig) return;
    avatarSig.set(el, sig);
    el.textContent = "";
    if (photo) {
      var img = document.createElement("img");
      img.alt = ""; img.decoding = "async"; img.src = photo;
      el.appendChild(img);
    } else if (sig.indexOf("initial:") === 0) {
      el.textContent = sig.slice(8);
    } else {
      el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
    }
  }
  var profileBitsSig = "", profileRawCache = null, profileRawVer = -1;
  function renderProfileBits() {
    /* الصورة قد تكون كبيرة: لا نقرأ الملف كله من التخزين مع كل تنقل،
       بل عند تغيّر نسخته فقط (حفظ/حذف/تخزين من تبويب آخر). */
    var ver = window.__profileVersion || 0;
    if (profileRawCache === null || ver !== profileRawVer) {
      profileRawVer = ver;
      try { profileRawCache = window.localStorage.getItem("azkar_profile_v1") || ""; }
      catch (e) { profileRawCache = ""; }
    }
    var raw = profileRawCache;
    var place = "";
    try {
      var info = window.PrayerInfo && PrayerInfo();
      place = (info && info.label) || "";
    } catch (e) {}
    var sig = raw.length + ":" + raw.slice(0, 64) + raw.slice(-64) + "|" + place;
    if (sig === profileBitsSig) return;
    profileBitsSig = sig;
    var p = profile();
    avatarInto($("bottomYouAvatar"), p);
    avatarInto($("youAvatar"), p);
    var name = $("youName"), sub = $("youSub");
    var nameText = p
      ? (String(p.firstName).trim() + " " + String(p.lastName || "").trim()).trim()
      : "أنت";
    if (name && name.textContent !== nameText) name.textContent = nameText;
    if (sub) {
      var placeText = place || (p && p.place) || "";
      var subText = placeText ? "📍 " + placeText
        : "";
      if (sub.textContent !== subText) sub.textContent = subText;
    }
  }

  /* ---------- صفحة الصلاة: مرآة المؤقت والمواقيت من الرئيسية ---------- */
  function syncPrayerMirror() {
    var view = $("view-prayer");
    if (!view || !view.classList.contains("show")) return;
    function copy(from, to) {
      var a = $(from), b = $(to);
      if (a && b && b.textContent !== a.textContent) b.textContent = a.textContent;
    }
    copy("homePlace", "prayerPlaceMirror");
    copy("homeHijri", "prayerHijriMirror");
    copy("homeNextName", "prayerNextNameMirror");
    copy("homeNextTime", "prayerNextTimeMirror");
    copy("homeCountdown", "prayerCountdownMirror");
    copy("prayerPlaceDetails", "prayerDetailsMirror");
    var src = $("homePrayers"), dst = $("prayerTimesMirror");
    if (src && dst) {
      /* نسخة بلا أي id حتى لا تتكرر المعرفات في الصفحة أبدًا */
      var clone = src.cloneNode(true);
      if (clone.removeAttribute) clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach(function (el) {
        el.removeAttribute("id");
      });
      var html = clone.innerHTML;
      if (html !== syncPrayerMirror._html) {
        syncPrayerMirror._html = html;
        dst.innerHTML = html;
        dst.querySelectorAll("[id]").forEach(function (el) {
          el.removeAttribute("id");
        });
      }
    }
  }
  var mirrorTimer = null;
  function setMirrorTimer(on) {
    if (on && !mirrorTimer) mirrorTimer = setInterval(syncPrayerMirror, 1000);
    if (!on && mirrorTimer) { clearInterval(mirrorTimer); mirrorTimer = null; }
  }

  var prayerGo = {
    after: function () { openCategory("prayer"); },
    tracker: function () { openFeature("featTracker"); },
    adhan: function () { Nav.push(baseScreen("adhan")); },
    qibla: function () { openQibla(); },
    monthly: function () { openFeature("featMonthly"); },
    ramadan: function () { openFeature("featRamadan"); },
    qada: function () { openFeature("featQada"); },
    mosque: function () { openFeature("featMosque"); }
  };
  document.querySelectorAll("[data-prayer-go]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var go = prayerGo[btn.getAttribute("data-prayer-go")];
      if (go) go();
    });
  });

  /* ---------- الإعدادات داخل أنت ---------- */
  var settingsGo = {
    themes: function () { openThemes(); },
    location: function () { Nav.push(baseScreen("set:location")); },
    profile: function () {
      if (window.AzkarProfile && AzkarProfile.openGate)
        AzkarProfile.openGate(!!profile());
    },
    power: function () { Nav.push(baseScreen("set:power")); },
    sounds: function () { Nav.push(baseScreen("set:sounds")); },
    font: function () { Nav.push(baseScreen("set:font")); },
    lang: function () { Nav.push(baseScreen("set:lang")); },
    offline: function () { openFeature("featOffline"); },
    smart: function () { openFeature("featSmart"); },
    features: function () { showView("features"); },
    more: function () { Nav.push(baseScreen("set:more")); }
  };
  document.querySelectorAll("[data-settings-go]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var go = settingsGo[btn.getAttribute("data-settings-go")];
      if (go) go();
    });
  });
  var youSettingsBtn = $("youSettingsBtn");
  if (youSettingsBtn) youSettingsBtn.addEventListener("click", function () {
    Nav.push(baseScreen("settings"));
  });

  /* ---------- بحث فوري في كل التطبيق بكلمة جزئية ---------- */
  function norm(t) {
    return String(t || "")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[ً-ٰٟـۖ-ۭ]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "")
      .replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/اسقار/g, "اذكار").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function deAl(t) {
    return norm(t).split(" ").map(function (w) {
      return w.indexOf("ال") === 0 && w.length > 3 ? w.slice(2) : w;
    }).join(" ");
  }
  var searchIndex = null;
  function buildSearchIndex() {
    var entries = [];
    function add(title, hint, icon, go, extra) {
      entries.push({ title: title, hint: hint, icon: icon || "🌿", go: go,
                     titleNorm: norm(title), titleDeAl: deAl(title),
                     hay: norm(title + " " + hint + " " + (extra || "")),
                     hayDeAl: deAl(title + " " + hint + " " + (extra || "")) });
    }
    add("الرئيسية", "مواقيت الصلاة وذكر اليوم", "🏠", function () { Nav.home(); });
    add("الصلاة", "المؤقت والمواقيت والأذان والقبلة ومتتبع الصلوات", "🕌",
        function () { Nav.push(baseScreen("prayer")); },
        "مواقيت اذان تنبيه قبله جدول شهر امساكيه قضاء مسجد");
    add("أنت", "صورتك واسمك والإعدادات وأدوات عبادتك", "👤",
        function () { Nav.push(baseScreen("you")); }, "ملفي اعدادات ادوات عباده مهام حسنات زكاه");
    add("الإعدادات", "السمات والاسم والصورة وتوفير الطاقة واللغة والمزيد", "⚙️",
        function () { Nav.push(baseScreen("settings")); }, "ثيمات سمات لغه طاقه بيانات");
    add("السمات", "الإعدادات — غيّر مظهر البرنامج", "🎨", function () { openThemes(); }, "ثيمات الوان");
    add("تغيير الاسم والصورة", "الإعدادات — ملفك الشخصي", "👤", settingsGo.profile);
    add("توفير الطاقة والبيانات", "الإعدادات", "🔋", settingsGo.power);
    add("اللغة", "الإعدادات — لغة الواجهة", "🌐", settingsGo.lang, "لغات");
    add("حجم الخط", "الإعدادات — تكبير وتصغير خط الأذكار والمصحف", "🔠",
        settingsGo.font, "خط تكبير تصغير حجم");
    add("أصوات التطبيق", "الإعدادات — صوت المسبحة والتنقل والإتمام والتنبيهات", "🔊",
        settingsGo.sounds, "صوت اصوات كتم مسبحه تنقل رنه نسمة");
    add("المدينة والموقع", "الإعدادات — تحديد الموقع والمدينة وضبط مواقيت الصلاة", "📍",
        settingsGo.location, "مدينه موقع توقيت مواقيت حساب مذهب عصر تعديل");
    add("المزيد", "الإعدادات — التقويم والختمة والتذكيرات والنسخ الاحتياطي", "•••",
        settingsGo.more);
    add("الأذان والتنبيه", "الصلاة — صوت الأذان وتنبيه قبل الصلاة", "📣",
        function () { Nav.push(baseScreen("adhan")); });
    (window.CATS || []).forEach(function (c) {
      add(c.title, "أذكار — " + c.items.length + " ذِكرًا", "📿",
          function () { openCategory(c.id); }, c.label);
      c.items.forEach(function (it, i) {
        add(it.text.slice(0, 90), c.title, "🌿",
            function () { if (window.AzkarApp) AzkarApp.openDhikr(c.id, i); },
            it.text + " " + (it.source || ""));
      });
    });
    (window.EXTRA_TABS || []).forEach(function (t) {
      if (t.view === "more") return;
      add(t.label, "قسم في البرنامج", "✨", function () { showView(t.view); });
    });
    var TOOL_HOME = {
      themes: "الإعدادات — السمات", readerThemesBox: "الإعدادات — السمات",
      featPower: "الإعدادات", featOffline: "الإعدادات",
      healthBox: "الإعدادات", widgetBox: "الإعدادات",
      hadithSettingsBox: "الإعدادات", profilePlusBox: "الإعدادات",
      aboutBox: "الإعدادات", guideBox: "أنت", inviteBox: "أنت",
      sadaqahBox: "أنت", galleryBox: "أنت", tasksBox: "أنت",
      hasanatBox: "أنت", featNames: "أنت", featDuas: "أنت",
      featZakat: "أنت", shahadaBox: "أنت",
      khatmahPanel: "القرآن", featWird: "القرآن",
      featQSearch: "القرآن", featStories: "القرآن",
      qibla: "الصلاة", featMonthly: "الصلاة", featRamadan: "الصلاة",
      featTracker: "الصلاة", featMosque: "الصلاة", featQada: "الصلاة",
      featFasting: "الصلاة", fridayBox: "الصلاة", adhanGuideBox: "الصلاة",
      featHijriCal: "كل الأقسام", featDateConv: "التقويم الهجري",
      featQuick: "بحث في التطبيق", featSearchAll: "بحث في التطبيق"
    };
    (window.TOP_SHORTCUTS || []).forEach(function (t) {
      add(t.label, TOOL_HOME[t.id] || "قسم في البرنامج", "✨", t.open);
    });
    (window.SURAHS || []).forEach(function (s) {
      add("سورة " + s.name, "المصحف — " + s.ayahs + " آية · رقم " + s.n, "📖",
          function () {
            showView("quran");
            if (window.Quran && Quran.openSurah) Quran.openSurah(s.n, 1);
          }, String(s.n));
    });
    (window.TASBIH_DATA || []).forEach(function (cat) {
      cat.items.forEach(function (it) {
        add(it.text.slice(0, 90), "المسبحة — " + cat.title, "📿",
            function () { if (window.AzkarApp) AzkarApp.openTasbeeh(it.id); },
            it.text);
      });
    });
    var names = (window.AzkarFeatures && AzkarFeatures.NAMES) || [];
    names.forEach(function (n) {
      add(n[0], "أسماء الله الحسنى — " + n[1], "✨", function () {
        openFeature("featNames");
        var ns = $("nameSearch");
        if (ns) { ns.value = n[0]; ns.dispatchEvent(new Event("input")); }
      }, n[1]);
    });
    return entries;
  }
  function searchScore(q, entry) {
    if (!q) return 0;
    var title = entry.titleNorm, titleDeAl = entry.titleDeAl;
    if (title === q || titleDeAl === q) return 100;
    if (title.indexOf(q) === 0 || titleDeAl.indexOf(q) === 0) return 90;
    if (title.indexOf(q) !== -1 || titleDeAl.indexOf(q) !== -1) return 80;
    if (entry.hay.indexOf(q) !== -1 || entry.hayDeAl.indexOf(q) !== -1) return 60;
    var words = q.split(" ");
    if (words.every(function (w) {
      return entry.hay.indexOf(w) !== -1 || entry.hayDeAl.indexOf(w) !== -1;
    })) return 40;
    return 0;
  }
  var SUGGESTED = ["أذكار الصباح", "أذكار المساء", "الصلاة", "أنت",
                   "المصحف", "المسبحة", "الإعدادات", "القبلة"];
  function renderSearch() {
    var input = $("appSearchInput"), box = $("appSearchResults"),
        status = $("appSearchStatus");
    if (!input || !box) return;
    if (!searchIndex) searchIndex = buildSearchIndex();
    var q = norm(input.value);
    if (q === renderSearch._q && box.children.length) return;
    renderSearch._q = q;
    var results;
    if (!q) {
      results = SUGGESTED.map(function (title) {
        return searchIndex.filter(function (e) { return e.title === title; })[0];
      }).filter(Boolean);
      status.textContent = "اكتب كلمة أو جزءًا منها، أو اختر من الاقتراحات:";
    } else {
      results = searchIndex
        .map(function (e) { return { entry: e, score: searchScore(q, e) }; })
        .filter(function (r) { return r.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 30)
        .map(function (r) { return r.entry; });
      status.textContent = results.length
        ? "وجدنا " + results.length + " نتيجة، دوس على اللي تريده:"
        : "لا نتائج مطابقة. جرّب كلمة أقصر، مثل «صباح» أو «مساء».";
    }
    var frag = document.createDocumentFragment();
    results.forEach(function (entry) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "app-search-result";
      var icon = document.createElement("span");
      icon.className = "asr-icon"; icon.setAttribute("aria-hidden", "true");
      icon.textContent = entry.icon;
      var text = document.createElement("span");
      text.className = "asr-text";
      var b = document.createElement("b"); b.textContent = entry.title;
      var small = document.createElement("small"); small.textContent = entry.hint;
      text.appendChild(b); text.appendChild(small);
      var arrow = document.createElement("span");
      arrow.className = "asr-arrow"; arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "‹";
      btn.appendChild(icon); btn.appendChild(text); btn.appendChild(arrow);
      btn.addEventListener("click", entry.go);
      frag.appendChild(btn);
    });
    box.textContent = "";
    box.appendChild(frag);
    return results;
  }
  var searchInput = $("appSearchInput");
  if (searchInput) {
    var searchDebounce = null;
    searchInput.addEventListener("input", function () {
      if (searchDebounce) clearTimeout(searchDebounce);
      searchDebounce = setTimeout(renderSearch, 40);
    });
    searchInput.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var first = $("appSearchResults").querySelector("button");
      if (first) first.click();
    });
  }
  document.querySelectorAll("[data-search-chip]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (searchInput) {
        searchInput.value = chip.getAttribute("data-search-chip") || "";
        renderSearch();
        searchInput.focus();
      }
    });
  });
  /* Ctrl+K أو / يفتح بحث التطبيق الجديد من أي مكان */
  document.addEventListener("keydown", function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag || "");
    if (((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") ||
        (e.key === "/" && !typing)) {
      e.preventDefault(); e.stopPropagation();
      Nav.push(baseScreen("search"));
    }
  }, true);
  var homeSearchBtn = $("homeSearchBtn");
  if (homeSearchBtn) homeSearchBtn.addEventListener("click", function () {
    Nav.push(baseScreen("search"));
  });

  /* ---------- خطافات التنقل: زيارات الصفحات وتحديث الصفحات الجديدة ---------- */
  window.PageHooks = {
    apply: function (screen, mode) {
      renderProfileBits();
      setMirrorTimer(screen.view === "prayer");
      if (screen.view === "prayer") syncPrayerMirror();
      if (screen.view === "search") {
        renderSearch();
        setTimeout(function () {
          var input = $("appSearchInput");
          if (input) { try { input.focus(); } catch (e) {} }
        }, 60);
      }
    }
  };
  renderProfileBits();
  /* رابط مباشر لصفحة البحث: املأها فورًا */
  if ($("view-search") && $("view-search").classList.contains("show")) renderSearch();
  /* صورة «أنت» واسمها يتحدثان فور التسجيل أو تعديل الملف، بلا انتظار
     ولا مؤقت دوري يعيد فك الصورة كل ثوانٍ. */
  window.addEventListener("storage", function (e) {
    if (e.key === "azkar_profile_v1") {
      window.__profileVersion = (window.__profileVersion || 0) + 1;
      renderProfileBits();
    }
  });
  if (window.MutationObserver) {
    var chipObserver = new MutationObserver(function () { renderProfileBits(); });
    ["profileChipAvatar", "profileChipName"].forEach(function (id) {
      var node = $(id);
      if (node) chipObserver.observe(node, { childList: true, characterData: true, subtree: true });
    });
  }
  /* إيقاف حركات الدخول مرة واحدة بعد انتهاء السبالاش، لا بمؤقت يعيد الرسم */
  (function () {
    var mark = function () {
      if (window.requestAnimationFrame)
        requestAnimationFrame(function () { document.body.classList.add("booted"); });
      else document.body.classList.add("booted");
    };
    if (window.AzkarSplash && AzkarSplash.whenDone) AzkarSplash.whenDone(mark);
    else mark();
  })();
  if (window.requestIdleCallback) {
    requestIdleCallback(function () {
      if (!searchIndex) searchIndex = buildSearchIndex();
    }, { timeout: 10000 });
  }
  window.AppSearch = { render: renderSearch, _test: { norm: norm, score: searchScore } };
})();
