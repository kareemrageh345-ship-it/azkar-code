
/* ===== hadith.js (من azkar-code): الأحاديث النبوية بمصادرها العشرة ===== */
// قسم الأحاديث النبوية: اختيار المصدر أولًا، ثم تصفح أحاديثه وبحثها.
// ترتيب المصادر بطلب كريم: البخاري، ثم مسلم، ثم بقية الكتب الستة حسب الشهرة،
// ثم الموطأ، ثم رياض الصالحين، ثم الأربعون النووية، ثم الأحاديث القدسية.
// الكتب العشرة مدمجة مع البرنامج في ./data/ara-*.json وتُقرأ منها أولًا
// دون اتصال؛ hadith-api على jsDelivr وislamic.app احتياط فقط إن غابت الملفات.
// لا نكتب نص حديث بأيدينا: كل نص يأتي كما هو من المصدر مع رقمه وكتابه ودرجته إن وفرها.
window.AzkarHadith = (function () {
  "use strict";

  var CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/";
  var PAGE_SIZE = 20;

  // قائمة المصادر بترتيب الشهرة الذي طلبه كريم
  var SOURCES = [
    { id: "bukhari", count: 7580, edition: "ara-bukhari", title: "صحيح البخاري", author: "الإمام محمد بن إسماعيل البخاري", icon: "📗" },
    { id: "muslim", count: 7360, edition: "ara-muslim", title: "صحيح مسلم", author: "الإمام مسلم بن الحجاج النيسابوري", icon: "📘" },
    { id: "abudawud", count: 5272, edition: "ara-abudawud", title: "سنن أبي داود", author: "الإمام أبو داود السجستاني", icon: "📙" },
    { id: "tirmidhi", count: 3924, edition: "ara-tirmidhi", title: "جامع الترمذي", author: "الإمام محمد بن عيسى الترمذي", icon: "📕" },
    { id: "nasai", count: 5679, edition: "ara-nasai", title: "سنن النسائي", author: "الإمام أحمد بن شعيب النسائي", icon: "📒" },
    { id: "ibnmajah", count: 4338, edition: "ara-ibnmajah", title: "سنن ابن ماجه", author: "الإمام محمد بن يزيد ابن ماجه", icon: "📓" },
    { id: "malik", count: 1829, edition: "ara-malik", title: "موطأ مالك", author: "الإمام مالك بن أنس", icon: "📔" },
    { id: "riyad", count: 1896, edition: null, title: "رياض الصالحين", author: "الإمام يحيى بن شرف النووي", icon: "🌿" },
    { id: "nawawi", count: 42, edition: "ara-nawawi", title: "الأربعون النووية", author: "الإمام يحيى بن شرف النووي", icon: "✨" },
    { id: "qudsi", count: 40, edition: "ara-qudsi", title: "الأحاديث القدسية", author: "أربعون حديثًا قدسيًا", icon: "🤲" }
  ];

  var el = {};
  var cache = {};          // بيانات كل مصدر بعد تحميله في هذه الجلسة
  var current = null;      // المصدر المفتوح الآن
  var browserSourceId = null; // المصدر المعروض في صفحة التصفح (بحثه وقائمته محفوظان)
  var itemNav = null;      // الحديث المفرد المعروض: مصدره وقائمته وموضعه للسابق/التالي
  var filtered = [];       // نتيجة البحث/الكتاب الحالي
  var shown = 0;           // كم حديثًا معروضًا الآن (تصفح تدريجي)
  var favs = load("azkar_hadith_favs", []);
  if (!Array.isArray(favs)) favs = [];
  /* ترحيل: المفضلة القديمة خزّنت نص الحديث كاملًا؛ نختصرها لمرجع ومقتطف */
  favs = favs.filter(function (f) { return f && f.source && f.number != null; })
    .map(function (f) {
      return { source: f.source, title: f.title || "", number: f.number,
               bookName: f.bookName || "", chapter: f.chapter || "",
               snippet: String(f.snippet || f.text || "").slice(0, 240) };
    });
  var dailyLoaded = false;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }

  // تطبيع البحث العربي: إزالة التشكيل وتوحيد الهمزات والتاء المربوطة
  function normalize(s) {
    return esc(s)
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      /* التطويل وكل علامات الضبط، وتوحيد ؤ/ئ وهمزات القطع والوصل */
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "")
      .replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim().toLowerCase();
  }

  // ---------- جلب البيانات مع كاش المتصفح لما قُرئ ----------
  function fetchJson(url) {
    // Cache API يحفظ الملفات الكبيرة (البخاري ~9MB) لتعمل دون اتصال بعد أول قراءة
    if (window.caches) {
      return caches.open("azkar-hadith-v1").then(function (c) {
        return c.match(url).then(function (hit) {
          if (hit) return hit.json();
          return fetch(url).then(function (r) {
            if (!r.ok) throw new Error("http " + r.status);
            c.put(url, r.clone());
            return r.json();
          });
        });
      }).catch(function () { return fetch(url).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }); });
    }
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); });
  }

  // تحويل بيانات hadith-api لشكل موحد للعرض
  function fromEdition(src, j) {
    var sections = (j.metadata && j.metadata.sections) || {};
    var items = (j.hadiths || []).filter(function (h) { return h.text && h.text.trim(); }).map(function (h) {
      var book = h.reference && h.reference.book;
      return {
        number: h.hadithnumber,
        text: h.text.trim(),
        book: book,
        bookName: sections[String(book)] || "",
        chapter: h.chapter || "",
        grades: (h.grades || []).map(function (g) { return g.name + ": " + g.grade; })
      };
    });
    return { source: src, items: items, totalInSource: (j.hadiths || []).length, sections: sections };
  }

  // رياض الصالحين من islamic.app: كتب ثم أحاديث كل كتاب
  function fetchRiyad(src, onProgress) {
    var base = "https://api.islamic.app/v1/hadith/collections/riyadussalihin";
    return fetchJson(base + "/books").then(function (bj) {
      var books = bj.data || [];
      var items = [], failedPages = 0;
      var totalPages = 0, donePages = 0;
      books.forEach(function (b) {
        totalPages += Math.max(1, Math.ceil((b.hadithCount || 100) / 100));
      });
      if (onProgress) onProgress(0, totalPages);
      var chain = Promise.resolve();
      books.forEach(function (b) {
        // المصدر يقبل 100 حديث كحد أقصى في الطلب، فنطلب الكتاب صفحات متتابعة
        var offsets = [];
        for (var o = 0; o < (b.hadithCount || 100); o += 100) offsets.push(o);
        offsets.forEach(function (offset) {
        chain = chain.then(function () {
          var url = base + "/books/" + encodeURIComponent(b.bookNumber) + "/hadiths?limit=100&offset=" + offset;
          return fetchJson(url).catch(function () { failedPages++; return null; }).then(function (hj) {
            donePages++;
            if (onProgress) onProgress(donePages, totalPages);
            if (!hj) return; /* صفحة فاشلة تُتخطى ولا تُسقط رياض الصالحين كله */
            ((hj.data && hj.data.hadiths) || []).forEach(function (h) {
              var body = h.ar && (h.ar.text || h.ar.body) || "";
              body = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
              if (!body) return;
              items.push({
                number: h.hadithNumber,
                text: body,
                book: b.bookNumber,
                bookName: (b.name && b.name.ar) || "",
                chapter: (h.chapterTitle && h.chapterTitle.ar) || "",
                grades: []
              });
            });
          });
        });
        });
      });
      return chain.then(function () {
        if (!items.length) throw new Error("riyad empty");
        items.sort(function (a, b) { return Number(a.number) - Number(b.number); });
        var sections = {};
        books.forEach(function (b) { sections[String(b.bookNumber)] = (b.name && b.name.ar) || ""; });
        return { source: src, items: items, totalInSource: items.length, sections: sections };
      });
    });
  }

  function loadSource(src, onProgress) {
    if (cache[src.id]) return Promise.resolve(cache[src.id]);
    /* المدمج أولًا: كتاب كامل من ./data دون اتصال. إن غاب الملف
       (نسخة الملف الواحد) نرجع للواجهات، وكاشها المحفوظ يعمل دون نت. */
    var localTry = window.RafiqLocalData
      ? RafiqLocalData.loadHadith(src.id).then(function (j) {
          var data = fromEdition(src, j);
          if (!data.items.length) throw new Error("bundled empty");
          data.bundled = true;
          return data;
        })
      : Promise.reject(new Error("no bundle"));
    return localTry.catch(function () {
      return src.edition
        ? fetchJson(CDN + src.edition + ".min.json").then(function (j) { return fromEdition(src, j); })
        : fetchRiyad(src, onProgress);
    }).then(function (data) { cache[src.id] = data; return data; });
  }

  function sourceById(id) {
    return SOURCES.filter(function (x) { return x.id === id; })[0] || null;
  }
  function riyadExpectedUrls(books) {
    var base = "https://api.islamic.app/v1/hadith/collections/riyadussalihin";
    var urls = [base + "/books"];
    (books || []).forEach(function (b) {
      for (var o = 0; o < (b.hadithCount || 100); o += 100) {
        urls.push(base + "/books/" + encodeURIComponent(b.bookNumber) +
          "/hadiths?limit=100&offset=" + o);
      }
    });
    return urls;
  }
  function sourceState(id) {
    var src = sourceById(id);
    if (!src) return Promise.resolve({ downloaded: false, partial: false });
    if (cache[src.id] && cache[src.id].bundled)
      return Promise.resolve({ downloaded: true, partial: false, bundled: true });
    var bundledProbe = window.RafiqLocalData
      ? RafiqLocalData.probeHadith(src.id).catch(function () { return false; })
      : Promise.resolve(false);
    return bundledProbe.then(function (bundled) {
      if (bundled) return { downloaded: true, partial: false, bundled: true };
      return cachedSourceState(src);
    });
  }
  function cachedSourceState(src) {
    if (cache[src.id]) return Promise.resolve({ downloaded: true, partial: false });
    if (!window.caches) return Promise.resolve({ downloaded: false, partial: false });
    return caches.open("azkar-hadith-v1").then(function (c) {
      if (src.edition) {
        return c.match(CDN + src.edition + ".min.json").then(function (hit) {
          return { downloaded: !!hit, partial: false };
        });
      }
      return c.match("https://api.islamic.app/v1/hadith/collections/riyadussalihin/books")
        .then(function (hit) { return hit ? hit.json() : null; })
        .then(function (bj) {
          if (!bj || !bj.data) return { downloaded: false, partial: false };
          var urls = riyadExpectedUrls(bj.data);
          return Promise.all(urls.map(function (u) { return c.match(u); }))
            .then(function (hits) {
              var have = hits.filter(Boolean).length;
              return { downloaded: have === urls.length,
                       partial: have > 0 && have < urls.length,
                       have: have, total: urls.length };
            });
        });
    }).catch(function () { return { downloaded: false, partial: false }; });
  }
  function downloadSource(id, onProgress) {
    var src = sourceById(id);
    if (!src) return Promise.reject(new Error("unknown source"));
    /* المدمج أولًا فيعمل دون نت؛ والواجهة احتياط إن غاب الملف المدمج.
       دون اتصال وبلا مدمج وبلا كاش سابق يفشل الجلب بصدق. */
    if (onProgress && src.edition) onProgress(0, 1);
    return loadSource(src, onProgress).then(function (data) {
      if (!data.items.length) throw new Error("empty source");
      if (onProgress && src.edition) onProgress(1, 1);
      cache[src.id] = data;
      if (src.id === "nawawi") { dailyLoaded = false; loadDaily(); }
      buildSourceGridCounts();
      return data;
    });
  }
  function deleteSource(id) {
    var src = sourceById(id);
    if (!src) return Promise.resolve();
    delete cache[src.id];
    if (current && current.source.id === src.id) { current = null; browserSourceId = null; }
    if (!window.caches) return Promise.resolve();
    return caches.open("azkar-hadith-v1").then(function (c) {
      if (src.edition) return c.delete(CDN + src.edition + ".min.json");
      return c.keys().then(function (reqs) {
        return Promise.all(reqs.filter(function (r) {
          return String(r.url || "").indexOf("riyadussalihin") !== -1;
        }).map(function (r) { return c.delete(r); }));
      });
    }).catch(function () {});
  }

  // ---------- الواجهة ----------
  function buildSourceGrid() {
    el.hadithSources.innerHTML = "";
    SOURCES.forEach(function (src, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hadith-source";
      b.setAttribute("data-source", src.id);
      var t = document.createElement("span"); t.textContent = src.icon + " " + src.title;
      var a = document.createElement("small"); a.textContent = src.author;
      var n = document.createElement("small"); n.className = "hadith-count";
      n.textContent = (cache[src.id] ? cache[src.id].items.length : src.count) + " " + uiT("hadithUnit","حديثًا");
      b.appendChild(t); b.appendChild(a); b.appendChild(n);
      b.addEventListener("click", function () { openSource(src); });
      el.hadithSources.appendChild(b);
    });
    renderResume();
    renderFavs();
    /* حديث اليوم يجلب من الشبكة: يؤجل لوقت خمول حتى لا ينافس مواقيت الفتح */
    if (window.__azkarIdle) __azkarIdle(loadDaily, 6000); else loadDaily();
  }

  function renderResume() {
    var last = load("azkar_hadith_last", null);
    if (!last) { el.hadithResume.hidden = true; return; }
    var src = SOURCES.filter(function (s) { return s.id === last.source; })[0];
    if (!src) { el.hadithResume.hidden = true; return; }
    el.hadithResume.hidden = false;
    el.hadithResume.textContent = "📖 " + uiT("hadithResume","أكمل من حيث توقفت") + ": " + src.title + " — " + uiT("hadithNo","حديث رقم") + " " + last.number;
    el.hadithResume.onclick = function () {
      openSource(src).then(function () {
        el.hadithSearch.value = String(last.number);
        applyFilter();
      });
    };
  }

  /* فتح مصدر = صفحة جديدة فوق قائمة المصادر، والرجوع يرجع للقائمة بموضعها */
  function openSource(src) {
    var screen = baseScreen("hadith-src:" + src.id);
    screen.title = src.title;
    return Nav.push(screen);
  }

  /* عرض صفحة المصدر: إن كانت معروضة قبل كده بنفس بحثها وقائمتها نبقيها كما هي،
     فالرجوع من حديث مفرد يرجعك لنفس النتائج ونفس الموضع */
  var pageSeq = 0;
  function loadSourcePage(srcId) {
    var seq = ++pageSeq;
    var src = SOURCES.filter(function (x) { return x.id === srcId; })[0];
    if (!src) return Promise.resolve();
    el.hadithBrowser.hidden = false;
    if (browserSourceId === srcId && current && current.source.id === srcId &&
        el.hadithList.children.length) return Promise.resolve();
    el.hadithTitle.textContent = src.icon + " " + src.title;
    el.hadithMeta.textContent = "⏳ " + uiT("hadithLoading","جارٍ تحميل") + " " + src.title + "… " +
      uiT("hadithLoadingNote","أول مرة قد تأخذ لحظات حسب اتصالك.");
    el.hadithResultCount.textContent = "";
    el.hadithList.innerHTML = "";
    el.hadithMore.hidden = true;
    return loadSource(src).then(function (data) {
      if (seq !== pageSeq) return;
      current = data;
      browserSourceId = srcId;
      el.hadithStatus.textContent = "";
      el.hadithTitle.textContent = src.icon + " " + src.title;
      el.hadithMeta.textContent = src.author + " — " + data.items.length + " " + uiT("hadithUnit","حديثًا") +
        (data.totalInSource > data.items.length ? " (" + uiT("hadithOfSource","من") + " " + data.totalInSource + " " + uiT("hadithNoArabic","بعضها بلا نص عربي فلا يُعرض") + ")" : "");
      buildBookFilter(data);
      el.hadithSearch.value = "";
      el.hadithBrowser.hidden = false;
      applyFilter();
      buildSourceGridCounts();
    }).catch(function () {
      if (seq !== pageSeq) return;
      el.hadithMeta.textContent = !navigator.onLine ?
        "أنت دون اتصال، ومصدر «" + src.title + "» غير محمّل بعد." :
        "⚠️ " + uiT("hadithLoadFail","تعذر تحميل") + " " + src.title + " " +
        uiT("hadithLoadFailNote","الآن. تحقق من الاتصال ثم اضغط الكتاب مرة أخرى.");
    });
  }

  /* صفحة حديث مفرد: دوس أي حديث في القائمة أو المفضلة يفتحه لوحده،
     والرجوع خطوة لورا، والسابق/التالي تنقل جانبي داخل المصدر نفسه */
  function openItem(src, h) {
    save("azkar_hadith_last", { source: src.id, number: h.number });
    renderResume();
    if (typeof Nav !== "undefined" &&
        String(Nav.topKey()).indexOf("hadith-item:") === 0) return;
    var screen = baseScreen("hadith-item:" + src.id + ":" + h.number);
    screen.title = src.title + " — " + uiT("hadithNo","حديث رقم") + " " + h.number;
    Nav.push(screen);
  }

  function loadItemPage(srcId, number) {
    var seq = ++pageSeq;
    var src = SOURCES.filter(function (x) { return x.id === srcId; })[0];
    if (!src || !el.hadithSingleBox) return Promise.resolve();
    el.hadithSingle.hidden = false;
    el.hadithSingleBox.innerHTML = "";
    var loading = document.createElement("p");
    loading.className = "muted";
    loading.textContent = "⏳ " + uiT("hadithLoading","جارٍ تحميل") + " " + src.title + "…";
    el.hadithSingleBox.appendChild(loading);
    return loadSource(src).then(function (data) {
      if (seq !== pageSeq) return;
      var idx = -1;
      for (var i = 0; i < data.items.length; i++)
        if (String(data.items[i].number) === String(number)) { idx = i; break; }
      el.hadithSingleBox.innerHTML = "";
      if (idx === -1) {
        var miss = document.createElement("p");
        miss.className = "muted";
        miss.textContent = uiT("hadithNoResult","لا نتائج مطابقة لبحثك هنا.");
        el.hadithSingleBox.appendChild(miss);
        itemNav = null;
        el.hadithPrevBtn.disabled = true;
        el.hadithNextBtn.disabled = true;
        return;
      }
      itemNav = { source: src, items: data.items, index: idx };
      el.hadithSingleBox.appendChild(hadithCard(src, data.items[idx]));
      el.hadithPrevBtn.disabled = idx <= 0;
      el.hadithNextBtn.disabled = idx >= data.items.length - 1;
    }).catch(function () {
      if (seq !== pageSeq) return;
      el.hadithSingleBox.innerHTML = "";
      var fail = document.createElement("p");
      fail.className = "muted";
      fail.textContent = "⚠️ " + uiT("hadithLoadFail","تعذر تحميل") + " " + src.title + " " +
        uiT("hadithLoadFailNote","الآن. تحقق من الاتصال ثم اضغط الكتاب مرة أخرى.");
      el.hadithSingleBox.appendChild(fail);
    });
  }

  function stepItem(dir) {
    if (!itemNav) return;
    var next = itemNav.index + dir;
    if (next < 0 || next >= itemNav.items.length) return;
    var h = itemNav.items[next];
    save("azkar_hadith_last", { source: itemNav.source.id, number: h.number });
    renderResume();
    var screen = baseScreen("hadith-item:" + itemNav.source.id + ":" + h.number);
    screen.title = itemNav.source.title + " — " + uiT("hadithNo","حديث رقم") + " " + h.number;
    Nav.replace(screen);
  }

  function buildSourceGridCounts() {
    el.hadithSources.querySelectorAll("[data-source]").forEach(function (b) {
      var id = b.getAttribute("data-source");
      if (cache[id]) b.querySelector(".hadith-count").textContent = cache[id].items.length + " " + uiT("hadithUnit","حديثًا");
    });
  }

  function buildBookFilter(data) {
    el.hadithBook.innerHTML = "";
    var all = document.createElement("option"); all.value = ""; all.textContent = uiT("hadithAllBooks","كل الكتب والأبواب");
    el.hadithBook.appendChild(all);
    var seen = {};
    data.items.forEach(function (h) {
      if (h.book == null || String(h.book) === "0" || String(h.book) === "") return;
      var k = String(h.book);
      if (seen[k]) return; seen[k] = true;
      var o = document.createElement("option");
      o.value = k;
      o.textContent = h.bookName ? h.bookName : uiT("hadithBook","الكتاب") + " " + k;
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
    el.hadithResultCount.textContent = filtered.length ? uiT("hadithResult","النتيجة") + ": " + filtered.length + " " + uiT("hadithUnit","حديثًا") : uiT("hadithNoResult","لا نتائج مطابقة لبحثك هنا.");
    renderMore();
  }

  function isFav(srcId, number) {
    return favs.some(function (f) { return f.source === srcId && String(f.number) === String(number); });
  }

  function hadithCard(src, h) {
    var card = document.createElement("article");
    card.className = "hadith-card";
    var head = document.createElement("p"); head.className = "hadith-head";
    head.textContent = src.title + " — " + uiT("hadithNo","حديث رقم") + " " + h.number +
      (h.bookName ? " • " + h.bookName : "") + (h.chapter ? " • " + h.chapter : "");
    var text = document.createElement("p"); text.className = "hadith-text"; text.textContent = h.text;
    card.appendChild(head); card.appendChild(text);
    if (h.grades && h.grades.length) {
      var g = document.createElement("p"); g.className = "source";
      g.textContent = uiT("hadithGrade","الدرجة") + ": " + h.grades.join("، ");
      card.appendChild(g);
    }
    var row = document.createElement("div"); row.className = "btn-row";
    var favBtn = document.createElement("button"); favBtn.type = "button"; favBtn.className = "btn";
    favBtn.textContent = isFav(src.id, h.number) ? "⭐ " + uiT("inFavs","في المفضلة") : "☆ " + uiT("favs","المفضلة");
    favBtn.addEventListener("click", function () {
      if (isFav(src.id, h.number)) {
        favs = favs.filter(function (f) { return !(f.source === src.id && String(f.number) === String(h.number)); });
      } else {
        favs.push({ source: src.id, title: src.title, number: h.number,
                    bookName: h.bookName || "", chapter: h.chapter || "",
                    snippet: String(h.text || "").slice(0, 240) });
      }
      save("azkar_hadith_favs", favs);
      favBtn.textContent = isFav(src.id, h.number) ? "⭐ " + uiT("inFavs","في المفضلة") : "☆ " + uiT("favs","المفضلة");
      renderFavs();
    });
    var shareBtn = document.createElement("button"); shareBtn.type = "button"; shareBtn.className = "btn";
    shareBtn.textContent = uiT("shareWhats","مشاركة واتساب");
    shareBtn.addEventListener("click", function () {
      var msg = h.text + "\n\n— " + src.title + "، " + uiT("hadithNo","حديث رقم") + " " + h.number;
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    });
    row.appendChild(favBtn); row.appendChild(shareBtn);
    card.appendChild(row);
    card.addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") return;
      openItem(src, h);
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
    el.hadithMore.textContent = uiT("showMore","عرض المزيد") + " (" + shown + " " + uiT("of","من") + " " + filtered.length + ")";
  }

  function renderFavs() {
    el.hadithFavs.innerHTML = "";
    if (!favs.length) {
      var p = document.createElement("p"); p.className = "fav-empty";
      p.textContent = uiT("hadithNoFavs","لا أحاديث مفضلة بعد. اضغط ☆ تحت أي حديث لحفظه هنا.");
      el.hadithFavs.appendChild(p); return;
    }
    favs.slice().reverse().forEach(function (f) {
      var src = SOURCES.filter(function (s) { return s.id === f.source; })[0] || { id: f.source, title: f.title };
      el.hadithFavs.appendChild(hadithCard(src, { number: f.number,
        text: (f.snippet || "") + ((f.snippet || "").length >= 240 ? "… (اضغط لفتح الحديث كاملًا)" : ""),
        bookName: f.bookName || "", chapter: f.chapter || "", grades: [] }));
    });
  }

  // حديث اليوم من الأربعين النووية: اختيار ثابت كل يوم من المصدر نفسه
  function loadDaily() {
    if (dailyLoaded) return; dailyLoaded = true;
    var src = SOURCES.filter(function (s) { return s.id === "nawawi"; })[0];
    loadSource(src).then(function (data) {
      if (!data.items.length) return;
      var nowD = new Date();
      var day = Math.floor(Date.UTC(nowD.getFullYear(), nowD.getMonth(), nowD.getDate()) / 86400000);
      var h = data.items[day % data.items.length];
      el.hadithDaily.hidden = false;
      el.hadithDailyText.textContent = h.text;
      el.hadithDailySource.textContent = "الأربعون النووية — " + uiT("hadithNo","حديث رقم") + " " + h.number;
      el.hadithDailyShare.onclick = function () {
        window.open("https://wa.me/?text=" + encodeURIComponent(h.text + "\n\n— الأربعون النووية، " + uiT("hadithNo","حديث رقم") + " " + h.number), "_blank", "noopener,noreferrer");
      };
    }).catch(function () {
      el.hadithDaily.hidden = false;
      el.hadithDailyText.textContent = navigator.onLine ?
        "تعذر تحميل حديث اليوم الآن." :
        "أنت دون اتصال، والحديث غير محمّل.";
      el.hadithDailySource.textContent = "";
    });
  }

  function init() {
    ["hadithSources", "hadithStatus", "hadithBrowser", "hadithTitle", "hadithMeta",
     "hadithSearch", "hadithBook", "hadithResultCount", "hadithList", "hadithMore",
     "hadithFavs", "hadithResume", "hadithDaily", "hadithDailyText",
     "hadithDailySource", "hadithDailyShare", "hadithSingle", "hadithSingleBox",
     "hadithPrevBtn", "hadithNextBtn"].forEach(function (id) { el[id] = $(id); });
    if (!el.hadithSources) return;
    var timer = null;
    el.hadithSearch.addEventListener("input", function () {
      clearTimeout(timer); timer = setTimeout(applyFilter, 120);
    });
    el.hadithBook.addEventListener("change", applyFilter);
    el.hadithMore.addEventListener("click", renderMore);
    el.hadithPrevBtn.addEventListener("click", function () { stepItem(-1); });
    el.hadithNextBtn.addEventListener("click", function () { stepItem(1); });
    buildSourceGrid();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // للاختبار فقط
  return { SOURCES: SOURCES, normalize: normalize, fromEdition: fromEdition,
           downloadSource: downloadSource, deleteSource: deleteSource,
           sourceState: sourceState,
           loadSourcePage: loadSourcePage, loadItemPage: loadItemPage,
           refreshLang: function () { if (el.hadithSources) { buildSourceGrid(); renderFavs();
             if (current && browserSourceId) { var keep = el.hadithSearch.value; buildBookFilter(current);
               el.hadithSearch.value = keep; applyFilter(); }
             if (itemNav && typeof Nav !== "undefined" &&
                 String(Nav.topKey()).indexOf("hadith-item:") === 0)
               loadItemPage(itemNav.source.id, itemNav.items[itemNav.index].number); } } };
})();
