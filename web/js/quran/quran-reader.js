// المصحف الكريم: قائمة السور الـ114، نص عثماني من AlQuran Cloud (quran-uthmani)
// مع كاش محلي، وتشغيل آية بآية بصوت القارئ المختار، وحفظ آخر موضع قراءة.
window.Quran = (function () {
  "use strict";
  var POS_KEY = "azkar_quran_pos";
  var CACHE_PREFIX = "azkar_surah_";
  var current = null;      // رقم السورة المفتوحة
  var ayahs = [];          // آيات السورة المفتوحة
  var toastFn = function () {};

  function $(id) { return document.getElementById(id); }
  function surahMeta(n) { return window.SURAHS[n - 1]; }

  function savePos(surah, ayah) {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ surah: surah, ayah: ayah })); } catch (e) {}
    renderResume();
  }
  function loadPos() {
    try { return JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) { return null; }
  }
  function renderResume() {
    var box = $("quranResume"); if (!box) return;
    var p = loadPos();
    if (p && surahMeta(p.surah)) {
      p.ayah = Math.min(surahMeta(p.surah).ayahs,
        Math.max(1, Math.floor(Number(p.ayah)) || 1));
      box.hidden = false;
      box.textContent = "📖 أكمل من حيث توقفت: سورة " + surahMeta(p.surah).name + " — الآية " + p.ayah;
      box.onclick = function () { openSurah(p.surah, p.ayah); };
    } else box.hidden = true;
  }

  function norm(t) {
    return (t || "").replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[٠-٩]/g, function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
  }
  function renderList(filter) {
    var list = $("surahList"); if (!list) return;
    var q = norm(filter);
    var frag = document.createDocumentFragment();
    window.SURAHS.forEach(function (s) {
      if (q && norm(s.name).indexOf(q) === -1 && String(s.n) !== q) return;
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.className = "surah-row";
      var title = document.createElement("span");
      title.textContent = s.n + ". سورة " + s.name;
      var meta = document.createElement("small");
      meta.textContent = s.ayahs + " آية · " + (s.type === "Meccan" ? "مكية" : "مدنية");
      btn.appendChild(title); btn.appendChild(meta);
      btn.addEventListener("click", function () { openSurah(s.n, 1); });
      li.appendChild(btn); frag.appendChild(li);
    });
    list.textContent = "";
    list.appendChild(frag);
  }

  // عدد آيات السورة المتوقع من قائمة السور المحلية (js/quran/surahs-data.js)
  function expectedAyahCount(n) {
    var meta = window.SURAHS && window.SURAHS[n - 1];
    var count = meta ? Number(meta.ayahs) : 0;
    return count > 0 ? count : 0;
  }

  // اكتمال نص سورة: العدد يطابق المتوقع تمامًا، والترقيم متسلسل 1..العدد،
  // وكل آية لها نص غير فارغ. كاش ناقص/مبتور (انقطع حفظه أو تلف) لا يُستعمل أبدًا،
  // لأنه كان يفتح سورة ناقصة ويكسر الذهاب لآية بعد القطع ووضع الحفظ.
  // إن غاب العدد المتوقع (قائمة السور غير محمّلة) نكتفي بالتسلسل وعدم الفراغ
  // حتى لا نكسر الفتح، مع أن openSurah نفسها تعتمد على القائمة أصلًا.
  function isCompleteSurah(data, n) {
    if (!Array.isArray(data) || !data.length) return false;
    var expected = expectedAyahCount(n);
    if (expected && data.length !== expected) return false;
    for (var i = 0; i < data.length; i++) {
      var a = data[i];
      if (!a || a.n !== i + 1 || typeof a.text !== "string" || !a.text.trim()) return false;
    }
    return true;
  }

  function fetchSurah(n) {
    try {
      var cached = localStorage.getItem(CACHE_PREFIX + n);
      if (cached) {
        var parsed = null;
        try { parsed = JSON.parse(cached); } catch (e) { parsed = null; }
        if (isCompleteSurah(parsed, n)) return Promise.resolve(parsed);
        // كاش ناقص/تالف: احذفه وأعد الجلب من الخدمة بدل عرض سورة مبتورة
        try { localStorage.removeItem(CACHE_PREFIX + n); } catch (e) {}
      }
    } catch (e) {}
    // المصحف المحمّل كاملًا على الجهاز (IndexedDB) يسبق الشبكة دائمًا
    var fromDownloaded = (window.AzkarOffline && window.AzkarOffline.getSurahText)
      ? window.AzkarOffline.getSurahText(n).then(function (data) {
          return isCompleteSurah(data, n) ? data : null;
        }).catch(function () { return null; })
      : Promise.resolve(null);
    return fromDownloaded.then(function (downloaded) {
      if (downloaded) return downloaded;
      if (!navigator.onLine) {
        throw new Error("offline: surah not downloaded");
      }
      return fetch("https://api.alquran.cloud/v1/surah/" + n + "/quran-uthmani")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !j.data || !Array.isArray(j.data.ayahs)) throw new Error("bad response");
        var data = j.data.ayahs.map(function (a) {
          return { n: a && a.numberInSurah, text: a && a.text };
        });
        // لا نحفظ ولا نعرض نصًا ناقصًا: رفضه يجعل openSurah تعرض رسالة تعذّر
        // الجلب المعتادة ويبقى الباب مفتوحًا لإعادة المحاولة، بدل تسميم الكاش
        if (!isCompleteSurah(data, n)) throw new Error("incomplete surah " + n);
        try { localStorage.setItem(CACHE_PREFIX + n, JSON.stringify(data)); } catch (e) {}
        return data;
      });
    });
  }

  function openSurah(n, gotoAyah) {
    n = Math.floor(Number(n));
    var meta = surahMeta(n);
    if (!meta) return; // موضع/علامة مستوردة تالفة لا تكسر المصحف
    gotoAyah = Math.min(meta.ayahs, Math.max(1, Math.floor(Number(gotoAyah)) || 1));
    var yAtPress = window.ScrollMemory ? window.ScrollMemory.currentY() : 0;
    current = n;
    ayahs = []; // لا تشغيل لآيات السورة السابقة أثناء تحميل الجديدة
    // السورة صفحة متداخلة: الرجوع منها خطوة لقائمة السور، بزر الرجوع أو سحب الحافة أو زر الهاتف
    if (window.PageRouter) window.PageRouter.pushNested("quran:surah:" + n, "سورة " + meta.name,
      function () { $("surahListWrap").hidden = true; $("surahView").hidden = false; },
      function () {
        current = null; ayahs = []; // رد متأخر بعد الرجوع لا يعيد عرض السورة
        window.AzkarAudio.stop(); highlight(null);
        $("surahView").hidden = true; $("surahListWrap").hidden = false; renderResume();
      });
    $("surahListWrap").hidden = true;
    $("surahView").hidden = false;
    $("surahTitle").textContent = "سورة " + meta.name;
    $("surahMeta").textContent = meta.ayahs + " آية · " + (meta.type === "Meccan" ? "مكية" : "مدنية") +
      " · بصوت الشيخ " + window.AzkarAudio.reciter().name;
    var box = $("ayahs");
    box.textContent = "";
    var loading = document.createElement("p");
    loading.className = "muted"; loading.textContent = "جارٍ جلب نص السورة…";
    box.appendChild(loading);
    if (window.ScrollMemory && !(gotoAyah > 1)) window.ScrollMemory.restoreCurrent(yAtPress);
    fetchSurah(n).then(function (data) {
      if (current !== n) return;
      ayahs = data;
      renderAyahs();
      savePos(n, gotoAyah || 1);
      if (gotoAyah && gotoAyah > 1) {
        // إكمال القراءة طلب صريح للذهاب لآية محددة، فهذا التمرير مقصود.
        var el = box.querySelector('[data-ayah="' + gotoAyah + '"]');
        if (el) requestAnimationFrame(function () { el.scrollIntoView({ behavior: "auto", block: "center" }); });
      } else if (window.ScrollMemory) {
        window.ScrollMemory.restoreCurrent(yAtPress);
      }
    }).catch(function () {
      if (current !== n) return;
      box.textContent = "";
      var p = document.createElement("p");
      p.className = "muted";
      p.textContent = navigator.onLine ? "تعذر جلب نص السورة، حاول مرة أخرى" :
        "غير متصل بالإنترنت، وهذه السورة غير محمّلة على جهازك بعد. حمّل المصحف كاملًا من «المزيد ← تحميل النصوص للاستخدام دون اتصال» مرة واحدة بالإنترنت.";
      box.appendChild(p);
    });
  }

  function renderAyahs() {
    var box = $("ayahs");
    var frag = document.createDocumentFragment();
    // البسملة تظهر مستقلة إلا في الفاتحة (آية منها) والتوبة (لا بسملة)
    if (current !== 1 && current !== 9) {
      var b = document.createElement("p");
      b.className = "basmala"; b.textContent = "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ";
      frag.appendChild(b);
    }
    ayahs.forEach(function (a) {
      var span = document.createElement("span");
      span.className = "ayah";
      span.setAttribute("data-ayah", a.n);
      var text = a.text;
      // نص AlQuran Cloud يضم البسملة في أول آية؛ نحذفها من العرض لأنها معروضة مستقلة
      if (a.n === 1 && current !== 1 && current !== 9) {
        text = text.replace(/^بِسْمِ\s+\S+\s+\S+\s+\S+\s+/, ""); // أول أربع كلمات هي البسملة بتشكيل المصدر
      }
      span.textContent = text + " ";
      var num = document.createElement("span");
      num.className = "ayah-num"; num.textContent = "﴿" + a.n + "﴾ ";
      span.appendChild(num);
      span.title = "اضغط للاستماع من هذه الآية";
      span.addEventListener("click", function () { playFrom(a.n); });
      frag.appendChild(span);
    });
    box.textContent = "";
    box.appendChild(frag);
    // أوضاع القراءة (آية آية/تركيز/تباعد) تُطبق على العرض الجديد فورًا
    if (window.QuranReadingModes) window.QuranReadingModes.apply();
  }

  function highlight(ayahNum) {
    var box = $("ayahs"); if (!box) return;
    var prev = box.querySelector(".ayah.playing");
    if (prev) prev.classList.remove("playing");
    if (!ayahNum) return;
    var el = box.querySelector('[data-ayah="' + ayahNum + '"]');
    if (el) {
      el.classList.add("playing");
      // التمرير التلقائي اختيار المستخدم في أوضاع القراءة
      if (!window.QuranReadingModes || window.QuranReadingModes.autoScroll()) {
        el.scrollIntoView({ behavior: "auto", block: "center" });
      }
    }
  }

  function playFrom(startAyah) {
    if (!current || !ayahs.length) return;
    var start = Math.max(1, startAyah || 1);
    var urls = [], nums = [];
    for (var i = start; i <= ayahs.length; i++) {
      urls.push({ src: window.AzkarAudio.ayahUrl(current, i), fallback: window.AzkarAudio.ayahFallbackUrl(current, i) });
      nums.push(i);
    }
    var surah = current;
    window.AzkarAudio.playQueue(urls, "quran:" + surah + ":" + start, function (idx) {
      highlight(nums[idx]);
      savePos(surah, nums[idx]);
    });
  }

  function init(toast) {
    toastFn = toast || toastFn;
    renderList("");
    renderResume();
    var search = $("surahSearch");
    if (search) search.addEventListener("input", function () { renderList(search.value); }, { passive: true });
    $("surahBack").addEventListener("click", function () {
      if (window.PageRouter && window.PageRouter.depth() > 1) window.PageRouter.back();
      else {
        window.AzkarAudio.stop(); highlight(null);
        $("surahView").hidden = true; $("surahListWrap").hidden = false; renderResume();
      }
    });
    $("playSurahBtn").addEventListener("click", function () { playFrom(1); });
    $("stopAudioBtn").addEventListener("click", function () {
      window.AzkarAudio.stop(); highlight(null);
    });
    $("prevSurahBtn").addEventListener("click", function () {
      if (current > 1) { window.AzkarAudio.stop(); highlight(null); openSurah(current - 1, 1); }
    });
    $("nextSurahBtn").addEventListener("click", function () {
      if (current < 114) { window.AzkarAudio.stop(); highlight(null); openSurah(current + 1, 1); }
    });
  }

  // تشغيل نطاق آيات مع تكرار كل آية (لوضع الحفظ): trackCb(ayahNum, repeatIndex)
  function playRange(start, end, repeat, trackCb) {
    if (!current || !ayahs.length) return false;
    var s = Math.max(1, Math.min(start || 1, ayahs.length));
    var e = Math.max(s, Math.min(end || s, ayahs.length));
    var rep = Math.max(1, repeat || 1);
    var urls = [], meta = [];
    for (var a = s; a <= e; a++) {
      for (var r = 0; r < rep; r++) {
        urls.push({ src: window.AzkarAudio.ayahUrl(current, a), fallback: window.AzkarAudio.ayahFallbackUrl(current, a) });
        meta.push({ ayah: a, repeat: r });
      }
    }
    var surah = current;
    return window.AzkarAudio.playQueue(urls, "hifz:" + surah + ":" + s + "-" + e + "x" + rep,
      function (idx) {
        highlight(meta[idx].ayah);
        savePos(surah, meta[idx].ayah);
        if (trackCb) trackCb(meta[idx].ayah, meta[idx].repeat);
      });
  }

  return { init: init, openSurah: openSurah, highlight: highlight, playRange: playRange,
           playFrom: playFrom,
           current: function () { return current; },
           ayahs: function () { return ayahs.slice(); },
           // للاختبار في Node فقط
           _isCompleteSurah: isCompleteSurah,
           _expectedAyahCount: expectedAyahCount,
           _fetchSurah: fetchSurah };
})();
