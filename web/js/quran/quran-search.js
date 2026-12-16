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
  var DEBOUNCE_MS = 140;        // انتظار قصير بعد الكتابة قبل البحث الفوري
  var PAGE_SIZE = 30;           // حد العرض في كل مرة (ثم «عرض المزيد»)
  var CACHE_MAX_MATCHES = 100;  // أقصى آيات تُحفظ في الكاش لكل عبارة
  var CACHE_MAX_ENTRIES = 20;   // أقصى عبارات محفوظة في الكاش
  var CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // صلاحية الكاش: أسبوع (للنتائج غير الفارغة فقط)
  var MAX_VARIANTS = 9;         // أقصى صيغ إملائية تُجرَّب (الأصلية + بدائلها)

  // ---------- دوال نقية (قابلة للاختبار في Node) ----------

  // تطبيع عبارة البحث: حذف التشكيل والتطويل وتوحيد الألف والياء.
  // لا نحوّل ة إلى هـ لأن خدمة البحث تفرّق بينهما (اختُبر: «الصلاه» بلا نتائج، «الصلاة» 62)؛
  // وبدلًا من ذلك نجرّب بدائل إملائية تلقائيًا إن جاءت الصيغة الأولى فارغة (انظر queryVariants).
  function normalizeQuery(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[ٱإأآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  // كلمات تنتهي بهاء أصلية (ضمير/لفظ الجلالة…) فلا يُرجَّح أن هاءها تاء مربوطة،
  // وكلمات تنتهي بياء أصلية فلا يُرجَّح أنها ألف مقصورة. ليست منعًا مطلقًا:
  // تبقى ضمن البدائل لكن في آخر الترتيب، لأن تحويل كل كلمات العبارة دفعة واحدة
  // قد يفسدها (مثل «الصلاه عليه» أو «علي النبي»)، فنجرّب تركيبات جزئية مرتّبة بالأرجحية.
  var HA_ORIGINAL = {
    "الله": 1, "لله": 1, "بالله": 1, "والله": 1, "فالله": 1, "اله": 1, "الاله": 1,
    "وجه": 1, "وجهه": 1, "فيه": 1, "عليه": 1, "اليه": 1, "منه": 1, "عنه": 1,
    "به": 1, "له": 1, "ربه": 1, "نفسه": 1, "عبده": 1, "قومه": 1, "اهله": 1
  };
  var YA_ORIGINAL = {
    "في": 1, "الذي": 1, "التي": 1, "هي": 1, "لي": 1, "بي": 1,
    "النبي": 1, "نبي": 1, "ربي": 1, "قلبي": 1, "نفسي": 1
  };

  // الصيغ الإملائية البديلة لعبارة مطبّعة، الأصلية أولًا ثم البدائل بالأرجحية:
  // ه في نهاية كلمة ← ة، وي في نهاية كلمة ← ى (لأن التطبيع حوّل ى إلى ي،
  // فمن كتب «موسي/علي» يقصد غالبًا «موسى/على»)، وأخيرًا العكس ة ← ه.
  // تُجرَّب بالترتيب ولا ننتقل لبديل إلا إن فرغت/فشلت الصيغة السابقة،
  // فلا تتغير نتيجة بحث صحيح أصلًا.
  function queryVariants(query) {
    var words = String(query || "").split(" ").filter(Boolean);
    var variants = [words.join(" ")];
    function push(v) {
      if (v && variants.indexOf(v) === -1 && variants.length < MAX_VARIANTS) variants.push(v);
    }
    // مواضع الكلمات القابلة للتحويل الأمامي، مع ترجيح كل موضع
    var spots = [];
    words.forEach(function (w, i) {
      if (/ه$/.test(w)) spots.push({ i: i, to: "ة", likely: !HA_ORIGINAL[w] });
      else if (/ي$/.test(w)) spots.push({ i: i, to: "ى", likely: !YA_ORIGINAL[w] });
    });
    function applySpots(chosen) {
      var out = words.slice();
      chosen.forEach(function (s) { out[s.i] = out[s.i].slice(0, -1) + s.to; });
      return out.join(" ");
    }
    if (spots.length && spots.length <= 6) {
      // كل التركيبات الجزئية، مرتّبة: تحويل المرجّحة وترك غير المرجّحة أولًا
      var combos = [];
      for (var mask = 1; mask < (1 << spots.length); mask++) {
        var chosen = spots.filter(function (_, k) { return mask & (1 << k); });
        var score = chosen.reduce(function (sum, s) { return sum + (s.likely ? 1 : -1); }, 0);
        combos.push({ chosen: chosen, score: score });
      }
      combos.sort(function (a, b) {
        return (b.score - a.score) || (b.chosen.length - a.chosen.length);
      });
      combos.forEach(function (c) { push(applySpots(c.chosen)); });
    } else if (spots.length) {
      // عبارة طويلة: لا نولّد كل التركيبات، يكفي تحويل المرجّحة كلها ثم كل واحدة وحدها
      var likely = spots.filter(function (s) { return s.likely; });
      if (likely.length) push(applySpots(likely));
      likely.forEach(function (s) { push(applySpots([s])); });
      push(applySpots(spots));
    }
    // العكس أخيرًا: ة في نهاية كلمة ← ه (وحدها، ومع تحويل المرجّحة ي/ه إن وُجدت)
    if (words.some(function (w) { return /ة$/.test(w); })) {
      var reversed = words.map(function (w) { return w.replace(/ة$/, "ه"); });
      push(reversed.join(" "));
      var likelySpots = spots.filter(function (s) { return s.likely; });
      if (likelySpots.length) {
        likelySpots.forEach(function (s) { reversed[s.i] = reversed[s.i].slice(0, -1) + s.to; });
        push(reversed.join(" "));
      }
    }
    return variants;
  }

  // تجربة الصيغ بالترتيب حتى أول نتيجة غير فارغة.
  // fetchOne(صيغة) ← Promise<{total, matches}> أو نتيجة فارغة/مرفوضة عند الفشل،
  // cacheLookup(صيغة) ← مدخل كاش صالح أو null (يُفحص لكل صيغة في دورها فقط،
  // حتى لا تسبق نتيجة بديل محفوظةٌ بحثَ الصيغة الأصلية نفسها).
  // تُرجع { query: الصيغة الناجحة, total, matches, fromCache }،
  // أو نتيجة فارغة إن فرغت كل الصيغ، وترفض بآخر خطأ إن فشلت صيغة دون نجاح أيٍّ منها
  // (حتى لا نعرض «لا نتائج» ونحن لا نعلم يقينًا بسبب انقطاع/خطأ خدمة).
  function searchWithVariants(query, fetchOne, cacheLookup) {
    var variants = queryVariants(query);
    var lastError = null;
    function attempt(i) {
      if (i >= variants.length) {
        if (lastError) throw lastError;
        return { query: query, total: 0, matches: [], fromCache: false };
      }
      var variant = variants[i];
      var cached = cacheLookup ? cacheLookup(variant) : null;
      if (cached && cached.matches && cached.matches.length) {
        return {
          query: cached.q || variant,
          total: cached.total || cached.matches.length,
          matches: cached.matches,
          fromCache: true
        };
      }
      return Promise.resolve()
        .then(function () { return fetchOne(variant); })
        .then(function (result) {
          if (result && result.matches && result.matches.length) {
            return {
              query: variant,
              total: result.total || result.matches.length,
              matches: result.matches,
              fromCache: false
            };
          }
          return attempt(i + 1); // فارغة: جرّب الصيغة التالية
        }, function (err) {
          if (err && err.name === "AbortError") throw err; // أُلغي لبحث أحدث: لا بدائل
          lastError = err;
          return attempt(i + 1); // فشلت: جرّب الصيغة التالية أيضًا
        });
    }
    return Promise.resolve().then(function () { return attempt(0); });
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
      "سورة " + item.surahName + "، الآية " + item.ayah + "\n\n— من رفيق المؤمن";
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

  // مدخل كاش صالح = غير منتهٍ وله نتائج فعلًا. النتائج الفارغة لا تُخزَّن أبدًا:
  // فراغ صيغة اليوم قد يزول ببديل إملائي أو بعودة الخدمة، فلا نجمّده أسبوعًا.
  function isUsableCacheEntry(entry) {
    return !!(entry && typeof entry.t === "number" &&
      Date.now() - entry.t <= CACHE_TTL_MS &&
      Array.isArray(entry.matches) && entry.matches.length);
  }
  // تطهير الكاش من المداخل الفارغة/المنتهية/التالفة (منها فارغ قديم خُزّن قبل هذا الإصلاح).
  // تُرجع true إن حُذف شيء، ليُحفظ الكاش المطهَّر.
  function pruneCache(cache) {
    var changed = false;
    Object.keys(cache).forEach(function (k) {
      if (!isUsableCacheEntry(cache[k])) { delete cache[k]; changed = true; }
    });
    return changed;
  }
  function loadCache() {
    var cache = storageGet(CACHE_KEY, {});
    return (cache && typeof cache === "object" && !Array.isArray(cache)) ? cache : {};
  }
  function cacheRead(query) {
    var cache = loadCache();
    if (pruneCache(cache)) storageSet(CACHE_KEY, cache); // تجاهل وطهّر الفارغ القديم
    return cache[query] || null; // { t, total, matches, q?: الصيغة الناجحة فعلًا }
  }
  // effectiveQuery: الصيغة التي نجحت فعلًا إن اختلفت عن مفتاح الحفظ (كتابة المستخدم)،
  // لنعرضها ونبرزها عند إصابة الكاش بدل الصيغة المكتوبة.
  function cacheWrite(query, total, matches, effectiveQuery) {
    var cache = loadCache();
    pruneCache(cache);
    if (!matches || !matches.length || !total) {
      // لا نخزّن الفارغ، ونحذف أي مدخل قديم لهذه العبارة إن وُجد
      delete cache[query];
      storageSet(CACHE_KEY, cache);
      return false;
    }
    cache[query] = {
      t: Date.now(), total: total,
      matches: matches.slice(0, CACHE_MAX_MATCHES),
      q: effectiveQuery || query
    };
    // تقليم الأقدم حتى لا يتضخم التخزين
    var keys = Object.keys(cache).sort(function (a, b) { return cache[b].t - cache[a].t; });
    keys.slice(CACHE_MAX_ENTRIES).forEach(function (k) { delete cache[k]; });
    storageSet(CACHE_KEY, cache);
    return true;
  }
  function cacheDelete(query) {
    var cache = loadCache();
    pruneCache(cache);
    delete cache[query];
    storageSet(CACHE_KEY, cache);
  }

  function loadBookmarks() {
    var list = storageGet(BOOKMARKS_KEY, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (b) {
      return b && typeof b === "object" &&
        Math.floor(Number(b.surah)) >= 1 && Math.floor(Number(b.surah)) <= 114 &&
        Math.floor(Number(b.ayah)) >= 1 && typeof b.text === "string" && b.text.trim();
    }).map(function (b) {
      return { surah: Math.floor(Number(b.surah)), ayah: Math.floor(Number(b.ayah)),
        surahName: typeof b.surahName === "string" ? b.surahName : "",
        text: b.text, addedAt: Number(b.addedAt) || 0 };
    });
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
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
    }
  }

  // إبراز العبارة المبحوث عنها داخل نص الآية (بعقد نصية، بلا innerHTML).
  // query هنا هي الصيغة الناجحة فعلًا (قد تكون بديلًا إملائيًا مثل «الصلاة/على»)،
  // ونطبّعها قبل المقارنة لأن تطبيع النص يحوّل ى إلى ي؛ والطول لا يتغير بهذا التحويل
  // ولا بتحويل ه/ة، فيبقى موضع الإبراز وطوله صحيحين في النص الأصلي.
  function highlightedText(text, query) {
    var frag = document.createDocumentFragment();
    var needle = query ? normalizeQuery(query) : "";
    var idx = needle ? normalizeQuery(text).indexOf(needle) : -1;
    if (idx === -1) { frag.appendChild(document.createTextNode(text)); return frag; }
    // النص من simple-clean بلا تشكيل تقريبًا، فموضع التطابق بعد التطبيع يطابق الأصل غالبًا؛
    // وإن اختلف الطول نعرض النص كما هو دون إبراز خاطئ.
    if (normalizeQuery(text).length !== text.length) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }
    frag.appendChild(document.createTextNode(text.slice(0, idx)));
    var mark = el("mark", "qs-mark", text.slice(idx, idx + needle.length));
    frag.appendChild(mark);
    frag.appendChild(document.createTextNode(text.slice(idx + needle.length)));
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

    // query = الصيغة الناجحة فعلًا (للإبراز)، typedQuery = ما كتبه المستخدم إن اختلف
    function showMatches(query, total, matches, fromCache, typedQuery) {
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
        (typedQuery && typedQuery !== query ? " (بحثتَ عن «" + typedQuery + "»)" : "") +
        (fromCache ? " (من ذاكرة الجهاز)" : "") + ".");
      renderResults(true);
    }

    // جلب صيغة واحدة من الخدمة: نتيجة فارغة عند 404/لا آيات، ورفض عند خطأ شبكة/خدمة
    function fetchVariant(variant, controller) {
      return fetch(API + encodeURIComponent(variant) + "/all/" + EDITION,
        controller ? { signal: controller.signal } : undefined)
        .then(function (r) {
          if (r.status === 404) return { total: 0, matches: [] }; // لا نتائج عند الخدمة
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (j) {
          if (!j || !j.data || !Array.isArray(j.data.matches)) return { total: 0, matches: [] };
          var matches = j.data.matches
            .filter(function (m) { return m && m.surah && m.text; })
            .map(function (m) {
              return {
                surah: m.surah.number,
                ayah: m.numberInSurah,
                surahName: surahName(m.surah.number, m.surah.name),
                text: m.text
              };
            });
          return { total: j.data.count || matches.length, matches: matches };
        });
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

      // الكاش أولًا لما كتبه المستخدم نفسه: نتائج فورية وتعمل دون إنترنت،
      // ومدخل فارغ قديم يُطهَّر هنا ولا يُعرض (cacheRead تتجاهله وتحذفه)
      var cached = cacheRead(query);
      if (cached) {
        showMatches(cached.q || query, cached.total || cached.matches.length,
          cached.matches, true, query);
        return;
      }

      // المصحف كاملًا داخل التطبيق: البحث المحلي أولًا دائمًا، بنت أو من دون نت
      if (window.AzkarOffline && window.AzkarOffline.searchQuranLocal) {
        setStatus("جارٍ البحث في المصحف داخل التطبيق…");
        window.AzkarOffline.searchQuranLocal(query, 100).then(function (matches) {
          if (seq !== state.seq) return;
          showMatches(query, matches.length, matches, true, query);
        }).catch(function () {
          if (seq !== state.seq) return;
          setStatus("تعذر البحث في المصحف داخل التطبيق الآن، حاول مرة أخرى.");
        });
        return;
      }
      if (!navigator.onLine) {
        if (window.AzkarOffline && window.AzkarOffline.searchQuranLocal) {
          setStatus("جارٍ البحث في المصحف داخل التطبيق…");
          window.AzkarOffline.searchQuranLocal(query, 100).then(function (matches) {
            if (seq !== state.seq) return;
            if (matches.length) { showMatches(query, matches.length, matches, true, query); return; }
            resultsBox.textContent = ""; moreBtn.hidden = true;
            setStatus("غير متصل بالإنترنت، ولا نتائج في المصحف المحمّل على جهازك لهذه العبارة. " +
              "إن لم تحمّل المصحف بعد، حمّله من «المزيد ← تحميل النصوص للاستخدام دون اتصال» مرة واحدة بالإنترنت.");
          }).catch(function () {
            if (seq !== state.seq) return;
            setStatus("غير متصل بالإنترنت، والبحث يحتاج المصحف محمّلًا على جهازك أولًا.");
          });
        } else {
          setStatus("غير متصل بالإنترنت، وهذا البحث غير محفوظ على جهازك بعد.");
        }
        return;
      }

      setStatus("جارٍ البحث عن «" + query + "»…");
      var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
      state.controller = controller;

      // الصيغة المكتوبة أولًا، فإن فرغت/فشلت جرّبنا بدائلها الإملائية بالترتيب
      // (ه←ة، ي←ى…)، وكاش كل بديل يُفحص في دوره قبل جلبه من الخدمة
      searchWithVariants(query,
        function (variant) { return fetchVariant(variant, controller); },
        function (variant) { return variant === query ? null : cacheRead(variant); })
        .then(function (result) {
          if (seq !== state.seq) return; // وصل رد بحث قديم بعد بحث أحدث: تجاهله
          if (!result.matches.length) {
            cacheDelete(query); // الفارغ لا يُخزَّن، وأي بقية قديمة تُحذف
            showMatches(query, 0, [], false);
            return;
          }
          if (!result.fromCache) cacheWrite(result.query, result.total, result.matches);
          // نحفظ أيضًا تحت كتابة المستخدم مع الصيغة الناجحة، فتكرار «الصلاه»
          // يصيب الكاش فورًا ويُبرز «الصلاة» دون جلب جديد
          if (result.query !== query) {
            cacheWrite(query, result.total, result.matches, result.query);
          }
          showMatches(result.query, result.total, result.matches, result.fromCache, query);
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
    _bookmarkId: bookmarkId,
    _queryVariants: queryVariants,
    _searchWithVariants: searchWithVariants,
    _cacheRead: cacheRead,
    _cacheWrite: cacheWrite,
    _highlightedText: highlightedText
  };
})();
