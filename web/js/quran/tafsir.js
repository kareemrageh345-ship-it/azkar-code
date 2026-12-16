// التفسير الميسّر (مجمع الملك فهد) من AlQuran Cloud — edition: ar.muyassar
// تحقُّق فعلي: GET /v1/ayah/2:255/ar.muyassar و /v1/surah/112/ar.muyassar يردّان
// { code:200, data:{ ayahs:[{ text, numberInSurah }] } } للسورة الكاملة.
// يُجلب تفسير السورة كاملة مرة واحدة ويُحفظ محليًا: azkar_tafsir_<رقم السورة>.
// أسلوب العرض (الأبسط موثوقية): عند تفعيل الوضع، الضغط على الآية يعرض تفسيرها
// في tafsirBox بدل تشغيل الصوت، ويُوضَّح ذلك في الزر وفي الصندوق نفسه.
window.Tafsir = (function () {
  "use strict";
  var CACHE_PREFIX = "azkar_tafsir_";
  var active = false;
  var bound = false;
  var inflight = {}; // رقم سورة -> Promise، لمنع جلب مكرر
  var lastSurah = null;
  var NOTE = "ملحوظة: المعروض هو «التفسير الميسّر» فقط؛ أسباب النزول غير مضمّنة " +
    "لعدم توفر مصدر موثوق بسيط لها حاليًا.";
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }
  function currentSurah() {
    return (window.Quran && typeof window.Quran.current === "function") ? window.Quran.current() : null;
  }
  function surahName(n) {
    return (window.SURAHS && window.SURAHS[n - 1]) ? window.SURAHS[n - 1].name : String(n);
  }

  function isComplete(data, n) {
    if (!Array.isArray(data) || !data.length) return false;
    var meta = window.SURAHS && window.SURAHS[n - 1];
    if (meta && data.length !== meta.ayahs) return false;
    for (var i = 0; i < data.length; i++) {
      if (!data[i] || data[i].n !== i + 1 ||
          typeof data[i].text !== "string" || !data[i].text.trim()) return false;
    }
    return true;
  }
  function loadCache(n) {
    try {
      var v = JSON.parse(localStorage.getItem(CACHE_PREFIX + n) || "null");
      if (isComplete(v, n)) return v;
      if (v) localStorage.removeItem(CACHE_PREFIX + n); // ناقص لا يُعامل كمكتمل
    } catch (e) {}
    return null;
  }
  var bundledPromise = {};
  function loadBundled(kind) {
    if (bundledPromise[kind]) return bundledPromise[kind];
    var url = kind === "translation" ? "data/quran-en-sahih.json" : "data/tafsir-muyassar.json";
    bundledPromise[kind] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error("bundled HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !Array.isArray(j.surahs) || j.surahs.length !== 114) throw new Error("bad bundled");
      return j.surahs;
    }).catch(function (e) { delete bundledPromise[kind]; throw e; });
    return bundledPromise[kind];
  }
  var mode = "tafsir"; // tafsir | translation
  function fetchTafsir(n) {
    var key = mode + ":" + n;
    if (inflight[key]) return inflight[key];
    inflight[key] = loadBundled(mode).then(function (surahs) {
      var surah = surahs[n - 1];
      if (!surah || !Array.isArray(surah.ayahs)) throw new Error("bad bundled surah");
      var data = surah.ayahs.map(function (a) { return { n: a && a.n, text: a && a.text }; });
        if (!isComplete(data, n)) throw new Error("incomplete tafsir " + n);
        return data;
      })
      .then(function (data) { delete inflight[key]; return data; },
            function (err) { delete inflight[key]; throw err; });
    return inflight[key];
  }

  function renderBox(title, body) {
    var box = $("tafsirBox"); if (!box) return;
    box.hidden = false;
    box.textContent = "";
    var h = document.createElement("strong");
    h.textContent = title;
    var p = document.createElement("p");
    p.textContent = body;
    var note = document.createElement("p");
    note.className = "muted";
    note.textContent = mode === "translation" ? "ملحوظة: ترجمة معاني Sahih International كاملة داخل التطبيق وتعمل دون نت." : NOTE;
    box.appendChild(h); box.appendChild(p); box.appendChild(note);
  }

  function showAyah(surah, ayahNum) {
    renderBox((mode === "translation" ? "🌍 ترجمة المعاني (Sahih International) — سورة " : "📚 التفسير الميسّر — سورة ") + surahName(surah) + "، الآية " + ayahNum, "جارٍ الفتح من داخل التطبيق…");
    fetchTafsir(surah).then(function (data) {
      if (!active || currentSurah() !== surah) return; // تغيّرت السورة أثناء الجلب
      var item = null;
      for (var i = 0; i < data.length; i++) if (data[i].n === ayahNum) { item = data[i]; break; }
      if (!item) {
        renderBox("📚 التفسير الميسّر", "لم يُعثر على تفسير هذه الآية في المصدر.");
        return;
      }
      renderBox((mode === "translation" ? "🌍 ترجمة المعاني (Sahih International) — سورة " : "📚 التفسير الميسّر — سورة ") + surahName(surah) + "، الآية " + ayahNum, item.text);
      var box = $("tafsirBox");
      if (box) box.scrollIntoView({ behavior: "auto", block: "nearest" });
    }).catch(function () {
      if (!active || currentSurah() !== surah) return;
      renderBox("📚 التفسير الميسّر", navigator.onLine ?
        "تعذر جلب التفسير، حاول مرة أخرى." :
        "تعذر فتحه من داخل التطبيق الآن، أعد المحاولة.");
    });
  }

  function setActive(on, nextMode) {
    if (nextMode) mode = nextMode;
    active = !!on;
    var toggle = $("tafsirToggle"), box = $("tafsirBox");
    if (toggle) {
      toggle.setAttribute("aria-pressed", active ? "true" : "false");
      toggle.classList.toggle("active", active);
      toggle.textContent = active && mode === "tafsir" ? "📚 التفسير: مفعّل (اضغط للإيقاف)" : "📚 التفسير الميسّر";
      var tr = $("translationToggle");
      if (tr) { tr.setAttribute("aria-pressed", active && mode === "translation" ? "true" : "false");
        tr.classList.toggle("active", active && mode === "translation");
        tr.textContent = active && mode === "translation" ? "🌍 الترجمة: مفعّلة (اضغط للإيقاف)" : "🌍 ترجمة المعاني"; }
    }
    if (active) {
      lastSurah = currentSurah();
      renderBox(mode === "translation" ? "🌍 وضع ترجمة المعاني مفعّل" : "📚 وضع التفسير مفعّل",
        mode === "translation" ? "اضغط على أي آية لعرض ترجمة معناها هنا بدل تشغيل الصوت. الترجمة كاملة داخل التطبيق وتعمل دون نت."
                               : "اضغط على أي آية لعرض تفسيرها هنا بدل تشغيل الصوت. التفسير كامل داخل التطبيق ويعمل دون نت.");
      // تجهيز تفسير السورة الحالية في الخلفية لتكون أول ضغطة فورية
      if (lastSurah) fetchTafsir(lastSurah).catch(function () {});
    } else if (box) {
      box.hidden = true;
      box.textContent = "";
    }
  }

  function onAyahsClick(e) {
    if (!active) return;
    // الكلمة المخفية في وضع الحفظ لها الأولوية (يكشفها hifz.js)
    if (e.target.closest && e.target.closest(".hifz-hidden")) return;
    var span = e.target.closest ? e.target.closest("span.ayah[data-ayah]") : null;
    if (!span) return;
    var surah = currentSurah();
    if (!surah) return;
    e.preventDefault(); e.stopPropagation(); // تفسير بدل تشغيل الصوت
    showAyah(surah, parseInt(span.getAttribute("data-ayah"), 10));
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
        if (active && surah !== lastSurah) {
          lastSurah = surah;
          renderBox("📚 وضع التفسير مفعّل",
            "اضغط على أي آية من سورة " + surahName(surah) + " لعرض تفسيرها هنا.");
          if (surah) fetchTafsir(surah).catch(function () {});
        }
      }, 60);
    }).observe(box, { childList: true });
  }

  function setup() {
    if (bound) return;
    bound = true;
    var box = $("tafsirBox");
    if (box) box.hidden = true;
    var toggle = $("tafsirToggle");
    if (toggle) toggle.addEventListener("click", function () {
      if (active && mode === "tafsir") setActive(false); else setActive(true, "tafsir");
    });
    var trToggle = $("translationToggle");
    if (trToggle) trToggle.addEventListener("click", function () {
      if (active && mode === "translation") setActive(false); else setActive(true, "translation");
    });
    var ayahs = $("ayahs");
    if (ayahs) ayahs.addEventListener("click", onAyahsClick, true); // capture قبل معالج الآية الأصلي
    observeSurahChange();
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, isActive: function () { return active; } };
})();
