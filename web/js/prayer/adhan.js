// الأذان التلقائي عند دخول وقت الصلاة + تنبيه قبلها + دعاء بعد الأذان
// - الأصوات من مكتبة Aladhan الموثقة (cdn.aladhan.com/audio/adhans).
// - يعتمد على window.PrayerSchedule() من prayer.js: [{key,name,epoch,time}] للصلوات الخمس.
// - حدّ المتصفح بصراحة: التشغيل التلقائي للصوت قد يتطلب تفاعلًا أولًا مع الصفحة،
//   والتصغير لا يوقفه من جهة الكود، لكن إغلاق الصفحة تمامًا يوقفه؛
//   وليس بديلًا عن تطبيق أذان أصلي والهاتف مقفل.
window.Adhan = (function () {
  "use strict";

  var SETTINGS_KEY = "azkar_adhan";
  var FIRED_KEY = "azkar_adhan_fired";
  var CHECK_MS = 20000;        // فحص كل 20 ثانية
  var WINDOW_MS = 90000;       // نافذة 90 ثانية بعد دخول الوقت (لا نشغّل قبل الوقت أبدًا)

  // a9 موثق في صفحة aladhan.com/download-adhans باسم مشاري راشد العفاسي.
  // الباقي خيارات إضافية من نفس المكتبة دون نسبة لمؤذن لم يثبت اسمه.
  var VOICES = [
    { id: "a9", label: "مشاري راشد العفاسي", url: "https://cdn.aladhan.com/audio/adhans/a9.mp3" },
    { id: "a1", label: "أذان إضافي ١ من مكتبة Aladhan", url: "https://cdn.aladhan.com/audio/adhans/a1.mp3" },
    { id: "a2", label: "أذان إضافي ٢ من مكتبة Aladhan", url: "https://cdn.aladhan.com/audio/adhans/a2.mp3" },
    { id: "a3", label: "أذان إضافي ٣ من مكتبة Aladhan", url: "https://cdn.aladhan.com/audio/adhans/a3.mp3" },
    { id: "a4", label: "أذان إضافي ٤ من مكتبة Aladhan", url: "https://cdn.aladhan.com/audio/adhans/a4.mp3" }
  ];
  var PRE_OPTIONS = [0, 5, 10, 15, 30];

  var DUA_TEXT = "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، " +
    "آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ";
  var DUA_SOURCE = "دعاء بعد الأذان — رواه البخاري";
  // لا يوجد رقم تسجيل حصن مسلم مؤكد لهذا الدعاء في بيانات المشروع، لذا يُعرض نصًا فقط.

  var HONEST_NOTE = "الأذان التلقائي مفعّل. تنبيه: التشغيل التلقائي للصوت قد يتطلب تفاعلًا " +
    "أولًا مع الصفحة (لمس أي زر مثلًا). تصغير التطبيق لا يوقف الصوت من جهة البرنامج، " +
    "وإغلاق الواجهة تمامًا يوقفه؛ وإن أغلقت بيئة العرض الصفحة عند التصغير فقد يفصل رغم ذلك.";

  var settings = { enabled: false, sound: "a9", pre: 0 };
  var ownAudio = null;       // بديل عند غياب AzkarAudio
  var duaBuilt = false;
  var lastStatusKey = "";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function loadSettings() {
    try {
      var s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (s) {
        settings.enabled = !!s.enabled;
        if (VOICES.some(function (v) { return v.id === s.sound; })) settings.sound = s.sound;
        if (PRE_OPTIONS.indexOf(Number(s.pre)) >= 0) settings.pre = Number(s.pre);
      }
    } catch (e) {}
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  // سجل منع التكرار: { "YYYY-MM-DD:Fajr": {adhan:true, pre:true}, ... }
  // يُنظَّف من الأيام الأقدم من أمس حتى لا يكبر بلا حد.
  function loadFired() {
    try {
      var f = JSON.parse(localStorage.getItem(FIRED_KEY) || "null");
      return (f && typeof f === "object") ? f : {};
    } catch (e) { return {}; }
  }
  function saveFired(fired) {
    var cutoff = dateKey(new Date(Date.now() - 86400000)); // أمس
    Object.keys(fired).forEach(function (k) {
      if (k.slice(0, 10) < cutoff) delete fired[k];
    });
    try { localStorage.setItem(FIRED_KEY, JSON.stringify(fired)); } catch (e) {}
  }
  function firedFlag(prayer, kind) {
    var fired = loadFired();
    var rec = fired[dateKey(new Date(prayer.epoch)) + ":" + prayer.key];
    return !!(rec && rec[kind]);
  }
  function markFired(prayer, kind) {
    var fired = loadFired();
    var k = dateKey(new Date(prayer.epoch)) + ":" + prayer.key;
    if (!fired[k]) fired[k] = {};
    fired[k][kind] = true;
    saveFired(fired);
  }

  function setStatus(text, key) {
    if (key && key === lastStatusKey) return;
    lastStatusKey = key || "";
    var el = $("adhanStatus");
    if (el) el.textContent = text;
  }
  function toast(msg) {
    if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(msg);
  }
  function notify(title, body) {
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body: body });
        return true;
      }
    } catch (e) {}
    return false;
  }
  function requestNotifyPermission() {
    try {
      if ("Notification" in window && Notification.permission === "default") {
        var p = Notification.requestPermission();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }

  function selectedVoice() {
    return VOICES.filter(function (v) { return v.id === settings.sound; })[0] || VOICES[0];
  }

  function showDua() {
    var box = $("duaAfterAdhan");
    if (!box) return;
    if (!duaBuilt) {
      box.textContent = "";
      var title = document.createElement("p");
      title.textContent = DUA_SOURCE;
      var text = document.createElement("p");
      text.textContent = "«" + DUA_TEXT + "»";
      box.appendChild(title);
      box.appendChild(text);
      duaBuilt = true;
    }
    box.style.display = "";
  }
  function hideDua() {
    var box = $("duaAfterAdhan");
    if (box) box.style.display = "none";
  }

  // تشغيل رابط صوتي: عبر AzkarAudio إن وجد، وإلا عنصر Audio خاص بهذا الموديول.
  function playUrl(url, key) {
    if (window.AzkarAudio && window.AzkarAudio.playQueue) {
      if (window.AzkarAudio.playQueue([url], key)) return true;
    }
    try {
      if (!ownAudio) {
        ownAudio = new Audio(); ownAudio.preload = "auto";
        // تحكم النظام أثناء التصغير حيث تسمح البيئة، من غير وعد باستمرار مضمون.
        try {
          if ("mediaSession" in navigator) {
            if ("MediaMetadata" in window) {
              navigator.mediaSession.metadata = new MediaMetadata({
                title: "الأذان", artist: selectedVoice().label, album: "الأذكار والمصحف"
              });
            }
            navigator.mediaSession.setActionHandler("pause", function () { ownAudio.pause(); });
            navigator.mediaSession.setActionHandler("play", function () { ownAudio.play(); });
            navigator.mediaSession.setActionHandler("stop", stopAdhan);
          }
        } catch (e) {}
      }
      ownAudio.src = url;
      var p = ownAudio.play();
      if (p && p.catch) p.catch(function () {
        setStatus("تعذر تشغيل الأذان تلقائيًا — قد يمنع المتصفح الصوت قبل أي تفاعل مع الصفحة. " +
          "المس أي زر في الصفحة ثم جرّب زر المعاينة.", "blocked");
      });
      return true;
    } catch (e) { return false; }
  }

  function stopAdhan() {
    if (window.AzkarAudio && window.AzkarAudio.stop) {
      // لا نوقف تلاوة/ذكرًا آخر لا علاقة له بالأذان إن أمكن معرفة ما يُشغَّل الآن
      var cur = window.AzkarAudio.currentKey ? window.AzkarAudio.currentKey() : null;
      if (!cur || String(cur).indexOf("adhan:") === 0) window.AzkarAudio.stop();
    }
    if (ownAudio) {
      try { ownAudio.pause(); ownAudio.removeAttribute("src"); ownAudio.load(); } catch (e) {}
    }
  }

  function playAdhan(prayer) {
    // التسجيل قبل التشغيل: يمنع إعادة المحاولة كل 20 ثانية (والتشغيل/الإيقاف المتناوب)
    markFired(prayer, "adhan");
    var name = prayer.name || prayer.key;
    showDua(); // يظهر الدعاء فورًا ليُقرأ بعد انتهاء الأذان
    playUrl(selectedVoice().url, "adhan:" + prayer.key);
    notify("حان وقت صلاة " + name, "تقبل الله منك — " + (prayer.time || ""));
    toast("حان وقت صلاة " + name);
    setStatus("حان وقت صلاة " + name + " — يُشغَّل الأذان الآن، ودعاء بعد الأذان معروض بالأسفل.", "playing:" + prayer.key);
  }

  function preAlert(prayer, now) {
    markFired(prayer, "pre");
    var name = prayer.name || prayer.key;
    var mins = Math.max(1, Math.ceil((prayer.epoch - now) / 60000));
    var msg = "بقي نحو " + mins + (mins === 1 ? " دقيقة" : mins === 2 ? " دقيقتين" : " دقائق") +
      " على صلاة " + name + (prayer.time ? " (" + prayer.time + ")" : "");
    notify("تنبيه قبل الصلاة", msg);
    toast(msg);
  }

  function schedule() {
    try {
      if (typeof window.PrayerSchedule !== "function") return null;
      var rows = window.PrayerSchedule();
      if (!rows || !rows.length) return null;
      return rows.filter(function (r) {
        return r && r.key && typeof r.epoch === "number" && isFinite(r.epoch);
      });
    } catch (e) { return null; }
  }

  function tick() {
    if (!settings.enabled) return;
    var rows = schedule();
    if (!rows || !rows.length) {
      setStatus("الأذان التلقائي مفعّل، بانتظار مواقيت الصلاة… " + HONEST_NOTE, "waiting");
      return;
    }
    var now = Date.now();
    rows.forEach(function (prayer) {
      var diff = now - prayer.epoch;
      if (diff >= 0 && diff <= WINDOW_MS) {
        if (!firedFlag(prayer, "adhan")) playAdhan(prayer);
      } else if (settings.pre > 0 && diff < 0 && now >= prayer.epoch - settings.pre * 60000) {
        if (!firedFlag(prayer, "pre")) preAlert(prayer, now);
      }
    });
  }

  function refreshStatus() {
    if (settings.enabled) setStatus(HONEST_NOTE, "on");
    else setStatus("الأذان التلقائي غير مفعّل. فعّله ليُشغَّل عند دخول وقت الصلاة ما دامت الواجهة غير مغلقة تمامًا.", "off");
  }

  function init() {
    loadSettings();

    var enabledEl = $("adhanEnabled");
    var selectEl = $("adhanSelect");
    var preEl = $("prePrayerSelect");
    var previewBtn = $("adhanPreviewBtn");
    var stopBtn = $("adhanStopBtn");
    var duaBtn = $("duaAfterAdhanBtn");

    if (selectEl) {
      selectEl.textContent = "";
      VOICES.forEach(function (v) {
        var opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = v.label;
        selectEl.appendChild(opt);
      });
      selectEl.value = settings.sound;
      selectEl.addEventListener("change", function () {
        settings.sound = selectEl.value;
        saveSettings();
      });
    }
    if (preEl) {
      if (!preEl.options || !preEl.options.length) {
        PRE_OPTIONS.forEach(function (m) {
          var opt = document.createElement("option");
          opt.value = String(m);
          opt.textContent = m === 0 ? "بدون تنبيه قبل الصلاة" : "قبل الصلاة بـ" + m + " دقيقة";
          preEl.appendChild(opt);
        });
      }
      preEl.value = String(settings.pre);
      preEl.addEventListener("change", function () {
        var v = Number(preEl.value);
        settings.pre = PRE_OPTIONS.indexOf(v) >= 0 ? v : 0;
        saveSettings();
      });
    }
    if (enabledEl) {
      enabledEl.checked = settings.enabled;
      enabledEl.addEventListener("change", function () {
        settings.enabled = !!enabledEl.checked;
        saveSettings();
        if (settings.enabled) {
          requestNotifyPermission();
          refreshStatus();
          tick();
        } else {
          refreshStatus();
        }
      });
    }
    if (previewBtn) {
      previewBtn.addEventListener("click", function () {
        // إيقاف أي معاينة سابقة أولًا حتى لا يستأنف الصوت القديم عند تغيير الاختيار
        stopAdhan();
        playUrl(selectedVoice().url, "adhan:preview");
        setStatus("معاينة: " + selectedVoice().label + " — اضغط «إيقاف» لإنهائها.", "preview");
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", function () {
        stopAdhan();
        refreshStatus();
      });
    }
    if (duaBtn) {
      duaBtn.addEventListener("click", function () {
        var box = $("duaAfterAdhan");
        if (box && duaBuilt && box.style.display !== "none") { hideDua(); return; }
        showDua();
        toast("دعاء بعد الأذان معروض — لا يوجد تسجيل صوتي مؤكد له بعد، فهو نص للقراءة");
      });
    }

    hideDua();
    refreshStatus();
    setInterval(tick, CHECK_MS);
    // التصغير/الإخفاء: لا نوقف الأذان؛ نفحص المواعيد فقط عند الرجوع للواجهة.
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) tick();
    });
    // الإغلاق التام فقط يوقف صوت الأذان الاحتياطي أيضًا.
    window.addEventListener("pagehide", stopAdhan);
    window.addEventListener("beforeunload", stopAdhan);
    tick();
  }

  return { init: init };
})();
