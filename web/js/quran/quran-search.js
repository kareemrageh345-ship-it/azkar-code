// بحث في القرآن الكريم بالكلمة أو العبارة + علامات مرجعية للآيات.
// المصدر: AlQuran Cloud (بحث بلا مفتاح) بنسخة quran-simple-clean (نص بلا تشكيل،
// مناسب للبحث) — https://api.alquran.cloud/v1/search/{العبارة}/all/quran-simple-clean
// الانتقال للآية: نُطلق حدثًا على document باسم "azkar:open-ayah"
//   detail = { surah: رقم السورة, ayah: رقم الآية }
// ليتولى التطبيق إظهار تبويب المصحف، ثم نستدعي window.Quran.openSurah(surah, ayah)
// إن وُجدت (وهي الدالة الموجودة أصلًا في js/quran.js وتفتح السورة عند الآية المطلوبة).
// الاستعمال: QuranSearch.init("معرّف الحاوية") — الحاوية فارغة ونحن نبني داخلها كل شيء.
window.QuranSearch = (function () {
  "use strict";

  var API = "https://api.alquran.cloud/v1/search/";
  var EDITION = "quran-simple-clean";
  var CACHE_KEY = "azkar_qsearch_cache_v1";      // كاش نتائج البحث
  var BOOKMARKS_KEY = "azkar_ayah_bookmarks_v1"; // العلامات المرجعية
  var DEBOUNCE_MS = 450;        // انتظار قصير بعد الكتابة قبل البحث الفوري
  var PAGE_SIZE = 30;           // حد العرض في كل مرة (ثم «عرض المزيد»)
  var CACHE_MAX_MATCHES = 100;  // أقصى آيات تُحفظ في الكاش لكل عبارة
  var CACHE_MAX_ENTRIES = 20;   // أقصى عبارات محفوظة في الكاش
  var CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // صلاحية الكاش: أسبوع

  // ---------- دوال نقية (قابلة للاختبار في Node) ----------

  // تطبيع عبارة البحث: حذف التشكيل والتطويل وتوحيد الألف والياء.
  // لا نحوّل ة إلى هـ لأن خدمة البحث تفرّق بينهما (اختُبر: «الصلاه» بلا نتائج، «الصلاة» 62).
  function normalizeQuery(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[ٱإأآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  function bookmarkId(surah, ayah) { return surah + ":" + ayah; }

  function isBookmarked(list, surah, ayah) {
    return list.some(function (b) { return b.surah === surah && b.ayah === ayah; });
  }

  // إضافة علامة إن لم توجد، أو حذفها إن وُجدت. تُرجع { list, added }
  function toggleBookmark(list, item) {
    if (isBookmarked(list, item.surah, item.ayah)) {
      return {
        added: false,
        list: list.filter(function (b) { return !(b.surah === item.surah && b.ayah === item.ayah); })
      };
    }
    return { added: true, list: [item].concat(list) }; // الأحدث أولًا
  }

  // نص المشاركة بنفس أسلوب js/share.js
  function formatShare(item) {
    return "🌿 آية كريمة\n\n﴿" + item.text + "﴾\n\n" +
      "سورة " + item.surahName + "، الآية " + item.ayah + "\n\n— من برنامج الأذكار";
  }

  // ---------- التخزين المحلي ----------
  function storageGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* امتلاء/منع: نتجاهل بهدوء */ }
  }

  function cacheRead(query) {
    var cache = storageGet(CACHE_KEY, {});
    var entry = cache[query];
    if (!entry || Date.now() - entry.t > CACHE_TTL_MS) return null;
    return entry; // { t, total, matches }
  }
  function cacheWrite(query, total, matches) {
    var cache = storageGet(CACHE_KEY, {});
    cache[query] = { t: Date.now(), total: total, matches: matches.slice(0, CACHE_MAX_MATCHES) };
    // تقليم الأقدم حتى لا يتضخم التخزين
    var keys = Object.keys(cache).sort(function (a, b) { return cache[b].t - cache[a].t; });
    keys.slice(CACHE_MAX_ENTRIES).forEach(function (k) { delete cache[k]; });
    storageSet(CACHE_KEY, cache);
  }

  function loadBookmarks() {
    var list = storageGet(BOOKMARKS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  // ---------- أدوات واجهة صغيرة ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function surahName(num, fallback) {
    // الاسم من قائمة السور المحلية إن وُجدت (js/surahs.js)، وإلا اسم الخدمة
    if (window.SURAHS && window.SURAHS[num - 1]) {
      return window.SURAHS[num - 1].name.replace(/[\u064B-\u065F\u0670]/g, "");
    }
    return String(fallback || "").replace(/^سُورَةُ\s*/, "");
  }

  // فتح الآية في المصحف: حدث للتطبيق أولًا (لإظهار التبويب)، ثم دالة المصحف نفسها
  function openAyah(surah, ayah) {
    try {
      document.dispatchEvent(new CustomEvent("azkar:open-ayah", {
        detail: { surah: surah, ayah: ayah }
      }));
    } catch (e) { /* بيئة بلا CustomEvent: نكمل بالاستدعاء المباشر */ }
    if (window.Quran && typeof window.Quran.openSurah === "function") {
      window.Quran.openSurah(surah, ayah);
      return true;
    }
    return false;
  }

  function shareAyah(item, statusFn) {
    var text = formatShare(item);
    if (navigator.share) {
      navigator.share({ title: "آية كريمة", text: text }).catch(function (err) {
        if (err && err.name === "AbortError") return; // ألغى المستخدم بنفسه
        copyText(text, statusFn);
      });
    } else {
      copyText(text, statusFn);
    }
  }
  function copyText(text, statusFn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { statusFn("نُسخت الآية، الصقها أين تشاء 🌿"); },
        function () { statusFn("تعذر النسخ على هذا الجهاز"); }
      );
    } else {
      // آخر حل: واتساب كما في share.js
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
    }
  }

  // إبراز العبارة المبحوث عنها داخل نص الآية (بعقد نصية، بلا innerHTML)
  function highlightedText(text, query) {
    var frag = document.createDocumentFragment();
    var idx = query ? normalizeQuery(text).indexOf(query) : -1;
    if (idx === -1) { frag.appendChild(document.createTextNode(text)); return frag; }
    // النص من simple-clean بلا تشكيل تقريبًا، فموضع التطابق بعد التطبيع يطابق الأصل غالبًا؛
    // وإن اختلف الطول نعرض النص كما هو دون إبراز خاطئ.
    if (normalizeQuery(text).length !== text.length) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }
    frag.appendChild(document.createTextNode(text.slice(0, idx)));
    var mark = el("mark", "qs-mark", text.slice(idx, idx + query.length));
    frag.appendChild(mark);
    frag.appendChild(document.createTextNode(text.slice(idx + query.length)));
    return frag;
  }

  // ---------- الوحدة ----------
  function init(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.textContent = "";
    container.classList.add("feat-c");

    var bookmarks = loadBookmarks();
    var state = { query: "", total: 0, matches: [], shown: 0, seq: 0, controller: null };

    // عنوان وحقل بحث
    container.appendChild(el("h3", "fc-title", "🔎 البحث في القرآن الكريم"));
    var hint = el("p", "fc-hint", "اكتب كلمة أو عبارة، وستظهر الآيات التي وردت فيها فورًا.");
    container.appendChild(hint);

    var input = el("input", "fc-input qs-input");
    input.type = "search";
    input.placeholder = "مثال: إن الله مع الصابرين";
    input.setAttribute("aria-label", "ابحث في القرآن الكريم");
    input.autocomplete = "off";
    container.appendChild(input);

    var status = el("p", "fc-status");
    status.setAttribute("aria-live", "polite");
    container.appendChild(status);

    var resultsBox = el("div", "qs-results");
    container.appendChild(resultsBox);

    var moreBtn = el("button", "fc-btn fc-btn-ghost qs-more", "عرض المزيد من النتائج");
    moreBtn.type = "button";
    moreBtn.hidden = true;
    container.appendChild(moreBtn);

    // قسم العلامات المرجعية
    var bmTitle = el("h4", "fc-subtitle", "🔖 علاماتي المرجعية");
    container.appendChild(bmTitle);
    var bmBox = el("div", "qs-bookmarks");
    container.appendChild(bmBox);

    function setStatus(text) { status.textContent = text; }

    function ayahCard(item, query, inBookmarks) {
      var card = el("article", "fc-card qs-card");
      var head = el("div", "qs-card-head");
      head.appendChild(el("strong", "qs-ref",
        "سورة " + item.surahName + " — الآية " + item.ayah));
      card.appendChild(head);

      var body = el("p", "qs-ayah");
      body.appendChild(highlightedText(item.text, query));
      card.appendChild(body);

      var actions = el("div", "fc-actions");
      var openBtn = el("button", "fc-btn", "فتح في المصحف");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () {
        if (!openAyah(item.surah, item.ayah)) {
          setStatus("المصحف غير متاح في هذه الصفحة الآن");
        }
      });
      actions.appendChild(openBtn);

      var saved = isBookmarked(bookmarks, item.surah, item.ayah);
      var bmBtn = el("button", "fc-btn fc-btn-ghost",
        inBookmarks ? "حذف العلامة" : (saved ? "🔖 محفوظة — إزالة" : "🔖 حفظ علامة"));
      bmBtn.type = "button";
      bmBtn.addEventListener("click", function () {
        var res = toggleBookmark(bookmarks, {
          surah: item.surah, ayah: item.ayah,
          surahName: item.surahName, text: item.text, addedAt: Date.now()
        });
        bookmarks = res.list;
        storageSet(BOOKMARKS_KEY, bookmarks);
        setStatus(res.added ? "حُفظت العلامة المرجعية 🔖" : "حُذفت العلامة المرجعية");
        renderBookmarks();
        renderResults(false); // تحديث أزرار الحفظ في النتائج
      });
      actions.appendChild(bmBtn);

      var shareBtn = el("button", "fc-btn fc-btn-ghost", "مشاركة");
      shareBtn.type = "button";
      shareBtn.addEventListener("click", function () { shareAyah(item, setStatus); });
      actions.appendChild(shareBtn);

      card.appendChild(actions);
      return card;
    }

    function renderBookmarks() {
      bmBox.textContent = "";
      bmTitle.textContent = "🔖 علاماتي المرجعية (" + bookmarks.length + ")";
      if (!bookmarks.length) {
        bmBox.appendChild(el("p", "fc-hint",
          "لا علامات بعد. احفظ أي آية من نتائج البحث لتجدها هنا دائمًا، حتى دون إنترنت."));
        return;
      }
      bookmarks.forEach(function (b) { bmBox.appendChild(ayahCard(b, "", true)); });
    }

    function renderResults(resetShown) {
      if (resetShown) state.shown = Math.min(PAGE_SIZE, state.matches.length);
      resultsBox.textContent = "";
      state.matches.slice(0, state.shown).forEach(function (m) {
        resultsBox.appendChild(ayahCard(m, state.query, false));
      });
      var hasMore = state.shown < state.matches.length;
      moreBtn.hidden = !hasMore;
      if (state.total > state.matches.length && !hasMore && state.matches.length) {
        resultsBox.appendChild(el("p", "fc-hint",
          "عرضنا أول " + state.matches.length + " آية من " + state.total +
          " — جرّب عبارة أطول لتضييق النتائج."));
      }
    }

    moreBtn.addEventListener("click", function () {
      state.shown = Math.min(state.shown + PAGE_SIZE, state.matches.length);
      renderResults(false);
    });

    function showMatches(query, total, matches, fromCache) {
      state.query = query;
      state.total = total;
      state.matches = matches;
      if (!matches.length) {
        resultsBox.textContent = "";
        moreBtn.hidden = true;
        setStatus("لا توجد آيات فيها «" + query + "». تأكد من الإملاء أو جرّب كلمة أخرى.");
        return;
      }
      setStatus("وجدنا " + total + " آية فيها «" + query + "»" +
        (fromCache ? " (من ذاكرة الجهاز)" : "") + ".");
      renderResults(true);
    }

    function doSearch(rawQuery) {
      var query = normalizeQuery(rawQuery);
      state.seq += 1;
      var seq = state.seq;
      if (state.controller) state.controller.abort();

      if (query.length < 2) {
        state.matches = []; state.total = 0;
        resultsBox.textContent = ""; moreBtn.hidden = true;
        setStatus(query ? "اكتب حرفين على الأقل للبحث." : "");
        return;
      }

      // الكاش أولًا: نتائج فورية وتعمل دون إنترنت لما بحثت عنه من قبل
      var cached = cacheRead(query);
      if (cached) { showMatches(query, cached.total, cached.matches, true); return; }

      setStatus("جارٍ البحث عن «" + query + "»…");
      var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
      state.controller = controller;

      fetch(API + encodeURIComponent(query) + "/all/" + EDITION,
        controller ? { signal: controller.signal } : undefined)
        .then(function (r) {
          if (r.status === 404) return { code: 404, data: null }; // لا نتائج عند الخدمة
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (j) {
          if (seq !== state.seq) return; // وصل رد بحث قديم بعد بحث أحدث: تجاهله
          if (!j || j.code === 404 || !j.data || !j.data.matches) {
            cacheWrite(query, 0, []);
            showMatches(query, 0, [], false);
            return;
          }
          var matches = j.data.matches.map(function (m) {
            return {
              surah: m.surah.number,
              ayah: m.numberInSurah,
              surahName: surahName(m.surah.number, m.surah.name),
              text: m.text
            };
          });
          cacheWrite(query, j.data.count, matches);
          showMatches(query, j.data.count, matches, false);
        })
        .catch(function (err) {
          if (seq !== state.seq) return;
          if (err && err.name === "AbortError") return; // ألغيناه نحن لبحث أحدث
          resultsBox.textContent = ""; moreBtn.hidden = true;
          setStatus(navigator.onLine
            ? "تعذر البحث الآن، حاول مرة أخرى بعد قليل."
            : "لا يوجد اتصال بالإنترنت، وهذا البحث غير محفوظ على جهازك بعد.");
        });
    }

    // بحث فوري أثناء الكتابة مع تهدئة (debounce)
    var timer = null;
    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { doSearch(input.value); }, DEBOUNCE_MS);
    }, { passive: true });

    renderBookmarks();
    return { search: doSearch, openAyah: openAyah };
  }

  return {
    init: init,
    openAyah: openAyah,
    // للاختبار في Node فقط
    _normalizeQuery: normalizeQuery,
    _toggleBookmark: toggleBookmark,
    _isBookmarked: isBookmarked,
    _formatShare: formatShare,
    _bookmarkId: bookmarkId
  };
})();
