// منطق التطبيق الرئيسي: العداد، الأقسام، المفضلة، المشاركة، الصوت الحقيقي، الإحصائيات، الإعدادات
// المسبحة في tasbih.js وبياناتها في tasbih-data.js.
// أداء: عناصر مخزنة، تحديث نصي فقط عند العد، قوائم تُبنى عند تغيّر القسم/الإنجاز فقط،
// حركات transform/opacity فقط، واستجابة لمس فورية على العداد.
window.AzkarApp = (function () {
  "use strict";
  var DATA = Object.assign({}, window.AZKAR_DATA, window.EXTRA_AZKAR || {});
  var LS = { favs: "azkar_favs", stats: "azkar_stats", settings: "azkar_settings",
             done: "azkar_done_today" };
  var section = defaultSection();
  var view = "home";
  var index = 0, count = 0;
  var favs = load(LS.favs, []);
  var settings = Object.assign({ dark: false, font: 1.6 }, load(LS.settings, {}));
  var el = {};           // عناصر مخزنة
  var listSignature = ""; // لتجنب إعادة بناء قائمة الأذكار بلا داعٍ
  var toastTimer = null;
  var rafPending = false;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { return new Date().toISOString().slice(0, 10); }
  function defaultSection() { var h = new Date().getHours(); return h >= 4 && h < 15 ? "morning" : h < 22 ? "evening" : "sleep"; }
  function items() { return DATA[section].items; }
  function key(sec, i) { return sec + ":" + i; }

  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove("show"); }, 2400);
  }

  // ---------- الإحصائيات ----------
  function doneToday() {
    var d = load(LS.done, { date: today(), keys: [] });
    return d.date === today() ? d : { date: today(), keys: [] };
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
    if (d.keys.length > 0 && stats.days.indexOf(today()) === -1) { stats.days.push(today()); save(LS.stats, stats); }
    var streak = 0, cur = new Date();
    if (stats.days.indexOf(today()) === -1) cur.setDate(cur.getDate() - 1);
    while (stats.days.indexOf(cur.toISOString().slice(0, 10)) !== -1) { streak++; cur.setDate(cur.getDate() - 1); }
    el.streak.textContent = streak;
  }

  // ---------- التبويبات والعروض ----------
  function buildTabs() {
    var frag = document.createDocumentFragment();
    Object.keys(DATA).forEach(function (k) {
      var b = document.createElement("button");
      b.textContent = DATA[k].icon + " " + DATA[k].title;
      b.setAttribute("data-sec", k);
      b.addEventListener("click", function () { goSection(k); });
      frag.appendChild(b);
    });
    [["home", "🏠 الرئيسية"], ["quran", "📖 المصحف"], ["hadith", "📚 الأحاديث"], ["tasbeeh", "📿 المسبحة الحرة"], ["worship", "🕌 العبادة والمتابعة"], ["tools", "🧰 الأدوات الإسلامية"], ["library", "🔎 المكتبة والبحث"], ["kids", "🧒 الأطفال"], ["more", "⚙️ المزيد"]].forEach(function (pair) {
      var b = document.createElement("button");
      b.textContent = pair[1];
      b.setAttribute("data-view", pair[0]);
      b.addEventListener("click", function () { show(pair[0]); });
      frag.appendChild(b);
    });
    el.tabs.appendChild(frag);
  }

  // شبكة كل الخيارات في الواجهة الرئيسية الزجاجية
  function buildHomeGrid() {
    if (!el.homeGrid) return;
    var options = [
      ["🌅", "أذكار الصباح", function () { goSection("morning"); }],
      ["🌇", "أذكار المساء", function () { goSection("evening"); }],
      ["🕌", "أذكار بعد الصلاة", function () { goSection("afterPrayer"); }],
      ["🌙", "أذكار قبل النوم", function () { goSection("sleep"); }],
      ["📖", "المصحف الكريم", function () { show("quran"); }],
      ["📚", "الأحاديث النبوية", function () { show("hadith"); }],
      ["📿", "المسبحة", function () { show("tasbeeh"); }],
      ["🛡️", "الرقية الشرعية", function () { goSection("ruqyah"); }],
      ["🤲", "أدعية قرآنية", function () { goSection("rabbana"); }],
      ["🧭", "أذكار اليوم والليلة", function () { goSection("daily"); }],
      ["✨", "أسماء الله الحسنى", function () { show("tools"); }],
      ["💰", "حاسبة الزكاة", function () { show("tools"); }],
      ["🤲", "أدعية مصنفة", function () { show("library"); }],
      ["🌙", "إمساكية رمضان", function () { show("worship"); }],
      ["✅", "متتبع الصلوات", function () { show("worship"); }],
      ["🔎", "البحث في القرآن الكريم", function () { show("library"); }],
      ["🕌", "أقرب مسجد", function () { show("tools"); }],
      ["📅", "التقويم الهجري", function () { show("worship"); }],
      ["📚", "قصص الأنبياء والسيرة", function () { show("library"); }],
      ["🧒", "وضع الأطفال", function () { show("kids"); }],
      ["🧭", "القبلة", function () { show("more"); }],
      ["🎨", "الثيمات", function () {
        var picker = document.getElementById("themePicker");
        if (picker) picker.scrollIntoView({ behavior: "smooth", block: "start" });
      }],
      ["🌐", "لغة الواجهة", function () {
        show("more");
        var host = document.getElementById("langHost");
        if (host) setTimeout(function () { host.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
      }],
      ["⚙️", "المزيد: قبلة وتقويم وختمة وأذان", function () { show("more"); }]
    ];
    var frag = document.createDocumentFragment();
    options.forEach(function (o) {
      var b = document.createElement("button");
      b.className = "home-option";
      var icon = document.createElement("span"); icon.className = "home-option-icon"; icon.textContent = o[0];
      var label = document.createElement("span"); label.textContent = o[1];
      b.appendChild(icon); b.appendChild(label);
      b.addEventListener("click", function () { o[2](); });
      frag.appendChild(b);
    });
    el.homeGrid.appendChild(frag);
  }
  function paintTabs() {
    el.tabs.querySelectorAll("button").forEach(function (b) {
      var sec = b.getAttribute("data-sec"), v = b.getAttribute("data-view");
      b.classList.toggle("active", view === "main" ? sec === section : v === view);
    });
  }
  function paintView(v) {
    ["home", "main", "quran", "hadith", "tasbeeh", "worship", "tools", "library", "kids", "more"].forEach(function (x) {
      var node = el["view-" + x];
      var on = x === v;
      if (on && !node.classList.contains("show")) {
        node.classList.add("show");
        // إعادة تشغيل حركة الدخول بسلاسة
        node.classList.remove("enter"); void node.offsetWidth; node.classList.add("enter");
      } else if (!on) node.classList.remove("show", "enter");
    });
  }
  var lazyDone = {};
  // تحميل كسول: الأقسام الجديدة تُهيأ أول مرة تُفتح فقط حتى تبقى الرئيسية خفيفة.
  function initLazy(v) {
    if (lazyDone[v]) return; lazyDone[v] = true;
    if (v === "worship") {
      if (window.PrayerTracker) window.PrayerTracker.init("prayerTrackerBox");
      if (window.Ramadan) window.Ramadan.init("ramadanBox");
      if (window.HijriCalendar) window.HijriCalendar.init("hijriCalendarBox");
      if (window.SmartAlerts) window.SmartAlerts.init("smartAlertsBox");
    } else if (v === "tools") {
      if (window.Names99) window.Names99.init("names99Host");
      if (window.ZakatCalc) window.ZakatCalc.init("zakatHost");
      if (window.Mosques) window.Mosques.init("mosquesBox");
      if (window.ShareCard) window.ShareCard.init("shareCardBox");
    } else if (v === "library") {
      if (window.QuranSearch) window.QuranSearch.init("quranSearchBox");
      if (window.TopicDuas) window.TopicDuas.init("topicDuasHost");
      if (window.Stories) window.Stories.init("storiesBox");
    } else if (v === "more") {
      if (window.AzkarAccessibility) window.AzkarAccessibility.init("accessibilityBox");
    }
    if (window.I18n) window.I18n.applyAll();
  }
  function show(v) {
    initLazy(v);
    if (v !== view) window.AzkarAudio.stop();
    // كل عرض له علامة تمريره؛ أول زيارة تبقى عند موضع الضغطة.
    window.ScrollMemory.switchTo(v === "main" ? "main:" + section : v, function () {
      view = v;
      paintView(v);
      paintTabs();
    });
  }
  function goSection(k) {
    window.AzkarAudio.stop();
    // كل قسم أذكار (صباح/مساء/رقية...) يحفظ موضعه مستقلًا عن بقية الأقسام.
    window.ScrollMemory.switchTo("main:" + k, function () {
      section = k; index = 0; count = 0; view = "main";
      paintView("main"); renderZikr(true); paintTabs();
    });
  }

  // ---------- عرض الذكر ----------
  function renderCounter() {
    var it = items()[index];
    el.counterBtn.textContent = count + " / " + it.count;
    el.bar.style.transform = "scaleX(" + (it.count ? count / it.count : 0) + ")";
  }
  function renderZikr(animate) {
    var it = items()[index];
    el.sectionTitle.textContent = DATA[section].icon + " " + DATA[section].title;
    if (animate) {
      el.zikrCard.classList.remove("swap"); void el.zikrCard.offsetWidth; el.zikrCard.classList.add("swap");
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
        index = i; count = 0; renderZikr(true);
      });
      li.appendChild(span); li.appendChild(btn); frag.appendChild(li);
    });
    el.zikrList.textContent = "";
    el.zikrList.appendChild(frag);
  }
  function pulse(btn) {
    btn.classList.remove("pulse"); void btn.offsetWidth; btn.classList.add("pulse");
  }
  function increment() {
    var it = items()[index];
    if (count >= it.count) return;
    count++;
    if (navigator.vibrate) navigator.vibrate(12);
    pulse(el.counterBtn);
    if (count >= it.count) {
      markDone(section, index);
      toast("أتممت الذكر، تقبل الله منك 🌿");
      renderCounter();
      if (index < items().length - 1) {
        // انتقال انسيابي للذكر التالي بعد لحظة قصيرة يرى فيها الإتمام
        setTimeout(function () {
          window.AzkarAudio.stop();
          index++; count = 0; renderZikr(true);
        }, 420);
        return;
      }
    }
    renderCounter();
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
      var p = k.split(":"), it = DATA[p[0]].items[Number(p[1])];
      if (!it) return;
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.textContent = it.text.slice(0, 70) + (it.text.length > 70 ? "…" : "");
      var btn = document.createElement("button");
      btn.textContent = "فتح";
      btn.addEventListener("click", function () {
        window.AzkarAudio.stop();
        section = p[0]; index = Number(p[1]); count = 0;
        show("main"); renderZikr(true); paintTabs();
      });
      li.appendChild(span); li.appendChild(btn); frag.appendChild(li);
    });
    box.appendChild(frag);
  }
  function shareWhatsApp() {
    var text = items()[index].text + "\n\n— من برنامج الأذكار";
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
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
    ["tabs", "streak", "todayPct", "todayCount", "sectionTitle", "zikrText", "zikrSource",
     "counterBtn", "bar", "zikrPos", "prevBtn", "resetBtn", "nextBtn", "speakBtn", "favBtn",
     "shareBtn", "zikrList", "zikrCard", "audioSource", "audioStatus", "reciterSelect",
     "reciterSelectQuran", "favList",
     "darkBtn", "fontUp", "fontDown", "toast", "afterPrayerBtn", "homeGrid",
     "view-home", "view-main", "view-quran", "view-hadith", "view-tasbeeh", "view-worship", "view-tools", "view-library", "view-kids", "view-more"].forEach(function (id) {
      el[id] = document.getElementById(id);
    });
    buildTabs();
    buildHomeGrid();
    // «المزيد من مواقيت الصلاة» يفتح باقي الصلوات مرتبة أسفل البطاقة المستطيلة
    var morePrayersBtn = document.getElementById("homeMorePrayers");
    var prayersGrid = document.getElementById("homePrayers");
    if (morePrayersBtn && prayersGrid) {
      morePrayersBtn.addEventListener("click", function () {
        var open = prayersGrid.hidden;
        prayersGrid.hidden = !open;
        morePrayersBtn.setAttribute("aria-expanded", open ? "true" : "false");
        morePrayersBtn.textContent = open ? "إخفاء مواقيت الصلاة ⌃" : "المزيد من مواقيت الصلاة ⌄";
      });
    }
    buildReciterSelects();
    window.AzkarAudio.onState(onAudioState);
    press(el.counterBtn, increment);
    el.nextBtn.addEventListener("click", function () {
      window.AzkarAudio.stop();
      index = (index + 1) % items().length; count = 0; renderZikr(true);
    });
    el.prevBtn.addEventListener("click", function () {
      window.AzkarAudio.stop();
      index = (index - 1 + items().length) % items().length; count = 0; renderZikr(true);
    });
    el.resetBtn.addEventListener("click", function () { count = 0; renderCounter(); });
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
      if (e.code === "Space" && view === "main" &&
          !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); increment(); }
    }, { passive: false });
    applySettings();
    if (window.Tasbih) window.Tasbih.init(toast);
    show("home"); // الواجهة الزجاجية أول ما يفتح البرنامج
    renderZikr(false);
    updateStats();
    renderFavs();
    if (window.Quran) window.Quran.init(toast);
    if (window.Prayer) window.Prayer.init();
    if (window.Reminders) window.Reminders.init();
    if (window.Adhan) window.Adhan.init();
    if (window.Qibla) window.Qibla.init();
    if (window.Hijri) window.Hijri.init();
    if (window.Hifz) window.Hifz.init();
    if (window.Tafsir) window.Tafsir.init();
    if (window.Khatmah) window.Khatmah.init();
    if (window.Kids) window.Kids.init();
    if (window.ShareZikr) window.ShareZikr.init();
    document.addEventListener("azkar:open-ayah", function () { show("quran"); });
  }
  document.addEventListener("DOMContentLoaded", init);
  return { toast: toast, show: show, goSection: goSection };
})();
