// أصوات التطبيق الداخلية فقط: تُولَّد بـWebAudio داخل الجهاز،
// بلا ملفات صوت وبلا خادم وبلا نت، فحجمها من حجم الكود نفسه.
// هادئة ورزينة كالنسمة: نقرة حبة سبحة، رنة إتمام خفيفة، ونسمة تنقل زجاجية.
window.AppSounds = (function () {
  "use strict";
  var KEY = "azkar_app_sounds_v1";
  var settings = load();
  var ctx = null;
  var master = null;
  var interacted = false;
  var lastPlayed = {};

  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) saved = {};
    return {
      enabled: saved.enabled !== false,
      tasbih: saved.tasbih !== false,
      navigation: saved.navigation !== false,
      completion: saved.completion !== false,
      volume: Math.min(1, Math.max(0, isFinite(Number(saved.volume)) ? Number(saved.volume) : 0.55))
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {}
  }
  function categoryOf(name) {
    if (name === "tasbih") return "tasbih";
    if (name === "nav" || name === "open" || name === "back") return "navigation";
    return "completion";
  }
  function allowed(name) {
    return settings.enabled && settings[categoryOf(name)] && settings.volume > 0;
  }
  // لا صوت فوق تلاوة أو أذان أو أي تسجيل يعمل الآن.
  // مجموعات حية مخزنة: لا بحث في الصفحة كلها مع كل عدّة مسبحة.
  var audioEls = null, videoEls = null;
  function sacredAudioPlaying() {
    try {
      if (window.AzkarAudio && window.AzkarAudio.isPlaying()) return true;
      if (!audioEls) {
        audioEls = document.getElementsByTagName("audio");
        videoEls = document.getElementsByTagName("video");
      }
      var i;
      for (i = 0; i < audioEls.length; i++) {
        if (!audioEls[i].paused && !audioEls[i].ended) return true;
      }
      for (i = 0; i < videoEls.length; i++) {
        if (!videoEls[i].paused && !videoEls[i].ended) return true;
      }
    } catch (e) {}
    return false;
  }
  function ensureContext() {
    if (!interacted) return null; // لا يبدأ قبل أول تفاعل من المستخدم
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    var gain = settings.volume * 0.32; // سقف هادئ دائمًا
    if (master.gain.value !== gain) master.gain.value = gain;
    return ctx;
  }
  function tone(freq, start, dur, gain, type, glideTo) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var t = ctx.currentTime + start;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.03);
  }
  // مخزن نسمة واحد يعاد استعماله: لا تخصيص ولا ملء عينات مع كل عدّة.
  var breezeBuffer = null;
  function breeze(start, dur, gain, freq) {
    // نسمة هواء: ضجيج قصير جدًا مرشح، لا ملف صوت.
    if (!breezeBuffer) {
      var len = Math.max(1, Math.floor(ctx.sampleRate * 0.3));
      breezeBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = breezeBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var fade = Math.sin(Math.PI * i / len);
        data[i] = (Math.random() * 2 - 1) * fade;
      }
    }
    var src = ctx.createBufferSource(); src.buffer = breezeBuffer;
    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass"; filter.frequency.value = freq || 1400; filter.Q.value = 0.8;
    var g = ctx.createGain();
    var t = ctx.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.03);
  }
  function render(name) {
    if (name === "tasbih") {          // حبة سبحة ونسمة خفيفة
      tone(1180, 0, 0.075, 0.16, "sine", 760);
      breeze(0, 0.07, 0.025, 2100);
    } else if (name === "complete") { // رنة إتمام الهدف
      tone(880, 0, 0.34, 0.16); tone(1318.5, 0.09, 0.42, 0.13);
      tone(1760, 0.18, 0.5, 0.08); breeze(0, 0.28, 0.018, 1200);
    } else if (name === "nav") {      // تنقل زجاجي بين الصفحات الثلاث
      tone(740, 0, 0.16, 0.09, "sine", 1046.5); breeze(0, 0.14, 0.02, 1600);
    } else if (name === "open") {
      tone(659.3, 0, 0.14, 0.075, "sine", 987.8);
    } else if (name === "back") {
      tone(987.8, 0, 0.14, 0.07, "sine", 659.3);
    } else {                          // حفظ وتأكيد موقع وإتمام ذكر
      tone(784, 0, 0.22, 0.11); tone(1174.7, 0.08, 0.3, 0.09);
    }
  }
  function play(name) {
    if (!allowed(name) || sacredAudioPlaying()) return false;
    var now = Date.now();
    // نقرات المسبحة المتقاربة جدًا تندمج في واحدة فلا تتراكم ولا تحجز العدّ
    var minGap = name === "tasbih" ? 40 : 45;
    if (lastPlayed[name] && now - lastPlayed[name] < minGap) return false;
    if (!ensureContext()) return false;
    lastPlayed[name] = now;
    try { render(name); return true; } catch (e) { return false; }
  }

  function setSetting(key, value) {
    if (!(key in settings)) return settings;
    settings[key] = key === "volume"
      ? Math.min(1, Math.max(0, Number(value) || 0)) : !!value;
    save(); paintControls();
    return settings;
  }

  // ---------- واجهة التحكم: علامة المسبحة وقسم الإعدادات ----------
  function paintControls() {
    var mute = document.getElementById("tbSoundMuteBtn");
    if (mute) {
      var on = settings.enabled && settings.tasbih;
      mute.textContent = on ? "🔊" : "🔇";
      mute.setAttribute("aria-pressed", on ? "true" : "false");
      mute.setAttribute("aria-label", on ? "كتم صوت المسبحة" : "تشغيل صوت المسبحة");
      mute.title = on ? "كتم صوت المسبحة" : "تشغيل صوت المسبحة";
    }
    [["appSoundEnabled", "enabled"], ["appSoundTasbih", "tasbih"],
     ["appSoundNavigation", "navigation"], ["appSoundCompletion", "completion"]]
      .forEach(function (pair) {
        var input = document.getElementById(pair[0]);
        if (input) input.checked = !!settings[pair[1]];
      });
    var volume = document.getElementById("appSoundVolume");
    if (volume && document.activeElement !== volume) volume.value = Math.round(settings.volume * 100);
  }
  function switchRow(id, label, hint) {
    return '<label class="app-sound-row"><span><strong>' + label + '</strong>' +
      '<small>' + hint + '</small></span>' +
      '<input id="' + id + '" type="checkbox" role="switch"></label>';
  }
  function buildControls() {
    // علامة صغيرة جنب زر العد في المسبحة: كتم/تشغيل فوري.
    var counter = document.getElementById("tbBtn");
    if (counter && !document.getElementById("tbSoundMuteBtn")) {
      var mute = document.createElement("button");
      mute.id = "tbSoundMuteBtn"; mute.type = "button"; mute.className = "tb-sound-mute";
      counter.parentNode.insertBefore(mute, counter.nextSibling);
      mute.addEventListener("click", function () {
        interacted = true;
        if (!settings.enabled) setSetting("enabled", true);
        setSetting("tasbih", !settings.tasbih);
        if (settings.tasbih) play("tasbih");
      });
    }
    // قسم «أصوات التطبيق» داخل الإعدادات.
    var settingsView = document.getElementById("view-settings");
    if (settingsView && !document.getElementById("appSoundsCard")) {
      var card = document.createElement("div");
      card.className = "card"; card.id = "appSoundsCard";
      card.innerHTML = "<h2>🔔 أصوات التطبيق</h2>" +
        '<p class="muted small">أصوات هادئة مولدة داخل التطبيق نفسه، تعمل دون نت ولا تشتغل فوق القرآن أو الأذان.</p>' +
        switchRow("appSoundEnabled", "أصوات التطبيق", "المفتاح الرئيسي: يكتم كل الأصوات") +
        switchRow("appSoundTasbih", "صوت المسبحة", "نقرة نسمة مع كل عدّة ورنة عند إتمام الهدف") +
        switchRow("appSoundNavigation", "صوت التنقل", "نسمة زجاجية بين الرئيسية والصلاة وأنت والأقسام") +
        switchRow("appSoundCompletion", "الإتمام والتنبيهات", "إتمام الذكر والحفظ وتأكيد الموقع") +
        '<label class="app-sound-row"><span><strong>علو الصوت</strong>' +
        '<small>درجة هادئة تناسب جو الأذكار</small></span>' +
        '<input id="appSoundVolume" type="range" min="0" max="100" step="5" aria-label="علو صوت التطبيق"></label>';
      var themesHost = document.getElementById("settingsThemesHost");
      settingsView.insertBefore(card, themesHost || null);
      [["appSoundEnabled", "enabled"], ["appSoundTasbih", "tasbih"],
       ["appSoundNavigation", "navigation"], ["appSoundCompletion", "completion"]]
        .forEach(function (pair) {
          var input = document.getElementById(pair[0]);
          if (input) input.addEventListener("change", function () {
            interacted = true; setSetting(pair[1], input.checked);
            if (input.checked) play(pair[1] === "tasbih" ? "tasbih" : "confirm");
          });
        });
      var volume = document.getElementById("appSoundVolume");
      if (volume) volume.addEventListener("input", function () {
        interacted = true; setSetting("volume", Number(volume.value) / 100);
      });
      if (volume) volume.addEventListener("change", function () { play("confirm"); });
    }
    paintControls();
  }

  function init() {
    buildControls();
    document.addEventListener("pointerdown", function () { interacted = true; }, { once: true, capture: true });
    document.addEventListener("keydown", function () { interacted = true; }, { once: true, capture: true });
    document.addEventListener("click", function (event) {
      interacted = true;
      var t = event.target;
      if (!t || !t.closest) return;
      if (t.closest("#bottomNav button[data-page]")) { play("nav"); return; }
      if (t.closest("#locGateContinueBtn")) { play("confirm"); return; }
      if (t.closest("#profileSaveBtn,.profile-save")) { play("confirm"); return; }
      if (t.closest("[data-view],[data-section]")) { play("open"); return; }
      var btn = t.closest("button");
      if (btn && /رجوع|عودة/.test(btn.textContent || "")) play("back");
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    play: play,
    settings: function () { return Object.assign({}, settings); },
    setSetting: setSetting,
    paintControls: paintControls
  };
})();
