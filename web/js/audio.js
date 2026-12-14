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
  var onState = null;        // callback(state) لتحديث الواجهة
  var onTrack = null;        // callback(index) عند بدء كل مقطع (لتمييز الآية)
  var pausedByExit = false;  // أوقفناه لأن المستخدم خرج من الواجهة
  var EXIT_STATE_KEY = "azkar_audio_exit_state";

  function pad3(n) { return String(n).padStart(3, "0"); }
  function ayahUrl(surah, ayah) {
    return "https://everyayah.com/data/" + reciter.folder + "/" + pad3(surah) + pad3(ayah) + ".mp3";
  }
  function hisnUrl(id) { return "https://www.hisnmuslim.com/audio/ar/" + id + ".mp3"; }

  function emit(state, msg) { if (onState) onState(state, msg, currentKey); }

  // نية كريم واضحة: الصوت يقف عند الخروج، ولا يعمل في الخلفية.
  // نحفظ الموضع فقط ليعرف المستخدم أين توقف، ولا نشغّل شيئًا عند الرجوع إلا بضغطته.
  function saveExitState() {
    try {
      localStorage.setItem(EXIT_STATE_KEY, JSON.stringify({
        key: currentKey, index: qIndex,
        time: audio ? Math.floor(audio.currentTime || 0) : 0,
        savedAt: Date.now()
      }));
    } catch (e) {}
  }
  function pauseForExit() {
    if (!audio || !currentKey) return;
    saveExitState();
    pausedByExit = true;
    playing = false;
    try { audio.pause(); } catch (e) {}
    // لا Media Session ولا تشغيل خلفية: نمسح حالة الوسائط إن وجدت من أي نسخة سابقة.
    try {
      if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "none";
        navigator.mediaSession.metadata = null;
      }
    } catch (e) {}
    emit("paused", "توقف الصوت عند الخروج من الواجهة، اضغط استئناف عند الرجوع");
  }
  // الخروج قد يظهر كإخفاء صفحة أو إغلاق/تنقل أو فقدان تركيز النافذة.
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseForExit();
  });
  window.addEventListener("pagehide", pauseForExit);
  window.addEventListener("freeze", pauseForExit);
  window.addEventListener("blur", function () {
    // مهلة قصيرة حتى لا نوقف الصوت عند فتح قائمة اختيار عابرة داخل الصفحة.
    setTimeout(function () { if (!document.hasFocus()) pauseForExit(); }, 0);
  });

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("ended", function () {
      if (qIndex < queue.length - 1) { qIndex++; playCurrent(); }
      else { playing = false; pausedByExit = false; emit("ended"); }
    });
    audio.addEventListener("error", function () {
      playing = false;
      emit("error", navigator.onLine ? "تعذر تشغيل الصوت، حاول مرة أخرى" :
        "لا يوجد اتصال بالإنترنت، الصوت يحتاج اتصالًا");
    });
    audio.addEventListener("waiting", function () { emit("loading", "جارٍ تحميل الصوت…"); });
    audio.addEventListener("playing", function () { playing = true; pausedByExit = false; emit("playing"); });
    audio.addEventListener("pause", function () { if (playing) { playing = false; emit("paused"); } });
    return audio;
  }

  function playCurrent() {
    // إن خرج المستخدم أثناء التحميل/بين آيتين، لا نبدأ المقطع التالي في الخلفية.
    if (document.hidden) { pauseForExit(); return; }
    var a = ensureAudio();
    a.src = queue[qIndex];
    if (onTrack) onTrack(qIndex);
    emit("loading", "جارٍ تحميل الصوت…");
    var p = a.play();
    if (p && p.catch) p.catch(function () {
      playing = false;
      emit("error", navigator.onLine ? "تعذر تشغيل الصوت، حاول مرة أخرى" :
        "لا يوجد اتصال بالإنترنت، الصوت يحتاج اتصالًا");
    });
  }

  // تشغيل قائمة روابط متسلسلة بمفتاح تعريف (لتمييز الزر/الموضع)
  function playQueue(urls, key, trackCb) {
    if (!urls || !urls.length) return false;
    // نفس المحتوى أثناء التشغيل = إيقاف مؤقت/استئناف
    if (currentKey === key && audio && queue.length) {
      if (playing) { audio.pause(); return true; }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { emit("error", "تعذر التشغيل"); });
      return true;
    }
    stop();
    queue = urls.slice(); qIndex = 0; currentKey = key; onTrack = trackCb || null;
    playCurrent();
    return true;
  }

  function stop() {
    if (audio) { try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (e) {} }
    queue = []; qIndex = 0; playing = false; pausedByExit = false; currentKey = null; onTrack = null;
    try { localStorage.removeItem(EXIT_STATE_KEY); } catch (e) {}
    emit("stopped");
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
    pausedByExit: function () { return pausedByExit; },
    pauseForExit: pauseForExit,
    currentKey: function () { return currentKey; },
    onState: function (cb) { onState = cb; }
  };
})();
