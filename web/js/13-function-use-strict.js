/* ===== pages/bottom-nav.js + prayer-page.js + you-page.js +
   settings-page.js + app-search.js (مجموعة هنا لأن النسخة المنشورة ملف واحد،
   وكل صفحة قسم مستقل بعنوانه حتى تبقى مقروءة ملفًا ملفًا) =====
   لوحة تحكم سفلية ثابتة: الرئيسية كما هي، الصلاة، أنت بصورة المستخدم.
   اللمعة glossy تنزلق للزر المفتوح. صفحة الصلاة تجمع كل ما يخص الصلاة،
   وصفحة أنت فيها لوحة بيانات اليوم والشهر والسنة والإعدادات تحتها،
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
  function store(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function num(v) { var n = Math.floor(Number(v)); return isFinite(n) && n > 0 ? n : 0; }
  function fmt(n) { return num(n).toLocaleString("ar-EG"); }
  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
      "-" + String(d.getDate()).padStart(2, "0");
  }

  /* ---------- نقل اللوحات الحالية لصفحاتها الجديدة بنفس بياناتها ---------- */
  function movePanel(id, viewId) {
    var node = $(id), view = $(viewId);
    if (node && view && node.parentNode !== view) view.appendChild(node);
  }
  ["prayerPanel", "adhanPanel", "qiblaPanel", "featTracker", "featMonthly",
   "featRamadan", "featQada", "featMosque"].forEach(function (id) {
    movePanel(id, "view-prayer");
  });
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

  /* ---------- سجل نشاط يومي: كل ما يعمله في أي صفحة يتعدّ ---------- */
  var ACT_KEY = "azkar_activity_v1";
  var activity = parse(ACT_KEY, null);
  if (!activity || typeof activity !== "object" || !activity.days ||
      typeof activity.days !== "object") activity = { days: {}, last: [] };
  if (!Array.isArray(activity.last)) activity.last = [];

  function dayRec(key) {
    key = key || todayKey();
    if (!activity.days[key] || typeof activity.days[key] !== "object")
      activity.days[key] = {};
    return activity.days[key];
  }
  var activityVersion = 0, activitySaveTimer = null;
  function flushActivity() {
    if (activitySaveTimer) { clearTimeout(activitySaveTimer); activitySaveTimer = null; }
    activitySaveSince = 0;
    /* نحتفظ بسنتين من السجل اليومي حتى لا يكبر بلا حد */
    var cutoff = todayKey(new Date(Date.now() - 730 * 86400000));
    Object.keys(activity.days).forEach(function (k) {
      if (k < cutoff) delete activity.days[k];
    });
    store(ACT_KEY, activity);
  }
  var activitySaveSince = 0;
  function saveActivity() {
    activityVersion++;
    /* تأجيل متجدد بسقف 4 ثوانٍ: لا كتابة إحصائيات وسط العدّ السريع */
    var now = Date.now();
    if (!activitySaveSince) activitySaveSince = now;
    if (activitySaveTimer) clearTimeout(activitySaveTimer);
    activitySaveTimer = setTimeout(flushActivity,
      Math.max(60, Math.min(700, activitySaveSince + 4000 - now)));
  }
  window.addEventListener("pagehide", flushActivity);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flushActivity();
  });
  function bump(field, by) {
    var rec = dayRec();
    rec[field] = num(rec[field]) + (by || 1);
    saveActivity();
    if ($("view-you") && $("view-you").classList.contains("show")) renderYou();
  }
  /* أول مرة: نبدأ العدّ من عدّك المحفوظ الحالي حتى لا تظهر اللوحة صفرًا
     وأنت مسبّح من قبل؛ وبعدها كل عدّة جديدة تتسجل في يومها بالضبط. */
  if (!activity.seeded) {
    var rec0 = dayRec();
    try {
      var tbCounts = (window.tb && tb.counts) || {};
      rec0.tasbeeh = num(rec0.tasbeeh) + Object.keys(tbCounts).reduce(function (s, k) {
        return s + num(tbCounts[k]);
      }, 0);
    } catch (e) {}
    try {
      var taps = 0;
      (window.CATS || []).forEach(function (c) {
        var st = window.state && state[c.id];
        if (st && Array.isArray(st.counts))
          taps += st.counts.reduce(function (s, v) { return s + num(v); }, 0);
      });
      rec0.azkarTaps = num(rec0.azkarTaps) + taps;
      var done = typeof doneToday === "function" ? doneToday() : null;
      rec0.azkarDone = num(rec0.azkarDone) + (done ? done.keys.length : 0);
    } catch (e) {}
    try {
      var names = parse("azkar_names_counts", {});
      rec0.names = num(rec0.names) + Object.keys(names).reduce(function (s, k) {
        return s + num(names[k]);
      }, 0);
      var kids = parse("azkar_kids_counts", {});
      rec0.kids = num(rec0.kids) + Object.keys(kids).reduce(function (s, k) {
        return s + num(kids[k]);
      }, 0);
    } catch (e) {}
    activity.seeded = true;
    activity.seededAt = todayKey();
    saveActivity();
  }

  /* عدّ الضغطات الفعلية: المسبحة والأذكار والأسماء والأطفال والمصحف */
  function countTap(target) {
    if (!target || !target.closest) return;
    var tbBtn = target.closest("#tbBtn");
    if (tbBtn) { if (!tbBtn.classList.contains("done")) bump("tasbeeh"); return; }
    var tapBtn = target.closest("#tapBtn");
    if (tapBtn) {
      if (tapBtn.classList.contains("done")) return;
      bump("azkarTaps");
      try {
        var c = cat(), s = st(), item = c.items[s.index];
        if (s.counts[s.index] === item.count - 1) bump("azkarDone");
      } catch (e) {}
      return;
    }
    if (target.closest("#nameTap")) { bump("names"); return; }
    if (target.closest(".kids-card")) { bump("kids"); return; }
    if (target.closest("#ayahs [data-ayah]")) { bump("quranAyahs"); return; }
    if (target.closest(".surah-row")) { bump("surahsOpened"); return; }
    if (target.closest("#khatmahDoneTodayBtn")) {
      var before = num((parse("azkar_khatmah", {}) || {}).pagesDone);
      setTimeout(function () {
        var after = num((parse("azkar_khatmah", {}) || {}).pagesDone);
        if (after > before) bump("khatmahPages", after - before);
      }, 80);
    }
  }
  document.addEventListener("pointerdown", function (e) { countTap(e.target); }, true);
  document.addEventListener("keydown", function (e) {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) countTap(e.target);
  }, true);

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
      var html = src.innerHTML;
      if (html !== syncPrayerMirror._html) {
        syncPrayerMirror._html = html;
        dst.innerHTML = html;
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

  /* ---------- صفحة أنت: إحصائيات اليوم والشهر والسنة ---------- */
  var youPeriod = "day";
  var PRAYER_NAMES = [["Fajr", "الفجر"], ["Dhuhr", "الظهر"], ["Asr", "العصر"],
                      ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
  function periodPrefix() {
    var t = todayKey();
    return youPeriod === "day" ? t : youPeriod === "month" ? t.slice(0, 7) : t.slice(0, 4);
  }
  function inPeriod(key) { return String(key).indexOf(periodPrefix()) === 0; }
  function sumActivity(field) {
    var prefix = periodPrefix();
    return Object.keys(activity.days).reduce(function (s, k) {
      return k.indexOf(prefix) === 0 ? s + num(activity.days[k][field]) : s;
    }, 0);
  }
  function sumActivityFields(fields) {
    var prefix = periodPrefix(), out = {};
    fields.forEach(function (f) { out[f] = 0; });
    Object.keys(activity.days).forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      var rec = activity.days[k];
      fields.forEach(function (f) { out[f] += num(rec[f]); });
    });
    return out;
  }
  function trackerStats() {
    var data = parse("azkar_prayer_tracker", {}) || {};
    var count = 0, prefix = periodPrefix();
    Object.keys(data).forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      PRAYER_NAMES.forEach(function (p) { if (data[k] && data[k][p[0]]) count++; });
    });
    var today = data[todayKey()] || {};
    return { count: count, today: today,
             todayNames: PRAYER_NAMES.filter(function (p) { return today[p[0]]; })
               .map(function (p) { return p[1]; }) };
  }
  function wirdStats() {
    var data = parse("azkar_daily_wird_v1", {}) || {};
    var days = data.days || {}, count = 0, fullDays = 0;
    var goals = Array.isArray(data.goals) ? data.goals.length : 0;
    var prefix = periodPrefix();
    Object.keys(days).forEach(function (k) {
      if (k.indexOf(prefix) !== 0 || !Array.isArray(days[k])) return;
      count += days[k].length;
      if (goals && days[k].length >= goals) fullDays++;
    });
    return { count: count, fullDays: fullDays, goals: goals,
             today: Array.isArray(days[todayKey()]) ? days[todayKey()].length : 0 };
  }
  function fastingStats() {
    var seen = {};
    [parse("azkar_fasting_v1", {}) || {}, parse("azkar_fasting", {}) || {}]
      .forEach(function (data) {
        Object.keys(data).forEach(function (k) {
          if (data[k] && /^\d{4}-\d{2}-\d{2}$/.test(k)) seen[k] = true;
        });
      });
    return Object.keys(seen).filter(inPeriod).length;
  }
  function statBox(value, label) {
    var box = document.createElement("div");
    box.className = "you-stat";
    var b = document.createElement("b"); b.textContent = value;
    var s = document.createElement("span"); s.textContent = label;
    box.appendChild(b); box.appendChild(s);
    return box;
  }
  function detailRow(label, value) {
    var row = document.createElement("div");
    row.className = "you-detail";
    var s = document.createElement("span"); s.textContent = label;
    var b = document.createElement("b"); b.textContent = value;
    row.appendChild(s); row.appendChild(b);
    return row;
  }
  var youRenderSig = "";
  function renderYou() {
    renderProfileBits();
    var grid = $("youStatsGrid");
    if (!grid) return;
    var sigParts = [youPeriod, todayKey(), activityVersion];
    ["azkar_prayer_tracker", "azkar_daily_wird_v1", "azkar_fasting_v1",
     "azkar_fasting", "azkar_khatmah", "azkar_kids_stars", "azkar_done_today",
     "azkar_quran_pos", "azkar_quran_bookmarks", "azkar_hadith_favs",
     "azkar_qada", "azkar_tasbeeh"].forEach(function (k) {
      var v = "";
      try { v = window.localStorage.getItem(k) || ""; } catch (e) {}
      var h = 0;
      for (var i = 0; i < v.length; i++) h = ((h << 5) - h + v.charCodeAt(i)) | 0;
      sigParts.push(v.length + ":" + h);
    });
    var streakNow = $("streak");
    sigParts.push(streakNow ? streakNow.textContent : "");
    var renderSig = sigParts.join("|");
    if (renderSig === youRenderSig && grid.children.length) return;
    youRenderSig = renderSig;
    var periodLabel = youPeriod === "day" ? "اليوم" :
      youPeriod === "month" ? "هذا الشهر" : "هذه السنة";
    var tracker = trackerStats(), wird = wirdStats();
    var khatmah = parse("azkar_khatmah", {}) || {};
    var kidsStars = parse("azkar_kids_stars", 0);
    kidsStars = num(kidsStars && typeof kidsStars === "object" ? kidsStars.stars : kidsStars);
    var sums = sumActivityFields(
      ["tasbeeh", "azkarDone", "azkarTaps", "khatmahPages", "names", "visits"]);
    var gridFrag = document.createDocumentFragment();
    [
      [fmt(sums.tasbeeh), "مرة سبّحت " + periodLabel],
      [fmt(tracker.count), "صلاة صليتها " + periodLabel],
      [fmt(sums.azkarDone), "ذِكر أتممته " + periodLabel],
      [fmt(sums.azkarTaps), "عدّة أذكار " + periodLabel],
      [fmt(wird.count), "هدف ورد أتممته " + periodLabel],
      [fmt(fastingStats()), "يوم صيام " + periodLabel],
      [fmt(sums.khatmahPages), "صفحة ختمة " + periodLabel],
      [fmt(sums.names), "عدّة أسماء الله " + periodLabel],
      [fmt(sums.visits), "صفحة فتحتها " + periodLabel]
    ].forEach(function (pair) { gridFrag.appendChild(statBox(pair[0], pair[1])); });
    grid.textContent = "";
    grid.appendChild(gridFrag);

    var chips = $("youPrayersToday");
    var chipsFrag = document.createDocumentFragment();
    PRAYER_NAMES.forEach(function (p) {
      var chip = document.createElement("span");
      chip.className = "you-prayer-chip" + (tracker.today[p[0]] ? " done" : "");
      chip.textContent = (tracker.today[p[0]] ? "✅ " : "") + p[1];
      chipsFrag.appendChild(chip);
    });
    chips.textContent = "";
    chips.appendChild(chipsFrag);

    var details = $("youStatsDetails");
    var detailsFrag = document.createDocumentFragment();
    var done = typeof doneToday === "function" ? doneToday() : { keys: [] };
    var total = typeof totalItems === "function" ? totalItems() : 129;
    var streakEl = $("streak");
    var quranPos = parse("azkar_quran_pos", null);
    var bookmarks = parse("azkar_quran_bookmarks", []) || [];
    var hadithFavs = parse("azkar_hadith_favs", []) || [];
    var qada = parse("azkar_qada", {}) || {};
    var qadaTotal = Object.keys(qada).reduce(function (s, k) { return s + num(qada[k]); }, 0);
    var tbTotal = 0;
    try {
      var counts = (window.tb && tb.counts) || {};
      tbTotal = Object.keys(counts).reduce(function (s, k) { return s + num(counts[k]); }, 0);
    } catch (e) {}
    [
      ["صلواتك اليوم", tracker.todayNames.length
        ? tracker.todayNames.join("، ") + " (" + tracker.todayNames.length + " من 5)"
        : "لسه ما علّمتش صلاة اليوم — من صفحة الصلاة ← متتبع الصلوات"],
      ["إنجاز أذكار اليوم", done.keys.length + " / " + total + " ذِكرًا"],
      ["سلسلة أيام الذِّكر", (streakEl ? streakEl.textContent : "0") + " يوم متتالٍ"],
      ["ورد اليوم", wird.today + " / " + (wird.goals || 0) + " أهداف"],
      ["الختمة", num(khatmah.pagesDone) + " / 604 صفحة (" +
        Math.round(num(khatmah.pagesDone) / 604 * 100) + "٪)"],
      ["إجمالي عدّ المسبحة الحالي", fmt(tbTotal)],
      ["نجوم الأطفال", fmt(kidsStars) + " ⭐"],
      ["آخر موضع في المصحف", quranPos && quranPos.surah
        ? "سورة " + (((window.SURAHS || [])[quranPos.surah - 1] || {}).name || quranPos.surah) +
          " — آية " + (quranPos.ayah || 1)
        : "لسه ما بدأتش قراءة"],
      ["علامات المصحف وأحاديثك المفضلة", bookmarks.length + " علامة · " +
        hadithFavs.length + " حديث"],
      ["قضاء متبقٍ عليك", qadaTotal ? fmt(qadaTotal) : "لا شيء مسجل"],
      ["آخر ما فتحته", activity.last.length
        ? activity.last.slice(0, 4).map(function (x) { return x.title; }).join("، ")
        : "—"]
    ].forEach(function (pair) { detailsFrag.appendChild(detailRow(pair[0], pair[1])); });
    details.textContent = "";
    details.appendChild(detailsFrag);

    var note = $("youStatsNote");
    if (note) note.textContent = "";
  }
  document.querySelectorAll("[data-you-period]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      youPeriod = btn.getAttribute("data-you-period") || "day";
      document.querySelectorAll("[data-you-period]").forEach(function (b) {
        b.setAttribute("aria-pressed",
          b.getAttribute("data-you-period") === youPeriod ? "true" : "false");
      });
      renderYou();
    });
  });

  /* تصفير الفترة المختارة (اليوم/الشهر/السنة) بتأكيد داخل الصفحة.
     السبب القديم لبقاء التسبيحات: التصفير كان يمسح التخزين ثم يعيد
     التحميل، فعند الخروج يكتب flushActivity نسخة النشاط القديمة في
     الذاكرة فوق المسح، فترجع أرقام النشاط (وأولها التسبيح) كما هي.
     الإصلاح الجذري: نصفر الفترة في الذاكرة والتخزين معًا، ونحفظ فورًا،
     ونعرض فورًا بلا إعادة تحميل، فلا يبقى أي حفظ مؤجل يعيد القديم.
     فترات أخرى والاسم والصورة والمكان والإعدادات والمفضلة والختمة
     ونجوم الأطفال لا تُمس. */
  var resetBtn = $("youStatsResetBtn"), confirmBox = $("youResetConfirm");
  function periodName() {
    return youPeriod === "day" ? "اليوم" :
      youPeriod === "month" ? "هذا الشهر" : "هذه السنة";
  }
  if (resetBtn && confirmBox) {
    resetBtn.addEventListener("click", function () {
      var text = $("youResetConfirmText");
      if (text) text.textContent =
        "متأكد؟ هتتصفر أرقام " + periodName() + " كلها: التسبيح والصلوات " +
        "والأذكار والورد والصيام وباقي أرقام اللوحة فيها، وعدّ المسبحة " +
        "الحالي وإنجاز اليوم. أرقام الفترات التانية واسمك وصورتك ومكانك " +
        "وإعداداتك ومفضلتك والختمة ونجوم الأطفال كما هي.";
      var confirmBtn = $("youResetConfirmBtn");
      if (confirmBtn) confirmBtn.textContent = "نعم، صفّر " + periodName();
      confirmBox.hidden = false;
      confirmBox.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("youResetCancelBtn").addEventListener("click", function () {
      confirmBox.hidden = true;
    });
    $("youResetConfirmBtn").addEventListener("click", function () {
      var prefix = periodPrefix(), label = periodName();
      function safe(fn) { try { fn(); } catch (e) {} }
      function dropPrefixKeys(key, nested) {
        var data = parse(key, null);
        if (!data || typeof data !== "object") return;
        var days = nested ? data.days : data;
        if (!days || typeof days !== "object") return;
        Object.keys(days).forEach(function (k) {
          if (k.indexOf(prefix) === 0) delete days[k];
        });
        store(key, data);
      }
      /* ١) سجل النشاط في الذاكرة نفسه (مصدر التسبيح والأذكار والأسماء
         والزيارات وصفحات الختمة في اللوحة)، مع بقاء seeded حتى لا
         يُعاد زرع العدّ القديم، وحفظ فوري يلغي المؤجل. */
      safe(function () {
        Object.keys(activity.days).forEach(function (k) {
          if (k.indexOf(prefix) === 0) delete activity.days[k];
        });
        activity.seeded = true;
        activityVersion++;
        flushActivity();
      });
      /* ٢) متتبعات الفترة في التخزين: الصلوات والورد والصيام */
      safe(function () { dropPrefixKeys("azkar_prayer_tracker", false); });
      safe(function () { dropPrefixKeys("azkar_daily_wird_v1", true); });
      safe(function () { dropPrefixKeys("azkar_fasting_v1", false); });
      safe(function () { dropPrefixKeys("azkar_fasting", false); });
      /* ٣) أيام الذكر في الفترة (السلسلة تُحسب من الباقي) */
      safe(function () {
        var stats = parse("azkar_stats", null);
        if (stats && Array.isArray(stats.days)) {
          stats.days = stats.days.filter(function (k) {
            return String(k).indexOf(prefix) !== 0;
          });
          if (window.save) window.save("azkar_stats", stats);
          else store("azkar_stats", stats);
        }
      });
      /* ٤) حالة اليوم الحية (اليوم داخل كل فترة): عدّ الأذكار وإنجازها */
      safe(function () {
        if (window.CATS && window.state) {
          window.CATS.forEach(function (c) {
            if (window.state[c.id]) {
              window.state[c.id].counts =
                c.items.map(function () { return 0; });
              window.state[c.id].lastCountAt = 0;
            }
          });
        }
        if (window.saveProgress) window.saveProgress();
        if (window.save)
          window.save("azkar_done_today", { date: todayKey(), keys: [] });
        else store("azkar_done_today", { date: todayKey(), keys: [] });
      });
      /* ٥) المسبحة في الذاكرة: العدّ الحالي وإجمالي كل ذكر، ثم رسمها
         وحفظها من نفس مصدرها حتى لا يرجع رقمها من نسخة قديمة */
      safe(function () {
        if (window.tb) {
          window.tb.count = 0;
          window.tb.counts = {};
          if (window.renderTasbeeh) window.renderTasbeeh();
          else if (window.save) window.save("azkar_tasbeeh", window.tb);
        }
      });
      /* ٦) تفريغ الحفظ المؤجل الآن بالقيم المصفرة نفسها، فلا يكتب
         الإغلاق أو الإخفاء أي قيمة قديمة فوق التصفير */
      safe(function () {
        if (window.flushPendingSaves) window.flushPendingSaves();
      });
      /* ٧) مزامنة الوحدات التي تحتفظ بنسخة في الذاكرة، وعرض فوري */
      safe(function () { if (window.updateStats) window.updateStats(); });
      safe(function () { if (window.render) window.render(false); });
      safe(function () {
        if (window.AzkarFeatures && AzkarFeatures.renderTracker)
          AzkarFeatures.renderTracker();
      });
      safe(function () {
        if (window.DailyWird && DailyWird.refresh) DailyWird.refresh();
      });
      safe(function () {
        if (window.FastingTracker && FastingTracker.refresh)
          FastingTracker.refresh();
      });
      confirmBox.hidden = true;
      youRenderSig = "";
      renderYou();
      safe(function () {
        var msg = "اتصفّرت أرقام " + label + " 🌿 بداية جديدة، تقبّل الله منك";
        if (window.AzkarApp && AzkarApp.toast) AzkarApp.toast(msg);
        else if (window.toast) window.toast(msg);
      });
    });
  }

  /* ---------- الإعدادات داخل أنت ---------- */
  var settingsGo = {
    themes: function () { openThemes(); },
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
      .replace(/[ٱإأآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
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
    add("أنت", "لوحة بياناتك وإحصائيات اليوم والشهر والسنة", "👤",
        function () { Nav.push(baseScreen("you")); }, "احصائيات تسبيح صلوات ورد ختمه صيام");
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
      if (mode === "push" && screen.key !== "home") {
        bump("visits");
        activity.last = [{ title: screen.title || screen.key, at: todayKey() }]
          .concat(activity.last.filter(function (x) {
            return x.title !== (screen.title || screen.key);
          })).slice(0, 8);
        saveActivity();
      }
      renderProfileBits();
      if (screen.view === "you") renderYou();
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
  /* رابط مباشر لصفحة أنت أو البحث (ومنها بعد تصفير البيانات): املأها فورًا */
  if ($("view-you") && $("view-you").classList.contains("show")) renderYou();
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
  window.YouPage = { render: renderYou };
  window.AppSearch = { render: renderSearch, _test: { norm: norm, score: searchScore } };
})();
