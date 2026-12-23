/* ===== واجهة الرئيسية الفاخرة: متابعة القراءة والاختصارات والاستماع =====
   كلها مربوطة ببيانات البرنامج الحقيقية: آخر موضع في المصحف، صفحات
   الختمة، والقارئ المختار. لا أرقام ولا قنوات وهمية. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function parse(key) {
    try { return JSON.parse(window.localStorage.getItem(key) || "null"); }
    catch (e) { return null; }
  }
  function arNum(n) { return Number(n).toLocaleString("ar-EG"); }

  function trimHijri() {
    var node = $("homeHijri");
    if (!node) return;
    var text = node.textContent || "";
    var cut = text.indexOf(" — الموافق");
    if (cut > 0) node.textContent = text.slice(0, cut);
  }
  function renderContinue() {
    trimHijri();
    var title = $("homeContinueTitle"), meta = $("homeContinueMeta"),
        btn = $("homeContinueBtn"), fill = $("homeContinueFill");
    if (!title || !btn) return;
    var pos = parse("azkar_quran_pos");
    var surah = (pos && window.SURAHS) ? window.SURAHS[pos.surah - 1] : null;
    var khatmah = parse("azkar_khatmah") || {};
    var pages = Math.max(0, Math.min(604, Math.floor(Number(khatmah.pagesDone)) || 0));
    function setIf(el, txt){ if (el && el.textContent !== txt) el.textContent = txt; }
    if (surah) {
      var ayah = Math.max(1, Math.min(surah.ayahs, Math.floor(Number(pos.ayah)) || 1));
      setIf(title, "توقفت عند سورة " + surah.name.replace(/ۡ/g, "ْ"));
      setIf(meta, "الآية " + arNum(ayah) + " من " + arNum(surah.ayahs) +
        (pages > 0 ? " · ختمتك: " + arNum(pages) + " من " + arNum(604) + " صفحة" : ""));
      setIf(btn, "متابعة القراءة");
      btn.dataset.surah = String(pos.surah);
      btn.dataset.ayah = String(ayah);
      var pct = pages > 0 ? pages / 604 : ayah / surah.ayahs;
      if (fill) fill.style.transform = "scaleX(" + Math.max(0.02, Math.min(1, pct)) + ")";
    } else {
      setIf(title, "ابدأ قراءتك من الفاتحة");
      setIf(meta, "");
      setIf(btn, "افتح المصحف");
      delete btn.dataset.surah;
      delete btn.dataset.ayah;
      if (fill) fill.style.transform = "scaleX(0)";
    }
    var reciterName = (window.ReciterLibrary && ReciterLibrary.selectedName)
      ? ReciterLibrary.selectedName()
      : (window.AzkarAudio && AzkarAudio.reciter) ? AzkarAudio.reciter().name : "";
    if (!renderContinue._reciters)
      renderContinue._reciters = document.querySelectorAll(".lux-reciter");
    renderContinue._reciters.forEach(function (node) {
      var t = reciterName ? "بصوت الشيخ " + reciterName : "تلاوة آية بآية";
      if (node.textContent !== t) node.textContent = t;
    });
  }

  function wire() {
    var btn = $("homeContinueBtn");
    if (btn) btn.addEventListener("click", function () {
      var n = Number(btn.dataset.surah), a = Number(btn.dataset.ayah) || 1;
      if (n && window.Quran && Quran.openSurah) Quran.openSurah(n, a);
      else if (typeof showView === "function") showView("quran");
    });
    var bell = $("homeBellBtn");
    if (bell) bell.addEventListener("click", function () {
      if (window.Nav && typeof baseScreen === "function") Nav.push(baseScreen("adhan"));
    });
    document.querySelectorAll("[data-home-go]").forEach(function (node) {
      node.addEventListener("click", function () {
        var go = node.getAttribute("data-home-go");
        if (go === "azkar" && typeof openCategory === "function")
          openCategory(typeof currentId !== "undefined" ? currentId : "morning");
        else if (go === "qibla" && typeof openQibla === "function") openQibla();
        else if (go === "khatmah" && typeof openFeature === "function") openFeature("khatmahPanel");
        else if (go === "hadith" && typeof showView === "function") showView("hadith");
        else if (go === "calendar" && typeof openFeature === "function") openFeature("featHijriCal");
        else if (go === "quran" && typeof showView === "function") showView("quran");
      });
    });
    document.querySelectorAll("[data-listen-surah]").forEach(function (node) {
      node.addEventListener("click", function () {
        var n = Number(node.getAttribute("data-listen-surah"));
        if (n && window.ReciterLibrary) ReciterLibrary.playSurah(n);
      });
    });
    renderContinue();
    var hijriNode = $("homeHijri");
    if (hijriNode && window.MutationObserver)
      new MutationObserver(trimHijri).observe(hijriNode,
        { childList: true, characterData: true, subtree: true });
    window.addEventListener("pageshow", renderContinue);
    window.addEventListener("focus", renderContinue);
    /* الرجوع للرئيسية يحدّث البطاقة بآخر موضع وختمة وقارئ */
    var prevHooks = window.PageHooks;
    window.PageHooks = { apply: function (screen, mode) {
      if (prevHooks && prevHooks.apply) prevHooks.apply(screen, mode);
      if (screen && screen.key === "home") renderContinue();
    } };
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
