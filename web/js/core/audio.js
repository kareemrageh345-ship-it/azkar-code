// الصوت الحقيقي فقط — لا قراءة آلية (TTS):
// - القرآن والأذكار القرآنية: تلاوة القارئ المختار آية بآية من everyayah.com
// - الأدعية والأذكار غير القرآنية: تسجيلات «حصن المسلم» البشرية (حمد الدريهم) من hisnmuslim.com
window.AzkarAudio = (function () {
  "use strict";
  var RECITERS = [
    { id: "dussary", name: "ياسر الدوسري", folder: "Yasser_Ad-Dussary_128kbps" },
    { id: "alafasy", name: "مشاري راشد العفاسي", folder: "Alafasy_128kbps" },
    { id: "sudais", name: "عبد الرحمن السديس", folder: "Abdurrahmaan_As-Sudais_192kbps" },
    { id: "muaiqly", name: "ماهر المعيقلي", folder: "MaherAlMuaiqly128kbps" },
    { id: "ghamdi", name: "سعد الغامدي", folder: "Ghamadi_40kbps" },
    { id: "abdulbasit", name: "عبد الباسط عبد الصمد", folder: "Abdul_Basit_Murattal_192kbps" },
    { id: "minshawy", name: "محمد صديق المنشاوي", folder: "Minshawy_Murattal_128kbps" },
    { id: "husary", name: "محمود خليل الحصري", folder: "Husary_128kbps" },
    { id: "hudhaify", name: "علي الحذيفي", folder: "Hudhaify_128kbps" },
    { id: "fares", name: "فارس عباد", folder: "Fares_Abbad_64kbps" }
  ];
  var KEY = "azkar_reciter";
  var reciter = RECITERS[0];
  try {
    var saved = localStorage.getItem(KEY);
    var found = RECITERS.filter(function (r) { return r.id === saved; })[0];
    if (found) reciter = found;
  } catch (e) {}

  var audio = null;          // عنصر Audio واحد فقط
  var queue = [];            // روابط متسلسلة (آيات)
  var qIndex = 0;
  var playing = false;
  var currentKey = null;     // مفتاح ما يُشغَّل الآن لتمييز الزر
  var stateListeners = [];   // مستمعو حالة الصوت: الواجهة الرئيسية والأدعية المصنفة وغيرهما
  var onTrack = null;        // callback(index) عند بدء كل مقطع (لتمييز الآية)
  var pausedByClose = false; // أوقفناه لأن الواجهة أُغلقت تمامًا، لا لأنها صُغّرت
  var pageClosing = false;   // يمنع بدء مقطع جديد أثناء إغلاق الصفحة
  var currentTitle = "الأذكار والمصحف";
  var CLOSE_STATE_KEY = "azkar_audio_close_state";
  var RATE_KEY = "azkar_playback_rate";
  var playbackRate = 1; // سرعة التلاوة: 0.5 إلى 2
  try {
    var savedRate = Number(localStorage.getItem(RATE_KEY));
    if (isFinite(savedRate) && savedRate >= 0.5 && savedRate <= 2) playbackRate = savedRate;
  } catch (e) {}
  var sleepTimer = null, sleepEndsAt = 0; // مؤقت النوم: إيقاف الصوت بعد مدة يختارها المستخدم

  function pad3(n) { return String(n).padStart(3, "0"); }
  function ayahUrl(surah, ayah) {
    return "https://everyayah.com/data/" + reciter.folder + "/" + pad3(surah) + pad3(ayah) + ".mp3";
  }
  function hisnUrl(id) { return "https://www.hisnmuslim.com/audio/ar/" + id + ".mp3"; }

  // keyOverride يمرّر مفتاح الصوت الذي توقف فعلًا، لأن stop يصفّر currentKey قبل الإشعار.
  function emit(state, msg, keyOverride) {
    var k = keyOverride !== undefined ? keyOverride : currentKey;
    stateListeners.slice().forEach(function (cb) {
      try { cb(state, msg, k); } catch (e) {}
    });
  }
  // تسجيل مستمع إضافي بلا إلغاء مستمع الواجهة الرئيسية، ويعيد دالة إلغاء التسجيل.
  function onState(cb) {
    if (typeof cb !== "function") return function () {};
    if (stateListeners.indexOf(cb) === -1) stateListeners.push(cb);
    return function () {
      var i = stateListeners.indexOf(cb);
      if (i !== -1) stateListeners.splice(i, 1);
    };
  }

  // نية كريم بعد التصحيح: التصغير/الإخفاء لا يوقف الصوت، والإغلاق التام فقط يوقفه.
  // لذلك لا نستمع هنا إلى visibilitychange أو blur أو freeze بقصد الإيقاف.
  function saveCloseState() {
    if (window.__azkarFactoryResetting) return; // بدء من جديد: لا نعيد حفظ شيء
    try {
      localStorage.setItem(CLOSE_STATE_KEY, JSON.stringify({
        key: currentKey, index: qIndex, title: currentTitle,
        time: audio ? Math.floor(audio.currentTime || 0) : 0,
        savedAt: Date.now()
      }));
    } catch (e) {}
  }

  // Media Session تساعد النظام على إبقاء الصوت والتحكم فيه أثناء التصغير،
  // لكنها لا تضمن الخلفية إن أغلقت بيئة العرض الصفحة نفسها.
  function updateMediaSession(state) {
    try {
      if (!("mediaSession" in navigator)) return;
      if (state === "none") {
        navigator.mediaSession.playbackState = "none";
        navigator.mediaSession.metadata = null;
        return;
      }
      if (typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTitle,
          artist: String(currentKey || "").indexOf("adhan:") === 0 ? "الأذان" :
            String(currentKey || "").indexOf("topic-dua:") === 0 ? "تسجيل حصن المسلم (حمد الدريهم)" :
            "الشيخ " + reciter.name,
          album: "الأذكار والمصحف"
        });
      }
      navigator.mediaSession.playbackState = state;
    } catch (e) {}
  }
  function setMediaHandler(action, handler) {
    try { navigator.mediaSession.setActionHandler(action, handler); } catch (e) {}
  }
  function installMediaHandlers() {
    if (!("mediaSession" in navigator)) return;
    setMediaHandler("play", function () {
      if (!audio || !queue.length || pageClosing) return;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { emit("error", "تعذر التشغيل"); });
    });
    setMediaHandler("pause", function () { if (audio) audio.pause(); });
    setMediaHandler("stop", stop);
    setMediaHandler("nexttrack", function () {
      if (qIndex < queue.length - 1) { qIndex++; playCurrent(); }
    });
    setMediaHandler("previoustrack", function () {
      if (qIndex > 0) { qIndex--; playCurrent(); }
    });
  }

  // الإغلاق التام فقط: نحفظ الموضع ونوقف، ولا نشغّل تلقائيًا عند إعادة الفتح.
  function pauseForClose() {
    if (pageClosing) return;
    pageClosing = true;
    if (!audio || !currentKey) { updateMediaSession("none"); return; }
    saveCloseState();
    pausedByClose = true;
    playing = false;
    try { audio.pause(); } catch (e) {}
    updateMediaSession("none");
    emit("paused", "توقف الصوت عند إغلاق الواجهة، اضغط استئناف عند إعادة فتحها");
  }
  window.addEventListener("pagehide", pauseForClose);
  window.addEventListener("beforeunload", pauseForClose);
  // الرجوع/التقدم بزر الهاتف أو المتصفح تنقّل بين الصفحات فيقف أي صوت،
  // ومنه الأدعية المصنفة لأنها مسجلة هنا. التصغير لا يطلق popstate فيكمل الصوت.
  window.addEventListener("popstate", function () { stop(); });
  // إن عادت الصفحة من ذاكرة المتصفح، نبقى متوقفين حتى يضغط المستخدم بنفسه.
  window.addEventListener("pageshow", function () { pageClosing = false; });

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "auto";
    audio.playbackRate = playbackRate;
    installMediaHandlers();
    audio.addEventListener("ended", function () {
      if (qIndex < queue.length - 1) { qIndex++; playCurrent(); }
      else { playing = false; pausedByClose = false; updateMediaSession("none"); emit("ended"); }
    });
    audio.addEventListener("error", function () {
      playing = false;
      emit("error", navigator.onLine ? "تعذر تشغيل الصوت، حاول مرة أخرى" :
        "الصوت يحتاج اتصالًا بالإنترنت");
    });
    audio.addEventListener("waiting", function () { emit("loading", "جارٍ تحميل الصوت…"); });
    audio.addEventListener("playing", function () { playing = true; pausedByClose = false; updateMediaSession("playing"); emit("playing"); });
    audio.addEventListener("pause", function () { playing = false; if (!pageClosing) updateMediaSession("paused"); emit("paused"); });
    return audio;
  }

  function playCurrent() {
    // التصغير لا يمنع المقطع التالي؛ الإغلاق التام وحده يمنع بدء أي مقطع جديد.
    if (pageClosing) return;
    var a = ensureAudio();
    a.playbackRate = playbackRate; // السرعة المختارة تسري على كل آية تالية
    a.src = queue[qIndex];
    if (onTrack) onTrack(qIndex);
    emit("loading", "جارٍ تحميل الصوت…");
    var p = a.play();
    if (p && p.catch) p.catch(function () {
      playing = false;
      emit("error", navigator.onLine ? "تعذر تشغيل الصوت، حاول مرة أخرى" :
        "الصوت يحتاج اتصالًا بالإنترنت");
    });
  }

  function defaultTitle(key) {
    var parts = String(key || "").split(":");
    if (parts[0] === "quran") return "سورة رقم " + (parts[1] || "") + " — المصحف الكريم";
    if (parts[0] === "hifz") return "وضع الحفظ والتسميع";
    if (parts[0] === "adhan") return "الأذان";
    if (parts[0] === "topic-dua") return "أدعية مصنفة";
    return "الأذكار والمصحف";
  }

  // تشغيل قائمة روابط متسلسلة بمفتاح تعريف (لتمييز الزر/الموضع)
  function playQueue(urls, key, trackCb, title) {
    if (!urls || !urls.length) return false;
    // نفس المحتوى أثناء التشغيل = إيقاف مؤقت/استئناف
    if (currentKey === key && audio && queue.length) {
      if (playing) { audio.pause(); return true; }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { emit("error", "تعذر التشغيل"); });
      return true;
    }
    // الصوت بث بالنت فقط بطلب كريم ولا يُحمَّل: دون اتصال رسالة بسيطة فورًا
    // بلا تعليق أو خطأ تقني، وباقي البرنامج يكمل عادي.
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      emit("error", "الصوت يحتاج اتصالًا بالإنترنت", key);
      return true;
    }
    stop();
    pageClosing = false;
    queue = urls.slice(); qIndex = 0; currentKey = key; onTrack = trackCb || null;
    currentTitle = title || defaultTitle(key);
    playCurrent();
    return true;
  }

  function stop() {
    var stoppedKey = currentKey;
    if (audio) { try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (e) {} }
    queue = []; qIndex = 0; playing = false; pausedByClose = false; currentKey = null; onTrack = null; currentTitle = "الأذكار والمصحف"; updateMediaSession("none");
    try { localStorage.removeItem(CLOSE_STATE_KEY); } catch (e) {}
    emit("stopped", null, stoppedKey);
  }

  // تشغيل ذكر من البيانات: قرآني بصوت القارئ، وغيره بتسجيل حصن المسلم
  function playItem(item, key) {
    if (!item || !item.audio) return false;
    if (item.audio.quran) {
      return playQueue(item.audio.quran.map(function (sa) { return ayahUrl(sa[0], sa[1]); }), key);
    }
    if (item.audio.hisn) return playQueue([hisnUrl(item.audio.hisn)], key);
    return false;
  }

  function sourceLabel(item) {
    if (!item || !item.audio) return "";
    if (item.audio.quran) return "🎙️ تلاوة الشيخ " + reciter.name;
    return "🎙️ تسجيل حصن المسلم (حمد الدريهم)";
  }

  function setReciter(id) {
    var r = RECITERS.filter(function (x) { return x.id === id; })[0];
    if (!r) return reciter;
    var changed = r.id !== reciter.id;
    reciter = r;
    try { localStorage.setItem(KEY, id); } catch (e) {}
    if (changed) stop(); // يؤثر فورًا: الإيقاف الحالي والتشغيل التالي بالصوت الجديد
    return reciter;
  }

  // سرعة التلاوة: تُحفظ وتسري فورًا على ما يُشغَّل الآن وما بعده.
  function setPlaybackRate(rate) {
    var r = Number(rate);
    if (!isFinite(r)) return playbackRate;
    playbackRate = Math.max(0.5, Math.min(2, r));
    try { localStorage.setItem(RATE_KEY, String(playbackRate)); } catch (e) {}
    if (audio) audio.playbackRate = playbackRate;
    return playbackRate;
  }
  // مؤقت النوم: بعد الدقائق المختارة يقف الصوت (0 = إلغاء). لا يعيد التشغيل وحده.
  function setSleepTimer(minutes, onDone) {
    if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
    sleepEndsAt = 0;
    var m = Number(minutes);
    if (!isFinite(m) || m <= 0) return 0;
    m = Math.min(480, m);
    sleepEndsAt = Date.now() + m * 60000;
    sleepTimer = setTimeout(function () {
      sleepTimer = null; sleepEndsAt = 0;
      stop();
      emit("sleep", "انتهى مؤقت النوم، توقف الصوت");
      if (typeof onDone === "function") onDone();
    }, m * 60000);
    return sleepEndsAt;
  }

  return {
    RECITERS: RECITERS,
    reciter: function () { return reciter; },
    setReciter: setReciter,
    ayahUrl: ayahUrl,
    hisnUrl: hisnUrl,
    playQueue: playQueue,
    playItem: playItem,
    stop: stop,
    sourceLabel: sourceLabel,
    isPlaying: function () { return playing; },
    pausedByClose: function () { return pausedByClose; },
    pauseForClose: pauseForClose,
    currentKey: function () { return currentKey; },
    onState: onState,
    playbackRate: function () { return playbackRate; },
    setPlaybackRate: setPlaybackRate,
    setSleepTimer: setSleepTimer,
    sleepEndsAt: function () { return sleepEndsAt; }
  };
})();
