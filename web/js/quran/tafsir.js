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
  function fetchTafsir(n) {
    var cached = loadCache(n);
    if (cached) return Promise.resolve(cached);
    if (inflight[n]) return inflight[n];
    inflight[n] = fetch("https://api.alquran.cloud/v1/surah/" + n + "/ar.muyassar")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !j.data || !j.data.ayahs || !j.data.ayahs.length) throw new Error("bad response");
        var data = j.data.ayahs.map(function (a) {
          return { n: a && a.numberInSurah, text: a && a.text };
        });
        if (!isComplete(data, n)) throw new Error("incomplete tafsir " + n);
        try { localStorage.setItem(CACHE_PREFIX + n, JSON.stringify(data)); } catch (e) {}
        return data;
      })
      .then(function (data) { delete inflight[n]; return data; },
            function (err) { delete inflight[n]; throw err; });
    return inflight[n];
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
    note.textContent = NOTE;
    box.appendChild(h); box.appendChild(p); box.appendChild(note);
  }

  function showAyah(surah, ayahNum) {
    renderBox("📚 التفسير الميسّر — سورة " + surahName(surah) + "، الآية " + ayahNum, "جارٍ جلب التفسير…");
    fetchTafsir(surah).then(function (data) {
      if (!active || currentSurah() !== surah) return; // تغيّرت السورة أثناء الجلب
      var item = null;
      for (var i = 0; i < data.length; i++) if (data[i].n === ayahNum) { item = data[i]; break; }
      if (!item) {
        renderBox("📚 التفسير الميسّر", "لم يُعثر على تفسير هذه الآية في المصدر.");
        return;
      }
      renderBox("📚 التفسير الميسّر — سورة " + surahName(surah) + "، الآية " + ayahNum, item.text);
      var box = $("tafsirBox");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }).catch(function () {
      if (!active || currentSurah() !== surah) return;
      renderBox("📚 التفسير الميسّر", navigator.onLine ?
        "تعذر جلب التفسير، حاول مرة أخرى." :
        "لا يوجد اتصال بالإنترنت، وتفسير هذه السورة غير محفوظ على جهازك بعد.");
    });
  }

  function setActive(on) {
    active = !!on;
    var toggle = $("tafsirToggle"), box = $("tafsirBox");
    if (toggle) {
      toggle.setAttribute("aria-pressed", active ? "true" : "false");
      toggle.classList.toggle("active", active);
      toggle.textContent = active ? "📚 التفسير: مفعّل (اضغط للإيقاف)" : "📚 التفسير الميسّر";
    }
    if (active) {
      lastSurah = currentSurah();
      renderBox("📚 وضع التفسير مفعّل",
        "اضغط على أي آية لعرض تفسيرها هنا بدل تشغيل الصوت. أوقف الوضع للعودة للاستماع بالضغط.");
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
    if (toggle) toggle.addEventListener("click", function () { setActive(!active); });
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
