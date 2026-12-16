// البحث الموحد: مكان واحد يبحث في كل البرنامج ويوصلك بضغطة.
// تشبيه بسيط: «فهرس واحد» بدل ما تدور في كل قسم لوحده.
// يبحث في: أقسام البرنامج (من شريط الأيقونات نفسه)، السور، الأذكار
// (نصها وأقسامها ومصادرها)، أسماء الله الحسنى ومعانيها، الأدعية المصنفة،
// ومصادر الحديث. حدّ صادق: نصوص القرآن الكاملة والأحاديث الكاملة ليست هنا؛
// لكلٍّ منهما بحثه الخاص داخل قسمه (انظر الملحوظة في الواجهة).
// النصوص الشرعية المعروضة في النتائج محمية من الترجمة بـ data-no-i18n.
(function (root) {
  "use strict";

  var LIMIT_PER_GROUP = 6; // حد لكل مجموعة حتى لا تطغى مجموعة على الباقي

  // تطبيع عربي كامل: «الرحمن» بالتشكيل أو بدونه، و«سورة» بالتاء أو الهاء،
  // و«١٨» أو «18» — كلها صورة واحدة للمقارنة.
  function norm(t) {
    return String(t == null ? "" : t)
      // التشكيل وعلامات المصحف والتطويل
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      // الأرقام العربية والمشرقية إلى أرقام عادية
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      // الهمزات والألفات صورة واحدة، والهمزة على واو/ياء ترجع لحرفها
      .replace(/[ٱإأآ]/g, "ا")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/ى/g, "ي").replace(/ة/g, "ه")
      // علامات الترقيم والأقواس القرآنية فواصل كلمات لا جزء منها
      .replace(/[﴿﴾«»"“”'‘’()[\]{}:؛،.!؟?\-–—/\\|]/g, " ")
      .replace(/\s+/g, " ")
      .trim().toLowerCase();
  }

  // ترتيب النتيجة داخل مجموعتها: يبدأ بالعبارة، ثم يحويها، ثم يحوي كل كلماتها
  function score(query, haystack) {
    var q = norm(query), h = norm(haystack);
    if (!q) return 0;
    if (h.indexOf(q) === 0) return 3;
    if (h.indexOf(q) >= 0) return 2;
    var words = q.split(" ");
    return words.every(function (w) { return h.indexOf(w) >= 0; }) ? 1 : 0;
  }

  // دالة نقية: مدخلات {group,label,hint,search,go} واستعلام،
  // والمخرجات مجموعات بترتيب أول ظهورها: [{group,total,items}]
  // total قبل الحد، حتى تعرف الواجهة إن كان هناك المزيد بصدق.
  function searchEntries(entries, query, limitPerGroup) {
    var limit = limitPerGroup > 0 ? limitPerGroup : LIMIT_PER_GROUP;
    if (!norm(query) || !Array.isArray(entries)) return [];
    var groups = [], byGroup = {};
    entries.forEach(function (entry, i) {
      if (!entry) return;
      var hay = entry.search != null ? entry.search
        : (entry.label || "") + " " + (entry.hint || "");
      var s = score(query, hay);
      if (!s) return;
      var name = entry.group || "نتائج";
      if (!byGroup[name]) {
        byGroup[name] = { group: name, total: 0, scored: [] };
        groups.push(byGroup[name]);
      }
      byGroup[name].total++;
      byGroup[name].scored.push({ entry: entry, s: s, i: i });
    });
    return groups.map(function (g) {
      var items = g.scored
        .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
        .slice(0, limit)
        .map(function (r) { return r.entry; });
      return { group: g.group, total: g.total, items: items };
    });
  }

  // مقتطف مقروء من نص طويل: نقطع عند حد كلمة ونضع «…»
  function snippet(text, max) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    if (t.length <= max) return t;
    var cut = t.slice(0, max);
    var lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > max * 0.5) cut = cut.slice(0, lastSpace);
    return cut + "…";
  }

  // ضغط زر الشريط باسمه وقت الضغط نفسه، حتى لو أُعيد بناء الشريط بعد البحث
  function clickTab(label) {
    if (typeof document === "undefined") return;
    var btn = document.querySelector('#tabs button[data-tab-label="' + label + '"]');
    if (btn) btn.click();
  }

  // بناء الفهرس من مصادر البرنامج الحية نفسها كل مرة، فلا يتقادم
  function buildEntries() {
    var entries = [];

    // ١) أقسام البرنامج من شريط الأيقونات
    if (typeof document !== "undefined") {
      document.querySelectorAll("#tabs button[data-tab-label]").forEach(function (btn) {
        var label = btn.getAttribute("data-tab-label");
        if (!label) return;
        entries.push({
          group: "أقسام البرنامج", label: label, hint: "قسم في البرنامج",
          search: label,
          go: function () { btn.click(); }
        });
      });
    }

    // ٢) السور: الاسم ورقمها وعدد آياتها
    (Array.isArray(root.SURAHS) ? root.SURAHS : []).forEach(function (s) {
      if (!s || !s.name) return;
      entries.push({
        group: "السور",
        label: "سورة " + s.name,
        hint: "المصحف — " + s.ayahs + " آية · رقم " + s.n,
        search: "سورة " + s.name + " " + s.n,
        go: function () {
          if (root.AzkarApp && root.AzkarApp.show) root.AzkarApp.show("quran");
          if (root.Quran && root.Quran.openSurah) root.Quran.openSurah(s.n, 1);
        }
      });
    });

    // ٣) الأذكار: الدمج نفسه الذي يستعمله app.js، والنتيجة مقتطف + اسم القسم
    var azkar = Object.assign({}, root.AZKAR_DATA || {}, root.EXTRA_AZKAR || {});
    Object.keys(azkar).forEach(function (key) {
      var section = azkar[key];
      if (!section || !Array.isArray(section.items)) return;
      section.items.forEach(function (item) {
        if (!item || !item.text) return;
        entries.push({
          group: "الأذكار",
          label: snippet(item.text, 90),
          hint: (section.icon ? section.icon + " " : "") + (section.title || key) +
            (item.source ? " — " + item.source : ""),
          search: item.text + " " + (section.title || "") + " " + (item.source || ""),
          go: function () {
            if (root.AzkarApp && root.AzkarApp.goSection) root.AzkarApp.goSection(key);
          }
        });
      });
    });

    // ٤) أسماء الله الحسنى: أزواج [الاسم، المعنى]
    var names = (root.Names99 && Array.isArray(root.Names99.NAMES)) ? root.Names99.NAMES : [];
    names.forEach(function (pair) {
      if (!Array.isArray(pair) || !pair[0]) return;
      entries.push({
        group: "أسماء الله الحسنى",
        label: pair[0], hint: pair[1] || "",
        search: pair[0] + " " + (pair[1] || ""),
        go: function () { clickTab("أسماء الله الحسنى"); }
      });
    });

    // ٥) الأدعية المصنفة: نص الدعاء وتصنيفه ومصدره
    var categories = (root.TopicDuas && Array.isArray(root.TopicDuas.CATEGORIES))
      ? root.TopicDuas.CATEGORIES : [];
    categories.forEach(function (cat) {
      if (!cat || !Array.isArray(cat.items)) return;
      cat.items.forEach(function (item) {
        if (!item || !item.text) return;
        entries.push({
          group: "الأدعية المصنفة",
          label: snippet(item.text, 90),
          hint: (cat.icon ? cat.icon + " " : "") + (cat.title || "") +
            (item.source ? " — " + item.source : ""),
          search: item.text + " " + (cat.title || "") + " " + (item.source || ""),
          go: function () { clickTab("أدعية مصنفة"); }
        });
      });
    });

    // ٦) مصادر الحديث: العنوان والمؤلف، والذهاب لقسم الأحاديث
    var sources = (root.AzkarHadith && Array.isArray(root.AzkarHadith.SOURCES))
      ? root.AzkarHadith.SOURCES : [];
    sources.forEach(function (src) {
      if (!src || !src.title) return;
      entries.push({
        group: "مصادر الحديث",
        label: src.title, hint: src.author || "",
        search: src.title + " " + (src.author || ""),
        go: function () {
          if (root.AzkarApp && root.AzkarApp.show) root.AzkarApp.show("hadith");
        }
      });
    });

    return entries;
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var built = false, inputEl = null, resultsEl = null;

  function render() {
    if (!resultsEl || !inputEl) return;
    var query = inputEl.value;
    resultsEl.textContent = "";

    if (!norm(query)) {
      resultsEl.appendChild(el("p", "muted small",
        "اكتب كلمة واحدة للبحث في الأقسام والسور والأذكار وأسماء الله " +
        "والأدعية المصنفة ومصادر الحديث، مثل: الكهف، الرحمن، الاستغفار، البخاري."));
      return;
    }

    var groups = searchEntries(buildEntries(), query, LIMIT_PER_GROUP);
    if (!groups.length) {
      resultsEl.appendChild(el("p", "muted small",
        "لا نتيجة مطابقة في الأقسام والسور والأذكار والأسماء والأدعية ومصادر الحديث. " +
        "جرّب كلمة أقصر أو بلا تشكيل."));
      return;
    }

    groups.forEach(function (g) {
      resultsEl.appendChild(el("h3", null, g.group));
      var list = el("ul", "qs-results");
      g.items.forEach(function (entry) {
        var li = el("li");
        var btn = el("button");
        btn.type = "button";
        btn.appendChild(el("span", null, entry.label));
        if (entry.hint) btn.appendChild(el("small", null, entry.hint));
        btn.addEventListener("click", entry.go);
        li.appendChild(btn);
        list.appendChild(li);
      });
      resultsEl.appendChild(list);
      if (g.total > g.items.length) {
        resultsEl.appendChild(el("p", "muted small",
          "عرض " + g.items.length + " من " + g.total + " في «" + g.group +
          "» — ضيّق البحث بكلمة أدق لترى الباقي."));
      }
    });
  }

  function init(containerId) {
    if (typeof document === "undefined") return;
    var host = document.getElementById(containerId || "unifiedSearchBox");
    if (!host) return;
    if (built) { render(); return; }
    built = true;
    host.textContent = "";
    host.appendChild(el("h2", null, "🔎 بحث موحد"));

    var note = el("p", "plus-note",
      "ابحث من مكان واحد في أقسام البرنامج والسور والأذكار وأسماء الله الحسنى " +
      "والأدعية المصنفة ومصادر الحديث، واضغط النتيجة للذهاب إليها. " +
      "ملحوظة: بحث نصوص القرآن الكاملة له قسمه الخاص «البحث في القرآن الكريم»، " +
      "وبحث نصوص الأحاديث الكاملة داخل قسم الأحاديث بعد اختيار المصدر.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);

    inputEl = el("input");
    inputEl.type = "search";
    inputEl.placeholder = "ابحث في كل البرنامج…";
    inputEl.setAttribute("aria-label", "البحث الموحد في البرنامج");
    host.appendChild(inputEl);

    // النتائج فيها نصوص شرعية، فلا تترجمها واجهة اللغات
    resultsEl = el("div");
    resultsEl.setAttribute("data-no-i18n", "");
    resultsEl.setAttribute("role", "status");
    host.appendChild(resultsEl);

    var searchRaf = 0;
    inputEl.addEventListener("input", function () {
      if (searchRaf) return;
      searchRaf = requestAnimationFrame(function () { searchRaf = 0; render(); });
    }, { passive: true });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = resultsEl.querySelector("button");
        if (first) first.click();
      }
    });
    render();
  }

  var api = {
    init: init,
    _test: { norm: norm, searchEntries: searchEntries }
  };
  root.UnifiedSearch = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
