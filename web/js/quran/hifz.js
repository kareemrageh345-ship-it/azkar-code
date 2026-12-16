// وضع الحفظ: تكرار نطاق آيات بصوت القارئ المختار + إخفاء تدريجي للكلمات للمراجعة من الذاكرة.
// يعتمد على واجهة Quran الموعودة: current() و ayahs() و playRange(start,end,repeat,trackCb)
// و highlight(n)، ويتعامل بأمان عند غياب أيٍّ منها (بديله: بناء قائمة الصوت بنفسه).
// عقد playRange المتوقع من quran.js: تكرار كل آية repeat مرات متتالية قبل الانتقال لما بعدها،
// و trackCb يُستدعى برقم الآية الجارية (ayahNumber) عند بدء كل مقطع.
window.Hifz = (function () {
  "use strict";
  var active = false;
  var bound = false;
  var lastSurah = null;
  var originals = {}; // "surah:ayah" -> innerHTML الأصلي لاستعادته حرفيًا عند الإيقاف
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }
  function status(msg) { var s = $("hifzStatus"); if (s) s.textContent = msg || ""; }
  function currentSurah() {
    return (window.Quran && typeof window.Quran.current === "function") ? window.Quran.current() : null;
  }
  function totalAyahs() {
    if (window.Quran && typeof window.Quran.ayahs === "function") {
      var a = window.Quran.ayahs();
      if (a && a.length) return a.length;
    }
    var box = $("ayahs");
    var n = box ? box.querySelectorAll("span.ayah[data-ayah]").length : 0;
    if (n) return n;
    var s = currentSurah();
    return (s && window.SURAHS && window.SURAHS[s - 1]) ? window.SURAHS[s - 1].ayahs : 0;
  }

  // ---------- إخفاء الكلمات ----------
  function hideLevel() {
    var sel = $("hifzHideLevel");
    var v = sel ? parseInt(sel.value, 10) : 0;
    return isNaN(v) ? 0 : Math.max(0, Math.min(3, v));
  }
  // مستوى 1: كلمة ظاهرة وكلمة مخفية بالتناوب، 2: إخفاء أغلب الكلمات (تظهر كل رابعة)، 3: الكل
  function shouldHide(level, i) {
    if (level === 1) return i % 2 === 1;
    if (level === 2) return i % 4 !== 0;
    if (level === 3) return true;
    return false;
  }

  function transformAyah(span, surah, level) {
    var ayahNum = span.getAttribute("data-ayah");
    var key = surah + ":" + ayahNum;
    if (!(key in originals)) originals[key] = span.innerHTML;
    // رقم الآية يبقى ظاهرًا دائمًا ولا يُخفى
    var numEl = span.querySelector(".ayah-num");
    var numClone = numEl ? numEl.cloneNode(true) : null;
    if (numEl) numEl.remove();
    var words = span.textContent.split(/\s+/).filter(function (w) { return w.length; });
    span.textContent = "";
    words.forEach(function (w, i) {
      var ws = document.createElement("span");
      ws.className = "hifz-word" + (shouldHide(level, i) ? " hifz-hidden" : "");
      ws.textContent = w;
      if (shouldHide(level, i)) ws.title = "اضغط لكشف الكلمة مؤقتًا";
      span.appendChild(ws);
      span.appendChild(document.createTextNode(" "));
    });
    if (numClone) span.appendChild(numClone);
  }

  function restoreAll() {
    var box = $("ayahs"); if (!box) return;
    var surah = currentSurah();
    box.querySelectorAll("span.ayah[data-ayah]").forEach(function (span) {
      var key = surah + ":" + span.getAttribute("data-ayah");
      if (key in originals) span.innerHTML = originals[key];
    });
    originals = {};
  }

  function applyHide() {
    var box = $("ayahs"); if (!box || !active) return;
    var level = hideLevel();
    if (level === 0) { restoreAll(); return; }
    var surah = currentSurah();
    box.querySelectorAll("span.ayah[data-ayah]").forEach(function (span) {
      transformAyah(span, surah, level);
    });
  }

  function revealAll() {
    var box = $("ayahs"); if (!box) return;
    box.querySelectorAll(".hifz-hidden").forEach(function (w) { w.classList.remove("hifz-hidden"); });
    status("أُظهرت كل الكلمات. غيّر مستوى الإخفاء لإعادة الإخفاء.");
  }

  // ---------- النطاق والتشغيل ----------
  function syncRange(reset) {
    var total = totalAyahs();
    var fromEl = $("hifzFrom"), toEl = $("hifzTo");
    if (!total || !fromEl || !toEl) return;
    fromEl.min = 1; fromEl.max = total; toEl.min = 1; toEl.max = total;
    if (reset || !fromEl.value) fromEl.value = 1;
    if (reset || !toEl.value) toEl.value = Math.min(5, total);
  }
  function readRange() {
    var total = totalAyahs();
    var from = parseInt(($("hifzFrom") || {}).value, 10);
    var to = parseInt(($("hifzTo") || {}).value, 10);
    if (isNaN(from)) from = 1;
    if (isNaN(to)) to = from;
    from = Math.max(1, Math.min(total || from, from));
    to = Math.max(1, Math.min(total || to, to));
    if (to < from) { var t = from; from = to; to = t; }
    var f = $("hifzFrom"), te = $("hifzTo");
    if (f) f.value = from;
    if (te) te.value = to;
    return { from: from, to: to };
  }

  function play() {
    var surah = currentSurah();
    if (!surah) { status("افتح سورة أولًا ثم فعّل وضع الحفظ."); return; }
    var r = readRange();
    var repeat = parseInt(($("hifzRepeat") || {}).value, 10);
    if (isNaN(repeat) || repeat < 1) repeat = 1;
    // التوضيح في الواجهة: كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها
    status("يُشغَّل الآن: الآيات " + r.from + "–" + r.to + "، كل آية تُكرَّر " +
      repeat + " مرات متتالية قبل الانتقال لما بعدها، بصوت القارئ المختار.");
    var track = function (ayahNum) {
      if (window.Quran && typeof window.Quran.highlight === "function") window.Quran.highlight(ayahNum);
    };
    if (window.Quran && typeof window.Quran.playRange === "function") {
      window.Quran.playRange(r.from, r.to, repeat, track);
      return;
    }
    // بديل آمن عند غياب playRange: نفس المنطق بقائمة صوت مباشرة
    if (!window.AzkarAudio) { status("الصوت غير متاح حاليًا."); return; }
    var urls = [], nums = [];
    for (var a = r.from; a <= r.to; a++) {
      for (var k = 0; k < repeat; k++) {
        urls.push({ src: window.AzkarAudio.ayahUrl(surah, a), fallback: window.AzkarAudio.ayahFallbackUrl(surah, a) });
        nums.push(a);
      }
    }
    window.AzkarAudio.playQueue(urls, "hifz:" + surah + ":" + r.from + "-" + r.to + "x" + repeat,
      function (idx) { track(nums[idx]); });
  }

  // ---------- التفعيل والإيقاف ----------
  function setActive(on) {
    active = !!on;
    var panel = $("hifzPanel"), toggle = $("hifzToggle");
    if (panel) panel.hidden = !active;
    if (toggle) {
      toggle.setAttribute("aria-pressed", active ? "true" : "false");
      toggle.classList.toggle("active", active);
      toggle.textContent = active ? "📝 وضع الحفظ: مفعّل (اضغط للإيقاف)" : "📝 وضع الحفظ";
    }
    if (active) {
      lastSurah = currentSurah();
      syncRange(true);
      applyHide();
      status("اختر النطاق وعدد التكرار: كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها. " +
        "الكلمة المخفية تُكشف بالضغط عليها مؤقتًا.");
    } else {
      restoreAll();
      if (window.AzkarAudio) window.AzkarAudio.stop();
      if (window.Quran && typeof window.Quran.highlight === "function") window.Quran.highlight(null);
      status("");
    }
  }

  function onAyahsClick(e) {
    if (!active) return; // خارج وضع الحفظ لا نلمس ضغطة الآية الأصلية إطلاقًا
    var word = e.target.closest ? e.target.closest(".hifz-word") : null;
    if (word && word.classList.contains("hifz-hidden")) {
      // كشف مؤقت ثم عودة للإخفاء
      e.preventDefault(); e.stopPropagation();
      word.classList.remove("hifz-hidden");
      word.classList.add("hifz-revealed");
      setTimeout(function () {
        word.classList.remove("hifz-revealed");
        if (active && hideLevel() > 0) word.classList.add("hifz-hidden");
      }, 2500);
      return;
    }
    // إن كان وضع التفسير مفعّلًا فالضغطة له (إلا على كلمة مخفية، عولجت أعلاه)
    if (window.Tafsir && typeof window.Tafsir.isActive === "function" && window.Tafsir.isActive()) return;
    // داخل وضع الحفظ الضغطة لا تُشغّل من الآية (التشغيل من زر اللوحة بالنطاق المحدد)
    if (e.target.closest && e.target.closest("span.ayah")) {
      e.preventDefault(); e.stopPropagation();
    }
  }

  function observeSurahChange() {
    var box = $("ayahs");
    if (!box || typeof MutationObserver === "undefined") return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () {
        pending = false;
        var surah = currentSurah();
        if (surah !== lastSurah) {
          lastSurah = surah;
          originals = {}; // آيات السورة الجديدة لم تُحوَّل بعد
          if (active) { syncRange(true); applyHide(); }
        } else if (active && hideLevel() > 0 && box.querySelector("span.ayah") &&
                   !box.querySelector(".hifz-word")) {
          originals = {}; // أُعيد رسم نفس السورة (نص جديد بلا تحويل)
          applyHide();
        }
      }, 60);
    }).observe(box, { childList: true });
  }

  function setup() {
    if (bound) return;
    bound = true;
    var toggle = $("hifzToggle"), panel = $("hifzPanel");
    if (panel) panel.hidden = true;
    if (toggle) toggle.addEventListener("click", function () { setActive(!active); });
    var playBtn = $("hifzPlayBtn");
    if (playBtn) {
      playBtn.title = "كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها";
      playBtn.addEventListener("click", play);
    }
    var revealBtn = $("hifzRevealBtn");
    if (revealBtn) revealBtn.addEventListener("click", revealAll);
    var levelSel = $("hifzHideLevel");
    if (levelSel) levelSel.addEventListener("change", function () { if (active) applyHide(); });
    ["hifzFrom", "hifzTo"].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener("change", readRange);
    });
    var box = $("ayahs");
    if (box) box.addEventListener("click", onAyahsClick, true); // capture قبل معالج الآية الأصلي
    observeSurahChange();
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, isActive: function () { return active; } };
})();
