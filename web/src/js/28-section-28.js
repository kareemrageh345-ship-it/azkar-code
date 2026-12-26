
/* ===== رسّام حالة التشغيل الموحّد =====
   كل زر تشغيل في البرنامج يقرأ حالته من محرك الصوت نفسه:
   شغال أو بيحمّل = علامتين جنب بعض على ذهبي، موقوف مؤقتًا =
   مثلث وكلمة «استئناف»، واقف = مثلث وكلمته الأصلية. الضغطة
   تقلب العلامة فورًا، ولو التشغيل فشل ترجع لوحدها. */
(function () {
  "use strict";
  var PLAY = '<svg class="pp-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13a1.15 1.15 0 0 0 0-2L8.8 3.8C8 3.3 7 3.9 7 4.8z"/></svg>';
  var PAUSE = '<svg class="pp-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
  var state = "idle";       /* loading | playing | paused | stopped | ended | error */
  var lastMode = "full";    /* المفتاح الكبير: السورة كاملة افتراضيًا زي التشغيل من برة */
  var paintQueued = false;

  function $(id) { return document.getElementById(id); }
  function curKey() {
    return (window.AzkarAudio && AzkarAudio.currentKey)
      ? String(AzkarAudio.currentKey() || "") : "";
  }
  function currentSurah() {
    return (window.Quran && Quran.current) ? Quran.current() : null;
  }
  function stripEmoji(text) {
    return String(text || "")
      .replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, "")
      .replace(/\s+/g, " ").trim();
  }
  /* وضع الزر: "" واقف، loading، playing، paused */
  function modeOf(matches) {
    if (!matches) return "";
    if (state === "loading" || state === "playing" || state === "paused")
      return state;
    return "";
  }
  function pendingMode(btn) {
    var until = Number(btn.dataset.ppPendingUntil || 0);
    if (!until || Date.now() > until) return null;
    return btn.dataset.ppPendingMode || null;
  }
  function setMode(btn, mode) {
    if (btn.dataset.ppMode === mode) return;
    btn.dataset.ppMode = mode;
    btn.classList.toggle("is-playing", mode === "playing");
    btn.classList.toggle("is-loading", mode === "loading");
    btn.classList.toggle("is-paused", mode === "paused");
    btn.setAttribute("aria-pressed", mode ? "true" : "false");
  }
  function setIcon(holder, mode) {
    /* علامتان لما الصوت شغال فعلًا بس؛ التحميل مثلث مع حلقة دوّارة */
    var kind = mode === "playing" ? "pause" : "play";
    if (holder.dataset.ppIcon === kind) return;
    holder.dataset.ppIcon = kind;
    holder.innerHTML = kind === "pause" ? PAUSE : PLAY;
  }

  /* زر نصي: دائرة علامة + كلمة */
  function paintTextBtn(btn, matches) {
    if (!btn) return;
    if (!btn.dataset.ppReady) {
      btn.dataset.ppReady = "1";
      if (!btn.dataset.ppBase)
        btn.dataset.ppBase = stripEmoji(btn.textContent) || "استمع";
      btn.classList.add("pp-btn");
      btn.innerHTML = '<span class="pp-ico" aria-hidden="true"></span>' +
        '<span class="pp-label"></span>';
    }
    var mode = pendingMode(btn) || modeOf(matches);
    setMode(btn, mode);
    setIcon(btn.querySelector(".pp-ico"), mode);
    var label = btn.querySelector(".pp-label");
    var text = btn.dataset.ppKeepLabel ? btn.dataset.ppBase
      : mode === "playing" ? "إيقاف مؤقت"
      : mode === "loading" ? "جارٍ التحميل…"
      : mode === "paused" ? "استئناف"
      : btn.dataset.ppBase;
    if (label.textContent !== text) label.textContent = text;
  }

  function paintSurahCircles(key) {
    document.querySelectorAll(".surah-play-btn").forEach(function (btn) {
      var n = btn.dataset.surah;
      var matches = new RegExp("^library:\\d+:" + n + "$").test(key);
      var mode = pendingMode(btn) || modeOf(matches);
      setMode(btn, mode);
      setIcon(btn, mode);
      var name = btn.dataset.surahName || "";
      var aria = mode === "playing"
        ? "إيقاف مؤقت لسورة " + name
        : mode === "loading" ? "جارٍ تحميل سورة " + name + " — اضغط للإيقاف"
        : mode === "paused" ? "استئناف سورة " + name
        : "استمع لسورة " + name + " كاملة بصوت القارئ المختار";
      if (btn.getAttribute("aria-label") !== aria)
        btn.setAttribute("aria-label", aria);
      var wrap = btn.closest ? btn.closest(".surah-row-wrap") : null;
      if (wrap) {
        if (!wrap.dataset.eqReady) {
          wrap.dataset.eqReady = "1";
          var eq = document.createElement("span");
          eq.className = "surah-eq";
          eq.setAttribute("aria-hidden", "true");
          eq.innerHTML = "<i></i><i></i><i></i>";
          wrap.insertBefore(eq, btn);
        }
        wrap.classList.toggle("is-playing", mode === "playing");
        wrap.classList.toggle("is-loading", mode === "loading");
        wrap.classList.toggle("is-paused", mode === "paused");
      }
    });
  }

  function paintSpeakBtn(key) {
    var btn = $("speakBtn");
    if (!btn) return;
    if (!btn.dataset.ppReady) {
      btn.dataset.ppReady = "1";
      btn.innerHTML = '<span class="pp-ico" aria-hidden="true"></span>' +
        '<span id="speakLabel">استمع</span>';
    }
    var mine = false;
    try {
      mine = typeof window.currentAudioKey === "function" &&
        key === window.currentAudioKey();
    } catch (e) {}
    var mode = pendingMode(btn) || modeOf(mine);
    setMode(btn, mode);
    btn.classList.toggle("on", mode === "playing" || mode === "loading");
    setIcon(btn.querySelector(".pp-ico"), mode);
    var label = $("speakLabel");
    var text = mode === "playing" ? "إيقاف مؤقت"
      : mode === "loading" ? "جارٍ التحميل…"
      : mode === "paused" ? "استئناف" : "استمع";
    if (label && label.textContent !== text) label.textContent = text;
  }

  function surahMode(key) {
    var cur = currentSurah();
    if (!cur || !key) return { kind: "", matches: false };
    if (key.indexOf("quran:" + cur + ":") === 0)
      return { kind: "ayah", matches: true };
    if (new RegExp("^library:\\d+:" + cur + "$").test(key))
      return { kind: "full", matches: true };
    if (key.indexOf("hifz:" + cur + ":") === 0)
      return { kind: "hifz", matches: true };
    return { kind: "", matches: false };
  }

  function paintRadio(key) {
    var unit = $("radioUnit");
    if (!unit) return;
    var info = surahMode(key);
    var knob = $("radioPlayBtn");
    var mode = (knob && pendingMode(knob)) || modeOf(info.matches);
    if (knob) {
      setMode(knob, mode);
      setIcon(knob, mode);
      var aria = mode === "playing" ? "إيقاف مؤقت"
        : mode === "loading" ? "جارٍ التحميل — اضغط للإيقاف"
        : mode === "paused" ? "استئناف التشغيل" : "تشغيل";
      if (knob.getAttribute("aria-label") !== aria)
        knob.setAttribute("aria-label", aria);
    }
    unit.classList.toggle("is-playing", mode === "playing");
    unit.classList.toggle("is-loading", mode === "loading");
    unit.classList.toggle("is-paused", mode === "paused");

    var title = $("surahTitle");
    var station = $("radioStation");
    if (station && title && station.textContent !== title.textContent)
      station.textContent = title.textContent || "السورة";
    var cur = currentSurah();
    var needle = $("radioNeedle");
    if (needle && cur)
      needle.style.left = (((cur - 1) / 113) * 100).toFixed(2) + "%";
    var modeText = $("radioMode");
    if (modeText) {
      var text = mode === "loading" ? "جارٍ التحميل…"
        : mode === "playing" ? "● شغال الآن"
        : mode === "paused" ? "موقوف مؤقتًا"
        : "جاهز للتشغيل";
      if (modeText.textContent !== text) modeText.textContent = text;
    }
    return info;
  }

  function paint() {
    if (observer) observer.disconnect();
    var key = curKey();
    var info = paintRadio(key) || surahMode(key);
    paintTextBtn($("playSurahBtn"), info.kind === "ayah");
    paintTextBtn($("playFullSurahBtn"), info.kind === "full");
    paintTextBtn($("hifzPlayBtn"), key.indexOf("hifz:") === 0);
    paintTextBtn($("adhanPreviewBtn"), key === "adhan:preview");
    var tb = $("tbAudioBtn");
    paintTextBtn(tb, !!(tb && tb.dataset.playKey && key === tb.dataset.playKey));
    var nameBtn = $("nameListenBtn");
    paintTextBtn(nameBtn,
      !!(nameBtn && nameBtn.dataset.playKey && key === nameBtn.dataset.playKey));
    document.querySelectorAll(".dua-play-btn,.wbw-play-btn").forEach(function (btn) {
      paintTextBtn(btn, !!btn.dataset.playKey && key === btn.dataset.playKey);
    });
    paintSurahCircles(key);
    paintSpeakBtn(key);
    if (observer) observer.observe(document.body, { childList: true, subtree: true });
  }
  function queuePaint() {
    if (paintQueued) return;
    paintQueued = true;
    requestAnimationFrame(function () { paintQueued = false; paint(); });
  }

  /* الزر المضغوط من مسار الحدث الأصلي لا من هدفه الحالي: رسم
     الحالة لحظة الضغطة يبدّل أيقونة الزر فينفصل العنصر المضغوط
     عنه، وclosest وقتها لا يجد الزر فتضيع الضغطة كلها. */
  function btnInPath(e, selector) {
    var path = e.composedPath ? e.composedPath() : [];
    for (var i = 0; i < path.length; i++) {
      var el = path[i];
      if (el && el.nodeType === 1 && el.matches && el.matches(selector))
        return el;
    }
    return e.target && e.target.closest ? e.target.closest(selector) : null;
  }

  /* الضغطة تقلب العلامة فورًا قبل ما الصوت يوصل، ولو مفيش حالة
     جت من المحرك خلال ثواني (فشل أو غير متاح) ترجع لوحدها. */
  document.addEventListener("click", function (e) {
    var btn = btnInPath(e,
      ".surah-play-btn,.pp-btn,#speakBtn,#radioPlayBtn," +
      "#playSurahBtn,#playFullSurahBtn,#hifzPlayBtn,#adhanPreviewBtn," +
      "#tbAudioBtn,#nameListenBtn,.dua-play-btn,.wbw-play-btn");
    if (!btn || btn.disabled) return;
    if (btn.id === "playSurahBtn") lastMode = "ayah";
    if (btn.id === "playFullSurahBtn") lastMode = "full";
    var wasActive = btn.dataset.ppMode === "playing" ||
      btn.dataset.ppMode === "loading";
    btn.dataset.ppPendingMode = wasActive ? "paused" : "loading";
    btn.dataset.ppPendingUntil = String(Date.now() + 4500);
    paint();
    setTimeout(queuePaint, 4600);
  }, true);

  /* المفتاح الكبير في الراديو: يوقف/يستأنف الشغال، ولو مفيش حاجة
     شغالة يشغّل آخر طريقة استماع اخترتها. */
  document.addEventListener("click", function (e) {
    var knob = btnInPath(e, "#radioPlayBtn");
    if (!knob) return;
    var key = curKey();
    var info = surahMode(key);
    if (info.matches && window.AzkarAudio) {
      AzkarAudio.playQueue([], key);
      return;
    }
    /* تشغيل مباشر في نفس الضغطة، بلا ضغطة صناعية على زر آخر
       قد تضيّع إذن الصوت في بعض بيئات العرض. */
    var cur = currentSurah();
    if (!cur) return;
    var modeBtn = $(lastMode === "full" ? "playFullSurahBtn" : "playSurahBtn");
    if (modeBtn) {
      modeBtn.dataset.ppPendingMode = "loading";
      modeBtn.dataset.ppPendingUntil = String(Date.now() + 4500);
    }
    if (lastMode === "full") {
      if (window.ReciterLibrary) ReciterLibrary.playSurah(cur);
      else if (window.PlayState) PlayState.clearPending();
    } else if (window.Quran && Quran.playFrom) {
      if (Quran.playFrom(1) === false && window.PlayState)
        PlayState.clearPending();
    } else if (window.PlayState) PlayState.clearPending();
    paint();
  });

  if (window.AzkarAudio && AzkarAudio.onState) {
    AzkarAudio.onState(function (s) {
      state = s;
      document.querySelectorAll("[data-pp-pending-until]").forEach(function (b) {
        delete b.dataset.ppPendingUntil;
        delete b.dataset.ppPendingMode;
      });
      paint();
    });
  }
  /* قوائم بتترسم بعدين (سور، أدعية، كلمة بكلمة): نرسم حالتها أول ما تظهر */
  var observer = null;
  function watchDom() {
    if (!window.MutationObserver || observer) return;
    observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          if ((node.classList && (node.classList.contains("surah-play-btn") ||
                node.classList.contains("dua-play-btn") ||
                node.classList.contains("wbw-play-btn"))) ||
              (node.querySelector &&
                node.querySelector(".surah-play-btn,.dua-play-btn,.wbw-play-btn"))) {
            queuePaint();
            return;
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  watchDom();
  window.PlayState = {
    paint: paint,
    clearPending: function () {
      document.querySelectorAll("[data-pp-pending-until]").forEach(function (b) {
        delete b.dataset.ppPendingUntil;
        delete b.dataset.ppPendingMode;
      });
      paint();
    }
  };
  paint();
})();
