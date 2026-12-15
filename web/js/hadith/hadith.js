// قسم الأحاديث النبوية: اختيار المصدر أولًا، ثم تصفح أحاديثه وبحثها.
// ترتيب المصادر بطلب كريم: البخاري، ثم مسلم، ثم بقية الكتب الستة حسب الشهرة،
// ثم الموطأ، ثم رياض الصالحين، ثم الأربعون النووية، ثم الأحاديث القدسية.
// البيانات العربية من hadith-api على jsDelivr، ورياض الصالحين من islamic.app API.
// لا نكتب نص حديث بأيدينا: كل نص يأتي كما هو من المصدر مع رقمه وكتابه ودرجته إن وفرها.
window.AzkarHadith = (function () {
  "use strict";

  var CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/";
  var PAGE_SIZE = 20;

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
  var current = null;      // المصدر المفتوح الآن
  var filtered = [];       // نتيجة البحث/الكتاب الحالي
  var shown = 0;           // كم حديثًا معروضًا الآن (تصفح تدريجي)
  var favs = load("azkar_hadith_favs", []);
  var dailyLoaded = false;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s); }

  // تطبيع البحث العربي: إزالة التشكيل وتوحيد الهمزات والتاء المربوطة
  function normalize(s) {
    return esc(s).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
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
        bookName: sections[String(book)] || (book ? "الكتاب " + book : "أحاديث بلا كتاب محدد"),
        grades: (h.grades || []).map(function (g) { return g.name + ": " + g.grade; })
      };
    });
    return { source: src, items: items, totalInSource: (j.hadiths || []).length, sections: sections };
  }

  // رياض الصالحين من islamic.app: كتب ثم أحاديث كل كتاب
  function fetchRiyad(src) {
    var base = "https://api.islamic.app/v1/hadith/collections/riyadussalihin";
    return fetchJson(base + "/books").then(function (bj) {
      var books = bj.data || [];
      var items = [];
      var chain = Promise.resolve();
      books.forEach(function (b) {
        // المصدر يقبل 100 حديث كحد أقصى في الطلب، فنطلب الكتاب صفحات متتابعة
        var offsets = [];
        for (var o = 0; o < (b.hadithCount || 100); o += 100) offsets.push(o);
        offsets.forEach(function (offset) {
        chain = chain.then(function () {
          var url = base + "/books/" + encodeURIComponent(b.bookNumber) + "/hadiths?limit=100&offset=" + offset;
          return fetchJson(url).then(function (hj) {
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
        items.sort(function (a, b) { return Number(a.number) - Number(b.number); });
        var sections = {};
        books.forEach(function (b) { sections[String(b.bookNumber)] = (b.name && b.name.ar) || ""; });
        return { source: src, items: items, totalInSource: items.length, sections: sections };
      });
    });
  }

  function loadSource(src) {
    if (cache[src.id]) return Promise.resolve(cache[src.id]);
    var p = src.edition ? fetchJson(CDN + src.edition + ".min.json").then(function (j) { return fromEdition(src, j); })
                        : fetchRiyad(src);
    return p.then(function (data) { cache[src.id] = data; return data; });
  }

  // ---------- الواجهة ----------
  function buildSourceGrid() {
    el.hadithSources.innerHTML = "";
    SOURCES.forEach(function (src, i) {
      var b = document.createElement("button");
      b.className = "hadith-source";
      b.setAttribute("data-source", src.id);
      var t = document.createElement("span"); t.textContent = src.icon + " " + src.title;
      var a = document.createElement("small"); a.textContent = src.author;
      var n = document.createElement("small"); n.className = "hadith-count";
      n.textContent = cache[src.id] ? cache[src.id].items.length + " حديثًا" : "اضغط لفتح أحاديثه";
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
    var yAtPress = window.ScrollMemory ? window.ScrollMemory.currentY() : 0;
    // المصدر صفحة متداخلة: الرجوع منه خطوة لقائمة المصادر بكل طرق الرجوع
    if (window.PageRouter) window.PageRouter.pushNested("hadith:source:" + src.id, src.title,
      function () {
        el.hadithBrowser.hidden = false;
        var card = el.hadithSources.closest(".card"); if (card) card.hidden = true;
      },
      function () {
        el.hadithBrowser.hidden = true;
        var card = el.hadithSources.closest(".card"); if (card) card.hidden = false;
      });
    el.hadithStatus.textContent = "⏳ جارٍ تحميل " + src.title + "… أول مرة قد تأخذ لحظات حسب اتصالك.";
    el.hadithBrowser.hidden = true;
    return loadSource(src).then(function (data) {
      current = data;
      el.hadithStatus.textContent = "";
      el.hadithTitle.textContent = src.icon + " " + src.title;
      el.hadithMeta.textContent = src.author + " — " + data.items.length + " حديثًا" +
        (data.totalInSource > data.items.length ? " (من " + data.totalInSource + " في ملف المصدر، وبعضها بلا نص عربي فلا يُعرض)" : "");
      buildBookFilter(data);
      el.hadithSearch.value = "";
      el.hadithBrowser.hidden = false;
      var srcCard = el.hadithSources.closest(".card"); if (srcCard) srcCard.hidden = true;
      applyFilter();
      buildSourceGridCounts();
      if (window.ScrollMemory) window.ScrollMemory.restoreCurrent(yAtPress);
    }).catch(function () {
      el.hadithStatus.textContent = "⚠️ تعذر تحميل " + src.title + " الآن. تحقق من الاتصال ثم اضغط المصدر مرة أخرى؛ ما قُرئ سابقًا يبقى محفوظًا في جهازك.";
    });
  }

  function buildSourceGridCounts() {
    el.hadithSources.querySelectorAll("[data-source]").forEach(function (b) {
      var id = b.getAttribute("data-source");
      if (cache[id]) b.querySelector(".hadith-count").textContent = cache[id].items.length + " حديثًا";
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
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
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
        window.open("https://wa.me/?text=" + encodeURIComponent(h.text + "\n\n— الأربعون النووية، حديث رقم " + h.number), "_blank");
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
      clearTimeout(timer); timer = setTimeout(applyFilter, 250);
    });
    el.hadithBook.addEventListener("change", applyFilter);
    el.hadithMore.addEventListener("click", renderMore);
    buildSourceGrid();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // للاختبار فقط
  return { SOURCES: SOURCES, normalize: normalize, fromEdition: fromEdition };
})();
