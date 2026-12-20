// منطق التطبيق الرئيسي: العداد، الأقسام، المفضلة، المشاركة، الصوت الحقيقي، الإحصائيات، الإعدادات
// المسبحة في tasbih.js وبياناتها في tasbih-data.js.
// أداء: عناصر مخزنة، تحديث نصي فقط عند العد، قوائم تُبنى عند تغيّر القسم/الإنجاز فقط،
// حركات transform/opacity فقط، واستجابة لمس فورية على العداد.
window.AzkarApp = (function () {
  "use strict";
  var DATA = Object.assign({}, window.AZKAR_DATA, window.EXTRA_AZKAR || {});
  var LS = { favs: "azkar_favs", stats: "azkar_stats", settings: "azkar_settings",
             done: "azkar_done_today", partial: "azkar_partial_count" };
  var section = defaultSection();
  var view = "home";
  var index = 0, count = 0;
  var favs = load(LS.favs, []);
  if (!Array.isArray(favs)) favs = [];
  favs = favs.filter(function (k, i) {
    if (typeof k !== "string" || favs.indexOf(k) !== i) return false;
    var p = k.split(":");
    return !!(DATA[p[0]] && DATA[p[0]].items[Number(p[1])]);
  });
  var settings = Object.assign({ dark: false, font: 1.6 }, load(LS.settings, {}));
  settings.dark = !!settings.dark;
  settings.font = isFinite(Number(settings.font)) ?
    Math.min(2.6, Math.max(1.1, Number(settings.font))) : 1.6;
  var el = {};           // عناصر مخزنة
  var listSignature = ""; // لتجنب إعادة بناء قائمة الأذكار بلا داعٍ
  var toastTimer = null;
  var rafPending = false;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function defaultSection() { var h = new Date().getHours(); return h >= 4 && h < 15 ? "morning" : h < 22 ? "evening" : "sleep"; }
  function items() { return DATA[section].items; }
  function key(sec, i) { return sec + ":" + i; }

  // ---------- العدّ الجزئي المحفوظ ----------
  // counts: عدّ غير مكتمل لكل ذكر "قسم:رقم"، positions: آخر ذكر وقف عنده في كل قسم،
  // lastSection: آخر قسم كان فيه. يُحفظ فور كل عدّة، فيبقى عند التنقل وإغلاق البرنامج،
  // ويُستعاد عند العودة للذكر/القسم أو إعادة الفتح. يُمحى عدّ الذكر عند إكماله أو تصفيره،
  // وتُصفَّر كل العدّات الجزئية مع إعادة تعيين الإحصائيات.
  var partial = loadPartial();
  function loadPartial() {
    var p = load(LS.partial, null);
    if (!p || typeof p !== "object") return { counts: {}, positions: {}, lastSection: null };
    return {
      counts: p.counts && typeof p.counts === "object" ? p.counts : {},
      positions: p.positions && typeof p.positions === "object" ? p.positions : {},
      lastSection: typeof p.lastSection === "string" ? p.lastSection : null
    };
  }
  // حفظ العدّ الجزئي مجمّع ومؤجل حتى لا يحجز الضغط السريع، ويُفرَّغ
  // فورًا عند إخفاء الصفحة أو إغلاقها فلا تضيع عدّة.
  var partialTimer = null;
  function savePartial() {
    if (partialTimer) return;
    partialTimer = setTimeout(function () {
      partialTimer = null; save(LS.partial, partial);
    }, 300);
  }
  function flushPartial() {
    if (partialTimer) { clearTimeout(partialTimer); partialTimer = null; }
    save(LS.partial, partial);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) flushPartial();
  });
  window.addEventListener("pagehide", flushPartial);
  function validItem(sec, i) {
    return !!(sec && DATA[sec] && DATA[sec].items[i]);
  }
  function partialCount(sec, i) {
    if (!validItem(sec, i)) return 0;
    var c = Math.floor(Number(partial.counts[key(sec, i)]));
    // عدّ تالف أو مكتمل أصلًا لا يُستعاد؛ الإكمال يعني البدء من الصفر عند العودة.
    return isFinite(c) && c > 0 && c < DATA[sec].items[i].count ? c : 0;
  }
  function setPosition(sec, i) {
    partial.positions[sec] = i;
    partial.lastSection = sec;
    savePartial();
  }
  // الانتقال لذكر بعينه مع استعادة عدّه الجزئي إن وجد، وتسجيله موضعًا أخيرًا لقسمه.
  function moveTo(sec, i) {
    section = sec; index = i;
    count = partialCount(sec, i);
    if (!count) delete partial.counts[key(sec, i)]; // تنظيف أي عدّ مكتمل/تالف قديم
    setPosition(sec, i);
  }
  function clearPartialCount(sec, i) {
    delete partial.counts[key(sec, i)];
    setPosition(sec, i);
  }
  // إعادة الفتح: نرجع لآخر قسم/ذكر وعدّه الجزئي، وإن فسدت البيانات نبدأ كالمعتاد.
  if (validItem(partial.lastSection, partial.positions[partial.lastSection])) {
    section = partial.lastSection;
    index = partial.positions[section];
    count = partialCount(section, index);
  }

  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("show"); }, 2000);
  }

  // ---------- الإحصائيات ----------
  function doneToday() {
    var d = load(LS.done, { date: today(), keys: [] });
    if (!d || typeof d !== "object" || d.date !== today() || !Array.isArray(d.keys)) {
      return { date: today(), keys: [] };
    }
    d.keys = d.keys.filter(function (k, i) {
      if (typeof k !== "string" || d.keys.indexOf(k) !== i) return false;
      var p = k.split(":");
      return !!(DATA[p[0]] && DATA[p[0]].items[Number(p[1])]);
    });
    return d;
  }
  function markDone(sec, i) {
    var d = doneToday();
    if (d.keys.indexOf(key(sec, i)) === -1) { d.keys.push(key(sec, i)); save(LS.done, d); }
    updateStats();
  }
  function totalItems() {
    return Object.keys(DATA).reduce(function (s, k) { return s + DATA[k].items.length; }, 0);
  }
  function updateStats() {
    var d = doneToday(), total = totalItems();
    el.todayPct.textContent = Math.round((d.keys.length / total) * 100) + "%";
    el.todayCount.textContent = d.keys.length + " / " + total + " ذكرًا اليوم";
    var stats = load(LS.stats, { days: [] });
    if (!stats || typeof stats !== "object" || !Array.isArray(stats.days)) stats = { days: [] };
    stats.days = stats.days.filter(function (x) {
      return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
    });
    if (d.keys.length > 0 && stats.days.indexOf(today()) === -1) { stats.days.push(today()); save(LS.stats, stats); }
    var streak = 0, cur = new Date();
    if (stats.days.indexOf(today()) === -1) cur.setDate(cur.getDate() - 1);
    while (stats.days.indexOf(cur.getFullYear()+"-"+String(cur.getMonth()+1).padStart(2,"0")+"-"+String(cur.getDate()).padStart(2,"0")) !== -1) { streak++; cur.setDate(cur.getDate() - 1); }
    el.streak.textContent = streak;
  }
  // إعادة تعيين الإحصائيات للصفر: أيام الذكر والسلسلة وإنجاز اليوم فقط،
  // بلا مساس بالمفضلة أو العلامات المرجعية أو الثيم أو اللغة أو الإعدادات.
  // التأكيد بضغطة ثانية داخل الصفحة بلا confirm، ورسالة تشجيع أن الرجوع بداية جديدة.
  var resetArmed = false, resetTimer = null;
  function resetStats() {
    if (!resetArmed) {
      resetArmed = true;
      el.resetStatsBtn.classList.add("armed");
      el.resetStatsBtn.textContent = "اضغط مرة أخرى للتأكيد";
      el.resetStatsMsg.textContent = "سيُصفَّر عدد الأيام والسلسلة وإنجاز اليوم فقط";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        resetArmed = false;
        el.resetStatsBtn.classList.remove("armed");
        el.resetStatsBtn.textContent = "↺ إعادة تعيين للصفر";
        el.resetStatsMsg.textContent = "";
        if (window.I18n) window.I18n.applyAll();
      }, 4000);
      return;
    }
    clearTimeout(resetTimer); resetArmed = false;
    save(LS.stats, { days: [] });
    save(LS.done, { date: today(), keys: [] });
    partial.counts = {}; savePartial(); count = 0; // العدّات الجزئية تُصفَّر مع الإحصائيات
    listSignature = ""; // إعادة بناء قائمة الأذكار بلا علامات إنجاز قديمة
    el.resetStatsBtn.classList.remove("armed");
    el.resetStatsBtn.textContent = "↺ إعادة تعيين للصفر";
    el.resetStatsMsg.textContent = "بداية جديدة 🌿 الرجوع بعد الانتكاس توبة وفضل، ابدأ من اليوم";
    updateStats();
    renderZikr(false);
    if (window.I18n) window.I18n.applyAll();
    toast("بداية جديدة 🌿 تقبل الله منك");
  }

  // ---------- شريط الأيقونات الصغيرة العلوي ----------
  // كل أقسام البرنامج هنا بأيقونة صغيرة واسم قصير، بلا بطاقات كبيرة في الرئيسية.
  var VIEW_TITLES = { home: "الرئيسية", main: "الأذكار", quran: "المصحف", hadith: "الأحاديث", tasbeeh: "المسبحة",
    worship: "العبادة والمتابعة", tools: "الأدوات الإسلامية", library: "المكتبة والبحث",
    kids: "الأطفال", more: "المزيد", prayerpage: "الصلاة", you: "أنت", settings: "الإعدادات" };
  // صفحة مستقلة لخيار واحد: تظهر بطاقته فقط وتختفي بقية بطاقات العرض.
  var filterCache = {}; // بطاقات كل عرض تُجمع مرة واحدة لا مع كل تنقل
  function filterPage(v, hostId) {
    var viewNode = el["view-" + v];
    if (!viewNode) return;
    var host = hostId ? document.getElementById(hostId) : null;
    var card = host ? (host.closest(".card") || host) : null;
    if (!filterCache[v] || filterCache[v].childCount !== viewNode.childElementCount) {
      filterCache[v] = {
        childCount: viewNode.childElementCount,
        cards: viewNode.querySelectorAll(":scope > .card, :scope > .theme-picker, :scope > .glass-hero, :scope > .home-place"),
        heroes: viewNode.querySelectorAll(".glass-hero,.home-place")
      };
    }
    filterCache[v].cards.forEach(function (node) {
      node.classList.toggle("page-filtered", !!card && node !== card);
    });
    if (v === "settings" && hostId === "themePicker") {
      // صفحة الثيمات: منتقي الثيمات فقط، بلا بطاقة توقيت
      filterCache[v].heroes.forEach(function (n) { n.classList.add("page-filtered"); });
    }
  }
  function goTo(v, hostId, title) {
    initLazy(v);
    window.AzkarAudio.stop();
    window.PageRouter.navigate(v + ":" + hostId, title || VIEW_TITLES[v] || "", function (direction) {
      if (direction === "back") window.AzkarAudio.stop(); // الرجوع لصفحة سابقة يوقف صوت الصفحة المغادَرة
      window.ScrollMemory.switchTo(v + ":" + hostId, function () {
        view = v; paintView(v); filterPage(v, hostId); paintTabs();
      });
    });
  }
  // أيقونات خطية صغيرة كنسخة المساحة، بلا إيموجي في شبكة الأقسام.
  var TAB_ICONS = {
    home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9h13v-9"/><path d="M9.5 19v-5h5v5"/>',
    wake:'<path d="M4 18h16"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 5V3M5.6 7.6 4.2 6.2M18.4 7.6l1.4-1.4"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
    person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/>',
    bed:'<path d="M3 18v-8M3 14h18v4M3 16h18"/><path d="M6 14v-1.5A1.5 1.5 0 0 1 7.5 11h3A1.5 1.5 0 0 1 12 12.5V14"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    heart:'<path d="M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z"/>',
    rain:'<path d="M7 15a4.5 4.5 0 1 1 .8-8.9A5.5 5.5 0 0 1 18.5 8 3.8 3.8 0 0 1 17.5 15Z"/><path d="M8 18l-1 2M12.5 18l-1 2M17 18l-1 2"/>',
    shield:'<path d="M12 3 5 5.5v5c0 4.8 3 8.4 7 10 4-1.6 7-5.2 7-10v-5Z"/><path d="m9 11.5 2 2 4-4.5"/>',
    book:'<path d="M6 3h13v18H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z"/><path d="M5 17.5A1.5 1.5 0 0 1 6.5 16H19"/>',
    note:'<path d="M6 3h9l4 4v14H6Z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    star:'<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>',
    drop:'<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z"/>',
    cal:'<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    swap:'<path d="M7 4 3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7"/>',
    bolt:'<path d="M13 2.5 4.5 13.5H11L9.5 21.5 19 10h-6.5Z"/>',
    download:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11"/><path d="M4.5 20h15"/>',
    target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
    pin:'<path d="M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.3"/>',
    sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16.5l.8 2.2L22 19.5l-2.2.8L19 22.5l-.8-2.2L16 19.5l2.2-.8Z"/>',
    gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9Z"/>',
    bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="16" cy="10" r="1" fill="currentColor"/><path d="M12 21c4 0 8-3.4 8-8"/>',
    save:'<path d="M5 3h11l3 3v15H5Z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    battery:'<rect x="2.5" y="8" width="17" height="8" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>'
  };
  function tabSvg(key) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (TAB_ICONS[key] || TAB_ICONS.sparkle) + "</svg>";
  }
  function buildTabs() {
    // ترتيب وأسماء قصيرة كنسخة المساحة بالملي، ثم بقية الأقسام بعدها.
    var sec = function (k, icon, label) {
      return [icon, label, function () { goSection(k); }, "data-sec", k, DATA[k].title];
    };
    var entries = [
      ["home", "الرئيسية", function () { show("home"); }, "data-view", "home"],
      sec("wake", "wake", "الاستيقاظ"),
      sec("morning", "sun", "الصباح"),
      sec("evening", "moon", "المساء"),
      sec("afterPrayer", "person", "بعد الصلاة"),
      sec("sleep", "bed", "قبل النوم"),
      sec("daily", "compass", "اليوم والليلة"),
      sec("occasions", "heart", "المناسبات"),
      sec("nature", "rain", "المطر والريح"),
      sec("ruqyah", "shield", "الرقية"),
      sec("rabbana", "book", "أدعية قرآنية"),
      ["book", "المصحف", function () { show("quran"); }, "data-view", "quran"],
      ["note", "الأحاديث", function () { show("hadith"); }, "data-view", "hadith"],
      ["clock", "المسبحة", function () { show("tasbeeh"); }, "data-view", "tasbeeh"],
      ["star", "الأطفال", function () { show("kids"); }, "data-view", "kids"],
      ["compass", "القبلة", function () { goTo("prayerpage", "qiblaBtn", "القبلة"); }],
      ["drop", "الورد اليومي", function () { goTo("worship", "dailyWirdBox", "الورد اليومي"); }],
      ["moon", "متتبع الصيام", function () { goTo("worship", "fastingBox", "متتبع الصيام"); }],
      ["cal", "مواقيت شهر كامل", function () { goTo("worship", "monthlyPrayerBox", "مواقيت شهر كامل"); }],
      ["swap", "محوّل التاريخ", function () { goTo("tools", "dateConverterBox", "محوّل التاريخ"); }],
      ["bolt", "بحث سريع", function () { goTo("library", "quickSearchBox", "بحث سريع"); }],
      ["download", "تحميل النصوص دون اتصال", function () { goTo("settings", "offlineBox", "تحميل النصوص دون اتصال"); }],
      ["sparkle", "أسماء الله الحسنى", function () { goTo("tools", "names99Host", "أسماء الله الحسنى"); }],
      ["target", "حاسبة الزكاة", function () { goTo("tools", "zakatHost", "حاسبة الزكاة"); }],
      ["cal", "إمساكية رمضان", function () { goTo("worship", "ramadanBox", "إمساكية رمضان"); }],
      ["cal", "متتبع الصلوات", function () { goTo("worship", "prayerTrackerBox", "متتبع الصلوات"); }],
      ["search", "بحث في القرآن", function () { goTo("library", "quranSearchBox", "البحث في القرآن الكريم"); }],
      ["heart", "أدعية مصنفة بالموضوع", function () { goTo("library", "topicDuasHost", "أدعية مصنفة"); }],
      ["pin", "أقرب مسجد", function () { goTo("tools", "mosquesBox", "أقرب مسجد"); }],
      ["cal", "التقويم الهجري الكامل", function () { goTo("worship", "hijriCalendarBox", "التقويم الهجري"); }],
      ["search", "بحث موحد", function () { goTo("library", "unifiedSearchBox", "بحث موحد"); }],
      ["clock", "قضاء وصيام", function () { goTo("worship", "qadaBox", "قضاء الصلوات والصيام"); }],
      ["book", "قصص الأنبياء والسيرة", function () { goTo("library", "storiesBox", "قصص الأنبياء والسيرة"); }],
      ["sparkle", "المميزات", function () { show("settings"); }, "data-view", "settings"],
      ["moon", "زكاة الفطر والفدية", function () { goTo("tools", "zakatFitrBox", "زكاة الفطر والفدية"); }],
      ["note", "بطاقة آية أو حديث", function () { goTo("tools", "shareCardBox", "بطاقة آية أو حديث"); }],
      ["sparkle", "صفحة الجمعة", function () { goTo("worship", "fridayBox", "صفحة الجمعة"); }],
      ["sparkle", "شجرة الحسنات والميداليات", function () { goTo("worship", "hasanatBox", "شجرة الحسنات والميداليات"); }],
      ["bell", "فحص صحة التنبيهات", function () { goTo("worship", "healthBox", "فحص صحة التنبيهات"); }],
      ["heart", "الشهادتان", function () { goTo("tools", "shahadaBox", "الشهادتان"); }],
      ["sparkle", "على شاشتك الرئيسية", function () { goTo("tools", "widgetBox", "على شاشتك الرئيسية"); }],
      ["bell", "التنبيهات الذكية", function () { goTo("worship", "smartAlertsBox", "التنبيهات الذكية"); }],
      ["palette", "الثيمات", function () { goTo("settings", "themePicker", "الثيمات"); }],
      ["globe", "لغة الواجهة", function () { goTo("settings", "langHost", "لغة الواجهة"); }],
      ["bell", "مركز الإشعارات", function () { goTo("settings", "notificationCenterBox", "مركز الإشعارات"); }],
      ["person", "وضع كبار السن", function () { goTo("settings", "accessibilityBox", "وضع كبار السن"); }],
      ["save", "النسخ الاحتياطي", function () { goTo("settings", "backupBox", "النسخ الاحتياطي"); }],
      ["battery", "توفير الطاقة", function () { goTo("settings", "powerSaverBox", "توفير الطاقة"); }],
      ["gear", "الإعدادات", function () { show("settings"); }, "data-view", "settings"]
    ];
    var frag = document.createDocumentFragment();
    entries.forEach(function (e, idx) {
      var b = document.createElement("button");
      b.className = idx >= 34 ? "tab-icon extra-tab" : "tab-icon";
      b.setAttribute("data-tab-label", e[5] || e[1]); // للبحث السريع: الاسم الكامل
      var icon = document.createElement("span"); icon.className = "tab-icon-glyph"; icon.innerHTML = tabSvg(e[0]);
      var label = document.createElement("span"); label.className = "tab-icon-label"; label.textContent = e[1];
      b.appendChild(icon); b.appendChild(label);
      if (e[3]) b.setAttribute(e[3], e[4]);
      b.addEventListener("click", function () { e[2](); });
      frag.appendChild(b);
    });
    el.tabs.appendChild(frag);
  }
  var tabBtns = null, viewNodes = null;
  function paintTabs() {
    if (!tabBtns) tabBtns = el.tabs.querySelectorAll("button");
    tabBtns.forEach(function (b) {
      var sec = b.getAttribute("data-sec"), v = b.getAttribute("data-view");
      b.classList.toggle("active", view === "main" ? sec === section : v === view);
    });
  }
  function paintView(v) {
    if (!viewNodes) {
      viewNodes = ["home", "main", "quran", "hadith", "tasbeeh", "worship", "tools", "library", "kids", "more", "prayerpage", "you", "settings"]
        .map(function (x) { return { id: x, node: el["view-" + x] }; })
        .filter(function (e) { return e.node; });
    }
    viewNodes.forEach(function (e) {
      var on = e.id === v;
      if (on && !e.node.classList.contains("show")) {
        e.node.classList.add("show", "enter");
      } else if (!on) e.node.classList.remove("show", "enter");
    });
  }
  var lazyDone = {};
  // تحميل كسول مؤجل: التهيئة الثقيلة لا تحدث في إطار الضغطة نفسه حتى لا
  // يتجمد التنقل، بل بعد رسم الصفحة وفي وقت خامل على دفعات صغيرة.
  function initLazy(v) {
    if (lazyDone[v]) return; lazyDone[v] = true;
    // صفحات الصلاة والإعدادات تُهيأ فورًا: بطاقاتها هي المحتوى نفسه،
    // وتأجيلها لوقت خامل تركها فارغة عند الضغط عليها في التطبيق.
    if (v === "prayerpage" || v === "settings" || v === "more" || v === "worship") { initLazyNow(v); return; }
    var run = function () { initLazyNow(v); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 });
    else setTimeout(run, 60);
  }
  // تهيئة كل بطاقة وحدها: عطل بطاقة لا يمنع بقية البطاقات من الظهور.
  function safeInit(fn) { try { fn(); } catch (e) {} }
  function initLazyNow(v) {
    if (v === "worship") {
      safeInit(function () { if (window.DailyWird) window.DailyWird.init("dailyWirdBox"); });
      safeInit(function () { if (window.FastingTracker) window.FastingTracker.init("fastingBox"); });
      safeInit(function () { if (window.QadaTracker) window.QadaTracker.init("qadaBox"); });
      safeInit(function () { if (window.MonthlyPrayer) window.MonthlyPrayer.init("monthlyPrayerBox"); });
      safeInit(function () { if (window.PrayerTracker) window.PrayerTracker.init("prayerTrackerBox"); });
      safeInit(function () { if (window.Ramadan) window.Ramadan.init("ramadanBox"); });
      safeInit(function () { if (window.HijriCalendar) window.HijriCalendar.init("hijriCalendarBox"); });
      safeInit(function () { if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox"); });
    } else if (v === "tools") {
      safeInit(function () { if (window.DateConverter) window.DateConverter.init("dateConverterBox"); });
      safeInit(function () { if (window.Names99) window.Names99.init("names99Host"); });
      safeInit(function () { if (window.ZakatCalc) window.ZakatCalc.init("zakatHost"); });
      safeInit(function () { if (window.ZakatFitr) window.ZakatFitr.init("zakatFitrBox"); });
      safeInit(function () { if (window.Mosques) window.Mosques.init("mosquesBox"); });
      safeInit(function () { if (window.ShareCard) window.ShareCard.init("shareCardBox"); });
    } else if (v === "library") {
      safeInit(function () { if (window.UnifiedSearch) window.UnifiedSearch.init("unifiedSearchBox"); });
      safeInit(function () { if (window.QuickSearch) window.QuickSearch.init("quickSearchBox"); });
      safeInit(function () { if (window.QuranSearch) window.QuranSearch.init("quranSearchBox"); });
      safeInit(function () { if (window.TopicDuas) window.TopicDuas.init("topicDuasHost"); });
      safeInit(function () { if (window.Stories) window.Stories.init("storiesBox"); });
    } else if (v === "prayerpage" || v === "settings" || v === "more") {
      // بطاقات الصلاة والمتابعات والإعدادات تُهيأ كلها عند أول فتح لأي منها
      safeInit(function () { if (window.DailyWird) window.DailyWird.init("dailyWirdBox"); });
      safeInit(function () { if (window.FastingTracker) window.FastingTracker.init("fastingBox"); });
      safeInit(function () { if (window.QadaTracker) window.QadaTracker.init("qadaBox"); });
      safeInit(function () { if (window.MonthlyPrayer) window.MonthlyPrayer.init("monthlyPrayerBox"); });
      safeInit(function () { if (window.PrayerTracker) window.PrayerTracker.init("prayerTrackerBox"); });
      safeInit(function () { if (window.Ramadan) window.Ramadan.init("ramadanBox"); });
      safeInit(function () { if (window.HijriCalendar) window.HijriCalendar.init("hijriCalendarBox"); });
      safeInit(function () { if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox"); });
      safeInit(function () { if (window.AzkarAccessibility) window.AzkarAccessibility.init("accessibilityBox"); });
      safeInit(function () { if (window.AzkarOffline) window.AzkarOffline.init("offlineBox"); });
      safeInit(function () { if (window.NotificationCenter) window.NotificationCenter.init("notificationCenterBox"); });
      safeInit(function () { if (window.AzkarBackup) window.AzkarBackup.init("backupBox"); });
      safeInit(function () { if (window.PowerSaver) window.PowerSaver.init("powerSaverBox"); });
    }
    if (window.I18n && window.I18n.current !== "ar") window.I18n.applyAll();
  }
  // عرض صفحة بلا دفع جديد في المكدس (يستخدمه الرجوع أيضًا)
  function applyShow(v, direction) {
    if (direction === "back") window.AzkarAudio.stop();
    initLazy(v);
    window.ScrollMemory.switchTo(v === "main" ? "main:" + section : v, function () {
      view = v;
      paintView(v);
      filterPage(v, null);
      paintTabs();
    });
  }
  function show(v) {
    if (v === "home") {
      // الرئيسية قاعدة المكدس: الرجوع إليها يفرّغ الصفحات فوقها خطوة خطوة بالتاريخ
      if (window.PageRouter.depth() > 1) { window.PageRouter.goHome(); return; }
      applyShow("home");
      return;
    }
    if (v !== view) window.AzkarAudio.stop();
    window.PageRouter.navigate(v, VIEW_TITLES[v] || v, function (direction) { applyShow(v, direction); });
  }
  function goSection(k) {
    window.AzkarAudio.stop();
    // كل قسم أذكار صفحة مستقلة تحفظ موضعها وحالتها عند الرجوع إليها.
    window.PageRouter.navigate("main:" + k, DATA[k].title, function (direction) {
      if (direction === "back") window.AzkarAudio.stop();
      window.ScrollMemory.switchTo("main:" + k, function () {
        // قسم مختلف أو رجوع لقسم سابق: نستعيد آخر ذكر فيه وعدّه الجزئي.
        // نفس القسم ونفس الصفحة: نبقي الذكر والعدّ الحاليين كما هما.
        if (section !== k) {
          var pos = partial.positions[k];
          moveTo(k, validItem(k, pos) ? pos : 0);
        } else setPosition(k, index);
        view = "main";
        paintView("main"); renderZikr(true); paintTabs();
      });
    });
  }

  // ---------- عرض الذكر ----------
  function renderCounter() {
    var it = items()[index];
    el.counterBtn.textContent = count + " / " + it.count;
    el.bar.style.transform = "scaleX(" + (it.count ? count / it.count : 0) + ")";
  }
  function renderZikr(animate, dir) {
    var it = items()[index];
    el.sectionTitle.textContent = DATA[section].icon + " " + DATA[section].title;
    if (animate && el.zikrBody && el.zikrBody.animate) {
      // حركة قصيرة باتجاه التنقل بـWAAPI: التالي يدخل من الشمال والسابق
      // من اليمين (RTL)، بلا إعادة تخطيط قسرية وبلا وميض إطار.
      if (swapAnim) swapAnim.cancel();
      var fromX = dir === "prev" ? 22 : dir === "next" ? -22 : 0;
      swapAnim = el.zikrBody.animate(
        [{ opacity: 0, transform: "translateX(" + fromX + "px)" },
         { opacity: 1, transform: "translateX(0)" }],
        { duration: 140, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    el.zikrText.textContent = it.text;
    el.zikrSource.textContent = it.source ? "المصدر: " + it.source : "";
    el.zikrPos.textContent = "الذكر " + (index + 1) + " من " + items().length;
    el.favBtn.textContent = favs.indexOf(key(section, index)) !== -1 ? "⭐ في المفضلة" : "☆ المفضلة";
    renderCounter();
    updateSpeakBtn();
    renderList();
  }
  function renderList() {
    var d = doneToday();
    var sig = section + "|" + d.keys.join(",");
    if (sig === listSignature) return; // لا إعادة بناء بلا تغيّر
    listSignature = sig;
    var frag = document.createDocumentFragment();
    items().forEach(function (it, i) {
      var done = d.keys.indexOf(key(section, i)) !== -1;
      var li = document.createElement("li");
      if (done) li.className = "done";
      var span = document.createElement("span");
      span.textContent = (done ? "✅ " : "") + it.text.slice(0, 60) + (it.text.length > 60 ? "…" : "");
      var btn = document.createElement("button");
      btn.textContent = "×" + it.count;
      btn.addEventListener("click", function () {
        window.AzkarAudio.stop();
        moveTo(section, i); renderZikr(true); // يستعيد عدّ الذكر الجزئي إن وجد
      });
      li.appendChild(span); li.appendChild(btn); frag.appendChild(li);
    });
    el.zikrList.textContent = "";
    el.zikrList.appendChild(frag);
  }
  var swapAnim = null, pulseAnim = null, lastVibrate = 0;
  function pulse(btn) {
    if (!btn.animate) return;
    if (pulseAnim) pulseAnim.cancel();
    pulseAnim = btn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(.955)", offset: 0.35 },
       { transform: "scale(1)" }],
      { duration: 120, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  function increment() {
    var it = items()[index];
    if (count >= it.count) return;
    count++;
    renderCounter(); // الرقم أولًا وفي نفس إطار اللمس
    var now = Date.now();
    if (navigator.vibrate && now - lastVibrate >= 45) {
      lastVibrate = now; navigator.vibrate(8);
    }
    pulse(el.counterBtn);
    if (count >= it.count) {
      clearPartialCount(section, index); // الإكمال يصفّر العدّ المحفوظ لهذا الذكر
      markDone(section, index);
      if (window.AppSounds) window.AppSounds.play("complete");
      toast("أتممت الذكر، تقبل الله منك 🌿");
      renderCounter();
      if (index < items().length - 1) {
        // انتقال سريع للذكر التالي بلا انتظار، لحظة خاطفة فقط يرى فيها الإتمام،
        // ولا يتخطى ذكرًا آخر إن تنقّل المستخدم بنفسه في هذه اللحظة.
        var doneSection = section, doneIndex = index;
        setTimeout(function () {
          if (section === doneSection && index === doneIndex) goNext();
        }, 120);
        return;
      }
    } else {
      // حفظ فوري للعدّ الجزئي: يبقى عند التنقل أو إغلاق البرنامج وإعادة فتحه.
      partial.counts[key(section, index)] = count;
      setPosition(section, index);
    }
    renderCounter();
  }

  // ---------- التنقل بين الأذكار: أزرار وأسهم وسحب باللمس ----------
  function goNext() {
    window.AzkarAudio.stop();
    moveTo(section, (index + 1) % items().length); renderZikr(true, "next");
  }
  function goPrev() {
    window.AzkarAudio.stop();
    moveTo(section, (index - 1 + items().length) % items().length); renderZikr(true, "prev");
  }
  // سحب أفقي بانسيابية على منطقة الذكر: يمينًا للتالي وشمالًا للسابق (اتجاه RTL)،
  // ويتبع المحتوى الإصبع ثم ينزلق أو يرجع بنعومة، بلا تعارض مع العدّ أو التمرير العمودي.
  function initZikrSwipe() {
    var stage = el.zikrStage, body = stage.querySelector(".zikr-body");
    var startX = 0, startY = 0, dx = 0, dragging = false, horizontal = false;
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button,select,input,a")) return; // الأسهم والأزرار لها ضغطتها
      startX = e.clientX; startY = e.clientY; dx = 0; dragging = true; horizontal = false;
      body.style.transition = "none";
    });
    stage.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!horizontal && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) horizontal = true;
      if (horizontal) body.style.transform = "translateX(" + dx * 0.55 + "px)";
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      body.style.transition = "transform .15s var(--ease)";
      body.style.transform = "";
      if (horizontal && dx > 60) goNext();
      else if (horizontal && dx < -60) goPrev();
      dx = 0; horizontal = false;
    }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
  }

  // ---------- الصوت ----------
  function currentAudioKey() { return "zikr:" + section + ":" + index; }
  function updateSpeakBtn() {
    var it = items()[index];
    var label = window.AzkarAudio.sourceLabel(it);
    el.audioSource.textContent = label;
    var mine = window.AzkarAudio.currentKey() === currentAudioKey();
    el.speakBtn.textContent = mine && window.AzkarAudio.isPlaying() ? "⏸️ إيقاف مؤقت" :
      mine ? "▶️ استئناف" : "🔊 استمع";
    el.speakBtn.disabled = !it.audio;
  }
  function onAudioState(state, msg) {
    if (state === "error" || state === "loading") { if (msg) el.audioStatus.textContent = msg; }
    else el.audioStatus.textContent = "";
    if (state === "ended") toast("انتهى الاستماع 🌿");
    updateSpeakBtn();
  }
  function speak() {
    var it = items()[index];
    if (!window.AzkarAudio.playItem(it, currentAudioKey())) {
      toast("لا يوجد تسجيل مؤكد لهذا الذكر بعد");
    }
    updateSpeakBtn();
  }

  // ---------- المفضلة والمشاركة ----------
  function toggleFav() {
    var k = key(section, index);
    favs = favs.indexOf(k) !== -1 ? favs.filter(function (x) { return x !== k; }) : favs.concat(k);
    save(LS.favs, favs); renderZikr(false); renderFavs();
  }
  function renderFavs() {
    var box = el.favList;
    box.textContent = "";
    if (!favs.length) {
      var li = document.createElement("li");
      li.className = "muted"; li.textContent = "لا توجد أذكار مفضلة بعد، علّم على أي ذكر بزر ☆";
      box.appendChild(li); return;
    }
    var frag = document.createDocumentFragment();
    favs.forEach(function (k) {
      var p = String(k).split(":");
      var it = DATA[p[0]] && DATA[p[0]].items[Number(p[1])];
      if (!it) return;
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.textContent = it.text.slice(0, 70) + (it.text.length > 70 ? "…" : "");
      var btn = document.createElement("button");
      btn.textContent = "فتح";
      btn.addEventListener("click", function () {
        window.AzkarAudio.stop();
        moveTo(p[0], Number(p[1])); // يستعيد عدّ الذكر الجزئي إن وجد
        show("main"); renderZikr(true); paintTabs();
      });
      li.appendChild(span); li.appendChild(btn); frag.appendChild(li);
    });
    box.appendChild(frag);
  }
  function shareWhatsApp() {
    var text = items()[index].text + "\n\n— من رفيق المؤمن";
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
  }

  // لمس فوري بدون تأخير النقر المزدوج، ومنع العد المكرر من click التالي
  function press(node, fn) {
    var last = 0;
    node.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      last = Date.now(); fn();
    }, { passive: false });
    node.addEventListener("click", function (e) {
      if (Date.now() - last < 700) { e.preventDefault(); return; }
      fn(); // لوحة مفاتيح/إمكانية وصول
    });
    node.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  // ---------- الإعدادات والقارئ ----------
  function applySettings() {
    document.body.classList.toggle("dark", !!settings.dark);
    document.documentElement.style.setProperty("--zikr-size", settings.font + "rem");
    document.documentElement.style.setProperty("--quran-size", (settings.font + 0.25) + "rem");
    el.darkBtn.textContent = settings.dark ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
    save(LS.settings, settings);
  }
  function buildReciterSelects() {
    [el.reciterSelect, el.reciterSelectQuran].forEach(function (sel) {
      if (!sel) return;
      sel.textContent = "";
      window.AzkarAudio.RECITERS.forEach(function (r) {
        var o = document.createElement("option");
        o.value = r.id; o.textContent = "الشيخ " + r.name;
        sel.appendChild(o);
      });
      sel.value = window.AzkarAudio.reciter().id;
      sel.addEventListener("change", function () {
        window.AzkarAudio.setReciter(sel.value);
        [el.reciterSelect, el.reciterSelectQuran].forEach(function (s) { if (s) s.value = sel.value; });
        updateSpeakBtn();
        toast("القارئ الآن: الشيخ " + window.AzkarAudio.reciter().name);
      });
    });
  }

  var initialized = false;
  function init() {
    if (initialized) return; // تهيئة مرة واحدة فقط
    initialized = true;
    ["tabs", "streak", "todayPct", "todayCount", "resetStatsBtn", "resetStatsMsg", "sectionTitle", "zikrText", "zikrSource",
     "counterBtn", "bar", "zikrPos", "prevBtn", "resetBtn", "nextBtn", "speakBtn", "favBtn",
     "shareBtn", "zikrList", "zikrCard", "zikrStage", "prevArrowBtn", "nextArrowBtn", "audioSource", "audioStatus", "reciterSelect",
     "reciterSelectQuran", "favList",
     "darkBtn", "fontUp", "fontDown", "toast", "afterPrayerBtn",
     "view-home", "view-main", "view-quran", "view-hadith", "view-tasbeeh", "view-worship", "view-tools", "view-library", "view-kids", "view-more", "view-prayerpage", "view-you", "view-settings"].forEach(function (id) {
      el[id] = document.getElementById(id);
    });
    el.zikrBody = el.zikrStage ? el.zikrStage.querySelector(".zikr-body") : null;
    buildTabs();
    // مواقيت الصلوات ظاهرة دائمًا أسفل البطاقة المستطيلة، بلا زر وبلا ضغط للعرض
    buildReciterSelects();
    window.AzkarAudio.onState(onAudioState);
    press(el.counterBtn, increment);
    el.nextBtn.addEventListener("click", goNext);
    el.prevBtn.addEventListener("click", goPrev);
    el.nextArrowBtn.addEventListener("click", goNext);
    el.prevArrowBtn.addEventListener("click", goPrev);
    initZikrSwipe();
    el.resetBtn.addEventListener("click", function () {
      count = 0; clearPartialCount(section, index); renderCounter();
    });
    el.resetStatsBtn.addEventListener("click", resetStats);
    el.favBtn.addEventListener("click", toggleFav);
    el.shareBtn.addEventListener("click", shareWhatsApp);
    el.speakBtn.addEventListener("click", speak);
    el.afterPrayerBtn.addEventListener("click", function () {
      goSection("afterPrayer");
    });
    el.darkBtn.addEventListener("click", function () { settings.dark = !settings.dark; applySettings(); });
    el.fontUp.addEventListener("click", function () { settings.font = Math.min(2.6, +(settings.font + 0.2).toFixed(1)); applySettings(); });
    el.fontDown.addEventListener("click", function () { settings.font = Math.max(1.1, +(settings.font - 0.2).toFixed(1)); applySettings(); });
    document.addEventListener("keydown", function (e) {
      // Space على زر مركّز يفعّله أصلًا؛ العد هنا فقط بلا عنصر مركّز حتى لا يُعدّ مرتين
      if (e.code === "Space" && view === "main" && !e.repeat &&
          (!document.activeElement || document.activeElement === document.body)) {
        e.preventDefault(); increment();
      }
    }, { passive: false });
    applySettings();
    if (window.Tasbih) window.Tasbih.init(toast);
    window.PageRouter.init(function (direction) { applyShow("home", direction); });
    applyShow("home"); // الواجهة الزجاجية أول ما يفتح البرنامج
    renderZikr(false);
    updateStats();
    renderFavs();
    if (window.Quran) window.Quran.init(toast);
    if (window.Prayer) window.Prayer.init();
    if (window.Reminders) window.Reminders.init();
    // التنبيهات الذكية وسهولة الوصول تعمل من أول فتح، لا بعد زيارة قسمها
    safeInit(function () { if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox"); });
    safeInit(function () { if (window.AzkarAccessibility) window.AzkarAccessibility.init("accessibilityBox"); });
    // وضع عدم الاتصال من أول فتح: حفظ الهيكل ومؤشر الاتصال، لا بعد زيارة القسم
    safeInit(function () { if (window.AzkarOffline) window.AzkarOffline.init("offlineBox"); });
    if (window.Adhan) window.Adhan.init();
    if (window.Qibla) window.Qibla.init();
    if (window.Hijri) window.Hijri.init();
    if (window.Hifz) window.Hifz.init();
    if (window.Tafsir) window.Tafsir.init();
    if (window.Khatmah) window.Khatmah.init();
    if (window.Kids) window.Kids.init();
    if (window.ShareZikr) window.ShareZikr.init();
    // تنبيه الأيام البيض ووضع التوفير يعملان من أول فتح، وأوضاع القراءة تُهيأ مع المصحف
    safeInit(function () { if (window.FastingTracker) window.FastingTracker.init("fastingBox"); });
    safeInit(function () { if (window.QuranReadingModes) window.QuranReadingModes.init("readingModesBox"); });
    safeInit(function () { if (window.JuzNav) window.JuzNav.init("juzNavBox"); });
    safeInit(function () { if (window.PlaybackControls) window.PlaybackControls.init("playbackBox"); });
    // ضبط رؤية الهلال: يحدّث التاريخ الهجري فورًا، والتقويم عند فتحه
    var hijriSel = document.getElementById("hijriOffsetSelect");
    if (hijriSel && window.HijriOffset) {
      hijriSel.value = String(window.HijriOffset.get());
      hijriSel.addEventListener("change", function () {
        window.HijriOffset.set(hijriSel.value);
        if (window.Hijri && window.Hijri.refresh) window.Hijri.refresh();
        toast("ضُبط التاريخ الهجري على رؤية بلدك 🌙");
      });
    }
    document.addEventListener("azkar:open-ayah", function () { show("quran"); });
  }
  document.addEventListener("DOMContentLoaded", init);
  return { toast: toast, show: show, goSection: goSection, goTo: goTo };
})();
