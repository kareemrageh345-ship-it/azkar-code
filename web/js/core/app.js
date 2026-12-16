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
    toastTimer = setTimeout(function () { el.toast.classList.remove("show"); }, 2400);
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
  function buildTabs() {
    // [الأيقونة، الاسم، الفعل، سمة التفعيل]
    var entries = [["🏠", "الرئيسية", function () { show("home"); }, "data-view", "home"]];
    Object.keys(DATA).forEach(function (k) {
      entries.push([DATA[k].icon, DATA[k].title, function () { goSection(k); }, "data-sec", k]);
    });
    [
      ["📖", "المصحف", function () { show("quran"); }, "data-view", "quran"],
      ["📚", "الأحاديث", function () { show("hadith"); }, "data-view", "hadith"],
      ["📿", "المسبحة", function () { show("tasbeeh"); }, "data-view", "tasbeeh"],
      ["🔄", "محوّل التاريخ", function () { goTo("tools", "dateConverterBox", "محوّل التاريخ"); }],
      ["✨", "أسماء الله الحسنى", function () { goTo("tools", "names99Host", "أسماء الله الحسنى"); }],
      ["💰", "حاسبة الزكاة", function () { goTo("tools", "zakatHost", "حاسبة الزكاة"); }],
      ["🌙", "زكاة الفطر والفدية", function () { goTo("tools", "zakatFitrBox", "زكاة الفطر والفدية"); }],
      ["🕌", "أقرب مسجد", function () { goTo("tools", "mosquesBox", "أقرب مسجد"); }],
      ["🖼️", "بطاقة آية أو حديث", function () { goTo("tools", "shareCardBox", "بطاقة آية أو حديث"); }],
      ["🔍", "بحث موحد", function () { goTo("library", "unifiedSearchBox", "بحث موحد"); }],
      ["⚡", "بحث سريع", function () { goTo("library", "quickSearchBox", "بحث سريع"); }],
      ["🔎", "البحث في القرآن الكريم", function () { goTo("library", "quranSearchBox", "البحث في القرآن الكريم"); }],
      ["🤲", "أدعية مصنفة", function () { goTo("library", "topicDuasHost", "أدعية مصنفة"); }],
      ["📚", "قصص الأنبياء والسيرة", function () { goTo("library", "storiesBox", "قصص الأنبياء والسيرة"); }],
      ["🌿", "الورد اليومي", function () { goTo("worship", "dailyWirdBox", "الورد اليومي"); }],
      ["🌕", "متتبع الصيام", function () { goTo("worship", "fastingBox", "متتبع الصيام"); }],
      ["🧾", "قضاء الصلوات والصيام", function () { goTo("worship", "qadaBox", "قضاء الصلوات والصيام"); }],
      ["📆", "مواقيت شهر كامل", function () { goTo("worship", "monthlyPrayerBox", "مواقيت شهر كامل"); }],
      ["✅", "متتبع الصلوات", function () { goTo("worship", "prayerTrackerBox", "متتبع الصلوات"); }],
      ["🌙", "إمساكية رمضان", function () { goTo("worship", "ramadanBox", "إمساكية رمضان"); }],
      ["📅", "التقويم الهجري", function () { goTo("worship", "hijriCalendarBox", "التقويم الهجري"); }],
      ["🔔", "التنبيهات الذكية", function () { goTo("worship", "smartAlertsBox", "التنبيهات الذكية"); }],
      ["🧒", "الأطفال", function () { show("kids"); }, "data-view", "kids"],
      ["🧭", "القبلة", function () { goTo("prayerpage", "qiblaBtn", "القبلة"); }],
      ["🎨", "الثيمات", function () { goTo("settings", "themePicker", "الثيمات"); }],
      ["🌐", "لغة الواجهة", function () { goTo("settings", "langHost", "لغة الواجهة"); }],
      ["🔔", "مركز الإشعارات", function () { goTo("settings", "notificationCenterBox", "مركز الإشعارات"); }],
      ["👴", "وضع كبار السن", function () { goTo("settings", "accessibilityBox", "وضع كبار السن"); }],
      ["💾", "النسخ الاحتياطي", function () { goTo("settings", "backupBox", "النسخ الاحتياطي"); }],
      ["🔋", "توفير الطاقة", function () { goTo("settings", "powerSaverBox", "توفير الطاقة"); }],
      ["⚙️", "الإعدادات", function () { show("settings"); }, "data-view", "settings"]
    ].forEach(function (e) { entries.push(e); });
    var frag = document.createDocumentFragment();
    entries.forEach(function (e) {
      var b = document.createElement("button");
      b.className = "tab-icon";
      b.setAttribute("data-tab-label", e[1]); // للبحث السريع: الاسم العربي الأصلي قبل الترجمة
      var icon = document.createElement("span"); icon.className = "tab-icon-glyph"; icon.textContent = e[0];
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
    var run = function () { initLazyNow(v); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 });
    else setTimeout(run, 60);
  }
  function initLazyNow(v) {
    if (v === "worship") {
      if (window.DailyWird) window.DailyWird.init("dailyWirdBox");
      if (window.FastingTracker) window.FastingTracker.init("fastingBox");
      if (window.QadaTracker) window.QadaTracker.init("qadaBox");
      if (window.MonthlyPrayer) window.MonthlyPrayer.init("monthlyPrayerBox");
      if (window.PrayerTracker) window.PrayerTracker.init("prayerTrackerBox");
      if (window.Ramadan) window.Ramadan.init("ramadanBox");
      if (window.HijriCalendar) window.HijriCalendar.init("hijriCalendarBox");
      if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox");
    } else if (v === "tools") {
      if (window.DateConverter) window.DateConverter.init("dateConverterBox");
      if (window.Names99) window.Names99.init("names99Host");
      if (window.ZakatCalc) window.ZakatCalc.init("zakatHost");
      if (window.ZakatFitr) window.ZakatFitr.init("zakatFitrBox");
      if (window.Mosques) window.Mosques.init("mosquesBox");
      if (window.ShareCard) window.ShareCard.init("shareCardBox");
    } else if (v === "library") {
      if (window.UnifiedSearch) window.UnifiedSearch.init("unifiedSearchBox");
      if (window.QuickSearch) window.QuickSearch.init("quickSearchBox");
      if (window.QuranSearch) window.QuranSearch.init("quranSearchBox");
      if (window.TopicDuas) window.TopicDuas.init("topicDuasHost");
      if (window.Stories) window.Stories.init("storiesBox");
    } else if (v === "prayerpage" || v === "settings" || v === "more") {
      // بطاقات الصلاة والمتابعات والإعدادات تُهيأ كلها عند أول فتح لأي منها
      if (window.DailyWird) window.DailyWird.init("dailyWirdBox");
      if (window.FastingTracker) window.FastingTracker.init("fastingBox");
      if (window.QadaTracker) window.QadaTracker.init("qadaBox");
      if (window.MonthlyPrayer) window.MonthlyPrayer.init("monthlyPrayerBox");
      if (window.PrayerTracker) window.PrayerTracker.init("prayerTrackerBox");
      if (window.Ramadan) window.Ramadan.init("ramadanBox");
      if (window.HijriCalendar) window.HijriCalendar.init("hijriCalendarBox");
      if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox");
      if (window.AzkarAccessibility) window.AzkarAccessibility.init("accessibilityBox");
      if (window.AzkarOffline) window.AzkarOffline.init("offlineBox");
      if (window.NotificationCenter) window.NotificationCenter.init("notificationCenterBox");
      if (window.AzkarBackup) window.AzkarBackup.init("backupBox");
      if (window.PowerSaver) window.PowerSaver.init("powerSaverBox");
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
    if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox");
    if (window.AzkarAccessibility) window.AzkarAccessibility.init("accessibilityBox");
    // وضع عدم الاتصال من أول فتح: حفظ الهيكل ومؤشر الاتصال، لا بعد زيارة القسم
    if (window.AzkarOffline) window.AzkarOffline.init("offlineBox");
    if (window.Adhan) window.Adhan.init();
    if (window.Qibla) window.Qibla.init();
    if (window.Hijri) window.Hijri.init();
    if (window.Hifz) window.Hifz.init();
    if (window.Tafsir) window.Tafsir.init();
    if (window.Khatmah) window.Khatmah.init();
    if (window.Kids) window.Kids.init();
    if (window.ShareZikr) window.ShareZikr.init();
    // تنبيه الأيام البيض ووضع التوفير يعملان من أول فتح، وأوضاع القراءة تُهيأ مع المصحف
    if (window.FastingTracker) window.FastingTracker.init("fastingBox");
    if (window.QuranReadingModes) window.QuranReadingModes.init("readingModesBox");
    if (window.JuzNav) window.JuzNav.init("juzNavBox");
    if (window.PlaybackControls) window.PlaybackControls.init("playbackBox");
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
