// قسم الأحاديث النبوية: اختيار المصدر أولًا، ثم تصفح أحاديثه وبحثها.
// ترتيب المصادر بطلب كريم: البخاري، ثم مسلم، ثم بقية الكتب الستة حسب الشهرة،
// ثم الموطأ، ثم رياض الصالحين، ثم الأربعون النووية، ثم الأحاديث القدسية.
// البيانات العربية من hadith-api على jsDelivr، ورياض الصالحين من islamic.app API.
// لا نكتب نص حديث بأيدينا: كل نص يأتي كما هو من المصدر مع رقمه وكتابه ودرجته إن وفرها.
window.AzkarHadith = (function () {
  "use strict";

  var CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/";
  // البخاري ومسلم والترمذي ملفاتها داخل التطبيق نفسه بطلب كريم: تعمل دون نت
  var BUNDLED = {
    bukhari: "data/ara-bukhari.min.json",
    muslim: "data/ara-muslim.min.json",
    abudawud: "data/ara-abudawud.min.json",
    tirmidhi: "data/ara-tirmidhi.min.json",
    nasai: "data/ara-nasai.min.json",
    ibnmajah: "data/ara-ibnmajah.min.json",
    malik: "data/ara-malik.min.json",
    riyad: "data/ara-riyad.json",
    nawawi: "data/ara-nawawi.min.json",
    qudsi: "data/ara-qudsi.min.json"
  };
  var PAGE_SIZE = 20;
  // رياض الصالحين يصل على أجزاء كثيرة (كتاب × صفحات من 100 حديث):
  // نجلبها بتوازٍ محدود بدل التتابع، ونعيد محاولة الجزء الفاشل،
  // ونحفظ كل جزء وصل في كاش جزئي حتى يُستكمل الناقص فقط عند إعادة الفتح.
  var RIYAD_BASE = "https://api.islamic.app/v1/hadith/collections/riyadussalihin";
  var RIYAD_CONCURRENCY = 4;   // أقصى عدد طلبات متوازية، حتى لا نضغط على المصدر أو الاتصال
  var RIYAD_ATTEMPTS = 3;      // محاولات كل جزء قبل اعتباره ناقصًا في هذه الفتحة
  var RIYAD_MANIFEST_KEY = "azkar_riyad_manifest_v1";
  var RIYAD_CHUNK_PREFIX = "azkar_riyad_chunk_v1:";

  // قائمة المصادر بترتيب الشهرة الذي طلبه كريم
  var SOURCES = [
    { id: "bukhari", edition: "ara-bukhari", title: "صحيح البخاري", author: "الإمام محمد بن إسماعيل البخاري", icon: "📗" },
    { id: "muslim", edition: "ara-muslim", title: "صحيح مسلم", author: "الإمام مسلم بن الحجاج النيسابوري", icon: "📘" },
    { id: "abudawud", edition: "ara-abudawud", title: "سنن أبي داود", author: "الإمام أبو داود السجستاني", icon: "📙" },
    { id: "tirmidhi", edition: "ara-tirmidhi", title: "جامع الترمذي", author: "الإمام محمد بن عيسى الترمذي", icon: "📕" },
    { id: "nasai", edition: "ara-nasai", title: "سنن النسائي", author: "الإمام أحمد بن شعيب النسائي", icon: "📒" },
    { id: "ibnmajah", edition: "ara-ibnmajah", title: "سنن ابن ماجه", author: "الإمام محمد بن يزيد ابن ماجه", icon: "📓" },
    { id: "malik", edition: "ara-malik", title: "موطأ مالك", author: "الإمام مالك بن أنس", icon: "📔" },
    { id: "riyad", edition: null, title: "رياض الصالحين", author: "الإمام يحيى بن شرف النووي", icon: "🌿" },
    { id: "nawawi", edition: "ara-nawawi", title: "الأربعون النووية", author: "الإمام يحيى بن شرف النووي", icon: "✨" },
    { id: "qudsi", edition: "ara-qudsi", title: "الأحاديث القدسية", author: "أربعون حديثًا قدسيًا", icon: "🤲" }
  ];

  var el = {};
  var cache = {};          // بيانات كل مصدر بعد تحميله في هذه الجلسة
  var inflight = {};       // تحميل جارٍ لكل مصدر، حتى لا يتكرر عند الضغط المتكرر
  var current = null;      // المصدر المفتوح الآن
  var filtered = [];       // نتيجة البحث/الكتاب الحالي
  var shown = 0;           // كم حديثًا معروضًا الآن (تصفح تدريجي)
  var favs = load("azkar_hadith_favs", []);
  if (!Array.isArray(favs)) favs = [];
  favs = favs.filter(function (f) {
    return f && typeof f === "object" && typeof f.text === "string" && f.text.trim() &&
      SOURCES.some(function (s) { return s.id === f.source; });
  });
  var dailyLoaded = false;
  var openSeq = 0; // آخر فتح مصدر فقط يملك الواجهة

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s); }

  // تطبيع البحث العربي: إزالة التشكيل وتوحيد الهمزات والتاء المربوطة
  function normalize(s) {
    return esc(s).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/\s+/g, " ").trim().toLowerCase();
  }

  // ---------- جلب البيانات مع كاش المتصفح لما قُرئ ----------
  function fetchJson(url) {
    function direct() {
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      });
    }
    if (!window.caches) return direct();
    // Cache API يحفظ الملفات الكبيرة (البخاري ~9MB) لتعمل دون اتصال بعد أول قراءة،
    // ويحفظ أيضًا كل جزء وصل من رياض الصالحين فيُستكمل الناقص فقط عند إعادة الفتح.
    return caches.open("azkar-hadith-v1").then(function (c) {
      return c.match(url).then(function (hit) {
        if (hit) return hit.json();
        return fetch(url).then(function (r) {
          if (!r.ok) { var e = new Error("http " + r.status); e.fromNetwork = true; throw e; }
          try {
            var put = c.put(url, r.clone());
            if (put && put.catch) put.catch(function () {}); // امتلاء الكاش لا يُسقط القراءة
          } catch (e2) {}
          return r.json();
        }, function () {
          // فشل الشبكة نفسه: لا نعيد الطلب خفية هنا، فإعادة المحاولة قرار الطالب
          var e = new Error("network"); e.fromNetwork = true; throw e;
        });
      });
    }).catch(function (err) {
      // عطل في الكاش وحده لا يمنع الجلب المباشر، أما فشل الشبكة فيُرفع كما هو
      if (err && err.fromNetwork) throw err;
      return direct();
    });
  }

  function delay(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  // جلب مع إعادة محاولة متباعدة؛ عند 429 ننتظر أطول احترامًا لحد المصدر
  function fetchJsonRetry(url, attemptsLeft) {
    return fetchJson(url).catch(function (err) {
      if (attemptsLeft <= 1) throw err;
      var wait = /http 429/.test((err && err.message) || "")
        ? 2000
        : 400 * (RIYAD_ATTEMPTS - attemptsLeft + 1);
      return delay(wait).then(function () { return fetchJsonRetry(url, attemptsLeft - 1); });
    });
  }

  // تحويل بيانات hadith-api لشكل موحد للعرض
  function fromEdition(src, j) {
    var sections = (j.metadata && j.metadata.sections) || {};
    var items = (Array.isArray(j.hadiths) ? j.hadiths : []).filter(function (h) {
      return h && typeof h.text === "string" && h.text.trim();
    }).map(function (h) {
      var book = h.reference && h.reference.book;
      return {
        number: h.hadithnumber,
        text: h.text.trim(),
        book: book,
        bookName: sections[String(book)] || (book ? "الكتاب " + book : "أحاديث بلا كتاب محدد"),
        chapter: h.chapter || "",
        grades: (Array.isArray(h.grades) ? h.grades : []).filter(function (g) {
          return g && (g.name || g.grade);
        }).map(function (g) { return (g.name || "") + ": " + (g.grade || ""); })
      };
    });
    return { source: src, items: items, totalInSource: (Array.isArray(j.hadiths) ? j.hadiths : []).length, sections: sections };
  }

  // رياض الصالحين من islamic.app: كتب ثم أحاديث كل كتاب على أجزاء من 100 حديث.
  // الأجزاء تُجلب بتوازٍ محدود مع إعادة محاولة، وكل جزء وصل يُحفظ وحده في
  // كاش جزئي (localStorage، وفوقه Cache API داخل fetchJson)، ففشل جزء واحد
  // لا يُسقط الكل: نعرض ما توفر مع تنبيه بالنقص، وإعادة الفتح تستكمل الناقص فقط.
  function riyadChunkKey(bookNumber, offset) {
    return RIYAD_CHUNK_PREFIX + bookNumber + ":" + offset;
  }

  // جزء محفوظ صالح فقط إن طابق عدد أحاديث كتابه الحالي، حتى لا نعرض نسخة قديمة
  // لو تغيرت بيانات المصدر؛ أي خلل في الحفظ يعني ببساطة: اجلبه من جديد.
  function readRiyadChunk(task) {
    var v = load(riyadChunkKey(task.book.bookNumber, task.offset), null);
    if (!v || v.count !== task.count || !Array.isArray(v.items) || !v.items.length) return null;
    for (var i = 0; i < v.items.length; i++) {
      if (!v.items[i] || !v.items[i].text) return null;
    }
    return v.items;
  }

  function parseRiyadChunk(book, hj) {
    var items = [];
    ((hj.data && hj.data.hadiths) || []).forEach(function (h) {
      var body = h.ar && (h.ar.text || h.ar.body) || "";
      body = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (!body) return;
      items.push({
        number: h.hadithNumber,
        text: body,
        book: book.bookNumber,
        bookName: (book.name && book.name.ar) || "",
        chapter: (h.chapterTitle && h.chapterTitle.ar) || "",
        grades: []
      });
    });
    return items;
  }

  function fetchRiyad(src, onProgress) {
    function progress(done, total) {
      if (onProgress) { try { onProgress(done, total); } catch (e) {} }
    }
    // قائمة الكتب المحفوظة تكفي للاستئناف، فلا نطلبها من جديد ولا ننتظرها دون اتصال؛
    // أول مرة فقط نجلبها (مع إعادة محاولة) ونحفظها قبل أي جزء.
    var manifest = load(RIYAD_MANIFEST_KEY, null);
    var booksPromise;
    if (manifest && Array.isArray(manifest.books) && manifest.books.length) {
      booksPromise = Promise.resolve(manifest.books);
    } else {
      booksPromise = fetchJsonRetry(RIYAD_BASE + "/books", RIYAD_ATTEMPTS).then(function (bj) {
        var books = (bj && bj.data) || [];
        if (!books.length) throw new Error("empty books");
        save(RIYAD_MANIFEST_KEY, { books: books });
        return books;
      });
    }
    return booksPromise.then(function (books) {
      // مهام الأجزاء بترتيب الكتب والصفحات نفسه دائمًا، مهما اختلف ترتيب الوصول
      var tasks = [];
      var expectedTotal = 0;
      books.forEach(function (b) {
        var count = Number(b.hadithCount);
        if (isFinite(count) && count > 0) expectedTotal += count;
        else count = 100; // عدد غير معلوم: صفحة واحدة كما كان، ولا نخترع مجموعًا
        for (var o = 0; o < count; o += 100) {
          tasks.push({ book: b, offset: o, count: count, items: null });
        }
      });
      var done = 0, missing = 0, missingExpected = 0;
      tasks.forEach(function (t) {
        var cached = readRiyadChunk(t);
        if (cached) { t.items = cached; done++; }
      });
      progress(done, tasks.length);
      var pending = tasks.filter(function (t) { return !t.items; });
      var next = 0;
      // عامل يسحب المهمة التالية فور فراغه: توازٍ بحد RIYAD_CONCURRENCY لا دفعات جامدة
      function worker() {
        if (next >= pending.length) return Promise.resolve();
        var task = pending[next++];
        var url = RIYAD_BASE + "/books/" + encodeURIComponent(task.book.bookNumber) +
          "/hadiths?limit=100&offset=" + task.offset;
        return fetchJsonRetry(url, RIYAD_ATTEMPTS).then(function (hj) {
          task.items = parseRiyadChunk(task.book, hj);
          // جزء بلا عناصر صالحة ناقص لا مكتمل: لا يُحفظ ولا يُعامل كمنجز
          if (!task.items.length) throw new Error("empty riyad chunk");
          // حفظ فوري لكل جزء وصل؛ إن امتلأ localStorage يبقى الجزء في Cache API
          save(riyadChunkKey(task.book.bookNumber, task.offset),
            { count: task.count, items: task.items });
        }).catch(function () {
          // فشل هذا الجزء وحده بعد كل المحاولات: يُسجل ناقصًا ولا يُسقط الباقي
          missing++;
          missingExpected += Math.min(100, task.count - task.offset);
          task.items = [];
        }).then(function () {
          done++;
          progress(done, tasks.length);
          return worker();
        });
      }
      var workers = [];
      for (var i = 0; i < Math.min(RIYAD_CONCURRENCY, pending.length); i++) workers.push(worker());
      return Promise.all(workers).then(function () {
        var items = [];
        tasks.forEach(function (t) { items = items.concat(t.items || []); });
        items.sort(function (a, b) { return Number(a.number) - Number(b.number); });
        // لا شيء متاحًا إطلاقًا: خطأ صريح بدل صفحة فارغة توهم أن المصدر خالٍ
        if (!items.length && missing) throw new Error("riyad unavailable");
        var sections = {};
        books.forEach(function (b) { sections[String(b.bookNumber)] = (b.name && b.name.ar) || ""; });
        return {
          source: src, items: items, totalInSource: items.length, sections: sections,
          partial: missing > 0, missingRequests: missing, missingExpected: missingExpected,
          expectedTotal: expectedTotal,
          totalRequests: tasks.length, loadedRequests: tasks.length - missing
        };
      });
    });
  }

  function loadSource(src, onProgress) {
    var cached = cache[src.id];
    // الناقص لا يُعامل كمكتمل: إعادة فتح المصدر تستكمل أجزاءه الناقصة فقط
    if (cached && !cached.partial) return Promise.resolve(cached);
    if (inflight[src.id]) return inflight[src.id];
    var p = BUNDLED[src.id]
      ? fetch(BUNDLED[src.id]).then(function (r) {
          if (!r.ok) throw new Error("bundled http " + r.status);
          return r.json();
        }).then(function (j) { return fromEdition(src, j); })
      : src.edition ? fetchJson(CDN + src.edition + ".min.json").then(function (j) { return fromEdition(src, j); })
                    : fetchRiyad(src, onProgress);
    var tracked = p.then(function (data) {
      cache[src.id] = data;
      delete inflight[src.id];
      return data;
    }, function (err) {
      delete inflight[src.id];
      throw err;
    });
    inflight[src.id] = tracked;
    return tracked;
  }

  // ---------- الواجهة ----------
  function countLabel(data) {
    return data.partial
      ? data.items.length + " حديثًا متاحًا (غير مكتمل — اضغط للاستكمال)"
      : data.items.length + " حديثًا";
  }

  function buildSourceGrid() {
    el.hadithSources.innerHTML = "";
    SOURCES.forEach(function (src, i) {
      var b = document.createElement("button");
      b.className = "hadith-source";
      b.setAttribute("data-source", src.id);
      var t = document.createElement("span"); t.textContent = src.icon + " " + src.title;
      var a = document.createElement("small"); a.textContent = src.author;
      var n = document.createElement("small"); n.className = "hadith-count";
      n.textContent = cache[src.id] ? countLabel(cache[src.id]) : "اضغط لفتح أحاديثه";
      b.appendChild(t); b.appendChild(a); b.appendChild(n);
      b.addEventListener("click", function () { openSource(src); });
      el.hadithSources.appendChild(b);
    });
    renderResume();
    renderFavs();
    loadDaily();
  }

  function renderResume() {
    var last = load("azkar_hadith_last", null);
    if (!last) { el.hadithResume.hidden = true; return; }
    var src = SOURCES.filter(function (s) { return s.id === last.source; })[0];
    if (!src) { el.hadithResume.hidden = true; return; }
    el.hadithResume.hidden = false;
    el.hadithResume.textContent = "📖 أكمل من حيث توقفت: " + src.title + " — حديث رقم " + last.number;
    el.hadithResume.onclick = function () {
      openSource(src).then(function () {
        el.hadithSearch.value = String(last.number);
        applyFilter();
      });
    };
  }

  function openSource(src) {
    var seq = ++openSeq;
    var yAtPress = window.ScrollMemory ? window.ScrollMemory.currentY() : 0;
    // المصدر صفحة متداخلة: الرجوع منه خطوة لقائمة المصادر بكل طرق الرجوع
    if (window.PageRouter) window.PageRouter.pushNested("hadith:source:" + src.id, src.title,
      function () {
        el.hadithBrowser.hidden = false;
        var card = el.hadithSources.closest(".card"); if (card) card.hidden = true;
      },
      function () {
        openSeq++; // رجوع أثناء التحميل: الرد المتأخر لا يعيد فتح المصدر
        el.hadithBrowser.hidden = true;
        var card = el.hadithSources.closest(".card"); if (card) card.hidden = false;
      });
    el.hadithStatus.textContent = BUNDLED[src.id]
      ? "⏳ جارٍ فتح " + src.title + " من داخل التطبيق…"
      : "⏳ جارٍ تحميل " + src.title + "… أول مرة قد تأخذ لحظات حسب اتصالك.";
    el.hadithBrowser.hidden = true;
    return loadSource(src, function (doneParts, totalParts) {
      if (seq !== openSeq) return;
      el.hadithStatus.textContent = "⏳ جارٍ تحميل " + src.title + "… وصل " + doneParts +
        " من " + totalParts + " جزءًا. أول مرة قد تأخذ لحظات حسب اتصالك.";
    }).then(function (data) {
      if (seq !== openSeq) return data; // رد مصدر سابق لا يطغى على الأحدث
      current = data;
      el.hadithStatus.textContent = "";
      el.hadithTitle.textContent = src.icon + " " + src.title;
      // تنبيه النقص داخل صفحة المصدر نفسها (hadithMeta)، لأن بطاقة قائمة
      // المصادر التي تحمل hadithStatus تُخفى عند فتح المصدر فلا يراه المستخدم
      var meta = src.author + " — " + data.items.length + " حديثًا";
      if (data.partial) {
        meta += " متاحًا الآن. ⚠️ لم يصل " + data.missingRequests + " جزءًا (نحو " +
          data.missingExpected + " حديثًا) الآن، فقد لا يظهر الناقص في البحث أو الكتب. " +
          "ما وصل محفوظ في جهازك؛ ارجع وافتح المصدر مرة أخرى لاستكمال الناقص فقط.";
      } else if (data.totalInSource > data.items.length) {
        meta += " (من " + data.totalInSource + " في ملف المصدر، وبعضها بلا نص عربي فلا يُعرض)";
      }
      el.hadithMeta.textContent = meta;
      buildBookFilter(data);
      el.hadithSearch.value = "";
      el.hadithBrowser.hidden = false;
      var srcCard = el.hadithSources.closest(".card"); if (srcCard) srcCard.hidden = true;
      applyFilter();
      buildSourceGridCounts();
      if (window.ScrollMemory) window.ScrollMemory.restoreCurrent(yAtPress);
    }).catch(function () {
      if (seq !== openSeq) return;
      el.hadithStatus.textContent = "⚠️ تعذر تحميل " + src.title + " الآن. تحقق من الاتصال ثم اضغط المصدر مرة أخرى؛ ما قُرئ سابقًا يبقى محفوظًا في جهازك.";
    });
  }

  function buildSourceGridCounts() {
    el.hadithSources.querySelectorAll("[data-source]").forEach(function (b) {
      var id = b.getAttribute("data-source");
      if (cache[id]) b.querySelector(".hadith-count").textContent = countLabel(cache[id]);
    });
  }

  function buildBookFilter(data) {
    el.hadithBook.innerHTML = "";
    var all = document.createElement("option"); all.value = ""; all.textContent = "كل الكتب والأبواب";
    el.hadithBook.appendChild(all);
    var seen = {};
    data.items.forEach(function (h) {
      var k = String(h.book);
      if (seen[k]) return; seen[k] = true;
      var o = document.createElement("option");
      o.value = k;
      o.textContent = h.bookName ? h.bookName : "الكتاب " + k;
      el.hadithBook.appendChild(o);
    });
  }

  function applyFilter() {
    if (!current) return;
    var q = normalize(el.hadithSearch.value);
    var book = el.hadithBook.value;
    filtered = current.items.filter(function (h) {
      if (book && String(h.book) !== book) return false;
      if (!q) return true;
      return String(h.number) === q || normalize(h.text).indexOf(q) !== -1;
    });
    shown = 0;
    el.hadithList.innerHTML = "";
    el.hadithResultCount.textContent = filtered.length ? "النتيجة: " + filtered.length + " حديثًا" : "لا نتائج مطابقة لبحثك في هذا المصدر.";
    renderMore();
  }

  function isFav(srcId, number) {
    return favs.some(function (f) { return f.source === srcId && String(f.number) === String(number); });
  }

  function hadithCard(src, h) {
    var card = document.createElement("article");
    card.className = "hadith-card";
    var head = document.createElement("p"); head.className = "hadith-head";
    head.textContent = src.title + " — حديث رقم " + h.number +
      (h.bookName ? " • " + h.bookName : "") + (h.chapter ? " • " + h.chapter : "");
    var text = document.createElement("p"); text.className = "hadith-text"; text.textContent = h.text;
    card.appendChild(head); card.appendChild(text);
    if (h.grades && h.grades.length) {
      var g = document.createElement("p"); g.className = "source";
      g.textContent = "الدرجة كما في المصدر: " + h.grades.join("، ");
      card.appendChild(g);
    }
    var row = document.createElement("div"); row.className = "row";
    var favBtn = document.createElement("button");
    favBtn.textContent = isFav(src.id, h.number) ? "⭐ في المفضلة" : "☆ المفضلة";
    favBtn.addEventListener("click", function () {
      if (isFav(src.id, h.number)) {
        favs = favs.filter(function (f) { return !(f.source === src.id && String(f.number) === String(h.number)); });
      } else {
        favs.push({ source: src.id, title: src.title, number: h.number, text: h.text });
      }
      save("azkar_hadith_favs", favs);
      favBtn.textContent = isFav(src.id, h.number) ? "⭐ في المفضلة" : "☆ المفضلة";
      renderFavs();
    });
    var shareBtn = document.createElement("button");
    shareBtn.textContent = "مشاركة واتساب";
    shareBtn.addEventListener("click", function () {
      var msg = h.text + "\n\n— " + src.title + "، حديث رقم " + h.number;
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    });
    row.appendChild(favBtn); row.appendChild(shareBtn);
    card.appendChild(row);
    card.addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") return;
      save("azkar_hadith_last", { source: src.id, number: h.number });
      renderResume();
    });
    return card;
  }

  function renderMore() {
    if (!current) return;
    var frag = document.createDocumentFragment();
    var end = Math.min(shown + PAGE_SIZE, filtered.length);
    for (var i = shown; i < end; i++) frag.appendChild(hadithCard(current.source, filtered[i]));
    shown = end;
    el.hadithList.appendChild(frag);
    el.hadithMore.hidden = shown >= filtered.length;
    el.hadithMore.textContent = "عرض المزيد (" + shown + " من " + filtered.length + ")";
  }

  function renderFavs() {
    el.hadithFavs.innerHTML = "";
    if (!favs.length) {
      var p = document.createElement("p"); p.className = "muted small";
      p.textContent = "لا أحاديث مفضلة بعد. اضغط ☆ تحت أي حديث لحفظه هنا.";
      el.hadithFavs.appendChild(p); return;
    }
    favs.slice().reverse().forEach(function (f) {
      var src = SOURCES.filter(function (s) { return s.id === f.source; })[0] || { id: f.source, title: f.title };
      el.hadithFavs.appendChild(hadithCard(src, { number: f.number, text: f.text, grades: [] }));
    });
  }

  // حديث اليوم من الأربعين النووية: اختيار ثابت كل يوم من المصدر نفسه
  function loadDaily() {
    if (dailyLoaded) return; dailyLoaded = true;
    var src = SOURCES.filter(function (s) { return s.id === "nawawi"; })[0];
    loadSource(src).then(function (data) {
      if (!data.items.length) return;
      var _d=new Date(); var day = Math.floor(Date.UTC(_d.getFullYear(),_d.getMonth(),_d.getDate()) / 86400000);
      var h = data.items[day % data.items.length];
      el.hadithDaily.hidden = false;
      el.hadithDailyText.textContent = h.text;
      el.hadithDailySource.textContent = "الأربعون النووية — حديث رقم " + h.number;
      el.hadithDailyShare.onclick = function () {
        window.open("https://wa.me/?text=" + encodeURIComponent(h.text + "\n\n— الأربعون النووية، حديث رقم " + h.number), "_blank", "noopener,noreferrer");
      };
    }).catch(function () { el.hadithDaily.hidden = true; });
  }

  function init() {
    ["hadithSources", "hadithStatus", "hadithBrowser", "hadithTitle", "hadithMeta",
     "hadithSearch", "hadithBook", "hadithResultCount", "hadithList", "hadithMore",
     "hadithFavs", "hadithResume", "hadithDaily", "hadithDailyText",
     "hadithDailySource", "hadithDailyShare"].forEach(function (id) { el[id] = $(id); });
    if (!el.hadithSources) return;
    var timer = null;
    el.hadithSearch.addEventListener("input", function () {
      clearTimeout(timer); timer = setTimeout(applyFilter, 90);
    });
    el.hadithBook.addEventListener("change", applyFilter);
    el.hadithMore.addEventListener("click", renderMore);
    buildSourceGrid();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // للاختبار فقط
  return { SOURCES: SOURCES, normalize: normalize, fromEdition: fromEdition, fetchRiyad: fetchRiyad, loadSource: loadSource };
})();
