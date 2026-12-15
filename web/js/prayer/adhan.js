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
  var WINDOW_MS = 300000;      // نافذة 5 دقائق بعد دخول الوقت (لا نشغّل قبل الوقت أبدًا)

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

  var PRAYERS = [
    { key: "Fajr", name: "الفجر" }, { key: "Dhuhr", name: "الظهر" },
    { key: "Asr", name: "العصر" }, { key: "Maghrib", name: "المغرب" },
    { key: "Isha", name: "العشاء" }
  ];
  // إعداد لكل صلاة: تفعيلها وصوتها وتنبيهها، و«افتراضي» يعني اتباع الإعداد العام
  function defaultPerPrayer() {
    var out = {};
    PRAYERS.forEach(function (p) {
      out[p.key] = { enabled: true, sound: "default", pre: "default" };
    });
    return out;
  }
  function normalizeSettings(raw) {
    var out = { enabled: false, sound: "a9", pre: 15, perPrayer: defaultPerPrayer() };
    if (!raw || typeof raw !== "object") return out;
    out.enabled = !!raw.enabled;
    if (VOICES.some(function (v) { return v.id === raw.sound; })) out.sound = raw.sound;
    if (PRE_OPTIONS.indexOf(Number(raw.pre)) >= 0) out.pre = Number(raw.pre);
    if (raw.perPrayer && typeof raw.perPrayer === "object") {
      PRAYERS.forEach(function (p) {
        var r = raw.perPrayer[p.key];
        if (!r || typeof r !== "object") return;
        out.perPrayer[p.key].enabled = r.enabled !== false;
        if (r.sound === "default" || VOICES.some(function (v) { return v.id === r.sound; })) {
          out.perPrayer[p.key].sound = r.sound;
        }
        if (r.pre === "default" || PRE_OPTIONS.indexOf(Number(r.pre)) >= 0) {
          out.perPrayer[p.key].pre = r.pre === "default" ? "default" : Number(r.pre);
        }
      });
    }
    return out;
  }
  // الإعداد الفعلي لصلاة: العام مفتاح رئيسي، والخاص يتغلب عند اختياره
  function resolvePrayer(cfg, key) {
    var c = normalizeSettings(cfg);
    var per = c.perPrayer[key] || { enabled: true, sound: "default", pre: "default" };
    return {
      enabled: c.enabled && per.enabled,
      sound: per.sound === "default" ? c.sound : per.sound,
      pre: per.pre === "default" ? c.pre : per.pre
    };
  }
  var settings = normalizeSettings(null);
  var ownAudio = null;       // بديل عند غياب AzkarAudio
  var duaBuilt = false;
  var lastStatusKey = "";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function loadSettings() {
    try {
      settings = normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"));
    } catch (e) { settings = normalizeSettings(null); }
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
    if (window.NotificationCenter) window.NotificationCenter.log(title, body, "adhan");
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

  function selectedVoice(soundId) {
    var id = soundId || settings.sound;
    return VOICES.filter(function (v) { return v.id === id; })[0] || VOICES[0];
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
    box.hidden = false;
    box.style.display = "";
  }
  function hideDua() {
    var box = $("duaAfterAdhan");
    if (box) { box.hidden = true; box.style.display = "none"; }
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
    playUrl(selectedVoice(resolvePrayer(settings, prayer.key).sound).url, "adhan:" + prayer.key);
    notify("حان وقت صلاة " + name, "تقبل الله منك — " + (prayer.time || ""));
    toast("حان وقت صلاة " + name);
    // المواقيت والإشعار والدعاء تعمل دون اتصال؛ صوت الأذان وحده يحتاج النت
    setStatus(navigator.onLine === false
      ? "حان وقت صلاة " + name + " — الصوت يحتاج اتصالًا بالإنترنت، ودعاء بعد الأذان معروض بالأسفل."
      : "حان وقت صلاة " + name + " — يُشغَّل الأذان الآن، ودعاء بعد الأذان معروض بالأسفل.", "playing:" + prayer.key);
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
      var cfg = resolvePrayer(settings, prayer.key);
      if (!cfg.enabled) return; // صلاة أوقفها المستخدم من إعدادها الخاص
      var diff = now - prayer.epoch;
      if (diff >= 0 && diff <= WINDOW_MS) {
        if (!firedFlag(prayer, "adhan")) playAdhan(prayer);
      } else if (cfg.pre > 0 && diff < 0 && now >= prayer.epoch - cfg.pre * 60000) {
        if (!firedFlag(prayer, "pre")) preAlert(prayer, now);
      }
    });
  }

  function refreshStatus() {
    if (settings.enabled) setStatus(HONEST_NOTE, "on");
    else setStatus("الأذان التلقائي غير مفعّل. فعّله ليُشغَّل عند دخول وقت الصلاة ما دامت الواجهة غير مغلقة تمامًا.", "off");
  }

  // واجهة إعداد كل صلاة على حدة داخل بطاقة الأذان إن وُجدت الحاوية
  function buildPerPrayer() {
    var host = $("adhanPerPrayer");
    if (!host || host.getAttribute("data-built")) return;
    host.setAttribute("data-built", "1");
    host.className = "adhan-per-prayer";
    var title = document.createElement("h3");
    title.textContent = "إعداد كل صلاة على حدة";
    host.appendChild(title);
    var note = document.createElement("p");
    note.className = "muted small";
    note.setAttribute("data-no-i18n", "");
    note.textContent = "المفتاح العام بالأعلى يشغّل الأذان كله أو يوقفه، وهنا تتحكم في كل صلاة: " +
      "تشغيلها أو إيقافها، وصوتها، وتنبيهها قبل الوقت. «الافتراضي» يتبع الإعداد العام.";
    host.appendChild(note);
    PRAYERS.forEach(function (p) {
      var per = settings.perPrayer[p.key];
      var box = document.createElement("div");
      box.className = "adhan-prayer-row";
      var h = document.createElement("h4");
      h.textContent = "صلاة " + p.name;
      box.appendChild(h);

      var row1 = document.createElement("label");
      row1.className = "plus-row";
      var check = document.createElement("input");
      check.type = "checkbox"; check.checked = per.enabled; check.style.width = "auto";
      check.setAttribute("aria-label", "تشغيل أذان " + p.name);
      check.addEventListener("change", function () {
        settings.perPrayer[p.key].enabled = check.checked;
        saveSettings();
      });
      row1.appendChild(check);
      row1.appendChild(document.createTextNode("تشغيل أذان " + p.name));
      box.appendChild(row1);

      var row2 = document.createElement("div");
      row2.className = "plus-row";
      var soundSel = document.createElement("select");
      soundSel.setAttribute("aria-label", "صوت أذان " + p.name);
      var defOpt = document.createElement("option");
      defOpt.value = "default"; defOpt.textContent = "الصوت الافتراضي العام";
      soundSel.appendChild(defOpt);
      VOICES.forEach(function (v) {
        var o = document.createElement("option");
        o.value = v.id; o.textContent = v.label;
        soundSel.appendChild(o);
      });
      soundSel.value = per.sound;
      soundSel.addEventListener("change", function () {
        settings.perPrayer[p.key].sound = soundSel.value;
        saveSettings();
      });
      var preSel = document.createElement("select");
      preSel.setAttribute("aria-label", "تنبيه قبل صلاة " + p.name);
      var defPre = document.createElement("option");
      defPre.value = "default"; defPre.textContent = "التنبيه الافتراضي العام";
      preSel.appendChild(defPre);
      PRE_OPTIONS.forEach(function (m) {
        var o = document.createElement("option");
        o.value = String(m);
        o.textContent = m === 0 ? "بدون تنبيه" : "قبلها بـ" + m + " دقيقة";
        preSel.appendChild(o);
      });
      preSel.value = String(per.pre);
      preSel.addEventListener("change", function () {
        settings.perPrayer[p.key].pre =
          preSel.value === "default" ? "default" : Number(preSel.value);
        saveSettings();
      });
      row2.appendChild(soundSel);
      row2.appendChild(preSel);
      box.appendChild(row2);
      host.appendChild(box);
    });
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
        if (box && duaBuilt && !box.hidden) { hideDua(); return; }
        showDua();
        toast("دعاء بعد الأذان معروض — لا يوجد تسجيل صوتي مؤكد له بعد، فهو نص للقراءة");
      });
    }

    buildPerPrayer();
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

  return { init: init,
           _test: { normalizeSettings: normalizeSettings, resolvePrayer: resolvePrayer } };
})();
